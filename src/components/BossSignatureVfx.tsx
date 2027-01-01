import React from 'react';
import { MoveVfxSpec } from '../data/moveVfx';
import { MoveVfxEvent } from '../types/game';
import { ArenaAnchor } from './BattleVfxLayer';

const BOSS_SIG_IDS = new Set([
  'omega_blade',
  'pandemonium_lost',
  'darkness_zone',
  'time_destroyer',
]);

export function isBossSignatureVfx(moveId: string): boolean {
  return BOSS_SIG_IDS.has(moveId);
}

interface BossSignatureVfxProps {
  event: MoveVfxEvent;
  from: ArenaAnchor;
  to: ArenaAnchor;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
  angleDeg: number;
  dx: number;
  dy: number;
}

/**
 * Bespoke multi-stage animated VFX for final boss signature moves:
 * - omega_blade: initialization-code cleave + radiant seam + shattering hex shards
 * - pandemonium_lost: sweeping Dark Area scythe wave + gold-red curse seal + poison miasma
 * - darkness_zone: expanding abyssal eclipse that visibly drags surrounding sparks inward
 */
export const BossSignatureVfx: React.FC<BossSignatureVfxProps> = ({
  event,
  from,
  to,
  spec,
  dur,
  angleDeg,
  dx,
  dy,
}) => {
  const unit = Math.max(88, Math.min(138, to.h * 0.96));

  if (event.moveId === 'omega_blade') {
    const glyphs = [
      { label: '01', rx: -62, ry: -46, rr: -80, delay: 0, color: spec.secondary },
      { label: 'Ω', rx: 58, ry: -42, rr: 95, delay: 22, color: spec.primary },
      { label: '10', rx: -56, ry: 44, rr: 70, delay: 38, color: spec.primary },
      { label: 'INIT', rx: 64, ry: 38, rr: -65, delay: 50, color: spec.secondary },
      { label: 'FF', rx: 0, ry: -68, rr: 110, delay: 18, color: spec.accent },
      { label: '00', rx: -4, ry: 66, rr: -110, delay: 30, color: spec.secondary },
    ];
    const shards = [
      { sx: -74, sy: -52, sr: -24, size: 15, delay: 225, color: spec.primary },
      { sx: 78, sy: -48, sr: 28, size: 14, delay: 235, color: spec.secondary },
      { sx: -68, sy: 56, sr: 42, size: 13, delay: 245, color: spec.accent },
      { sx: 72, sy: 58, sr: -36, size: 16, delay: 230, color: spec.primary },
      { sx: -28, sy: -78, sr: -68, size: 12, delay: 250, color: spec.secondary },
      { sx: 30, sy: 76, sr: 72, size: 12, delay: 255, color: spec.accent },
      { sx: -86, sy: 4, sr: 12, size: 11, delay: 240, color: spec.secondary },
      { sx: 88, sy: -6, sr: -14, size: 11, delay: 248, color: spec.primary },
    ];
    const bladeSize = unit * 1.48;
    const gradId = `vfx-omega-grad-${event.id}`;

    return (
      <>
        {/* Stage 1: converging initialization-code glyphs */}
        {glyphs.map((g, i) => (
          <div
            key={`g-${i}`}
            className="absolute font-mono font-black tracking-widest select-none"
            style={{
              left: to.x,
              top: to.y,
              fontSize: g.label === 'Ω' ? 20 : g.label === 'INIT' ? 11 : 12,
              color: g.color,
              textShadow: `0 0 10px ${g.color}, 0 0 4px #ffffff`,
              ['--rx' as string]: `${g.rx}px`,
              ['--ry' as string]: `${g.ry}px`,
              ['--rr' as string]: `${g.rr}deg`,
              animation: `vfx-omega-rune-pull ${dur(280)} cubic-bezier(0.22, 0.9, 0.3, 1) ${dur(g.delay)} both`,
            }}
          >
            {g.label}
          </div>
        ))}

        {/* Stage 2: sweeping celestial greatsword crescent */}
        <svg
          className="absolute overflow-visible"
          width={bladeSize}
          height={bladeSize}
          viewBox="0 0 180 180"
          style={{
            left: to.x,
            top: to.y,
            filter: `drop-shadow(0 0 16px ${spec.primary}) drop-shadow(0 0 6px ${spec.secondary})`,
            animation: `vfx-omega-slash ${dur(440)} cubic-bezier(0.14, 0.94, 0.24, 1) ${dur(125)} both`,
          }}
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.15" />
              <stop offset="35%" stopColor={spec.primary} stopOpacity="0.95" />
              <stop offset="72%" stopColor={spec.accent} stopOpacity="1" />
              <stop offset="100%" stopColor={spec.secondary} stopOpacity="0.2" />
            </linearGradient>
          </defs>
          {/* Wide outer blade crescent */}
          <path
            d="M12 104 Q90 22 168 96 Q92 56 12 104 Z"
            fill={`url(#${gradId})`}
          />
          {/* Razor white core edge */}
          <path
            d="M22 100 Q90 36 160 94"
            fill="none"
            stroke={spec.accent}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Cyan init-code rune trim along the spine */}
          <path
            d="M34 94 Q90 50 148 92"
            fill="none"
            stroke={spec.secondary}
            strokeWidth="2.4"
            strokeDasharray="10 6 4 6"
            strokeLinecap="round"
          />
        </svg>

        {/* Stage 3: glowing diagonal initialization seam */}
        <div
          className="absolute rounded-full"
          style={{
            left: to.x,
            top: to.y,
            width: bladeSize * 1.18,
            height: 6,
            background: `linear-gradient(to right, transparent, ${spec.secondary} 18%, ${spec.accent} 50%, ${spec.primary} 82%, transparent)`,
            boxShadow: `0 0 18px ${spec.primary}, 0 0 8px ${spec.accent}`,
            animation: `vfx-omega-seam ${dur(420)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(205)} both`,
          }}
        />

        {/* Shattering diamond/hex code shards blasting outward */}
        {shards.map((s, i) => (
          <svg
            key={`sh-${i}`}
            className="absolute overflow-visible"
            width={s.size}
            height={s.size}
            viewBox="0 0 20 20"
            style={{
              left: to.x,
              top: to.y,
              ['--sx' as string]: `${s.sx}px`,
              ['--sy' as string]: `${s.sy}px`,
              ['--sr' as string]: `${s.sr}deg`,
              filter: `drop-shadow(0 0 8px ${s.color})`,
              animation: `vfx-omega-shard ${dur(440)} cubic-bezier(0.16, 0.88, 0.28, 1) ${dur(s.delay)} both`,
            }}
          >
            {i % 2 === 0 ? (
              <polygon points="10,1 18,10 10,19 2,10" fill={s.color} stroke="#ffffff" strokeWidth="1.2" />
            ) : (
              <polygon points="10,1 18,5.5 18,14.5 10,19 2,14.5 2,5.5" fill="none" stroke={s.color} strokeWidth="2.4" />
            )}
          </svg>
        ))}
      </>
    );
  }

  if (event.moveId === 'pandemonium_lost') {
    const scytheSize = unit * 1.12;
    const sealSize = unit * 1.24;
    const scytheGradId = `vfx-pl-scythe-${event.id}`;
    const wisps = [
      { x: -24, mx: -14, delay: 220, w: 34, h: 92, color: '#991b1b' },
      { x: 0, mx: 6, delay: 255, w: 42, h: 112, color: '#3b0764' },
      { x: 26, mx: 16, delay: 290, w: 32, h: 86, color: '#dc2626' },
    ];
    const sparks = [-34, -18, -2, 16, 32, 8];

    return (
      <>
        {/* Stage 1: sweeping obsidian-crimson-gold scythe wave from caster across target */}
        <svg
          className="absolute overflow-visible"
          width={scytheSize}
          height={scytheSize * 1.18}
          viewBox="0 0 120 140"
          style={{
            left: from.x,
            top: from.y,
            ['--dx' as string]: `${dx}px`,
            ['--dy' as string]: `${dy}px`,
            ['--angle' as string]: `${angleDeg}deg`,
            filter: `drop-shadow(0 0 16px ${spec.primary}) drop-shadow(0 0 6px ${spec.accent})`,
            animation: `vfx-scythe-sweep ${dur(420)} cubic-bezier(0.2, 0.9, 0.25, 1) both`,
          }}
        >
          <defs>
            <linearGradient id={scytheGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={spec.secondary} stopOpacity="0.1" />
              <stop offset="52%" stopColor={spec.secondary} stopOpacity="0.95" />
              <stop offset="84%" stopColor={spec.primary} stopOpacity="1" />
              <stop offset="100%" stopColor={spec.accent} stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path
            d="M28 6 C96 28 118 70 96 112 Q84 128 28 134 Q78 88 70 54 Q62 28 28 6 Z"
            fill={`url(#${scytheGradId})`}
          />
          <path
            d="M40 12 C94 34 110 72 90 112 Q82 122 50 130"
            fill="none"
            stroke={spec.accent}
            strokeWidth="2.6"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>

        {/* Stage 2: Death Lure cursed diamond-sigil erupting around target */}
        <svg
          className="absolute overflow-visible"
          width={sealSize}
          height={sealSize * 0.48}
          viewBox="0 0 160 76"
          style={{
            left: to.x,
            top: to.y + to.h * 0.3,
            filter: `drop-shadow(0 0 12px ${spec.primary})`,
            animation: `vfx-ring-expand ${dur(540)} ease-out ${dur(190)} both`,
            ['--max-scale' as string]: 1.48,
          }}
        >
          <ellipse cx="80" cy="38" rx="68" ry="26" fill={spec.secondary} opacity="0.45" />
          <ellipse cx="80" cy="38" rx="62" ry="22" fill="none" stroke={spec.accent} strokeWidth="2.4" strokeDasharray="12 6" />
          <polygon points="80,10 136,38 80,66 24,38" fill="none" stroke={spec.primary} strokeWidth="2.8" />
        </svg>

        {/* Rising Dark Area miasma wisps */}
        {wisps.map((w, i) => (
          <svg
            key={`w-${i}`}
            className="absolute overflow-visible"
            width={w.w}
            height={w.h}
            viewBox="0 0 40 110"
            style={{
              left: to.x + w.x,
              top: to.y + to.h * 0.25,
              ['--mx' as string]: `${w.mx}px`,
              filter: `drop-shadow(0 0 10px ${spec.primary})`,
              animation: `vfx-miasma-wisp ${dur(520)} ease-out ${dur(w.delay)} both`,
            }}
          >
            <path
              d="M20 108 C6 82 34 62 14 38 C6 28 16 14 22 4 C26 18 36 32 26 52 C18 68 38 84 20 108 Z"
              fill={w.color}
              opacity="0.88"
            />
            <path
              d="M20 100 C12 78 28 60 18 36"
              fill="none"
              stroke={spec.accent}
              strokeWidth="1.8"
              strokeLinecap="round"
              opacity="0.72"
            />
          </svg>
        ))}

        {/* Poisonous cursed sparks drifting up */}
        {sparks.map((ox, i) => (
          <div
            key={`sp-${i}`}
            className="absolute rounded-full"
            style={{
              left: to.x + ox,
              top: to.y - (i % 2) * 18,
              width: i % 2 === 0 ? 7 : 5,
              height: i % 2 === 0 ? 7 : 5,
              backgroundColor: i % 3 === 0 ? spec.accent : i % 3 === 1 ? '#a855f7' : spec.primary,
              boxShadow: `0 0 9px ${i % 3 === 0 ? spec.accent : '#a855f7'}`,
              ['--drift' as string]: `${(i % 2 === 0 ? 1 : -1) * (14 + i * 3)}px`,
              animation: `vfx-rise-mote ${dur(480)} ease-out ${dur(240 + i * 38)} both`,
            }}
          />
        ))}
      </>
    );
  }

  if (event.moveId === 'time_destroyer') {
    const riftHeight = unit * 1.44;
    const riftWidth = unit * 0.72;
    const shards = [
      { rx: -62, ry: -34, rr: -28, size: 13, delay: 140, color: spec.primary },
      { rx: 64, ry: -38, rr: 34, size: 12, delay: 155, color: spec.accent },
      { rx: -54, ry: 40, rr: 46, size: 11, delay: 165, color: spec.accent },
      { rx: 58, ry: 44, rr: -42, size: 13, delay: 150, color: spec.primary },
      { rx: 72, ry: 0, rr: -18, size: 10, delay: 170, color: '#ffffff' },
    ];

    return (
      <>
        {/* Jagged space-time rift tearing open and snapping shut */}
        <svg
          className="absolute overflow-visible"
          width={riftWidth}
          height={riftHeight}
          viewBox="0 0 90 180"
          style={{
            left: to.x,
            top: to.y,
            animation: `vfx-rift-tear ${dur(720)} cubic-bezier(0.2, 0.9, 0.22, 1) both`,
            willChange: 'transform, opacity',
          }}
        >
          <polygon
            points="45,0 64,42 52,58 76,94 56,118 68,144 45,180 22,140 36,114 14,88 38,54 26,38"
            fill="#02000a"
            stroke={spec.primary}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <polygon
            points="45,12 58,46 47,62 66,94 50,116 59,140 45,168 31,138 42,114 24,88 43,58 32,42"
            fill="none"
            stroke={spec.accent}
            strokeWidth="2.4"
            strokeLinejoin="round"
            opacity="0.95"
          />
          <line x1="45" y1="16" x2="45" y2="164" stroke="#ffffff" strokeWidth="1.8" strokeDasharray="16 8 6 8" opacity="0.7" />
        </svg>

        {/* Lightweight shattering shards (compositor-only divs, no SVG filters) */}
        {shards.map((s, i) => (
          <div
            key={`rs-${i}`}
            className="absolute"
            style={{
              left: to.x,
              top: to.y,
              width: s.size,
              height: s.size,
              backgroundColor: s.color,
              border: '1px solid #ffffff',
              clipPath: 'polygon(50% 0%, 100% 42%, 72% 100%, 12% 68%)',
              ['--rx' as string]: `${s.rx}px`,
              ['--ry' as string]: `${s.ry}px`,
              ['--rr' as string]: `${s.rr}deg`,
              animation: `vfx-rift-shard ${dur(460)} cubic-bezier(0.16, 0.88, 0.28, 1) ${dur(s.delay)} both`,
              willChange: 'transform, opacity',
            }}
          />
        ))}
      </>
    );
  }

  // darkness_zone: expanding abyssal eclipse that swallows sparks inward
  const voidSize = unit * 1.24;
  const pullSparks = Array.from({ length: 10 }).map((_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.25;
    const r = unit * (0.98 + (i % 2) * 0.22);
    return {
      px: Math.cos(a) * r,
      py: Math.sin(a) * r * 0.82,
      pa: (a * 180) / Math.PI,
      len: i % 2 === 0 ? 18 : 13,
      delay: 45 + (i % 5) * 38,
      color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? spec.accent : '#c4b5fd',
    };
  });

  return (
    <>
      {/* Outer jagged counter-rotating violet/crimson corona */}
      <svg
        className="absolute overflow-visible"
        width={voidSize * 1.38}
        height={voidSize * 1.38}
        viewBox="0 0 180 180"
        style={{
          left: to.x,
          top: to.y,
          ['--cr1' as string]: '65deg',
          ['--cr2' as string]: '170deg',
          ['--cr3' as string]: '260deg',
          filter: `drop-shadow(0 0 16px ${spec.primary})`,
          animation: `vfx-void-corona ${dur(760)} cubic-bezier(0.2, 0.86, 0.24, 1) both`,
        }}
      >
        <path
          d="M90 14 A76 76 0 0 1 160 62"
          fill="none"
          stroke={spec.primary}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M164 108 A76 76 0 0 1 104 164"
          fill="none"
          stroke={spec.accent}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M66 162 A76 76 0 0 1 16 102"
          fill="none"
          stroke={spec.primary}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M22 60 A76 76 0 0 1 72 16"
          fill="none"
          stroke={spec.accent}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      {/* Secondary reverse-spinning jagged accretion ring */}
      <svg
        className="absolute overflow-visible"
        width={voidSize * 1.18}
        height={voidSize * 1.18}
        viewBox="0 0 160 160"
        style={{
          left: to.x,
          top: to.y,
          ['--cr1' as string]: '-55deg',
          ['--cr2' as string]: '-150deg',
          ['--cr3' as string]: '-220deg',
          filter: `drop-shadow(0 0 10px ${spec.accent})`,
          animation: `vfx-void-corona ${dur(720)} cubic-bezier(0.2, 0.86, 0.24, 1) ${dur(35)} both`,
        }}
      >
        <circle
          cx="80"
          cy="80"
          r="64"
          fill="none"
          stroke={spec.accent}
          strokeWidth="3"
          strokeDasharray="24 14 8 18"
          opacity="0.9"
        />
      </svg>

      {/* Inward-pulled energy streaks being swallowed into the void */}
      {pullSparks.map((s, i) => (
        <div
          key={`ps-${i}`}
          className="absolute rounded-full"
          style={{
            left: to.x,
            top: to.y,
            width: s.len,
            height: 3.5,
            background: `linear-gradient(to left, ${s.color}, transparent)`,
            boxShadow: `0 0 10px ${s.color}`,
            ['--px' as string]: `${s.px}px`,
            ['--py' as string]: `${s.py}px`,
            ['--pa' as string]: `${s.pa}deg`,
            animation: `vfx-void-pull ${dur(420)} cubic-bezier(0.55, 0.05, 0.9, 0.35) ${dur(s.delay)} both`,
          }}
        />
      ))}

      {/* Core swallowing pitch-black eclipse sphere */}
      <div
        className="absolute rounded-full"
        style={{
          left: to.x,
          top: to.y,
          width: voidSize,
          height: voidSize,
          background: `radial-gradient(circle, #020008 54%, ${spec.secondary} 72%, ${spec.primary} 88%, transparent 100%)`,
          boxShadow: `0 0 28px ${spec.primary}, inset 0 0 18px ${spec.accent}aa`,
          border: `2px solid ${spec.accent}cc`,
          animation: `vfx-void-sphere ${dur(760)} cubic-bezier(0.22, 0.9, 0.25, 1) both`,
        }}
      />
    </>
  );
};
