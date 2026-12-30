import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, RefreshCw, Trash2, Upload } from 'lucide-react';
import { isSpeciesId, SPECIES, SPECIES_LIST, SpeciesId } from '../data/species';
import { SPRITE_REPO } from '../data/spriteRepo';
import { getManifestCoverage, normalizeSpriteKey, SPRITE_MANIFEST } from '../engine/spriteResolver';
import {
  clearAllCustomSprites,
  CustomSpriteOverride,
  deleteCustomSprite,
  saveCustomSprite,
} from '../engine/storage';
import { MetaSave, SpriteAnimState, SpriteSourceMode } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

interface SpriteManagerViewProps {
  meta: MetaSave;
  customSprites: Record<string, CustomSpriteOverride>;
  onUpdateMeta: (meta: MetaSave) => void;
  onRefreshCustomSprites: () => Promise<void>;
  onBack: () => void;
}

const MODES: { id: SpriteSourceMode; label: string; desc: string }[] = [
  { id: 'auto', label: 'Auto (Recommended)', desc: `Custom override → Bundled ${SPRITE_REPO.split('/')[0]} repo → Mirror URL → Pixel Canvas.` },
  { id: 'bundled', label: 'Bundled Repo', desc: 'Use only build-time synced animated GIFs.' },
  { id: 'mirror', label: 'Remote Mirror', desc: 'Load directly from the configured GitHub / CDN URL.' },
  { id: 'custom', label: 'Custom Uploads', desc: 'Use your drag-and-dropped IndexedDB sprite files.' },
  { id: 'canvas', label: 'Built-in Pixel Art', desc: 'Offline procedural 2-frame DS-style pixel canvas.' },
];

export const SpriteManagerView: React.FC<SpriteManagerViewProps> = ({
  meta,
  customSprites,
  onUpdateMeta,
  onRefreshCustomSprites,
  onBack,
}) => {
  const [mirrorUrl, setMirrorUrl] = useState(meta.settings.mirrorBaseUrl);
  const [testResult, setTestResult] = useState<string>('');
  const [testing, setTesting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [previewId, setPreviewId] = useState<SpeciesId>('agumon');
  const [previewAnim, setPreviewAnim] = useState<SpriteAnimState>('idle');
  const [manualTarget, setManualTarget] = useState('agumon');
  const fileRef = useRef<HTMLInputElement>(null);
  const previewAnimTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const mirrorTestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      mirrorTestSeqRef.current += 1;
      if (previewAnimTimerRef.current !== null) {
        window.clearTimeout(previewAnimTimerRef.current);
        previewAnimTimerRef.current = null;
      }
    };
  }, []);

  const coverage = useMemo(
    () => getManifestCoverage(SPECIES_LIST.map((s) => s.spriteKey)),
    []
  );

  const customCount = Object.keys(customSprites).length;

  const setMode = (mode: SpriteSourceMode) => {
    onUpdateMeta({
      ...meta,
      settings: { ...meta.settings, spriteMode: mode },
    });
  };

  const saveMirror = () => {
    onUpdateMeta({
      ...meta,
      settings: { ...meta.settings, mirrorBaseUrl: mirrorUrl.trim() },
    });
    setTestResult('Mirror base URL saved.');
  };

  const testMirror = async () => {
    const seq = ++mirrorTestSeqRef.current;
    setTesting(true);
    setTestResult('');
    const base = mirrorUrl.trim().replace(/\/+$/, '');
    const probe = `${base}/rookie/Agumon.gif`;
    try {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load'));
        img.src = probe;
      });
      if (!mountedRef.current || mirrorTestSeqRef.current !== seq) return;
      setTestResult('Connection succeeded — Agumon.gif loaded.');
    } catch {
      if (!mountedRef.current || mirrorTestSeqRef.current !== seq) return;
      setTestResult('Could not reach Agumon.gif from that URL. Bundled/Canvas fallback stays active.');
    } finally {
      if (mountedRef.current && mirrorTestSeqRef.current === seq) {
        setTesting(false);
      }
    }
  };

  const handleFiles = async (files: FileList | null, forceSpeciesKey?: string) => {
    if (!files || files.length === 0) return;
    let imported = 0;
    for (const file of Array.from(files)) {
      if (!/\.(gif|png|webp|jpg|jpeg)$/i.test(file.name)) continue;
      const stem = file.name.replace(/\.[^.]+$/, '');
      const key = forceSpeciesKey ? normalizeSpriteKey(forceSpeciesKey) : normalizeSpriteKey(stem);
      const dataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      await saveCustomSprite({
        speciesKey: key,
        filename: file.name,
        dataUrl,
        uploadedAt: new Date().toISOString(),
      });
      imported += 1;
    }
    await onRefreshCustomSprites();
    setUploadStatus(`Imported ${imported} sprite file(s) into local IndexedDB.`);
  };

  const handleClearCustom = async () => {
    await clearAllCustomSprites();
    await onRefreshCustomSprites();
    setUploadStatus('Cleared all custom IndexedDB overrides.');
  };

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col">
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#228DB8] bg-[#0D1626]">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            Sprite Manager
          </h1>
        </div>
        <div className="text-xs font-mono-nums text-emerald-400">
          Manifest: {coverage.matched}/{coverage.total} roster matched
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          {/* Build-time sync report */}
          <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Build-Time Repository Sync
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Source: <span className="font-mono-nums text-amber-300">{SPRITE_REPO}</span>
                </p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t-2 border-[#228DB8] text-xs font-mono-nums">
              <div>
                <div className="text-slate-400">Bundled Files</div>
                <div className="text-white text-base font-semibold">{SPRITE_MANIFEST.totalFiles}</div>
              </div>
              <div>
                <div className="text-slate-400">Roster Coverage</div>
                <div className="text-emerald-400 text-base font-semibold">
                  {coverage.matched}/{coverage.total}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Repo Commit</div>
                <div className="text-white text-base font-semibold">{SPRITE_MANIFEST.commit || 'offline'}</div>
              </div>
              <div>
                <div className="text-slate-400">Custom Overrides</div>
                <div className="text-sky-300 text-base font-semibold">{customCount}</div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">
              Sprites are credited to AngelOfHope (With the Will) and preserved by E-M-B-E-R. Run <span className="font-mono-nums text-slate-200">npm run sync-sprites</span> to refresh locally.
            </p>
          </section>

          {/* Source Mode Selector */}
          <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
            <h2 className="font-display text-base font-bold text-white mb-3">Active Sprite Mode</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MODES.map((m) => {
                const active = meta.settings.spriteMode === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      active
                        ? 'bg-[#FF7A1A]/15 border-amber-400'
                        : 'bg-[#070B12] border-[#228DB8] hover:border-slate-500'
                    }`}
                  >
                    <div className="text-xs font-semibold text-white">{m.label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{m.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Remote Mirror URL */}
          <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
            <h2 className="font-display text-base font-bold text-white mb-1">Remote Mirror URL</h2>
            <p className="text-xs text-slate-400 mb-3">
              Used when running in mirror mode or if a bundled asset is unavailable.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={mirrorUrl}
                onChange={(e) => setMirrorUrl(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-mono-nums text-white focus:outline-none focus:border-amber-400"
              />
              <button
                onClick={saveMirror}
                className="px-4 py-2 rounded-lg bg-[#FF7A1A] text-slate-950 text-xs font-semibold hover:bg-[#FF9442] transition-colors whitespace-nowrap"
              >
                Save URL
              </button>
              <button
                onClick={testMirror}
                disabled={testing}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 transition-colors whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
                Test
              </button>
            </div>
            {testResult && <p className="mt-2 text-xs text-amber-300">{testResult}</p>}
          </section>

          {/* Drag-and-drop IndexedDB Importer */}
          <section className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-base font-bold text-white">Custom Override Importer</h2>
              {customCount > 0 && (
                <button
                  onClick={handleClearCustom}
                  className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All ({customCount})
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
              <span className="text-slate-400">Single-file manual target:</span>
              <select
                value={manualTarget}
                onChange={(e) => setManualTarget(e.target.value)}
                className="px-2.5 py-1.5 rounded bg-[#070B12] border-2 border-[#228DB8] text-xs text-white"
              >
                {SPECIES_LIST.map((s) => (
                  <option key={s.id} value={s.spriteKey}>
                    {s.name} ({s.spriteKey})
                  </option>
                ))}
              </select>
            </div>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFiles(e.dataTransfer.files);
              }}
              onClick={() => fileRef.current?.click()}
              className="p-8 rounded-lg border-2 border-dashed border-[#228DB8] hover:border-cyan-300 bg-[#070B12]/70 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
            >
              <Upload className="w-7 h-7 text-amber-400 mb-2" />
              <div className="text-sm font-medium text-white">
                Drop animated GIFs or PNGs here (or click to browse)
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Filenames are auto-matched to Digimon species and stored permanently in browser IndexedDB.
              </div>
              <input
                ref={fileRef}
                type="file"
                multiple
                accept=".gif,.png,.webp,.jpg,.jpeg"
                onChange={(e) => handleFiles(e.target.files, e.target.files?.length === 1 ? manualTarget : undefined)}
                className="hidden"
              />
            </div>
            {uploadStatus && <p className="mt-2 text-xs text-emerald-400">{uploadStatus}</p>}

            {customCount > 0 && (
              <div className="mt-4 pt-3 border-t-2 border-[#228DB8] flex flex-wrap gap-2">
                {Object.values(customSprites).map((ov) => (
                  <div
                    key={ov.speciesKey}
                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#070B12] border-2 border-[#228DB8] text-xs"
                  >
                    <span className="text-slate-200">{ov.speciesKey}</span>
                    <button
                      onClick={async () => {
                        await deleteCustomSprite(ov.speciesKey);
                        await onRefreshCustomSprites();
                      }}
                      className="text-slate-400 hover:text-rose-400"
                      aria-label={`Remove ${ov.speciesKey}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Live 4-State Preview */}
        <aside className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8] h-fit sticky top-6">
          <h2 className="font-display text-base font-bold text-white mb-3">Live Sprite Preview</h2>
          <select
            value={previewId}
            onChange={(e) => {
              if (isSpeciesId(e.target.value)) setPreviewId(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs text-white mb-4"
          >
            {SPECIES_LIST.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.stage}
              </option>
            ))}
          </select>

          <div className="h-52 rounded-lg bg-[#070B12] border-2 border-[#228DB8] flex items-center justify-center mb-4 overflow-hidden">
            <DigimonSprite
              speciesId={previewId}
              size={128}
              anim={previewAnim}
              spriteMode={meta.settings.spriteMode}
              mirrorBaseUrl={meta.settings.mirrorBaseUrl}
              customSprites={customSprites}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['idle', 'Idle'],
                ['attack-right', 'Attack'],
                ['hit', 'Hit'],
                ['faint', 'Faint'],
              ] as [SpriteAnimState, string][]
            ).map(([state, label]) => (
              <button
                key={state}
                onClick={() => {
                  if (previewAnimTimerRef.current !== null) {
                    window.clearTimeout(previewAnimTimerRef.current);
                    previewAnimTimerRef.current = null;
                  }
                  setPreviewAnim('idle');
                  previewAnimTimerRef.current = window.setTimeout(() => {
                    previewAnimTimerRef.current = null;
                    setPreviewAnim(state);
                  }, 20);
                }}
                className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  previewAnim === state
                    ? 'bg-[#FF7A1A] text-slate-950 border-amber-400'
                    : 'bg-[#070B12] text-slate-200 border-[#228DB8] hover:border-slate-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 text-[11px] text-slate-400 font-mono-nums">
            Key: {SPECIES[previewId].spriteKey}
          </div>
        </aside>
      </main>
    </div>
  );
};
