import { TAMER_PORTRAITS } from '../data/assets';

const cutoutCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string | null>>();

const MAX_DIM = 760;

/**
 * Strips the contiguous pure-white studio background from a tamer portrait
 * using a border-seeded BFS flood fill so interior whites (eyes, teeth, shirts,
 * glowing trims) remain fully opaque.
 */
function stripOuterWhiteBackground(img: HTMLImageElement): string | null {
  const natW = img.naturalWidth;
  const natH = img.naturalHeight;
  if (!natW || !natH) return null;

  const scale = Math.min(1, MAX_DIM / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, w, h);
  let imageData: ImageData;
  try {
    imageData = ctx.getImageData(0, 0, w, h);
  } catch {
    return null;
  }

  const data = imageData.data;
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBgWhite = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const min = r < g ? (r < b ? r : b) : g < b ? g : b;
    const max = r > g ? (r > b ? r : b) : g > b ? g : b;
    return min >= 232 && max - min <= 22;
  };

  const push = (idx: number) => {
    if (!visited[idx] && isBgWhite(idx)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed flood fill along all four borders
  for (let x = 0; x < w; x++) {
    push(x);
    push((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    push(y * w);
    push(y * w + (w - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;

    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) push(idx - 1);
    if (x < w - 1) push(idx + 1);
    if (y > 0) push(idx - w);
    if (y < h - 1) push(idx + w);
  }

  // Soft 1-pixel anti-alias feather on light pixels touching cleared background
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      if (
        !visited[idx - 1] &&
        !visited[idx + 1] &&
        !visited[idx - w] &&
        !visited[idx + w]
      ) {
        continue;
      }
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const lum = (r + g + b) / 3;
      const spread = Math.max(r, g, b) - Math.min(r, g, b);
      if (lum > 205 && spread < 36) {
        data[p + 3] = Math.round(Math.max(0, (242 - lum) / 37) * 210);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function getCachedTamerCutout(src: string): string | null {
  return cutoutCache.get(src) ?? null;
}

export function loadTamerCutout(src: string): Promise<string | null> {
  const cached = cutoutCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = inFlight.get(src);
  if (pending) return pending;

  const task = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const result = stripOuterWhiteBackground(img);
      if (result) {
        cutoutCache.set(src, result);
      }
      inFlight.delete(src);
      resolve(result);
    };
    img.onerror = () => {
      inFlight.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  inFlight.set(src, task);
  return task;
}

let preloadedAll = false;

/** Lazily preloads and strips backgrounds for all 6 rival tamer portraits. */
export function preloadAllTamerCutouts(): void {
  if (preloadedAll || typeof window === 'undefined') return;
  preloadedAll = true;
  const srcs: string[] = Object.values(TAMER_PORTRAITS);
  const run = () => {
    srcs.forEach((src, i) => {
      globalThis.setTimeout(() => {
        void loadTamerCutout(src);
      }, i * 160);
    });
  };
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(run);
  } else {
    globalThis.setTimeout(run, 400);
  }
}
