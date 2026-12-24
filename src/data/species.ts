import { DigimonSpecies } from '../types/game';
import { IN_TRAINING_SPECIES } from './species/inTraining';
import { ROOKIE_SPECIES } from './species/rookie';
import { CHAMPION_SPECIES } from './species/champion';
import { ULTIMATE_SPECIES } from './species/ultimate';
import { MEGA_SPECIES } from './species/mega';

export const SPECIES: Record<string, DigimonSpecies> = {
  ...IN_TRAINING_SPECIES,
  ...ROOKIE_SPECIES,
  ...CHAMPION_SPECIES,
  ...ULTIMATE_SPECIES,
  ...MEGA_SPECIES,
};

export const SPECIES_LIST = Object.values(SPECIES);

export const STARTER_CANDIDATES = SPECIES_LIST.filter(
  (s) => s.isStarterCandidate !== false && (s.isStarterCandidate || s.stage === 'In-Training' || s.stage === 'Rookie')
);

// Only the original ten partners are available on a fresh save. Additional
// In-Training Digimon enter the starter pool locked and must be hatched from eggs.
export const DEFAULT_UNLOCKED_STARTERS = [
  'koromon',
  'tsunomon',
  'tokomon',
  'chibomon',
  'gigimon',
  'sunmon',
  'moonmon',
  'dorimon',
  'gumymon',
  'wanyamon',
];


export const STAGE_MULTIPLIER: Record<DigimonSpecies['stage'], number> = {
  'In-Training': 0.85,
  Rookie: 1.0,
  Champion: 1.15,
  Ultimate: 1.3,
  Mega: 1.48,
};

export const STAGE_ORDER: DigimonSpecies['stage'][] = [
  'In-Training',
  'Rookie',
  'Champion',
  'Ultimate',
  'Mega',
];
