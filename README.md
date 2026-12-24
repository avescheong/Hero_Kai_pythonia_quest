# Hero Kai: Pythonia Quest — v9.0 Explorer & Pet Events

A 100% non-violent, compassion-first 2D pixel/chibi arcade platformer for young learners set in **Pythonia** — 11 bigger 3-Act worlds blending exploration, pet minigames, 8 non-repeating special powers, and bite-sized Python Rune Shrine puzzles.

## What's New in v9.0
- **Bigger 3-Act Explorer Worlds (`~5,500px`):** Added an Act 2.5 **Power Playground & Pet Event Meadow** between Act 2 and the Rune Shrine in every world, with a guaranteed **Power Pedestal**, a **High Secret Sky-Vault Treasure Chest**, and **3 Golden Power Refill Rings (`+3s`)**.
- **8 Non-Repeating Special Powers (`assets/img_53.webp` + `assets/img_54.webp`):**
  1. **🐉 Ember Flight** — Free sky flight + warm ember sparkles + safe `1.5s` Feather-Glide landing.
  2. **🦫 Turbo Capybara** — `1.45×` turbo sprint + `1.35×` super jumps + squeaks & dust puffs.
  3. **🪨 Moss Golem Stomp** — Immune to wind gusts & crumble clouds; heavy landings stomp out coins & flip Prism Switches.
  4. **🍄 Bouncy Toadstool** — Chain hops launch higher (`x1 → x2 → x3`) & cheer nearby Static Puffs.
  5. **🦌 Cloud Stag Leaper** — `1.25×` speed + **3× mid-air Cloud Steps** (solid glowing sky platforms).
  6. **⭐ Zippy Collector Pet** — Orbits Kai & scoops coins, orbs, stars, rainbow coins & relics (`240px`).
  7. **🦉 Prism Owl Scout** — Reveals hidden traps, spawns 6 Secret Rainbow Coins & doubles coin score (`2×`).
  8. **✨ Starlight Wildcard** — Low-gravity moon-hops, `240px` golden magnet aura & super-boings off dough/purple springs.
  - **Shuffle Deck Roulette:** Cycles all 8 powers with zero back-to-back repeats!
  - **Beginner World Bonus:** **World 1** keeps longer pet/power durations (`16s–24s`); **Worlds 2–11** run standard durations (`10s–15s`).
- **11 Special World Pet Events:** One per world rotating across **Coin-Fetch Parade**, **Bubble Puff Rescue**, **Friendly Pet Sprint**, and **Sky Star-Ring Flight** (`+400` score & `+6s` power refill).
- **Mode-Gated Goal Flag:**
  - **Story Mode:** Skip quests freely if you just want to run & explore.
  - **Trickster / Spicy Modes:** Goal Flag stays sealed (`🔒 📜 Quest • 🐾 Pet Event • ✨ Shrine`) until all 3 objectives are finished!
- **Studio Soundtrack (`assets/audio/Jump_to_the_Cloud_Kingdom.mp3`):** Full looping soundtrack with dynamic tempo lift (`1.0× / 1.08× / 1.12×`), modal ducking (`0.14`), `#btn-bgm` toggle, and offline Web Audio fallback.

## Local Run & Verify
```bash
# Verify bundle integrity (<500 KB HTML, 55/55 WebP assets, MP3 soundtrack)
python scripts/verify_studio.py

# Run locally
python -m http.server 8080
```
