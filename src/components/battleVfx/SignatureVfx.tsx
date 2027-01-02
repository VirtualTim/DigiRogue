import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';
import { MoveVfxEvent } from '../../types/game';
import { ArenaAnchor } from './types';

const SIGNATURE_VFX_IDS = new Set([
  'double_impact',
  'grand_death_big_bang',
  'giga_death',
  'supreme_cannon',
  'transcendent_sword',
]);

export function isSignatureVfx(moveId: string): boolean {
  return SIGNATURE_VFX_IDS.has(moveId);
}

interface SignatureVfxProps {
  event: MoveVfxEvent;
  from: ArenaAnchor;
  to: ArenaAnchor;
  spec: MoveVfxSpec;
  dur: (ms: number) => string;
  angleDeg: number;
  dx: number;
  dy: number;
  dist: number;
}

/**
 * Bespoke multi-stage animated VFX for iconic non-boss signature moves:
 * - double_impact: twin shotgun muzzle flashes, shell casings, pellet cones & staggered blasts
 * - grand_death_big_bang / giga_death: imploding core -> massive shockwave sphere & radial debris
 * - supreme_cannon: crystalline frost seal -> piercing absolute-zero rail beam & ice shards
 * - transcendent_sword: converging embers -> sweeping flaming greatsword cleave & molten seam
 */
export const SignatureVfx: React.FC<SignatureVfxProps> = ({
  event,
  from,
  to,
  spec,
  dur,
  angleDeg,
  dx,
  dy,
  dist,
}) => {
  const unit = Math.max(92, Math.min(144, to.h * 1.0));
  const impact = Math.max(180, spec.impactMs);

  // === DOUBLE IMPACT (twin shotgun barrage + muzzle flash + shell casings) ===
  if (event.moveId === 'double_impact') {
    const dirX = dx >= 0 ? 1 : -1;
    const fromY = from.y - from.h * 0.22;
    const toY = to.y - to.h * 0.16;
    const diDy = toY - fromY;
    const diDist = Math.hypot(dx, diDy);
    const diAngleDeg = (Math.atan2(diDy, dx) * 180) / Math.PI;
    const beamLen = Math.max(110, diDist * 0.96);
    const shots = [
      { oy: -12, delay: 0 },
      { oy: 12, delay: 110 },
    ];
    const pellets = [
      { spread: -16, len: 0.92, d: 0 },
      { spread: -6, len: 1.0, d: 18 },
      { spread: 5, len: 0.98, d: 10 },
      { spread: 15, len: 0.88, d: 24 },
    ];

    return (
      <>
        {shots.map((shot, sIdx) => (
          <React.Fragment key={`di-s-${sIdx}`}>
            {/* Muzzle star-flash at barrel origin */}
            <svg
              className="absolute overflow-visible pointer-events-none"
              width={66}
              height={66}
              viewBox="0 0 64 64"
              style={{
                left: from.x + dirX * 26,
                top: fromY + shot.oy,
                filter: `drop-shadow(0 0 10px ${spec.primary})`,
                willChange: 'transform, opacity',
                ['--sig-rot' as string]: `${diAngleDeg}deg`,
                animation: `vfx-sig-muzzle ${dur(200)} ease-out ${dur(shot.delay)} both`,
              }}
            >
              <polygon
                points="32,2 38,22 62,32 38,42 32,62 24,40 6,32 24,24"
                fill={spec.primary}
                opacity="0.95"
              />
              <polygon
                points="32,12 36,26 52,32 36,38 32,52 26,38 14,32 26,26"
                fill={spec.accent}
              />
            </svg>

            {/* Expanding shotgun blast cone */}
            <div
              className="absolute pointer-events-none"
              style={{
                left: from.x + dirX * 24,
                top: fromY + shot.oy,
                width: beamLen,
                height: 62,
                transformOrigin: '0% 50%',
                clipPath: 'polygon(0% 42%, 100% 0%, 100% 100%, 0% 58%)',
                background: `linear-gradient(to right, ${spec.accent} 0%, ${spec.primary}cc 28%, ${spec.secondary}44 76%, transparent 100%)`,
                ['--sig-rot' as string]: `${diAngleDeg}deg`,
                willChange: 'transform, opacity',
                animation: `vfx-sig-cone ${dur(240)} ease-out ${dur(shot.delay + 12)} both`,
              }}
            />

            {/* Hot pellet tracer streaks */}
            {pellets.map((p, pIdx) => (
              <div
                key={`di-p-${sIdx}-${pIdx}`}
                className="absolute rounded-full pointer-events-none"
                style={{
                  left: from.x + dirX * 22,
                  top: fromY + shot.oy,
                  width: 30,
                  height: 3.5,
                  background: `linear-gradient(to right, transparent, ${spec.primary} 42%, ${spec.accent} 100%)`,
                  ['--sig-tx' as string]: `${dx * p.len}px`,
                  ['--sig-ty' as string]: `${diDy * p.len + p.spread * 2.1}px`,
                  ['--sig-rot' as string]: `${diAngleDeg + p.spread * 0.45}deg`,
                  willChange: 'transform, opacity',
                  animation: `vfx-sig-pellet ${dur(200)} ease-in ${dur(shot.delay + p.d)} both`,
                }}
              />
            ))}

            {/* Ejecting brass shell casing near attacker */}
            <div
              className="absolute rounded-xs pointer-events-none"
              style={{
                left: from.x,
                top: fromY + shot.oy - 6,
                width: 11,
                height: 5,
                backgroundColor: '#f59e0b',
                border: '1px solid #fef08a',
                ['--sig-cx' as string]: `${-dirX * (42 + sIdx * 14)}px`,
                ['--sig-cy' as string]: `${-38 - sIdx * 10}px`,
                ['--sig-cr' as string]: `${dirX * (260 + sIdx * 80)}deg`,
                willChange: 'transform, opacity',
                animation: `vfx-sig-casing ${dur(420)} cubic-bezier(0.22, 0.72, 0.36, 1) ${dur(shot.delay + 18)} both`,
              }}
            />

            {/* Staggered impact shock ring on target */}
            <div
              className="absolute rounded-full border-[3px] pointer-events-none"
              style={{
                left: to.x + (sIdx === 0 ? -12 : 12),
                top: toY + shot.oy * 0.7,
                width: 48 * spec.scale,
                height: 48 * spec.scale,
                borderColor: sIdx === 0 ? spec.primary : spec.accent,
                boxShadow: `0 0 12px ${spec.primary}`,
                ['--max-scale' as string]: 2.0,
                willChange: 'transform, opacity',
                animation: `vfx-ring-expand ${dur(300)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(impact - 40 + shot.delay)} both`,
              }}
            />
          </React.Fragment>
        ))}
      </>
    );
  }

  // === GRAND DEATH BIG BANG / GIGA DEATH (cataclysmic shockwave sphere) ===
  if (event.moveId === 'grand_death_big_bang' || event.moveId === 'giga_death') {
    const sphereSize = unit * 1.9;
    const rays = Array.from({ length: 8 }, (_, i) => ({
      rot: i * 45,
      len: sphereSize * (i % 2 === 0 ? 1.32 : 1.04),
    }));
    const debris = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + 0.18;
      const r = unit * (1.15 + (i % 3) * 0.24);
      return {
        sx: Math.cos(a) * r,
        sy: Math.sin(a) * r * 0.85,
        sr: (a * 180) / Math.PI,
        size: i % 2 === 0 ? 13 : 10,
        color: i % 3 === 0 ? spec.accent : i % 3 === 1 ? spec.primary : spec.secondary,
        delay: impact + (i % 3) * 22,
      };
    });

    return (
      <>
        {/* Contracting implosion ring before detonation */}
        <div
          className="absolute rounded-full border-[3px] pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: sphereSize * 0.9,
            height: sphereSize * 0.9,
            borderColor: spec.accent,
            willChange: 'transform, opacity',
            animation: `vfx-sig-implode ${dur(impact)} cubic-bezier(0.55, 0.06, 0.92, 0.35) both`,
          }}
        />

        {/* Radial corona spike burst */}
        {rays.map((ray, i) => (
          <div
            key={`bb-r-${i}`}
            className="absolute rounded-full pointer-events-none"
            style={{
              left: to.x,
              top: to.y,
              width: ray.len,
              height: i % 2 === 0 ? 10 : 6,
              background: `linear-gradient(to right, transparent, ${spec.primary} 28%, ${spec.accent} 50%, ${spec.primary} 72%, transparent)`,
              ['--sig-rot' as string]: `${ray.rot}deg`,
              willChange: 'transform, opacity',
              animation: `vfx-sig-ray ${dur(460)} cubic-bezier(0.14, 0.92, 0.24, 1) ${dur(impact - 15)} both`,
            }}
          />
        ))}

        {/* Blinding cataclysm sphere */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: sphereSize,
            height: sphereSize,
            background: `radial-gradient(circle, #ffffff 0%, ${spec.accent} 24%, ${spec.primary} 54%, ${spec.secondary}cc 78%, transparent 100%)`,
            boxShadow: `0 0 32px ${spec.primary}`,
            willChange: 'transform, opacity',
            animation: `vfx-sig-nova ${dur(540)} cubic-bezier(0.14, 0.92, 0.22, 1) ${dur(impact - 20)} both`,
          }}
        />

        {/* Twin expanding shockwave rings */}
        <div
          className="absolute rounded-full border-4 pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: sphereSize * 0.65,
            height: sphereSize * 0.65,
            borderColor: spec.accent,
            boxShadow: `0 0 18px ${spec.primary}`,
            ['--max-scale' as string]: 2.25,
            willChange: 'transform, opacity',
            animation: `vfx-ring-expand ${dur(480)} cubic-bezier(0.12, 0.9, 0.22, 1) ${dur(impact)} both`,
          }}
        />
        <div
          className="absolute rounded-full border-2 pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: sphereSize * 0.52,
            height: sphereSize * 0.52,
            borderColor: spec.primary,
            ['--max-scale' as string]: 2.55,
            willChange: 'transform, opacity',
            animation: `vfx-ring-expand ${dur(540)} cubic-bezier(0.12, 0.9, 0.22, 1) ${dur(impact + 55)} both`,
          }}
        />

        {/* High-velocity diamond debris shards */}
        {debris.map((d, i) => (
          <div
            key={`bb-d-${i}`}
            className="absolute pointer-events-none"
            style={{
              left: to.x,
              top: to.y,
              width: d.size,
              height: d.size * 1.35,
              backgroundColor: d.color,
              border: '1px solid #ffffff',
              clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
              ['--sx' as string]: `${d.sx}px`,
              ['--sy' as string]: `${d.sy}px`,
              ['--sr' as string]: `${d.sr}deg`,
              willChange: 'transform, opacity',
              animation: `vfx-dc-shard ${dur(480)} cubic-bezier(0.14, 0.88, 0.24, 1) ${dur(d.delay)} both`,
            }}
          />
        ))}
      </>
    );
  }

  // === SUPREME CANNON (Garuru Cannon absolute-zero rail beam + frost crystals) ===
  if (event.moveId === 'supreme_cannon') {
    const beamLen = Math.max(120, dist);
    const beamH = 44 * Math.min(1.4, spec.scale * 0.86);
    const beamDelay = Math.max(90, impact - 120);
    const shards = [
      { sx: -68, sy: -48, sr: -28, s: 16, delay: impact },
      { sx: 72, sy: -44, sr: 32, s: 15, delay: impact + 14 },
      { sx: -62, sy: 50, sr: -62, s: 14, delay: impact + 22 },
      { sx: 66, sy: 48, sr: 58, s: 16, delay: impact + 18 },
      { sx: -86, sy: 2, sr: -90, s: 12, delay: impact + 30 },
      { sx: 88, sy: -2, sr: 90, s: 12, delay: impact + 34 },
      { sx: 4, sy: -74, sr: 0, s: 14, delay: impact + 26 },
      { sx: -6, sy: 72, sr: 180, s: 13, delay: impact + 32 },
    ];

    return (
      <>
        {/* Crystalline hexagonal frost muzzle seal at Garuru Cannon */}
        <svg
          className="absolute overflow-visible pointer-events-none"
          width={92}
          height={92}
          viewBox="0 0 100 100"
          style={{
            left: from.x,
            top: from.y,
            ['--sig-rot' as string]: `${angleDeg}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-sig-frost-seal ${dur(520)} cubic-bezier(0.16, 0.9, 0.24, 1) both`,
          }}
        >
          <polygon
            points="50,6 88,28 88,72 50,94 12,72 12,28"
            fill={spec.secondary}
            fillOpacity="0.65"
            stroke={spec.primary}
            strokeWidth="3.5"
          />
          <polygon
            points="50,20 76,35 76,65 50,80 24,65 24,35"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2.4"
          />
          <line x1="50" y1="6" x2="50" y2="94" stroke={spec.accent} strokeWidth="2" opacity="0.9" />
          <line x1="12" y1="50" x2="88" y2="50" stroke={spec.accent} strokeWidth="2" opacity="0.9" />
        </svg>

        {/* Piercing absolute-zero rail beam spanning from -> to */}
        <div
          className="absolute pointer-events-none"
          style={{
            left: from.x,
            top: from.y,
            width: beamLen,
            height: beamH,
            transformOrigin: '0% 50%',
            background: `linear-gradient(to bottom, transparent 0%, ${spec.primary}88 14%, ${spec.primary} 28%, #e0f2fe 44%, #ffffff 50%, #e0f2fe 56%, ${spec.primary} 72%, ${spec.primary}88 86%, transparent 100%)`,
            boxShadow: `0 0 18px ${spec.primary}`,
            ['--sig-rot' as string]: `${angleDeg}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-sig-beam ${dur(480)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(beamDelay)} both`,
          }}
        />

        {/* Secondary crisp golden-white energy rail inside beam */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            left: from.x,
            top: from.y,
            width: beamLen,
            height: 6,
            transformOrigin: '0% 50%',
            background: `linear-gradient(to right, ${spec.accent}, #ffffff 35%, ${spec.accent} 70%, #ffffff)`,
            ['--sig-rot' as string]: `${angleDeg}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-sig-beam ${dur(420)} ease-out ${dur(beamDelay + 25)} both`,
          }}
        />

        {/* Expanding frost-nova ring on target */}
        <div
          className="absolute rounded-full border-[3px] pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: unit * 0.72,
            height: unit * 0.72,
            borderColor: '#e0f2fe',
            boxShadow: `0 0 16px ${spec.primary}`,
            ['--max-scale' as string]: 2.15,
            willChange: 'transform, opacity',
            animation: `vfx-ring-expand ${dur(420)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(impact - 10)} both`,
          }}
        />

        {/* Shattering diamond ice crystals */}
        {shards.map((sh, i) => (
          <div
            key={`sc-sh-${i}`}
            className="absolute pointer-events-none"
            style={{
              left: to.x,
              top: to.y,
              width: sh.s,
              height: sh.s * 1.55,
              background: i % 2 === 0 ? 'linear-gradient(to bottom, #ffffff, #38bdf8)' : spec.accent,
              border: '1px solid #e0f2fe',
              clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
              ['--sx' as string]: `${sh.sx}px`,
              ['--sy' as string]: `${sh.sy}px`,
              ['--sr' as string]: `${sh.sr}deg`,
              willChange: 'transform, opacity',
              animation: `vfx-dc-shard ${dur(460)} cubic-bezier(0.16, 0.88, 0.28, 1) ${dur(sh.delay)} both`,
            }}
          />
        ))}
      </>
    );
  }

  // === TRANSCENDENT SWORD (Grey Sword blazing greatsword cleave + molten seam) ===
  const bladeSize = unit * 1.62;
  const gradId = `vfx-ts-grad-${event.id}`;
  const embers = [
    { px: -64, py: -46, pa: 145, len: 18, delay: 0 },
    { px: 62, py: -52, pa: 40, len: 16, delay: 20 },
    { px: -72, py: 26, pa: -155, len: 17, delay: 34 },
    { px: 66, py: 38, pa: -30, len: 19, delay: 14 },
    { px: 0, py: -72, pa: 90, len: 15, delay: 26 },
  ];
  const sparks = [
    { sx: -78, sy: 48, sr: -36, size: 13, color: spec.secondary, delay: impact + 8 },
    { sx: 82, sy: -54, sr: 144, size: 14, color: spec.primary, delay: impact + 16 },
    { sx: -54, sy: -42, sr: -60, size: 11, color: spec.accent, delay: impact + 24 },
    { sx: 64, sy: 44, sr: 32, size: 12, color: spec.primary, delay: impact + 20 },
    { sx: -86, sy: 8, sr: -14, size: 10, color: spec.accent, delay: impact + 36 },
    { sx: 88, sy: -10, sr: 168, size: 11, color: spec.secondary, delay: impact + 30 },
  ];

  return (
    <>
      {/* Converging flame embers during blade windup */}
      {embers.map((e, i) => (
        <div
          key={`ts-e-${i}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: e.len,
            height: 4,
            background: `linear-gradient(to left, ${i % 2 === 0 ? spec.secondary : spec.primary}, transparent)`,
            ['--px' as string]: `${e.px}px`,
            ['--py' as string]: `${e.py}px`,
            ['--pa' as string]: `${e.pa}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-dc-ember-pull ${dur(240)} cubic-bezier(0.55, 0.05, 0.9, 0.35) ${dur(e.delay)} both`,
          }}
        />
      ))}

      {/* Sweeping flaming Grey Sword crescent (single light glow filter) */}
      <svg
        className="absolute overflow-visible pointer-events-none"
        width={bladeSize}
        height={bladeSize}
        viewBox="0 0 180 180"
        style={{
          left: to.x,
          top: to.y,
          filter: `drop-shadow(0 0 14px ${spec.primary})`,
          willChange: 'transform, opacity',
          animation: `vfx-omega-slash ${dur(450)} cubic-bezier(0.14, 0.94, 0.24, 1) ${dur(Math.max(85, impact - 120))} both`,
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor={spec.primary} stopOpacity="0.15" />
            <stop offset="32%" stopColor={spec.primary} stopOpacity="0.96" />
            <stop offset="68%" stopColor={spec.secondary} stopOpacity="1" />
            <stop offset="100%" stopColor={spec.accent} stopOpacity="0.85" />
          </linearGradient>
        </defs>
        {/* Outer blazing flame body */}
        <path d="M8 108 Q86 16 172 96 Q94 52 8 108 Z" fill={`url(#${gradId})`} />
        {/* Inner intense golden core */}
        <path d="M22 102 Q88 34 160 94 Q96 62 22 102 Z" fill={spec.secondary} opacity="0.88" />
        {/* Razor white-hot leading edge */}
        <path d="M20 100 Q88 32 162 94" fill="none" stroke={spec.accent} strokeWidth="4.8" strokeLinecap="round" />
      </svg>

      {/* Glowing molten cleave seam */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          left: to.x,
          top: to.y,
          width: bladeSize * 1.18,
          height: 7,
          background: `linear-gradient(to right, transparent, ${spec.primary} 16%, ${spec.secondary} 36%, ${spec.accent} 50%, ${spec.secondary} 64%, ${spec.primary} 84%, transparent)`,
          boxShadow: `0 0 16px ${spec.primary}`,
          willChange: 'transform, opacity',
          animation: `vfx-omega-seam ${dur(440)} cubic-bezier(0.16, 1, 0.3, 1) ${dur(impact - 20)} both`,
        }}
      />

      {/* Bursting fiery slash sparks */}
      {sparks.map((s, i) => (
        <div
          key={`ts-s-${i}`}
          className="absolute pointer-events-none"
          style={{
            left: to.x,
            top: to.y,
            width: s.size,
            height: s.size * 1.4,
            backgroundColor: s.color,
            border: '1px solid #ffffff',
            clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
            ['--sx' as string]: `${s.sx}px`,
            ['--sy' as string]: `${s.sy}px`,
            ['--sr' as string]: `${s.sr}deg`,
            willChange: 'transform, opacity',
            animation: `vfx-dc-shard ${dur(430)} cubic-bezier(0.16, 0.88, 0.28, 1) ${dur(s.delay)} both`,
          }}
        />
      ))}
    </>
  );
};
