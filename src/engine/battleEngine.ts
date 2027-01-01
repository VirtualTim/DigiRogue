import { BIOME_ORDER, BIOMES, RIVAL_TAMERS } from '../data/biomes';
import {
  canCorruptMove,
  EffectiveMove,
  getEffectiveMove,
  MOVE_CORRUPTION_LIST,
} from '../data/corruptions';
import { SCAN_DISC_INFO } from '../data/items';
import { getTotalEffectiveness, MoveId, MOVES } from '../data/moves';
import { SPECIES, SPECIES_LIST, SpeciesId, STAGE_MULTIPLIER } from '../data/species';
import {
  BagState,
  BiomeId,
  DigimonInstance,
  DigimonSpecies,
  EggRarity,
  EggRecord,
  EnemyTamer,
  EvolutionRule,
  GachaMachine,
  HatchResult,
  HeldCoreId,
  MetaSave,
  MoveDef,
  MoveSlot,
  ScanDiscTier,
  Stage,
  DIGIMON_STAGES,
  StatBlock,
  StatStages,
  VariantTier,
} from '../types/game';

import { uid } from '../utils/id';
export { uid };

export const EMPTY_STAGES: StatStages = { atk: 0, def: 0, int: 0, res: 0, spd: 0 };

const STAGE_APTITUDE: Record<Stage, number> = {
  [DIGIMON_STAGES.IN_TRAINING]: 25,
  [DIGIMON_STAGES.ROOKIE]: 35,
  [DIGIMON_STAGES.CHAMPION]: 50,
  [DIGIMON_STAGES.ULTIMATE]: 68,
  [DIGIMON_STAGES.MEGA]: 85,
};

export function getStageAptitude(stage: Stage): number {
  return STAGE_APTITUDE[stage];
}

export function getSpawnDurationMs(battleSpeed: number): number {
  return battleSpeed === 4 ? 840 : battleSpeed === 2 ? 1160 : 1560;
}

export function getCostReductionCandyThreshold(currentReductions: number): number {
  return Math.round(12 * Math.pow(1.5, Math.max(0, currentReductions)));
}

export function getEffectiveCost(species: DigimonSpecies, meta: MetaSave): number {
  const reduction = meta.costReductions[species.id] ?? 0;
  return Math.max(1, species.starterCost - reduction);
}

export function countCore(mon: DigimonInstance, core: HeldCoreId): number {
  return mon.heldCores.filter((c) => c === core).length;
}

const BOSS_HELD_CORE_POOL: HeldCoreId[] = [
  'power_core',
  'guard_core',
  'mind_core',
  'speed_core',
  'target_core',
  'exp_chip',
  'drain_core',
  'focus_lens',
];

function rollBossHeldCores(wave: number): HeldCoreId[] {
  const count = wave < 50 ? 0 : 1 + Math.floor((wave - 50) / 20);
  const heldCores: HeldCoreId[] = [];

  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * BOSS_HELD_CORE_POOL.length);
    heldCores.push(BOSS_HELD_CORE_POOL[index]);
  }

  return heldCores;
}

export function computeStats(mon: DigimonInstance): StatBlock {
  const sp = SPECIES[mon.speciesId];
  const talentMult = 1 + mon.talentBonus * 0.01;
  const stageScale = STAGE_MULTIPLIER[sp.stage] ?? 1;
  const lvScale = 1 + (mon.level - 1) * 0.078;
  const bonus = mon.evoBonusStats * 0.35;

  const hp = Math.max(24, Math.round((sp.baseStats.hp * stageScale * (1 + (mon.level - 1) * 0.092) + bonus) * talentMult));
  const atk = Math.max(8, Math.round((sp.baseStats.atk * lvScale * (1 + countCore(mon, 'power_core') * 0.1) + bonus) * talentMult));
  const def = Math.max(8, Math.round((sp.baseStats.def * lvScale * (1 + countCore(mon, 'guard_core') * 0.1) + bonus) * talentMult));
  const int = Math.max(8, Math.round((sp.baseStats.int * lvScale * (1 + countCore(mon, 'mind_core') * 0.1) + bonus) * talentMult));
  const res = Math.max(8, Math.round((sp.baseStats.res * lvScale * (1 + countCore(mon, 'guard_core') * 0.1) + bonus) * talentMult));
  const spd = Math.max(8, Math.round((sp.baseStats.spd * lvScale * (1 + countCore(mon, 'speed_core') * 0.1) + bonus) * talentMult));

  return { hp, atk, def, int, res, spd };
}

export function getStageMultiplier(stage: number): number {
  const clamped = Math.max(-4, Math.min(4, stage));
  return clamped >= 0 ? 1 + clamped * 0.25 : 1 / (1 + Math.abs(clamped) * 0.25);
}

export function calcExpToNext(level: number): number {
  return Math.round(32 + level * level * 2.1 + level * 12);
}

function collectPriorFormMoves(speciesId: SpeciesId, exclude: Set<MoveId>): MoveId[] {
  const visited = new Set<SpeciesId>([speciesId]);
  const frontier: SpeciesId[] = [];
  const start = SPECIES[speciesId];
  for (const prevId of start.degenerateTo) {
    if (!visited.has(prevId)) {
      visited.add(prevId);
      frontier.push(prevId);
    }
  }

  // Fallback for any evolution edge whose target omitted a degenerateTo back-link
  if (frontier.length === 0) {
    for (const cand of SPECIES_LIST) {
      if (!visited.has(cand.id) && cand.evolutions.some((e) => e.targetId === speciesId)) {
        visited.add(cand.id);
        frontier.push(cand.id);
      }
    }
  }

  const pool = new Set<MoveId>();
  let idx = 0;
  while (idx < frontier.length && visited.size < 40) {
    const curId = frontier[idx++];
    const cur = SPECIES[curId];
    for (const entry of cur.learnset) {
      if (!exclude.has(entry.moveId)) {
        pool.add(entry.moveId);
      }
    }
    let addedPrev = false;
    for (const prevId of cur.degenerateTo) {
      if (!visited.has(prevId)) {
        visited.add(prevId);
        frontier.push(prevId);
        addedPrev = true;
      }
    }
    if (!addedPrev) {
      for (const cand of SPECIES_LIST) {
        if (!visited.has(cand.id) && cand.evolutions.some((e) => e.targetId === curId)) {
          visited.add(cand.id);
          frontier.push(cand.id);
        }
      }
    }
  }

  return Array.from(pool);
}

function shuffleInPlace<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function corruptRandomMove(mon: DigimonInstance): DigimonInstance {
  if (mon.moves.length === 0) return mon;
  const slotIndices = shuffleInPlace(mon.moves.map((_, i) => i));
  for (const idx of slotIndices) {
    const slot = mon.moves[idx];
    const baseMove = MOVES[slot.moveId];
    if (!baseMove) continue;
    const eligible = MOVE_CORRUPTION_LIST.filter(
      (def) => def.id !== slot.corruption && canCorruptMove(baseMove, def.id)
    );
    if (eligible.length === 0) continue;
    const chosen = eligible[Math.floor(Math.random() * eligible.length)];
    const nextMoves = [...mon.moves];
    nextMoves[idx] = { ...slot, corruption: chosen.id };
    return { ...mon, moves: nextMoves };
  }
  return mon;
}

export function createInstance(
  speciesId: SpeciesId,
  level: number,
  options: {
    aptitude?: number;
    talentBonus?: number;
    variantTier?: VariantTier;
    extraMoves?: MoveId[];
    isEnemy?: boolean;
    waveScale?: number;
  } = {}
): DigimonInstance {
  const sp = SPECIES[speciesId];
  const aptitude = Math.min(99, options.aptitude ?? getStageAptitude(sp.stage));
  const learnedIds = new Set<MoveId>();
  for (const entry of sp.learnset) {
    if (entry.level <= level || learnedIds.size === 0) {
      learnedIds.add(entry.moveId);
    }
  }
  if (options.extraMoves) {
    for (const m of options.extraMoves) {
      learnedIds.add(m);
    }
  }
  if (
    options.isEnemy &&
    (sp.stage === DIGIMON_STAGES.ULTIMATE || sp.stage === DIGIMON_STAGES.MEGA) &&
    learnedIds.size < 4
  ) {
    const inherited = shuffleInPlace(collectPriorFormMoves(sp.id, learnedIds));
    for (const moveId of inherited) {
      if (learnedIds.size >= 4) break;
      learnedIds.add(moveId);
    }
  }
  if (!learnedIds.size) learnedIds.add('tackle');

  // Prefer strongest 4 moves for active slots
  const moveArr = Array.from(learnedIds).sort((a, b) => MOVES[b].power - MOVES[a].power);
  const activeMoves: MoveSlot[] = moveArr.slice(0, 4).map((moveId) => ({ moveId }));
  // Keep at least one 0-SP move if possible for player starters
  if (!options.isEnemy && !activeMoves.some((m) => MOVES[m.moveId].spCost === 0)) {
    const freeMove: MoveId = moveArr.find((id) => MOVES[id].spCost === 0) ?? 'tackle';
    if (activeMoves.length === 4) activeMoves[3] = { moveId: freeMove };
    else activeMoves.push({ moveId: freeMove });
    learnedIds.add(freeMove);
  }

  const baseMon: DigimonInstance = {
    uid: uid('mon'),
    speciesId: sp.id,
    level,
    exp: 0,
    expToNext: calcExpToNext(level),
    aptitude,
    talentBonus: options.talentBonus ?? 0,
    hp: 1,
    maxHp: 1,
    sp: 1,
    maxSp: 1,
    moves: activeMoves,
    learnedMoveIds: Array.from(learnedIds),
    statStages: { ...EMPTY_STAGES },
    status: null,
    statusTurns: 0,
    heldCores: [],
    variantTier: options.variantTier ?? 0,
    evoBonusStats: 0,
  };

  const stats = computeStats(baseMon);
  const scale = options.isEnemy ? options.waveScale ?? 1 : 1;
  baseMon.maxHp = Math.max(20, Math.round(stats.hp * scale));
  baseMon.hp = baseMon.maxHp;
  baseMon.maxSp = Math.max(24, Math.round(28 + level * 2.2 + sp.baseStats.int * 0.12));
  baseMon.sp = baseMon.maxSp;
  return baseMon;
}

export function recalcInstanceVitals(mon: DigimonInstance, preserveRatio = true): DigimonInstance {
  const stats = computeStats(mon);
  const oldMax = mon.maxHp || stats.hp;
  const ratio = mon.hp <= 0 ? 0 : Math.min(1, mon.hp / oldMax);
  const spRatio = mon.maxSp ? Math.min(1, mon.sp / mon.maxSp) : 1;
  const sp = SPECIES[mon.speciesId];
  const newMaxSp = Math.max(24, Math.round(28 + mon.level * 2.2 + sp.baseStats.int * 0.12));
  return {
    ...mon,
    maxHp: stats.hp,
    hp: preserveRatio ? (ratio === 0 ? 0 : Math.max(1, Math.round(stats.hp * ratio))) : Math.min(stats.hp, mon.hp),
    maxSp: newMaxSp,
    sp: preserveRatio ? Math.round(newMaxSp * spRatio) : Math.min(newMaxSp, mon.sp),
  };
}

export function calculateTeamLuck(party: DigimonInstance[], bonusLuck = 0): number {
  const variantSum = party.reduce((acc, m) => acc + m.variantTier, 0);
  const charmSum = party.reduce((acc, m) => acc + countCore(m, 'luck_charm') * 2, 0);
  return variantSum + charmSum + bonusLuck;
}

export interface DamageResult {
  damage: number;
  hit: boolean;
  crit: boolean;
  effectiveness: number;
  statusApplied: DigimonInstance['status'];
  detonatedStatus?: DigimonInstance['status'];
  healed: number;
  buffNotes: string[];
}

export function resolveMove(
  attacker: DigimonInstance,
  defender: DigimonInstance,
  move: MoveDef | EffectiveMove,
  isEnemyAttacker = false
): DamageResult {
  const atkSp = SPECIES[attacker.speciesId];
  const defSp = SPECIES[defender.speciesId];

  if (move.category === 'status') {
    const buffNotes: string[] = [];
    let healed = 0;
    if (move.healRatio) {
      healed = Math.max(1, Math.round(attacker.maxHp * move.healRatio));
    }
    if (move.buff) {
      for (const [k, delta] of Object.entries(move.buff)) {
        buffNotes.push(`${k.toUpperCase()} ${delta && delta > 0 ? `+${delta}` : delta}`);
      }
    }
    return {
      damage: 0,
      hit: true,
      crit: false,
      effectiveness: 1,
      statusApplied: null,
      healed,
      buffNotes,
    };
  }

  // Accuracy check
  const effectiveAccuracy = Math.min(100, move.accuracy + countCore(attacker, 'target_core') * 5);
  if (Math.random() * 100 > effectiveAccuracy) {
    return { damage: 0, hit: false, crit: false, effectiveness: 1, statusApplied: null, healed: 0, buffNotes: [] };
  }

  const atkStats = computeStats(attacker);
  const defStats = computeStats(defender);

  const offensive =
    move.category === 'physical'
      ? atkStats.atk * getStageMultiplier(attacker.statStages.atk)
      : atkStats.int * getStageMultiplier(attacker.statStages.int);

  const defensive =
    move.category === 'physical'
      ? defStats.def * getStageMultiplier(defender.statStages.def)
      : defStats.res * getStageMultiplier(defender.statStages.res);

  const burnPenalty = attacker.status === 'burn' && move.category === 'physical' ? 0.8 : 1;
  const effectiveness = getTotalEffectiveness(move.element, atkSp.attribute, defSp.element, defSp.attribute);
  const stab = move.element === atkSp.element ? 1.15 : 1;
  const focusLensStacks = countCore(attacker, 'focus_lens');
  const critChance = 0.08 + (move.critBonus ?? 0) + focusLensStacks * 0.05;
  const crit = Math.random() < critChance;
  const critMult = crit ? 1.45 + focusLensStacks * 0.05 : 1;
  const rng = 0.9 + Math.random() * 0.18;
  const levelTerm = 0.55 + attacker.level * 0.04;

  const raw =
    ((move.power * levelTerm * (offensive / Math.max(12, defensive))) * 0.62 + 6) *
    stab *
    effectiveness *
    critMult *
    burnPenalty *
    rng;

  // Slight balance tweak so enemies don't one-shot early waves unfairly
  const enemyTweak = isEnemyAttacker ? 0.84 : 1.0;
  const detonateMult =
    'detonateMult' in move && typeof move.detonateMult === 'number' && defender.status
      ? move.detonateMult
      : undefined;
  const detonatedStatus: DigimonInstance['status'] | undefined = detonateMult ? defender.status : undefined;
  const corruptionMult =
    detonateMult ??
    ('damageMult' in move && typeof move.damageMult === 'number' ? move.damageMult : 1);
  const damage = Math.max(2, Math.round(raw * enemyTweak * corruptionMult));

  let statusApplied: DigimonInstance['status'] = null;
  if (
    !detonatedStatus &&
    move.statusEffect &&
    move.statusChance &&
    !defender.status &&
    Math.random() < move.statusChance
  ) {
    statusApplied = move.statusEffect;
  }

  let healed = 0;
  if (move.healRatio) {
    healed = Math.max(1, Math.round(attacker.maxHp * move.healRatio));
  }
  const buffNotes: string[] = [];
  if (move.buff) {
    for (const [k, delta] of Object.entries(move.buff)) {
      buffNotes.push(`${k.toUpperCase()} ${delta && delta > 0 ? `+${delta}` : delta}`);
    }
  }

  return {
    damage,
    hit: true,
    crit,
    effectiveness,
    statusApplied,
    detonatedStatus,
    healed,
    buffNotes,
  };
}


export interface StatusActionCheck {
  canAct: boolean;
  reason?: 'paralyze' | 'sleep' | 'freeze';
}

/** Determines whether a status condition prevents this Digimon from taking its action. */
export function checkStatusAction(mon: DigimonInstance): StatusActionCheck {
  if (!mon.status || mon.statusTurns <= 0) return { canAct: true };

  switch (mon.status) {
    case 'sleep':
    case 'freeze':
      return { canAct: false, reason: mon.status };
    case 'paralyze':
      return Math.random() < 0.25 ? { canAct: false, reason: 'paralyze' } : { canAct: true };
    default:
      return { canAct: true };
  }
}

export interface StatusEndTurnResult {
  mon: DigimonInstance;
  damage: number;
  expired: boolean;
}

/**
 * Applies residual damage and advances the affected Digimon's status duration.
 * Burn deals 1/16 max HP and poison deals 1/8 max HP after its action.
 */
export function processStatusEndOfTurn(mon: DigimonInstance): StatusEndTurnResult {
  if (!mon.status) return { mon, damage: 0, expired: false };

  if (mon.statusTurns <= 0) {
    return {
      mon: { ...mon, status: null, statusTurns: 0 },
      damage: 0,
      expired: true,
    };
  }

  const status = mon.status;
  const residualRatio = status === 'burn' ? 1 / 16 : status === 'poison' ? 1 / 8 : 0;
  const requestedDamage = residualRatio > 0 ? Math.max(1, Math.floor(mon.maxHp * residualRatio)) : 0;
  const damage = Math.min(mon.hp, requestedDamage);
  const statusTurns = mon.statusTurns - 1;
  const expired = statusTurns <= 0;

  return {
    mon: {
      ...mon,
      hp: Math.max(0, mon.hp - damage),
      status: expired ? null : status,
      statusTurns: expired ? 0 : statusTurns,
    },
    damage,
    expired,
  };
}

export function chooseEnemyMove(enemy: DigimonInstance, target: DigimonInstance): EffectiveMove {
  const usable = enemy.moves
    .map((slot) => {
      const base = MOVES[slot.moveId];
      return base ? getEffectiveMove(base, slot.corruption) : null;
    })
    .filter((m): m is EffectiveMove => !!m && m.spCost <= enemy.sp);
  if (usable.length === 0) return getEffectiveMove(MOVES.tackle);

  const enemySp = SPECIES[enemy.speciesId];
  const targetSp = SPECIES[target.speciesId];

  const scored = usable.map((m) => {
    if (m.category === 'status') {
      if (m.healRatio) {
        const hpRatio = enemy.hp / Math.max(1, enemy.maxHp);
        if (hpRatio < 0.45) return { m, s: 175 * (0.85 + Math.random() * 0.3) };
        if (hpRatio < 0.65) return { m, s: 90 * (0.8 + Math.random() * 0.4) };
        return { m, s: 5 };
      }
      if (m.buff) {
        const targetStages = m.buffTarget === 'enemy' ? target.statStages : enemy.statStages;
        const canShift = Object.entries(m.buff).some(([stat, delta]) => {
          const cur = targetStages[stat as keyof StatStages] ?? 0;
          const d = delta ?? 0;
          return d > 0 ? cur < 2 : d < 0 ? cur > -2 : false;
        });
        if (!canShift) return { m, s: 5 };
        return { m, s: 120 * (0.65 + Math.random() * 0.75) };
      }
      return { m, s: 25 };
    }
    const eff = getTotalEffectiveness(m.element, enemySp.attribute, targetSp.element, targetSp.attribute);
    const dmgScale = m.detonateMult && target.status ? m.detonateMult : m.damageMult;
    return { m, s: m.power * dmgScale * m.hitCount * eff * (0.85 + Math.random() * 0.35) };
  });
  scored.sort((a, b) => b.s - a.s);
  return scored[0].m;
}

const ASSUMED_POWER_BY_STAGE: Record<Stage, number> = {
  [DIGIMON_STAGES.IN_TRAINING]: 55,
  [DIGIMON_STAGES.ROOKIE]: 70,
  [DIGIMON_STAGES.CHAMPION]: 85,
  [DIGIMON_STAGES.ULTIMATE]: 100,
  [DIGIMON_STAGES.MEGA]: 115,
};

interface MatchupEval {
  score: number;
  inEff: number;
  outEff: number;
  inRatio: number;
  assumedDmg: number;
}

/**
 * Estimates incoming damage using only what a trainer can visibly observe:
 * the player Digimon's species typing, stage/level, stat stages, and status.
 * Never inspects the player's actual moves, SP, cores, or hidden bonuses.
 */
function estimateAssumedIncoming(
  mon: DigimonInstance,
  player: DigimonInstance
): { assumedDmg: number; inRatio: number; inEff: number } {
  const monSp = SPECIES[mon.speciesId];
  const playerSp = SPECIES[player.speciesId];
  const inEff = getTotalEffectiveness(
    playerSp.element,
    playerSp.attribute,
    monSp.element,
    monSp.attribute
  );

  const monStats = computeStats(mon);
  const lvScale = 1 + (player.level - 1) * 0.078;
  const usesPhysical = playerSp.baseStats.atk >= playerSp.baseStats.int;
  const burnFactor = usesPhysical && player.status === 'burn' ? 0.85 : 1;

  const assumedOffense = usesPhysical
    ? playerSp.baseStats.atk * lvScale * getStageMultiplier(player.statStages.atk) * burnFactor
    : playerSp.baseStats.int * lvScale * getStageMultiplier(player.statStages.int);
  const monDefense = usesPhysical
    ? monStats.def * getStageMultiplier(mon.statStages.def)
    : monStats.res * getStageMultiplier(mon.statStages.res);

  const assumedPower = ASSUMED_POWER_BY_STAGE[playerSp.stage] ?? 85;
  const levelTerm = 0.55 + player.level * 0.04;
  const stab = 1.15;
  const assumedDmg = Math.max(
    4,
    Math.round(((assumedPower * levelTerm * (assumedOffense / Math.max(12, monDefense))) * 0.62 + 6) * stab * inEff)
  );
  const inRatio = assumedDmg / Math.max(1, mon.maxHp);
  return { assumedDmg, inRatio, inEff };
}

/** Evaluates the trainer's own best affordable attacking move against the player's visible typing. */
function getOwnBestOffense(
  mon: DigimonInstance,
  player: DigimonInstance
): { outEff: number; outScale: number } {
  const monSp = SPECIES[mon.speciesId];
  const playerSp = SPECIES[player.speciesId];
  const usable = mon.moves
    .map((slot) => {
      const base = MOVES[slot.moveId];
      return base ? getEffectiveMove(base, slot.corruption) : null;
    })
    .filter((m): m is EffectiveMove => !!m && m.spCost <= mon.sp && m.category !== 'status' && m.power > 0);

  const candidates = usable.length > 0 ? usable : [getEffectiveMove(MOVES.tackle)];
  const monStats = computeStats(mon);
  const playerLvScale = 1 + (player.level - 1) * 0.078;

  let bestEff = 1;
  let bestScore = -1;

  for (const move of candidates) {
    const eff = getTotalEffectiveness(move.element, monSp.attribute, playerSp.element, playerSp.attribute);
    const stab = move.element === monSp.element ? 1.15 : 1;
    const isPhys = move.category === 'physical';
    const burnPenalty = isPhys && mon.status === 'burn' ? 0.8 : 1;
    const offStat = isPhys
      ? monStats.atk * getStageMultiplier(mon.statStages.atk)
      : monStats.int * getStageMultiplier(mon.statStages.int);
    const estPlayerDef = isPhys
      ? playerSp.baseStats.def * playerLvScale * getStageMultiplier(player.statStages.def)
      : playerSp.baseStats.res * playerLvScale * getStageMultiplier(player.statStages.res);
    const hitCount = move.hitCount > 1 ? move.hitCount : 1;
    const powerScale =
      (move.power * hitCount * move.damageMult * stab * eff * burnPenalty * (offStat / Math.max(12, estPlayerDef))) / 100;

    if (powerScale > bestScore) {
      bestScore = powerScale;
      bestEff = eff;
    }
  }

  return { outEff: bestEff, outScale: Math.min(2.5, bestScore) };
}

function isMonDisabled(mon: DigimonInstance): boolean {
  return (mon.status === 'freeze' || mon.status === 'sleep') && mon.statusTurns > 0;
}

function evaluateTamerMatchup(
  mon: DigimonInstance,
  player: DigimonInstance,
  useHpAfterHit = false
): MatchupEval {
  const { assumedDmg, inRatio, inEff } = estimateAssumedIncoming(mon, player);
  const { outEff, outScale } = getOwnBestOffense(mon, player);
  const effectiveHp = useHpAfterHit ? Math.max(0, mon.hp - assumedDmg) : mon.hp;
  const hpRatio = effectiveHp / Math.max(1, mon.maxHp);

  // Core matchup: type advantage, own offensive strength, remaining HP, and incoming hit threat.
  let score = (outEff - inEff) * 2.2 + (outScale - 1) * 0.6 + hpRatio * 1.4 - inRatio * 3.0;

  // Stat stages: keep buffed Digimon in, favor swapping heavily debuffed ones to reset stages.
  const selfStageSum =
    mon.statStages.atk +
    mon.statStages.int +
    mon.statStages.def +
    mon.statStages.res +
    mon.statStages.spd;
  score += Math.max(-6, Math.min(6, selfStageSum)) * 0.4;

  // Status conditions (switching does not clear status, so DoT is only a modest factor).
  if (mon.status === 'freeze' && mon.statusTurns > 0) {
    score -= 1.6 + mon.statusTurns * 0.6;
  } else if (mon.status === 'sleep' && mon.statusTurns > 0) {
    score -= 1.5;
  } else if (mon.status === 'paralyze') {
    score -= 0.45;
  } else if (mon.status === 'poison') {
    score -= 0.45;
  } else if (mon.status === 'burn') {
    score -= 0.35;
  }

  // Soften threat perception when the player is currently unable to act.
  if (isMonDisabled(player)) {
    score += 0.8;
  }

  return { score, inEff, outEff, inRatio, assumedDmg };
}

/**
 * Decides if an enemy trainer should voluntarily swap out their active Digimon.
 * Uses only the trainer's own stats/moves and observable player info (type, level, stat stages, status).
 */
export function chooseTamerSwitch(
  tamer: EnemyTamer,
  active: DigimonInstance,
  player: DigimonInstance
): number | null {
  if ((tamer.swapCooldown ?? 0) > 0) return null;

  const bench = tamer.team
    .map((mon, idx) => ({ mon, idx }))
    .filter(({ mon, idx }) => idx !== tamer.activeIdx && mon.hp > 0);
  if (bench.length === 0) return null;

  const activeEval = evaluateTamerMatchup(active, player, false);

  const activeDebuffSum =
    active.statStages.atk +
    active.statStages.int +
    active.statStages.def +
    active.statStages.res;
  const playerBuffed = player.statStages.atk >= 2 || player.statStages.int >= 2;
  const activeFrozen = active.status === 'freeze' && active.statusTurns > 0;
  const activeAsleep = active.status === 'sleep' && active.statusTurns > 0;

  const typeDisadvantage =
    activeEval.inEff >= 1.6 ||
    (activeEval.inEff >= 1.25 && activeEval.outEff <= 0.85);
  const damageDisadvantage = activeEval.inRatio >= 0.42;
  const statDisadvantage = activeDebuffSum <= -2 || (playerBuffed && activeEval.inEff >= 1.0);
  const statusDisadvantage = activeFrozen || (activeAsleep && activeEval.inRatio >= 0.25);

  if (!typeDisadvantage && !damageDisadvantage && !statDisadvantage && !statusDisadvantage) {
    return null;
  }

  const MIN_IMPROVEMENT = 1.6;
  let bestIdx: number | null = null;
  let bestScore = activeEval.score + MIN_IMPROVEMENT;

  for (const { mon: cand, idx } of bench) {
    if (isMonDisabled(cand)) continue;

    const freshCand: DigimonInstance = { ...cand, statStages: { ...EMPTY_STAGES } };
    const candEval = evaluateTamerMatchup(freshCand, player, true);

    // Must survive the assumed free hit with enough HP to justify switching,
    // and avoid swapping into a double-weakness taking heavy damage.
    const hpAfterHit = freshCand.hp - candEval.assumedDmg;
    if (
      hpAfterHit <= 0 ||
      hpAfterHit / Math.max(1, freshCand.maxHp) < 0.35 ||
      (candEval.inEff >= 1.6 && candEval.inRatio >= 0.45)
    ) {
      continue;
    }

    if (candEval.score > bestScore) {
      bestScore = candEval.score;
      bestIdx = idx;
    }
  }

  return bestIdx;
}

/** Picks the best living replacement Digimon for an enemy trainer after a KO. */
export function chooseTamerForcedSwitch(
  team: DigimonInstance[],
  player: DigimonInstance
): number {
  const living = team
    .map((mon, idx) => ({ mon, idx }))
    .filter(({ mon }) => mon.hp > 0);
  if (living.length === 0) return -1;
  if (living.length === 1) return living[0].idx;

  let bestIdx = living[0].idx;
  let bestScore = -Infinity;

  for (const { mon, idx } of living) {
    const freshMon: DigimonInstance = { ...mon, statStages: { ...EMPTY_STAGES } };
    const evalRes = evaluateTamerMatchup(freshMon, player, false);
    if (evalRes.score > bestScore) {
      bestScore = evalRes.score;
      bestIdx = idx;
    }
  }

  return bestIdx;
}

export function calcScanChance(enemy: DigimonInstance, disc: ScanDiscTier): number {
  if (disc === 'master_disc') return 1;
  const sp = SPECIES[enemy.speciesId];
  const stageBase =
    sp.stage === DIGIMON_STAGES.IN_TRAINING ? 0.82 :
    sp.stage === DIGIMON_STAGES.ROOKIE ? 0.62 :
    sp.stage === DIGIMON_STAGES.CHAMPION ? 0.42 :
    sp.stage === DIGIMON_STAGES.ULTIMATE ? 0.25 : 0.14;
  const hpFactor = 0.45 + (1 - enemy.hp / Math.max(1, enemy.maxHp)) * 0.85;
  const statusBonus = enemy.status ? 1.25 : 1;
  const mult = SCAN_DISC_INFO[disc].multiplier;
  return Math.min(0.98, Math.max(0.05, stageBase * hpFactor * statusBonus * mult));
}

export function canCaptureEnemy(enemy: DigimonInstance): boolean {
  const shieldsMax = enemy.bossShieldsMax ?? 0;
  const shieldsBroken = enemy.bossShieldsBroken ?? 0;
  return shieldsMax <= 1 || shieldsBroken >= shieldsMax - 1;
}

export function checkEvolutionEligible(
  mon: DigimonInstance,
  rule: EvolutionRule,
  bag: BagState
): { eligible: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (mon.level < rule.minLevel) reasons.push(`Lv.${rule.minLevel}`);
  if (rule.minAptitude && mon.aptitude < rule.minAptitude) reasons.push(`Apt ${rule.minAptitude}`);
  if (rule.requiredStat) {
    const stats = computeStats(mon);
    if (stats[rule.requiredStat.stat] < rule.requiredStat.value) {
      reasons.push(`${rule.requiredStat.stat.toUpperCase()} ${rule.requiredStat.value}`);
    }
  }
  if (rule.requiresItem && bag[rule.requiresItem] <= 0) {
    const label = rule.requiresItem.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    reasons.push(label);
  }
  return { eligible: reasons.length === 0, reasons };
}

export function getEvolutionUnlockStatus(
  sourceSpeciesId: SpeciesId,
  targetId: SpeciesId,
  meta: MetaSave
): { unlocked: boolean; scanPct: number; unlockedBy: 'default' | 'scan' | 'egg' | null } {
  const sourceSp = SPECIES[sourceSpeciesId];
  const firstIdx = sourceSp.evolutions.findIndex((r) => r.targetId === targetId);
  const rawScan = meta.scanProgress[targetId] ?? 0;
  const scanPct = Math.max(0, Math.min(100, rawScan));

  if (firstIdx === 0) {
    return { unlocked: true, scanPct, unlockedBy: 'default' };
  }
  if (rawScan >= 100) {
    return { unlocked: true, scanPct: 100, unlockedBy: 'scan' };
  }
  if (meta.unlockedStarters.includes(targetId)) {
    return { unlocked: true, scanPct, unlockedBy: 'egg' };
  }
  return { unlocked: false, scanPct, unlockedBy: null };
}

const LOCKED_BRANCH_PARENTS: Partial<Record<SpeciesId, SpeciesId[]>> = (() => {
  const map: Partial<Record<SpeciesId, SpeciesId[]>> = {};
  for (const sp of SPECIES_LIST) {
    const seen = new Set<SpeciesId>();
    for (const rule of sp.evolutions) {
      if (seen.has(rule.targetId)) continue;
      seen.add(rule.targetId);
      const firstIdx = sp.evolutions.findIndex((r) => r.targetId === rule.targetId);
      if (firstIdx > 0) {
        if (!map[rule.targetId]) map[rule.targetId] = [];
        map[rule.targetId]!.push(sp.id);
      }
    }
  }
  return map;
})();

export function getLockedBranchParents(targetId: SpeciesId): SpeciesId[] {
  return LOCKED_BRANCH_PARENTS[targetId] ?? [];
}

export function hasAnyAvailableEvo(
  mon: DigimonInstance,
  bag: BagState,
  meta?: MetaSave
): boolean {
  const sp = SPECIES[mon.speciesId];
  return sp.evolutions.some((r) => {
    if (meta && !getEvolutionUnlockStatus(mon.speciesId, r.targetId, meta).unlocked) {
      return false;
    }
    return checkEvolutionEligible(mon, r, bag).eligible;
  });
}

export type EvoKeyItemId = 'sun_crest' | 'moon_crest' | 'holy_ring' | 'dark_core' | 'digi_egg_miracle';

const EVO_KEY_ITEM_IDS = new Set<string>([
  'sun_crest',
  'moon_crest',
  'holy_ring',
  'dark_core',
  'digi_egg_miracle',
]);

export function isEvoKeyItem(itemId: string): itemId is EvoKeyItemId {
  return EVO_KEY_ITEM_IDS.has(itemId);
}

export interface EvoItemHint {
  status: 'ready' | 'direct' | 'future';
  monName: string;
  targetName: string;
  viaName?: string;
  minLevel: number;
  missingReasons: string[];
}

export function getEvoItemHints(
  itemId: string,
  party: DigimonInstance[]
): EvoItemHint[] | null {
  if (!isEvoKeyItem(itemId)) return null;

  const simulatedBag: BagState = {
    basic_disc: 0,
    data_disc: 0,
    digi_disc: 0,
    master_disc: 0,
    hp_disk: 0,
    super_hp_disk: 0,
    sp_disk: 0,
    revive_disk: 0,
    sun_crest: 0,
    moon_crest: 0,
    holy_ring: 0,
    dark_core: 0,
    digi_egg_miracle: 0,
    [itemId]: 1,
  };

  const results: EvoItemHint[] = [];
  const seen = new Map<string, number>();

  const pushUnique = (key: string, hint: EvoItemHint) => {
    const rank = hint.status === 'ready' ? 0 : hint.status === 'direct' ? 1 : 2;
    const prevIdx = seen.get(key);
    if (prevIdx !== undefined) {
      const prevRank = results[prevIdx].status === 'ready' ? 0 : results[prevIdx].status === 'direct' ? 1 : 2;
      if (rank < prevRank) results[prevIdx] = hint;
      return;
    }
    seen.set(key, results.length);
    results.push(hint);
  };

  for (const mon of party) {
    const sp = SPECIES[mon.speciesId];

    let foundDirect = false;
    for (const rule of sp.evolutions) {
      if (rule.requiresItem !== itemId) continue;
      const targetSp = SPECIES[rule.targetId];
      foundDirect = true;
      const check = checkEvolutionEligible(mon, rule, simulatedBag);
      pushUnique(`${sp.id}:${targetSp.id}`, {
        status: check.eligible ? 'ready' : 'direct',
        monName: sp.name,
        targetName: targetSp.name,
        minLevel: rule.minLevel,
        missingReasons: check.reasons,
      });
    }

    if (foundDirect) continue;

    // BFS up to 4 hops to find future branches in this partner's line using this key item
    const visited = new Set<SpeciesId>([sp.id]);
    const queue: { id: SpeciesId; depth: number }[] = sp.evolutions
      .map((r) => ({ id: r.targetId, depth: 1 }));

    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur.depth > 4 || visited.has(cur.id)) continue;
      visited.add(cur.id);
      const curSp = SPECIES[cur.id];

      for (const rule of curSp.evolutions) {
        if (rule.requiresItem === itemId) {
          const targetSp = SPECIES[rule.targetId];
          pushUnique(`${sp.id}:${targetSp.id}`, {
            status: 'future',
            monName: sp.name,
            viaName: curSp.name,
            targetName: targetSp.name,
            minLevel: rule.minLevel,
            missingReasons: [],
          });
        } else if (cur.depth < 4 && !visited.has(rule.targetId)) {
          queue.push({ id: rule.targetId, depth: cur.depth + 1 });
        }
      }
    }
  }

  results.sort((a, b) => {
    const rank = (h: EvoItemHint) => (h.status === 'ready' ? 0 : h.status === 'direct' ? 1 : 2);
    const diff = rank(a) - rank(b);
    if (diff !== 0) return diff;
    return a.minLevel - b.minLevel;
  });

  return results;
}

export function applyDigivolution(mon: DigimonInstance, rule: EvolutionRule, bag: BagState): { mon: DigimonInstance; bag: BagState } {
  const target = SPECIES[rule.targetId];
  const nextBag = { ...bag };
  if (rule.requiresItem && nextBag[rule.requiresItem] > 0) {
    nextBag[rule.requiresItem] -= 1;
  }
  const learned = new Set(mon.learnedMoveIds);
  const moves = [...mon.moves];
  const learnLevel = Math.max(mon.level, rule.minLevel);
  for (const l of target.learnset) {
    if (l.level > learnLevel) continue;
    learned.add(l.moveId);
    // Fill vacant active slots with eligible moves from the evolved species.
    // Do not displace existing choices while filling these slots.
    if (moves.length < 4 && !moves.some((m) => m.moveId === l.moveId)) {
      moves.push({ moveId: l.moveId });
    }
  }
  // Preserve the existing rule that the target species' first learnset move
  // is always active, preferring a non-corrupted slot when replacing from a full loadout.
  const sigMove = target.learnset[0]?.moveId;
  if (sigMove && !moves.some((m) => m.moveId === sigMove)) {
    if (moves.length < 4) moves.push({ moveId: sigMove });
    else {
      const replaceIdx = moves.findIndex((m) => !m.corruption);
      moves[replaceIdx >= 0 ? replaceIdx : 0] = { moveId: sigMove };
    }
  }
  const newAptitude = Math.min(99, Math.max(mon.aptitude + 8, getStageAptitude(target.stage)));
  const updated: DigimonInstance = recalcInstanceVitals(
    {
      ...mon,
      speciesId: target.id,
      aptitude: newAptitude,
      evoBonusStats: mon.evoBonusStats + 6,
      learnedMoveIds: Array.from(learned),
      moves,
      status: null,
      statusTurns: 0,
      statStages: { ...EMPTY_STAGES },
    },
    true
  );
  // Restore 25% HP on Digivolution burst!
  updated.hp = Math.min(updated.maxHp, updated.hp + Math.round(updated.maxHp * 0.25));
  return { mon: updated, bag: nextBag };
}

export function applyDegenerate(mon: DigimonInstance, targetId: SpeciesId): DigimonInstance {
  const target = SPECIES[targetId];
  const nextLevel = Math.max(5, Math.floor(mon.level * 0.55));
  const newAptitude = Math.min(99, mon.aptitude + 14);
  const newTalent = Math.min(120, mon.talentBonus + 10);
  const updated = recalcInstanceVitals(
    {
      ...mon,
      speciesId: target.id,
      level: nextLevel,
      exp: 0,
      expToNext: calcExpToNext(nextLevel),
      aptitude: newAptitude,
      talentBonus: newTalent,
      evoBonusStats: mon.evoBonusStats + 4,
      status: null,
      statusTurns: 0,
      statStages: { ...EMPTY_STAGES },
    },
    true
  );
  updated.hp = updated.maxHp;
  updated.sp = updated.maxSp;
  return updated;
}

function applyLevelUpLearnset(next: DigimonInstance, sp: DigimonSpecies, newMoves: MoveId[]): void {
  for (const l of sp.learnset) {
    if (l.level === next.level && !next.learnedMoveIds.includes(l.moveId)) {
      next.learnedMoveIds.push(l.moveId);
      newMoves.push(l.moveId);
      if (next.moves.length < 4) {
        next.moves.push({ moveId: l.moveId });
      }
    }
  }
}

function finalizeLevelUp(next: DigimonInstance, levelsGained: number): DigimonInstance {
  if (levelsGained <= 0) return next;
  const oldMax = next.maxHp;
  const updated = recalcInstanceVitals(next, true);
  if (updated.hp > 0) {
    updated.hp = Math.min(updated.maxHp, updated.hp + Math.max(2, updated.maxHp - oldMax));
  }
  return updated;
}

export function grantExp(mon: DigimonInstance, amount: number): { mon: DigimonInstance; levelsGained: number; newMoves: MoveId[] } {
  const sp = SPECIES[mon.speciesId];
  let next = { ...mon, exp: mon.exp + amount, learnedMoveIds: [...mon.learnedMoveIds], moves: [...mon.moves] };
  let levelsGained = 0;
  const newMoves: MoveId[] = [];

  while (next.level < next.aptitude && next.exp >= next.expToNext) {
    next.exp -= next.expToNext;
    next.level += 1;
    levelsGained += 1;
    next.expToNext = calcExpToNext(next.level);
    applyLevelUpLearnset(next, sp, newMoves);
  }
  if (next.level >= next.aptitude) {
    next.exp = 0;
  }
  next = finalizeLevelUp(next, levelsGained);
  return { mon: next, levelsGained, newMoves };
}

export function grantLevels(mon: DigimonInstance, levels = 1): { mon: DigimonInstance; levelsGained: number; newMoves: MoveId[] } {
  const sp = SPECIES[mon.speciesId];
  let next = { ...mon, learnedMoveIds: [...mon.learnedMoveIds], moves: [...mon.moves] };
  let levelsGained = 0;
  const newMoves: MoveId[] = [];

  for (let i = 0; i < levels; i++) {
    if (next.level >= next.aptitude) break;
    next.level += 1;
    levelsGained += 1;
    next.exp = 0;
    next.expToNext = calcExpToNext(next.level);
    applyLevelUpLearnset(next, sp, newMoves);
  }
  next = finalizeLevelUp(next, levelsGained);
  return { mon: next, levelsGained, newMoves };
}

export interface MoveLearnedEvent {
  speciesId: SpeciesId;
  moveIds: MoveId[];
  monUid: string;
}

export function grantPartyBattleExp(
  party: DigimonInstance[],
  activeIdx: number,
  baseExp: number,
  expShareCount = 0,
  expAllCount = 0,
  enemyLevelForCatchUp?: number
): { party: DigimonInstance[]; moveLearnedEvents: MoveLearnedEvent[] } {
  const benchShare = Math.min(1, 0.6 + expShareCount * 0.1);
  const expAllMult = 1 + expAllCount * 0.2;
  const moveLearnedEvents: MoveLearnedEvent[] = [];

  const nextParty = party.map((mon, idx) => {
    if (mon.hp <= 0) return mon;
    const share = idx === activeIdx ? 1 : benchShare;
    const chipBonus = 1 + countCore(mon, 'exp_chip') * 0.35;
    const catchUp =
      enemyLevelForCatchUp !== undefined && mon.level < enemyLevelForCatchUp
        ? 1 + Math.min(0.8, (enemyLevelForCatchUp - mon.level) * 0.12)
        : 1;
    const gained = Math.round(baseExp * share * chipBonus * catchUp * expAllMult);
    const res = grantExp(mon, gained);
    if (res.newMoves.length > 0) {
      moveLearnedEvents.push({ speciesId: res.mon.speciesId, moveIds: res.newMoves, monUid: res.mon.uid });
    }
    return res.mon;
  });

  return { party: nextParty, moveLearnedEvents };
}

function pickStageForWave(wave: number): Stage {
  if (wave <= 2) return Math.random() < 0.7 ? DIGIMON_STAGES.IN_TRAINING : DIGIMON_STAGES.ROOKIE;
  if (wave <= 4) return Math.random() < 0.35 ? DIGIMON_STAGES.IN_TRAINING : DIGIMON_STAGES.ROOKIE;
  if (wave <= 12) return DIGIMON_STAGES.ROOKIE;
  if (wave <= 24) return Math.random() < 0.72 ? DIGIMON_STAGES.CHAMPION : DIGIMON_STAGES.ROOKIE;
  if (wave <= 38) return Math.random() < 0.7 ? DIGIMON_STAGES.ULTIMATE : DIGIMON_STAGES.CHAMPION;
  if (wave <= 55) return Math.random() < 0.55 ? DIGIMON_STAGES.ULTIMATE : DIGIMON_STAGES.MEGA;
  return DIGIMON_STAGES.MEGA;
}

export function applyDamageWithBossShields(
  defender: DigimonInstance,
  damage: number
): { hp: number; bossShieldsBroken: number; shieldBroken: boolean } {
  const shieldsMax = defender.bossShieldsMax ?? 0;
  const currentBroken = defender.bossShieldsBroken ?? 0;
  const rawNextHp = Math.max(0, defender.hp - damage);

  if (shieldsMax <= 1 || currentBroken >= shieldsMax - 1) {
    return { hp: rawNextHp, bossShieldsBroken: currentBroken, shieldBroken: false };
  }

  const nextThreshold = Math.ceil((defender.maxHp * (shieldsMax - (currentBroken + 1))) / shieldsMax);
  if (defender.hp > nextThreshold && rawNextHp <= nextThreshold) {
    return {
      hp: Math.max(1, nextThreshold),
      bossShieldsBroken: currentBroken + 1,
      shieldBroken: true,
    };
  }

  return { hp: rawNextHp, bossShieldsBroken: currentBroken, shieldBroken: false };
}

function attachBossSignature(mon: DigimonInstance, shieldsMax: number, wave: number): DigimonInstance {
  const sp = SPECIES[mon.speciesId];
  const next: DigimonInstance = {
    ...mon,
    isBoss: true,
    bossShieldsMax: shieldsMax,
    bossShieldsBroken: 0,
    heldCores: [...mon.heldCores, ...rollBossHeldCores(wave)],
    moves: [...mon.moves],
    learnedMoveIds: [...mon.learnedMoveIds],
  };

  const candidates = sp.learnset
    .map((l) => l.moveId)
    .filter((id) => MOVES[id].category !== 'status');
  const sigId = candidates.sort((a, b) => MOVES[b].power - MOVES[a].power)[0];
  if (sigId && !next.moves.some((m) => m.moveId === sigId)) {
    if (!next.learnedMoveIds.includes(sigId)) next.learnedMoveIds.push(sigId);
    if (next.moves.length < 4) {
      next.moves.push({ moveId: sigId });
    } else {
      let weakestIdx = 0;
      let weakestPwr = Infinity;
      next.moves.forEach((slot, idx) => {
        const pwr = MOVES[slot.moveId].power;
        if (pwr < weakestPwr) {
          weakestPwr = pwr;
          weakestIdx = idx;
        }
      });
      next.moves[weakestIdx] = { moveId: sigId };
    }
  }
  return next;
}

export const FINAL_BOSS_POOL = [
  'zeedmillenniummon',
  'barbamon',
  'ophanimoncore',
  'exogrimmon',
  'susanoomon',
] as const;

const FINAL_BOSS_ID_SET = new Set<string>(FINAL_BOSS_POOL);

export function isFinalBossWave(wave: number, mode: 'classic' | 'endless'): boolean {
  return mode === 'classic' ? wave === 100 : wave > 0 && wave % 50 === 0;
}

export function spawnWaveEncounter(
  wave: number,
  biomeId: BiomeId,
  mode: 'classic' | 'endless'
): { enemy: DigimonInstance; tamer: EnemyTamer | null } {
  const biome = BIOMES[biomeId];
  const isFinalBoss = isFinalBossWave(wave, mode);
  const isMajorBoss = wave % 10 === 0;
  const isRivalWave = !isMajorBoss && wave > 1 && wave % 5 === 0;

  const baseLevel =
    mode === 'classic'
      ? wave <= 20
        ? Math.max(1, Math.round(1 + (wave - 1) * 0.9 + (isMajorBoss ? 2 : 0)))
        : Math.min(97, Math.round(18 + (wave - 20) * 0.98 + (isMajorBoss ? 2 : 0)))
      : Math.max(1, wave + (isMajorBoss && !isFinalBoss ? 2 : 0));
  // Put boss checks ahead of early-game wave caps so Wave 10 properly feels like a miniboss
  const scaleFactor =
    isFinalBoss
      ? mode === 'endless' && wave > 50
        ? 1.38 + (wave - 50) * 0.014
        : 1.38
      : isMajorBoss ? (wave <= 10 ? 1.04 : 1.14) :
    wave <= 5 ? 0.72 :
    wave <= 15 ? 0.85 :
    mode === 'endless' && wave > 50 ? 1 + (wave - 50) * 0.014 : 0.95;

  const rollVariant = (): VariantTier => {
    const r = Math.random();
    if (r < 0.008) return 3;
    if (r < 0.025) return 2;
    if (r < 0.055) return 1;
    return 0;
  };

  if (isFinalBoss) {
    const finalBossId = FINAL_BOSS_POOL[Math.floor(Math.random() * FINAL_BOSS_POOL.length)];
    const bossLevel = mode === 'classic' ? 99 : baseLevel;
    const baseEnemy = createInstance(finalBossId, bossLevel, {
      isEnemy: true,
      waveScale: scaleFactor,
      aptitude: 99,
      talentBonus: 20,
      variantTier: 0,
    });
    return { enemy: attachBossSignature(baseEnemy, 4, wave), tamer: null };
  }

  if (isRivalWave) {
    const rivalEncounterIndex = Math.floor((wave - 5) / 10);
    const tInfo = RIVAL_TAMERS[rivalEncounterIndex % RIVAL_TAMERS.length];
    const teamSize = wave >= 30 ? 3 : wave >= 15 ? 2 : 1;
    const stage = pickStageForWave(wave + 2);
    const pool = biome.wildPools[stage].length ? biome.wildPools[stage] : biome.wildPools[DIGIMON_STAGES.ROOKIE];
    let otherBiomeBossId: SpeciesId | null = null;
    if (teamSize > 1 && wave > 50) {
      const otherBiomeIds = BIOME_ORDER.filter((id) => id !== biomeId && BIOMES[id].bossPool.length > 0);
      if (otherBiomeIds.length > 0) {
        const otherBiomeId = otherBiomeIds[Math.floor(Math.random() * otherBiomeIds.length)];
        const otherBossPool = BIOMES[otherBiomeId].bossPool;
        const distinct = otherBossPool.filter((id) => !biome.bossPool.includes(id));
        const bossCandidates = distinct.length > 0 ? distinct : otherBossPool;
        otherBiomeBossId = bossCandidates[Math.floor(Math.random() * bossCandidates.length)];
      }
    }
    const team: DigimonInstance[] = [];
    for (let i = 0; i < teamSize; i++) {
      const spId =
        otherBiomeBossId && i === teamSize - 1
          ? otherBiomeBossId
          : pool[Math.floor(Math.random() * pool.length)];
      const mon = createInstance(spId, baseLevel + (i === teamSize - 1 ? 1 : 0), { isEnemy: true, waveScale: scaleFactor });
      team.push(corruptRandomMove(mon));
    }
    return { enemy: team[0], tamer: { ...tInfo, team, activeIdx: 0 } };
  }

  if (isMajorBoss) {
    const pool = wave < 25 ? biome.wildPools[DIGIMON_STAGES.CHAMPION] : wave < 45 ? biome.wildPools[DIGIMON_STAGES.ULTIMATE] : biome.bossPool;
    const spId = pool[Math.floor(Math.random() * pool.length)] ?? biome.bossPool[0];
    const baseEnemy = createInstance(spId, baseLevel, {
      isEnemy: true,
      waveScale: scaleFactor,
      variantTier: rollVariant(),
    });
    const shields = wave >= 50 ? 3 : 2;
    return { enemy: attachBossSignature(baseEnemy, shields, wave), tamer: null };
  }

  const stage = pickStageForWave(wave);
  const pool = biome.wildPools[stage].length ? biome.wildPools[stage] : biome.wildPools[DIGIMON_STAGES.ROOKIE];
  if (pool.length === 0) {
    throw new Error(`No wild species configured for biome "${biome.id}" (stage: ${stage})`);
  }
  const spId = pool[Math.floor(Math.random() * pool.length)];
  const enemy = createInstance(spId, baseLevel, {
    isEnemy: true,
    waveScale: scaleFactor,
    variantTier: rollVariant(),
  });
  return { enemy, tamer: null };
}

export function getFinalBossPoolSpecies(): DigimonSpecies[] {
  return FINAL_BOSS_POOL.map((id) => SPECIES[id]).filter((s): s is DigimonSpecies => Boolean(s));
}

export function rollEgg(
  machine: GachaMachine,
  meta: MetaSave,
  forcedMinRarity?: EggRarity,
  finalBossOnly = false
): { egg: EggRecord; nextPity: number } {
  const pity = finalBossOnly ? meta.gachaPity : meta.gachaPity + 1;
  let rarity: EggRarity = finalBossOnly ? 'legendary' : 'common';
  if (!finalBossOnly) {
    const r = Math.random();
    if (pity >= 30 || forcedMinRarity === 'legendary' || r < (machine === 'apex_up' ? 0.045 : 0.015)) {
      rarity = 'legendary';
    } else if (forcedMinRarity === 'epic' || r < 0.14) {
      rarity = 'epic';
    } else if (forcedMinRarity === 'rare' || r < 0.44) {
      rarity = 'rare';
    }
  }

  const pool = finalBossOnly
    ? getFinalBossPoolSpecies()
    : (() => {
        const eligible = SPECIES_LIST.filter((s) => s.isStarterCandidate !== false && !FINAL_BOSS_ID_SET.has(s.id));
        return rarity === 'legendary'
          ? eligible.filter((s) => s.isBoss || (s.stage === DIGIMON_STAGES.MEGA && s.starterCost >= 10))
          : rarity === 'epic'
          ? eligible.filter((s) => s.stage === DIGIMON_STAGES.ROOKIE && s.starterCost >= 4)
          : rarity === 'rare'
          ? eligible.filter((s) => s.stage === DIGIMON_STAGES.ROOKIE)
          : eligible.filter((s) => s.stage === DIGIMON_STAGES.IN_TRAINING || (s.stage === DIGIMON_STAGES.ROOKIE && s.starterCost <= 3));
      })();

  if (pool.length === 0) {
    throw new Error(
      finalBossOnly
        ? 'No eligible final boss species found in FINAL_BOSS_POOL'
        : `No eligible egg species found for rarity "${rarity}"`
    );
  }
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  const variantRoll = Math.random();
  const variantOdds = machine === 'variant_up' ? 0.24 : 0.06;
  const variantTier: VariantTier =
    variantRoll < variantOdds * 0.15 ? 3 :
    variantRoll < variantOdds * 0.42 ? 2 :
    variantRoll < variantOdds ? 1 : 0;

  const hasEggMove = chosen.eggMoves.length > 0 && (machine === 'move_up' ? Math.random() < 0.72 : Math.random() < 0.28);
  const eggMoveId = hasEggMove ? chosen.eggMoves[Math.floor(Math.random() * chosen.eggMoves.length)] : undefined;

  const wavesTotal = finalBossOnly ? 18 : rarity === 'legendary' ? 12 : rarity === 'epic' ? 9 : rarity === 'rare' ? 6 : 4;

  return {
    egg: {
      id: uid('egg'),
      speciesId: chosen.id,
      rarity,
      machine,
      wavesRemaining: wavesTotal,
      wavesTotal,
      variantTier,
      eggMoveId,
      ...(finalBossOnly ? { isBossEgg: true } : {}),
    },
    nextPity: finalBossOnly ? meta.gachaPity : rarity === 'legendary' ? 0 : pity,
  };
}

export function applyEggHatch(egg: EggRecord, meta: MetaSave): { meta: MetaSave; result: HatchResult } {
  const sp = SPECIES[egg.speciesId];
  const wasUnlocked = meta.unlockedStarters.includes(sp.id);
  const nextUnlocked = wasUnlocked ? meta.unlockedStarters : [...meta.unlockedStarters, sp.id];
  const nextSeen = meta.seenSpecies.includes(sp.id) ? meta.seenSpecies : [...meta.seenSpecies, sp.id];
  const candyGained = egg.isBossEgg || egg.rarity === 'legendary' ? 10 : egg.rarity === 'epic' ? 8 : egg.rarity === 'rare' ? 4 : 2;
  let candyCount = (meta.starterCandy[sp.id] ?? 0) + candyGained;

  const nextCostReductions = { ...meta.costReductions };
  let currentReductions = nextCostReductions[sp.id] ?? 0;
  while (sp.starterCost - currentReductions > 1) {
    const threshold = getCostReductionCandyThreshold(currentReductions);
    if (candyCount < threshold) break;
    candyCount -= threshold;
    currentReductions += 1;
  }
  const nextCandy = { ...meta.starterCandy, [sp.id]: candyCount };
  if (currentReductions > 0) {
    nextCostReductions[sp.id] = currentReductions;
  }

  const nextEggMoves = { ...meta.unlockedEggMoves };
  let eggMoveUnlocked: MoveId | undefined;
  if (egg.eggMoveId) {
    const cur = nextEggMoves[sp.id] ?? [];
    if (!cur.includes(egg.eggMoveId)) {
      nextEggMoves[sp.id] = [...cur, egg.eggMoveId];
      eggMoveUnlocked = egg.eggMoveId;
    }
  }

  const nextVariants = { ...meta.unlockedVariants };
  if (egg.variantTier > 0) {
    const cur = nextVariants[sp.id] ?? [];
    if (!cur.includes(egg.variantTier)) {
      nextVariants[sp.id] = [...cur, egg.variantTier];
    }
  }

  return {
    meta: {
      ...meta,
      unlockedStarters: nextUnlocked,
      seenSpecies: nextSeen,
      starterCandy: nextCandy,
      costReductions: nextCostReductions,
      unlockedEggMoves: nextEggMoves,
      unlockedVariants: nextVariants,
    },
    result: {
      eggId: egg.id,
      speciesId: sp.id,
      rarity: egg.rarity,
      variantTier: egg.variantTier,
      unlockedNew: !wasUnlocked,
      eggMoveUnlocked,
      candyGained,
      ...(egg.isBossEgg ? { isBossEgg: true } : {}),
    },
  };
}
