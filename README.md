# Hero Kai: Pythonia Quest (v10.5 — Cinema Polish Edition)

A 100% non-violent, 2D pixel/chibi arcade Python learning platformer across 11 worlds, built with **Vite 5 + Strict TypeScript 5 (zero `any`)**, **63 WebP sprite assets**, and a dynamic studio MP3 soundtrack.

## Quick Start
```bash
npm ci
npm run dev          # Local dev server (http://localhost:5173)
```

## Build & QA Gates
```bash
npm run typecheck    # Strict tsc --noEmit (0 errors, 0 any)
npm test             # Vitest unit suite (22 tests)
npm run build        # Split-asset Netlify / GitHub Pages bundle (dist/)
npm run build:single # Standalone HTML bundle (dist-single/index.html + assets/)
npm run verify       # Asset & <500 KB code budget verification (63/63 WebPs)
npm run qa:e2e       # Automated Playwright Chromium E2E QA gate (23 checks)
```
