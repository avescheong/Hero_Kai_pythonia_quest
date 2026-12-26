#!/usr/bin/env python3
"""Verify Hero Kai: Pythonia Quest v9.1 split-asset Antigravity bundle."""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
index_html = ROOT / "index.html"
assert index_html.exists(), "Missing index.html"
size_kb = index_html.stat().st_size / 1024
print(f"index.html size: {size_kb:.1f} KB")
assert size_kb < 500, f"index.html exceeds 500 KB ceiling ({size_kb:.1f} KB)"

txt = index_html.read_text(encoding="utf-8")
assert "data:image/webp;base64," not in txt, "Found unextracted base64 WebP in production index.html!"
assert "data:audio/mpeg;base64," not in txt, "Found unextracted base64 MP3 in production index.html!"
assert "playNoise(" not in txt, "Found forbidden playNoise() call (use playNoiseWhoosh)!"

refs = sorted(set(re.findall(r"assets/img_\d+\.webp", txt)))
missing = [r for r in refs if not (ROOT / r).exists()]
print(f"Referenced WebP assets: {len(refs)} | Missing: {len(missing)}")
assert len(refs) == 63, f"Expected 63 referenced WebP assets, got {len(refs)}"
assert not missing, f"Missing assets: {missing}"

mp3 = ROOT / "assets" / "audio" / "Jump_to_the_Cloud_Kingdom.mp3"
assert mp3.exists(), f"Missing soundtrack MP3: {mp3}"
mp3_kb = mp3.stat().st_size / 1024
print(f"Soundtrack MP3: {mp3_kb:.1f} KB")
assert mp3_kb > 100, f"Soundtrack MP3 unexpectedly small ({mp3_kb:.1f} KB)"

for cfg in ["netlify.toml", "_redirects", ".gitignore", ".nojekyll", "README.md", "ANTIGRAVITY_HANDOVER.md", "CHANGELOG.md"]:
    assert (ROOT / cfg).exists(), f"Missing {cfg}"

print("PASS: Antigravity v9.1 split-asset bundle verified.")
