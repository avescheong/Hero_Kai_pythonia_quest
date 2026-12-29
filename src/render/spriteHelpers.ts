import {
  SKY_PLAT_RECTS, CLIMB_RECTS, EXTRA_RECTS, DOUGH_RECTS,
  PLATS85_RECTS, PROPS85_RECTS, POWER86_RECTS, POWER90_RECTS,
  KAI_IDLE_FRAMES, KAI_CHEER_FRAMES, KAI_BONK_FRAMES, KAI_CLIMB_FRAMES, KAI_LAND_FRAMES,
  PUP_RUN_FRAMES, PUP_IDLE_FRAMES, PUP_WIN_FRAMES, EMBER_FLY_FRAMES, CAPY_RUN_FRAMES, OTTER_SWIM_FRAMES
} from '../assets/manifest';
import { HAT_SPECS } from '../save/kai2Codec';
import { SURPRISE_META, TRICK_RECTS } from '../entities/powerDeck';
import { findGroundShadow, computeToadstoolSpring } from './animJuice';
import type { GameRuntime } from '../engine/runtime';
import type { BadSpring, CrumbleCloud, PlatformState, PupEntity, RuntimeClimbable, RuntimeNpc, RuntimeSpring, RuntimeStall, SpriteRect } from '../types/game';

export function createSpriteHelpers(rt: GameRuntime) {
  const { ctx, canvas } = rt;
  const {
    kaiImg, puffImg, propsImg, stringImg, bgImgs, npcSprites,
    tileGrassW1, tileMossW2, tileStoneBrick, tileCitadel, tileWoodPlank, tileFloatIsl,
    propStall, propForge, propCrystal, propTreeW1, propTreeW2, propFlagCp, propFlagGoal,
    propSpring, propChestClosed, propChestOpen, hatsImg,
    skyPlatsImg, climbablesImg, tricksterPropsImg, extrasImg, doughImg, dragonBoatImg,
    plats85Img, props85Img, power86Img, power90Img,
    kaiIdleImg, kaiWalkImg, kaiSprintImg, kaiJumpImg, kaiReactImg,
    pupChibiImg, mountsAnimImg, capyOtterAnimImg
  } = rt.assets;

  function drawCell4x4(img: HTMLImageElement, idx: number, dx: number, dy: number, dw: number, dh: number): boolean {
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const cw = img.naturalWidth / 4, ch = img.naturalHeight / 4;
    const col = idx % 4, row = Math.floor(idx / 4);
    ctx.drawImage(img, col * cw, row * ch, cw, ch, dx, dy, dw, dh);
    return true;
  }
  function getPowerSprite(kind: string): { img: HTMLImageElement; rect: SpriteRect } | null {
    const r86 = (POWER86_RECTS as Record<string, SpriteRect>)[kind];
    if (r86) return { img: power86Img, rect: r86 };
    const r90 = (POWER90_RECTS as Record<string, SpriteRect>)[kind];
    if (r90) return { img: power90Img, rect: r90 };
    return null;
  }
  function drawSkyPlatformSprite(p: PlatformState): void {
    const idx = p.style === 'vine' ? 1 : (p.style === 'chain' || p.style === 'brass') ? 2 : (p.style === 'crystal' ? 3 : 0);
    const r = SKY_PLAT_RECTS[idx];
    ctx.save();
    if (skyPlatsImg.complete && skyPlatsImg.naturalWidth > 0) {
      const drawW = p.w + 12;
      const drawH = Math.max(32, Math.round(drawW * (r.sh / r.sw)));
      const topOff = idx === 0 ? 10 : 4;
      ctx.shadowColor = 'rgba(15, 23, 42, 0.42)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 5;
      ctx.drawImage(skyPlatsImg, r.sx, r.sy, r.sw, r.sh, p.x - 6, p.y - topOff, drawW, drawH);
    }
    ctx.restore();
  }
  function drawCrumbleCloudSprite(cc: CrumbleCloud): void {
    const r = TRICK_RECTS.cloud;
    const drawW = cc.w + 22;
    const drawH = Math.max(46, Math.round(drawW * (r.sh / r.sw) * 0.82));
    const dx = cc.x - 11;
    const dy = cc.y - Math.round((drawH - cc.h) * 0.36);
    if (cc.gone) {
      ctx.save();
      ctx.globalAlpha = 0.24;
      if (tricksterPropsImg.complete && tricksterPropsImg.naturalWidth > 0) {
        ctx.drawImage(tricksterPropsImg, r.sx, r.sy, r.sw, r.sh, dx, dy, drawW, drawH);
      }
      ctx.globalAlpha = 0.46;
      ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.roundRect(cc.x + 4, cc.y + 2, cc.w - 8, cc.h - 2, 10); ctx.stroke();
      ctx.restore();
      return;
    }
    const jx = (cc.triggered && !rt.reducedMotion) ? Math.sin(rt.state.time * 55) * 3.5 : 0;
    const bob = (!cc.triggered && !rt.reducedMotion) ? Math.sin(rt.state.time * 3.2 + cc.x * 0.02) * 1.6 : 0;
    ctx.save();
    ctx.translate(jx, bob);
    if (cc.triggered) {
      ctx.globalAlpha = Math.max(0.45, Math.min(1, cc.timer / 0.42));
    }
    if (tricksterPropsImg.complete && tricksterPropsImg.naturalWidth > 0) {
      ctx.shadowColor = 'rgba(30, 58, 138, 0.34)';
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(tricksterPropsImg, r.sx, r.sy, r.sw, r.sh, dx, dy, drawW, drawH);
      ctx.shadowColor = 'transparent';
    }
    if (cc.triggered) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
      ctx.beginPath(); ctx.roundRect(cc.x + cc.w / 2 - 24, cc.y - 20, 48, 15, 7); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('POOF!', cc.x + cc.w / 2, cc.y - 9);
    }
    ctx.restore();
  }
  function drawCheekySpringSprite(sp: RuntimeSpring | BadSpring, baseYOffset?: number, drawW?: number): void {
    const isSquashed = (sp.compressT || 0) > 0;
    const useExtras = isSquashed && extrasImg.complete && extrasImg.naturalWidth > 0;
    const r = useExtras ? EXTRA_RECTS.springSquash : TRICK_RECTS.spring;
    const img = useExtras ? extrasImg : tricksterPropsImg;
    const wDraw = drawW || 38;
    const hDraw = Math.round(wDraw * (r.sh / r.sw));
    const baseY = sp.y + (baseYOffset || 42);
    const s = isSquashed ? 0.84 : (1 + (sp.bounceT || 0) * 0.35);
    ctx.save();
    ctx.fillStyle = sp.neutral ? 'rgba(56, 189, 248, 0.22)' : 'rgba(192, 132, 252, 0.22)';
    ctx.beginPath();
    ctx.ellipse(sp.x + 21, baseY - 2, wDraw * 0.46, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(sp.x + 21, baseY);
    ctx.scale(1 / Math.sqrt(s), s);
    if (img.complete && img.naturalWidth > 0) {
      ctx.shadowColor = sp.neutral ? 'rgba(14, 165, 233, 0.45)' : 'rgba(168, 85, 247, 0.42)';
      ctx.shadowBlur = 8;
      ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, -wDraw / 2, -hDraw, wDraw, hDraw);
    }
    ctx.restore();
  }
  function drawClimbableSprite(cl: RuntimeClimbable): void {
    const h = Math.max(24, cl.botY - cl.topY);
    const isRope = cl.style === 'rope';
    const isThermal = cl.style === 'thermal';
    const useExtras = (isRope || isThermal) && extrasImg.complete && extrasImg.naturalWidth > 0;
    const cIdx = cl.style === 'vine' ? 1 : ((cl.style === 'chain' || cl.style === 'brass') ? 2 : (cl.style === 'crystal' ? 3 : 0));
    const cr = useExtras ? (isThermal ? EXTRA_RECTS.thermal : EXTRA_RECTS.rope) : CLIMB_RECTS[cIdx];
    const img = useExtras ? extrasImg : climbablesImg;
    if (!img.complete || img.naturalWidth === 0) return;
    ctx.save();
    ctx.beginPath();
    const clW = cl.w ?? 26;
    ctx.rect(cl.x - 18, cl.topY - 6, clW + 36, h + 10);
    ctx.clip();
    const targetW = isThermal ? Math.max(clW + 18, 52) : (isRope ? 22 : (cIdx === 2 ? 26 : (cIdx === 1 ? 38 : 34)));
    const tileH = Math.max(36, Math.round(targetW * (cr.sh / cr.sw)));
    const drawX = Math.round(cl.x + (clW - targetW) / 2);
    ctx.shadowColor = isThermal ? 'rgba(56, 189, 248, 0.5)' : 'rgba(15, 23, 42, 0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    const scrollOff = (isThermal && !rt.reducedMotion) ? -((rt.state.time * 95) % tileH) : 0;
    for (let y = cl.topY + scrollOff - tileH; y < cl.botY + 8; y += tileH - 3) {
      ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, drawX, y, targetW, tileH);
    }
    ctx.restore();
  }

  function drawPropCell(r: number, c: number, x: number, y: number, w: number, h: number): void {
    if (!propsImg.complete || propsImg.naturalWidth === 0) return;
    const cw = propsImg.naturalWidth / 4;
    const ch = propsImg.naturalHeight / 4;
    ctx.drawImage(propsImg, c * cw, r * ch, cw, ch, x, y, w, h);
  }

  function drawPowerThumb(cvs: HTMLCanvasElement | null, kind: string, fallbackEmoji: string): void {
    if (!cvs) return;
    const c = cvs.getContext('2d');
    if (!c) return;
    c.clearRect(0, 0, cvs.width, cvs.height);
    const sp = getPowerSprite(kind);
    if (sp && sp.img.complete && sp.img.naturalWidth > 0) {
      const r = sp.rect;
      const pad = 2;
      const maxS = Math.min(cvs.width, cvs.height) - pad * 2;
      const asp = r.sw / r.sh;
      const dw = asp >= 1 ? maxS : Math.round(maxS * asp);
      const dh = asp >= 1 ? Math.round(maxS / asp) : maxS;
      c.drawImage(sp.img, r.sx, r.sy, r.sw, r.sh, (cvs.width - dw) / 2, (cvs.height - dh) / 2, dw, dh);
    } else {
      c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(fallbackEmoji || '🐾', cvs.width / 2, cvs.height / 2 + 1);
    }
  }
  function drawStall(c: RuntimeStall): void {
    const img = c.kind === 'forge' ? propForge : (c.kind === 'crystal' ? propCrystal : propStall);
    if (!img.complete || img.naturalWidth === 0) return;
    ctx.save(); ctx.translate(c.x, c.y);
    const sh = c.kind === 'crystal' ? 96 : 118;
    const sw = sh * (img.naturalWidth / img.naturalHeight);
    ctx.fillStyle = 'rgba(43,27,18,0.22)';
    ctx.beginPath(); ctx.ellipse(sw * 0.5, -2, sw * 0.44, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(img, 0, -sh + 4, sw, sh);
    ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(sw * 0.5 - 38, -sh - 12, 76, 20, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c.sign || '', sw * 0.5, -sh + 2);
    ctx.restore();
  }

  function drawNPC(npc: RuntimeNpc, bloomed: boolean): void {
    const near = Math.abs((rt.state.kai.x + 22) - npc.x) < 185;
    const ph = rt.state.time * 3.8 + npc.x * 0.05;
    const breathe = rt.reducedMotion ? 0 : (Math.sin(ph) * 0.032 + Math.sin(ph * 2.1) * 0.011);
    const sway = rt.reducedMotion ? 0 : Math.sin(ph * 0.7) * (near || bloomed ? 0.045 : 0.022);
    const greetHop = (!rt.reducedMotion && (near || bloomed)) ? -Math.abs(Math.sin(rt.state.time * (bloomed ? 7.5 : 9) + npc.x * 0.02)) * (bloomed ? 3.2 : 4.2) : 0;
    const spr = npcSprites[npc.role];
    ctx.save(); ctx.translate(npc.x, npc.y);
    ctx.fillStyle = 'rgba(43,27,18,0.26)';
    ctx.beginPath(); ctx.ellipse(0, -2, npc.role === 'bugking' ? 32 : 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    const targetH = npc.role === 'bugking' ? 112 : (npc.role === 'girl' || npc.role === 'mantis' ? 64 : 74);
    if (spr && spr.complete && spr.naturalWidth > 0) {
      const targetW = targetH * (spr.naturalWidth / spr.naturalHeight);
      ctx.save();
      ctx.translate(0, greetHop);
      ctx.rotate(sway);
      ctx.scale(1 - breathe * 0.65, 1 + breathe);
      ctx.drawImage(spr, -targetW / 2, -targetH + 2, targetW, targetH);
      ctx.restore();
    }
    if (rt.state.mission && !rt.state.mission.active && !rt.state.mission.done && npc === rt.state.w.npcs[0]) {
      const qBob = rt.reducedMotion ? 0 : Math.sin(rt.state.time * 5.5) * 4;
      const qy = -targetH - 58 + qBob;
      ctx.fillStyle = '#059669'; ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-36, qy, 72, 20, 999); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ecfdf5'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💬 QUEST!', 0, qy + 13.5);
    }
    if (Math.abs((rt.state.kai.x + 22) - npc.x) < 185) {
      const msg = (bloomed ? npc.happyMsg : npc.quietMsg) || '';
      ctx.font = '800 11.5px sans-serif';
      const tw = ctx.measureText(msg).width + 20;
      const by = -targetH - 34;
      const viewW = canvas.clientWidth || 390;
      const minWorldX = rt.state.camX + tw / 2 + 10;
      const maxWorldX = rt.state.camX + Math.max(tw + 20, viewW) - tw / 2 - 10;
      const clampDx = Math.max(minWorldX, Math.min(maxWorldX, npc.x)) - npc.x;
      ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(clampDx - tw / 2, by, tw, 26, 10); ctx.fill(); ctx.stroke();
      const tailX = Math.max(clampDx - tw / 2 + 14, Math.min(clampDx + tw / 2 - 14, 0));
      ctx.beginPath(); ctx.moveTo(tailX - 5, by + 25); ctx.lineTo(tailX + 5, by + 25); ctx.lineTo(tailX, by + 31); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f1933'; ctx.textAlign = 'center';
      ctx.fillText(msg, clampDx, by + 17);
    }
    ctx.restore();
  }

  function drawKaiSprite(x: number, y: number, facing: number, sx: number, sy: number, alpha = 1, forceMount: string | null = null): void {
    const k = rt.state.kai;
    const spd = Math.abs(k.vx);
    const mT = k.mountAnimT || 0;
    const apD = rt.state.activePower || {};
    const allowMount = !k.onMount && !k.onBoat && !k.onZip;
    const activeMount = forceMount || (alpha === 1 && allowMount
      ? (apD.ember > 0 ? 'ember' : (apD.capy > 0 ? 'capy' : (apD.golem > 0 ? 'golem' : (apD.toadstool > 0 ? 'toadstool' : (apD.stag > 0 ? 'stag' : null)))))
      : null);

    ctx.save();
    ctx.globalAlpha = alpha * (alpha === 1 && k.wobbleTimer > 0 && (rt.reducedMotion ? true : Math.floor(rt.state.time * 18) % 2 === 0) ? 0.68 : 1);
    if (alpha === 1) {
      const sh = k.onGround
        ? { y: y + k.h - 1, scale: 1, alpha: 0.26 }
        : findGroundShadow(x + k.w / 2, y + k.h, rt.getActivePlatforms(), 280);
      if (sh) {
        const baseRx = activeMount ? 26 : 18;
        ctx.fillStyle = `rgba(43,27,18,${sh.alpha.toFixed(2)})`;
        ctx.beginPath(); ctx.ellipse(x + k.w / 2, sh.y, baseRx * sh.scale, 5.5 * sh.scale, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // --- 1. Ember the Baby Red Dragon (4-frame ping-pong wingbeat + 60 FPS lift surge) ---
    if (activeMount === 'ember') {
      const fIdx = EMBER_FLY_FRAMES[Math.floor(mT) % EMBER_FLY_FRAMES.length];
      const phase = mT * Math.PI * 0.66;
      const lift = rt.reducedMotion ? 0 : Math.sin(phase) * 4.5;
      const flapSq = rt.reducedMotion ? 0 : Math.cos(phase) * 0.035;
      const tilt = rt.reducedMotion ? 0 : Math.max(-0.20, Math.min(0.20, k.vy * 0.00055 + (k.vx * facing) * 0.00018));
      const dh = 96;
      ctx.translate(x + k.w / 2, y + k.h - 2 + lift);
      ctx.scale(facing * sx * (1 - flapSq), sy * (1 + flapSq));
      ctx.rotate(tilt);
      if (alpha === 1) { ctx.shadowColor = 'rgba(251, 146, 60, 0.72)'; ctx.shadowBlur = 14; }
      if (!drawCell4x4(mountsAnimImg, fIdx, -dh / 2, -dh + 10, dh, dh) && power86Img.complete && power86Img.naturalWidth > 0) {
        const er = POWER86_RECTS.ember, dw = Math.round(92 * (er.sw / er.sh));
        ctx.drawImage(power86Img, er.sx, er.sy, er.sw, er.sh, -dw / 2, -82, dw, 92);
      }
      ctx.restore();
      return;
    }

    // --- 2. Turbo Capybara Mount (9 sword-free gallop frames + 60 FPS spring sprout leaf) ---
    if (activeMount === 'capy') {
      const moving = k.onGround && spd > 20;
      const fIdx = !k.onGround ? ((k.vy < 0) ? 6 : 7) : (moving ? CAPY_RUN_FRAMES[Math.floor(mT) % CAPY_RUN_FRAMES.length] : (Math.floor(rt.state.time * 4) % 2));
      const gallopTilt = (!rt.reducedMotion && moving) ? Math.sin(mT * Math.PI * 0.5) * 0.045 : (!k.onGround && !rt.reducedMotion ? Math.max(-0.12, Math.min(0.12, k.vy * 0.00025)) : 0);
      const bounceY = (!rt.reducedMotion && moving) ? -Math.abs(Math.sin(mT * Math.PI * 0.5)) * 3.8 : 0;
      const dh = 92;
      ctx.translate(x + k.w / 2, y + k.h + bounceY);
      ctx.scale(facing * sx, sy);
      ctx.rotate(gallopTilt);
      if (alpha === 1 && !rt.reducedMotion && spd > 280) {
        ctx.save(); ctx.strokeStyle = 'rgba(217, 249, 157, 0.65)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for (let si = 0; si < 3; si++) {
          const syL = -16 - si * 16;
          ctx.beginPath(); ctx.moveTo(-36 - si * 6, syL); ctx.lineTo(-56 - si * 8, syL); ctx.stroke();
        }
        ctx.restore();
      }
      if (alpha === 1) { ctx.shadowColor = 'rgba(132, 204, 22, 0.45)'; ctx.shadowBlur = 9; }
      if (drawCell4x4(capyOtterAnimImg, fIdx, -dh / 2, -dh + 10, dh, dh)) {
        // Iconic tiny green sprout leaf bobbing smoothly at 60 FPS on Capybara's brow
        const leafSway = rt.reducedMotion ? 0 : Math.sin(rt.state.time * (moving ? 18 : 7)) * (moving ? 0.35 : 0.14) - Math.min(0.32, spd * 0.0009);
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.translate(22, -47);
        ctx.rotate(leafSway);
        ctx.strokeStyle = '#365314'; ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -7); ctx.stroke();
        ctx.fillStyle = '#84cc16'; ctx.strokeStyle = '#1a2e05'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(8, -14, 13, -7); ctx.quadraticCurveTo(6, -2, 0, -6); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(-5, -13, -9, -8); ctx.quadraticCurveTo(-4, -3, 0, -6); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (power86Img.complete && power86Img.naturalWidth > 0) {
        const cr = POWER86_RECTS.capy, dw = Math.round(88 * (cr.sw / cr.sh));
        ctx.drawImage(power86Img, cr.sx, cr.sy, cr.sw, cr.sh, -dw / 2, -80, dw, 88);
      }
      ctx.restore();
      return;
    }

    // --- 3. Moss Golem & Cloud Stag (4-frame canonical mount animations) ---
    if (activeMount === 'golem' || activeMount === 'stag') {
      const moving = k.onGround && spd > 20;
      const cheer = k.cheerTimer > 0 || rt.state.won;
      const fIdx = activeMount === 'golem'
        ? (cheer ? 7 : (!k.onGround ? 6 : (moving ? [4, 5, 6, 5][Math.floor(mT) % 4] : [4, 5][Math.floor(rt.state.time * 3.5) % 2])))
        : (cheer ? 11 : (!k.onGround ? 10 : (moving ? [8, 9, 10, 9][Math.floor(mT) % 4] : [8, 9][Math.floor(rt.state.time * 4) % 2])));
      const bobY = (!rt.reducedMotion && moving) ? -Math.abs(Math.sin(mT * Math.PI * 0.5)) * (activeMount === 'golem' ? 2.6 : 4.2) : 0;
      const tilt = rt.reducedMotion ? 0 : (activeMount === 'stag' && !k.onGround ? -0.10 : (moving ? Math.sin(mT * Math.PI * 0.5) * 0.04 : 0));
      const dh = 96;
      ctx.translate(x + k.w / 2, y + k.h + bobY);
      ctx.scale(facing * sx, sy);
      ctx.rotate(tilt);
      if (alpha === 1) { ctx.shadowColor = (SURPRISE_META[activeMount]?.col || '#38bdf8') + '88'; ctx.shadowBlur = 10; }
      if (!drawCell4x4(mountsAnimImg, fIdx, -dh / 2, -dh + 10, dh, dh) && power90Img.complete && power90Img.naturalWidth > 0) {
        const mr = POWER90_RECTS[activeMount], dw = Math.round(92 * (mr.sw / mr.sh));
        ctx.drawImage(power90Img, mr.sx, mr.sy, mr.sw, mr.sh, -dw / 2, -84, dw, 92);
      }
      ctx.restore();
      return;
    }

    // --- 4. Bouncy Toadstool (Velocity-coupled spring physics + escalating chain spore-halo) ---
    if (activeMount === 'toadstool' && power90Img.complete && power90Img.naturalWidth > 0) {
      const mr = POWER90_RECTS.toadstool;
      const dh = 88, dw = Math.round(dh * (mr.sw / mr.sh));
      const moving = k.onGround && spd > 20;
      const tk = computeToadstoolSpring(k.vy, k.onGround, moving, rt.state.toadChain || 0, k.toadPhase || 0, rt.reducedMotion);
      ctx.translate(x + k.w / 2, y + k.h + tk.hopY);
      if (alpha === 1) {
        const tg = ctx.createRadialGradient(0, -34, 6, 0, -34, tk.haloRadius);
        tg.addColorStop(0, `rgba(252, 165, 165, ${tk.haloAlpha.toFixed(2)})`);
        tg.addColorStop(1, 'rgba(252, 165, 165, 0)');
        ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(0, -34, tk.haloRadius, 0, Math.PI * 2); ctx.fill();
      }
      ctx.scale(facing * sx * tk.sx, sy * tk.sy);
      ctx.rotate(tk.tilt);
      if (alpha === 1) { ctx.shadowColor = 'rgba(248, 113, 113, 0.55)'; ctx.shadowBlur = 10 + (rt.state.toadChain || 0) * 3; }
      ctx.drawImage(power90Img, mr.sx, mr.sy, mr.sw, mr.sh, -dw / 2, -dh + 8, dw, dh);
      ctx.restore();
      return;
    }

    // --- 5. Unmounted Hero Kai: 16-Frame High-FPS State Machine + 60 FPS Micro-Stride & Tilt ---
    let sheet = kaiIdleImg, cellIdx = 0;
    if (k.cheerTimer > 0 || rt.state.won) {
      sheet = kaiReactImg; cellIdx = KAI_CHEER_FRAMES[Math.floor(rt.state.time * 14) % KAI_CHEER_FRAMES.length];
    } else if (k.wobbleTimer > 0) {
      sheet = kaiReactImg; cellIdx = KAI_BONK_FRAMES[Math.floor(rt.state.time * 14) % KAI_BONK_FRAMES.length];
    } else if (k.climbing) {
      sheet = kaiJumpImg; cellIdx = KAI_CLIMB_FRAMES[Math.floor(rt.state.time * (Math.abs(k.vy) > 10 ? 14 : 5)) % KAI_CLIMB_FRAMES.length];
    } else if (k.dashTimer > 0 || (k.onGround && spd > 215)) {
      sheet = kaiSprintImg; cellIdx = Math.floor(k.animT) % 16;
    } else if (!k.onGround) {
      sheet = kaiJumpImg;
      const airSet = k.vy < -320 ? [2, 3, 4] : (k.vy < -90 ? [5, 6, 7] : (k.vy <= 90 ? [7, 8, 9] : [9, 10, 11]));
      cellIdx = airSet[Math.floor(rt.state.time * 16) % airSet.length];
    } else if ((k.landTimer || 0) > 0 && spd < 45) {
      sheet = kaiJumpImg;
      cellIdx = KAI_LAND_FRAMES[Math.min(KAI_LAND_FRAMES.length - 1, Math.floor((1 - k.landTimer / 0.16) * KAI_LAND_FRAMES.length))];
    } else if (spd > 20) {
      sheet = kaiWalkImg; cellIdx = Math.floor(k.animT) % 16;
    } else {
      sheet = kaiIdleImg; cellIdx = KAI_IDLE_FRAMES[Math.floor(k.animT) % KAI_IDLE_FRAMES.length];
    }

    const idleBreath = (!rt.reducedMotion && k.onGround && spd <= 20) ? Math.sin(rt.state.time * 3.6) * 0.024 : 0;
    const fidgetHop = (!rt.reducedMotion && (k.fidgetT || 0) > 0) ? -Math.sin((k.fidgetT / 0.45) * Math.PI) * 5.5 : 0;
    const apexLift = (!rt.reducedMotion && !k.onGround && Math.abs(k.vy) < 95) ? 0.035 : 0;
    const microBob = (!rt.reducedMotion && k.onGround && spd > 20) ? Math.sin(k.animT * Math.PI * 0.25) * 0.02 : idleBreath;
    const tiltDraw = rt.reducedMotion ? 0 : (k.tilt || 0) * facing;
    ctx.translate(x + k.w / 2, y + k.h + fidgetHop);
    ctx.scale(facing * sx * (1 - microBob - apexLift * 0.4), sy * (1 + microBob + apexLift));
    ctx.rotate(tiltDraw);
    const drawSize = 74;
    const hatIdx = rt.studentSave.hatIdx;
    const hSpec = HAT_SPECS[hatIdx];
    const canDrawHat = !!(hSpec && alpha === 1 && hatsImg.complete && hatsImg.naturalWidth > 0);
    const runBob = (!rt.reducedMotion && k.onGround && spd > 25) ? Math.sin(k.animT * Math.PI * 0.5) * 1.6 : 0;
    const airLift = !k.onGround ? Math.max(-2.5, Math.min(2.5, k.vy * -0.004)) : 0;
    const hcw = canDrawHat ? hatsImg.naturalWidth / 2 : 0;
    const hch = canDrawHat ? hatsImg.naturalHeight / 2 : 0;
    const hx = canDrawHat ? (hSpec.dx - hSpec.size / 2) : 0;
    const hy = canDrawHat ? (hSpec.dy + runBob + airLift + (rt.reducedMotion ? 0 : (k.hatLagY || 0))) : 0;
    const splitFrac = (canDrawHat && hSpec.backSplit) ? hSpec.backSplit : 0;
    if (canDrawHat && splitFrac > 0) {
      const srcSplit = Math.round(hch * splitFrac);
      const dstSplit = hSpec.size * splitFrac;
      ctx.drawImage(hatsImg, hSpec.c * hcw, hSpec.r * hch, hcw, srcSplit, hx, hy, hSpec.size, dstSplit);
    }
    const drewHighFps = drawCell4x4(sheet, cellIdx, -drawSize / 2, -drawSize + 8, drawSize, drawSize);
    if (!drewHighFps && kaiImg.complete && kaiImg.naturalWidth > 0) {
      let col = 0, row = 0;
      if (k.cheerTimer > 0 || rt.state.won) { row = 3; col = 2; }
      else if (k.dashTimer > 0) { row = 3; col = 1; }
      else if (!k.onGround) { row = 2; col = k.vy < -60 ? 1 : (k.vy < 80 ? 2 : 3); }
      else if (spd > 25) { row = 1; col = Math.floor(k.animT) % 4; }
      else { row = 0; col = Math.floor(k.animT) % 2; }
      const cw = kaiImg.naturalWidth / 4, ch = kaiImg.naturalHeight / 4;
      ctx.drawImage(kaiImg, col * cw, row * ch, cw, ch, -drawSize / 2, -drawSize + 8, drawSize, drawSize);
    }
    if (canDrawHat) {
      if (splitFrac > 0) {
        const srcSplit = Math.round(hch * splitFrac);
        const dstSplit = hSpec.size * splitFrac;
        ctx.drawImage(hatsImg, hSpec.c * hcw, hSpec.r * hch + srcSplit, hcw, hch - srcSplit, hx, hy + dstSplit, hSpec.size, hSpec.size - dstSplit);
      } else {
        ctx.drawImage(hatsImg, hSpec.c * hcw, hSpec.r * hch, hcw, hch, hx, hy, hSpec.size, hSpec.size);
      }
    }
    ctx.restore();
  }

  function drawPup(pup: PupEntity): void {
    const pupSpd = Math.hypot(pup.vx || 0, pup.vy || 0);
    const moving = pupSpd > 28;
    const pAnim = pup.animT || (rt.state.time * 10);
    let cellIdx;
    if (rt.state.won) cellIdx = PUP_WIN_FRAMES[Math.floor(rt.state.time * 14) % PUP_WIN_FRAMES.length];
    else if ((pup.vy || 0) < -35) cellIdx = [1, 2][Math.floor(rt.state.time * 14) % 2];
    else if (moving) cellIdx = PUP_RUN_FRAMES[Math.floor(pAnim) % PUP_RUN_FRAMES.length];
    else cellIdx = PUP_IDLE_FRAMES[Math.floor(pAnim) % PUP_IDLE_FRAMES.length];
    const happyBounce = (!rt.reducedMotion && (pup.happyHopT || 0) > 0) ? -Math.abs(Math.sin((pup.happyHopT / 0.55) * Math.PI * 2)) * 9 : 0;
    const hopY = ((!rt.reducedMotion && moving) ? -Math.abs(Math.sin(pAnim * Math.PI * 0.5)) * 6 : 0) + happyBounce;
    const breathe = (!rt.reducedMotion && !moving) ? Math.sin(rt.state.time * 5.2) * 0.032 : 0;
    const sx = (pup.sx || 1) * (1 - breathe * 0.6), sy = (pup.sy || 1) * (1 + breathe);
    const tilt = rt.reducedMotion ? 0 : (pup.tilt || 0) * pup.facing;

    ctx.save();
    ctx.translate(pup.x + 20, pup.y + 34);
    ctx.fillStyle = 'rgba(43,27,18,0.22)';
    const shScale = Math.max(0.75, 1 + hopY * 0.03);
    ctx.beginPath(); ctx.ellipse(0, -1, 17 * shScale, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(0, hopY);
    ctx.scale(pup.facing * sx, sy);
    ctx.rotate(tilt);
    if (!drawCell4x4(pupChibiImg, cellIdx, -31, -55, 62, 62) && stringImg.complete && stringImg.naturalWidth > 0) {
      const row = rt.state.won ? 3 : (moving ? 0 : 1);
      const col = rt.reducedMotion ? 0 : (Math.floor(rt.state.time * (moving ? 14 : 6)) % 4);
      const cw = stringImg.naturalWidth / 4, ch = stringImg.naturalHeight / 4;
      ctx.drawImage(stringImg, col * cw, row * ch, cw, ch, -28, -50, 56, 56);
    }
    ctx.restore();
    // Show student's custom pup name tag!
    if (pup.emote && (pup.emoteT || 0) > 0) {
      const emLift = rt.reducedMotion ? 0 : (1 - Math.min(1, pup.emoteT)) * 8;
      ctx.save();
      ctx.globalAlpha = Math.min(1, pup.emoteT * 2.2);
      ctx.font = '15px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(pup.emote, 0, -76 + hopY * 0.6 - emLift);
      ctx.restore();
    }
    if (rt.studentSave.pupName) {
      ctx.font = '800 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(15,25,51,0.82)';
      const nw = ctx.measureText(rt.studentSave.pupName).width + 12;
      ctx.strokeStyle = 'rgba(253,224,71,0.75)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(-nw / 2, -68 + hopY * 0.6, nw, 15, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.fillText(rt.studentSave.pupName, 0, -57 + hopY * 0.6);
    }
    ctx.restore();
  }

  return {
    drawCell4x4,
    getPowerSprite,
    drawSkyPlatformSprite,
    drawCrumbleCloudSprite,
    drawCheekySpringSprite,
    drawClimbableSprite,
    drawPropCell,
    drawPowerThumb,
    drawStall,
    drawNPC,
    drawKaiSprite,
    drawPup
  };
}
