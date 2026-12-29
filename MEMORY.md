# MEMORY.md - Live Execution State (Hero Kai: Pythonia Quest)

- **Last Updated:** 2026-12-29 13:22 +08:00
- **Active Phase:** v10.5 — 10-Point Cinema Visual Polish + GitHub CI/Netlify Hardening + 3-File Continuity Sync
- **Current Blocker:** None (sandbox VM has no outbound GitHub push credentials; push `feat/vite-ts-migration` from local machine/Antigravity)
- **Last Gate Verdict:** PASS (2026-12-29) — `tsc --noEmit` (0 errors, 0 `: any` across `src/` & `tests/`), Vitest (22/22 PASS), `vite build` (216.4 KB HTML+JS+CSS), `build:single` (220.52 KB), `verify_studio.py` (63/63 WebPs, 0 missing, 801.7 KB MP3, `dist/_redirects` parity), `qa:e2e` (23/23 PASS, 0 console/page/request errors).
- **Exact Resume Pointer:** Push `feat/vite-ts-migration` to `origin`, open PR to `main` (triggers `.github/workflows/ci.yml`), merge, and deploy `dist/` to Netlify / GitHub Pages.

## Completed Checkpoints (Do Not Redo)
- [x] Vite 5 + TypeScript 5 migration from monolithic v9.1 `c3c3db7` (`v10.0-ts`, 20 modules, dual-ship `dist/` + `dist-single/`)
- [x] Animation polish Stages 1–3 (`animJuice.ts`, Hero Kai, Pup, all 8 Pets/Mounts) + Vitest suite (`v10.1`)
- [x] 7-slice Parallel Deep Audit + v10.2 Hardening Pass (6 HIGH + top MED fixes, 0 OOB chests, 0 buried mission items, hostile `KAI2-` sanitization)
- [x] Strict engine/render/UI/audio TypeScript interfaces + automated Playwright E2E gate `scripts/qa_e2e.py` (`v10.3`)
- [x] 100% repo-wide zero-`any` TypeScript across all world builders (`v10.4`)
- [x] 7-slice Cinema Visual Polish + CI/CD + Continuity Deep Audit & 10-point visual polish pass + `.github/workflows/ci.yml` + hardened `netlify.toml` (`v10.5`)

## Verified Decisions & Environment Facts
- **Playwright VM Rule:** Launch `/usr/bin/chromium` (with `None` fallback for CI Playwright managed browser) and load `dist/index.html` / `dist-single/index.html` via `file://` URI with `--allow-file-access-from-files --disable-web-security --no-sandbox` (`127.0.0.1` is blocked by container policy).
- **Drive Upload Ceiling:** Keep Drive ZIPs `<5 MB` by deduplicating `dist-single/assets/` (~4.1 MB ZIP uploads cleanly in one call without HTTP 413).
- **Canon & Security:** `Mantis Leaf Crown` `backSplit: 0.695` verified intact; `netlify.toml` enforces same-origin CSP, `X-Frame-Options: DENY`, and `Permissions-Policy`.

## Dead Ends / Do-Not-Repeat
- **127.0.0.1 HTTP server in VM:** Blocked by Chromium `ERR_BLOCKED_BY_ADMINISTRATOR`; always use `file://` URIs in VM Playwright tests.
- **Uncompressed >5 MB Drive ZIPs:** Including both `dist/assets/` and `dist-single/assets/` exceeds Drive upload ceiling (HTTP 413); always deduplicate `dist-single/assets/`.
- **Mobile `#toast` at `bottom: 108px`:** Overlapped Barnaby / `#npc-talk-btn` on 390x844 portrait; anchored cleanly at `top: 172px` in open sky.

## Next Queue
1. Push `feat/vite-ts-migration` to GitHub (`git push -u origin feat/vite-ts-migration`) and verify `.github/workflows/ci.yml` passes on Ubuntu runner.
2. Merge `feat/vite-ts-migration` into `main` and deploy `dist/` to Netlify / GitHub Pages.
3. Playtest deployed URL on a real phone/iPad to confirm touch controls, audio unlock, and `KAI2-` save import/export.
