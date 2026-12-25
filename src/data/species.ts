import { DIGIMON_STAGES, DigimonSpecies, Stage } from '../types/game';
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

export const STARTER_CANDIDATES = SPECIES_LIST.filter((s) => s.isStarterCandidate !== false);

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


export const STAGE_MULTIPLIER: Record<Stage, number> = {
  [DIGIMON_STAGES.IN_TRAINING]: 0.85,
  [DIGIMON_STAGES.ROOKIE]: 1.0,
  [DIGIMON_STAGES.CHAMPION]: 1.15,
  [DIGIMON_STAGES.ULTIMATE]: 1.3,
  [DIGIMON_STAGES.MEGA]: 1.48,
};

export const STAGE_ORDER: Stage[] = [
  DIGIMON_STAGES.IN_TRAINING,
  DIGIMON_STAGES.ROOKIE,
  DIGIMON_STAGES.CHAMPION,
  DIGIMON_STAGES.ULTIMATE,
  DIGIMON_STAGES.MEGA,
];
