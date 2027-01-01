import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SPECIES, SpeciesId } from '../data/species';
import { isSpriteUrlLoaded, markSpriteUrlLoaded, resolveSpriteCandidates } from '../engine/spriteResolver';
import { CustomSpriteOverride } from '../engine/storage';
import { DIGIMON_STAGES, SpriteAnimState, SpriteSourceMode, VariantTier } from '../types/game';

interface DigimonSpriteProps {
  speciesId: SpeciesId;
  size?: number;
  flipX?: boolean;
  anim?: SpriteAnimState;
  variantTier?: VariantTier;
  spriteMode?: SpriteSourceMode;
  mirrorBaseUrl?: string;
  customSprites?: Record<string, CustomSpriteOverride>;
  className?: string;
  silhouette?: boolean;
  alt?: string;
  spawnTone?: 'cyan' | 'amber' | 'rose';
  spawnDurationMs?: number;
  frozen?: boolean;
  eager?: boolean;
  paused?: boolean;
}

function PixelFallbackCanvas({
  speciesId,
  size,
  flipX,
  variantTier = 0,
  frozen = false,
  paused = false,
}: {
  speciesId: SpeciesId;
  size: number;
  flipX?: boolean;
  variantTier?: VariantTier;
  frozen?: boolean;
  paused?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sp = SPECIES[speciesId];

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;

    const draw = () => {
      frame = (frame + 1) % 2;
      ctx.clearRect(0, 0, 24, 24);
      const bob = frame === 1 ? -1 : 0;

      const c1 = variantTier === 1 ? '#facc15' : variantTier === 2 ? '#38bdf8' : variantTier === 3 ? '#f43f5e' : sp.primaryColor;
      const c2 = sp.secondaryColor;
      const c3 = sp.accentColor;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(6, 21, 12, 2);

      // Tail / wings hint
      ctx.fillStyle = c3;
      if (sp.stage === DIGIMON_STAGES.MEGA || sp.element === 'Wind' || sp.element === 'Light') {
        ctx.fillRect(2, 6 + bob, 4, 7);
        ctx.fillRect(18, 6 + bob, 4, 7);
      } else {
        ctx.fillRect(4, 14 + bob, 3, 4);
      }

      // Body
      ctx.fillStyle = c1;
      ctx.fillRect(7, 9 + bob, 10, 9);
      ctx.fillRect(6, 11 + bob, 12, 6);

      // Head
      ctx.fillRect(7, 4 + bob, 10, 6);
      if (sp.stage !== DIGIMON_STAGES.IN_TRAINING) {
        ctx.fillStyle = c3;
        ctx.fillRect(8, 2 + bob, 2, 2);
        ctx.fillRect(14, 2 + bob, 2, 2);
      }

      // Belly
      ctx.fillStyle = c2;
      ctx.fillRect(9, 12 + bob, 6, 5);

      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(9, 6 + bob, 2, 2);
      ctx.fillRect(13, 6 + bob, 2, 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(9, 6 + bob, 1, 1);
      ctx.fillRect(13, 6 + bob, 1, 1);

      // Feet
      ctx.fillStyle = c1;
      ctx.fillRect(7, 18, 3, 3);
      ctx.fillRect(14, 18, 3, 3);

      // Outline accents
      ctx.fillStyle = 'rgba(15,23,42,0.45)';
      ctx.fillRect(6, 10 + bob, 1, 7);
      ctx.fillRect(17, 10 + bob, 1, 7);
    };

    draw();
    if (frozen || paused) return;
    const id = window.setInterval(draw, 280);
    return () => window.clearInterval(id);
  }, [sp, variantTier, frozen, paused]);

  return (
    <canvas
      ref={ref}
      width={24}
      height={24}
      className="pixelated"
      style={{
        width: size,
        height: size,
        transform: flipX ? 'scaleX(-1)' : undefined,
      }}
    />
  );
}

export const DigimonSprite: React.FC<DigimonSpriteProps> = React.memo(({
  speciesId,
  size = 112,
  flipX = false,
  anim = 'idle',
  variantTier = 0,
  spriteMode = 'auto',
  mirrorBaseUrl = '',
  customSprites = {},
  className = '',
  silhouette = false,
  alt,
  spawnTone = 'cyan',
  spawnDurationMs = 1560,
  frozen = false,
  eager = false,
  paused = false,
}) => {
  const sp = SPECIES[speciesId];
  const resolved = useMemo(
    () => resolveSpriteCandidates(sp.spriteKey, spriteMode, mirrorBaseUrl, customSprites),
    [sp.spriteKey, spriteMode, mirrorBaseUrl, customSprites]
  );

  const [fallbackIdx, setFallbackIdx] = useState(0);
  const [useCanvas, setUseCanvas] = useState(resolved.kind === 'canvas');
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [imgLoadTick, setImgLoadTick] = useState(0);
  const [frozenReady, setFrozenReady] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const freezeCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    setFallbackIdx(0);
    setUseCanvas(resolved.kind === 'canvas');
  }, [resolved]);

  const currentSrc = useMemo(() => {
    if (resolved.kind === 'canvas') return undefined;
    if (fallbackIdx === 0) return resolved.src;
    return resolved.fallbacks[fallbackIdx - 1]?.src;
  }, [resolved, fallbackIdx]);

  useEffect(() => {
    if (currentSrc && imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      markSpriteUrlLoaded(currentSrc);
      setLoadedSrc(currentSrc);
      setImgLoadTick((t) => t + 1);
    }
  }, [currentSrc]);

  const isImgReady = Boolean(currentSrc && (loadedSrc === currentSrc || isSpriteUrlLoaded(currentSrc)));

  useEffect(() => {
    if (!frozen || useCanvas || !currentSrc || !isImgReady) {
      setFrozenReady(false);
      return;
    }
    const img = imgRef.current;
    const canvas = freezeCanvasRef.current;
    if (!img || !canvas || img.naturalWidth === 0 || img.naturalHeight === 0) {
      setFrozenReady(false);
      return;
    }
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setFrozenReady(false);
      return;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    try {
      ctx.drawImage(img, 0, 0);
      setFrozenReady(true);
    } catch {
      setFrozenReady(false);
    }
  }, [frozen, useCanvas, currentSrc, isImgReady, imgLoadTick]);

  const animClass =
    anim === 'idle'
      ? 'anim-idle'
      : anim === 'attack-right'
      ? 'anim-lunge-right'
      : anim === 'attack-left'
      ? 'anim-lunge-left'
      : anim === 'cast-right'
      ? 'anim-cast-right'
      : anim === 'cast-left'
      ? 'anim-cast-left'
      : anim === 'buff'
      ? 'anim-buff'
      : anim === 'heal'
      ? 'anim-heal'
      : anim === 'hit'
      ? 'anim-hit'
      : anim === 'faint'
      ? 'anim-faint'
      : anim === 'spawn'
      ? 'anim-spawn'
      : anim === 'evo'
      ? 'anim-evo'
      : '';

  const variantClass =
    variantTier === 1
      ? 'variant-filter-1'
      : variantTier === 2
      ? 'variant-filter-2'
      : variantTier === 3
      ? 'variant-filter-3'
      : '';

  const isSpawning = anim === 'spawn';
  const toneClass =
    spawnTone === 'rose'
      ? 'spawn-tone-rose'
      : spawnTone === 'amber'
      ? 'spawn-tone-amber'
      : 'spawn-tone-cyan';
  const wireframeGridBg =
    'repeating-linear-gradient(0deg, var(--wf-color) 0px, var(--wf-color) 3px, transparent 3px, transparent 10px), repeating-linear-gradient(90deg, var(--wf-color) 0px, var(--wf-color) 3px, transparent 3px, transparent 10px), repeating-linear-gradient(45deg, rgba(255,255,255,0.48) 0px, rgba(255,255,255,0.48) 2px, transparent 2px, transparent 16px), linear-gradient(180deg, var(--wf-tint) 0%, var(--wf-deep) 100%)';

  return (
    <div
      className={`relative flex items-end justify-center select-none pointer-events-none ${animClass} ${
        isSpawning ? toneClass : ''
      } ${paused && anim === 'idle' ? 'sprite-animation-paused' : ''} ${className}`}
      style={{
        width: size,
        height: size,
        ['--spawn-h' as string]: `${size}px`,
        ['--spawn-dur' as string]: `${spawnDurationMs}ms`,
      }}
    >
      {/* Ground projection ring on summon / swap-in */}
      {isSpawning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1 left-1/2 rounded-[100%] border-2 anim-spawn-ring"
          style={{
            width: Math.round(size * 0.92),
            height: Math.round(Math.max(12, size * 0.16)),
            borderColor: 'var(--wf-color)',
            boxShadow: '0 0 12px var(--wf-glow), inset 0 0 10px var(--wf-glow)',
            background: 'radial-gradient(ellipse, var(--wf-tint) 0%, transparent 72%)',
          }}
        />
      )}

      {/* Main sprite (reveals bottom-to-top while spawning) */}
      <div
        className={`relative flex items-end justify-center w-full h-full ${
          isSpawning ? 'anim-spawn-solid' : ''
        }`}
      >
        {useCanvas || !currentSrc ? (
          <PixelFallbackCanvas
            speciesId={speciesId}
            size={size}
            flipX={flipX}
            variantTier={variantTier}
            frozen={frozen}
            paused={paused}
          />
        ) : (
          <>
            <img
              ref={imgRef}
              key={currentSrc}
              src={currentSrc}
              alt={alt ?? sp.name}
              referrerPolicy="no-referrer"
              loading={eager ? 'eager' : 'lazy'}
              decoding={eager ? 'sync' : 'async'}
              draggable={false}
              onLoad={() => {
                if (currentSrc) markSpriteUrlLoaded(currentSrc);
                setLoadedSrc(currentSrc);
                setImgLoadTick((t) => t + 1);
              }}
              onError={() => {
                if (fallbackIdx < resolved.fallbacks.length) {
                  setFallbackIdx((i) => i + 1);
                } else {
                  setUseCanvas(true);
                }
              }}
              className={`pixelated max-w-full max-h-full object-contain object-bottom drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)] ${variantClass}`}
              style={{
                width: size,
                height: size,
                opacity: isImgReady && !(frozen && frozenReady) ? 1 : 0,
                transform: flipX ? 'scaleX(-1)' : undefined,
                filter: silhouette ? 'brightness(0) contrast(1.4)' : undefined,
              }}
            />
            {frozen && isImgReady && (
              <canvas
                ref={freezeCanvasRef}
                aria-hidden="true"
                className={`pixelated absolute bottom-0 left-0 right-0 mx-auto max-w-full max-h-full object-contain object-bottom drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)] ${variantClass}`}
                style={{
                  width: size,
                  height: size,
                  opacity: frozenReady ? 1 : 0,
                  transform: flipX ? 'scaleX(-1)' : undefined,
                  filter: silhouette ? 'brightness(0) contrast(1.4)' : undefined,
                }}
              />
            )}
          </>
        )}
      </div>

      {/* Pseudo-wireframe hologram consumed from bottom-to-top as the sprite loads in */}
      {isSpawning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-end justify-center anim-spawn-wireframe"
        >
          {!useCanvas && currentSrc && isImgReady ? (
            <>
              {/* Thick 4-direction neon silhouette wireframe outline (CORS-safe) */}
              <img
                src={currentSrc}
                alt=""
                referrerPolicy="no-referrer"
                draggable={false}
                className="pixelated absolute inset-0 max-w-full max-h-full object-contain object-bottom"
                style={{
                  width: size,
                  height: size,
                  transform: flipX ? 'scaleX(-1)' : undefined,
                  opacity: 0.95,
                  filter:
                    'brightness(0) invert(1) drop-shadow(2px 0 0 var(--wf-color)) drop-shadow(-2px 0 0 var(--wf-color)) drop-shadow(0 2px 0 var(--wf-color)) drop-shadow(0 -2px 0 var(--wf-color)) drop-shadow(0 0 8px var(--wf-color))',
                }}
              />
              {/* Thick tri-grid blueprint wireframe masked to the exact sprite silhouette */}
              <div
                className="absolute inset-0"
                style={{
                  transform: flipX ? 'scaleX(-1)' : undefined,
                  background: wireframeGridBg,
                  WebkitMaskImage: `url("${currentSrc}")`,
                  maskImage: `url("${currentSrc}")`,
                  WebkitMaskSize: 'contain',
                  maskSize: 'contain',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  WebkitMaskPosition: 'center bottom',
                  maskPosition: 'center bottom',
                  opacity: 1,
                  filter: 'drop-shadow(0 0 6px var(--wf-glow))',
                }}
              />
            </>
          ) : (
            /* Fallback thick wireframe cube-grid when using canvas sprite */
            <div
              className="absolute inset-[10%] border-[3px]"
              style={{
                borderColor: 'var(--wf-color)',
                background: wireframeGridBg,
                boxShadow: '0 0 18px var(--wf-glow), inset 0 0 14px var(--wf-glow)',
              }}
            />
          )}
        </div>
      )}

      {/* Corner targeting brackets & wireframe cage */}
      {isSpawning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 border border-dashed anim-spawn-bracket"
          style={{
            borderColor: 'var(--wf-tint)',
            boxShadow: 'inset 0 0 16px var(--wf-tint)',
          }}
        >
          <span
            className="absolute -top-[2px] -left-[2px] w-4 h-4 border-t-[3px] border-l-[3px]"
            style={{ borderColor: 'var(--wf-color)', boxShadow: '-2px -2px 10px var(--wf-glow)' }}
          />
          <span
            className="absolute -top-[2px] -right-[2px] w-4 h-4 border-t-[3px] border-r-[3px]"
            style={{ borderColor: 'var(--wf-color)', boxShadow: '2px -2px 10px var(--wf-glow)' }}
          />
          <span
            className="absolute -bottom-[2px] -left-[2px] w-4 h-4 border-b-[3px] border-l-[3px]"
            style={{ borderColor: 'var(--wf-color)', boxShadow: '-2px 2px 10px var(--wf-glow)' }}
          />
          <span
            className="absolute -bottom-[2px] -right-[2px] w-4 h-4 border-b-[3px] border-r-[3px]"
            style={{ borderColor: 'var(--wf-color)', boxShadow: '2px 2px 10px var(--wf-glow)' }}
          />
        </div>
      )}

      {/* Thick horizontal laser scanline bar synced with the bottom-to-top compile wipe */}
      {isSpawning && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[-12%] right-[-12%] bottom-0 h-[5px] anim-spawn-scanline"
        >
          <div
            className="h-[5px] w-full"
            style={{
              background: 'var(--wf-bright)',
              boxShadow: '0 0 12px 4px var(--wf-glow), 0 0 28px 6px var(--wf-glow)',
            }}
          />
          <div
            className="absolute top-full left-0 right-0 h-8"
            style={{
              background: 'linear-gradient(180deg, var(--wf-glow) 0%, transparent 100%)',
              opacity: 0.7,
            }}
          />
        </div>
      )}

      {/* Rising pixel data blocks */}
      {isSpawning && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
          {[
            { left: '14%', delay: '0s', dx: '-12px' },
            { left: '34%', delay: '0.12s', dx: '8px' },
            { left: '58%', delay: '0.06s', dx: '-8px' },
            { left: '78%', delay: '0.16s', dx: '14px' },
            { left: '90%', delay: '0.04s', dx: '-6px' },
          ].map((p, i) => (
            <span
              key={i}
              className="absolute bottom-1 w-2 h-2 anim-spawn-spark"
              style={{
                left: p.left,
                animationDelay: p.delay,
                background: i % 2 === 0 ? 'var(--wf-bright)' : 'var(--wf-color)',
                boxShadow: '0 0 8px 1px var(--wf-glow)',
                ['--spark-dx' as string]: p.dx,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
});
