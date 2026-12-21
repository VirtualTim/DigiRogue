import React from 'react';
import { StatusEffect } from '../types/game';

interface StatusVfxOverlayProps {
  status: StatusEffect;
  size: number;
  flipX?: boolean;
}

/** Persistent status condition VFX layered around a Digimon sprite during battle. */
export const StatusVfxOverlay: React.FC<StatusVfxOverlayProps> = ({
  status,
  size,
  flipX = false,
}) => {
  if (!status) return null;

  const boxW = Math.round(size * 1.18);
  const boxH = Math.round(size * 1.12);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 bottom-1 z-[4] -translate-x-1/2"
      style={{ width: boxW, height: boxH }}
    >
      {status === 'freeze' && (
        <>
          {/* Frosty ambient rim glow */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full anim-status-freeze-pulse"
            style={{
              width: boxW * 1.05,
              height: boxH * 0.96,
              background:
                'radial-gradient(ellipse, rgba(186,230,253,0.28) 0%, rgba(56,189,248,0.18) 52%, transparent 76%)',
            }}
          />
          {/* Faceted ice crystal prism encasing the sprite */}
          <svg
            viewBox="0 0 120 120"
            className="absolute inset-0 h-full w-full overflow-visible anim-status-freeze-shimmer"
            style={{ filter: 'drop-shadow(0 0 10px rgba(56,189,248,0.75))' }}
          >
            {/* Back translucent crystal body */}
            <polygon
              points="60,6 98,28 108,82 86,112 34,112 12,82 22,28"
              fill="rgba(125,211,252,0.24)"
              stroke="rgba(224,242,254,0.9)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Side crystal spires */}
            <polygon
              points="18,48 6,34 14,76 26,90"
              fill="rgba(56,189,248,0.28)"
              stroke="rgba(186,230,253,0.85)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <polygon
              points="102,48 114,34 106,76 94,90"
              fill="rgba(56,189,248,0.28)"
              stroke="rgba(186,230,253,0.85)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Internal facet lines */}
            <line x1="60" y1="6" x2="46" y2="54" stroke="rgba(240,249,255,0.72)" strokeWidth="1.5" />
            <line x1="60" y1="6" x2="82" y2="48" stroke="rgba(224,242,254,0.58)" strokeWidth="1.3" />
            <line x1="46" y1="54" x2="12" y2="82" stroke="rgba(186,230,253,0.55)" strokeWidth="1.3" />
            <line x1="82" y1="48" x2="108" y2="82" stroke="rgba(186,230,253,0.5)" strokeWidth="1.3" />
            <line x1="46" y1="54" x2="82" y2="48" stroke="rgba(240,249,255,0.65)" strokeWidth="1.2" />
            <line x1="46" y1="54" x2="34" y2="112" stroke="rgba(186,230,253,0.55)" strokeWidth="1.3" />
            <line x1="82" y1="48" x2="86" y2="112" stroke="rgba(186,230,253,0.5)" strokeWidth="1.3" />
            {/* Specular sheen streak */}
            <polygon points="48,14 62,10 38,68 28,64" fill="rgba(255,255,255,0.3)" />
            <polygon points="74,26 84,30 68,72 62,68" fill="rgba(255,255,255,0.18)" />
          </svg>
          {/* Ground frost ring */}
          <div
            className="absolute left-1/2 bottom-0 -translate-x-1/2 rounded-full border border-sky-200/75"
            style={{
              width: boxW * 0.92,
              height: Math.max(14, size * 0.14),
              background:
                'radial-gradient(ellipse, rgba(186,230,253,0.45) 0%, rgba(56,189,248,0.2) 55%, transparent 78%)',
            }}
          />
          {/* Drifting diamond frost sparkles */}
          {[
            { left: '16%', top: '26%', delay: '0s', s: 9 },
            { left: '84%', top: '22%', delay: '0.7s', s: 8 },
            { left: '12%', top: '68%', delay: '1.3s', s: 7 },
            { left: '88%', top: '64%', delay: '1.9s', s: 9 },
          ].map((sp, i) => (
            <div
              key={i}
              className="absolute anim-status-frost-spark"
              style={{
                left: sp.left,
                top: sp.top,
                width: sp.s,
                height: sp.s,
                animationDelay: sp.delay,
              }}
            >
              <svg viewBox="0 0 16 16" className="h-full w-full overflow-visible">
                <polygon
                  points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6"
                  fill="#e0f2fe"
                  style={{ filter: 'drop-shadow(0 0 4px #38bdf8)' }}
                />
              </svg>
            </div>
          ))}
        </>
      )}

      {status === 'sleep' && (
        <>
          {/* Dreamy indigo halo */}
          <div
            className="absolute left-1/2 top-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full anim-status-sleep-halo"
            style={{
              width: boxW * 0.72,
              height: boxH * 0.42,
              background:
                'radial-gradient(ellipse, rgba(196,181,253,0.34) 0%, rgba(99,102,241,0.18) 52%, transparent 76%)',
            }}
          />
          {/* Staggered rising Zzz glyphs */}
          {[
            { label: 'z', delay: '0s', x: flipX ? '62%' : '26%', sizePx: 15 },
            { label: 'Z', delay: '0.75s', x: flipX ? '68%' : '20%', sizePx: 20 },
            { label: 'Z', delay: '1.5s', x: flipX ? '58%' : '30%', sizePx: 25 },
          ].map((z, i) => (
            <span
              key={i}
              className="absolute top-[24%] font-display font-extrabold select-none anim-status-sleep-z"
              style={{
                left: z.x,
                fontSize: z.sizePx,
                lineHeight: 1,
                color: i === 2 ? '#e0e7ff' : '#c4b5fd',
                textShadow: '0 0 10px rgba(129,140,248,0.95), 0 2px 4px rgba(15,23,42,0.9)',
                animationDelay: z.delay,
              }}
            >
              {z.label}
            </span>
          ))}
        </>
      )}

      {status === 'burn' && (
        <>
          {/* Warm base ember glow */}
          <div
            className="absolute left-1/2 bottom-0 -translate-x-1/2 rounded-full anim-status-burn-glow"
            style={{
              width: boxW * 0.94,
              height: boxH * 0.42,
              background:
                'radial-gradient(ellipse, rgba(251,146,60,0.42) 0%, rgba(239,68,68,0.22) 55%, transparent 78%)',
            }}
          />
          {/* Flickering side flame tongues */}
          <svg
            viewBox="0 0 120 100"
            className="absolute bottom-0 left-0 h-[84%] w-full overflow-visible"
            style={{ filter: 'drop-shadow(0 0 8px rgba(249,115,22,0.85))' }}
          >
            {/* Left flame */}
            <g className="anim-status-flame" style={{ transformOrigin: '24px 92px' }}>
              <path
                d="M24 94 C10 82 8 60 22 46 C20 56 26 60 30 48 C38 62 36 82 24 94 Z"
                fill="#f97316"
                opacity="0.9"
              />
              <path
                d="M24 90 C16 82 16 68 24 60 C32 68 32 82 24 90 Z"
                fill="#fef08a"
              />
            </g>
            {/* Right flame */}
            <g
              className="anim-status-flame-alt"
              style={{ transformOrigin: '96px 92px', animationDelay: '0.28s' }}
            >
              <path
                d="M96 94 C82 82 80 62 92 48 C96 58 100 54 100 44 C112 58 110 82 96 94 Z"
                fill="#ef4444"
                opacity="0.88"
              />
              <path
                d="M96 90 C88 82 88 68 96 60 C104 68 104 82 96 90 Z"
                fill="#fde047"
              />
            </g>
            {/* Center-low small flame */}
            <g
              className="anim-status-flame"
              style={{ transformOrigin: '60px 95px', animationDelay: '0.14s' }}
            >
              <path
                d="M60 98 C50 90 50 76 60 66 C70 76 70 90 60 98 Z"
                fill="#fb923c"
                opacity="0.72"
              />
              <path
                d="M60 95 C55 90 55 82 60 76 C65 82 65 90 60 95 Z"
                fill="#fef9c3"
                opacity="0.85"
              />
            </g>
          </svg>
          {/* Rising embers */}
          {[
            { left: '22%', delay: '0s', drift: '-10px', s: 5 },
            { left: '38%', delay: '0.45s', drift: '8px', s: 4 },
            { left: '56%', delay: '0.9s', drift: '-6px', s: 5 },
            { left: '74%', delay: '0.25s', drift: '11px', s: 4 },
            { left: '84%', delay: '1.15s', drift: '-8px', s: 5 },
          ].map((em, i) => (
            <div
              key={i}
              className="absolute bottom-[16%] rounded-full anim-status-ember"
              style={{
                left: em.left,
                width: em.s,
                height: em.s,
                background: i % 2 === 0 ? '#fef08a' : '#fb923c',
                boxShadow: '0 0 8px #f97316',
                ['--status-drift' as string]: em.drift,
                animationDelay: em.delay,
              }}
            />
          ))}
        </>
      )}

      {status === 'poison' && (
        <>
          {/* Swirling purple toxic mist at feet */}
          <div
            className="absolute left-1/2 bottom-0 -translate-x-1/2 rounded-full anim-status-poison-mist"
            style={{
              width: boxW * 0.96,
              height: Math.max(18, size * 0.2),
              background:
                'radial-gradient(ellipse, rgba(192,132,252,0.52) 0%, rgba(126,34,206,0.34) 55%, transparent 78%)',
              filter: 'blur(2px)',
            }}
          />
          {/* Rising glossy toxic bubbles */}
          {[
            { left: '18%', bottom: '18%', delay: '0s', s: 13, drift: '-6px' },
            { left: '32%', bottom: '12%', delay: '0.7s', s: 9, drift: '8px' },
            { left: '48%', bottom: '22%', delay: '1.35s', s: 11, drift: '-4px' },
            { left: '66%', bottom: '14%', delay: '0.35s', s: 14, drift: '6px' },
            { left: '80%', bottom: '20%', delay: '1.05s', s: 10, drift: '-8px' },
            { left: '24%', bottom: '32%', delay: '1.75s', s: 8, drift: '5px' },
          ].map((b, i) => (
            <div
              key={i}
              className="absolute anim-status-poison-bubble"
              style={{
                left: b.left,
                bottom: b.bottom,
                width: b.s,
                height: b.s,
                ['--status-drift' as string]: b.drift,
                animationDelay: b.delay,
              }}
            >
              <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible">
                <circle
                  cx="12"
                  cy="12"
                  r="9.5"
                  fill={i % 2 === 0 ? 'rgba(192,132,252,0.62)' : 'rgba(217,70,239,0.56)'}
                  stroke="#f5d0fe"
                  strokeWidth="1.6"
                  style={{ filter: 'drop-shadow(0 0 5px rgba(168,85,247,0.9))' }}
                />
                <circle cx="9" cy="8.5" r="2.6" fill="#fae8ff" opacity="0.9" />
              </svg>
            </div>
          ))}
        </>
      )}

      {status === 'paralyze' && (
        <>
          {/* Electric rim halo */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full anim-status-paralyze-halo"
            style={{
              width: boxW * 0.98,
              height: boxH * 0.88,
              background:
                'radial-gradient(ellipse, rgba(250,204,21,0.22) 0%, rgba(56,189,248,0.16) 52%, transparent 76%)',
            }}
          />
          {/* Intermittent jagged lightning arcs */}
          <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full overflow-visible">
            <path
              d="M16 32 L30 42 L20 56 L36 68 L26 84"
              fill="none"
              stroke="#fde047"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="anim-status-zap-a"
              style={{ filter: 'drop-shadow(0 0 6px #facc15) drop-shadow(0 0 2px #ffffff)' }}
            />
            <path
              d="M104 28 L88 40 L98 54 L82 68 L94 86"
              fill="none"
              stroke="#67e8f9"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="anim-status-zap-b"
              style={{ filter: 'drop-shadow(0 0 6px #38bdf8) drop-shadow(0 0 2px #ffffff)' }}
            />
            <path
              d="M42 14 L54 26 L46 36 L68 22 L78 10"
              fill="none"
              stroke="#fef08a"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="anim-status-zap-c"
              style={{ filter: 'drop-shadow(0 0 7px #facc15)' }}
            />
          </svg>
        </>
      )}
    </div>
  );
};
