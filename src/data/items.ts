import { BagState, EvolutionRule, HeldCoreId, ItemRarity, ScanDiscTier, ShopOffer, VoucherTier } from '../types/game';
import { uid } from '../utils/id';

export const SCAN_DISC_INFO: Record<ScanDiscTier, { name: string; multiplier: number; description: string; color: string }> = {
  basic_disc: {
    name: 'Scan Disc',
    multiplier: 1.0,
    description: 'Standard data capture disc for wild Digimon.',
    color: '#94a3b8',
  },
  data_disc: {
    name: 'Great Disc',
    multiplier: 1.65,
    description: 'Tuned frequency scanner with improved capture odds.',
    color: '#38bdf8',
  },
  digi_disc: {
    name: 'Ultra Disc',
    multiplier: 2.4,
    description: 'High-yield scanner built for Champions and Ultimates.',
    color: '#f59e0b',
  },
  master_disc: {
    name: 'Master Disc',
    multiplier: 100,
    description: 'Guaranteed scan capture on any wild Digimon.',
    color: '#f43f5e',
  },
};

export const HELD_CORE_INFO: Record<HeldCoreId, { name: string; description: string; short: string }> = {
  power_core: {
    name: 'Power Core',
    description: '+10% Attack per stack.',
    short: 'ATK+',
  },
  guard_core: {
    name: 'Guard Core',
    description: '+10% Defense & Resistance per stack.',
    short: 'DEF+',
  },
  mind_core: {
    name: 'Spirit Core',
    description: '+10% Intelligence per stack.',
    short: 'INT+',
  },
  speed_core: {
    name: 'Quick Core',
    description: '+10% Speed per stack.',
    short: 'SPD+',
  },
  target_core: {
    name: 'Target Core',
    description: '+5% Accuracy per stack (capped at 100%).',
    short: 'ACC+',
  },
  exp_chip: {
    name: 'EXP Chip',
    description: '+35% EXP gained after battle.',
    short: 'EXP+',
  },
  drain_core: {
    name: 'Drain Core',
    description: 'Restores 10% of max HP after each KO.',
    short: 'HEAL',
  },
  luck_charm: {
    name: 'Data Charm',
    description: '+2 Team Luck for better shop rarity.',
    short: 'LCK+',
  },
  focus_lens: {
    name: 'Scope Lens',
    description: '+5% Critical Hit chance & damage per stack.',
    short: 'CRT+',
  },
  bit_magnet: {
    name: 'Bit Magnet',
    description: '+25% Bits earned after each wave per stack.',
    short: 'BIT+',
  },
};

export type EvoKeyId = NonNullable<EvolutionRule['requiresItem']>;

export const EVO_KEY_INFO: {
  id: EvoKeyId;
  name: string;
  desc: string;
  color: string;
}[] = [
  { id: 'sun_crest', name: 'Sun Crest', desc: 'Unlocks Solar & Burst Digivolutions.', color: '#f59e0b' },
  { id: 'moon_crest', name: 'Moon Crest', desc: 'Unlocks Lunar & Frost Digivolutions.', color: '#38bdf8' },
  { id: 'holy_ring', name: 'Holy Ring', desc: 'Unlocks Celestial & Royal Knight lines.', color: '#fde68a' },
  { id: 'dark_core', name: 'Dark Core', desc: 'Unlocks Virus & Demon Lord branches.', color: '#a78bfa' },
  { id: 'digi_egg_miracle', name: 'Egg of Miracles', desc: 'Armor Digivolve Veemon, Wormmon, or Terriermon.', color: '#fb7185' },
];

export const EVO_KEY_LABELS: Record<EvoKeyId, string> = {
  sun_crest: 'Sun Crest',
  moon_crest: 'Moon Crest',
  holy_ring: 'Holy Ring',
  dark_core: 'Dark Core',
  digi_egg_miracle: 'Egg of Miracles',
};

export function groupHeldCores(heldCores: HeldCoreId[]): { id: HeldCoreId; count: number }[] {
  const counts = new Map<HeldCoreId, number>();
  for (const id of heldCores) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return Array.from(counts.entries()).map(([id, count]) => ({ id, count }));
}

export const INITIAL_BAG: BagState = {
  basic_disc: 5,
  data_disc: 1,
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
};

export const RARITY_COLORS: Record<ItemRarity, string> = {
  common: '#cbd5e1',
  great: '#38bdf8',
  ultra: '#f59e0b',
  rare: '#c084fc',
  master: '#fb7185',
};

export const VOUCHER_TIER_ORDER: VoucherTier[] = ['common', 'plus', 'premium', 'gold', 'boss'];

export const VOUCHER_LABELS: Record<VoucherTier, { name: string; eggs: number; color: string }> = {
  common: { name: 'Egg Voucher', eggs: 1, color: '#cbd5e1' },
  plus: { name: 'Voucher Plus', eggs: 5, color: '#38bdf8' },
  premium: { name: 'Voucher Premium', eggs: 10, color: '#c084fc' },
  gold: { name: 'Voucher Gold', eggs: 25, color: '#f59e0b' },
  boss: { name: 'Boss Voucher', eggs: 1, color: '#fb7185' },
};

interface ShopTemplate<TId extends string = string> {
  itemId: TId;
  name: string;
  description: string;
  baseCost: number;
  rarity: ItemRarity;
  category: ShopOffer['category'];
  weight: number;
  targetNeeded?: boolean;
  coreId?: HeldCoreId;
  voucherTier?: VoucherTier;
}

const SHOP_POOL = [
  { itemId: 'mini_hp_disk', name: 'Mini HP Disk', description: 'Restore 20% HP to one living Digimon.', baseCost: 50, rarity: 'common', category: 'heal', weight: 18, targetNeeded: true },
  { itemId: 'mini_party_heal', name: 'Recovery Mist', description: 'Restore 20% HP to every living party member.', baseCost: 110, rarity: 'common', category: 'heal', weight: 12 },
  { itemId: 'hp_disk', name: 'HP Recovery', description: 'Restore 50% HP to one living Digimon.', baseCost: 120, rarity: 'common', category: 'heal', weight: 16, targetNeeded: true },
  { itemId: 'super_hp_disk', name: 'HP Recovery DX', description: 'Restore 100% HP to one living Digimon.', baseCost: 260, rarity: 'great', category: 'heal', weight: 11, targetNeeded: true },
  { itemId: 'sp_disk', name: 'SP Energy', description: 'Restore all SP to one living Digimon.', baseCost: 150, rarity: 'common', category: 'heal', weight: 13, targetNeeded: true },
  { itemId: 'sp_mist', name: 'Party SP Mist', description: 'Restore 40% SP to every living party member.', baseCost: 140, rarity: 'common', category: 'heal', weight: 12 },
  { itemId: 'panacea', name: 'Panacea', description: 'Cure all status conditions on living party members.', baseCost: 90, rarity: 'common', category: 'heal', weight: 14 },
  { itemId: 'party_heal', name: 'Full Restore Pod', description: 'Heal all living party members to full HP & SP.', baseCost: 420, rarity: 'ultra', category: 'heal', weight: 6 },
  { itemId: 'party_revive_heal', name: 'Miracle Pod', description: 'Revive all fainted partners and restore full HP, SP & status.', baseCost: 680, rarity: 'master', category: 'heal', weight: 2.5 },
  { itemId: 'revive_disk', name: 'Revive Disk', description: 'Revive a fainted partner at 50% HP.', baseCost: 300, rarity: 'great', category: 'heal', weight: 10, targetNeeded: true },
  { itemId: 'basic_disc_pack', name: 'Scan Disc ×3', description: 'Stock 3 standard Scan Discs.', baseCost: 140, rarity: 'common', category: 'disc', weight: 14 },
  { itemId: 'data_disc_pack', name: 'Great Disc ×2', description: 'Stock 2 Great Scan Discs.', baseCost: 240, rarity: 'great', category: 'disc', weight: 9 },
  { itemId: 'digi_disc_pack', name: 'Ultra Disc ×1', description: 'Stock 1 Ultra Scan Disc.', baseCost: 320, rarity: 'ultra', category: 'disc', weight: 5 },
  { itemId: 'master_disc', name: 'Master Disc', description: 'Guaranteed capture on any wild Digimon.', baseCost: 900, rarity: 'master', category: 'disc', weight: 1.5 },
  { itemId: 'core_power', name: HELD_CORE_INFO.power_core.name, description: `Equip: ${HELD_CORE_INFO.power_core.description}`, baseCost: 380, rarity: 'great', category: 'core', coreId: 'power_core', weight: 5, targetNeeded: true },
  { itemId: 'core_mind', name: HELD_CORE_INFO.mind_core.name, description: `Equip: ${HELD_CORE_INFO.mind_core.description}`, baseCost: 380, rarity: 'great', category: 'core', coreId: 'mind_core', weight: 5, targetNeeded: true },
  { itemId: 'core_guard', name: HELD_CORE_INFO.guard_core.name, description: `Equip: ${HELD_CORE_INFO.guard_core.description}`, baseCost: 360, rarity: 'great', category: 'core', coreId: 'guard_core', weight: 5, targetNeeded: true },
  { itemId: 'core_speed', name: HELD_CORE_INFO.speed_core.name, description: `Equip: ${HELD_CORE_INFO.speed_core.description}`, baseCost: 360, rarity: 'great', category: 'core', coreId: 'speed_core', weight: 5, targetNeeded: true },
  { itemId: 'core_target', name: HELD_CORE_INFO.target_core.name, description: `Equip: ${HELD_CORE_INFO.target_core.description}`, baseCost: 360, rarity: 'great', category: 'core', coreId: 'target_core', weight: 4.5, targetNeeded: true },
  { itemId: 'core_drain', name: HELD_CORE_INFO.drain_core.name, description: `Equip: ${HELD_CORE_INFO.drain_core.description}`, baseCost: 500, rarity: 'ultra', category: 'core', coreId: 'drain_core', weight: 3.5, targetNeeded: true },
  { itemId: 'core_exp', name: HELD_CORE_INFO.exp_chip.name, description: `Equip: ${HELD_CORE_INFO.exp_chip.description}`, baseCost: 420, rarity: 'ultra', category: 'core', coreId: 'exp_chip', weight: 4, targetNeeded: true },
  { itemId: 'core_focus', name: HELD_CORE_INFO.focus_lens.name, description: `Equip: ${HELD_CORE_INFO.focus_lens.description}`, baseCost: 440, rarity: 'ultra', category: 'core', coreId: 'focus_lens', weight: 3.5, targetNeeded: true },
  { itemId: 'core_bit_magnet', name: HELD_CORE_INFO.bit_magnet.name, description: `Equip: ${HELD_CORE_INFO.bit_magnet.description}`, baseCost: 420, rarity: 'ultra', category: 'core', coreId: 'bit_magnet', weight: 4, targetNeeded: true },
  { itemId: 'rare_candy', name: 'Rare Meat', description: 'Instantly grant +1 Level to one Digimon.', baseCost: 260, rarity: 'great', category: 'upgrade', weight: 10, targetNeeded: true },
  { itemId: 'rarer_candy', name: 'Feast Meat', description: 'Instantly grant +1 Level to every party member.', baseCost: 680, rarity: 'master', category: 'upgrade', weight: 2.5 },
  { itemId: 'exp_share', name: 'EXP Share', description: 'Upgrade: Bench partners gain +10% more EXP (up to 100%).', baseCost: 420, rarity: 'rare', category: 'upgrade', weight: 5 },
  { itemId: 'exp_all', name: 'EXP All', description: 'Upgrade: Entire party earns +20% bonus EXP per stack.', baseCost: 480, rarity: 'ultra', category: 'upgrade', weight: 4 },
  { itemId: 'aptitude_up', name: 'Aptitude Chip', description: 'Boost max level cap by +5 and +5% talent bonus.', baseCost: 460, rarity: 'rare', category: 'upgrade', weight: 4, targetNeeded: true },
  { itemId: 'zone_map', name: 'Zone Map', description: 'Choose your next biome every 10 waves.', baseCost: 350, rarity: 'rare', category: 'upgrade', weight: 6 },
  { itemId: 'luck_boost', name: 'Shiny Scanner', description: '+2 Team Luck for higher rarity offers.', baseCost: 520, rarity: 'rare', category: 'upgrade', weight: 3 },
  { itemId: 'reroll_pass', name: 'Reroll Pass', description: 'Grants 1 free (0-Bit) reroll for post-battle rewards.', baseCost: 280, rarity: 'rare', category: 'upgrade', weight: 3 },
  { itemId: 'sun_crest', name: 'Sun Crest', description: 'Key for Solar / Burst Digivolutions.', baseCost: 480, rarity: 'rare', category: 'evo', weight: 3 },
  { itemId: 'moon_crest', name: 'Moon Crest', description: 'Key for Lunar / Ice Digivolutions.', baseCost: 480, rarity: 'rare', category: 'evo', weight: 3 },
  { itemId: 'holy_ring', name: 'Holy Ring', description: 'Key for Celestial / Royal Digivolutions.', baseCost: 520, rarity: 'rare', category: 'evo', weight: 3 },
  { itemId: 'dark_core', name: 'Dark Core', description: 'Key for Virus / Demon Lord Digivolutions.', baseCost: 520, rarity: 'rare', category: 'evo', weight: 3 },
  { itemId: 'digi_egg_miracle', name: 'Egg of Miracles', description: 'Armor Digivolve Veemon, Wormmon, or Terriermon.', baseCost: 600, rarity: 'master', category: 'evo', weight: 2 },
  { itemId: 'voucher_common', name: 'Egg Voucher', description: 'Redeem in Digi-Egg Gacha for 1 egg.', baseCost: 340, rarity: 'great', category: 'voucher', voucherTier: 'common', weight: 4 },
  { itemId: 'voucher_plus', name: 'Voucher Plus (5×)', description: 'Redeem in Digi-Egg Gacha for 5 eggs.', baseCost: 850, rarity: 'rare', category: 'voucher', voucherTier: 'plus', weight: 1.5 },
] as const satisfies readonly ShopTemplate[];

export type ShopItemId = (typeof SHOP_POOL)[number]['itemId'];

const SHOP_ITEM_ID_SET: ReadonlySet<string> = new Set<string>(SHOP_POOL.map((t) => t.itemId));

export function isShopItemId(id: string): id is ShopItemId {
  return SHOP_ITEM_ID_SET.has(id);
}

const RARITY_RANK: Record<ItemRarity, number> = {
  common: 0,
  great: 1,
  ultra: 2,
  rare: 3,
  master: 4,
};

const RARITY_TIERS: ItemRarity[] = ['common', 'great', 'ultra', 'rare', 'master'];

const TIER_WEIGHTS_AT_ZERO_LUCK: Record<ItemRarity, number> = {
  common: 50,
  great: 27,
  ultra: 13,
  rare: 7.5,
  master: 2.5,
};

function pickWeighted<T extends { weight: number }>(list: T[]): T {
  const total = list.reduce((acc, x) => acc + x.weight, 0);
  let r = Math.random() * total;
  for (const entry of list) {
    r -= entry.weight;
    if (r <= 0) return entry;
  }
  return list[list.length - 1];
}

export function rollShopOffers(
  wave: number,
  teamLuck: number,
  hasZoneMap: boolean,
  count = 4,
  expShareCount = 0,
  guaranteeMinRarity?: 'great' | 'ultra' | 'rare',
  hasFainted = false,
  hasStatus = false
): ShopOffer[] {
  const scale = 1 + Math.floor(wave / 10) * 0.25;
  const candidates = SHOP_POOL.filter(
    (item) =>
      !(item.itemId === 'zone_map' && hasZoneMap) &&
      !(item.itemId === 'exp_share' && expShareCount >= 4) &&
      !(item.itemId === 'revive_disk' && !hasFainted) &&
      !(item.itemId === 'party_revive_heal' && !hasFainted) &&
      !(item.itemId === 'panacea' && !hasStatus)
  );
  const picked: ShopOffer[] = [];
  const used = new Set<ShopItemId>();

  const getTierWeight = (tier: ItemRarity): number => {
    const base = TIER_WEIGHTS_AT_ZERO_LUCK[tier];
    if (tier === 'ultra') return base * (1 + teamLuck * 0.1);
    if (tier === 'rare') return base * (1 + teamLuck * 0.14);
    if (tier === 'master') return base * (1 + teamLuck * 0.18);
    return base;
  };

  for (let i = 0; i < count; i++) {
    const available = candidates.filter((c) => !used.has(c.itemId));
    if (available.length === 0) break;

    const minRank = i === 0 && guaranteeMinRarity ? RARITY_RANK[guaranteeMinRarity] : 0;
    const eligibleTiers = RARITY_TIERS.filter(
      (tier) => RARITY_RANK[tier] >= minRank && available.some((c) => c.rarity === tier)
    );

    let chosen: ShopTemplate<ShopItemId>;
    if (eligibleTiers.length > 0) {
      const rolledTier = pickWeighted(
        eligibleTiers.map((tier) => ({ tier, weight: getTierWeight(tier) }))
      ).tier;
      chosen = pickWeighted(available.filter((c) => c.rarity === rolledTier));
    } else {
      chosen = pickWeighted(available);
    }

    used.add(chosen.itemId);
    picked.push({
      id: uid(`offer_${i}`),
      itemId: chosen.itemId,
      name: chosen.name,
      description: chosen.description,
      cost: Math.round((chosen.baseCost * scale) / 10) * 10,
      rarity: chosen.rarity,
      category: chosen.category,
      targetNeeded: chosen.targetNeeded,
      coreId: chosen.coreId,
      voucherTier: chosen.voucherTier,
    });
  }
  return picked;
}
