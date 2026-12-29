import { DEFAULT_UNLOCKED_STARTERS } from '../data/species';
import { SPRITE_REPO } from '../data/spriteRepo';
import { MetaSave, RunState } from '../types/game';

const META_KEY = 'digirogue_meta_v1';
const RUN_KEY = 'digirogue_run_v1';
const IDB_NAME = 'digirogue_sprites_db';
const IDB_STORE = 'overrides';

export interface CustomSpriteOverride {
  speciesKey: string;
  filename: string;
  dataUrl: string;
  uploadedAt: string;
}

export function createDefaultMetaSave(): MetaSave {
  return {
    version: 1,
    unlockedStarters: [...DEFAULT_UNLOCKED_STARTERS],
    scanProgress: {},
    starterCandy: {},
    costReductions: {},
    unlockedEggMoves: {},
    unlockedVariants: {},
    seenSpecies: [...DEFAULT_UNLOCKED_STARTERS],
    vouchers: {
      common: 3,
      plus: 1,
      premium: 0,
      gold: 0,
    },
    eggs: [],
    gachaPity: 0,
    bestWaveClassic: 0,
    bestWaveEndless: 0,
    classicClears: 0,
    totalRuns: 0,
    totalScans: 0,
    settings: {
      muted: false,
      battleSpeed: 1,
      spriteMode: 'auto',
      mirrorBaseUrl: `https://raw.githubusercontent.com/${SPRITE_REPO}/main`,
    },
  };
}

export function loadMetaSave(): MetaSave {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return createDefaultMetaSave();
    const parsed = JSON.parse(raw) as Partial<MetaSave>;
    const defaults = createDefaultMetaSave();
    return {
      ...defaults,
      ...parsed,
      vouchers: { ...defaults.vouchers, ...(parsed.vouchers ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
      unlockedStarters: Array.from(new Set([...DEFAULT_UNLOCKED_STARTERS, ...(parsed.unlockedStarters ?? [])])),
    };
  } catch {
    return createDefaultMetaSave();
  }
}

export function saveMetaSave(meta: MetaSave): void {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore quota failures cleanly
  }
}

export function loadActiveRun(): RunState | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RunState;
    if (!parsed || !Array.isArray(parsed.party) || parsed.party.length === 0) return null;
    return {
      ...parsed,
      expShareCount: Number(parsed.expShareCount) || 0,
      expAllCount: Number(parsed.expAllCount) || 0,
      freeOffers: Array.isArray(parsed.freeOffers) ? parsed.freeOffers : [],
      freeRewardClaimed: Boolean(parsed.freeRewardClaimed),
      corruptionOffer: parsed.corruptionOffer ?? null,
      corruptionClaimed: Boolean(parsed.corruptionClaimed),
      freeRerolls: Number(parsed.freeRerolls) || 0,
    };
  } catch {
    return null;
  }
}

export function saveActiveRun(run: RunState | null): void {
  try {
    if (!run) {
      localStorage.removeItem(RUN_KEY);
    } else {
      localStorage.setItem(RUN_KEY, JSON.stringify(run));
    }
  } catch {
    // Ignore quota failures cleanly
  }
}

export function exportSaveJson(meta: MetaSave, run: RunState | null): string {
  return JSON.stringify({ meta, run, exportedAt: new Date().toISOString() }, null, 2);
}

export function importSaveJson(text: string): { meta: MetaSave; run: RunState | null } | null {
  try {
    const parsed = JSON.parse(text);
    if (!parsed || !parsed.meta) return null;
    const defaults = createDefaultMetaSave();
    const meta: MetaSave = {
      ...defaults,
      ...parsed.meta,
      vouchers: { ...defaults.vouchers, ...(parsed.meta.vouchers ?? {}) },
      settings: { ...defaults.settings, ...(parsed.meta.settings ?? {}) },
    };
    const run = parsed.run && Array.isArray(parsed.run.party) ? (parsed.run as RunState) : null;
    saveMetaSave(meta);
    saveActiveRun(run);
    return { meta, run };
  } catch {
    return null;
  }
}

// IndexedDB storage for custom user-imported DS animated sprite files
let spriteDbPromise: Promise<IDBDatabase | null> | null = null;

function openSpriteDb(): Promise<IDBDatabase | null> {
  if (spriteDbPromise) return spriteDbPromise;
  spriteDbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      spriteDbPromise = null;
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'speciesKey' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          spriteDbPromise = null;
        };
        db.onclose = () => {
          spriteDbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        spriteDbPromise = null;
        resolve(null);
      };
    } catch {
      spriteDbPromise = null;
      resolve(null);
    }
  });
  return spriteDbPromise;
}

export async function loadAllCustomSprites(): Promise<Record<string, CustomSpriteOverride>> {
  const db = await openSpriteDb();
  if (!db) return {};
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.getAll();
      req.onsuccess = () => {
        const out: Record<string, CustomSpriteOverride> = {};
        for (const item of req.result as CustomSpriteOverride[]) {
          out[item.speciesKey] = item;
        }
        resolve(out);
      };
      req.onerror = () => resolve({});
    } catch {
      resolve({});
    }
  });
}

export async function saveCustomSprite(record: CustomSpriteOverride): Promise<boolean> {
  const db = await openSpriteDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function deleteCustomSprite(speciesKey: string): Promise<boolean> {
  const db = await openSpriteDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(speciesKey);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function clearAllCustomSprites(): Promise<boolean> {
  const db = await openSpriteDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}
