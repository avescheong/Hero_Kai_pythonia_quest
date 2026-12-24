# Hero Kai: Pythonia Quest — v8.6 Cloud Kingdom Edition

A 100% non-violent, compassion-first 2D pixel/chibi arcade platformer for young learners set in **Pythonia** — 11 handcrafted worlds blending brisk platforming, silly traps, mount rides, and bite-sized Python Rune Shrine puzzles.

## What's in v8.6
- **Studio Soundtrack (`assets/audio/Jump_to_the_Cloud_Kingdom.mp3`):** Full looping soundtrack with dynamic tempo lift (`1.0×` adventure, `1.08×` Dragon/Boat/Ember/Capybara rides, `1.12×` Flag Chase), modal ducking (`0.14` volume in Shrine/Map/Save/Mission modals), HUD music toggle (`🎵`), `visibilitychange` auto-pause, and offline Web Audio chiptune fallback.
- **11 Handcrafted Python-Learning Worlds (`Story`, `Trickster`, & `Spicy` modes):** Distinct Act 1, Act 2, Sky Tiers, 11 bespoke Finish Arenas, and a 3-dodge random Runaway Goal Flag.
- **Upgraded 16-Bit Special Platforms & World Props (`assets/img_51.webp`, `assets/img_52.webp`):**
  - **Mechanical Conveyor Belts:** Steampunk brass-gear sprites flipped to push direction with moving golden tread glints.
  - **Aerial Zipline Pulleys:** Brass & Wood pulley trolleys riding braided golden cables (W3, W7, W10).
  - **Crystal Phase Platforms:** Solid & translucent ghost True/False phase blocks.
  - **Floating Crystal Prism Switches:** Bobbing prism rings with T/F core badge.
  - **Runic Pressure Plates:** Carved stone plates that depress and glow emerald when stepped on.
  - **Swinging Golden Harmony Bells:** Top-pivoting radiant bells.
  - **2-Frame Bouncing Bakery Dough Cushions** (`assets/img_49.webp`) with `doughBoing` SFX.
- **4 Surprise Power-Ups + ★ Surprise Roulette (`assets/img_53.webp`):**
  - **Ember Flight (10s):** Free sky flight with warm ember sparkles and a safe `1.5s` Feather-Glide landing on expiry.
  - **Turbo Capybara Mount (12s):** `1.45×` run speed and `1.35×` jump height with squeak SFX and dust puffs.
  - **Zippy Collector Pet (15s):** Floating Cloud-Otter helper orbiting Kai and darting out within `240px` to scoop coins, orbs, stars, rush coins, and active mission relics.
  - **Wildcard: Starlight Feather-Magnet (10s):** Soft low-gravity moon-hops, `240px` golden magnet aura, and extra-springy bounces off dough cushions and purple springs.

## Controls
- **Move:** `A` / `D` or `◀` / `▶` (touch buttons on mobile)
- **Climb / Dragon Lift:** `W` / `▲`
- **Jump / Double-Jump / Flight Lift:** `Space` / `W` / `▲` / `JUMP`
- **Dash / Turbo Splash:** `Shift` / `DASH`
- **Talk to NPC:** `E` or tap the floating talk button

## Architecture
Split-asset static HTML5 Canvas bundle with zero external CDN dependencies:
- `index.html` — Lean entry HTML (`266.3 KB`, zero inlined base64 images or audio)
- `assets/img_00.webp` .. `assets/img_53.webp` — 54 RGBA WebP sprites & biome backdrops
- `assets/audio/Jump_to_the_Cloud_Kingdom.mp3` — Looping studio soundtrack
- `netlify.toml`, `_redirects`, `.nojekyll` — Netlify & GitHub Pages configs
- `scripts/verify_studio.py` — Automated bundle & integrity checker

## Local Run & Verify
```bash
# Verify bundle integrity (<500 KB HTML, 54/54 WebP assets, MP3 soundtrack)
python scripts/verify_studio.py

# Run locally
python -m http.server 8080
# Open http://localhost:8080/
```

## Deploy
- **GitHub Pages:** Settings → Pages → Deploy from branch `main` / `(root)`.
- **Netlify:** Connect this repo directly (`publish = "."` is pre-configured in `netlify.toml`).
