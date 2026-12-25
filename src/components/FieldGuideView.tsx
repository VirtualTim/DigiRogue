import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, Upload } from 'lucide-react';
import { ATTRIBUTE_STYLE, ELEMENT_COLOR } from '../data/moves';
import { SPECIES, SPECIES_LIST, STAGE_ORDER } from '../data/species';
import { CustomSpriteOverride, exportSaveJson, importSaveJson } from '../engine/storage';
import { Attribute, MetaSave, RunState, Stage } from '../types/game';
import { DigimonSprite } from './DigimonSprite';

interface FieldGuideViewProps {
  meta: MetaSave;
  activeRun: RunState | null;
  customSprites: Record<string, CustomSpriteOverride>;
  onImportSave: (meta: MetaSave, run: RunState | null) => void;
  onBack: () => void;
}

export const FieldGuideView: React.FC<FieldGuideViewProps> = ({
  meta,
  activeRun,
  customSprites,
  onImportSave,
  onBack,
}) => {
  const [stageFilter, setStageFilter] = useState<'ALL' | Stage>('ALL');
  const [attrFilter, setAttrFilter] = useState<'ALL' | Attribute>('ALL');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    meta.seenSpecies.find((id) => Boolean(SPECIES[id])) ?? null
  );
  const [backupMsg, setBackupMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const scrollRafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
    };
  }, []);

  const handleSelectSpecies = (id: string) => {
    if (!meta.seenSpecies.includes(id)) return;
    setSelectedId(id);
    if (window.innerWidth < 1024 && detailsRef.current) {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = null;
        detailsRef.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPECIES_LIST.filter((sp) => {
      if (stageFilter !== 'ALL' && sp.stage !== stageFilter) return false;
      if (attrFilter !== 'ALL' && sp.attribute !== attrFilter) return false;
      if (q && !sp.name.toLowerCase().includes(q) && !sp.element.toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => STAGE_ORDER.indexOf(a.stage) - STAGE_ORDER.indexOf(b.stage) || a.name.localeCompare(b.name));
  }, [stageFilter, attrFilter, query]);

  const selected = selectedId ? SPECIES[selectedId] ?? null : null;
  const seen = Boolean(selected && meta.seenSpecies.includes(selected.id));
  const scanPct = selected ? meta.scanProgress[selected.id] ?? 0 : 0;

  const handleExport = () => {
    const json = exportSaveJson(meta, activeRun);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digirogue-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Save file downloaded.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importSaveJson(text);
    if (res) {
      onImportSave(res.meta, res.run);
      setBackupMsg('Save restored successfully.');
    } else {
      setBackupMsg('Invalid save file format.');
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100 flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b-2 border-[#228DB8] bg-[#0D1626]">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <h1 className="font-display text-xl font-bold tracking-tight whitespace-nowrap">
            Field Guide
          </h1>
          <span className="text-xs font-mono-nums text-slate-400 hidden sm:inline">
            Seen {meta.seenSpecies.length}/{SPECIES_LIST.length} · Scans {meta.totalScans}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Save
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#070B12] border-2 border-[#228DB8] text-xs font-medium text-slate-200 hover:border-cyan-300 transition-colors whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            Import Save
          </button>
          <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleImport} className="hidden" />
        </div>
      </header>

      {backupMsg && (
        <div className="px-6 py-2 text-xs text-amber-300 bg-[#FF7A1A]/10 border-b border-amber-500/30">
          {backupMsg}
        </div>
      )}

      <div className="flex-1 max-w-[1400px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 p-6">
        <section className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search species or element..."
              className="px-3 py-2 rounded-lg bg-[#0D1626] border-2 border-[#228DB8] text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400 w-56"
            />
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 bg-[#0D1626] border-2 border-[#228DB8] rounded-lg max-w-full overflow-x-auto">
              {(['ALL', ...STAGE_ORDER] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStageFilter(st)}
                  className={`px-[7px] sm:px-[9px] py-[4.5px] text-xs rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    stageFilter === st ? 'bg-[#FF7A1A] text-slate-950 font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {st === 'ALL' ? 'All' : st}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 p-1 bg-[#0D1626] border-2 border-[#228DB8] rounded-lg">
              {(['ALL', 'Vaccine', 'Data', 'Virus', 'Free'] as const).map((at) => (
                <button
                  key={at}
                  onClick={() => setAttrFilter(at)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap ${
                    attrFilter === at ? 'bg-[#228DB8] text-white font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {at === 'ALL' ? 'All Attr' : at}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map((sp) => {
              const isSeen = meta.seenSpecies.includes(sp.id);
              const pct = meta.scanProgress[sp.id] ?? 0;
              return (
                <button
                  key={sp.id}
                  disabled={!isSeen}
                  onClick={() => handleSelectSpecies(sp.id)}
                  className={`p-3 rounded-lg border flex flex-col items-center transition-colors ${
                    !isSeen
                      ? 'bg-[#0D1626]/65 border-[#228DB8]/50 opacity-70 cursor-not-allowed'
                      : selectedId === sp.id
                      ? 'bg-[#13233A] border-amber-400'
                      : 'bg-[#0D1626] border-[#228DB8] hover:border-slate-500'
                  }`}
                >
                  <DigimonSprite
                    speciesId={sp.id}
                    size={62}
                    silhouette={!isSeen}
                    anim="idle"
                    spriteMode={meta.settings.spriteMode}
                    mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                    customSprites={customSprites}
                  />
                  <div className="mt-1.5 font-display text-xs font-semibold text-white truncate max-w-full">
                    {isSeen ? sp.name : 'Unknown'}
                  </div>
                  <div className="text-[11px] font-mono-nums text-slate-400">
                    {sp.stage} · {pct}%
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <aside ref={detailsRef} className="p-5 rounded-xl bg-[#0D1626] border-2 border-[#228DB8] h-fit sticky top-6 scroll-mt-4">
          {!selected || !seen ? (
            <div className="py-12 text-center space-y-2">
              <div className="font-display text-lg font-bold text-slate-300">Undiscovered</div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Encounter or scan Digimon during a run to unlock their Field Guide entry.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center text-center">
                <div className="w-32 h-32 rounded-lg bg-[#070B12] border-2 border-[#228DB8] flex items-center justify-center mb-3">
                  <DigimonSprite
                    speciesId={selected.id}
                    size={104}
                    spriteMode={meta.settings.spriteMode}
                    mirrorBaseUrl={meta.settings.mirrorBaseUrl}
                    customSprites={customSprites}
                  />
                </div>
                <h2 className="font-display text-2xl font-bold text-white">{selected.name}</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {selected.stage} ·{' '}
                  <span style={{ color: ATTRIBUTE_STYLE[selected.attribute].color }}>{selected.attribute}</span> ·{' '}
                  <span style={{ color: ELEMENT_COLOR[selected.element] }}>{selected.element}</span>
                </p>
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">{selected.lore}</p>
              </div>

              <div className="mt-5 pt-4 border-t-2 border-[#228DB8]">
                <div className="flex items-center justify-between text-xs font-mono-nums mb-1.5">
                  <span className="text-slate-400">Scan Data</span>
                  <span className={scanPct >= 100 ? 'text-emerald-400' : 'text-amber-400'}>{scanPct}%</span>
                </div>
                <div className="h-2 rounded-none bg-[#070B12] overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all"
                    style={{ width: `${Math.min(100, scanPct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t-2 border-[#228DB8] font-mono-nums text-xs">
                {Object.entries(selected.baseStats).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-slate-400 uppercase">{k}</span>
                    <span className="text-white font-semibold">{v}</span>
                  </div>
                ))}
              </div>

              {selected.evolutions.length > 0 && (
                <div className="mt-4 pt-4 border-t-2 border-[#228DB8]">
                  <div className="text-xs text-slate-400 mb-2">Digivolves Into</div>
                  <div className="flex flex-wrap gap-2">
                    {selected.evolutions.map((evo) => {
                      const target = SPECIES[evo.targetId];
                      if (!target) return null;
                      const targetSeen = meta.seenSpecies.includes(target.id);
                      return targetSeen ? (
                        <button
                          key={`${evo.targetId}_${evo.minLevel}`}
                          onClick={() => handleSelectSpecies(target.id)}
                          className="text-xs text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
                        >
                          {target.name} (Lv.{evo.minLevel})
                        </button>
                      ) : (
                        <span
                          key={`${evo.targetId}_${evo.minLevel}`}
                          className="text-xs text-slate-500"
                        >
                          Unknown (Lv.{evo.minLevel})
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {selected.degenerateTo.length > 0 && (
                <div className="mt-4 pt-4 border-t-2 border-[#228DB8]">
                  <div className="text-xs text-slate-400 mb-2">Degenerates To</div>
                  <div className="flex flex-wrap gap-2">
                    {selected.degenerateTo.map((id) => {
                      const target = SPECIES[id];
                      if (!target) return null;
                      const targetSeen = meta.seenSpecies.includes(target.id);
                      return targetSeen ? (
                        <button
                          key={id}
                          onClick={() => handleSelectSpecies(target.id)}
                          className="text-xs text-sky-300 hover:text-sky-200 underline underline-offset-2"
                        >
                          {target.name}
                        </button>
                      ) : (
                        <span key={id} className="text-xs text-slate-500">
                          Unknown
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
