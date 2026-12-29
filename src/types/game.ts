export type DifficultyMode = 'story' | 'trickster' | 'spicy';
export type SyllabusMode = 'foundations' | 'full';

export type PlatformType =
  | 'ground'
  | 'awning'
  | 'brick'
  | 'float'
  | 'floating'
  | 'ribbon'
  | 'moving'
  | 'conveyor'
  | 'phase'
  | 'orbit'
  | 'bridge'
  | 'sky';

export type PowerId =
  | 'ember'
  | 'capy'
  | 'pet'
  | 'starlight'
  | 'golem'
  | 'toadstool'
  | 'stag'
  | 'owl'
  | 'feather'
  | 'magnet'
  | 'shield';

export type PetEventType = 'parade' | 'rescue' | 'race' | 'rings';
export type BgmMode = 'pause' | 'duck' | 'ride' | 'chase' | 'adventure';

export interface SpriteRect {
  readonly sx: number;
  readonly sy: number;
  readonly sw: number;
  readonly sh: number;
}

export interface HatSpec {
  readonly r: number;
  readonly c: number;
  readonly size: number;
  readonly dx: number;
  readonly dy: number;
  readonly backSplit?: number;
}

export interface StudentSave {
  v: number;
  currentWorld: number;
  completed: Record<number, boolean>;
  bestStars: Record<number, number>;
  bestScores: Record<number, number>;
  bestTimes: Record<number, number>;
  missionsDone: Record<number, boolean>;
  petEventsDone: Record<number, boolean>;
  totalCoins: number;
  hatIdx: number;
  pupName: string;
  syllabusMode: SyllabusMode;
  difficulty: DifficultyMode;
  tricksterDone: Record<number, boolean>;
  spicyDone: Record<number, boolean>;
  skyStars: Record<number, boolean>;
  bestBonks: Record<number, number>;
  savedAt: string;
}

export interface CompactSavePayload {
  w: number;
  c: number[];
  s: Record<number, number>;
  sc: Record<number, number>;
  tm: Record<number, number>;
  ms: number[];
  g: number;
  h: number;
  p: string;
  sy: 0 | 1;
  df: DifficultyMode;
  td: number[];
  sd: number[];
  sk: number[];
  bb: Record<number, number>;
  pe: number[];
}

export interface ShrineChip {
  text: string;
  kind: 'fn' | 'var' | 'op' | 'str';
}

export interface ShrineConfig {
  x?: number;
  y?: number;
  badge: string;
  title: string;
  desc: string;
  chips: ShrineChip[];
  answer: string[];
  successToast: string;
  inputPrompt?: boolean;
  [key: string]: unknown;
}

export interface CampaignEntry {
  readonly ch: number;
  readonly worldIdx: number;
  readonly title: string;
  readonly spell: string;
  readonly npc: string;
}

export interface WorldMission {
  readonly npc: string;
  readonly icon: string;
  readonly short: string;
  readonly title: string;
  readonly story: string;
  readonly rewardPower: 'magnet' | 'feather' | 'shield';
}

export interface WorldPetEvent {
  readonly type: PetEventType;
  readonly petKind: PowerId;
  readonly icon: string;
  readonly petName: string;
  readonly title: string;
}

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  type: PlatformType | string;
  [key: string]: unknown;
}

export interface WorldDef {
  id: number;
  name: string;
  platforms: PlatformDef[];
  shrine: ShrineConfig;
  checkpoints: Array<{ x: number; y: number }>;
  bopBlocks: Array<Record<string, unknown>>;
  puffs: Array<Record<string, unknown>>;
  coins: Array<[number, number]>;
  stars: Array<{ x: number; y: number }>;
  springs?: Array<{ x: number; y: number; power?: number }>;
  powerups?: Array<{ x: number; y: number; kind: PowerId | string }>;
  act2X?: number;
  act2Plats?: PlatformDef[];
  [key: string]: unknown;
}

export interface TricksterPack {
  crumble: Array<Record<string, unknown>>;
  bonkBlocks: Array<Record<string, unknown>>;
  badSprings: Array<Record<string, unknown>>;
  gusts: Array<Record<string, unknown>>;
  fakeCp: Record<string, unknown> | null;
}

export interface SkyTierPack {
  archetype: string | null;
  questType: string | null;
  style?: string;
  climbables: Array<Record<string, unknown>>;
  skyPlatforms: Array<Record<string, unknown>>;
  skyQuest: Record<string, unknown> | null;
  skyUpdrafts: Array<Record<string, unknown>>;
  skyPrism: Record<string, unknown> | null;
  skySprings: Array<Record<string, unknown>>;
  skyCrumble: Array<Record<string, unknown>>;
}

export interface AudioRuntimeSnapshot {
  started: boolean;
  modalOpen: boolean;
  worldIdx: number;
  state: {
    won?: boolean;
    activePower?: Record<string, number>;
    kai?: { onMount?: unknown; onBoat?: unknown };
    petEvent?: { active?: boolean; done?: boolean };
    flagPrank?: { dodgesDone?: number; runsLeft?: number };
  } | null;
}
