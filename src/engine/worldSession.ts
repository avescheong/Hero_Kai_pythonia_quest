import { WORLD_MISSIONS, WORLD_PET_EVENTS } from '../worlds/campaignData';
import { buildTricksterPack } from '../worlds/tricksterBuilder';
import { buildSkyTierPack } from '../worlds/skyTierBuilder';
import { SURPRISE_CYCLE } from '../worlds/act2Builder';
import { SURPRISE_META, clearMounts, getPowerDuration } from '../entities/powerDeck';
import { HAT_SHORT } from '../save/kai2Codec';
import type { GameRuntime } from './runtime';
import type { PetEventState, PowerId, WorldDef } from '../types/game';

export function attachWorldSession(rt: GameRuntime): void {
  const WORLDS = rt.worlds;
  const { sfx, bgm } = rt.audio;
  const showToast = (msg: string, ms?: number) => rt.showToast(msg, ms);
  const persistStudentSave = (silent?: boolean) => rt.persistStudentSave(silent);
  const updateHud = () => rt.updateHud();
  const updatePowerBar = () => rt.updatePowerBar();
  const updatePetGuideBanner = () => rt.updatePetGuideBanner();
  const getActiveShrine = (w: WorldDef, idx: number) => rt.getActiveShrine(w, idx);
  const getBloomPct = () => {
    const total = rt.state.orbsList.length + rt.state.puffs.length + 2;
    const done = rt.state.orbsGot + rt.state.puffsHealed + (rt.state.shrineSolved ? 2 : 0);
    return Math.min(100, Math.round((done / Math.max(1, total)) * 100));
  };

  function initWorld(idx: number): void {
    rt.worldIdx = idx;
    rt.studentSave.currentWorld = idx;
    rt.freezeTimer = 0;
    rt.keys.left = rt.keys.right = rt.keys.jump = rt.keys.up = false;
    const w = WORLDS[idx];
    const dPref = rt.studentSave.difficulty === 'spicy' ? '💀 ' : (rt.studentSave.difficulty === 'trickster' ? '😈 ' : '');
    document.getElementById('world-label')!.textContent = dPref + w.shortLabel;
    const bs = document.getElementById('bonk-stat');
    if (bs) bs.style.display = (rt.studentSave.difficulty === 'story') ? 'none' : 'inline-flex';
    document.getElementById('orb-icon')!.textContent = w.orbIcon;
    const hatBtnEl = document.getElementById('btn-hat');
    document.getElementById('hat-label')!.textContent = HAT_SHORT[rt.studentSave.hatIdx] || 'None';
    if (hatBtnEl) hatBtnEl.classList.toggle('hat-equipped', rt.studentSave.hatIdx > 0);

    const _diff = rt.studentSave.difficulty || 'story';
    const _skyPack = buildSkyTierPack(w, idx, _diff);
    rt.state = {
      w, time: 0, camX: 0, camY: 0,
      hearts: 3, coins: 0, orbsGot: 0, starsGot: 0, puffsHealed: 0,
      score: 0, elapsed: 0, damageTaken: 0, bonks: 0, hintActive: false,
      difficulty: _diff,
      tricks: buildTricksterPack(w, idx, _diff),
      flagPrank: {
        runsLeft: 3, maxRuns: 3, dodgesDone: 0,
        x: w.flag.x, y: w.flag.y,
        fromX: w.flag.x, fromY: w.flag.y,
        toX: w.flag.x, toY: w.flag.y,
        hopT: 1, cooldown: 0, wiggleT: 0,
        taunt: '', tauntT: 0
      },
      sky: _skyPack,
      skyStarGot: !!rt.studentSave.skyStars[idx],
      activePower: { feather: 0, magnet: 0, shield: false, ember: 0, emberGlide: 0, capy: 0, golem: 0, toadstool: 0, stag: 0, pet: 0, owl: 0, starlight: 0 },
      roulette: null,
      collectorPet: null,
      scoutOwl: null,
      tempClouds: [],
      stompWaves: [], vfxRings: [], shakeT: 0, shakeMag: 0, shrineExitCd: 0,
      rainbowCoins: [],
      stompCd: 0,
      toadChain: 0,
      toadWindow: 0,
      gateBounceCd: 0,
      powerRings: (w.powerRings || []).map(r => ({ ...r, got: false })),
      powerups: (w.powerups || []).map(p => ({ ...p, got: false })),
      combo: 0, shrineSolved: false, bridgeReveal: 0, bridgePoppedCount: 0,
      mistAlpha: w.misty ? 0.16 : 0,
      respawn: { x: 56, y: 410 },
      kai: { x: 56, y: 410, vx: 0, vy: 0, w: 44, h: 52, facing: 1, prevFacing: 1, onGround: false, coyote: 0, airJumps: 0, dashTimer: 0, dashCd: 0, wobbleTimer: 0, cheerTimer: 0, landTimer: 0, stepDustT: 0, sx: 1, sy: 1, tilt: 0, animT: 0, mountAnimT: 0, toadPhase: 0, climbing: false, climbCd: 0, onMount: null, onZip: null, onBoat: null, hatLagY: 0, hatLagVy: 0, idleTimer: 0, fidgetT: 0, emberBeatSign: 1, capyStepT: 0, golemStepT: 0, stagStepT: 0 },
      pup: w.hasPup ? { x: 24, y: 430, prevX: 24, prevY: 430, vx: 0, vy: 0, sx: 1, sy: 1, tilt: 0, animT: 0, facing: 1, hopT: 0, emote: '', emoteT: 0, scoopTarget: null, pawDustT: 0, happyHopT: 0 } : null,
      platforms: [...w.platforms.map(p => ({ ...p, prevX: p.x, prevY: p.y })), ...(_skyPack.skyPlatforms || []).map(p => ({ ...p, prevX: p.x, prevY: p.y }))],
      bopBlocks: w.bopBlocks.map(b => ({ ...b, w: 42, h: 42, used: false, bumpY: 0 })),
      springs: [...(w.springs || []).map(s => ({ ...s, bounceT: 0, compressT: 0 })), ...(w.finishSprings || []).map(s => ({ ...s, bounceT: 0, compressT: 0 }))],
      worldClimbables: [...(w.worldClimbables || []), ...(w.finishClimbables || [])],
      ziplines: [...(w.worldZiplines || []), ...(w.finishZiplines || [])].map(z => ({ ...z, t: 0, active: false, cd: 0 })),
      skyMounts: (w.worldMounts || []).map(m => ({ ...m, t: 0, x: m.x0, y: m.y0, riding: false, returning: false, cd: 0, liftY: 0, burstT: 0 })),
      waterBoats: (w.worldBoats || []).map(b => ({ ...b, t: 0, x: b.x0, y: b.y, riding: false, returning: false, cd: 0, burstT: 0 })),
      chests: (w.chests || []).map(c => ({ ...c, open: false })),
      phaseBlue: true,
      prismSwitches: [...(w.prismSwitches || []).map(s => ({ ...s, cd: 0 })), ...(_skyPack.skyPrism ? [_skyPack.skyPrism] : [])],
      updrafts: [...(w.updrafts || []).map(u => ({ ...u })), ...(w.finishUpdrafts || []).map(u => ({ ...u })), ...(_skyPack.skyUpdrafts || [])],
      plates: (w.plates || []).map(pl => ({ ...pl, lit: false })),
      bells: (w.bells || []).map(bl => ({ ...bl, lit: false, ringT: 0 })),
      puffs: w.puffs.map(p => ({ x: p.x, y: p.y, vx: 66, minX: p.minX, maxX: p.maxX, healed: false, transformT: 0, birdY: p.y, animT: Math.random() * 10 })),
      orbsList: w.orbs.map(o => ({ x: o.x, y: o.y, got: false })),
      coinsList: w.coins.map(([x, y]) => ({ x, y, got: false, bob: Math.random() * 6 })),
      starsList: w.stars.map(s => ({ x: s.x, y: s.y, got: false })),
      checkpoints: w.checkpoints.map(c => ({ x: c.x, y: c.y, lit: false })),
      sproutedFlowers: [], floatingTexts: [], particles: [], afterimages: [],
      ambientMotes: Array.from({ length: 22 }, () => ({ x: Math.random() * w.worldW, y: 70 + Math.random() * 380, r: 2 + Math.random() * 2.5, sp: 12 + Math.random() * 18, ph: Math.random() * 6 })),
      nearNpc: null,
      mission: (() => {
        const m = WORLD_MISSIONS[idx] || WORLD_MISSIONS[0];
        const ax = w.act2X || 1800;
        const pxE = w.act25X || (ax + 970);
        const adv = _diff !== 'story' && _skyPack && _skyPack.skyPlatforms && _skyPack.skyPlatforms.length >= 1;
        const sp0 = adv ? _skyPack.skyPlatforms[0] : null;
        return {
          ...m, active: true, done: _diff === 'story' ? !!rt.studentSave.missionsDone[idx] : false, got: 0, total: 3,
          items: (adv && sp0 ? [
            { x: Math.round(sp0.x + sp0.w * 0.5), y: sp0.y - 34, got: false },
            { x: ax + 460, y: 325, got: false },
            { x: pxE + 685, y: 345, got: false }
          ] : [
            { x: 430, y: 335, got: false },
            { x: ax + 455, y: 330, got: false },
            { x: pxE + 685, y: 345, got: false }
          ]).map(it => {
            let y = it.y;
            for (const p of w.platforms) {
              if (it.x >= p.x - 12 && it.x <= p.x + p.w + 12 && y >= p.y - 16 && y <= p.y + (p.h || 26) + 12) {
                y = Math.min(y, p.y - 34);
              }
            }
            return { ...it, y };
          })
        };
      })(),
      petEvent: (() => {
        const ev = WORLD_PET_EVENTS[idx] || WORLD_PET_EVENTS[0];
        const pxE = w.act25X || ((w.act2X ?? 1800) + 970);
        return {
          ...ev,
          archX: pxE + 165, archY: 455,
          finishX: pxE + 1110,
          active: false, done: _diff === 'story' ? !!(rt.studentSave.petEventsDone && rt.studentSave.petEventsDone[idx]) : false,
          cd: 0, timer: 18, got: 0, total: ev.type === 'parade' ? 8 : (ev.type === 'rescue' ? 3 : (ev.type === 'rings' ? 5 : 1)),
          items: [], racerX: pxE + 210, wonFirst: false
        };
      })(),
      bonusRush: {
        bellX: (w.act2X || 1800) + 190, bellY: 382,
        triggered: false, active: false, done: false, timer: 10, got: 0, total: 8,
        coins: Array.from({ length: 8 }, (_, ci) => ({
          x: (w.act2X || 1800) + 270 + ci * 74,
          y: 350 - Math.sin((ci / 7) * Math.PI) * 95,
          got: false
        }))
      },
      won: false
    };
    updateHud();
    updatePowerBar();
    if (rt.started) {
      sfx.worldStinger(idx);
      showToast(w.twistHint ? `${w.orbIcon} ${w.name}: ${w.twistHint}` : `${w.orbIcon} ${w.name} — Rescue 3 ${w.orbName} & reach the Rune Shrine!`, 3200);
    }
  }
  function addScore(pts: number, x?: number | null, y?: number | null, label?: string): void {
    rt.state.score += pts;
    const scEl = document.getElementById('score-count');
    if (scEl) scEl.textContent = String(rt.state.score);
    if (x != null && y != null) addFloatText(x, y, label || `+${pts}`, '#fde047');
  }
  function recordBonk(x: number, y: number, msg?: string): void {
    rt.state.bonks++;
    if (rt.state.bonks >= 3 && !rt.state.hintActive) {
      rt.state.hintActive = true;
      showToast('🐶 String dropped a Golden Safe-Path Hint to help you win!', 3200);
    }
    const bkEl = document.getElementById('bonk-count');
    if (bkEl) bkEl.textContent = String(rt.state.bonks);
    if (msg) addFloatText(x, y, msg, '#e879f9');
  }

  function getMissingGateTasks() {
    if (!rt.state || rt.state.difficulty === 'story') return [];
    const miss: string[] = [];
    if (rt.state.mission && !rt.state.mission.done) miss.push('📜 Quest');
    if (rt.state.petEvent && !rt.state.petEvent.done) miss.push('🐾 Pet Event');
    if (!rt.state.shrineSolved) miss.push('✨ Shrine');
    return miss;
  }
  function startPetEvent(ev: PetEventState): void {
    if (!ev || ev.done || ev.active || ev.cd > 0) return;
    const pxE = rt.state.w.act25X || ((rt.state.w.act2X ?? 1800) + 970);
    ev.active = true; ev.got = 0; ev.timer = ev.type === 'parade' ? 18 : 99;
    ev.racerX = pxE + 210; ev.wonFirst = false;
    if (ev.type === 'parade') {
      ev.items = Array.from({ length: 10 }, (_, i) => ({
        x: pxE + 260 + i * 86,
        y: 350 - Math.sin((i / 9) * Math.PI) * 90 - (i % 2) * 28,
        got: false
      }));
    } else if (ev.type === 'rescue') {
      ev.items = [
        { x: pxE + 420, y: 318, got: false, birdY: 318 },
        { x: pxE + 690, y: 265, got: false, birdY: 265 },
        { x: pxE + 950, y: 310, got: false, birdY: 310 }
      ];
    } else if (ev.type === 'rings') {
      ev.items = [
        { x: pxE + 340, y: 260, got: false },
        { x: pxE + 510, y: 165, got: false },
        { x: pxE + 685, y: 140, got: false },
        { x: pxE + 860, y: 175, got: false },
        { x: pxE + 1020, y: 250, got: false }
      ];
    } else {
      ev.items = [];
    }
    const pk = ev.petKind as Exclude<PowerId, 'shield'>;
    if ((rt.state.activePower[pk] || 0) < 6) {
      grantPowerUp(ev.petKind, ev.archX, ev.archY - 48);
    }
    sfx.petEventStart();
    spawnParticles(ev.archX, ev.archY - 40, '#fde047', 26, 210);
    showToast(`${ev.icon} PET EVENT: ${ev.title}! Team up with ${ev.petName}!`, 3200);
    bgm.sync(); updatePowerBar();
  }
  function completePetEvent(ev: PetEventState, bonusMsg?: string): void {
    if (!ev || ev.done) return;
    ev.active = false; ev.done = true;
    rt.studentSave.petEventsDone = rt.studentSave.petEventsDone || {};
    rt.studentSave.petEventsDone[rt.worldIdx] = true;
    persistStudentSave(true);
    addScore(400, rt.state.kai.x + rt.state.kai.w / 2, rt.state.kai.y - 28, bonusMsg || '🐾 PET EVENT COMPLETE! +400!');
    for (const key of SURPRISE_CYCLE) {
      if ((rt.state.activePower[key] || 0) > 0) rt.state.activePower[key] += 6;
    }
    sfx.petEventWin();
    spawnParticles(rt.state.kai.x + rt.state.kai.w / 2, rt.state.kai.y, '#4ade80', 34, 250);
    showToast(`🎉 ${ev.title} Complete! +400 Score & +6s Power Refill!`, 3400);
    bgm.sync(); updatePowerBar();
  }
  function startPowerRoulette(x: number, y: number): void {
    if (!rt.state) return;
    const targetKind = rt.powerDeck.drawNextPower();
    rt.state.roulette = {
      timer: 0.95, total: 0.95, idx: 0,
      targetKind, tickAcc: 0, flashT: 0, done: false
    };
    sfx.rouletteTick();
    spawnParticles(x, y, '#fde047', 16, 170);
    addFloatText(x, y - 10, '★ SURPRISE SPIN!', '#fef08a');
  }
  function grantPowerUp(kind: string, x: number = 0, y: number = 0): void {
    const ap = rt.state.activePower;
    const k = rt.state.kai;
    const dur = getPowerDuration(kind, rt.worldIdx);
    const wTag = rt.worldIdx === 0 ? ' • W1 Bonus' : '';
    if (kind === 'ember') {
      clearMounts(ap); ap.ember = dur;
      k.climbing = false; k.onGround = false; k.vy = Math.min(k.vy, -180);
      sfx.emberTakeoff();
      addScore(100, x, y, `🐉 EMBER FLIGHT! ${dur}s`);
      showToast(`🐉 Ember Flight (${dur}s${wTag}): Hold ▲ / JUMP to climb, safe 1.5s glide at the end!`, 3200);
      spawnParticles(x, y, '#fb923c', 26, 220);
    } else if (kind === 'capy') {
      clearMounts(ap); ap.capy = dur;
      sfx.capySqueak();
      addScore(100, x, y, `🦫 TURBO CAPYBARA! ${dur}s`);
      showToast(`🦫 Turbo Capybara (${dur}s${wTag}): 1.45× turbo run speed + 1.35× super jumps!`, 3000);
      spawnParticles(x, y, '#a3e635', 24, 200);
    } else if (kind === 'golem') {
      clearMounts(ap); ap.golem = dur;
      sfx.golemStomp();
      addScore(100, x, y, `🪨 MOSS GOLEM! ${dur}s`);
      showToast(`🪨 Moss Golem (${dur}s${wTag}): Immune to wind & crumble clouds! Stomp for coins & flip switches!`, 3200);
      spawnParticles(x, y, '#34d399', 26, 210);
    } else if (kind === 'toadstool') {
      clearMounts(ap); ap.toadstool = dur; rt.state.toadChain = 0; rt.state.toadWindow = 0;
      sfx.toadBoing(1);
      addScore(100, x, y, `🍄 BOUNCY TOADSTOOL! ${dur}s`);
      showToast(`🍄 Bouncy Toadstool (${dur}s${wTag}): Chain hops go higher & cheer nearby Static Puffs!`, 3200);
      spawnParticles(x, y, '#f87171', 26, 210);
    } else if (kind === 'stag') {
      clearMounts(ap); ap.stag = dur; k.airJumps = 3;
      sfx.stagLeap();
      addScore(100, x, y, `🦌 CLOUD STAG! ${dur}s`);
      showToast(`🦌 Cloud Stag (${dur}s${wTag}): Press JUMP mid-air (3×) to spawn glowing Cloud Steps!`, 3200);
      spawnParticles(x, y, '#38bdf8', 26, 215);
    } else if (kind === 'pet') {
      ap.pet = dur;
      rt.state.collectorPet = { x: k.x + k.w / 2 - k.facing * 42, y: k.y - 16, angle: 0, mode: 'orbit', target: null, facing: k.facing };
      sfx.petZip();
      addScore(100, x, y, `⭐ ZIPPY PET! ${dur}s`);
      showToast(`⭐ Zippy Collector Pet (${dur}s${wTag}): Auto-scoops nearby coins, orbs & relics (240px)!`, 3000);
      spawnParticles(x, y, '#facc15', 24, 200);
    } else if (kind === 'owl') {
      ap.owl = dur;
      rt.state.scoutOwl = { x: k.x + k.facing * 72, y: k.y - 28, facing: k.facing };
      rt.state.rainbowCoins = Array.from({ length: 6 }, (_, i) => ({
        x: Math.min(rt.state.w.worldW - 120, k.x + 120 + i * 115),
        y: Math.max(120, Math.min(390, k.y - 25 - (i % 3) * 32)),
        got: false
      }));
      sfx.owlHoot();
      addScore(100, x, y, `🦉 PRISM OWL! ${dur}s`);
      showToast(`🦉 Prism Owl Scout (${dur}s${wTag}): Reveals traps & 6 Secret Rainbow Coins + 2× coin score!`, 3200);
      spawnParticles(x, y, '#e879f9', 26, 215);
    } else if (kind === 'starlight') {
      ap.starlight = dur; k.airJumps = Math.max(k.airJumps || 0, ap.stag > 0 ? 3 : 1);
      sfx.starlightAura();
      addScore(100, x, y, `✨ STARLIGHT WILDCARD! ${dur}s`);
      showToast(`✨ Starlight Feather-Magnet (${dur}s${wTag}): Moon-hops + 240px magnet + super-boings!`, 3200);
      spawnParticles(x, y, '#c084fc', 26, 215);
    } else if (kind === 'feather') {
      ap.feather = 14; k.airJumps = Math.max(k.airJumps || 0, ap.stag > 0 ? 3 : 1);
      addScore(75, x, y, '🪶 WIND FEATHER! Double Jump!');
      showToast('🪶 Wind Feather (14s): Press Jump mid-air to Double-Jump!', 2600);
      sfx.star(); spawnParticles(x, y, '#fde047', 22, 200);
    } else if (kind === 'magnet') {
      ap.magnet = 15;
      addScore(75, x, y, '🧲 LOTUS MAGNET! 15s');
      showToast('🧲 Lotus Magnet (15s): Coins & Stars fly straight to Kai!', 2600);
      sfx.star(); spawnParticles(x, y, '#f472b6', 22, 200);
    } else {
      ap.shield = true;
      addScore(75, x, y, '🫧 HARMONY SHIELD!');
      showToast('🫧 Harmony Shield: Absorbs 1 Static Puff bump safely!', 2600);
      sfx.star(); spawnParticles(x, y, '#38bdf8', 22, 200);
    }
    bgm.sync();
    updatePowerBar();
  }
  function spawnParticles(x: number, y: number, color: string, count = 10, speed = 160): void {
    if (rt.reducedMotion) count = Math.min(count, 4);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random() * 0.8);
      const life = 0.45 + Math.random() * 0.35; rt.state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, r: 3 + Math.random() * 4, color, life, maxLife: life });
    }
    if (rt.state.particles.length > 180) rt.state.particles.splice(0, rt.state.particles.length - 180);
  }
  function addFloatText(x: number, y: number, text: string, color = '#fde047'): void {
    rt.state.floatingTexts.push({ x, y, text, color, life: 1.1 });
    if (rt.state.floatingTexts.length > 24) rt.state.floatingTexts.splice(0, rt.state.floatingTexts.length - 24);
  }

  function getActivePlatforms() {
    const list = rt.state.platforms.filter(p => {
      if (p.type === 'phase') return (p.phase === 'blue') === rt.state.phaseBlue;
      if (rt.state.tricks && rt.state.tricks.crumble.length > 0 && (p.type === 'float' || p.type === 'floating')) {
        const covered = rt.state.tricks.crumble.some(cc => Math.abs(cc.y - p.y) < 12 && cc.x < p.x + p.w && cc.x + cc.w > p.x);
        if (covered) return false;
      }
      if (rt.state.sky && rt.state.sky.skyCrumble && rt.state.sky.skyCrumble.length > 0 && p.type === 'sky') {
        const coveredSky = rt.state.sky.skyCrumble.some(cc => Math.abs(cc.y - p.y) < 12 && cc.x < p.x + p.w && cc.x + cc.w > p.x);
        if (coveredSky) return false;
      }
      return true;
    });
    for (const pl of rt.state.plates) { if (pl.lit && pl.bridge) list.push(pl.bridge); }
    const wBridge = rt.state.w.bridgeBlocks || [];
    for (let i = 0; i < Math.min(rt.state.bridgePoppedCount, wBridge.length); i++) {
      list.push({ ...wBridge[i], type: 'bridge' });
    }
    for (const b of rt.state.bopBlocks) list.push({ x: b.x, y: b.y + b.bumpY, w: b.w, h: b.h, type: 'bopRef' });
    if (rt.state.tricks) {
      for (const cc of rt.state.tricks.crumble) {
        if (!cc.gone) list.push({ x: cc.x, y: cc.y, w: cc.w, h: cc.h, type: 'crumbleRef', cc });
      }
    }
    if (rt.state.sky && rt.state.sky.skyCrumble) {
      for (const cc of rt.state.sky.skyCrumble) {
        if (!cc.gone) list.push({ x: cc.x, y: cc.y, w: cc.w, h: cc.h, type: 'crumbleRef', cc, isSky: true });
      }
    }
    if (rt.state.tempClouds && rt.state.tempClouds.length > 0) {
      for (const tc of rt.state.tempClouds) list.push(tc);
    }
    return list;
  }


  function triggerJump() {
    if (!rt.started || rt.modalOpen || rt.state.won) return;
    const k = rt.state.kai;
    if (k.onBoat) {
      k.onBoat.riding = false; k.onBoat.cd = 0.4; k.onBoat.returning = true; k.onBoat = null;
      k.vy = -565; k.onGround = false; k.sx = 0.82; k.sy = 1.24; sfx.boatSplash();
      spawnParticles(k.x + k.w / 2, k.y + k.h, '#67e8f9', 14, 150);
      return;
    }
    if (k.onMount) {
      k.onMount.riding = false; k.onMount.cd = 0.4; k.onMount.returning = true; k.onMount = null;
      k.vy = -545; k.onGround = false; k.sx = 0.82; k.sy = 1.24; sfx.jump();
      spawnParticles(k.x + k.w / 2, k.y + k.h, '#fde047', 12, 140);
      return;
    }
    if (k.onZip) {
      k.onZip.active = false; k.onZip.cd = 0.35; k.onZip = null;
      k.vy = -510; k.vx = 280; k.onGround = false; sfx.jump();
      spawnParticles(k.x + k.w / 2, k.y + k.h, '#bae6fd', 10, 120);
      return;
    }
    if (k.climbing) {
      k.climbing = false; k.climbCd = 0.28;
      k.vy = -530; k.onGround = false; sfx.jump();
      return;
    }
    const ap = rt.state.activePower || {};
    if (ap.ember > 0 && !k.onMount && !k.onBoat && !k.onZip) {
      k.vy = Math.min(k.vy, -245); k.onGround = false;
      k.sx = 0.9; k.sy = 1.14;
      spawnParticles(k.x + k.w / 2, k.y + k.h - 4, '#fb923c', 7, 110);
      sfx.dragonWhoosh();
      return;
    }
    if (k.onGround || k.coyote > 0) {
      if (ap.toadstool > 0) {
        rt.state.toadChain = rt.state.toadWindow > 0 ? Math.min(3, rt.state.toadChain + 1) : 1;
        rt.state.toadWindow = 0;
        k.vy = [-595, -665, -740][rt.state.toadChain - 1];
        k.onGround = false; k.coyote = 0; k.sx = 0.74; k.sy = 1.32;
        sfx.toadBoing(rt.state.toadChain);
        spawnParticles(k.x + k.w / 2, k.y + k.h, '#fca5a5', 14, 165);
        rt.state.vfxRings.push({ x: k.x + k.w / 2, y: k.y + k.h - 2, r: 8, maxR: 40 + rt.state.toadChain * 12, color: '#fca5a5', life: 0.34, maxLife: 0.34 });
        addFloatText(k.x + k.w / 2, k.y - 12, rt.state.toadChain >= 2 ? `🍄 SUPER HOP x${rt.state.toadChain}!` : '🍄 BOING!', '#fecaca');
      } else {
        const capyBoost = ap.capy > 0;
        k.vy = capyBoost ? -657 : (ap.stag > 0 ? -595 : (ap.golem > 0 ? -540 : -565));
        k.onGround = false; k.coyote = 0;
        k.sx = 0.82; k.sy = capyBoost ? 1.30 : 1.24;
        if (capyBoost) {
          sfx.capySqueak();
          spawnParticles(k.x + k.w / 2, k.y + k.h, '#e7d3b0', 11, 135);
        } else if (ap.stag > 0) {
          sfx.stagLeap();
          spawnParticles(k.x + k.w / 2, k.y + k.h, '#bae6fd', 10, 135);
        } else {
          sfx.jump();
          spawnParticles(k.x + k.w / 2, k.y + k.h, '#faf4e8', 6, 95);
        }
      }
    } else if (ap.stag > 0 && k.airJumps > 0) {
      k.vy = -535; k.airJumps--;
      k.sx = 0.82; k.sy = 1.24;
      rt.state.tempClouds.push({ x: Math.round(k.x + k.w / 2 - 48), y: Math.round(k.y + k.h + 2), w: 96, h: 18, life: 4.5, maxLife: 4.5, type: 'tempCloud' });
      sfx.stagLeap();
      spawnParticles(k.x + k.w / 2, k.y + k.h, '#7dd3fc', 16, 150);
      rt.state.vfxRings.push({ x: k.x + k.w / 2, y: k.y + k.h, r: 10, maxR: 54, color: '#7dd3fc', life: 0.38, maxLife: 0.38 });
      addFloatText(k.x + k.w / 2, k.y - 10, '🦌 SKY STEP!', '#bae6fd');
    } else if ((ap.feather > 0 || ap.starlight > 0) && k.airJumps > 0) {
      const isStar = ap.starlight > 0 && ap.feather <= 0;
      k.vy = isStar ? -480 : -545; k.airJumps--;
      k.sx = 0.8; k.sy = 1.26;
      if (isStar) sfx.starlightAura(); else sfx.jump();
      spawnParticles(k.x + k.w / 2, k.y + k.h, isStar ? '#c084fc' : '#fde047', 12, 130);
      rt.state.vfxRings.push({ x: k.x + k.w / 2, y: k.y + k.h - 2, r: 8, maxR: isStar ? 52 : 42, color: isStar ? '#c084fc' : '#fde047', life: 0.34, maxLife: 0.34 });
      addFloatText(k.x + k.w / 2, k.y - 10, isStar ? '✨ MOON HOP!' : '🪶 DOUBLE JUMP!', isStar ? '#f3e8ff' : '#fef08a');
    }
  }
  function triggerDash() {
    if (!rt.started || rt.modalOpen || rt.state.won) return;
    const k = rt.state.kai;
    if (k.dashCd <= 0) {
      k.dashTimer = 0.16; k.dashCd = 0.65;
      k.vx = k.facing * 540; k.vy = Math.min(k.vy, 0);
      k.sx = 1.26; k.sy = 0.8;
      sfx.dash();
      spawnParticles(k.x + k.w / 2, k.y + k.h / 2, '#38bdf8', 9, 140);
      k.hatLagVy = -110;
      rt.state.vfxRings.push({ x: k.x + k.w / 2, y: k.y + k.h / 2, r: 6, maxR: 38, color: '#38bdf8', life: 0.24, maxLife: 0.24 });
    }
  }


  rt.initWorld = initWorld;
  rt.getBloomPct = getBloomPct;
  rt.addScore = addScore;
  rt.recordBonk = recordBonk;
  rt.getMissingGateTasks = getMissingGateTasks;
  rt.startPetEvent = startPetEvent;
  rt.completePetEvent = completePetEvent;
  rt.startPowerRoulette = startPowerRoulette;
  rt.grantPowerUp = grantPowerUp;
  rt.spawnParticles = spawnParticles;
  rt.addFloatText = addFloatText;
  rt.getActivePlatforms = getActivePlatforms;
  rt.triggerJump = triggerJump;
  rt.triggerDash = triggerDash;
}
