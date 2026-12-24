# Changelog — Hero Kai: Pythonia Quest

## v8.6 (2026-12-24) — Cloud Kingdom Soundtrack, 16-Bit Special Props & 4 Surprise Power-Ups
- **Studio Soundtrack (`assets/audio/Jump_to_the_Cloud_Kingdom.mp3`)**: Wired the full looping MP3 soundtrack with dynamic tempo lift (`1.0x` adventure / `1.08x` Dragon, Boat, Ember & Capybara rides / `1.12x` Runaway Flag Chase), modal ducking (`0.14` volume while Shrine/Map/Save/Mission modals are open), `#btn-bgm` toggle, `visibilitychange` auto-pause, and offline Web Audio chiptune fallback.
- **16-Bit Special Platforms & World Props (`assets/img_51.webp`, `assets/img_52.webp`)**:
  - **Mechanical Conveyor Belts**: Steampunk brass-gear 16-bit sprite flipped horizontally to match push direction (`p.dir`) with animated golden tread glints.
  - **Aerial Zipline Pulleys**: Brass & Wood pulley trolley riding a braided golden cable on W3, W7, and W10.
  - **Crystal Phase Platforms**: Active & translucent ghost True/False phase blocks with matching cyan/amber glow.
  - **Floating Crystal Prism Switches**: Glowing bobbing crystal prism switch rings with T/F core badge.
  - **Runic Pressure Plates**: Carved stone pressure plates that depress (`+4px`) and glow emerald when stepped on.
  - **Swinging Golden Harmony Bells**: Top-pivoting golden harmony bells with radiant swing glow.
  - **2-Frame Bouncing Bakery Dough**: Upgraded `dough` platforms to draw the dedicated 2-frame `doughImg` sprite with `sfx.doughBoing()`.
- **4 Surprise Power-Ups + Surprise Roulette (`assets/img_53.webp` / `v86_powerups_2x2.webp`)**:
  - **Ember the Dragon Flight (10s)**: Hold `▲` / `JUMP` (`W` / `Up` / `Space`) to climb, steer freely `◀` / `▶`, warm ember sparkles, safe `1.5s` Feather-Glide landing when the timer ends.
  - **Turbo Capybara Mount (12s)**: `1.45×` run speed + `1.35×` jump height, cheerful squeak SFX, and warm dust puffs.
  - **Zippy Collector Pet (15s)**: Floating golden Cloud-Otter helper orbiting Kai and darting out automatically within `240px` to scoop coins, orbs, stars, rush coins, and mission relics back to Kai.
  - **Wildcard: Starlight Feather-Magnet (10s)**: Soft low-gravity moon-hops, `240px` golden sparkle magnet aura, and extra-springy bounces off dough cushions and purple springs (converting cheeky back-springs into friendly upward super-boings).
  - **★ Surprise Roulette Bop-Blocks**: Added early Act 1 & Act 2 roulette blocks in all 11 worlds with spinning top-center 16-bit card, tick/win SFX, anti-repeat bag, and 2 floating 16-bit Surprise Power-Up orbs per world.

## v8.5 (2026-12-24) — Dragon Boat River Rides & Antigravity Split-Asset Release
- Added Golden Dragon Boat water-rides (`v85_dragon_boat.webp`) on W2 & W7 and extracted 51 WebP sprites into `/assets/img_00.webp` .. `/assets/img_50.webp`.

## v8.4 (2026-12-24) — Dedicated Bouncing Dough Asset & 3-Mode Chiptune Music Engine
- Replaced generic red springs with 2-frame Bouncing Bakery Dough Cushions (`v84_dough_bounce_2x1.webp`) and added 11 world stingers.

## v8.3 (2026-12-24) — 11 Unique Finish Arenas, Cloud-Dragon Kite, Ziplines & 5-Button Mobile UP
- Added 11 bespoke finish arenas, Golden Cloud-Dragon Kite sky rides (W4, W8, W11), aerial ziplines (W3, W7, W10), vertical camera tracking, and 5th mobile touch button (`▲ UP`).

## v8.2 (2026-12-24) — 11 Distinct Platform Layouts & 3-Dodge Random Runaway Goal Flag
- Replaced shared Act 2 layout with 11 distinct per-world architectures and 3-dodge random runaway Goal Flag.

## v8.1 (2026-12-24) — 16-Bit Sprite Upgrade & Cinema Visual Polish Gate
- Chroma-cleaned 3 2x2 sprite sheets (sky platforms, climbables, trickster props) into transparent WebP atlases.
