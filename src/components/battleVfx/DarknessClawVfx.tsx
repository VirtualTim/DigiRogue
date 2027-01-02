import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';
import { ArenaAnchor } from './types';

interface DarknessClawVfxProps {
  eventId: string;
  to: ArenaAnchor;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
}

/**
 * Beelzemon's Darkness Claw signature VFX:
 * - Contracting dark-crimson void halo & inward shadow embers
 * - Oversized sweeping triple-talon obsidian/crimson slash with razor highlight
 * - Secondary reverse double-talon follow-up rend
 * - Lingering seared tear fissures & bursting diamond void shards
 * Lightweight & compositor-only (single drop-shadow on the hero SVG).
 */
export const DarknessClawVfx: React.FC<DarknessClawVfxProps> = ({
  eventId,
  to,
  spec,
  dur,
}) => {
  const unit = Math.max(92, Math.min(142, to.h * 1.02));
  const slashSize = unit * 1.54;
  const followSize = unit * 1.24;
  const haloSize = unit * 1.32;
  const impact = Math.max(200, spec.impactMs);
  const slashDelay = Math.max(90, impact - 105);
  const followDelay = slashDelay + 85;
  const seamDelay = impact - 10;
  const gradMainId = `vfx-dc-main-${eventId}`;
  const gradFollowId = `vfx-dc-follow-${eventId}`;

  const embers = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const r = unit * (0.9 + (i % 2) * 0.22);
    return {
      px: Math.cos(a) * r,
      py: Math.sin(a) * r * 0.78,
      pa: (a * 180) / Math.PI,
      len: i % 2 === 0 ? 20 : 14,
      delay: i * 24,
      color: i % 2 === 0 ? spec.primary : spec.accent,
    };
  });

  const seams = [
    { oy: -20, len: slashSize * 0.92, h: 4.5, rot: -34, delay: seamDelay },
    { oy: 0, len: slashSize * 1.04, h: 6, rot: -34, delay: seamDelay + 22 },
    { oy: 20, len: slashSize * 0.86, h: 4, rot: -34, delay: seamDelay + 44 },
  ];

  const shards = [
    { sx: -76, sy: 48, sr: -34, size: 13, color: spec.primary, delay: impact + 10 },
    { sx: 74, sy: -52, sr: 144, size: 14, color: spec.accent, delay: impact + 18 },
    { sx: -54, sy: -36, sr: -62, size: 11, color: spec.primary, delay: impact + 30 },
    { sx: 62, sy: 40, sr: 32, size: 12, color: spec.primary, delay: impact + 24 },
    { sx: -86, sy: 12, sr: -14, size: 10, color: spec.accent, delay: impact + 38 },
    { sx: 88, sy: -10, sr: 168, size: 10, color: '#ffffff', delay: impact + 42 },
    { sx: 8, sy: -72, sr: 88, size: 11, color: spec.primary, delay: impact + 32 },
  ];

  return (
    <>
      {/* Dark demonic aura halo behind the slash */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          left: to.x,
          top: to.y,
          width: haloSize,
          height: haloSize,
          background: `radial-gradient(circle, rgba(9,2,14,0.82) 32%, ${spec.secondary}cc 58%, ${spec.primary}44 76%, transparent 94%)`,
          border: `2px solid ${spec.primary}aa`,
          willChange: 'transform, opacity',
          animation: `vfx-dc-halo ${dur(spec.durationMs)} cubic-bezier(0.18, 0.9, 0.25, 1) both`,
        }}
      />

      {/* Contracting shadow embers pulling into the strike point */}
      {embers.map((e, i) => (
        <div
          key={`dc-e-${i}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: e.len,
            height: 3.5,
            background: `linear-gradient(to left, ${e.color}, transparent)`,
            ['--px' as string]: `${e.px}px`,
            ['--py' as string]: `${e.py}px`,
            ['--pa' as string]: `${e.pa}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-dc-ember-pull ${dur(250)} cubic-bezier(0.55, 0.05, 0.9, 0.35) ${dur(e.delay)} both`,
          }}
        />
      ))}

      {/* Primary oversized triple-talon Darkness Claw sweep */}
      <svg
        className="absolute overflow-visible pointer-events-none"
        width={slashSize}
        height={slashSize}
        viewBox="0 0 180 180"
        style={{
          left: to.x,
          top: to.y,
          filter: `drop-shadow(0 0 12px ${spec.primary})`,
          ['--dc-rot' as string]: '-2deg',
          ['--dc-scale-x' as string]: '1',
          willChange: 'transform, opacity',
          animation: `vfx-dc-slash ${dur(440)} cubic-bezier(0.12, 0.94, 0.24, 1) ${dur(slashDelay)} both`,
        }}
      >
        <defs>
          <linearGradient id={gradMainId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.15" />
            <stop offset="28%" stopColor="#09020e" stopOpacity="0.96" />
            <stop offset="68%" stopColor={spec.primary} stopOpacity="1" />
            <stop offset="100%" stopColor={spec.accent} stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {/* Upper talon */}
        <path d="M12 118 Q72 48 152 14 Q92 66 28 132 Z" fill={`url(#${gradMainId})`} stroke={spec.secondary} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M22 116 Q76 54 146 20" fill="none" stroke={spec.accent} strokeWidth="2.6" strokeLinecap="round" />
        {/* Center hero talon (longest & deepest) */}
        <path d="M18 144 Q88 66 170 30 Q106 86 38 158 Z" fill={`url(#${gradMainId})`} stroke="#09020e" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M30 142 Q92 74 162 36" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M34 146 Q96 80 158 46" fill="none" stroke={spec.primary} strokeWidth="2" strokeLinecap="round" opacity="0.95" />
        {/* Lower talon */}
        <path d="M38 164 Q102 92 172 64 Q114 112 56 174 Z" fill={`url(#${gradMainId})`} stroke={spec.secondary} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M48 162 Q104 98 166 70" fill="none" stroke={spec.accent} strokeWidth="2.4" strokeLinecap="round" />
      </svg>

      {/* Quick secondary reverse double-talon cross-rend (filter-free) */}
      <svg
        className="absolute overflow-visible pointer-events-none"
        width={followSize}
        height={followSize}
        viewBox="0 0 180 180"
        style={{
          left: to.x,
          top: to.y,
          ['--dc-rot' as string]: '18deg',
          ['--dc-scale-x' as string]: '-1',
          willChange: 'transform, opacity',
          animation: `vfx-dc-slash ${dur(340)} cubic-bezier(0.14, 0.92, 0.28, 1) ${dur(followDelay)} both`,
        }}
      >
        <defs>
          <linearGradient id={gradFollowId} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.1" />
            <stop offset="40%" stopColor={spec.primary} stopOpacity="0.92" />
            <stop offset="88%" stopColor={spec.accent} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path d="M22 132 Q86 64 162 28 Q102 82 36 146 Z" fill={`url(#${gradFollowId})`} stroke="#09020e" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M32 130 Q90 70 154 34" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.92" />
        <path d="M40 156 Q104 94 170 62 Q116 112 56 168 Z" fill={`url(#${gradFollowId})`} stroke="#09020e" strokeWidth="2" strokeLinejoin="round" />
      </svg>

      {/* Lingering seared void fissures along the slash path */}
      {seams.map((s, i) => (
        <div
          key={`dc-s-${i}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: to.x,
            top: to.y + s.oy,
            width: s.len,
            height: s.h,
            background: `linear-gradient(to right, transparent 0%, ${spec.primary} 18%, #09020e 42%, #ffffff 50%, #09020e 58%, ${spec.primary} 82%, transparent 100%)`,
            ['--dc-seam-rot' as string]: `${s.rot}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-dc-seam ${dur(420)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(s.delay)} both`,
          }}
        />
      ))}

      {/* Razor dark-crimson diamond shards bursting outward */}
      {shards.map((sh, i) => (
        <div
          key={`dc-sh-${i}`}
          className="absolute pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: sh.size,
            height: sh.size * 1.45,
            backgroundColor: i % 3 === 0 ? '#09020e' : sh.color,
            border: `1.5px solid ${i % 3 === 0 ? spec.primary : '#ffffff'}`,
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            ['--sx' as string]: `${sh.sx}px`,
            ['--sy' as string]: `${sh.sy}px`,
            ['--sr' as string]: `${sh.sr}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-dc-shard ${dur(430)} cubic-bezier(0.16, 0.88, 0.28, 1) ${dur(sh.delay)} both`,
          }}
        />
      ))}
    </>
  );
};
