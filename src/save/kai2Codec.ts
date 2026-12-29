import type { CompactSavePayload, DifficultyMode, HatSpec, StudentSave } from '../types/game';

export const SAVE_KEY = 'hero_kai_pythonia_quest_save_v4';

export const HATS: readonly string[] = [
  'None',
  "Barnaby's Baker Cap",
  'Wizard Star Hat',
  'Mantis Leaf Crown',
  'Pythonia Rune Crown'
];

export const HAT_SHORT: readonly string[] = ['None', 'Baker', 'Wizard', 'Leaf', 'Crown'];

export const HAT_SPECS: readonly (HatSpec | null)[] = [
  null,
  { r: 0, c: 0, size: 44, dx:  0, dy: -82 },
  { r: 0, c: 1, size: 52, dx: -1, dy: -87 },
  { r: 1, c: 0, size: 46, dx:  0, dy: -84, backSplit: 0.695 },
  { r: 1, c: 1, size: 40, dx:  0, dy: -79 }
];

export function clampHatIdx(val: unknown): number {
  return Math.max(0, Math.min(HATS.length - 1, Math.trunc(Number(val)) || 0));
}

export function createDefaultStudentSave(): StudentSave {
  return {
    v: 6,
    currentWorld: 0,
    completed: {},
    bestStars: {},
    bestScores: {},
    bestTimes: {},
    missionsDone: {},
    petEventsDone: {},
    totalCoins: 0,
    hatIdx: 0,
    pupName: 'String',
    syllabusMode: 'foundations',
    difficulty: 'story',
    tricksterDone: {},
    spicyDone: {},
    skyStars: {},
    bestBonks: {},
    savedAt: ''
  };
}

function toBase64Utf8(str: string): string {
  return btoa(unescape(encodeURIComponent(str)));
}

function fromBase64Utf8(b64: string): string {
  return decodeURIComponent(escape(atob(b64)));
}

export function encodeSavePayload(save: StudentSave): string {
  const compact: CompactSavePayload = {
    w: save.currentWorld,
    c: Object.keys(save.completed || {}).map(Number),
    s: save.bestStars || {},
    sc: save.bestScores || {},
    tm: save.bestTimes || {},
    ms: Object.keys(save.missionsDone || {}).map(Number),
    g: save.totalCoins,
    h: clampHatIdx(save.hatIdx),
    p: save.pupName,
    sy: save.syllabusMode === 'full' ? 1 : 0,
    df: save.difficulty || 'story',
    td: Object.keys(save.tricksterDone || {}).map(Number),
    sd: Object.keys(save.spicyDone || {}).map(Number),
    sk: Object.keys(save.skyStars || {}).map(Number),
    bb: save.bestBonks || {},
    pe: Object.keys(save.petEventsDone || {}).map(Number)
  };
  return 'KAI2-' + toBase64Utf8(JSON.stringify(compact));
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeBoolMap(input: unknown, worldCount: number): Record<number, boolean> {
  const out: Record<number, boolean> = {};
  if (Array.isArray(input)) {
    for (const id of input) {
      const n = Number(id);
      if (Number.isInteger(n) && n >= 0 && n < worldCount) out[n] = true;
    }
  } else if (input && typeof input === 'object') {
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      const n = Number(k);
      if (Number.isInteger(n) && n >= 0 && n < worldCount && Boolean(v)) out[n] = true;
    }
  }
  return out;
}

function sanitizeNumMap(input: unknown, worldCount: number, maxVal = 1e9, integerOnly = false): Record<number, number> {
  const out: Record<number, number> = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return out;
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(k)) continue;
    const idx = Number(k);
    const num = Number(v);
    if (!Number.isInteger(idx) || idx < 0 || idx >= worldCount) continue;
    if (!Number.isFinite(num) || num < 0) continue;
    const clamped = Math.min(maxVal, integerOnly ? Math.trunc(num) : num);
    out[idx] = clamped;
  }
  return out;
}

export function decodeSavePayload(code: string, worldCount = 11): StudentSave | null {
  const clean = (code || '').trim();
  if (!clean.startsWith('KAI1-') && !clean.startsWith('KAI2-')) return null;
  try {
    const obj = JSON.parse(fromBase64Utf8(clean.slice(5)));
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
    const out = createDefaultStudentSave();
    out.currentWorld = Math.max(0, Math.min(worldCount - 1, Math.trunc(Number(obj.w)) || 0));
    out.completed = sanitizeBoolMap(obj.c, worldCount);
    out.bestStars = sanitizeNumMap(obj.s, worldCount, 3, true);
    out.bestScores = sanitizeNumMap(obj.sc, worldCount, 9999999, true);
    out.bestTimes = sanitizeNumMap(obj.tm, worldCount, 36000, false);
    out.missionsDone = sanitizeBoolMap(obj.ms, worldCount);
    const coins = Number(obj.g);
    out.totalCoins = Number.isFinite(coins) && coins > 0 ? Math.min(999999, Math.trunc(coins)) : 0;
    out.hatIdx = clampHatIdx(obj.h);
    out.pupName = (typeof obj.p === 'string' && obj.p.trim() ? obj.p.trim() : 'String').slice(0, 12);
    out.syllabusMode = obj.sy === 1 ? 'full' : 'foundations';
    const df: DifficultyMode = (obj.df === 'trickster' || obj.df === 'spicy') ? obj.df : 'story';
    out.difficulty = df;
    out.tricksterDone = sanitizeBoolMap(obj.td, worldCount);
    out.spicyDone = sanitizeBoolMap(obj.sd, worldCount);
    out.skyStars = sanitizeBoolMap(obj.sk, worldCount);
    out.bestBonks = sanitizeNumMap(obj.bb, worldCount, 9999, true);
    out.petEventsDone = sanitizeBoolMap(obj.pe, worldCount);
    return out;
  } catch {
    return null;
  }
}

export function loadStudentSaveFromStorage(base: StudentSave, worldCount = 11): StudentSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const out = createDefaultStudentSave();
        out.currentWorld = Math.max(0, Math.min(worldCount - 1, Math.trunc(Number(parsed.currentWorld)) || 0));
        out.completed = sanitizeBoolMap(parsed.completed, worldCount);
        out.bestStars = sanitizeNumMap(parsed.bestStars, worldCount, 3, true);
        out.bestScores = sanitizeNumMap(parsed.bestScores, worldCount, 9999999, true);
        out.bestTimes = sanitizeNumMap(parsed.bestTimes, worldCount, 36000, false);
        out.missionsDone = sanitizeBoolMap(parsed.missionsDone, worldCount);
        const coins = Number(parsed.totalCoins);
        out.totalCoins = Number.isFinite(coins) && coins > 0 ? Math.min(999999, Math.trunc(coins)) : 0;
        out.hatIdx = clampHatIdx(parsed.hatIdx);
        out.pupName = (typeof parsed.pupName === 'string' && parsed.pupName.trim() ? parsed.pupName.trim() : base.pupName).slice(0, 12);
        out.syllabusMode = parsed.syllabusMode === 'full' ? 'full' : 'foundations';
        out.difficulty = (parsed.difficulty === 'trickster' || parsed.difficulty === 'spicy') ? parsed.difficulty : 'story';
        out.tricksterDone = sanitizeBoolMap(parsed.tricksterDone, worldCount);
        out.spicyDone = sanitizeBoolMap(parsed.spicyDone, worldCount);
        out.skyStars = sanitizeBoolMap(parsed.skyStars, worldCount);
        out.bestBonks = sanitizeNumMap(parsed.bestBonks, worldCount, 9999, true);
        out.petEventsDone = sanitizeBoolMap(parsed.petEventsDone, worldCount);
        out.savedAt = typeof parsed.savedAt === 'string' ? parsed.savedAt.slice(0, 24) : base.savedAt;
        return out;
      }
    }
  } catch {
    // ignore storage failures
  }
  return base;
}

export function saveStudentSaveToStorage(save: StudentSave): void {
  save.savedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage failures
  }
}
