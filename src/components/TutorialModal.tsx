import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Circle,
  Cog,
  Compass,
  Droplets,
  Flame,
  Gift,
  GitBranch,
  Leaf,
  Moon,
  Mountain,
  ShieldAlert,
  Sparkles,
  Sun,
  Swords,
  Trophy,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { ELEMENT_COLOR } from '../data/moves';
import { ElementType } from '../types/game';
import { TutorialSectorMapTab } from './TutorialSectorMapTab';
import { TutorialTypeChartTab } from './TutorialTypeChartTab';

interface TutorialModalProps {
  onClose: () => void;
}

type TutorialTab = 'overview' | 'types' | 'map';

export function ElementIcon({ element, className = 'w-3.5 h-3.5' }: { element: ElementType; className?: string }) {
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
        className={`w-full ${tab === 'map' ? 'max-w-5xl' : 'max-w-3xl'} max-h-[90vh] flex flex-col rounded-xl bg-[#0D1626] border-2 border-[#228DB8] shadow-2xl overflow-hidden transition-[max-width] duration-200`}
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
        <div className="flex items-center gap-2 px-4 pt-2.5 pb-2 border-b border-[#228DB8]/40 bg-[#070B12]/40 shrink-0 overflow-x-auto">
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
            <button
              type="button"
              onClick={() => setTab('map')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                tab === 'map' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Sector Map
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

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTab('map')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-slate-100 text-xs font-semibold hover:border-cyan-300 transition-colors"
                >
                  <GitBranch className="w-3.5 h-3.5 text-sky-400" />
                  View Sector Map
                </button>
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
          ) : tab === 'types' ? (
            <TutorialTypeChartTab />
          ) : (
            <TutorialSectorMapTab />
          )}
        </div>
      </div>
    </div>
  );
};
