import { canCorruptMove, MOVE_CORRUPTIONS, rollCorruptionOffer } from '../data/corruptions';
import { rollShopOffers } from '../data/items';
import { MOVES } from '../data/moves';
import { SPECIES, SpeciesId } from '../data/species';
import {
  applyEggHatch,
  calculateTeamLuck,
  countCore,
  EMPTY_STAGES,
  grantLevels,
  grantPartyBattleExp,
  MoveLearnedEvent,
  recalcInstanceVitals,
} from './battleEngine';
import { DigimonInstance, HatchResult, MetaSave, RunState, ShopItemId, ShopOffer, VoucherTier } from '../types/game';

export function canApplyShopOfferToMon(itemId: ShopItemId, mon: DigimonInstance | undefined): boolean {
  if (!mon) return false;
  switch (itemId) {
    case 'mini_hp_disk':
    case 'hp_disk':
    case 'super_hp_disk':
      return mon.hp > 0 && mon.hp < mon.maxHp;
    case 'sp_disk':
      return mon.hp > 0 && mon.sp < mon.maxSp;
    case 'revive_disk':
      return mon.hp <= 0;
    case 'rare_candy':
      return mon.level < mon.aptitude;
    default:
      return true;
  }
}

export interface WaveVictoryResult {
  nextRun: RunState;
  nextMeta: MetaSave;
  isClassicClear: boolean;
  moveLearnedEvents: MoveLearnedEvent[];
  starterUnlockId: SpeciesId | null;
  branchUnlockIds: SpeciesId[];
  voucherGrants: { tier: VoucherTier; count: number; reason: string }[];
}

export function computeWaveVictory(
  baseRun: RunState,
  prevMeta: MetaSave,
  captured: boolean
): WaveVictoryResult {
  const enemySp = SPECIES[baseRun.enemy.speciesId];
  const isBoss = baseRun.wave % 10 === 0;
  const bitMagnetStacks = baseRun.party.reduce((acc, m) => acc + countCore(m, 'bit_magnet'), 0);
  const bitMagnetMult = 1 + bitMagnetStacks * 0.25;
  const bitReward = Math.round(
    (75 + baseRun.wave * 24) * (isBoss ? 2.45 : baseRun.enemyTamer ? 1.6 : 1) * bitMagnetMult
  );
  const expReward = Math.round(
    (68 + baseRun.enemy.level * 22 + baseRun.wave * 8) *
      (isBoss ? 1.7 : baseRun.enemyTamer ? 1.45 : 1.15)
  );
  const scanGain = captured ? 100 : isBoss ? 40 : 25;

  const { party: expParty, moveLearnedEvents } = grantPartyBattleExp(
    baseRun.party,
    baseRun.activeIdx,
    expReward,
    baseRun.expShareCount,
    baseRun.expAllCount,
    baseRun.enemy.level
  );

  // Drain Core heal on active KO, clear volatile stat stages, and recover slight SP
  const nextParty = expParty.map((mon, idx) => {
    let updated = mon;
    if (idx === baseRun.activeIdx && updated.hp > 0) {
      const drainStacks = countCore(updated, 'drain_core');
      if (drainStacks > 0) {
        updated = {
          ...updated,
          hp: Math.min(updated.maxHp, updated.hp + Math.round(updated.maxHp * 0.1 * drainStacks)),
        };
      }
    }
    return {
      ...updated,
      statStages: { ...EMPTY_STAGES },
      sp: updated.hp > 0 ? Math.min(updated.maxSp, updated.sp + 2) : updated.sp,
    };
  });

  // Compute meta updates & egg hatches purely
  const prevScan = prevMeta.scanProgress[enemySp.id] ?? 0;
  const nextScan = prevScan + scanGain;
  const unlockedNewStarter =
    enemySp.isStarterCandidate !== false &&
    nextScan >= 100 &&
    !prevMeta.unlockedStarters.includes(enemySp.id);
  const unlockedStarters = unlockedNewStarter
    ? [...prevMeta.unlockedStarters, enemySp.id]
    : prevMeta.unlockedStarters;
  const seenSpecies = prevMeta.seenSpecies.includes(enemySp.id)
    ? prevMeta.seenSpecies
    : [...prevMeta.seenSpecies, enemySp.id];
  const unlockedVariants = { ...prevMeta.unlockedVariants };
  if (captured && baseRun.enemy.variantTier > 0) {
    const existingVars = unlockedVariants[enemySp.id] ?? [];
    if (!existingVars.includes(baseRun.enemy.variantTier)) {
      unlockedVariants[enemySp.id] = [...existingVars, baseRun.enemy.variantTier];
    }
  }

  const vouchers = { ...prevMeta.vouchers };
  const voucherGrants: { tier: VoucherTier; count: number; reason: string }[] = [];
  if (baseRun.mode === 'classic' && baseRun.wave === 100) {
    vouchers.gold += 1;
    voucherGrants.push({ tier: 'gold', count: 1, reason: 'Classic Clear Reward' });
    const bossVoucherCount = captured ? 2 : 1;
    vouchers.boss += bossVoucherCount;
    voucherGrants.push({
      tier: 'boss',
      count: bossVoucherCount,
      reason: captured ? 'Final Boss Capture Bonus' : 'Final Boss Clear Reward',
    });
  } else if (baseRun.wave % 50 === 0) {
    vouchers.premium += 1;
    voucherGrants.push({ tier: 'premium', count: 1, reason: `Wave ${baseRun.wave} Milestone` });
  } else if (baseRun.wave % 10 === 0) {
    vouchers.plus += 1;
    voucherGrants.push({ tier: 'plus', count: 1, reason: `Wave ${baseRun.wave} Milestone` });
  } else if (baseRun.wave % 5 === 0) {
    vouchers.common += 1;
    voucherGrants.push({ tier: 'common', count: 1, reason: `Wave ${baseRun.wave} Milestone` });
  }

  const tickedEggs = prevMeta.eggs.map((e) => ({ ...e, wavesRemaining: e.wavesRemaining - 1 }));
  const ready = tickedEggs.filter((e) => e.wavesRemaining <= 0);
  let nextMeta: MetaSave = {
    ...prevMeta,
    unlockedStarters,
    unlockedVariants,
    seenSpecies,
    scanProgress: { ...prevMeta.scanProgress, [enemySp.id]: nextScan },
    vouchers,
    eggs: tickedEggs.filter((e) => e.wavesRemaining > 0),
    totalScans: prevMeta.totalScans + (captured ? 1 : 0),
    bestWaveClassic:
      baseRun.mode === 'classic' ? Math.max(prevMeta.bestWaveClassic, baseRun.wave) : prevMeta.bestWaveClassic,
    bestWaveEndless:
      baseRun.mode === 'endless' ? Math.max(prevMeta.bestWaveEndless, baseRun.wave) : prevMeta.bestWaveEndless,
  };
  if (baseRun.mode === 'classic' && baseRun.wave === 100) {
    nextMeta.classicClears += 1;
  }

  const newlyHatched: HatchResult[] = [];
  for (const egg of ready) {
    const res = applyEggHatch(egg, nextMeta);
    nextMeta = res.meta;
    newlyHatched.push(res.result);
  }

  const branchUnlockIds: SpeciesId[] = [];
  if (unlockedNewStarter && prevScan < 100) {
    branchUnlockIds.push(enemySp.id);
  }
  for (const h of newlyHatched) {
    const eggScan = h.speciesId === enemySp.id ? nextScan : prevMeta.scanProgress[h.speciesId] ?? 0;
    if (h.unlockedNew && eggScan < 100) {
      branchUnlockIds.push(h.speciesId);
    }
  }

  const isClassicClear = baseRun.mode === 'classic' && baseRun.wave >= 100;
  if (isClassicClear) {
    return {
      nextRun: {
        ...baseRun,
        party: nextParty,
        bits: baseRun.bits + bitReward,
        wavesCleared: baseRun.wavesCleared + 1,
        capturedCount: baseRun.capturedCount + (captured ? 1 : 0),
        victory: true,
        phase: 'RUN_END',
        newlyHatched,
        battleLog: [...baseRun.battleLog, 'Victory! Cleared Wave 100!'],
      },
      nextMeta,
      isClassicClear,
      moveLearnedEvents,
      starterUnlockId: unlockedNewStarter ? enemySp.id : null,
      branchUnlockIds,
      voucherGrants,
    };
  }

  const luck = calculateTeamLuck(nextParty, baseRun.luckBonus);
  const expShareCount = baseRun.expShareCount;
  const hasFainted = nextParty.some((m) => m.hp <= 0);
  const hasStatus = nextParty.some((m) => m.hp > 0 && Boolean(m.status));
  const bossMinRarity: 'great' | 'ultra' | undefined = isBoss
    ? baseRun.wave >= 30
      ? 'ultra'
      : 'great'
    : undefined;
  const freeOffers = rollShopOffers(
    baseRun.wave,
    luck,
    baseRun.hasZoneMap,
    3,
    expShareCount,
    bossMinRarity,
    hasFainted,
    hasStatus
  ).map((offer) => ({
    ...offer,
    id: `free_${offer.id}`,
    cost: 0,
  }));
  const shopOffers = rollShopOffers(
    baseRun.wave,
    luck,
    baseRun.hasZoneMap,
    4,
    expShareCount,
    undefined,
    hasFainted,
    hasStatus
  );

  const corruptionOffer = baseRun.enemyTamer ? rollCorruptionOffer(nextParty) : null;

  return {
    nextRun: {
      ...baseRun,
      party: nextParty,
      bits: baseRun.bits + bitReward,
      shopOffers,
      freeOffers,
      freeRewardClaimed: false,
      corruptionOffer,
      corruptionClaimed: false,
      rerollCost: Math.round(70 + baseRun.wave * 8),
      rerollCount: 0,
      wavesCleared: baseRun.wavesCleared + 1,
      capturedCount: baseRun.capturedCount + (captured ? 1 : 0),
      phase: 'SHOP',
      activeMenu: 'main',
      newlyHatched,
      battleLog: [
        ...baseRun.battleLog,
        `${captured ? 'Scanned' : 'Defeated'} ${enemySp.name}! +${bitReward} Bits · +${expReward} EXP · +${scanGain}% Scan.`,
      ],
    },
    nextMeta,
    isClassicClear,
    moveLearnedEvents,
    starterUnlockId: unlockedNewStarter ? enemySp.id : null,
    branchUnlockIds,
    voucherGrants,
  };
}

export interface ShopPurchaseResult {
  nextRun: RunState;
  moveLearnedEvents: MoveLearnedEvent[];
  grantedVoucher: 'common' | 'plus' | null;
}

export function applyShopPurchase(
  cur: RunState,
  offer: ShopOffer,
  targetIdx = 0,
  isFree = false
): ShopPurchaseResult | null {
  if (offer.sold) return null;
  if (isFree) {
    if (cur.freeRewardClaimed) return null;
  } else if (cur.bits < offer.cost) {
    return null;
  }

  const nextBag = { ...cur.bag };
  const nextParty = [...cur.party];
  const targetMon = nextParty[targetIdx];
  if (!canApplyShopOfferToMon(offer.itemId, targetMon)) return null;
  if (offer.itemId === 'rarer_candy' && !nextParty.some((m) => m.level < m.aptitude)) return null;
  if (offer.itemId === 'panacea' && !nextParty.some((m) => m.hp > 0 && Boolean(m.status))) return null;

  let hasZoneMap = cur.hasZoneMap;
  let luckBonus = cur.luckBonus;
  let expShareCount = cur.expShareCount;
  let expAllCount = cur.expAllCount;
  let freeRerolls = cur.freeRerolls;
  let grantedVoucher: 'common' | 'plus' | null = null;
  const moveLearnedEvents: MoveLearnedEvent[] = [];

  switch (offer.itemId) {
    case 'mini_hp_disk':
      nextParty[targetIdx] = {
        ...nextParty[targetIdx],
        hp: Math.min(nextParty[targetIdx].maxHp, nextParty[targetIdx].hp + Math.round(nextParty[targetIdx].maxHp * 0.2)),
      };
      break;
    case 'mini_party_heal':
      for (let i = 0; i < nextParty.length; i++) {
        if (nextParty[i].hp > 0) {
          nextParty[i] = {
            ...nextParty[i],
            hp: Math.min(nextParty[i].maxHp, nextParty[i].hp + Math.round(nextParty[i].maxHp * 0.2)),
          };
        }
      }
      break;
    case 'hp_disk':
      nextParty[targetIdx] = {
        ...nextParty[targetIdx],
        hp: Math.min(nextParty[targetIdx].maxHp, nextParty[targetIdx].hp + Math.round(nextParty[targetIdx].maxHp * 0.5)),
      };
      break;
    case 'super_hp_disk':
      nextParty[targetIdx] = { ...nextParty[targetIdx], hp: nextParty[targetIdx].maxHp };
      break;
    case 'sp_disk':
      nextParty[targetIdx] = { ...nextParty[targetIdx], sp: nextParty[targetIdx].maxSp };
      break;
    case 'sp_mist':
      for (let i = 0; i < nextParty.length; i++) {
        if (nextParty[i].hp > 0) {
          nextParty[i] = {
            ...nextParty[i],
            sp: Math.min(nextParty[i].maxSp, nextParty[i].sp + Math.round(nextParty[i].maxSp * 0.4)),
          };
        }
      }
      break;
    case 'panacea':
      for (let i = 0; i < nextParty.length; i++) {
        if (nextParty[i].hp > 0 && nextParty[i].status) {
          nextParty[i] = { ...nextParty[i], status: null };
        }
      }
      break;
    case 'party_heal':
      for (let i = 0; i < nextParty.length; i++) {
        if (nextParty[i].hp > 0) {
          nextParty[i] = { ...nextParty[i], hp: nextParty[i].maxHp, sp: nextParty[i].maxSp, status: null };
        }
      }
      break;
    case 'party_revive_heal':
      for (let i = 0; i < nextParty.length; i++) {
        nextParty[i] = { ...nextParty[i], hp: nextParty[i].maxHp, sp: nextParty[i].maxSp, status: null };
      }
      break;
    case 'revive_disk':
      nextParty[targetIdx] = {
        ...nextParty[targetIdx],
        hp: Math.max(1, Math.round(nextParty[targetIdx].maxHp * 0.5)),
      };
      break;
    case 'basic_disc_pack':
      nextBag.basic_disc += 3;
      break;
    case 'data_disc_pack':
      nextBag.data_disc += 2;
      break;
    case 'digi_disc_pack':
      nextBag.digi_disc += 1;
      break;
    case 'master_disc':
      nextBag.master_disc += 1;
      break;
    case 'zone_map':
      hasZoneMap = true;
      break;
    case 'luck_boost':
      luckBonus += 2;
      break;
    case 'reroll_pass':
      freeRerolls += 1;
      break;
    case 'rare_candy': {
      const res = grantLevels(nextParty[targetIdx], 1);
      nextParty[targetIdx] = res.mon;
      if (res.newMoves.length > 0) {
        moveLearnedEvents.push({ speciesId: res.mon.speciesId, moveIds: res.newMoves, monUid: res.mon.uid });
      }
      break;
    }
    case 'rarer_candy':
      for (let i = 0; i < nextParty.length; i++) {
        const res = grantLevels(nextParty[i], 1);
        nextParty[i] = res.mon;
        if (res.newMoves.length > 0) {
          moveLearnedEvents.push({ speciesId: res.mon.speciesId, moveIds: res.newMoves, monUid: res.mon.uid });
        }
      }
      break;
    case 'exp_share':
      expShareCount = Math.min(4, expShareCount + 1);
      break;
    case 'exp_all':
      expAllCount += 1;
      break;
    case 'aptitude_up':
      nextParty[targetIdx] = recalcInstanceVitals({
        ...nextParty[targetIdx],
        aptitude: Math.min(99, nextParty[targetIdx].aptitude + 5),
        talentBonus: nextParty[targetIdx].talentBonus + 5,
      });
      break;
    case 'sun_crest':
    case 'moon_crest':
    case 'holy_ring':
    case 'dark_core':
    case 'digi_egg_miracle':
      nextBag[offer.itemId] += 1;
      break;
    case 'voucher_common':
      grantedVoucher = 'common';
      break;
    case 'voucher_plus':
      grantedVoucher = 'plus';
      break;
    case 'core_power':
    case 'core_mind':
    case 'core_guard':
    case 'core_speed':
    case 'core_target':
    case 'core_drain':
    case 'core_exp':
    case 'core_focus':
    case 'core_bit_magnet':
      if (offer.coreId) {
        const updated = {
          ...nextParty[targetIdx],
          heldCores: [...nextParty[targetIdx].heldCores, offer.coreId],
        };
        nextParty[targetIdx] = recalcInstanceVitals(updated, true);
      }
      break;
    default: {
      const _exhaustive: never = offer.itemId;
      throw new Error(`Unhandled shop item: ${_exhaustive}`);
    }
  }

  return {
    nextRun: {
      ...cur,
      bits: isFree ? cur.bits : cur.bits - offer.cost,
      bag: nextBag,
      party: nextParty,
      hasZoneMap,
      luckBonus,
      expShareCount,
      expAllCount,
      freeRerolls,
      freeRewardClaimed: isFree ? true : cur.freeRewardClaimed,
      freeOffers: isFree
        ? cur.freeOffers.map((o) => (o.id === offer.id ? { ...o, sold: true } : o))
        : cur.freeOffers,
      shopOffers: isFree
        ? cur.shopOffers
        : cur.shopOffers.map((o) => (o.id === offer.id ? { ...o, sold: true } : o)),
    },
    moveLearnedEvents,
    grantedVoucher,
  };
}

export function applyCorruptionToMoveSlot(
  cur: RunState,
  partyIdx: number,
  slotIdx: number
): RunState | null {
  const corruptionId = cur.corruptionOffer;
  if (!corruptionId || cur.corruptionClaimed) return null;
  const mon = cur.party[partyIdx];
  if (!mon) return null;
  const slot = mon.moves[slotIdx];
  if (!slot || slot.corruption === corruptionId) return null;
  const move = MOVES[slot.moveId];
  if (!move || !canCorruptMove(move, corruptionId)) return null;

  const nextParty = [...cur.party];
  const nextMoves = [...mon.moves];
  nextMoves[slotIdx] = { ...slot, corruption: corruptionId };
  nextParty[partyIdx] = { ...mon, moves: nextMoves };
  const def = MOVE_CORRUPTIONS[corruptionId];
  const monName = SPECIES[mon.speciesId].name;

  return {
    ...cur,
    party: nextParty,
    corruptionClaimed: true,
    battleLog: [
      ...cur.battleLog.slice(-16),
      `Corrupted ${monName}'s ${move.name} with ${def.name} (${def.shortTag}).`,
    ],
  };
}
