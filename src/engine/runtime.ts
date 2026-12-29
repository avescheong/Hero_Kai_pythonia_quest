import type {
  StudentSave,
  WorldDef,
  DifficultyMode,
  ShrineConfig,
  GameState,
  PlatformState,
  PetEventState
} from '../types/game';
import type { createAssetManifest } from '../assets/manifest';
import type { createAudioEngine } from '../audio/bgmEngine';
import type { createPowerDeck } from '../entities/powerDeck';
import type { createSpriteHelpers } from '../render/spriteHelpers';

export type AssetManifest = ReturnType<typeof createAssetManifest>;
export type AudioEngine = ReturnType<typeof createAudioEngine>;
export type PowerDeck = ReturnType<typeof createPowerDeck>;
export type SpriteHelpers = ReturnType<typeof createSpriteHelpers>;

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
  state: GameState;
  started: boolean;
  modalOpen: boolean;
  reducedMotion: boolean;
  freezeTimer: number;
  toastTimer: ReturnType<typeof setTimeout> | null;
  lastTime: number;
  rafId: number | null;
  shrineSlots: string[];
  // Bound cross-module helpers
  sprites: SpriteHelpers;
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
  startPetEvent: (ev: PetEventState) => void;
  completePetEvent: (ev: PetEventState, bonusMsg?: string) => void;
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
  getActivePlatforms: () => PlatformState[];
  openNpcMissionModal: () => void;
  triggerJump: () => void;
  triggerDash: () => void;
  update: (dt: number) => void;
  render: () => void;
  resize: () => void;
  difficultyLabel?: (d: DifficultyMode) => string;
}
