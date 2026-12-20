import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SPECIES } from '../data/species';
import { resolveSpriteCandidates } from '../engine/spriteResolver';
import { CustomSpriteOverride } from '../engine/storage';
import { SpriteAnimState, SpriteSourceMode, VariantTier } from '../types/game';

interface DigimonSpriteProps {
  speciesId: string;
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
}

function PixelFallbackCanvas({
  speciesId,
  size,
  flipX,
  variantTier = 0,
}: {
  speciesId: string;
  size: number;
  flipX?: boolean;
  variantTier?: VariantTier;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sp = SPECIES[speciesId] ?? SPECIES.agumon;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let frame = 0;
    let raf = 0;
    let last = 0;

    const draw = (ts: number) => {
      if (ts - last >= 280) {
        last = ts;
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
        if (sp.stage === 'Mega' || sp.element === 'Wind' || sp.element === 'Light') {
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
        if (sp.stage !== 'In-Training') {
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
      }
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [sp, variantTier]);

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

export const DigimonSprite: React.FC<DigimonSpriteProps> = ({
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
}) => {
  const sp = SPECIES[speciesId] ?? SPECIES.agumon;
  const resolved = useMemo(
    () => resolveSpriteCandidates(sp.spriteKey, spriteMode, mirrorBaseUrl, customSprites),
    [sp.spriteKey, spriteMode, mirrorBaseUrl, customSprites]
  );

  const [fallbackIdx, setFallbackIdx] = useState(0);
  const [useCanvas, setUseCanvas] = useState(resolved.kind === 'canvas');
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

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
      setLoadedSrc(currentSrc);
    }
  }, [currentSrc]);

  const isImgReady = Boolean(currentSrc && loadedSrc === currentSrc);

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

  return (
    <div
      className={`relative flex items-end justify-center select-none pointer-events-none ${animClass} ${className}`}
      style={{ width: size, height: size }}
    >
      {useCanvas || !currentSrc ? (
        <PixelFallbackCanvas speciesId={speciesId} size={size} flipX={flipX} variantTier={variantTier} />
      ) : (
        <img
          ref={imgRef}
          key={currentSrc}
          src={currentSrc}
          alt={alt ?? sp.name}
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={() => setLoadedSrc(currentSrc)}
          onError={() => {
            if (fallbackIdx < resolved.fallbacks.length) {
              setFallbackIdx((i) => i + 1);
            } else {
              setUseCanvas(true);
            }
          }}
          className={`pixelated max-w-full max-h-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)] ${variantClass}`}
          style={{
            width: size,
            height: size,
            opacity: isImgReady ? 1 : 0,
            transform: flipX ? 'scaleX(-1)' : undefined,
            filter: silhouette ? 'brightness(0) contrast(1.4)' : undefined,
          }}
        />
      )}
    </div>
  );
};
