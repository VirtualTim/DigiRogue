import React from 'react';
import { ArrowLeft, ChevronRight, Gauge, Image as ImageIcon, Music, Settings, Volume2, VolumeX } from 'lucide-react';
import { playSfx } from '../engine/audio';
import { SPRITE_MANIFEST } from '../engine/spriteResolver';
import { CustomSpriteOverride } from '../engine/storage';
import { MetaSave, SpriteSourceMode } from '../types/game';

interface SettingsViewProps {
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onUpdateMeta: (meta: MetaSave) => void;
  onOpenSpriteManager: () => void;
  onBack: () => void;
}

const SPEED_OPTIONS: { value: 1 | 2 | 4; label: string }[] = [
  { value: 1, label: '1×' },
  { value: 2, label: '2×' },
  { value: 4, label: '4×' },
];

const SPRITE_MODE_LABELS: Record<SpriteSourceMode, string> = {
  auto: 'Auto',
  bundled: 'Bundled Repo',
  mirror: 'Remote Mirror',
  custom: 'Custom Uploads',
  canvas: 'Built-in Pixel Art',
};

export const SettingsView: React.FC<SettingsViewProps> = ({
  meta,
  customSprites,
  onUpdateMeta,
  onOpenSpriteManager,
  onBack,
}) => {
  const { muted, musicVolume, sfxVolume, battleSpeed, spriteMode } = meta.settings;
  const customCount = Object.keys(customSprites).length;

  const updateSettings = (patch: Partial<MetaSave['settings']>) => {
    onUpdateMeta({
      ...meta,
      settings: { ...meta.settings, ...patch },
    });
  };

  const musicPct = Math.round(musicVolume * 100);
  const sfxPct = Math.round(sfxVolume * 100);

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col">
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#228DB8] bg-[#0D1626]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              playSfx('back');
              onBack();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight inline-flex items-center gap-2 whitespace-nowrap">
            <Settings className="w-5 h-5 text-cyan-400" />
            Settings
          </h1>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-6 space-y-5">
        {/* Audio */}
        <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Music className="w-4 h-4 text-sky-400" />
              <h2 className="font-display text-base font-bold text-white">Audio</h2>
            </div>
            <button
              onClick={() => {
                const nextMuted = !muted;
                updateSettings({ muted: nextMuted });
                if (!nextMuted) {
                  setTimeout(() => playSfx('cursor'), 10);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                muted
                  ? 'bg-rose-500/15 border-rose-500 text-rose-300 hover:bg-rose-500/25'
                  : 'bg-[#070B12] border-[#228DB8] text-slate-200 hover:border-cyan-300'
              }`}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
              {muted ? 'Muted' : 'Audio On'}
            </button>
          </div>

          <div className={`space-y-4 transition-opacity ${muted ? 'opacity-50' : ''}`}>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="music-volume-slider" className="font-medium text-slate-200">
                  Music Volume
                </label>
                <span className="font-mono-nums text-sky-300">{musicPct}%</span>
              </div>
              <input
                id="music-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={musicPct}
                onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) / 100 })}
                className="w-full h-2 rounded-lg appearance-none bg-[#070B12] border border-[#228DB8]/70 accent-[#FF7A1A] cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <label htmlFor="sfx-volume-slider" className="font-medium text-slate-200">
                  Sound Effects Volume
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono-nums text-amber-300">{sfxPct}%</span>
                  <button
                    type="button"
                    disabled={muted || sfxVolume <= 0}
                    onClick={() => playSfx('confirm')}
                    className="px-2 py-0.5 rounded border border-[#228DB8] bg-[#070B12] text-[11px] text-slate-200 hover:border-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Test
                  </button>
                </div>
              </div>
              <input
                id="sfx-volume-slider"
                type="range"
                min={0}
                max={100}
                step={5}
                value={sfxPct}
                onChange={(e) => updateSettings({ sfxVolume: Number(e.target.value) / 100 })}
                className="w-full h-2 rounded-lg appearance-none bg-[#070B12] border border-[#228DB8]/70 accent-[#FF7A1A] cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Gameplay Speed */}
        <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8] space-y-3">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-amber-400" />
            <h2 className="font-display text-base font-bold text-white">Play Speed</h2>
          </div>
          <p className="text-xs text-slate-400">
            Controls battle turn pacing, move animations, spawn intros, and rival entrances. Shortcut: <span className="font-mono-nums text-slate-200">S</span> in battle.
          </p>
          <div className="grid grid-cols-3 gap-2 pt-1">
            {SPEED_OPTIONS.map((opt) => {
              const active = battleSpeed === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => {
                    playSfx('cursor');
                    updateSettings({ battleSpeed: opt.value });
                  }}
                  className={`py-2.5 rounded-lg border-2 font-mono-nums text-sm font-bold transition-colors ${
                    active
                      ? 'bg-[#FF7A1A] text-slate-950 border-amber-300'
                      : 'bg-[#070B12] text-slate-200 border-[#228DB8] hover:border-cyan-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Sprite Manager */}
        <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-400" />
                <h2 className="font-display text-base font-bold text-white">Sprite Manager</h2>
              </div>
              <p className="text-xs text-slate-400 font-mono-nums">
                Source: {SPRITE_MODE_LABELS[spriteMode]} · {SPRITE_MANIFEST.totalFiles} bundled · {customCount} custom
              </p>
            </div>
            <button
              onClick={() => {
                playSfx('confirm');
                onOpenSpriteManager();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-semibold text-white hover:border-cyan-300 transition-colors whitespace-nowrap"
            >
              Open Sprite Manager
              <ChevronRight className="w-4 h-4 text-emerald-400" />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
