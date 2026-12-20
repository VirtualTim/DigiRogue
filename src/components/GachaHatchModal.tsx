import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Egg, FastForward, Sparkles, X } from 'lucide-react';
import { MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { playSfx } from '../engine/audio';
import { CustomSpriteOverride } from '../engine/storage';
import { EggRarity, HatchResult, SpriteSourceMode } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

interface GachaHatchModalProps {
  results: HatchResult[];
  spriteMode: SpriteSourceMode;
  mirrorBaseUrl: string;
  customSprites: Record<string, CustomSpriteOverride>;
  onClose: () => void;
}

const RARITY_RANK: Record<EggRarity, number> = {
  common: 0,
  rare: 1,
  epic: 2,
  legendary: 3,
};

const RARITY_STYLE: Record<
  EggRarity,
  { color: string; glow: string; border: string; crackMs: number; label: string }
> = {
  common: {
    color: '#cbd5e1',
    glow: 'rgba(148, 163, 184, 0.3)',
    border: '#475569',
    crackMs: 500,
    label: 'COMMON',
  },
  rare: {
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.5)',
    border: '#0284c7',
    crackMs: 850,
    label: 'RARE',
  },
  epic: {
    color: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.58)',
    border: '#9333ea',
    crackMs: 1250,
    label: 'EPIC',
  },
  legendary: {
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.72)',
    border: '#f59e0b',
    crackMs: 1700,
    label: 'LEGENDARY',
  },
};

function isSpotlightHatch(res: HatchResult): boolean {
  return (
    res.rarity === 'epic' ||
    res.rarity === 'legendary' ||
    res.variantTier > 0 ||
    res.unlockedNew ||
    Boolean(res.eggMoveUnlocked)
  );
}

const SPARKLE_OFFSETS = [
  { left: '20%', top: '62%', delay: '0s', size: 6 },
  { left: '78%', top: '58%', delay: '0.32s', size: 7 },
  { left: '34%', top: '72%', delay: '0.64s', size: 5 },
  { left: '66%', top: '70%', delay: '0.9s', size: 6 },
  { left: '50%', top: '66%', delay: '0.18s', size: 8 },
  { left: '14%', top: '44%', delay: '0.52s', size: 5 },
  { left: '84%', top: '40%', delay: '0.78s', size: 5 },
];

type HatchPhase = 'shaking' | 'revealed';

export const GachaHatchModal: React.FC<GachaHatchModalProps> = ({
  results,
  spriteMode,
  mirrorBaseUrl,
  customSprites,
  onClose,
}) => {
  // Build drama from lowest to highest rarity / special hatches
  const ordered = useMemo(() => {
    return [...results].sort((a, b) => {
      const rankDiff = RARITY_RANK[a.rarity] - RARITY_RANK[b.rarity];
      if (rankDiff !== 0) return rankDiff;
      const specA = (a.unlockedNew ? 2 : 0) + (a.variantTier > 0 ? 3 : 0) + (a.eggMoveUnlocked ? 1 : 0);
      const specB = (b.unlockedNew ? 2 : 0) + (b.variantTier > 0 ? 3 : 0) + (b.eggMoveUnlocked ? 1 : 0);
      return specA - specB;
    });
  }, [results]);

  const [showSummary, setShowSummary] = useState(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<HatchPhase>('shaking');
  const [flashKey, setFlashKey] = useState(0);
  const [flashColor, setFlashColor] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const current = ordered[index];
  const currentSpecies = current ? SPECIES[current.speciesId] : undefined;
  const currentStyle = current ? RARITY_STYLE[current.rarity] : RARITY_STYLE.common;
  const currentSpotlight = current ? isSpotlightHatch(current) : false;

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const revealNow = (res: HatchResult) => {
    clearTimer();
    setPhase('revealed');
    const st = RARITY_STYLE[res.rarity];
    if (res.rarity === 'legendary') {
      setFlashColor('#fbbf24');
      setFlashKey((k) => k + 1);
      playSfx('hatch_legendary');
    } else if (res.rarity === 'epic') {
      setFlashColor('#c084fc');
      setFlashKey((k) => k + 1);
      playSfx('hatch_epic');
    } else if (res.rarity === 'rare' || res.variantTier > 0 || res.eggMoveUnlocked) {
      setFlashColor(res.variantTier > 0 ? '#fbbf24' : st.color);
      setFlashKey((k) => k + 1);
      playSfx('hatch_rare');
    } else {
      playSfx('hatch');
    }
  };

  const advance = () => {
    clearTimer();
    if (index + 1 >= ordered.length) {
      setShowSummary(true);
      return;
    }
    setPhase('shaking');
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    if (showSummary || !current) return;

    if (phase === 'shaking') {
      playSfx('egg_crack');
      timerRef.current = window.setTimeout(() => {
        revealNow(current);
      }, currentStyle.crackMs);
    } else if (phase === 'revealed' && !currentSpotlight && ordered.length > 1) {
      // Auto-advance ordinary non-spotlight hatches smoothly when opening multiple eggs
      timerRef.current = window.setTimeout(() => {
        advance();
      }, 950);
    }

    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, phase, showSummary]);

  if (showSummary) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/75 backdrop-blur-sm">
        <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-[#0D1626] border-2 border-[#228DB8] p-3">
          <div className="flex items-center justify-between mb-2 shrink-0">
            <h3 className="font-display text-lg font-bold text-amber-400">
              Digi-Eggs Hatched ({ordered.length})
            </h3>
            <button onClick={onClose} className="p-1 text-slate-300 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 min-h-0 flex-1 overflow-y-auto pr-1">
            {ordered.map((res) => {
              const sp = SPECIES[res.speciesId];
              if (!sp) return null;
              const st = RARITY_STYLE[res.rarity];
              return (
                <div
                  key={res.eggId}
                  className="flex items-center gap-2 p-2 rounded-lg bg-[#070B12] border"
                  style={{
                    borderColor: res.rarity === 'common' ? '#228DB8' : st.border,
                    boxShadow: res.rarity === 'legendary' || res.rarity === 'epic' ? `inset 0 0 18px ${st.glow}33` : 'none',
                  }}
                >
                  <DigimonSprite
                    speciesId={sp.id}
                    size={52}
                    variantTier={res.variantTier}
                    spriteMode={spriteMode}
                    mirrorBaseUrl={mirrorBaseUrl}
                    customSprites={customSprites}
                  />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white truncate">{sp.name}</div>
                    <div className="text-[11px] font-mono-nums" style={{ color: st.color }}>
                      {st.label} · <span className="text-slate-300">+{res.candyGained} Data</span>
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
            onClick={onClose}
            className="mt-2.5 w-full py-2 rounded-lg bg-[#FF7A1A] text-slate-950 text-sm font-semibold hover:bg-[#FF9442] transition-colors shrink-0"
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  if (!current || !currentSpecies) return null;

  const isHigh = current.rarity === 'epic' || current.rarity === 'legendary';
  const showRays = (phase === 'revealed' && (isHigh || current.variantTier > 0)) || (phase === 'shaking' && isHigh);
  const accentColor = current.variantTier > 0 && phase === 'revealed' ? '#fbbf24' : currentStyle.color;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070D]/92 backdrop-blur-md overflow-hidden">
      {flashColor && (
        <div
          key={flashKey}
          className="pointer-events-none fixed inset-0 z-[60] anim-screen-flash"
          style={{
            background: `radial-gradient(circle at center, ${flashColor}dd 0%, ${flashColor}44 48%, transparent 80%)`,
          }}
        />
      )}

      <div
        className="relative z-10 w-full max-w-md rounded-2xl bg-[#0A1220] border p-6 text-center overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.8)]"
        style={{
          borderColor: currentStyle.border,
          boxShadow: `0 0 42px ${currentStyle.glow}`,
        }}
      >
        {/* Top bar */}
        <div className="relative z-20 flex items-center justify-between gap-2 text-xs font-mono-nums mb-4">
          <span className="text-slate-300">
            Hatching {index + 1} / {ordered.length}
          </span>
          {ordered.length > 1 && (
            <button
              onClick={() => {
                clearTimer();
                setShowSummary(true);
              }}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-amber-400 transition-colors whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" />
              Skip to Summary
            </button>
          )}
        </div>

        {/* Stage */}
        <div
          onClick={() => {
            if (phase === 'shaking') revealNow(current);
            else advance();
          }}
          className="relative h-56 flex items-center justify-center cursor-pointer select-none"
        >
          {showRays && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 w-[420px] h-[420px] anim-ray-spin opacity-35"
              style={{
                background: `conic-gradient(from 0deg, transparent 0deg 20deg, ${accentColor} 28deg 44deg, transparent 52deg 92deg, ${accentColor} 100deg 116deg, transparent 124deg 164deg, ${accentColor} 172deg 188deg, transparent 196deg 236deg, ${accentColor} 244deg 260deg, transparent 268deg 308deg, ${accentColor} 316deg 332deg, transparent 340deg 360deg)`,
              }}
            />
          )}

          {/* Soft glow behind egg / Digimon */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-44 rounded-full blur-3xl opacity-50"
            style={{ backgroundColor: accentColor }}
          />

          {phase === 'shaking' ? (
            <div className="relative z-10 flex flex-col items-center">
              <div className={isHigh ? 'anim-egg-shake-hard' : 'anim-egg-shake-soft'}>
                <div className="relative">
                  <Egg
                    className="w-28 h-28 drop-shadow-[0_8px_22px_rgba(0,0,0,0.7)]"
                    style={{ color: currentStyle.color }}
                  />
                  {/* Crack fissure lines */}
                  <svg
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 w-28 h-28"
                  >
                    <path
                      d={
                        current.rarity === 'legendary'
                          ? 'M50 18 L43 34 L56 44 L44 62 L58 76 M43 34 L28 42 M56 44 L72 38 M44 62 L28 66'
                          : current.rarity === 'epic'
                          ? 'M50 20 L44 38 L56 50 L46 68 M56 50 L70 46'
                          : 'M48 26 L43 44 L55 54'
                      }
                      stroke="#ffffff"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                      opacity="0.92"
                    />
                  </svg>
                </div>
              </div>
              <div
                className="mt-4 font-display text-sm font-bold tracking-widest uppercase"
                style={{ color: currentStyle.color }}
              >
                {currentStyle.label} EGG
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Tap to crack</div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center">
              {/* Shockwave rings */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-28 h-28 rounded-full border-[3px] anim-hatch-burst"
                style={{ borderColor: accentColor }}
              />
              {(isHigh || current.variantTier > 0) && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-2 border-white anim-hatch-burst-delayed"
                />
              )}

              {/* Rising sparkle particles on spotlight reveals */}
              {currentSpotlight &&
                SPARKLE_OFFSETS.map((sp, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className="pointer-events-none absolute rounded-full anim-sparkle-float"
                    style={{
                      left: sp.left,
                      top: sp.top,
                      width: sp.size,
                      height: sp.size,
                      backgroundColor: i % 2 === 0 ? accentColor : '#ffffff',
                      animationDelay: sp.delay,
                    }}
                  />
                ))}

              <div className="anim-reveal-pop">
                <DigimonSprite
                  speciesId={currentSpecies.id}
                  size={136}
                  variantTier={current.variantTier}
                  spriteMode={spriteMode}
                  mirrorBaseUrl={mirrorBaseUrl}
                  customSprites={customSprites}
                />
              </div>
            </div>
          )}
        </div>

        {/* Details readout */}
        <div className="relative z-20 min-h-[84px] flex flex-col items-center justify-start mt-1">
          {phase === 'revealed' ? (
            <>
              <div
                className="text-[11px] font-mono-nums uppercase tracking-widest font-semibold"
                style={{ color: currentStyle.color }}
              >
                {currentStyle.label} · +{current.candyGained} Data
              </div>
              <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                {currentSpecies.name}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs font-semibold">
                {current.unlockedNew && (
                  <span className="text-emerald-400">NEW STARTER UNLOCKED</span>
                )}
                {current.variantTier > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    VARIANT TIER {current.variantTier}
                  </span>
                )}
                {current.eggMoveUnlocked && (
                  <span className="text-sky-300">
                    EGG MOVE: {MOVES[current.eggMoveUnlocked]?.name ?? current.eggMoveUnlocked}
                  </span>
                )}
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-400 mt-4">
              {current.rarity === 'legendary'
                ? 'Massive digital energy surging...'
                : current.rarity === 'epic'
                ? 'Strong aura radiating inside!'
                : 'Something is stirring...'}
            </div>
          )}
        </div>

        {/* Action button */}
        <button
          onClick={() => {
            if (phase === 'shaking') revealNow(current);
            else advance();
          }}
          className="relative z-20 mt-4 w-full py-2.5 rounded-lg bg-[#FF7A1A] text-slate-950 text-sm font-semibold hover:bg-[#FF9442] transition-colors"
        >
          {phase === 'shaking'
            ? 'Crack Egg'
            : index + 1 >= ordered.length
            ? ordered.length === 1
              ? 'Continue'
              : 'View Summary'
            : 'Next Hatch'}
        </button>
      </div>
    </div>
  );
};
