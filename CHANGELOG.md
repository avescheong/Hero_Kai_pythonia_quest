# Changelog — Hero Kai: Pythonia Quest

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
