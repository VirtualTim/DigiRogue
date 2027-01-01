import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';
import { ArenaAnchor } from './types';

interface BreathStreamVfxProps {
  from: ArenaAnchor;
  to: ArenaAnchor;
  dist: number;
  angleDeg: number;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return hex;
}

interface PuffSpec {
  txRatio: number;
  /** Offset near target; tight near mouth, organic flare toward impact */
  spreadFactor: number;
  w: number;
  h: number;
  delayMs: number;
  durMs: number;
  opacity: number;
  inner: string;
  mid: string;
  outer?: string;
}

/**
 * Pure compositor-only flamethrower / elemental breath stream.
 * No hard cone wedge — chained irregular radial-gradient flame tongues & billowing clouds
 * roar tightly out of the mouth and flare organically around the target.
 */
export const BreathStreamVfx: React.FC<BreathStreamVfxProps> = ({
  from,
  to,
  dist,
  angleDeg,
  spec,
  dur,
}) => {
  const scale = Math.min(1.42, Math.max(0.84, spec.scale));
  const flareSpread = Math.max(24, to.h * 0.28) * scale;
  const totalDur = Math.max(580, spec.durationMs);
  const puffDur = Math.round(totalDur * 0.56);

  const puffs: PuffSpec[] = [
    // Deep saturated outer billowing tongues (give rich fire/frost silhouette)
    { txRatio: 1.02, spreadFactor: -0.92, w: 86 * scale, h: 52 * scale, delayMs: 24, durMs: puffDur + 55, opacity: 0.88, inner: hexToRgba(spec.primary, 0.86), mid: hexToRgba(spec.secondary, 0.78), outer: hexToRgba(spec.secondary, 0.28) },
    { txRatio: 1.0, spreadFactor: 0.84, w: 84 * scale, h: 50 * scale, delayMs: 48, durMs: puffDur + 60, opacity: 0.88, inner: hexToRgba(spec.primary, 0.84), mid: hexToRgba(spec.secondary, 0.76), outer: hexToRgba(spec.secondary, 0.28) },
    { txRatio: 0.94, spreadFactor: -0.45, w: 88 * scale, h: 56 * scale, delayMs: 72, durMs: puffDur + 40, opacity: 0.94, inner: hexToRgba(spec.primary, 0.92), mid: hexToRgba(spec.secondary, 0.72) },
    { txRatio: 1.06, spreadFactor: 0.38, w: 92 * scale, h: 58 * scale, delayMs: 96, durMs: puffDur + 55, opacity: 0.92, inner: hexToRgba(spec.primary, 0.9), mid: hexToRgba(spec.secondary, 0.72) },
    { txRatio: 0.88, spreadFactor: 0.62, w: 78 * scale, h: 46 * scale, delayMs: 122, durMs: puffDur + 30, opacity: 0.88, inner: hexToRgba(spec.primary, 0.86), mid: hexToRgba(spec.secondary, 0.74) },
    { txRatio: 0.92, spreadFactor: -0.68, w: 80 * scale, h: 48 * scale, delayMs: 150, durMs: puffDur + 35, opacity: 0.88, inner: hexToRgba(spec.primary, 0.86), mid: hexToRgba(spec.secondary, 0.74) },

    // Tight roaring flame body chained along the spine
    { txRatio: 0.78, spreadFactor: -0.14, w: 74 * scale, h: 40 * scale, delayMs: 14, durMs: Math.round(puffDur * 0.88), opacity: 0.95, inner: hexToRgba(spec.accent, 0.9), mid: hexToRgba(spec.primary, 0.84) },
    { txRatio: 0.64, spreadFactor: 0.16, w: 66 * scale, h: 36 * scale, delayMs: 56, durMs: Math.round(puffDur * 0.84), opacity: 0.94, inner: hexToRgba(spec.accent, 0.9), mid: hexToRgba(spec.primary, 0.86) },
    { txRatio: 0.84, spreadFactor: 0.22, w: 72 * scale, h: 42 * scale, delayMs: 108, durMs: Math.round(puffDur * 0.9), opacity: 0.92, inner: hexToRgba(spec.accent, 0.78), mid: hexToRgba(spec.primary, 0.86) },
    { txRatio: 0.72, spreadFactor: -0.26, w: 68 * scale, h: 38 * scale, delayMs: 162, durMs: Math.round(puffDur * 0.86), opacity: 0.9, inner: hexToRgba(spec.accent, 0.76), mid: hexToRgba(spec.primary, 0.86) },

    // Trailing tongues keeping the stream fierce through the end
    { txRatio: 0.98, spreadFactor: -0.08, w: 86 * scale, h: 50 * scale, delayMs: 196, durMs: Math.round(puffDur * 0.92), opacity: 0.9, inner: hexToRgba(spec.primary, 0.9), mid: hexToRgba(spec.secondary, 0.72) },
    { txRatio: 0.56, spreadFactor: 0.08, w: 60 * scale, h: 32 * scale, delayMs: 220, durMs: Math.round(puffDur * 0.8), opacity: 0.92, inner: hexToRgba(spec.accent, 0.88), mid: hexToRgba(spec.primary, 0.82) },
    { txRatio: 0.86, spreadFactor: 0.34, w: 78 * scale, h: 46 * scale, delayMs: 248, durMs: Math.round(puffDur * 0.84), opacity: 0.84, inner: hexToRgba(spec.primary, 0.84), mid: hexToRgba(spec.secondary, 0.68) },
    { txRatio: 0.76, spreadFactor: -0.38, w: 74 * scale, h: 44 * scale, delayMs: 278, durMs: Math.round(puffDur * 0.82), opacity: 0.78, inner: hexToRgba(spec.primary, 0.78), mid: hexToRgba(spec.secondary, 0.66) },
  ];

  const sparks = [
    { txRatio: 1.1, spreadFactor: -1.18, size: 8, delayMs: 55, durMs: Math.round(puffDur * 0.82), color: spec.accent },
    { txRatio: 1.16, spreadFactor: 1.05, size: 7, delayMs: 85, durMs: Math.round(puffDur * 0.88), color: spec.accent },
    { txRatio: 1.06, spreadFactor: -0.7, size: 9, delayMs: 120, durMs: Math.round(puffDur * 0.78), color: spec.primary },
    { txRatio: 1.22, spreadFactor: 0.48, size: 6, delayMs: 155, durMs: Math.round(puffDur * 0.86), color: spec.accent },
    { txRatio: 1.14, spreadFactor: -0.2, size: 8, delayMs: 185, durMs: Math.round(puffDur * 0.8), color: spec.accent },
    { txRatio: 1.08, spreadFactor: 1.24, size: 7, delayMs: 215, durMs: Math.round(puffDur * 0.85), color: spec.primary },
    { txRatio: 1.15, spreadFactor: -0.88, size: 6, delayMs: 245, durMs: Math.round(puffDur * 0.82), color: spec.accent },
    { txRatio: 1.04, spreadFactor: 0.78, size: 8, delayMs: 275, durMs: Math.round(puffDur * 0.78), color: spec.accent },
  ];

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: from.x,
        top: from.y,
        width: 0,
        height: 0,
        transformOrigin: '0px 0px',
        rotate: `${angleDeg}deg`,
      }}
    >
      {/* Compact bright ignition flare at the mouth */}
      <div
        className="absolute rounded-full"
        style={{
          left: 0,
          top: 0,
          width: 40 * scale,
          height: 28 * scale,
          background: `radial-gradient(ellipse, ${hexToRgba(spec.accent, 0.96)} 0%, ${hexToRgba(spec.primary, 0.78)} 40%, transparent 74%)`,
          willChange: 'transform, opacity',
          animation: `vfx-impact-pop ${dur(Math.round(totalDur * 0.56))} ease-out both`,
        }}
      />

      {/* Narrow organic pilot lick right at the mouth (no wide flashlight cone) */}
      <div
        className="absolute rounded-full"
        style={{
          left: 0,
          top: 0,
          width: Math.max(58, dist * 0.34),
          height: Math.max(18, to.h * 0.2) * scale,
          transformOrigin: '0% 50%',
          background: `linear-gradient(to right, ${hexToRgba(spec.accent, 0.96)} 0%, ${hexToRgba(spec.primary, 0.85)} 45%, ${hexToRgba(spec.secondary, 0.25)} 82%, transparent 100%)`,
          willChange: 'transform, opacity',
          animation: `vfx-breath-jet ${dur(Math.round(totalDur * 0.72))} cubic-bezier(0.16, 1, 0.3, 1) both`,
        }}
      />

      {/* Chained billowing flame/frost puffs */}
      {puffs.map((p, i) => {
        const stopBg = p.outer
          ? `radial-gradient(ellipse at 36% 50%, ${p.inner} 0%, ${p.mid} 40%, ${p.outer} 64%, transparent 78%)`
          : `radial-gradient(ellipse at 36% 50%, ${p.inner} 0%, ${p.mid} 44%, transparent 74%)`;
        return (
          <div
            key={`bp-${i}`}
            className="absolute rounded-full"
            style={{
              left: 0,
              top: 0,
              width: p.w,
              height: p.h,
              background: stopBg,
              willChange: 'transform, opacity',
              ['--bx' as string]: `${Math.round(dist * p.txRatio)}px`,
              ['--by' as string]: `${Math.round(flareSpread * p.spreadFactor * p.txRatio)}px`,
              ['--bopa' as string]: p.opacity,
              animation: `vfx-breath-puff ${dur(p.durMs)} cubic-bezier(0.22, 0.84, 0.36, 1) ${dur(p.delayMs)} both`,
            }}
          />
        );
      })}

      {/* Rich engulfing wash wrapping around the target */}
      <div
        className="absolute rounded-full"
        style={{
          left: dist,
          top: 0,
          width: Math.max(88, to.h * 1.05) * scale,
          height: Math.max(76, to.h * 0.9) * scale,
          background: `radial-gradient(ellipse, ${hexToRgba(spec.accent, 0.42)} 0%, ${hexToRgba(spec.primary, 0.74)} 34%, ${hexToRgba(spec.secondary, 0.56)} 60%, transparent 76%)`,
          willChange: 'transform, opacity',
          animation: `vfx-impact-pop ${dur(Math.round(totalDur * 0.58))} ease-out ${dur(Math.max(60, spec.impactMs - 40))} both`,
        }}
      />

      {/* Fast flying embers / frost shards */}
      {sparks.map((s, i) => (
        <div
          key={`bs-${i}`}
          className="absolute rounded-full"
          style={{
            left: 0,
            top: 0,
            width: s.size * 1.75,
            height: s.size * 0.68,
            background: `radial-gradient(ellipse, ${hexToRgba(s.color, 0.95)} 0%, ${hexToRgba(spec.primary, 0.45)} 58%, transparent 100%)`,
            willChange: 'transform, opacity',
            ['--sx' as string]: `${Math.round(dist * s.txRatio)}px`,
            ['--sy' as string]: `${Math.round(flareSpread * s.spreadFactor * s.txRatio)}px`,
            animation: `vfx-breath-spark ${dur(s.durMs)} ease-out ${dur(s.delayMs)} both`,
          }}
        />
      ))}
    </div>
  );
};
