import type { CrumbleCloud, DifficultyMode, PlatformDef, RuntimeClimbable, RuntimeSpring, RuntimeUpdraft, SkyTierPack, WorldDef } from '../types/game';

export function buildSkyTierPack(w: WorldDef, idx: number, diff: DifficultyMode): SkyTierPack {
    if (diff === 'story') {
      return { archetype: null, questType: null, climbables: [], skyPlatforms: [], skyQuest: null, skyUpdrafts: [], skyPrism: null, skySprings: [], skyCrumble: [] };
    }
    const spicy = diff === 'spicy';
    const ARCHETYPES = [
      { arch: 'ladder_bell',   style: 'wood',    qType: 'bell_relay',    qTitle: 'Sky Bell Relay',      icon: '🔔', zone: 0.28 }, // W1 early-mid
      { arch: 'vine_lantern',  style: 'vine',    qType: 'lantern_light', qTitle: 'Sky-Lantern Light-Up',icon: '🏮', zone: 0.44 }, // W2 mid
      { arch: 'chain_parcel',  style: 'chain',   qType: 'parcel_drop',   qTitle: 'High-Perch Delivery', icon: '📦', zone: 0.36 }, // W3 early-mid
      { arch: 'updraft_hoops', style: 'thermal', qType: 'ring_glide',    qTitle: 'Starlight Ring Glide',icon: '✨', zone: 0.52 }, // W4 late Act 1
      { arch: 'prism_crown',   style: 'crystal', qType: 'prism_puzzle',  qTitle: 'True/False Sky Crown',icon: '👑', zone: 0.24 }, // W5 early
      { arch: 'pulley_bun',    style: 'rope',    qType: 'oven_bell',     qTitle: 'Rooftop Bun Drop',    icon: '🥐', zone: 0.48 }, // W6 mid-late
      { arch: 'ladder_bell',   style: 'wood',    qType: 'bell_relay',    qTitle: 'Twin-Bridge Chimes',  icon: '🔔', zone: 0.34 }, // W7
      { arch: 'vine_lantern',  style: 'rope',    qType: 'lantern_light', qTitle: 'Signal Tower Lamps',  icon: '🏮', zone: 0.22 }, // W8 early tower
      { arch: 'chain_parcel',  style: 'brass',   qType: 'parcel_drop',   qTitle: 'Windmill Sky Mail',   icon: '📦', zone: 0.54 }, // W9 late Act 1
      { arch: 'updraft_hoops', style: 'thermal', qType: 'ring_glide',    qTitle: 'Starlight Thermal Run',icon: '✨', zone: 0.32 }, // W10
      { arch: 'prism_crown',   style: 'crystal', qType: 'prism_puzzle',  qTitle: 'Citadel Sky Crown',   icon: '👑', zone: 0.46 }  // W11
    ];
    const cfg = ARCHETYPES[idx % ARCHETYPES.length];
    // Snap base X onto the solid ground platform closest to this world's distinct zone target (x: 340..1580)
    const groundCands = (w.platforms || []).filter((p) => p.type === 'ground' && p.w >= 110 && p.x >= 260 && p.x <= (w.act2X || 1800) - 180);
    const targetBx = Math.round(360 + cfg.zone * 1250);
    let bestG = groundCands[0] || (w.platforms || []).find((p) => p.type === 'ground');
    for (const g of groundCands) {
      if (!bestG || Math.abs((g.x + g.w / 2) - targetBx) < Math.abs((bestG.x + bestG.w / 2) - targetBx)) bestG = g;
    }
    const bx = bestG ? Math.round(bestG.x + Math.max(36, Math.min(bestG.w - 70, bestG.w * (0.32 + (idx % 3) * 0.16)))) : targetBx;
    const baseBotY = bestG ? bestG.y : 465;

    // Distinct vertical silhouette curves across worlds so sky tiers never look flat/identical
    const SILHOUETTES = [
      [210, 155, 118], // Steep staircase ascent
      [175, 225, 165], // Dipping valley swoop
      [215, 145, 205], // High triumphal arch
      [225, 175, 130], // Gradual cloud climb
      [195, 165, 145, 185], // 4-step wave (prism)
      [180, 145, 190]  // Rooftop peak
    ];
    const sil = SILHOUETTES[idx % SILHOUETTES.length];
    const climbables: RuntimeClimbable[] = [];
    const skyPlatforms: PlatformDef[] = [];
    const skyUpdrafts: RuntimeUpdraft[] = [];
    const skySprings: RuntimeSpring[] = [];
    const skyCrumble: CrumbleCloud[] = [];
    let skyPrism = null;
    let skyQuest = null;

    if (cfg.arch === 'ladder_bell') {
      const [y0, y1, y2] = [sil[0], sil[1], sil[2]];
      climbables.push({ x: bx, topY: y0, botY: baseBotY, w: 34, style: cfg.style });
      skyPlatforms.push(
        { x: bx - 40,  y: y0, w: 140, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 150, y: y1, w: 135, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 345, y: y2, w: 145, h: 22, type: 'sky', style: cfg.style, isSky: true }
      );
      if (spicy) {
        skyCrumble.push({ x: bx + 150, y: y1, w: 135, h: 22, timer: 0, triggered: false, gone: false, regen: 0, isSky: true });
      }
      skyQuest = {
        type: cfg.qType, title: cfg.qTitle, icon: cfg.icon, done: false,
        timer: 0, maxTime: 12, started: false,
        targets: [
          { x: bx + 218, y: y1 - 33, lit: false, ringT: 0 },
          { x: bx + 418, y: y2 - 33, lit: false, ringT: 0 }
        ]
      };
    } else if (cfg.arch === 'vine_lantern') {
      const [y0, y1, y2] = [sil[0], sil[1], sil[2]];
      climbables.push({ x: bx + 10, topY: y0, botY: baseBotY, w: 34, style: cfg.style });
      skyPlatforms.push(
        { x: bx - 30,  y: y0, w: 130, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 145, y: y1, w: 130, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 325, y: y2, w: 140, h: 22, type: 'sky', style: cfg.style, isSky: true }
      );
      if (spicy) {
        skyCrumble.push({ x: bx + 145, y: y1, w: 130, h: 22, timer: 0, triggered: false, gone: false, regen: 0, isSky: true });
      }
      skyQuest = {
        type: cfg.qType, title: cfg.qTitle, icon: cfg.icon, done: false,
        targets: [
          { x: bx + 35,  y: y0 - 34, lit: false },
          { x: bx + 210, y: y1 - 34, lit: false },
          { x: bx + 395, y: y2 - 34, lit: false }
        ]
      };
    } else if (cfg.arch === 'chain_parcel') {
      const [y0, y1, y2] = [sil[0], sil[1], sil[2]];
      climbables.push({ x: bx, topY: y0, botY: baseBotY, w: 34, style: cfg.style });
      skyPlatforms.push(
        { x: bx - 35,  y: y0, w: 140, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 150, y: y1, w: 125, h: 22, type: spicy ? 'moving' : 'sky', style: cfg.style, isSky: true, ax: bx + 140, bx: bx + 210, ay: y1, by: y1 - 18, spd: 1.45 },
        { x: bx + 355, y: y2, w: 145, h: 22, type: 'sky', style: cfg.style, isSky: true }
      );
      skyQuest = {
        type: cfg.qType, title: cfg.qTitle, icon: cfg.icon, done: false,
        carrying: false,
        pickup: { x: bx + 48, y: y0 - 30 },
        basket: { x: bx + 428, y: y2 - 28 }
      };
    } else if (cfg.arch === 'updraft_hoops') {
      const [y0, y1, y2] = [sil[0], sil[1], sil[2]];
      climbables.push({ x: bx - 10, topY: y0, botY: baseBotY, w: 34, style: 'rope' });
      skyUpdrafts.push(
        { x: bx + 115, y: 105, w: 72, h: 350, color: 'rgba(254, 240, 138, 0.52)', label: '▲ THERMAL' },
        { x: bx + 305, y: 100, w: 72, h: 350, color: 'rgba(186, 230, 253, 0.52)', label: '▲ THERMAL' }
      );
      skyPlatforms.push(
        { x: bx - 45,  y: y0, w: 130, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 205, y: y1, w: 105, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 395, y: y2, w: 135, h: 22, type: 'sky', style: cfg.style, isSky: true }
      );
      if (spicy) {
        skySprings.push({ x: bx + 235, y: y1 - 30, bounceT: 0, compressT: 0, cheeky: true });
      }
      skyQuest = {
        type: cfg.qType, title: cfg.qTitle, icon: cfg.icon, done: false,
        targets: [
          { x: bx + 152, y: Math.min(y0, y1) - 18, lit: false },
          { x: bx + 258, y: y1 - 36, lit: false },
          { x: bx + 348, y: y2 - 34, lit: false }
        ]
      };
    } else if (cfg.arch === 'prism_crown') {
      const [y0, y1, y2, y3] = [sil[0], sil[1], sil[2], sil[3] || sil[1]];
      climbables.push({ x: bx, topY: y0, botY: baseBotY, w: 34, style: cfg.style });
      skyPlatforms.push(
        { x: bx - 35,  y: y0, w: 140, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 145, y: y1, w: 115, h: 22, type: 'phase', phase: 'amber', isSky: true },
        { x: bx + 285, y: y2, w: 115, h: 22, type: 'phase', phase: spicy ? 'blue' : 'amber', isSky: true },
        { x: bx + 425, y: y3, w: 135, h: 22, type: 'sky', style: cfg.style, isSky: true }
      );
      skyPrism = { x: bx + 72, y: y0 - 38, cd: 0 };
      skyQuest = {
        type: cfg.qType, title: cfg.qTitle, icon: cfg.icon, done: false,
        crown: { x: bx + 492, y: y3 - 33 }
      };
    } else { // pulley_bun (W6)
      const [y0, y1, y2] = [sil[0], sil[1], sil[2]];
      climbables.push({ x: bx, topY: y0, botY: baseBotY, w: 34, style: cfg.style });
      skyPlatforms.push(
        { x: bx - 35,  y: y0, w: 140, h: 22, type: 'sky', style: cfg.style, isSky: true },
        { x: bx + 150, y: y1, w: 135, h: 22, type: 'awning', isSky: true },
        { x: bx + 335, y: y2, w: 145, h: 22, type: 'sky', style: cfg.style, isSky: true }
      );
      skyQuest = {
        type: cfg.qType, title: cfg.qTitle, icon: cfg.icon, done: false,
        bell: { x: bx + 408, y: y2 - 33, lit: false, ringT: 0 }
      };
    }

    return {
      archetype: cfg.arch, questType: cfg.qType, style: cfg.style,
      climbables, skyPlatforms, skyQuest, skyUpdrafts, skyPrism, skySprings, skyCrumble
    };
  }
