import React from 'react';
import { Compass, Egg, KeyRound, Sparkles, X } from 'lucide-react';
import { groupHeldCores, HELD_CORE_INFO, SCAN_DISC_INFO, VOUCHER_LABELS } from '../data/items';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR } from '../data/moves';
import { SPECIES } from '../data/species';
import { calculateTeamLuck, getEvoItemHints } from '../engine/battleEngine';
import { CustomSpriteOverride } from '../engine/storage';
import { MetaSave, RunState, ScanDiscTier, VoucherTier } from '../types/game';
import { DigimonSprite } from './DigimonSprite';
import { ItemTypeIcon } from './ItemTypeIcon';

interface KeyItemsModalProps {
  run: RunState;
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onClose: () => void;
}

const EVO_KEYS: {
  id: 'sun_crest' | 'moon_crest' | 'holy_ring' | 'dark_core' | 'digi_egg_miracle';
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

export const KeyItemsModal: React.FC<KeyItemsModalProps> = ({
  run,
  meta,
  customSprites,
  onClose,
}) => {
  const teamLuck = calculateTeamLuck(run.party, run.luckBonus);
  const ownedEvoCount = EVO_KEYS.reduce((sum, k) => sum + (run.bag[k.id] > 0 ? 1 : 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl bg-[#0D1626] border-2 border-[#228DB8] shadow-2xl">
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b-2 border-[#228DB8] sticky top-0 bg-[#0D1626] z-10">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-white">Key Items &amp; Equipment</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close key items"
            className="p-1.5 rounded-lg border-2 border-[#228DB8] text-slate-300 hover:text-white hover:border-cyan-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 space-y-3">
          {/* Run Upgrades */}
          <section>
            <div className="flex items-center gap-1.5 text-sm font-display font-semibold text-white mb-1.5">
              <Compass className="w-4 h-4 text-sky-400" />
              Run Upgrades
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-xs">
              <div className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 min-w-0 font-semibold text-white">
                    <ItemTypeIcon category="upgrade" itemId="zone_map" className="w-3 h-3 shrink-0" />
                    <span className="truncate">Zone Map</span>
                  </span>
                  <span className={`font-mono-nums shrink-0 ${run.hasZoneMap ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {run.hasZoneMap ? 'Owned' : 'No'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Pick biome every 10 waves.</p>
              </div>
              <div className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 min-w-0 font-semibold text-white">
                    <ItemTypeIcon category="upgrade" itemId="luck_boost" className="w-3 h-3 shrink-0" />
                    <span className="truncate">Shiny Scan</span>
                  </span>
                  <span className="font-mono-nums text-sky-300 shrink-0">+{run.luckBonus}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Team Luck +{teamLuck}.</p>
              </div>
              <div className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 min-w-0 font-semibold text-white">
                    <ItemTypeIcon category="upgrade" itemId="exp_share" className="w-3 h-3 shrink-0" />
                    <span className="truncate">EXP Share</span>
                  </span>
                  <span className="font-mono-nums text-emerald-300 shrink-0">
                    {Math.min(100, 60 + (run.expShareCount ?? 0) * 10)}%
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Bench share ({run.expShareCount ?? 0}/4).</p>
              </div>
              <div className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 min-w-0 font-semibold text-white">
                    <ItemTypeIcon category="upgrade" itemId="exp_all" className="w-3 h-3 shrink-0" />
                    <span className="truncate">EXP All</span>
                  </span>
                  <span className="font-mono-nums text-amber-300 shrink-0">+{(run.expAllCount ?? 0) * 20}%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Team EXP ({run.expAllCount ?? 0}×).</p>
              </div>
              <div className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 min-w-0 font-semibold text-white">
                    <ItemTypeIcon category="egg" className="w-3 h-3 shrink-0" />
                    <span className="truncate">Eggs</span>
                  </span>
                  <span className="font-mono-nums text-amber-300 shrink-0">{meta.eggs.length}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">Hatch after waves.</p>
              </div>
            </div>
          </section>

          {/* Evolution Key Items */}
          <section>
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center gap-1.5 text-sm font-display font-semibold text-white">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Evolution Keys
              </span>
              <span className="text-xs font-mono-nums text-slate-400">{ownedEvoCount}/{EVO_KEYS.length} types held</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
              {EVO_KEYS.map((key) => {
                const count = run.bag[key.id];
                const hints = getEvoItemHints(key.id, run.party) ?? [];
                const top = hints[0];
                const extra = hints.length > 1 ? hints.length - 1 : 0;
                const fullTitle = hints.length > 0
                  ? hints
                      .map((h) =>
                        h.status === 'ready'
                          ? `Ready: ${h.monName} → ${h.targetName}`
                          : h.status === 'direct'
                          ? `${h.monName} → ${h.targetName} (needs ${h.missingReasons.join(', ')})`
                          : `Later: ${h.monName} → ${h.viaName} → ${h.targetName}`
                      )
                      .join('\n')
                  : undefined;
                return (
                  <div
                    key={key.id}
                    className={`p-2 rounded-lg border text-xs ${
                      count > 0
                        ? 'bg-[#070B12] border-amber-400/50'
                        : 'bg-[#070B12]/50 border-[#228DB8] opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 font-semibold min-w-0" style={{ color: count > 0 ? key.color : '#94a3b8' }}>
                        <ItemTypeIcon category="evo" color={count > 0 ? key.color : '#64748b'} className="w-3 h-3 shrink-0" />
                        <span className="truncate">{key.name}</span>
                      </span>
                      <span className="font-mono-nums text-slate-200">×{count}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{key.desc}</p>
                    <p
                      title={fullTitle}
                      className={`text-[10px] font-mono-nums mt-0.5 leading-snug truncate ${
                        !top
                          ? 'text-slate-500'
                          : top.status === 'ready'
                          ? 'text-emerald-300 font-semibold'
                          : top.status === 'direct'
                          ? 'text-cyan-300'
                          : 'text-violet-300'
                      }`}
                    >
                      {!top
                        ? 'No match in party'
                        : top.status === 'ready'
                        ? `Ready: ${top.monName} → ${top.targetName}${extra > 0 ? ` (+${extra})` : ''}`
                        : top.status === 'direct'
                        ? `${top.monName} → ${top.targetName} (${top.missingReasons.join(', ')})${extra > 0 ? ` (+${extra})` : ''}`
                        : `Later (${top.monName} line): ${top.viaName} → ${top.targetName} (Lv.${top.minLevel})${extra > 0 ? ` (+${extra})` : ''}`}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Equipped Held Cores by Party Member */}
          <section>
            <div className="text-sm font-display font-semibold text-white mb-1.5">
              Party Held Cores
            </div>
            <div className="space-y-1.5">
              {run.party.map((mon) => {
                const sp = SPECIES[mon.speciesId] ?? SPECIES.agumon;
                const attr = ATTRIBUTE_STYLE[sp.attribute];
                return (
                  <div
                    key={mon.uid}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <DigimonSprite
                        speciesId={mon.speciesId}
                        size={36}
                        variantTier={mon.variantTier}
                        spriteMode={meta.settings.spriteMode}
                        mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                        customSprites={customSprites}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {sp.name} <span className="font-mono-nums text-slate-400 font-normal">Lv.{mon.level}</span>
                        </div>
                        <div className="text-[10px]">
                          <span style={{ color: attr.color }}>{attr.label}</span>
                          <span className="text-slate-500"> · </span>
                          <span style={{ color: ELEMENT_COLOR[sp.element] }}>{sp.element}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] text-slate-300">
                      {mon.heldCores.length === 0 ? (
                        <span className="text-slate-500">No cores equipped</span>
                      ) : (
                        groupHeldCores(mon.heldCores).map(({ id, count }) => (
                          <span key={id} title={HELD_CORE_INFO[id].description} className="inline-flex items-center gap-1">
                            <ItemTypeIcon category="core" className="w-3 h-3 shrink-0" />
                            <span className="text-amber-300 font-semibold">{HELD_CORE_INFO[id].name}</span>
                            <span className="text-slate-500">
                              ({count > 1 ? `${HELD_CORE_INFO[id].short}×${count}` : HELD_CORE_INFO[id].short})
                            </span>
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Vouchers & Scan Discs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <section className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
              <div className="flex items-center gap-1.5 text-xs font-display font-semibold text-white mb-1">
                <ItemTypeIcon category="voucher" className="w-3.5 h-3.5 shrink-0" />
                Digi-Egg Vouchers
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs font-mono-nums">
                {(['common', 'plus', 'premium', 'gold'] as VoucherTier[]).map((tier) => (
                  <div key={tier} className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 min-w-0" style={{ color: VOUCHER_LABELS[tier].color }}>
                      <ItemTypeIcon category="voucher" color={VOUCHER_LABELS[tier].color} className="w-3 h-3 shrink-0" />
                      <span className="truncate">{VOUCHER_LABELS[tier].name.replace('Voucher ', '')}</span>
                    </span>
                    <span className="text-white">×{meta.vouchers[tier]}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8]">
              <div className="flex items-center gap-1.5 text-xs font-display font-semibold text-white mb-1">
                <ItemTypeIcon category="disc" className="w-3.5 h-3.5 shrink-0" />
                Scan Discs
              </div>
              <div className="grid grid-cols-2 gap-1 text-xs font-mono-nums">
                {(['basic_disc', 'data_disc', 'digi_disc', 'master_disc'] as ScanDiscTier[]).map((tier) => (
                  <div key={tier} className="flex items-center justify-between gap-1">
                    <span className="inline-flex items-center gap-1 min-w-0" style={{ color: SCAN_DISC_INFO[tier].color }}>
                      <ItemTypeIcon category="disc" color={SCAN_DISC_INFO[tier].color} className="w-3 h-3 shrink-0" />
                      <span className="truncate">{SCAN_DISC_INFO[tier].name}</span>
                    </span>
                    <span className="text-white">×{run.bag[tier]}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
