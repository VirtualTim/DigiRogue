import React, { useState } from 'react';
import { ArrowLeft, Egg, Sparkles, X } from 'lucide-react';
import { VOUCHER_LABELS } from '../data/items';
import { MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { applyEggHatch, rollEgg } from '../engine/battleEngine';
import { playSfx } from '../engine/audio';
import { CustomSpriteOverride } from '../engine/storage';
import { EggRarity, GachaMachine, HatchResult, MetaSave, VoucherTier } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

interface GachaViewProps {
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onUpdateMeta: (meta: MetaSave) => void;
  onBack: () => void;
}

const MACHINES: { id: GachaMachine; name: string; desc: string; accent: string }[] = [
  { id: 'move_up', name: 'Move UP', desc: 'Boosted odds for rare Egg Moves.', accent: '#38bdf8' },
  { id: 'apex_up', name: 'Apex UP', desc: '3× Legendary Mega & Boss rate.', accent: '#f43f5e' },
  { id: 'variant_up', name: 'Variant UP', desc: '4× Color Variant odds for Team Luck.', accent: '#f59e0b' },
];

const RARITY_COLOR: Record<EggRarity, string> = {
  common: '#cbd5e1',
  rare: '#38bdf8',
  epic: '#c084fc',
  legendary: '#f59e0b',
};

export const GachaView: React.FC<GachaViewProps> = ({ meta, customSprites, onUpdateMeta, onBack }) => {
  const [machine, setMachine] = useState<GachaMachine>('variant_up');
  const [lastPulled, setLastPulled] = useState<{ rarity: EggRarity; count: number } | null>(null);
  const [hatchModal, setHatchModal] = useState<HatchResult[] | null>(null);

  const pullEggs = (tier: VoucherTier) => {
    const count = VOUCHER_LABELS[tier].eggs;
    if (meta.vouchers[tier] <= 0) return;

    let nextMeta: MetaSave = {
      ...meta,
      vouchers: { ...meta.vouchers, [tier]: meta.vouchers[tier] - 1 },
      eggs: [...meta.eggs],
    };

    let bestRarity: EggRarity = 'common';
    const order: EggRarity[] = ['common', 'rare', 'epic', 'legendary'];

    for (let i = 0; i < count; i++) {
      const forcedMin: EggRarity | undefined =
        tier === 'gold' && i === count - 1
          ? 'epic'
          : tier === 'premium' && i === count - 1
          ? 'rare'
          : undefined;
      const { egg, nextPity } = rollEgg(machine, nextMeta, forcedMin);
      nextMeta.gachaPity = nextPity;
      nextMeta.eggs.push(egg);
      if (order.indexOf(egg.rarity) > order.indexOf(bestRarity)) {
        bestRarity = egg.rarity;
      }
    }

    playSfx('confirm');
    onUpdateMeta(nextMeta);
    setLastPulled({ rarity: bestRarity, count });
  };

  const quickHatchReady = () => {
    const ready = meta.eggs.filter((e) => e.wavesRemaining <= 0);
    if (ready.length === 0) return;
    let cur = { ...meta, eggs: meta.eggs.filter((e) => e.wavesRemaining > 0) };
    const results: HatchResult[] = [];
    for (const egg of ready) {
      const res = applyEggHatch(egg, cur);
      cur = res.meta;
      results.push(res.result);
    }
    playSfx('hatch');
    onUpdateMeta(cur);
    setHatchModal(results);
  };

  const readyCount = meta.eggs.filter((e) => e.wavesRemaining <= 0).length;

  return (
    <div className="min-h-screen bg-[#0E1726] text-slate-100 flex flex-col">
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#2D3F5E] bg-[#182438]">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2D3F5E] text-xs font-medium text-slate-200 hover:border-amber-400 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            Digi-Egg Gacha
          </h1>
        </div>
        <div className="text-xs font-mono-nums text-slate-300">
          Legendary Pity: <span className="text-amber-400">{meta.gachaPity}/30</span>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto p-6 space-y-6">
        {/* Machine Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MACHINES.map((m) => {
            const active = machine === m.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                  playSfx('cursor');
                  setMachine(m.id);
                }}
                className={`p-5 rounded-xl border text-left transition-colors ${
                  active
                    ? 'bg-[#1f2e47] border-amber-400'
                    : 'bg-[#182438] border-[#2D3F5E] hover:border-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-bold" style={{ color: active ? '#fbbf24' : m.accent }}>
                    {m.name}
                  </span>
                  <Egg className="w-5 h-5" style={{ color: m.accent }} />
                </div>
                <p className="mt-2 text-xs text-slate-300">{m.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Voucher Pull Controls */}
        <section className="p-6 rounded-xl bg-[#182438] border border-[#2D3F5E]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-bold text-white">Spend Vouchers on {MACHINES.find((m) => m.id === machine)?.name}</h2>
            {lastPulled && (
              <span className="text-xs font-mono-nums" style={{ color: RARITY_COLOR[lastPulled.rarity] }}>
                Added {lastPulled.count} egg(s) · Best: {lastPulled.rarity.toUpperCase()}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(['common', 'plus', 'premium', 'gold'] as VoucherTier[]).map((tier) => {
              const info = VOUCHER_LABELS[tier];
              const count = meta.vouchers[tier];
              return (
                <div
                  key={tier}
                  className="p-4 rounded-lg bg-[#0E1726] border border-[#2D3F5E] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="font-display text-sm font-bold" style={{ color: info.color }}>
                      {info.name}
                    </div>
                    <div className="text-xs text-slate-400 font-mono-nums mt-0.5">
                      {info.eggs} Egg{info.eggs > 1 ? 's' : ''} · Owned: {count}
                    </div>
                  </div>
                  <button
                    disabled={count <= 0}
                    onClick={() => pullEggs(tier)}
                    className="w-full py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                  >
                    Pull {info.eggs}×
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Incubator */}
        <section className="p-6 rounded-xl bg-[#182438] border border-[#2D3F5E]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Incubator ({meta.eggs.length})</h2>
              <p className="text-xs text-slate-400">
                Eggs progress automatically by 1 wave after each battle victory in Classic or Endless.
              </p>
            </div>
            {readyCount > 0 && (
              <button
                onClick={quickHatchReady}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-semibold hover:bg-emerald-400 transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Hatch Ready ({readyCount})
              </button>
            )}
          </div>

          {meta.eggs.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              No Digi-Eggs incubating yet. Use a Voucher above to roll eggs!
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {meta.eggs.map((egg) => {
                const progress = Math.max(0, Math.min(100, ((egg.wavesTotal - egg.wavesRemaining) / egg.wavesTotal) * 100));
                const color = RARITY_COLOR[egg.rarity];
                return (
                  <div
                    key={egg.id}
                    className="p-4 rounded-lg bg-[#0E1726] border border-[#2D3F5E] flex flex-col items-center gap-2"
                  >
                    <Egg
                      className={`w-10 h-10 ${egg.wavesRemaining <= 0 ? 'anim-egg-wobble' : ''}`}
                      style={{ color }}
                    />
                    <div className="text-xs font-semibold capitalize" style={{ color }}>
                      {egg.rarity} Egg
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182438] overflow-hidden">
                      <div className="h-full transition-all" style={{ width: `${progress}%`, backgroundColor: color }} />
                    </div>
                    <div className="text-[11px] font-mono-nums text-slate-400">
                      {egg.wavesRemaining <= 0 ? 'Ready to Hatch' : `${egg.wavesRemaining} waves left`}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Hatch Reveal Modal */}
      {hatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-xl bg-[#182438] border border-[#2D3F5E] p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-lg font-bold text-amber-400">Digi-Eggs Hatched</h3>
              <button onClick={() => setHatchModal(null)} className="p-1 text-slate-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[68vh] overflow-y-auto">
              {hatchModal.map((res) => {
                const sp = SPECIES[res.speciesId];
                if (!sp) return null;
                return (
                  <div
                    key={res.eggId}
                    className="flex items-center gap-2 p-2 rounded-lg bg-[#0E1726] border border-[#2D3F5E]"
                  >
                    <DigimonSprite
                      speciesId={sp.id}
                      size={52}
                      variantTier={res.variantTier}
                      spriteMode={meta.settings.spriteMode}
                      mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                      customSprites={customSprites}
                    />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white truncate">{sp.name}</div>
                      <div className="text-[11px] text-slate-300 font-mono-nums">
                        {res.rarity.toUpperCase()} · +{res.candyGained} Data
                      </div>
                      {res.unlockedNew && (
                        <div className="text-[11px] text-emerald-400">New Starter Unlocked</div>
                      )}
                      {res.variantTier > 0 && (
                        <div className="text-[11px] text-amber-300">Variant Tier {res.variantTier}</div>
                      )}
                      {res.eggMoveUnlocked && (
                        <div className="text-[11px] text-sky-300">
                          Egg Move: {MOVES[res.eggMoveUnlocked]?.name ?? res.eggMoveUnlocked}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => setHatchModal(null)}
              className="mt-2.5 w-full py-2 rounded-lg bg-amber-500 text-slate-950 text-sm font-semibold hover:bg-amber-400 transition-colors"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
