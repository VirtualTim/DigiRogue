<div align="center">

# DigiRogue

**A [PokéRogue](https://github.com/pagefaultgames/pokerogue)-inspired, wave-based Digimon roguelite built for the browser.**

<p>
  <a href="https://virtualtim.github.io/DigiRogue/">
    <img src="https://img.shields.io/badge/Play%20Now-GitHub%20Pages-0ea5e9?style=for-the-badge&logo=githubpages&logoColor=white" alt="Play Now on GitHub Pages" />
  </a>
  <a href="https://github.com/VirtualTim/DigiRogue/actions/workflows/deploy.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/VirtualTim/DigiRogue/deploy.yml?branch=main&style=for-the-badge&label=Deploy" alt="Deploy Status" />
  </a>
  <img src="https://img.shields.io/badge/Species-419-f59e0b?style=for-the-badge" alt="419 Digimon Species" />
  <img src="https://img.shields.io/badge/Moves-300-8b5cf6?style=for-the-badge" alt="300 Moves" />
  <img src="https://img.shields.io/badge/Sectors-14-10b981?style=for-the-badge" alt="14 Sectors" />
</p>

<p>
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/in-training/Koromon.gif" alt="Koromon" />
</p>

<p>
  <a href="#what-is-digirogue">Overview</a> •
  <a href="#goals">Goals</a> •
  <a href="#features">Features</a> •
  <a href="#run--build-locally">Run Locally</a> •
  <a href="#project-structure">Structure</a> •
  <a href="#credits">Credits</a>
</p>

</div>

---

## What Is DigiRogue?

**DigiRogue** is a classic 1v1, turn-based **Digimon roguelite** inspired by [PokéRogue](https://github.com/pagefaultgames/pokerogue) and the Nintendo DS *Digimon World DS / Dawn & Dusk* era.
</br>
Built primarily as an experiment with the free version of [Google AI Studio](https://aistudio.google.com/welcome).

If you're curious, [try it out here](https://virtualtim.github.io/DigiRogue/). Browser based, and no signup required.

Build a team from a starter roster of In-Training partners, fight wave after wave across **14 branching Digital World sectors**, scan wild Digimon to add them to your party and unlock them permanently, and harness **branching Digivolution and Degeneration** to adapt your build on the fly.

- **Classic Mode** — A 100-wave gauntlet featuring rival tamers every 5th wave, sector bosses every 10th wave, and a multi-shield final boss encounter at **Wave 100**.
- **Endless Mode** — Push your team as far as scaling waves allow to chase deeper runs, rare scans, and vouchers.
- **100% Client-Side** — Runs entirely in your browser with automatic local saving (`localStorage` + `IndexedDB`). No account, server, or API keys required.

---

## Goals

DigiRogue is built around a few core design goals:

1. **Fast, replayable roguelite runs** — Snappy 1v1 combat, between-wave shop drafts, and quick restarts.
2. **True Digimon progression** — Unlike linear monster evolution, Digimon are defined by *branches* and *reversion*. Players should be able to Digivolve into multiple canonical forms, **Degenerate** to raise Aptitude and pick different branches, and chase special forms with evolution key items.
3. **DS-era charm & authenticity** — Animated *Digimon World DS / Dawn & Dusk* sprites with faithful Digimon attributes and elements.
4. **Meaningful meta-progression** — Scanning species, collecting Starter Candy to lower party cost, unlocking Egg Moves and visual variants, and pulling from the rotating **Digi-Egg Gacha** reward every run.

---

## Features

| Category | Highlights |
| :--- | :--- |
| **Roster** | **419 Digimon species**. |
| **Combat & Moves** | **300 moves** with custom battle VFX, status effects, stat stages, elemental & attribute matchups. |
| **Evolution System** | Multi-branch **Digivolution**, **Degenerate** reversion mastery, Aptitude gating. |
| **Capture & Items** | **Scan Data** capture with **4 Scan Disc tiers** and **10 stackable Held Cores** (stat boosts, etc.). |
| **Digi-Egg Gacha** | Rotating egg banners across **4 rarity tiers**. |
| **Encounters** | **6 Rival Tamers** with multi-Digimon teams, plus **4 Wave 100 Final Bosses**. |
| **Audio** | **18 procedural Web Audio BGM tracks** (title, rival, boss, final boss, and every sector) plus **procedural move SFX**. |
| **Field Guide** | Built-in encyclopedic browser for discovered species, evolution paths, moves, sector map, and type chart. |

---

## Tech Stack

- **[React 19](https://react.dev/)** + **[TypeScript](https://www.typescriptlang.org/)**
- **[Vite 8](https://vite.dev/)** (static build with relative asset paths for GitHub Pages)
- **[Tailwind CSS v4](https://tailwindcss.com/)** + **[Lucide Icons](https://lucide.dev/)**
- **Web Audio API** (zero external MP3/WAV assets — procedural BGM & move SFX)
- **Browser Storage** (`localStorage` for runs/meta saves, `IndexedDB` for custom sprite overrides)

---

## Run & Build Locally

### Prerequisites

- **Node.js** (v22+ recommended; CI builds on Node 26) and **npm**
- **Git** *(optional — used automatically by `sync-sprites` to clone animated DS sprites; offline/no-git builds still succeed using mirror/canvas fallbacks)*

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/VirtualTim/DigiRogue.git
cd DigiRogue

# 2. Install dependencies
npm install

# 3. Start the dev server (automatically syncs animated sprites first)
npm run dev
```

Then open **`http://localhost:3000`** in your browser.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs `sync-sprites`, then starts the Vite dev server on port `3000`. |
| `npm run build` | Runs `sync-sprites`, then builds the production bundle into `./dist`. |
| `npm run preview` | Serves the production `./dist` build locally for testing. |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`). |
| `npm run sync-sprites` | Fetches/indexes animated Digimon sprites into `public/sprites/digimon/` and updates `src/data/spriteManifest.json`. |
| `npm run clean` | Removes build artifacts (`dist` and `server.js`). |

### Notes on Sprites & Environment

- **Sprite Syncing:** `public/sprites/digimon/` and `.cache/` are intentionally gitignored. On first `dev` or `build`, `scripts/sync-sprites.mjs` performs a shallow clone of the sprite repository and indexes all GIFs. To pull upstream sprite updates later, run:
  ```bash
  SYNC_UPDATE=1 npm run sync-sprites
  ```
- **Offline / No-Git Mode:** If cloning isn't possible, the script writes a fallback manifest so the build still succeeds cleanly; the app can load sprites from the GitHub raw mirror URL or built-in pixel art.
- **No API Keys Needed:** You do **not** need to configure `.env` or any backend services to play, develop, or build locally.

---

## Deployment

This repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml` that automatically builds `./dist` and deploys it to **GitHub Pages** on every push to `main` (or via manual `workflow_dispatch`).

Because `vite.config.ts` sets `base: './'` and bundles `src/assets/` into `dist/src/assets/`, the compiled app can also be served from any static host or subpath.

---

## Project Structure

```text
DigiRogue/
├── .github/workflows/deploy.yml   # GitHub Pages CI/CD pipeline
├── scripts/sync-sprites.mjs       # Downloads & indexes animated DS sprites
├── public/
│   ├── favicon.svg
│   └── sprites/digimon/           # Generated by sync-sprites (gitignored)
├── src/
│   ├── assets/images/             # Title, sector arena, and rival tamer artwork
│   ├── components/                # Views, modals, battle VFX, Field Guide, Gacha UI
│   ├── data/
│   │   ├── bgm/                   # Procedural Web Audio music tracks
│   │   ├── moves/ & moveVfx/      # Moves and battle animation definitions
│   │   ├── species/               # Digimon split by evolution stage
│   │   ├── biomes.ts              # Sectors, pools, and rival tamer roster
│   │   ├── items.ts               # Scan Discs, Held Cores, Evo Keys, Shop rolls
│   │   └── spriteManifest.json    # Indexed animated sprite paths
│   ├── engine/
│   │   ├── battleEngine.ts        # Combat math, AI, evolution, spawning, final bosses
│   │   ├── runActions.ts          # Wave progression, rewards, captures, shop logic
│   │   ├── bgm.ts & moveSfx.ts    # Procedural Web Audio synthesizer & SFX engine
│   │   └── storage.ts             # localStorage + IndexedDB persistence & validation
│   └── types/                     # Shared TypeScript interfaces and enums
├── index.html
├── package.json
└── vite.config.ts
```

---

## Credits

- **Gameplay Inspiration:** [PokéRogue](https://github.com/pagefaultgames/pokerogue) and *Digimon World DS / Dawn & Dusk*.
- **Animated Sprites:** [E-M-B-E-R/digimon-world-ds-dawn-dusk-animated-sprites](https://github.com/E-M-B-E-R/digimon-world-ds-dawn-dusk-animated-sprites) (synced via the [`VirtualTim` fork](https://github.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites)).
- **Roster & Reference Data:** Cross-checked against the official Digimon Reference Book.
- **[Google AI Studio](https://aistudio.google.com/welcome):** Most of the code was generated via the free version of Google AI Studio.

---

<div align="center">
  <sub>
    <b>DigiRogue</b> is a non-commercial, fan-made project. Digimon and all related characters, names, and imagery are trademarks and copyrights of Bandai / Toei Animation.
  </sub>
</div>
