import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';
import { ArenaAnchor } from './types';

interface DigitalizeSoulVfxProps {
  to: ArenaAnchor;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
}

/**
 * Alphamon's Digitalize of Soul signature VFX:
 * A crisp red, black, and white summoning circle unfolds above the target
 * and blasts a wide gold and emerald-green pillar beam straight down.
 * Lightweight & filter-free (pure SVG geometry + compositor-only CSS gradients).
 */
export const DigitalizeSoulVfx: React.FC<DigitalizeSoulVfxProps> = ({ to, spec, dur }) => {
  const circleSize = Math.max(148, to.h * 1.42);
  const circleY = Math.max(46, to.y - to.h * 0.92);
  const floorY = to.y + to.h * 0.36;
  const beamH = Math.max(110, floorY - circleY);
  const beamW = Math.max(76, to.h * 0.78);
  const totalDur = Math.max(780, spec.durationMs);
  const beamDelay = Math.max(150, spec.impactMs - 110);
  const beamDur = Math.round(totalDur * 0.62);

  const runeTicks = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    const x1 = 80 + Math.cos(a) * 60;
    const y1 = 80 + Math.sin(a) * 60;
    const x2 = 80 + Math.cos(a) * 70;
    const y2 = 80 + Math.sin(a) * 70;
    return { x1, y1, x2, y2, red: i % 2 === 0 };
  });

  const shards = [
    { rx: -62, ry: -26, rr: -28, s: 13, color: '#facc15', delay: beamDelay + 50 },
    { rx: 64, ry: -30, rr: 34, s: 12, color: '#4ade80', delay: beamDelay + 70 },
    { rx: -48, ry: 22, rr: -62, s: 10, color: '#4ade80', delay: beamDelay + 90 },
    { rx: 52, ry: 18, rr: 58, s: 11, color: '#facc15', delay: beamDelay + 60 },
    { rx: -28, ry: -48, rr: -14, s: 9, color: '#fef9c3', delay: beamDelay + 110 },
    { rx: 32, ry: -44, rr: 22, s: 9, color: '#22c55e', delay: beamDelay + 125 },
  ];

  return (
    <>
      {/* Red, black, and white perspective summoning circle above the target (behind beam) */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: to.x,
          top: circleY,
          width: circleSize,
          height: circleSize,
          willChange: 'transform, opacity',
          animation: `vfx-ds-circle ${dur(totalDur)} cubic-bezier(0.18, 0.9, 0.3, 1) both`,
        }}
      >
        <svg viewBox="0 0 160 160" className="w-full h-full overflow-visible">
          {/* Solid black base plate for crisp red/white contrast */}
          <circle cx="80" cy="80" r="72" fill="#09090b" fillOpacity="0.88" stroke="#dc2626" strokeWidth="5" />
          {/* Crisp white inner ring */}
          <circle cx="80" cy="80" r="59" fill="none" stroke="#ffffff" strokeWidth="2.8" />
          {/* Dashed red/white rune ring */}
          <circle
            cx="80"
            cy="80"
            r="46"
            fill="none"
            stroke="#dc2626"
            strokeWidth="2.6"
            strokeDasharray="10 6"
          />
          {/* Six-point summoning star (interlocked white & crimson triangles) */}
          <polygon
            points="80,22 130,109 30,109"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.2"
            strokeLinejoin="miter"
          />
          <polygon
            points="80,138 30,51 130,51"
            fill="none"
            stroke="#dc2626"
            strokeWidth="3.2"
            strokeLinejoin="miter"
          />
          {/* Center black seal ringed in white with red core */}
          <circle cx="80" cy="80" r="19" fill="#09090b" stroke="#ffffff" strokeWidth="2.6" />
          <circle cx="80" cy="80" r="10" fill="#dc2626" stroke="#ffffff" strokeWidth="1.6" />
          {/* Outer cardinal & rune ticks */}
          {runeTicks.map((t, i) => (
            <line
              key={i}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.red ? '#dc2626' : '#ffffff'}
              strokeWidth={t.red ? '3' : '2.2'}
              strokeLinecap="round"
            />
          ))}
        </svg>
      </div>

      {/* Wide gold & emerald-green vertical beam blasting down in front from the circle center */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: to.x,
          top: circleY,
          width: beamW,
          height: beamH,
          transformOrigin: '50% 0%',
          background:
            'linear-gradient(to right, transparent 0%, rgba(22,163,74,0.45) 8%, #16a34a 18%, #4ade80 28%, #eab308 38%, #fef08a 46%, #ffffff 50%, #fef08a 54%, #eab308 62%, #4ade80 72%, #16a34a 82%, rgba(22,163,74,0.45) 92%, transparent 100%)',
          willChange: 'transform, opacity',
          animation: `vfx-ds-beam ${dur(beamDur)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(beamDelay)} both`,
        }}
      />

      {/* Secondary vertical streak ribbons inside the beam */}
      <div
        className="absolute pointer-events-none"
        style={{
          left: to.x - beamW * 0.24,
          top: circleY,
          width: 6,
          height: beamH,
          transformOrigin: '50% 0%',
          background: 'linear-gradient(to bottom, #ffffff, #4ade80 55%, #facc15)',
          opacity: 0.9,
          willChange: 'transform, opacity',
          animation: `vfx-ds-beam ${dur(Math.round(beamDur * 0.88))} ease-out ${dur(beamDelay + 30)} both`,
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          left: to.x + beamW * 0.24,
          top: circleY,
          width: 6,
          height: beamH,
          transformOrigin: '50% 0%',
          background: 'linear-gradient(to bottom, #fef9c3, #facc15 55%, #22c55e)',
          opacity: 0.9,
          willChange: 'transform, opacity',
          animation: `vfx-ds-beam ${dur(Math.round(beamDur * 0.88))} ease-out ${dur(beamDelay + 55)} both`,
        }}
      />

      {/* Center origin emitter flare anchoring the beam to the circle's heart */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          left: to.x,
          top: circleY,
          width: beamW * 1.12,
          height: beamW * 0.44,
          background:
            'radial-gradient(ellipse, rgba(255,255,255,0.96) 0%, rgba(250,204,21,0.8) 32%, rgba(34,197,94,0.45) 58%, transparent 78%)',
          willChange: 'transform, opacity',
          animation: `vfx-impact-pop ${dur(Math.round(beamDur * 0.8))} ease-out ${dur(beamDelay)} both`,
        }}
      />

      {/* Soft gold & green floor splash glow */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          left: to.x,
          top: floorY,
          width: beamW * 1.9,
          height: beamW * 0.56,
          background:
            'radial-gradient(ellipse, rgba(254,249,195,0.92) 0%, rgba(250,204,21,0.72) 28%, rgba(34,197,94,0.48) 54%, transparent 76%)',
          willChange: 'transform, opacity',
          animation: `vfx-impact-pop ${dur(Math.round(beamDur * 0.85))} ease-out ${dur(beamDelay + 20)} both`,
        }}
      />

      {/* Gold & green diamond shards bursting outward from target */}
      {shards.map((sh, i) => (
        <div
          key={`ds-sh-${i}`}
          className="absolute pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: sh.s,
            height: sh.s * 1.4,
            backgroundColor: sh.color,
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            willChange: 'transform, opacity',
            ['--rx' as string]: `${sh.rx}px`,
            ['--ry' as string]: `${sh.ry}px`,
            ['--rr' as string]: `${sh.rr}deg`,
            animation: `vfx-rift-shard ${dur(440)} ease-out ${dur(sh.delay)} both`,
          }}
        />
      ))}
    </>
  );
};
