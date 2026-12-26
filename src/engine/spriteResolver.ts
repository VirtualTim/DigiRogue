import rawManifest from '../data/spriteManifest.json';
import { SPECIES } from '../data/species';
import { CustomSpriteOverride } from './storage';
import { SpriteManifest, SpriteSourceMode } from '../types/game';

export const SPRITE_MANIFEST = rawManifest as SpriteManifest;

const MAX_CACHED_SPRITES = 300;
const loadedSpriteUrls = new Set<string>();
const spriteImageCache = new Map<string, HTMLImageElement>();

export function isSpriteUrlLoaded(url: string): boolean {
  return loadedSpriteUrls.has(url);
}

export function markSpriteUrlLoaded(url: string): void {
  if (!url) return;
  loadedSpriteUrls.add(url);
}

export function preloadSpriteUrl(url: string): void {
  if (!url || typeof Image === 'undefined') return;
  if (spriteImageCache.has(url)) return;

  if (spriteImageCache.size >= MAX_CACHED_SPRITES) {
    const oldestKey = spriteImageCache.keys().next().value;
    if (oldestKey !== undefined) {
      spriteImageCache.delete(oldestKey);
      loadedSpriteUrls.delete(oldestKey);
    }
  }

  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.onload = () => {
    loadedSpriteUrls.add(url);
  };
  img.onerror = () => {
    spriteImageCache.delete(url);
  };
  spriteImageCache.set(url, img);
  img.src = url;
  if (img.complete && img.naturalWidth > 0) {
    loadedSpriteUrls.add(url);
  }
}

export function preloadSpeciesSprites(
  speciesIds: Iterable<string>,
  mode: SpriteSourceMode,
  mirrorBaseUrl: string,
  customSprites: Record<string, CustomSpriteOverride>
): void {
  const seen = new Set<string>();
  for (const id of speciesIds) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const sp = SPECIES[id];
    if (!sp) continue;
    const resolved = resolveSpriteCandidates(sp.spriteKey, mode, mirrorBaseUrl, customSprites);
    if (resolved.kind === 'image' && resolved.src) {
      preloadSpriteUrl(resolved.src);
    }
  }
}

export function normalizeSpriteKey(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export interface ResolvedSprite {
  kind: 'image' | 'canvas';
  src?: string;
  tier: 'custom' | 'bundled' | 'mirror' | 'canvas';
  fallbacks: { src: string; tier: 'bundled' | 'mirror' }[];
}

export function resolveSpriteCandidates(
  spriteKey: string,
  mode: SpriteSourceMode,
  mirrorBaseUrl: string,
  customSprites: Record<string, CustomSpriteOverride>
): ResolvedSprite {
  const key = normalizeSpriteKey(spriteKey);
  const manifestEntry = SPRITE_MANIFEST.entries[key];
  const custom = customSprites[key];
  const cleanMirror = mirrorBaseUrl.trim().replace(/\/+$/, '');
  const mirrorUrl = cleanMirror && manifestEntry ? `${cleanMirror}/${manifestEntry.remotePath}` : undefined;

  if (mode === 'canvas') {
    return { kind: 'canvas', tier: 'canvas', fallbacks: [] };
  }

  const ordered: { src: string; tier: 'custom' | 'bundled' | 'mirror' }[] = [];

  if (mode === 'custom') {
    if (custom) ordered.push({ src: custom.dataUrl, tier: 'custom' });
  } else if (mode === 'bundled') {
    if (manifestEntry?.path) ordered.push({ src: manifestEntry.path, tier: 'bundled' });
  } else if (mode === 'mirror') {
    if (mirrorUrl) ordered.push({ src: mirrorUrl, tier: 'mirror' });
  } else {
    // auto: custom override -> bundled repo manifest -> mirror URL -> canvas fallback
    if (custom) ordered.push({ src: custom.dataUrl, tier: 'custom' });
    if (manifestEntry?.path) ordered.push({ src: manifestEntry.path, tier: 'bundled' });
    if (mirrorUrl) ordered.push({ src: mirrorUrl, tier: 'mirror' });
  }

  if (ordered.length === 0) {
    return { kind: 'canvas', tier: 'canvas', fallbacks: [] };
  }

  const [first, ...rest] = ordered;
  return {
    kind: 'image',
    src: first.src,
    tier: first.tier,
    fallbacks: rest.filter((r): r is { src: string; tier: 'bundled' | 'mirror' } => r.tier !== 'custom'),
  };
}

export function getManifestCoverage(spriteKeys: string[]): { matched: number; total: number; missing: string[] } {
  const missing: string[] = [];
  let matched = 0;
  for (const key of spriteKeys) {
    if (SPRITE_MANIFEST.entries[normalizeSpriteKey(key)]) {
      matched += 1;
    } else {
      missing.push(key);
    }
  }
  return { matched, total: spriteKeys.length, missing };
}
