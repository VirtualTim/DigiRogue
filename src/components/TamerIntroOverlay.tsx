import React, { useEffect, useMemo, useState } from 'react';
import { getTamerTheme, TamerMotif, TamerTheme } from '../data/tamers';
import { getCachedTamerCutout, loadTamerCutout } from '../engine/tamerPortrait';
import { EnemyTamer } from '../types/game';

interface TamerIntroOverlayProps {
  tamer: EnemyTamer;
  wave: number;
  battleSpeed: 1 | 2 | 4;
  onComplete: () => void;
}

const MotifLayer: React.FC<{ motif: TamerMotif; theme: TamerTheme }> = ({ motif, theme }) => {
  if (motif === 'solar') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="anim-tamer-motif-spin absolute -right-40 -top-40 w-[860px] h-[860px] opacity-25"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${theme.accentSoft} 0deg 8deg, transparent 8deg 24deg)`,
            maskImage: 'radial-gradient(circle, black 10%, transparent 66%)',
            WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 66%)',
          }}
        />
        <svg viewBox="0 0 1000 600" className="absolute inset-0 w-full h-full opacity-20" preserveAspectRatio="xMidYMid slice">
          <circle cx="760" cy="300" r="210" fill="none" stroke={theme.accentSoft} strokeWidth="2" />
          <circle cx="760" cy="300" r="275" fill="none" stroke={theme.accent} strokeWidth="1.5" strokeDasharray="12 10" />
        </svg>
      </div>
    );
  }

  if (motif === 'lunar') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 1000 600" className="absolute inset-0 w-full h-full opacity-28" preserveAspectRatio="xMidYMid slice">
          <circle cx="755" cy="295" r="220" fill="none" stroke={theme.accent} strokeWidth="2" strokeDasharray="24 14" />
          <path
            d="M 670 110 A 210 210 0 1 0 670 490 A 155 155 0 1 1 670 110 Z"
            fill={theme.accentSoft}
            fillOpacity="0.18"
          />
          <line x1="0" y1="120" x2="1000" y2="60" stroke={theme.accent} strokeWidth="1" strokeOpacity="0.3" />
          <line x1="0" y1="480" x2="1000" y2="420" stroke={theme.accentSoft} strokeWidth="1" strokeOpacity="0.25" />
        </svg>
      </div>
    );
  }

  if (motif === 'speed') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 1200 600" className="anim-tamer-drift absolute inset-0 w-[120%] h-full opacity-22" preserveAspectRatio="xMidYMid slice">
          {[0, 120, 240, 360, 480, 600, 720, 840, 960, 1080].map((x) => (
            <path
              key={x}
              d={`M ${x} 0 L ${x + 56} 0 L ${x + 150} 300 L ${x + 56} 600 L ${x} 600 L ${x + 94} 300 Z`}
              fill={x % 240 === 0 ? theme.accent : theme.accentSoft}
              fillOpacity={x % 240 === 0 ? 0.28 : 0.14}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (motif === 'hex') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg viewBox="0 0 1000 600" className="absolute inset-0 w-full h-full opacity-26" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="tamer-hex-grid" width="60" height="52" patternUnits="userSpaceOnUse">
              <path
                d="M 15 0 L 45 0 L 60 26 L 45 52 L 15 52 L 0 26 Z"
                fill="none"
                stroke={theme.accent}
                strokeWidth="1.2"
              />
            </pattern>
          </defs>
          <rect width="1000" height="600" fill="url(#tamer-hex-grid)" />
          <polygon
            points="740,70 930,180 930,400 740,510 550,400 550,180"
            fill="none"
            stroke={theme.accentSoft}
            strokeWidth="2.5"
            strokeOpacity="0.55"
          />
          <polygon
            points="740,120 885,205 885,375 740,460 595,375 595,205"
            fill="none"
            stroke={theme.accent}
            strokeWidth="1.5"
            strokeDasharray="10 8"
          />
        </svg>
      </div>
    );
  }

  if (motif === 'lightning') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-24"
          style={{
            backgroundImage: `linear-gradient(${theme.accent}33 1px, transparent 1px), linear-gradient(90deg, ${theme.accentSoft}33 1px, transparent 1px)`,
            backgroundSize: '42px 42px',
            transform: 'perspective(520px) rotateX(18deg) scale(1.18)',
          }}
        />
        <svg viewBox="0 0 1000 600" className="absolute inset-0 w-full h-full opacity-35" preserveAspectRatio="xMidYMid slice">
          <polyline
            points="60,80 280,210 215,245 480,380 415,415 690,540"
            fill="none"
            stroke={theme.accentSoft}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polyline
            points="440,0 590,150 530,190 790,340 725,380 980,520"
            fill="none"
            stroke={theme.accent}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  // flame
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="anim-tamer-drift absolute inset-y-0 -left-12 -right-24 opacity-26"
        style={{
          backgroundImage: `repeating-linear-gradient(-24deg, ${theme.accent}44 0px, ${theme.accent}44 26px, transparent 26px, transparent 58px, ${theme.accentSoft}2b 58px, ${theme.accentSoft}2b 68px, transparent 68px, transparent 110px)`,
        }}
      />
      <svg viewBox="0 0 1000 600" className="absolute inset-0 w-full h-full opacity-25" preserveAspectRatio="xMidYMid slice">
        <polygon points="560,600 720,40 795,40 650,600" fill={theme.accent} fillOpacity="0.28" />
        <polygon points="695,600 845,80 885,80 740,600" fill={theme.accentSoft} fillOpacity="0.2" />
      </svg>
    </div>
  );
};

export const TamerIntroOverlay: React.FC<TamerIntroOverlayProps> = ({
  tamer,
  wave,
  battleSpeed,
  onComplete,
}) => {
  const theme = useMemo(() => getTamerTheme(tamer.name), [tamer.name]);
  const durationMs = battleSpeed === 4 ? 2950 : battleSpeed === 2 ? 3350 : 4000;
  const snapAtMs = Math.min(Math.round(durationMs * 0.14), 420);

  const [cutoutSrc, setCutoutSrc] = useState<string | null>(() => getCachedTamerCutout(theme.portrait));
  const [revealed, setRevealed] = useState(false);
  const [flashActive, setFlashActive] = useState(false);

  useEffect(() => {
    let alive = true;
    const cached = getCachedTamerCutout(theme.portrait);
    if (cached) {
      setCutoutSrc(cached);
    } else {
      setCutoutSrc(null);
      void loadTamerCutout(theme.portrait).then((res) => {
        if (alive && res) setCutoutSrc(res);
      });
    }
    return () => {
      alive = false;
    };
  }, [theme.portrait]);

  useEffect(() => {
    const snapTimer = window.setTimeout(() => {
      setRevealed(true);
      setFlashActive(true);
    }, snapAtMs);
    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, durationMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(snapTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [durationMs, onComplete, snapAtMs]);

  const portraitSrc = cutoutSrc ?? theme.portrait;
  const hasCutout = Boolean(cutoutSrc);
  const flipTransform = theme.flipPortrait ? 'scaleX(-1)' : undefined;

  return (
    <div
      role="dialog"
      aria-label={`${tamer.name} challenged you to a battle`}
      onClick={onComplete}
      className={`fixed inset-0 z-50 overflow-hidden cursor-pointer select-none anim-tamer-curtain ${
        flashActive ? 'anim-tamer-impact-shake' : ''
      }`}
      style={
        {
          '--tamer-dur': `${durationMs}ms`,
          background: `radial-gradient(circle at 74% 48%, ${theme.bgMid} 0%, ${theme.bgBase} 62%, #04070d 100%)`,
        } as React.CSSProperties
      }
    >
      {/* Unique thematic background motif */}
      <MotifLayer motif={theme.motif} theme={theme} />

      {/* Horizontal scanline hijack tear on entry */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[44%] h-14 anim-tamer-scan-tear"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${theme.accentSoft} 28%, #ffffff 50%, ${theme.accent} 76%, transparent 100%)`,
        }}
      />

      {/* Dramatic diagonal slash band behind portrait */}
      <div
        className="pointer-events-none absolute -top-[18%] bottom-[-18%] right-[-8%] w-[64%] sm:w-[54%] anim-tamer-slash-in shadow-[0_0_64px_rgba(0,0,0,0.65)]"
        style={{
          background: theme.slashBg,
          borderLeft: `6px solid ${theme.slashStripe}`,
        }}
      >
        <div
          className="absolute inset-0 opacity-22"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 2px, transparent 2px, transparent 10px)',
          }}
        />
        <div
          className="absolute inset-y-0 left-3 w-1.5 opacity-80"
          style={{ backgroundColor: theme.bgBase }}
        />
      </div>

      {/* Subtle dark contrast vignette on the left for guaranteed AA text contrast */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(4,7,13,0.88) 0%, rgba(4,7,13,0.58) 44%, rgba(4,7,13,0.08) 76%, rgba(4,7,13,0.34) 100%)',
        }}
      />

      {/* Top/bottom cinematic arcade letterbox rails */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-8 sm:h-10 bg-black/75 border-b border-white/15 flex items-center justify-between px-4 sm:px-8">
        <span
          className="font-display text-[11px] sm:text-xs font-bold uppercase tracking-[0.26em] whitespace-nowrap"
          style={{ color: theme.accentSoft }}
        >
          Challenger Approaching
        </span>
        <span className="font-mono-nums text-[11px] text-slate-300 whitespace-nowrap">
          Wave {wave}
        </span>
      </div>

      {/* Right-side unique portrait with Silhouette -> Full-Color Snap */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-[86%] sm:w-[58%] flex items-end justify-end overflow-visible anim-tamer-portrait-slam">
        <div
          className={`relative h-[86%] sm:h-[92%] w-full flex items-end justify-end ${
            revealed ? 'anim-tamer-snap-pop' : ''
          }`}
        >
          {/* Fallback bright luminous backing when cutout canvas isn't ready yet */}
          {!hasCutout && (
            <div
              className="absolute bottom-0 right-4 sm:right-10 h-[88%] aspect-[3/4] rounded-sm opacity-90"
              style={{
                background: theme.slashBg,
                transform: 'skewX(-6deg)',
                boxShadow: `0 0 42px ${theme.accentGlow}`,
              }}
            />
          )}
          <img
            src={portraitSrc}
            alt={`${tamer.name} portrait`}
            referrerPolicy="no-referrer"
            className={`relative h-full w-auto max-w-none object-contain object-bottom pr-0 sm:pr-6 md:pr-10 transition-[filter] duration-100 ${
              hasCutout ? '' : 'mix-blend-multiply mr-4 sm:mr-10 h-[88%]'
            }`}
            style={{
              transform: flipTransform,
              filter: revealed
                ? hasCutout
                  ? `drop-shadow(0 16px 32px rgba(0,0,0,0.72)) drop-shadow(0 0 22px ${theme.accentGlow})`
                  : 'drop-shadow(0 10px 24px rgba(0,0,0,0.5))'
                : hasCutout
                ? `brightness(0) drop-shadow(0 0 20px ${theme.accentSoft}) drop-shadow(-10px 0 0 ${theme.accent})`
                : `grayscale(1) contrast(10) brightness(0.82)`,
            }}
          />
        </div>
      </div>

      {/* Left-side dramatic name slab & challenge subheading */}
      <div className="pointer-events-none relative z-10 h-full flex flex-col justify-center px-5 sm:px-10 md:px-14 max-w-[min(92vw,680px)]">
        <div className="anim-tamer-text-slam">
          <div
            className="inline-block px-3 py-1 mb-2 font-mono-nums text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-black"
            style={{ backgroundColor: theme.accentSoft }}
          >
            {tamer.title}
          </div>
          <h2
            className="font-display font-bold uppercase text-white leading-[0.9] tracking-tight drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]"
            style={{
              fontSize: 'clamp(3.1rem, 8.5vw, 6.2rem)',
              textShadow: `0 0 36px ${theme.accentGlow}, 4px 5px 0 rgba(0,0,0,0.65)`,
            }}
          >
            {tamer.name}
          </h2>
          <div
            className="mt-2 h-1.5 w-44 sm:w-64"
            style={{ background: `linear-gradient(90deg, ${theme.accentSoft}, ${theme.accent}, transparent)` }}
          />
        </div>

        <div className="anim-tamer-sub-in mt-3 sm:mt-4 max-w-md">
          <p className="font-display text-lg sm:text-2xl font-semibold text-white leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
            {tamer.name} challenged you to a battle!
          </p>
          <p
            className="mt-1.5 text-sm sm:text-base italic font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
            style={{ color: theme.accentSoft }}
          >
            &ldquo;{theme.quote}&rdquo;
          </p>
        </div>
      </div>

      {/* Bottom unboxed metadata rail + skip hint */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-10 bg-black/78 border-t border-white/15 flex items-center justify-between px-4 sm:px-8 text-[11px] font-mono-nums text-slate-300">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span style={{ color: theme.accentSoft }}>
            {tamer.team.length} Digimon
          </span>
          <span aria-hidden="true">·</span>
          <span>Scanning disabled</span>
        </div>
        <span className="text-slate-300 whitespace-nowrap">Tap to skip</span>
      </div>

      {/* White/accent snap flash on Silhouette -> Full-Color transition */}
      {flashActive && (
        <div
          className="pointer-events-none absolute inset-0 z-20 anim-tamer-flash"
          style={{
            background: `linear-gradient(125deg, #ffffff 0%, ${theme.accentSoft} 58%, ${theme.accent} 100%)`,
          }}
        />
      )}
    </div>
  );
};
