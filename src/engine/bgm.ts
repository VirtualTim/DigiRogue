import {
  ArrangementBlock,
  ArpPattern,
  BGM_TRACKS,
  BassStyle,
  BgmBar,
  BgmTrack,
  BgmTrackId,
  BlockEnergy,
  BossBassStyle,
  BossRiffStyle,
  CHORD_INTERVALS,
  DrumStyle,
  GuitarStyle,
  LeadVoice,
  NoteEvent,
  PadStyle,
} from '../data/bgmTracks';
import { RunState } from '../types/game';
import { getSharedAudioContext, suspendSharedAudioContext } from './audio';
import { isFinalBossWave } from './battleEngine';

const LOOKAHEAD_SEC = 0.22;
const TICK_MS = 35;
const BGM_BASE_VOLUME = 0.28; // Balanced well beneath SFX

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export type BgmIntensity = 0 | 1 | 2 | 3; // 0=calm/shop, 1=battle, 2=intense(boss/tamer), 3=overdrive(climax)
export type BgmStinger = 'digivolve';

interface BgmBus {
  ctx: AudioContext;
  master: GainNode;
  warmth: BiquadFilterNode;
  dry: GainNode;
  reverbSend: GainNode;
  reverbWet: GainNode;
  revLow: GainNode;
  revMed: GainNode;
  revHigh: GainNode;
  chorusSend: GainNode;
  choLow: GainNode;
  choMed: GainNode;
  echoSend: GainNode;
  echoWet: GainNode;
  echoLow: GainNode;
  echoMed: GainNode;
  gtrInL: GainNode;
  gtrInR: GainNode;
  bassDriveIn: GainNode;
  noiseBuffer: AudioBuffer;
  hatMetallicBuffer: AudioBuffer;
  crashMetallicBuffer: AudioBuffer;
}

let bus: BgmBus | null = null;
let schedulerId: number | null = null;
let fadeTimerId: number | null = null;
let currentTrackId: BgmTrackId | null = null;
let desiredTrackId: BgmTrackId | null = null;
let baseTrackId: BgmTrackId | null = null;
let previewTrackId: BgmTrackId | null = null;
let currentIntensity: BgmIntensity = 1;
let baseIntensity: BgmIntensity = 1;
let previewIntensity: BgmIntensity | null = null;
let lastChordRootMidi = 60;
let mutedFlag = false;
let bgmVolume = 1;
let backgrounded = false;
let stepIndex = 0; // 0..(totalBars * 16 - 1)
let nextNoteTime = 0;
let unlockBound = false;

// Asymmetric tube-style waveshaper curve (richer even+odd harmonics than symmetric clipping)
function makeDriveCurve(amount = 34, asym = 0.14): Float32Array<ArrayBuffer> {
  const n = 1024;
  const buffer = new ArrayBuffer(n * 4);
  const curve = new Float32Array(buffer);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    const shifted = x + asym * (1 - x * x);
    curve[i] = Math.tanh(shifted * (1 + amount * 0.12)) * 0.92;
  }
  return curve;
}

// Synthesized woody 4x12 guitar cabinet impulse response (~42ms, tight & fast to convolve)
function createCabinetIR(ac: AudioContext): AudioBuffer {
  const sr = ac.sampleRate;
  const len = Math.floor(sr * 0.042);
  const buf = ac.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp1 = 0;
    let lp2 = 0;
    let hp1 = 0;
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = Math.exp(-t * 105) + 0.22 * Math.exp(-t * 42) * Math.sin(2 * Math.PI * (145 + ch * 14) * t);
      const raw = (i === 0 ? 1.0 : (Math.random() * 2 - 1) * 0.42) * env;
      lp1 += 0.36 * (raw - lp1);
      lp2 += 0.24 * (lp1 - lp2);
      hp1 = 0.96 * (hp1 + lp2 - prev);
      prev = lp2;
      d[i] = hp1 * 1.45;
    }
  }
  return buf;
}

// True stereo decorrelated dark studio room reverb IR (~0.82s, tighter post-punk space & lower CPU)
function createRoomIR(ac: AudioContext): AudioBuffer {
  const sr = ac.sampleRate;
  const len = Math.floor(sr * 0.82);
  const preDelay = Math.floor(sr * 0.012);
  const buf = ac.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      if (i < preDelay) {
        d[i] = 0;
        continue;
      }
      const n = (i - preDelay) / (len - preDelay);
      const early = i < preDelay + sr * 0.05 && i % (ch === 0 ? 311 : 379) === 0 ? 0.55 : 0;
      const tail = (Math.random() * 2 - 1) * Math.pow(1 - n, 2.5);
      lp += (0.28 - n * 0.14) * (tail + early - lp);
      d[i] = lp;
    }
  }
  return buf;
}

// Pre-bake 6 inharmonic metallic cymbal ratios into a single cheap AudioBuffer (avoids 6 oscillators per hi-hat!)
const CYMBAL_RATIOS = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0];

function createMetallicBuffer(ac: AudioContext, seconds: number, pitchScale = 3.9): AudioBuffer {
  const sr = ac.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ac.createBuffer(1, len, sr);
  const d = buf.getChannelData(0);
  const invLen = 1 / CYMBAL_RATIOS.length;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    let sum = 0;
    for (let r = 0; r < CYMBAL_RATIOS.length; r++) {
      const ph = (t * CYMBAL_RATIOS[r] * pitchScale) % 1;
      sum += ph < 0.5 ? 1 : -1;
    }
    d[i] = sum * invLen;
  }
  return buf;
}

function humanizeTime(when: number, stepInBar: number, amountSec = 0.0045): number {
  if (stepInBar === 0 || stepInBar === 8) return when;
  return when + (Math.random() * 2 - 1) * amountSec;
}

function humanizeVel(vel: number, spread = 0.07): number {
  return vel * (1 + (Math.random() * 2 - 1) * spread);
}

function intensityWarmthHz(level: BgmIntensity): number {
  switch (level) {
    case 0: return 1750;
    case 1: return 6800;
    case 2: return 8600;
    case 3: return 11200;
  }
}

function intensityGainMult(level: BgmIntensity): number {
  switch (level) {
    case 0: return 0.78;
    case 1: return 1.0;
    case 2: return 1.04;
    case 3: return 1.08;
  }
}

function intensityTempoMult(level: BgmIntensity): number {
  switch (level) {
    case 0: return 0.94;
    case 1: return 1.0;
    case 2: return 1.03;
    case 3: return 1.06;
  }
}

function isPaused(): boolean {
  return mutedFlag || backgrounded || bgmVolume <= 0;
}

function createNoiseBuffer(ac: AudioContext): AudioBuffer {
  const sampleRate = ac.sampleRate;
  const length = Math.floor(sampleRate * 1.0);
  const buffer = ac.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function makePanner(ac: AudioContext, pan: number): StereoPannerNode | null {
  if (typeof ac.createStereoPanner !== 'function') return null;
  const p = ac.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  return p;
}

function fixChannels(node: AudioNode, channels: 1 | 2): void {
  node.channelCount = channels;
  node.channelCountMode = 'explicit';
}

function ensureBus(): BgmBus | null {
  const ac = getSharedAudioContext();
  if (!ac) return null;
  if (bus && bus.ctx === ac) return bus;

  // Master studio chain: dry + stereo chorus + dark room reverb + subtle tape echo -> warmth -> gentle bus comp -> out
  const master = ac.createGain();
  master.gain.setValueAtTime(0.0001, ac.currentTime);
  fixChannels(master, 2);

  const warmth = ac.createBiquadFilter();
  warmth.type = 'lowpass';
  warmth.frequency.setValueAtTime(6800, ac.currentTime);
  warmth.Q.setValueAtTime(0.4, ac.currentTime);
  fixChannels(warmth, 2);

  const comp = ac.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-12, ac.currentTime);
  comp.knee.setValueAtTime(10, ac.currentTime);
  comp.ratio.setValueAtTime(3.0, ac.currentTime);
  comp.attack.setValueAtTime(0.008, ac.currentTime);
  comp.release.setValueAtTime(0.14, ac.currentTime);

  // Brickwall safety peak limiter so Overdrive bursts never clip past 0 dBFS
  const limiter = ac.createDynamicsCompressor();
  limiter.threshold.setValueAtTime(-2.5, ac.currentTime);
  limiter.knee.setValueAtTime(2, ac.currentTime);
  limiter.ratio.setValueAtTime(16, ac.currentTime);
  limiter.attack.setValueAtTime(0.002, ac.currentTime);
  limiter.release.setValueAtTime(0.06, ac.currentTime);

  const dry = ac.createGain();
  dry.gain.setValueAtTime(1, ac.currentTime);
  dry.connect(master);

  // Shared 4x12 guitar cabinet IR convolver (all distorted guitar voices route here!)
  const cabInput = ac.createGain();
  cabInput.gain.setValueAtTime(1, ac.currentTime);
  const cabConv = ac.createConvolver();
  cabConv.buffer = createCabinetIR(ac);
  const cabTrim = ac.createGain();
  cabTrim.gain.setValueAtTime(0.62, ac.currentTime);
  cabInput.connect(cabConv);
  cabConv.connect(cabTrim);
  cabTrim.connect(master);

  // Dark post-punk room/plate stereo convolution reverb
  const reverbSend = ac.createGain();
  reverbSend.gain.setValueAtTime(1, ac.currentTime);
  fixChannels(reverbSend, 2);
  const reverbConv = ac.createConvolver();
  reverbConv.buffer = createRoomIR(ac);
  const reverbHp = ac.createBiquadFilter();
  reverbHp.type = 'highpass';
  reverbHp.frequency.setValueAtTime(190, ac.currentTime);
  fixChannels(reverbHp, 2);
  const reverbWet = ac.createGain();
  reverbWet.gain.setValueAtTime(0.32, ac.currentTime);
  reverbSend.connect(reverbHp);
  reverbHp.connect(reverbConv);
  reverbConv.connect(reverbWet);
  reverbWet.connect(master);

  // Persistent shared double-tracked guitar amp buses (2 waveshapers TOTAL instead of 2 per note!)
  const driveCurve = makeDriveCurve(36, 0.16);
  const makeGtrChannel = (pan: number): GainNode => {
    const input = ac.createGain();
    input.gain.setValueAtTime(0.48, ac.currentTime);
    fixChannels(input, 1);
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(105, ac.currentTime);
    fixChannels(hp, 1);
    const bite = ac.createBiquadFilter();
    bite.type = 'peaking';
    bite.frequency.setValueAtTime(980, ac.currentTime);
    bite.Q.setValueAtTime(1.3, ac.currentTime);
    bite.gain.setValueAtTime(6.0, ac.currentTime);
    fixChannels(bite, 1);
    const shaper = ac.createWaveShaper();
    shaper.curve = driveCurve;
    shaper.oversample = '2x';
    const out = ac.createGain();
    out.gain.setValueAtTime(0.92, ac.currentTime);
    const p = makePanner(ac, pan);
    input.connect(hp);
    hp.connect(bite);
    bite.connect(shaper);
    shaper.connect(out);
    if (p) {
      out.connect(p);
      p.connect(cabInput);
      const rev = ac.createGain();
      rev.gain.setValueAtTime(0.16, ac.currentTime);
      p.connect(rev);
      rev.connect(reverbSend);
    } else {
      out.connect(cabInput);
    }
    return input;
  };
  const gtrInL = makeGtrChannel(-0.84);
  const gtrInR = makeGtrChannel(0.84);

  // Classic modulated stereo chorus (signature post-punk shimmer on leads, bass grit, and clean guitars!)
  const chorusSend = ac.createGain();
  chorusSend.gain.setValueAtTime(1, ac.currentTime);
  const chorusDelayL = ac.createDelay(0.08);
  const chorusDelayR = ac.createDelay(0.08);
  chorusDelayL.delayTime.setValueAtTime(0.014, ac.currentTime);
  chorusDelayR.delayTime.setValueAtTime(0.019, ac.currentTime);

  const lfoL = ac.createOscillator();
  const lfoR = ac.createOscillator();
  const lfoDepthL = ac.createGain();
  const lfoDepthR = ac.createGain();
  lfoL.frequency.setValueAtTime(0.62, ac.currentTime);
  lfoR.frequency.setValueAtTime(0.79, ac.currentTime);
  lfoDepthL.gain.setValueAtTime(0.0034, ac.currentTime);
  lfoDepthR.gain.setValueAtTime(0.0038, ac.currentTime);
  lfoL.connect(lfoDepthL);
  lfoR.connect(lfoDepthR);
  lfoDepthL.connect(chorusDelayL.delayTime);
  lfoDepthR.connect(chorusDelayR.delayTime);
  lfoL.start();
  lfoR.start();

  const chorusWet = ac.createGain();
  chorusWet.gain.setValueAtTime(0.42, ac.currentTime);
  const chPanL = makePanner(ac, -0.78);
  const chPanR = makePanner(ac, 0.78);
  chorusSend.connect(chorusDelayL);
  chorusSend.connect(chorusDelayR);
  if (chPanL && chPanR) {
    chorusDelayL.connect(chPanL);
    chorusDelayR.connect(chPanR);
    chPanL.connect(chorusWet);
    chPanR.connect(chorusWet);
  } else {
    chorusDelayL.connect(chorusWet);
    chorusDelayR.connect(chorusWet);
  }
  chorusWet.connect(master);

  // Persistent shared picked-bass saturation bus (1 waveshaper TOTAL instead of 1 per bass note!)
  const bassDriveIn = ac.createGain();
  bassDriveIn.gain.setValueAtTime(1, ac.currentTime);
  fixChannels(bassDriveIn, 1);
  const bassPick = ac.createBiquadFilter();
  bassPick.type = 'peaking';
  bassPick.frequency.setValueAtTime(1180, ac.currentTime);
  bassPick.Q.setValueAtTime(1.6, ac.currentTime);
  bassPick.gain.setValueAtTime(6.5, ac.currentTime);
  fixChannels(bassPick, 1);
  const bassShaper = ac.createWaveShaper();
  bassShaper.curve = makeDriveCurve(16, 0.08);
  const bassChorusSend = ac.createGain();
  bassChorusSend.gain.setValueAtTime(0.18, ac.currentTime);
  const bassRevSend = ac.createGain();
  bassRevSend.gain.setValueAtTime(0.08, ac.currentTime);
  bassDriveIn.connect(bassPick);
  bassPick.connect(bassShaper);
  bassShaper.connect(dry);
  bassShaper.connect(bassChorusSend);
  bassChorusSend.connect(chorusSend);
  bassShaper.connect(bassRevSend);
  bassRevSend.connect(reverbSend);

  // Subtle dark tape slap/echo (tucked back so it adds space without sounding SNES-washy)
  const echoSend = ac.createGain();
  echoSend.gain.setValueAtTime(1, ac.currentTime);
  fixChannels(echoSend, 2);
  const delayL = ac.createDelay(0.6);
  delayL.delayTime.setValueAtTime(0.19, ac.currentTime);
  fixChannels(delayL, 2);
  const delayR = ac.createDelay(0.6);
  delayR.delayTime.setValueAtTime(0.265, ac.currentTime);
  fixChannels(delayR, 2);
  const echoFilter = ac.createBiquadFilter();
  echoFilter.type = 'lowpass';
  echoFilter.frequency.setValueAtTime(1950, ac.currentTime);
  fixChannels(echoFilter, 2);
  const fbL = ac.createGain();
  fbL.gain.setValueAtTime(0.22, ac.currentTime);
  const fbR = ac.createGain();
  fbR.gain.setValueAtTime(0.19, ac.currentTime);
  const echoWet = ac.createGain();
  echoWet.gain.setValueAtTime(0.16, ac.currentTime);

  echoSend.connect(delayL);
  echoSend.connect(delayR);
  delayL.connect(echoFilter);
  delayR.connect(echoFilter);
  echoFilter.connect(echoWet);
  echoWet.connect(master);
  delayL.connect(fbL);
  fbL.connect(delayR);
  delayR.connect(fbR);
  fbR.connect(delayL);

  // Pre-allocated tiered send buses (0 per-note send GainNode allocations in connectOut!)
  const makePresetSend = (level: number, dest: AudioNode): GainNode => {
    const g = ac.createGain();
    g.gain.setValueAtTime(level, ac.currentTime);
    g.connect(dest);
    return g;
  };
  const revLow = makePresetSend(0.18, reverbSend);
  const revMed = makePresetSend(0.4, reverbSend);
  const revHigh = makePresetSend(0.64, reverbSend);
  const choLow = makePresetSend(0.24, chorusSend);
  const choMed = makePresetSend(0.54, chorusSend);
  const echoLow = makePresetSend(0.16, echoSend);
  const echoMed = makePresetSend(0.34, echoSend);

  master.connect(warmth);
  warmth.connect(comp);
  comp.connect(limiter);
  limiter.connect(ac.destination);

  bus = {
    ctx: ac,
    master,
    warmth,
    dry,
    reverbSend,
    reverbWet,
    revLow,
    revMed,
    revHigh,
    chorusSend,
    choLow,
    choMed,
    echoSend,
    echoWet,
    echoLow,
    echoMed,
    gtrInL,
    gtrInR,
    bassDriveIn,
    noiseBuffer: createNoiseBuffer(ac),
    hatMetallicBuffer: createMetallicBuffer(ac, 0.2, 3.9),
    crashMetallicBuffer: createMetallicBuffer(ac, 0.95, 3.4),
  };
  return bus;
}

interface OutOpts {
  pan?: number;
  reverb?: number;
  chorus?: number;
  echo?: number;
}

function connectOut(b: BgmBus, node: AudioNode, opts: number | OutOpts = 0): void {
  const { pan = 0, reverb = 0, chorus = 0, echo = 0 } =
    typeof opts === 'number' ? { reverb: opts * 0.65, echo: opts * 0.45 } : opts;
  const ac = b.ctx;
  const p = Math.abs(pan) >= 0.08 ? makePanner(ac, pan) : null;
  const src: AudioNode = p ? (node.connect(p), p) : node;
  src.connect(b.dry);
  if (reverb >= 0.5) src.connect(b.revHigh);
  else if (reverb >= 0.28) src.connect(b.revMed);
  else if (reverb > 0) src.connect(b.revLow);
  if (chorus >= 0.4) node.connect(b.choMed);
  else if (chorus > 0) node.connect(b.choLow);
  if (echo >= 0.26) src.connect(b.echoMed);
  else if (echo > 0) src.connect(b.echoLow);
}

// ── Instrument Voices ───────────────────────────────────────────────────────

function playLeadNote(
  b: BgmBus,
  voice: LeadVoice,
  midi: number,
  when: number,
  duration: number,
  vel: number
): void {
  const ac = b.ctx;
  const freq = midiToFreq(midi);
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';

  let osc1Type: OscillatorType = 'sawtooth';
  let osc2Type: OscillatorType = 'triangle';
  let detuneCents = 7;
  let osc2Octave = 0;
  let osc2Gain = 0.45;
  let attack = 0.014;
  let release = Math.min(0.18, duration * 0.35);
  let cutoffStart = 2800;
  let cutoffPeak = 4200;
  let filterQ = 1.2;
  let peak = 0.16 * vel;
  let echoAmt = 0.5;
  let vibDepth = 4.5;

  switch (voice) {
    case 'brass':
      osc1Type = 'sawtooth';
      osc2Type = 'sawtooth';
      detuneCents = 9;
      osc2Gain = 0.55;
      attack = 0.022;
      cutoffStart = 1200;
      cutoffPeak = 3400;
      filterQ = 1.6;
      peak = 0.145 * vel;
      echoAmt = 0.42;
      break;
    case 'square_lead':
      osc1Type = 'square';
      osc2Type = 'triangle';
      detuneCents = 7;
      osc2Gain = 0.65;
      attack = 0.016;
      cutoffStart = 1450;
      cutoffPeak = 2500;
      filterQ = 0.7;
      peak = 0.112 * vel;
      echoAmt = 0.5;
      vibDepth = 4.5;
      break;
    case 'flute':
      osc1Type = 'triangle';
      osc2Type = 'sine';
      detuneCents = 3;
      osc2Octave = 12;
      osc2Gain = 0.28;
      attack = 0.032;
      release = Math.min(0.22, duration * 0.4);
      cutoffStart = 2000;
      cutoffPeak = 3200;
      filterQ = 0.5;
      peak = 0.21 * vel;
      echoAmt = 0.6;
      vibDepth = 6;
      break;
    case 'saw_hero':
      osc1Type = 'sawtooth';
      osc2Type = 'square';
      detuneCents = 10;
      osc2Gain = 0.28;
      attack = 0.014;
      cutoffStart = 1500;
      cutoffPeak = 3600;
      filterQ = 1.35;
      peak = 0.128 * vel;
      echoAmt = 0.46;
      vibDepth = 6;
      break;
    case 'bell_lead':
      osc1Type = 'sine';
      osc2Type = 'triangle';
      detuneCents = 4;
      osc2Octave = 12;
      osc2Gain = 0.42;
      attack = 0.006;
      release = Math.min(0.32, Math.max(0.16, duration * 0.65));
      cutoffStart = 3800;
      cutoffPeak = 5200;
      filterQ = 0.6;
      peak = 0.18 * vel;
      echoAmt = 0.65;
      vibDepth = 2.5;
      break;
    case 'organ_lead':
      osc1Type = 'sawtooth';
      osc2Type = 'square';
      detuneCents = 8;
      osc2Octave = 12;
      osc2Gain = 0.32;
      attack = 0.016;
      release = Math.min(0.16, duration * 0.25);
      cutoffStart = 1900;
      cutoffPeak = 3500;
      filterQ = 1.4;
      peak = 0.13 * vel;
      echoAmt = 0.55;
      vibDepth = 3.5;
      break;
    case 'crystal':
      osc1Type = 'triangle';
      osc2Type = 'sine';
      detuneCents = 2;
      osc2Octave = 12;
      osc2Gain = 0.5;
      attack = 0.012;
      release = Math.min(0.36, Math.max(0.18, duration * 0.7));
      cutoffStart = 3200;
      cutoffPeak = 5000;
      filterQ = 0.8;
      peak = 0.175 * vel;
      echoAmt = 0.75;
      vibDepth = 3.5;
      break;
  }

  filter.Q.setValueAtTime(filterQ, when);
  filter.frequency.setValueAtTime(cutoffStart, when);
  filter.frequency.linearRampToValueAtTime(cutoffPeak, when + Math.min(0.06, duration * 0.35));
  filter.frequency.exponentialRampToValueAtTime(Math.max(500, cutoffStart), when + duration);

  const osc1 = ac.createOscillator();
  osc1.type = osc1Type;
  osc1.frequency.setValueAtTime(freq, when);
  osc1.detune.setValueAtTime(-detuneCents * 0.5, when);

  const osc2 = ac.createOscillator();
  osc2.type = osc2Type;
  osc2.frequency.setValueAtTime(midiToFreq(midi + osc2Octave), when);
  osc2.detune.setValueAtTime(detuneCents * 0.5, when);

  const g2 = ac.createGain();
  g2.gain.setValueAtTime(osc2Gain, when);

  // Subtle vibrato on sustained notes
  if (duration >= 0.24 && vibDepth > 0) {
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    lfo.frequency.setValueAtTime(5.6, when);
    lfoGain.gain.setValueAtTime(0, when);
    lfoGain.gain.linearRampToValueAtTime(vibDepth, when + Math.min(0.18, duration * 0.55));
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.detune);
    lfoGain.connect(osc2.detune);
    lfo.start(when);
    lfo.stop(when + duration + release + 0.04);
  }

  osc1.connect(filter);
  osc2.connect(g2);
  g2.connect(filter);
  filter.connect(gain);

  const sustainEnd = Math.max(when + attack + 0.02, when + duration - release * 0.5);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + attack);
  gain.gain.setValueAtTime(peak * 0.84, sustainEnd);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + release);

  connectOut(b, gain, { pan: 0, reverb: echoAmt * 0.62, chorus: 0.34, echo: echoAmt * 0.28 });
  osc1.start(when);
  osc2.start(when);
  const stopAt = when + duration + release + 0.04;
  osc1.stop(stopAt);
  osc2.stop(stopAt);
}

function playCounterNote(b: BgmBus, midi: number, when: number, duration: number, vel: number): void {
  const ac = b.ctx;
  const freq = midiToFreq(midi);
  const osc1 = ac.createOscillator();
  const osc2 = ac.createOscillator();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();
  osc1.type = 'sawtooth';
  osc2.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, when);
  osc2.frequency.setValueAtTime(freq, when);
  osc1.detune.setValueAtTime(-6, when);
  osc2.detune.setValueAtTime(6, when);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1450, when);
  filter.Q.setValueAtTime(0.8, when);
  const peak = 0.068 * humanizeVel(vel, 0.06);
  const atk = Math.min(0.045, duration * 0.2);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + atk);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.14);
  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  connectOut(b, gain, { pan: 0.28, chorus: 0.52, reverb: 0.48 });
  osc1.start(when);
  osc2.start(when);
  osc1.stop(when + duration + 0.18);
  osc2.stop(when + duration + 0.18);
}

// Growly picked post-punk / metal bass: clean dead-center sub + saturated mid-bite pick + chorus sheen
function playBassNote(b: BgmBus, midi: number, when: number, duration: number, vel = 1, punchy = true): void {
  const ac = b.ctx;
  const freq = midiToFreq(midi);

  // Clean sub fundament stays dead center & tight (avoid sub-audible <45 Hz rumble pumping the limiter)
  const sub = ac.createOscillator();
  const subGain = ac.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(midiToFreq(midi >= 43 ? midi - 12 : midi), when);
  subGain.gain.setValueAtTime(0.0001, when);
  subGain.gain.linearRampToValueAtTime((midi >= 43 ? 0.16 : 0.11) * vel, when + 0.005);
  subGain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.04);
  sub.connect(subGain);
  connectOut(b, subGain, { pan: 0 });

  // Picked gritty mid-bass string routed to the shared bassDriveIn saturation bus (zero per-note waveshapers!)
  const osc = ac.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(freq, when);

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.setValueAtTime(punchy ? 2.2 : 0.9, when);
  filter.frequency.setValueAtTime(punchy ? 2100 : 880, when);
  filter.frequency.exponentialRampToValueAtTime(340, when + Math.min(0.14, duration));

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime((punchy ? 0.14 : 0.1) * vel, when + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.04);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(b.bassDriveIn);

  osc.start(when);
  sub.start(when);
  const stopAt = when + duration + 0.06;
  osc.stop(stopAt);
  sub.stop(stopAt);
}

function playArpNote(
  b: BgmBus,
  wave: OscillatorType,
  midi: number,
  when: number,
  duration: number,
  vel = 0.7
): void {
  const ac = b.ctx;
  const osc = ac.createOscillator();
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();

  osc.type = wave;
  osc.frequency.setValueAtTime(midiToFreq(midi), when);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(
    wave === 'sawtooth' ? 1800 : wave === 'square' ? 1850 : 3000,
    when
  );

  const peak = (wave === 'sine' ? 0.095 : wave === 'square' ? 0.04 : wave === 'sawtooth' ? 0.046 : 0.056) * vel;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.05);

  osc.connect(filter);
  filter.connect(gain);
  const pan = (midi % 2 === 0 ? -0.34 : 0.34);
  connectOut(b, gain, { pan, reverb: 0.32, chorus: 0.42, echo: 0.16 });

  osc.start(when);
  osc.stop(when + duration + 0.07);
}

function playPadChord(
  b: BgmBus,
  style: BgmTrack['padStyle'],
  midis: number[],
  when: number,
  duration: number
): void {
  if (style === 'none') return;
  const ac = b.ctx;
  const filter = ac.createBiquadFilter();
  const gain = ac.createGain();

  filter.type = 'lowpass';
  let wave: OscillatorType = 'triangle';
  let attack = 0.09;
  let release = 0.18;
  let peak = 0.042;
  let cutoff = 1100;
  let echoAmt = 0.48;

  switch (style) {
    case 'swell':
      wave = 'sawtooth';
      attack = 0.16;
      release = 0.28;
      peak = 0.028;
      cutoff = 920;
      break;
    case 'stabs':
      wave = 'sawtooth';
      attack = 0.012;
      release = 0.11;
      peak = 0.048;
      cutoff = 1850;
      echoAmt = 0.28;
      break;
    case 'choir':
      wave = 'triangle';
      attack = 0.18;
      release = 0.34;
      peak = 0.046;
      cutoff = 1350;
      echoAmt = 0.6;
      break;
    case 'organ':
      wave = 'sawtooth';
      attack = 0.025;
      release = 0.16;
      peak = 0.036;
      cutoff = 1480;
      echoAmt = 0.55;
      break;
    case 'shimmer':
      wave = 'sine';
      attack = 0.14;
      release = 0.32;
      peak = 0.044;
      cutoff = 2600;
      echoAmt = 0.62;
      break;
  }

  filter.frequency.setValueAtTime(cutoff, when);
  filter.Q.setValueAtTime(0.8, when);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + Math.min(attack, duration * 0.4));
  gain.gain.setValueAtTime(peak * 0.85, Math.max(when + attack, when + duration - release * 0.4));
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + release);

  filter.connect(gain);
  connectOut(b, gain, echoAmt);

  for (const m of midis) {
    const osc = ac.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(midiToFreq(m), when);
    osc.connect(filter);
    osc.start(when);
    osc.stop(when + duration + release + 0.04);
  }
}

// ── Layered Humanized Drums (pre-baked metallic cymbal buffers: 1 node instead of 6!) ─

function playMetallicLayer(
  b: BgmBus,
  buffer: AudioBuffer,
  when: number,
  dur: number,
  vel: number,
  hpHz: number,
  pan: number,
  reverb: number
): void {
  const ac = b.ctx;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.setValueAtTime(0.97 + Math.random() * 0.06, when);

  const hp = ac.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(hpHz, when);

  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(vel, when + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  src.connect(hp);
  hp.connect(g);
  connectOut(b, g, { pan, reverb });
  src.start(when);
  src.stop(when + dur + 0.02);
}

function playKick(b: BgmBus, when: number, vel = 1): void {
  const ac = b.ctx;
  const v = humanizeVel(vel, 0.05);
  // Deep sub punch
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(162, when);
  osc.frequency.exponentialRampToValueAtTime(41, when + 0.095);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(0.28 * v, when + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.165);
  osc.connect(gain);
  connectOut(b, gain, { pan: 0, reverb: 0.06 });
  osc.start(when);
  osc.stop(when + 0.18);

  // Tight beater click transient so kick cuts right through heavy guitars
  const click = ac.createBufferSource();
  click.buffer = b.noiseBuffer;
  const bp = ac.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2900, when);
  bp.Q.setValueAtTime(2.2, when);
  const cg = ac.createGain();
  cg.gain.setValueAtTime(0.0001, when);
  cg.gain.linearRampToValueAtTime(0.11 * v, when + 0.0015);
  cg.gain.exponentialRampToValueAtTime(0.0001, when + 0.022);
  click.connect(bp);
  bp.connect(cg);
  connectOut(b, cg, { pan: 0 });
  click.start(when);
  click.stop(when + 0.03);
}

function playSnare(b: BgmBus, when: number, vel = 1, metallic = false): void {
  const ac = b.ctx;
  const v = humanizeVel(vel, 0.06);
  const src = ac.createBufferSource();
  src.buffer = b.noiseBuffer;
  const filter = ac.createBiquadFilter();
  filter.type = metallic ? 'bandpass' : 'highpass';
  filter.frequency.setValueAtTime(metallic ? 2350 : 1450, when);
  if (metallic) filter.Q.setValueAtTime(2.2, when);

  // Snappy wire burst routed into dark post-punk room reverb!
  const ng = ac.createGain();
  ng.gain.setValueAtTime(0.0001, when);
  ng.gain.linearRampToValueAtTime((metallic ? 0.17 : 0.145) * v, when + 0.003);
  ng.gain.exponentialRampToValueAtTime(0.0001, when + (metallic ? 0.18 : 0.14));
  src.connect(filter);
  filter.connect(ng);
  connectOut(b, ng, { pan: 0.04, reverb: 0.56 });
  src.start(when);
  src.stop(when + 0.2);

  // Tuned drum shell body
  const body = ac.createOscillator();
  const bg = ac.createGain();
  body.type = 'triangle';
  body.frequency.setValueAtTime(metallic ? 275 : 212, when);
  body.frequency.exponentialRampToValueAtTime(106, when + 0.075);
  bg.gain.setValueAtTime(0.115 * v, when);
  bg.gain.exponentialRampToValueAtTime(0.0001, when + 0.095);
  body.connect(bg);
  connectOut(b, bg, { pan: 0, reverb: 0.22 });
  body.start(when);
  body.stop(when + 0.11);
}

function playHat(b: BgmBus, when: number, vel = 0.6, open = false): void {
  const ac = b.ctx;
  const v = humanizeVel(vel, 0.1);
  const dur = open ? 0.16 : 0.036;
  playMetallicLayer(b, b.hatMetallicBuffer, when, dur, 0.036 * v, 6800, -0.28, open ? 0.22 : 0.06);
  const src = ac.createBufferSource();
  src.buffer = b.noiseBuffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(8400, when);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.03 * v, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur * 0.85);
  src.connect(filter);
  filter.connect(gain);
  connectOut(b, gain, { pan: -0.28, reverb: open ? 0.16 : 0.04 });
  src.start(when);
  src.stop(when + dur + 0.02);
}

function playCrash(b: BgmBus, when: number, vel = 0.85): void {
  const ac = b.ctx;
  const v = humanizeVel(vel, 0.06);
  playMetallicLayer(b, b.crashMetallicBuffer, when, 0.88, 0.042 * v, 4200, 0.36, 0.42);
  const src = ac.createBufferSource();
  src.buffer = b.noiseBuffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(4800, when);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.068 * v, when);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.78);
  src.connect(filter);
  filter.connect(gain);
  connectOut(b, gain, { pan: 0.36, reverb: 0.42 });
  src.start(when);
  src.stop(when + 0.84);
}

function playTimpani(b: BgmBus, midi: number, when: number, vel = 0.9): void {
  const ac = b.ctx;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(midiToFreq(midi + 4), when);
  osc.frequency.exponentialRampToValueAtTime(midiToFreq(midi), when + 0.06);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(0.24 * vel, when + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.42);
  osc.connect(gain);
  connectOut(b, gain, 0.38);
  osc.start(when);
  osc.stop(when + 0.45);
}

// Double-tracked stereo metal rhythm guitar feeding shared gtrInL/gtrInR amp buses (zero per-note waveshapers!)
function playPowerChord(
  b: BgmBus,
  rootMidi: number,
  when: number,
  duration: number,
  vel = 0.85,
  bright = false,
  palmMute = false
): void {
  const ac = b.ctx;
  const v = humanizeVel(vel, 0.05);
  // Crisp 2-osc power dyad on fast palm-mutes (-33% oscillators & cleaner articulation!), 3-osc on open ring chords
  const notes = palmMute ? [rootMidi, rootMidi + 7] : [rootMidi, rootMidi + 7, rootMidi + 12];
  const takes = [
    { dest: b.gtrInL, delay: 0, detune: -9 },
    { dest: b.gtrInR, delay: 0.0085, detune: 9 },
  ];

  const effDur = palmMute ? Math.min(duration, 0.088) : duration;

  for (const take of takes) {
    const start = when + take.delay;
    const gain = ac.createGain();
    const peak = (palmMute ? 0.19 : bright ? 0.22 : 0.2) * v;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.005);
    if (palmMute) {
      gain.gain.exponentialRampToValueAtTime(0.0001, start + effDur);
    } else {
      gain.gain.setValueAtTime(peak * 0.8, Math.max(start + 0.01, start + effDur * 0.58));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + effDur + 0.06);
    }

    let lastOsc: OscillatorNode | null = null;
    for (let i = 0; i < notes.length; i++) {
      const osc = ac.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(midiToFreq(notes[i]), start);
      osc.detune.setValueAtTime(take.detune + (i - 1) * 4, start);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + effDur + 0.08);
      lastOsc = osc;
    }

    gain.connect(take.dest);
    if (lastOsc) {
      lastOsc.onended = () => {
        try { gain.disconnect(); } catch { /* ignore */ }
      };
    }
  }
}

// Angular, chorus-drenched post-punk guitar dyads (gives standard battles an immediate moody rock identity!)
function playPostPunkGuitar(
  b: BgmBus,
  midis: readonly number[],
  when: number,
  duration: number,
  vel = 0.65,
  pan = 0.45
): void {
  const ac = b.ctx;
  const hp = ac.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(260, when);
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(3400, when);

  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.068 * humanizeVel(vel, 0.08), when + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.14);

  for (const m of midis) {
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(m), when);
    osc.detune.setValueAtTime((m % 2 === 0 ? -1 : 1) * 5, when);
    osc.connect(hp);
    osc.start(when);
    osc.stop(when + duration + 0.16);
  }
  hp.connect(lp);
  lp.connect(g);
  connectOut(b, g, { pan, chorus: 0.72, reverb: 0.44 });
}

// Warm clean chorused plucked guitar for breezy, dreamy, aerial, and sacred biomes
function playCleanPluckGuitar(
  b: BgmBus,
  midi: number,
  when: number,
  duration: number,
  vel = 0.65,
  pan = 0.42
): void {
  const ac = b.ctx;
  const osc = ac.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(midiToFreq(midi), when);
  const body = ac.createBiquadFilter();
  body.type = 'lowpass';
  body.frequency.setValueAtTime(2900, when);
  body.frequency.exponentialRampToValueAtTime(1100, when + Math.max(0.12, duration));
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(0.085 * humanizeVel(vel, 0.08), when + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.24);
  osc.connect(body);
  body.connect(g);
  connectOut(b, g, { pan, chorus: 0.68, reverb: 0.56 });
  osc.start(when);
  osc.stop(when + duration + 0.28);
}

// Audible wide stereo choir/organ anthem bed layered in Intense & Overdrive
function playEpicChoir(
  b: BgmBus,
  midis: number[],
  when: number,
  duration: number,
  vel = 0.9
): void {
  const ac = b.ctx;
  const hp = ac.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(240, when);

  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2350, when);
  lp.Q.setValueAtTime(0.75, when);

  const gain = ac.createGain();
  const peak = 0.13 * vel;
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.linearRampToValueAtTime(peak, when + Math.min(0.14, duration * 0.25));
  gain.gain.setValueAtTime(peak * 0.85, Math.max(when + 0.15, when + duration - 0.14));
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration + 0.3);

  hp.connect(lp);
  lp.connect(gain);
  connectOut(b, gain, { pan: 0, chorus: 0.48, reverb: 0.62 });

  for (const m of midis) {
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(m), when);
    osc.detune.setValueAtTime((m % 2 === 0 ? -1 : 1) * 8, when);
    osc.connect(hp);
    osc.start(when);
    osc.stop(when + duration + 0.34);
  }
}

function scheduleDrumStep(
  b: BgmBus,
  style: DrumStyle,
  stepInBar: number,
  barInBlock: number,
  blockBarCount: number,
  blockIdx: number,
  globalBar: number,
  energy: BlockEnergy,
  intensity: BgmIntensity,
  chordRootMidi: number,
  when: number
): void {
  // Calm / Shop mode: strip percussion back to a relaxed ambient pulse
  if (intensity === 0) {
    if (stepInBar === 0) playKick(b, when, 0.42);
    if (stepInBar === 8) playHat(b, when, 0.24, true);
    return;
  }

  const isBreakdown = energy === 'breakdown';
  const isIntro = energy === 'intro';
  const isBuild = energy === 'build';
  const isClimax = energy === 'climax';
  const isLastBar = barInBlock === blockBarCount - 1;
  const isSectionStart =
    stepInBar === 0 &&
    ((barInBlock === 0 && (blockIdx === 0 || isClimax || energy === 'full' || energy === 'verse' || intensity >= 2)) ||
      (blockBarCount >= 8 && barInBlock === 4 && (isClimax || intensity >= 2)) ||
      (intensity === 3 && barInBlock % 2 === 0));
  if (isSectionStart && (style !== 'ambient_pulse' || intensity >= 2) && (!isBreakdown || intensity >= 2)) {
    playCrash(b, when, intensity === 3 || style === 'final_boss' || isClimax ? 0.96 : 0.66);
  }

  // Rising snare/timpani fill strictly on the real final bar of a 'build' block (Pre-Chorus -> Chorus!)
  if (isBuild && isLastBar && stepInBar >= 8) {
    if (stepInBar === 8 || stepInBar === 10 || stepInBar === 12 || stepInBar === 13 || stepInBar === 14 || stepInBar === 15) {
      const ramp = 0.55 + ((stepInBar - 8) / 7) * 0.52;
      playSnare(b, when, ramp, style === 'industrial');
      if (stepInBar === 8 || stepInBar === 12) playTimpani(b, chordRootMidi - 24, when, 0.72);
      return;
    }
  }

  // Subtle turn-around snare pickup on end of every 4-bar phrase for natural forward motion
  if (!isBreakdown && !isIntro && barInBlock % 4 === 3 && stepInBar >= 14 && style !== 'ambient_pulse') {
    playSnare(b, when, stepInBar === 14 ? 0.62 : 0.78, style === 'industrial');
  }

  // Half-time atmospheric breakdown for breathing room (kept punchy in intense/overdrive)
  if (isBreakdown && intensity < 2) {
    if (stepInBar === 0) {
      playKick(b, when, 0.62);
      if (style === 'battle_ff6' || style === 'final_boss' || style === 'cathedral') {
        playTimpani(b, chordRootMidi - 24, when, 0.58);
      }
    }
    if (stepInBar === 8) playHat(b, when, 0.32, true);
    if (stepInBar === 10) playKick(b, when, 0.45);
    return;
  }

  // Lighter intro groove lets the main hook jump out cleanly
  if (isIntro && intensity === 1 && stepInBar % 2 === 1 && style !== 'cyber') {
    return;
  }

  const barIdx = globalBar;
  const hitScale = (isIntro && intensity === 1 ? 0.78 : isClimax ? 1.04 : 0.94) * (intensity === 3 ? 1.05 : intensity === 2 ? 1.02 : 1);
  // Track hits fired on this step so boss/overdrive overlays never double-trigger identical transients!
  let didKick = false;
  let didSnare = false;
  let didHat = false;
  let didTimpani = false;
  const kick = (v: number) => { if (!didKick) { didKick = true; playKick(b, when, v); } };
  const snare = (v: number, m = false) => { if (!didSnare) { didSnare = true; playSnare(b, when, v, m); } };
  const hat = (v: number, o = false) => { if (!didHat) { didHat = true; playHat(b, when, v, o); } };
  const timp = (m: number, v: number) => { if (!didTimpani) { didTimpani = true; playTimpani(b, m, when, v); } };

  switch (style) {
    case 'adventure':
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 14) kick(0.85 * hitScale);
      if (stepInBar === 4 || stepInBar === 12) snare(0.8 * hitScale);
      if (stepInBar % 2 === 0) hat((stepInBar % 4 === 2 ? 0.8 : 0.45) * hitScale);
      break;
    case 'rock':
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 8 || stepInBar === 10 || stepInBar === 14) kick(1 * hitScale);
      if (stepInBar === 4 || stepInBar === 12) snare(1 * hitScale);
      if (stepInBar % 2 === 0) hat(0.75 * hitScale, stepInBar === 14);
      break;
    case 'battle_ff6':
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 8 || stepInBar === 11) kick(1 * hitScale);
      if (stepInBar === 4 || stepInBar === 12 || (barIdx % 4 === 3 && stepInBar >= 14)) {
        snare((stepInBar >= 14 ? 0.78 : 1) * hitScale);
      }
      hat((stepInBar % 2 === 0 ? 0.75 : 0.35) * hitScale, stepInBar === 10);
      if (stepInBar === 0 && barIdx % 2 === 0) timp(chordRootMidi - 24, 0.8 * hitScale);
      break;
    case 'final_boss':
      if (stepInBar % 2 === 0 && stepInBar !== 4 && stepInBar !== 12) kick(1.02 * hitScale);
      if (stepInBar === 4 || stepInBar === 12 || (barIdx % 2 === 1 && stepInBar === 15)) snare(1.02 * hitScale);
      hat((stepInBar % 2 === 0 ? 0.82 : 0.42) * hitScale, stepInBar === 6 || stepInBar === 14);
      if (stepInBar === 0 || (barIdx % 4 === 3 && stepInBar === 12)) {
        timp(chordRootMidi - 24, 0.9 * hitScale);
      }
      break;
    case 'tribal':
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 10) kick(0.95 * hitScale);
      if (stepInBar === 4 || stepInBar === 12 || stepInBar === 14) timp(chordRootMidi - 17, 0.65 * hitScale);
      if (stepInBar === 2 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) hat(0.6 * hitScale);
      break;
    case 'cyber':
      if (stepInBar % 4 === 0) kick(0.98 * hitScale);
      if (stepInBar === 4 || stepInBar === 12) snare(0.85 * hitScale);
      if (stepInBar % 2 === 1) hat(0.82 * hitScale, stepInBar === 15);
      else hat(0.32 * hitScale);
      break;
    case 'industrial':
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 10) kick(1 * hitScale);
      if (stepInBar === 4 || stepInBar === 12 || stepInBar === 15) snare(0.95 * hitScale, true);
      if (stepInBar % 2 === 0) hat(0.55 * hitScale);
      break;
    case 'cathedral':
      if (stepInBar === 0 || stepInBar === 8) timp(chordRootMidi - 24, 0.82 * hitScale);
      if (stepInBar === 0 || stepInBar === 10) kick(0.78 * hitScale);
      if (stepInBar === 12) snare(0.7 * hitScale);
      if (stepInBar % 4 === 2) hat(0.45 * hitScale);
      break;
    case 'ambient_pulse':
      if (stepInBar === 0 || stepInBar === 10) kick(0.55 * hitScale);
      if (stepInBar === 8) hat(0.38 * hitScale, true);
      if (stepInBar === 4 || stepInBar === 12) hat(0.25 * hitScale);
      break;
  }

  // Adaptive Metal Gear Rising heavy rock percussion fills gaps cleanly (zero double-stacked hits!)
  if (intensity >= 2) {
    if (stepInBar === 0) {
      timp(chordRootMidi - 24, intensity === 3 ? 0.96 : 0.86);
    }
    if (stepInBar === 2 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
      kick(intensity === 3 ? 0.92 : 0.78);
    }
    if (stepInBar === 4 || stepInBar === 12) {
      snare(intensity === 3 ? 0.96 : 0.78, true);
    }
    if (stepInBar % 2 === 1) {
      hat(intensity === 3 ? 0.58 : 0.42, stepInBar === 15);
    }
    if (intensity === 3 && barInBlock % 2 === 1 && stepInBar >= 12) {
      snare(0.65 + (stepInBar - 12) * 0.11, true);
    }
  }
}

// ── Pattern Scheduling per 16th-note Step ───────────────────────────────────

const DEFAULT_ARRANGEMENT: readonly ArrangementBlock[] = [
  { section: 'A', energy: 'full' },
  { section: 'B', energy: 'full' },
  { section: 'C', energy: 'breakdown' },
  { section: 'D', energy: 'climax' },
];

function getTrackArrangement(track: BgmTrack): readonly ArrangementBlock[] {
  return track.arrangement && track.arrangement.length > 0 ? track.arrangement : DEFAULT_ARRANGEMENT;
}

function getSectionBars(track: BgmTrack, section: ArrangementBlock['section']): readonly BgmBar[] {
  switch (section) {
    case 'A': return track.sectionA;
    case 'B': return track.sectionB;
    case 'C': return track.sectionC;
    case 'D': return track.sectionD;
    case 'E': return track.sectionE && track.sectionE.length > 0 ? track.sectionE : track.sectionD;
  }
}

interface CompiledBlock {
  block: ArrangementBlock;
  section: readonly BgmBar[];
  startBar: number;
  endBar: number;
}

interface CompiledArrangement {
  blocks: CompiledBlock[];
  totalBars: number;
  totalSteps: number;
}

const compiledArrangementCache = new Map<BgmTrackId, CompiledArrangement>();

function getCompiledArrangement(track: BgmTrack): CompiledArrangement {
  const cached = compiledArrangementCache.get(track.id);
  if (cached) return cached;
  const arrangement = getTrackArrangement(track);
  const blocks: CompiledBlock[] = [];
  let cursor = 0;
  for (const blk of arrangement) {
    const sec = getSectionBars(track, blk.section);
    blocks.push({ block: blk, section: sec, startBar: cursor, endBar: cursor + sec.length });
    cursor += sec.length;
  }
  const totalBars = Math.max(1, cursor);
  const compiled: CompiledArrangement = { blocks, totalBars, totalSteps: totalBars * 16 };
  compiledArrangementCache.set(track.id, compiled);
  return compiled;
}

function resolveArrangementStep(
  compiled: CompiledArrangement,
  globalStep: number
): { blockIdx: number; block: ArrangementBlock; section: readonly BgmBar[]; barInBlock: number; globalBar: number; stepInBar: number } {
  const globalBar = Math.floor(globalStep / 16) % compiled.totalBars;
  const stepInBar = globalStep & 15;
  const blocks = compiled.blocks;
  for (let i = 0; i < blocks.length; i++) {
    const cb = blocks[i];
    if (globalBar < cb.endBar) {
      return {
        blockIdx: i,
        block: cb.block,
        section: cb.section,
        barInBlock: globalBar - cb.startBar,
        globalBar,
        stepInBar,
      };
    }
  }
  const first = blocks[0];
  return { blockIdx: 0, block: first.block, section: first.section, barInBlock: 0, globalBar: 0, stepInBar };
}

// Hoisted hot-loop pattern tables (zero per-step array allocations!)
const CLEAN_ARP_STEPS = new Int8Array([-1, -1, -1, 1, -1, -1, 2, -1, 3, -1, -1, 4, -1, -1, 5, -1]);
const ARP_UPDOWN_PAT = [0, 1, 2, 3, 2, 1, 0, 2] as const;
const ARP_BROKEN_PAT = [0, 2, 1, 3, 2, 3, 1, 2] as const;
const SPARKLE_STEP_TO_IDX = new Int8Array([0, -1, -1, 1, -1, -1, 2, -1, -1, -1, 3, -1, -1, 4, -1, -1]);
const BOSS_OSTINATO_OFFSETS = [0, 0, 12, 0, 0, 7, 0, 10, 0, 0, 12, 0, 3, 0, 7, 10] as const;

function scheduleCleanGuitarStyle(
  b: BgmBus,
  style: GuitarStyle,
  chordRootMidi: number,
  intervals: readonly number[],
  stepInBar: number,
  barInBlock: number,
  t: number,
  stepDur: number,
  intensity: BgmIntensity
): void {
  if (style === 'none') return;
  const velScale = intensity === 0 ? 0.56 : 0.86;
  const third = chordRootMidi + intervals[1];
  const fifth = chordRootMidi + intervals[2];

  switch (style) {
    case 'post_punk': {
      // Angular alternating high-string dyads with rests
      const isHit =
        barInBlock % 2 === 0
          ? stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14
          : stepInBar === 2 || stepInBar === 6 || stepInBar === 12;
      if (isHit) {
        const pan = stepInBar % 4 === 0 ? -0.56 : 0.58;
        playPostPunkGuitar(b, [third, fifth], t, stepDur * 2.1, velScale, pan);
      }
      break;
    }
    case 'arpeggio_clean': {
      // Sparkling fingerpicked clean guitar chords
      const idx = stepInBar === 0 ? 0 : CLEAN_ARP_STEPS[stepInBar];
      if (idx >= 0) {
        const iv = idx % 4 === 0 ? 0 : idx % 4 === 1 ? intervals[1] : idx % 4 === 2 ? intervals[2] : (intervals[3] ?? 12);
        const noteMidi = chordRootMidi + iv;
        const pan = idx % 2 === 0 ? -0.46 : 0.48;
        playCleanPluckGuitar(b, noteMidi, t, stepDur * 3.4, velScale * 0.92, pan);
      }
      break;
    }
    case 'chug': {
      // Tight mid-gain palm-muted accent chops on off-beats
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 8 || stepInBar === 11) {
        playPostPunkGuitar(b, [chordRootMidi - 12, chordRootMidi - 5], t, stepDur * 1.1, velScale * 0.78, stepInBar % 4 === 0 ? -0.48 : 0.48);
      }
      break;
    }
    case 'sync_stab': {
      // Sharp industrial staccato off-beat stabs
      if (stepInBar === 2 || stepInBar === 7 || stepInBar === 10 || stepInBar === 15) {
        playPostPunkGuitar(b, [third, fifth], t, stepDur * 0.95, velScale * 0.85, stepInBar % 2 === 0 ? -0.62 : 0.62);
      }
      break;
    }
    case 'gallop_riff': {
      if (stepInBar % 4 === 0 || stepInBar % 4 === 2 || stepInBar % 4 === 3) {
        playPostPunkGuitar(b, [chordRootMidi - 12, chordRootMidi - 5], t, stepDur * 0.85, velScale * 0.7, stepInBar % 4 === 0 ? -0.52 : 0.52);
      }
      break;
    }
    case 'tremolo': {
      // Atmospheric dark shoegaze / western shimmer
      if (stepInBar % 4 === 0 || stepInBar === 10) {
        playCleanPluckGuitar(b, stepInBar % 8 === 0 ? fifth : third, t, stepDur * 3.6, velScale * 0.76, stepInBar % 8 === 0 ? -0.58 : 0.58);
      }
      break;
    }
  }
}

function scheduleBossGuitarRiff(
  b: BgmBus,
  riff: BossRiffStyle,
  chordRootMidi: number,
  stepInBar: number,
  t: number,
  stepDur: number,
  intensity: BgmIntensity
): void {
  const gtrRoot = chordRootMidi - 12;
  const overdrive = intensity === 3;
  let isHit = false;
  let isOpenRing = false;
  let durMult = 0.9;

  switch (riff) {
    case 'gallop':
      isHit = stepInBar % 4 === 0 || stepInBar % 4 === 2 || stepInBar % 4 === 3 || (overdrive && stepInBar === 14);
      isOpenRing = stepInBar === 0 || stepInBar === 8;
      durMult = isOpenRing ? 2.6 : 0.85;
      break;
    case 'sync_drop':
      isHit = stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 8 || stepInBar === 11 || stepInBar === 14 || (overdrive && stepInBar === 15);
      isOpenRing = stepInBar === 0 || stepInBar === 6;
      durMult = isOpenRing ? 2.8 : 0.9;
      break;
    case 'chug_16':
      isHit = overdrive ? stepInBar % 2 === 0 || stepInBar === 3 || stepInBar === 7 || stepInBar === 11 || stepInBar === 14 || stepInBar === 15 : stepInBar % 2 === 0 || stepInBar === 3 || stepInBar === 7 || stepInBar === 11;
      isOpenRing = stepInBar === 0;
      durMult = isOpenRing ? 0.95 : 0.68;
      break;
    case 'tremolo_wall':
      isHit = stepInBar % 4 === 0 || (overdrive && stepInBar % 2 === 0);
      isOpenRing = true;
      durMult = overdrive ? 1.65 : 3.6;
      break;
    case 'half_time':
      isHit = stepInBar === 0 || stepInBar === 8 || (overdrive && (stepInBar === 6 || stepInBar === 14));
      isOpenRing = true;
      durMult = overdrive ? 5.2 : 6.8;
      break;
    case 'industrial_stomp':
      isHit = stepInBar === 0 || stepInBar === 4 || stepInBar === 7 || stepInBar === 10 || stepInBar === 12 || (overdrive && stepInBar === 15);
      isOpenRing = stepInBar === 0 || stepInBar === 12;
      durMult = isOpenRing ? 1.8 : 0.72;
      break;
    case 'cathedral_power':
      isHit = stepInBar === 0 || stepInBar === 6 || stepInBar === 8 || stepInBar === 12 || (overdrive && stepInBar === 14);
      isOpenRing = stepInBar === 0 || stepInBar === 8;
      durMult = isOpenRing ? 4.0 : 1.4;
      break;
  }

  if (isHit) {
    const accent = isOpenRing ? 1.0 : stepInBar % 4 === 0 ? 0.88 : 0.74;
    playPowerChord(b, gtrRoot, t, stepDur * durMult, accent, overdrive, !isOpenRing);
  }
}

function scheduleBossBass(
  b: BgmBus,
  style: BossBassStyle,
  bassRootMidi: number,
  intervals: readonly number[],
  stepInBar: number,
  t: number,
  stepDur: number,
  intensity: BgmIntensity
): void {
  const od = intensity === 3;
  switch (style) {
    case 'pedal_8':
      if (stepInBar % 2 === 0 || (od && stepInBar === 15)) {
        playBassNote(b, bassRootMidi, t, stepDur * 1.4, stepInBar % 4 === 0 ? 1.08 : 0.82, true);
      }
      break;
    case 'gallop':
      if (stepInBar % 4 === 0 || stepInBar % 4 === 2 || stepInBar % 4 === 3) {
        playBassNote(b, bassRootMidi, t, stepDur * 0.92, stepInBar % 4 === 0 ? 1.08 : 0.84, true);
      }
      break;
    case 'sync_drop':
      if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 8 || stepInBar === 11 || stepInBar === 14) {
        const lift = stepInBar === 11 || stepInBar === 14 ? 7 : 0;
        playBassNote(b, bassRootMidi + lift, t, stepDur * 1.2, stepInBar === 0 ? 1.08 : 0.9, true);
      }
      break;
    case 'octave_drive':
      if (stepInBar % 2 === 0 || (od && stepInBar === 7)) {
        const oct = stepInBar % 4 === 2 ? 12 : 0;
        playBassNote(b, bassRootMidi + oct, t, stepDur * 1.1, oct ? 0.86 : 1.06, true);
      }
      break;
    case 'chug_16': {
      const hit = od ? true : stepInBar % 2 === 0 || stepInBar === 3 || stepInBar === 7 || stepInBar === 11 || stepInBar === 15;
      if (hit) {
        const oct = stepInBar === 2 || stepInBar === 10 ? 12 : stepInBar === 14 ? 7 : stepInBar === 15 ? 10 : 0;
        playBassNote(b, bassRootMidi + oct, t, stepDur * 0.88, stepInBar % 4 === 0 ? 1.08 : 0.82, true);
      }
      break;
    }
    case 'walking_drive':
      if (stepInBar % 2 === 0) {
        const idx = Math.floor(stepInBar / 4);
        const offset = idx === 0 ? 0 : idx === 1 ? intervals[1] : idx === 2 ? intervals[2] : intervals[2] + (od ? 3 : 2);
        playBassNote(b, bassRootMidi + offset, t, stepDur * 1.5, stepInBar % 4 === 0 ? 1.04 : 0.82, true);
      }
      break;
  }
}

function scheduleStep(b: BgmBus, track: BgmTrack, compiled: CompiledArrangement, globalStep: number, when: number, stepDur: number): void {
  const { blockIdx, block, section, barInBlock, globalBar, stepInBar } = resolveArrangementStep(compiled, globalStep);
  const energy: BlockEnergy = block.energy ?? 'full';
  const transpose = block.transpose ?? 0;
  const leadOctave = block.leadOctave ?? 0;
  const intensity = currentIntensity;
  const baseVoice: LeadVoice = block.leadVoice ?? track.leadVoice;
  const drumStyle: DrumStyle = block.drumStyle ?? track.drumStyle;
  const bassStyle: BassStyle = block.bassStyle ?? track.bassStyle;
  const arpPattern: ArpPattern = block.arpPattern ?? track.arpPattern;
  const padStyle: PadStyle = block.padStyle ?? track.padStyle;
  const guitarStyle: GuitarStyle = block.guitarStyle ?? track.guitarStyle ?? 'post_punk';
  const bossRiff: BossRiffStyle = track.bossRiff ?? 'sync_drop';
  const bossBass: BossBassStyle = track.bossBass ?? 'chug_16';

  // Transform gentle melody instruments into bold electric/brass boss leads during Intense & Overdrive!
  const leadVoice: LeadVoice =
    intensity >= 2 && (baseVoice === 'flute' || baseVoice === 'crystal' || baseVoice === 'bell_lead' || baseVoice === 'square_lead')
      ? intensity === 3 || blockIdx % 2 === 0
        ? 'saw_hero'
        : 'brass'
      : baseVoice;

  const bar = section[barInBlock];
  const [chordOffset, quality] = bar.chord;
  const intervals = CHORD_INTERVALS[quality];
  const chordRootMidi = track.rootMidi + chordOffset + transpose;
  let bassRootMidi = chordRootMidi + (track.bassTranspose ?? -24);
  while (bassRootMidi > 49) bassRootMidi -= 12;
  while (bassRootMidi < 36) bassRootMidi += 12;

  // Track live chord for key-matched stingers (digivolve)
  lastChordRootMidi = chordRootMidi;

  // Subtle groove swing + gentle human micro-timing drift (downbeats stay rock-solid!)
  const swingOffset = stepInBar % 2 === 1 && track.swing ? stepDur * track.swing : 0;
  const t = humanizeTime(when + swingOffset, stepInBar, 0.0038);

  // 1. Drums (adaptive MGR layering synced to exact biome groove & real block bar count)
  scheduleDrumStep(b, drumStyle, stepInBar, barInBlock, section.length, blockIdx, globalBar, energy, intensity, chordRootMidi, t);

  // 2. Pad / Brass Stabs + Audible Boss Choir/Organ Anthem
  if (padStyle === 'stabs' && intensity >= 1) {
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
      const stabMidis = intervals.slice(0, 3).map((iv) => chordRootMidi - 12 + iv);
      playPadChord(b, 'stabs', stabMidis, t, stepDur * 2.2);
    }
  } else if (stepInBar === 0 && padStyle !== 'none') {
    const padMidis = intervals.slice(0, 4).map((iv) => chordRootMidi - 12 + iv);
    playPadChord(b, padStyle === 'stabs' ? 'swell' : padStyle, padMidis, t, stepDur * 15.2);
  }
  if (intensity >= 2 && stepInBar === 0) {
    const choirMidis = intervals.slice(0, 3).map((iv) => chordRootMidi + iv);
    playEpicChoir(b, choirMidis, t, stepDur * 15.0, intensity === 3 ? 1.0 : 0.62);
  }

  // 2a. Per-biome clean/post-punk guitar identity during Calm & Battle
  if (intensity <= 1 && !(energy === 'breakdown' && block.guitarStyle === undefined && intensity === 0)) {
    scheduleCleanGuitarStyle(b, guitarStyle, chordRootMidi, intervals, stepInBar, barInBlock, t, stepDur, intensity);
  }

  // 2b. Per-biome heavy stereo double-tracked metal rhythm guitar in Intense & Overdrive!
  if (intensity >= 2) {
    scheduleBossGuitarRiff(b, bossRiff, chordRootMidi, stepInBar, t, stepDur, intensity);
  }

  // 3. Bassline — stays true to the biome's groove in Calm/Battle AND Boss/Overdrive!
  const bassPunchy = intensity >= 1;
  if (intensity >= 2) {
    scheduleBossBass(b, bossBass, bassRootMidi, intervals, stepInBar, t, stepDur, intensity);
  } else if (bar.bass && !block.bassStyle) {
    for (const ev of bar.bass) {
      if (ev[0] === stepInBar) {
        playBassNote(b, bassRootMidi + ev[1], t, stepDur * ev[2] * 0.9, (ev[3] ?? 1) * (intensity === 0 ? 0.76 : 1), bassPunchy);
      }
    }
  } else {
    switch (bassStyle) {
      case 'driving_8':
        if (stepInBar % 2 === 0) {
          const oct = stepInBar % 4 === 2 ? 12 : 0;
          playBassNote(b, bassRootMidi + oct, t, stepDur * 1.75, oct ? 0.72 : 1, true);
        }
        break;
      case 'gallop':
        if (stepInBar % 4 === 0 || stepInBar % 4 === 2 || stepInBar % 4 === 3) {
          playBassNote(b, bassRootMidi, t, stepDur * 0.95, stepInBar % 4 === 0 ? 1 : 0.8, true);
        }
        break;
      case 'octave_16':
        if (stepInBar % 2 === 0 || stepInBar === 7 || stepInBar === 15) {
          const oct = stepInBar % 4 === 2 || stepInBar === 7 ? 12 : 0;
          playBassNote(b, bassRootMidi + oct, t, stepDur * 1.15, oct ? 0.78 : 1, true);
        }
        break;
      case 'sync_rock':
        if (stepInBar === 0 || stepInBar === 3 || stepInBar === 6 || stepInBar === 8 || stepInBar === 10 || stepInBar === 14) {
          const fifth = stepInBar === 10 || stepInBar === 14 ? 7 : 0;
          playBassNote(b, bassRootMidi + fifth, t, stepDur * 1.5, 0.98, true);
        }
        break;
      case 'ostinato_boss':
        playBassNote(b, bassRootMidi + BOSS_OSTINATO_OFFSETS[stepInBar], t, stepDur * 0.92, stepInBar % 4 === 0 ? 1 : 0.76, true);
        break;
      case 'pulse_sub':
        if (stepInBar % 4 === 0) {
          playBassNote(b, bassRootMidi, t, stepDur * 3.4, 0.85, false);
        }
        break;
      case 'walking':
        if (stepInBar % 4 === 0) {
          const walk = stepInBar === 0 ? 0 : stepInBar === 4 ? intervals[1] : stepInBar === 8 ? intervals[2] : intervals[2] + 2;
          playBassNote(b, bassRootMidi + walk, t, stepDur * 3.5, 0.88, false);
        }
        break;
      case 'pedal_float':
        if (stepInBar === 0 || stepInBar === 8) {
          playBassNote(b, bassRootMidi + (stepInBar === 8 ? 7 : 0), t, stepDur * 7.2, 0.72, false);
        }
        break;
    }
  }

  // 4. Arpeggio / Chime layer (dynamic density across arrangement blocks & intensity tier)
  const arpLen = intervals.length + 1;
  const arpAt = (idx: number): number => {
    const m = idx % arpLen;
    return m < intervals.length ? intervals[m] : 12;
  };
  const arpBase = chordRootMidi - (arpPattern === 'sparkle' ? 0 : 12);
  const baseArpScale =
    energy === 'intro' ? 0.55 :
    energy === 'breakdown' ? 0.58 :
    energy === 'verse' ? 0.76 :
    energy === 'build' ? 0.68 + (barInBlock / Math.max(1, section.length - 1)) * 0.42 :
    energy === 'climax' ? 1.0 :
    0.88;
  const arpScale =
    baseArpScale * (intensity === 0 ? 0.42 : intensity === 1 ? 1.0 : intensity === 2 ? 1.08 : 1.16);
  switch (arpPattern) {
    case 'fast16':
      playArpNote(b, track.arpWave, arpBase + arpAt(stepInBar), t, stepDur * 0.85, (stepInBar % 4 === 0 ? 0.66 : 0.42) * arpScale);
      break;
    case 'up':
      if (stepInBar % 2 === 0) {
        playArpNote(b, track.arpWave, arpBase + arpAt(stepInBar >> 1), t, stepDur * 1.4, 0.6 * arpScale);
      }
      break;
    case 'down':
      if (stepInBar % 2 === 0) {
        const revIdx = arpLen - 1 - ((stepInBar >> 1) % arpLen);
        playArpNote(b, track.arpWave, arpBase + arpAt(revIdx), t, stepDur * 1.4, 0.6 * arpScale);
      }
      break;
    case 'updown':
      if (stepInBar % 2 === 0) {
        playArpNote(b, track.arpWave, arpBase + arpAt(ARP_UPDOWN_PAT[stepInBar >> 1]), t, stepDur * 1.45, 0.6 * arpScale);
      }
      break;
    case 'broken':
      if (stepInBar % 2 === 0) {
        playArpNote(b, track.arpWave, arpBase + arpAt(ARP_BROKEN_PAT[stepInBar >> 1]), t, stepDur * 1.5, 0.58 * arpScale);
      }
      break;
    case 'sparkle': {
      const idx = SPARKLE_STEP_TO_IDX[stepInBar];
      if (idx >= 0) {
        playArpNote(b, track.arpWave, arpBase + arpAt(idx), t, stepDur * 2.2, 0.66 * arpScale);
      }
      break;
    }
    case 'offbeat':
      if (stepInBar % 4 === 2) {
        playArpNote(b, track.arpWave, arpBase + arpAt(stepInBar >> 2), t, stepDur * 1.6, 0.62 * arpScale);
      }
      break;
    case 'none':
      break;
  }

  // Extra 16th-note shimmer pulse layered on intense/overdrive for sparse tracks
  if (intensity >= 2 && arpPattern !== 'fast16' && arpPattern !== 'none' && stepInBar % 2 === 1) {
    playArpNote(b, 'triangle', arpBase + 12 + arpAt(stepInBar), t, stepDur * 0.7, intensity === 3 ? 0.44 : 0.28);
  }

  // 5. Primary Lead Melody (long 8-bar muted intros gently introduce the motif halfway through!)
  const allowLeadInMutedIntro = block.leadMute && energy === 'intro' && section.length >= 8 && barInBlock >= 4;
  if ((!block.leadMute || allowLeadInMutedIntro) && !block.counterOnly) {
    const introLeadScale = allowLeadInMutedIntro ? 0.78 : 1;
    for (const ev of bar.lead as readonly NoteEvent[]) {
      if (ev[0] === stepInBar) {
        const pitch = track.rootMidi + transpose + leadOctave + ev[1];
        const vel = (ev[3] ?? 1) * introLeadScale * (intensity === 0 ? 0.86 : intensity === 3 ? 1.1 : intensity === 2 ? 1.04 : 1);
        playLeadNote(b, leadVoice, pitch, t, stepDur * ev[2] * 0.96, vel);
        if (intensity === 3) {
          // Soaring octave duet + thick fifth harmony strictly on sustained/accented notes (cleaner & lighter CPU!)
          if (ev[2] >= 4 && (stepInBar === 0 || stepInBar === 8)) {
            playCounterNote(b, pitch - 5, t, stepDur * ev[2] * 0.9, vel * 0.54);
          }
          if (ev[2] >= 4 && pitch + 12 <= 88) {
            playLeadNote(b, 'saw_hero', pitch + 12, t, stepDur * ev[2] * 0.88, vel * 0.44);
          }
        } else if (intensity === 2 && ev[2] >= 4 && stepInBar === 0) {
          playCounterNote(b, pitch - 5, t, stepDur * ev[2] * 0.88, vel * 0.46);
        } else if (energy === 'climax' && stepInBar === 0 && ev[2] >= 4) {
          playCounterNote(b, pitch - 5, t, stepDur * ev[2] * 0.85, vel * 0.36);
        }
      }
    }
  }

  // 6. Warm Counter-line / Harmony Answer
  if (bar.counter && (energy !== 'breakdown' || intensity >= 2 || block.counterOnly)) {
    const counterScale =
      (energy === 'intro' && intensity === 1 ? 0.65 : energy === 'climax' ? 1.05 : 0.88) *
      (intensity === 0 ? 0.48 : intensity === 2 ? 1.12 : intensity === 3 ? 1.2 : 1);
    for (const ev of bar.counter) {
      if (ev[0] === stepInBar) {
        playCounterNote(b, track.rootMidi + transpose + ev[1], t, stepDur * ev[2] * 0.94, (ev[3] ?? 0.6) * counterScale);
      }
    }
  }
}

// ── Scheduler & Crossfade Controller ────────────────────────────────────────

function stopScheduler(): void {
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}

function startScheduler(trackId: BgmTrackId): void {
  const b = ensureBus();
  if (!b) return;
  const track = BGM_TRACKS[trackId];
  if (!track) return;

  stopScheduler();
  currentTrackId = trackId;
  stepIndex = 0;

  const now = b.ctx.currentTime;
  nextNoteTime = now + 0.04;
  b.echoWet.gain.cancelScheduledValues(now);
  b.echoWet.gain.setValueAtTime(track.echoWet * 0.5, now);
  b.reverbWet.gain.cancelScheduledValues(now);
  b.reverbWet.gain.setValueAtTime(0.24 + track.echoWet * 0.38, now);
  b.warmth.frequency.cancelScheduledValues(now);
  b.warmth.frequency.setValueAtTime(intensityWarmthHz(currentIntensity), now);
  b.master.gain.cancelScheduledValues(now);
  b.master.gain.setValueAtTime(0.0001, now);
  b.master.gain.linearRampToValueAtTime(
    Math.max(0.0001, BGM_BASE_VOLUME * track.masterGain * intensityGainMult(currentIntensity) * bgmVolume),
    now + 0.36
  );

  const compiled = getCompiledArrangement(track);
  const totalSteps = compiled.totalSteps;

  schedulerId = window.setInterval(() => {
    if (isPaused() || !bus || currentTrackId !== trackId) return;
    const ac = bus.ctx;
    if (ac.state !== 'running') return;

    // Prevent burst catch-up after tab backgrounding
    if (nextNoteTime < ac.currentTime - 0.15) {
      nextNoteTime = ac.currentTime + 0.04;
    }

    const liveStepDur = 60 / (track.bpm * intensityTempoMult(currentIntensity)) / 4;

    while (nextNoteTime < ac.currentTime + LOOKAHEAD_SEC) {
      scheduleStep(bus, track, compiled, stepIndex, nextNoteTime, liveStepDur);
      nextNoteTime += liveStepDur;
      stepIndex = (stepIndex + 1) % totalSteps;
    }
  }, TICK_MS);
}

function clearFadeTimer(): void {
  if (fadeTimerId !== null) {
    window.clearTimeout(fadeTimerId);
    fadeTimerId = null;
  }
}

function transitionTo(trackId: BgmTrackId | null): void {
  clearFadeTimer();

  if (isPaused() || !trackId) {
    if (bus) {
      const now = bus.ctx.currentTime;
      bus.master.gain.cancelScheduledValues(now);
      bus.master.gain.setTargetAtTime(0.0001, now, 0.035);
    }
    if (backgrounded) {
      stopScheduler();
      currentTrackId = null;
      suspendSharedAudioContext();
      return;
    }
    fadeTimerId = window.setTimeout(() => {
      stopScheduler();
      currentTrackId = null;
      fadeTimerId = null;
      if (mutedFlag || backgrounded) {
        suspendSharedAudioContext();
      }
    }, 140);
    return;
  }

  if (currentTrackId === trackId && schedulerId !== null) {
    return;
  }

  const b = ensureBus();
  if (!b) return;
  if (b.ctx.state === 'suspended') {
    b.ctx.resume().catch(() => {});
  }

  if (currentTrackId !== null && schedulerId !== null) {
    const now = b.ctx.currentTime;
    b.master.gain.cancelScheduledValues(now);
    b.master.gain.setTargetAtTime(0.0001, now, 0.08);
    fadeTimerId = window.setTimeout(() => {
      fadeTimerId = null;
      if (!isPaused() && desiredTrackId === trackId) {
        startScheduler(trackId);
      }
    }, 240);
  } else {
    startScheduler(trackId);
  }
}

function syncFocusState(): void {
  if (typeof document === 'undefined') return;
  const shouldPause = document.hidden || !document.hasFocus();
  if (shouldPause === backgrounded) return;
  backgrounded = shouldPause;
  if (backgrounded) {
    transitionTo(null);
  } else if (!mutedFlag && desiredTrackId) {
    transitionTo(desiredTrackId);
  }
}

function bindUnlockOnce(): void {
  if (unlockBound || typeof window === 'undefined') return;
  unlockBound = true;
  if (typeof document !== 'undefined') {
    backgrounded = document.hidden;
    document.addEventListener('visibilitychange', syncFocusState);
  }
  window.addEventListener('blur', syncFocusState);
  window.addEventListener('focus', syncFocusState);
  const onGesture = () => {
    backgrounded = typeof document !== 'undefined' ? document.hidden : false;
    unlockBgm();
  };
  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });
}

// ── Public API ──────────────────────────────────────────────────────────────

export function unlockBgm(): void {
  if (isPaused() || !desiredTrackId) return;
  const b = ensureBus();
  if (!b) return;
  if (b.ctx.state === 'suspended') {
    b.ctx.resume().then(() => {
      if (!isPaused() && desiredTrackId && (currentTrackId !== desiredTrackId || schedulerId === null)) {
        startScheduler(desiredTrackId);
      }
    }).catch(() => {});
  } else if (currentTrackId !== desiredTrackId || schedulerId === null) {
    startScheduler(desiredTrackId);
  }
}

function applyIntensity(level: BgmIntensity): void {
  const prev = currentIntensity;
  currentIntensity = level;
  if (!bus || isPaused() || bus.ctx.state !== 'running') return;
  const now = bus.ctx.currentTime;

  // Smoothly sweep master warmth filter & volume directly on the beat (no restart, no jarring stinger burst!)
  bus.warmth.frequency.cancelScheduledValues(now);
  bus.warmth.frequency.setTargetAtTime(intensityWarmthHz(level), now, level > prev ? 0.1 : 0.32);

  if (currentTrackId && schedulerId !== null) {
    const track = BGM_TRACKS[currentTrackId];
    bus.master.gain.cancelScheduledValues(now);
    bus.master.gain.setTargetAtTime(
      Math.max(0.0001, BGM_BASE_VOLUME * track.masterGain * intensityGainMult(level) * bgmVolume),
      now,
      level > prev ? 0.12 : 0.3
    );
  }
}

export function setBgmTrack(trackId: BgmTrackId | null): void {
  baseTrackId = trackId;
  const target = previewTrackId ?? baseTrackId;
  desiredTrackId = target;
  bindUnlockOnce();
  if (previewTrackId !== null) return;
  if (isPaused()) return;
  if (typeof window === 'undefined') return;

  // Avoid creating a suspended AudioContext before any gesture; start immediately once unlocked
  if (!bus && target) {
    const ac = getSharedAudioContext();
    if (!ac) return;
    if (ac.state === 'running') {
      transitionTo(target);
    }
    return;
  }
  transitionTo(target);
}

export function setBgmMuted(muted: boolean): void {
  mutedFlag = muted;
  bindUnlockOnce();
  if (muted) {
    transitionTo(null);
  } else if (desiredTrackId && !backgrounded) {
    transitionTo(desiredTrackId);
  }
}

export function setBgmVolume(volume: number): void {
  const prev = bgmVolume;
  bgmVolume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 1));
  if (bgmVolume <= 0 && prev > 0) {
    transitionTo(null);
    return;
  }
  if (prev <= 0 && bgmVolume > 0) {
    if (!mutedFlag && !backgrounded && desiredTrackId) {
      transitionTo(desiredTrackId);
    }
    return;
  }
  if (!bus || isPaused() || bus.ctx.state !== 'running') return;
  if (currentTrackId && schedulerId !== null) {
    const now = bus.ctx.currentTime;
    const track = BGM_TRACKS[currentTrackId];
    bus.master.gain.cancelScheduledValues(now);
    bus.master.gain.setTargetAtTime(
      Math.max(0.0001, BGM_BASE_VOLUME * track.masterGain * intensityGainMult(currentIntensity) * bgmVolume),
      now,
      0.03
    );
  }
}

export function setBgmIntensity(level: BgmIntensity): void {
  baseIntensity = level;
  if (previewIntensity !== null) return;
  applyIntensity(level);
}

export function setBgmPreview(trackId: BgmTrackId, intensity: BgmIntensity = 1): void {
  previewTrackId = trackId;
  previewIntensity = intensity;
  desiredTrackId = trackId;
  bindUnlockOnce();
  applyIntensity(intensity);
  if (isPaused() || typeof window === 'undefined') return;
  if (!bus) {
    const ac = getSharedAudioContext();
    if (!ac) return;
    if (ac.state === 'running') {
      transitionTo(trackId);
    } else {
      ac.resume().then(() => {
        if (!isPaused() && desiredTrackId === trackId) {
          transitionTo(trackId);
        }
      }).catch(() => {});
    }
    return;
  }
  transitionTo(trackId);
}

export function clearBgmPreview(): void {
  if (previewTrackId === null && previewIntensity === null) return;
  previewTrackId = null;
  previewIntensity = null;
  desiredTrackId = baseTrackId;
  applyIntensity(baseIntensity);
  if (isPaused() || typeof window === 'undefined') return;
  transitionTo(baseTrackId);
}

export function triggerBgmStinger(kind: BgmStinger): void {
  const b = bus;
  if (isPaused() || !b || b.ctx.state !== 'running') return;
  const now = b.ctx.currentTime + 0.01;
  const root = lastChordRootMidi;

  if (kind === 'digivolve') {
    const ivs = [0, 4, 7, 12];
    ivs.forEach((iv, i) => {
      playLeadNote(b, 'crystal', root + iv, now + i * 0.075, 0.48, 0.78);
    });
    playEpicChoir(b, [root, root + 7, root + 12], now + 0.16, 0.9, 0.85);
  }
}

export function stopBgm(): void {
  desiredTrackId = null;
  transitionTo(null);
}

export function resolveBgmTrack(screen: string, run: RunState | null): BgmTrackId {
  if (screen !== 'BATTLE' || !run) return 'title';
  return run.biomeId in BGM_TRACKS ? run.biomeId : 'file_forest';
}

export function resolveBgmIntensity(screen: string, run: RunState | null): BgmIntensity {
  if (screen !== 'BATTLE' || !run) return 1;
  if (run.phase === 'SHOP' || run.phase === 'BIOME_SELECT' || run.phase === 'WAVE_CLEAR') return 0;
  if (run.phase === 'RUN_END') return run.victory ? 1 : 0;

  const enemyMaxHp = Math.max(1, run.enemy.maxHp);
  const enemyHpRatio = run.enemy.hp / enemyMaxHp;
  const shieldsBroken = run.enemy.bossShieldsBroken ?? 0;

  const aliveParty = run.party.filter((m) => m.hp > 0);
  const activeMon = run.party[run.activeIdx];
  const activeHpRatio = activeMon ? activeMon.hp / Math.max(1, activeMon.maxHp) : 1;
  const playerLastStand =
    (aliveParty.length === 1 && activeHpRatio <= 0.4) || activeHpRatio <= 0.25;

  // Final Boss (Classic Wave 100, Endless every 50 waves): starts fierce, erupts into Overdrive on first break or <= 65% HP
  if (isFinalBossWave(run.wave, run.mode)) {
    return enemyHpRatio <= 0.65 || shieldsBroken > 0 || playerLastStand ? 3 : 2;
  }

  // Biome / Wave %10 Boss: Intense baseline -> Overdrive on shield break, <= 40% HP, or last stand
  if (run.enemy.isBoss || run.wave % 10 === 0) {
    return enemyHpRatio <= 0.4 || shieldsBroken > 0 || playerLastStand ? 3 : 2;
  }

  // Rival Tamer Duel: Intense baseline -> Overdrive on their final Digimon or last stand
  if (run.enemyTamer) {
    const tamerAlive = run.enemyTamer.team.filter((m) => m.hp > 0).length;
    return (tamerAlive <= 1 && enemyHpRatio <= 0.7) || playerLastStand ? 3 : 2;
  }

  // Standard wild battle: escalates into Intense if the player is on the ropes!
  return playerLastStand ? 2 : 1;
}
