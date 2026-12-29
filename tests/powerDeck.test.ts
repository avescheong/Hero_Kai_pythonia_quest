import { describe, it, expect } from 'vitest';
import {
  SURPRISE_META,
  createPowerDeck,
  getPowerDuration,
  clearMounts,
  formatTime,
  getMedal
} from '../src/entities/powerDeck';
import { SURPRISE_CYCLE } from '../src/worlds/act2Builder';

describe('Power Deck, Durations & Arcade Scoring Helpers', () => {
  it('never deals back-to-back duplicate powers across 200 draws and cycles all 8 powers', () => {
    const deck = createPowerDeck();
    const seen = new Set<string>();
    let prev: string | null = null;
    for (let i = 0; i < 200; i++) {
      const next = deck.drawNextPower();
      expect(next).not.toBe(prev);
      seen.add(next);
      prev = next;
    }
    expect(seen.size).toBe(SURPRISE_CYCLE.length);
  });

  it('grants 1.6x beginner power duration in World 1 and standard duration in Worlds 2-11', () => {
    for (const kind of SURPRISE_CYCLE) {
      const base = SURPRISE_META[kind].dur;
      expect(getPowerDuration(kind, 0)).toBe(Math.round(base * 1.6));
      expect(getPowerDuration(kind, 1)).toBe(base);
      expect(getPowerDuration(kind, 10)).toBe(base);
    }
  });

  it('clears all 6 active mount timers without touching non-mount helpers', () => {
    const ap: Record<string, number> = {
      ember: 9, emberGlide: 1.2, capy: 8, golem: 7, toadstool: 6, stag: 5,
      pet: 12, owl: 11, starlight: 10
    };
    clearMounts(ap);
    expect(ap.ember).toBe(0);
    expect(ap.emberGlide).toBe(0);
    expect(ap.capy).toBe(0);
    expect(ap.golem).toBe(0);
    expect(ap.toadstool).toBe(0);
    expect(ap.stag).toBe(0);
    expect(ap.pet).toBe(12);
    expect(ap.owl).toBe(11);
    expect(ap.starlight).toBe(10);
  });

  it('formats arcade stopwatch times and awards Gold/Silver/Bronze par medals', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65.9)).toBe('1:05');
    expect(formatTime(-5)).toBe('0:00');

    const w = { id: 0, parGold: 85, parSilver: 125 };
    expect(getMedal(70, w).icon).toBe('🥇');
    expect(getMedal(100, w).icon).toBe('🥈');
    expect(getMedal(150, w).icon).toBe('🥉');
  });
});
