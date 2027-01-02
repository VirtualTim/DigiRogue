import { MoveDef } from '../types/game';
import { MoveVfxSpec } from '../data/moveVfx/types';
import { getSfxContext, getSfxDestination } from './audio';

export type MoveSfxFamily =
  | 'lightning'
  | 'thunder_sky'
  | 'electric_blade'
  | 'fireball'
  | 'flamethrower'
  | 'solar_boom'
  | 'bubble'
  | 'water_splash'
  | 'hydro_beam'
  | 'ice'
  | 'wind_gust'
  | 'feather_flutter'
  | 'whip_snap'
  | 'web_twang'
  | 'poison_sludge'
  | 'plant_bloom'
  | 'earth_quake'
  | 'drill'
  | 'blade_slash'
  | 'claw_rip'
  | 'darkness_claw'
  | 'punch_impact'
  | 'gunshot'
  | 'missile_boom'
  | 'rail_beam'
  | 'soul_beam'
  | 'holy_chime'
  | 'dark_void'
  | 'bat_swarm'
  | 'clock_time'
  | 'music_serenade'
  | 'music_sorrow'
  | 'music_frog'
  | 'dream_sleep'
  | 'buff_shield'
  | 'buff_overclock'
  | 'buff_power'
  | 'heal_chime'
  | 'heal_water';

export interface PlayMoveSfxOptions {
  move: Pick<MoveDef, 'id' | 'name' | 'element' | 'category' | 'power' | 'statusEffect'>;
  spec: MoveVfxSpec;
  actor: 'player' | 'enemy';
  speed?: number;
  hit?: boolean;
  crit?: boolean;
  hitIdx?: number;
}

interface SharedBuffers {
  ctx: AudioContext;
  white: AudioBuffer;
  pink: AudioBuffer;
  crackle: AudioBuffer;
  metal: AudioBuffer;
}

const MAX_ACTIVE_VOICES = 4;
const activeReleaseTimes: number[] = [];
let cachedBuffers: SharedBuffers | null = null;

function createSharedBuffers(ac: AudioContext): SharedBuffers {
  const sr = ac.sampleRate;

  // White noise (1.1s mono) — crisp transients, air, slashes, gunshots, thunder crack
  const whiteLen = Math.floor(sr * 1.1);
  const white = ac.createBuffer(1, whiteLen, sr);
  const wd = white.getChannelData(0);
  for (let i = 0; i < whiteLen; i++) {
    wd[i] = Math.random() * 2 - 1;
  }

  // Pink-ish warm noise (1.3s mono, Paul Kellet) — thunder body, fire roar, waves, quakes, wind
  const pinkLen = Math.floor(sr * 1.3);
  const pink = ac.createBuffer(1, pinkLen, sr);
  const pd = pink.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < pinkLen; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.997 * b0 + w * 0.029;
    b1 = 0.985 * b1 + w * 0.032;
    b2 = 0.95 * b2 + w * 0.048;
    pd[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.18) * 1.9));
  }

  // Sparse jagged crackle (0.9s mono) — lightning arcs, static, embers, acid sizzle, ice shatter
  const crackleLen = Math.floor(sr * 0.9);
  const crackle = ac.createBuffer(1, crackleLen, sr);
  const cd = crackle.getChannelData(0);
  let burst = 0;
  for (let i = 0; i < crackleLen; i++) {
    const r = Math.random();
    if (r > 0.991) {
      burst = (Math.random() > 0.5 ? 1 : -1) * (0.65 + Math.random() * 0.35);
    } else if (r > 0.984) {
      burst = (Math.random() * 2 - 1) * 0.35;
    } else {
      burst *= 0.72;
    }
    cd[i] = burst;
  }

  // Inharmonic metallic sheen (0.55s mono) — swords, shields, bells, clocks, guns
  const metalLen = Math.floor(sr * 0.55);
  const metal = ac.createBuffer(1, metalLen, sr);
  const md = metal.getChannelData(0);
  const ratios = [1, 1.483, 1.801, 2.546, 3.112, 3.904];
  const base = 392;
  const inv = 1 / ratios.length;
  for (let i = 0; i < metalLen; i++) {
    const t = i / sr;
    let s = 0;
    for (let k = 0; k < ratios.length; k++) {
      const ph = (t * base * ratios[k]) % 1;
      s += ph < 0.5 ? 1 : -1;
    }
    md[i] = s * inv;
  }

  return { ctx: ac, white, pink, crackle, metal };
}

function getBuffers(ac: AudioContext): SharedBuffers {
  if (cachedBuffers && cachedBuffers.ctx === ac) return cachedBuffers;
  cachedBuffers = createSharedBuffers(ac);
  return cachedBuffers;
}

// Curated overrides for moves whose flavor differs from their raw element/shape
const MOVE_SFX_OVERRIDES: Record<string, MoveSfxFamily> = {
  // Electric / Lightning / Thunder (including non-Electric element thunder/electric moves)
  super_shocker: 'lightning',
  mega_blaster: 'lightning',
  giga_blaster: 'thunder_sky',
  diamond_storm: 'electric_blade',
  lightning_spear: 'lightning',
  heavens_judgment: 'thunder_sky',
  thunder_javelin: 'lightning',
  puya_vaha: 'thunder_sky',
  infinity_arrow: 'lightning',
  thundermon_signature: 'thunder_sky',
  wizarmon_signature: 'thunder_sky',
  betamon_signature: 'lightning',
  kokuwamon_signature: 'electric_blade',
  clockmon_signature: 'clock_time',
  chrono_breaker: 'clock_time',
  time_unlimited: 'clock_time',
  time_destroyer: 'clock_time',

  // Water / Ice / Bubbles
  bubble_pop: 'bubble',
  poyomon_signature: 'bubble',
  morishellmon_signature: 'bubble',
  dolphmon_signature: 'bubble',
  ocean_love: 'heal_water',
  ice_arrow: 'ice',
  cocytus_breath: 'ice',
  arrow_of_artemis: 'ice',
  lunar_claw: 'ice',
  frigimon_signature: 'ice',
  hyogamon_signature: 'ice',
  icemon_signature: 'ice',
  mojyamon_signature: 'ice',
  penmon_signature: 'ice',
  seadramon_signature: 'ice',
  snowgoblimon_signature: 'ice',
  yukiagumon_signature: 'ice',
  ultimate_stream: 'hydro_beam',
  megaton_hydro_laser: 'hydro_beam',
  maelstrom: 'hydro_beam',
  whale_wave: 'hydro_beam',
  depth_charge: 'hydro_beam',
  shellmon_signature: 'hydro_beam',
  supreme_cannon: 'rail_beam',
  gesomon_signature: 'water_splash',
  gwappamon_signature: 'water_splash',
  octomon_signature: 'water_splash',
  shakomon_signature: 'water_splash',
  gizamon_signature: 'claw_rip',
  lopmon_signature: 'claw_rip',
  gale_slash: 'punch_impact',
  hookmon_signature: 'punch_impact',
  pawnchessmonblack_signature: 'punch_impact',
  pawnchessmonwhite_signature: 'punch_impact',
  fugamon_signature: 'wind_gust',
  sandyanmamon_signature: 'wind_gust',
  yanmamon_signature: 'wind_gust',
  digitalize_soul: 'soul_beam',
  darkness_claw: 'darkness_claw',
  sangloupmon_signature: 'dark_void',

  // Fire / Solar / Explosives
  terra_force: 'solar_boom',
  terra_destroyer: 'solar_boom',
  grand_death_big_bang: 'solar_boom',
  giga_death: 'solar_boom',
  god_flame: 'solar_boom',
  sol_blaster: 'solar_boom',
  ultimate_flare: 'solar_boom',
  pandemonium_flame: 'solar_boom',
  atomic_blaster: 'solar_boom',
  platinumsukamon_signature: 'solar_boom',
  mega_flame: 'flamethrower',
  flame_crusher: 'flamethrower',
  flarelizardmon_signature: 'flamethrower',
  monochromon_signature: 'flamethrower',
  volcanic_blow: 'solar_boom',
  meteor_wing: 'feather_flutter',
  bombernanimon_signature: 'missile_boom',
  fire_rocket: 'missile_boom',
  giga_destroyer: 'missile_boom',
  genocide_attack: 'missile_boom',
  genocide_gear: 'missile_boom',
  nanimon_signature: 'missile_boom',
  energy_bomb: 'missile_boom',
  deadly_bomb: 'missile_boom',
  smiley_bomb: 'missile_boom',

  // Plant / Poison / Web / Petals
  spider_thread: 'web_twang',
  dokugumon_signature: 'web_twang',
  kunemon_signature: 'web_twang',
  minomon_signature: 'web_twang',
  tsumemon_signature: 'web_twang',
  poison_ivy: 'whip_snap',
  thorn_whip: 'whip_snap',
  veggiemon_signature: 'whip_snap',
  redveggiemon_signature: 'whip_snap',
  weedmon_signature: 'whip_snap',
  alraumon_signature: 'whip_snap',
  pagumon_signature: 'poison_sludge',
  kuramon_signature: 'poison_sludge',
  dokunemon_signature: 'poison_sludge',
  mushmon_signature: 'poison_sludge',
  raremon_signature: 'poison_sludge',
  geremon_signature: 'poison_sludge',
  numemon_signature: 'poison_sludge',
  sukamon_signature: 'poison_sludge',
  trash_heap: 'poison_sludge',
  serpent_ruin: 'poison_sludge',
  judecca_prison: 'poison_sludge',
  black_rain: 'poison_sludge',
  phantom_pain: 'poison_sludge',
  necromagic: 'poison_sludge',
  ammit: 'poison_sludge',
  scorpion_sting: 'poison_sludge',
  flymon_signature: 'poison_sludge',
  scissor_arm: 'blade_slash',
  kuwagamon_signature: 'blade_slash',
  snimon_signature: 'blade_slash',
  trump_sword: 'blade_slash',

  // Music / Sound / Dream
  love_serenade: 'music_serenade',
  sorrow_blue: 'music_sorrow',
  otamamon_signature: 'music_frog',
  gekomon_signature: 'music_frog',
  chocomon_signature: 'dream_sleep',
  bakumon_signature: 'dream_sleep',
  magic_trick: 'dream_sleep',

  // Guns / Missiles / Drill / Railbeams
  double_impact: 'gunshot',
  deputymon_signature: 'gunshot',
  mega_gatling: 'gunshot',
  rapid_fire: 'gunshot',
  toyagumonblack_signature: 'gunshot',
  hagurumon_signature: 'gunshot',
  centarumon_signature: 'gunshot',
  dark_roar: 'gunshot',
  needle_squall: 'gunshot',
  drimogemon_signature: 'drill',
  nisedrimogemon_signature: 'drill',
  brave_tornado: 'drill',
  black_tornado: 'drill',
  infinity_cannon: 'rail_beam',
  positron_laser: 'rail_beam',
  atomic_ray: 'rail_beam',
  full_moon_blaster: 'rail_beam',
  catastrophe_cannon: 'rail_beam',
  explosion_eye: 'rail_beam',
  abduction_beam: 'dark_void',
  omekamon_signature: 'rail_beam',
  justice_beam: 'rail_beam',
  hand_of_fate: 'rail_beam',
  golden_triangle: 'rail_beam',
  star_blaster: 'holy_chime',

  // Bats / Swarms
  night_raid: 'bat_swarm',
  evilmon_signature: 'bat_swarm',
  tsukaimon_signature: 'bat_swarm',
  roachmon_signature: 'bat_swarm',

  // Light / Holy / Buffs / Heals
  sorcerymon_signature: 'holy_chime',
  pyramid_power: 'holy_chime',
  taizoukai_mandala: 'buff_shield',
  great_wall: 'buff_shield',
  guard_stance: 'buff_shield',
  speed_boost: 'buff_overclock',
  power_charge: 'buff_power',
  data_recover: 'heal_chime',
  calumon_signature: 'heal_chime',
  serpent_cure: 'heal_chime',
  eye_of_the_gorgon: 'dark_void',
  kokatorimon_signature: 'dark_void',
  bakemon_signature: 'dark_void',
};

export function resolveMoveSfxFamily(
  move: Pick<MoveDef, 'id' | 'name' | 'element' | 'category' | 'statusEffect'>,
  spec: Pick<MoveVfxSpec, 'archetype' | 'shape'>
): MoveSfxFamily {
  const override = MOVE_SFX_OVERRIDES[move.id];
  if (override) return override;

  const { element, category, statusEffect } = move;
  const { archetype, shape } = spec;

  if (archetype === 'heal_bloom') return element === 'Water' ? 'heal_water' : 'heal_chime';
  if (archetype === 'buff_shield') return 'buff_shield';
  if (archetype === 'buff_overclock') return 'buff_overclock';
  if (archetype === 'buff_aura') {
    if (element === 'Dark') return 'dark_void';
    if (element === 'Light') return 'holy_chime';
    return 'buff_power';
  }

  if (shape === 'clock') return 'clock_time';
  if (shape === 'web') return 'web_twang';
  if (shape === 'bubble') return 'bubble';
  if (shape === 'icicle') return 'ice';
  if (shape === 'whip') return 'whip_snap';
  if (shape === 'bat') return 'bat_swarm';
  if (shape === 'missile') return 'missile_boom';
  if (shape === 'bullet' || shape === 'shotgun') return 'gunshot';
  if (shape === 'feather') return 'feather_flutter';

  if (shape === 'bolt' || element === 'Electric') {
    if (archetype === 'sky_strike') return 'thunder_sky';
    if (shape === 'claw' || shape === 'blade') return 'electric_blade';
    return 'lightning';
  }

  if (shape === 'blade' || shape === 'crescent' || (shape === 'lance' && archetype === 'lunge_slash')) {
    return 'blade_slash';
  }
  if (shape === 'claw') return 'claw_rip';
  if (shape === 'fist') {
    if (element === 'Earth') return 'earth_quake';
    if (element === 'Fire') return 'flamethrower';
    return 'punch_impact';
  }
  if (shape === 'note') {
    return element === 'Water' ? 'music_frog' : 'music_serenade';
  }
  if (shape === 'cross' || (element === 'Light' && (archetype === 'sky_strike' || archetype === 'vortex_nova' || shape === 'spheres' || shape === 'portal'))) {
    return 'holy_chime';
  }

  switch (element) {
    case 'Fire':
      if (shape === 'sun' || archetype === 'sky_strike' || archetype === 'vortex_nova') return 'solar_boom';
      if (archetype === 'beam_cannon' || archetype === 'breath_stream') return 'flamethrower';
      return 'fireball';
    case 'Water':
      if (archetype === 'beam_cannon' || archetype === 'breath_stream' || archetype === 'vortex_nova' || archetype === 'tornado') return 'hydro_beam';
      return 'water_splash';
    case 'Plant':
      if (statusEffect === 'poison' && shape === 'curse') return 'poison_sludge';
      return 'plant_bloom';
    case 'Wind':
      return shape === 'crystal' || archetype === 'lunge_slash' ? 'blade_slash' : 'wind_gust';
    case 'Earth':
      if (statusEffect === 'poison') return 'poison_sludge';
      return archetype === 'rush_impact' || shape === 'rock' ? 'earth_quake' : 'punch_impact';
    case 'Light':
      return archetype === 'beam_cannon' || archetype === 'breath_stream' ? 'rail_beam' : 'holy_chime';
    case 'Dark':
      if (shape === 'curse' && statusEffect === 'poison') return 'poison_sludge';
      if (archetype === 'beam_cannon' || archetype === 'breath_stream') return 'rail_beam';
      return 'dark_void';
    case 'Steel':
      if (archetype === 'beam_cannon' || archetype === 'breath_stream') return 'rail_beam';
      if (shape === 'crystal') return 'blade_slash';
      return category === 'physical' ? 'punch_impact' : 'missile_boom';
    default:
      return archetype === 'beam_cannon' || archetype === 'breath_stream' ? 'rail_beam' : 'punch_impact';
  }
}

// --- Lightweight synthesis primitives (zero per-call buffer allocation) ---

interface VoiceOut {
  ac: AudioContext;
  bus: GainNode;
  buf: SharedBuffers;
  now: number;
  impact: number;
  dur: number;
  p: number; // power scale 0.78..1.22
  j: number; // pitch jitter ~0.94..1.06
  hit: boolean;
}

function makeOsc(
  v: VoiceOut,
  type: OscillatorType,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  dur: number,
  gainPeak: number,
  endAtStart = false
): void {
  const t0 = v.now + Math.max(0, startOffset);
  const d = Math.max(0.025, dur);
  const osc = v.ac.createOscillator();
  const gain = v.ac.createGain();
  osc.type = type;
  const f0 = Math.max(30, freqStart * v.j);
  const f1 = Math.max(30, freqEnd * v.j);
  osc.frequency.setValueAtTime(f0, t0);
  if (Math.abs(f1 - f0) > 1) {
    if (endAtStart) {
      osc.frequency.linearRampToValueAtTime(f1, t0 + d);
    } else {
      osc.frequency.exponentialRampToValueAtTime(f1, t0 + d);
    }
  }
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak * v.p, t0 + Math.min(0.015, d * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  osc.connect(gain);
  gain.connect(v.bus);
  osc.start(t0);
  osc.stop(t0 + d + 0.02);
}

function makeNoise(
  v: VoiceOut,
  buffer: AudioBuffer,
  filterType: BiquadFilterType,
  freqStart: number,
  freqEnd: number,
  q: number,
  startOffset: number,
  dur: number,
  gainPeak: number,
  attackSec = 0.01,
  playbackRate = 1.0
): void {
  const t0 = v.now + Math.max(0, startOffset);
  const d = Math.max(0.03, dur);
  const src = v.ac.createBufferSource();
  src.buffer = buffer;
  src.playbackRate.value = Math.max(0.25, playbackRate * v.j);
  if (d > buffer.duration * 0.9) src.loop = true;

  const filter = v.ac.createBiquadFilter();
  filter.type = filterType;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(Math.max(40, freqStart), t0);
  if (Math.abs(freqEnd - freqStart) > 5) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + d);
  }

  const gain = v.ac.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak * v.p, t0 + Math.min(attackSec, d * 0.35));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(v.bus);
  // Randomize offset slightly so repeated casts never phase identically
  const offset = buffer.duration > d + 0.08 ? Math.random() * (buffer.duration - d - 0.05) : 0;
  src.start(t0, offset);
  src.stop(t0 + d + 0.02);
}

function makeZapArc(v: VoiceOut, startOffset: number, dur: number, gainPeak: number): void {
  const t0 = v.now + Math.max(0, startOffset);
  const d = Math.max(0.06, dur);
  const osc = v.ac.createOscillator();
  const bp = v.ac.createBiquadFilter();
  const gain = v.ac.createGain();
  osc.type = 'sawtooth';
  // Rapid jagged voltage jumps mimic authentic electric arcs
  const steps = 6;
  const freqs = [1680, 290, 2450, 410, 1920, 110];
  for (let i = 0; i < steps; i++) {
    const jitter = 0.86 + Math.random() * 0.28;
    osc.frequency.setValueAtTime(freqs[i] * jitter * v.j, t0 + (d * i) / steps);
  }
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2100, t0);
  bp.frequency.exponentialRampToValueAtTime(680, t0 + d);
  bp.Q.value = 3.2;

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(gainPeak * v.p, t0 + 0.008);
  gain.gain.setValueAtTime(gainPeak * 0.72 * v.p, t0 + d * 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);

  osc.connect(bp);
  bp.connect(gain);
  gain.connect(v.bus);
  osc.start(t0);
  osc.stop(t0 + d + 0.02);
}

function playFamily(family: MoveSfxFamily, v: VoiceOut, count: number): number {
  const imp = v.impact;
  const s = v.dur; // speed-compressed time scale (1.0 at 1x, ~0.76 at 2x, ~0.56 at 4x)
  const hitGain = v.hit ? 1 : 0.45;
  const hits = Math.min(3, Math.max(1, count));

  switch (family) {
    case 'lightning': {
      // Crisp electric static build + jagged voltage arc + sharp crackle snap
      makeNoise(v, v.buf.crackle, 'bandpass', 3200, 1800, 1.3, 0, Math.min(imp + 0.06, 0.24 * s), 0.14, 0.008);
      if (v.hit) {
        makeZapArc(v, Math.max(0, imp - 0.04 * s), 0.17 * s, 0.11);
        makeNoise(v, v.buf.crackle, 'highpass', 2400, 1100, 0.9, imp, 0.22 * s, 0.17, 0.004);
        makeNoise(v, v.buf.pink, 'lowpass', 480, 115, 0.9, imp + 0.01, 0.28 * s, 0.15, 0.015);
      } else {
        makeZapArc(v, 0.03 * s, 0.11 * s, 0.07);
      }
      return imp + 0.34 * s;
    }

    case 'thunder_sky': {
      // Brief storm-charge whistle -> razor lightning crack -> deep rolling thunderclap!
      makeNoise(v, v.buf.crackle, 'bandpass', 2600, 4600, 1.6, 0, Math.max(0.08, imp), 0.11, 0.02);
      if (v.hit) {
        // Forked crack right on impact
        makeNoise(v, v.buf.white, 'highpass', 2800, 900, 0.8, imp, 0.09 * s, 0.2, 0.002);
        makeZapArc(v, imp, 0.19 * s, 0.12);
        makeNoise(v, v.buf.crackle, 'bandpass', 3400, 950, 1.1, imp + 0.02, 0.34 * s, 0.18, 0.005);
        // Rolling low thunder rumble & sub punch
        makeOsc(v, 'triangle', 118, 42, imp, 0.26 * s, 0.16);
        makeNoise(v, v.buf.pink, 'lowpass', 640, 105, 0.7, imp + 0.015, 0.62 * s, 0.24, 0.02);
        return imp + 0.68 * s;
      }
      return imp + 0.22 * s;
    }

    case 'electric_blade': {
      makeNoise(v, v.buf.metal, 'highpass', 1800, 3800, 1.1, Math.max(0, imp - 0.05 * s), 0.14 * s, 0.11, 0.005);
      makeZapArc(v, imp, 0.14 * s, 0.1 * hitGain);
      makeNoise(v, v.buf.crackle, 'bandpass', 3000, 1400, 1.2, imp, 0.18 * s, 0.13 * hitGain, 0.004);
      return imp + 0.24 * s;
    }

    case 'fireball': {
      makeNoise(v, v.buf.pink, 'bandpass', 320, 1100, 1.4, 0, Math.max(0.1, imp), 0.14, 0.03);
      if (v.hit) {
        makeNoise(v, v.buf.pink, 'lowpass', 1200, 160, 0.8, imp, 0.28 * s, 0.18, 0.012);
        makeNoise(v, v.buf.crackle, 'bandpass', 2200, 900, 1.1, imp, 0.22 * s, 0.12, 0.008);
        makeOsc(v, 'triangle', 150, 52, imp, 0.16 * s, 0.11);
      }
      return imp + 0.34 * s;
    }

    case 'flamethrower': {
      makeNoise(v, v.buf.pink, 'bandpass', 260, 1400, 0.9, 0, imp + 0.32 * s * hitGain, 0.19, 0.04);
      makeNoise(v, v.buf.crackle, 'bandpass', 2400, 1100, 1.0, Math.max(0, imp - 0.04 * s), 0.28 * s * hitGain, 0.12, 0.015);
      if (v.hit) {
        makeOsc(v, 'sawtooth', 125, 48, imp, 0.2 * s, 0.07);
      }
      return imp + 0.38 * s;
    }

    case 'solar_boom': {
      makeOsc(v, 'sine', 220, 620, 0, Math.max(0.08, imp), 0.09);
      makeNoise(v, v.buf.pink, 'bandpass', 360, 1800, 1.0, 0, Math.max(0.1, imp), 0.13, 0.04);
      if (v.hit) {
        makeOsc(v, 'sawtooth', 140, 38, imp, 0.42 * s, 0.12);
        makeNoise(v, v.buf.pink, 'lowpass', 1800, 130, 0.7, imp, 0.56 * s, 0.24, 0.012);
        makeNoise(v, v.buf.crackle, 'bandpass', 2800, 900, 0.9, imp, 0.36 * s, 0.14, 0.008);
      }
      return imp + 0.6 * s;
    }

    case 'bubble': {
      const n = Math.min(4, Math.max(2, hits + 1));
      for (let i = 0; i < n; i++) {
        const dt = (i * 0.055) * s;
        const base = 360 + i * 95 + Math.random() * 70;
        makeOsc(v, 'sine', base, base * 2.15, imp * 0.35 + dt, 0.065 * s, 0.085 * hitGain);
      }
      return imp + 0.24 * s;
    }

    case 'water_splash': {
      makeNoise(v, v.buf.pink, 'bandpass', 520, 1950, 2.2, 0, Math.max(0.09, imp), 0.12, 0.025);
      if (v.hit) {
        makeNoise(v, v.buf.white, 'bandpass', 1800, 620, 1.3, imp, 0.26 * s, 0.15, 0.012);
        makeOsc(v, 'sine', 420, 880, imp + 0.02, 0.06 * s, 0.05);
        makeOsc(v, 'sine', 560, 240, imp, 0.12 * s, 0.07);
      }
      return imp + 0.3 * s;
    }

    case 'hydro_beam': {
      makeNoise(v, v.buf.pink, 'bandpass', 420, 2300, 1.3, 0, imp + 0.34 * s * hitGain, 0.18, 0.04);
      makeNoise(v, v.buf.white, 'lowpass', 2200, 320, 0.9, imp, 0.38 * s * hitGain, 0.14, 0.018);
      if (v.hit) {
        makeOsc(v, 'triangle', 125, 42, imp, 0.28 * s, 0.13);
      }
      return imp + 0.44 * s;
    }

    case 'ice': {
      // Cold whistling air -> shimmering crystal chime + brittle ice shatter crackle!
      makeNoise(v, v.buf.white, 'bandpass', 2800, 4800, 3.0, 0, Math.max(0.08, imp), 0.07, 0.02);
      if (v.hit) {
        makeNoise(v, v.buf.crackle, 'highpass', 3600, 2200, 1.2, imp, 0.22 * s, 0.16, 0.004);
        makeOsc(v, 'triangle', 2093, 2140, imp, 0.18 * s, 0.06);
        makeOsc(v, 'sine', 3136, 2960, imp + 0.03 * s, 0.2 * s, 0.05);
        makeNoise(v, v.buf.metal, 'highpass', 3200, 4600, 1.8, imp, 0.12 * s, 0.07, 0.004);
      }
      return imp + 0.28 * s;
    }

    case 'wind_gust': {
      makeNoise(v, v.buf.pink, 'bandpass', 340, 1900, 2.8, 0, Math.max(0.12, imp + 0.16 * s * hitGain), 0.16, 0.04);
      makeNoise(v, v.buf.white, 'bandpass', 1100, 480, 3.2, Math.max(0, imp - 0.03 * s), 0.2 * s * hitGain, 0.08, 0.02);
      return imp + 0.26 * s;
    }

    case 'feather_flutter': {
      for (let i = 0; i < hits; i++) {
        const dt = i * 0.065 * s;
        makeNoise(v, v.buf.white, 'bandpass', 1400 + i * 260, 720, 2.4, Math.max(0, imp * 0.35 + dt), 0.1 * s, 0.11 * hitGain, 0.015);
      }
      if (v.hit) {
        makeOsc(v, 'triangle', 760, 280, imp, 0.08 * s, 0.06);
      }
      return imp + 0.26 * s;
    }

    case 'whip_snap': {
      makeNoise(v, v.buf.white, 'bandpass', 600, 3800, 2.2, Math.max(0, imp - 0.09 * s), 0.09 * s, 0.12, 0.02);
      if (v.hit) {
        makeNoise(v, v.buf.white, 'highpass', 1900, 620, 1.0, imp, 0.07 * s, 0.22, 0.002);
        makeOsc(v, 'triangle', 340, 95, imp, 0.07 * s, 0.09);
      }
      return imp + 0.18 * s;
    }

    case 'web_twang': {
      makeOsc(v, 'triangle', 620, 185, 0.02 * s, 0.16 * s, 0.09);
      makeOsc(v, 'sine', 930, 310, imp * 0.6, 0.12 * s, 0.055);
      makeNoise(v, v.buf.white, 'bandpass', 1800, 3600, 2.5, imp * 0.4, 0.09 * s, 0.07, 0.006);
      return imp + 0.2 * s;
    }

    case 'poison_sludge': {
      // Wet bubbling squelch + sizzling acid hiss
      makeNoise(v, v.buf.crackle, 'bandpass', 1900, 950, 1.8, Math.max(0, imp - 0.03 * s), 0.26 * s * hitGain, 0.13, 0.015);
      makeOsc(v, 'sine', 340, 130, imp * 0.4, 0.11 * s, 0.075);
      makeOsc(v, 'sine', 240, 510, imp + 0.04 * s, 0.08 * s, 0.06 * hitGain);
      makeNoise(v, v.buf.pink, 'bandpass', 720, 260, 2.6, imp, 0.22 * s * hitGain, 0.12, 0.015);
      return imp + 0.3 * s;
    }

    case 'plant_bloom': {
      makeNoise(v, v.buf.white, 'bandpass', 1200, 2900, 1.8, 0, Math.max(0.08, imp), 0.09, 0.02);
      if (v.hit) {
        makeOsc(v, 'triangle', 440, 660, imp, 0.12 * s, 0.07);
        makeOsc(v, 'sine', 660, 988, imp + 0.04 * s, 0.15 * s, 0.05);
        makeNoise(v, v.buf.pink, 'bandpass', 900, 1800, 1.5, imp, 0.16 * s, 0.09, 0.01);
      }
      return imp + 0.24 * s;
    }

    case 'earth_quake': {
      if (v.hit) {
        makeOsc(v, 'triangle', 128, 38, imp, 0.3 * s, 0.19);
        makeNoise(v, v.buf.pink, 'lowpass', 520, 95, 0.8, imp, 0.42 * s, 0.22, 0.01);
        makeNoise(v, v.buf.crackle, 'lowpass', 900, 280, 1.0, imp + 0.02, 0.26 * s, 0.12, 0.008);
      } else {
        makeNoise(v, v.buf.pink, 'lowpass', 360, 140, 1.0, 0, 0.16 * s, 0.1, 0.02);
      }
      return imp + 0.44 * s;
    }

    case 'drill': {
      makeOsc(v, 'sawtooth', 95, 290, 0, Math.max(0.1, imp + 0.12 * s), 0.085 * hitGain, true);
      makeNoise(v, v.buf.crackle, 'bandpass', 950, 2200, 2.0, 0.02 * s, imp + 0.15 * s * hitGain, 0.12, 0.02);
      if (v.hit) {
        makeOsc(v, 'triangle', 140, 48, imp, 0.18 * s, 0.14);
      }
      return imp + 0.28 * s;
    }

    case 'blade_slash': {
      for (let i = 0; i < Math.min(2, hits); i++) {
        const dt = i * 0.075 * s;
        const start = Math.max(0, imp - 0.06 * s + dt);
        makeNoise(v, v.buf.white, 'bandpass', 3600, 1100, 1.6, start, 0.11 * s, 0.14 * hitGain, 0.006);
        makeNoise(v, v.buf.metal, 'highpass', 2400, 4200, 1.4, start + 0.01, 0.14 * s, 0.09 * hitGain, 0.004);
      }
      if (v.hit) {
        makeOsc(v, 'triangle', 220, 68, imp, 0.09 * s, 0.08);
      }
      return imp + 0.22 * s;
    }

    case 'claw_rip': {
      const rakes = Math.min(3, Math.max(2, hits));
      for (let i = 0; i < rakes; i++) {
        const dt = i * 0.055 * s;
        makeNoise(v, v.buf.white, 'bandpass', 2800 - i * 240, 780, 1.8, Math.max(0, imp - 0.05 * s + dt), 0.085 * s, 0.13 * hitGain, 0.005);
      }
      if (v.hit) {
        makeOsc(v, 'sawtooth', 195, 62, imp, 0.11 * s, 0.085);
      }
      return imp + 0.22 * s;
    }

    case 'darkness_claw': {
      // Demonic void inhale & tritone swell while dark claws gather
      const swellDur = Math.max(0.1, imp);
      makeNoise(v, v.buf.pink, 'bandpass', 260, 880, 2.0, 0, swellDur, 0.13, 0.03);
      makeOsc(v, 'sawtooth', 138.6, 98, 0, swellDur + 0.1 * s, 0.055);
      // Triple razor-sharp metallic shadow talon rends
      const slashStart = Math.max(0, imp - 0.085 * s);
      for (let i = 0; i < 3; i++) {
        const dt = i * 0.048 * s;
        makeNoise(v, v.buf.white, 'bandpass', 3800 - i * 420, 620, 1.4, slashStart + dt, 0.12 * s, 0.16 * hitGain, 0.004);
        makeNoise(v, v.buf.metal, 'highpass', 2600 - i * 280, 1200, 1.3, slashStart + dt + 0.006, 0.14 * s, 0.085 * hitGain, 0.003);
      }
      if (v.hit) {
        // Reverse follow-up rend + brutal sub-slam + void crackle tail
        const follow = imp + 0.095 * s;
        makeNoise(v, v.buf.white, 'bandpass', 3100, 520, 1.5, follow, 0.13 * s, 0.14, 0.004);
        makeOsc(v, 'triangle', 165, 40, imp, 0.28 * s, 0.18);
        makeOsc(v, 'sine', 233.1, 74, imp + 0.02 * s, 0.34 * s, 0.075); // eerie tritone decay
        makeNoise(v, v.buf.crackle, 'bandpass', 2200, 640, 1.1, imp, 0.32 * s, 0.13, 0.006);
        makeNoise(v, v.buf.pink, 'lowpass', 580, 110, 0.9, imp, 0.38 * s, 0.17, 0.012);
      }
      return imp + 0.42 * s;
    }

    case 'punch_impact': {
      makeNoise(v, v.buf.white, 'bandpass', 520, 1250, 1.8, Math.max(0, imp - 0.08 * s), 0.08 * s, 0.09, 0.015);
      if (v.hit) {
        makeOsc(v, 'triangle', 175, 48, imp, 0.16 * s, 0.17);
        makeNoise(v, v.buf.white, 'lowpass', 1400, 260, 0.8, imp, 0.09 * s, 0.14, 0.004);
      }
      return imp + 0.2 * s;
    }

    case 'gunshot': {
      const shots = Math.min(3, Math.max(2, hits));
      for (let i = 0; i < shots; i++) {
        const dt = i * 0.075 * s;
        const start = Math.max(0, imp - 0.05 * s + dt);
        makeNoise(v, v.buf.white, 'bandpass', 2600, 620, 0.9, start, 0.065 * s, 0.18 * hitGain, 0.002);
        makeOsc(v, 'triangle', 260, 58, start, 0.075 * s, 0.13 * hitGain);
        if (i === shots - 1) {
          makeNoise(v, v.buf.metal, 'bandpass', 3400, 2200, 2.5, start + 0.015, 0.08 * s, 0.06 * hitGain, 0.002);
        }
      }
      return imp + 0.26 * s;
    }

    case 'missile_boom': {
      // Rocket launch hiss -> whistling drop -> heavy explosion
      makeNoise(v, v.buf.white, 'bandpass', 1400, 3200, 2.0, 0, Math.max(0.08, imp), 0.11, 0.015);
      makeOsc(v, 'sine', 960, 420, 0, Math.max(0.08, imp), 0.04);
      if (v.hit) {
        makeOsc(v, 'sawtooth', 148, 36, imp, 0.3 * s, 0.12);
        makeNoise(v, v.buf.pink, 'lowpass', 1400, 120, 0.8, imp, 0.4 * s, 0.22, 0.008);
        makeNoise(v, v.buf.crackle, 'bandpass', 2100, 800, 0.9, imp, 0.24 * s, 0.1, 0.006);
      }
      return imp + 0.44 * s;
    }

    case 'rail_beam': {
      // Sci-fi capacitor charge -> bright resonant laser blast
      makeOsc(v, 'sine', 260, 1320, 0, Math.max(0.08, imp), 0.08);
      if (v.hit) {
        makeOsc(v, 'sawtooth', 880, 130, imp, 0.32 * s, 0.095);
        makeNoise(v, v.buf.pink, 'bandpass', 2200, 340, 1.2, imp, 0.36 * s, 0.16, 0.008);
        makeOsc(v, 'triangle', 140, 44, imp, 0.24 * s, 0.12);
      }
      return imp + 0.4 * s;
    }

    case 'soul_beam': {
      // Subtle arcane seal shimmer while summoning circle opens (0 -> fire),
      // then a thick sustained energy-cannon beam blast starting right when the beam fires.
      const fire = Math.max(0.06, imp * 0.63);
      const beamLen = 0.52 * s;
      // Soft mystic fifth during circle unfold
      makeOsc(v, 'sine', 440, 444, 0, fire + 0.03 * s, 0.028);
      makeOsc(v, 'triangle', 659, 665, 0.02 * s, Math.max(0.05, fire), 0.022);
      // Heavy roaring beam chord timed to beam launch
      const bg = 0.078 * hitGain;
      makeOsc(v, 'sawtooth', 196, 132, fire, beamLen, bg);
      makeOsc(v, 'sawtooth', 199.5, 134.5, fire, beamLen, bg * 0.9);
      makeOsc(v, 'triangle', 392, 264, fire, beamLen * 0.92, bg * 0.72);
      makeNoise(v, v.buf.pink, 'bandpass', 1500, 460, 0.9, fire, beamLen, 0.19 * hitGain, 0.022);
      makeNoise(v, v.buf.white, 'highpass', 3000, 1400, 1.0, fire, beamLen * 0.85, 0.065 * hitGain, 0.02);
      if (v.hit) {
        // Weighty sub-bass slam as the beam hits ground
        makeOsc(v, 'sine', 128, 38, imp, 0.34 * s, 0.16);
        makeNoise(v, v.buf.crackle, 'bandpass', 1800, 620, 1.0, imp, 0.24 * s, 0.09, 0.008);
      }
      return fire + beamLen + 0.06 * s;
    }

    case 'holy_chime': {
      const notes = [587.3, 880, 1174.7, 1760];
      notes.forEach((f, i) => {
        makeOsc(v, i % 2 === 0 ? 'triangle' : 'sine', f, f * 1.005, imp * 0.25 + i * 0.045 * s, 0.32 * s, 0.06 * hitGain);
      });
      if (v.hit) {
        makeNoise(v, v.buf.metal, 'highpass', 3000, 5200, 2.0, imp, 0.18 * s, 0.05);
      }
      return imp + 0.42 * s;
    }

    case 'dark_void': {
      makeOsc(v, 'sawtooth', 165, 68, 0, imp + 0.3 * s * hitGain, 0.075);
      makeOsc(v, 'sine', 233, 98, Math.max(0, imp * 0.2), 0.34 * s * hitGain, 0.065); // eerie tritone
      makeNoise(v, v.buf.pink, 'bandpass', 620, 180, 2.4, 0, imp + 0.34 * s * hitGain, 0.15, 0.035);
      return imp + 0.4 * s;
    }

    case 'bat_swarm': {
      for (let i = 0; i < 3; i++) {
        const dt = i * 0.06 * s;
        makeNoise(v, v.buf.white, 'bandpass', 1800, 760, 2.5, Math.max(0, imp * 0.35 + dt), 0.09 * s, 0.09 * hitGain, 0.01);
        makeOsc(v, 'sine', 2400 + i * 320, 1550, Math.max(0, imp * 0.4 + dt), 0.055 * s, 0.032 * hitGain);
      }
      return imp + 0.26 * s;
    }

    case 'clock_time': {
      // Crisp metallic ticks winding into a deep time-stop drop
      const ticks = 3;
      for (let i = 0; i < ticks; i++) {
        const dt = i * 0.065 * s;
        makeNoise(v, v.buf.metal, 'bandpass', 2400 + (i % 2) * 700, 1600, 3.0, dt, 0.04 * s, 0.11, 0.002);
      }
      if (v.hit) {
        makeOsc(v, 'sawtooth', 420, 52, imp, 0.42 * s, 0.09);
        makeOsc(v, 'sine', 880, 110, imp, 0.36 * s, 0.08);
      }
      return imp + 0.44 * s;
    }

    case 'music_serenade': {
      const notes = [523.25, 622.25, 783.99, 698.46];
      notes.forEach((f, i) => {
        makeOsc(v, 'triangle', f, f * 1.012, i * 0.075 * s, 0.22 * s, 0.065 * hitGain);
      });
      return imp + 0.34 * s;
    }

    case 'music_sorrow': {
      const notes = [440, 392, 349.23, 261.63];
      notes.forEach((f, i) => {
        makeOsc(v, 'sine', f, f * 0.985, i * 0.085 * s, 0.34 * s, 0.065 * hitGain);
      });
      makeOsc(v, 'triangle', 174.6, 130.8, imp, 0.42 * s, 0.055 * hitGain);
      return imp + 0.48 * s;
    }

    case 'music_frog': {
      makeOsc(v, 'sawtooth', 165, 220, imp * 0.25, 0.12 * s, 0.075 * hitGain);
      makeOsc(v, 'sawtooth', 196, 130, imp + 0.02, 0.18 * s, 0.08 * hitGain);
      makeOsc(v, 'sine', 523, 784, imp + 0.06 * s, 0.12 * s, 0.045 * hitGain);
      return imp + 0.28 * s;
    }

    case 'dream_sleep': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        makeOsc(v, 'sine', f, f * 0.99, imp * 0.2 + i * 0.07 * s, 0.32 * s, 0.055 * hitGain);
      });
      makeNoise(v, v.buf.white, 'bandpass', 1800, 900, 3.0, 0, imp + 0.2 * s, 0.045, 0.04);
      return imp + 0.38 * s;
    }

    case 'buff_shield': {
      makeNoise(v, v.buf.metal, 'bandpass', 1400, 2600, 2.2, imp * 0.2, 0.16 * s, 0.085, 0.006);
      makeOsc(v, 'triangle', 330, 495, imp * 0.3, 0.24 * s, 0.08);
      makeOsc(v, 'sine', 660, 990, imp * 0.45, 0.28 * s, 0.065);
      return imp + 0.32 * s;
    }

    case 'buff_overclock': {
      const notes = [440, 587.3, 880, 1174.7, 1568];
      notes.forEach((f, i) => {
        makeOsc(v, 'square', f, f * 1.04, i * 0.042 * s, 0.085 * s, 0.042);
      });
      makeNoise(v, v.buf.crackle, 'highpass', 2800, 4200, 1.2, 0.03 * s, 0.18 * s, 0.065, 0.008);
      return imp + 0.26 * s;
    }

    case 'buff_power': {
      makeOsc(v, 'sawtooth', 146.8, 392, 0, imp + 0.22 * s, 0.07);
      makeOsc(v, 'triangle', 293.7, 587.3, imp * 0.3, 0.28 * s, 0.07);
      makeNoise(v, v.buf.pink, 'bandpass', 420, 1600, 1.6, 0, imp + 0.2 * s, 0.09, 0.04);
      return imp + 0.3 * s;
    }

    case 'heal_water': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        makeOsc(v, 'sine', f, f * 1.01, i * 0.06 * s, 0.24 * s, 0.065);
      });
      makeNoise(v, v.buf.pink, 'bandpass', 900, 2200, 2.4, 0, imp + 0.22 * s, 0.06, 0.03);
      return imp + 0.34 * s;
    }

    case 'heal_chime':
    default: {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach((f, i) => {
        makeOsc(v, 'triangle', f, f, i * 0.058 * s, 0.22 * s, 0.06);
      });
      return imp + 0.3 * s;
    }
  }
}

export function playMoveSfx(opts: PlayMoveSfxOptions): boolean {
  const ac = getSfxContext();
  if (!ac) return false;

  const now = ac.currentTime;
  // Prune finished voices & enforce strict concurrency cap for silky performance at 4x speed
  for (let i = activeReleaseTimes.length - 1; i >= 0; i--) {
    if (activeReleaseTimes[i] <= now) activeReleaseTimes.splice(i, 1);
  }
  if (activeReleaseTimes.length >= MAX_ACTIVE_VOICES) {
    return false;
  }

  const speed = opts.speed && opts.speed > 0 ? opts.speed : 1;
  const durScale = speed >= 4 ? 0.56 : speed >= 2 ? 0.76 : 1.0;
  const impactSec = Math.max(0.08, Math.round(Math.max(160, opts.spec.impactMs) / speed) / 1000);
  const rawPower = opts.move.power > 0 ? opts.move.power : 70;
  const powerScale = Math.max(0.78, Math.min(1.22, 0.76 + (rawPower / 140) * 0.44)) * (opts.crit ? 1.08 : 1.0);
  const hitIdx = opts.hitIdx ?? 0;
  const jitter = (0.95 + Math.random() * 0.1) * (1 + Math.min(hitIdx, 3) * 0.045);

  const bus = ac.createGain();
  bus.gain.value = opts.hit === false ? 1.5 : 2.25;
  if (typeof ac.createStereoPanner === 'function') {
    const pan = ac.createStereoPanner();
    pan.pan.value = opts.actor === 'player' ? -0.14 : 0.14;
    bus.connect(pan);
    pan.connect(getSfxDestination(ac));
  } else {
    bus.connect(getSfxDestination(ac));
  }

  const voice: VoiceOut = {
    ac,
    bus,
    buf: getBuffers(ac),
    now,
    impact: impactSec,
    dur: durScale,
    p: powerScale,
    j: jitter,
    hit: opts.hit !== false,
  };

  const family = resolveMoveSfxFamily(opts.move, opts.spec);
  const endOffset = playFamily(family, voice, opts.spec.count);
  activeReleaseTimes.push(now + Math.max(0.18, endOffset));
  return true;
}
