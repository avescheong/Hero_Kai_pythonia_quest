import { damp } from '../assets/manifest';
import { SURPRISE_META, clearMounts, formatTime, getMedal } from '../entities/powerDeck';
import { computeLandingSquash, stepSpring, computeSwoopStep, computeOwlFigure8 } from '../render/animJuice';
import { HATS } from '../save/kai2Codec';
import { SURPRISE_CYCLE } from '../worlds/act2Builder';
import type { GameRuntime } from './runtime';

export function stepUpdate(rt: GameRuntime, dt: number): void {
  const state = rt.state;
  if (!state) return;
  const { worldIdx, studentSave, keys, reducedMotion, canvas } = rt;
  const WORLDS = rt.worlds;
  const { sfx, bgm } = rt.audio;
  const {
    getActivePlatforms, getBloomPct, addScore, recordBonk, getMissingGateTasks,
    startPetEvent, completePetEvent, startPowerRoulette, grantPowerUp,
    updatePowerBar, updatePetGuideBanner, updateHud, spawnParticles, addFloatText,
    openShrine, openNpcMissionModal, showToast, persistStudentSave, initWorld
  } = rt;

    if (!rt.started || rt.modalOpen || state.won) return;
    if (!Number.isFinite(dt) || dt <= 0) return;
  dt = Math.min(dt, 0.035);
  if (rt.freezeTimer > 0) { rt.freezeTimer = Math.max(0, rt.freezeTimer - dt); return; }
    state.time += dt;
    state.elapsed += dt;
    const prevSec = Math.floor(state.elapsed - dt);
    const curSec = Math.floor(state.elapsed);
    const apU = state.activePower;
    let powerTicked = false;
    if (apU.feather > 0) { apU.feather = Math.max(0, apU.feather - dt); powerTicked = true; }
    if (apU.magnet > 0) { apU.magnet = Math.max(0, apU.magnet - dt); powerTicked = true; }
    if (apU.ember > 0) {
      apU.ember = Math.max(0, apU.ember - dt); powerTicked = true;
      if (apU.ember === 0) {
        const ek = state.kai;
        if (!ek.onGround && !ek.onBoat && !ek.onMount && !ek.onZip && !ek.climbing) {
          apU.emberGlide = 1.5;
          sfx.featherGlide();
          spawnParticles(ek.x + ek.w / 2, ek.y + ek.h / 2, '#fde047', 18, 145);
          showToast('🪶 Ember zoomed ahead! Safe 1.5s Feather-Glide down!', 2200);
        }
        bgm.sync(); updatePowerBar();
      }
    } else if (apU.emberGlide > 0) {
      apU.emberGlide = Math.max(0, apU.emberGlide - dt); powerTicked = true;
      if (apU.emberGlide === 0) updatePowerBar();
    }
    if (apU.capy > 0) {
      apU.capy = Math.max(0, apU.capy - dt); powerTicked = true;
      if (apU.capy === 0) { bgm.sync(); updatePowerBar(); }
    }
    if (apU.golem > 0) {
      apU.golem = Math.max(0, apU.golem - dt); powerTicked = true;
      if (apU.golem === 0) { bgm.sync(); updatePowerBar(); }
    }
    if (apU.toadstool > 0) {
      apU.toadstool = Math.max(0, apU.toadstool - dt); powerTicked = true;
      if (apU.toadstool === 0) { state.toadChain = 0; state.toadWindow = 0; bgm.sync(); updatePowerBar(); }
    }
    if (apU.stag > 0) {
      apU.stag = Math.max(0, apU.stag - dt); powerTicked = true;
      if (apU.stag === 0) { bgm.sync(); updatePowerBar(); }
    }
    if (apU.owl > 0) {
      apU.owl = Math.max(0, apU.owl - dt); powerTicked = true;
      if (apU.owl === 0) { state.scoutOwl = null; updatePowerBar(); }
    }
    if (state.stompCd > 0) state.stompCd = Math.max(0, state.stompCd - dt);
    if (state.toadWindow > 0) state.toadWindow = Math.max(0, state.toadWindow - dt);
    if (state.gateBounceCd > 0) state.gateBounceCd = Math.max(0, state.gateBounceCd - dt);
    if (state.tempClouds.length > 0) {
      state.tempClouds.forEach((tc) => { tc.life -= dt; });
      state.tempClouds = state.tempClouds.filter((tc) => tc.life > 0);
    }
    if (state.stompWaves.length > 0) {
      state.stompWaves.forEach((sw) => { sw.r += 340 * dt; sw.life -= dt; });
      state.stompWaves = state.stompWaves.filter((sw) => sw.life > 0);
    }
    if (state.vfxRings && state.vfxRings.length > 0) {
      state.vfxRings.forEach((rg) => { rg.r += ((rg.maxR - rg.r) * 8 + 90) * dt; rg.life -= dt; });
      state.vfxRings = state.vfxRings.filter((rg) => rg.life > 0);
    }
    if (state.vfxRings && state.vfxRings.length > 24) state.vfxRings.splice(0, state.vfxRings.length - 24);
    if (state.shakeT > 0) state.shakeT = Math.max(0, state.shakeT - dt);
    if (state.shrineExitCd > 0) state.shrineExitCd = Math.max(0, state.shrineExitCd - dt);
    if (apU.pet > 0) {
      apU.pet = Math.max(0, apU.pet - dt); powerTicked = true;
      if (apU.pet === 0) {
        if (state.collectorPet && state.collectorPet.target && !state.collectorPet.target.got) {
          state.collectorPet.target.x = state.kai.x + state.kai.w / 2;
          state.collectorPet.target.y = state.kai.y + state.kai.h / 2;
        }
        state.collectorPet = null; updatePowerBar();
      }
    }
    if (apU.starlight > 0) {
      apU.starlight = Math.max(0, apU.starlight - dt); powerTicked = true;
      if (apU.starlight === 0) updatePowerBar();
    }
    // v8.6 Surprise Power-Up Roulette spinner
    if (state.roulette) {
      const rl = state.roulette;
      if (!rl.done) {
        rl.timer -= dt;
        const progress = 1 - Math.max(0, rl.timer / rl.total);
        const stepDur = 0.055 + progress * 0.095;
        rl.tickAcc += dt;
        if (rl.tickAcc >= stepDur) {
          rl.tickAcc = 0;
          rl.idx = (rl.idx + 1) % SURPRISE_CYCLE.length;
          sfx.rouletteTick();
        }
        if (rl.timer <= 0) {
          rl.done = true;
          rl.idx = SURPRISE_CYCLE.indexOf(rl.targetKind as (typeof SURPRISE_CYCLE)[number]);
          if (rl.idx < 0) rl.idx = 0;
          rl.flashT = 0.78;
          sfx.rouletteWin();
          grantPowerUp(rl.targetKind, state.kai.x + state.kai.w / 2, state.kai.y - 16);
        }
      } else {
        rl.flashT -= dt;
        if (rl.flashT <= 0) state.roulette = null;
      }
    }
    if (curSec !== prevSec) {
      const tEl = document.getElementById('time-count');
      if (tEl) tEl.textContent = formatTime(state.elapsed);
      if (powerTicked || (state.bonusRush && state.bonusRush.active)) updatePowerBar();
      else updatePetGuideBanner();
    } else if (apU.emberGlide > 0) {
      updatePowerBar();
    }

    // Update Moving Platforms & Dough Bounce Frames
    for (const p of state.platforms) {
      if ((p.bounceT ?? 0) > 0) p.bounceT = Math.max(0, (p.bounceT ?? 0) - dt);
      if (state.tricks && state.tricks.crumble.length > 0 && p.type === 'float' &&
          state.tricks.crumble.some((cc) => Math.abs(cc.y - p.y) < 12 && cc.x < p.x + p.w && cc.x + cc.w > p.x)) continue;
      p.prevX = p.x; p.prevY = p.y;
      if (p.type === 'moving') {
        const spd = p.spd ?? 1, ax = p.ax ?? p.x, bx = p.bx ?? p.x, ay = p.ay ?? p.y, by = p.by ?? p.y;
        const t = (Math.sin(state.time * spd) + 1) * 0.5;
        p.x = ax + (bx - ax) * t;
        p.y = ay + (by - ay) * t;
      } else if (p.type === 'orbit') {
        const a = (p.ang ?? 0) + state.time * (p.spd ?? 1);
        p.x = (p.cx ?? p.x) + Math.cos(a) * (p.rx ?? 0) - p.w / 2;
        p.y = (p.cy ?? p.y) + Math.sin(a) * (p.ry ?? 0) - p.h / 2;
      }
    }

    const targetMist = state.w.misty ? Math.max(0, 0.16 * (1 - getBloomPct() / 100)) : 0;
    state.mistAlpha += (targetMist - state.mistAlpha) * Math.min(1, dt * 3);

    // Animated Bridge Reveal
    if (state.shrineSolved && state.bridgeReveal < 2) {
      state.bridgeReveal += dt;
      const bBlocks = state.w.bridgeBlocks ?? [];
      const expected = Math.min(bBlocks.length, Math.floor(state.bridgeReveal / 0.26) + 1);
      while (state.bridgePoppedCount < expected) {
        const b = bBlocks[state.bridgePoppedCount];
        sfx.stack(state.bridgePoppedCount);
        spawnParticles(b.x + b.w / 2, b.y + 12, '#f7c852', 14, 160);
        addFloatText(b.x + b.w / 2, b.y - 10, b.label || '', '#fef08a');
        state.bridgePoppedCount++;
      }
    }

    const k = state.kai;
    if (k.dashCd > 0) k.dashCd -= dt;
    if (k.wobbleTimer > 0) k.wobbleTimer -= dt;
    if (k.cheerTimer > 0) k.cheerTimer -= dt;
    k.landTimer = Math.max(0, (k.landTimer || 0) - dt);
    k.sx = damp(k.sx, 1, 14, dt);
    k.sy = damp(k.sy, 1, 14, dt);

    if (k.dashTimer > 0) {
      k.dashTimer -= dt;
      if (!reducedMotion && state.afterimages.length < 10) state.afterimages.push({ x: k.x, y: k.y, facing: k.facing, alpha: 0.55, mountKind: apU.ember > 0 ? 'ember' : (apU.capy > 0 ? 'capy' : (apU.stag > 0 ? 'stag' : null)) });
    } else {
      const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const isEmberFly = apU.ember > 0 && !k.onMount && !k.onBoat && !k.onZip;
      const maxSpd = isEmberFly ? 330 : (apU.capy > 0 ? Math.round(275 * 1.45) : (apU.stag > 0 ? Math.round(275 * 1.25) : (apU.toadstool > 0 ? 305 : (apU.golem > 0 ? 250 : 275))));
      const accel  = isEmberFly ? 2100 : (apU.capy > 0 ? Math.round(1750 * 1.45) : (apU.stag > 0 ? 2150 : (apU.toadstool > 0 ? 1950 : (apU.golem > 0 ? 1600 : 1750))));
      if (move !== 0) {
        if (k.onGround && move !== (k.prevFacing || k.facing) && Math.abs(k.vx) > 125 && !reducedMotion) {
          k.sx = 0.78; k.sy = 1.12; k.tilt = -move * 0.14; k.hatLagVy = -75;
          spawnParticles(k.x + k.w / 2, k.y + k.h - 2, 'rgba(231,211,176,0.92)', 4, 85);
        }
        k.facing = move;
        k.prevFacing = move;
        k.vx += move * accel * dt;
        if (Math.abs(k.vx) > maxSpd) k.vx = Math.sign(k.vx) * maxSpd;
      } else {
        k.vx *= Math.pow(0.001, dt);
        if (Math.abs(k.vx) < 8) k.vx = 0;
      }
      if (apU.capy > 0 && k.onGround && Math.abs(k.vx) > 95 && Math.random() < 0.35) {
        spawnParticles(k.x + k.w / 2 - k.facing * 20, k.y + k.h - 2, '#e7d3b0', 1, 55);
      }
      const mountTrail = !reducedMotion && !k.onMount && !k.onBoat && !k.onZip && (
        (apU.capy > 0 && Math.abs(k.vx) > 290) ||
        (apU.ember > 0 && (keys.up || keys.jump)) ||
        (apU.stag > 0 && !k.onGround)
      );
      if (mountTrail && state.afterimages.length < 8 && Math.random() < 0.38) {
        const mk = apU.ember > 0 ? 'ember' : (apU.capy > 0 ? 'capy' : 'stag');
        state.afterimages.push({ x: k.x, y: k.y, facing: k.facing, alpha: 0.38, mountKind: mk });
      }
    }

    // v8.5 Climbables (5-button mobile friendly: hold ▲ UP to climb, JUMP to hop off cleanly!)
    if (k.climbCd > 0) k.climbCd = Math.max(0, k.climbCd - dt);
    const allClimbables = [...(state.worldClimbables || []), ...((state.sky && state.sky.climbables) || [])];
    let onClimbable = null;
    if (k.climbCd <= 0 && !k.onMount && !k.onZip && !k.onBoat) {
      for (const cl of allClimbables) {
        if (k.x + k.w > cl.x - 10 && k.x < cl.x + (cl.w ?? 26) + 10 && k.y + k.h >= cl.topY - 8 && k.y <= cl.botY + 8) {
          onClimbable = cl; break;
        }
      }
    }
    const emberFlying = apU.ember > 0 && !k.onMount && !k.onBoat && !k.onZip;
    if (emberFlying) {
      k.climbing = false; k.onGround = false;
      const lift = keys.up || keys.jump;
      const targetVy = lift ? -265 : 55;
      k.vy += (targetVy - k.vy) * Math.min(1, dt * 10);
      if (!reducedMotion && !lift) k.vy += Math.sin(state.time * 7) * 18 * dt;
      if (Math.random() < (lift ? 0.65 : 0.30)) {
        spawnParticles(k.x + k.w / 2 - k.facing * 24, k.y + k.h * 0.65, Math.random() < 0.5 ? '#fb923c' : '#fde047', 1, 65);
      }
    } else if (onClimbable && keys.up && k.dashTimer <= 0) {
      k.climbing = true;
      k.airJumps = 0;
      k.vy = -225;
      k.vx *= 0.72;
      // Gently center onto climbable if no horizontal steering
      if (!keys.left && !keys.right) {
        const targetX = onClimbable.x + (onClimbable.w ?? 26) / 2 - k.w / 2;
        k.x += (targetX - k.x) * Math.min(1, dt * 10);
      }
      if (k.y + k.h <= onClimbable.topY + 12) {
        // Effortless top-out onto the sky shelf!
        k.y = onClimbable.topY - k.h - 2;
        k.vy = -125;
        k.climbing = false;
      }
    } else if (onClimbable && k.climbing && !keys.left && !keys.right) {
      // Hold position gently on rung when resting mid-climb
      k.vy = 0;
    } else {
      k.climbing = false;
      const grav = apU.emberGlide > 0 ? 750 : (apU.starlight > 0 ? 840 : 1450);
      const cutGrav = apU.starlight > 0 ? 420 : 900;
      const maxFall = apU.emberGlide > 0 ? 125 : (apU.starlight > 0 ? 420 : 760);
      k.vy += grav * dt;
      if (!keys.jump && k.vy < -230) k.vy += cutGrav * dt;
      if (k.vy > maxFall) k.vy = maxFall;
      if (apU.emberGlide > 0 && Math.random() < 0.35) {
        spawnParticles(k.x + k.w / 2, k.y + k.h * 0.55, '#fef08a', 1, 45);
      }
    }

    const prevBottom = k.y + k.h;
    const prevTop = k.y;
    k.x += k.vx * dt;
    if (k.x < 8) { k.x = 8; k.vx = 0; }
    if (k.x > state.w.worldW - k.w - 8) { k.x = state.w.worldW - k.w - 8; k.vx = 0; }
    k.y += k.vy * dt;
    if (emberFlying && k.y < -215) { k.y = -215; if (k.vy < 0) k.vy = 0; }

    const wasGround = k.onGround;
    k.onGround = false;

    // Bop Blocks from underneath
    for (const b of state.bopBlocks) {
      if (b.bumpY < 0) b.bumpY = Math.min(0, b.bumpY + dt * 95);
      if (k.vy < 0 && k.x + k.w - 6 > b.x && k.x + 6 < b.x + b.w && prevTop >= b.y + b.h - 14 && k.y <= b.y + b.h) {
        k.y = b.y + b.h; k.vy = 90; b.bumpY = -12;
        if (!b.used) {
          b.used = true; sfx.bop();
          if (b.reward === 'surprise') {
            startPowerRoulette(b.x + 21, b.y - 14);
          } else if (b.reward === 'powerup') {
            grantPowerUp(b.powerKind || 'feather', b.x + 21, b.y - 14);
          } else if (b.reward === 'bun') {
            state.hearts = Math.min(3, state.hearts + 1);
            addScore(50, b.x + 21, b.y - 14, '🥐 Plant Bun +1 ❤️');
            spawnParticles(b.x + 21, b.y, '#4ade80', 14, 150);
          } else {
            state.coins += 3; studentSave.totalCoins += 3;
            addScore(75, b.x + 21, b.y - 14, '+3 🪙 (+75)');
            spawnParticles(b.x + 21, b.y, '#f7c852', 14, 160);
          }
          updateHud();
        } else { sfx.coin(); }
      }
    }

    // Platform Landings (including Moving Platforms & Cloud Stag tempClouds!)
    const prevVyLand = k.vy;
    for (const p of getActivePlatforms()) {
      if (k.vy >= 0 && k.x + k.w - 8 > p.x && k.x + 8 < p.x + p.w && prevBottom <= p.y + 18 && k.y + k.h >= p.y) {
        k.y = p.y - k.h;
        if (p.type === 'awning' || p.type === 'ribbon' || p.type === 'dough') {
          state.combo++;
          if (p.type === 'dough') p.bounceT = 0.25;
          const starMul = (p.type === 'dough' && apU.starlight > 0) ? 1.22 : 1.0;
          k.vy = p.type === 'dough' ? Math.max(-890, Math.round(-745 * starMul)) : -685;
          k.onGround = false; k.sx = 0.76; k.sy = 1.32;
          if (p.type === 'dough') sfx.doughBoing(); else sfx.bounce(state.combo);
          spawnParticles(k.x + k.w / 2, p.y, starMul > 1 ? '#e9d5ff' : (p.type === 'dough' ? '#fef08a' : '#fde047'), starMul > 1 ? 20 : 14, 195);
          addFloatText(k.x + k.w / 2, p.y - 14, starMul > 1 ? `✨ STARLIGHT DOUGH BOUNCE!` : (p.type === 'dough' ? `DOUGH BOUNCE x${state.combo}! 🥐` : (state.combo >= 2 ? `BOING x${state.combo}! ✨` : 'BOING! ✨')), starMul > 1 ? '#f3e8ff' : '#fef08a');
        } else {
          k.vy = 0; k.onGround = true; k.coyote = 0.12;
          k.airJumps = apU.stag > 0 ? 3 : 1;
          state.combo = 0;
          if (apU.emberGlide > 0) { apU.emberGlide = 0; updatePowerBar(); }
          if (apU.golem <= 0 && p.type === 'crumbleRef' && p.cc && !p.cc.triggered) { p.cc.triggered = true; p.cc.timer = 0.42; }
          if (p.type === 'moving' || p.type === 'orbit') { k.x += (p.x - (p.prevX ?? p.x)); }
          if (p.type === 'conveyor') { k.x += (p.dir ?? 1) * (p.speed ?? 0) * dt; }
          k.x = Math.max(8, Math.min(state.w.worldW - k.w - 8, k.x));
          if (!wasGround) {
            const sq = computeLandingSquash(prevVyLand, reducedMotion);
            k.sx = sq.sx; k.sy = sq.sy;
            k.landTimer = sq.landDuration;
            k.hatLagVy = Math.min(180, prevVyLand * 0.28);
            if (p.type === 'ground' && state.sproutedFlowers.length < 36) {
              state.sproutedFlowers.push({ x: k.x + k.w / 2 + (Math.random() - 0.5) * 18, y: p.y, s: 0.2 });
            }
            if (apU.golem > 0 && prevVyLand > 220) {
              const gx = k.x + k.w / 2, gy = p.y;
              state.stompWaves.push({ x: gx, y: gy, r: 12, life: 0.45, maxLife: 0.45 });
              if (!reducedMotion) { state.shakeT = 0.16; state.shakeMag = 2.8; }
              sfx.golemStomp();
              for (const sw of state.prismSwitches) {
                if (sw.cd <= 0 && Math.hypot(gx - sw.x, gy - sw.y) < 155) {
                  sw.cd = 0.6; state.phaseBlue = !state.phaseBlue;
                  addFloatText(sw.x, sw.y - 20, state.phaseBlue ? '💎 TRUE!' : '🔶 FALSE!', '#7dd3fc');
                }
              }
              if (state.stompCd <= 0) {
                state.stompCd = 1.6; state.coins += 2; studentSave.totalCoins += 2;
                addScore(50, gx, gy - 26, '🪨 STOMP! +2 🪙');
                spawnParticles(gx, gy, '#34d399', 18, 175);
                updateHud();
              }
            }
            if (apU.toadstool > 0) {
              state.toadWindow = 0.48;
              const tx = k.x + k.w / 2, ty = p.y;
              for (const pf of state.puffs) {
                if (!pf.healed && Math.hypot(tx - (pf.x + 26), ty - (pf.y + 20)) < 115) {
                  pf.healed = true; pf.transformT = 0.01; pf.birdY = pf.y; state.puffsHealed++;
                  addScore(100, pf.x + 26, pf.y - 16, '🍄 CHEERED! +100');
                  spawnParticles(pf.x + 26, pf.y + 20, '#fca5a5', 16, 170);
                }
              }
              if (keys.jump) {
                state.toadChain = Math.min(3, state.toadChain + 1);
                k.vy = [-595, -665, -740][state.toadChain - 1];
                k.onGround = false; k.sx = 0.74; k.sy = 1.32;
                sfx.toadBoing(state.toadChain);
                spawnParticles(tx, ty, '#fca5a5', 12, 160);
              }
            }
          }
        }
        break;
      }
    }
    if (!k.onGround) k.coyote = Math.max(0, k.coyote - dt);
    const kSpd = Math.abs(k.vx);
    if (k.dashTimer > 0 || kSpd > 215) k.animT += dt * (20 + Math.min(6, Math.max(0, kSpd - 215) * 0.03));
    else if (kSpd > 20) k.animT += dt * (14 + (kSpd / 215) * 8);
    else k.animT += dt * 11;
    if (apU.ember > 0) k.mountAnimT = (k.mountAnimT || 0) + dt * ((keys.up || keys.jump) ? 18 : 13);
    else if (apU.capy > 0) k.mountAnimT = (k.mountAnimT || 0) + dt * (kSpd > 20 ? (17 + Math.min(7, kSpd * 0.018)) : 6);
    else if (apU.stag > 0) k.mountAnimT = (k.mountAnimT || 0) + dt * (kSpd > 20 ? 16 : 7);
    else if (apU.golem > 0) k.mountAnimT = (k.mountAnimT || 0) + dt * (kSpd > 20 ? 12 : 6);
    else k.mountAnimT = (k.mountAnimT || 0) + dt * 8;
    k.toadPhase = (k.toadPhase || 0) + dt * (kSpd > 20 ? 15 : 8);
    const targetTilt = reducedMotion ? 0 : (
      k.climbing ? Math.sin(state.time * 16) * 0.05 :
      k.onGround ? Math.max(-0.10, Math.min(0.10, k.vx * 0.00032))
                 : Math.max(-0.14, Math.min(0.14, k.vx * 0.00022 + k.vy * 0.00012))
    );
    k.tilt = damp(k.tilt || 0, targetTilt, 16, dt);
    // Stage 1: Spring-damped Hat secondary motion + Idle micro-fidget + Climb rustle
    const hatTarget = reducedMotion ? 0 : Math.max(-5, Math.min(5, -k.vy * 0.008));
    const hatNext = stepSpring(k.hatLagY || 0, k.hatLagVy || 0, hatTarget, 210, 15, dt, reducedMotion);
    k.hatLagY = hatNext.value; k.hatLagVy = hatNext.velocity;
    if (k.onGround && kSpd <= 15 && !k.climbing && k.cheerTimer <= 0 && k.wobbleTimer <= 0) {
      k.idleTimer = (k.idleTimer || 0) + dt;
      if (k.idleTimer >= 3.5 && !reducedMotion) { k.idleTimer = 0; k.fidgetT = 0.45; k.hatLagVy = -85; }
    } else {
      k.idleTimer = 0;
    }
    if ((k.fidgetT || 0) > 0) k.fidgetT = Math.max(0, k.fidgetT - dt);
    if (k.climbing && Math.abs(k.vy) > 10 && !reducedMotion && Math.random() < 0.22) {
      spawnParticles(k.x + k.w / 2, k.y + k.h * 0.5, '#bbf7d0', 1, 42);
    }
    // Stage 3: Mount-synced footsteps, wing-downstroke sparks, micro-shake & bliss sparkles
    if (!reducedMotion && !k.onBoat && !k.onMount && !k.onZip) {
      if (apU.ember > 0) {
        const beatSign = Math.cos((k.mountAnimT || 0) * Math.PI * 0.66) >= 0 ? 1 : -1;
        if (beatSign < 0 && (k.emberBeatSign || 1) >= 0) {
          spawnParticles(k.x + k.w / 2 - k.facing * 10, k.y + k.h - 8, '#fb923c', 3, 75);
        }
        k.emberBeatSign = beatSign;
      } else if (apU.emberGlide > 0 && Math.random() < 0.16) {
        state.vfxRings.push({ x: k.x + k.w / 2, y: k.y + k.h + 2, r: 8, maxR: 32, color: '#fde047', life: 0.28, maxLife: 0.28 });
      }
      if (apU.capy > 0 && k.onGround) {
        if (kSpd > 95) {
          k.capyStepT = (k.capyStepT || 0) - dt;
          if (k.capyStepT <= 0) {
            k.capyStepT = kSpd > 280 ? 0.12 : 0.2;
            spawnParticles(k.x + k.w / 2 - k.facing * 18, k.y + k.h - 2, '#d9f99d', 2, 62);
          }
        } else if (Math.random() < 0.03) {
          spawnParticles(k.x + k.w / 2 + k.facing * 14, k.y + 8, '#fef08a', 1, 24);
        }
      }
      if (apU.golem > 0 && k.onGround && kSpd > 45) {
        k.golemStepT = (k.golemStepT || 0) - dt;
        if (k.golemStepT <= 0) {
          k.golemStepT = 0.28;
          state.shakeT = Math.max(state.shakeT || 0, 0.08);
          state.shakeMag = Math.max(state.shakeMag || 0, 1.5);
          spawnParticles(k.x + k.w / 2, k.y + k.h - 2, '#34d399', 3, 68);
        }
      }
      if (apU.stag > 0 && k.onGround && kSpd > 60) {
        k.stagStepT = (k.stagStepT || 0) - dt;
        if (k.stagStepT <= 0) {
          k.stagStepT = 0.18;
          spawnParticles(k.x + k.w / 2 - k.facing * 12, k.y + k.h - 2, '#bae6fd', 2, 56);
        }
      }
    }
    if (k.onGround && kSpd > 90 && !reducedMotion && !k.onBoat && !k.onMount && !k.onZip) {
      k.stepDustT = (k.stepDustT || 0) - dt;
      if (k.stepDustT <= 0) {
        k.stepDustT = kSpd > 215 ? 0.14 : 0.22;
        spawnParticles(k.x + k.w / 2 - k.facing * 12, k.y + k.h - 2, 'rgba(231,211,176,0.85)', 2, 48);
      }
    }

    // v8.0 Sky-Tier Quests & Sky Crumble Update (Advance Modes Only)
    if (state.sky) {
      for (const cc of (state.sky.skyCrumble || [])) {
        if (cc.gone) {
          cc.regen -= dt;
          if (cc.regen <= 0) { cc.gone = false; cc.triggered = false; cc.timer = 0; }
        } else if (cc.triggered) {
          cc.timer -= dt;
          if (cc.timer <= 0) {
            cc.gone = true; cc.regen = 2.6;
            spawnParticles(cc.x + cc.w / 2, cc.y + 10, '#f8fafc', 12, 130);
            addFloatText(cc.x + cc.w / 2, cc.y - 8, '☁️ POOF!', '#e0f2fe');
          }
        }
      }
      for (const sp of (state.sky.skySprings || [])) {
        if (sp.bounceT > 0) sp.bounceT = Math.max(0, sp.bounceT - dt * 4);
        if (k.vy >= 0 && Math.abs((k.x + k.w / 2) - (sp.x + 22)) < 26 && Math.abs((k.y + k.h) - (sp.y + 14)) < 22) {
          const isStar = apU.starlight > 0;
          k.vy = isStar ? -740 : -660;
          k.vx = isStar ? k.facing * 200 : (sp.launchVx != null ? sp.launchVx : -220);
          k.onGround = false; sp.compressT = 0.11; sp.bounceT = 1;
          if (isStar) { sfx.starlightAura(); spawnParticles(sp.x + 22, sp.y + 6, '#e9d5ff', 18, 185); }
          else sfx.spring();
          addFloatText(sp.x + 22, sp.y - 16, isStar ? '✨ STARLIGHT SUPER-BOING!' : 'BOING! 😜', isStar ? '#f3e8ff' : '#e879f9');
        }
      }
      const sq = state.sky.skyQuest;
      if (sq && !sq.done) {
        const kcx = k.x + k.w / 2, kcy = k.y + k.h / 2;
        const finishSkyQuest = (cx: number, cy: number, msg: string) => {
          sq.done = true;
          state.skyStarGot = true;
          studentSave.skyStars[worldIdx] = true;
          persistStudentSave(true);
          state.coins += 10; studentSave.totalCoins += 10;
          addScore(400, cx, cy - 22, '⭐ SKY QUEST +400!');
          sfx.star(); updateHud();
          spawnParticles(cx, cy, '#fde047', 28, 220);
          showToast(msg, 3000);
        };
        if (sq.type === 'bell_relay' && sq.targets) {
          if (sq.started) {
            sq.timer = (sq.timer ?? 0) - dt;
            if (sq.timer <= 0) {
              sq.started = false; sq.timer = 0;
              sq.targets.forEach((t) => { t.lit = false; });
              showToast('🔔 Sky Bell Relay reset — climb up & try again!', 2000);
            }
          }
          for (const t of sq.targets) {
            if ((t.ringT ?? 0) > 0) t.ringT = Math.max(0, (t.ringT ?? 0) - dt * 2);
            if (!t.lit && Math.hypot(kcx - t.x, kcy - t.y) < 38) {
              t.lit = true; t.ringT = 1; sfx.star();
              if (!sq.started) { sq.started = true; sq.timer = sq.maxTime ?? 10; }
              spawnParticles(t.x, t.y, '#fde047', 16, 170);
              addFloatText(t.x, t.y - 20, '🔔 DING!', '#fef08a');
            }
          }
          if (sq.targets.every((t) => t.lit)) {
            finishSkyQuest(kcx, kcy, `⭐ ${sq.title} Complete! +10 🪙 & Sky Star!`);
          }
        } else if ((sq.type === 'lantern_light' || sq.type === 'ring_glide') && sq.targets) {
          for (const t of sq.targets) {
            if (!t.lit && Math.hypot(kcx - t.x, kcy - t.y) < 38) {
              t.lit = true; sfx.coin();
              spawnParticles(t.x, t.y, '#fde047', 14, 150);
              addFloatText(t.x, t.y - 18, sq.type === 'lantern_light' ? '🏮 LIT!' : '✨ WHOOSH!', '#fef08a');
            }
          }
          if (sq.targets.every((t) => t.lit)) {
            finishSkyQuest(kcx, kcy, `⭐ ${sq.title} Complete! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'parcel_drop') {
          if (!sq.carrying && sq.pickup && Math.hypot(kcx - sq.pickup.x, kcy - sq.pickup.y) < 38) {
            sq.carrying = true; sfx.coin();
            addFloatText(sq.pickup.x, sq.pickup.y - 18, '📦 GOT PARCEL!', '#fde047');
            showToast('📦 Sky Parcel picked up! Deliver it to the Roof Basket!', 2400);
          } else if (sq.carrying && sq.basket && Math.hypot(kcx - sq.basket.x, kcy - sq.basket.y) < 42) {
            finishSkyQuest(sq.basket.x, sq.basket.y, `⭐ ${sq.title} Delivered! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'prism_puzzle' && sq.crown) {
          if (Math.hypot(kcx - sq.crown.x, kcy - sq.crown.y) < 38) {
            finishSkyQuest(sq.crown.x, sq.crown.y, `⭐ ${sq.title} Claimed! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'oven_bell' && sq.bell) {
          if ((sq.bell.ringT ?? 0) > 0) sq.bell.ringT = Math.max(0, (sq.bell.ringT ?? 0) - dt * 2);
          if (!sq.bell.lit && Math.hypot(kcx - sq.bell.x, kcy - sq.bell.y) < 40) {
            sq.bell.lit = true; sq.bell.ringT = 1;
            finishSkyQuest(sq.bell.x, sq.bell.y, `⭐ ${sq.title} Rung! +10 🪙 & Sky Star!`);
          }
        }
      }
    }

    // PyStudio Bouncy Red Springs!
    // Hybrid C+B Gizmos: Updrafts, Prism Switches, Pup Plates & Harmony Bells
    for (const u of state.updrafts) {
      if (k.x + k.w > u.x && k.x < u.x + u.w && k.y + k.h > u.y && k.y < u.y + u.h) {
        k.vy = Math.max(k.vy - 2450 * dt, -430);
        k.onGround = false;
        if (Math.random() < 0.25) spawnParticles(k.x + k.w / 2, k.y + k.h, '#fef08a', 1, 70);
      }
    }
    for (const sw of state.prismSwitches) {
      if (sw.cd > 0) sw.cd -= dt;
      if (sw.cd <= 0 && Math.hypot((k.x + k.w / 2) - sw.x, (k.y + k.h / 2) - sw.y) < 34) {
        sw.cd = 0.55;
        state.phaseBlue = !state.phaseBlue;
        sfx.bop();
        spawnParticles(sw.x, sw.y, state.phaseBlue ? '#38bdf8' : '#fbbf24', 16, 170);
        addFloatText(sw.x, sw.y - 20, state.phaseBlue ? '💎 TRUE (BLUE)!' : '🔶 FALSE (AMBER)!', state.phaseBlue ? '#7dd3fc' : '#fde047');
      }
    }
    for (const pl of state.plates) {
      if (!pl.lit && Math.hypot((k.x + k.w / 2) - pl.x, (k.y + k.h) - pl.y) < 42) {
        pl.lit = true; sfx.chest();
        spawnParticles(pl.x, pl.y - 8, '#4ade80', 18, 175);
        addFloatText(pl.x, pl.y - 26, `🐾 ${studentSave.pupName} opened a Secret Bridge!`, '#86efac');
      }
    }
    for (const bl of state.bells) {
      if (bl.ringT > 0) bl.ringT = Math.max(0, bl.ringT - dt);
      if (!bl.lit && Math.hypot((k.x + k.w / 2) - bl.x, (k.y + k.h / 2) - bl.y) < 38) {
        bl.lit = true; bl.ringT = 1; sfx.star();
        spawnParticles(bl.x, bl.y, '#fde047', 20, 190);
        const litCount = state.bells.filter((b) => b.lit).length;
        addFloatText(bl.x, bl.y - 24, `🔔 HARMONY BELL ${litCount}/${state.bells.length}!`, '#fef08a');
        showToast(`🔔 Harmony Bell ${litCount}/${state.bells.length} calmed the Bug King's static!`, 2200);
      }
    }

    for (const sp of state.springs) {
      if (sp.bounceT > 0) sp.bounceT = Math.max(0, sp.bounceT - dt * 4);
      if (k.vy >= 0 && Math.abs((k.x + k.w/2) - (sp.x + 22)) < 28 && Math.abs((k.y + k.h) - (sp.y + 14)) < 24) {
        state.combo++;
        const isStar = apU.starlight > 0;
        k.vy = isStar ? -885 : -740; k.onGround = false; k.sx = 0.75; k.sy = 1.32;
        sp.compressT = 0.10; sp.bounceT = 1;
        if (isStar) sfx.starlightAura(); else sfx.doughBoing();
        spawnParticles(sp.x + 22, sp.y + 8, isStar ? '#e9d5ff' : '#fef08a', isStar ? 20 : 14, 185);
        addFloatText(sp.x + 22, sp.y - 16, isStar ? '✨ STARLIGHT BOING!' : (state.combo >= 2 ? `DOUGH SPRING x${state.combo}!` : 'DOUGH BOING! 🥐'), isStar ? '#f3e8ff' : '#fef08a');
      }
    }

    // PyStudio Golden Treasure Chests!
    for (const ch of state.chests) {
      if (!ch.open && Math.abs((k.x + k.w/2) - (ch.x + 22)) < 38 && Math.abs((k.y + k.h/2) - (ch.y + 18)) < 36) {
        ch.open = true; state.coins += 5; studentSave.totalCoins += 5; addScore(150);
        sfx.chest(); updateHud();
        spawnParticles(ch.x + 22, ch.y + 8, '#facc15', 22, 200);
        addFloatText(ch.x + 22, ch.y - 16, 'CHEST! +5 🪙', '#fde047');
      }
    }

    // Bulletproof Safe-Surface Respawn Helper (Never spawns inside floor or over a pit!)
    function getSafeRespawn(targetX: number, fallbackY: number) {
      const plats = getActivePlatforms().filter(p => p.type !== 'bopRef' && p.type !== 'phase' && p.type !== 'crumbleRef' && p.type !== 'tempCloud' && !p.isSky && p.w >= 60);
      let best = null, bestDist = Infinity;
      for (const p of plats) {
        const within = targetX >= p.x + 12 && targetX <= p.x + p.w - 12;
        const d = within ? Math.abs(p.y - (fallbackY + 56)) : (Math.abs((p.x + p.w / 2) - targetX) + 400);
        if (d < bestDist) { bestDist = d; best = p; }
      }
      if (best) {
        let safeX = Math.max(best.x + 14, Math.min(best.x + best.w - k.w - 14, targetX - k.w / 2));
        for (const sp of state.springs) {
          if (Math.abs((safeX + k.w / 2) - (sp.x + 22)) < 54 && Math.abs(best.y - (sp.y + 40)) < 50) {
            const tryRight = sp.x + 60;
            const tryLeft = sp.x - k.w - 16;
            if (tryRight <= best.x + best.w - k.w - 10) safeX = tryRight;
            else if (tryLeft >= best.x + 10) safeX = tryLeft;
          }
        }
        return { x: safeX, y: best.y - k.h - 10 };
      }
      return { x: 56, y: 390 };
    }

    // Gentle cloud catch
    if (k.y > 620) {
      if (k.onMount) { k.onMount.riding = false; k.onMount.cd = 0.5; k.onMount.returning = true; k.onMount = null; }
      if (k.onBoat) { k.onBoat.riding = false; k.onBoat.cd = 0.5; k.onBoat.returning = true; k.onBoat = null; }
      if (k.onZip) { k.onZip.active = false; k.onZip.cd = 0.5; k.onZip = null; }
      k.climbing = false; k.dashTimer = 0;
      const safe = getSafeRespawn(state.respawn.x + k.w / 2, state.respawn.y);
      k.x = safe.x; k.y = safe.y; k.vx = 0; k.vy = 0; k.onGround = false;
      k.wobbleTimer = (state.difficulty === 'story' ? 1.0 : 0.2); sfx.wobble();
      showToast('☁️ Soft Cloud Catch! Back to your checkpoint!', 1800);
    }

    // Checkpoints
    for (const cp of state.checkpoints) {
      if (!cp.lit && Math.abs((k.x + k.w / 2) - cp.x) < 52 && Math.abs((k.y + k.h / 2) - (cp.y + 20)) < 75) {
        cp.lit = true;
        state.respawn = getSafeRespawn(cp.x, cp.y);
        sfx.star(); spawnParticles(cp.x, cp.y, '#fde047', 16, 140);
        showToast('🚩 Checkpoint Lit!', 1600);
      }
    }

    // Floating Power-Up Orbs
    for (const pu of state.powerups) {
      if (!pu.got && Math.hypot((k.x + k.w/2) - pu.x, (k.y + k.h/2) - pu.y) < 36) {
        pu.got = true;
        grantPowerUp(pu.kind, pu.x, pu.y - 14);
      }
    }

    // Story Orbs
    for (const o of state.orbsList) {
      if (!o.got && Math.hypot((k.x + k.w/2) - o.x, (k.y + k.h/2) - o.y) < 38) {
        o.got = true; state.orbsGot++; addScore(200); sfx.orb(); updateHud();
        spawnParticles(o.x, o.y, '#38bdf8', 22, 200);
        addFloatText(o.x, o.y - 18, `${state.w.orbIcon} ${state.orbsGot}/3! +200`, '#7dd3fc');
        if (state.orbsGot === state.orbsList.length) showToast(`🌟 All 3 ${state.w.orbName} rescued! Head to the Rune Shrine!`, 2800);
      }
    }

    // Coins & Stars (with Lotus Magnet pull!)
    for (const c of state.coinsList) {
      if (c.got) continue;
      const dist = Math.hypot((k.x + k.w/2) - c.x, (k.y + k.h/2) - c.y);
      const magR = apU.starlight > 0 ? 240 : (apU.magnet > 0 ? 195 : 0);
      if (magR > 0 && dist < magR && dist > 1) {
        const pull = apU.starlight > 0 ? 480 : 420;
        c.x += (((k.x + k.w/2) - c.x) / dist) * pull * dt;
        c.y += (((k.y + k.h/2) - c.y) / dist) * pull * dt;
        if (apU.starlight > 0 && Math.random() < 0.08) spawnParticles(c.x, c.y, '#fde047', 1, 35);
      }
      if (dist < 32) {
        c.got = true; state.coins++; studentSave.totalCoins++;
        addScore(apU.owl > 0 ? 50 : 25);
        sfx.coin(); updateHud();
        spawnParticles(c.x, c.y, apU.owl > 0 ? '#e879f9' : '#f7c852', 6, 100);
      }
    }
    for (const s of state.starsList) {
      if (s.got) continue;
      const dist = Math.hypot((k.x + k.w/2) - s.x, (k.y + k.h/2) - s.y);
      const magR = apU.starlight > 0 ? 240 : (apU.magnet > 0 ? 195 : 0);
      if (magR > 0 && dist < magR && dist > 1) {
        s.x += (((k.x + k.w/2) - s.x) / dist) * 420 * dt;
        s.y += (((k.y + k.h/2) - s.y) / dist) * 420 * dt;
      }
      if (dist < 38) {
        s.got = true; state.starsGot++; addScore(150); sfx.star(); updateHud();
        spawnParticles(s.x, s.y, '#fde047', 18, 190);
        addFloatText(s.x, s.y - 18, '⭐ STAR-SEED! +150', '#fde047');
      }
    }

    // Goofy Static Puffs (Bounce-to-Heal + Combo Streaks!)
    for (const p of state.puffs) {
      p.animT += dt * 14;
      if (!p.healed) {
        p.x += p.vx * dt;
        if (p.x < p.minX) { p.x = p.minX; p.vx = Math.abs(p.vx); }
        if (p.x > p.maxX) { p.x = p.maxX; p.vx = -Math.abs(p.vx); }
        const dx = Math.abs((k.x + k.w/2) - (p.x + 26));
        const dy = (k.y + k.h) - (p.y + 18);
        if (dx < 36 && Math.abs((k.y + k.h/2) - (p.y + 26)) < 34) {
          if ((k.vy > 0 && dy < 24) || apU.golem > 0) {
            p.healed = true; p.transformT = 0.01; p.birdY = p.y; state.puffsHealed++;
            state.combo++;
            const bonus = state.combo >= 2 ? state.combo : 1;
            state.coins += bonus; addScore(100 * bonus); studentSave.totalCoins += bonus;
            k.vy = -590; k.sx = 0.8; k.sy = 1.25; rt.freezeTimer = 0.045;
            sfx.bounce(state.combo); updateHud();
            spawnParticles(p.x + 26, p.y + 20, '#38bdf8', 22, 210);
            addFloatText(p.x + 26, p.y - 12, state.combo >= 2 ? `🐦 COMBO x${state.combo}! +${bonus}🪙` : '🐦 CLEANSED!', '#7dd3fc');
          } else if (k.wobbleTimer <= 0) {
            if (state.activePower.shield) {
              state.activePower.shield = false;
              k.wobbleTimer = 0.8; k.vx = (k.x < p.x ? -200 : 200); k.vy = -340;
              addScore(50, k.x + k.w/2, k.y - 14, '🫧 SHIELD SAVED! +50');
              sfx.bounce(2); updateHud();
              spawnParticles(k.x + k.w/2, k.y + k.h/2, '#38bdf8', 20, 190);
              showToast('🫧 Harmony Shield bounced the Static Puff safely!', 2000);
            } else {
              k.wobbleTimer = 1.1; k.vx = (k.x < p.x ? -240 : 240); k.vy = -260;
              state.hearts = Math.max(1, state.hearts - 1); state.damageTaken++; sfx.wobble(); updateHud();
              showToast('⚡ Static tickle! Hop ON TOP of the puff to heal it!', 2000);
            }
          }
        }
      } else {
        p.transformT += dt;
        if (p.transformT > 0.45) p.birdY -= 72 * dt;
      }
    }

    // String Companion (trots & fetches nearby coins!)
    if (state.pup) {
      const pp = state.pup;
      let tx = k.x - k.facing * 52, ty = k.y + 20;
      pp.scoopTarget = null;
      for (const c of state.coinsList) {
        if (!c.got && Math.hypot(c.x - pp.x, c.y - pp.y) < 115) {
          tx = c.x - 16; ty = c.y - 16;
          pp.scoopTarget = { x: c.x, y: c.y };
          if (Math.hypot(c.x - (pp.x + 18), c.y - (pp.y + 18)) < 26) {
            c.got = true; state.coins++; studentSave.totalCoins++; sfx.coin(); updateHud();
            pp.emote = '✨'; pp.emoteT = 0.85; pp.happyHopT = 0.35; pp.scoopTarget = null;
            spawnParticles(c.x, c.y, '#f7c852', 8, 100);
            addFloatText(c.x, c.y - 12, `🐶 ${studentSave.pupName} fetched!`, '#fde047');
          }
          break;
        }
      }
      if ((pp.emoteT || 0) > 0) pp.emoteT = Math.max(0, pp.emoteT - dt);
      if ((pp.happyHopT || 0) > 0) pp.happyHopT = Math.max(0, pp.happyHopT - dt);
      if (k.cheerTimer > 0.85 && (pp.emoteT || 0) <= 0.1) { pp.emote = '❤️'; pp.emoteT = 1.1; pp.happyHopT = 0.55; }
      else if (k.wobbleTimer > 0.65 && (pp.emoteT || 0) <= 0.1) { pp.emote = '❗'; pp.emoteT = 0.8; }
      else if ((k.fidgetT || 0) > 0.35 && (pp.emoteT || 0) <= 0.1) { pp.emote = '🎵'; pp.emoteT = 0.9; }
      pp.prevX = pp.x; pp.prevY = pp.y;
      pp.x = damp(pp.x, tx, 5.4, dt);
      pp.y = damp(pp.y, ty, 5.4, dt);
      pp.vx = (pp.x - pp.prevX) / Math.max(0.001, dt);
      pp.vy = (pp.y - pp.prevY) / Math.max(0.001, dt);
      const pupSpd = Math.hypot(pp.vx, pp.vy);
      pp.facing = Math.abs(tx - pp.x) > 3 ? (tx >= pp.x ? 1 : -1) : k.facing;
      pp.animT = (pp.animT || 0) + dt * (pupSpd > 28 ? (14 + Math.min(6, pupSpd * 0.02)) : 10);
      pp.hopT += dt * (pupSpd > 28 ? 14 : 8);
      pp.tilt = damp(pp.tilt || 0, reducedMotion ? 0 : Math.max(-0.12, Math.min(0.12, pp.vx * 0.00038)), 14, dt);
      const pupWave = (pupSpd > 28 && !reducedMotion) ? Math.sin(pp.animT * Math.PI * 0.5) * 0.05 : 0;
      pp.sx = damp(pp.sx || 1, 1 + pupWave, 14, dt);
      pp.sy = damp(pp.sy || 1, 1 - pupWave, 14, dt);
      if (pupSpd > 75 && !reducedMotion) {
        pp.pawDustT = (pp.pawDustT || 0) - dt;
        if (pp.pawDustT <= 0) {
          pp.pawDustT = pupSpd > 160 ? 0.14 : 0.24;
          spawnParticles(pp.x + 20 - pp.facing * 12, pp.y + 32, 'rgba(231,211,176,0.82)', 2, 42);
        }
      }
    }

    // v8.6 Zippy Collector Pet AI (orbits Kai, darts out within 240px to scoop coins, orbs, stars & relics!)
    if (apU.pet > 0) {
      const kcx = k.x + k.w / 2, kcy = k.y + k.h / 2;
      if (!state.collectorPet) {
        state.collectorPet = { x: kcx - k.facing * 42, y: kcy - 18, prevX: kcx - k.facing * 42, prevY: kcy - 18, vx: 0, vy: 0, angle: 0, mode: 'orbit', target: null, facing: k.facing, animT: 0 };
      }
      const pet = state.collectorPet;
      pet.prevX = pet.x; pet.prevY = pet.y;
      pet.animT = (pet.animT || 0) + dt * (pet.mode === 'orbit' ? 14 : 20);
      if (pet.mode === 'return' && pet.target) {
        if (pet.target.got) {
          pet.mode = 'orbit'; pet.target = null;
        } else {
          const dx = kcx - pet.x, dy = kcy - pet.y;
          const d = Math.hypot(dx, dy);
          pet.facing = dx >= 0 ? 1 : -1;
          if ((pet.grabPopT ?? 0) > 0) pet.grabPopT = Math.max(0, (pet.grabPopT ?? 0) - dt);
          if (d <= 620 * dt + 8) {
            pet.x = kcx; pet.y = kcy;
            pet.target.x = kcx; pet.target.y = kcy;
            pet.mode = 'orbit'; pet.target = null; pet.bankAngle = 0;
          } else {
            const sw = computeSwoopStep(pet.x, pet.y, kcx, kcy, 620, dt, state.time * 9, reducedMotion);
            pet.x = sw.x; pet.y = sw.y; pet.bankAngle = sw.bankAngle;
            pet.target.x = pet.x; pet.target.y = pet.y;
          }
          if (Math.random() < 0.5) spawnParticles(pet.x, pet.y, '#fde047', 1, 50);
        }
      } else {
        // Scan uncollected collectibles within 240px radius of Kai
        type CollectibleTarget = { x: number; y: number; got?: boolean };
        let best: CollectibleTarget | null = null, bestD = 240;
        const lists: CollectibleTarget[][] = [state.orbsList, state.starsList, state.rainbowCoins, state.coinsList];
        if (state.mission && state.mission.active && !state.mission.done) lists.push(state.mission.items);
        if (state.bonusRush && state.bonusRush.active) lists.push(state.bonusRush.coins);
        if (state.petEvent && state.petEvent.active && state.petEvent.type === 'parade') lists.push(state.petEvent.items);
        for (const arr of lists) {
          for (const it of arr) {
            if (it.got) continue;
            const d = Math.hypot(it.x - kcx, it.y - kcy);
            if (d <= bestD) { bestD = d; best = it; }
          }
        }
        if (best) {
          pet.mode = 'fetch'; pet.target = best;
          const dx = best.x - pet.x, dy = best.y - pet.y;
          const d = Math.hypot(dx, dy);
          pet.facing = dx >= 0 ? 1 : -1;
          if (d < 24) {
            pet.mode = 'return'; pet.grabPopT = 0.22;
            sfx.petZip();
            spawnParticles(best.x, best.y, '#facc15', 10, 120);
          } else {
            const sw = computeSwoopStep(pet.x, pet.y, best.x, best.y, 540, dt, state.time * 8.5, reducedMotion);
            pet.x = sw.x; pet.y = sw.y; pet.bankAngle = sw.bankAngle;
            if (Math.random() < 0.42) spawnParticles(pet.x, pet.y, '#fef08a', 1, 40);
          }
        } else {
          pet.mode = 'orbit'; pet.target = null;
          pet.angle += dt * 3.2;
          const tx = kcx + Math.cos(pet.angle) * 54;
          const ty = kcy - 18 + Math.sin(pet.angle * 2) * 14;
          pet.facing = (tx - pet.x) >= 0 ? 1 : -1;
          pet.x = damp(pet.x, tx, 7.5, dt);
          pet.y = damp(pet.y, ty, 7.5, dt);
        }
      }
      pet.vx = (pet.x - pet.prevX) / Math.max(0.001, dt);
      pet.vy = (pet.y - pet.prevY) / Math.max(0.001, dt);
    }

    // v9.0 Prism Owl Scout AI (reveals hidden bonkBlocks within 260px!) & Secret Rainbow Coins
    if (apU.owl > 0) {
      if (!state.scoutOwl) state.scoutOwl = { x: k.x + k.facing * 72, y: k.y - 28, prevX: k.x + k.facing * 72, prevY: k.y - 28, vx: 0, vy: 0, facing: k.facing };
      const ow = state.scoutOwl;
      ow.prevX = ow.x; ow.prevY = ow.y;
      const fig8 = computeOwlFigure8(k.x + k.w / 2, k.y, k.facing, state.time, reducedMotion);
      ow.facing = k.facing;
      ow.x = damp(ow.x, fig8.x, 6.8, dt);
      ow.y = damp(ow.y, fig8.y, 6.8, dt);
      if (!reducedMotion && Math.random() < 0.10) spawnParticles(ow.x, ow.y + 6, '#e879f9', 1, 28);
      ow.sonarCd = Math.max(0, (ow.sonarCd || 0) - dt);
      if (!reducedMotion && ow.sonarCd <= 0) {
        ow.sonarCd = 1.4;
        state.vfxRings.push({ x: ow.x, y: ow.y, r: 10, maxR: 72, color: '#67e8f9', life: 0.55, maxLife: 0.55 });
      }
      ow.vx = (ow.x - ow.prevX) / Math.max(0.001, dt);
      ow.vy = (ow.y - ow.prevY) / Math.max(0.001, dt);
      if (!reducedMotion && Math.hypot(ow.vx, ow.vy) > 120 && Math.random() < 0.28) {
        spawnParticles(ow.x - ow.facing * 10, ow.y + 4, Math.random() < 0.5 ? '#f5d0fe' : '#67e8f9', 1, 42);
      }
      if (state.tricks && state.tricks.bonkBlocks) {
        for (const bb of state.tricks.bonkBlocks) {
          if (!bb.revealed && Math.hypot((bb.x + 21) - ow.x, (bb.y + 21) - ow.y) < 260) {
            bb.revealed = true;
            spawnParticles(bb.x + 21, bb.y + 21, '#e879f9', 14, 150);
            addFloatText(bb.x + 21, bb.y - 12, '🦉 TRAP SPOTTED!', '#f5d0fe');
          }
        }
      }
    }
    for (const rc of state.rainbowCoins) {
      if (rc.got) continue;
      const dist = Math.hypot((k.x + k.w / 2) - rc.x, (k.y + k.h / 2) - rc.y);
      const magR = apU.starlight > 0 ? 240 : (apU.magnet > 0 ? 195 : 0);
      if (magR > 0 && dist < magR && dist > 1) {
        rc.x += (((k.x + k.w / 2) - rc.x) / dist) * 470 * dt;
        rc.y += (((k.y + k.h / 2) - rc.y) / dist) * 470 * dt;
      }
      if (dist < 34) {
        rc.got = true; state.coins++; studentSave.totalCoins++;
        addScore(50, rc.x, rc.y - 14, '🌈 +50!');
        sfx.coin(); spawnParticles(rc.x, rc.y, '#e879f9', 12, 145); updateHud();
      }
    }

    // v9.0 Golden Power Refill Rings (+3s to all active powers!)
    for (const pr of (state.powerRings || [])) {
      if (pr.got) continue;
      if (Math.hypot((k.x + k.w / 2) - pr.x, (k.y + k.h / 2) - pr.y) < 42) {
        pr.got = true;
        let refilled = false;
        for (const pk of SURPRISE_CYCLE) {
          if ((apU[pk] || 0) > 0) { apU[pk] += 3; refilled = true; }
        }
        sfx.ringChime();
        addScore(50, pr.x, pr.y - 16, refilled ? '⭕ +3s POWER!' : '⭕ +50!');
        spawnParticles(pr.x, pr.y, '#fde047', 18, 175);
        updatePowerBar();
      }
    }

    // v9.0 World Pet Event Update
    if (state.petEvent) {
      const ev = state.petEvent;
      if (ev.cd > 0) ev.cd = Math.max(0, ev.cd - dt);
      if (!ev.done && !ev.active && ev.cd <= 0 && Math.abs((k.x + k.w / 2) - ev.archX) < 58 && Math.abs((k.y + k.h / 2) - (ev.archY - 40)) < 110) {
        startPetEvent(ev);
      } else if (ev.active && !ev.done) {
        if (ev.type === 'parade') {
          ev.timer = Math.max(0, ev.timer - dt);
          for (const it of ev.items) {
            if (it.got) continue;
            const d = Math.hypot((k.x + k.w / 2) - it.x, (k.y + k.h / 2) - it.y);
            if ((apU.starlight > 0 || apU.magnet > 0) && d < 240 && d > 1) {
              it.x += (((k.x + k.w / 2) - it.x) / d) * 470 * dt;
              it.y += (((k.y + k.h / 2) - it.y) / d) * 470 * dt;
            }
            if (d < 36) {
              it.got = true; ev.got++; state.coins++; studentSave.totalCoins++;
              sfx.coin(); spawnParticles(it.x, it.y, '#fb923c', 10, 140);
              addScore(40, it.x, it.y - 12, `${ev.icon} ${ev.got}/${ev.total}`);
              updatePowerBar();
            }
          }
          if (ev.got >= ev.total) completePetEvent(ev);
          else if (ev.timer <= 0) {
            ev.active = false; ev.cd = 1.5; ev.items = [];
            showToast('🐾 Almost! Walk through the Pet Event Arch to try again!', 2400);
            bgm.sync(); updatePowerBar();
          }
        } else if (ev.type === 'rescue') {
          for (const bp of ev.items) {
            if (bp.got) { bp.birdY = (bp.birdY ?? bp.y) - 72 * dt; continue; }
            if (Math.hypot((k.x + k.w / 2) - bp.x, (k.y + k.h / 2) - bp.y) < 46) {
              bp.got = true; bp.birdY = bp.y; ev.got++;
              sfx.bounce(ev.got); spawnParticles(bp.x, bp.y, '#7dd3fc', 20, 185);
              addScore(100, bp.x, bp.y - 16, `🎈 CHEERED ${ev.got}/3!`);
              updatePowerBar();
            }
          }
          if (ev.got >= ev.total) completePetEvent(ev);
        } else if (ev.type === 'rings') {
          for (const rg of ev.items) {
            if (!rg.got && Math.hypot((k.x + k.w / 2) - rg.x, (k.y + k.h / 2) - rg.y) < 48) {
              rg.got = true; ev.got++;
              for (const pk of SURPRISE_CYCLE) { if ((apU[pk] || 0) > 0) apU[pk] += 3; }
              sfx.ringChime(); spawnParticles(rg.x, rg.y, '#fde047', 22, 195);
              addScore(80, rg.x, rg.y - 16, `🌟 RING ${ev.got}/5 (+3s!)`);
              updatePowerBar();
            }
          }
          if (ev.got >= ev.total) completePetEvent(ev);
        } else if (ev.type === 'race') {
          ev.racerX = Math.min(ev.finishX, ev.racerX + 195 * dt);
          if (k.x + k.w / 2 >= ev.finishX - 24) {
            const beat = k.x + k.w / 2 >= ev.racerX;
            ev.got = 1;
            if (beat) addScore(200, k.x + k.w / 2, k.y - 46, '🥇 FIRST PLACE! +200!');
            completePetEvent(ev, beat ? '🥇 RACE WON! +600!' : '🤝 GREAT RACE! +400!');
          }
        }
      }
    }

    // NPC Proximity -> Interactive Kindness Mission Prompt
    let foundNpc = null;
    for (const n of state.w.npcs) {
      if (Math.hypot((k.x + k.w/2) - n.x, (k.y + k.h/2) - (n.y - 24)) < 105) {
        foundNpc = n; break;
      }
    }
    state.nearNpc = foundNpc;
    const talkBtn = document.getElementById('npc-talk-btn');
    if (talkBtn) {
      if (foundNpc && !rt.modalOpen && !state.won) {
        talkBtn.textContent = state.mission.done
          ? `💚 Thank ${state.mission.npc.split(' ')[0]}! [E]`
          : (state.mission.active ? `💬 ${state.mission.short} ${state.mission.got}/3 [E]` : `💬 Help ${state.mission.npc.split(' ')[0]}! [E]`);
        talkBtn.classList.add('show');
      } else {
        talkBtn.classList.remove('show');
      }
    }

    // Active NPC Mission Relic Pickups
    if (state.mission && state.mission.active && !state.mission.done) {
      for (const it of state.mission.items) {
        if (!it.got && Math.hypot((k.x + k.w/2) - it.x, (k.y + k.h/2) - it.y) < 38) {
          it.got = true; state.mission.got++;
          addScore(100, it.x, it.y - 16, `${state.mission.icon} ${state.mission.got}/3 (+100)`);
          sfx.orb(); spawnParticles(it.x, it.y, '#4ade80', 18, 190);
          if (state.mission.got >= state.mission.total) {
            state.mission.done = true;
            studentSave.missionsDone[worldIdx] = true;
            persistStudentSave(true);
            addScore(500, k.x + k.w/2, k.y - 26, '💚 MISSION COMPLETE! +500!');
            grantPowerUp(state.mission.rewardPower || 'feather', k.x + k.w/2, k.y - 8);
            spawnParticles(k.x + k.w/2, k.y, '#fde047', 34, 260);
            showToast(`💚 Kindness Mission Complete! +500 Score + Power-Up Reward!`, 3400);
          }
          updatePowerBar();
        }
      }
    }

    // Pop-Up Timed Bonus Rush Bell & 10-Second Rainbow Coin Arc!
    if (state.bonusRush) {
      const br = state.bonusRush;
      if (!br.triggered && Math.hypot((k.x + k.w/2) - br.bellX, (k.y + k.h/2) - br.bellY) < 42) {
        br.triggered = true; br.active = true; br.timer = 10;
        sfx.star(); spawnParticles(br.bellX, br.bellY, '#fb923c', 24, 210);
        addFloatText(br.bellX, br.bellY - 22, '🔔 BONUS RUSH! 10s!', '#fed7aa');
        showToast('🔔 BONUS RUSH! Grab all 8 Golden Rush Coins in 10 seconds for +300!', 2800);
        updatePowerBar();
      }
      if (br.active) {
        br.timer = Math.max(0, br.timer - dt);
        for (const rc of br.coins) {
          if (rc.got) continue;
          const d = Math.hypot((k.x + k.w/2) - rc.x, (k.y + k.h/2) - rc.y);
          const rMagR = apU.starlight > 0 ? 240 : (apU.magnet > 0 ? 200 : 0);
          if (rMagR > 0 && d < rMagR && d > 1) {
            rc.x += (((k.x + k.w/2) - rc.x) / d) * 470 * dt;
            rc.y += (((k.y + k.h/2) - rc.y) / d) * 470 * dt;
          }
          if (d < 34) {
            rc.got = true; br.got++; state.coins++; studentSave.totalCoins++;
            addScore(40, rc.x, rc.y - 12, `🔔 +40 (${br.got}/8)`);
            sfx.coin(); spawnParticles(rc.x, rc.y, '#fb923c', 10, 140);
            updatePowerBar();
          }
        }
        if (br.got >= br.total) {
          br.active = false; br.done = true;
          addScore(300, k.x + k.w/2, k.y - 24, '🌟 BONUS RUSH JACKPOT! +300!');
          grantPowerUp('magnet', k.x + k.w/2, k.y - 6);
          showToast('🌟 BONUS RUSH JACKPOT! +300 Score + Lotus Magnet!', 3200);
          updatePowerBar();
        } else if (br.timer <= 0) {
          br.active = false;
          showToast(`🔔 Bonus Rush finished! Collected ${br.got}/${br.total} Rush Coins!`, 2200);
          updatePowerBar();
        }
      }
    }

    // --- v7.0 Trickster Trap Updates (100% Non-Violent & Fair!) ---
    if (state.tricks) {
      const tr = state.tricks;
      // 1. Crumble-Cloud Ledges (poof after 0.42s, respawn after 2.6s)
      for (const cc of tr.crumble) {
        if (cc.triggered && !cc.gone) {
          cc.timer -= dt;
          if (cc.timer <= 0) {
            cc.gone = true; cc.regen = 2.6;
            spawnParticles(cc.x + cc.w / 2, cc.y + 10, '#e2e8f0', 14, 150);
            addFloatText(cc.x + cc.w / 2, cc.y - 10, 'POOF! ☁️', '#cbd5e1');
          }
        } else if (cc.gone) {
          cc.regen -= dt;
          if (cc.regen <= 0) { cc.gone = false; cc.triggered = false; cc.timer = 0; }
        }
      }
      // 2. Sneaky Bonk-Blocks (Cat-Mario style: hidden until bonked once, then permanently visible!)
      for (const bb of tr.bonkBlocks) {
        if (bb.bumpY < 0) bb.bumpY = Math.min(0, bb.bumpY + dt * 95);
        if (k.vy < 0 && k.x + k.w - 6 > bb.x && k.x + 6 < bb.x + bb.w && prevTop >= bb.y + bb.h - 14 && k.y <= bb.y + bb.h) {
          bb.revealed = true; bb.bumpY = -12;
          k.y = bb.y + bb.h; k.vy = 190;
          sfx.wobble();
          spawnParticles(bb.x + 21, bb.y + 21, '#c084fc', 12, 140);
          recordBonk(bb.x + 21, bb.y - 10, 'HEHE! 😜');
        }
      }
      // 3. Mischievous Purple Back-Springs
      for (const bs of tr.badSprings) {
        if (bs.bounceT > 0) bs.bounceT = Math.max(0, bs.bounceT - dt * 4);
        if (k.vy >= 0 && Math.abs((k.x + k.w/2) - (bs.x + 22)) < 28 && Math.abs((k.y + k.h) - (bs.y + 14)) < 26) {
          const isStar = apU.starlight > 0;
          bs.compressT = 0.11; bs.bounceT = 1;
          k.vx = isStar ? k.facing * 200 : -420;
          k.vy = isStar ? -740 : -520;
          k.onGround = false;
          if (isStar) {
            sfx.starlightAura();
            spawnParticles(bs.x + 22, bs.y + 8, '#e9d5ff', 22, 195);
            addFloatText(bs.x + 22, bs.y - 16, '✨ STARLIGHT SUPER-BOING!', '#f3e8ff');
          } else {
            sfx.wobble();
            spawnParticles(bs.x + 22, bs.y + 8, '#c084fc', 16, 175);
            recordBonk(bs.x + 22, bs.y - 16, 'BOING ← 😜');
          }
        }
      }
      // 4. Gust-Cycle Headwind Zones
      for (const gz of tr.gusts) {
        const activeGust = Math.sin(state.time * (state.difficulty === 'spicy' ? 2.4 : 1.7) + gz.phase) > 0.35;
        if (apU.golem <= 0 && activeGust && k.x + k.w > gz.x && k.x < gz.x + gz.w && k.y + k.h > gz.y && k.y < gz.y + gz.h) {
          k.x = Math.max(0, k.x - (state.difficulty === 'spicy' ? 120 : 80) * dt);
        }
      }
      // 5. Fake Decoy Checkpoint
      if (tr.fakeCp && !tr.fakeCp.triggered && Math.abs((k.x + k.w/2) - tr.fakeCp.x) < 42 && Math.abs((k.y + k.h/2) - tr.fakeCp.y) < 64) {
        tr.fakeCp.triggered = true;
        sfx.wobble();
        spawnParticles(tr.fakeCp.x, tr.fakeCp.y, '#e879f9', 18, 170);
        recordBonk(tr.fakeCp.x, tr.fakeCp.y - 22, 'FAKE FLAG! 😜');
        showToast('😜 Haha! That checkpoint was a Bug King decoy!', 2200);
      }
    }

    // Rune Shrine Trigger
    const sh = state.w.shrine;
    if (!state.shrineSolved && (state.shrineExitCd || 0) <= 0 && Math.hypot((k.x + k.w/2) - (sh.x + 24), (k.y + k.h/2) - (sh.y + 20)) < 56) {
      openShrine();
    }

    // v8.5 Rideable Golden Cloud-Dragon Kite (Vol. 1 Canon-Safe Sky-Mount!)
    for (const m of (state.skyMounts || [])) {
      if (m.cd > 0) m.cd = Math.max(0, m.cd - dt);
      if (m.burstT > 0) m.burstT = Math.max(0, m.burstT - dt);
      if (m.riding) {
        const spdMul = (keys.right ? 1.45 : (keys.left ? 0.55 : 1.0)) * (m.burstT > 0 ? 1.65 : 1.0);
        if (k.dashTimer > 0 && m.burstT <= 0) { m.burstT = 0.45; sfx.dragonWhoosh(); spawnParticles(m.x, m.y + 10, '#fde047', 16, 170); }
        m.t = Math.min(1, m.t + dt * (m.speed ?? 0.22) * spdMul);
        const targetLift = keys.up ? -34 : 0;
        m.liftY += (targetLift - m.liftY) * Math.min(1, dt * 7);
        m.x = m.x0 + (m.x1 - m.x0) * m.t;
        m.y = m.y0 + (m.y1 - m.y0) * m.t - Math.sin(m.t * Math.PI) * (m.arcH ?? 0) + m.liftY;
        k.x = m.x - k.w / 2;
        k.y = m.y - k.h + 10;
        k.vx = 0; k.vy = 0; k.onGround = false; k.facing = 1;
        if (Math.random() < 0.35) spawnParticles(m.x - 28, m.y + 8, '#fef08a', 1, 55);
        if (m.t >= 1) {
          m.riding = false; m.returning = true; m.cd = 0.8; k.onMount = null;
          k.vy = -340; k.vx = 180; sfx.dragonLand();
          spawnParticles(m.x, m.y, '#fde047', 20, 180);
          addFloatText(m.x, m.y - 26, '🐉 SKY RIDE COMPLETE!', '#fef08a');
        }
      } else {
        if (m.returning) {
          m.t = Math.max(0, m.t - dt * 0.42);
          m.x = m.x0 + (m.x1 - m.x0) * m.t;
          m.y = m.y0 + (m.y1 - m.y0) * m.t - Math.sin(m.t * Math.PI) * ((m.arcH ?? 0) * 0.6);
          if (m.t <= 0) m.returning = false;
        } else {
          m.x = m.x0;
          m.y = m.y0 + (reducedMotion ? 0 : Math.sin(state.time * 2.8) * 7);
        }
        if (!k.onMount && !k.onZip && !k.onBoat && m.cd <= 0 && !m.returning && Math.hypot((k.x + k.w / 2) - m.x, (k.y + k.h / 2) - m.y) < 56) {
          m.riding = true; k.onMount = m; k.climbing = false; k.vy = 0;
          sfx.dragonMount();
          spawnParticles(m.x, m.y, '#fde047', 18, 175);
          showToast('🐉 Riding the Golden Cloud-Dragon Kite! Hold ▲ UP to soar higher, JUMP to hop off!', 2600);
        }
      }
    }

    // v8.5 River Golden Dragon Boat Water-Ride (W2 Loom Forest & W7 Twin Bridges!)
    for (const b of (state.waterBoats || [])) {
      if (b.cd > 0) b.cd = Math.max(0, b.cd - dt);
      if (b.burstT > 0) b.burstT = Math.max(0, b.burstT - dt);
      const bob = reducedMotion ? 0 : Math.sin(state.time * 4.2 + b.t * 8) * 3.5;
      if (b.riding) {
        const spdMul = (keys.right ? 1.5 : (keys.left ? 0.5 : 1.0)) * (b.burstT > 0 ? 1.7 : 1.0);
        if (k.dashTimer > 0 && b.burstT <= 0) {
          b.burstT = 0.45; sfx.boatSplash();
          spawnParticles(b.x - 42, b.y + 4, '#67e8f9', 16, 170);
        }
        b.t = Math.min(1, b.t + dt * (b.speed ?? 0.16) * spdMul);
        b.x = b.x0 + (b.x1 - b.x0) * b.t;
        k.x = b.x - k.w / 2 - 4;
        k.y = b.y + bob - k.h - 6;
        k.vx = 0; k.vy = 0; k.onGround = false; k.facing = 1;
        if (Math.random() < 0.45) spawnParticles(b.x - 46, b.y + 8, '#cffafe', 1, 70);
        if (b.t >= 1) {
          b.riding = false; b.returning = true; b.cd = 0.8; k.onBoat = null;
          k.vy = -460; k.vx = 180; sfx.boatSplash();
          spawnParticles(b.x, b.y, '#67e8f9', 20, 175);
          addFloatText(b.x, b.y - 36, '🚣 DRAGON BOAT DOCKED!', '#a5f3fc');
        }
      } else {
        if (b.returning) {
          b.t = Math.max(0, b.t - dt * 0.36);
          b.x = b.x0 + (b.x1 - b.x0) * b.t;
          if (b.t <= 0) b.returning = false;
        } else {
          b.x = b.x0;
        }
        if (!k.onBoat && !k.onMount && !k.onZip && b.cd <= 0 && !b.returning &&
            Math.hypot((k.x + k.w / 2) - b.x, (k.y + k.h / 2) - (b.y - 16)) < 58) {
          b.riding = true; k.onBoat = b; k.climbing = false; k.vy = 0;
          sfx.boatRide();
          spawnParticles(b.x, b.y + 4, '#67e8f9', 18, 165);
          showToast('🚣 Riding the Golden Dragon Boat! DASH for turbo splash, JUMP to hop ashore!', 2600);
        }
      }
    }

    // v8.5 Aerial Pulley Ziplines
    for (const z of (state.ziplines || [])) {
      if (z.cd > 0) z.cd = Math.max(0, z.cd - dt);
      if (z.active) {
        const zSpd = keys.right ? 0.85 : (keys.left ? 0.35 : 0.62);
        z.t = Math.min(1, z.t + dt * zSpd);
        const zx = z.x0 + (z.x1 - z.x0) * z.t;
        const zy = z.y0 + (z.y1 - z.y0) * z.t;
        k.x = zx - k.w / 2; k.y = zy + 10; k.vx = 0; k.vy = 0; k.onGround = false; k.facing = 1;
        if (Math.floor(state.time * 14) !== Math.floor((state.time - dt) * 14)) sfx.zipTick();
        if (z.t >= 1) {
          z.active = false; z.cd = 0.6; z.t = 0; k.onZip = null;
          k.vx = 240; k.vy = -320; sfx.jump();
          spawnParticles(zx, zy, '#bae6fd', 12, 130);
        }
      } else {
        z.t = Math.max(0, z.t - dt * 0.8);
        const zx = z.x0 + (z.x1 - z.x0) * z.t;
        const zy = z.y0 + (z.y1 - z.y0) * z.t;
        if (!k.onZip && !k.onMount && !k.onBoat && z.cd <= 0 && Math.hypot((k.x + k.w / 2) - zx, (k.y + 10) - zy) < 42) {
          z.active = true; k.onZip = z; k.climbing = false;
          sfx.zipLatch();
          addFloatText(zx, zy - 16, '⚡ ZIPLINE!', '#7dd3fc');
        }
      }
    }

    // Update 2-frame spring compressT on regular/finish springs & skySprings
    for (const sp of (state.springs || [])) {
      if (sp.compressT > 0) sp.compressT = Math.max(0, sp.compressT - dt);
    }
    for (const sp of ((state.sky && state.sky.skySprings) || [])) {
      if (sp.compressT > 0) sp.compressT = Math.max(0, sp.compressT - dt);
    }
    for (const bs of ((state.tricks && state.tricks.badSprings) || [])) {
      if ((bs.compressT ?? 0) > 0) bs.compressT = Math.max(0, (bs.compressT ?? 0) - dt);
    }

    // Goal Flag -> 3-Dodge Random Runaway Flag Prank (All Modes!) then World Clear!
    const fl = state.w.flag;
    const fp = state.flagPrank;
    if (fp) {
      if (fp.cooldown > 0) fp.cooldown = Math.max(0, fp.cooldown - dt);
      if (fp.tauntT > 0) fp.tauntT = Math.max(0, fp.tauntT - dt);
      if (fp.wiggleT > 0) fp.wiggleT = Math.max(0, fp.wiggleT - dt);
      if (fp.hopT < 1) {
        fp.hopT = Math.min(1, fp.hopT + dt * 2.45);
        const ease = 1 - Math.pow(1 - fp.hopT, 3);
        const arc = Math.sin(fp.hopT * Math.PI) * 82;
        fp.x = fp.fromX + (fp.toX - fp.fromX) * ease;
        fp.y = fp.fromY + (fp.toY - fp.fromY) * ease - arc;
        if (fp.hopT >= 1) {
          fp.x = fp.toX; fp.y = fp.toY;
          fp.wiggleT = 0.7;
          spawnParticles(fp.x + 12, fp.y + 68, '#fde047', 14, 150);
        }
      }
    }
    const activeFlX = fp ? fp.x : fl.x;
    const activeFlY = fp ? fp.y : fl.y;
    const distFlX = Math.abs((k.x + k.w / 2) - (activeFlX + 12));
    const distFlY = Math.abs((k.y + k.h / 2) - (activeFlY + 42));
    const missingGate = getMissingGateTasks();
    if (missingGate.length > 0 && distFlX < 70 && distFlY < 86) {
      if (state.gateBounceCd <= 0) {
        state.gateBounceCd = 1.0;
        k.vx = -250; k.vy = -260;
        sfx.wobble();
        spawnParticles(activeFlX + 12, activeFlY + 42, '#c084fc', 18, 170);
        addFloatText(activeFlX + 12, activeFlY - 22, '🔒 FINISH TASKS FIRST!', '#f3e8ff');
        showToast(`🔒 Goal Flag Sealed! Finish: ${missingGate.join(' + ')}`, 2800);
      }
    } else if (fp && fp.runsLeft > 0 && fp.cooldown <= 0 && fp.hopT >= 1 && distFlX < 88 && distFlY < 92) {
      fp.runsLeft--;
      fp.dodgesDone++;
      fp.fromX = fp.x; fp.fromY = fp.y;
      const gY = (state.w.finishGroundY != null) ? (state.w.finishGroundY - 82) : fl.y;
      const minX = state.w.finishMinX || (fl.x + 65);
      const maxX = state.w.finishMaxX || (state.w.worldW - 65);
      // Use this world's bespoke validated finish-arena nodes + random runway offsets!
      const nodes = state.w.finishNodes || [];
      const candidates = nodes.map((n) => ({ x: Math.max(minX, Math.min(maxX, n.x)), y: n.y }));
      const randGroundX = Math.round(minX + Math.random() * Math.max(40, maxX - minX));
      candidates.push({ x: randGroundX, y: gY });
      // Filter spots at least 115px away from both current flag & Kai, preferring spots further along on dodge 1 & 2
      const farEnough = candidates.filter((c) => Math.hypot(c.x - fp.x, c.y - fp.y) >= 115 && Math.hypot(c.x - (k.x + k.w / 2), c.y - k.y) >= 105);
      const further = farEnough.filter((c) => c.x > fp.x + 55);
      const pool = (fp.dodgesDone <= 2 && further.length > 0) ? further : (farEnough.length > 0 ? farEnough : candidates);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      fp.toX = pick.x;
      fp.toY = pick.y;
      fp.hopT = 0;
      fp.cooldown = 0.48;
      const taunts = [
        'NOPE! 😜 (1/3)',
        'TOO SLOW! 💨 (2/3)',
        'LAST TRICK! ⭐ (3/3)'
      ];
      fp.taunt = taunts[Math.min(2, fp.dodgesDone - 1)];
      fp.tauntT = 2.0;
      sfx.flagPrank(fp.dodgesDone);
      spawnParticles(activeFlX + 12, activeFlY + 30, '#f472b6', 20, 195);
      addFloatText(activeFlX + 12, activeFlY - 14, fp.taunt, '#fde047');
      if (state.difficulty !== 'story') recordBonk(activeFlX, activeFlY - 16, fp.taunt);
      const toasts = [
        '😜 Flag Prank 1/3! The Goal Flag hopped further away!',
        '💨 Flag Prank 2/3! Chase it across the finish meadow!',
        '⭐ Final Trick 3/3! Grab the Goal Flag now to win!'
      ];
      showToast(toasts[Math.min(2, fp.dodgesDone - 1)], 2300);
    } else if ((!fp || (fp.runsLeft <= 0 && fp.hopT >= 1)) && distFlX < 50 && distFlY < 78) {
      state.won = true; rt.modalOpen = true; bgm.sync(); sfx.win();
      const speedBonus = Math.max(0, Math.round((95 - state.elapsed) * 10));
      const noDmgBonus = state.damageTaken === 0 ? 250 : 0;
      const finalScore = state.score + speedBonus + noDmgBonus;
      state.score = finalScore;
      const medal = getMedal(state.elapsed, state.w);
      const prevBest = studentSave.bestScores[worldIdx] || 0;
      const isNewBest = finalScore > prevBest;
      if (state.difficulty === 'spicy') studentSave.spicyDone[worldIdx] = true;
      else if (state.difficulty === 'trickster') studentSave.tricksterDone[worldIdx] = true;
      else studentSave.completed[worldIdx] = true;
      if (state.difficulty !== 'story') {
        const prevB = studentSave.bestBonks[worldIdx];
        if (prevB == null || state.bonks < prevB) studentSave.bestBonks[worldIdx] = state.bonks;
      }
      studentSave.bestStars[worldIdx] = Math.max(studentSave.bestStars[worldIdx] || 0, state.starsGot);
      studentSave.bestScores[worldIdx] = Math.max(prevBest, finalScore);
      if (studentSave.bestTimes[worldIdx] == null || state.elapsed < studentSave.bestTimes[worldIdx]) {
        studentSave.bestTimes[worldIdx] = Math.round(state.elapsed);
      }
      if (worldIdx + 1 < HATS.length && studentSave.hatIdx < worldIdx + 1) studentSave.hatIdx = worldIdx + 1;
      persistStudentSave(true);

      document.getElementById('win-badge')!.textContent = `${medal.icon} ${medal.label} • WORLD ${state.w.ch}`;
      document.getElementById('win-title')!.textContent = state.w.ch === 11 ? 'The Bug King & Mantis Are Free!' : `${state.w.name} Shines!`;
      document.getElementById('win-desc')!.textContent = state.w.ch === 11
        ? 'You calmed the Bug King with Kindness, freed the Baby Praying Mantis, and saved all of Pythonia!'
        : `Progress auto-saved! Bloomed ${getBloomPct()}% of ${state.w.name} with zero violence!`;
      document.getElementById('win-stats')!.innerHTML =
        `<strong>⏱ Time:</strong> ${formatTime(state.elapsed)} (${medal.icon} Par ${state.w.parGold}s) &bull; <strong>🏆 Total Score:</strong> ${finalScore}${isNewBest ? ' <span style="color:#4ade80;">NEW BEST!</span>' : ''}<br>` +
        `<strong>⚡ Speed Bonus:</strong> +${speedBonus} &bull; <strong>💖 No-Damage:</strong> +${noDmgBonus} &bull; <strong>⭐ Stars:</strong> ${state.starsGot}/${state.starsList.length} &bull; <strong>🪙 Coins:</strong> ${state.coins}`;
      document.getElementById('btn-next-world')!.textContent = worldIdx + 1 < WORLDS.length ? `▶ Next: ${WORLDS[worldIdx + 1].name}` : '🗺️ Open 11-Spell Map';
      document.getElementById('win-modal')!.classList.add('open');
    }

    state.sproutedFlowers.forEach((f) => { f.s = Math.min(1, f.s + dt * 3.5); });
    state.floatingTexts.forEach((ft) => { ft.y -= 34 * dt; ft.life -= dt; });
    state.floatingTexts = state.floatingTexts.filter((ft) => ft.life > 0);
    state.particles.forEach((pt) => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt; pt.life -= dt; });
    state.particles = state.particles.filter((pt) => pt.life > 0);
    state.afterimages.forEach((a) => { a.alpha -= dt * 3.5; });
    state.afterimages = state.afterimages.filter((a) => a.alpha > 0);

    const dprCam = window.devicePixelRatio || 1;
    const viewW = canvas.width / dprCam;
    const viewH = canvas.height / dprCam;
    const camScale = viewH < 560 ? Math.max(0.62, viewH / 560) : 1;
    const visWorldW = viewW / camScale;
    const targetCam = k.x + k.facing * 72 - visWorldW * 0.38;
    state.camX = damp(state.camX, Math.max(0, Math.min(Math.max(0, state.w.worldW - visWorldW), targetCam)), 7.2, dt);
    const targetCamY = (k.y < 210) ? Math.max(-260, Math.min(0, k.y - 210)) : 0;
    state.camY = damp(state.camY || 0, targetCamY, 6.2, dt);
  }
