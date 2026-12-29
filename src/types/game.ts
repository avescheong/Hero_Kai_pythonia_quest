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
  | 'sky'
  | 'tempCloud'
  | 'bopRef';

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
  x: number;
  y: number;
  badge: string;
  title: string;
  desc: string;
  chips: ShrineChip[];
  answer: string[];
  successToast: string;
  inputPrompt?: boolean;
  isPetNaming?: boolean;
  isDecoy?: boolean;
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
  readonly rewardPower: PowerId | string;
}

export interface WorldPetEvent {
  readonly type: PetEventType | string;
  readonly petKind: PowerId | string;
  readonly icon: string;
  readonly petName: string;
  readonly title: string;
}

export interface CrumbleCloud {
  x: number;
  y: number;
  w: number;
  h: number;
  timer: number;
  triggered: boolean;
  gone: boolean;
  regen: number;
  isSky?: boolean;
}

export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  type: PlatformType | string;
  label?: string;
  ax?: number;
  bx?: number;
  ay?: number;
  by?: number;
  spd?: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  vx?: number;
  vy?: number;
  speed?: number;
  dir?: number;
  phase?: 'blue' | 'gold' | 'amber' | number;
  ribbon?: boolean | string;
  cx?: number;
  cy?: number;
  rx?: number;
  ry?: number;
  ang?: number;
  omega?: number;
  skyStyle?: string;
  style?: string;
  isFinishLedge?: boolean;
  isSky?: boolean;
  plateIdx?: number;
  color?: string;
  bounceT?: number;
  cc?: CrumbleCloud;
}

export interface PlatformState extends PlatformDef {
  prevX?: number;
  prevY?: number;
  life?: number;
  maxLife?: number;
}

export interface ActivePowers {
  feather: number;
  magnet: number;
  shield: boolean;
  ember: number;
  emberGlide: number;
  capy: number;
  golem: number;
  toadstool: number;
  stag: number;
  pet: number;
  owl: number;
  starlight: number;
}

export interface RuntimeSkyMount {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  kind?: string;
  label?: string;
  speed?: number;
  arcH?: number;
  t: number;
  x: number;
  y: number;
  riding: boolean;
  returning: boolean;
  cd: number;
  liftY: number;
  burstT: number;
}

export interface RuntimeZipline {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  active: boolean;
  cd: number;
}

export interface RuntimeWaterBoat {
  x0: number;
  x1: number;
  y: number;
  kind?: string;
  label?: string;
  speed?: number;
  t: number;
  x: number;
  riding: boolean;
  returning: boolean;
  cd: number;
  burstT: number;
}

export interface KaiEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: number;
  prevFacing: number;
  onGround: boolean;
  coyote: number;
  airJumps: number;
  dashTimer: number;
  dashCd: number;
  wobbleTimer: number;
  cheerTimer: number;
  landTimer: number;
  stepDustT: number;
  sx: number;
  sy: number;
  tilt: number;
  animT: number;
  mountAnimT: number;
  toadPhase: number;
  climbing: boolean;
  climbCd: number;
  onMount: RuntimeSkyMount | null;
  onZip: RuntimeZipline | null;
  onBoat: RuntimeWaterBoat | null;
  hatLagY: number;
  hatLagVy: number;
  idleTimer: number;
  fidgetT: number;
  emberBeatSign: number;
  capyStepT: number;
  golemStepT: number;
  stagStepT: number;
}

export interface PupEntity {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  tilt: number;
  animT: number;
  facing: number;
  hopT: number;
  emote: string;
  emoteT: number;
  scoopTarget: { x: number; y: number } | null;
  pawDustT: number;
  happyHopT: number;
}

export interface CollectiblePoint {
  x: number;
  y: number;
  got?: boolean;
}

export interface CollectorPetEntity {
  x: number;
  y: number;
  prevX?: number;
  prevY?: number;
  vx?: number;
  vy?: number;
  angle: number;
  facing: number;
  mode: 'orbit' | 'fetch' | 'return';
  target: CollectiblePoint | null;
  animT?: number;
  bankAngle?: number;
  grabPopT?: number;
}

export interface ScoutOwlEntity {
  x: number;
  y: number;
  prevX?: number;
  prevY?: number;
  vx?: number;
  vy?: number;
  facing: number;
  sonarCd?: number;
  animT?: number;
}

export interface RouletteState {
  x?: number;
  y?: number;
  timer: number;
  total: number;
  tickAcc: number;
  idx: number;
  targetKind: PowerId | string;
  done: boolean;
  flashT: number;
}

export interface TempCloud extends PlatformState {
  life: number;
  maxLife?: number;
}

export interface StompWave {
  x: number;
  y: number;
  r: number;
  maxR?: number;
  life: number;
  maxLife: number;
  color?: string;
}

export interface VfxRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface RainbowCoin {
  x: number;
  y: number;
  got: boolean;
  vx?: number;
  vy?: number;
  life?: number;
  hue?: number;
}

export interface RuntimePowerRing {
  x: number;
  y: number;
  kind?: PowerId | string;
  got: boolean;
}

export interface RuntimePowerup {
  x: number;
  y: number;
  kind: PowerId | string;
  got: boolean;
}

export interface RuntimeBopBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  reward: string;
  label?: string;
  powerKind?: PowerId | string;
  used: boolean;
  bumpY: number;
}

export interface RuntimeSpring {
  x: number;
  y: number;
  power?: number;
  launchVx?: number;
  bounceT: number;
  compressT: number;
  isSky?: boolean;
  neutral?: boolean;
  cheeky?: boolean;
}

export interface RuntimeClimbable {
  x: number;
  w?: number;
  topY: number;
  botY: number;
  y0?: number;
  y1?: number;
  kind?: string;
  style?: string;
}

export interface RuntimeChest {
  x: number;
  y: number;
  open: boolean;
}

export interface RuntimePrismSwitch {
  x: number;
  y: number;
  cd: number;
}

export interface RuntimeUpdraft {
  x: number;
  y: number;
  w: number;
  h: number;
  vy?: number;
  label?: string;
  color?: string;
}

export interface RuntimePlate {
  x: number;
  y: number;
  lit: boolean;
  bridge?: PlatformDef;
}

export interface RuntimeBell {
  x: number;
  y: number;
  lit: boolean;
  ringT: number;
}

export interface RuntimePuff {
  x: number;
  y: number;
  vx: number;
  minX: number;
  maxX: number;
  healed: boolean;
  transformT: number;
  birdY: number;
  animT: number;
}

export interface RuntimeOrb {
  x: number;
  y: number;
  got: boolean;
}

export interface RuntimeCoin {
  x: number;
  y: number;
  got: boolean;
  bob: number;
}

export interface RuntimeStar {
  x: number;
  y: number;
  got: boolean;
}

export interface RuntimeCheckpoint {
  x: number;
  y: number;
  lit: boolean;
}

export interface RuntimeNpc {
  x: number;
  y: number;
  name: string;
  role: string;
  happyMsg?: string;
  quietMsg?: string;
  kind?: string;
  msg?: string;
  line?: string;
  spriteKey?: string;
  r?: number;
  c?: number;
}

export interface RuntimeStall {
  x: number;
  y: number;
  kind?: string;
  label?: string;
  sign?: string;
}

export interface SproutedFlower {
  x: number;
  y: number;
  s: number;
  col?: string;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  r: number;
  life: number;
  maxLife: number;
}

export interface Afterimage {
  x: number;
  y: number;
  facing: number;
  alpha: number;
  sx?: number;
  sy?: number;
  mountKind?: string | null;
}

export interface AmbientMote {
  x: number;
  y: number;
  r: number;
  sp: number;
  ph: number;
}

export interface FlagPrankState {
  runsLeft: number;
  maxRuns: number;
  dodgesDone: number;
  x: number;
  y: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  hopT: number;
  cooldown: number;
  wiggleT: number;
  taunt: string;
  tauntT: number;
}

export interface MissionItem {
  x: number;
  y: number;
  got: boolean;
}

export interface MissionState extends WorldMission {
  active: boolean;
  done: boolean;
  got: number;
  total: number;
  items: MissionItem[];
}

export interface PetEventItem {
  x: number;
  y: number;
  got: boolean;
  birdY?: number;
}

export interface PetEventState extends WorldPetEvent {
  archX: number;
  archY: number;
  finishX: number;
  active: boolean;
  done: boolean;
  cd: number;
  timer: number;
  got: number;
  total: number;
  items: PetEventItem[];
  racerX: number;
  wonFirst: boolean;
}

export interface BonusRushState {
  bellX: number;
  bellY: number;
  triggered: boolean;
  active: boolean;
  done: boolean;
  timer: number;
  got: number;
  total: number;
  coins: Array<{ x: number; y: number; got: boolean }>;
}

export interface BonkBlock {
  x: number;
  y: number;
  w: number;
  h: number;
  revealed: boolean;
  bumpY: number;
  cd?: number;
  msg?: string;
}

export interface BadSpring {
  x: number;
  y: number;
  neutral?: boolean;
  cd?: number;
  bounceT: number;
  compressT?: number;
  dir?: number;
  vx?: number;
  vy?: number;
}

export interface GustZone {
  x: number;
  y: number;
  w: number;
  h: number;
  phase: number;
  dir?: number;
  period?: number;
  force?: number;
}

export interface FakeCheckpoint {
  x: number;
  y: number;
  triggered: boolean;
  pranked?: boolean;
  hopT?: number;
  msg?: string;
}

export interface TricksterPack {
  crumble: CrumbleCloud[];
  bonkBlocks: BonkBlock[];
  badSprings: BadSpring[];
  gusts: GustZone[];
  fakeCp: FakeCheckpoint | null;
}

export interface SkyQuestTarget {
  x: number;
  y: number;
  lit: boolean;
  ringT?: number;
}

export interface SkyQuestState {
  type: string;
  title: string;
  icon?: string;
  done: boolean;
  started?: boolean;
  timer?: number;
  maxTime?: number;
  targets?: SkyQuestTarget[];
  carrying?: boolean;
  pickup?: { x: number; y: number };
  basket?: { x: number; y: number };
  crown?: { x: number; y: number };
  bell?: { x: number; y: number; lit?: boolean; ringT?: number };
  starX?: number;
  starY?: number;
  starGot?: boolean;
}

export interface SkyTierPack {
  archetype: string | null;
  questType: string | null;
  style?: string;
  climbables: RuntimeClimbable[];
  skyPlatforms: PlatformDef[];
  skyQuest: SkyQuestState | null;
  skyUpdrafts: RuntimeUpdraft[];
  skyPrism: RuntimePrismSwitch | null;
  skySprings: RuntimeSpring[];
  skyCrumble: CrumbleCloud[];
}

export interface WorldDef {
  id: number;
  name: string;
  shortLabel?: string;
  skyTop: string;
  skyBot: string;
  orbIcon: string;
  orbName: string;
  orbCell: [number, number];
  twistHint?: string;
  misty?: boolean;
  hasPup?: boolean;
  worldW: number;
  act2X?: number;
  act25X?: number;
  act2Plats?: PlatformDef[];
  finishGroundY?: number;
  finishMinX?: number;
  finishMaxX?: number;
  finishLedges?: PlatformDef[];
  finishNodes?: Array<{ x: number; y: number }>;
  trees?: Array<[number, number]>;
  platforms: PlatformDef[];
  bridgeBlocks?: Array<{ x: number; y: number; w: number; h: number; label?: string; type?: string; ribbon?: boolean | string }>;
  shrine: ShrineConfig;
  flag: { x: number; y: number };
  checkpoints: Array<{ x: number; y: number }>;
  bopBlocks: Array<{ x: number; y: number; reward: string; label?: string; powerKind?: PowerId | string }>;
  puffs: Array<{ x: number; y: number; minX: number; maxX: number }>;
  orbs: Array<{ x: number; y: number }>;
  coins: Array<[number, number]>;
  stars: Array<{ x: number; y: number }>;
  npcs: RuntimeNpc[];
  stalls?: RuntimeStall[];
  springs?: Array<{ x: number; y: number; power?: number; launchVx?: number }>;
  finishSprings?: Array<{ x: number; y: number; power?: number; launchVx?: number; bounceT?: number; compressT?: number; neutral?: boolean }>;
  powerups?: Array<{ x: number; y: number; kind: PowerId | string }>;
  powerRings?: Array<{ x: number; y: number; kind?: PowerId | string }>;
  worldClimbables?: RuntimeClimbable[];
  finishClimbables?: RuntimeClimbable[];
  worldZiplines?: Array<{ x0: number; y0: number; x1: number; y1: number }>;
  finishZiplines?: Array<{ x0: number; y0: number; x1: number; y1: number }>;
  worldMounts?: Array<{ x0: number; y0: number; x1: number; y1: number; kind?: string; label?: string; speed?: number; arcH?: number }>;
  worldBoats?: Array<{ x0: number; x1: number; y: number; kind?: string; label?: string; speed?: number }>;
  chests: Array<{ x: number; y: number }>;
  prismSwitches?: Array<{ x: number; y: number }>;
  updrafts?: RuntimeUpdraft[];
  finishUpdrafts?: RuntimeUpdraft[];
  plates?: Array<{ x: number; y: number; bridge?: PlatformDef }>;
  bells?: Array<{ x: number; y: number }>;
  [key: string]: unknown;
}

export interface GameState {
  w: WorldDef;
  time: number;
  camX: number;
  camY: number;
  hearts: number;
  coins: number;
  orbsGot: number;
  starsGot: number;
  puffsHealed: number;
  score: number;
  elapsed: number;
  damageTaken: number;
  bonks: number;
  hintActive: boolean;
  difficulty: DifficultyMode;
  tricks: TricksterPack;
  flagPrank: FlagPrankState;
  sky: SkyTierPack;
  skyStarGot: boolean;
  activePower: ActivePowers;
  roulette: RouletteState | null;
  collectorPet: CollectorPetEntity | null;
  scoutOwl: ScoutOwlEntity | null;
  tempClouds: TempCloud[];
  stompWaves: StompWave[];
  vfxRings: VfxRing[];
  shakeT: number;
  shakeMag: number;
  shrineExitCd: number;
  rainbowCoins: RainbowCoin[];
  stompCd: number;
  toadChain: number;
  toadWindow: number;
  gateBounceCd: number;
  powerRings: RuntimePowerRing[];
  powerups: RuntimePowerup[];
  combo: number;
  shrineSolved: boolean;
  bridgeReveal: number;
  bridgePoppedCount: number;
  mistAlpha: number;
  respawn: { x: number; y: number };
  kai: KaiEntity;
  pup: PupEntity | null;
  platforms: PlatformState[];
  bopBlocks: RuntimeBopBlock[];
  springs: RuntimeSpring[];
  worldClimbables: RuntimeClimbable[];
  ziplines: RuntimeZipline[];
  skyMounts: RuntimeSkyMount[];
  waterBoats: RuntimeWaterBoat[];
  chests: RuntimeChest[];
  phaseBlue: boolean;
  prismSwitches: RuntimePrismSwitch[];
  updrafts: RuntimeUpdraft[];
  plates: RuntimePlate[];
  bells: RuntimeBell[];
  puffs: RuntimePuff[];
  orbsList: RuntimeOrb[];
  coinsList: RuntimeCoin[];
  starsList: RuntimeStar[];
  checkpoints: RuntimeCheckpoint[];
  sproutedFlowers: SproutedFlower[];
  floatingTexts: FloatingText[];
  particles: Particle[];
  afterimages: Afterimage[];
  ambientMotes: AmbientMote[];
  nearNpc: RuntimeNpc | null;
  mission: MissionState;
  petEvent: PetEventState;
  bonusRush: BonusRushState;
  won: boolean;
}

export interface AudioRuntimeSnapshot {
  started: boolean;
  modalOpen: boolean;
  worldIdx: number;
  state: {
    won?: boolean;
    activePower?: ActivePowers;
    kai?: { onMount?: unknown; onBoat?: unknown };
    petEvent?: { active?: boolean; done?: boolean };
    flagPrank?: { dodgesDone?: number; runsLeft?: number };
  } | null;
}
