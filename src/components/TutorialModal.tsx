import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bug,
  Circle,
  CircleDot,
  Cog,
  Compass,
  Database,
  Droplets,
  Flame,
  Gift,
  Leaf,
  Moon,
  Mountain,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import {
  ATTRIBUTE_STYLE,
  ELEMENT_COLOR,
  getElementMultiplier,
} from '../data/moves';
import { Attribute, ElementType } from '../types/game';

interface TutorialModalProps {
  onClose: () => void;
}

type TutorialTab = 'overview' | 'types';

const MANUAL_ELEMENTS: ElementType[] = [
  'Fire',
  'Water',
  'Plant',
  'Electric',
  'Wind',
  'Earth',
  'Steel',
  'Light',
  'Dark',
];

const ALL_DEFENDERS: ElementType[] = [...MANUAL_ELEMENTS, 'Neutral'];

function ElementIcon({ element, className = 'w-3.5 h-3.5' }: { element: ElementType; className?: string }) {
  const props = { className, style: { color: ELEMENT_COLOR[element] } };
  switch (element) {
    case 'Fire':
      return <Flame {...props} />;
    case 'Water':
      return <Droplets {...props} />;
    case 'Plant':
      return <Leaf {...props} />;
    case 'Electric':
      return <Zap {...props} />;
    case 'Wind':
      return <Wind {...props} />;
    case 'Earth':
      return <Mountain {...props} />;
    case 'Steel':
      return <Cog {...props} />;
    case 'Light':
      return <Sun {...props} />;
    case 'Dark':
      return <Moon {...props} />;
    default:
      return <Circle {...props} />;
  }
}

function AttributeIcon({ attribute, className = 'w-4 h-4' }: { attribute: Attribute; className?: string }) {
  const props = { className, style: { color: ATTRIBUTE_STYLE[attribute].color } };
  switch (attribute) {
    case 'Vaccine':
      return <ShieldCheck {...props} />;
    case 'Virus':
      return <Bug {...props} />;
    case 'Data':
      return <Database {...props} />;
    default:
      return <CircleDot {...props} />;
  }
}

function ElementPill({ element }: { element: ElementType }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#0D1626] border text-[11px] font-medium whitespace-nowrap"
      style={{ borderColor: `${ELEMENT_COLOR[element]}66`, color: '#f1f5f9' }}
    >
      <ElementIcon element={element} className="w-3 h-3" />
      {element}
    </span>
  );
}

const MATCHUP_ROWS = MANUAL_ELEMENTS.map((attacker) => {
  const strong: ElementType[] = [];
  const weak: ElementType[] = [];
  const mutual: ElementType[] = [];

  for (const defender of ALL_DEFENDERS) {
    if (defender === attacker) continue;
    const atkMult = getElementMultiplier(attacker, defender);
    const defMult = getElementMultiplier(defender, attacker);
    if (atkMult > 1 && defMult > 1) {
      mutual.push(defender);
    } else if (atkMult > 1) {
      strong.push(defender);
    } else if (atkMult < 1) {
      weak.push(defender);
    }
  }

  return { element: attacker, strong, weak, mutual };
});

export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<TutorialTab>('overview');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="DigiRogue Manual"
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-[#0D1626] border-2 border-[#228DB8] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b-2 border-[#228DB8] bg-[#070B12]/70 shrink-0">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white leading-tight">
              Tamer&apos;s Field Manual
            </h2>
            <p className="text-[11px] text-slate-300">
              Run structure, boss rules, and official Attribute &amp; Element matchups
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tutorial"
            className="p-2 rounded-lg border-2 border-[#228DB8] text-slate-300 hover:text-white hover:border-cyan-300 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-4 pt-2.5 pb-2 border-b border-[#228DB8]/40 bg-[#070B12]/40 shrink-0">
          <div className="flex items-center gap-1 p-0.5 bg-[#070B12] border-2 border-[#228DB8] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('overview')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'overview' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Run Overview
            </button>
            <button
              type="button"
              onClick={() => setTab('types')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'types' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              Type Chart
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
          {tab === 'overview' ? (
            <>
              {/* 4-step loop */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-lg bg-[#070B12] border-2 border-[#228DB8]/80 flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white">1. Clear 100 Waves</div>
                    <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                      Fight through 1v1 wild Digimon and Rival Tamers. Classic mode ends at <span className="text-amber-300 font-semibold">Wave 100</span>; Endless keeps going as far as your squad lasts.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#070B12] border-2 border-[#228DB8]/80 flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center shrink-0">
                    <Gift className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white">2. Free Item &amp; Shop</div>
                    <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                      After every wave, claim <span className="text-emerald-300 font-semibold">1 free item</span> and visit the shop to buy recovery disks, held cores, Scan Discs, and evolution items with Bits.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#070B12] border-2 border-[#228DB8]/80 flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-500/15 border border-rose-400/50 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white">3. Boss Every 10 Waves</div>
                    <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                      Waves 10, 20, 30… feature a <span className="text-rose-300 font-semibold">Zone Guardian</span> with segmented barriers. Break its shields before throwing a Scan Disc to capture it.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#070B12] border-2 border-[#228DB8]/80 flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-400/50 flex items-center justify-center shrink-0">
                    <Compass className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-white">4. Biome Change</div>
                    <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">
                      Defeating a Zone Guardian lets you choose your next <span className="text-sky-300 font-semibold">biome</span>, rotating wild pools and elemental matchups for the next 10 waves.
                    </p>
                  </div>
                </div>
              </div>

              {/* Compact Battle & Growth tips */}
              <div className="rounded-lg bg-[#070B12] border border-[#228DB8]/60 p-3 space-y-2">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-white">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Key Systems
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                  <li>
                    <span className="font-semibold text-white">Attributes × Elements:</span> Every attack multiplies its Attribute matchup and Element matchup together. A double advantage hits for <span className="font-mono-nums text-emerald-300 font-semibold">1.76×</span> (<span className="text-emerald-300">Weak+</span>).
                  </li>
                  <li>
                    <span className="font-semibold text-white">Scan &amp; Capture:</span> Lowering HP and inflicting status boosts Scan Disc odds. Reaching 100% scan data unlocks starters and Digivolution paths permanently.
                  </li>
                  <li>
                    <span className="font-semibold text-white">Digivolve &amp; Degenerate:</span> Digivolve for higher stage stats, or Degenerate to raise <span className="text-sky-300 font-semibold">Aptitude</span> and <span className="text-amber-300 font-semibold">Talent</span> while keeping your learned moves.
                  </li>
                  <li>
                    <span className="font-semibold text-white">Party Inspection:</span> Tap a Digimon&apos;s inspect icon to view evolution requirements or swap moves—on mobile, swipe left/right to flip through your party.
                  </li>
                </ul>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setTab('types')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 text-xs font-semibold hover:bg-[#FF9442] transition-colors"
                >
                  View Type Chart
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Attribute Triangle (classic Digimon manual style) */}
              <div className="rounded-lg bg-[#070B12] border-2 border-[#228DB8]/80 p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white">
                      Attribute Triangle
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Each Digimon&apos;s Attribute sets the base damage multiplier.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono-nums">
                    <span className="text-emerald-300 font-semibold">Strong 1.35×</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-rose-300 font-semibold">Weak 0.78×</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-300">Same 1.0×</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
                  {/* Visual Triangle Diagram */}
                  <div className="relative w-64 h-48 shrink-0">
                    <svg
                      viewBox="0 0 260 190"
                      aria-hidden="true"
                      className="w-full h-full"
                    >
                      <defs>
                        <marker id="manual-arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                        </marker>
                        <marker id="manual-arr-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                        </marker>
                        <marker id="manual-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                        </marker>
                      </defs>

                      {/* Vaccine -> Virus */}
                      <line
                        x1="154"
                        y1="52"
                        x2="200"
                        y2="122"
                        stroke="#10b981"
                        strokeWidth="2.5"
                        markerEnd="url(#manual-arr-green)"
                      />
                      {/* Virus -> Data */}
                      <line
                        x1="176"
                        y1="152"
                        x2="86"
                        y2="152"
                        stroke="#f43f5e"
                        strokeWidth="2.5"
                        markerEnd="url(#manual-arr-rose)"
                      />
                      {/* Data -> Vaccine */}
                      <line
                        x1="60"
                        y1="122"
                        x2="106"
                        y2="52"
                        stroke="#38bdf8"
                        strokeWidth="2.5"
                        markerEnd="url(#manual-arr-sky)"
                      />

                      <text x="193" y="84" fill="#6ee7b7" fontSize="10" fontWeight="700" textAnchor="middle">
                        1.35×
                      </text>
                      <text x="130" y="172" fill="#fda4af" fontSize="10" fontWeight="700" textAnchor="middle">
                        1.35×
                      </text>
                      <text x="67" y="84" fill="#7dd3fc" fontSize="10" fontWeight="700" textAnchor="middle">
                        1.35×
                      </text>
                    </svg>

                    {/* Triangle Nodes */}
                    <div
                      className="absolute top-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D1626] border-2 shadow-lg"
                      style={{ borderColor: ATTRIBUTE_STYLE.Vaccine.color }}
                    >
                      <AttributeIcon attribute="Vaccine" />
                      <span className="font-display text-xs font-bold text-white">Vaccine</span>
                    </div>

                    <div
                      className="absolute bottom-5 right-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D1626] border-2 shadow-lg"
                      style={{ borderColor: ATTRIBUTE_STYLE.Virus.color }}
                    >
                      <AttributeIcon attribute="Virus" />
                      <span className="font-display text-xs font-bold text-white">Virus</span>
                    </div>

                    <div
                      className="absolute bottom-5 left-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D1626] border-2 shadow-lg"
                      style={{ borderColor: ATTRIBUTE_STYLE.Data.color }}
                    >
                      <AttributeIcon attribute="Data" />
                      <span className="font-display text-xs font-bold text-white">Data</span>
                    </div>
                  </div>

                  {/* Text legend + Free */}
                  <div className="space-y-2 text-xs text-slate-200 max-w-xs">
                    <div className="flex items-center gap-1.5">
                      <AttributeIcon attribute="Vaccine" className="w-3.5 h-3.5" />
                      <span className="font-semibold text-emerald-300">Vaccine</span>
                      <span className="text-slate-400">beats</span>
                      <AttributeIcon attribute="Virus" className="w-3.5 h-3.5" />
                      <span className="font-semibold text-rose-300">Virus</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <AttributeIcon attribute="Virus" className="w-3.5 h-3.5" />
                      <span className="font-semibold text-rose-300">Virus</span>
                      <span className="text-slate-400">beats</span>
                      <AttributeIcon attribute="Data" className="w-3.5 h-3.5" />
                      <span className="font-semibold text-sky-300">Data</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <AttributeIcon attribute="Data" className="w-3.5 h-3.5" />
                      <span className="font-semibold text-sky-300">Data</span>
                      <span className="text-slate-400">beats</span>
                      <AttributeIcon attribute="Vaccine" className="w-3.5 h-3.5" />
                      <span className="font-semibold text-emerald-300">Vaccine</span>
                    </div>
                    <div className="pt-2 border-t border-slate-700/70 flex items-start gap-2 text-[11px] text-slate-300">
                      <AttributeIcon attribute="Free" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>
                        <strong className="text-slate-100">Free</strong> takes and deals <span className="font-mono-nums">1.0×</span> neutral attribute damage against every type.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Element Matchups */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm sm:text-base font-bold text-white">
                      Element Matchups
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Based on the <strong className="text-slate-200">move&apos;s element</strong> vs. the defender&apos;s element.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono-nums">
                    <span className="text-emerald-300 font-semibold">▲ 1.3×</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-rose-300 font-semibold">▼ 0.78×</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-amber-300 font-semibold">⇄ 1.3× Mutual</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MATCHUP_ROWS.map((row) => (
                    <div
                      key={row.element}
                      className="rounded-lg bg-[#070B12] border border-[#228DB8]/70 p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-md flex items-center justify-center border shrink-0"
                          style={{
                            borderColor: `${ELEMENT_COLOR[row.element]}88`,
                            backgroundColor: `${ELEMENT_COLOR[row.element]}18`,
                          }}
                        >
                          <ElementIcon element={row.element} className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-display text-sm font-bold text-white">
                          {row.element}
                        </span>
                      </div>

                      {row.strong.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-mono-nums font-bold text-emerald-400 w-12 shrink-0">
                            ▲ 1.3×
                          </span>
                          {row.strong.map((el) => (
                            <ElementPill key={el} element={el} />
                          ))}
                        </div>
                      )}

                      {row.mutual.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-mono-nums font-bold text-amber-300 w-12 shrink-0">
                            ⇄ 1.3×
                          </span>
                          {row.mutual.map((el) => (
                            <ElementPill key={el} element={el} />
                          ))}
                        </div>
                      )}

                      {row.weak.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-mono-nums font-bold text-rose-400 w-12 shrink-0">
                            ▼ 0.78×
                          </span>
                          {row.weak.map((el) => (
                            <ElementPill key={el} element={el} />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Neutral card */}
                  <div className="rounded-lg bg-[#070B12] border border-slate-700/80 p-2.5 flex items-center gap-2.5">
                    <span
                      className="w-6 h-6 rounded-md flex items-center justify-center border shrink-0"
                      style={{
                        borderColor: `${ELEMENT_COLOR.Neutral}66`,
                        backgroundColor: `${ELEMENT_COLOR.Neutral}14`,
                      }}
                    >
                      <ElementIcon element="Neutral" className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-white">Neutral</div>
                      <div className="text-[11px] text-slate-400">
                        Deals and takes <span className="font-mono-nums text-slate-200">1.0×</span> elemental damage against all elements.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Combined Multiplier Key */}
              <div className="rounded-lg bg-[#070B12] border border-[#228DB8]/60 p-3">
                <div className="font-display text-xs font-bold uppercase tracking-wide text-slate-300 mb-2">
                  Combined Battle Badges (Attribute × Element)
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-mono-nums">
                  <span className="inline-flex items-center gap-1">
                    <span className="font-bold text-emerald-400">Weak+</span>
                    <span className="text-slate-300">1.76× (both ▲)</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="font-bold text-emerald-400">Weak</span>
                    <span className="text-slate-300">1.3–1.35× (one ▲)</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="font-bold text-slate-300">Mixed</span>
                    <span className="text-slate-400">1.01–1.05× (▲ &amp; ▼)</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="font-bold text-rose-400">Resist</span>
                    <span className="text-slate-300">0.78× (one ▼)</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="font-bold text-rose-400">Resist+</span>
                    <span className="text-slate-300">0.61× (both ▼)</span>
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
