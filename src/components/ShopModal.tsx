import React, { useMemo, useState } from 'react';
import { RefreshCw, Sparkles, Zap } from 'lucide-react';
import {
  formatCorruptionPreview,
  getCorruptionIneligibilityReason,
  MOVE_CORRUPTIONS,
} from '../data/corruptions';
import { groupHeldCores, HELD_CORE_INFO, RARITY_COLORS } from '../data/items';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR, MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { EvoItemHint, getEvoItemHints, isFinalBossWave } from '../engine/battleEngine';
import { canApplyShopOfferToMon } from '../engine/runActions';
import { CustomSpriteOverride } from '../engine/storage';
import { HeldCoreId, MetaSave, RunState, ShopOffer } from '../types/game';
import { DigimonSprite } from './DigimonSprite';
import { ItemTypeIcon } from './ItemTypeIcon';
import { MoveCategoryIcon } from './MoveCategoryIcon';

interface ShopModalProps {
  run: RunState;
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  teamLuck: number;
  partyEvoReady: boolean[];
  onBuyOffer: (offer: ShopOffer, targetIdx: number, isFree: boolean) => void;
  onRerollShop: () => void;
  onApplyCorruption: (partyIdx: number, slotIdx: number) => void;
  onContinueFromShop: () => void;
  onOpenPartyEvo: (partyIdx: number) => void;
}

interface OfferOwnedInfo {
  text: string;
  className: string;
}

function formatHeldCoreSummary(heldCores: HeldCoreId[]): string {
  return groupHeldCores(heldCores)
    .map(({ id, count }) => (count > 1 ? `${HELD_CORE_INFO[id].short}×${count}` : HELD_CORE_INFO[id].short))
    .join(' · ');
}

function formatOfferOwnedInfo(offer: ShopOffer, run: RunState, meta: MetaSave): OfferOwnedInfo | null {
  if (offer.coreId) {
    const holders = run.party
      .map((mon) => {
        const count = mon.heldCores.filter((c) => c === offer.coreId).length;
        if (count <= 0) return null;
        const name = SPECIES[mon.speciesId].name;
        return count > 1 ? `${name} ×${count}` : name;
      })
      .filter((v): v is string => Boolean(v));
    return holders.length > 0
      ? { text: `Held by: ${holders.join(', ')}`, className: 'text-violet-300' }
      : null;
  }

  switch (offer.itemId) {
    case 'sun_crest':
    case 'moon_crest':
    case 'holy_ring':
    case 'dark_core':
    case 'digi_egg_miracle': {
      const count = run.bag[offer.itemId] ?? 0;
      return {
        text: `Owned: ${count}`,
        className: count > 0 ? 'text-amber-300' : 'text-slate-400',
      };
    }
    case 'exp_share': {
      const count = run.expShareCount;
      return {
        text: `Owned: ${count}/4`,
        className: count > 0 ? 'text-amber-300' : 'text-slate-400',
      };
    }
    case 'exp_all': {
      const count = run.expAllCount;
      return {
        text: `Owned: ${count}`,
        className: count > 0 ? 'text-amber-300' : 'text-slate-400',
      };
    }
    case 'luck_boost': {
      const count = Math.floor(run.luckBonus / 2);
      return {
        text: `Owned: ${count}`,
        className: count > 0 ? 'text-amber-300' : 'text-slate-400',
      };
    }
    case 'reroll_pass': {
      const count = run.freeRerolls;
      return {
        text: `Owned: ${count}`,
        className: count > 0 ? 'text-purple-300' : 'text-slate-400',
      };
    }
    case 'zone_map':
      return {
        text: run.hasZoneMap ? 'Owned: 1/1' : 'Owned: 0/1',
        className: run.hasZoneMap ? 'text-amber-300' : 'text-slate-400',
      };
    case 'basic_disc_pack':
      return { text: `Owned: ${run.bag.basic_disc}`, className: 'text-sky-300' };
    case 'data_disc_pack':
      return { text: `Owned: ${run.bag.data_disc}`, className: 'text-sky-300' };
    case 'digi_disc_pack':
      return { text: `Owned: ${run.bag.digi_disc}`, className: 'text-sky-300' };
    case 'master_disc':
      return {
        text: `Owned: ${run.bag.master_disc}`,
        className: run.bag.master_disc > 0 ? 'text-sky-300' : 'text-slate-400',
      };
    case 'voucher_common':
      return { text: `Owned: ${meta.vouchers.common}`, className: 'text-pink-300' };
    case 'voucher_plus':
      return { text: `Owned: ${meta.vouchers.plus}`, className: 'text-pink-300' };
    case 'mini_hp_disk':
    case 'mini_party_heal':
    case 'hp_disk':
    case 'super_hp_disk':
    case 'sp_disk':
    case 'sp_mist':
    case 'panacea':
    case 'party_heal':
    case 'party_revive_heal':
    case 'revive_disk':
    case 'rare_candy':
    case 'rarer_candy':
    case 'aptitude_up':
    case 'core_power':
    case 'core_mind':
    case 'core_guard':
    case 'core_speed':
    case 'core_target':
    case 'core_drain':
    case 'core_exp':
    case 'core_focus':
    case 'core_bit_magnet':
      return null;
  }
}

interface ShopOfferCardProps {
  offer: ShopOffer;
  isFree: boolean;
  disabled: boolean;
  dimmed: boolean;
  ownedInfo: OfferOwnedInfo | null;
  evoHints: EvoItemHint[] | null;
  onSelect: () => void;
}

const ShopOfferCard: React.FC<ShopOfferCardProps> = ({
  offer,
  isFree,
  disabled,
  dimmed,
  ownedInfo,
  evoHints,
  onSelect,
}) => {
  const hasReadyHint = Boolean(evoHints?.some((h) => h.status === 'ready'));
  const hasDirectHint = Boolean(evoHints?.some((h) => h.status === 'direct'));
  const topHint = evoHints?.[0];
  const extraHints = evoHints && evoHints.length > 1 ? evoHints.length - 1 : 0;
  const fullHintTitle =
    evoHints && evoHints.length > 0
      ? evoHints
          .map((h) =>
            h.status === 'ready'
              ? `Ready: ${h.monName} → ${h.targetName}`
              : h.status === 'direct'
              ? `${h.monName} → ${h.targetName} (needs ${h.missingReasons.join(', ')})`
              : `Later: ${h.monName} → ${h.viaName} → ${h.targetName}`
          )
          .join('\n')
      : undefined;

  const cardClass = isFree
    ? offer.sold
      ? 'bg-emerald-500/10 border-emerald-400/60 opacity-80'
      : dimmed
      ? 'bg-[#070B12]/40 border-[#228DB8] opacity-35'
      : hasReadyHint
      ? 'bg-emerald-500/10 border-2 border-emerald-400 hover:border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.18)]'
      : hasDirectHint
      ? 'bg-[#0B1B2E] border-2 border-cyan-400/80 hover:border-cyan-300'
      : 'bg-[#070B12] border-emerald-500/50 hover:border-emerald-400'
    : offer.sold
    ? 'bg-[#070B12]/40 border-[#228DB8] opacity-40'
    : hasReadyHint
    ? 'bg-emerald-500/10 border-2 border-emerald-400 hover:border-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.18)] disabled:opacity-45'
    : hasDirectHint
    ? 'bg-[#0B1B2E] border-2 border-cyan-400/80 hover:border-cyan-300 disabled:opacity-45'
    : 'bg-[#070B12] border-[#228DB8] hover:border-cyan-300 disabled:opacity-45';

  return (
    <button
      disabled={disabled}
      onClick={onSelect}
      className={`p-2 rounded-lg border text-left transition-colors flex flex-col justify-between gap-1 ${cardClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <ItemTypeIcon category={offer.category} itemId={offer.itemId} className="w-3.5 h-3.5 shrink-0" />
            <span className="font-display text-sm font-bold truncate" style={{ color: RARITY_COLORS[offer.rarity] }}>
              {offer.name}
            </span>
          </span>
          <span className={`${isFree ? 'text-[10px]' : 'text-[11px]'} font-mono-nums text-slate-400 uppercase shrink-0`}>
            {offer.rarity}
          </span>
        </div>
        <p className="text-xs text-slate-300 mt-0.5 leading-snug">{offer.description}</p>
        {ownedInfo && (
          <p className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${ownedInfo.className}`}>
            {ownedInfo.text}
          </p>
        )}
        {evoHints !== null && (
          <p
            title={fullHintTitle}
            className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${
              !topHint
                ? 'text-slate-500'
                : topHint.status === 'ready'
                ? 'text-emerald-300 font-semibold'
                : topHint.status === 'direct'
                ? 'text-cyan-300'
                : 'text-violet-300'
            }`}
          >
            {!topHint
              ? 'No match in party'
              : topHint.status === 'ready'
              ? `Ready: ${topHint.monName} → ${topHint.targetName}${extraHints > 0 ? ` (+${extraHints})` : ''}`
              : topHint.status === 'direct'
              ? `${topHint.monName} → ${topHint.targetName} (${topHint.missingReasons.join(', ')})${extraHints > 0 ? ` (+${extraHints})` : ''}`
              : `Later (${topHint.monName} line): ${topHint.viaName} → ${topHint.targetName} (Lv.${topHint.minLevel})${extraHints > 0 ? ` (+${extraHints})` : ''}`}
          </p>
        )}
      </div>
      <div className={`text-xs font-mono-nums font-semibold ${isFree ? 'text-emerald-400' : 'text-amber-400'}`}>
        {offer.sold ? (isFree ? 'Claimed' : 'Purchased') : isFree ? 'Free' : `${offer.cost} Bits`}
      </div>
    </button>
  );
};

export const ShopModal: React.FC<ShopModalProps> = ({
  run,
  meta,
  customSprites,
  teamLuck,
  partyEvoReady,
  onBuyOffer,
  onRerollShop,
  onApplyCorruption,
  onContinueFromShop,
  onOpenPartyEvo,
}) => {
  const [pendingShopOffer, setPendingShopOffer] = useState<{ offer: ShopOffer; isFree: boolean } | null>(null);
  const [selectingCorruption, setSelectingCorruption] = useState(false);

  const corruptionDef = run.corruptionOffer ? MOVE_CORRUPTIONS[run.corruptionOffer] : null;

  const evoHintsByItemId = useMemo(() => {
    const map = new Map<string, EvoItemHint[] | null>();
    for (const offer of run.freeOffers) {
      if (!map.has(offer.itemId)) {
        map.set(offer.itemId, getEvoItemHints(offer.itemId, run.party));
      }
    }
    for (const offer of run.shopOffers) {
      if (!map.has(offer.itemId)) {
        map.set(offer.itemId, getEvoItemHints(offer.itemId, run.party));
      }
    }
    return map;
  }, [run.freeOffers, run.shopOffers, run.party]);

  const handleOfferClick = (offer: ShopOffer, isFree: boolean) => {
    if (offer.targetNeeded) {
      setPendingShopOffer({ offer, isFree });
    } else {
      onBuyOffer(offer, 0, isFree);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2 bg-black/75">
      <div
        className={`w-full max-w-3xl rounded-xl bg-[#0D1626] p-3 max-h-[92vh] overflow-y-auto ${
          run.wave % 10 === 0
            ? 'border-2 border-amber-400/75 shadow-[0_0_28px_rgba(245,158,11,0.18)]'
            : 'border-2 border-[#228DB8]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div>
            <h2
              className={`font-display text-xl font-bold leading-tight ${
                run.wave % 10 === 0 ? 'text-amber-300' : 'text-white'
              }`}
            >
              {isFinalBossWave(run.wave, run.mode)
                ? `Final Boss Defeated · Wave ${run.wave}`
                : run.wave % 10 === 0
                ? `Zone Guardian Defeated · Wave ${run.wave}`
                : `Wave ${run.wave} Cleared`}
            </h2>
            <p className="text-xs text-slate-300 font-mono-nums">
              Bits: <span className="text-amber-400">{run.bits}</span> · Team Luck: +{teamLuck} · Incubating Eggs:{' '}
              {meta.eggs.length}
              {run.wave % 10 === 0 && (
                <span className="text-emerald-300"> · Bonus Bits &amp; High-Tier Reward</span>
              )}
            </p>
          </div>
          {!pendingShopOffer && !selectingCorruption && (
            <div className="flex items-center gap-1.5">
              <button
                disabled={run.freeRerolls <= 0 && run.bits < run.rerollCost}
                onClick={onRerollShop}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#070B12] border-2 text-xs font-semibold disabled:opacity-40 whitespace-nowrap ${
                  run.freeRerolls > 0
                    ? 'border-purple-400 text-purple-200 hover:border-purple-300'
                    : 'border-[#228DB8] text-slate-200 hover:border-cyan-300'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {run.freeRerolls > 0 ? `Reroll (Free ×${run.freeRerolls})` : `Reroll (${run.rerollCost})`}
              </button>
              <button
                onClick={onContinueFromShop}
                className="px-4 py-1.5 rounded-lg bg-[#FF7A1A] text-slate-950 text-xs font-semibold hover:bg-[#FF9442] transition-colors whitespace-nowrap"
              >
                Next Wave
              </button>
            </div>
          )}
        </div>

        {pendingShopOffer ? (
          <div className="p-2.5 rounded-lg bg-[#070B12] border border-amber-400/50 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-amber-300">
              <ItemTypeIcon
                category={pendingShopOffer.offer.category}
                itemId={pendingShopOffer.offer.itemId}
                className="w-4 h-4 shrink-0"
              />
              <span>
                Apply {pendingShopOffer.offer.name}
                {pendingShopOffer.isFree ? ' (Free)' : ''} to which partner?
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5">
              {run.party.map((mon, idx) => {
                const mSp = SPECIES[mon.speciesId];
                const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                const targetCoreId = pendingShopOffer.offer.coreId;
                const sameCoreCount = targetCoreId ? mon.heldCores.filter((c) => c === targetCoreId).length : 0;
                const invalid = !canApplyShopOfferToMon(pendingShopOffer.offer.itemId, mon);
                return (
                  <button
                    key={mon.uid}
                    disabled={invalid}
                    onClick={() => {
                      onBuyOffer(pendingShopOffer.offer, idx, pendingShopOffer.isFree);
                      setPendingShopOffer(null);
                    }}
                    className={`flex items-center gap-2 p-1.5 rounded-lg bg-[#0D1626] border hover:border-cyan-300 disabled:opacity-40 text-left ${
                      sameCoreCount > 0 ? 'border-violet-400/75' : 'border-[#228DB8]'
                    }`}
                  >
                    <DigimonSprite
                      speciesId={mon.speciesId}
                      size={36}
                      variantTier={mon.variantTier}
                      spriteMode={meta.settings.spriteMode}
                      mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                      customSprites={customSprites}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-1.5">
                        <span className="text-xs font-semibold text-white truncate">
                          {mSp.name}
                          {mon.variantTier > 0 && (
                            <span className="ml-1 text-amber-300 font-mono-nums text-[10px]">★{mon.variantTier}</span>
                          )}
                        </span>
                        {sameCoreCount > 0 && (
                          <span className="text-[10px] font-mono-nums text-violet-300 shrink-0">
                            Holds ×{sameCoreCount}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] truncate">
                        <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                        <span className="text-slate-500"> · </span>
                        <span style={{ color: ELEMENT_COLOR[mSp.element] }}>{mSp.element}</span>
                        <span className="text-slate-500"> · </span>
                        <span className="font-mono-nums text-slate-400">
                          Lv.{mon.level}/{mon.aptitude}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono-nums text-slate-400 truncate">
                        HP {mon.hp}/{mon.maxHp} ·{' '}
                        <span className={pendingShopOffer.offer.itemId === 'sp_disk' ? 'text-sky-300' : ''}>
                          SP {mon.sp}/{mon.maxSp}
                        </span>
                      </div>
                      {mon.heldCores.length > 0 && (
                        <div className="text-[10px] font-mono-nums text-amber-200/90 truncate">
                          {formatHeldCoreSummary(mon.heldCores)}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <button onClick={() => setPendingShopOffer(null)} className="text-xs text-slate-300 underline">
              Cancel selection
            </button>
          </div>
        ) : selectingCorruption && corruptionDef && run.corruptionOffer ? (
          <div className="p-2.5 rounded-lg border-2 corrupt-reward-card space-y-2.5">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 font-display text-sm font-bold move-corrupted-text">
                <Zap className="w-4 h-4 text-purple-300 shrink-0" />
                <span>Corrupt a Move with {corruptionDef.name}</span>
              </div>
              <div className="text-[11px] font-mono-nums text-slate-300 mt-0.5">
                <span className="text-emerald-300">{corruptionDef.positive}</span>
                <span aria-hidden="true" className="text-slate-500"> · </span>
                <span className="text-rose-300">{corruptionDef.negative}</span>
              </div>
            </div>

            <div className="space-y-2 max-h-[54vh] overflow-y-auto pr-0.5">
              {run.party.map((mon, partyIdx) => {
                const mSp = SPECIES[mon.speciesId];
                const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                return (
                  <div
                    key={mon.uid}
                    className="p-2 rounded-lg bg-[#070B12]/90 border border-purple-500/35 space-y-1.5"
                  >
                    <div className="flex items-center gap-2">
                      <DigimonSprite
                        speciesId={mon.speciesId}
                        size={32}
                        variantTier={mon.variantTier}
                        spriteMode={meta.settings.spriteMode}
                        mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                        customSprites={customSprites}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-display font-bold text-white truncate">
                          {mSp.name}{' '}
                          <span className="font-mono-nums font-normal text-[11px] text-slate-400">
                            Lv.{mon.level}
                          </span>
                        </div>
                        <div className="text-[10px]">
                          <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                          <span className="text-slate-500"> · </span>
                          <span style={{ color: ELEMENT_COLOR[mSp.element] }}>{mSp.element}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {mon.moves.map((slot, slotIdx) => {
                        const baseMove = MOVES[slot.moveId];
                        if (!baseMove) return null;
                        const sameCorruption = slot.corruption === corruptionDef.id;
                        const reason = sameCorruption
                          ? 'Already applied'
                          : getCorruptionIneligibilityReason(baseMove, corruptionDef.id);
                        const eligible = reason === null;
                        const preview = eligible
                          ? formatCorruptionPreview(baseMove, slot, corruptionDef.id)
                          : [];
                        const existingCorruption = slot.corruption
                          ? MOVE_CORRUPTIONS[slot.corruption]
                          : null;

                        return (
                          <button
                            key={`${slot.moveId}_${slotIdx}`}
                            type="button"
                            disabled={!eligible}
                            onClick={() => {
                              onApplyCorruption(partyIdx, slotIdx);
                              setSelectingCorruption(false);
                            }}
                            className={`px-2.5 py-1.5 rounded-md border-2 text-left transition-colors ${
                              eligible
                                ? slot.corruption
                                  ? 'move-corrupted hover:border-purple-300'
                                  : 'bg-[#0D1626] border-[#228DB8] hover:border-purple-400'
                                : 'bg-[#070B12]/50 border-slate-800 opacity-45 cursor-not-allowed'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 min-w-0">
                                <MoveCategoryIcon move={baseMove} />
                                <span
                                  className={`font-display text-xs font-bold truncate ${
                                    slot.corruption ? 'move-corrupted-text' : 'text-white'
                                  }`}
                                >
                                  {baseMove.name}
                                </span>
                              </span>
                              <span className="text-[10px] font-mono-nums text-sky-300 shrink-0">
                                {baseMove.spCost} SP
                              </span>
                            </div>
                            <div className="text-[10px] font-mono-nums text-slate-400 mt-0.5 truncate">
                              <span style={{ color: ELEMENT_COLOR[baseMove.element] }}>
                                {baseMove.element}
                              </span>
                              {baseMove.category !== 'status' && ` · Pwr ${baseMove.power}`}
                              {baseMove.statusEffect && ` · ${Math.round((baseMove.statusChance ?? 0) * 100)}% ${baseMove.statusEffect}`}
                              {existingCorruption && !eligible && ` · ${existingCorruption.name}`}
                            </div>
                            {eligible ? (
                              <div className="text-[10px] font-mono-nums text-purple-300 mt-0.5 truncate">
                                {preview.join(' · ')}
                              </div>
                            ) : (
                              <div className="text-[10px] font-mono-nums text-slate-500 mt-0.5 truncate">
                                {reason}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setSelectingCorruption(false)}
              className="text-xs text-slate-300 underline"
            >
              Cancel selection
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {corruptionDef && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-display text-sm font-bold text-purple-300">
                    Trainer Reward · Corrupt a Move
                  </span>
                  <span className="text-[11px] font-mono-nums text-slate-400">
                    {run.corruptionClaimed ? 'Applied' : '1 remaining'}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={Boolean(run.corruptionClaimed)}
                  onClick={() => setSelectingCorruption(true)}
                  className={`w-full p-2.5 rounded-lg border-2 text-left transition-colors ${
                    run.corruptionClaimed
                      ? 'bg-purple-500/10 border-purple-500/40 opacity-65 cursor-default'
                      : 'corrupt-reward-card hover:border-purple-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Zap className="w-4 h-4 text-purple-300 shrink-0" />
                      <span className="font-display text-sm font-bold move-corrupted-text">
                        {corruptionDef.name}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-purple-500/60">·</span>
                    <span className="text-[11px] font-mono-nums text-purple-200">
                      {corruptionDef.shortTag}
                    </span>
                  </div>
                  <div className="text-xs mt-1 leading-snug">
                    <span className="text-emerald-300">{corruptionDef.positive}</span>
                    <span aria-hidden="true" className="text-slate-500"> · </span>
                    <span className="text-rose-300">{corruptionDef.negative}</span>
                  </div>
                  <div className="text-xs font-mono-nums font-semibold text-purple-300 mt-1">
                    {run.corruptionClaimed ? 'Applied' : 'Free'}
                  </div>
                </button>
              </div>
            )}

            {run.freeOffers.length > 0 && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-display text-sm font-bold text-emerald-300">Pick 1 Free Reward</span>
                  <span className="text-[11px] font-mono-nums text-slate-400">
                    {run.freeRewardClaimed ? 'Claimed' : '1 remaining'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                  {run.freeOffers.map((offer) => (
                    <ShopOfferCard
                      key={offer.id}
                      offer={offer}
                      isFree
                      disabled={run.freeRewardClaimed || Boolean(offer.sold)}
                      dimmed={run.freeRewardClaimed}
                      ownedInfo={formatOfferOwnedInfo(offer, run, meta)}
                      evoHints={evoHintsByItemId.get(offer.itemId) ?? null}
                      onSelect={() => handleOfferClick(offer, true)}
                    />
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-display text-sm font-bold text-white">Bonus Shop</span>
                <span className="text-[11px] font-mono-nums text-slate-400">Spend Bits for extra items</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {run.shopOffers.map((offer) => (
                  <ShopOfferCard
                    key={offer.id}
                    offer={offer}
                    isFree={false}
                    disabled={run.bits < offer.cost || Boolean(offer.sold)}
                    dimmed={false}
                    ownedInfo={formatOfferOwnedInfo(offer, run, meta)}
                    evoHints={evoHintsByItemId.get(offer.itemId) ?? null}
                    onSelect={() => handleOfferClick(offer, false)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="mt-2.5 pt-2 border-t-2 border-[#228DB8]">
          <div className="text-xs text-slate-400 mb-1">Manage Party Digivolution &amp; Degenerate</div>
          <div className="flex flex-wrap gap-1.5">
            {run.party.map((mon, idx) => {
              const mSp = SPECIES[mon.speciesId];
              const canEvo = partyEvoReady[idx] ?? false;
              return (
                <button
                  key={mon.uid}
                  onClick={() => onOpenPartyEvo(idx)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                    canEvo
                      ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                      : 'bg-[#070B12] border-[#228DB8] text-slate-200 hover:border-cyan-300'
                  }`}
                >
                  <span>
                    {mSp.name} Lv.{mon.level}
                  </span>
                  {canEvo && <Sparkles className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
