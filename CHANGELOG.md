## v10.5 (2026-12-29) — Cinema Visual Polish, GitHub CI & Continuity Sync
- **10-Point Cinema Visual Polish:** Auto-hid touch controls on non-touch desktop, deduplicated HUD active power & mission pills, added `:focus-visible` gold rings and semantic `<button>` World Map cards, added `viewport-fit=cover` + safe-area insets, upgraded glow halos to feathered radial gradients, tiled wood/brick platforms at natural aspect ratios, added ground strata and tree contact shadows, removed wooden picket fences from W11 Citadel, unclipped W11 `RUNE` stall sign, and completed Calm Mode (`prefers-reduced-motion`) guards.
- **CI/CD & Deployment Hardening:** Added `.github/workflows/ci.yml`, Playwright managed-browser CI fallback in `scripts/qa_e2e.py`, strict same-origin CSP + `X-Frame-Options: DENY` in `netlify.toml`, and `public/.nojekyll`.
- **Continuity Stack:** Synced `agent.md`, `MEMORY.md`, and `handover.md` across local repo and Drive SSOT.

## v10.0–v10.4 (2026-12-28–29) — Vite + Strict TypeScript Migration & Hardening
- Migrated monolithic v9.1 into 20 Vite + TypeScript modules with 0 `: any` across `src/` & `tests/`.
- Shipped Stages 1–3 animation polish (`animJuice.ts`), 7-slice audit hardening (0 OOB chests, 0 buried mission items, hostile `KAI2-` sanitization), Vitest suite (22 tests), and Playwright E2E gate (`scripts/qa_e2e.py`).

# Changelog — Hero Kai: Pythonia Quest

## v9.1 (2026-12-26) — High-FPS Character & Pet Smooth-Motion Overhaul
- **8 New Foot-Pivot-Normalized 16-Frame Atlases (`assets/img_55.webp`..`assets/img_62.webp`, `768×768` RGBA, ACVE 7-gate PASS)**:
  - **Hero Kai (80 sword-free Chibi 2H frames)**: `img_55` (Idle breathing & cape sway), `img_56` (16-frame Walk/Jog), `img_57` (16-frame Heroic Sprint/Dash), `img_58` (16-frame Acrobatic Jump/Apex/Fall/Land + Climb), `img_59` (10 Victory Cheer + 6 Bonk/Dizzy frames — zero black box!).
  - **String-Pup (`img_60`)**: 16 Chibi 2H frames with proper Idle Wag & Alert Bark (fixing idle mid-air frames), Bounding Run, Mid-Air Leap, and Victory Cheer.
  - **Canonical Animated Mounts (`img_61`)**: 4-frame wingbeat **Ember Flight** ping-pong, 4-frame **Moss Golem** march/stomp/cheer, and 4-frame **Cloud Stag** trot/prance/sky-leap/cheer (valley-sliced with zero row bleed).
  - **Turbo Capybara & Zippy Otter (`img_62`)**: 9 sword-free **Turbo Capybara** gallop frames (+ 60 FPS spring-bobbing sprout leaf!) + 6 sparkling **Zippy Collector Otter** swim/cheer frames.
- **14–26 FPS Sprite Playback + 60 FPS Secondary Motion**:
  - Frame-rate-independent exponential `damp()` for Kai squash/stretch, camera follow, String-Pup, Collector Otter, and Prism Owl.
  - Velocity-driven run lean & air bank (`k.tilt`) carrying collectible hats seamlessly, turnaround skid puffs, stride-synced footstep dust, landing recovery frames, and mount motion-trail afterimages.
  - **Bouncy Toadstool** continuous 60 FPS elastic spring squash/wobble; **Prism Owl Scout** 60 FPS wingbeat lift, squash/stretch, velocity bank & translucent magenta-cyan wing-sweep arcs.
  - **Static Puffs** doubled to **14 FPS** + energetic squish-hop/flutter; **NPCs** lively multi-harmonic breathing, sway & greeting bounce; **Golden Dragon Boat** wave-crest rocking; **Cloud-Dragon Kite** flight pitch & wing undulation; animated **Pet Event Racers**.
- **Pet & Power Guide Banner (carried forward from `ea48739`)**: Live top-center HUD tip banner + clickable 8-pet visual field guide modal (`H` / `Escape`).

## v9.0 (2026-12-24) — 3-Act Explorer Worlds, 8 Non-Repeating Powers & World Pet Events
- **Bigger 3-Act Worlds (`~5,500px`)**: Added an Act 2.5 **Power Playground & Pet Event Meadow** (`+1,350px`) between Act 2 and the Rune Shrine across all 11 worlds, complete with a **Guaranteed Power Pedestal**, **High Secret Sky-Vault Treasure Chest**, and **3 Golden Power Refill Rings (`+3s`)** so players can actually savor their powers! Updated Par times (`Gold 85s` / `Silver 125s`).
- **8 Non-Repeating Special Powers (`assets/img_53.webp` + `assets/img_54.webp`)**:
  - Kept the 4 v8.6 favorites (**Ember Flight**, **Turbo Capybara**, **Zippy Collector Pet**, **Starlight Feather-Magnet**) and added 4 new canonical powers from the Hero Kai studio vault:
    - **🪨 Moss Golem Stomp**: Immune to wind gusts & crumble clouds, cheers Static Puffs on contact, and heavy landings trigger emerald stomp waves that shake out `+2` coins & flip nearby Prism Switches.
    - **🍄 Bouncy Toadstool**: Chain-jumping launches higher (`x1 → x2 → x3`) and every landing cheers nearby Static Puffs within `115px`.
    - **🦌 Cloud Stag Leaper**: `1.25×` speed + **3× mid-air Cloud Steps** spawning solid glowing temporary sky platforms (`4.5s`).
    - **🦉 Prism Owl Scout**: Reveals hidden Bonk-Blocks (`260px`), spawns **6 Secret Rainbow Coins**, and doubles regular coin score (`2×`).
  - **Zero-Repeat Shuffle Deck (`drawNextPower()`)**: Surprise Roulette blocks cycle through all 8 powers cleanly without back-to-back repeats.
  - **Beginner World Duration Bonus**: **World 1** grants `1.6×` longer pet/mount durations (`16s–24s`); **Worlds 2–11** use crisp standard durations (`10s–15s`).
- **11 World Pet Events (`WORLD_PET_EVENTS[0..10]`)**: One special Pet Event per world rotating across 4 joyful non-violent archetypes (**Coin-Fetch Parade**, **Bubble Puff Rescue**, **Friendly Pet Sprint**, **Sky Star-Ring Flight**), awarding `+400` score & `+6s` power refill, persisted in `KAI2-` save codes (`pe`).
- **Mode-Gated Goal Flag**:
  - **Story Mode** (1st/beginner mode): Free-play! Kids can skip straight to the Goal Flag anytime.
  - **Trickster & Spicy Modes** (intermediate/expert): Goal Flag is sealed with a glowing checklist (`📜 Quest • 🐾 Pet Event • ✨ Shrine`) until all 3 tasks are completed in the run!
- **Auto-Active World Quests**: Every world's 1 Kindness Quest auto-activates on world start, with its 3 relics spread across Acts 1, 2, and 2.5.

## v8.6 (2026-12-24) — Cloud Kingdom Soundtrack, 16-Bit Special Props & 4 Surprise Power-Ups
- Wired `assets/audio/Jump_to_the_Cloud_Kingdom.mp3` with dynamic tempo lift & modal ducking.
- Upgraded Conveyor Belts, Aerial Zipline Pulleys, Crystal Phase Platforms, Prism Switches, Runic Pressure Plates, Golden Harmony Bells & Bouncing Dough.
- Added 4 Surprise Power-Ups + ★ Surprise Roulette (`assets/img_53.webp`).

## v8.5 (2026-12-24) — Dragon Boat River Rides & Antigravity Split-Asset Release
- Added Golden Dragon Boat water-rides (W2 & W7) and extracted 51 WebP sprites into `/assets/`.
