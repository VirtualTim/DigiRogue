import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';
import { ArenaAnchor } from './types';

interface TornadoVfxProps {
  eventId: string;
  to: ArenaAnchor;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
}

/** Sinuous S-curve cyclone funnel with helical wind/water ribbons and lightweight shard streaks. */
export const TornadoVfx: React.FC<TornadoVfxProps> = ({ eventId, to, spec, dur }) => {
  const funnelHeight = Math.max(96, to.h * 0.96) * spec.scale;
  const funnelWidth = funnelHeight * 0.86;
  const baseY = to.y + to.h * 0.34;
  const bodyGradId = `vfx-tn-body-${eventId}`;
  const coreGradId = `vfx-tn-core-${eventId}`;
  const crownGradId = `vfx-tn-crown-${eventId}`;
  const frontGradId = `vfx-tn-front-${eventId}`;
  const backGradId = `vfx-tn-back-${eventId}`;
  const flowDur = Math.max(380, spec.durationMs - 110);

  const backRibbons = [
    { d: 'M126 226 C108 214 88 202 104 188', w: 7, delay: 0 },
    { d: 'M144 190 C112 174 72 158 92 138', w: 9, delay: 35 },
    { d: 'M162 146 C118 126 56 106 82 82', w: 11, delay: 70 },
    { d: 'M184 96 C128 74 42 54 68 28', w: 13, delay: 105 },
  ];

  const frontRibbons = [
    { d: 'M92 232 C112 222 136 212 122 200', w: 6, aw: 2.2, delay: 0 },
    { d: 'M78 206 C112 192 150 176 132 158', w: 8.5, aw: 2.8, delay: 32 },
    { d: 'M60 166 C106 148 164 130 144 108', w: 10.5, aw: 3.4, delay: 64 },
    { d: 'M42 122 C102 98 182 78 164 52', w: 12.5, aw: 3.8, delay: 96 },
    { d: 'M20 74 C92 48 194 34 202 16', w: 13.5, aw: 4, delay: 128 },
  ];

  const shardSpecs = [
    { tx: -42, ty: -56, tilt: -38, len: 17, delay: 40, xOff: -8, yOff: 0 },
    { tx: 46, ty: -64, tilt: 32, len: 19, delay: 75, xOff: 10, yOff: -12 },
    { tx: -54, ty: -82, tilt: -22, len: 20, delay: 110, xOff: -16, yOff: -28 },
    { tx: 56, ty: -86, tilt: 24, len: 18, delay: 145, xOff: 14, yOff: -38 },
    { tx: -32, ty: -98, tilt: -52, len: 14, delay: 175, xOff: -6, yOff: -50 },
    { tx: 36, ty: -102, tilt: 48, len: 15, delay: 205, xOff: 8, yOff: -56 },
  ];

  return (
    <>
      {/* Churning open-arc ground vortex at feet */}
      <svg
        className="absolute overflow-visible"
        width={106 * spec.scale}
        height={36 * spec.scale}
        viewBox="0 0 180 64"
        style={{
          left: to.x,
          top: baseY - 2 * spec.scale,
          animation: `vfx-tornado-base ${dur(Math.max(460, spec.durationMs - 100))} cubic-bezier(0.18, 0.85, 0.25, 1) both`,
          willChange: 'transform, opacity',
        }}
      >
        <ellipse cx="90" cy="36" rx="68" ry="18" fill={spec.secondary} opacity="0.32" />
        <path d="M22 40 C38 56 108 60 156 42" fill="none" stroke={spec.accent} strokeWidth="4.5" strokeLinecap="round" opacity="0.88" />
        <path d="M152 24 C122 10 56 12 24 28" fill="none" stroke={spec.primary} strokeWidth="5" strokeLinecap="round" opacity="0.82" />
        <path d="M10 34 C34 18 76 14 114 20" fill="none" stroke={spec.accent} strokeWidth="2.8" strokeLinecap="round" opacity="0.72" />
        <path d="M66 48 C108 52 148 44 172 30" fill="none" stroke={spec.primary} strokeWidth="3.2" strokeLinecap="round" opacity="0.76" />
      </svg>

      {/* Main sinuous cyclone funnel (single light glow filter) */}
      <svg
        className="absolute overflow-visible"
        width={funnelWidth}
        height={funnelHeight}
        viewBox="0 0 220 260"
        style={{
          left: to.x,
          top: baseY,
          transformOrigin: '50% 94%',
          filter: `drop-shadow(0 0 12px ${spec.primary})`,
          animation: `vfx-tornado-rise ${dur(spec.durationMs - 20)} cubic-bezier(0.16, 0.9, 0.22, 1) both`,
          willChange: 'transform, opacity',
        }}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.92" />
            <stop offset="46%" stopColor={spec.primary} stopOpacity="0.72" />
            <stop offset="86%" stopColor={spec.accent} stopOpacity="0.34" />
            <stop offset="100%" stopColor={spec.accent} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={coreGradId} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={spec.primary} stopOpacity="0.8" />
            <stop offset="52%" stopColor={spec.accent} stopOpacity="0.64" />
            <stop offset="100%" stopColor={spec.accent} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={frontGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.35" />
            <stop offset="45%" stopColor={spec.primary} stopOpacity="0.96" />
            <stop offset="100%" stopColor={spec.accent} stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={backGradId} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.2" />
            <stop offset="50%" stopColor={spec.secondary} stopOpacity="0.78" />
            <stop offset="100%" stopColor={spec.primary} stopOpacity="0.45" />
          </linearGradient>
          <radialGradient id={crownGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={spec.accent} stopOpacity="0.46" />
            <stop offset="55%" stopColor={spec.primary} stopOpacity="0.24" />
            <stop offset="100%" stopColor={spec.secondary} stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="110" cy="40" rx="94" ry="30" fill={`url(#${crownGradId})`} />

        <g style={{ transformOrigin: '110px 238px', animation: `vfx-tornado-sway ${dur(spec.durationMs)} ease-in-out both` }}>
          {backRibbons.map((r, i) => (
            <path
              key={`back-${i}`}
              d={r.d}
              pathLength={100}
              fill="none"
              stroke={`url(#${backGradId})`}
              strokeWidth={r.w}
              strokeLinecap="round"
              strokeDasharray="62 42"
              style={{ animation: `vfx-tornado-flow ${dur(flowDur)} linear ${dur(r.delay)} both` }}
            />
          ))}

          <path
            d="M20 24 C66 56 36 96 72 134 C92 156 84 192 99 240 L121 240 C138 190 132 152 150 128 C178 86 158 50 202 22 Z"
            fill={`url(#${bodyGradId})`}
          />
          <path
            d="M52 24 C86 64 62 104 90 142 C104 162 98 194 105 240 L116 240 C125 192 122 158 134 134 C156 92 138 56 172 22 Z"
            fill={`url(#${coreGradId})`}
            opacity="0.72"
          />

          <path
            d="M104 236 C86 188 124 146 92 94 C78 70 86 44 106 18"
            fill="none"
            stroke={spec.accent}
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.48"
            pathLength={100}
            strokeDasharray="36 24"
            style={{ animation: `vfx-tornado-flow ${dur(flowDur * 0.9)} linear both` }}
          />
          <path
            d="M118 236 C134 186 104 140 136 90 C150 66 140 42 124 18"
            fill="none"
            stroke={spec.primary}
            strokeWidth="5.5"
            strokeLinecap="round"
            opacity="0.56"
            pathLength={100}
            strokeDasharray="42 22"
            style={{ animation: `vfx-tornado-flow ${dur(flowDur * 0.85)} linear ${dur(60)} both` }}
          />
        </g>

        {frontRibbons.map((r, i) => (
          <g key={`front-${i}`}>
            <path
              d={r.d}
              pathLength={100}
              fill="none"
              stroke={`url(#${frontGradId})`}
              strokeWidth={r.w}
              strokeLinecap="round"
              strokeDasharray="58 34"
              style={{ animation: `vfx-tornado-flow ${dur(flowDur)} linear ${dur(r.delay)} both` }}
            />
            <path
              d={r.d}
              pathLength={100}
              fill="none"
              stroke={spec.accent}
              strokeWidth={r.aw}
              strokeLinecap="round"
              strokeDasharray="40 46"
              opacity="0.92"
              style={{ animation: `vfx-tornado-flow ${dur(flowDur * 0.92)} linear ${dur(r.delay + 18)} both` }}
            />
          </g>
        ))}

        <path
          d="M12 46 C48 22 92 14 134 18"
          pathLength={100}
          fill="none"
          stroke={spec.accent}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeDasharray="52 58"
          style={{ animation: `vfx-tornado-flow ${dur(flowDur)} ease-out ${dur(50)} both` }}
        />
        <path
          d="M210 38 C184 58 152 68 124 66"
          pathLength={100}
          fill="none"
          stroke={spec.primary}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="48 56"
          style={{ animation: `vfx-tornado-flow ${dur(flowDur)} ease-out ${dur(85)} both` }}
        />
        <path
          d="M32 138 C52 126 76 122 102 124"
          pathLength={100}
          fill="none"
          stroke={spec.accent}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="44 62"
          style={{ animation: `vfx-tornado-flow ${dur(flowDur * 0.9)} ease-out ${dur(110)} both` }}
        />
      </svg>

      {/* Lightweight sharp debris shards (compositor-only divs, no SVG filters) */}
      {shardSpecs.map((s, i) => (
        <div
          key={`shard-${i}`}
          className="absolute"
          style={{
            left: to.x + s.xOff * spec.scale,
            top: to.y + s.yOff * spec.scale,
            width: s.len * spec.scale,
            height: 7.5 * spec.scale,
            backgroundColor: i % 2 === 0 ? spec.accent : spec.primary,
            clipPath: 'polygon(0% 50%, 64% 12%, 100% 50%, 64% 88%)',
            ['--tx' as string]: `${s.tx * spec.scale}px`,
            ['--ty' as string]: `${s.ty * spec.scale}px`,
            ['--tilt' as string]: `${s.tilt}deg`,
            animation: `vfx-tornado-streak ${dur(Math.max(400, spec.durationMs - 140))} ease-out ${dur(s.delay)} both`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </>
  );
};
