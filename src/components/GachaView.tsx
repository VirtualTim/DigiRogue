import React, { useState } from 'react';
import { ArrowLeft, Egg, Sparkles } from 'lucide-react';
import { BOSS_EGG_STYLE, EGG_RARITY_ORDER, EGG_RARITY_STYLE } from '../data/gacha';
import { VOUCHER_LABELS, VOUCHER_TIER_ORDER } from '../data/items';
import { applyEggHatch, rollEgg } from '../engine/battleEngine';
import { playSfx } from '../engine/audio';
import { CustomSpriteOverride } from '../engine/storage';
import { EggRarity, EggRecord, GachaMachine, HatchResult, MetaSave, SpeciesId, VoucherTier } from '../types/game';
import { GachaHatchModal } from './GachaHatchModal';
import { GachaPullModal } from './GachaPullModal';

interface GachaViewProps {
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onUpdateMeta: (meta: MetaSave) => void;
  onSpeciesUnlocked?: (speciesId: SpeciesId) => void;
  onBack: () => void;
}

const MACHINES: { id: GachaMachine; name: string; desc: string; accent: string }[] = [
  { id: 'move_up', name: 'Move UP', desc: 'Boosted odds for rare Egg Moves.', accent: '#38bdf8' },
  { id: 'apex_up', name: 'Apex UP', desc: '3× Legendary Mega & Boss rate.', accent: '#f43f5e' },
  { id: 'variant_up', name: 'Variant UP', desc: '4× Color Variant odds for Team Luck.', accent: '#f59e0b' },
];

export const GachaView: React.FC<GachaViewProps> = ({ meta, customSprites, onUpdateMeta, onSpeciesUnlocked, onBack }) => {
  const [machine, setMachine] = useState<GachaMachine>('variant_up');
  const [lastPulled, setLastPulled] = useState<{ rarity: EggRarity; count: number; isBoss?: boolean } | null>(null);
  const [pullReveal, setPullReveal] = useState<{ eggs: EggRecord[]; machineName: string } | null>(null);
  const [hatchModal, setHatchModal] = useState<HatchResult[] | null>(null);

  const pullEggs = (tier: VoucherTier) => {
    const owned = meta.vouchers[tier];
    if (owned <= 0) return;
    const perVoucher = VOUCHER_LABELS[tier].eggs;
    const vouchersToSpend = owned >= 10 ? 10 : 1;
    const count = perVoucher * vouchersToSpend;

    let nextMeta: MetaSave = {
      ...meta,
      vouchers: { ...meta.vouchers, [tier]: owned - vouchersToSpend },
      eggs: [...meta.eggs],
    };

    const pulled: EggRecord[] = [];
    let bestRarity: EggRarity = 'common';

    for (let v = 0; v < vouchersToSpend; v++) {
      for (let i = 0; i < perVoucher; i++) {
        const forcedMin: EggRarity | undefined =
          tier === 'gold' && i === perVoucher - 1
            ? 'epic'
            : tier === 'premium' && i === perVoucher - 1
            ? 'rare'
            : undefined;
        const { egg, nextPity } = rollEgg(machine, nextMeta, forcedMin, tier === 'boss');
        nextMeta.gachaPity = nextPity;
        nextMeta.eggs.push(egg);
        pulled.push(egg);
        if (EGG_RARITY_ORDER.indexOf(egg.rarity) > EGG_RARITY_ORDER.indexOf(bestRarity)) {
          bestRarity = egg.rarity;
        }
      }
    }

    const baseMachineName = MACHINES.find((m) => m.id === machine)?.name ?? 'Digi-Egg Gacha';
    playSfx('confirm');
    onUpdateMeta(nextMeta);
    setLastPulled({ rarity: bestRarity, count, isBoss: tier === 'boss' });
    setPullReveal({
      eggs: pulled,
      machineName: tier === 'boss' ? `${baseMachineName} · Final Boss` : baseMachineName,
    });
  };

  const quickHatchReady = () => {
    const ready = meta.eggs.filter((e) => e.wavesRemaining <= 0);
    if (ready.length === 0) return;
    let cur = { ...meta, eggs: meta.eggs.filter((e) => e.wavesRemaining > 0) };
    const results: HatchResult[] = [];
    for (const egg of ready) {
      const prevScan = cur.scanProgress[egg.speciesId] ?? 0;
      const res = applyEggHatch(egg, cur);
      cur = res.meta;
      results.push(res.result);
      if (res.result.unlockedNew && prevScan < 100) {
        onSpeciesUnlocked?.(egg.speciesId);
      }
    }
    onUpdateMeta(cur);
    setHatchModal(results);
  };

  const readyCount = meta.eggs.filter((e) => e.wavesRemaining <= 0).length;

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col">
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#228DB8] bg-[#0D1626]">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap"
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
                    ? 'bg-[#13233A] border-amber-400'
                    : 'bg-[#0D1626] border-[#228DB8] hover:border-slate-500'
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
        <section className="p-6 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-lg font-bold text-white">Spend Vouchers on {MACHINES.find((m) => m.id === machine)?.name}</h2>
            {lastPulled && (
              <span
                className="text-xs font-mono-nums"
                style={{ color: lastPulled.isBoss ? BOSS_EGG_STYLE.color : EGG_RARITY_STYLE[lastPulled.rarity].color }}
              >
                Added {lastPulled.count} egg(s) · Best: {lastPulled.isBoss ? BOSS_EGG_STYLE.label : lastPulled.rarity.toUpperCase()}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {VOUCHER_TIER_ORDER.map((tier) => {
              const info = VOUCHER_LABELS[tier];
              const isBossTier = tier === 'boss';
              const count = meta.vouchers[tier];
              const vouchersToSpend = count >= 10 ? 10 : 1;
              const pullCount = info.eggs * vouchersToSpend;
              return (
                <div
                  key={tier}
                  className={`p-4 rounded-lg bg-[#070B12] border-2 flex flex-col justify-between gap-3 ${
                    isBossTier && count > 0 ? 'border-rose-500' : isBossTier ? 'border-rose-900/80' : 'border-[#228DB8]'
                  }`}
                >
                  <div>
                    <div className="font-display text-sm font-bold" style={{ color: info.color }}>
                      {info.name}
                    </div>
                    <div className="text-xs text-slate-400 font-mono-nums mt-0.5">
                      {isBossTier
                        ? `${info.eggs} Boss Egg · Owned: ${count}`
                        : `${info.eggs} Egg${info.eggs > 1 ? 's' : ''} · Owned: ${count}`}
                    </div>
                  </div>
                  <div className="space-y-1">
                    {vouchersToSpend > 1 && (
                      <div className="text-[11px] text-amber-300 font-mono-nums text-center">
                        Uses {vouchersToSpend} vouchers
                      </div>
                    )}
                    <button
                      disabled={count <= 0}
                      onClick={() => pullEggs(tier)}
                      className={`w-full py-2 rounded-lg text-xs font-semibold disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap ${
                        isBossTier
                          ? 'bg-rose-500 text-slate-950 hover:bg-rose-400'
                          : 'bg-[#FF7A1A] text-slate-950 hover:bg-[#FF9442]'
                      }`}
                    >
                      Pull {pullCount}×
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Incubator */}
        <section className="p-6 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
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
                const color = egg.isBossEgg ? BOSS_EGG_STYLE.color : EGG_RARITY_STYLE[egg.rarity].color;
                return (
                  <div
                    key={egg.id}
                    className={`p-4 rounded-lg bg-[#070B12] border-2 flex flex-col items-center gap-2 ${
                      egg.isBossEgg ? 'border-rose-500/80' : 'border-[#228DB8]'
                    }`}
                  >
                    <Egg
                      className={`w-10 h-10 ${egg.wavesRemaining <= 0 ? 'anim-egg-wobble' : ''}`}
                      style={{ color }}
                    />
                    <div className="text-xs font-semibold capitalize" style={{ color }}>
                      {egg.isBossEgg ? 'Boss Egg' : `${egg.rarity} Egg`}
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#0D1626] overflow-hidden">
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

      {/* Animated Pull Reveal Modal */}
      {pullReveal && (
        <GachaPullModal
          eggs={pullReveal.eggs}
          machineName={pullReveal.machineName}
          onClose={() => setPullReveal(null)}
        />
      )}

      {/* Rarity-Scaled Hatch Reveal Modal */}
      {hatchModal && (
        <GachaHatchModal
          results={hatchModal}
          spriteMode={meta.settings.spriteMode}
          mirrorBaseUrl={meta.settings.mirrorBaseUrl}
          customSprites={customSprites}
          onClose={() => setHatchModal(null)}
        />
      )}
    </div>
  );
};
