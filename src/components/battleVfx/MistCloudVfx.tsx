import React from 'react';
import { MoveVfxSpec } from '../../data/moveVfx';
import { ArenaAnchor } from './types';

interface MistCloudVfxProps {
  to: ArenaAnchor;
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

interface MistBank {
  dx: number;
  dy: number;
  w: number;
  h: number;
  mx0: number;
  my0: number;
  mx1: number;
  my1: number;
  opacity: number;
  delayMs: number;
  durMs: number;
  inner: string;
  mid: string;
}

/**
 * Pure compositor-only billowing fog / mist effect (zero SVG, zero blur or drop-shadow filters).
 * Layered elliptical radial gradients drift horizontally across the target with low-lying ground fog
 * and slow-rising corrosive motes.
 */
export const MistCloudVfx: React.FC<MistCloudVfxProps> = ({ to, spec, dur }) => {
  const unit = Math.max(82, to.h * 0.88) * Math.min(1.5, Math.max(0.9, spec.scale * 0.84));
  const totalDur = Math.max(660, spec.durationMs);

  const banks: MistBank[] = [
    // Deep ambient shroud behind/around the target
    {
      dx: 0,
      dy: unit * 0.04,
      w: unit * 2.25,
      h: unit * 1.18,
      mx0: -unit * 0.14,
      my0: 6,
      mx1: unit * 0.12,
      my1: -8,
      opacity: 0.72,
      delayMs: 0,
      durMs: totalDur,
      inner: hexToRgba(spec.secondary, 0.86),
      mid: hexToRgba(spec.primary, 0.42),
    },
    // Upper dark billowing roll sweeping left -> right
    {
      dx: -unit * 0.24,
      dy: -unit * 0.28,
      w: unit * 1.72,
      h: unit * 0.72,
      mx0: -unit * 0.42,
      my0: 8,
      mx1: unit * 0.46,
      my1: -10,
      opacity: 0.82,
      delayMs: 25,
      durMs: Math.round(totalDur * 0.94),
      inner: hexToRgba(spec.secondary, 0.82),
      mid: hexToRgba(spec.primary, 0.36),
    },
    // Mid sheet drifting right -> left
    {
      dx: unit * 0.26,
      dy: -unit * 0.04,
      w: unit * 1.88,
      h: unit * 0.78,
      mx0: unit * 0.44,
      my0: 4,
      mx1: -unit * 0.44,
      my1: -6,
      opacity: 0.86,
      delayMs: 65,
      durMs: Math.round(totalDur * 0.92),
      inner: hexToRgba(spec.primary, 0.76),
      mid: hexToRgba(spec.secondary, 0.44),
    },
    // Subtle accent-tinted wispy ribbon sweeping across center-high
    {
      dx: -unit * 0.12,
      dy: -unit * 0.18,
      w: unit * 1.65,
      h: unit * 0.52,
      mx0: -unit * 0.48,
      my0: 6,
      mx1: unit * 0.52,
      my1: -12,
      opacity: 0.46,
      delayMs: 110,
      durMs: Math.round(totalDur * 0.88),
      inner: hexToRgba(spec.accent, 0.58),
      mid: hexToRgba(spec.primary, 0.24),
    },
    // Lower dark rolling bank crossing left -> right
    {
      dx: -unit * 0.18,
      dy: unit * 0.18,
      w: unit * 1.94,
      h: unit * 0.74,
      mx0: -unit * 0.36,
      my0: 6,
      mx1: unit * 0.42,
      my1: -4,
      opacity: 0.88,
      delayMs: 145,
      durMs: Math.round(totalDur * 0.86),
      inner: hexToRgba(spec.secondary, 0.9),
      mid: hexToRgba(spec.primary, 0.38),
    },
    // Trailing teal/accent ghostly curl drifting right -> left
    {
      dx: unit * 0.18,
      dy: unit * 0.08,
      w: unit * 1.54,
      h: unit * 0.48,
      mx0: unit * 0.36,
      my0: 4,
      mx1: -unit * 0.38,
      my1: -10,
      opacity: 0.42,
      delayMs: 195,
      durMs: Math.round(totalDur * 0.82),
      inner: hexToRgba(spec.accent, 0.52),
      mid: hexToRgba(spec.secondary, 0.22),
    },
  ];

  const groundFog: MistBank[] = [
    {
      dx: -unit * 0.2,
      dy: to.h * 0.32,
      w: unit * 2.45,
      h: unit * 0.44,
      mx0: -unit * 0.24,
      my0: 2,
      mx1: -unit * 0.58,
      my1: 0,
      opacity: 0.82,
      delayMs: 40,
      durMs: Math.round(totalDur * 0.95),
      inner: hexToRgba(spec.secondary, 0.85),
      mid: hexToRgba(spec.primary, 0.36),
    },
    {
      dx: unit * 0.24,
      dy: to.h * 0.3,
      w: unit * 2.35,
      h: unit * 0.42,
      mx0: unit * 0.22,
      my0: 2,
      mx1: unit * 0.6,
      my1: -2,
      opacity: 0.78,
      delayMs: 90,
      durMs: Math.round(totalDur * 0.92),
      inner: hexToRgba(spec.primary, 0.72),
      mid: hexToRgba(spec.accent, 0.2),
    },
  ];

  const motes = [
    { dx: -unit * 0.42, dy: unit * 0.14, size: 12, drift: -18, delay: 140, color: spec.accent },
    { dx: -unit * 0.16, dy: unit * 0.24, size: 9, drift: 14, delay: 200, color: spec.primary },
    { dx: unit * 0.08, dy: unit * 0.18, size: 11, drift: -12, delay: 245, color: spec.accent },
    { dx: unit * 0.32, dy: unit * 0.22, size: 8, drift: 22, delay: 185, color: spec.primary },
    { dx: unit * 0.48, dy: unit * 0.1, size: 10, drift: 16, delay: 290, color: spec.accent },
  ];

  const renderBank = (bank: MistBank, key: string) => (
    <div
      key={key}
      className="absolute rounded-full pointer-events-none"
      style={{
        left: to.x + bank.dx,
        top: to.y + bank.dy,
        width: bank.w,
        height: bank.h,
        background: `radial-gradient(ellipse at 50% 50%, ${bank.inner} 0%, ${bank.mid} 40%, transparent 72%)`,
        willChange: 'transform, opacity',
        ['--mx0' as string]: `${Math.round(bank.mx0)}px`,
        ['--my0' as string]: `${Math.round(bank.my0)}px`,
        ['--mx1' as string]: `${Math.round(bank.mx1)}px`,
        ['--my1' as string]: `${Math.round(bank.my1)}px`,
        ['--mopa' as string]: bank.opacity,
        animation: `vfx-mist-roll ${dur(bank.durMs)} cubic-bezier(0.22, 0.85, 0.36, 1) ${dur(bank.delayMs)} both`,
      }}
    />
  );

  return (
    <>
      {banks.map((bank, i) => renderBank(bank, `mist-bank-${i}`))}
      {groundFog.map((bank, i) => renderBank(bank, `mist-ground-${i}`))}
      {motes.map((m, i) => (
        <div
          key={`mist-mote-${i}`}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: to.x + m.dx,
            top: to.y + m.dy,
            width: m.size,
            height: m.size,
            background: `radial-gradient(circle, ${hexToRgba(m.color, 0.88)} 0%, ${hexToRgba(m.color, 0.25)} 50%, transparent 76%)`,
            willChange: 'transform, opacity',
            ['--drift' as string]: `${m.drift}px`,
            animation: `vfx-rise-mote ${dur(520)} ease-out ${dur(m.delay)} both`,
          }}
        />
      ))}
    </>
  );
};
