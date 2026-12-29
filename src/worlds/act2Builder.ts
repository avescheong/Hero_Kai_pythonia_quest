import type { PlatformDef, WorldDef } from '../types/game';

export const POWER_CYCLE = ['feather', 'magnet', 'shield'] as const;
export const SURPRISE_CYCLE = ['ember', 'capy', 'golem', 'toadstool', 'stag', 'pet', 'owl', 'starlight'] as const;
export function buildAct2Layout(idx: number, sx: number): PlatformDef[] {
    // Every world gets its own distinct vertical/horizontal platforming rhythm (100% jump-verified: step <= 85px, gap <= 130px)
    switch (idx) {
      case 0: // W1 Village: Ascending sunlit bakery terraces
        return [
          { x: sx + 35,  y: 465, w: 175, h: 120, type: 'ground' },
          { x: sx + 255, y: 410, w: 145, h: 26,  type: 'awning' },
          { x: sx + 435, y: 345, w: 145, h: 26,  type: 'brick' },
          { x: sx + 615, y: 285, w: 145, h: 24,  type: 'float' },
          { x: sx + 555, y: 460, w: 195, h: 120, type: 'ground' },
          { x: sx + 790, y: 390, w: 140, h: 26,  type: 'awning' }
        ];
      case 1: // W2 Loom: High-canopy vs low-valley split ribbon run
        return [
          { x: sx + 30,  y: 460, w: 185, h: 120, type: 'ground' },
          { x: sx + 265, y: 390, w: 135, h: 24,  type: 'ribbon' },
          { x: sx + 430, y: 320, w: 145, h: 24,  type: 'ribbon' },
          { x: sx + 610, y: 265, w: 165, h: 24,  type: 'ribbon' },
          { x: sx + 480, y: 455, w: 225, h: 120, type: 'ground' },
          { x: sx + 765, y: 380, w: 155, h: 24,  type: 'ribbon' }
        ];
      case 2: // W3 Forge: Moving anvil relay + high gear perch
        return [
          { x: sx + 35,  y: 455, w: 165, h: 120, type: 'ground' },
          { x: sx + 245, y: 395, w: 115, h: 24,  type: 'moving', ax: sx + 235, bx: sx + 365, ay: 395, by: 395, spd: 1.45 },
          { x: sx + 495, y: 445, w: 175, h: 120, type: 'ground' },
          { x: sx + 520, y: 315, w: 135, h: 26,  type: 'brick' },
          { x: sx + 710, y: 385, w: 115, h: 24,  type: 'moving', ax: sx + 700, bx: sx + 810, ay: 405, by: 335, spd: 1.6 }
        ];
      case 3: // W4 Grove: Undulating starlight wave hops
        return [
          { x: sx + 35,  y: 455, w: 165, h: 120, type: 'ground' },
          { x: sx + 245, y: 380, w: 130, h: 24,  type: 'float' },
          { x: sx + 410, y: 305, w: 135, h: 24,  type: 'float' },
          { x: sx + 580, y: 375, w: 135, h: 24,  type: 'float' },
          { x: sx + 515, y: 465, w: 175, h: 120, type: 'ground' },
          { x: sx + 755, y: 330, w: 150, h: 24,  type: 'float' }
        ];
      case 4: // W5 Crystal: Twin-peak crystal switchback
        return [
          { x: sx + 40,  y: 460, w: 170, h: 120, type: 'ground' },
          { x: sx + 245, y: 385, w: 135, h: 24,  type: 'float' },
          { x: sx + 415, y: 310, w: 130, h: 24,  type: 'float' },
          { x: sx + 570, y: 248, w: 145, h: 24,  type: 'float' },
          { x: sx + 540, y: 455, w: 185, h: 120, type: 'ground' },
          { x: sx + 765, y: 365, w: 150, h: 24,  type: 'float' }
        ];
      case 5: // W6 Bakery: Double-decker cantilevered awning balconies
        return [
          { x: sx + 30,  y: 460, w: 220, h: 120, type: 'ground' },
          { x: sx + 185, y: 375, w: 145, h: 26,  type: 'awning' },
          { x: sx + 365, y: 300, w: 165, h: 26,  type: 'awning' },
          { x: sx + 465, y: 455, w: 235, h: 120, type: 'ground' },
          { x: sx + 580, y: 355, w: 145, h: 26,  type: 'awning' },
          { x: sx + 765, y: 415, w: 155, h: 24,  type: 'float' }
        ];
      case 6: // W7 Bridges: Elevated aqueduct viaduct + low river underpass
        return [
          { x: sx + 35,  y: 460, w: 175, h: 120, type: 'ground' },
          { x: sx + 250, y: 395, w: 130, h: 24,  type: 'brick' },
          { x: sx + 410, y: 325, w: 265, h: 26,  type: 'brick' },
          { x: sx + 455, y: 465, w: 220, h: 120, type: 'ground' },
          { x: sx + 735, y: 385, w: 175, h: 24,  type: 'float' }
        ];
      case 7: // W8 Tower: Vertical signal-tower climb & sweeping glide-down
        return [
          { x: sx + 35,  y: 460, w: 175, h: 120, type: 'ground' },
          { x: sx + 220, y: 385, w: 125, h: 24,  type: 'brick' },
          { x: sx + 360, y: 310, w: 130, h: 24,  type: 'brick' },
          { x: sx + 510, y: 245, w: 150, h: 24,  type: 'float' },
          { x: sx + 530, y: 455, w: 175, h: 120, type: 'ground' },
          { x: sx + 735, y: 345, w: 165, h: 24,  type: 'float' }
        ];
      case 8: // W9 Windmills: Pendulum wind-bridge crossing
        return [
          { x: sx + 35,  y: 455, w: 165, h: 120, type: 'ground' },
          { x: sx + 245, y: 390, w: 115, h: 24,  type: 'moving', ax: sx + 235, bx: sx + 355, ay: 390, by: 345, spd: 1.55 },
          { x: sx + 485, y: 430, w: 175, h: 140, type: 'ground' },
          { x: sx + 520, y: 300, w: 130, h: 24,  type: 'float' },
          { x: sx + 705, y: 365, w: 120, h: 24,  type: 'moving', ax: sx + 695, bx: sx + 810, ay: 335, by: 410, spd: 1.65 }
        ];
      case 9: // W10 Depot: Staggered floating sky archipelago
        return [
          { x: sx + 35,  y: 455, w: 165, h: 120, type: 'ground' },
          { x: sx + 240, y: 395, w: 125, h: 24,  type: 'float' },
          { x: sx + 395, y: 325, w: 125, h: 24,  type: 'float' },
          { x: sx + 550, y: 265, w: 135, h: 24,  type: 'float' },
          { x: sx + 525, y: 455, w: 175, h: 120, type: 'ground' },
          { x: sx + 735, y: 340, w: 170, h: 24,  type: 'float' }
        ];
      default: // W11 Bug King Citadel: Grand dual-lane royal gauntlet
        return [
          { x: sx + 35,  y: 460, w: 175, h: 120, type: 'ground' },
          { x: sx + 250, y: 390, w: 120, h: 24,  type: 'moving', ax: sx + 240, bx: sx + 355, ay: 390, by: 390, spd: 1.7 },
          { x: sx + 485, y: 450, w: 195, h: 120, type: 'ground' },
          { x: sx + 495, y: 310, w: 165, h: 24,  type: 'brick' },
          { x: sx + 725, y: 365, w: 175, h: 24,  type: 'float' }
        ];
    }
  }

export function extendWorldsWithAct2(worlds: WorldDef[]): void {
  worlds.forEach((w: any, idx: number) => {
    const splitX = w.shrine.x - 180;
    const ACT25_EXTRA = 1350;
    const SHIFT = 950 + ACT25_EXTRA; // v9.0: 3-Act Explorer Worlds (~5,500px)!
    const FINISH_EXTRA = 460; // Roomy finish playground for the 3-dodge Runaway Goal Flag!
    w.worldW += SHIFT + FINISH_EXTRA;
    w.parGold = 85;
    w.parSilver = 125;
    w.act2X = splitX;
    w.act25X = splitX + 970;
    const newPlats = [];
    for (const p of w.platforms) {
      if (p.cx != null) {
        if (p.cx >= splitX) p.cx += SHIFT;
        if (p.x >= splitX) p.x += SHIFT;
        newPlats.push(p);
      } else if (p.x >= splitX) {
        p.x += SHIFT;
        if (p.minX != null) p.minX += SHIFT;
        if (p.maxX != null) p.maxX += SHIFT;
        if (p.ax != null) p.ax += SHIFT;
        if (p.bx != null) p.bx += SHIFT;
        newPlats.push(p);
      } else if (p.x + p.w > splitX) {
        const rightW = (p.x + p.w) - splitX;
        p.w = Math.max(150, splitX - p.x - 12);
        newPlats.push(p);
        newPlats.push({ ...p, x: splitX + SHIFT - 12, w: Math.max(150, rightW + 12) });
      } else {
        newPlats.push(p);
      }
    }
    const act2Plats = buildAct2Layout(idx, splitX);
    w.act2Plats = act2Plats;
    newPlats.push(...act2Plats);

    // v9.0 Act 2.5 Power Playground & Pet Event Meadow (100% jump-verified, gap <= 115px)
    const px = w.act25X;
    const skyStyle = idx % 4 === 1 ? 'vine' : (idx % 4 === 2 ? 'brass' : (idx % 4 === 3 ? 'crystal' : 'wood'));
    const pgPlats = [
      { x: px, y: 455, w: 235, h: 130, type: 'ground' },
      idx % 3 === 1
        ? { x: px + 285, y: 405, w: 145, h: 26, type: 'dough' }
        : { x: px + 285, y: 405, w: 145, h: 24, type: 'float' },
      { x: px + 475, y: 365, w: 145, h: 24, type: 'float' },
      idx % 3 === 2
        ? { x: px + 650, y: 385, w: 130, h: 24, type: 'moving', ax: px + 640, bx: px + 760, ay: 385, by: 315, spd: 1.45 }
        : { x: px + 665, y: 395, w: 145, h: 24, type: 'awning' },
      { x: px + 855, y: 355, w: 145, h: 24, type: 'float' },
      { x: px + 1095, y: 445, w: 195, h: 140, type: 'ground' },
      // High Secret Sky-Vault ledge with Treasure Chest
      { x: px + 610, y: 170, w: 175, h: 22, type: 'sky', style: skyStyle, isSky: true }
    ];
    w.act25Plats = pgPlats;
    newPlats.push(...pgPlats);
    w.chests = w.chests || [];
    w.powerRings = [
      { x: px + 375, y: 305 },
      { x: px + 685, y: 225 },
      { x: px + 960, y: 295 }
    ];

    // v8.5: 11 BESPOKE FINISH ARENAS (Zero Repeated Flag Layouts!) + Validated Reachable Dodge Nodes
    const lastGround = newPlats.filter(p => p.type === 'ground').reduce((best, p) => (!best || p.x > best.x) ? p : best, null);
    w.finishLedges = [];
    w.finishClimbables = [];
    w.finishSprings = [];
    w.finishUpdrafts = [];
    w.finishZiplines = [];
    w.finishNodes = [];
    w.worldClimbables = [];
    w.worldZiplines = [];
    w.worldMounts = [];
    w.worldBoats = [];
    if (lastGround) {
      lastGround.w += FINISH_EXTRA;
      const gy = lastGround.y;
      const fx = w.flag.x + SHIFT;
      const maxX = Math.min(w.worldW - 65, lastGround.x + lastGround.w - 58);
      w.finishGroundY = gy;
      w.finishMinX = fx + 65;
      w.finishMaxX = maxX;
      const addLedge = (p: any) => { p.isFinishLedge = true; w.finishLedges.push(p); newPlats.push(p); w.finishNodes.push({ x: Math.round(p.x + p.w * 0.5), y: p.y - 82 }); };
      switch (idx) {
        case 0: // W1 Village: Bakery Awning Staircase (3 staggered red/gold awnings)
          addLedge({ x: fx + 95,  y: gy - 78,  w: 118, h: 24, type: 'awning' });
          addLedge({ x: fx + 235, y: gy - 148, w: 122, h: 24, type: 'awning' });
          addLedge({ x: fx + 365, y: gy - 82,  w: 118, h: 24, type: 'awning' });
          break;
        case 1: // W2 Loom: Canopy Treehouse (tall mossy vine climb + high ribbon deck)
          w.finishClimbables.push({ x: fx + 150, topY: gy - 175, botY: gy, w: 34, style: 'vine' });
          addLedge({ x: fx + 115, y: gy - 175, w: 155, h: 22, type: 'ribbon' });
          addLedge({ x: fx + 310, y: gy - 120, w: 145, h: 22, type: 'ribbon' });
          break;
        case 2: // W3 Forge: Moving-Anvil Duel Deck (horizontal + vertical moving forge pads)
          addLedge({ x: fx + 100, y: gy - 82,  w: 115, h: 24, type: 'moving', ax: fx + 90, bx: fx + 205, ay: gy - 82, by: gy - 82, spd: 1.4 });
          addLedge({ x: fx + 290, y: gy - 148, w: 145, h: 24, type: 'brick' });
          break;
        case 3: // W4 Grove: Thermal Updraft Pillars (twin glowing thermals + high starlight perches)
          w.finishUpdrafts.push(
            { x: fx + 125, y: gy - 210, w: 68, h: 210, color: 'rgba(254, 240, 138, 0.45)', label: '▲ THERMAL' },
            { x: fx + 315, y: gy - 210, w: 68, h: 210, color: 'rgba(186, 230, 253, 0.45)', label: '▲ THERMAL' }
          );
          addLedge({ x: fx + 185, y: gy - 165, w: 125, h: 22, type: 'float' });
          addLedge({ x: fx + 375, y: gy - 135, w: 120, h: 22, type: 'float' });
          break;
        case 4: // W5 Crystal: Crystal Pyramid (3-tier stepped pyramid)
          addLedge({ x: fx + 90,  y: gy - 76,  w: 115, h: 22, type: 'float' });
          addLedge({ x: fx + 215, y: gy - 150, w: 140, h: 22, type: 'float' });
          addLedge({ x: fx + 365, y: gy - 76,  w: 115, h: 22, type: 'float' });
          break;
        case 5: // W6 Bakery: Trampoline Bounce Court (2 vertical springs + high balconies)
          w.finishSprings.push({ x: fx + 135, y: gy - 40, bounceT: 0, compressT: 0, neutral: true, launchVx: 0 });
          w.finishSprings.push({ x: fx + 325, y: gy - 40, bounceT: 0, compressT: 0, neutral: true, launchVx: 0 });
          addLedge({ x: fx + 165, y: gy - 165, w: 135, h: 24, type: 'awning' });
          addLedge({ x: fx + 345, y: gy - 165, w: 135, h: 24, type: 'awning' });
          break;
        case 6: // W7 Bridges: Split Twin-Towers linked by a high stone viaduct
          addLedge({ x: fx + 95,  y: gy - 82,  w: 110, h: 24, type: 'brick' });
          addLedge({ x: fx + 185, y: gy - 160, w: 205, h: 24, type: 'brick' });
          addLedge({ x: fx + 375, y: gy - 82,  w: 110, h: 24, type: 'brick' });
          break;
        case 7: // W8 Tower: Signal Spire Ascent (vertical braided rope climb + spiral lookout)
          w.finishClimbables.push({ x: fx + 245, topY: gy - 205, botY: gy, w: 34, style: 'rope' });
          addLedge({ x: fx + 115, y: gy - 105, w: 120, h: 22, type: 'brick' });
          addLedge({ x: fx + 205, y: gy - 205, w: 140, h: 22, type: 'float' });
          addLedge({ x: fx + 345, y: gy - 125, w: 125, h: 22, type: 'brick' });
          break;
        case 8: // W9 Windmills: Windmill Carousel (2 gliding wind-pads)
          addLedge({ x: fx + 110, y: gy - 86,  w: 120, h: 22, type: 'moving', ax: fx + 100, bx: fx + 215, ay: gy - 86, by: gy - 145, spd: 1.5 });
          addLedge({ x: fx + 310, y: gy - 135, w: 120, h: 22, type: 'moving', ax: fx + 295, bx: fx + 390, ay: gy - 145, by: gy - 82, spd: 1.5 });
          break;
        case 9: // W10 Depot: Sky-Depot Zipline Deck (climb + zipline across elevated crate perches)
          w.finishClimbables.push({ x: fx + 110, topY: gy - 160, botY: gy, w: 34, style: 'chain' });
          addLedge({ x: fx + 85,  y: gy - 160, w: 125, h: 22, type: 'float' });
          w.finishZiplines.push({ x0: fx + 195, y0: gy - 195, x1: fx + 385, y1: gy - 135 });
          addLedge({ x: fx + 355, y: gy - 110, w: 135, h: 22, type: 'float' });
          break;
        default: // W11 Bug King: Royal Crown Colosseum (tiered crystal arena + central spring + crown dais)
          w.finishSprings.push({ x: fx + 245, y: gy - 40, bounceT: 0, compressT: 0, neutral: true, launchVx: 0 });
          addLedge({ x: fx + 95,  y: gy - 84,  w: 118, h: 22, type: 'float' });
          addLedge({ x: fx + 210, y: gy - 185, w: 145, h: 22, type: 'float' });
          addLedge({ x: fx + 365, y: gy - 84,  w: 118, h: 22, type: 'float' });
          break;
      }
      // Also add 3 ground runway dodge nodes
      w.finishNodes.push(
        { x: Math.min(maxX, fx + 165), y: gy - 82 },
        { x: Math.min(maxX, fx + 310), y: gy - 82 },
        { x: maxX,                     y: gy - 82 }
      );
    }

    // v8.5: Per-World Mid-Level Surprise Set-Pieces (Available in ALL modes: Dragon Rides, Ziplines, Tall Climbs, Bounce Chains!)
    const a2Start = splitX + 45;
    if (idx === 3 || idx === 7 || idx === 10) {
      // Rideable Golden Cloud-Dragon Kite! (Vol. 1 Canon-Safe Magical Wind-Dragon — Vol. 1 Canon!)
      const mStartX = idx === 3 ? 640 : (idx === 7 ? a2Start + 485 : a2Start + 100);
      const mStartY = idx === 3 ? 285 : (idx === 7 ? 175 : 275);
      const mEndX   = mStartX + (idx === 10 ? 720 : 620);
      const mEndY   = idx === 7 ? 265 : 225;
      w.worldMounts.push({ x0: mStartX, y0: mStartY, x1: mEndX, y1: mEndY, arcH: 135, speed: 0.24 });
      // Add scenic sky coin arc along the Cloud-Dragon flight path!
      for (let ci = 1; ci <= 6; ci++) {
        const ct = ci / 7;
        const cx = Math.round(mStartX + (mEndX - mStartX) * ct);
        const cy = Math.round(mStartY + (mEndY - mStartY) * ct - Math.sin(ct * Math.PI) * 135 - 12);
        w.coins.push([cx, cy]);
      }
    }
    if (idx === 2 || idx === 6 || idx === 9) {
      // Aerial Pulley Zipline across a wide mid-level chasm!
      const zX0 = a2Start + 150;
      const zY0 = 265;
      const zX1 = a2Start + 650;
      const zY1 = 315;
      w.worldZiplines.push({ x0: zX0, y0: zY0, x1: zX1, y1: zY1 });
      w.worldClimbables.push({ x: a2Start + 105, topY: 290, botY: 460, w: 34, style: idx === 2 ? 'chain' : 'rope' });
      newPlats.push({ x: a2Start + 70, y: 290, w: 105, h: 22, type: 'sky', style: idx === 2 ? 'chain' : 'wood', isSky: true });
    }
    if (idx === 1 || idx === 4 || idx === 7) {
      // Tall Multi-Tier Climbable Spire (uses unlocked camY vertical scrolling in ALL modes!)
      const cX = idx === 1 ? 1060 : (idx === 4 ? a2Start + 560 : a2Start + 425);
      const cStyle = idx === 1 ? 'vine' : (idx === 4 ? 'crystal' : 'rope');
      w.worldClimbables.push({ x: cX, topY: 75, botY: 455, w: 34, style: cStyle });
      newPlats.push(
        { x: cX - 45, y: 245, w: 125, h: 22, type: 'sky', style: cStyle, isSky: true },
        { x: cX - 35, y: 75,  w: 145, h: 22, type: 'sky', style: cStyle, isSky: true }
      );
      w.coins.push([cX + 18, 42], [cX + 55, 42], [cX + 92, 42]);
    }
    if (idx === 1 || idx === 6) {
      // v8.5 Floating River Golden Dragon Boat Ride! (W2 Loom Forest & W7 Twin Bridges waterways)
      const bX0 = idx === 1 ? 520 : (splitX + 200);
      const bX1 = bX0 + (idx === 1 ? 450 : 510);
      const bY  = idx === 1 ? 468 : 472;
      w.worldBoats.push({ x0: bX0, x1: bX1, y: bY, speed: 0.28 });
      for (let ci = 1; ci <= 5; ci++) {
        const ct = ci / 6;
        w.coins.push([Math.round(bX0 + (bX1 - bX0) * ct), bY - 62 - Math.sin(ct * Math.PI) * 32]);
      }
    }
    if (idx === 0 || idx === 5) {
      // Sunlit Rooftop Spring Bounce Chain (vertical launchVx: 0)
      w.finishSprings.push({ x: a2Start + 125, y: 425, bounceT: 0, compressT: 0, neutral: true, launchVx: 0 });
    }

    w.platforms = newPlats;
    const shiftArr = (arr: any[], fn?: (o: any) => void) => (arr || []).forEach(o => { if (o.x >= splitX) { o.x += SHIFT; if (fn) fn(o); } });
    shiftArr(w.bopBlocks);
    shiftArr(w.springs);
    shiftArr(w.chests);
    shiftArr(w.prismSwitches);
    shiftArr(w.updrafts);
    shiftArr(w.plates, (pl: any) => { if (pl.bridge) pl.bridge.x += SHIFT; });
    shiftArr(w.bells);
    shiftArr(w.puffs, (pf: any) => { pf.minX += SHIFT; pf.maxX += SHIFT; });
    shiftArr(w.orbs);
    shiftArr(w.stars);
    shiftArr(w.checkpoints);
    shiftArr(w.stalls);
    shiftArr(w.trees);
    shiftArr(w.npcs);
    (w.coins || []).forEach((c: any) => { if (c[0] >= splitX) c[0] += SHIFT; });
    w.shrine.x += SHIFT;
    (w.bridgeBlocks || []).forEach((b: any) => { b.x += SHIFT; });
    w.flag.x += SHIFT;
    w.chests.push({ x: px + 675, y: 128 });

    // Anchor Act 2 checkpoint, bopBlock, spring, puff, powerups, and coins dynamically to this world's Act 2 platforms!
    const gStart = act2Plats.find((p: any) => p.type === 'ground') || act2Plats[0];
    const gMid   = act2Plats.filter((p: any) => p.type === 'ground')[1] || gStart;
    const highP  = act2Plats.reduce((best: any, p: any) => (p.type !== 'ground' && p.type !== 'moving' && (!best || p.y < best.y)) ? p : best, null) || act2Plats[1];
    const exitP  = act2Plats[act2Plats.length - 1];

    // v8.6 Early Act 1 Surprise Roulette bop-block so every world lets Kai spin right away!
    const g0 = w.platforms.find((p: any) => p.type === 'ground' && p.x < 400) || w.platforms[0];
    let rx0 = Math.min(350, Math.round(g0.x + Math.max(180, g0.w * 0.62)));
    const ry0 = g0.y - 112;
    let tries = 0;
    const hitsPlat = (bx: number, by: number) => w.platforms.some((p: any) => p.type !== 'ground' && bx < p.x + p.w + 4 && bx + 42 > p.x - 4 && by < p.y + (p.h || 26) + 4 && by + 42 > p.y - 4);
    while (tries < 8 && (w.bopBlocks.some((b: any) => Math.abs(b.x - rx0) < 50 && Math.abs(b.y - ry0) < 52) || hitsPlat(rx0, ry0))) {
      rx0 += 56; tries++;
    }
    w.bopBlocks.push({ x: rx0, y: ry0, reward: 'surprise', label: '★' });

    const SHOWCASE_POWERS = ['ember', 'capy', 'golem', 'toadstool', 'stag', 'pet', 'owl', 'starlight', 'stag', 'owl', 'ember'];
    w.checkpoints.push({ x: Math.round(gStart.x + gStart.w * 0.55), y: gStart.y - 56 });
    w.checkpoints.push({ x: px + 55, y: 399 });
    const sKind1 = SHOWCASE_POWERS[idx % SHOWCASE_POWERS.length];
    const sKind2 = SURPRISE_CYCLE[(idx + 3) % SURPRISE_CYCLE.length];
    const sKind3 = SHOWCASE_POWERS[(idx + 4) % SHOWCASE_POWERS.length];
    let rx2 = Math.round(gStart.x + 52);
    const ry2 = gStart.y - 110;
    let t2 = 0;
    while (t2 < 6 && hitsPlat(rx2, ry2)) { rx2 += 56; t2++; }
    w.bopBlocks.push({ x: rx2, y: ry2, reward: 'surprise', label: '★' });
    w.springs = w.springs || [];
    w.springs.push({ x: Math.round(gMid.x + gMid.w - 42), y: gMid.y - 40 });
    w.puffs.push({ x: Math.round(gMid.x + gMid.w * 0.45), y: gMid.y - 50, minX: gMid.x + 16, maxX: gMid.x + gMid.w - 58 });
    w.puffs.push({ x: px + 540, y: 315, minX: px + 485, maxX: px + 590 });
    w.powerups = [
      { x: 540, y: 315, kind: sKind1 },
      { x: Math.round(highP.x + highP.w * 0.5), y: highP.y - 54, kind: sKind2 },
      { x: px + 115, y: 390, kind: sKind3 } // Guaranteed Power Pedestal at Act 2.5 Playground!
    ];
    for (let ci = 0; ci < 5; ci++) {
      w.coins.push([px + 625 + ci * 35, 130 - Math.sin((ci / 4) * Math.PI) * 26]);
    }
    for (let ci = 0; ci < 5; ci++) {
      w.coins.push([Math.round(highP.x + 12 + ci * Math.max(22, (highP.w - 24) / 4)), highP.y - 36 - Math.sin((ci / 4) * Math.PI) * 24]);
    }
    w.coins.push([Math.round(exitP.x + 30), exitP.y - 40], [Math.round(exitP.x + exitP.w * 0.5), exitP.y - 46], [Math.round(exitP.x + exitP.w - 30), exitP.y - 40]);

    // Auto-audit & snap all checkpoints flush onto their supporting platform top (base = cp.y + 58)
    w.checkpoints.forEach((cp: any) => {
      const sup = w.platforms.find((p: any) => p.type !== 'phase' && cp.x >= p.x + 8 && cp.x <= p.x + p.w - 8);
      if (sup) cp.y = sup.y - 56;
    });
    // Ensure Power-Up orbs never overlap a solid platform or bopBlock
    w.powerups.forEach((pu: any) => {
      for (const b of w.bopBlocks) {
        if (Math.abs(pu.x - (b.x + 21)) < 44 && Math.abs(pu.y - (b.y + 21)) < 44) pu.y = b.y - 52;
      }
      for (const p of w.platforms) {
        if (pu.x >= p.x - 16 && pu.x <= p.x + p.w + 16 && pu.y >= p.y - 24 && pu.y <= p.y + p.h + 16) pu.y = p.y - 54;
      }
    });
  });
}

