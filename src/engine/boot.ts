import { createAssetManifest } from '../assets/manifest';
import { createAudioEngine } from '../audio/bgmEngine';
import {
  createDefaultStudentSave,
  encodeSavePayload,
  decodeSavePayload,
  loadStudentSaveFromStorage,
  saveStudentSaveToStorage
} from '../save/kai2Codec';
import { resolveActiveShrine } from '../worlds/campaignData';
import { createWorlds } from '../worlds/worldsData';
import { createPowerDeck } from '../entities/powerDeck';
import { createSpriteHelpers } from '../render/spriteHelpers';
import { renderFrame } from '../render/renderer';
import { stepUpdate } from './updateLoop';
import { attachWorldSession } from './worldSession';
import { attachUiModalsAndBoot } from '../ui/modalsAndHud';
import type { GameRuntime } from './runtime';

export function bootPythoniaQuest(): void {
  const canvas = document.getElementById('game') as HTMLCanvasElement | null;
  if (!canvas) throw new Error('Missing #game canvas element');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const rmMq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const assets = createAssetManifest();
  const worlds = createWorlds();
  const powerDeck = createPowerDeck();

  const rt = {
    canvas,
    ctx,
    assets,
    worlds,
    powerDeck,
    studentSave: createDefaultStudentSave(),
    keys: { left: false, right: false, jump: false, up: false },
    worldIdx: 0,
    state: null,
    started: false,
    modalOpen: true,
    reducedMotion: !!(rmMq && rmMq.matches),
    freezeTimer: 0,
    toastTimer: null,
    lastTime: 0,
    rafId: null,
    shrineSlots: [] as string[],
    sprites: {}
  } as unknown as GameRuntime;

  if (rmMq && rmMq.addEventListener) {
    rmMq.addEventListener('change', (e: MediaQueryListEvent) => {
      rt.reducedMotion = e.matches;
    });
  }

  rt.audio = createAudioEngine(() => ({
    started: rt.started,
    modalOpen: rt.modalOpen,
    worldIdx: rt.worldIdx,
    state: rt.state
  }));
  (window as any).__HK_BGM = rt.audio.bgm;

  rt.loadStudentSave = () => {
    rt.studentSave = loadStudentSaveFromStorage(rt.studentSave);
  };
  rt.persistStudentSave = (silent = false) => {
    saveStudentSaveToStorage(rt.studentSave);
    if (!silent) rt.audio.sfx.save();
  };
  rt.encodeSaveCode = () => encodeSavePayload(rt.studentSave);
  rt.decodeSaveCode = (code: string) => {
    const decoded = decodeSavePayload(code, rt.worlds.length);
    if (!decoded) return false;
    rt.studentSave = decoded;
    rt.persistStudentSave(false);
    return true;
  };
  rt.getActiveShrine = (w, idx) =>
    resolveActiveShrine(w, idx, rt.studentSave.syllabusMode, rt.studentSave.difficulty);

  rt.sprites = createSpriteHelpers(rt);
  rt.update = (dt: number) => stepUpdate(rt, dt);
  rt.render = () => renderFrame(rt);

  attachWorldSession(rt);
  attachUiModalsAndBoot(rt);
}
