export type VfxArchetype =
  | 'buff_aura'
  | 'buff_shield'
  | 'buff_overclock'
  | 'heal_bloom'
  | 'lunge_slash'
  | 'rush_impact'
  | 'multi_strike'
  | 'projectile_orb'
  | 'beam_cannon'
  | 'breath_stream'
  | 'sky_strike'
  | 'swarm'
  | 'vortex_nova'
  | 'tornado';

export type VfxShape =
  | 'aura'
  | 'shield'
  | 'overclock'
  | 'cross'
  | 'claw'
  | 'blade'
  | 'whip'
  | 'fist'
  | 'missile'
  | 'bullet'
  | 'fireball'
  | 'sun'
  | 'bubble'
  | 'fish'
  | 'icicle'
  | 'crescent'
  | 'bolt'
  | 'crystal'
  | 'windring'
  | 'feather'
  | 'rock'
  | 'portal'
  | 'spheres'
  | 'lance'
  | 'bat'
  | 'curse'
  | 'vortex'
  | 'clock'
  | 'beam'
  | 'spiral'
  | 'shotgun'
  | 'web'
  | 'note'
  | 'mist'
  | 'drill'
  | 'shuriken'
  | 'jaw'
  | 'bug'
  | 'gear'
  | 'data';

export type VfxShake = 'none' | 'light' | 'medium' | 'heavy';

export interface MoveVfxSpec {
  archetype: VfxArchetype;
  shape: VfxShape;
  primary: string;
  secondary: string;
  accent: string;
  count: number;
  scale: number;
  /** Duration in ms at 1x speed */
  durationMs: number;
  /** Hit delay in ms at 1x speed */
  impactMs: number;
  /** Actor motion style */
  actorMotion: 'lunge' | 'cast' | 'buff' | 'heal';
  shake: VfxShake;
  /** Optional subtle full-stage flash color */
  flashTint?: string;
  /** Force straight-line flight for projectile_orb shapes that normally arc */
  linear?: boolean;
}

type MoveVfxPalette = 'Fire' | 'Water' | 'Plant' | 'Electric' | 'Wind' | 'Earth' | 'Light' | 'Dark' | 'Steel';

const MOVE_VFX_PALETTES: Record<MoveVfxPalette, [string, string, string]> = {
  Fire: ['#f97316', '#b91c1c', '#fef08a'],
  Water: ['#38bdf8', '#1d4ed8', '#e0f2fe'],
  Plant: ['#4ade80', '#15803d', '#dcfce7'],
  Electric: ['#facc15', '#2563eb', '#ffffff'],
  Wind: ['#5eead4', '#0d9488', '#f0fdfa'],
  Earth: ['#d97706', '#78350f', '#fde68a'],
  Light: ['#fde047', '#f59e0b', '#fff7ed'],
  Dark: ['#a78bfa', '#4c1d95', '#f5d0fe'],
  Steel: ['#cbd5e1', '#475569', '#e0f2fe'],
};

export function makeMoveVfx(
  archetype: VfxArchetype,
  shape: VfxShape,
  palette: MoveVfxPalette,
  overrides: Partial<MoveVfxSpec> = {}
): MoveVfxSpec {
  const [primary, secondary, accent] = MOVE_VFX_PALETTES[palette];
  return {
    archetype,
    shape,
    primary,
    secondary,
    accent,
    count: 1,
    scale: 1,
    durationMs: 600,
    impactMs: 240,
    actorMotion: 'cast',
    shake: 'light',
    ...overrides,
  };
}
