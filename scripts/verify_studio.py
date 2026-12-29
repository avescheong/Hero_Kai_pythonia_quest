#!/usr/bin/env python3
"""Verify Hero Kai: Pythonia Quest Vite + TypeScript split-asset bundle (dist/)."""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
assert DIST.exists(), "Missing dist/ — run `npm run build` first."

index_html = DIST / "index.html"
assert index_html.exists(), "Missing dist/index.html"

html_txt = index_html.read_text(encoding="utf-8")
bundle_files = sorted((DIST / "bundle").glob("*")) if (DIST / "bundle").exists() else []
code_bytes = index_html.stat().st_size + sum(f.stat().st_size for f in bundle_files if f.suffix in {".js", ".css"})
code_kb = code_bytes / 1024
print(f"dist/index.html: {index_html.stat().st_size/1024:.1f} KB | Total HTML+JS+CSS: {code_kb:.1f} KB")
assert code_kb < 500, f"Total code bundle exceeds 500 KB ceiling ({code_kb:.1f} KB)"

combined = html_txt + "\n".join(f.read_text(encoding="utf-8", errors="ignore") for f in bundle_files if f.suffix in {".js", ".css"})
assert "data:image/webp;base64," not in combined, "Found unextracted base64 WebP in production dist/!"
assert "data:audio/mpeg;base64," not in combined, "Found unextracted base64 MP3 in production dist/!"
assert "playNoise(" not in combined, "Found forbidden playNoise() call (use playNoiseWhoosh)!"

refs = sorted(set(re.findall(r"assets/img_\d+\.webp", combined)))
missing = [r for r in refs if not (DIST / r).exists()]
print(f"Referenced WebP assets in dist/: {len(refs)} | Missing: {len(missing)}")
assert len(refs) == 63, f"Expected 63 referenced WebP assets, got {len(refs)}"
assert not missing, f"Missing assets in dist/: {missing}"

mp3 = DIST / "assets" / "audio" / "Jump_to_the_Cloud_Kingdom.mp3"
assert mp3.exists(), f"Missing soundtrack MP3 in dist/: {mp3}"
mp3_kb = mp3.stat().st_size / 1024
print(f"Soundtrack MP3: {mp3_kb:.1f} KB")
assert mp3_kb > 100, f"Soundtrack MP3 unexpectedly small ({mp3_kb:.1f} KB)"

for cfg in ["netlify.toml", "_redirects", ".gitignore", "package.json", "tsconfig.json", "vite.config.ts"]:
    assert (ROOT / cfg).exists(), f"Missing {cfg}"

print("PASS: Vite + TypeScript split-asset bundle verified.")
