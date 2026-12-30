import { TAMER_PORTRAITS, TamerName } from './assets';

export type { TamerName };
export type TamerMotif = 'solar' | 'lunar' | 'speed' | 'hex' | 'lightning' | 'flame';

export interface TamerTheme {
  name: TamerName;
  portrait: string;
  flipPortrait?: boolean;
  accent: string;
  accentSoft: string;
  accentGlow: string;
  bgBase: string;
  bgMid: string;
  slashBg: string;
  slashStripe: string;
  quote: string;
  motif: TamerMotif;
}

export const TAMER_THEMES: Record<TamerName, TamerTheme> = {
  Koh: {
    name: 'Koh',
    portrait: TAMER_PORTRAITS.Koh,
    accent: '#f59e0b',
    accentSoft: '#fef08a',
    accentGlow: 'rgba(245, 158, 11, 0.58)',
    bgBase: '#160d03',
    bgMid: '#2e1a05',
    slashBg: 'linear-gradient(125deg, #f59e0b 0%, #fbbf24 52%, #fef08a 100%)',
    slashStripe: '#fffbeb',
    quote: 'Ready to burn bright?',
    motif: 'solar',
  },
  Sayo: {
    name: 'Sayo',
    portrait: TAMER_PORTRAITS.Sayo,
    accent: '#67e8f9',
    accentSoft: '#c4b5fd',
    accentGlow: 'rgba(103, 232, 249, 0.54)',
    bgBase: '#070a1c',
    bgMid: '#151c42',
    slashBg: 'linear-gradient(125deg, #312e81 0%, #4f46e5 48%, #67e8f9 100%)',
    slashStripe: '#e0f2fe',
    quote: 'Shadows never miss a beat.',
    motif: 'lunar',
  },
  Kaito: {
    name: 'Kaito',
    portrait: TAMER_PORTRAITS.Kaito,
    accent: '#14b8a6',
    accentSoft: '#fbbf24',
    accentGlow: 'rgba(20, 184, 166, 0.56)',
    bgBase: '#04171a',
    bgMid: '#0b2f36',
    slashBg: 'linear-gradient(125deg, #0d9488 0%, #2dd4bf 58%, #fbbf24 100%)',
    slashStripe: '#fef3c7',
    quote: 'First one across the sector wins.',
    motif: 'speed',
  },
  Mirei: {
    name: 'Mirei',
    portrait: TAMER_PORTRAITS.Mirei,
    accent: '#10b981',
    accentSoft: '#a7f3d0',
    accentGlow: 'rgba(16, 185, 129, 0.54)',
    bgBase: '#041612',
    bgMid: '#092d25',
    slashBg: 'linear-gradient(125deg, #047857 0%, #10b981 55%, #a7f3d0 100%)',
    slashStripe: '#ecfdf5',
    quote: 'Let’s stress-test your build.',
    motif: 'hex',
  },
  Rina: {
    name: 'Rina',
    portrait: TAMER_PORTRAITS.Rina,
    flipPortrait: true,
    accent: '#22d3ee',
    accentSoft: '#e879f9',
    accentGlow: 'rgba(232, 121, 249, 0.54)',
    bgBase: '#110722',
    bgMid: '#1f103d',
    slashBg: 'linear-gradient(125deg, #0891b2 0%, #22d3ee 46%, #e879f9 100%)',
    slashStripe: '#fae8ff',
    quote: 'No brakes — full overclock!',
    motif: 'lightning',
  },
  Takuya: {
    name: 'Takuya',
    portrait: TAMER_PORTRAITS.Takuya,
    accent: '#f97316',
    accentSoft: '#fca5a5',
    accentGlow: 'rgba(249, 115, 22, 0.6)',
    bgBase: '#1a0705',
    bgMid: '#3a1008',
    slashBg: 'linear-gradient(125deg, #b91c1c 0%, #ea580c 52%, #fb923c 100%)',
    slashStripe: '#ffedd5',
    quote: 'Bring the heat or get dusted.',
    motif: 'flame',
  },
};

export function isTamerName(name: string): name is TamerName {
  return Object.prototype.hasOwnProperty.call(TAMER_THEMES, name);
}
