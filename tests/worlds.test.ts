import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ASSET_PATHS, BGM_TRACK_URI, damp } from '../src/assets/manifest';
import {
  CAMPAIGN_11,
  WORLD_MISSIONS,
  WORLD_PET_EVENTS,
  resolveActiveShrine
} from '../src/worlds/campaignData';
import { createWorlds } from '../src/worlds/worldsData';
import { buildAct2Layout } from '../src/worlds/act2Builder';
import { buildTricksterPack } from '../src/worlds/tricksterBuilder';
import { buildSkyTierPack } from '../src/worlds/skyTierBuilder';

describe('Hero Kai Worlds, Builders & Asset Manifest', () => {
  const worlds = createWorlds();

  it('exposes all 11 worlds, campaign entries, missions, and pet events', () => {
    expect(worlds).toHaveLength(11);
    expect(CAMPAIGN_11).toHaveLength(11);
    expect(WORLD_MISSIONS).toHaveLength(11);
    expect(WORLD_PET_EVENTS).toHaveLength(11);
  });

  it('produces 11 distinct Act 2 platform architectures', () => {
    const signatures = new Set(
      Array.from({ length: 11 }, (_, idx) =>
        buildAct2Layout(idx, 1800)
          .map(p => `${p.type}:${Math.round(p.y)}`)
          .join('|')
      )
    );
    expect(signatures.size).toBe(11);
  });

  it('returns empty Trickster/Sky-Tier packs in Story mode and populated packs in Trickster/Spicy', () => {
    worlds.forEach((w, idx) => {
      const storyTr = buildTricksterPack(w, idx, 'story');
      expect(storyTr.crumble).toHaveLength(0);
      expect(storyTr.bonkBlocks).toHaveLength(0);

      const spicyTr = buildTricksterPack(w, idx, 'spicy');
      expect(spicyTr.crumble.length).toBeGreaterThan(0);
      expect(spicyTr.bonkBlocks.length).toBeGreaterThan(0);

      const storySky = buildSkyTierPack(w, idx, 'story');
      expect(storySky.climbables).toHaveLength(0);

      const spicySky = buildSkyTierPack(w, idx, 'spicy');
      expect(spicySky.climbables.length).toBeGreaterThan(0);
      expect(spicySky.skyPlatforms.length).toBeGreaterThan(0);
    });
  });

  it('switches W9/W10 shrines for Foundations syllabus and adds a decoy chip in Trickster/Spicy', () => {
    const w9Found = resolveActiveShrine(worlds[8], 8, 'foundations', 'story');
    const w9Full = resolveActiveShrine(worlds[8], 8, 'full', 'story');
    expect(w9Found.badge).toContain('COMPARE');
    expect(w9Found.badge).not.toBe(w9Full.badge);

    const w1Story = resolveActiveShrine(worlds[0], 0, 'foundations', 'story');
    const w1Spicy = resolveActiveShrine(worlds[0], 0, 'foundations', 'spicy');
    expect(w1Spicy.chips.length).toBe(w1Story.chips.length + 1);
    expect(w1Spicy.badge.startsWith('💀 ')).toBe(true);
  });

  it('verifies all 63 WebP assets and studio MP3 exist in public/assets/', () => {
    expect(ASSET_PATHS).toHaveLength(63);
    for (const rel of ASSET_PATHS) {
      const full = path.resolve('public', rel);
      expect(fs.existsSync(full), `Missing ${full}`).toBe(true);
    }
    expect(fs.existsSync(path.resolve('public', BGM_TRACK_URI))).toBe(true);
  });

  it('keeps all chests strictly inside worldW and avoids surprise bopBlock overlaps across all 11 worlds', () => {
    worlds.forEach((w, idx) => {
      expect(w.chests.length, `W${idx} should have chests`).toBeGreaterThan(0);
      for (const ch of w.chests) {
        expect(ch.x, `W${idx} chest x=${ch.x} must be >= 0`).toBeGreaterThanOrEqual(0);
        expect(ch.x + 36, `W${idx} chest x=${ch.x} must be strictly inside worldW=${w.worldW}`).toBeLessThan(w.worldW);
      }
      for (const bb of (w.bopBlocks || [])) {
        expect(bb.x, `W${idx} bopBlock x=${bb.x} inside worldW`).toBeLessThan(w.worldW);
      }
    });
  });

  it('computes frame-rate-independent exponential damp() cleanly', () => {
    expect(damp(0, 10, 12, 0)).toBe(0);
    const step = damp(0, 10, 12, 1 / 60);
    expect(step).toBeGreaterThan(1);
    expect(step).toBeLessThan(10);
  });
});
