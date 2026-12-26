import React, { useState } from 'react';
import { BookOpen, Egg, HelpCircle, Image as ImageIcon, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GAME_BACKGROUNDS } from '../data/assets';
import { SPECIES } from '../data/species';
import { SPRITE_MANIFEST } from '../engine/spriteResolver';
import { CustomSpriteOverride } from '../engine/storage';
import { MetaSave, RunState } from '../types/game';
import { DigimonSprite } from './DigimonSprite';
import { TutorialModal } from './TutorialModal';

interface TitleViewProps {
  meta: MetaSave;
  activeRun: RunState | null;
  customSprites: Record<string, CustomSpriteOverride>;
  onNewRun: () => void;
  onContinueRun: () => void;
  onOpenGacha: () => void;
  onOpenFieldGuide: () => void;
  onOpenSprites: () => void;
  onToggleMute: () => void;
}

export const TitleView: React.FC<TitleViewProps> = ({
  meta,
  activeRun,
  customSprites,
  onNewRun,
  onContinueRun,
  onOpenGacha,
  onOpenFieldGuide,
  onOpenSprites,
  onToggleMute,
}) => {
  const [showTutorial, setShowTutorial] = useState(false);
  const totalVouchers =
    meta.vouchers.common + meta.vouchers.plus + meta.vouchers.premium + meta.vouchers.gold;
  const activeRunLead = activeRun ? SPECIES[activeRun.party[activeRun.activeIdx]?.speciesId] : null;

  return (
    <div className={`relative min-h-screen w-full overflow-hidden flex flex-col bg-[#070B12] ${showTutorial ? 'title-screen-modal-open' : ''}`}>
      {/* Atmospheric Digital World backdrop */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${GAME_BACKGROUNDS.title})`,
          filter: 'brightness(0.72) saturate(1.06)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#070B12]/70 via-[#070B12]/35 to-[#070B12]/95" />

      {/* Top minimal bar */}
      <header className="relative z-10 flex items-center justify-between gap-8 px-6 md:px-10 py-4 border-b border-white/10 bg-[#070B12]/45 backdrop-blur-sm">
        <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0">
          DigiRogue
        </span>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-200">
          <button
            onClick={onOpenGacha}
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Digi-Egg Gacha
          </button>
          <button
            onClick={onOpenFieldGuide}
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Field Guide
          </button>
          <button
            onClick={onOpenSprites}
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            Sprite Manager
          </button>
          <button
            onClick={() => setShowTutorial(true)}
            className="hover:text-amber-400 transition-colors whitespace-nowrap shrink-0"
          >
            How to Play
          </button>
        </nav>
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleMute}
            aria-label={meta.settings.muted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 rounded-lg bg-[#0D1626]/80 border-2 border-[#228DB8] text-slate-200 hover:border-cyan-300 hover:text-white transition-colors"
          >
            {meta.settings.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onNewRun}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#FF7A1A] text-slate-950 hover:bg-[#FF9442] transition-colors whitespace-nowrap shrink-0"
          >
            New Run
          </button>
        </div>
      </header>

      {/* Center hero stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-8 md:py-12">
        {/* Animated DS sprite lineup */}
        <div className="flex items-end justify-center gap-3 sm:gap-6 md:gap-10 mb-6">
          <DigimonSprite
            speciesId="lunamon"
            size={88}
            spriteMode={meta.settings.spriteMode}
            mirrorBaseUrl={meta.settings.mirrorBaseUrl}
            customSprites={customSprites}
            paused={showTutorial}
            className="hidden sm:flex"
          />
          <DigimonSprite
            speciesId="gabumon"
            size={96}
            spriteMode={meta.settings.spriteMode}
            mirrorBaseUrl={meta.settings.mirrorBaseUrl}
            customSprites={customSprites}
            paused={showTutorial}
          />
          <DigimonSprite
            speciesId="omegamon"
            size={132}
            spriteMode={meta.settings.spriteMode}
            mirrorBaseUrl={meta.settings.mirrorBaseUrl}
            customSprites={customSprites}
            paused={showTutorial}
          />
          <DigimonSprite
            speciesId="agumon"
            size={96}
            flipX
            spriteMode={meta.settings.spriteMode}
            mirrorBaseUrl={meta.settings.mirrorBaseUrl}
            customSprites={customSprites}
            paused={showTutorial}
          />
          <DigimonSprite
            speciesId="coronamon"
            size={88}
            flipX
            spriteMode={meta.settings.spriteMode}
            mirrorBaseUrl={meta.settings.mirrorBaseUrl}
            customSprites={customSprites}
            paused={showTutorial}
            className="hidden sm:flex"
          />
        </div>

        <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white text-center text-balance drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
          DigiRogue
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-200 text-center max-w-xl text-balance drop-shadow">
          Wave-based 1v1 Digital World roguelite with branching Digivolution, Degenerate mastery, Scan Disc capture, and animated DS sprites.
        </p>

        {/* Primary actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-lg">
          {activeRun && activeRun.phase !== 'RUN_END' && (
            <button
              onClick={onContinueRun}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#FF7A1A] text-slate-950 font-semibold text-sm hover:bg-[#FF9442] transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-4 h-4 fill-current" />
              Continue Wave {activeRun.wave}
            </button>
          )}
          <button
            onClick={onNewRun}
            className={`w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap shrink-0 ${
              activeRun && activeRun.phase !== 'RUN_END'
                ? 'bg-[#0D1626]/95 border-2 border-[#228DB8] text-white hover:border-cyan-300'
                : 'bg-[#FF7A1A] text-slate-950 hover:bg-[#FF9442]'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            Start New Run
          </button>
        </div>

        {/* Secondary hub triggers */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onOpenGacha}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1626]/90 border-2 border-[#228DB8] text-slate-100 text-xs font-medium hover:border-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <Egg className="w-3.5 h-3.5 text-amber-400" />
            Digi-Egg Gacha
            <span className="font-mono-nums text-amber-300">({totalVouchers})</span>
          </button>
          <button
            onClick={onOpenFieldGuide}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1626]/90 border-2 border-[#228DB8] text-slate-100 text-xs font-medium hover:border-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            Field Guide
            <span className="font-mono-nums text-slate-300">({meta.seenSpecies.length})</span>
          </button>
          <button
            onClick={onOpenSprites}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1626]/90 border-2 border-[#228DB8] text-slate-100 text-xs font-medium hover:border-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
            Sprite Manager
            <span className="font-mono-nums text-slate-300">({SPRITE_MANIFEST.totalFiles})</span>
          </button>
          <button
            onClick={() => setShowTutorial(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D1626]/90 border-2 border-[#228DB8] text-slate-100 text-xs font-medium hover:border-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
            How to Play
          </button>
        </div>

        {/* Quiet unboxed summary line */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-300 font-mono-nums">
          <span>Best Classic: Wave {meta.bestWaveClassic}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>Best Endless: Wave {meta.bestWaveEndless}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>Clears: {meta.classicClears}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>Incubating Eggs: {meta.eggs.length}</span>
          {activeRunLead && activeRun && activeRun.phase !== 'RUN_END' && (
            <>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>Active Lead: {activeRunLead.name} Lv.{activeRun.party[activeRun.activeIdx].level}</span>
            </>
          )}
        </div>
      </main>

      <footer className="relative z-10 px-6 py-3 border-t border-white/10 bg-[#070B12]/70 text-center text-xs text-slate-400">
        Sprites bundled from AngelOfHope / E-M-B-E-R archive for noncommercial fan prototype use · Keyboard: Enter, Esc, 1–4, S, M
      </footer>

      {showTutorial && <TutorialModal onClose={() => setShowTutorial(false)} />}
    </div>
  );
};
