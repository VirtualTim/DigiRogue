import { isShopItemId } from '../data/items';
import { isMoveId } from '../data/moves';
import { DEFAULT_UNLOCKED_STARTERS, isSpeciesId } from '../data/species';
import { SPRITE_REPO } from '../data/spriteRepo';
import { isTamerName } from '../data/tamers';
import { DigimonInstance, MetaSave, MoveId, RunState, SpeciesId } from '../types/game';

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
      boss: 0,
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
      musicVolume: 1,
      sfxVolume: 1,
      battleSpeed: 1,
      spriteMode: 'auto',
      mirrorBaseUrl: `https://raw.githubusercontent.com/${SPRITE_REPO}/main`,
    },
  };
}

function isValidInstance(mon: DigimonInstance | null | undefined): mon is DigimonInstance {
  if (!mon || typeof mon.speciesId !== 'string' || !isSpeciesId(mon.speciesId)) return false;
  if (!Array.isArray(mon.moves) || !mon.moves.every((s) => s && typeof s.moveId === 'string' && isMoveId(s.moveId))) {
    return false;
  }
  if (!Array.isArray(mon.learnedMoveIds) || !mon.learnedMoveIds.every((id) => typeof id === 'string' && isMoveId(id))) {
    return false;
  }
  return true;
}

function sanitizeMetaSave(raw: Partial<MetaSave>): MetaSave {
  const defaults = createDefaultMetaSave();
  const unlockedEggMoves: Partial<Record<SpeciesId, MoveId[]>> = {};
  if (raw.unlockedEggMoves && typeof raw.unlockedEggMoves === 'object') {
    for (const [spId, moves] of Object.entries(raw.unlockedEggMoves)) {
      if (isSpeciesId(spId) && Array.isArray(moves)) {
        unlockedEggMoves[spId] = moves.filter((id): id is MoveId => typeof id === 'string' && isMoveId(id));
      }
    }
  }
  const clampVolume = (value: unknown, fallback: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback;
  const mergedSettings = { ...defaults.settings, ...(raw.settings ?? {}) };
  const validSpeed: 1 | 2 | 4 =
    mergedSettings.battleSpeed === 4 ? 4 : mergedSettings.battleSpeed === 2 ? 2 : 1;
  return {
    ...defaults,
    ...raw,
    vouchers: { ...defaults.vouchers, ...(raw.vouchers ?? {}) },
    settings: {
      ...mergedSettings,
      musicVolume: clampVolume(mergedSettings.musicVolume, defaults.settings.musicVolume),
      sfxVolume: clampVolume(mergedSettings.sfxVolume, defaults.settings.sfxVolume),
      battleSpeed: validSpeed,
    },
    unlockedEggMoves,
    unlockedStarters: Array.from(
      new Set([
        ...DEFAULT_UNLOCKED_STARTERS,
        ...(raw.unlockedStarters ?? []).filter((id) => typeof id === 'string' && isSpeciesId(id)),
      ])
    ),
    seenSpecies: (raw.seenSpecies ?? defaults.seenSpecies).filter(
      (id) => typeof id === 'string' && isSpeciesId(id)
    ),
    eggs: (raw.eggs ?? defaults.eggs).filter(
      (egg) =>
        egg &&
        typeof egg.speciesId === 'string' &&
        isSpeciesId(egg.speciesId) &&
        (egg.eggMoveId === undefined || (typeof egg.eggMoveId === 'string' && isMoveId(egg.eggMoveId)))
    ),
  };
}

function isValidRunState(run: RunState | null | undefined): run is RunState {
  if (!run || !Array.isArray(run.party) || run.party.length === 0) return false;
  if (!isValidInstance(run.enemy)) return false;
  if (!run.party.every(isValidInstance)) return false;
  if (
    run.enemyTamer &&
    (typeof run.enemyTamer.name !== 'string' ||
      !isTamerName(run.enemyTamer.name) ||
      !Array.isArray(run.enemyTamer.team) ||
      !run.enemyTamer.team.every(isValidInstance))
  ) {
    return false;
  }
  return true;
}

function normalizeLoadedRun(parsed: RunState): RunState {
  return {
    ...parsed,
    activeIdx: Math.min(Math.max(0, parsed.activeIdx ?? 0), parsed.party.length - 1),
    expShareCount: Number(parsed.expShareCount) || 0,
    expAllCount: Number(parsed.expAllCount) || 0,
    shopOffers: Array.isArray(parsed.shopOffers)
      ? parsed.shopOffers.filter((o) => o && typeof o.itemId === 'string' && isShopItemId(o.itemId))
      : [],
    freeOffers: Array.isArray(parsed.freeOffers)
      ? parsed.freeOffers.filter((o) => o && typeof o.itemId === 'string' && isShopItemId(o.itemId))
      : [],
    freeRewardClaimed: Boolean(parsed.freeRewardClaimed),
    corruptionOffer: parsed.corruptionOffer ?? null,
    corruptionClaimed: Boolean(parsed.corruptionClaimed),
    freeRerolls: Number(parsed.freeRerolls) || 0,
  };
}

export function loadMetaSave(): MetaSave {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (!raw) return createDefaultMetaSave();
    return sanitizeMetaSave(JSON.parse(raw) as Partial<MetaSave>);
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
    if (!isValidRunState(parsed)) return null;
    return normalizeLoadedRun(parsed);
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
    const meta = sanitizeMetaSave(parsed.meta as Partial<MetaSave>);
    const run = isValidRunState(parsed.run) ? normalizeLoadedRun(parsed.run) : null;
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
