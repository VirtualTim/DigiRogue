import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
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
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#228DB8] bg-[#0D1626]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            How to Play
          </h1>
          <span className="text-xs text-slate-400 hidden sm:inline">
            Tamer&apos;s Field Manual
          </span>
        </div>

        <div className="flex items-center gap-1 p-0.5 bg-[#070B12] border-2 border-[#228DB8] rounded-lg max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'overview' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Run Overview
          </button>
          <button
            type="button"
            onClick={() => setTab('types')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'types' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Swords className="w-3.5 h-3.5" />
            Type Chart
          </button>
          <button
            type="button"
            onClick={() => setTab('map')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              tab === 'map' ? 'bg-[#FF7A1A] text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Sector Map
          </button>
        </div>
      </header>

      <main className={`flex-1 ${tab === 'map' ? 'max-w-[1400px]' : 'max-w-[1200px]'} w-full mx-auto p-6 space-y-5`}>
        {tab === 'overview' ? (
          <>
            {/* 4-step loop */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/80 flex gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-amber-500/15 border border-amber-400/50 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5 text-amber-400" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-white">1. Clear 100 Waves</div>
                  <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                    Fight through 1v1 wild Digimon and Rival Tamers. Classic mode ends at <span className="text-amber-300 font-semibold">Wave 100</span>; Endless keeps going as far as your squad lasts.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/80 flex gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/15 border border-emerald-400/50 flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-white">2. Free Item &amp; Shop</div>
                  <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                    After every wave, claim <span className="text-emerald-300 font-semibold">1 free item</span> and visit the shop to buy recovery disks, held cores, Scan Discs, and evolution items with Bits.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/80 flex gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-rose-500/15 border border-rose-400/50 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-white">3. Boss Every 10 Waves</div>
                  <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                    Waves 10, 20, 30… feature a <span className="text-rose-300 font-semibold">Zone Guardian</span> with segmented barriers. Break its shields before throwing a Scan Disc to capture it.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/80 flex gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-sky-500/15 border border-sky-400/50 flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5 text-sky-400" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-white">4. Biome Change</div>
                  <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                    Defeating a Zone Guardian lets you choose your next <span className="text-sky-300 font-semibold">biome</span>, rotating wild pools and elemental matchups for the next 10 waves.
                  </p>
                </div>
              </div>
            </div>

            {/* Key Systems */}
            <div className="rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/70 p-5 space-y-3">
              <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Key Systems
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-300 leading-relaxed">
                <li className="p-3 rounded-lg bg-[#070B12] border border-[#228DB8]/40">
                  <span className="font-semibold text-white">Attributes × Elements:</span> Every attack multiplies its Attribute matchup and Element matchup together. A double advantage hits for <span className="font-mono-nums text-emerald-300 font-semibold">1.76×</span> (<span className="text-emerald-300">Weak+</span>).
                </li>
                <li className="p-3 rounded-lg bg-[#070B12] border border-[#228DB8]/40">
                  <span className="font-semibold text-white">Scan &amp; Capture:</span> Lowering HP and inflicting status boosts Scan Disc odds. Reaching 100% scan data unlocks starters and Digivolution paths permanently.
                </li>
                <li className="p-3 rounded-lg bg-[#070B12] border border-[#228DB8]/40">
                  <span className="font-semibold text-white">Digivolve &amp; Degenerate:</span> Digivolve for higher stage stats, or Degenerate to raise <span className="text-sky-300 font-semibold">Aptitude</span> and <span className="text-amber-300 font-semibold">Talent</span> while keeping your learned moves.
                </li>
                <li className="p-3 rounded-lg bg-[#070B12] border border-[#228DB8]/40">
                  <span className="font-semibold text-white">Party Inspection:</span> Tap a Digimon&apos;s inspect icon to view evolution requirements or swap moves—on mobile, swipe left/right to flip through your party.
                </li>
              </ul>
            </div>

            <div className="flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTab('map')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D1626] border-2 border-[#228DB8] text-slate-100 text-xs font-semibold hover:border-cyan-300 transition-colors"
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
          <div className="rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/70 p-4 sm:p-5">
            <TutorialTypeChartTab />
          </div>
        ) : (
          <div className="rounded-xl bg-[#0D1626] border-2 border-[#228DB8]/70 p-4 sm:p-5">
            <TutorialSectorMapTab />
          </div>
        )}
      </main>
    </div>
  );
};
