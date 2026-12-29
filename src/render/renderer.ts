import {
  EXTRA_RECTS, DOUGH_RECTS, PLATS85_RECTS, PROPS85_RECTS, POWER86_RECTS, POWER90_RECTS,
  EMBER_FLY_FRAMES, CAPY_RUN_FRAMES, OTTER_SWIM_FRAMES
} from '../assets/manifest';
import { SURPRISE_META, TRICK_RECTS, getPowerDuration } from '../entities/powerDeck';
import { SURPRISE_CYCLE } from '../worlds/act2Builder';
import type { GameRuntime } from '../engine/runtime';

export function renderFrame(rt: GameRuntime): void {
  const state = rt.state;
  if (!state) return;
  const { ctx, canvas, worldIdx, studentSave, reducedMotion } = rt;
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
  const {
    drawCell4x4, getPowerSprite, drawSkyPlatformSprite, drawCrumbleCloudSprite,
    drawCheekySpringSprite, drawClimbableSprite, drawPropCell,
    drawStall, drawNPC, drawKaiSprite, drawPup
  } = rt.sprites;
  const getBloomPct = () => rt.getBloomPct();
  const getMissingGateTasks = () => rt.getMissingGateTasks();
  const getActivePlatforms = () => rt.getActivePlatforms();

    const dpr = window.devicePixelRatio || 1;
    const vw = canvas.width / dpr, vh = canvas.height / dpr;
    const w = state.w;

    ctx.save(); ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 1. Vibrant 16-Bit Sunlit Panorama Backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, vh);
    sky.addColorStop(0, w.skyTop); sky.addColorStop(1, w.skyBot);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, vw, vh);

    const bg = bgImgs[w.id];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const scale = Math.max(vh / bg.naturalHeight, (vw * 1.15) / bg.naturalWidth);
      const drawW = bg.naturalWidth * scale, drawH = bg.naturalHeight * scale;
      const px = -((state.camX * 0.18) % drawW), py = Math.min(0, vh - drawH - (state.camY || 0) * 0.25);
      ctx.drawImage(bg, px, py, drawW, drawH);
      if (px + drawW < vw) {
        ctx.save(); ctx.translate(px + drawW * 2, py); ctx.scale(-1, 1);
        ctx.drawImage(bg, 0, 0, drawW, drawH); ctx.restore();
      }
      // Horizon atmospheric glaze keeps foreground readability crisp
    }

    // Living World Rainbow Arc (>= 50% bloom)
    const bloom = getBloomPct();
    if (bloom >= 50) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.45, (bloom - 45) / 110);
      const rx = vw * 0.55 - state.camX * 0.08, ry = vh * 0.72;
      ['#f43f5e','#fb923c','#facc15','#4ade80','#38bdf8','#a78bfa'].forEach((col, i) => {
        ctx.strokeStyle = col; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(rx, ry, 250 - i * 8, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      });
      ctx.restore();
    }

    // Dynamic Morning Mist (behind foreground!)
    if (state.mistAlpha > 0.01) {
      ctx.fillStyle = `rgba(226, 232, 240, ${state.mistAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, vw, vh);
    }

    const viewScale = vh < 560 ? Math.max(0.62, vh / 560) : 1;
    const baseOffsetY = vh >= 560 ? Math.max(0, vh - 550) : 0;

    // World Space
    ctx.save();
    ctx.scale(viewScale, viewScale);
    const shakeX = (!reducedMotion && (state.shakeT || 0) > 0) ? Math.sin(state.time * 75) * (state.shakeMag || 1.5) : 0;
    const shakeY = (!reducedMotion && (state.shakeT || 0) > 0) ? Math.cos(state.time * 68) * (state.shakeMag || 1.5) : 0;
    ctx.translate(-state.camX + shakeX, baseOffsetY - (state.camY || 0) + shakeY);

    // 16-Bit Wooden Picket Fences (grass/meadow/village worlds only — biome coherent)
    if (w.groundStyle !== 'citadel') {
      for (const p of state.platforms) {
        if (p.type === 'ground' && p.w >= 260) {
          for (let fx = p.x + 28; fx < p.x + p.w - 48; fx += 44) {
            drawPropCell(3, 1, fx, p.y - 34, 44, 38);
          }
        }
      }
    }

    // PyStudio Scenic Foreground Trees with contact grounding shadows
    const treeSpr = (w.id === 1 || w.id === 3) ? propTreeW2 : propTreeW1;
    if (treeSpr.complete && treeSpr.naturalWidth > 0) {
      for (const [tx, ty] of (w.trees || [])) {
        ctx.fillStyle = 'rgba(43,27,18,0.22)';
        ctx.beginPath(); ctx.ellipse(tx, ty + 2, 34, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(treeSpr, tx - 62, ty - 122, 124, 126);
      }
    }

    // Stalls / Forges / Crystals
    (w.stalls || []).forEach(drawStall);

    // 16-Bit Wooden Directional Signpost (Sprite Cell 2,2!)
    drawPropCell(2, 2, 300, 412, 58, 58);

    // Canonical Chibi 2H NPCs
    w.npcs.forEach((n) => drawNPC(n, bloom >= 50 || state.shrineSolved));

    // v8.5 World & Finish Climbables (drawn behind platform rims)
    for (const cl of (state.worldClimbables || [])) {
      drawClimbableSprite(cl);
    }

    // v8.6 Aerial Pulley Ziplines (16-bit Brass & Wood Pulley Trolley on Braided Golden Cable!)
    for (const z of (state.ziplines || [])) {
      ctx.save();
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(z.x0, z.y0); ctx.lineTo(z.x1, z.y1); ctx.stroke();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(z.x0, z.y0); ctx.lineTo(z.x1, z.y1); ctx.stroke();
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(z.x0, z.y0); ctx.lineTo(z.x1, z.y1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
      for (const [px, py] of [[z.x0, z.y0], [z.x1, z.y1]]) {
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      const hx = z.x0 + (z.x1 - z.x0) * z.t;
      const hy = z.y0 + (z.y1 - z.y0) * z.t;
      if (props85Img.complete && props85Img.naturalWidth > 0) {
        const zr = PROPS85_RECTS.zipline;
        const zh = 46, zw = Math.round(zh * (zr.sw / zr.sh));
        ctx.shadowColor = 'rgba(15, 23, 42, 0.45)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
        ctx.drawImage(props85Img, zr.sx, zr.sy, zr.sw, zr.sh, hx - zw / 2, hy - 12, zw, zh);
      }
      if (!z.active) {
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.fillStyle = 'rgba(15,23,42,0.84)';
        ctx.beginPath(); ctx.roundRect(hx - 32, hy - 32, 64, 16, 8); ctx.fill();
        ctx.fillStyle = '#bae6fd'; ctx.font = '800 9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('⚡ ZIPLINE', hx, hy - 21);
      }
      ctx.restore();
    }

    // Hybrid C+B Updraft Wind / Steam Columns (upgraded with v8.5 Thermal Sprite!)
    for (const u of state.updrafts) {
      if (extrasImg.complete && extrasImg.naturalWidth > 0 && u.label && u.label.includes('THERMAL')) {
        const tr = EXTRA_RECTS.thermal;
        ctx.save();
        ctx.beginPath(); ctx.rect(u.x - 8, u.y, u.w + 16, u.h); ctx.clip();
        const tw = Math.max(54, u.w);
        const th = Math.round(tw * (tr.sh / tr.sw));
        const off = reducedMotion ? 0 : -((state.time * 115) % th);
        ctx.globalAlpha = 0.85;
        for (let ty = u.y + off - th; ty < u.y + u.h + th; ty += th - 6) {
          ctx.drawImage(extrasImg, tr.sx, tr.sy, tr.sw, tr.sh, u.x + (u.w - tw) / 2, ty, tw, th);
        }
        ctx.restore();
      }
      const ug = ctx.createLinearGradient(0, u.y + u.h, 0, u.y);
      ug.addColorStop(0, u.color || 'rgba(186,230,253,0.45)'); ug.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = ug; ctx.fillRect(u.x, u.y, u.w, u.h);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const lx = u.x + 16 + i * ((u.w - 32) / 2);
        const off = reducedMotion ? 0 : ((state.time * 120 + i * 70) % u.h);
        const ly = u.y + u.h - off;
        ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, Math.max(u.y, ly - 32)); ctx.stroke();
      }
      if (u.label) {
        ctx.fillStyle = 'rgba(15,25,51,0.78)';
        ctx.beginPath(); ctx.roundRect(u.x + u.w / 2 - 38, u.y + u.h - 24, 76, 16, 7); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(u.label, u.x + u.w / 2, u.y + u.h - 13);
      }
    }

    // Windmill Spokes behind Orbiting Platforms
    const drawnHubs = new Set();
    for (const p of state.platforms) {
      if (p.type === 'orbit') {
        const cx = p.cx ?? p.x, cy = p.cy ?? p.y;
        const key = `${cx},${cy}`;
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p.x + p.w / 2, p.y + p.h / 2); ctx.stroke();
        if (!drawnHubs.has(key)) {
          drawnHubs.add(key);
          ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
    }

    // v8.6 Inactive Phase Blocks (translucent 16-bit Crystal Phase ghost so kids read True/False instantly!)
    for (const p of state.platforms) {
      if (p.type === 'phase' && ((p.phase === 'blue') !== state.phaseBlue)) {
        ctx.save();
        ctx.globalAlpha = 0.30;
        if (plats85Img.complete && plats85Img.naturalWidth > 0) {
          const pr = p.phase === 'blue' ? PLATS85_RECTS.phaseBlue : PLATS85_RECTS.phaseAmber;
          const drawH = Math.max(28, Math.round((p.w + 8) * (pr.sh / pr.sw)));
          ctx.drawImage(plats85Img, pr.sx, pr.sy, pr.sw, pr.sh, p.x - 4, p.y - 3, p.w + 8, drawH);
        }
        ctx.strokeStyle = p.phase === 'blue' ? '#7dd3fc' : '#fde047';
        ctx.lineWidth = 1.8; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 8); ctx.stroke();
        ctx.restore();
      }
    }

    // v8.5 Draw Climbables BEHIND Sky Platforms so ladders/vines/chains tuck cleanly under platform rims
    if (state.sky) {
      for (const cl of (state.sky.climbables || [])) {
        drawClimbableSprite(cl);
      }
    }

    // Platforms (100% Real Sprite Tiles!)
    for (const p of getActivePlatforms()) {
      if (p.type === 'bopRef') continue;
      if (p.type === 'tempCloud') {
        const fade = (p.life ?? 1) < 1 ? (reducedMotion ? 0.62 : (0.45 + 0.45 * Math.abs(Math.sin(state.time * 16)))) : 0.92;
        ctx.save(); ctx.globalAlpha = fade;
        const cg = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
        cg.addColorStop(0, '#f0f9ff'); cg.addColorStop(1, '#7dd3fc');
        ctx.fillStyle = cg; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.fill(); ctx.stroke();
        ctx.restore();
        continue;
      }
      if (p.type === 'awning') {
        drawPropCell(2, 3, p.x - 4, p.y - 10, p.w + 8, 48);
        ctx.fillStyle = 'rgba(15,25,51,0.84)';
        ctx.beginPath(); ctx.roundRect(p.x + p.w / 2 - 36, p.y + 4, 72, 15, 7); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('▲ BOUNCE ▲', p.x + p.w / 2, p.y + 15);
      } else if (p.type === 'ribbon') {
        const wave = reducedMotion ? 0 : Math.sin(state.time * 5 + p.x * 0.02) * 3;
        drawPropCell(3, 2, p.x - 6, p.y + wave - 12, p.w + 12, 48);
        if (p.label) {
          ctx.fillStyle = 'rgba(15,25,51,0.84)';
          ctx.beginPath(); ctx.roundRect(p.x + p.w / 2 - 38, p.y + wave + 2, 76, 17, 7); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.font = '900 10px monospace'; ctx.textAlign = 'center';
          ctx.fillText(p.label, p.x + p.w / 2, p.y + wave + 14);
        }
      } else if (p.type === 'bridge') {
        drawPropCell(0, 3, p.x, p.y - 4, p.w, 36);
        if (p.label) {
          ctx.fillStyle = 'rgba(15,25,51,0.88)';
          ctx.beginPath(); ctx.roundRect(p.x + p.w / 2 - 36, p.y + 4, 72, 17, 6); ctx.fill();
          ctx.fillStyle = '#fef08a'; ctx.font = '900 10px monospace'; ctx.textAlign = 'center';
          ctx.fillText(p.label, p.x + p.w / 2, p.y + 16);
        }
      } else if (p.type === 'floating') {
        if (tileFloatIsl.complete && tileFloatIsl.naturalWidth > 0) {
          const ih = (p.w + 12) * (tileFloatIsl.naturalHeight / tileFloatIsl.naturalWidth);
          ctx.drawImage(tileFloatIsl, p.x - 6, p.y - 4, p.w + 12, ih);
        }
      } else if (p.type === 'sky' || (p.type === 'moving' && p.isSky)) {
        // v8.5 Bespoke 16-Bit Biome Sky Platform Sprites (Zero Procedural Rects!)
        drawSkyPlatformSprite(p);
      } else if (p.type === 'wood' || p.type === 'moving' || p.type === 'orbit') {
        if (tileWoodPlank.complete && tileWoodPlank.naturalWidth > 0) {
          const segH = 34;
          const segW = Math.max(46, Math.round(segH * (tileWoodPlank.naturalWidth / tileWoodPlank.naturalHeight)));
          ctx.save(); ctx.beginPath(); ctx.roundRect(p.x - 2, p.y - 4, p.w + 4, segH, 7); ctx.clip();
          for (let tx = p.x - 2; tx < p.x + p.w + 2; tx += segW - 4) {
            ctx.drawImage(tileWoodPlank, tx, p.y - 4, segW, segH);
          }
          ctx.restore();
        }
      } else if (p.type === 'phase') {
        const isBlue = p.phase === 'blue';
        ctx.save();
        if (plats85Img.complete && plats85Img.naturalWidth > 0) {
          const pr = isBlue ? PLATS85_RECTS.phaseBlue : PLATS85_RECTS.phaseAmber;
          const drawW = p.w + 10;
          const drawH = Math.max(30, Math.round(drawW * (pr.sh / pr.sw)));
          ctx.shadowColor = isBlue ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 191, 36, 0.55)';
          ctx.shadowBlur = 10;
          ctx.drawImage(plats85Img, pr.sx, pr.sy, pr.sw, pr.sh, p.x - 5, p.y - 4, drawW, drawH);
        }
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(15, 25, 51, 0.86)';
        ctx.beginPath(); ctx.roundRect(p.x + p.w / 2 - 22, p.y + 4, 44, 15, 6); ctx.fill();
        ctx.fillStyle = isBlue ? '#7dd3fc' : '#fde047';
        ctx.font = '900 9.5px monospace'; ctx.textAlign = 'center';
        ctx.fillText(isBlue ? 'True' : 'False', p.x + p.w / 2, p.y + 14.5);
        ctx.restore();
      } else if (p.type === 'conveyor') {
        ctx.save();
        if (plats85Img.complete && plats85Img.naturalWidth > 0) {
          const cr = PLATS85_RECTS.conveyor;
          const drawW = p.w + 10;
          const drawH = Math.max(34, Math.round(drawW * (cr.sh / cr.sw)));
          ctx.shadowColor = 'rgba(15, 23, 42, 0.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
          ctx.translate(p.x + p.w / 2, p.y - 4);
          const pDir = p.dir ?? 1;
          if (pDir < 0) ctx.scale(-1, 1);
          ctx.drawImage(plats85Img, cr.sx, cr.sy, cr.sw, cr.sh, -drawW / 2, 0, drawW, drawH);
        }
        ctx.restore();
        if (!reducedMotion) {
          ctx.save();
          ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
          const off = ((state.time * 54 * (p.dir ?? 1)) % 28 + 28) % 28;
          for (let gx = p.x + 12 + off; gx < p.x + p.w - 12; gx += 28) {
            ctx.fillRect(gx, p.y + 3, 7, 2.5);
          }
          ctx.restore();
        }
      } else if (p.type === 'dough') {
        ctx.save();
        if (doughImg.complete && doughImg.naturalWidth > 0) {
          const bouncing = (p.bounceT || 0) > 0;
          const dr = bouncing ? DOUGH_RECTS.bounce : DOUGH_RECTS.idle;
          const drawW = p.w + 16;
          const drawH = Math.min(72, Math.max(44, Math.round(drawW * (dr.sh / dr.sw))));
          const breath = reducedMotion ? 1 : (bouncing ? 1.07 : 1 + Math.sin(state.time * 3.8 + p.x) * 0.025);
          ctx.shadowColor = 'rgba(146, 64, 14, 0.42)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
          ctx.translate(p.x + p.w / 2, p.y + p.h / 2 + 4);
          ctx.scale(breath, bouncing ? 0.90 : 2 - breath);
          ctx.drawImage(doughImg, dr.sx, dr.sy, dr.sw, dr.sh, -drawW / 2, -drawH / 2 - 4, drawW, drawH);
        }
        ctx.restore();
      } else if (p.type === 'brick') {
        const bImg = w.groundStyle === 'citadel' ? tileCitadel : tileStoneBrick;
        if (bImg.complete && bImg.naturalWidth > 0) {
          const th = p.h;
          const tw = Math.max(22, Math.round(th * (bImg.naturalWidth / bImg.naturalHeight)));
          ctx.save(); ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, th, 6); ctx.clip();
          for (let tx = p.x; tx < p.x + p.w; tx += tw) ctx.drawImage(bImg, tx, p.y, tw + 1, th);
          ctx.restore();
          ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, th, 6); ctx.stroke();
        }
      } else {
        const gTile = w.groundStyle === 'moss' ? tileMossW2 : (w.groundStyle === 'citadel' ? tileCitadel : tileGrassW1);
        const eg = ctx.createLinearGradient(0, p.y + 18, 0, p.y + p.h);
        if (w.groundStyle === 'citadel') { eg.addColorStop(0, '#3b3463'); eg.addColorStop(1, '#1d1936'); }
        else if (w.groundStyle === 'moss') { eg.addColorStop(0, '#685033'); eg.addColorStop(1, '#3b2c1a'); }
        else { eg.addColorStop(0, '#7c5234'); eg.addColorStop(1, '#472d1b'); }
        ctx.fillStyle = eg;
        ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(p.x, p.y + 18, p.w, p.h - 18, 6); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.roundRect(p.x + 2, p.y + 20, p.w - 4, p.h - 22, 5); ctx.clip();
        ctx.fillStyle = w.groundStyle === 'citadel' ? 'rgba(167,139,250,0.08)' : 'rgba(255,237,213,0.07)';
        for (let sy = p.y + 42; sy < p.y + p.h - 10; sy += 24) {
          ctx.fillRect(p.x + 6, sy, p.w - 12, 4);
        }
        ctx.restore();
        ctx.beginPath(); ctx.roundRect(p.x, p.y + 18, p.w, p.h - 18, 6); ctx.stroke();
        if (gTile.complete && gTile.naturalWidth > 0) {
          const tileW = 64, tileH = 54;
          ctx.save(); ctx.beginPath(); ctx.roundRect(p.x - 2, p.y - 6, p.w + 4, tileH + 8, 8); ctx.clip();
          for (let tx = p.x - 2; tx < p.x + p.w + 2; tx += tileW - 4) ctx.drawImage(gTile, tx, p.y - 6, tileW, tileH);
          ctx.restore();
        }
      }
    }


    // v8.6 Bespoke 16-Bit Sprites for Prism Switches, Runic Pressure Plates & Golden Harmony Bells!
    for (const sw of state.prismSwitches) {
      const sy = sw.y + (reducedMotion ? 0 : Math.sin(state.time * 5 + sw.x) * 3.5);
      ctx.save();
      const rg = ctx.createRadialGradient(sw.x, sy, 4, sw.x, sy, 30);
      rg.addColorStop(0, state.phaseBlue ? 'rgba(56,189,248,0.52)' : 'rgba(251,191,36,0.52)');
      rg.addColorStop(1, 'rgba(15,23,42,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(sw.x, sy, 30, 0, Math.PI * 2); ctx.fill();
      if (props85Img.complete && props85Img.naturalWidth > 0) {
        const pr = PROPS85_RECTS.prism;
        const ps = 46;
        ctx.drawImage(props85Img, pr.sx, pr.sy, pr.sw, pr.sh, sw.x - ps / 2, sy - ps / 2, ps, ps);
      }
      ctx.fillStyle = 'rgba(15, 25, 51, 0.88)';
      ctx.beginPath(); ctx.arc(sw.x, sy, 9.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = state.phaseBlue ? '#7dd3fc' : '#fde047';
      ctx.font = '900 10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(state.phaseBlue ? 'T' : 'F', sw.x, sy + 3.5);
      ctx.restore();
    }
    for (const pl of state.plates) {
      ctx.save();
      if (plats85Img.complete && plats85Img.naturalWidth > 0) {
        const pr = PLATS85_RECTS.plate;
        const pw = 66, ph = Math.round(pw * (pr.sh / pr.sw));
        const pressY = pl.lit ? 4 : 0;
        ctx.shadowColor = pl.lit ? 'rgba(74, 222, 128, 0.80)' : 'rgba(15, 23, 42, 0.45)';
        ctx.shadowBlur = pl.lit ? 14 : 6;
        ctx.drawImage(plats85Img, pr.sx, pr.sy, pr.sw, pr.sh, pl.x - pw / 2, pl.y - ph + 10 + pressY, pw, ph);
      }
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(15,25,51,0.88)';
      ctx.beginPath(); ctx.roundRect(pl.x - 32, pl.y - 26, 64, 16, 6); ctx.fill();
      ctx.fillStyle = pl.lit ? '#4ade80' : '#fef08a';
      ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(pl.lit ? '🐾 OPEN!' : '🐾 STEP', pl.x, pl.y - 15);
      ctx.restore();
    }
    for (const bl of state.bells) {
      const rot = bl.ringT > 0 ? Math.sin(state.time * 28) * 0.28 * bl.ringT : 0;
      ctx.save();
      ctx.translate(bl.x, bl.y - 14);
      ctx.rotate(rot);
      if (props85Img.complete && props85Img.naturalWidth > 0) {
        const br = PROPS85_RECTS.bell;
        const bh = 44, bw = Math.round(bh * (br.sw / br.sh));
        ctx.shadowColor = bl.lit ? 'rgba(253, 224, 71, 0.80)' : 'rgba(15, 23, 42, 0.42)';
        ctx.shadowBlur = bl.lit ? 14 : 6;
        ctx.drawImage(props85Img, br.sx, br.sy, br.sw, br.sh, -bw / 2, 0, bw, bh);
      }
      ctx.restore();
    }

    // v8.5 Sky-Tier Crumble Clouds, Quests & Cheeky Sky Springs Renderer
    if (state.sky) {
      // Render Spicy Sky-Tier Crumble Clouds using bespoke 16-bit cloud sprite!
      for (const cc of (state.sky.skyCrumble || [])) {
        drawCrumbleCloudSprite(cc);
      }

      // Render Sky Quest Targets with radial contrast glazes
      const sq = state.sky.skyQuest;
      if (sq) {
        const drawSkyBadge = (x: number, y: number, emoji: string, lit: boolean, sub: string) => {
          const bob = reducedMotion ? 0 : Math.sin(state.time * 4.5 + x * 0.03) * 4;
          ctx.save();
          const rg = ctx.createRadialGradient(x, y + bob, 4, x, y + bob, 28);
          rg.addColorStop(0, lit ? 'rgba(250, 204, 21, 0.55)' : 'rgba(15, 23, 42, 0.65)');
          rg.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y + bob, 28, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = lit ? '#fef08a' : '#1e293b';
          ctx.strokeStyle = lit ? '#f59e0b' : '#fde047'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(x, y + bob, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(emoji, x, y + bob + 1);
          if (sub) {
            ctx.fillStyle = 'rgba(15,23,42,0.88)';
            ctx.beginPath(); ctx.roundRect(x - 32, y + bob - 34, 64, 15, 7); ctx.fill();
            ctx.fillStyle = '#fef08a'; ctx.font = '900 9px sans-serif'; ctx.textBaseline = 'alphabetic';
            ctx.fillText(sub, x, y + bob - 23);
          }
          ctx.restore();
        };
        if (sq.type === 'bell_relay' && sq.targets) {
          sq.targets.forEach((t, ti) => drawSkyBadge(t.x, t.y, '🔔', Boolean(t.lit), sq.started && !t.lit ? `${Math.ceil(sq.timer ?? 0)}s` : (t.lit ? 'DONE!' : `BELL ${ti + 1}`)));
        } else if (sq.type === 'lantern_light' && sq.targets) {
          sq.targets.forEach((t) => drawSkyBadge(t.x, t.y, t.lit ? '🌟' : '🏮', Boolean(t.lit), t.lit ? 'LIT!' : 'LIGHT'));
        } else if (sq.type === 'ring_glide' && sq.targets) {
          sq.targets.forEach((t) => drawSkyBadge(t.x, t.y, '✨', Boolean(t.lit), t.lit ? 'OK!' : 'GLIDE'));
        } else if (sq.type === 'parcel_drop') {
          if (!sq.carrying && !sq.done && sq.pickup) drawSkyBadge(sq.pickup.x, sq.pickup.y, '📦', false, 'GRAB');
          if (sq.basket) drawSkyBadge(sq.basket.x, sq.basket.y, '🧺', Boolean(sq.done), sq.done ? 'SENT!' : (sq.carrying ? 'DROP!' : 'BASKET'));
        } else if (sq.type === 'prism_puzzle' && !sq.done && sq.crown) {
          drawSkyBadge(sq.crown.x, sq.crown.y, '👑', false, 'SKY CROWN');
        } else if (sq.type === 'oven_bell' && sq.bell) {
          drawSkyBadge(sq.bell.x, sq.bell.y, '🥐', Boolean(sq.bell.lit), sq.bell.lit ? 'YUM!' : 'OVEN BELL');
        }
      }
      // Render Cheeky Sky Springs (Spicy W4/W10) with bespoke 16-bit purple spring sprite!
      for (const sp of (state.sky.skySprings || [])) {
        drawCheekySpringSprite(sp, 30, 36);
      }
    }

    // Living World Wildflowers (Sprite Cell 3,3!)
    for (const f of state.sproutedFlowers) {
      const sz = 30 * f.s;
      drawPropCell(3, 3, f.x - sz / 2, f.y - sz + 4, sz, sz);
    }

    // v8.5 Dedicated 16-Bit 2-Frame Bouncing Bakery Dough Cushions!
    for (const sp of state.springs) {
      if (doughImg.complete && doughImg.naturalWidth > 0) {
        const bouncing = (sp.compressT || 0) > 0 || (sp.bounceT || 0) > 0.18;
        const dr = bouncing ? DOUGH_RECTS.bounce : DOUGH_RECTS.idle;
        const stretch = (sp.compressT || 0) > 0 ? 0.82 : (1 + (sp.bounceT || 0) * 0.28);
        const drawW = bouncing ? 64 : 56;
        const drawH = Math.round(drawW * (dr.sh / dr.sw));
        ctx.save();
        ctx.fillStyle = 'rgba(120, 53, 15, 0.24)';
        ctx.beginPath();
        ctx.ellipse(sp.x + 22, sp.y + 42, 24, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.translate(sp.x + 22, sp.y + 44);
        ctx.scale(1 / Math.sqrt(stretch), stretch);
        ctx.shadowColor = 'rgba(251, 191, 36, 0.35)';
        ctx.shadowBlur = 7;
        ctx.drawImage(doughImg, dr.sx, dr.sy, dr.sw, dr.sh, -drawW / 2, -drawH, drawW, drawH);
        ctx.restore();
      }
    }

    // PyStudio Golden Treasure Chests
    for (const ch of state.chests) {
      const cImg = ch.open ? propChestOpen : propChestClosed;
      if (cImg.complete && cImg.naturalWidth > 0) ctx.drawImage(cImg, ch.x, ch.y - 2, 46, 44);
    }

    // 16-Bit ? / py Bop Blocks (Sprite Cells 0,0 / 0,1 / 0,2!)
    for (const b of state.bopBlocks) {
      const by = b.y + b.bumpY;
      const isPowBlk = !b.used && (b.reward === 'powerup' || b.reward === 'surprise');
      if (isPowBlk) {
        const g = 0.28 + Math.sin(state.time * 6) * 0.1;
        ctx.fillStyle = b.reward === 'surprise' ? `rgba(250, 204, 21, ${g})` : `rgba(244, 114, 182, ${g})`;
        ctx.beginPath(); ctx.arc(b.x + b.w/2, by + b.h/2, 30, 0, Math.PI * 2); ctx.fill();
      }
      const cellC = b.used ? 2 : (b.label === 'py' ? 1 : 0);
      drawPropCell(0, cellC, b.x - 2, by - 2, b.w + 4, b.h + 4);
      if (isPowBlk) {
        const isSurp = b.reward === 'surprise';
        ctx.fillStyle = 'rgba(15,25,51,0.92)'; ctx.strokeStyle = isSurp ? '#facc15' : '#f472b6'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(b.x - 16, by - 22, 74, 16, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = isSurp ? '#fef08a' : '#fbcfe8'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(isSurp ? '★ SURPRISE' : '★ POWER', b.x + b.w/2, by - 10.5);
      }
    }

    // PyStudio Checkpoint Flags (Cross-browser globalAlpha!)
    for (const cp of state.checkpoints) {
      if (cp.lit) {
        ctx.fillStyle = 'rgba(253,224,71,0.34)';
        ctx.beginPath(); ctx.arc(cp.x + 8, cp.y + 8, 30 + (reducedMotion ? 0 : Math.sin(state.time * 6) * 4), 0, Math.PI * 2); ctx.fill();
      }
      if (propFlagCp.complete && propFlagCp.naturalWidth > 0) {
        ctx.save(); if (!cp.lit) ctx.globalAlpha = 0.58;
        ctx.drawImage(propFlagCp, cp.x - 18, cp.y - 18, 44, 76); ctx.restore();
      }
    }

    // 16-Bit Rune Shrine Pedestal (Sprite Cells 2,0 & 2,1!)
    const sh = w.shrine;
    const pulse = reducedMotion ? 0 : Math.sin(state.time * 5) * 3;
    drawPropCell(2, state.shrineSolved ? 1 : 0, sh.x - 8, sh.y - 22 + pulse, 66, 70);
    if (!state.shrineSolved) {
      ctx.fillStyle = 'rgba(15,25,51,0.9)';
      ctx.beginPath(); ctx.roundRect(sh.x - 32, sh.y - 44 + pulse, 112, 22, 8); ctx.fill();
      ctx.fillStyle = '#f7c852'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('✨ RUNE SHRINE', sh.x + 24, sh.y - 29 + pulse);
    }

    // v9.0 Golden Power Refill Rings (+3s!)
    for (const pr of (state.powerRings || [])) {
      if (pr.got) continue;
      const bob = reducedMotion ? 0 : Math.sin(state.time * 4.5 + pr.x * 0.02) * 5;
      ctx.save(); ctx.translate(pr.x, pr.y + bob);
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5;
      ctx.shadowColor = 'rgba(253, 224, 71, 0.72)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(15,25,51,0.88)';
      ctx.beginPath(); ctx.roundRect(-24, -40, 48, 15, 7); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('+3s ⭕', 0, -29.5);
      ctx.restore();
    }

    // v9.0 World Pet Event Arch & Active Minigame Objects
    if (state.petEvent) {
      const ev = state.petEvent;
      ctx.save();
      const archCol = ev.done ? '#4ade80' : (ev.active ? '#fde047' : '#fb923c');
      ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(ev.archX, ev.archY, 46, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = archCol; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(ev.archX, ev.archY, 46, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(15, 25, 51, 0.9)'; ctx.strokeStyle = archCol; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(ev.archX - 58, ev.archY - 76, 116, 22, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#faf4e8'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(ev.done ? `✅ ${ev.petName} DONE` : (ev.active ? `${ev.icon} ${ev.got}/${ev.total}` : `🐾 PET EVENT`), ev.archX, ev.archY - 62);
      ctx.restore();
      if (ev.active && ev.type === 'parade') {
        for (const it of ev.items) {
          if (it.got) continue;
          const bob = reducedMotion ? 0 : Math.sin(state.time * 7 + it.x * 0.04) * 5;
          ctx.save(); ctx.translate(it.x, it.y + bob);
          ctx.fillStyle = 'rgba(251, 146, 60, 0.42)'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fb923c'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fffbeb'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('★', 0, 1);
          ctx.restore();
        }
      } else if (ev.active && ev.type === 'rescue') {
        for (const bp of ev.items) {
          const yNow = bp.got ? (bp.birdY ?? bp.y) : (bp.y + (reducedMotion ? 0 : Math.sin(state.time * 4 + bp.x) * 8));
          ctx.save(); ctx.translate(bp.x, yNow);
          if (bp.got) {
            ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('🐦', 0, 0);
          } else {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.34)'; ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('🎈', 0, 0);
          }
          ctx.restore();
        }
      } else if (ev.active && ev.type === 'rings') {
        for (const rg of ev.items) {
          if (rg.got) continue;
          ctx.save(); ctx.translate(rg.x, rg.y);
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6;
          ctx.shadowColor = 'rgba(250, 204, 21, 0.8)'; ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      } else if (ev.active && ev.type === 'race') {
        // Friendly Pet Racer & Picnic Finish Banner
        ctx.save();
        ctx.fillStyle = '#4ade80'; ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3;
        ctx.fillRect(ev.finishX - 4, 345, 8, 100);
        ctx.fillStyle = 'rgba(6, 78, 59, 0.92)'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(ev.finishX - 44, 322, 88, 22, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ecfdf5'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🏁 PICNIC', ev.finishX, 336.5);
        const rSz = 78;
        const hop = reducedMotion ? 0 : Math.abs(Math.sin(state.time * 14)) * 7;
        const rk = ev.petKind;
        let drewRacer = false;
        ctx.save();
        ctx.translate(ev.racerX, 445 - hop);
        if (rk === 'ember') drewRacer = drawCell4x4(mountsAnimImg, EMBER_FLY_FRAMES[Math.floor(state.time * 16) % EMBER_FLY_FRAMES.length], -rSz / 2, -rSz + 8, rSz, rSz);
        else if (rk === 'capy') drewRacer = drawCell4x4(capyOtterAnimImg, CAPY_RUN_FRAMES[Math.floor(state.time * 18) % CAPY_RUN_FRAMES.length], -rSz / 2, -rSz + 8, rSz, rSz);
        else if (rk === 'golem') drewRacer = drawCell4x4(mountsAnimImg, [4, 5, 6, 5][Math.floor(state.time * 12) % 4], -rSz / 2, -rSz + 8, rSz, rSz);
        else if (rk === 'stag') drewRacer = drawCell4x4(mountsAnimImg, [8, 9, 10, 9][Math.floor(state.time * 16) % 4], -rSz / 2, -rSz + 8, rSz, rSz);
        else if (rk === 'pet') drewRacer = drawCell4x4(capyOtterAnimImg, OTTER_SWIM_FRAMES[Math.floor(state.time * 16) % OTTER_SWIM_FRAMES.length], -32, -62, 64, 64);
        if (!drewRacer) {
          const sp = getPowerSprite(rk);
          if (sp && sp.img.complete && sp.img.naturalWidth > 0) {
            const r = sp.rect, h = 68, dw = Math.round(h * (r.sw / r.sh));
            ctx.drawImage(sp.img, r.sx, r.sy, r.sw, r.sh, -dw / 2, -h, dw, h);
          }
        }
        ctx.restore();
        ctx.restore();
      }
    }

    // v9.0 Secret Rainbow Coins (Prism Owl Scout) & Golem Stomp Waves
    for (const rc of state.rainbowCoins) {
      if (rc.got) continue;
      const bob = reducedMotion ? 0 : Math.sin(state.time * 6 + rc.x * 0.04) * 5;
      ctx.save(); ctx.translate(rc.x, rc.y + bob);
      ctx.fillStyle = 'rgba(232, 121, 249, 0.42)'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5d0fe'; ctx.strokeStyle = '#c026d3'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#701a75'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🌈', 0, 1);
      ctx.restore();
    }
    for (const sw of state.stompWaves) {
      ctx.save(); ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
      ctx.strokeStyle = '#34d399'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(sw.x, sw.y, sw.r, sw.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // PyStudio Golden Victory Banner (v8.5: 3-Dodge Random Runaway Prank!)
    const fl = w.flag;
    const fpDraw = state.flagPrank;
    const drawFlX = fpDraw ? fpDraw.x : fl.x;
    const drawFlY = fpDraw ? fpDraw.y : fl.y;
    if (fpDraw && fpDraw.hopT < 1) {
      // Dashed golden hop arc trail so players always track where the flag jumped!
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      for (let ti = 0; ti <= 12; ti++) {
        const st = ti / 12;
        const se = 1 - Math.pow(1 - st, 3);
        const px = fpDraw.fromX + (fpDraw.toX - fpDraw.fromX) * se + 12;
        const py = fpDraw.fromY + (fpDraw.toY - fpDraw.fromY) * se - Math.sin(st * Math.PI) * 82 + 42;
        if (ti === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    if (propFlagGoal.complete && propFlagGoal.naturalWidth > 0) {
      ctx.save();
      const _missFlag = getMissingGateTasks();
      if (_missFlag.length > 0) {
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(drawFlX + 12, drawFlY + 34, 48 + (reducedMotion ? 0 : Math.sin(state.time * 4) * 3), 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      const glowCol = _missFlag.length > 0 ? 'rgba(192,132,252,0.32)' : ((fpDraw && fpDraw.runsLeft > 0) ? 'rgba(244,114,182,0.28)' : 'rgba(253,224,71,0.34)');
      ctx.fillStyle = glowCol;
      ctx.beginPath(); ctx.arc(drawFlX + 12, drawFlY + 34, 38 + (reducedMotion ? 0 : Math.sin(state.time * 5) * 5), 0, Math.PI * 2); ctx.fill();
      const tilt = (!reducedMotion && fpDraw)
        ? (fpDraw.hopT < 1 ? (fpDraw.toX >= fpDraw.fromX ? 0.18 : -0.18) : (fpDraw.wiggleT > 0 ? Math.sin(state.time * 28) * 0.14 : 0))
        : 0;
      ctx.translate(drawFlX + 12, drawFlY + 82);
      if (tilt) ctx.rotate(tilt);
      ctx.drawImage(propFlagGoal, -28, -88, 56, 94);
      ctx.restore();
      // Floating prank status pill above the flag (only when flag is visible in camera viewport!)
      const _pillVw = canvas.clientWidth || 390;
      if (fpDraw && drawFlX + 70 >= state.camX && drawFlX - 70 <= state.camX + _pillVw) {
        ctx.save();
        const badgeText = _missFlag.length > 0
          ? `🔒 ${_missFlag.join(' • ')}`
          : (fpDraw.tauntT > 0 ? fpDraw.taunt : (fpDraw.runsLeft > 0 ? `😜 TRICKY FLAG (${fpDraw.dodgesDone}/3)` : '🏁 CATCH ME!'));
        ctx.font = '800 11px system-ui, -apple-system, sans-serif';
        const bw = ctx.measureText(badgeText).width + 16;
        const _vw = canvas.clientWidth || 390;
        const bxP = Math.max(state.camX + bw / 2 + 8, Math.min(state.camX + _vw - bw / 2 - 8, drawFlX + 12));
        const byP = drawFlY - 22 + (reducedMotion ? 0 : Math.sin(state.time * 4.5) * 3);
        ctx.fillStyle = fpDraw.runsLeft > 0 ? 'rgba(88, 28, 135, 0.88)' : 'rgba(21, 128, 61, 0.92)';
        ctx.beginPath(); ctx.roundRect(bxP - bw / 2, byP - 11, bw, 22, 11); ctx.fill();
        ctx.strokeStyle = fpDraw.runsLeft > 0 ? '#f472b6' : '#fde047';
        ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, bxP, byP + 0.5);
        ctx.restore();
      }
    }
    // Render v8.5 Trickster Traps (100% Bespoke 16-Bit Sprites: Crumble-Clouds, Bonk-Blocks, Purple Springs, Fake Flag)
    if (state.tricks) {
      const tr = state.tricks;
      for (const cc of tr.crumble) {
        drawCrumbleCloudSprite(cc);
      }
      for (const bb of tr.bonkBlocks) {
        if (!bb.revealed) continue;
        const by = bb.y + bb.bumpY;
        const br = TRICK_RECTS.bonk;
        ctx.save();
        if (bb.bumpY < -1) {
          ctx.fillStyle = 'rgba(192, 132, 252, 0.32)';
          ctx.beginPath(); ctx.arc(bb.x + bb.w / 2, by + bb.h / 2, 30, 0, Math.PI * 2); ctx.fill();
        }
        if (tricksterPropsImg.complete && tricksterPropsImg.naturalWidth > 0) {
          ctx.shadowColor = 'rgba(88, 28, 135, 0.45)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 3;
          ctx.drawImage(tricksterPropsImg, br.sx, br.sy, br.sw, br.sh, bb.x - 4, by - 4, bb.w + 8, bb.h + 8);
        }
        ctx.restore();
      }
      for (const bs of tr.badSprings) {
        drawCheekySpringSprite(bs, 42, 38);
      }
      for (const gz of tr.gusts) {
        const activeGust = Math.sin(state.time * (state.difficulty === 'spicy' ? 2.4 : 1.7) + gz.phase) > 0.35;
        if (activeGust) {
          ctx.save(); ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)'; ctx.lineWidth = 2.5;
          for (let wi = 0; wi < 6; wi++) {
            const wy = gz.y + 30 + wi * 52;
            const wx = gz.x + gz.w - (((state.time * 280 + wi * 60) % gz.w));
            ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx - 42, wy); ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (tr.fakeCp && !tr.fakeCp.triggered) {
        const fr = TRICK_RECTS.flag;
        ctx.save();
        const shimmer = 0.22 + (reducedMotion ? 0 : Math.sin(state.time * 5) * 0.08);
        ctx.fillStyle = `rgba(192, 132, 252, ${shimmer})`;
        ctx.beginPath(); ctx.arc(tr.fakeCp.x + 12, tr.fakeCp.y + 10, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
        ctx.beginPath(); ctx.ellipse(tr.fakeCp.x + 2, tr.fakeCp.y + 47, 14, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        const sway = reducedMotion ? 0 : Math.sin(state.time * 3.4) * 0.025;
        ctx.translate(tr.fakeCp.x + 2, tr.fakeCp.y + 48);
        ctx.rotate(sway);
        if (tricksterPropsImg.complete && tricksterPropsImg.naturalWidth > 0) {
          ctx.drawImage(tricksterPropsImg, fr.sx, fr.sy, fr.sw, fr.sh, -12, -66, 56, 66);
        }
        ctx.restore();
      }
      if (state.hintActive) {
        ctx.save();
        for (let hi = 1; hi <= 6; hi++) {
          const hx = state.kai.x + state.kai.w / 2 + hi * 55;
          const hy = Math.max(180, Math.min(430, state.kai.y + 12 - Math.sin((hi / 6) * Math.PI) * 58));
          ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
          ctx.beginPath(); ctx.arc(hx, hy + Math.sin(state.time * 6 + hi) * 4, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    // 16-Bit Story Orbs (Sprite Cells 1,2 & 1,3!)
    for (const o of state.orbsList) {
      if (o.got) continue;
      const oy = o.y + (reducedMotion ? 0 : Math.sin(state.time * 4 + o.x) * 5);
      const og = ctx.createRadialGradient(o.x, oy, 4, o.x, oy, 28);
      og.addColorStop(0, 'rgba(186,230,253,0.55)'); og.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = og;
      ctx.beginPath(); ctx.arc(o.x, oy, 28, 0, Math.PI * 2); ctx.fill();
      drawPropCell(w.orbCell[0], w.orbCell[1], o.x - 20, oy - 20, 40, 40);
    }

    // 16-Bit Golden Lotus Coins (Sprite Cell 1,0!)
    for (const c of state.coinsList) {
      if (c.got) continue;
      const by = c.y + (reducedMotion ? 0 : Math.sin(state.time * 4 + c.bob) * 4);
      drawPropCell(1, 0, c.x - 14, by - 14, 28, 28);
    }

    // 16-Bit Golden Star-Seeds (Sprite Cell 1,1!)
    // Draw Active NPC Mission Relics (High-Visibility Tall Emerald Sky-Beam + Label!)
    if (state.mission && state.mission.active && !state.mission.done) {
      state.mission.items.forEach((it, idxM) => {
        if (it.got) return;
        const bob = reducedMotion ? 0 : Math.sin(state.time * 5 + it.x * 0.03) * 7;
        ctx.save();
        // Tall pulsing vertical emerald sky-beam so kids spot it immediately!
        const beamGrad = ctx.createLinearGradient(it.x, it.y - 260, it.x, it.y + 40);
        beamGrad.addColorStop(0, 'rgba(74, 222, 128, 0)');
        beamGrad.addColorStop(0.55, 'rgba(74, 222, 128, 0.22)');
        beamGrad.addColorStop(1, 'rgba(74, 222, 128, 0.04)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(it.x - 16, it.y - 260, 32, 300);

        ctx.translate(it.x, it.y + bob);
        ctx.fillStyle = 'rgba(74, 222, 128, 0.36)';
        ctx.beginPath(); ctx.arc(0, 0, 28 + Math.sin(state.time * 6) * 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#064e3b'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(state.mission.icon, 0, 1);

        // Floating pill label right above the relic
        ctx.textBaseline = 'alphabetic';
        const lbl = `${state.mission.short.toUpperCase()} ${idxM + 1}/3`;
        ctx.font = '900 10px sans-serif';
        const lw = ctx.measureText(lbl).width + 14;
        ctx.fillStyle = '#064e3b'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-lw / 2, -44, lw, 18, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d1fae5';
        ctx.fillText(lbl, 0, -31.5);
        ctx.restore();
      });
    }

    // Draw Pop-Up Bonus Rush Bell & Active Rainbow Rush Coins
    if (state.bonusRush) {
      const br = state.bonusRush;
      if (!br.triggered) {
        const bob = reducedMotion ? 0 : Math.sin(state.time * 5.2) * 6;
        ctx.save();
        const bGrad = ctx.createLinearGradient(br.bellX, br.bellY - 180, br.bellX, br.bellY + 30);
        bGrad.addColorStop(0, 'rgba(251, 146, 60, 0)');
        bGrad.addColorStop(1, 'rgba(251, 146, 60, 0.24)');
        ctx.fillStyle = bGrad;
        ctx.fillRect(br.bellX - 14, br.bellY - 180, 28, 210);
        ctx.translate(br.bellX, br.bellY + bob);
        ctx.fillStyle = 'rgba(251, 146, 60, 0.34)'; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🔔', 0, 1);
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-42, -44, 84, 18, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef3c7'; ctx.font = '900 10px sans-serif';
        ctx.fillText('BONUS RUSH!', 0, -31.5);
        ctx.restore();
      } else if (br.active) {
        for (const rc of br.coins) {
          if (rc.got) continue;
          const bob = reducedMotion ? 0 : Math.sin(state.time * 7 + rc.x * 0.05) * 5;
          ctx.save(); ctx.translate(rc.x, rc.y + bob);
          ctx.fillStyle = 'rgba(251, 146, 60, 0.38)'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fb923c'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fffbeb'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('★', 0, 1);
          ctx.restore();
        }
      }
    }

    // Draw Floating Power-Up Orbs (v8.6 16-bit Surprise Power-Up Sprites + Halo + Name Pill!)
    for (const pu of state.powerups) {
      if (pu.got) continue;
      const bob = reducedMotion ? 0 : Math.sin(state.time * 4.5 + pu.x * 0.02) * 6;
      const meta = SURPRISE_META[pu.kind];
      const col = meta ? meta.col : (pu.kind === 'shield' ? '#38bdf8' : (pu.kind === 'magnet' ? '#f472b6' : '#fde047'));
      const emo = meta ? meta.emo : (pu.kind === 'shield' ? '🫧' : (pu.kind === 'magnet' ? '🧲' : '🪶'));
      const tag = meta ? meta.short : (pu.kind === 'shield' ? 'SHIELD' : (pu.kind === 'magnet' ? 'MAGNET' : 'FEATHER'));
      ctx.save();
      const pGrad = ctx.createLinearGradient(pu.x, pu.y - 150, pu.x, pu.y + 26);
      pGrad.addColorStop(0, col + '00');
      pGrad.addColorStop(0.65, col + '1c');
      pGrad.addColorStop(1, col + '36');
      ctx.fillStyle = pGrad;
      ctx.fillRect(pu.x - 14, pu.y - 150, 28, 176);
      ctx.fillRect(pu.x - 6, pu.y - 140, 12, 166);
      ctx.translate(pu.x, pu.y + bob);
      const haloR = 32 + (reducedMotion ? 0 : Math.sin(state.time * 6) * 2.5);
      const hGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, haloR);
      hGrad.addColorStop(0, col + '55');
      hGrad.addColorStop(1, col + '00');
      ctx.fillStyle = hGrad; ctx.beginPath(); ctx.arc(0, 0, haloR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f1933'; ctx.strokeStyle = col; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const ps = getPowerSprite(pu.kind);
      if (ps && ps.img.complete && ps.img.naturalWidth > 0) {
        const pr = ps.rect, sSize = 36;
        const asp = pr.sw / pr.sh;
        const dw = asp >= 1 ? sSize : Math.round(sSize * asp);
        const dh = asp >= 1 ? Math.round(sSize / asp) : sSize;
        ctx.drawImage(ps.img, pr.sx, pr.sy, pr.sw, pr.sh, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(emo, 0, 1);
        ctx.textBaseline = 'alphabetic';
      }
      ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      const pillW = Math.max(62, Math.ceil(ctx.measureText(tag).width) + 18);
      ctx.fillStyle = '#0f1933'; ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-pillW / 2, -46, pillW, 18, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillText(tag, 0, -33.5);
      ctx.restore();
    }
    for (const s of state.starsList) {
      if (s.got) continue;
      const sy = s.y + (reducedMotion ? 0 : Math.sin(state.time * 3.5 + s.x) * 5);
      drawPropCell(1, 1, s.x - 19, sy - 19, 38, 38);
    }

    // Goofy Static Puffs (Pilot 4x4 Sprite Sheet)
    for (const p of state.puffs) {
      let row = 0, col = 0;
      if (!p.healed) { const f = Math.floor(p.animT) % 8; row = Math.floor(f / 4); col = f % 4; }
      else if (p.transformT < 0.45) { row = 2; col = Math.min(3, Math.floor((p.transformT / 0.45) * 4)); }
      else { row = 3; col = Math.floor(p.animT) % 4; }
      const py = p.healed ? p.birdY : p.y;
      if (puffImg.complete && puffImg.naturalWidth > 0) {
        const cw = puffImg.naturalWidth / 4, ch = puffImg.naturalHeight / 4;
        const pHop = reducedMotion ? 0 : (p.healed ? Math.sin(p.animT * 1.4) * 5 : -Math.abs(Math.sin(p.animT * 0.7)) * 4.5);
        const pSq = reducedMotion ? 0 : (p.healed ? Math.sin(p.animT * 1.4) * 0.06 : Math.sin(p.animT * 1.4) * 0.075);
        ctx.save(); ctx.translate(p.x + 28, py + 28 + pHop);
        ctx.scale((p.vx < 0 && !p.healed ? -1 : 1) * (1 - pSq * 0.6), 1 + pSq);
        ctx.drawImage(puffImg, col * cw, row * ch, cw, ch, -30, -30, 60, 60);
        ctx.restore();
      }
    }

    if (state.pup) drawPup(state.pup);
    // v8.5 Sparkling River Waterways & Golden Dragon Boat!
    for (const b of (state.waterBoats || [])) {
      const rw = (b.x1 - b.x0) + 120;
      const rx = b.x0 - 60;
      const ry = b.y + 4;
      ctx.save();
      const wg = ctx.createLinearGradient(0, ry, 0, ry + 130);
      wg.addColorStop(0, 'rgba(34, 211, 238, 0.72)');
      wg.addColorStop(0.45, 'rgba(14, 165, 233, 0.85)');
      wg.addColorStop(1, 'rgba(3, 105, 161, 0.92)');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(rx, ry, rw, 130, [10, 10, 0, 0]); ctx.fill();
      // Animated white foam crest ripples
      ctx.strokeStyle = 'rgba(236, 254, 255, 0.65)';
      ctx.lineWidth = 2.5;
      for (let wi = 0; wi < Math.floor(rw / 44); wi++) {
        const wx = rx + 18 + wi * 44 + (reducedMotion ? 0 : Math.sin(state.time * 3 + wi) * 6);
        const wy = ry + 6 + (wi % 2) * 8;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 11, wy - 4, wx + 22, wy); ctx.stroke();
      }
      // Draw the 16-bit Golden Dragon Boat!
      const bob = reducedMotion ? 0 : Math.sin(state.time * 4.2 + b.t * 8) * 3.5;
      if (dragonBoatImg.complete && dragonBoatImg.naturalWidth > 0) {
        const bw = 132, bh = Math.round(132 * (dragonBoatImg.naturalHeight / dragonBoatImg.naturalWidth));
        ctx.save();
        const boatRock = reducedMotion ? 0 : Math.sin(state.time * 4.2 + b.t * 8) * 0.045;
        ctx.translate(b.x, b.y + bob + 12);
        if (b.returning) ctx.scale(-1, 1);
        ctx.rotate(boatRock);
        ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
        ctx.shadowBlur = 10;
        ctx.drawImage(dragonBoatImg, -bw / 2, -bh + 10, bw, bh);
        ctx.restore();
      }
      if (!b.riding && !b.returning) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.beginPath(); ctx.roundRect(b.x - 50, b.y - 68, 100, 20, 10); ctx.fill();
        ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#cffafe'; ctx.font = '800 10px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🚣 HOP ABOARD!', b.x, b.y - 54);
      }
      ctx.restore();
    }

    // v8.5 Rideable Golden Cloud-Dragon Kite (Vol. 1 Canon-Safe Magical Wind-Dragon)
    for (const m of (state.skyMounts || [])) {
      ctx.save();
      // Faint golden wind-current guide path so players see where the dragon will fly!
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.34)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      for (let si = 0; si <= 18; si++) {
        const st = si / 18;
        const px = m.x0 + (m.x1 - m.x0) * st;
        const py = m.y0 + (m.y1 - m.y0) * st - Math.sin(st * Math.PI) * (m.arcH ?? 0);
        if (si === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
      if (extrasImg.complete && extrasImg.naturalWidth > 0) {
        const dr = EXTRA_RECTS.skyDragon;
        const dw = 112, dh = Math.round(112 * (dr.sh / dr.sw));
        ctx.shadowColor = 'rgba(251, 191, 36, 0.55)';
        ctx.shadowBlur = 12;
        ctx.translate(m.x, m.y);
        if (m.returning) ctx.scale(-1, 1);
        const bob = reducedMotion ? 0 : Math.sin(state.time * 6) * 3;
        const wingUnd = reducedMotion ? 1 : 1 + Math.sin(state.time * 12) * 0.055;
        const pitch = reducedMotion ? 0 : (m.riding ? -Math.cos(m.t * Math.PI) * 0.20 : Math.sin(state.time * 2.8) * 0.05);
        ctx.rotate(pitch);
        ctx.scale(1, wingUnd);
        ctx.drawImage(extrasImg, dr.sx, dr.sy, dr.sw, dr.sh, -dw / 2, -dh / 2 + bob, dw, dh);
      }
      ctx.restore();
      if (!m.riding && !m.returning) {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath(); ctx.roundRect(m.x - 44, m.y - 54, 88, 20, 10); ctx.fill();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.font = '800 10px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🐉 HOP ON!', m.x, m.y - 40);
        ctx.restore();
      }
    }

    for (const a of state.afterimages) drawKaiSprite(a.x, a.y, a.facing, 1.08, 0.95, a.alpha * 0.45, a.mountKind || null);
    drawKaiSprite(state.kai.x, state.kai.y, state.kai.facing, state.kai.sx, state.kai.sy, 1);

    // Ambient Sun-Motes, Particles & Floating Texts
    if (!reducedMotion) {
      ctx.fillStyle = 'rgba(254,240,138,0.65)';
      for (const m of state.ambientMotes) {
        const my = m.y + Math.sin(state.time * 1.4 + m.ph) * 14;
        ctx.beginPath(); ctx.arc(m.x, my, m.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (!reducedMotion && state.vfxRings && state.vfxRings.length > 0) {
      ctx.save();
      for (const rg of state.vfxRings) {
        const a = Math.max(0, rg.life / rg.maxLife);
        ctx.globalAlpha = a * 0.78;
        ctx.strokeStyle = rg.color; ctx.lineWidth = 2.6 * a + 0.8;
        ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
    if (state.pup && state.pup.scoopTarget && !reducedMotion) {
      const st = state.pup.scoopTarget;
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)'; ctx.lineWidth = 2.2; ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(state.pup.x + 20, state.pup.y + 18);
      ctx.quadraticCurveTo((state.pup.x + 20 + st.x) * 0.5, Math.min(state.pup.y, st.y) - 18, st.x, st.y);
      ctx.stroke();
      ctx.restore();
    }
    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // v8.6 Zippy Collector Pet (floating golden Cloud-Otter helper!)
    if (state.activePower.pet > 0 && state.collectorPet) {
      const pet = state.collectorPet;
      const bob = reducedMotion ? 0 : Math.sin(state.time * 7.5) * 4;
      const kcx = state.kai.x + state.kai.w / 2, kcy = state.kai.y + state.kai.h / 2;
      ctx.save();
      if (pet.mode === 'return' && pet.target) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(kcx, kcy); ctx.lineTo(pet.x, pet.y + bob); ctx.stroke();
        ctx.setLineDash([]);
      }
      const pg = ctx.createRadialGradient(pet.x, pet.y + bob, 4, pet.x, pet.y + bob, 30);
      pg.addColorStop(0, 'rgba(250, 204, 21, 0.55)'); pg.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(pet.x, pet.y + bob, 30, 0, Math.PI * 2); ctx.fill();
      const petSpd = Math.hypot(pet.vx || 0, pet.vy || 0);
      const oIdx = OTTER_SWIM_FRAMES[Math.floor(pet.animT || (state.time * 14)) % OTTER_SWIM_FRAMES.length];
      const grabPopT = pet.grabPopT ?? 0;
      const grabPop = (!reducedMotion && grabPopT > 0) ? Math.sin((grabPopT / 0.22) * Math.PI) * 0.22 : 0;
      const oTilt = reducedMotion ? 0 : (pet.bankAngle ?? Math.max(-0.28, Math.min(0.28, ((pet.vy || 0) * 0.00055) + ((pet.vx || 0) * pet.facing * 0.00018))));
      const oStretch = reducedMotion ? 0 : Math.min(0.14, petSpd * 0.00024);
      ctx.translate(pet.x, pet.y + bob);
      ctx.scale(pet.facing * (1 + oStretch + grabPop), 1 - oStretch * 0.45 + grabPop * 0.5);
      ctx.rotate(oTilt);
      if (!drawCell4x4(capyOtterAnimImg, oIdx, -28, -28, 56, 56) && power86Img.complete && power86Img.naturalWidth > 0) {
        const pr = POWER86_RECTS.pet;
        const ph = 44, pw = Math.round(ph * (pr.sw / pr.sh));
        ctx.drawImage(power86Img, pr.sx, pr.sy, pr.sw, pr.sh, -pw / 2, -ph / 2, pw, ph);
      }
      ctx.restore();
    }
    // v9.0 Prism Owl Scout Helper
    if (state.activePower.owl > 0 && state.scoutOwl) {
      const ow = state.scoutOwl;
      const wingBeat = reducedMotion ? 0 : Math.sin(state.time * 15);
      const liftY = wingBeat * 5.5;
      const owTilt = reducedMotion ? 0 : Math.max(-0.24, Math.min(0.24, ((ow.vy || 0) * 0.00055) + ((ow.vx || 0) * ow.facing * 0.00022)));
      ctx.save();
      const og = ctx.createRadialGradient(ow.x, ow.y + liftY, 4, ow.x, ow.y + liftY, 34);
      og.addColorStop(0, 'rgba(232, 121, 249, 0.56)'); og.addColorStop(1, 'rgba(232, 121, 249, 0)');
      ctx.fillStyle = og; ctx.beginPath(); ctx.arc(ow.x, ow.y + liftY, 34, 0, Math.PI * 2); ctx.fill();
      ctx.translate(ow.x, ow.y + liftY);
      ctx.scale(ow.facing, 1);
      ctx.rotate(owTilt);
      // Translucent magenta-cyan wing-sweep arcs synced to downstroke
      if (!reducedMotion && wingBeat > 0.15) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.75, wingBeat * 0.65);
        ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-4, -2, 26, Math.PI * 1.15, Math.PI * 1.65); ctx.stroke();
        ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(4, -2, 26, -Math.PI * 0.65, -Math.PI * 0.15); ctx.stroke();
        ctx.restore();
      }
      ctx.scale(1 - wingBeat * 0.08, 1 + wingBeat * 0.13);
      if (power90Img.complete && power90Img.naturalWidth > 0) {
        const r = POWER90_RECTS.owl;
        const oh = 48, owd = Math.round(oh * (r.sw / r.sh));
        ctx.drawImage(power90Img, r.sx, r.sy, r.sw, r.sh, -owd / 2, -oh / 2, owd, oh);
      }
      ctx.restore();
    }
    // Kai Active Power-Up Auras (including v8.6 Starlight Feather-Magnet Wildcard!)
    if (state.activePower.shield || state.activePower.magnet > 0 || state.activePower.feather > 0 || state.activePower.starlight > 0 || state.activePower.emberGlide > 0) {
      const cx = state.kai.x + state.kai.w / 2, cy = state.kai.y + state.kai.h / 2;
      ctx.save();
      if (state.activePower.shield) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'; ctx.fillStyle = 'rgba(56, 189, 248, 0.14)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, 34 + (reducedMotion ? 0 : Math.sin(state.time * 6) * 2), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (state.activePower.magnet > 0) {
        const magAngle = reducedMotion ? 0 : state.time * 2;
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.55)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, 44 + (reducedMotion ? 0 : Math.sin(state.time * 8) * 3), magAngle, magAngle + Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
      }
      if (state.activePower.feather > 0 || state.activePower.emberGlide > 0) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 28 + (reducedMotion ? 0 : Math.sin(state.time * 10) * 2), 0, Math.PI * 2); ctx.stroke();
      }
      if (state.activePower.starlight > 0) {
        const slAngle = reducedMotion ? 0 : state.time * 2.2;
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.82)'; ctx.setLineDash([7, 5]); ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(cx, cy, 48 + (reducedMotion ? 0 : Math.sin(state.time * 7) * 3), slAngle, slAngle + Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 38 + (reducedMotion ? 0 : Math.cos(state.time * 8) * 2.5), 0, Math.PI * 2); ctx.stroke();
        if (!reducedMotion) {
          ctx.save();
          ctx.strokeStyle = 'rgba(233, 213, 255, 0.55)'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 5]);
          let tethers = 0;
          for (const c of state.coinsList) {
            if (c.got || tethers >= 4) continue;
            if (Math.hypot(c.x - cx, c.y - cy) < 240) {
              ctx.beginPath(); ctx.moveTo(cx, cy);
              ctx.quadraticCurveTo((cx + c.x) * 0.5, Math.min(cy, c.y) - 22, c.x, c.y);
              ctx.stroke(); tethers++;
            }
          }
          ctx.restore();
        }
        for (let si = 0; si < 4; si++) {
          const sa = (reducedMotion ? 0 : state.time * 3.4) + si * (Math.PI / 2);
          const sxp = cx + Math.cos(sa) * 48, syp = cy + Math.sin(sa) * 48;
          ctx.fillStyle = si % 2 === 0 ? '#fef08a' : '#e9d5ff';
          ctx.beginPath(); ctx.arc(sxp, syp, 4.2, 0, Math.PI * 2); ctx.fill();
        }
        if (power86Img.complete && power86Img.naturalWidth > 0) {
          const sr = POWER86_RECTS.starlight;
          const pulse = reducedMotion ? 1 : 1 + Math.sin(state.time * 8) * 0.08;
          const sz = Math.round(28 * pulse);
          ctx.globalAlpha = 0.9;
          ctx.drawImage(power86Img, sr.sx, sr.sy, sr.sw, sr.sh, cx - sz / 2, state.kai.y - 38, sz, sz);
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
    }
    for (const ft of state.floatingTexts) {
      ctx.globalAlpha = Math.min(1, ft.life * 1.4);
      ctx.font = '900 14px sans-serif'; ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 5; ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color; ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // v8.6 Screen-Space Surprise Power-Up Roulette Spinner Card
    if (state.roulette) {
      const rl = state.roulette;
      const dprR = window.devicePixelRatio || 1;
      const rvw = canvas.width / dprR;
      const rk = SURPRISE_CYCLE[rl.idx % SURPRISE_CYCLE.length];
      const meta = SURPRISE_META[rk];
      const cardW = 248, cardH = 74;
      const rx = (rvw - cardW) / 2;
      const ry = rvw <= 720 ? 250 : 124;
      const pulse = (!reducedMotion && rl.done) ? (1 + Math.sin(state.time * 22) * 0.045) : 1;
      ctx.save();
      ctx.translate(rx + cardW / 2, ry + cardH / 2);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = 'rgba(15, 25, 51, 0.95)';
      ctx.strokeStyle = rl.done ? '#fde047' : meta.col;
      ctx.lineWidth = rl.done ? 4 : 3;
      ctx.shadowColor = rl.done ? 'rgba(250, 204, 21, 0.72)' : 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = rl.done ? 22 : 12;
      ctx.beginPath(); ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, 18); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      const rps = getPowerSprite(rk);
      if (rps && rps.img.complete && rps.img.naturalWidth > 0) {
        const rr = rps.rect, sSz = 52, asp = rr.sw / rr.sh;
        const dw = asp >= 1 ? sSz : Math.round(sSz * asp);
        const dh = asp >= 1 ? Math.round(sSz / asp) : sSz;
        ctx.drawImage(rps.img, rr.sx, rr.sy, rr.sw, rr.sh, -cardW / 2 + 16 + (52 - dw) / 2, -dh / 2, dw, dh);
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fde047'; ctx.font = '900 10px sans-serif';
      ctx.fillText(rl.done ? '🎉 SURPRISE UNLOCKED!' : '★ SURPRISE ROULETTE...', -cardW / 2 + 78, -10);
      ctx.fillStyle = '#faf4e8'; ctx.font = '900 15px sans-serif';
      ctx.fillText(meta.name, -cardW / 2 + 78, 12);
      ctx.fillStyle = meta.col; ctx.font = '800 10.5px sans-serif';
      ctx.fillText(`${getPowerDuration(rk, worldIdx)}s POWER-UP!${worldIdx === 0 ? ' (W1!)' : ''}`, -cardW / 2 + 78, 27);
      ctx.restore();
    }

    // Screen-Space Quest Compass Arrow pointing to nearest off-screen Mission Relic!
    if (state.mission && state.mission.active && !state.mission.done) {
      const rem = state.mission.items.filter((it) => !it.got);
      if (rem.length > 0) {
        const kx = state.kai.x + state.kai.w / 2;
        rem.sort((a, b) => Math.abs(a.x - kx) - Math.abs(b.x - kx));
        const target = rem[0];
        const dprC = window.devicePixelRatio || 1;
        const vw = canvas.width / dprC, vh = canvas.height / dprC;
        const cScale = vh < 560 ? Math.max(0.62, vh / 560) : 1;
        const screenX = (target.x - state.camX) * cScale;
        if (screenX < 40 || screenX > vw - 40) {
          const isRight = screenX > vw - 40;
          const distM = Math.max(1, Math.round(Math.abs(target.x - kx) / 25));
          const px = isRight ? vw - 134 : 14;
          const cOffY = vh >= 560 ? Math.max(0, vh - 550) : 0;
          const py = Math.min(vh - 150, Math.max(168, (target.y - (state.camY || 0)) * cScale + cOffY));
          const pulseX = reducedMotion ? 0 : Math.sin(state.time * 7) * 4;
          ctx.save();
          ctx.translate(px + (isRight ? pulseX : -pulseX), py);
          ctx.fillStyle = 'rgba(6, 78, 59, 0.94)'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.roundRect(0, 0, 120, 32, 16); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ecfdf5'; ctx.font = '900 12px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(isRight ? `${state.mission.icon} ${distM}m  ➜` : `⬅  ${distM}m ${state.mission.icon}`, 60, 20.5);
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }
