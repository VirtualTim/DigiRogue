import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Egg, FastForward, Sparkles } from 'lucide-react';
import { BOSS_EGG_STYLE, EGG_RARITY_ORDER as RARITY_ORDER, EGG_RARITY_STYLE as RARITY_STYLE } from '../data/gacha';
import { playSfx } from '../engine/audio';
import { EggRarity, EggRecord } from '../types/game';

interface GachaPullModalProps {
  eggs: EggRecord[];
  machineName: string;
  onClose: () => void;
}

type EggPhase = 'hidden' | 'dropping' | 'disguised' | 'upgrading' | 'revealed';

interface PreparedPull {
  egg: EggRecord;
  fakeStart: EggRarity | null;
  hasBonusAura: boolean;
}

function buildPullPlan(eggs: EggRecord[]): PreparedPull[] {
  return eggs.map((egg) => {
    const r = Math.random();
    let fakeStart: EggRarity | null = null;
    if (!egg.isBossEgg) {
      if (egg.rarity === 'legendary' && r < 0.58) {
        fakeStart = r < 0.3 ? 'rare' : 'epic';
      } else if (egg.rarity === 'epic' && r < 0.42) {
        fakeStart = r < 0.16 ? 'common' : 'rare';
      } else if (egg.rarity === 'rare' && r < 0.2) {
        fakeStart = 'common';
      }
    }
    return {
      egg,
      fakeStart,
      hasBonusAura: egg.variantTier > 0 || Boolean(egg.eggMoveId),
    };
  });
}

export const GachaPullModal: React.FC<GachaPullModalProps> = ({
  eggs,
  machineName,
  onClose,
}) => {
  const plan = useMemo(() => buildPullPlan(eggs), [eggs]);
  const isSingle = eggs.length === 1;

  const [phases, setPhases] = useState<EggPhase[]>(() => plan.map(() => 'hidden'));
  const [done, setDone] = useState(false);
  const [flashColor, setFlashColor] = useState<string | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  const triggerFlash = (color: string) => {
    setFlashColor(color);
    setFlashKey((k) => k + 1);
  };

  const setPhaseAt = (index: number, phase: EggPhase) => {
    setPhases((prev) => {
      if (prev[index] === phase) return prev;
      const next = [...prev];
      next[index] = phase;
      return next;
    });
  };

  const skipAll = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearTimers();
    setPhases(plan.map(() => 'revealed'));
    setDone(true);
  };

  useEffect(() => {
    finishedRef.current = false;
    const isBulk = plan.length > 25;
    let cursor = 140;
    let maxEnd = 140;
    let lastDropSfxAt = -Infinity;
    let lastUpgradeSfxAt = -Infinity;
    let lastHighSfxAt = -Infinity;

    const schedule = (delay: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (!finishedRef.current) fn();
      }, delay);
      timersRef.current.push(id);
    };

    const bulkStep = isBulk ? Math.max(10, Math.round(2400 / plan.length)) : 0;

    plan.forEach((item, idx) => {
      const startAt = cursor;
      schedule(startAt, () => {
        if (!isBulk || startAt - lastDropSfxAt >= 110) {
          lastDropSfxAt = startAt;
          playSfx('gacha_drop');
        }
        setPhaseAt(idx, item.fakeStart ? 'disguised' : 'dropping');
      });

      if (item.fakeStart) {
        const crackAt = startAt + (isSingle ? 680 : isBulk ? 220 : 420);
        schedule(crackAt, () => {
          if (!isBulk || crackAt - lastUpgradeSfxAt >= 180) {
            lastUpgradeSfxAt = crackAt;
            playSfx('gacha_upgrade');
          }
          setPhaseAt(idx, 'upgrading');
          triggerFlash(RARITY_STYLE[item.egg.rarity].color);
        });
        const settleAt = crackAt + (isSingle ? 520 : isBulk ? 200 : 380);
        schedule(settleAt, () => {
          setPhaseAt(idx, 'revealed');
          if (!isBulk || settleAt - lastHighSfxAt >= 260) {
            if (item.egg.rarity === 'legendary') {
              lastHighSfxAt = settleAt;
              playSfx('hatch_legendary');
            } else if (item.egg.rarity === 'epic') {
              lastHighSfxAt = settleAt;
              playSfx('hatch_epic');
            }
          }
        });
        maxEnd = Math.max(maxEnd, settleAt);
        cursor = isBulk ? startAt + bulkStep : settleAt + (isSingle ? 260 : 280);
      } else {
        const settleAt = startAt + (isSingle ? 520 : isBulk ? 180 : 300);
        schedule(settleAt, () => {
          setPhaseAt(idx, 'revealed');
          if (item.egg.rarity === 'legendary') {
            if (!isBulk || settleAt - lastHighSfxAt >= 260) {
              lastHighSfxAt = settleAt;
              triggerFlash(RARITY_STYLE.legendary.color);
              playSfx('hatch_legendary');
            }
          } else if (item.egg.rarity === 'epic') {
            if (!isBulk || settleAt - lastHighSfxAt >= 260) {
              lastHighSfxAt = settleAt;
              triggerFlash(RARITY_STYLE.epic.color);
              playSfx('hatch_epic');
            }
          } else if (item.egg.rarity === 'rare' && isSingle) {
            playSfx('hatch_rare');
          }
        });
        maxEnd = Math.max(maxEnd, settleAt);
        cursor = isBulk
          ? startAt + bulkStep
          : settleAt + (isSingle ? 200 : item.egg.rarity === 'legendary' || item.egg.rarity === 'epic' ? 320 : 120);
      }
    });

    schedule(Math.max(cursor, maxEnd) + 120, () => {
      finishedRef.current = true;
      setDone(true);
    });

    return () => {
      finishedRef.current = true;
      clearTimers();
    };
  }, [plan, isSingle]);

  const bestRarity = useMemo<EggRarity>(() => {
    let best: EggRarity = 'common';
    for (const egg of eggs) {
      if (RARITY_ORDER.indexOf(egg.rarity) > RARITY_ORDER.indexOf(best)) {
        best = egg.rarity;
      }
    }
    return best;
  }, [eggs]);

  const rarityCounts = useMemo(() => {
    const counts: Record<EggRarity, number> = { common: 0, rare: 0, epic: 0, legendary: 0 };
    for (const egg of eggs) counts[egg.rarity] += 1;
    return counts;
  }, [eggs]);

  const summaryParts = (['legendary', 'epic', 'rare', 'common'] as EggRarity[])
    .filter((r) => rarityCounts[r] > 0)
    .map((r) => `${rarityCounts[r]} ${RARITY_STYLE[r].label}`);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04070D]/90 overflow-hidden">
      {flashColor && (
        <div
          key={flashKey}
          className="pointer-events-none fixed inset-0 z-[60] anim-screen-flash"
          style={{
            background: `radial-gradient(circle at center, ${flashColor}cc 0%, ${flashColor}44 45%, transparent 78%)`,
          }}
        />
      )}

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0A1220] border-2 border-[#228DB8] shadow-[0_24px_80px_rgba(0,0,0,0.75)] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-5 shrink-0">
          <div>
            <div className="text-[11px] font-mono-nums uppercase tracking-widest text-amber-400">
              {machineName} · {eggs.length} Egg{eggs.length > 1 ? 's' : ''}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              {done ? 'Digi-Eggs Acquired' : 'Summoning Digi-Eggs...'}
            </h3>
          </div>
          {!done && (
            <button
              onClick={skipAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap"
            >
              <FastForward className="w-3.5 h-3.5" />
              Skip
            </button>
          )}
        </div>

        {/* Egg reveal stage */}
        <div
          className={
            isSingle
              ? 'flex items-center justify-center py-6'
              : 'grid min-h-0 flex-1 overflow-y-auto pr-1 gap-3 grid-cols-2 sm:grid-cols-5'
          }
        >
          {plan.map((item, idx) => {
            const phase = phases[idx] ?? 'hidden';
            const shownRarity =
              phase === 'disguised' && item.fakeStart ? item.fakeStart : item.egg.rarity;
            const style =
              item.egg.isBossEgg && phase !== 'disguised' ? BOSS_EGG_STYLE : RARITY_STYLE[shownRarity];
            const isUpgraded = Boolean(item.fakeStart) && (phase === 'upgrading' || phase === 'revealed');
            const isHigh = Boolean(item.egg.isBossEgg) || shownRarity === 'epic' || shownRarity === 'legendary';
            const isHidden = phase === 'hidden';

            return (
              <div
                key={item.egg.id}
                className={`relative flex flex-col items-center justify-center rounded-xl border transition-all duration-300 overflow-hidden ${
                  isSingle ? 'w-56 h-60 p-6' : 'min-h-[126px] p-3'
                }`}
                style={{
                  borderColor: isHidden ? '#164E6B' : style.border,
                  backgroundColor: isHidden ? '#060B14' : style.bg,
                  boxShadow:
                    !isHidden && isHigh
                      ? `0 0 28px ${style.glow}, inset 0 0 24px ${style.glow}`
                      : !isHidden
                      ? `0 0 14px ${style.glow}`
                      : 'none',
                }}
              >
                {/* Rotating light rays behind Epic / Legendary */}
                {!isHidden && isHigh && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-1/2 anim-ray-spin opacity-35 ${
                      isSingle ? 'w-72 h-72' : 'w-44 h-44'
                    }`}
                    style={{
                      background: `conic-gradient(from 0deg, transparent 0deg 22deg, ${style.color} 28deg 44deg, transparent 50deg 90deg, ${style.color} 98deg 112deg, transparent 118deg 160deg, ${style.color} 168deg 184deg, transparent 190deg 235deg, ${style.color} 242deg 258deg, transparent 264deg 310deg, ${style.color} 318deg 334deg, transparent 340deg 360deg)`,
                    }}
                  />
                )}

                {/* Expanding upgrade / high-rarity burst ring */}
                {(phase === 'upgrading' || (phase === 'revealed' && isHigh)) && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 w-24 h-24 rounded-full border-2 anim-hatch-burst"
                    style={{ borderColor: style.color }}
                  />
                )}

                <div className="relative z-10 flex flex-col items-center">
                  {isHidden ? (
                    <div className={`${isSingle ? 'w-20 h-20' : 'w-11 h-11'} rounded-full border border-dashed border-slate-700/80`} />
                  ) : (
                    <>
                      <div
                        className={
                          phase === 'dropping' || phase === 'disguised'
                            ? 'anim-egg-drop'
                            : ''
                        }
                      >
                        <div
                          className={`relative ${
                            phase === 'disguised'
                              ? 'anim-egg-shake-soft'
                              : phase === 'upgrading'
                              ? 'anim-egg-upgrade-flash'
                              : isHigh
                              ? 'anim-egg-wobble'
                              : ''
                          }`}
                        >
                          <Egg
                            className={isSingle ? 'w-24 h-24 drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]' : 'w-12 h-12 drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)]'}
                            style={{ color: style.color }}
                          />
                          {item.hasBonusAura && phase === 'revealed' && (
                            <Sparkles
                              className="absolute -top-1 -right-1 w-4 h-4 text-amber-200 animate-pulse"
                            />
                          )}
                        </div>
                      </div>

                      <div
                        className={`mt-2 font-display font-bold tracking-wide ${
                          isSingle ? 'text-base' : 'text-xs'
                        }`}
                        style={{ color: style.color }}
                      >
                        {phase === 'disguised' ? 'SCANNING...' : style.label}
                      </div>

                      <div className="h-4 mt-0.5 text-[10px] font-mono-nums">
                        {isUpgraded ? (
                          <span className="font-semibold text-amber-300">UPGRADED!</span>
                        ) : phase === 'revealed' ? (
                          <span className="text-slate-300">{item.egg.wavesTotal}w</span>
                        ) : null}
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer summary + action */}
        <div className="mt-5 pt-4 border-t-2 border-[#228DB8] flex flex-wrap items-center justify-between gap-3 shrink-0 min-h-[54px]">
          <div className="text-xs font-mono-nums text-slate-300 flex-1 min-w-0">
            {done ? (
              <>
                {(() => {
                  const hasBossEgg = plan.some((p) => p.egg.isBossEgg);
                  const bestColor = hasBossEgg ? BOSS_EGG_STYLE.color : RARITY_STYLE[bestRarity].color;
                  const bestLabel = hasBossEgg ? BOSS_EGG_STYLE.label : RARITY_STYLE[bestRarity].label;
                  return (
                    <span style={{ color: bestColor }} className="font-semibold">
                      Best: {bestLabel}
                    </span>
                  );
                })()}
                <span className="text-slate-500"> · </span>
                <span>{summaryParts.join(' · ')}</span>
              </>
            ) : (
              <span>Revealing eggs...</span>
            )}
          </div>
          {done && (
            <button
              onClick={onClose}
              className="ml-auto shrink-0 px-5 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 text-xs sm:text-sm font-semibold hover:bg-[#FF9442] transition-colors whitespace-nowrap"
            >
              Send to Incubator
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
