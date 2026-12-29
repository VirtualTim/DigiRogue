import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Lock, Sparkles, X } from 'lucide-react';
import { getEffectiveMove } from '../data/corruptions';
import { EVO_KEY_LABELS } from '../data/items';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR, MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import {
  checkEvolutionEligible,
  computeStats,
  getEvolutionUnlockStatus,
  getStageMultiplier,
} from '../engine/battleEngine';
import { CustomSpriteOverride } from '../engine/storage';
import { BagState, DigimonInstance, EvolutionRule, MetaSave } from '../types/game';
import { DigimonSprite } from './DigimonSprite';
import { MoveCategoryIcon } from './MoveCategoryIcon';

interface EvoModalProps {
  mon: DigimonInstance;
  bag: BagState;
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  initialTab?: 'evolve' | 'moves';
  partyIndex?: number;
  partyCount?: number;
  onNavigateParty?: (nextIdx: number) => void;
  onDigivolve: (rule: EvolutionRule) => void;
  onDegenerate: (targetId: string) => void;
  onReplaceMove: (slotIdx: number, moveId: string) => void;
  onClose: () => void;
}

export const EvoModal: React.FC<EvoModalProps> = ({
  mon,
  bag,
  meta,
  customSprites,
  initialTab = 'evolve',
  partyIndex = 0,
  partyCount = 1,
  onNavigateParty,
  onDigivolve,
  onDegenerate,
  onReplaceMove,
  onClose,
}) => {
  const sp = SPECIES[mon.speciesId] ?? SPECIES.agumon;
  const stats = computeStats(mon);
  const [tab, setTab] = useState<'evolve' | 'moves'>(initialTab);
  const [selectedMoveSlot, setSelectedMoveSlot] = useState<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const canNavigateParty = Boolean(onNavigateParty && partyCount > 1);

  useEffect(() => {
    setSelectedMoveSlot(0);
  }, [mon.uid]);

  const navigateBy = (delta: number) => {
    if (!onNavigateParty || partyCount <= 1) return;
    onNavigateParty((partyIndex + delta + partyCount) % partyCount);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canNavigateParty || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || !canNavigateParty || e.changedTouches.length !== 1) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      navigateBy(dx < 0 ? 1 : -1);
    }
  };

  const handleTouchCancel = () => {
    touchStartRef.current = null;
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/75"
    >
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto touch-pan-y rounded-xl bg-[#0D1626] border-2 border-[#228DB8] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b-2 border-[#228DB8]">
          <div className="flex items-center gap-2 min-w-0">
            <DigimonSprite
              speciesId={mon.speciesId}
              size={52}
              variantTier={mon.variantTier}
              spriteMode={meta.settings.spriteMode}
              mirrorBaseUrl={meta.settings.mirrorBaseUrl}
              customSprites={customSprites}
              eager
            />
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-white truncate flex items-center gap-1.5">
                <span className="truncate">{sp.name}</span>
                {mon.variantTier > 0 && (
                  <span
                    className="inline-flex items-center gap-0.5 text-amber-300 font-mono-nums text-sm shrink-0"
                    title={`Color Variant Tier ${mon.variantTier} (+${mon.variantTier} Team Luck)`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    ★{mon.variantTier}
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-300 font-mono-nums">
                Lv.{mon.level} / Apt {mon.aptitude} · Talent +{mon.talentBonus}% · {sp.stage} ·{' '}
                <span style={{ color: ATTRIBUTE_STYLE[sp.attribute].color }}>{ATTRIBUTE_STYLE[sp.attribute].label}</span>{' '}
                · <span style={{ color: ELEMENT_COLOR[sp.element] }}>{sp.element}</span> ·{' '}
                {mon.variantTier > 0 ? (
                  <span className="text-amber-300">
                    Variant Tier {mon.variantTier} (+{mon.variantTier} Luck)
                  </span>
                ) : (
                  <span className="text-slate-400">Standard (0 Luck)</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-lg border-2 border-[#228DB8] text-slate-300 hover:text-white hover:border-cyan-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Party Swipe / Quick Switch Strip */}
        {canNavigateParty && onNavigateParty && (
          <div className="flex items-center justify-between gap-2 px-3 py-1 border-b border-[#228DB8]/50 bg-[#070B12]/60">
            <button
              type="button"
              onClick={() => navigateBy(-1)}
              aria-label="Previous party Digimon"
              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-[#132033] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                {Array.from({ length: partyCount }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onNavigateParty(i)}
                    aria-label={`Inspect party slot ${i + 1}`}
                    aria-current={i === partyIndex ? 'true' : undefined}
                    className={`h-1.5 rounded-full transition-all ${
                      i === partyIndex ? 'w-4 bg-[#FF7A1A]' : 'w-1.5 bg-slate-600 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono-nums text-[10px] text-slate-400">
                {partyIndex + 1}/{partyCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigateBy(1)}
              aria-label="Next party Digimon"
              className="p-1 rounded-md text-slate-300 hover:text-white hover:bg-[#132033] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab Switch */}
        <div className="flex items-center gap-2 px-3 pt-2">
          <div className="flex items-center gap-1 p-0.5 bg-[#070B12] border-2 border-[#228DB8] rounded-lg">
            <button
              onClick={() => setTab('evolve')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'evolve' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Digivolve & Degenerate
            </button>
            <button
              onClick={() => setTab('moves')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'moves' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              Learned Moves ({mon.learnedMoveIds.length})
            </button>
          </div>
        </div>

        {tab === 'evolve' ? (
          <div className="p-3 space-y-3">
            {/* Current Stats strip */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 px-2 py-1 rounded-lg bg-[#070B12] border-2 border-[#228DB8] font-mono-nums text-xs leading-tight">
              {Object.entries(stats).map(([k, v]) => {
                const stageKey = k as keyof DigimonInstance['statStages'];
                const stage = k === 'hp' ? 0 : mon.statStages[stageKey] ?? 0;
                const mult = stage !== 0 ? getStageMultiplier(stage) : 1;
                const effective = stage !== 0 ? Math.round(v * mult) : v;
                const pct = Math.round((mult - 1) * 100);
                return (
                  <div
                    key={k}
                    className="text-center"
                    title={
                      stage !== 0
                        ? `Base ${v} → ${effective} (${stage > 0 ? '+' : ''}${stage} stage, ${pct > 0 ? '+' : ''}${pct}%)`
                        : undefined
                    }
                  >
                    <div className="text-[10px] text-slate-400 uppercase">{k}</div>
                    <div
                      className={`font-semibold ${
                        stage > 0 ? 'text-emerald-300' : stage < 0 ? 'text-rose-300' : 'text-white'
                      }`}
                    >
                      {effective}
                    </div>
                    {stage !== 0 && (
                      <div className={`text-[9px] leading-tight ${stage > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {pct > 0 ? `+${pct}%` : `${pct}%`}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Digivolve Up */}
            <div>
              <div className="flex items-center gap-1.5 text-sm font-display font-semibold text-white mb-1.5">
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
                Digivolve Forward
              </div>
              {sp.evolutions.length === 0 ? (
                <p className="text-xs text-slate-400 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                  Peak evolution reached. Degenerate to raise Aptitude and unlock even higher stat scaling.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {sp.evolutions.map((rule) => {
                    const target = SPECIES[rule.targetId];
                    if (!target) return null;
                    const { unlocked, scanPct } = getEvolutionUnlockStatus(mon.speciesId, rule.targetId, meta);
                    const clampedScanPct = Math.max(0, Math.min(100, scanPct));
                    const { eligible } = checkEvolutionEligible(mon, rule, bag);
                    const canDigivolve = unlocked && eligible;
                    const attr = ATTRIBUTE_STYLE[target.attribute];
                    const reqItems: { label: string; met: boolean }[] = [
                      { label: `Lv.${rule.minLevel}`, met: mon.level >= rule.minLevel },
                    ];
                    if (rule.minAptitude) {
                      reqItems.push({ label: `Apt ${rule.minAptitude}`, met: mon.aptitude >= rule.minAptitude });
                    }
                    if (rule.requiredStat) {
                      const val = stats[rule.requiredStat.stat];
                      reqItems.push({
                        label: `${rule.requiredStat.stat.toUpperCase()} ${rule.requiredStat.value}`,
                        met: val >= rule.requiredStat.value,
                      });
                    }
                    if (rule.requiresItem) {
                      const owned = bag[rule.requiresItem] ?? 0;
                      const label = EVO_KEY_LABELS[rule.requiresItem];
                      reqItems.push({
                        label: owned > 0 ? `${label} (×${owned})` : label,
                        met: owned > 0,
                      });
                    }
                    return (
                      <div
                        key={`${rule.targetId}_${rule.minLevel}_${rule.requiresItem ?? 'std'}`}
                        className={`relative overflow-hidden flex items-center gap-2 p-2 rounded-lg border transition-colors ${
                          canDigivolve
                            ? 'bg-emerald-500/10 border-emerald-500/60'
                            : unlocked
                            ? 'bg-[#070B12] border-[#228DB8] opacity-85'
                            : 'bg-[#070B12] border-slate-700/90'
                        }`}
                      >
                        {!unlocked && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 z-0"
                          >
                            <div
                              className={`h-full bg-gradient-to-r from-slate-600/65 via-slate-500/55 to-slate-400/45 transition-[width] duration-300 ${
                                clampedScanPct > 0 && clampedScanPct < 100
                                  ? 'border-r-2 border-slate-300/70'
                                  : ''
                              }`}
                              style={{ width: `${clampedScanPct}%` }}
                            />
                          </div>
                        )}
                        <div className={`relative z-10 shrink-0 ${!unlocked ? 'opacity-65 grayscale' : ''}`}>
                          <DigimonSprite
                            speciesId={target.id}
                            size={60}
                            silhouette={!meta.seenSpecies.includes(target.id) && !canDigivolve}
                            variantTier={mon.variantTier}
                            spriteMode={meta.settings.spriteMode}
                            mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                            customSprites={customSprites}
                            eager
                          />
                        </div>
                        <div className="relative z-10 flex-1 min-w-0">
                          <div
                            className={`font-display text-sm font-bold truncate flex items-center gap-1 min-w-0 ${
                              unlocked ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                            <span className="truncate">{target.name}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {target.stage} · <span style={{ color: attr.color }}>{attr.label}</span> ·{' '}
                            <span style={{ color: ELEMENT_COLOR[target.element] }}>{target.element}</span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-mono-nums leading-tight">
                            <span className="text-slate-400">Req:</span>
                            {reqItems.map((req, idx) => (
                              <React.Fragment key={req.label}>
                                {idx > 0 && <span aria-hidden="true" className="text-slate-600">·</span>}
                                <span
                                  className={
                                    !unlocked
                                      ? req.met
                                        ? 'text-slate-300'
                                        : 'text-slate-400'
                                      : req.met
                                      ? 'text-emerald-300'
                                      : 'text-amber-300'
                                  }
                                >
                                  {req.label}
                                </span>
                              </React.Fragment>
                            ))}
                          </div>
                          {canDigivolve && (
                            <button
                              onClick={() => onDigivolve(rule)}
                              className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition-colors whitespace-nowrap"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              {rule.requiresItem ? `Digivolve (uses ${EVO_KEY_LABELS[rule.requiresItem]})` : 'Digivolve'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Degenerate Down */}
            <div>
              <div className="flex items-center gap-1.5 text-sm font-display font-semibold text-white mb-0.5">
                <ArrowDownRight className="w-4 h-4 text-sky-400" />
                Degenerate (Boost Aptitude)
              </div>
              <p className="text-xs text-slate-400 mb-1.5">
                Returns to an earlier stage at Lv.{Math.max(5, Math.floor(mon.level * 0.55))} while permanently granting <span className="text-sky-300 font-semibold">+14 Aptitude</span>, <span className="text-amber-300 font-semibold">+10% Talent Bonus</span>, and keeping learned moves.
              </p>
              {sp.degenerateTo.length === 0 ? (
                <p className="text-xs text-slate-400 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                  No earlier stage available for Degenerate.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {sp.degenerateTo.map((targetId) => {
                    const target = SPECIES[targetId];
                    if (!target) return null;
                    const attr = ATTRIBUTE_STYLE[target.attribute];
                    return (
                      <div
                        key={targetId}
                        className="flex items-center gap-2 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]"
                      >
                        <DigimonSprite
                          speciesId={target.id}
                          size={56}
                          variantTier={mon.variantTier}
                          spriteMode={meta.settings.spriteMode}
                          mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                          customSprites={customSprites}
                          eager
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-display text-sm font-bold text-white truncate">
                            {target.name}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {target.stage} · <span style={{ color: attr.color }}>{attr.label}</span> ·{' '}
                            <span style={{ color: ELEMENT_COLOR[target.element] }}>{target.element}</span>
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono-nums leading-tight mt-0.5">
                            New Apt {Math.min(99, mon.aptitude + 14)}
                          </div>
                          <button
                            onClick={() => onDegenerate(targetId)}
                            className="mt-1.5 px-2.5 py-1 rounded-md bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400 transition-colors whitespace-nowrap"
                          >
                            Degenerate
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-3 space-y-2.5">
            <div>
              <div className="text-xs text-slate-400 mb-1">1. Pick Active Move Slot to Replace</div>
              <div className="grid grid-cols-2 gap-1.5">
                {mon.moves.map((slot, i) => {
                  const baseMove = MOVES[slot.moveId];
                  if (!baseMove) return null;
                  const m = getEffectiveMove(baseMove, slot.corruption);
                  const isCorrupted = Boolean(m.corruption);
                  const displayPower =
                    m.category !== 'status'
                      ? m.damageMult !== 1
                        ? Math.max(1, Math.round(m.power * m.damageMult))
                        : m.power
                      : 0;
                  return (
                    <button
                      key={`${slot.moveId}_${i}`}
                      onClick={() => setSelectedMoveSlot(i)}
                      title={
                        m.corruption
                          ? `${m.name} [${m.corruption.name}]: ${m.corruption.description}`
                          : m.description
                      }
                      className={`px-2 py-1.5 rounded-lg border-2 text-left transition-colors leading-tight ${
                        isCorrupted
                          ? selectedMoveSlot === i
                            ? 'move-corrupted ring-1 ring-amber-400/80'
                            : 'move-corrupted'
                          : selectedMoveSlot === i
                          ? 'bg-[#FF7A1A]/15 border-amber-400'
                          : 'bg-[#070B12] border-[#228DB8] hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <MoveCategoryIcon move={m} />
                        <span
                          className={`font-display text-sm font-semibold truncate ${
                            isCorrupted ? 'move-corrupted-text' : 'text-white'
                          }`}
                        >
                          {m.name}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-nums text-slate-400 truncate">
                        <span style={{ color: ELEMENT_COLOR[m.element] }}>{m.element}</span>
                        {` · Pwr ${displayPower ? `${displayPower}${m.hitCount > 1 ? ` ×${m.hitCount}` : ''}` : '—'} · SP ${m.spCost}`}
                      </div>
                      {m.corruption && (
                        <div className="text-[10px] font-mono-nums text-purple-300 truncate mt-0.5">
                          {m.corruption.name} · {m.corruption.shortTag}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <span className="text-xs text-slate-400">2. Choose Move From Memory Pool</span>
                {mon.moves[selectedMoveSlot]?.corruption && (
                  <span className="text-[11px] font-mono-nums text-purple-300">
                    Replacing this slot removes its corruption
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {mon.learnedMoveIds.map((moveId) => {
                  const m = MOVES[moveId];
                  if (!m) return null;
                  const alreadyEquipped = mon.moves.some((s) => s.moveId === moveId);
                  return (
                    <button
                      key={moveId}
                      type="button"
                      aria-disabled={alreadyEquipped}
                      onClick={() => {
                        if (!alreadyEquipped) onReplaceMove(selectedMoveSlot, moveId);
                      }}
                      className={`px-2 py-1 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-left transition-colors leading-tight ${
                        alreadyEquipped
                          ? 'opacity-45 cursor-not-allowed'
                          : 'hover:border-cyan-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 min-w-0">
                          <MoveCategoryIcon move={m} />
                          <span className="font-display text-sm font-semibold text-white truncate">{m.name}</span>
                        </span>
                        <span className="text-[11px] font-mono-nums text-slate-300 shrink-0">SP {m.spCost}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        <span style={{ color: ELEMENT_COLOR[m.element] }}>{m.element}</span> · Pwr {m.power || '—'} · Acc {m.accuracy}%
                      </div>
                      <div className="text-[11px] text-slate-300">{m.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
