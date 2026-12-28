import { Music } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { BGM_TRACKS } from '../data/bgmTracks';
import { BIOME_ORDER, BIOMES } from '../data/biomes';
import { ELEMENT_COLOR } from '../data/moves';
import { BgmIntensity, clearBgmPreview, setBgmPreview } from '../engine/bgm';
import { BiomeId } from '../types/game';
import { ElementIcon } from './TutorialModal';

const PREVIEW_LEVELS: readonly { level: BgmIntensity; label: string }[] = [
  { level: 0, label: 'Calm' },
  { level: 1, label: 'Battle' },
  { level: 2, label: 'Boss' },
  { level: 3, label: 'Overdrive' },
];

const START_BIOMES: BiomeId[] = ['file_forest', 'zero_plaza'];

const ATTR_COLOR: Record<string, string> = {
  Vaccine: '#fbbf24',
  Virus: '#f43f5e',
  Data: '#34d399',
};

const INCOMING_BIOMES: Record<BiomeId, BiomeId[]> = BIOME_ORDER.reduce((acc, id) => {
  acc[id] = [];
  return acc;
}, {} as Record<BiomeId, BiomeId[]>);

for (const fromId of BIOME_ORDER) {
  for (const toId of BIOMES[fromId].nextBiomes) {
    if (INCOMING_BIOMES[toId] && !INCOMING_BIOMES[toId].includes(fromId)) {
      INCOMING_BIOMES[toId].push(fromId);
    }
  }
}

const NODE_W = 134;
const NODE_H = 44;
const FLOW_W = 924;
const FLOW_H = 505;

const NODE_POS: Record<BiomeId, { x: number; y: number }> = {
  // START (W1, 50% / 50%)
  file_forest: { x: 310, y: 50 },
  zero_plaza: { x: 614, y: 50 },
  // W11+ (Depth 1)
  amber_canyon: { x: 168, y: 170 },
  frost_server: { x: 364, y: 170 },
  sky_archive: { x: 560, y: 170 },
  chrome_foundry: { x: 756, y: 170 },
  // W21+ (Depth 2)
  volcanic_core: { x: 138, y: 310 },
  deep_net_sea: { x: 300, y: 310 },
  circuit_grid: { x: 462, y: 310 },
  twilight_citadel: { x: 624, y: 310 },
  shadow_abyss: { x: 786, y: 310 },
  // W31+ (Depth 3 — Attribute sectors)
  vaccine_sanctum: { x: 240, y: 452 },
  data_nexus: { x: 462, y: 452 },
  virus_core: { x: 684, y: 452 },
};

interface FlowEdge {
  from: BiomeId;
  to: BiomeId;
  key: string;
  d: string;
  isBidirectional: boolean;
}

function clipToRectEdge(
  cx: number,
  cy: number,
  tx: number,
  ty: number,
  hw: number,
  hh: number
): { x: number; y: number } {
  const dx = tx - cx;
  const dy = ty - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };
  const scaleX = dx !== 0 ? hw / Math.abs(dx) : Infinity;
  const scaleY = dy !== 0 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(scaleX, scaleY);
  return { x: cx + dx * t, y: cy + dy * t };
}

const FLOW_EDGES: FlowEdge[] = (() => {
  const edgeSet = new Set<string>();
  for (const fromId of BIOME_ORDER) {
    for (const toId of BIOMES[fromId].nextBiomes) {
      edgeSet.add(`${fromId}->${toId}`);
    }
  }

  const edges: FlowEdge[] = [];
  for (const fromId of BIOME_ORDER) {
    for (const toId of BIOMES[fromId].nextBiomes) {
      const a = NODE_POS[fromId];
      const b = NODE_POS[toId];
      const isBidirectional = edgeSet.has(`${toId}->${fromId}`);
      const sameRow = Math.abs(a.y - b.y) < 1;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      let cpx = (a.x + b.x) / 2;
      let cpy = (a.y + b.y) / 2;

      if (sameRow && Math.abs(dx) > 200) {
        // Arc skip edges beneath the row so they don't pass through middle nodes.
        cpy += 58 + (Math.abs(dx) > 300 ? 18 : 0);
      } else if (dy < -250) {
        // Long upward loop-back edges swing gently to the outer margin.
        cpx += a.x < FLOW_W / 2 ? -96 : 96;
      } else if (isBidirectional) {
        // Offset reverse edges to opposite sides so both arrowheads stay visible.
        const offset = 16;
        cpx += nx * offset;
        cpy += ny * offset;
      } else if (Math.abs(dx) > 10 && Math.abs(dy) > 10) {
        const offset = 10;
        cpx += nx * offset;
        cpy += ny * offset;
      }

      const start = clipToRectEdge(a.x, a.y, cpx, cpy, NODE_W / 2 + 2, NODE_H / 2 + 2);
      const end = clipToRectEdge(b.x, b.y, cpx, cpy, NODE_W / 2 + 5, NODE_H / 2 + 5);

      edges.push({
        from: fromId,
        to: toId,
        key: `${fromId}->${toId}`,
        d: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} Q ${cpx.toFixed(1)} ${cpy.toFixed(1)} ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        isBidirectional,
      });
    }
  }
  return edges;
})();

export const TutorialSectorMapTab: React.FC = () => {
  const [selectedBiome, setSelectedBiome] = useState<BiomeId>('file_forest');
  const [showAllEdges, setShowAllEdges] = useState(false);
  const [previewIntensity, setPreviewIntensity] = useState<BgmIntensity>(1);

  useEffect(() => {
    setBgmPreview(selectedBiome, previewIntensity);
  }, [selectedBiome, previewIntensity]);

  useEffect(() => {
    return () => {
      clearBgmPreview();
    };
  }, []);

  const active = BIOMES[selectedBiome];
  const activeTrack = BGM_TRACKS[selectedBiome];
  const outgoing = active.nextBiomes;
  const incoming = INCOMING_BIOMES[selectedBiome] ?? [];

  const backgroundEdges = FLOW_EDGES.filter(
    (e) => e.from !== selectedBiome && e.to !== selectedBiome
  );
  const incomingEdges = FLOW_EDGES.filter((e) => e.to === selectedBiome);
  const outgoingEdges = FLOW_EDGES.filter((e) => e.from === selectedBiome);

  return (
    <div className="space-y-2.5">
      {/* Top controls & legend */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-nums">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <span className="w-2.5 h-2.5 rounded-sm border-2 border-[#FF7A1A] bg-[#FF7A1A]/20" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <span className="w-3.5 h-0.5 bg-emerald-400 inline-block" />
            Leads to ({outgoing.length})
          </span>
          <span className="inline-flex items-center gap-1 text-sky-300">
            <span className="w-3.5 h-0.5 border-t-2 border-dashed border-sky-400 inline-block" />
            Reached from ({incoming.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowAllEdges((v) => !v)}
          className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap ${
            showAllEdges
              ? 'bg-[#228DB8]/25 border-cyan-300 text-white'
              : 'bg-[#070B12] border-[#228DB8]/70 text-slate-300 hover:border-cyan-300 hover:text-white'
          }`}
        >
          {showAllEdges ? 'Dim Other Arrows' : 'Show All Arrows'}
        </button>
      </div>

      {/* Scrollable SVG Flowchart */}
      <div className="rounded-lg bg-[#070B12] border-2 border-[#228DB8]/80 overflow-x-auto">
        <svg
          viewBox={`0 0 ${FLOW_W} ${FLOW_H}`}
          role="img"
          aria-label="Digital World sector transition flowchart"
          className="w-full min-w-[760px] h-auto block select-none"
        >
          <defs>
            <marker id="flow-arr-dim" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#64748b" />
            </marker>
            <marker id="flow-arr-out" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#34d399" />
            </marker>
            <marker id="flow-arr-in" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
              <path d="M 0 1 L 9 5 L 0 9 z" fill="#38bdf8" />
            </marker>
          </defs>

          {/* Subtle tier labels */}
          <text x="16" y="47" fill="#fbbf24" fontSize="9.5" fontFamily="monospace" fontWeight="700" opacity="0.9">
            START
          </text>
          <text x="16" y="59" fill="#fbbf24" fontSize="8.5" fontFamily="monospace" opacity="0.72">
            50% / 50%
          </text>
          <text x="16" y="174" fill="#94a3b8" fontSize="9.5" fontFamily="monospace" opacity="0.7">
            W11+
          </text>
          <text x="16" y="314" fill="#94a3b8" fontSize="9.5" fontFamily="monospace" opacity="0.7">
            W21+
          </text>
          <text x="16" y="449" fill="#c4b5fd" fontSize="9.5" fontFamily="monospace" fontWeight="700" opacity="0.85">
            W31+
          </text>
          <text x="16" y="461" fill="#c4b5fd" fontSize="8.5" fontFamily="monospace" opacity="0.7">
            ATTR
          </text>

          {/* Background edges */}
          {backgroundEdges.map((edge) => (
            <path
              key={edge.key}
              d={edge.d}
              fill="none"
              stroke="#64748b"
              strokeWidth={showAllEdges ? 1.5 : 1}
              strokeOpacity={showAllEdges ? 0.55 : 0.2}
              markerEnd="url(#flow-arr-dim)"
            />
          ))}

          {/* Incoming edges to selected sector */}
          {incomingEdges.map((edge) => (
            <path
              key={edge.key}
              d={edge.d}
              fill="none"
              stroke="#38bdf8"
              strokeWidth={2.2}
              strokeDasharray="5 3"
              strokeOpacity={0.92}
              markerEnd="url(#flow-arr-in)"
            />
          ))}

          {/* Outgoing edges from selected sector */}
          {outgoingEdges.map((edge) => (
            <path
              key={edge.key}
              d={edge.d}
              fill="none"
              stroke="#34d399"
              strokeWidth={2.6}
              strokeOpacity={0.98}
              markerEnd="url(#flow-arr-out)"
            />
          ))}

          {/* Biome nodes */}
          {BIOME_ORDER.map((bId) => {
            const b = BIOMES[bId];
            const pos = NODE_POS[bId];
            const isSelected = bId === selectedBiome;
            const isOut = outgoing.includes(bId);
            const isIn = incoming.includes(bId);
            const isStart = START_BIOMES.includes(bId);
            const badgeLabel = (b.ambientAttribute ?? b.ambientElement).toUpperCase();
            const elemColor = b.ambientAttribute
              ? ATTR_COLOR[b.ambientAttribute]
              : ELEMENT_COLOR[b.ambientElement];
            const border = isSelected
              ? '#FF7A1A'
              : isOut
              ? '#34d399'
              : isIn
              ? '#38bdf8'
              : '#228DB8';
            const fill = isSelected
              ? '#26170b'
              : isOut
              ? '#0b241f'
              : isIn
              ? '#0b1e30'
              : '#0D1626';
            const opacity = !isSelected && !isOut && !isIn && !showAllEdges ? 0.62 : 1;

            return (
              <g
                key={bId}
                transform={`translate(${pos.x - NODE_W / 2}, ${pos.y - NODE_H / 2})`}
                onClick={() => setSelectedBiome(bId)}
                className="cursor-pointer"
                style={{ opacity }}
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={8}
                  fill={fill}
                  stroke={border}
                  strokeWidth={isSelected ? 2.8 : isOut || isIn ? 2.2 : 1.4}
                />
                <rect
                  x={1.5}
                  y={8}
                  width={4}
                  height={NODE_H - 16}
                  rx={2}
                  fill={elemColor}
                />
                <text
                  x={NODE_W / 2 + 2}
                  y={19}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="700"
                >
                  {b.name}
                </text>
                <text
                  x={NODE_W / 2 + 2}
                  y={33}
                  textAnchor="middle"
                  fill={isSelected ? '#fdba74' : isOut ? '#6ee7b7' : isIn ? '#7dd3fc' : elemColor}
                  fontSize="9.5"
                  fontFamily="monospace"
                  fontWeight="600"
                >
                  {isSelected
                    ? isStart
                      ? 'START 50% · HERE'
                      : 'SELECTED'
                    : isOut
                    ? `NEXT · ${badgeLabel}`
                    : isIn
                    ? `PREV · ${badgeLabel}`
                    : isStart
                    ? `START 50% · ${badgeLabel}`
                    : badgeLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mobile pan hint */}
      <p className="sm:hidden text-[10px] text-center text-slate-400">
        Swipe horizontally on the flowchart to see all sectors.
      </p>

      {/* Selected Sector quick-info bar */}
      <div className="rounded-lg bg-[#070B12] border border-[#228DB8]/70 p-2.5 space-y-2 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-6 h-6 rounded-md flex items-center justify-center border shrink-0"
              style={{
                borderColor: `${active.ambientAttribute ? ATTR_COLOR[active.ambientAttribute] : ELEMENT_COLOR[active.ambientElement]}88`,
                backgroundColor: `${active.ambientAttribute ? ATTR_COLOR[active.ambientAttribute] : ELEMENT_COLOR[active.ambientElement]}18`,
              }}
            >
              <ElementIcon element={active.ambientElement} className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0">
              <span className="font-display font-bold text-white">{active.name}</span>
              {active.ambientAttribute && (
                <span
                  className="ml-1.5 text-[10px] font-mono-nums uppercase font-semibold"
                  style={{ color: ATTR_COLOR[active.ambientAttribute] }}
                >
                  {active.ambientAttribute}
                </span>
              )}
              <span className="text-slate-400"> · {active.subtitle}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1 shrink-0">
            <span className="text-[10px] font-mono-nums text-emerald-300 mr-0.5">→</span>
            {outgoing.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedBiome(id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-400/50 text-[11px] text-emerald-100 hover:border-emerald-300 transition-colors whitespace-nowrap"
              >
                {BIOMES[id].name}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#228DB8]/30">
          <div className="inline-flex items-center gap-1.5 text-[11px] text-sky-300 min-w-0">
            <Music className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span className="truncate font-medium text-slate-200">{activeTrack.title}</span>
            <span className="text-[10px] font-mono-nums text-slate-400 shrink-0">{activeTrack.bpm} BPM</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {PREVIEW_LEVELS.map(({ level, label }) => {
              const isOn = previewIntensity === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPreviewIntensity(level)}
                  className={`px-2 py-0.5 rounded-md border text-[10px] font-mono-nums font-semibold transition-colors whitespace-nowrap ${
                    isOn
                      ? level === 3
                        ? 'bg-[#FF7A1A] border-[#FF7A1A] text-slate-950'
                        : level === 2
                        ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                        : 'bg-[#228DB8]/30 border-cyan-300 text-white'
                      : 'bg-[#0B111C] border-[#228DB8]/50 text-slate-400 hover:text-slate-100 hover:border-cyan-300/70'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
