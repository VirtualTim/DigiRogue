import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { SPRITE_REPO } from '../src/data/spriteRepo.js';

const REPO_URL = `https://github.com/${SPRITE_REPO}.git`;
const REPO_WEB_URL = `https://github.com/${SPRITE_REPO}`;
const STAGE_DIRS = ['in-training', 'rookie', 'champion', 'ultimate', 'mega', 'unobtainable'];

const rootDir = process.cwd();
const cacheDir = path.join(rootDir, '.cache', 'digimon-sprites');
const publicSpritesDir = path.join(rootDir, 'public', 'sprites', 'digimon');
const manifestPath = path.join(rootDir, 'src', 'data', 'spriteManifest.json');

function normalizeKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function writeManifest(manifest) {
  ensureDir(path.dirname(manifestPath));
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

function getCommitSha() {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: cacheDir, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return '';
  }
}

function hasCachedStageDirs() {
  if (!fs.existsSync(cacheDir)) return false;
  return STAGE_DIRS.some((stage) => {
    const dir = path.join(cacheDir, stage);
    if (!fs.existsSync(dir)) return false;
    return fs.readdirSync(dir).some((f) => /\.(gif|png|webp)$/i.test(f));
  });
}

function trySyncRepo() {
  if (fs.existsSync(path.join(cacheDir, '.git'))) {
    // Already cloned locally; keep fast on subsequent dev/build runs unless SYNC_UPDATE=1
    if (process.env.SYNC_UPDATE === '1') {
      try {
        execSync('git pull --ff-only', { cwd: cacheDir, stdio: 'inherit', timeout: 30000 });
      } catch (err) {
        console.warn('[sync-sprites] Update skipped (offline or unavailable):', err.message);
      }
    }
    return true;
  }

  if (hasCachedStageDirs()) {
    // Cache directory has pre-populated sprite folders without .git metadata
    return true;
  }

  try {
    ensureDir(path.dirname(cacheDir));
    console.log(`[sync-sprites] Fetching ${REPO_URL} ...`);
    execSync(`git clone --depth 1 ${REPO_URL} "${cacheDir}"`, {
      stdio: 'inherit',
      timeout: 180000,
    });
    return true;
  } catch (err) {
    console.warn('[sync-sprites] Could not clone sprite repository (falling back to mirror/canvas):', err.message);
    return false;
  }
}

function buildManifestFromDir(sourceRoot) {
  const entries = {};
  let totalFiles = 0;

  ensureDir(publicSpritesDir);

  for (const stage of STAGE_DIRS) {
    const srcStageDir = path.join(sourceRoot, stage);
    if (!fs.existsSync(srcStageDir)) continue;

    const dstStageDir = path.join(publicSpritesDir, stage);
    ensureDir(dstStageDir);

    const files = fs.readdirSync(srcStageDir).filter((f) => /\.(gif|png|webp)$/i.test(f));
    for (const filename of files) {
      const srcFile = path.join(srcStageDir, filename);
      const dstFile = path.join(dstStageDir, filename);
      const stat = fs.statSync(srcFile);
      if (!stat.isFile()) continue;

      // Copy if missing or size differs
      if (!fs.existsSync(dstFile) || fs.statSync(dstFile).size !== stat.size) {
        fs.copyFileSync(srcFile, dstFile);
      }

      const stem = filename.replace(/\.(gif|png|webp)$/i, '');
      const key = normalizeKey(stem);
      const remotePath = `${stage}/${filename}`;
      entries[key] = {
        path: `/sprites/digimon/${remotePath}`,
        stage,
        filename,
        remotePath,
      };
      totalFiles += 1;
    }
  }

  return { entries, totalFiles };
}

function main() {
  const hasRepo = trySyncRepo();
  const commit = hasRepo ? getCommitSha() : '';

  if (hasRepo) {
    const { entries, totalFiles } = buildManifestFromDir(cacheDir);
    writeManifest({
      repo: REPO_WEB_URL,
      branch: 'main',
      commit,
      syncedAt: new Date().toISOString(),
      source: 'bundled',
      totalFiles,
      entries,
    });
    console.log(`[sync-sprites] Bundled ${totalFiles} animated sprites into public/sprites/digimon.`);
    return;
  }

  // Check if public/sprites/digimon already has pre-copied files
  if (fs.existsSync(publicSpritesDir)) {
    const { entries, totalFiles } = buildManifestFromDir(publicSpritesDir);
    if (totalFiles > 0) {
      writeManifest({
        repo: REPO_WEB_URL,
        branch: 'main',
        commit,
        syncedAt: new Date().toISOString(),
        source: 'bundled',
        totalFiles,
        entries,
      });
      console.log(`[sync-sprites] Re-indexed ${totalFiles} existing sprites.`);
      return;
    }
  }

  // Offline/hermetic fallback: write empty manifest so the build succeeds cleanly
  writeManifest({
    repo: REPO_WEB_URL,
    branch: 'main',
    commit: '',
    syncedAt: new Date().toISOString(),
    source: 'fallback',
    totalFiles: 0,
    entries: {},
  });
  console.warn('[sync-sprites] Wrote empty manifest; mirror and built-in pixel sprites will be used.');
}

main();
