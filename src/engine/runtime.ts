import type { StudentSave, WorldDef, DifficultyMode, ShrineConfig } from '../types/game';
import type { createAssetManifest } from '../assets/manifest';
import type { createAudioEngine } from '../audio/bgmEngine';
import type { createPowerDeck } from '../entities/powerDeck';

export type AssetManifest = ReturnType<typeof createAssetManifest>;
export type AudioEngine = ReturnType<typeof createAudioEngine>;
export type PowerDeck = ReturnType<typeof createPowerDeck>;

export interface InputKeys {
  left: boolean;
  right: boolean;
  jump: boolean;
  up: boolean;
}

export interface GameRuntime {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  assets: AssetManifest;
  worlds: WorldDef[];
  audio: AudioEngine;
  powerDeck: PowerDeck;
  studentSave: StudentSave;
  keys: InputKeys;
  worldIdx: number;
  state: any;
  started: boolean;
  modalOpen: boolean;
  reducedMotion: boolean;
  freezeTimer: number;
  toastTimer: ReturnType<typeof setTimeout> | null;
  lastTime: number;
  rafId: number | null;
  shrineSlots: string[];
  // Bound cross-module helpers
  sprites: Record<string, (...args: any[]) => any>;
  showToast: (msg: string, ms?: number) => void;
  setDifficulty: (diff: string) => void;
  loadStudentSave: () => void;
  persistStudentSave: (silent?: boolean) => void;
  encodeSaveCode: () => string;
  decodeSaveCode: (code: string) => boolean;
  getActiveShrine: (w: WorldDef, idx: number) => ShrineConfig;
  initWorld: (idx: number) => void;
  getBloomPct: () => number;
  addScore: (pts: number, x?: number | null, y?: number | null, label?: string) => void;
  recordBonk: (x: number, y: number, msg?: string) => void;
  getMissingGateTasks: () => string[];
  startPetEvent: (ev: any) => void;
  completePetEvent: (ev: any, bonusMsg?: string) => void;
  startPowerRoulette: (x: number, y: number) => void;
  grantPowerUp: (kind: string, x?: number, y?: number) => void;
  updatePowerBar: () => void;
  updatePetGuideBanner: () => void;
  openPetGuideModal: () => void;
  updateHud: () => void;
  spawnParticles: (x: number, y: number, color: string, count?: number, speed?: number) => void;
  addFloatText: (x: number, y: number, text: string, color?: string) => void;
  openShrine: () => void;
  renderShrineUI: () => void;
  castSpell: () => void;
  openMapModal: () => void;
  openSaveModal: () => void;
  getActivePlatforms: () => any[];
  openNpcMissionModal: () => void;
  triggerJump: () => void;
  triggerDash: () => void;
  update: (dt: number) => void;
  render: () => void;
  resize: () => void;
  difficultyLabel?: (d: DifficultyMode) => string;
}
