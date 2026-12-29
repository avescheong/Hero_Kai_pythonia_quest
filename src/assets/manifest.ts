import type { SpriteRect } from '../types/game';

export const BGM_TRACK_URI = 'assets/audio/Jump_to_the_Cloud_Kingdom.mp3';

export const ASSET_PATHS: readonly string[] = Array.from(
  { length: 63 },
  (_, i) => `assets/img_${String(i).padStart(2, '0')}.webp`
);

export const SKY_PLAT_RECTS: readonly SpriteRect[] = [
  { sx: 25,  sy: 96,  sw: 206, sh: 86 },
  { sx: 281, sy: 102, sw: 206, sh: 85 },
  { sx: 25,  sy: 350, sw: 206, sh: 78 },
  { sx: 281, sy: 350, sw: 206, sh: 69 }
];

export const CLIMB_RECTS: readonly SpriteRect[] = [
  { sx: 81,  sy: 31,  sw: 94,  sh: 199 },
  { sx: 351, sy: 21,  sw: 64,  sh: 219 },
  { sx: 111, sy: 281, sw: 34,  sh: 206 },
  { sx: 341, sy: 283, sw: 85,  sh: 205 }
];

export const EXTRA_RECTS: Record<'rope' | 'thermal' | 'springSquash' | 'skyDragon', SpriteRect> = {
  rope:         { sx: 112, sy: 24,  sw: 32,  sh: 210 },
  thermal:      { sx: 331, sy: 26,  sw: 101, sh: 208 },
  springSquash: { sx: 52,  sy: 342, sw: 152, sh: 112 },
  skyDragon:    { sx: 274, sy: 304, sw: 212, sh: 154 }
};

export const DOUGH_RECTS: Record<'idle' | 'bounce', SpriteRect> = {
  idle:   { sx: 32,  sy: 102, sw: 183, sh: 129 },
  bounce: { sx: 274, sy: 78,  sw: 216, sh: 153 }
};

export const PLATS85_RECTS: Record<'conveyor' | 'phaseBlue' | 'phaseAmber' | 'plate', SpriteRect> = {
  conveyor:   { sx: 25,  sy: 102, sw: 206, sh: 69 },
  phaseBlue:  { sx: 281, sy: 100, sw: 206, sh: 64 },
  phaseAmber: { sx: 25,  sy: 356, sw: 206, sh: 64 },
  plate:      { sx: 281, sy: 356, sw: 206, sh: 69 }
};

export const PROPS85_RECTS: Record<'dragonBoat' | 'zipline' | 'prism' | 'bell', SpriteRect> = {
  dragonBoat: { sx: 14,  sy: 51,  sw: 230, sh: 169 },
  zipline:    { sx: 321, sy: 28,  sw: 125, sh: 202 },
  prism:      { sx: 30,  sy: 287, sw: 196, sh: 195 },
  bell:       { sx: 305, sy: 293, sw: 158, sh: 188 }
};

export const POWER86_RECTS: Record<'ember' | 'capy' | 'pet' | 'starlight', SpriteRect> = {
  ember:     { sx: 19,  sy: 14,  sw: 218, sh: 228 },
  capy:      { sx: 277, sy: 14,  sw: 213, sh: 228 },
  pet:       { sx: 18,  sy: 287, sw: 220, sh: 193 },
  starlight: { sx: 274, sy: 272, sw: 220, sh: 224 }
};

export const POWER90_RECTS: Record<'golem' | 'toadstool' | 'stag' | 'owl', SpriteRect> = {
  golem:     { sx: 28,  sy: 14,  sw: 199, sh: 228 },
  toadstool: { sx: 288, sy: 14,  sw: 192, sh: 228 },
  stag:      { sx: 29,  sy: 270, sw: 198, sh: 228 },
  owl:       { sx: 272, sy: 291, sw: 224, sh: 186 }
};

export const KAI_IDLE_FRAMES   = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15] as const;
export const KAI_CHEER_FRAMES  = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
export const KAI_BONK_FRAMES   = [10, 11, 12, 13, 14, 15] as const;
export const KAI_CLIMB_FRAMES  = [2, 3, 6, 7] as const;
export const KAI_LAND_FRAMES   = [12, 14, 15] as const;
export const PUP_RUN_FRAMES    = [0, 1, 2, 3, 6, 7] as const;
export const PUP_IDLE_FRAMES   = [8, 8, 9, 10, 11, 8, 12, 15] as const;
export const PUP_WIN_FRAMES    = [12, 13, 14, 15, 1, 2] as const;
export const EMBER_FLY_FRAMES  = [12, 13, 14, 15, 14, 13] as const;
export const CAPY_RUN_FRAMES   = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
export const OTTER_SWIM_FRAMES = [10, 11, 12, 13, 14, 15, 14, 13, 12, 11] as const;

export function damp(cur: number, target: number, rate: number, dt: number): number {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
}

function loadImg(p: string): HTMLImageElement {
  const i = new Image();
  i.src = p;
  return i;
}

export function createAssetManifest() {
  const kaiImg         = loadImg('assets/img_00.webp');
  const puffImg        = loadImg('assets/img_01.webp');
  const propsImg       = loadImg('assets/img_02.webp');
  const stringImg      = loadImg('assets/img_03.webp');

  const bgImgs: Record<number, HTMLImageElement> = {
    0:  loadImg('assets/img_04.webp'),
    1:  loadImg('assets/img_05.webp'),
    2:  loadImg('assets/img_06.webp'),
    3:  loadImg('assets/img_07.webp'),
    4:  loadImg('assets/img_08.webp'),
    5:  loadImg('assets/img_09.webp'),
    6:  loadImg('assets/img_10.webp'),
    7:  loadImg('assets/img_11.webp'),
    8:  loadImg('assets/img_12.webp'),
    9:  loadImg('assets/img_13.webp'),
    10: loadImg('assets/img_14.webp')
  };

  const npcSprites: Record<string, HTMLImageElement> = {
    baker:      loadImg('assets/img_15.webp'),
    girl:       loadImg('assets/img_16.webp'),
    looma:      loadImg('assets/img_17.webp'),
    blacksmith: loadImg('assets/img_18.webp'),
    spirit:     loadImg('assets/img_19.webp'),
    bugking:    loadImg('assets/img_20.webp'),
    mantis:     loadImg('assets/img_21.webp'),
    crystal:    loadImg('assets/img_22.webp'),
    pastry:     loadImg('assets/img_23.webp'),
    guardian:   loadImg('assets/img_24.webp'),
    lantern:    loadImg('assets/img_25.webp'),
    artisan:    loadImg('assets/img_26.webp'),
    caravan:    loadImg('assets/img_27.webp')
  };

  return {
    kaiImg, puffImg, propsImg, stringImg, bgImgs, npcSprites,
    tileGrassW1:       loadImg('assets/img_28.webp'),
    tileMossW2:        loadImg('assets/img_29.webp'),
    tileStoneBrick:    loadImg('assets/img_30.webp'),
    tileCitadel:       loadImg('assets/img_31.webp'),
    tileWoodPlank:     loadImg('assets/img_32.webp'),
    tileFloatIsl:      loadImg('assets/img_33.webp'),
    propStall:         loadImg('assets/img_34.webp'),
    propForge:         loadImg('assets/img_35.webp'),
    propCrystal:       loadImg('assets/img_36.webp'),
    propTreeW1:        loadImg('assets/img_37.webp'),
    propTreeW2:        loadImg('assets/img_38.webp'),
    propFlagCp:        loadImg('assets/img_39.webp'),
    propFlagGoal:      loadImg('assets/img_40.webp'),
    propSpring:        loadImg('assets/img_41.webp'),
    propChestClosed:   loadImg('assets/img_42.webp'),
    propChestOpen:     loadImg('assets/img_43.webp'),
    hatsImg:           loadImg('assets/img_44.webp'),
    skyPlatsImg:       loadImg('assets/img_45.webp'),
    climbablesImg:     loadImg('assets/img_46.webp'),
    tricksterPropsImg: loadImg('assets/img_47.webp'),
    extrasImg:         loadImg('assets/img_48.webp'),
    doughImg:          loadImg('assets/img_49.webp'),
    dragonBoatImg:     loadImg('assets/img_50.webp'),
    plats85Img:        loadImg('assets/img_51.webp'),
    props85Img:        loadImg('assets/img_52.webp'),
    power86Img:        loadImg('assets/img_53.webp'),
    power90Img:        loadImg('assets/img_54.webp'),
    kaiIdleImg:        loadImg('assets/img_55.webp'),
    kaiWalkImg:        loadImg('assets/img_56.webp'),
    kaiSprintImg:      loadImg('assets/img_57.webp'),
    kaiJumpImg:        loadImg('assets/img_58.webp'),
    kaiReactImg:       loadImg('assets/img_59.webp'),
    pupChibiImg:       loadImg('assets/img_60.webp'),
    mountsAnimImg:     loadImg('assets/img_61.webp'),
    capyOtterAnimImg:  loadImg('assets/img_62.webp')
  };
}
