import { EggRarity } from '../types/game';

export const EGG_RARITY_ORDER: EggRarity[] = ['common', 'rare', 'epic', 'legendary'];

export const EGG_RARITY_RANK: Record<EggRarity, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  legendary: 3,
};

export const EGG_RARITY_STYLE: Record<
  EggRarity,
  { color: string; glow: string; border: string; bg: string; crackMs: number; label: string }
> = {
  common: {
    color: '#cbd5e1',
    glow: 'rgba(148, 163, 184, 0.28)',
    border: '#475569',
    bg: 'rgba(15, 23, 42, 0.92)',
    crackMs: 500,
    label: 'COMMON',
  },
  rare: {
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    border: '#0284c7',
    bg: 'rgba(8, 35, 58, 0.92)',
    crackMs: 850,
    label: 'RARE',
  },
  epic: {
    color: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.54)',
    border: '#9333ea',
    bg: 'rgba(42, 16, 68, 0.92)',
    crackMs: 1250,
    label: 'EPIC',
  },
  legendary: {
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.68)',
    border: '#f59e0b',
    bg: 'rgba(66, 38, 6, 0.94)',
    crackMs: 1700,
    label: 'LEGENDARY',
  },
};

export const BOSS_EGG_STYLE = {
  color: '#fb7185',
  glow: 'rgba(251, 113, 133, 0.72)',
  border: '#e11d48',
  bg: 'rgba(76, 5, 25, 0.94)',
  crackMs: 1700,
  label: 'BOSS',
};
