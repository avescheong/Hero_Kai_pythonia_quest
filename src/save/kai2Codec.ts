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

export function decodeSavePayload(code: string, worldCount = 11): StudentSave | null {
  const clean = (code || '').trim();
  if (!clean.startsWith('KAI1-') && !clean.startsWith('KAI2-')) return null;
  try {
    const obj = JSON.parse(fromBase64Utf8(clean.slice(5)));
    if (!obj || typeof obj !== 'object') return null;
    const out = createDefaultStudentSave();
    out.currentWorld = Math.max(0, Math.min(worldCount - 1, Math.trunc(Number(obj.w)) || 0));
    (Array.isArray(obj.c) ? obj.c : []).forEach((id: unknown) => { out.completed[Number(id)] = true; });
    out.bestStars = (obj.s && typeof obj.s === 'object') ? obj.s : {};
    out.bestScores = (obj.sc && typeof obj.sc === 'object') ? obj.sc : {};
    out.bestTimes = (obj.tm && typeof obj.tm === 'object') ? obj.tm : {};
    (Array.isArray(obj.ms) ? obj.ms : []).forEach((id: unknown) => { out.missionsDone[Number(id)] = true; });
    out.totalCoins = Number(obj.g) || 0;
    out.hatIdx = clampHatIdx(obj.h);
    out.pupName = String(obj.p || 'String').slice(0, 12);
    out.syllabusMode = obj.sy === 1 ? 'full' : 'foundations';
    const df: DifficultyMode = (obj.df === 'trickster' || obj.df === 'spicy') ? obj.df : 'story';
    out.difficulty = df;
    (Array.isArray(obj.td) ? obj.td : []).forEach((id: unknown) => { out.tricksterDone[Number(id)] = true; });
    (Array.isArray(obj.sd) ? obj.sd : []).forEach((id: unknown) => { out.spicyDone[Number(id)] = true; });
    (Array.isArray(obj.sk) ? obj.sk : []).forEach((id: unknown) => { out.skyStars[Number(id)] = true; });
    out.bestBonks = (obj.bb && typeof obj.bb === 'object') ? obj.bb : {};
    (Array.isArray(obj.pe) ? obj.pe : []).forEach((id: unknown) => { out.petEventsDone[Number(id)] = true; });
    return out;
  } catch {
    return null;
  }
}

export function loadStudentSaveFromStorage(base: StudentSave): StudentSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const merged: StudentSave = { ...base, ...parsed };
        merged.hatIdx = clampHatIdx(merged.hatIdx);
        return merged;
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
