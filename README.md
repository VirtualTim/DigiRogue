<div align="center">

<img src="./src/assets/images/title_digital_world_1797675741593.jpg" alt="DigiRogue — Digital World Hero Banner" width="100%" />

# DigiRogue

**A [PokéRogue](https://github.com/pagefaultgames/pokerogue)-inspired, wave-based Digimon roguelite built for the browser.**

<p>
  <a href="https://virtualtim.github.io/DigiRogue/">
    <img src="https://img.shields.io/badge/Play%20Now-GitHub%20Pages-0ea5e9?style=for-the-badge&logo=githubpages&logoColor=white" alt="Play Now on GitHub Pages" />
  </a>
  <a href="https://github.com/VirtualTim/DigiRogue/actions/workflows/deploy.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/VirtualTim/DigiRogue/deploy.yml?branch=main&style=for-the-badge&label=Deploy" alt="Deploy Status" />
  </a>
  <img src="https://img.shields.io/badge/Species-403-f59e0b?style=for-the-badge" alt="403 Digimon Species" />
  <img src="https://img.shields.io/badge/Moves-274-8b5cf6?style=for-the-badge" alt="274 Moves" />
  <img src="https://img.shields.io/badge/Sectors-14-10b981?style=for-the-badge" alt="14 Sectors" />
</p>

<p>
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/in-training/Koromon.gif" alt="Koromon" height="64" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/rookie/Agumon.gif" alt="Agumon" height="64" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/rookie/Gabumon.gif" alt="Gabumon" height="64" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/rookie/Patamon.gif" alt="Patamon" height="64" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/mega/WarGreymon.gif" alt="WarGreymon" height="72" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/mega/MetalGarurumon.gif" alt="MetalGarurumon" height="72" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/mega/Omegamon.gif" alt="Omegamon" height="80" />
  &nbsp;
  <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/mega/Seraphimon.gif" alt="Seraphimon" height="80" />
</p>

<p>
  <a href="#what-is-digirogue">Overview</a> •
  <a href="#goals">Goals</a> •
  <a href="#features">Features</a> •
  <a href="#explore-the-sectors">Sectors</a> •
  <a href="#run--build-locally">Run Locally</a> •
  <a href="#project-structure">Structure</a> •
  <a href="#credits">Credits</a>
</p>

</div>

---

## What Is DigiRogue?

**DigiRogue** is a classic 1v1, turn-based **Digimon roguelite** inspired by [PokéRogue](https://github.com/pagefaultgames/pokerogue) and the Nintendo DS *Digimon World DS / Dawn & Dusk* era.

Build a team from a starter roster of In-Training partners, fight wave after wave across **14 branching Digital World sectors**, scan wild Digimon to add them to your party and unlock them permanently, and harness **branching Digivolution and Degeneration** to adapt your build on the fly.

- **Classic Mode** — A 100-wave gauntlet featuring rival tamers every 5th wave, sector bosses every 10th wave, and a multi-shield final boss encounter at **Wave 100**.
- **Endless Mode** — Push your team as far as scaling waves allow to chase deeper runs, rare scans, and vouchers.
- **100% Client-Side** — Runs entirely in your browser with automatic local saving (`localStorage` + `IndexedDB`). No account, server, or API keys required.

---

## Goals

DigiRogue is built around a few core design goals:

1. **Fast, replayable roguelite runs** — Snappy 1v1 combat, battle speed toggles (`1x` / `2x` / `4x`), between-wave shop drafts, and quick restarts keep runs focused and exciting.
2. **True Digimon progression** — Unlike linear monster evolution, Digimon are defined by *branches* and *reversion*. Players should be able to Digivolve into multiple canonical forms, **Degenerate** to raise Aptitude and pick different branches, and chase special forms with evolution key items.
3. **DS-era charm & authenticity** — Animated *Digimon World DS / Dawn & Dusk* sprites, faithful Digimon attributes (Vaccine / Data / Virus) and elements, original illustrated sector arenas, and synthesized chiptune/retro-style audio.
4. **Meaningful meta-progression** — Scanning species, collecting Starter Candy to lower party cost, unlocking Egg Moves and visual variants, and pulling from the rotating **Digi-Egg Gacha** reward every run—even defeats.
5. **Accessible & easy to host** — A static Vite + React SPA that compiles cleanly to `./dist`, deploys automatically via GitHub Pages, and works cleanly even when offline or without pre-synced sprite packs.

---

## Features

| Category | Highlights |
| :--- | :--- |
| **Roster** | **403 Digimon species** across 5 stages — 23 In-Training, 61 Rookie, 109 Champion, 105 Ultimate, and 105 Mega (10 starters unlocked by default). |
| **Combat & Moves** | **274 moves** with custom battle VFX, status effects, stat stages, elemental & attribute matchups, and boss shields. |
| **Evolution System** | Multi-branch **Digivolution**, **Degenerate** reversion mastery, Aptitude gating, and **5 evolution key items**. |
| **Capture & Items** | **Scan Data** capture with **4 Scan Disc tiers** (*Scan*, *Great*, *Ultra*, *Master*) and **10 stackable Held Cores** (stat boosts, accuracy, EXP chips, etc.). |
| **Digi-Egg Gacha** | Rotating egg banners across **4 rarity tiers** (*Common*, *Rare*, *Epic*, *Legendary*) with voucher drops, pity tracking, egg moves, and color variants. |
| **Encounters** | **6 Rival Tamers** (*Koh*, *Sayo*, *Kaito*, *Mirei*, *Rina*, *Takuya*) with dramatic intro overlays and multi-Digimon teams, plus **4 Wave 100 Final Bosses**. |
| **Audio** | **18 procedural Web Audio BGM tracks** (title, rival, boss, final boss, and every sector) plus **procedural move SFX** that scale with battle speed. |
| **Sprite Manager** | Supports automatic local bundling, GitHub raw mirror fallback, built-in pixel fallbacks, and user-uploaded custom sprite overrides stored in `IndexedDB`. |
| **Field Guide** | Built-in encyclopedic browser for discovered species, evolution paths, moves, sector map, and type chart. |

### Wave 100 Final Bosses

Clearing Wave 100 in Classic Mode pits your team against one of four legendary final bosses:

<div align="center">
<table>
  <tr>
    <td align="center" width="25%">
      <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/mega/ZeedMillenniummon.gif" alt="ZeedMillenniummon" height="96" /><br />
      <b>ZeedMillenniummon</b><br />
      <sub>Virus · Dark</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/unobtainable/GranDracmon.gif" alt="GranDracmon" height="96" /><br />
      <b>GranDracmon</b><br />
      <sub>Virus · Dark</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/unobtainable/OphanimonCore.gif" alt="Ophanimon Core" height="96" /><br />
      <b>Ophanimon Core</b><br />
      <sub>Vaccine · Light</sub>
    </td>
    <td align="center" width="25%">
      <img src="https://raw.githubusercontent.com/VirtualTim/digimon-world-ds-dawn-dusk-animated-sprites/main/unobtainable/ExoGrimmon.gif" alt="ExoGrimmon" height="96" /><br />
      <b>ExoGrimmon</b><br />
      <sub>Virus · Dark</sub>
    </td>
  </tr>
</table>
</div>

---

## Explore the Sectors

Branch through **14 distinct sectors** — 11 elemental zones and 3 attribute sanctuaries (**Vaccine Sanctum**, **Virus Core**, and **Data Nexus**) — each with its own spawn pools, boss pools, backdrop variations, and synthesized music track.

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <img src="./src/assets/images/biome_file_forest_1797675742980.jpg" alt="File Forest" width="100%" /><br />
      <b>File Forest</b><br />
      <sub>Plant · Starting Sector</sub>
    </td>
    <td align="center" width="33%">
      <img src="./src/assets/images/biome_volcanic_core_1797675742995.jpg" alt="Volcanic Core" width="100%" /><br />
      <b>Volcanic Core</b><br />
      <sub>Fire</sub>
    </td>
    <td align="center" width="33%">
      <img src="./src/assets/images/biome_frost_server_1797675742918.jpg" alt="Frost Server" width="100%" /><br />
      <b>Frost Server</b><br />
      <sub>Water / Ice</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./src/assets/images/biome_circuit_grid_1797775072640.jpg" alt="Circuit Grid" width="100%" /><br />
      <b>Circuit Grid</b><br />
      <sub>Electric</sub>
    </td>
    <td align="center" width="33%">
      <img src="./src/assets/images/biome_twilight_citadel_1797675744870.jpg" alt="Twilight Citadel" width="100%" /><br />
      <b>Twilight Citadel</b><br />
      <sub>Light</sub>
    </td>
    <td align="center" width="33%">
      <img src="./src/assets/images/biome_shadow_abyss_1797775073873.jpg" alt="Shadow Abyss" width="100%" /><br />
      <b>Shadow Abyss</b><br />
      <sub>Dark</sub>
    </td>
  </tr>
</table>
</div>

<details>
<summary><b>View all 14 sectors</b></summary>

| Sector | Focus |
| :--- | :--- |
| File Forest | Plant |
| Amber Canyon | Earth |
| Frost Server | Water |
| Volcanic Core | Fire |
| Twilight Citadel | Light |
| Circuit Grid | Electric |
| Shadow Abyss | Dark |
| Chrome Foundry | Steel |
| Sky Archive | Wind |
| Deep Net Sea | Water |
| Zero Plaza | Neutral |
| Vaccine Sanctum | Vaccine / Light |
| Virus Core | Virus / Dark |
| Data Nexus | Data / Electric |

</details>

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
│   │   ├── bgm/                   # 18 procedural Web Audio music tracks
│   │   ├── moves/ & moveVfx/      # 274 moves and battle animation definitions
│   │   ├── species/               # 403 Digimon split by evolution stage
│   │   ├── biomes.ts              # 14 sectors, pools, and rival tamer roster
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

---

<div align="center">
  <sub>
    <b>DigiRogue</b> is a non-commercial, fan-made project. Digimon and all related characters, names, and imagery are trademarks and copyrights of Bandai / Toei Animation.
  </sub>
</div>
