# ANTIGRAVITY HANDOVER — Hero Kai: Pythonia Quest v8.6

**Release Date:** 2026-12-24
**Build Architecture:** Split-Asset Production HTML5 Canvas (`index.html` 266.3 KB + 54 external WebP assets in `/assets/` + external studio MP3 in `/assets/audio/Jump_to_the_Cloud_Kingdom.mp3`, zero CDN, zero base64 blobs)
**Canon Locks:** 100% Non-Violent / Compassion-First · Chibi 2.0H–2.2H Track · 100% Plant-Based Economy

## 1. Quick Start (Local & Netlify)
```bash
# Verify bundle integrity (<500 KB HTML + 54/54 WebP assets + MP3 soundtrack)
python scripts/verify_studio.py

# Run locally
python -m http.server 8080
# Open http://localhost:8080/
```
- **Netlify Deploy:** Drag-and-drop this folder onto Netlify Drop or push to your GitHub orphan branch. `netlify.toml` serves `/assets/*` with `Cache-Control: public, max-age=31536000, immutable` and SPA fallback `/* -> /index.html 200`.

## 2. New in v8.6 (Upgraded from v8.5 Portable)
- **Studio Soundtrack:** `assets/audio/Jump_to_the_Cloud_Kingdom.mp3` wired via hybrid HTML5 Audio engine with dynamic tempo lift (`1.0x` adventure, `1.08x` Dragon/Boat/Ember/Capybara rides, `1.12x` Flag Chase), modal ducking (`0.14`), `#btn-bgm` toggle, `visibilitychange` auto-pause, and offline Web Audio chiptune fallback.
- **16-Bit Special Platforms & World Props:**
  - `assets/img_51.webp` (`v85_special_plats_2x2.webp`): Mechanical Conveyor Belts (flipped to `p.dir` with golden tread glints), Active & Ghost Crystal Phase Platforms, Runic Pressure Plates (depress + emerald glow when stepped on).
  - `assets/img_52.webp` (`v85_world_props_2x2.webp`): Brass & Wood Aerial Zipline Pulley Trolley on braided golden cable (W3, W7, W10), Floating Crystal Prism Switches (T/F badge), Swinging Golden Harmony Bells.
  - `assets/img_49.webp` (`doughImg`): Upgraded `p.type === 'dough'` platforms to draw the 2-frame Bouncing Bakery Dough sprite with `sfx.doughBoing()`.
- **4 Surprise Power-Ups + ★ Surprise Roulette (`assets/img_53.webp` / `v86_powerups_2x2.webp`):**
  - **Ember Flight (10s + safe 1.5s Feather-Glide):** Hold `▲`/`JUMP` (`W`/`Up`/`Space`) to climb, steer `◀`/`▶`, warm ember sparkles.
  - **Turbo Capybara Mount (12s):** `1.45×` run speed, `1.35×` jump height, squeak SFX, dust puffs.
  - **Zippy Collector Pet (15s):** Orbits Kai and darts out within `240px` to scoop coins, orbs, stars, rush coins, and active mission relics.
  - **Wildcard: Starlight Feather-Magnet (10s):** Low-gravity moon-hops, `240px` golden magnet aura, and extra-springy bounces off dough and purple springs.

## 3. Folder Layout
- `index.html` — Lean split-asset entry HTML (266.3 KB, zero base64 blobs)
- `assets/img_00.webp` .. `assets/img_53.webp` — 54 RGBA WebP sprites & biome backdrops
- `assets/audio/Jump_to_the_Cloud_Kingdom.mp3` — Studio looping soundtrack (801.7 KB)
- `netlify.toml`, `_redirects`, `.gitignore` — Netlify & GitHub hygiene configs
- `scripts/verify_studio.py` — Automated bundle & payload verification script
- `CHANGELOG.md` — Release history (v8.1 → v8.6)
