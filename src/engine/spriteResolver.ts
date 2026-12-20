import rawManifest from '../data/spriteManifest.json';
import { CustomSpriteOverride } from './storage';
import { SpriteManifest, SpriteSourceMode } from '../types/game';

export const SPRITE_MANIFEST = rawManifest as SpriteManifest;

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
