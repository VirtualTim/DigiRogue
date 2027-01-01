import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';

export const ImpactBurst: React.FC<{
  x: number;
  y: number;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
  delay: number;
  crit: boolean;
}> = ({ x, y, spec, dur, delay, crit }) => {
  const sparkCount = crit ? 10 : 6;
  const radius = (crit ? 68 : 48) * spec.scale;
  return (
    <div className="pointer-events-none absolute" style={{ left: x, top: y }}>
      {/* Central flash pop */}
      <div
        className="absolute rounded-full"
        style={{
          width: 44 * spec.scale,
          height: 44 * spec.scale,
          background: `radial-gradient(circle, ${spec.accent} 0%, ${spec.primary} 48%, transparent 75%)`,
          animation: `vfx-impact-pop ${dur(280)} ease-out ${dur(delay)} both`,
          willChange: 'transform, opacity',
        }}
      />
      {/* Shockwave ring */}
      <div
        className="absolute rounded-full border-2"
        style={{
          width: 42 * spec.scale,
          height: 42 * spec.scale,
          borderColor: crit ? '#fde047' : spec.primary,
          boxShadow: `0 0 12px ${spec.primary}`,
          ['--max-scale' as string]: crit ? 2.8 : 2.1,
          animation: `vfx-ring-expand ${dur(360)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(delay)} both`,
          willChange: 'transform, opacity',
        }}
      />
      {/* Radial sparks */}
      {Array.from({ length: sparkCount }).map((_, i) => {
        const ang = (i / sparkCount) * Math.PI * 2 + (crit ? 0.25 : 0);
        const sx = Math.cos(ang) * radius;
        const sy = Math.sin(ang) * radius;
        return (
          <div
            key={i}
            className="absolute rounded-full"
            style={{
              width: crit ? 8 : 6,
              height: crit ? 8 : 6,
              backgroundColor: i % 2 === 0 ? spec.accent : spec.primary,
              ['--sx' as string]: `${sx}px`,
              ['--sy' as string]: `${sy}px`,
              animation: `vfx-spark-out ${dur(320)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(delay)} both`,
              willChange: 'transform, opacity',
            }}
          />
        );
      })}
    </div>
  );
};

const CORRUPT_TEARS: ReadonlyArray<{
  y: number;
  w: number;
  h: number;
  dx: number;
  color: string;
  delay: number;
}> = [
  { y: -38, w: 68, h: 4, dx: -26, color: '#f43f5e', delay: 0 },
  { y: -20, w: 86, h: 3, dx: 24, color: '#22d3ee', delay: 20 },
  { y: -4, w: 94, h: 5, dx: -18, color: '#d946ef', delay: 10 },
  { y: 12, w: 72, h: 3, dx: 30, color: '#f8fafc', delay: 35 },
  { y: 26, w: 82, h: 4, dx: -22, color: '#22d3ee', delay: 15 },
  { y: 40, w: 58, h: 3, dx: 20, color: '#a855f7', delay: 40 },
  { y: -28, w: 10, h: 10, dx: 52, color: '#22d3ee', delay: 25 },
  { y: 22, w: 11, h: 11, dx: -54, color: '#f43f5e', delay: 30 },
];

export const CorruptTearBurst: React.FC<{
  x: number;
  y: number;
  dur: (ms: number) => string;
  delay: number;
}> = ({ x, y, dur, delay }) => (
  <div
    className="pointer-events-none absolute"
    style={{ left: x, top: y }}
    aria-hidden="true"
  >
    {CORRUPT_TEARS.map((t, i) => (
      <div
        key={i}
        className="absolute"
        style={{
          left: -t.w / 2,
          top: t.y - t.h / 2,
          width: t.w,
          height: t.h,
          backgroundColor: t.color,
          willChange: 'transform, opacity',
          ['--tear-dx' as string]: `${t.dx}px`,
          animation: `vfx-corrupt-tear-slice ${dur(280)} steps(4, end) ${dur(delay + t.delay)} both`,
        }}
      />
    ))}
  </div>
);
