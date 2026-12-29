# ANTIGRAVITY HANDOVER — Hero Kai: Pythonia Quest (v10.5)

**Release:** `v10.5` (Vite + Strict Zero-`any` TypeScript + 10-Point Cinema Visual Polish + GitHub CI + Hardened Netlify CSP)
**Base Commit on GitHub `main`:** `c3c3db7` (monolithic `v9.1`)
**Target Branch in Bundle:** `feat/vite-ts-migration` (9 commits ahead of `c3c3db7`)
**Repository:** `https://github.com/avescheong/Hero_Kai_pythonia_quest`
**Google Drive SSOT:** `261223_Hero_Kai_Python_Quest_Game` (`12223PfGvuh-rpYQM7o1DXi81uk6xW68I`)

---

## What Changed Since GitHub `main` (`c3c3db7`)

Antigravity's current workspace is at monolithic `v9.1` (`c3c3db7`). This package brings the repository all the way to **`v10.5`**:

1. **Vite + 100% Strict Zero-`any` TypeScript Architecture (`src/`):** Full modular decomposition of engine, physics, world builders (all 11 worlds), renderer, UI, audio, and `KAI1-`/`KAI2-` save codec. `0` occurrences of `: any` / `as any` across `src/` and `tests/`.
2. **Stage 1–3 Animation & 10-Point Cinema Visual Polish:**
   - Hero Kai, Pup, and all 8 Pets/Mounts upgraded (squash/stretch, breathing, mount poses, dust puffs, double-jump sparkles).
   - Warm lantern-gold HUD palette (`--gold`), tabular-nums counters, translucent HUD pills, interactive press physics, radial spotlight + floating embers on Title screen, atmospheric horizon glow + hero lantern warmth + micro-bloom on canvas, mobile layout polish, and `prefers-reduced-motion` Calm Mode.
3. **Automated QA & CI Gates:**
   - **Vitest** (`npm test`): 4 suites, 22/22 tests passing.
   - **Asset Parity** (`npm run verify`): 63/63 WebPs + 801.7 KB MP3 + `_redirects` parity.
   - **Playwright E2E** (`npm run qa:e2e`): 23/23 headless Chromium assertions (desktop + mobile, zero console/page/request errors).
   - **GitHub Actions CI** (`.github/workflows/ci.yml`): Automated typecheck, Vitest, build, verify, and Playwright E2E on push/PR.
4. **Hardened Netlify Deploy (`netlify.toml`):** CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, immutable caching for hashed `/bundle/*` and `/assets/*`, `no-cache` for `index.html`.
5. **Build Continuity Stack:** `agent.md`, `MEMORY.md`, and `handover.md` included at repo root and synced with Google Drive SSOT.

---

## Option A (Recommended): Lossless Git History Sync via `git bundle`

Preserves all 9 commits cleanly on top of your existing `main` (`c3c3db7`) with zero merge conflicts.

```bash
# 1. From your local Hero_Kai_pythonia_quest repo root (ensure working tree is clean):
git status

# 2. Verify and fetch the bundle into branch feat/vite-ts-migration:
git bundle verify ./v10.5_feat_vite_ts_migration.bundle
git fetch ./v10.5_feat_vite_ts_migration.bundle feat/vite-ts-migration:feat/vite-ts-migration

# 3. Switch to the branch and inspect the commit log:
git checkout feat/vite-ts-migration
git log --oneline main..HEAD

# 4. Install dependencies & run the full verification suite:
npm ci
npm run typecheck
npm test
npm run build
npm run verify
npm run qa:e2e

# 5. Push the branch to GitHub (and open a PR into main, or fast-forward merge):
git push -u origin feat/vite-ts-migration
```

> **Note:** After fetching, delete `v10.5_feat_vite_ts_migration.bundle` and `SHA256SUMS.txt` from the repo root (or keep them outside the repo) so they are not committed to GitHub.

---

## Option B (Fallback): Direct Source Copy (No Git Bundle)

If your local folder is not a git clone or you prefer a direct drop-in:
1. Extract the ZIP into your `Hero_Kai_pythonia_quest` directory, overwriting `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vite.singlefile.config.ts`, `netlify.toml`, `.gitignore`, `.github/`, `src/`, `tests/`, `scripts/`, `agent.md`, `MEMORY.md`, `handover.md`, `README.md`, `CHANGELOG.md`, and `ANTIGRAVITY_HANDOVER.md`.
2. Copy your existing `assets/` directory (from `main` `c3c3db7`) into `public/assets/` (if not already present in `public/assets/`).
3. Run:
   ```bash
   npm ci
   npm run typecheck && npm test && npm run build && npm run verify && npm run qa:e2e
   ```

---

## Deployment Notes

- **Netlify:** Already configured via `netlify.toml` (`command = "npm run build"`, `publish = "dist"`). Connect branch `feat/vite-ts-migration` or merge to `main` for automatic production deploys.
  - Expected split-asset bundle size: `dist/index.html` ~11.6 KB, `dist/bundle/index-*.css` ~17.2 KB, `dist/bundle/index-*.js` ~191.8 KB (**~216 KB total HTML+JS+CSS**, well under the 500 KB budget).
- **Single-File Canvas / Offline Build:** Run `npm run build:single` to generate `dist-single/index.html` (~220.5 KB, excluding external media).
- **GitHub Pages:** `public/.nojekyll` is included so `_` / Vite hashed bundles serve cleanly.

---

## Locked Canon & Guardrails (Do Not Break)

- **100% Non-Violent / Compassion-First** lore and mechanics.
- **Chibi 2.0H–2.2H** proportions; zero external CDNs.
- **`KAI1-` / `KAI2-`** save-code backward compatibility preserved.
- **`Mantis Leaf Crown`** `backSplit: 0.695` intact.
- **Zero `playNoise(` calls** in audio engine; **`prefers-reduced-motion`** Calm Mode respected.
- **Playwright E2E (`scripts/qa_e2e.py`)**: Uses local Chromium when available and `file://` URIs cleanly.
