import type { DifficultyMode, TricksterPack } from '../types/game';

export function buildTricksterPack(w: any, idx: number, diff: DifficultyMode): TricksterPack {
    if (diff === 'story') {
      return {
        crumble: [], bonkBlocks: [], badSprings: [], gusts: [], fakeCp: null
      };
    }
    const spicy = diff === 'spicy';
    const ax = w.act2X || 1800;
    const a2 = w.act2Plats || [];
    const floats = a2.filter((p: any) => p.type === 'float' || p.type === 'ribbon' || p.type === 'awning');
    const grounds = a2.filter((p: any) => p.type === 'ground');
    const c1 = floats[0] || { x: ax + 260, y: 395, w: 130 };
    const c2 = floats[floats.length - 1] || { x: ax + 750, y: 385, w: 130 };
    const gMid = grounds[1] || grounds[0] || { x: ax + 500, y: 455, w: 185 };

    const crumble = [
      { x: Math.round(c1.x + (idx % 2) * 14), y: c1.y, w: Math.min(125, c1.w), h: 24, timer: 0, triggered: false, gone: false, regen: 0 }
    ];
    if (c2 !== c1) {
      crumble.push({ x: Math.round(c2.x + 8), y: c2.y, w: Math.min(125, c2.w), h: 24, timer: 0, triggered: false, gone: false, regen: 0 });
    }
    if (spicy) {
      const act1X = 560 + ((idx * 137) % 340);
      const act1Y = 345 + ((idx * 29) % 55);
      crumble.push({ x: act1X, y: act1Y, w: 115, h: 22, timer: 0, triggered: false, gone: false, regen: 0 });
    }
    const bonkBlocks = [
      { x: Math.round(ax + 165 + ((idx * 53) % 110)), y: 268 + ((idx * 23) % 44), w: 42, h: 42, revealed: false, bumpY: 0 },
      { x: 460 + ((idx * 97) % 240), y: 235 + ((idx * 19) % 45), w: 42, h: 42, revealed: false, bumpY: 0 }
    ];
    if (spicy) {
      bonkBlocks.push({ x: Math.round(gMid.x + gMid.w * 0.48), y: gMid.y - 125, w: 42, h: 42, revealed: false, bumpY: 0 });
    }
    // Distinct Mischievous Purple Spring placed safely on Act 2 mid-ground away from spawn/checkpoints
    const badSprings = [
      { x: Math.round(gMid.x + Math.max(24, Math.min(gMid.w - 64, gMid.w * 0.28 + (idx % 3) * 18))), y: gMid.y - 40, bounceT: 0 }
    ];
    // Periodic Gust-Cycle Wind Zone across Act 2 jump (varied width & start per world)
    const gusts = [
      { x: ax + 210 + (idx % 4) * 55, w: 260, y: 115, h: 355, phase: idx * 0.85 }
    ];
    // Fake Decoy Checkpoint in Spicy (or W5+ Trickster) snapped cleanly onto gMid
    const fakeCp = (spicy || idx >= 4)
      ? { x: Math.round(gMid.x + Math.max(36, Math.min(gMid.w - 44, gMid.w * 0.72))), y: gMid.y - 56, triggered: false }
      : null;

    // Clearance guard so bonkBlocks never overlap solid platforms and crumble avoids moving platforms
    for (const bb of bonkBlocks) {
      for (const p of w.platforms) {
        if (bb.x < p.x + p.w && bb.x + bb.w > p.x && bb.y < p.y + p.h && bb.y + bb.h > p.y) bb.y = p.y - 68;
      }
    }
    const cleanCrumble = crumble.filter(cc => !w.platforms.some((p: any) => p.type === 'moving' && Math.abs(cc.y - p.y) < 30 && cc.x < p.x + p.w && cc.x + cc.w > p.x));
    crumble.length = 0; cleanCrumble.forEach(c => crumble.push(c));

    return {
      crumble, bonkBlocks, badSprings, gusts, fakeCp
    };
  }
