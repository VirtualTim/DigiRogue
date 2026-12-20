import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR, MOVES } from '../data/moves';
import { SPECIES } from '../data/species';
import { CustomSpriteOverride } from '../engine/storage';
import { EvoRevealInfo, SpriteSourceMode, StatBlock } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

interface EvoRevealModalProps {
  info: EvoRevealInfo;
  spriteMode: SpriteSourceMode;
  mirrorBaseUrl: string;
  customSprites: Record<string, CustomSpriteOverride>;
  onClose: () => void;
}

const STAT_ROWS: { key: keyof StatBlock; label: string }[] = [
  { key: 'hp', label: 'HP' },
  { key: 'atk', label: 'ATK' },
  { key: 'def', label: 'DEF' },
  { key: 'int', label: 'INT' },
  { key: 'res', label: 'RES' },
  { key: 'spd', label: 'SPD' },
];

const SPARKLES = [
  { left: '16%', top: '64%', delay: '0s', size: 6 },
  { left: '84%', top: '58%', delay: '0.28s', size: 7 },
  { left: '28%', top: '74%', delay: '0.56s', size: 5 },
  { left: '72%', top: '72%', delay: '0.84s', size: 6 },
  { left: '50%', top: '66%', delay: '0.16s', size: 8 },
  { left: '14%', top: '42%', delay: '0.45s', size: 5 },
  { left: '86%', top: '38%', delay: '0.72s', size: 5 },
];

export const EvoRevealModal: React.FC<EvoRevealModalProps> = ({
  info,
  spriteMode,
  mirrorBaseUrl,
  customSprites,
  onClose,
}) => {
  const [phase, setPhase] = useState<'charging' | 'revealed'>('charging');
  const [flashKey, setFlashKey] = useState(0);
  const timerRef = useRef<number | null>(null);

  const isDegen = info.kind === 'degenerate';
  const fromSp = SPECIES[info.fromSpeciesId] ?? SPECIES.agumon;
  const toSp = SPECIES[info.toSpeciesId] ?? SPECIES.agumon;
  const accent = isDegen ? '#38bdf8' : '#34d399';
  const glow = isDegen ? 'rgba(56, 189, 248, 0.5)' : 'rgba(52, 211, 153, 0.52)';
  const flashColor = isDegen ? '#7dd3fc' : '#fde68a';

  useEffect(() => {
    setPhase('charging');
    timerRef.current = window.setTimeout(() => {
      setPhase('revealed');
      setFlashKey((k) => k + 1);
    }, 900);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [info]);

  const skipToReveal = () => {
    if (phase === 'revealed') return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setPhase('revealed');
    setFlashKey((k) => k + 1);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 bg-[#04070D]/90 backdrop-blur-md overflow-hidden">
      {phase === 'revealed' && (
        <div
          key={flashKey}
          className="pointer-events-none fixed inset-0 z-[75] anim-screen-flash"
          style={{
            background: `radial-gradient(circle at center, ${flashColor}dd 0%, ${accent}55 42%, transparent 78%)`,
          }}
        />
      )}

      <div
        className="relative z-[80] w-full max-w-md max-h-[92vh] flex flex-col rounded-2xl bg-[#0A1220] border p-4 sm:p-5 text-center overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.82)]"
        style={{
          borderColor: accent,
          boxShadow: `0 0 46px ${glow}`,
        }}
      >
        {/* Header */}
        <div className="relative z-20 shrink-0">
          <div
            className="text-[11px] font-mono-nums uppercase tracking-widest font-semibold"
            style={{ color: accent }}
          >
            {phase === 'charging'
              ? isDegen
                ? 'Degeneration Initiated'
                : 'Digivolution Initiated'
              : isDegen
              ? 'Degeneration Complete'
              : 'Digivolution Complete'}
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight mt-0.5 flex items-center justify-center gap-1.5 flex-wrap">
            {phase === 'charging' ? (
              <span>{fromSp.name}...</span>
            ) : (
              <>
                <span className="text-slate-400 text-base sm:text-lg font-semibold">
                  {fromSp.name}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" style={{ color: accent }} />
                <span>
                  {toSp.name}
                  {info.variantTier > 0 && (
                    <span className="ml-1.5 text-amber-300 text-sm font-mono-nums">
                      ★{info.variantTier}
                    </span>
                  )}
                </span>
              </>
            )}
          </h3>
          {phase === 'revealed' && (
            <div className="text-[11px] font-mono-nums text-slate-300 mt-0.5">
              Lv.{info.toLevel} · {toSp.stage} ·{' '}
              <span style={{ color: ATTRIBUTE_STYLE[toSp.attribute].color }}>
                {ATTRIBUTE_STYLE[toSp.attribute].label}
              </span>{' '}
              · <span style={{ color: ELEMENT_COLOR[toSp.element] }}>{toSp.element}</span>
            </div>
          )}
        </div>

        {/* Transformation Stage */}
        <div
          onClick={phase === 'charging' ? skipToReveal : undefined}
          className={`relative h-44 flex items-center justify-center my-2 shrink-0 select-none ${
            phase === 'charging' ? 'cursor-pointer' : ''
          }`}
        >
          {/* Rotating conic energy rays */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[380px] h-[380px] anim-ray-spin opacity-30"
            style={{
              background: `conic-gradient(from 0deg, transparent 0deg 20deg, ${accent} 28deg 44deg, transparent 52deg 92deg, ${accent} 100deg 116deg, transparent 124deg 164deg, ${accent} 172deg 188deg, transparent 196deg 236deg, ${accent} 244deg 260deg, transparent 268deg 308deg, ${accent} 316deg 332deg, transparent 340deg 360deg)`,
            }}
          />

          {/* Radial core glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full blur-3xl opacity-50"
            style={{ backgroundColor: phase === 'charging' ? '#ffffff' : accent }}
          />

          {phase === 'charging' ? (
            <div className="relative z-10 anim-evo-charge">
              <DigimonSprite
                speciesId={fromSp.id}
                size={124}
                variantTier={info.variantTier}
                spriteMode={spriteMode}
                mirrorBaseUrl={mirrorBaseUrl}
                customSprites={customSprites}
              />
            </div>
          ) : (
            <div className="relative z-10 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-28 h-28 rounded-full border-[3px] anim-hatch-burst"
                style={{ borderColor: accent }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-2 border-white anim-hatch-burst-delayed"
              />
              {SPARKLES.map((sp, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-full anim-sparkle-float"
                  style={{
                    left: sp.left,
                    top: sp.top,
                    width: sp.size,
                    height: sp.size,
                    backgroundColor: i % 2 === 0 ? accent : '#fde68a',
                    animationDelay: sp.delay,
                  }}
                />
              ))}
              <div className="anim-reveal-pop">
                <DigimonSprite
                  speciesId={toSp.id}
                  size={134}
                  variantTier={info.variantTier}
                  spriteMode={spriteMode}
                  mirrorBaseUrl={mirrorBaseUrl}
                  customSprites={customSprites}
                />
              </div>
            </div>
          )}
        </div>

        {/* Before → After Stat Column */}
        {phase === 'revealed' ? (
          <div className="relative z-20 min-h-0 flex-1 overflow-y-auto pr-0.5 space-y-2 anim-fade-up">
            <div className="rounded-xl bg-[#070B12] border-2 border-[#228DB8] px-3 py-2 font-mono-nums text-xs">
              <div className="space-y-1">
                {STAT_ROWS.map(({ key, label }) => {
                  const before = info.beforeStats[key];
                  const after = info.afterStats[key];
                  const delta = after - before;
                  return (
                    <div
                      key={key}
                      className="grid grid-cols-[44px_1fr_54px] items-center gap-2 py-0.5 border-b border-[#153A54] last:border-b-0"
                    >
                      <span className="text-left text-slate-400 font-semibold">{label}</span>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-slate-300 w-10 text-right">{before}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span
                          className={`font-bold w-10 text-left ${
                            delta > 0
                              ? 'text-emerald-300'
                              : delta < 0
                              ? 'text-rose-300'
                              : 'text-white'
                          }`}
                        >
                          {after}
                        </span>
                      </div>
                      <span
                        className={`text-right font-semibold ${
                          delta > 0
                            ? 'text-emerald-400'
                            : delta < 0
                            ? 'text-rose-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Extra progression rows on Degenerate */}
              {(info.fromLevel !== info.toLevel ||
                info.fromAptitude !== info.toAptitude ||
                info.fromTalent !== info.toTalent) && (
                <div className="mt-2 pt-2 border-t-2 border-[#228DB8] space-y-1">
                  {info.fromLevel !== info.toLevel && (
                    <div className="grid grid-cols-[44px_1fr_54px] items-center gap-2 py-0.5">
                      <span className="text-left text-slate-400 font-semibold">LV</span>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-slate-300 w-10 text-right">{info.fromLevel}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="font-bold w-10 text-left text-white">{info.toLevel}</span>
                      </div>
                      <span className="text-right text-slate-400">
                        {info.toLevel - info.fromLevel}
                      </span>
                    </div>
                  )}
                  {info.fromAptitude !== info.toAptitude && (
                    <div className="grid grid-cols-[44px_1fr_54px] items-center gap-2 py-0.5">
                      <span className="text-left text-sky-400 font-semibold">APT</span>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-slate-300 w-10 text-right">{info.fromAptitude}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="font-bold w-10 text-left text-sky-300">{info.toAptitude}</span>
                      </div>
                      <span className="text-right font-semibold text-sky-400">
                        +{info.toAptitude - info.fromAptitude}
                      </span>
                    </div>
                  )}
                  {info.fromTalent !== info.toTalent && (
                    <div className="grid grid-cols-[44px_1fr_54px] items-center gap-2 py-0.5">
                      <span className="text-left text-amber-400 font-semibold">TLT</span>
                      <div className="flex items-center justify-center gap-1.5">
                        <span className="text-slate-300 w-10 text-right">+{info.fromTalent}%</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                        <span className="font-bold w-10 text-left text-amber-300">+{info.toTalent}%</span>
                      </div>
                      <span className="text-right font-semibold text-amber-400">
                        +{info.toTalent - info.fromTalent}%
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {info.newMoveIds.length > 0 && (
              <div className="rounded-lg bg-[#070B12] border border-sky-500/40 px-3 py-1.5 text-xs text-sky-200 flex items-center justify-center gap-1.5 flex-wrap">
                <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="text-slate-300">New move{info.newMoveIds.length > 1 ? 's' : ''}:</span>
                <span className="font-semibold text-white">
                  {info.newMoveIds.map((id) => MOVES[id]?.name ?? id).join(' · ')}
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="relative z-20 py-6 text-xs text-slate-300">
            {isDegen ? 'Compressing digital core...' : 'Digital data surging...'}
            <div className="text-[11px] text-slate-500 mt-1">Tap sprite to skip</div>
          </div>
        )}

        <button
          onClick={phase === 'charging' ? skipToReveal : onClose}
          className="relative z-20 mt-3 w-full py-2.5 rounded-lg bg-[#FF7A1A] text-slate-950 font-display font-bold text-sm hover:bg-[#FF9442] transition-colors shrink-0"
        >
          {phase === 'charging' ? 'Skip' : 'Continue'}
        </button>
      </div>
    </div>
  );
};
