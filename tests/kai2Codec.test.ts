import { describe, it, expect } from 'vitest';
import {
  HATS,
  clampHatIdx,
  createDefaultStudentSave,
  encodeSavePayload,
  decodeSavePayload
} from '../src/save/kai2Codec';

describe('KAI1- / KAI2- Student Save Codec', () => {
  it('round-trips a full v9.1 StudentSave including petEventsDone, skyStars, and bestBonks', () => {
    const save = createDefaultStudentSave();
    save.currentWorld = 6;
    save.completed = { 0: true, 1: true, 6: true };
    save.bestStars = { 0: 3, 1: 2 };
    save.bestScores = { 0: 4200, 6: 3150 };
    save.bestTimes = { 0: 71.5 };
    save.missionsDone = { 0: true };
    save.petEventsDone = { 0: true, 2: true, 6: true };
    save.totalCoins = 285;
    save.hatIdx = 3; // Mantis Leaf Crown
    save.pupName = 'Stringy';
    save.syllabusMode = 'full';
    save.difficulty = 'spicy';
    save.tricksterDone = { 0: true };
    save.spicyDone = { 1: true };
    save.skyStars = { 0: true, 1: true };
    save.bestBonks = { 0: 2, 1: 0 };

    const code = encodeSavePayload(save);
    expect(code.startsWith('KAI2-')).toBe(true);

    const decoded = decodeSavePayload(code, 11);
    expect(decoded).not.toBeNull();
    expect(decoded!.currentWorld).toBe(6);
    expect(decoded!.completed).toEqual({ 0: true, 1: true, 6: true });
    expect(decoded!.petEventsDone).toEqual({ 0: true, 2: true, 6: true });
    expect(decoded!.hatIdx).toBe(3);
    expect(decoded!.pupName).toBe('Stringy');
    expect(decoded!.syllabusMode).toBe('full');
    expect(decoded!.difficulty).toBe('spicy');
    expect(decoded!.bestBonks).toEqual({ 0: 2, 1: 0 });
    expect(decoded!.skyStars).toEqual({ 0: true, 1: true });
  });

  it('decodes legacy KAI1- codes cleanly with safe defaults for newer fields', () => {
    const legacyCompact = { w: 2, c: [0, 1], g: 45, h: 1, p: 'Buddy' };
    const code = 'KAI1-' + btoa(unescape(encodeURIComponent(JSON.stringify(legacyCompact))));
    const decoded = decodeSavePayload(code, 11);
    expect(decoded).not.toBeNull();
    expect(decoded!.currentWorld).toBe(2);
    expect(decoded!.completed).toEqual({ 0: true, 1: true });
    expect(decoded!.totalCoins).toBe(45);
    expect(decoded!.hatIdx).toBe(1);
    expect(decoded!.pupName).toBe('Buddy');
    expect(decoded!.difficulty).toBe('story');
    expect(decoded!.syllabusMode).toBe('foundations');
    expect(decoded!.petEventsDone).toEqual({});
  });

  it('clamps out-of-bounds hatIdx, world index, and long pupName safely', () => {
    expect(clampHatIdx(-10)).toBe(0);
    expect(clampHatIdx(999)).toBe(HATS.length - 1);
    expect(clampHatIdx('not-a-number')).toBe(0);

    const bad = { w: 99, h: 42, p: 'SuperLongPuppyNameExceeding12Chars', df: 'invalid_mode' };
    const code = 'KAI2-' + btoa(unescape(encodeURIComponent(JSON.stringify(bad))));
    const decoded = decodeSavePayload(code, 11);
    expect(decoded).not.toBeNull();
    expect(decoded!.currentWorld).toBe(10);
    expect(decoded!.hatIdx).toBe(HATS.length - 1);
    expect(decoded!.pupName.length).toBe(12);
    expect(decoded!.difficulty).toBe('story');
  });

  it('rejects invalid or corrupted codes gracefully', () => {
    expect(decodeSavePayload('')).toBeNull();
    expect(decodeSavePayload('INVALID-123')).toBeNull();
    expect(decodeSavePayload('KAI2-%%%NOT_BASE64%%%')).toBeNull();
    const arrCode = 'KAI2-' + btoa(unescape(encodeURIComponent(JSON.stringify([1, 2, 3]))));
    expect(decodeSavePayload(arrCode, 11)).toBeNull();
  });

  it('sanitizes negative coins, out-of-range bestStars, non-finite times, and prototype-pollution keys', () => {
    const hostileJson = '{"w":0,"g":-999,"s":{"0":999999,"1":-4,"99":3,"__proto__":3},"tm":{"0":"not-a-num","1":-5,"2":42.5},"sc":{"0":999999999,"1":-20},"bb":{"0":-3,"1":7},"pe":{"0":true,"constructor":true,"prototype":true,"99":true}}';
    const code = 'KAI2-' + btoa(unescape(encodeURIComponent(hostileJson)));
    const decoded = decodeSavePayload(code, 11);
    expect(decoded).not.toBeNull();
    expect(decoded!.totalCoins).toBe(0);
    expect(decoded!.bestStars).toEqual({ 0: 3 });
    expect(decoded!.bestTimes).toEqual({ 2: 42.5 });
    expect(decoded!.bestScores).toEqual({ 0: 9999999 });
    expect(decoded!.bestBonks).toEqual({ 1: 7 });
    expect(decoded!.petEventsDone).toEqual({ 0: true });
    expect(Object.prototype.hasOwnProperty.call(decoded!.bestStars, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(decoded!.petEventsDone, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(decoded!.petEventsDone, 'prototype')).toBe(false);
  });
});
