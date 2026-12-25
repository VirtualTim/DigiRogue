import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, Egg, Lock, Play, Sparkles, Trash2 } from 'lucide-react';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR, MOVES } from '../data/moves';
import { SPECIES, STAGE_ORDER, STARTER_CANDIDATES } from '../data/species';
import { getCostReductionCandyThreshold, getEffectiveCost } from '../engine/battleEngine';
import { CustomSpriteOverride } from '../engine/storage';
import { Attribute, DIGIMON_STAGES, GameMode, MetaSave, Stage, VariantTier } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

export interface SelectedStarterConfig {
  speciesId: string;
  variantTier: VariantTier;
  selectedEggMove?: string;
}

interface StarterSelectViewProps {
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onBack: () => void;
  onStartRun: (squad: SelectedStarterConfig[], mode: GameMode) => void;
}

const BUDGET_LIMIT = 10;

export const StarterSelectView: React.FC<StarterSelectViewProps> = ({
  meta,
  customSprites,
  onBack,
  onStartRun,
}) => {
  const [stageFilter, setStageFilter] = useState<'ALL' | Stage>(DIGIMON_STAGES.IN_TRAINING);
  const [attrFilter, setAttrFilter] = useState<'ALL' | Attribute>('ALL');
  const [showLocked, setShowLocked] = useState(false);
  const [mode, setMode] = useState<GameMode>('classic');
  const defaultStarterId =
    (meta.unlockedStarters.includes('koromon') && SPECIES.koromon ? 'koromon' : undefined) ??
    meta.unlockedStarters.find((id) => Boolean(SPECIES[id])) ??
    STARTER_CANDIDATES[0]?.id ??
    'koromon';
  const getHighestUnlockedVariant = (speciesId: string): VariantTier => {
    const unlocked = meta.unlockedVariants[speciesId] ?? [];
    if (unlocked.length === 0) return 0;
    return Math.max(0, ...unlocked) as VariantTier;
  };
  const [focusedId, setFocusedId] = useState<string>(defaultStarterId);
  const [squad, setSquad] = useState<SelectedStarterConfig[]>([]);

  const candidates = useMemo(() => {
    return STARTER_CANDIDATES.filter((sp) => {
      if (!showLocked && !meta.unlockedStarters.includes(sp.id)) return false;
      if (stageFilter !== 'ALL' && sp.stage !== stageFilter) return false;
      if (attrFilter !== 'ALL' && sp.attribute !== attrFilter) return false;
      return true;
    }).sort((a, b) => {
      const aUnlocked = meta.unlockedStarters.includes(a.id) ? 0 : 1;
      const bUnlocked = meta.unlockedStarters.includes(b.id) ? 0 : 1;
      if (aUnlocked !== bUnlocked) return aUnlocked - bUnlocked;
      return getEffectiveCost(a, meta) - getEffectiveCost(b, meta) || a.name.localeCompare(b.name);
    });
  }, [stageFilter, attrFilter, showLocked, meta]);

  const usedCost = squad.reduce((sum, entry) => {
    const sp = SPECIES[entry.speciesId];
    return sum + (sp ? getEffectiveCost(sp, meta) : 0);
  }, 0);

  const focusedSpecies = SPECIES[focusedId] ?? SPECIES[defaultStarterId] ?? STARTER_CANDIDATES[0];
  const focusedUnlocked = meta.unlockedStarters.includes(focusedSpecies.id);
  const focusedInSquad = squad.find((s) => s.speciesId === focusedSpecies.id);
  const focusedEggMoves = meta.unlockedEggMoves[focusedSpecies.id] ?? [];
  const focusedVariants: VariantTier[] = Array.from(
    new Set<VariantTier>([0, ...(meta.unlockedVariants[focusedSpecies.id] ?? [])])
  ).sort((a, b) => a - b);
  const teamLuck = squad.reduce((acc, s) => acc + s.variantTier, 0);

  const toggleStarter = (speciesId: string) => {
    setFocusedId(speciesId);
    const sp = SPECIES[speciesId];
    if (!sp || !meta.unlockedStarters.includes(speciesId)) return;

    const existing = squad.find((s) => s.speciesId === speciesId);
    if (existing) {
      setSquad(squad.filter((s) => s.speciesId !== speciesId));
      return;
    }
    const cost = getEffectiveCost(sp, meta);
    if (squad.length >= 6 || usedCost + cost > BUDGET_LIMIT) return;
    setSquad([...squad, { speciesId, variantTier: getHighestUnlockedVariant(speciesId) }]);
  };

  const updateSquadEntry = (speciesId: string, patch: Partial<SelectedStarterConfig>) => {
    setSquad(squad.map((s) => (s.speciesId === speciesId ? { ...s, ...patch } : s)));
  };

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col">
      {/* Top header */}
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#228DB8] bg-[#0D1626]">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Title
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap truncate">
            Select Starter Squad
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono-nums shrink-0">
          <span className={usedCost > BUDGET_LIMIT ? 'text-rose-400' : 'text-amber-400'}>
            Budget {usedCost}/{BUDGET_LIMIT}
          </span>
          <span className="text-slate-400 hidden sm:inline">Party {squad.length}/6</span>
          <span className="text-sky-300 hidden md:inline">Luck +{teamLuck}</span>
        </div>
      </header>

      <div className="flex-1 max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 p-6">
        {/* Left: Filter bar + starter grid */}
        <section className="flex flex-col gap-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 bg-[#0D1626] border-2 border-[#228DB8] rounded-lg max-w-full overflow-x-auto">
              {(['ALL', ...STAGE_ORDER] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStageFilter(st)}
                  className={`px-[7px] sm:px-[11px] py-[4.5px] sm:py-[6.5px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    stageFilter === st
                      ? 'bg-[#FF7A1A] text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0D1626] border-2 border-[#228DB8] rounded-lg">
                {(['ALL', 'Vaccine', 'Data', 'Virus', 'Free'] as const).map((at) => (
                  <button
                    key={at}
                    onClick={() => setAttrFilter(at)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      attrFilter === at
                        ? 'bg-[#228DB8] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {at === 'ALL' ? 'All' : at}
                  </button>
                ))}
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-2 bg-[#0D1626] border-2 border-[#228DB8] hover:border-cyan-300/70 rounded-lg text-xs font-medium text-slate-200 cursor-pointer select-none whitespace-nowrap shrink-0 transition-colors">
                <input
                  type="checkbox"
                  checked={showLocked}
                  onChange={(e) => setShowLocked(e.target.checked)}
                  className="w-3.5 h-3.5 rounded accent-[#FF7A1A] cursor-pointer"
                />
                Show locked
              </label>
            </div>
          </div>

          {candidates.length === 0 ? (
            <div className="p-8 rounded-lg bg-[#0D1626] border-2 border-[#228DB8] text-center text-sm text-slate-400">
              No unlocked starters match these filters.
            </div>
          ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
            {candidates.map((sp) => {
              const unlocked = meta.unlockedStarters.includes(sp.id);
              const cost = getEffectiveCost(sp, meta);
              const squadEntry = squad.find((s) => s.speciesId === sp.id);
              const selected = Boolean(squadEntry);
              const isFocused = focusedId === sp.id;
              const cannotAfford = !selected && (usedCost + cost > BUDGET_LIMIT || squad.length >= 6);
              const attr = ATTRIBUTE_STYLE[sp.attribute];
              const scanPct = meta.scanProgress[sp.id] ?? 0;
              const unlockedEggMoves = meta.unlockedEggMoves[sp.id] ?? [];
              const unlockedVariants = meta.unlockedVariants[sp.id] ?? [];
              const highestVariant = unlockedVariants.length > 0 ? Math.max(...unlockedVariants) : 0;

              return (
                <button
                  key={sp.id}
                  onClick={() => toggleStarter(sp.id)}
                  onMouseEnter={() => setFocusedId(sp.id)}
                  className={`relative flex flex-col items-center p-3 rounded-lg border text-left transition-colors ${
                    selected
                      ? 'bg-[#FF7A1A]/15 border-amber-400'
                      : isFocused
                      ? 'bg-[#13233A] border-slate-400'
                      : 'bg-[#0D1626] border-[#228DB8] hover:border-slate-500'
                  } ${!unlocked ? 'opacity-65' : cannotAfford ? 'opacity-70' : ''}`}
                >
                  <div className="w-full flex items-center justify-between gap-1 text-[11px] font-mono-nums text-slate-300 mb-1">
                    <span>Cost {cost}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {unlocked && unlockedEggMoves.length > 0 && (
                        <span
                          title={`${unlockedEggMoves.length}/${sp.eggMoves.length} Egg Move${unlockedEggMoves.length > 1 ? 's' : ''} unlocked`}
                          className="inline-flex items-center text-sky-400"
                        >
                          <Egg className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {unlocked && highestVariant > 0 && (
                        <span
                          title={`Variant Tier ${highestVariant} unlocked`}
                          className="inline-flex items-center text-amber-300"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </span>
                      )}
                      {selected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                      {!unlocked && <span className="text-slate-400">{Math.min(99, scanPct)}%</span>}
                    </div>
                  </div>
                  <DigimonSprite
                    speciesId={sp.id}
                    size={68}
                    silhouette={!unlocked}
                    variantTier={squadEntry?.variantTier ?? 0}
                    anim="idle"
                    spriteMode={meta.settings.spriteMode}
                    mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                    customSprites={customSprites}
                  />
                  <span className="mt-2 font-display text-sm font-semibold text-white truncate max-w-full">
                    {unlocked ? sp.name : 'Unknown'}
                  </span>
                  <div className="mt-0.5 text-[11px] text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
                    <span style={{ color: attr.color }}>{attr.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sp.element}</span>
                  </div>
                </button>
              );
            })}
          </div>
          )}
        </section>

        {/* Right: Inspector + Active Squad */}
        <aside className="flex flex-col gap-4">
          {/* Focused Species Inspector */}
          <div className="p-5 rounded-lg bg-[#0D1626] border-2 border-[#228DB8]">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-24 h-24 rounded-lg bg-[#070B12] border-2 border-[#228DB8] flex items-center justify-center">
                <DigimonSprite
                  speciesId={focusedSpecies.id}
                  size={84}
                  silhouette={!focusedUnlocked}
                  variantTier={focusedInSquad?.variantTier ?? 0}
                  spriteMode={meta.settings.spriteMode}
                  mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                  customSprites={customSprites}
                />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold text-white truncate">
                  {focusedUnlocked ? focusedSpecies.name : 'Undiscovered'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {focusedSpecies.stage} ·{' '}
                  <span style={{ color: ATTRIBUTE_STYLE[focusedSpecies.attribute].color }}>
                    {focusedSpecies.attribute}
                  </span>{' '}
                  ·{' '}
                  <span style={{ color: ELEMENT_COLOR[focusedSpecies.element] }}>
                    {focusedSpecies.element}
                  </span>
                </p>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  {focusedUnlocked
                    ? focusedSpecies.lore
                    : 'Defeat or scan this Digimon in the wild or hatch Digi-Eggs to unlock it.'}
                </p>
                {focusedUnlocked && (() => {
                  const effectiveCost = getEffectiveCost(focusedSpecies, meta);
                  const reductions = meta.costReductions[focusedSpecies.id] ?? 0;
                  const candy = meta.starterCandy[focusedSpecies.id] ?? 0;
                  const nextThreshold = getCostReductionCandyThreshold(reductions);
                  const isMinCost = effectiveCost <= 1;
                  return (
                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono-nums">
                      <span className={effectiveCost > BUDGET_LIMIT ? 'text-rose-400' : 'text-amber-300'}>
                        Cost {effectiveCost}
                        {reductions > 0 && ` (-${reductions})`}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      {isMinCost ? (
                        <span className="text-emerald-400">Min Cost</span>
                      ) : (
                        <span className="text-slate-400">
                          Data {candy}/{nextThreshold} to reduce
                        </span>
                      )}
                      {effectiveCost > BUDGET_LIMIT && (
                        <span className="text-rose-400">· Exceeds budget ({BUDGET_LIMIT})</span>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            {focusedUnlocked && (
              <>
                <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t-2 border-[#228DB8] font-mono-nums text-xs">
                  {Object.entries(focusedSpecies.baseStats).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between text-slate-300">
                      <span className="text-slate-400 uppercase">{k}</span>
                      <span className="text-white font-semibold">{v}</span>
                    </div>
                  ))}
                </div>

                {/* Evolution Preview */}
                {focusedSpecies.evolutions.length > 0 && (
                  <div className="mt-4 pt-3 border-t-2 border-[#228DB8]">
                    <div className="text-xs text-slate-400 mb-1.5">Digivolution Branches</div>
                    <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-slate-200">
                      {focusedSpecies.evolutions.map((evo) => (
                        <span key={`${evo.targetId}_${evo.minLevel}`}>
                          {SPECIES[evo.targetId]?.name ?? evo.targetId} (Lv.{evo.minLevel})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Color Variants & Egg Moves (always visible; interactive when in squad) */}
                <div className="mt-4 pt-3 border-t-2 border-[#228DB8] space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="inline-flex items-center gap-1.5 text-slate-400">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        Color Variants (Luck)
                      </span>
                      <span className="font-mono-nums text-[11px] text-amber-300">
                        {Math.max(0, focusedVariants.length - 1)}/3
                      </span>
                    </div>
                    {focusedInSquad && focusedVariants.length > 1 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {focusedVariants.map((vt) => (
                          <button
                            key={vt}
                            onClick={() => updateSquadEntry(focusedSpecies.id, { variantTier: vt })}
                            className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap ${
                              focusedInSquad.variantTier === vt
                                ? 'bg-[#FF7A1A] text-slate-950 border-amber-400'
                                : 'bg-[#070B12] text-slate-300 border-[#228DB8] hover:border-cyan-300/60'
                            }`}
                          >
                            {vt === 0 ? 'Normal' : `Tier ${vt}`}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-nums">
                        {([1, 2, 3] as VariantTier[]).map((vt) => {
                          const has = focusedVariants.includes(vt);
                          return (
                            <span
                              key={vt}
                              className={`inline-flex items-center gap-1 ${
                                has ? 'text-amber-300' : 'text-slate-500'
                              }`}
                            >
                              {has ? (
                                <Sparkles className="w-3 h-3" />
                              ) : (
                                <Lock className="w-3 h-3" />
                              )}
                              Tier {vt}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {focusedSpecies.eggMoves.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="inline-flex items-center gap-1.5 text-slate-400">
                          <Egg className="w-3.5 h-3.5 text-sky-400" />
                          Egg Moves
                        </span>
                        <span className="font-mono-nums text-[11px] text-sky-300">
                          {focusedEggMoves.length}/{focusedSpecies.eggMoves.length}
                        </span>
                      </div>
                      {focusedInSquad && focusedEggMoves.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              onClick={() => updateSquadEntry(focusedSpecies.id, { selectedEggMove: undefined })}
                              className={`px-2.5 py-1 text-xs rounded border whitespace-nowrap ${
                                !focusedInSquad.selectedEggMove
                                  ? 'bg-[#FF7A1A] text-slate-950 border-amber-400'
                                  : 'bg-[#070B12] text-slate-300 border-[#228DB8]'
                              }`}
                            >
                              Default
                            </button>
                            {focusedEggMoves.map((mid) => (
                              <button
                                key={mid}
                                onClick={() => updateSquadEntry(focusedSpecies.id, { selectedEggMove: mid })}
                                className={`px-2.5 py-1 text-xs rounded border whitespace-nowrap ${
                                  focusedInSquad.selectedEggMove === mid
                                    ? 'bg-[#FF7A1A] text-slate-950 border-amber-400'
                                    : 'bg-[#070B12] text-slate-300 border-[#228DB8] hover:border-sky-400/60'
                                }`}
                              >
                                {MOVES[mid]?.name ?? mid}
                              </button>
                            ))}
                          </div>
                          {focusedSpecies.eggMoves.some((mid) => !focusedEggMoves.includes(mid)) && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                              {focusedSpecies.eggMoves
                                .filter((mid) => !focusedEggMoves.includes(mid))
                                .map((mid) => (
                                  <span key={mid} className="inline-flex items-center gap-1">
                                    <Lock className="w-3 h-3" />
                                    {MOVES[mid]?.name ?? mid}
                                  </span>
                                ))}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          {focusedSpecies.eggMoves.map((mid) => {
                            const has = focusedEggMoves.includes(mid);
                            return (
                              <span
                                key={mid}
                                className={`inline-flex items-center gap-1 ${
                                  has ? 'text-sky-300 font-medium' : 'text-slate-500'
                                }`}
                              >
                                {has ? <Egg className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                                {MOVES[mid]?.name ?? mid}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Squad summary & Mode launch */}
          <div className="p-5 rounded-lg bg-[#0D1626] border-2 border-[#228DB8] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-white">Selected Squad</span>
              <span className="text-xs font-mono-nums text-amber-400">
                {usedCost} / {BUDGET_LIMIT} pts
              </span>
            </div>

            {squad.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Choose at least one unlocked Digimon to begin your run.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {squad.map((entry) => {
                  const sp = SPECIES[entry.speciesId];
                  if (!sp) return null;
                  return (
                    <div
                      key={entry.speciesId}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]"
                    >
                      <button
                        onClick={() => setFocusedId(entry.speciesId)}
                        className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                      >
                        <DigimonSprite
                          speciesId={entry.speciesId}
                          size={34}
                          variantTier={entry.variantTier}
                          spriteMode={meta.settings.spriteMode}
                          mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                          customSprites={customSprites}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">{sp.name}</div>
                          <div className="text-[11px] text-slate-400 font-mono-nums truncate">
                            Cost {getEffectiveCost(sp, meta)} · {sp.attribute}
                            {entry.variantTier > 0 && (
                              <span className="text-amber-300"> · T{entry.variantTier}</span>
                            )}
                            {entry.selectedEggMove && (
                              <span className="text-sky-300">
                                {' '}
                                · {MOVES[entry.selectedEggMove]?.name ?? entry.selectedEggMove}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={() => toggleStarter(entry.speciesId)}
                        aria-label={`Remove ${sp.name}`}
                        className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Mode selector */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#070B12] border-2 border-[#228DB8] rounded-lg">
              <button
                onClick={() => setMode('classic')}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'classic' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Classic (100 Waves)
              </button>
              <button
                onClick={() => setMode('endless')}
                className={`py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'endless' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Endless
              </button>
            </div>

            <button
              disabled={squad.length === 0 || usedCost > BUDGET_LIMIT}
              onClick={() => onStartRun(squad, mode)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-[#FF7A1A] text-slate-950 font-semibold text-sm hover:bg-[#FF9442] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Run
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
