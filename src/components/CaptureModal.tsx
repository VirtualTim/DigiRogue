import React, { useEffect, useState } from 'react';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR } from '../data/moves';
import { SPECIES } from '../data/species';
import { CustomSpriteOverride } from '../engine/storage';
import { CapturedInfo, DigimonInstance, MetaSave } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

interface CaptureModalProps {
  newlyCaptured: CapturedInfo;
  party: DigimonInstance[];
  activeIdx: number;
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onSwapCaptured: (replaceIdx: number) => void;
  onDismissCaptured: () => void;
}

export const CaptureModal: React.FC<CaptureModalProps> = ({
  newlyCaptured,
  party,
  activeIdx,
  meta,
  customSprites,
  onSwapCaptured,
  onDismissCaptured,
}) => {
  const [swapMode, setSwapMode] = useState(false);

  useEffect(() => {
    setSwapMode(false);
  }, [newlyCaptured]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (swapMode) setSwapMode(false);
        else onDismissCaptured();
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        (newlyCaptured.joinedParty || !newlyCaptured.capturedMon)
      ) {
        e.preventDefault();
        onDismissCaptured();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [newlyCaptured, swapMode, onDismissCaptured]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-2 bg-black/80 backdrop-blur-sm">
      <div
        className={`w-full rounded-xl bg-[#0D1626] border border-amber-400/70 p-3 text-center shadow-[0_0_48px_rgba(245,158,11,0.28)] anim-capture-pop max-h-[92vh] flex flex-col overflow-hidden ${
          swapMode ? 'max-w-xl' : 'max-w-sm'
        }`}
      >
        {swapMode && newlyCaptured.capturedMon ? (
          <>
            <div className="text-[11px] font-mono-nums uppercase tracking-widest text-amber-300 shrink-0">
              Party Full (6/6) · Choose Replacement
            </div>
            <h3 className="font-display text-lg font-bold text-white leading-tight mt-0.5 shrink-0">
              Swap in {newlyCaptured.name}
              {newlyCaptured.variantTier > 0 && (
                <span className="ml-1.5 text-amber-300 text-sm">★{newlyCaptured.variantTier}</span>
              )}
            </h3>
            <p className="text-[11px] text-slate-300 mb-2 shrink-0">
              Lv.{newlyCaptured.level} · {newlyCaptured.stage} · {ATTRIBUTE_STYLE[newlyCaptured.attribute].label} · {newlyCaptured.element}. Any held cores move to {newlyCaptured.name}.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 min-h-0 flex-1 overflow-y-auto pr-1 text-left">
              {party.map((mon, idx) => {
                const mSp = SPECIES[mon.speciesId] ?? SPECIES.agumon;
                const mAttr = ATTRIBUTE_STYLE[mSp.attribute];
                return (
                  <button
                    key={mon.uid}
                    onClick={() => onSwapCaptured(idx)}
                    className="flex items-center gap-2 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] hover:border-cyan-300 transition-colors text-left"
                  >
                    <DigimonSprite
                      speciesId={mon.speciesId}
                      size={44}
                      variantTier={mon.variantTier}
                      spriteMode={meta.settings.spriteMode}
                      mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                      customSprites={customSprites}
                    />
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="font-display text-sm font-bold text-white truncate">
                          {mSp.name}
                          {mon.variantTier > 0 && (
                            <span className="ml-1 text-amber-300 font-mono-nums text-[11px]">★{mon.variantTier}</span>
                          )}
                        </span>
                        {idx === activeIdx && (
                          <span className="text-[10px] font-mono-nums text-emerald-300 shrink-0">Active</span>
                        )}
                      </div>
                      <div className="text-[10px] font-mono-nums text-slate-300 truncate">
                        Lv.{mon.level} · {mSp.stage} · <span style={{ color: mAttr.color }}>{mAttr.label}</span>
                      </div>
                      <div className="text-[10px] font-mono-nums text-slate-400 truncate">
                        HP {mon.hp}/{mon.maxHp} · SP {mon.sp}/{mon.maxSp}
                      </div>
                      {mon.heldCores.length > 0 && (
                        <div className="text-[10px] font-mono-nums text-amber-200/90 truncate">
                          Cores ×{mon.heldCores.length} (transfers)
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center gap-2 shrink-0">
              <button
                onClick={() => setSwapMode(false)}
                className="flex-1 py-2 rounded-lg border-2 border-[#228DB8] text-slate-200 text-xs font-semibold hover:border-cyan-300 hover:text-white transition-colors"
              >
                Back
              </button>
              <button
                onClick={onDismissCaptured}
                className="flex-1 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-slate-200 text-xs font-semibold hover:border-slate-400 hover:text-white transition-colors"
              >
                Keep Current Party
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="text-[11px] font-mono-nums uppercase tracking-widest" style={{ color: newlyCaptured.discColor }}>
              {newlyCaptured.discName} · Scan Complete
            </div>
            <h3 className="font-display text-2xl font-bold text-white leading-tight mt-0.5">
              {newlyCaptured.name}
              {newlyCaptured.variantTier > 0 && (
                <span className="ml-1.5 text-amber-300 text-base">★{newlyCaptured.variantTier}</span>
              )}
            </h3>
            <div className="text-[11px] font-mono-nums text-slate-300">
              Lv.{newlyCaptured.level} · {newlyCaptured.stage} ·{' '}
              <span style={{ color: ATTRIBUTE_STYLE[newlyCaptured.attribute].color }}>
                {ATTRIBUTE_STYLE[newlyCaptured.attribute].label}
              </span>{' '}
              · <span style={{ color: ELEMENT_COLOR[newlyCaptured.element] }}>{newlyCaptured.element}</span>
            </div>

            {/* Animated spotlight & scan rings */}
            <div className="relative h-36 flex items-center justify-center my-2">
              <div
                className="absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-2 anim-capture-ring pointer-events-none"
                style={{ borderColor: newlyCaptured.discColor }}
              />
              <div
                className="absolute left-1/2 top-1/2 w-24 h-24 rounded-full border border-amber-300 anim-capture-ring-delayed pointer-events-none"
              />
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full blur-2xl opacity-35 pointer-events-none"
                style={{ backgroundColor: newlyCaptured.discColor }}
              />
              <DigimonSprite
                speciesId={newlyCaptured.speciesId}
                size={112}
                variantTier={newlyCaptured.variantTier}
                spriteMode={meta.settings.spriteMode}
                mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                customSprites={customSprites}
              />
            </div>

            <div className="text-xs font-semibold text-emerald-300">
              {newlyCaptured.joinedParty
                ? `${newlyCaptured.name} joined your party!`
                : 'Party full (6/6) — swap it in or keep your party.'}
            </div>

            {(newlyCaptured.newStarterUnlocked || newlyCaptured.newVariantUnlocked) && (
              <div className="mt-1.5 flex items-center justify-center gap-2 text-[11px] font-mono-nums">
                {newlyCaptured.newStarterUnlocked && (
                  <span className="text-amber-300 font-semibold">New Starter Unlocked</span>
                )}
                {newlyCaptured.newStarterUnlocked && newlyCaptured.newVariantUnlocked && (
                  <span className="text-slate-500">·</span>
                )}
                {newlyCaptured.newVariantUnlocked && (
                  <span className="text-sky-300 font-semibold">
                    Variant ★{newlyCaptured.variantTier} Unlocked
                  </span>
                )}
              </div>
            )}

            {/* Scan progress jump */}
            <div className="mt-2.5 p-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-left">
              <div className="flex items-center justify-between text-[10px] font-mono-nums text-slate-300 mb-1">
                <span>Scan Data</span>
                <span className="text-emerald-300">
                  {newlyCaptured.scanPctBefore}% → {newlyCaptured.scanPctAfter}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#0D1626] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, newlyCaptured.scanPctAfter)}%` }}
                />
              </div>
            </div>

            {!newlyCaptured.joinedParty && newlyCaptured.capturedMon ? (
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  onClick={() => setSwapMode(true)}
                  className="flex-1 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 font-display font-bold text-sm hover:bg-[#FF9442] transition-colors"
                >
                  Swap into Party
                </button>
                <button
                  onClick={onDismissCaptured}
                  className="flex-1 py-2 rounded-lg border-2 border-[#228DB8] bg-[#070B12] text-slate-200 font-semibold text-xs hover:border-slate-400 hover:text-white transition-colors"
                >
                  Keep Party
                </button>
              </div>
            ) : (
              <button
                onClick={onDismissCaptured}
                className="mt-2.5 w-full py-2 rounded-lg bg-[#FF7A1A] text-slate-950 font-display font-bold text-sm hover:bg-[#FF9442] transition-colors"
              >
                Continue
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};
