type SfxType =
  | 'cursor'
  | 'confirm'
  | 'back'
  | 'hit'
  | 'crit'
  | 'weak'
  | 'resist'
  | 'miss'
  | 'heal'
  | 'scan'
  | 'capture'
  | 'evo'
  | 'faint'
  | 'hatch'
  | 'victory'
  | 'buy'
  | 'boss_intro'
  | 'tamer_intro'
  | 'shield_break'
  | 'gacha_drop'
  | 'gacha_upgrade'
  | 'egg_crack'
  | 'hatch_rare'
  | 'hatch_epic'
  | 'hatch_legendary';

let ctx: AudioContext | null = null;
let mutedFlag = false;
let sfxVolume = 1;
let sfxBus: { ctx: AudioContext; gain: GainNode } | null = null;

export function setAudioMuted(muted: boolean): void {
  mutedFlag = muted;
}

export function setSfxVolume(volume: number): void {
  sfxVolume = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 1));
  if (sfxBus) {
    sfxBus.gain.gain.setTargetAtTime(sfxVolume, sfxBus.ctx.currentTime, 0.015);
  }
}

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function suspendSharedAudioContext(): void {
  if (ctx && ctx.state === 'running') {
    ctx.suspend().catch(() => {});
  }
}

export function getSfxContext(): AudioContext | null {
  if (mutedFlag || sfxVolume <= 0) return null;
  return getSharedAudioContext();
}

export function getSfxDestination(ac: AudioContext): AudioNode {
  if (sfxBus && sfxBus.ctx === ac) return sfxBus.gain;
  const gain = ac.createGain();
  gain.gain.value = sfxVolume;
  if (typeof ac.createDynamicsCompressor === 'function') {
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -4;
    comp.knee.value = 8;
    comp.ratio.value = 8;
    comp.attack.value = 0.002;
    comp.release.value = 0.12;
    gain.connect(comp);
    comp.connect(ac.destination);
  } else {
    gain.connect(ac.destination);
  }
  sfxBus = { ctx: ac, gain };
  return gain;
}

function getCtx(): AudioContext | null {
  return getSfxContext();
}

function tone(
  ac: AudioContext,
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'square',
  gainPeak = 0.06,
  delay = 0
): void {
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(getSfxDestination(ac));
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSfx(sfx: SfxType): void {
  const ac = getCtx();
  if (!ac) return;

  switch (sfx) {
    case 'cursor':
      tone(ac, 660, 740, 0.045, 'square', 0.035);
      break;
    case 'confirm':
      tone(ac, 520, 780, 0.08, 'triangle', 0.06);
      break;
    case 'back':
      tone(ac, 420, 260, 0.07, 'triangle', 0.05);
      break;
    case 'hit':
      tone(ac, 200, 72, 0.12, 'sawtooth', 0.08);
      break;
    case 'weak':
      tone(ac, 320, 120, 0.11, 'sawtooth', 0.08);
      tone(ac, 620, 880, 0.12, 'square', 0.05, 0.05);
      break;
    case 'crit':
      tone(ac, 240, 80, 0.16, 'sawtooth', 0.1);
      tone(ac, 880, 1320, 0.18, 'square', 0.06, 0.04);
      break;
    case 'resist':
      tone(ac, 150, 100, 0.1, 'triangle', 0.06);
      break;
    case 'miss':
      tone(ac, 360, 200, 0.12, 'sine', 0.04);
      break;
    case 'heal':
      tone(ac, 440, 440, 0.08, 'triangle', 0.055, 0);
      tone(ac, 554, 554, 0.08, 'triangle', 0.055, 0.07);
      tone(ac, 659, 659, 0.12, 'triangle', 0.06, 0.14);
      break;
    case 'scan':
      tone(ac, 780, 1180, 0.14, 'sine', 0.055, 0);
      tone(ac, 980, 1380, 0.14, 'sine', 0.05, 0.1);
      break;
    case 'capture':
      [523, 659, 784, 1046].forEach((n, i) => tone(ac, n, n, 0.12, 'square', 0.045, i * 0.08));
      break;
    case 'evo':
      [392, 494, 587, 784, 988, 1175].forEach((n, i) => tone(ac, n, n, 0.16, 'triangle', 0.065, i * 0.09));
      break;
    case 'faint':
      tone(ac, 280, 70, 0.36, 'sawtooth', 0.07);
      break;
    case 'hatch':
      [523, 659, 784, 988, 1046].forEach((n, i) => tone(ac, n, n * 1.01, 0.15, 'triangle', 0.065, i * 0.09));
      break;
    case 'victory':
      [523, 659, 784, 659, 1046].forEach((n, i) => tone(ac, n, n, 0.14, 'square', 0.045, i * 0.085));
      break;
    case 'buy':
      tone(ac, 880, 1175, 0.08, 'triangle', 0.055, 0);
      tone(ac, 1175, 1568, 0.1, 'triangle', 0.05, 0.06);
      break;
    case 'boss_intro':
      tone(ac, 110, 92, 0.32, 'sawtooth', 0.08, 0);
      tone(ac, 165, 138, 0.32, 'sawtooth', 0.06, 0.08);
      tone(ac, 220, 110, 0.48, 'square', 0.05, 0.18);
      break;
    case 'tamer_intro':
      // Warning chirp
      tone(ac, 988, 1319, 0.06, 'square', 0.045, 0);
      tone(ac, 1319, 988, 0.055, 'square', 0.04, 0.065);
      // Rising challenger sting
      tone(ac, 392, 392, 0.08, 'square', 0.045, 0.14);
      tone(ac, 523, 523, 0.08, 'square', 0.045, 0.21);
      tone(ac, 659, 659, 0.1, 'triangle', 0.06, 0.29);
      // Silhouette -> Full-color snap impact
      tone(ac, 185, 68, 0.22, 'sawtooth', 0.085, 0.42);
      tone(ac, 784, 1046, 0.32, 'triangle', 0.075, 0.42);
      tone(ac, 523, 523, 0.28, 'sine', 0.05, 0.46);
      break;
    case 'shield_break':
      tone(ac, 520, 140, 0.2, 'sawtooth', 0.09, 0);
      tone(ac, 1280, 420, 0.16, 'triangle', 0.07, 0.03);
      tone(ac, 180, 68, 0.26, 'square', 0.06, 0.08);
      break;
    case 'gacha_drop':
      tone(ac, 360, 210, 0.07, 'triangle', 0.055, 0);
      tone(ac, 520, 660, 0.06, 'sine', 0.035, 0.04);
      break;
    case 'gacha_upgrade':
      tone(ac, 440, 880, 0.14, 'sawtooth', 0.05, 0);
      tone(ac, 659, 1318, 0.18, 'triangle', 0.065, 0.05);
      tone(ac, 988, 1568, 0.22, 'sine', 0.055, 0.12);
      break;
    case 'egg_crack':
      tone(ac, 780, 190, 0.07, 'square', 0.055, 0);
      tone(ac, 1240, 320, 0.06, 'sawtooth', 0.04, 0.025);
      break;
    case 'hatch_rare':
      [523, 659, 784, 1046].forEach((n, i) => tone(ac, n, n * 1.01, 0.16, 'triangle', 0.065, i * 0.07));
      tone(ac, 1046, 1318, 0.2, 'sine', 0.045, 0.24);
      break;
    case 'hatch_epic':
      [440, 554, 659, 880, 1109, 1318].forEach((n, i) => tone(ac, n, n * 1.01, 0.18, 'triangle', 0.065, i * 0.065));
      tone(ac, 880, 1760, 0.28, 'sine', 0.04, 0.34);
      break;
    case 'hatch_legendary':
      tone(ac, 261, 523, 0.22, 'sawtooth', 0.045, 0);
      [523, 659, 784, 1046, 1318, 1568].forEach((n, i) => tone(ac, n, n * 1.01, 0.24, 'triangle', 0.075, 0.08 + i * 0.075));
      tone(ac, 1046, 1046, 0.45, 'sine', 0.05, 0.52);
      tone(ac, 1568, 1568, 0.48, 'sine', 0.05, 0.55);
      break;
  }
}
