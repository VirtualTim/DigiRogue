import type { ShopItemId } from '../data/items';
import type { MoveId } from '../data/moves';
import type { MoveVfxId } from '../data/moveVfx';
import type { SpeciesId } from '../data/species';
import type { TamerName } from '../data/tamers';

export type { MoveId, MoveVfxId, ShopItemId, SpeciesId, TamerName };

export const DIGIMON_STAGES = {
  IN_TRAINING: 'In-Training',
  ROOKIE: 'Rookie',
  CHAMPION: 'Champion',
  ULTIMATE: 'Ultimate',
  MEGA: 'Mega',
} as const;

export type Stage = (typeof DIGIMON_STAGES)[keyof typeof DIGIMON_STAGES];
export type Attribute = 'Vaccine' | 'Data' | 'Virus' | 'Free';

export type ElementType =
  | 'Fire'
  | 'Water'
  | 'Plant'
  | 'Electric'
  | 'Wind'
  | 'Earth'
  | 'Light'
  | 'Dark'
  | 'Steel'
  | 'Neutral';

export type MoveCategory = 'physical' | 'special' | 'status';

export type StatusEffect = 'burn' | 'poison' | 'paralyze' | 'sleep' | 'freeze' | null;

export interface StatBlock {
  hp: number;
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
}

export interface MoveDef<TId extends string = MoveId> {
  id: TId;
  name: string;
  element: ElementType;
  category: MoveCategory;
  power: number;
  accuracy: number;
  spCost: number;
  priority?: number;
  critBonus?: number;
  statusChance?: number;
  statusEffect?: StatusEffect;
  buff?: Partial<Record<'atk' | 'def' | 'int' | 'res' | 'spd', number>>;
  buffTarget?: 'self' | 'enemy';
  healRatio?: number;
  forceSwitch?: boolean;
  description: string;
}

export interface EvolutionRule<TId extends string = SpeciesId> {
  targetId: TId;
  minLevel: number;
  minAptitude?: number;
  requiredStat?: { stat: keyof StatBlock; value: number };
  requiresItem?: 'sun_crest' | 'moon_crest' | 'holy_ring' | 'dark_core' | 'digi_egg_miracle';
  label?: string;
}

export interface DigimonSpecies<TId extends string = SpeciesId, TMoveId extends string = MoveId> {
  id: TId;
  spriteKey: string;
  name: string;
  stage: Stage;
  attribute: Attribute;
  element: ElementType;
  starterCost: number;
  baseStats: StatBlock;
  learnset: { level: number; moveId: TMoveId }[];
  eggMoves: TMoveId[];
  evolutions: EvolutionRule<TId>[];
  degenerateTo: TId[];
  isStarterCandidate?: boolean;
  isBoss?: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  lore: string;
}

export interface StatStages {
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
}

export type MoveCorruptionId =
  | 'twin_strike'
  | 'guaranteed_proc'
  | 'overcharged_shift'
  | 'volatile_burst'
  | 'glass_edge'
  | 'desperate_mend'
  | 'echo_priority'
  | 'cross_wired'
  | 'sp_siphon'
  | 'payload_detonate'
  | 'feedback_loop'
  | 'purge_mend'
  | 'fault_transfer';

export interface MoveSlot {
  moveId: MoveId;
  corruption?: MoveCorruptionId;
}

export type VariantTier = 0 | 1 | 2 | 3;

export type HeldCoreId =
  | 'power_core'
  | 'guard_core'
  | 'mind_core'
  | 'speed_core'
  | 'target_core'
  | 'exp_chip'
  | 'drain_core'
  | 'luck_charm'
  | 'focus_lens'
  | 'bit_magnet';

export interface DigimonInstance {
  uid: string;
  speciesId: SpeciesId;
  level: number;
  exp: number;
  expToNext: number;
  aptitude: number; // Max level cap (Dawn/Dusk style!)
  talentBonus: number; // Cumulative permanent % stat boost from Degenerate/Digi-Data
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  moves: MoveSlot[];
  learnedMoveIds: MoveId[];
  statStages: StatStages;
  status: StatusEffect;
  statusTurns: number;
  heldCores: HeldCoreId[];
  variantTier: VariantTier;
  evoBonusStats: number;
  isBoss?: boolean;
  bossShieldsMax?: number;
  bossShieldsBroken?: number;
}

export type BiomeId =
  | 'file_forest'
  | 'amber_canyon'
  | 'frost_server'
  | 'volcanic_core'
  | 'twilight_citadel'
  | 'circuit_grid'
  | 'shadow_abyss'
  | 'chrome_foundry'
  | 'sky_archive'
  | 'deep_net_sea'
  | 'zero_plaza'
  | 'vaccine_sanctum'
  | 'virus_core'
  | 'data_nexus';

export interface BiomeBackdropVariant {
  id: string;
  label: string;
  image: string;
  filter?: string;
  position?: string;
  tintOverlay?: string;
  flipX?: boolean;
}

export interface BiomeDef {
  id: BiomeId;
  name: string;
  subtitle: string;
  image: string;
  backdrops?: BiomeBackdropVariant[];
  fallbackGradient: string;
  floorTint: string;
  ambientElement: ElementType;
  ambientAttribute?: Attribute;
  nextBiomes: BiomeId[];
  wildPools: Record<Stage, SpeciesId[]>;
  bossPool: SpeciesId[];
}

export type ScanDiscTier = 'basic_disc' | 'data_disc' | 'digi_disc' | 'master_disc';

export interface BagState {
  basic_disc: number;
  data_disc: number;
  digi_disc: number;
  master_disc: number;
  hp_disk: number;
  super_hp_disk: number;
  sp_disk: number;
  revive_disk: number;
  sun_crest: number;
  moon_crest: number;
  holy_ring: number;
  dark_core: number;
  digi_egg_miracle: number;
}

export type ShopItemCategory = 'heal' | 'disc' | 'core' | 'evo' | 'voucher' | 'upgrade';

export type ItemRarity = 'common' | 'great' | 'ultra' | 'rare' | 'master';

export interface ShopOffer {
  id: string;
  itemId: ShopItemId;
  name: string;
  description: string;
  cost: number;
  rarity: ItemRarity;
  category: ShopItemCategory;
  targetNeeded?: boolean;
  coreId?: HeldCoreId;
  voucherTier?: VoucherTier;
  sold?: boolean;
}

export type VoucherTier = 'common' | 'plus' | 'premium' | 'gold' | 'boss';

export type GachaMachine = 'move_up' | 'apex_up' | 'variant_up';

export type EggRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface EggRecord {
  id: string;
  speciesId: SpeciesId;
  rarity: EggRarity;
  machine: GachaMachine;
  wavesRemaining: number;
  wavesTotal: number;
  variantTier: VariantTier;
  eggMoveId?: MoveId;
  isBossEgg?: boolean;
}

export type SpriteSourceMode = 'auto' | 'bundled' | 'mirror' | 'custom' | 'canvas';

export interface MetaSettings {
  muted: boolean;
  musicVolume: number;
  sfxVolume: number;
  battleSpeed: 1 | 2 | 4;
  spriteMode: SpriteSourceMode;
  mirrorBaseUrl: string;
}

export interface MetaSave {
  version: number;
  unlockedStarters: SpeciesId[];
  scanProgress: Partial<Record<SpeciesId, number>>; // 0..200+
  starterCandy: Partial<Record<SpeciesId, number>>;
  costReductions: Partial<Record<SpeciesId, number>>;
  unlockedEggMoves: Partial<Record<SpeciesId, MoveId[]>>;
  unlockedVariants: Partial<Record<SpeciesId, VariantTier[]>>;
  seenSpecies: SpeciesId[];
  vouchers: Record<VoucherTier, number>;
  eggs: EggRecord[];
  gachaPity: number;
  bestWaveClassic: number;
  bestWaveEndless: number;
  classicClears: number;
  totalRuns: number;
  totalScans: number;
  settings: MetaSettings;
}

export interface EnemyTamer {
  name: TamerName;
  title: string;
  team: DigimonInstance[];
  activeIdx: number;
  swapCooldown?: number;
}

export type BattlePhase =
  | 'SPAWNING'
  | 'PLAYER_CHOICE'
  | 'TURN_EXECUTION'
  | 'FORCE_SWITCH'
  | 'WAVE_CLEAR'
  | 'SHOP'
  | 'BIOME_SELECT'
  | 'RUN_END';

export type GameMode = 'classic' | 'endless';

export interface DamagePopup {
  id: string;
  target: 'player' | 'enemy';
  text: string;
  tone: 'damage' | 'crit' | 'weak' | 'resist' | 'heal' | 'status' | 'miss';
}

export interface CapturedInfo {
  speciesId: SpeciesId;
  name: string;
  level: number;
  stage: string;
  attribute: Attribute;
  element: ElementType;
  variantTier: VariantTier;
  joinedParty: boolean;
  newStarterUnlocked: boolean;
  newVariantUnlocked: boolean;
  scanPctBefore: number;
  scanPctAfter: number;
  discName: string;
  discColor: string;
  capturedMon?: DigimonInstance;
}

export interface EvoRevealInfo {
  kind: 'digivolve' | 'degenerate';
  fromSpeciesId: SpeciesId;
  toSpeciesId: SpeciesId;
  variantTier: VariantTier;
  fromLevel: number;
  toLevel: number;
  fromAptitude: number;
  toAptitude: number;
  fromTalent: number;
  toTalent: number;
  beforeStats: StatBlock;
  afterStats: StatBlock;
  newMoveIds: MoveId[];
}

export type SpriteAnimState =
  | 'idle'
  | 'attack-right'
  | 'attack-left'
  | 'cast-right'
  | 'cast-left'
  | 'buff'
  | 'heal'
  | 'hit'
  | 'faint'
  | 'spawn'
  | 'evo';

export interface MoveVfxEvent {
  id: string;
  moveId: MoveVfxId;
  actor: 'player' | 'enemy';
  target: 'player' | 'enemy';
  kind: 'attack' | 'buff' | 'heal' | 'debuff' | 'item_heal';
  hit: boolean;
  crit: boolean;
  speed: number;
  corrupted?: boolean;
}

export interface RunState {
  mode: GameMode;
  wave: number;
  biomeId: BiomeId;
  hasZoneMap: boolean;
  bits: number;
  luckBonus: number;
  expShareCount: number;
  expAllCount: number;
  party: DigimonInstance[];
  activeIdx: number;
  enemy: DigimonInstance;
  enemyTamer: EnemyTamer | null;
  bag: BagState;
  shopOffers: ShopOffer[];
  freeOffers: ShopOffer[];
  freeRewardClaimed: boolean;
  corruptionOffer?: MoveCorruptionId | null;
  corruptionClaimed?: boolean;
  rerollCost: number;
  rerollCount: number;
  freeRerolls: number;
  phase: BattlePhase;
  battleLog: string[];
  biomeChoices: BiomeId[];
  newlyHatched: HatchResult[];
  wavesCleared: number;
  faintedCount: number;
  capturedCount: number;
  victory: boolean;
  activeMenu: 'main' | 'moves' | 'bag' | 'switch';
}

export interface HatchResult {
  eggId: string;
  speciesId: SpeciesId;
  rarity: EggRarity;
  variantTier: VariantTier;
  unlockedNew: boolean;
  eggMoveUnlocked?: MoveId;
  candyGained: number;
  isBossEgg?: boolean;
}

export type AppScreen =
  | 'TITLE'
  | 'STARTER_SELECT'
  | 'BATTLE'
  | 'GACHA'
  | 'FIELD_GUIDE'
  | 'SETTINGS'
  | 'SPRITE_MANAGER'
  | 'HOW_TO_PLAY';

export interface SpriteManifestEntry {
  path: string;
  stage: string;
  filename: string;
  remotePath: string;
}

export interface SpriteManifest {
  repo: string;
  branch: string;
  commit: string;
  syncedAt: string;
  source: string;
  totalFiles: number;
  entries: Record<string, SpriteManifestEntry>;
}
