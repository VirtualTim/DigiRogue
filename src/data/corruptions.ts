import { DigimonInstance, MoveCorruptionId, MoveDef, MoveSlot } from '../types/game';
import { MOVES } from './moves';

export interface MoveCorruptionDef {
  id: MoveCorruptionId;
  name: string;
  shortTag: string;
  positive: string;
  negative: string;
  description: string;
  hitCount?: number;
  damageMult?: number;
  detonateMult?: number;
  forceStatusChance?: number;
  selfStatusOnHit?: boolean;
  buffMult?: number;
  healMult?: number;
  cureSelfStatus?: boolean;
  transferNegatives?: boolean;
  recoilRatio?: number;
  spSiphonRatio?: number;
  flipCategory?: boolean;
  spCostMult?: number;
  accuracyDelta?: number;
  critBonusDelta?: number;
  priorityDelta?: number;
}

export interface EffectiveMove extends MoveDef {
  corruptionId?: MoveCorruptionId;
  corruption?: MoveCorruptionDef;
  hitCount: number;
  damageMult: number;
  detonateMult?: number;
  selfStatusOnHit?: boolean;
  cureSelfStatus?: boolean;
  transferNegatives?: boolean;
  recoilRatio?: number;
  spSiphonRatio?: number;
}

export const MOVE_CORRUPTIONS: Record<MoveCorruptionId, MoveCorruptionDef> = {
  twin_strike: {
    id: 'twin_strike',
    name: 'Twin Strike',
    shortTag: '2× Hit / -30% DMG',
    positive: 'Attacks twice per turn',
    negative: '-30% damage per hit',
    description: 'Attacks twice per turn, but each hit deals 30% less damage.',
    hitCount: 2,
    damageMult: 0.7,
  },
  guaranteed_proc: {
    id: 'guaranteed_proc',
    name: 'Forced Proc',
    shortTag: '100% Status / -50% DMG',
    positive: 'Status effect has 100% probability',
    negative: 'Damage is halved (-50%)',
    description: 'Additional status effect always triggers on hit, but damage is halved.',
    forceStatusChance: 1,
    damageMult: 0.5,
  },
  overcharged_shift: {
    id: 'overcharged_shift',
    name: 'Overcharged',
    shortTag: '2× Buff / 2× SP',
    positive: 'Buff/debuff effect is doubled',
    negative: 'SP cost is doubled',
    description: 'Doubles all stat stage buffs and debuffs, but doubles SP cost.',
    buffMult: 2,
    spCostMult: 2,
  },
  volatile_burst: {
    id: 'volatile_burst',
    name: 'Volatile Surge',
    shortTag: '+40% DMG / -20% Acc',
    positive: '+40% damage dealt',
    negative: '-20% accuracy',
    description: 'Boosts damage by 40%, but lowers accuracy by 20%.',
    damageMult: 1.4,
    accuracyDelta: -20,
  },
  glass_edge: {
    id: 'glass_edge',
    name: 'Crit Overclock',
    shortTag: '+35% Crit / +50% SP',
    positive: '+35% critical hit chance',
    negative: '+50% SP cost',
    description: 'Raises critical hit chance by 35%, but increases SP cost by 50%.',
    critBonusDelta: 0.35,
    spCostMult: 1.5,
  },
  desperate_mend: {
    id: 'desperate_mend',
    name: 'Overmend',
    shortTag: '+60% Heal / 2× SP',
    positive: 'Healing restored increased by 60%',
    negative: 'SP cost is doubled',
    description: 'Increases HP restored by 60%, but doubles SP cost.',
    healMult: 1.6,
    spCostMult: 2,
  },
  echo_priority: {
    id: 'echo_priority',
    name: 'Desynced',
    shortTag: '+1 Prio / -25% DMG',
    positive: 'Strikes first (+1 priority)',
    negative: '-25% damage dealt',
    description: 'Gains +1 turn priority, but deals 25% less damage.',
    priorityDelta: 1,
    damageMult: 0.75,
  },
  cross_wired: {
    id: 'cross_wired',
    name: 'Cross-Wired',
    shortTag: 'Flip Phys/Spec',
    positive: 'Swaps Physical and Special stat scaling',
    negative: 'Uses opposite offensive & defensive stats',
    description: 'Physical moves use INT vs RES and Special moves use ATK vs DEF.',
    flipCategory: true,
  },
  sp_siphon: {
    id: 'sp_siphon',
    name: 'SP Siphon',
    shortTag: 'Restore SP / -35% DMG',
    positive: 'Restores SP equal to 18% of damage dealt (min 4 SP)',
    negative: '-35% damage dealt',
    description: 'Restores SP on hit based on damage dealt (capped at 30% max SP), but deals 35% less damage.',
    spSiphonRatio: 0.18,
    damageMult: 0.65,
  },
  payload_detonate: {
    id: 'payload_detonate',
    name: 'Payload Detonate',
    shortTag: '2× vs Status / -30% Base',
    positive: '2× damage vs statused foes (clears status)',
    negative: '-30% damage vs healthy foes',
    description: 'Deals 2× damage and clears the target’s status if they are afflicted; otherwise deals 30% less damage.',
    detonateMult: 2,
    damageMult: 0.7,
  },
  feedback_loop: {
    id: 'feedback_loop',
    name: 'Feedback Loop',
    shortTag: '100% Status / Self-Status',
    positive: 'Status effect has 100% probability',
    negative: 'Inflicts the same status on yourself',
    description: 'Status effect always triggers on hit with full damage, but inflicts the same status on yourself.',
    forceStatusChance: 1,
    selfStatusOnHit: true,
  },
  purge_mend: {
    id: 'purge_mend',
    name: 'Purge Mend',
    shortTag: 'Cure Status / +30% SP',
    positive: 'Cures your active status condition',
    negative: '+30% SP cost',
    description: 'Cures your active status condition on use, but increases SP cost by 30%.',
    cureSelfStatus: true,
    spCostMult: 1.3,
  },
  fault_transfer: {
    id: 'fault_transfer',
    name: 'Fault Transfer',
    shortTag: 'Shift Debuffs / 10% Recoil',
    positive: 'Transfers your status & stat drops to foe',
    negative: '10% max HP recoil on use',
    description: 'Transfers your active status condition and lowered stat stages to the target on hit, but deals 10% max HP recoil.',
    transferNegatives: true,
    recoilRatio: 0.1,
  },
};

export const MOVE_CORRUPTION_LIST: MoveCorruptionDef[] = Object.values(MOVE_CORRUPTIONS);

export function getCorruptionIneligibilityReason(
  move: MoveDef,
  corruptionId: MoveCorruptionId
): string | null {
  const isAttack = move.category !== 'status' && move.power > 0;
  const hasBuff = Boolean(move.buff && Object.keys(move.buff).length > 0);
  const isSelfBuff = hasBuff && move.buffTarget !== 'enemy';
  const isEnemyDebuff = hasBuff && move.buffTarget === 'enemy';
  const hasStatus = Boolean(move.statusEffect);
  const hasHeal = Boolean(move.healRatio && move.healRatio > 0);

  switch (corruptionId) {
    case 'twin_strike':
      return isAttack ? null : 'Attacks only';
    case 'guaranteed_proc':
      if (!isAttack) return 'Attacks only';
      if (!hasStatus) return 'No status effect';
      if ((move.statusChance ?? 0) >= 1) return 'Already 100%';
      return null;
    case 'overcharged_shift':
      return hasBuff ? null : 'No buff/debuff';
    case 'volatile_burst':
      if (!isAttack) return 'Attacks only';
      if (move.accuracy <= 50) return 'Accuracy too low';
      return null;
    case 'glass_edge':
      return isAttack ? null : 'Attacks only';
    case 'desperate_mend':
      return hasHeal ? null : 'No heal effect';
    case 'echo_priority':
      if (!isAttack) return 'Attacks only';
      if ((move.priority ?? 0) >= 1) return 'Already priority';
      return null;
    case 'cross_wired':
      return isAttack ? null : 'Attacks only';
    case 'sp_siphon':
      return isAttack ? null : 'Attacks only';
    case 'payload_detonate':
      return isAttack ? null : 'Attacks only';
    case 'feedback_loop':
      if (!isAttack) return 'Attacks only';
      if (!hasStatus) return 'No status effect';
      if ((move.statusChance ?? 0) >= 1) return 'Already 100%';
      return null;
    case 'purge_mend':
      return hasHeal || isSelfBuff ? null : 'Heals & buffs only';
    case 'fault_transfer':
      return isAttack || isEnemyDebuff ? null : 'Attacks & debuffs only';
    default:
      return 'Incompatible';
  }
}

export function canCorruptMove(move: MoveDef, corruptionId: MoveCorruptionId): boolean {
  return getCorruptionIneligibilityReason(move, corruptionId) === null;
}

export function getEffectiveMove(
  move: MoveDef,
  corruptionId?: MoveCorruptionId
): EffectiveMove {
  if (!corruptionId) {
    return { ...move, hitCount: 1, damageMult: 1 };
  }
  const corruption = MOVE_CORRUPTIONS[corruptionId];
  if (!corruption || !canCorruptMove(move, corruptionId)) {
    return { ...move, hitCount: 1, damageMult: 1 };
  }

  let buff = move.buff;
  if (buff && corruption.buffMult) {
    const scaled: NonNullable<MoveDef['buff']> = {};
    for (const [k, v] of Object.entries(buff)) {
      if (typeof v === 'number') {
        scaled[k as keyof NonNullable<MoveDef['buff']>] = v * corruption.buffMult;
      }
    }
    buff = scaled;
  }

  const spCost = corruption.spCostMult
    ? Math.ceil(move.spCost * corruption.spCostMult)
    : move.spCost;

  const accuracy = corruption.accuracyDelta
    ? Math.max(50, Math.min(100, move.accuracy + corruption.accuracyDelta))
    : move.accuracy;

  const critBonus = corruption.critBonusDelta
    ? (move.critBonus ?? 0) + corruption.critBonusDelta
    : move.critBonus;

  const priority = corruption.priorityDelta
    ? (move.priority ?? 0) + corruption.priorityDelta
    : move.priority;

  const statusChance = corruption.forceStatusChance !== undefined && move.statusEffect
    ? corruption.forceStatusChance
    : move.statusChance;

  const healRatio = corruption.healMult && move.healRatio
    ? Math.min(1, move.healRatio * corruption.healMult)
    : move.healRatio;

  const category =
    corruption.flipCategory && move.category !== 'status'
      ? move.category === 'physical'
        ? 'special'
        : 'physical'
      : move.category;

  return {
    ...move,
    category,
    spCost,
    accuracy,
    critBonus,
    priority,
    statusChance,
    buff,
    healRatio,
    corruptionId,
    corruption,
    hitCount: corruption.hitCount ?? 1,
    damageMult: corruption.damageMult ?? 1,
    detonateMult: corruption.detonateMult,
    selfStatusOnHit: corruption.selfStatusOnHit,
    cureSelfStatus: corruption.cureSelfStatus,
    transferNegatives: corruption.transferNegatives,
    recoilRatio: corruption.recoilRatio,
    spSiphonRatio: corruption.spSiphonRatio,
  };
}

export function getEligibleCorruptionIdsForParty(
  party: DigimonInstance[],
  excludeId?: MoveCorruptionId | null
): MoveCorruptionId[] {
  const compatible = MOVE_CORRUPTION_LIST.filter((def) =>
    party.some((mon) =>
      mon.moves.some((slot) => {
        if (slot.corruption === def.id) return false;
        const move = MOVES[slot.moveId];
        return move ? canCorruptMove(move, def.id) : false;
      })
    )
  ).map((def) => def.id);

  if (excludeId && compatible.length > 1) {
    return compatible.filter((id) => id !== excludeId);
  }
  return compatible;
}

export function rollCorruptionOffer(
  party: DigimonInstance[],
  excludeId?: MoveCorruptionId | null
): MoveCorruptionId | null {
  const pool = getEligibleCorruptionIdsForParty(party, excludeId);
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function formatCorruptionPreview(
  baseMove: MoveDef,
  slot: MoveSlot,
  corruptionId: MoveCorruptionId
): string[] {
  const eff = getEffectiveMove(baseMove, corruptionId);
  const notes: string[] = [];

  if (eff.hitCount > 1) {
    notes.push(`${eff.hitCount}× hits`);
  }
  if (eff.category !== baseMove.category) {
    notes.push(`${baseMove.category === 'physical' ? 'Phys→Spec' : 'Spec→Phys'}`);
  }
  if (eff.detonateMult) {
    notes.push(`${eff.detonateMult}× vs status`);
  }
  if (eff.damageMult !== 1) {
    const pct = Math.round((eff.damageMult - 1) * 100);
    notes.push(`${pct > 0 ? '+' : ''}${pct}% dmg`);
  }
  if (eff.spSiphonRatio) {
    notes.push(`+${Math.round(eff.spSiphonRatio * 100)}% dmg as SP`);
  }
  if (eff.statusEffect && eff.statusChance !== baseMove.statusChance) {
    notes.push(`${Math.round((eff.statusChance ?? 0) * 100)}% ${eff.statusEffect}`);
  }
  if (eff.selfStatusOnHit && eff.statusEffect) {
    notes.push(`Self ${eff.statusEffect}`);
  }
  if (eff.cureSelfStatus) {
    notes.push('Cures status');
  }
  if (eff.transferNegatives) {
    notes.push('Transfers debuffs');
  }
  if (eff.recoilRatio) {
    notes.push(`${Math.round(eff.recoilRatio * 100)}% HP recoil`);
  }
  if (eff.buff && baseMove.buff && eff.corruption?.buffMult) {
    const parts = Object.entries(eff.buff).map(
      ([k, v]) => `${k.toUpperCase()} ${(v ?? 0) > 0 ? `+${v}` : v}`
    );
    notes.push(parts.join(', '));
  }
  if (eff.healRatio && baseMove.healRatio && eff.healRatio !== baseMove.healRatio) {
    notes.push(`${Math.round(baseMove.healRatio * 100)}%→${Math.round(eff.healRatio * 100)}% HP`);
  }
  if (eff.critBonus !== baseMove.critBonus) {
    notes.push(`+${Math.round(((eff.critBonus ?? 0) - (baseMove.critBonus ?? 0)) * 100)}% crit`);
  }
  if (eff.priority !== baseMove.priority) {
    notes.push(`Prio +${eff.priority ?? 0}`);
  }
  if (eff.accuracy !== baseMove.accuracy) {
    notes.push(`Acc ${baseMove.accuracy}→${eff.accuracy}%`);
  }
  if (eff.spCost !== baseMove.spCost) {
    notes.push(`SP ${baseMove.spCost}→${eff.spCost}`);
  }
  if (slot.corruption && slot.corruption !== corruptionId) {
    const oldDef = MOVE_CORRUPTIONS[slot.corruption];
    if (oldDef) notes.push(`Replaces ${oldDef.name}`);
  }
  return notes;
}
