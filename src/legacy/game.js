(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const rmMq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = !!(rmMq && rmMq.matches);
  if (rmMq && rmMq.addEventListener) rmMq.addEventListener('change', e => { reducedMotion = e.matches; });

  // --- Load All 32 Canonical Sprites, PyStudio Tiles & 16-Bit Panoramas ---
  const loadImg = p => { const i = new Image(); i.src = p; return i; };
  const kaiImg         = loadImg("assets/img_00.webp");
  const puffImg        = loadImg("assets/img_01.webp");
  const propsImg       = loadImg("assets/img_02.webp");
  const stringImg      = loadImg("assets/img_03.webp");

  const bgImgs = {
    0:  loadImg("assets/img_04.webp"),
    1:  loadImg("assets/img_05.webp"),
    2:  loadImg("assets/img_06.webp"),
    3:  loadImg("assets/img_07.webp"),
    4:  loadImg("assets/img_08.webp"),
    5:  loadImg("assets/img_09.webp"),
    6:  loadImg("assets/img_10.webp"),
    7:  loadImg("assets/img_11.webp"),
    8:  loadImg("assets/img_12.webp"),
    9:  loadImg("assets/img_13.webp"),
    10: loadImg("assets/img_14.webp")
  };

  const npcSprites = {
    baker:      loadImg("assets/img_15.webp"),
    girl:       loadImg("assets/img_16.webp"),
    looma:      loadImg("assets/img_17.webp"),
    blacksmith: loadImg("assets/img_18.webp"),
    spirit:     loadImg("assets/img_19.webp"),
    bugking:    loadImg("assets/img_20.webp"),
    mantis:     loadImg("assets/img_21.webp"),
    crystal:    loadImg("assets/img_22.webp"),
    pastry:     loadImg("assets/img_23.webp"),
    guardian:   loadImg("assets/img_24.webp"),
    lantern:    loadImg("assets/img_25.webp"),
    artisan:    loadImg("assets/img_26.webp"),
    caravan:    loadImg("assets/img_27.webp")
  };

  const tileGrassW1    = loadImg("assets/img_28.webp");
  const tileMossW2     = loadImg("assets/img_29.webp");
  const tileStoneBrick = loadImg("assets/img_30.webp");
  const tileCitadel    = loadImg("assets/img_31.webp");
  const tileWoodPlank  = loadImg("assets/img_32.webp");
  const tileFloatIsl   = loadImg("assets/img_33.webp");

  const propStall      = loadImg("assets/img_34.webp");
  const propForge      = loadImg("assets/img_35.webp");
  const propCrystal    = loadImg("assets/img_36.webp");
  const propTreeW1     = loadImg("assets/img_37.webp");
  const propTreeW2     = loadImg("assets/img_38.webp");
  const propFlagCp     = loadImg("assets/img_39.webp");
  const propFlagGoal   = loadImg("assets/img_40.webp");
  const propSpring     = loadImg("assets/img_41.webp");
  const propChestClosed= loadImg("assets/img_42.webp");
  const propChestOpen  = loadImg("assets/img_43.webp");
  const hatsImg        = loadImg("assets/img_44.webp");
  // v8.5 Bespoke 16-Bit Transparent WebP Atlases (Sky Platforms, Climbables, Trickster Props)
  const skyPlatsImg       = loadImg("assets/img_45.webp");
  const climbablesImg     = loadImg("assets/img_46.webp");
  const tricksterPropsImg = loadImg("assets/img_47.webp");
  const SKY_PLAT_RECTS = [
    { sx: 25,  sy: 96,  sw: 206, sh: 86 }, // 0: wooden plank bridge w/ sprout
    { sx: 281, sy: 102, sw: 206, sh: 85 }, // 1: mossy vine log
    { sx: 25,  sy: 350, sw: 206, sh: 78 }, // 2: steampunk brass gear platform
    { sx: 281, sy: 350, sw: 206, sh: 69 }  // 3: icy crystal platform
  ];
  const CLIMB_RECTS = [
    { sx: 81,  sy: 31,  sw: 94,  sh: 199 }, // 0: wooden rope ladder
    { sx: 351, sy: 21,  sw: 64,  sh: 219 }, // 1: flowering green vine
    { sx: 111, sy: 281, sw: 34,  sh: 206 }, // 2: bronze/iron chain w/ top ring
    { sx: 341, sy: 283, sw: 85,  sh: 205 }  // 3: glowing ice crystal ladder
  ];
  const extrasImg = loadImg('assets/img_48.webp');
  const EXTRA_RECTS = {
    rope:         { sx: 112, sy: 24,  sw: 32,  sh: 210 },
    thermal:      { sx: 331, sy: 26,  sw: 101, sh: 208 },
    springSquash: { sx: 52,  sy: 342, sw: 152, sh: 112 },
    skyDragon:    { sx: 274, sy: 304, sw: 212, sh: 154 }
  };
  const doughImg = loadImg('assets/img_49.webp');
  const DOUGH_RECTS = {
    idle:   { sx: 32,  sy: 102, sw: 183, sh: 129 },
    bounce: { sx: 274, sy: 78,  sw: 216, sh: 153 }
  };
  const dragonBoatImg = loadImg('assets/img_50.webp');
  const BGM_TRACK_URI = 'assets/audio/Jump_to_the_Cloud_Kingdom.mp3';
  const plats85Img = loadImg('assets/img_51.webp');
  const PLATS85_RECTS = {
    conveyor:   { sx: 25,  sy: 102, sw: 206, sh: 69 },
    phaseBlue:  { sx: 281, sy: 100, sw: 206, sh: 64 },
    phaseAmber: { sx: 25,  sy: 356, sw: 206, sh: 64 },
    plate:      { sx: 281, sy: 356, sw: 206, sh: 69 }
  };
  const props85Img = loadImg('assets/img_52.webp');
  const PROPS85_RECTS = {
    dragonBoat: { sx: 14,  sy: 51,  sw: 230, sh: 169 },
    zipline:    { sx: 321, sy: 28,  sw: 125, sh: 202 },
    prism:      { sx: 30,  sy: 287, sw: 196, sh: 195 },
    bell:       { sx: 305, sy: 293, sw: 158, sh: 188 }
  };
  const power86Img = loadImg('assets/img_53.webp');
  const POWER86_RECTS = {
    ember:     { sx: 19,  sy: 14,  sw: 218, sh: 228 },
    capy:      { sx: 277, sy: 14,  sw: 213, sh: 228 },
    pet:       { sx: 18,  sy: 287, sw: 220, sh: 193 },
    starlight: { sx: 274, sy: 272, sw: 220, sh: 224 }
  };
  const power90Img = loadImg('assets/img_54.webp');
  const POWER90_RECTS = {
    golem:     { sx: 28,  sy: 14,  sw: 199, sh: 228 },
    toadstool: { sx: 288, sy: 14,  sw: 192, sh: 228 },
    stag:      { sx: 29,  sy: 270, sw: 198, sh: 228 },
    owl:       { sx: 272, sy: 291, sw: 224, sh: 186 }
  };
  // v9.1 High-FPS 16-Frame Character, Pup, Mount & Otter Atlases (768x768 RGBA, 4x4 of 192x192)
  const kaiIdleImg       = loadImg('assets/img_55.webp');
  const kaiWalkImg       = loadImg('assets/img_56.webp');
  const kaiSprintImg     = loadImg('assets/img_57.webp');
  const kaiJumpImg       = loadImg('assets/img_58.webp');
  const kaiReactImg      = loadImg('assets/img_59.webp');
  const pupChibiImg      = loadImg('assets/img_60.webp');
  const mountsAnimImg    = loadImg('assets/img_61.webp');
  const capyOtterAnimImg = loadImg('assets/img_62.webp');
  const KAI_IDLE_FRAMES  = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15];
  const KAI_CHEER_FRAMES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const KAI_BONK_FRAMES  = [10, 11, 12, 13, 14, 15];
  const KAI_CLIMB_FRAMES = [2, 3, 6, 7];
  const KAI_LAND_FRAMES  = [12, 14, 15];
  const PUP_RUN_FRAMES   = [0, 1, 2, 3, 6, 7];
  const PUP_IDLE_FRAMES  = [8, 8, 9, 10, 11, 8, 12, 15];
  const PUP_WIN_FRAMES   = [12, 13, 14, 15, 1, 2];
  const EMBER_FLY_FRAMES = [12, 13, 14, 15, 14, 13];
  const CAPY_RUN_FRAMES  = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const OTTER_SWIM_FRAMES = [10, 11, 12, 13, 14, 15, 14, 13, 12, 11];
  const damp = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
  function drawCell4x4(img, idx, dx, dy, dw, dh) {
    if (!img || !img.complete || img.naturalWidth === 0) return false;
    const cw = img.naturalWidth / 4, ch = img.naturalHeight / 4;
    const col = idx % 4, row = Math.floor(idx / 4);
    ctx.drawImage(img, col * cw, row * ch, cw, ch, dx, dy, dw, dh);
    return true;
  }
  function getPowerSprite(kind) {
    if (POWER86_RECTS[kind]) return { img: power86Img, rect: POWER86_RECTS[kind] };
    if (POWER90_RECTS[kind]) return { img: power90Img, rect: POWER90_RECTS[kind] };
    return null;
  }
  const SURPRISE_CYCLE = ['ember', 'capy', 'golem', 'toadstool', 'stag', 'pet', 'owl', 'starlight'];
  const SURPRISE_META = {
    ember:     { name: 'Ember Flight',        pill: '🐉 Ember Flight',     short: 'EMBER',      col: '#fb923c', emo: '🐉', dur: 10, isMount: true,  controls: 'Hold ▲ / JUMP + ◀ ▶',  tip: 'Fly freely through the sky! Safe 1.5s Feather-Glide when time ends.' },
    capy:      { name: 'Turbo Capybara',      pill: '🦫 Turbo Capybara',   short: 'CAPYBARA',   col: '#84cc16', emo: '🦫', dur: 12, isMount: true,  controls: 'Run ◀ ▶ + JUMP',        tip: '1.45× turbo speed & 1.35× super jumps across wide gaps!' },
    golem:     { name: 'Moss Golem Stomp',    pill: '🪨 Moss Golem',       short: 'GOLEM',      col: '#34d399', emo: '🪨', dur: 12, isMount: true,  controls: 'Jump & Land to Stomp',  tip: 'Wind & crumble-cloud proof! Stomp for +2 coins & flip switches.' },
    toadstool: { name: 'Bouncy Toadstool',    pill: '🍄 Bouncy Toadstool', short: 'TOADSTOOL',  col: '#f87171', emo: '🍄', dur: 12, isMount: true,  controls: 'Hold JUMP on landing',  tip: 'Chain hops go higher (x1→x2→x3) & cheer nearby Static Puffs!' },
    stag:      { name: 'Cloud Stag Leaper',   pill: '🦌 Cloud Stag',       short: 'CLOUD STAG', col: '#38bdf8', emo: '🦌', dur: 12, isMount: true,  controls: 'Press JUMP mid-air 3×', tip: 'Spawns glowing Sky-Cloud Steps under your hooves to reach sky vaults!' },
    pet:       { name: 'Zippy Collector Pet', pill: '⭐ Zippy Pet',        short: 'ZIPPY PET',  col: '#facc15', emo: '⭐', dur: 15, isMount: false, controls: 'Automatic (240px)',     tip: 'Orbits Kai and zips out to scoop nearby coins, orbs, stars & relics!' },
    owl:       { name: 'Prism Owl Scout',     pill: '🦉 Prism Owl',        short: 'PRISM OWL',  col: '#e879f9', emo: '🦉', dur: 15, isMount: false, controls: 'Automatic Scout',       tip: 'Reveals hidden traps, spawns 6 Rainbow Coins & doubles coin score!' },
    starlight: { name: 'Starlight Wildcard',  pill: '✨ Starlight',        short: 'STARLIGHT',  col: '#c084fc', emo: '✨', dur: 10, isMount: false, controls: 'Moon-Hop + Magnet',     tip: 'Low-gravity jumps, 240px coin magnet & super-boings off dough & springs!' }
  };
  let powerDeck = [];
  let lastRolledPower = null;
  function drawNextPower() {
    if (powerDeck.length === 0) {
      powerDeck = [...SURPRISE_CYCLE];
      for (let i = powerDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [powerDeck[i], powerDeck[j]] = [powerDeck[j], powerDeck[i]];
      }
      if (powerDeck.length > 1 && powerDeck[powerDeck.length - 1] === lastRolledPower) {
        [powerDeck[0], powerDeck[powerDeck.length - 1]] = [powerDeck[powerDeck.length - 1], powerDeck[0]];
      }
    }
    const next = powerDeck.pop();
    lastRolledPower = next;
    return next;
  }
  function getPowerDuration(kind) {
    const base = (SURPRISE_META[kind] && SURPRISE_META[kind].dur) || 12;
    return worldIdx === 0 ? Math.round(base * 1.6) : base;
  }
  const TRICK_RECTS = {
    spring: { sx: 73,  sy: 66,  sw: 110, sh: 150 }, // 0: cheeky purple spring
    flag:   { sx: 320, sy: 52,  sw: 139, sh: 164 }, // 1: fake decoy purple flag
    cloud:  { sx: 30,  sy: 322, sw: 196, sh: 126 }, // 2: crumble cloud
    bonk:   { sx: 311, sy: 308, sw: 146, sh: 154 }  // 3: purple-gold ! bonk block
  };
  function drawSkyPlatformSprite(p) {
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
  function drawCrumbleCloudSprite(cc) {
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
    const jx = (cc.triggered && !reducedMotion) ? Math.sin(state.time * 55) * 3.5 : 0;
    const bob = (!cc.triggered && !reducedMotion) ? Math.sin(state.time * 3.2 + cc.x * 0.02) * 1.6 : 0;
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
  function drawCheekySpringSprite(sp, baseYOffset, drawW) {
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
  function drawClimbableSprite(cl) {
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
    ctx.rect(cl.x - 18, cl.topY - 6, cl.w + 36, h + 10);
    ctx.clip();
    const targetW = isThermal ? Math.max(cl.w + 18, 52) : (isRope ? 22 : (cIdx === 2 ? 26 : (cIdx === 1 ? 38 : 34)));
    const tileH = Math.max(36, Math.round(targetW * (cr.sh / cr.sw)));
    const drawX = Math.round(cl.x + (cl.w - targetW) / 2);
    ctx.shadowColor = isThermal ? 'rgba(56, 189, 248, 0.5)' : 'rgba(15, 23, 42, 0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    const scrollOff = (isThermal && !reducedMotion) ? -((state.time * 95) % tileH) : 0;
    for (let y = cl.topY + scrollOff - tileH; y < cl.botY + 8; y += tileH - 3) {
      ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, drawX, y, targetW, tileH);
    }
    ctx.restore();
  }

  function drawPropCell(r, c, x, y, w, h) {
    if (!propsImg.complete || propsImg.naturalWidth === 0) return;
    const cw = propsImg.naturalWidth / 4;
    const ch = propsImg.naturalHeight / 4;
    ctx.drawImage(propsImg, c * cw, r * ch, cw, ch, x, y, w, h);
  }

  // --- Procedural Web Audio API SFX + Dedicated Fun 16-Bit Adventure / Cloud-Dragon BGM Engine (v8.5) ---
  let audioCtx = null, muted = false, bgmEnabled = true;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended' && !muted) audioCtx.resume().catch(() => {});
    if (bgm && !bgm.timer && bgmEnabled && !muted && started) bgm.start();
  }
  function playTone(f1, f2, dur, type = 'triangle', vol = 0.12, delay = 0) {
    if (muted || !audioCtx) return;
    try {
      const now = audioCtx.currentTime + delay;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.setValueAtTime(Math.max(40, f1), now);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(40, f2), now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now); o.stop(now + dur + 0.01);
    } catch (e) {}
  }
  function playNoiseWhoosh(dur = 0.28, vol = 0.09, startFreq = 600, endFreq = 1900) {
    if (muted || !audioCtx) return;
    try {
      const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
      const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const filt = audioCtx.createBiquadFilter();
      filt.type = 'bandpass'; filt.Q.value = 1.8;
      const now = audioCtx.currentTime;
      filt.frequency.setValueAtTime(startFreq, now);
      filt.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(filt); filt.connect(g); g.connect(audioCtx.destination);
      src.start(now);
    } catch (e) {}
  }
  const WORLD_STINGERS = [
    [523, 659, 784, 1046],  // W1 Village (C major folk)
    [587, 740, 880, 1175],  // W2 Loom (D major harp)
    [440, 523, 659, 880],   // W3 Forge (A minor anvil)
    [698, 880, 988, 1397],  // W4 Grove (F Lydian celesta)
    [784, 988, 1175, 1568], // W5 Crystal (G sparkling fifths)
    [466, 587, 698, 932],   // W6 Bakery (Bb cheerful polka)
    [523, 659, 784, 988],   // W7 Bridges (C maj7 aqueduct)
    [659, 784, 988, 1318],  // W8 Tower (E soaring chimes)
    [587, 698, 880, 1175],  // W9 Windmills (D breezy Dorian)
    [622, 784, 932, 1245],  // W10 Depot (Eb adventure)
    [659, 831, 988, 1318]   // W11 Bug King (E major royal fanfare)
  ];
  const sfx = {
    jump:   () => playTone(320, 640, 0.13, 'triangle', 0.12),
    bounce: (combo = 1) => {
      const mul = Math.min(1.6, 1 + (combo - 1) * 0.16);
      playTone(280 * mul, 840 * mul, 0.18, 'sine', 0.15);
      playTone(660 * mul, 1080 * mul, 0.12, 'triangle', 0.1, 0.045);
    },
    doughBoing: () => {
      playTone(170, 540, 0.22, 'sine', 0.17);
      playTone(340, 760, 0.16, 'triangle', 0.11, 0.04);
      playTone(680, 920, 0.1, 'sine', 0.07, 0.09);
    },
    spring: () => { playTone(220, 960, 0.22, 'sine', 0.16); },
    bop:    () => { playTone(520, 880, 0.09, 'square', 0.07); playTone(880, 1200, 0.1, 'triangle', 0.09, 0.05); },
    coin:   () => playTone(880, 1320, 0.09, 'sine', 0.1),
    chest:  () => [523, 659, 784, 1046].forEach((f, i) => playTone(f, f * 1.1, 0.14, 'triangle', 0.12, i * 0.055)),
    orb:    () => [523, 659, 784, 1046].forEach((f, i) => playTone(f, f * 1.04, 0.15, 'triangle', 0.12, i * 0.06)),
    star:   () => [659, 880, 1318].forEach((f, i) => playTone(f, f, 0.15, 'sine', 0.11, i * 0.075)),
    dash:   () => playTone(460, 210, 0.1, 'sawtooth', 0.06),
    wobble: () => playTone(260, 150, 0.18, 'sawtooth', 0.08),
    stack:  i => playTone(440 + i * 110, 560 + i * 110, 0.14, 'triangle', 0.13),
    save:   () => { playTone(587, 880, 0.1, 'sine', 0.1); playTone(880, 1174, 0.14, 'triangle', 0.11, 0.08); },
    win:    () => [523, 659, 784, 1046, 1318].forEach((f, i) => playTone(f, f, 0.2, 'triangle', 0.14, i * 0.085)),
    worldStinger: idx => {
      const notes = WORLD_STINGERS[idx % WORLD_STINGERS.length];
      notes.forEach((f, i) => playTone(f, f * 1.02, 0.18, i === 3 ? 'sine' : 'triangle', 0.09, i * 0.07));
    },
    dragonMount: () => {
      playNoiseWhoosh(0.32, 0.08, 420, 1600);
      [523, 659, 784, 1046, 1318].forEach((f, i) => playTone(f, f * 1.03, 0.16, 'triangle', 0.11, i * 0.05));
    },
    dragonWhoosh: () => {
      playNoiseWhoosh(0.26, 0.1, 700, 2400);
      playTone(784, 1175, 0.14, 'sine', 0.08);
    },
    dragonLand: () => {
      [784, 988, 1318].forEach((f, i) => playTone(f, f, 0.16, 'triangle', 0.1, i * 0.06));
    },
    zipLatch: () => {
      playTone(620, 980, 0.08, 'square', 0.06);
      playNoiseWhoosh(0.16, 0.05, 1100, 2200);
    },
    zipTick: () => playTone(1150, 1450, 0.035, 'triangle', 0.035),
    flagPrank: num => {
      if (num === 1) {
        playTone(380, 820, 0.16, 'triangle', 0.13);
        playTone(820, 560, 0.12, 'sine', 0.1, 0.12);
      } else if (num === 2) {
        playTone(460, 960, 0.13, 'triangle', 0.13);
        playTone(620, 1180, 0.14, 'sine', 0.12, 0.1);
      } else {
        [523, 740, 988, 1397].forEach((f, i) => playTone(f, f * 1.12, 0.11, 'square', 0.075, i * 0.055));
      }
    },
    boatRide: () => {
      playTone(110, 62, 0.22, 'sine', 0.19);
      playNoiseWhoosh(0.24, 0.08, 900, 2600);
      [523, 659, 784, 1046].forEach((f, i) => playTone(f, f * 1.03, 0.15, 'triangle', 0.1, i * 0.055));
    },
    boatSplash: () => {
      playTone(128, 72, 0.16, 'sine', 0.15);
      playNoiseWhoosh(0.22, 0.1, 1200, 3200);
    },
    rouletteTick: () => playTone(760, 920, 0.04, 'square', 0.04),
    rouletteWin:  () => [523, 659, 784, 1046].forEach((f, i) => playTone(f, f * 1.04, 0.14, 'triangle', 0.11, i * 0.05)),
    emberTakeoff: () => {
      playNoiseWhoosh(0.28, 0.09, 520, 1900);
      [440, 554, 659, 880].forEach((f, i) => playTone(f, f * 1.05, 0.16, 'triangle', 0.11, i * 0.045));
    },
    featherGlide: () => [784, 659, 587].forEach((f, i) => playTone(f, f * 0.96, 0.15, 'sine', 0.08, i * 0.06)),
    capySqueak:   () => {
      playTone(860, 1280, 0.075, 'sine', 0.10);
      playTone(1040, 1460, 0.065, 'triangle', 0.07, 0.065);
    },
    petZip:       () => {
      playTone(988, 1480, 0.08, 'sine', 0.07);
      playTone(1318, 1760, 0.07, 'triangle', 0.05, 0.04);
    },
    starlightAura: () => [587, 740, 880, 1175].forEach((f, i) => playTone(f, f * 1.03, 0.18, 'sine', 0.09, i * 0.05)),
    golemStomp: () => {
      playTone(145, 58, 0.24, 'triangle', 0.18);
      playNoiseWhoosh(0.18, 0.08, 300, 900);
    },
    toadBoing: (n = 1) => {
      const m = 1 + (n - 1) * 0.16;
      playTone(210 * m, 640 * m, 0.20, 'sine', 0.15);
      playTone(420 * m, 880 * m, 0.12, 'triangle', 0.09, 0.04);
    },
    stagLeap: () => {
      playNoiseWhoosh(0.20, 0.07, 700, 2200);
      [659, 880, 1175].forEach((f, i) => playTone(f, f * 1.04, 0.14, 'sine', 0.09, i * 0.04));
    },
    owlHoot: () => {
      playTone(740, 620, 0.12, 'sine', 0.09);
      playTone(880, 1175, 0.16, 'triangle', 0.08, 0.09);
    },
    ringChime: () => [784, 988, 1318, 1568].forEach((f, i) => playTone(f, f * 1.02, 0.12, 'sine', 0.09, i * 0.035)),
    petEventStart: () => [523, 659, 784, 1046, 1318].forEach((f, i) => playTone(f, f * 1.02, 0.15, 'triangle', 0.11, i * 0.05)),
    petEventWin: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => playTone(f, f * 1.04, 0.18, 'triangle', 0.12, i * 0.055))
  };

  // v8.6 Hybrid Studio MP3 Soundtrack ("Jump to the Cloud Kingdom") + Tempo Lift + Modal Ducking + Offline Chiptune Fallback
  const bgm = (() => {
    const ADV_LEAD   = [72, 0, 76, 79, 84, 0, 79, 76, 74, 0, 79, 74, 76, 72, 69, 0];
    const ADV_BASS   = [48, 0, 55, 0, 48, 0, 55, 0, 50, 0, 55, 0, 52, 0, 48, 55];
    const DRAG_LEAD  = [76, 79, 84, 88, 91, 88, 84, 79, 81, 84, 88, 93, 91, 88, 84, 79];
    const DRAG_BASS  = [52, 59, 64, 59, 55, 62, 67, 62, 57, 64, 69, 64, 55, 62, 67, 71];
    const CHASE_LEAD = [79, 81, 83, 84, 0, 86, 84, 81, 79, 83, 86, 88, 0, 86, 84, 79];
    const CHASE_BASS = [55, 62, 55, 62, 57, 64, 57, 64, 55, 62, 59, 67, 60, 67, 55, 62];
    const WORLD_SHIFT = [0, 2, -3, 5, 7, -2, 0, 4, 2, 3, 4];
    const midiToHz = m => 440 * Math.pow(2, (m - 69) / 12);

    let trackEl = null;
    let useFallback = false;
    try {
      trackEl = new Audio(BGM_TRACK_URI);
      trackEl.loop = true;
      trackEl.preload = 'auto';
      trackEl.volume = 0.36;
      if ('preservesPitch' in trackEl) trackEl.preservesPitch = true;
      trackEl.addEventListener('error', () => { useFallback = true; });
    } catch (_) {
      useFallback = true;
    }

    let step = 0, timer = null, mode = 'pause', lastInterval = 185, active = false;

    function getDesiredMode() {
      if (!started || !state || state.won) return 'pause';
      if (modalOpen) return 'duck';
      const ap = state.activePower || {};
      if ((state.kai && (state.kai.onMount || state.kai.onBoat)) || ap.ember > 0 || ap.capy > 0 || ap.golem > 0 || ap.toadstool > 0 || ap.stag > 0 || (state.petEvent && state.petEvent.active && !state.petEvent.done)) return 'ride';
      if (state.flagPrank && state.flagPrank.dodgesDone > 0 && state.flagPrank.runsLeft > 0) return 'chase';
      return 'adventure';
    }

    function syncTrack() {
      const m = getDesiredMode();
      mode = m;
      const shouldPlay = active && !muted && bgmEnabled && !document.hidden && m !== 'pause';
      if (trackEl && !useFallback) {
        const targetRate = m === 'ride' ? 1.08 : (m === 'chase' ? 1.12 : 1.0);
        const targetVol  = m === 'duck' ? 0.14 : (m === 'ride' ? 0.42 : (m === 'chase' ? 0.40 : 0.36));
        if (Math.abs(trackEl.playbackRate - targetRate) > 0.005) {
          try { trackEl.playbackRate = targetRate; } catch (_) {}
        }
        if (Math.abs(trackEl.volume - targetVol) > 0.005) trackEl.volume = targetVol;
        if (shouldPlay) {
          if (trackEl.paused) {
            const p = trackEl.play();
            if (p && typeof p.catch === 'function') {
              p.catch(err => {
                if (err && err.name !== 'NotAllowedError') useFallback = true;
              });
            }
          }
        } else if (!trackEl.paused) {
          trackEl.pause();
        }
        return;
      }
      // Offline Web Audio chiptune fallback (only if MP3 asset fails to load)
      if (!shouldPlay || m === 'duck' || !audioCtx || audioCtx.state !== 'running') return;
      const desiredInterval = m === 'ride' ? 140 : (m === 'chase' ? 148 : 185);
      if (desiredInterval !== lastInterval) {
        lastInterval = desiredInterval;
        clearInterval(timer);
        timer = setInterval(syncTrack, desiredInterval);
      }
      const shift = m === 'adventure' ? (WORLD_SHIFT[worldIdx % WORLD_SHIFT.length] || 0) : 0;
      const leadArr = m === 'ride' ? DRAG_LEAD : (m === 'chase' ? CHASE_LEAD : ADV_LEAD);
      const bassArr = m === 'ride' ? DRAG_BASS : (m === 'chase' ? CHASE_BASS : ADV_BASS);
      const ln = leadArr[step % 16];
      const bn = bassArr[step % 16];
      const dur = (desiredInterval / 1000) * 0.82;
      if (ln > 0) {
        playTone(midiToHz(ln + shift), midiToHz(ln + shift), dur, m === 'ride' ? 'triangle' : 'square', m === 'ride' ? 0.055 : 0.028);
        if (m === 'ride' && step % 2 === 0) playTone(midiToHz(ln + 12), midiToHz(ln + 12), dur * 0.7, 'sine', 0.026);
      }
      if (bn > 0) playTone(midiToHz(bn + shift), midiToHz(bn + shift), dur * 0.9, 'triangle', 0.048);
      step = (step + 1) % 16;
    }

    return {
      get timer() { return timer; },
      get mode() { return mode; },
      get hasStudioTrack() { return !!trackEl && !useFallback; },
      get playing() { return !!(trackEl && !useFallback && !trackEl.paused); },
      get volume() { return trackEl ? trackEl.volume : 0; },
      get playbackRate() { return trackEl ? trackEl.playbackRate : 1; },
      get duration() { return (trackEl && isFinite(trackEl.duration)) ? trackEl.duration : 0; },
      start() {
        active = true;
        if (!timer) {
          step = 0; lastInterval = 185;
          timer = setInterval(syncTrack, 185);
        }
        syncTrack();
      },
      stop() {
        active = false;
        if (trackEl) { try { trackEl.pause(); } catch (_) {} }
        if (timer) { clearInterval(timer); timer = null; }
        mode = 'pause';
      },
      sync: syncTrack
    };
  })();
  window.__HK_BGM = bgm;

  // --- Student Save & Persistence System ---
  const SAVE_KEY = 'hero_kai_pythonia_quest_save_v4';
  const HATS = ['None', "Barnaby's Baker Cap", 'Wizard Star Hat', 'Mantis Leaf Crown', 'Pythonia Rune Crown'];
  const HAT_SHORT = ['None', 'Baker', 'Wizard', 'Leaf', 'Crown'];
  // Per-hat calibrated 16-bit sprite anchor offsets relative to Kai's foot origin (0,0)
  const HAT_SPECS = [
    null,
    { r: 0, c: 0, size: 44, dx:  0, dy: -82 }, // 1: Barnaby's Baker Cap
    { r: 0, c: 1, size: 52, dx: -1, dy: -87 }, // 2: Wizard Star Hat
    { r: 1, c: 0, size: 46, dx:  0, dy: -84, backSplit: 0.695 }, // 3: Mantis Leaf Crown (3D wrap-around circlet)
    { r: 1, c: 1, size: 40, dx:  0, dy: -79 }  // 4: Pythonia Rune Crown
  ];
  let studentSave = {
    v: 6,
    currentWorld: 0,
    completed: {},       // { worldId: true }
    bestStars: {},       // { worldId: 0..3 }
    bestScores: {},      // { worldId: number }
    bestTimes: {},       // { worldId: seconds }
    missionsDone: {},    // { worldId: true }
    petEventsDone: {},   // { worldId: true }
    totalCoins: 0,
    hatIdx: 0,
    pupName: 'String',
    syllabusMode: 'foundations',
    difficulty: 'story',
    tricksterDone: {},
    spicyDone: {},
    skyStars: {},
    bestBonks: {},
    savedAt: ''
  };

  function loadStudentSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          studentSave = { ...studentSave, ...parsed };
        studentSave.hatIdx = Math.max(0, Math.min(HATS.length - 1, Math.trunc(Number(studentSave.hatIdx)) || 0));
        }
      }
    } catch (e) {}
  }
  function persistStudentSave(silent = false) {
    studentSave.savedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(studentSave)); } catch (e) {}
    if (!silent) sfx.save();
  }
  function encodeSaveCode() {
    const compact = {
      w: studentSave.currentWorld,
      c: Object.keys(studentSave.completed).map(Number),
      s: studentSave.bestStars,
      sc: studentSave.bestScores,
      tm: studentSave.bestTimes,
      ms: Object.keys(studentSave.missionsDone).map(Number),
      g: studentSave.totalCoins,
      h: studentSave.hatIdx,
      p: studentSave.pupName,
      sy: studentSave.syllabusMode === 'full' ? 1 : 0,
      df: studentSave.difficulty || 'story',
      td: Object.keys(studentSave.tricksterDone || {}).map(Number),
      sd: Object.keys(studentSave.spicyDone || {}).map(Number),
      sk: Object.keys(studentSave.skyStars || {}).map(Number),
      bb: studentSave.bestBonks || {},
      pe: Object.keys(studentSave.petEventsDone || {}).map(Number)
    };
    return 'KAI2-' + btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
  }
  function decodeSaveCode(code) {
    const clean = (code || '').trim();
    if (!clean.startsWith('KAI1-') && !clean.startsWith('KAI2-')) return false;
    try {
      const obj = JSON.parse(decodeURIComponent(escape(atob(clean.slice(5)))));
      studentSave.currentWorld = Math.max(0, Math.min(WORLDS.length - 1, Number(obj.w) || 0));
      studentSave.completed = {};
      (obj.c || []).forEach(id => { studentSave.completed[id] = true; });
      studentSave.bestStars = obj.s || {};
      studentSave.bestScores = obj.sc || {};
      studentSave.bestTimes = obj.tm || {};
      studentSave.missionsDone = {};
      (obj.ms || []).forEach(id => { studentSave.missionsDone[id] = true; });
      studentSave.totalCoins = Number(obj.g) || 0;
      studentSave.hatIdx = Math.max(0, Math.min(HATS.length - 1, Math.trunc(Number(obj.h)) || 0));
      studentSave.pupName = (obj.p || 'String').slice(0, 12);
      studentSave.syllabusMode = obj.sy === 1 ? 'full' : 'foundations';
      studentSave.difficulty = (obj.df === 'trickster' || obj.df === 'spicy') ? obj.df : 'story';
      studentSave.tricksterDone = {};
      (obj.td || []).forEach(id => { studentSave.tricksterDone[id] = true; });
      studentSave.spicyDone = {};
      (obj.sd || []).forEach(id => { studentSave.spicyDone[id] = true; });
      studentSave.skyStars = {};
      (obj.sk || []).forEach(id => { studentSave.skyStars[id] = true; });
      studentSave.bestBonks = (obj.bb && typeof obj.bb === 'object') ? obj.bb : {};
      studentSave.petEventsDone = {};
      (obj.pe || []).forEach(id => { studentSave.petEventsDone[id] = true; });
      persistStudentSave(false);
      return true;
    } catch (e) { return false; }
  }

  // --- Full 11-Spell Campaign Catalog (for World Map UI) ---
  const CAMPAIGN_11 = [
    { ch: 1,  worldIdx: 0,  title: 'Silent Village',        spell: 'print()',           npc: 'Barnaby & Lily' },
    { ch: 2,  worldIdx: 1,  title: 'Loom Forest',           spell: 'print(a, b)',       npc: 'Grandma Looma' },
    { ch: 3,  worldIdx: 2,  title: 'Iron Outpost Forge',    spell: 'variables (=)',     npc: 'Blacksmith' },
    { ch: 4,  worldIdx: 3,  title: 'Whispering Grove',      spell: 'input()',           npc: 'Forest Spirit & Pup' },
    { ch: 5,  worldIdx: 4,  title: 'Glass Crystal Valley',  spell: 'int / float / bool',npc: 'Crystal Keeper' },
    { ch: 6,  worldIdx: 5,  title: 'Golden Bakery Market',  spell: '+  -  *  / math',   npc: 'Plant-Based Baker' },
    { ch: 7,  worldIdx: 6,  title: 'Twin-Bridge Crossroads',spell: 'if / else',         npc: 'Bridge Guardian' },
    { ch: 8,  worldIdx: 7,  title: 'Lantern Signal Tower',  spell: 'elif & ==',         npc: 'Lantern Keeper' },
    { ch: 9,  worldIdx: 8,  title: 'Clockwork Windmills',   spell: 'for loops',         npc: 'Windmill Artisan' },
    { ch: 10, worldIdx: 9,  title: 'Starlight Depot',       spell: 'while & lists',     npc: 'Caravan Guide' },
    { ch: 11, worldIdx: 10, title: 'Bug King Citadel',      spell: 'if + print()',    npc: 'Bug King & Mantis' }
  ];

  // --- 5 Playable Handcrafted Worlds ---
  const WORLDS = [
    // WORLD 1: SILENT VILLAGE (print())
    {
      id: 0, ch: 1, shortLabel: 'W1: Village', name: 'Silent Village',
      orbCell: [1, 2], orbIcon: '🎵', orbName: 'Voice Notes',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#fef3c7',
      worldW: 2660, misty: true, hasPup: false, signText: 'VILLAGE →',
      stalls: [
        { x: 28, y: 470, kind: 'stall', sign: 'BAKERY' },
        { x: 1700, y: 430, kind: 'stall', sign: 'WELL SQ.' }
      ],
      trees: [[525, 470], [910, 440], [1565, 470], [1985, 430]],
      npcs: [
        { name: 'Barnaby', x: 126, y: 470, role: 'baker', quietMsg: '...', happyMsg: 'Fresh plant-based buns! 🥐' },
        { name: 'Lily', x: 1768, y: 430, role: 'girl', quietMsg: 'Find 3 Voice Notes!', happyMsg: 'Yay! Our village can sing! 🎵' }
      ],
      shrine: {
        x: 1965, y: 386, badge: '🎵 SPELL 1 • PRINT()', title: 'Wake the Golden Bridge!',
        desc: 'Arrange the code blocks so Kai says "Hello!" and stacks the Golden Bridge!',
        chips: [{ text: 'print(', kind: 'fn' }, { text: '"Hello!"', kind: 'str' }, { text: ')', kind: 'fn' }, { text: '"Zzz"', kind: 'str' }],
        answer: ['print(', '"Hello!"', ')'],
        successToast: '☀️ print("Hello!") — Mist lifted & Golden Bridge stacked!'
      },
      bridgeBlocks: [
        { x: 2085, y: 410, w: 96, h: 28, label: 'print(' },
        { x: 2205, y: 372, w: 96, h: 28, label: '"Hello!"' },
        { x: 2325, y: 334, w: 96, h: 28, label: 'PASS ✓' }
      ],
      flag: { x: 2515, y: 252 },
      platforms: [
        { x: 0, y: 470, w: 620, h: 170, type: 'ground' },
        { x: 190, y: 408, w: 105, h: 26, type: 'brick' },
        { x: 335, y: 350, w: 124, h: 28, type: 'awning' },
        { x: 485, y: 270, w: 135, h: 24, type: 'floating' },
        { x: 690, y: 440, w: 300, h: 190, type: 'ground' },
        { x: 760, y: 345, w: 120, h: 28, type: 'awning' },
        { x: 1045, y: 390, w: 145, h: 24, type: 'floating' },
        { x: 1240, y: 470, w: 410, h: 170, type: 'ground' },
        { x: 1315, y: 398, w: 110, h: 26, type: 'brick' },
        { x: 1460, y: 325, w: 125, h: 28, type: 'awning' },
        { x: 1690, y: 430, w: 360, h: 190, type: 'ground' },
        { x: 2445, y: 334, w: 215, h: 270, type: 'ground' }
      ],
      bopBlocks: [
        { x: 225, y: 292, reward: 'coins', label: '?' },
        { x: 865, y: 326, reward: 'bun', label: 'py' },
        { x: 1355, y: 282, reward: 'coins', label: '?' },
        { x: 1835, y: 316, reward: 'bun', label: 'py' }
      ],
      springs: [],
      chests: [{ x: 540, y: 232 }],
      checkpoints: [{ x: 1275, y: 416 }],
      puffs: [
        { x: 430, y: 420, minX: 310, maxX: 580 },
        { x: 810, y: 390, minX: 705, maxX: 950 },
        { x: 1430, y: 420, minX: 1280, maxX: 1610 },
        { x: 1850, y: 380, minX: 1760, maxX: 1920 }
      ],
      orbs: [{ x: 552, y: 215 }, { x: 1118, y: 342 }, { x: 1522, y: 220 }],
      coins: [[218,374],[252,374],[375,308],[412,308],[730,395],[815,260],[1080,350],[1155,350],[1350,362],[1390,362],[1520,270],[1785,380],[1895,380],[2130,362],[2250,324]],
      stars: [{ x: 400, y: 190 }, { x: 1522, y: 145 }, { x: 2253, y: 275 }]
    },

    // WORLD 2: LOOM FOREST (print(a, b))
    {
      id: 1, ch: 2, shortLabel: 'W2: Loom', name: 'Loom Forest',
      orbCell: [1, 3], orbIcon: '🧵', orbName: 'Silk Spools',
      groundStyle: 'moss', skyTop: '#0d9488', skyBot: '#ccfbf1',
      worldW: 2740, misty: false, hasPup: true, signText: 'LOOM →',
      stalls: [{ x: 28, y: 470, kind: 'stall', sign: 'LOOMA' }],
      trees: [[445, 470], [1285, 450], [1780, 460]],
      npcs: [
        { name: 'Grandma Looma', x: 132, y: 470, role: 'looma', quietMsg: 'Weave words with a comma!', happyMsg: 'A warm rainbow tapestry! 🌈' }
      ],
      shrine: {
        x: 2010, y: 366, badge: '🧵 SPELL 2 • PRINT(A, B)', title: 'Weave the Rainbow Ribbon Bridge!',
        desc: 'Join "Hello" and "Pythonia!" with a green comma (,) to weave the ribbon bridge!',
        chips: [{ text: 'print(', kind: 'fn' }, { text: '"Hello"', kind: 'str' }, { text: ',', kind: 'op' }, { text: '"Pythonia!"', kind: 'str' }, { text: ')', kind: 'fn' }],
        answer: ['print(', '"Hello"', ',', '"Pythonia!"', ')'],
        successToast: '🌈 print("Hello", "Pythonia!") — Rainbow Ribbon Bridge woven!'
      },
      bridgeBlocks: [
        { x: 2135, y: 392, w: 102, h: 26, ribbon: true, label: '"Hello"' },
        { x: 2260, y: 356, w: 102, h: 26, ribbon: true, label: ', weave' },
        { x: 2385, y: 320, w: 102, h: 26, ribbon: true, label: '"Pythonia!"' }
      ],
      flag: { x: 2585, y: 240 },
      platforms: [
        { x: 0, y: 470, w: 510, h: 170, type: 'ground' },
        { x: 210, y: 405, w: 105, h: 26, type: 'brick' },
        { x: 350, y: 350, w: 122, h: 26, type: 'ribbon' },
        { x: 565, y: 410, w: 145, h: 26, type: 'ribbon' },
        { x: 775, y: 345, w: 145, h: 26, type: 'ribbon' },
        { x: 985, y: 450, w: 375, h: 180, type: 'ground' },
        { x: 1105, y: 355, w: 135, h: 26, type: 'ribbon' },
        { x: 1425, y: 392, w: 145, h: 26, type: 'ribbon' },
        { x: 1630, y: 460, w: 200, h: 170, type: 'ground' },
        { x: 1875, y: 410, w: 235, h: 210, type: 'ground' },
        { x: 2515, y: 320, w: 225, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 245, y: 289, reward: 'coins', label: '?' },
        { x: 1118, y: 336, reward: 'bun', label: 'py' },
        { x: 1705, y: 346, reward: 'coins', label: '?' }
      ],
      springs: [{ x: 1300, y: 410 }],
      chests: [{ x: 1665, y: 422 }],
      checkpoints: [{ x: 1030, y: 396 }],
      puffs: [
        { x: 350, y: 420, minX: 250, maxX: 470 },
        { x: 1170, y: 400, minX: 1030, maxX: 1265 },
        { x: 1700, y: 410, minX: 1645, maxX: 1795 },
        { x: 1930, y: 360, minX: 1885, maxX: 1985 }
      ],
      orbs: [{ x: 635, y: 270 }, { x: 1172, y: 240 }, { x: 1498, y: 270 }],
      coins: [[240,372],[275,372],[408,290],[610,335],[665,335],[845,270],[1080,410],[1215,410],[1470,320],[1530,320],[1730,412],[1930,360],[2180,342],[2305,306]],
      stars: [{ x: 845, y: 175 }, { x: 1172, y: 165 }, { x: 2310, y: 250 }]
    },

    // WORLD 3: IRON OUTPOST FORGE (variables =)
    {
      id: 2, ch: 3, shortLabel: 'W3: Forge', name: 'Iron Outpost Forge',
      orbCell: [1, 2], orbIcon: '⚙️', orbName: 'Forge Runes',
      groundStyle: 'grass', skyTop: '#0284c7', skyBot: '#fde68a',
      worldW: 2820, misty: false, hasPup: true, signText: 'FORGE →',
      stalls: [
        { x: 26, y: 470, kind: 'forge', sign: 'FORGE' },
        { x: 1210, y: 450, kind: 'forge', sign: 'ANVIL' }
      ],
      trees: [[485, 470], [1970, 420]],
      npcs: [
        { name: 'Blacksmith', x: 138, y: 470, role: 'blacksmith', quietMsg: 'Store values in a variable!', happyMsg: 'Fine variable craftsmanship! ⚙️' }
      ],
      shrine: {
        x: 2050, y: 376, badge: '⚙️ SPELL 3 • VARIABLES (=)', title: 'Forge a Variable Bridge!',
        desc: 'Store "gold" inside the variable metal using = to forge the bridge!',
        chips: [{ text: 'metal', kind: 'var' }, { text: '=', kind: 'op' }, { text: '"gold"', kind: 'str' }, { text: '123', kind: 'fn' }],
        answer: ['metal', '=', '"gold"'],
        successToast: '⚙️ metal = "gold" — Golden Forge Bridge forged!'
      },
      bridgeBlocks: [
        { x: 2180, y: 396, w: 98, h: 28, label: 'metal' },
        { x: 2305, y: 360, w: 98, h: 28, label: '= "gold"' },
        { x: 2430, y: 324, w: 98, h: 28, label: 'FORGED ✓' }
      ],
      flag: { x: 2645, y: 244 },
      platforms: [
        { x: 0, y: 470, w: 540, h: 170, type: 'ground' },
        { x: 195, y: 406, w: 108, h: 26, type: 'brick' },
        { x: 355, y: 345, w: 118, h: 26, type: 'wood' },
        { x: 590, y: 375, w: 116, h: 24, type: 'moving', ax: 590, bx: 790, ay: 375, by: 375, spd: 1.5 },
        { x: 960, y: 450, w: 390, h: 180, type: 'ground' },
        { x: 1060, y: 345, w: 120, h: 24, type: 'floating' },
        { x: 1410, y: 390, w: 116, h: 24, type: 'moving', ax: 1410, bx: 1580, ay: 390, by: 325, spd: 1.7 },
        { x: 1730, y: 420, w: 410, h: 200, type: 'ground' },
        { x: 1810, y: 335, w: 112, h: 26, type: 'brick' },
        { x: 2565, y: 324, w: 255, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 230, y: 290, reward: 'coins', label: '?' },
        { x: 1100, y: 230, reward: 'bun', label: 'py' },
        { x: 1848, y: 222, reward: 'coins', label: '?' }
      ],
      springs: [{ x: 455, y: 430 }, { x: 1295, y: 410 }],
      updrafts: [{ x: 895, y: 220, w: 68, h: 250, color: 'rgba(226,232,240,0.32)', label: '▲ STEAM' }, { x: 1705, y: 210, w: 68, h: 250, color: 'rgba(226,232,240,0.32)', label: '▲ STEAM' }],
      chests: [{ x: 1098, y: 307 }, { x: 1945, y: 382 }],
      checkpoints: [{ x: 1005, y: 396 }],
      puffs: [
        { x: 340, y: 420, minX: 250, maxX: 430 },
        { x: 1140, y: 400, minX: 1040, maxX: 1265 },
        { x: 1860, y: 370, minX: 1755, maxX: 1995 }
      ],
      orbs: [{ x: 745, y: 285 }, { x: 1120, y: 175 }, { x: 1560, y: 240 }],
      coins: [[228,370],[268,370],[400,305],[665,325],[735,325],[1045,405],[1240,405],[1485,310],[1845,295],[1885,295],[2225,350],[2350,314]],
      stars: [{ x: 455, y: 205 }, { x: 1320, y: 190 }, { x: 2475, y: 265 }]
    },

    // WORLD 4: WHISPERING FOREST GROVE (input() — Name Your Pup!)
    {
      id: 3, ch: 4, shortLabel: 'W4: Grove', name: 'Whispering Grove',
      orbCell: [1, 3], orbIcon: '🌿', orbName: 'Whisper Leaves',
      groundStyle: 'moss', skyTop: '#047857', skyBot: '#fef9c3',
      worldW: 2840, misty: false, hasPup: true, signText: 'GROVE →',
      stalls: [{ x: 1120, y: 450, kind: 'crystal', sign: 'GLADE' }],
      trees: [[35, 470], [495, 470], [1035, 450], [1890, 420]],
      npcs: [
        { name: 'Forest Spirit', x: 140, y: 470, role: 'spirit', quietMsg: 'Use input() to name your pup!', happyMsg: 'What a kind name for your friend! ✨' }
      ],
      shrine: {
        x: 2065, y: 376, badge: '🌿 SPELL 4 • INPUT()', title: 'Name Your Golden Pup!',
        desc: 'Type a friendly name above, then build pup = input() to call your pup across the glade!',
        isPetNaming: true,
        chips: [{ text: 'pup', kind: 'var' }, { text: '=', kind: 'op' }, { text: 'input()', kind: 'fn' }, { text: '0', kind: 'str' }],
        answer: ['pup', '=', 'input()'],
        successToast: '🐶 pup = input() — Your pup loves their new name!'
      },
      bridgeBlocks: [
        { x: 2195, y: 396, w: 98, h: 26, ribbon: true, label: 'pup =' },
        { x: 2320, y: 360, w: 98, h: 26, ribbon: true, label: 'input()' },
        { x: 2445, y: 324, w: 98, h: 26, ribbon: true, label: 'FRIEND ✓' }
      ],
      flag: { x: 2665, y: 244 },
      platforms: [
        { x: 0, y: 470, w: 540, h: 170, type: 'ground' },
        { x: 200, y: 405, w: 108, h: 26, type: 'wood' },
        { x: 350, y: 342, w: 124, h: 26, type: 'ribbon' },
        { x: 560, y: 385, w: 120, h: 24, type: 'moving', ax: 560, bx: 750, ay: 385, by: 315, spd: 1.6 },
        { x: 935, y: 450, w: 420, h: 180, type: 'ground' },
        { x: 1030, y: 340, w: 130, h: 24, type: 'floating' },
        { x: 1415, y: 385, w: 128, h: 26, type: 'ribbon' },
        { x: 1595, y: 335, w: 116, h: 24, type: 'moving', ax: 1595, bx: 1715, ay: 335, by: 335, spd: 1.8 },
        { x: 1835, y: 420, w: 320, h: 200, type: 'ground' },
        { x: 2585, y: 324, w: 255, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 235, y: 289, reward: 'coins', label: '?' },
        { x: 1220, y: 336, reward: 'bun', label: 'py' },
        { x: 1935, y: 306, reward: 'coins', label: '?' }
      ],
      springs: [{ x: 470, y: 430 }, { x: 1300, y: 410 }],
      plates: [{ x: 265, y: 460, bridge: { x: 560, y: 330, w: 140, h: 24, type: 'wood', label: 'PUP BRIDGE' } }],
      chests: [{ x: 1075, y: 302 }],
      checkpoints: [{ x: 980, y: 396 }],
      puffs: [
        { x: 350, y: 420, minX: 240, maxX: 445 },
        { x: 1140, y: 400, minX: 1035, maxX: 1270 },
        { x: 1920, y: 370, minX: 1855, maxX: 2020 }
      ],
      orbs: [{ x: 705, y: 245 }, { x: 1478, y: 285 }, { x: 1685, y: 240 }],
      coins: [[235,368],[275,368],[410,285],[640,305],[1065,405],[1245,405],[1460,335],[1505,335],[1655,285],[1940,375],[2240,348],[2365,312]],
      stars: [{ x: 470, y: 200 }, { x: 1300, y: 180 }, { x: 2490, y: 265 }]
    },

    // WORLD 5: GLASS CRYSTAL VALLEY (int / float / bool — Prism True/False Phase Blocks!)
    {
      id: 4, ch: 5, shortLabel: 'W5: Crystal', name: 'Glass Crystal Valley',
      twistHint: 'Bop Prism Switches to flip Blue (True) & Amber (False) ledges!',
      orbCell: [1, 2], orbIcon: '💎', orbName: 'Data Crystals',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#e0f2fe',
      worldW: 2740, misty: false, hasPup: true, signText: 'PRISM →',
      stalls: [{ x: 35, y: 470, kind: 'crystal', sign: 'PRISM' }, { x: 1620, y: 440, kind: 'crystal', sign: 'SHARD' }],
      trees: [[540, 470], [1160, 460], [1920, 450]],
      npcs: [{ name: 'Crystal Keeper', x: 132, y: 470, role: 'crystal', quietMsg: 'Hit Prism Switches: True / False!', happyMsg: 'Every crystal data type shines! 💎' }],
      shrine: {
        x: 2050, y: 406, badge: '💎 SPELL 5 • BOOL & INT', title: 'Align the Prism Bridge!',
        desc: 'Set the crystal power to True so the Prism Bridge glows solid!',
        chips: [{ text: 'prism =', kind: 'var' }, { text: 'True', kind: 'op' }, { text: 'False', kind: 'str' }, { text: '0', kind: 'str' }],
        answer: ['prism =', 'True'],
        successToast: '💎 prism = True — Crystal Prism Bridge locked!'
      },
      bridgeBlocks: [
        { x: 2170, y: 416, w: 98, h: 28, label: 'int' },
        { x: 2284, y: 382, w: 102, h: 28, label: 'float' },
        { x: 2402, y: 348, w: 100, h: 28, label: 'True!' }
      ],
      flag: { x: 2560, y: 274 },
      platforms: [
        { x: 0, y: 470, w: 460, h: 120, type: 'ground' },
        { x: 510, y: 410, w: 120, h: 26, type: 'phase', phase: 'blue' },
        { x: 670, y: 345, w: 120, h: 26, type: 'phase', phase: 'amber' },
        { x: 830, y: 455, w: 280, h: 135, type: 'ground' },
        { x: 1145, y: 385, w: 120, h: 26, type: 'phase', phase: 'blue' },
        { x: 1305, y: 315, w: 120, h: 26, type: 'phase', phase: 'amber' },
        { x: 1465, y: 440, w: 320, h: 150, type: 'ground' },
        { x: 1820, y: 380, w: 120, h: 26, type: 'phase', phase: 'blue' },
        { x: 1965, y: 450, w: 195, h: 140, type: 'ground' },
        { x: 2520, y: 348, w: 220, h: 240, type: 'ground' }
      ],
      prismSwitches: [{ x: 410, y: 380 }, { x: 625, y: 315 }, { x: 1040, y: 370 }, { x: 1260, y: 285 }, { x: 1715, y: 355 }],
      bopBlocks: [{ x: 290, y: 340, reward: 'coins', label: '?' }, { x: 960, y: 320, reward: 'bun', label: 'py' }],
      springs: [{ x: 875, y: 415 }, { x: 1510, y: 400 }],
      chests: [{ x: 1335, y: 273 }],
      checkpoints: [{ x: 995, y: 399 }],
      puffs: [{ x: 900, y: 405, minX: 845, maxX: 1085 }, { x: 1560, y: 390, minX: 1485, maxX: 1750 }],
      orbs: [{ x: 570, y: 365 }, { x: 1205, y: 335 }, { x: 1880, y: 330 }],
      coins: [[220,420],[260,420],[550,365],[730,298],[910,360],[1190,340],[1365,268],[1590,390],[1860,335],[2230,360]],
      stars: [{ x: 730, y: 260 }, { x: 1365, y: 225 }, { x: 2580, y: 240 }]
    },

    // WORLD 6: GOLDEN BAKERY MARKET (+ - * / Math — Conveyor Ovens & Bouncy Dough Trampolines!)
    {
      id: 5, ch: 6, shortLabel: 'W6: Bakery', name: 'Golden Bakery Market',
      twistHint: 'Ride warm Conveyor Ovens & launch off Giant Bouncy Dough!',
      orbCell: [1, 2], orbIcon: '🥐', orbName: 'Recipe Scrolls',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#fef3c7',
      worldW: 2760, misty: false, hasPup: true, signText: 'OVEN →',
      stalls: [{ x: 32, y: 470, kind: 'stall', sign: 'PASTRY' }, { x: 1450, y: 445, kind: 'stall', sign: 'DOUGH' }],
      trees: [[460, 470], [1080, 455], [1890, 445]],
      npcs: [{ name: 'Plant-Based Baker', x: 136, y: 470, role: 'pastry', quietMsg: 'Ride the conveyors & bounce the dough!', happyMsg: '3 + 2 = 5 warm buns for everyone! 🥐' }],
      shrine: {
        x: 2070, y: 401, badge: '🥐 SPELL 6 • PYTHON MATH', title: 'Balance the Bakery Recipe!',
        desc: 'Combine the math chips to bake 5 golden buns!',
        chips: [{ text: 'buns =', kind: 'var' }, { text: '3', kind: 'str' }, { text: '+', kind: 'op' }, { text: '2', kind: 'str' }, { text: '-', kind: 'op' }],
        answer: ['buns =', '3', '+', '2'],
        successToast: '🥐 buns = 3 + 2 (5!) — Golden Pastry Bridge baked!'
      },
      bridgeBlocks: [
        { x: 2190, y: 412, w: 94, h: 28, label: '3 + 2' },
        { x: 2300, y: 378, w: 94, h: 28, label: '== 5' },
        { x: 2410, y: 344, w: 96, h: 28, label: 'YUM! 🥐' }
      ],
      flag: { x: 2575, y: 270 },
      platforms: [
        { x: 0, y: 470, w: 410, h: 120, type: 'ground' },
        { x: 445, y: 425, w: 185, h: 26, type: 'conveyor', dir: 1, speed: 120 },
        { x: 675, y: 445, w: 115, h: 28, type: 'dough' },
        { x: 845, y: 310, w: 165, h: 26, type: 'conveyor', dir: 1, speed: 135 },
        { x: 1055, y: 455, w: 280, h: 135, type: 'ground' },
        { x: 1375, y: 430, w: 115, h: 28, type: 'dough' },
        { x: 1545, y: 300, w: 180, h: 26, type: 'conveyor', dir: -1, speed: 95 },
        { x: 1765, y: 390, w: 115, h: 28, type: 'dough' },
        { x: 1945, y: 445, w: 225, h: 145, type: 'ground' },
        { x: 2535, y: 344, w: 225, h: 246, type: 'ground' }
      ],
      bopBlocks: [{ x: 285, y: 345, reward: 'coins', label: '?' }, { x: 1185, y: 330, reward: 'bun', label: 'py' }],
      springs: [],
      chests: [{ x: 905, y: 268 }, { x: 1615, y: 258 }],
      checkpoints: [{ x: 1125, y: 401 }],
      puffs: [{ x: 1150, y: 405, minX: 1075, maxX: 1300 }, { x: 1995, y: 395, minX: 1960, maxX: 2110 }],
      orbs: [{ x: 730, y: 265 }, { x: 1430, y: 245 }, { x: 1820, y: 215 }],
      coins: [[220,420],[490,380],[560,380],[730,335],[900,260],[1140,405],[1240,405],[1430,315],[1620,250],[1820,275]],
      stars: [{ x: 730, y: 190 }, { x: 1430, y: 175 }, { x: 2595, y: 235 }]
    },

    // WORLD 7: TWIN-BRIDGE CROSSROADS (if / else — Split-Route High Sky-Bridge vs Low River-Bridge!)
    {
      id: 6, ch: 7, shortLabel: 'W7: Bridges', name: 'Twin-Bridge Crossroads',
      twistHint: 'Pick High Sky-Bridge (fast!) or Low River-Bridge (cozy!) with Prism levers!',
      orbCell: [1, 2], orbIcon: '🌉', orbName: 'Bridge Emblems',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#fde68a',
      worldW: 2800, misty: false, hasPup: true, signText: 'HIGH / LOW',
      stalls: [{ x: 30, y: 470, kind: 'stall', sign: 'TOLL' }],
      trees: [[420, 470], [1160, 470], [1960, 455]],
      npcs: [{ name: 'Bridge Guardian', x: 130, y: 470, role: 'guardian', quietMsg: 'if high: Stars! else: Coins!', happyMsg: 'Both bridges lead home safely! 🌉' }],
      shrine: {
        x: 2110, y: 411, badge: '🌉 SPELL 7 • IF / ELSE', title: 'Open the Twin-Bridge Gate!',
        desc: 'Complete the if condition so the Twin-Bridge opens for travelers!',
        chips: [{ text: 'if', kind: 'fn' }, { text: 'kind:', kind: 'var' }, { text: 'open()', kind: 'op' }, { text: 'stop()', kind: 'str' }],
        answer: ['if', 'kind:', 'open()'],
        successToast: '🌉 if kind: open() — Twin-Bridge Golden Gate unlocked!'
      },
      bridgeBlocks: [
        { x: 2230, y: 418, w: 94, h: 28, label: 'if kind:' },
        { x: 2340, y: 384, w: 96, h: 28, label: 'open()' },
        { x: 2452, y: 350, w: 94, h: 28, label: 'else: 🌈' }
      ],
      flag: { x: 2610, y: 276 },
      platforms: [
        { x: 0, y: 470, w: 460, h: 120, type: 'ground' },
        { x: 520, y: 260, w: 220, h: 26, type: 'brick' },
        { x: 800, y: 220, w: 220, h: 26, type: 'phase', phase: 'blue' },
        { x: 1090, y: 240, w: 240, h: 26, type: 'brick' },
        { x: 1410, y: 220, w: 230, h: 26, type: 'conveyor', dir: 1, speed: 125 },
        { x: 1715, y: 250, w: 200, h: 26, type: 'brick' },
        { x: 520, y: 455, w: 290, h: 28, type: 'wood' },
        { x: 870, y: 465, w: 320, h: 125, type: 'ground' },
        { x: 1245, y: 445, w: 270, h: 28, type: 'wood' },
        { x: 1575, y: 455, w: 260, h: 28, type: 'phase', phase: 'amber' },
        { x: 1930, y: 455, w: 275, h: 135, type: 'ground' },
        { x: 2570, y: 350, w: 230, h: 240, type: 'ground' }
      ],
      prismSwitches: [{ x: 690, y: 210 }, { x: 1495, y: 405 }],
      springs: [{ x: 405, y: 430 }, { x: 1110, y: 425 }],
      bopBlocks: [{ x: 960, y: 345, reward: 'bun', label: 'py' }, { x: 1790, y: 150, reward: 'coins', label: '?' }],
      chests: [{ x: 1180, y: 198 }, { x: 1020, y: 423 }],
      checkpoints: [{ x: 930, y: 411 }],
      puffs: [{ x: 980, y: 415, minX: 890, maxX: 1150 }, { x: 1990, y: 405, minX: 1950, maxX: 2145 }],
      orbs: [{ x: 910, y: 170 }, { x: 1380, y: 395 }, { x: 1815, y: 200 }],
      coins: [[580,410],[640,410],[700,410],[580,215],[650,215],[1290,400],[1350,400],[1480,175],[1550,175],[1690,410]],
      stars: [{ x: 910, y: 130 }, { x: 1520, y: 140 }, { x: 2630, y: 240 }]
    },

    // WORLD 8: LANTERN SIGNAL TOWER (elif & == — Vertical Sky-Lantern Updraft Ascent!)
    {
      id: 7, ch: 8, shortLabel: 'W8: Tower', name: 'Lantern Signal Tower',
      twistHint: 'Ride glowing Wind Lantern Updrafts sky-high!',
      orbCell: [1, 3], orbIcon: '🏮', orbName: 'Sky Lanterns',
      groundStyle: 'moss', skyTop: '#38bdf8', skyBot: '#fdba74',
      worldW: 2660, misty: false, hasPup: true, signText: 'FLY UP ↑',
      stalls: [{ x: 35, y: 470, kind: 'stall', sign: 'LANTERN' }],
      trees: [[430, 470], [1160, 465], [1860, 455]],
      npcs: [{ name: 'Lantern Keeper', x: 130, y: 470, role: 'lantern', quietMsg: 'Ride the glowing Wind Lanterns!', happyMsg: 'Every elif lantern lit the sky! 🏮' }],
      shrine: {
        x: 1980, y: 411, badge: '🏮 SPELL 8 • ELIF', title: 'Light the Signal Lanterns!',
        desc: 'Pick the elif branch so the golden signal lantern rises!',
        chips: [{ text: 'elif', kind: 'fn' }, { text: 'sky ==', kind: 'var' }, { text: '"gold":', kind: 'str' }, { text: '"dark":', kind: 'str' }],
        answer: ['elif', 'sky ==', '"gold":'],
        successToast: '🏮 elif sky == "gold": — Signal Lantern Bridge lit!'
      },
      bridgeBlocks: [
        { x: 2100, y: 416, w: 94, h: 28, label: 'elif' },
        { x: 2210, y: 382, w: 98, h: 28, label: 'sky==' },
        { x: 2324, y: 348, w: 96, h: 28, label: '"gold"🏮' }
      ],
      flag: { x: 2495, y: 274 },
      platforms: [
        { x: 0, y: 470, w: 460, h: 120, type: 'ground' },
        { x: 560, y: 320, w: 150, h: 26, type: 'floating' },
        { x: 760, y: 210, w: 165, h: 26, type: 'floating' },
        { x: 1020, y: 465, w: 280, h: 125, type: 'ground' },
        { x: 1380, y: 315, w: 155, h: 26, type: 'floating' },
        { x: 1590, y: 205, w: 165, h: 26, type: 'floating' },
        { x: 1840, y: 455, w: 245, h: 135, type: 'ground' },
        { x: 2455, y: 348, w: 205, h: 242, type: 'ground' }
      ],
      updrafts: [
        { x: 465, y: 170, w: 82, h: 320, color: 'rgba(251,191,36,0.28)', label: '▲ GOLD WIND' },
        { x: 935, y: 150, w: 78, h: 320, color: 'rgba(56,189,248,0.28)', label: '▲ TEAL WIND' },
        { x: 1300, y: 160, w: 80, h: 320, color: 'rgba(251,113,133,0.28)', label: '▲ CORAL WIND' },
        { x: 1760, y: 160, w: 76, h: 310, color: 'rgba(251,191,36,0.28)', label: '▲ LIFT' }
      ],
      bopBlocks: [{ x: 270, y: 345, reward: 'coins', label: '?' }, { x: 1140, y: 345, reward: 'bun', label: 'py' }],
      springs: [],
      chests: [{ x: 820, y: 168 }, { x: 1650, y: 163 }],
      checkpoints: [{ x: 1080, y: 411 }],
      puffs: [{ x: 1110, y: 415, minX: 1040, maxX: 1265 }],
      orbs: [{ x: 635, y: 270 }, { x: 845, y: 155 }, { x: 1670, y: 155 }],
      coins: [[505,360],[505,280],[620,275],[970,320],[970,240],[1340,320],[1340,240],[1455,270],[1800,300]],
      stars: [{ x: 505, y: 185 }, { x: 1340, y: 175 }, { x: 2515, y: 240 }]
    },

    // WORLD 9: CLOCKWORK WINDMILLS (for loops — Spinning 3-Beat Windmill Orbit Platforms!)
    {
      id: 8, ch: 9, shortLabel: 'W9: Windmills', name: 'Clockwork Windmills',
      twistHint: 'Ride spinning Windmill Sails in a 3-beat loop!',
      orbCell: [1, 3], orbIcon: '⚙️', orbName: 'Brass Gears',
      groundStyle: 'grass', skyTop: '#38bdf8', skyBot: '#d9f99d',
      worldW: 2740, misty: false, hasPup: true, signText: 'SPIN →',
      stalls: [{ x: 35, y: 470, kind: 'forge', sign: 'MILL' }],
      trees: [[420, 470], [1160, 460], [1920, 450]],
      npcs: [{ name: 'Windmill Artisan', x: 134, y: 470, role: 'artisan', quietMsg: 'Ride the spinning windmill sails!', happyMsg: 'for i in range(3): smooth spinning! ⚙️' }],
      shrine: {
        x: 2045, y: 406, badge: '⚙️ SPELL 9 • FOR LOOPS', title: 'Spin the 3-Beat Bridge!',
        desc: 'Use a for loop to build 3 golden windmill planks at once!',
        chips: [{ text: 'for i in', kind: 'fn' }, { text: 'range(3):', kind: 'op' }, { text: 'build()', kind: 'var' }, { text: 'range(0):', kind: 'str' }],
        answer: ['for i in', 'range(3):', 'build()'],
        successToast: '⚙️ for i in range(3): build() — 3 Clockwork Planks spun!'
      },
      bridgeBlocks: [
        { x: 2165, y: 414, w: 94, h: 28, label: 'i = 0' },
        { x: 2275, y: 380, w: 94, h: 28, label: 'i = 1' },
        { x: 2385, y: 346, w: 96, h: 28, label: 'i = 2 ⚙️' }
      ],
      flag: { x: 2560, y: 272 },
      platforms: [
        { x: 0, y: 470, w: 430, h: 120, type: 'ground' },
        { x: 640, y: 340, w: 104, h: 24, type: 'orbit', cx: 640, cy: 345, rx: 135, ry: 95, ang: 0, spd: 1.05 },
        { x: 640, y: 340, w: 104, h: 24, type: 'orbit', cx: 640, cy: 345, rx: 135, ry: 95, ang: 2.09, spd: 1.05 },
        { x: 640, y: 340, w: 104, h: 24, type: 'orbit', cx: 640, cy: 345, rx: 135, ry: 95, ang: 4.18, spd: 1.05 },
        { x: 960, y: 460, w: 300, h: 130, type: 'ground' },
        { x: 1520, y: 330, w: 104, h: 24, type: 'orbit', cx: 1520, cy: 335, rx: 145, ry: 98, ang: 0, spd: -1.1 },
        { x: 1520, y: 330, w: 104, h: 24, type: 'orbit', cx: 1520, cy: 335, rx: 145, ry: 98, ang: 2.09, spd: -1.1 },
        { x: 1520, y: 330, w: 104, h: 24, type: 'orbit', cx: 1520, cy: 335, rx: 145, ry: 98, ang: 4.18, spd: -1.1 },
        { x: 1865, y: 450, w: 280, h: 140, type: 'ground' },
        { x: 2520, y: 346, w: 220, h: 244, type: 'ground' }
      ],
      bopBlocks: [{ x: 285, y: 345, reward: 'coins', label: '?' }, { x: 1110, y: 340, reward: 'bun', label: 'py' }],
      springs: [{ x: 380, y: 430 }, { x: 1200, y: 420 }],
      chests: [{ x: 1040, y: 418 }],
      checkpoints: [{ x: 1005, y: 406 }],
      puffs: [{ x: 1080, y: 410, minX: 985, maxX: 1210 }, { x: 1920, y: 400, minX: 1885, maxX: 2040 }],
      orbs: [{ x: 690, y: 215 }, { x: 1110, y: 270 }, { x: 1570, y: 205 }],
      coins: [[220,420],[550,300],[690,280],[810,340],[1030,410],[1430,290],[1570,270],[1690,330],[1940,400]],
      stars: [{ x: 690, y: 165 }, { x: 1570, y: 155 }, { x: 2580, y: 235 }]
    },

    // WORLD 10: STARLIGHT SUPPLY DEPOT (while & lists — Sky-Rail Conveyor Express!)
    {
      id: 9, ch: 10, shortLabel: 'W10: Depot', name: 'Starlight Supply Depot',
      twistHint: 'Zoom across Sky-Rail Conveyors & collect the Kindness List!',
      orbCell: [1, 2], orbIcon: '🌟', orbName: 'Supply Packs',
      groundStyle: 'citadel', skyTop: '#312e81', skyBot: '#f59e0b',
      worldW: 2820, misty: false, hasPup: true, signText: 'EXPRESS →',
      stalls: [{ x: 35, y: 470, kind: 'crystal', sign: 'DEPOT' }],
      trees: [[420, 470], [1220, 455], [1980, 450]],
      npcs: [{ name: 'Caravan Guide', x: 132, y: 470, role: 'caravan', quietMsg: 'Ride the Sky-Rail Express to the Citadel!', happyMsg: 'Supplies packed in a Python list! 🌟' }],
      shrine: {
        x: 2125, y: 406, badge: '🌟 SPELL 10 • LISTS', title: 'Pack the Kindness List!',
        desc: 'Put kindness items into a Python list [ ] to launch the Star Bridge!',
        chips: [{ text: 'bag =', kind: 'var' }, { text: '["bun",', kind: 'str' }, { text: '"song"]', kind: 'str' }, { text: 'empty', kind: 'op' }],
        answer: ['bag =', '["bun",', '"song"]'],
        successToast: '🌟 bag = ["bun", "song"] — Starlight Sky-Bridge ready!'
      },
      bridgeBlocks: [
        { x: 2245, y: 414, w: 94, h: 28, label: '["bun",' },
        { x: 2355, y: 380, w: 98, h: 28, label: '"song"]' },
        { x: 2469, y: 346, w: 96, h: 28, label: 'GO! 🌟' }
      ],
      flag: { x: 2635, y: 272 },
      platforms: [
        { x: 0, y: 470, w: 410, h: 120, type: 'ground' },
        { x: 445, y: 420, w: 220, h: 26, type: 'conveyor', dir: 1, speed: 155 },
        { x: 715, y: 350, w: 220, h: 26, type: 'conveyor', dir: 1, speed: 165 },
        { x: 985, y: 455, w: 295, h: 135, type: 'ground' },
        { x: 1320, y: 410, w: 195, h: 26, type: 'conveyor', dir: 1, speed: 155 },
        { x: 1560, y: 335, w: 120, h: 28, type: 'dough' },
        { x: 1735, y: 265, w: 210, h: 26, type: 'conveyor', dir: 1, speed: 145 },
        { x: 1995, y: 450, w: 230, h: 140, type: 'ground' },
        { x: 2595, y: 346, w: 225, h: 244, type: 'ground' }
      ],
      updrafts: [{ x: 925, y: 190, w: 60, h: 270, color: 'rgba(192,132,252,0.28)', label: '▲ STAR LIFT' }],
      bopBlocks: [{ x: 265, y: 345, reward: 'coins', label: '?' }, { x: 1120, y: 335, reward: 'bun', label: 'py' }],
      springs: [{ x: 1220, y: 415 }],
      chests: [{ x: 1815, y: 223 }],
      checkpoints: [{ x: 1050, y: 401 }],
      puffs: [{ x: 1090, y: 405, minX: 1010, maxX: 1245 }, { x: 2045, y: 400, minX: 2010, maxX: 2165 }],
      orbs: [{ x: 555, y: 365 }, { x: 825, y: 295 }, { x: 1840, y: 210 }],
      coins: [[490,375],[560,375],[620,375],[760,305],[830,305],[1375,365],[1445,365],[1620,230],[1790,220]],
      stars: [{ x: 825, y: 230 }, { x: 1620, y: 165 }, { x: 2655, y: 235 }]
    },

    // WORLD 11: CITADEL OF THE BUG KING (FINALE — Spell 11: def kindness()!)
    {
      id: 10, ch: 11, shortLabel: 'W11: Bug King', name: 'Citadel of the Bug King',
      twistHint: 'Ring all 3 Harmony Bells & cast if heart == "kind": to free Baby Mantis!',
      orbCell: [1, 2], orbIcon: '💎', orbName: 'Harmony Gems',
      groundStyle: 'citadel', skyTop: '#312e81', skyBot: '#fda4af',
      worldW: 2860, misty: true, hasPup: true, signText: 'CITADEL →',
      stalls: [
        { x: 980, y: 450, kind: 'crystal', sign: 'RUNE' },
        { x: 1860, y: 420, kind: 'crystal', sign: 'CORE' }
      ],
      trees: [[420, 470], [1260, 450]],
      npcs: [
        { name: 'The Bug King', x: 2560, y: 324, role: 'bugking', quietMsg: 'BZZT! My code is tangled!', happyMsg: 'Thank you, Kai! Peace is restored! ✨' },
        { name: 'Baby Praying Mantis', x: 2685, y: 324, role: 'mantis', quietMsg: 'Cast the 11th Spell!', happyMsg: 'Free at last! Kindness wins! 🌿' }
      ],
      shrine: {
        x: 2045, y: 376, badge: '💎 SPELL 11 • KINDNESS MASTER SPELL', title: 'Calm the Bug King & Free Mantis!',
        desc: 'Use your taught if + print() spell to turn the Bug King\'s static into golden sunrise!',
        chips: [{ text: 'if', kind: 'fn' }, { text: 'heart ==', kind: 'var' }, { text: '"kind":', kind: 'str' }, { text: 'print("Peace!")', kind: 'op' }, { text: 'crash()', kind: 'str' }],
        answer: ['if', 'heart ==', '"kind":', 'print("Peace!")'],
        successToast: '🌅 if heart == "kind": print("Peace!") — Golden harmony restores Pythonia!'
      },
      bridgeBlocks: [
        { x: 2175, y: 396, w: 98, h: 28, label: 'if' },
        { x: 2300, y: 360, w: 106, h: 28, label: 'kindness()' },
        { x: 2425, y: 324, w: 98, h: 28, label: 'PEACE ✓' }
      ],
      flag: { x: 2745, y: 244 },
      platforms: [
        { x: 0, y: 470, w: 500, h: 170, type: 'ground' },
        { x: 185, y: 406, w: 108, h: 26, type: 'brick' },
        { x: 335, y: 344, w: 120, h: 26, type: 'ribbon' },
        { x: 550, y: 380, w: 120, h: 24, type: 'moving', ax: 550, bx: 755, ay: 380, by: 320, spd: 1.8 },
        { x: 925, y: 450, w: 390, h: 180, type: 'ground' },
        { x: 1045, y: 338, w: 135, h: 24, type: 'floating' },
        { x: 1385, y: 375, w: 120, h: 24, type: 'moving', ax: 1385, bx: 1580, ay: 375, by: 375, spd: 1.9 },
        { x: 1765, y: 420, w: 365, h: 200, type: 'ground' },
        { x: 1850, y: 332, w: 112, h: 26, type: 'brick' },
        { x: 2530, y: 324, w: 330, h: 280, type: 'ground' }
      ],
      bopBlocks: [
        { x: 220, y: 290, reward: 'coins', label: '?' },
        { x: 1100, y: 224, reward: 'bun', label: 'py' },
        { x: 1885, y: 218, reward: 'bun', label: 'py' }
      ],
      springs: [{ x: 445, y: 430 }, { x: 1265, y: 410 }],
      bells: [{ x: 590, y: 280 }, { x: 1120, y: 250 }, { x: 1680, y: 270 }],
      chests: [{ x: 1085, y: 300 }, { x: 1960, y: 382 }],
      checkpoints: [{ x: 965, y: 396 }],
      puffs: [
        { x: 340, y: 420, minX: 240, maxX: 420 },
        { x: 1120, y: 400, minX: 1010, maxX: 1240 },
        { x: 1840, y: 370, minX: 1785, maxX: 2005 }
      ],
      orbs: [{ x: 715, y: 245 }, { x: 1110, y: 170 }, { x: 1525, y: 285 }],
      coins: [[220,370],[260,370],[395,288],[645,300],[1030,405],[1215,405],[1465,325],[1525,325],[1885,290],[2220,348],[2345,312]],
      stars: [{ x: 445, y: 195 }, { x: 1265, y: 180 }, { x: 2475, y: 260 }]
    }
  ];

  // --- Curriculum Foundations Alternatives (Zero untaught def/for/lists!) ---
  const FOUNDATIONS_SHRINES = {
    8: {
      badge: '⚙️ SPELL 9 • COMPARE (>)', title: 'Spin the 3-Beat Bridge!',
      desc: 'Use if + > (greater than) so the windmill spins when wind is stronger than 3!',
      chips: [{ text: 'if', kind: 'fn' }, { text: 'wind > 3:', kind: 'var' }, { text: 'print("Spin!")', kind: 'op' }, { text: 'wind < 0:', kind: 'str' }],
      answer: ['if', 'wind > 3:', 'print("Spin!")'],
      successToast: '⚙️ if wind > 3: print("Spin!") — Clockwork Windmill Planks spun!'
    },
    9: {
      badge: '🌟 SPELL 10 • MATH & VARS', title: 'Load the Starlight Express!',
      desc: 'Add 4 + 6 inside the variable stars to power the Starlight Sky-Bridge!',
      chips: [{ text: 'stars =', kind: 'var' }, { text: '4', kind: 'str' }, { text: '+', kind: 'op' }, { text: '6', kind: 'str' }, { text: '-', kind: 'op' }],
      answer: ['stars =', '4', '+', '6'],
      successToast: '🌟 stars = 4 + 6 (10!) — Starlight Sky-Bridge ready!'
    }
  };
  const BUG_CHIPS = ['==', 'prnt(', 'print[', ';;', 'fals', 'elff'];
  function getActiveShrine(w, idx) {
    let base = (studentSave.syllabusMode !== 'full' && FOUNDATIONS_SHRINES[idx])
      ? { ...w.shrine, ...FOUNDATIONS_SHRINES[idx] }
      : { ...w.shrine };
    if (studentSave.difficulty === 'trickster' || studentSave.difficulty === 'spicy') {
      const decoyTxt = BUG_CHIPS[idx % BUG_CHIPS.length];
      if (!base.chips.some(c => c.text === decoyTxt)) {
        base = {
          ...base,
          badge: (studentSave.difficulty === 'spicy' ? '💀 ' : '😈 ') + base.badge,
          desc: base.desc + ' (Watch out for the Bug King\'s sneaky typo chip!)',
          chips: [...base.chips, { text: decoyTxt, kind: 'str' }]
        };
      }
    }
    return base;
  }

  // --- v8.5 Bespoke Act 2 World Extender (11 Distinct Platform Architectures + Expanded Finish Runway) ---
  const POWER_CYCLE = ['feather', 'magnet', 'shield'];
  function buildAct2Layout(idx, sx) {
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

  WORLDS.forEach((w, idx) => {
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
    w.chests.push({ x: px + 675, y: 128 });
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
      const addLedge = (p) => { p.isFinishLedge = true; w.finishLedges.push(p); newPlats.push(p); w.finishNodes.push({ x: Math.round(p.x + p.w * 0.5), y: p.y - 82 }); };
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
    const shiftArr = (arr, fn) => (arr || []).forEach(o => { if (o.x >= splitX) { o.x += SHIFT; if (fn) fn(o); } });
    shiftArr(w.bopBlocks);
    shiftArr(w.springs);
    shiftArr(w.chests);
    shiftArr(w.prismSwitches);
    shiftArr(w.updrafts);
    shiftArr(w.plates, pl => { if (pl.bridge) pl.bridge.x += SHIFT; });
    shiftArr(w.bells);
    shiftArr(w.puffs, pf => { pf.minX += SHIFT; pf.maxX += SHIFT; });
    shiftArr(w.orbs);
    shiftArr(w.stars);
    shiftArr(w.checkpoints);
    shiftArr(w.stalls);
    shiftArr(w.trees);
    shiftArr(w.npcs);
    (w.coins || []).forEach(c => { if (c[0] >= splitX) c[0] += SHIFT; });
    w.shrine.x += SHIFT;
    (w.bridgeBlocks || []).forEach(b => { b.x += SHIFT; });
    w.flag.x += SHIFT;

    // Anchor Act 2 checkpoint, bopBlock, spring, puff, powerups, and coins dynamically to this world's Act 2 platforms!
    const gStart = act2Plats.find(p => p.type === 'ground') || act2Plats[0];
    const gMid   = act2Plats.filter(p => p.type === 'ground')[1] || gStart;
    const highP  = act2Plats.reduce((best, p) => (p.type !== 'ground' && p.type !== 'moving' && (!best || p.y < best.y)) ? p : best, null) || act2Plats[1];
    const exitP  = act2Plats[act2Plats.length - 1];

    // v8.6 Early Act 1 Surprise Roulette bop-block so every world lets Kai spin right away!
    const g0 = w.platforms.find(p => p.type === 'ground' && p.x < 400) || w.platforms[0];
    let rx0 = Math.min(350, Math.round(g0.x + Math.max(180, g0.w * 0.62)));
    const ry0 = g0.y - 112;
    let tries = 0;
    while (tries < 6 && w.bopBlocks.some(b => Math.abs(b.x - rx0) < 50 && Math.abs(b.y - ry0) < 52)) {
      rx0 += 56; tries++;
    }
    w.bopBlocks.push({ x: rx0, y: ry0, reward: 'surprise', label: '★' });

    const SHOWCASE_POWERS = ['ember', 'capy', 'golem', 'toadstool', 'stag', 'pet', 'owl', 'starlight', 'stag', 'owl', 'ember'];
    w.checkpoints.push({ x: Math.round(gStart.x + gStart.w * 0.55), y: gStart.y - 56 });
    w.checkpoints.push({ x: px + 55, y: 399 });
    const sKind1 = SHOWCASE_POWERS[idx % SHOWCASE_POWERS.length];
    const sKind2 = SURPRISE_CYCLE[(idx + 3) % SURPRISE_CYCLE.length];
    const sKind3 = SHOWCASE_POWERS[(idx + 4) % SHOWCASE_POWERS.length];
    w.bopBlocks.push({ x: Math.round(gStart.x + 52), y: gStart.y - 110, reward: 'surprise', label: '★' });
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
    w.checkpoints.forEach(cp => {
      const sup = w.platforms.find(p => p.type !== 'phase' && cp.x >= p.x + 8 && cp.x <= p.x + p.w - 8);
      if (sup) cp.y = sup.y - 56;
    });
    // Ensure Power-Up orbs never overlap a solid platform or bopBlock
    w.powerups.forEach(pu => {
      for (const b of w.bopBlocks) {
        if (Math.abs(pu.x - (b.x + 21)) < 44 && Math.abs(pu.y - (b.y + 21)) < 44) pu.y = b.y - 52;
      }
      for (const p of w.platforms) {
        if (pu.x >= p.x - 16 && pu.x <= p.x + p.w + 16 && pu.y >= p.y - 24 && pu.y <= p.y + p.h + 16) pu.y = p.y - 54;
      }
    });
  });


  // --- v6.0 Bold Innovation: 11 Tailored NPC Kindness Side-Missions ---
  const WORLD_MISSIONS = [
    { npc: 'Barnaby the Baker', icon: '🫐', short: 'Berries', title: 'Barnaby\'s Lost Meadow Berries', story: 'Oh! My 3 sweet Meadow Berry baskets bounced onto the high ledges while the village was quiet. Can you gather them for our plant-based feast?', rewardPower: 'magnet' },
    { npc: 'Grandma Looma',     icon: '🧵', short: 'Silk',    title: 'Grandma Looma\'s Golden Silk',   story: 'Three spools of sunshine silk drifted into the tree canopy! Bring them back so we can weave warm scarves for the forest critters.', rewardPower: 'feather' },
    { npc: 'Master Blacksmith', icon: '🪨', short: 'Ore',     title: 'Kindness Bell Chime-Stones',    story: 'I\'m forging wind chimes instead of weapons! Please gather 3 glowing Chime-Stones along the steam vents.', rewardPower: 'shield' },
    { npc: 'Forest Spirit',     icon: '🌸', short: 'Dew',     title: 'Dewdrop Blossoms for the Grove', story: 'Three Dewdrop Blossoms are waiting across the grove bridges. Gather them to wake the singing butterflies!', rewardPower: 'feather' },
    { npc: 'Crystal Keeper',    icon: '💎', short: 'Prisms',  title: 'Rainbow Prism Shards',          story: 'Three tiny Prism Shards slipped off the waterfall bridge. Collect them to make the whole Crystal Valley sparkle!', rewardPower: 'magnet' },
    { npc: 'Pastry Baker',      icon: '🥐', short: 'Buns',    title: 'Warm Golden Bun Baskets',       story: 'My delivery conveyor bounced 3 warm plant-based Bun Baskets into the sky! Catch them before they cool down!', rewardPower: 'shield' },
    { npc: 'Bridge Guardian',   icon: '🏮', short: 'Beacons', title: 'Traveler Path Beacons',         story: 'Three guiding beacons dimmed on the High & Low routes. Light them up so every traveler finds their way safely!', rewardPower: 'feather' },
    { npc: 'Lantern Keeper',    icon: '✨', short: 'Sparks',  title: 'Sky-Lantern Wish Sparks',       story: 'The wind carried 3 Wish Sparks above the pagodas! Ride the glowing updrafts to gather them for tonight\'s festival.', rewardPower: 'magnet' },
    { npc: 'Windmill Artisan',  icon: '🔔', short: 'Chimes',  title: 'Clockwork Brass Wind Chimes',   story: 'Three musical chimes flew off my spinning blades! Hop the 3-beat orbits to collect them and restore the town melody.', rewardPower: 'shield' },
    { npc: 'Caravan Guide',     icon: '📦', short: 'Parcels', title: 'Starlight Kindness Parcels',    story: 'Three gift parcels bounced off the Sky-Rail Express! Gather them so every village receives their starlight supplies.', rewardPower: 'feather' },
    { npc: 'Baby Mantis',       icon: '🌿', short: 'Petals',  title: 'Harmony Petals for the Citadel', story: 'Help me gather 3 glowing Harmony Petals! Together with the Harmony Bells, they will bring pure peace to the Bug King.', rewardPower: 'shield' }
  ];

  // --- v9.0 Special World Pet Events (1 per World, 4 Joyful Non-Violent Archetypes) ---
  const WORLD_PET_EVENTS = [
    { type: 'parade', petKind: 'pet',       icon: '🐶', petName: 'String',      title: 'Meadow Coin Parade' },
    { type: 'rescue', petKind: 'toadstool', icon: '🍄', petName: 'Toadstool',   title: 'Canopy Bubble Rescue' },
    { type: 'race',   petKind: 'capy',      icon: '🦫', petName: 'Turbo Capy',  title: 'Forge Turbo Dash' },
    { type: 'rings',  petKind: 'ember',     icon: '🐉', petName: 'Ember',       title: 'Grove Sky-Ring Soar' },
    { type: 'parade', petKind: 'owl',       icon: '🦉', petName: 'Prism Owl',   title: 'Crystal Prism Trail' },
    { type: 'rescue', petKind: 'capy',      icon: '🦫', petName: 'Capybara',    title: 'Bakery Bubble Pop' },
    { type: 'race',   petKind: 'stag',      icon: '🦌', petName: 'Cloud Stag',  title: 'Twin-Bridge Leap Race' },
    { type: 'rings',  petKind: 'stag',      icon: '🦌', petName: 'Cloud Stag',  title: 'Signal Sky-Ring Leap' },
    { type: 'parade', petKind: 'pet',       icon: '⭐', petName: 'Cloud-Otter', title: 'Windmill Spark Parade' },
    { type: 'rescue', petKind: 'pet',       icon: '⭐', petName: 'Cloud-Otter', title: 'Starlight Bubble Rescue' },
    { type: 'rings',  petKind: 'ember',     icon: '🐉', petName: 'Ember',       title: 'Citadel Crown Flight' }
  ];

  // --- Runtime State ---
  let worldIdx = 0;
  let state = null;
  let started = false;
  let modalOpen = true;
  let freezeTimer = 0;
  let toastTimer = null;
  let lastTime = 0, rafId = null;
  const keys = { left: false, right: false, jump: false, up: false };

  function showToast(msg, ms = 2500) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), ms);
  }


  // --- v7.0 Trickster / Spicy Difficulty & 7 Non-Violent Trap Engine ---
  function setDifficulty(diff) {
    const valid = (diff === 'trickster' || diff === 'spicy') ? diff : 'story';
    studentSave.difficulty = valid;
    persistStudentSave(true);
    document.querySelectorAll('[data-diff]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-diff') === valid);
    });
    const playBtn = document.getElementById('btn-play');
    if (playBtn) {
      playBtn.textContent = valid === 'spicy'
        ? '💀 Enter Spicy Remix!'
        : (valid === 'trickster' ? '😈 Enter Trickster Remix!' : '▶ Jump Into Adventure!');
    }
  }
  document.querySelectorAll('[data-diff]').forEach(btn => {
    btn.addEventListener('click', () => {
      ensureAudio();
      sfx.coin();
      const d = btn.getAttribute('data-diff');
      setDifficulty(d);
      if (btn.classList.contains('mode-btn') && document.getElementById('map-modal').classList.contains('open')) {
        openMapModal();
      }
    });
  });

  function buildTricksterPack(w, idx, diff) {
    if (diff === 'story') {
      return {
        crumble: [], bonkBlocks: [], badSprings: [], gusts: [], fakeCp: null
      };
    }
    const spicy = diff === 'spicy';
    const ax = w.act2X || 1800;
    const a2 = w.act2Plats || [];
    const floats = a2.filter(p => p.type === 'float' || p.type === 'ribbon' || p.type === 'awning');
    const grounds = a2.filter(p => p.type === 'ground');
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
    const cleanCrumble = crumble.filter(cc => !w.platforms.some(p => p.type === 'moving' && Math.abs(cc.y - p.y) < 30 && cc.x < p.x + p.w && cc.x + cc.w > p.x));
    crumble.length = 0; cleanCrumble.forEach(c => crumble.push(c));

    return {
      crumble, bonkBlocks, badSprings, gusts, fakeCp
    };
  }


  // --- v8.5 Hybrid Biome-Rotating Sky Tiers (Varied Anchor Zones + Distinct Silhouettes per World) ---
  function buildSkyTierPack(w, idx, diff) {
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
    const groundCands = (w.platforms || []).filter(p => p.type === 'ground' && p.w >= 110 && p.x >= 260 && p.x <= (w.act2X || 1800) - 180);
    const targetBx = Math.round(360 + cfg.zone * 1250);
    let bestG = groundCands[0] || (w.platforms || []).find(p => p.type === 'ground');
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
    const climbables = [];
    const skyPlatforms = [];
    const skyUpdrafts = [];
    const skySprings = [];
    const skyCrumble = [];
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
        skySprings.push({ x: bx + 235, y: y1 - 30, bounceT: 0, cheeky: true });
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

  function initWorld(idx) {
    worldIdx = idx;
    studentSave.currentWorld = idx;
    const w = WORLDS[idx];
    const dPref = studentSave.difficulty === 'spicy' ? '💀 ' : (studentSave.difficulty === 'trickster' ? '😈 ' : '');
    document.getElementById('world-label').textContent = dPref + w.shortLabel;
    const bs = document.getElementById('bonk-stat');
    if (bs) bs.style.display = (studentSave.difficulty === 'story') ? 'none' : 'inline-flex';
    document.getElementById('orb-icon').textContent = w.orbIcon;
    const hatBtnEl = document.getElementById('btn-hat');
    document.getElementById('hat-label').textContent = HAT_SHORT[studentSave.hatIdx] || 'None';
    if (hatBtnEl) hatBtnEl.classList.toggle('hat-equipped', studentSave.hatIdx > 0);

    const _diff = studentSave.difficulty || 'story';
    const _skyPack = buildSkyTierPack(w, idx, _diff);
    state = {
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
      skyStarGot: !!studentSave.skyStars[idx],
      activePower: { feather: 0, magnet: 0, shield: false, ember: 0, emberGlide: 0, capy: 0, golem: 0, toadstool: 0, stag: 0, pet: 0, owl: 0, starlight: 0 },
      roulette: null,
      collectorPet: null,
      scoutOwl: null,
      tempClouds: [],
      stompWaves: [],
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
      kai: { x: 56, y: 410, vx: 0, vy: 0, w: 44, h: 52, facing: 1, prevFacing: 1, onGround: false, coyote: 0, airJumps: 0, dashTimer: 0, dashCd: 0, wobbleTimer: 0, cheerTimer: 0, landTimer: 0, stepDustT: 0, sx: 1, sy: 1, tilt: 0, animT: 0, mountAnimT: 0, toadPhase: 0, climbing: false, climbCd: 0, onMount: null, onZip: null, onBoat: null },
      pup: w.hasPup ? { x: 24, y: 430, prevX: 24, prevY: 430, vx: 0, vy: 0, sx: 1, sy: 1, tilt: 0, animT: 0, facing: 1, hopT: 0 } : null,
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
          ...m, active: true, done: _diff === 'story' ? !!studentSave.missionsDone[idx] : false, got: 0, total: 3,
          items: adv ? [
            { x: Math.round(sp0.x + sp0.w * 0.5), y: sp0.y - 34, got: false },
            { x: ax + 460, y: 325, got: false },
            { x: pxE + 685, y: 345, got: false }
          ] : [
            { x: 430, y: 335, got: false },
            { x: ax + 455, y: 330, got: false },
            { x: pxE + 685, y: 345, got: false }
          ]
        };
      })(),
      petEvent: (() => {
        const ev = WORLD_PET_EVENTS[idx] || WORLD_PET_EVENTS[0];
        const pxE = w.act25X || (w.act2X + 970);
        return {
          ...ev,
          archX: pxE + 165, archY: 455,
          finishX: pxE + 1090,
          active: false, done: _diff === 'story' ? !!(studentSave.petEventsDone && studentSave.petEventsDone[idx]) : false,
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
    if (started) {
      sfx.worldStinger(idx);
      showToast(w.twistHint ? `${w.orbIcon} ${w.name}: ${w.twistHint}` : `${w.orbIcon} ${w.name} — Rescue 3 ${w.orbName} & reach the Rune Shrine!`, 3200);
    }
  }

  function getBloomPct() {
    const total = state.orbsList.length + state.puffs.length + 2;
    const done = state.orbsGot + state.puffsHealed + (state.shrineSolved ? 2 : 0);
    return Math.min(100, Math.round((done / Math.max(1, total)) * 100));
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? '0' : ''}${r}`;
  }
  function getMedal(sec, w) {
    if (sec <= (w.parGold || 55)) return { icon: '🥇', label: 'GOLD PAR!' };
    if (sec <= (w.parSilver || 85)) return { icon: '🥈', label: 'SILVER PAR!' };
    return { icon: '🥉', label: 'BRONZE CLEAR' };
  }
  function addScore(pts, x, y, label) {
    state.score += pts;
    const scEl = document.getElementById('score-count');
    if (scEl) scEl.textContent = state.score;
    if (x != null && y != null) addFloatText(x, y, label || `+${pts}`, '#fde047');
  }
  function recordBonk(x, y, msg) {
    state.bonks++;
    if (state.bonks >= 3 && !state.hintActive) {
      state.hintActive = true;
      showToast('🐶 String dropped a Golden Safe-Path Hint to help you win!', 3200);
    }
    const bkEl = document.getElementById('bonk-count');
    if (bkEl) bkEl.textContent = state.bonks;
    if (msg) addFloatText(x, y, msg, '#e879f9');
  }

  function getMissingGateTasks() {
    if (!state || state.difficulty === 'story') return [];
    const miss = [];
    if (state.mission && !state.mission.done) miss.push('📜 Quest');
    if (state.petEvent && !state.petEvent.done) miss.push('🐾 Pet Event');
    if (!state.shrineSolved) miss.push('✨ Shrine');
    return miss;
  }
  function clearMounts(ap) {
    ap.ember = 0; ap.emberGlide = 0; ap.capy = 0; ap.golem = 0; ap.toadstool = 0; ap.stag = 0;
  }
  function startPetEvent(ev) {
    if (!ev || ev.done || ev.active || ev.cd > 0) return;
    const pxE = state.w.act25X || (state.w.act2X + 970);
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
    if ((state.activePower[ev.petKind] || 0) < 6) {
      grantPowerUp(ev.petKind, ev.archX, ev.archY - 48);
    }
    sfx.petEventStart();
    spawnParticles(ev.archX, ev.archY - 40, '#fde047', 26, 210);
    showToast(`${ev.icon} PET EVENT: ${ev.title}! Team up with ${ev.petName}!`, 3200);
    bgm.sync(); updatePowerBar();
  }
  function completePetEvent(ev, bonusMsg) {
    if (!ev || ev.done) return;
    ev.active = false; ev.done = true;
    studentSave.petEventsDone = studentSave.petEventsDone || {};
    studentSave.petEventsDone[worldIdx] = true;
    persistStudentSave(true);
    addScore(400, state.kai.x + state.kai.w / 2, state.kai.y - 28, bonusMsg || '🐾 PET EVENT COMPLETE! +400!');
    for (const key of SURPRISE_CYCLE) {
      if ((state.activePower[key] || 0) > 0) state.activePower[key] += 6;
    }
    sfx.petEventWin();
    spawnParticles(state.kai.x + state.kai.w / 2, state.kai.y, '#4ade80', 34, 250);
    showToast(`🎉 ${ev.title} Complete! +400 Score & +6s Power Refill!`, 3400);
    bgm.sync(); updatePowerBar();
  }
  function startPowerRoulette(x, y) {
    if (!state) return;
    const targetKind = drawNextPower();
    state.roulette = {
      timer: 0.95, total: 0.95, idx: 0,
      targetKind, tickAcc: 0, flashT: 0, done: false
    };
    sfx.rouletteTick();
    spawnParticles(x, y, '#fde047', 16, 170);
    addFloatText(x, y - 10, '★ SURPRISE SPIN!', '#fef08a');
  }
  function grantPowerUp(kind, x, y) {
    const ap = state.activePower;
    const k = state.kai;
    const dur = getPowerDuration(kind);
    const wTag = worldIdx === 0 ? ' (W1 Bonus!)' : '';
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
      clearMounts(ap); ap.toadstool = dur; state.toadChain = 0; state.toadWindow = 0;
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
      state.collectorPet = { x: k.x + k.w / 2 - k.facing * 42, y: k.y - 16, angle: 0, mode: 'orbit', target: null, facing: k.facing };
      sfx.petZip();
      addScore(100, x, y, `⭐ ZIPPY PET! ${dur}s`);
      showToast(`⭐ Zippy Collector Pet (${dur}s${wTag}): Auto-scoops nearby coins, orbs & relics (240px)!`, 3000);
      spawnParticles(x, y, '#facc15', 24, 200);
    } else if (kind === 'owl') {
      ap.owl = dur;
      state.scoutOwl = { x: k.x + k.facing * 72, y: k.y - 28, facing: k.facing };
      state.rainbowCoins = Array.from({ length: 6 }, (_, i) => ({
        x: Math.min(state.w.worldW - 120, k.x + 120 + i * 115),
        y: Math.max(120, Math.min(390, k.y - 25 - (i % 3) * 32)),
        got: false
      }));
      sfx.owlHoot();
      addScore(100, x, y, `🦉 PRISM OWL! ${dur}s`);
      showToast(`🦉 Prism Owl Scout (${dur}s${wTag}): Reveals traps & 6 Secret Rainbow Coins + 2× coin score!`, 3200);
      spawnParticles(x, y, '#e879f9', 26, 215);
    } else if (kind === 'starlight') {
      ap.starlight = dur; k.airJumps = 1;
      sfx.starlightAura();
      addScore(100, x, y, `✨ STARLIGHT WILDCARD! ${dur}s`);
      showToast(`✨ Starlight Feather-Magnet (${dur}s${wTag}): Moon-hops + 240px magnet + super-boings!`, 3200);
      spawnParticles(x, y, '#c084fc', 26, 215);
    } else if (kind === 'feather') {
      ap.feather = 14; k.airJumps = 1;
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
  function updatePowerBar() {
    const bar = document.getElementById('power-bar');
    if (!bar || !state) return;
    const ap = state.activePower;
    let html = '';
    if (ap.ember > 0) html += `<div class="power-pill ember">🐉 Ember Flight ${Math.ceil(ap.ember)}s</div>`;
    else if (ap.emberGlide > 0) html += `<div class="power-pill glide">🪶 Feather-Glide ${ap.emberGlide.toFixed(1)}s</div>`;
    if (ap.capy > 0) html += `<div class="power-pill capy">🦫 Turbo Capybara ${Math.ceil(ap.capy)}s</div>`;
    if (ap.golem > 0) html += `<div class="power-pill golem">🪨 Moss Golem ${Math.ceil(ap.golem)}s</div>`;
    if (ap.toadstool > 0) html += `<div class="power-pill toadstool">🍄 Toadstool ${Math.ceil(ap.toadstool)}s</div>`;
    if (ap.stag > 0) html += `<div class="power-pill stag">🦌 Cloud Stag ${Math.ceil(ap.stag)}s</div>`;
    if (ap.pet > 0) html += `<div class="power-pill pet">⭐ Zippy Pet ${Math.ceil(ap.pet)}s</div>`;
    if (ap.owl > 0) html += `<div class="power-pill owl">🦉 Prism Owl ${Math.ceil(ap.owl)}s</div>`;
    if (ap.starlight > 0) html += `<div class="power-pill starlight">✨ Starlight ${Math.ceil(ap.starlight)}s</div>`;
    if (state.petEvent && state.petEvent.active && !state.petEvent.done) {
      const ev = state.petEvent;
      const tStr = ev.type === 'parade' ? ` ${Math.ceil(ev.timer)}s` : '';
      html += `<div class="power-pill petev">${ev.icon} ${ev.title}${tStr} (${ev.got}/${ev.total})</div>`;
    }
    if (ap.feather > 0) html += `<div class="power-pill">🪶 Wind Feather ${Math.ceil(ap.feather)}s</div>`;
    if (ap.magnet > 0) html += `<div class="power-pill magnet">🧲 Lotus Magnet ${Math.ceil(ap.magnet)}s</div>`;
    if (ap.shield) html += `<div class="power-pill shield">🫧 Harmony Shield</div>`;
    if (state.mission && state.mission.active && !state.mission.done) {
      html += `<div class="power-pill" style="border-color:#4ade80;color:#bbf7d0;">💚 ${state.mission.short}: ${state.mission.got}/${state.mission.total}</div>`;
    }
    if (state.bonusRush && state.bonusRush.active) {
      html += `<div class="power-pill" style="border-color:#fb923c;color:#fed7aa;">🔔 BONUS RUSH ${Math.ceil(state.bonusRush.timer)}s (${state.bonusRush.got}/${state.bonusRush.total})</div>`;
    }
    bar.innerHTML = html;
    updatePetGuideBanner();
    const qg = document.getElementById('quest-guide');
    if (qg && state) {
      const m = state.mission;
      const miss = getMissingGateTasks();
      const ev = state.petEvent;
      if (state.difficulty !== 'story') {
        qg.textContent = miss.length > 0
          ? `🔒 Goal Sealed — ${m.done ? '✅' : `📜 ${m.got}/${m.total}`} • ${ev && ev.done ? '✅' : '🐾 Event'} • ${state.shrineSolved ? '✅' : '✨ Shrine'}`
          : '🔓 Goal Flag UNLOCKED! Sprint right to win!';
      } else if (state.shrineSolved) {
        qg.textContent = '🚩 Bridge Open! Sprint right to the Goal Flag!';
      } else if (m && m.active && !m.done) {
        qg.textContent = `💚 Quest ${m.icon} ${m.got}/${m.total} • ${ev && ev.done ? '✅ Pet Event' : '🐾 Pet Event'} • Story (Free-Play!)`;
      } else {
        qg.textContent = `🎯 ${state.orbsGot}/3 ${state.w.orbIcon} • ${ev && ev.done ? '✅ Pet Event' : '🐾 Pet Event'} • ✨ PY Shrine`;
      }
    }
  }
  function drawPowerThumb(cvs, kind, fallbackEmoji) {
    if (!cvs) return;
    const c = cvs.getContext('2d');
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
  function updatePetGuideBanner() {
    const banner = document.getElementById('pet-guide-banner');
    const titleEl = document.getElementById('pg-title');
    const descEl = document.getElementById('pg-desc');
    const pillEl = document.getElementById('pg-pill');
    const fillEl = document.getElementById('pg-progress-fill');
    const iconCvs = document.getElementById('pg-icon');
    if (!banner || !state) return;
    const ap = state.activePower || {};
    const mountOrder = ['ember', 'capy', 'golem', 'toadstool', 'stag'];
    const helperOrder = ['pet', 'owl', 'starlight'];
    const activeMount = mountOrder.find(k => (ap[k] || 0) > 0);
    const activeHelper = helperOrder.find(k => (ap[k] || 0) > 0);
    const primary = activeMount || activeHelper || null;
    if (primary) {
      const meta = SURPRISE_META[primary];
      const rem = ap[primary] || 0;
      const maxD = Math.max(getPowerDuration(primary), rem);
      banner.classList.add('pg-active');
      banner.style.borderColor = meta.col;
      const stack = (activeMount && activeHelper) ? ` + ${SURPRISE_META[activeHelper].emo}` : '';
      titleEl.textContent = `${meta.emo} ${meta.name} (${Math.ceil(rem)}s)${stack}`;
      titleEl.style.color = meta.col;
      descEl.textContent = `${meta.controls} — ${meta.tip}`;
      pillEl.textContent = 'All 8 ?';
      fillEl.style.background = meta.col;
      fillEl.style.width = `${Math.max(0, Math.min(100, (rem / maxD) * 100))}%`;
      drawPowerThumb(iconCvs, primary, meta.emo);
    } else if (ap.emberGlide > 0) {
      banner.classList.add('pg-active');
      banner.style.borderColor = '#fde047';
      titleEl.textContent = `🪶 Safe Feather-Glide (${ap.emberGlide.toFixed(1)}s)`;
      titleEl.style.color = '#fef08a';
      descEl.textContent = 'Floating safely down! Steer ◀ ▶ to pick your landing spot.';
      pillEl.textContent = 'All 8 ?';
      fillEl.style.background = '#fde047';
      fillEl.style.width = `${Math.max(0, Math.min(100, (ap.emberGlide / 1.5) * 100))}%`;
      drawPowerThumb(iconCvs, 'ember', '🪶');
    } else {
      const idxTip = reducedMotion ? 0 : (Math.floor((state.time || 0) / 6) % SURPRISE_CYCLE.length);
      const tipKind = SURPRISE_CYCLE[idxTip];
      const meta = SURPRISE_META[tipKind];
      banner.classList.remove('pg-active');
      banner.style.borderColor = 'rgba(247, 200, 82, 0.55)';
      titleEl.textContent = `🐾 Pet Tip: ${meta.name}`;
      titleEl.style.color = '#fef08a';
      descEl.textContent = `${meta.controls} — ${meta.tip}`;
      pillEl.textContent = 'All 8 ?';
      fillEl.style.width = '0%';
      drawPowerThumb(iconCvs, tipKind, meta.emo);
    }
  }
  function openPetGuideModal() {
    if (!state) return;
    modalOpen = true; bgm.sync();
    keys.left = keys.right = keys.jump = keys.up = false;
    const grid = document.getElementById('pet-guide-grid');
    if (grid) {
      grid.innerHTML = '';
      for (const kind of SURPRISE_CYCLE) {
        const meta = SURPRISE_META[kind];
        const card = document.createElement('div');
        card.className = 'pet-card';
        card.style.borderColor = meta.col + '88';
        const cvs = document.createElement('canvas');
        cvs.width = 46; cvs.height = 46;
        drawPowerThumb(cvs, kind, meta.emo);
        const body = document.createElement('div');
        body.innerHTML =
          `<div class="pet-card-name" style="color:${meta.col}">${meta.emo} ${meta.name}</div>` +
          `<div><span class="pet-ctrl-badge">${meta.controls}</span>` +
          `<span class="pet-dur-badge">W1: ${Math.round(meta.dur * 1.6)}s • W2+: ${meta.dur}s</span></div>` +
          `<div class="pet-card-tip">${meta.tip}</div>`;
        card.appendChild(cvs);
        card.appendChild(body);
        grid.appendChild(card);
      }
    }
    document.getElementById('pet-guide-modal').classList.add('open');
  }
  function updateHud() {
    document.getElementById('hearts').textContent = '❤️'.repeat(state.hearts) + '🤍'.repeat(3 - state.hearts);
    document.getElementById('orb-count').textContent = `${state.orbsGot}/${state.orbsList.length}`;
    document.getElementById('coin-count').textContent = state.coins;
    document.getElementById('star-count').textContent = `${state.starsGot}/${state.starsList.length}`;
    document.getElementById('bloom-fill').style.width = `${getBloomPct()}%`;
    const tEl = document.getElementById('time-count');
    if (tEl) tEl.textContent = formatTime(state.elapsed || 0);
    const scEl = document.getElementById('score-count');
    if (scEl) scEl.textContent = state.score || 0;
    const bkEl = document.getElementById('bonk-count');
    if (bkEl) bkEl.textContent = state.bonks || 0;
    updatePowerBar();
  }

  function spawnParticles(x, y, color, count = 10, speed = 160) {
    if (reducedMotion) count = Math.min(count, 4);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = speed * (0.4 + Math.random() * 0.8);
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, r: 3 + Math.random() * 4, color, life: 0.45 + Math.random() * 0.35, maxLife: 0.8 });
    }
  }
  function addFloatText(x, y, text, color = '#fde047') {
    state.floatingTexts.push({ x, y, text, color, life: 1.1 });
  }

  // --- Pop-Up Rune Shrine Logic ---
  let selectedSlots = [];
  function openShrine() {
    if (state.shrineSolved || modalOpen) return;
    modalOpen = true; bgm.sync();
    keys.left = keys.right = keys.jump = false;
    state.kai.vx = 0; state.kai.vy = 0;
    const sh = getActiveShrine(state.w, worldIdx);
    selectedSlots = [];
    document.getElementById('shrine-badge').textContent = sh.badge;
    document.getElementById('shrine-title').textContent = sh.title;
    document.getElementById('shrine-desc').textContent = sh.desc;
    document.getElementById('spell-feedback').textContent = '';
    const pnWrap = document.getElementById('pet-name-wrap');
    pnWrap.style.display = sh.isPetNaming ? 'block' : 'none';
    if (sh.isPetNaming) document.getElementById('pet-name-input').value = studentSave.pupName || 'String';
    renderShrineUI();
    document.getElementById('shrine-modal').classList.add('open');
  }
  function renderShrineUI() {
    const sh = getActiveShrine(state.w, worldIdx);
    const tray = document.getElementById('code-tray');
    const bank = document.getElementById('chip-bank');
    tray.innerHTML = ''; bank.innerHTML = '';
    if (selectedSlots.length === 0) {
      tray.innerHTML = '<span style="color:#94a3b8;font-size:13px;">Tap code blocks below in order...</span>';
    } else {
      selectedSlots.forEach((chipIdx, pos) => {
        const ch = sh.chips[chipIdx];
        const b = document.createElement('button');
        b.className = `chip ${ch.kind}`; b.textContent = ch.text;
        b.addEventListener('click', () => { ensureAudio(); sfx.coin(); selectedSlots.splice(pos, 1); renderShrineUI(); });
        tray.appendChild(b);
      });
    }
    sh.chips.forEach((ch, idx) => {
      const b = document.createElement('button');
      b.className = `chip ${ch.kind}` + (selectedSlots.includes(idx) ? ' used' : '');
      b.textContent = ch.text;
      b.addEventListener('click', () => {
        if (selectedSlots.includes(idx)) return;
        ensureAudio(); sfx.coin(); selectedSlots.push(idx);
        document.getElementById('spell-feedback').textContent = '';
        renderShrineUI();
      });
      bank.appendChild(b);
    });
  }
  function castSpell() {
    ensureAudio();
    const sh = getActiveShrine(state.w, worldIdx);
    const picked = selectedSlots.map(i => sh.chips[i].text);
    const ok = picked.length === sh.answer.length && picked.every((t, i) => t === sh.answer[i]);
    if (ok) {
      if (sh.isPetNaming) {
        const typed = (document.getElementById('pet-name-input').value || '').trim().slice(0, 12);
        studentSave.pupName = typed || 'String';
        persistStudentSave(true);
      }
      state.shrineSolved = true; state.bridgeReveal = 0; state.bridgePoppedCount = 0;
      state.kai.cheerTimer = 1.1;
      document.getElementById('shrine-modal').classList.remove('open');
      modalOpen = false; bgm.sync();
      addScore(300, sh.x + 24, sh.y - 20, '✨ SPELL +300!'); sfx.orb(); updateHud();
      spawnParticles(sh.x + 24, sh.y + 10, '#f7c852', 26, 220);
      showToast(sh.isPetNaming ? `🐶 pup = "${studentSave.pupName}" — Rainbow Bridge woven!` : sh.successToast, 3400);
    } else {
      sfx.wobble();
      document.getElementById('spell-feedback').textContent = '✨ Almost! Check the order of the code blocks and try again!';
    }
  }

  // --- 11-Spell Campaign Map UI ---
  function openMapModal() {
    modalOpen = true; bgm.sync();
    keys.left = keys.right = keys.jump = false;
    const fBtn = document.getElementById('syl-foundations');
    const aBtn = document.getElementById('syl-full');
    if (fBtn && aBtn) {
      fBtn.classList.toggle('active', studentSave.syllabusMode !== 'full');
      aBtn.classList.toggle('active', studentSave.syllabusMode === 'full');
      fBtn.onclick = () => { studentSave.syllabusMode = 'foundations'; persistStudentSave(true); openMapModal(); showToast('🎓 Syllabus: Foundations (No def/loops)', 2200); };
      aBtn.onclick = () => { studentSave.syllabusMode = 'full'; persistStudentSave(true); openMapModal(); showToast('🎓 Syllabus: Full Python (+ for & lists)', 2200); };
    }
    const grid = document.getElementById('map-grid');
    grid.innerHTML = '';
    CAMPAIGN_11.forEach(item => {
      const playable = item.worldIdx >= 0;
      const done = playable && !!studentSave.completed[item.worldIdx];
      const stars = playable ? (studentSave.bestStars[item.worldIdx] || 0) : 0;
      const bScore = studentSave.bestScores[item.worldIdx] || 0;
      const bTime = studentSave.bestTimes[item.worldIdx];
      const mDone = !!studentSave.missionsDone[item.worldIdx];
      const medal = bTime != null ? getMedal(bTime, WORLDS[item.worldIdx]).icon : '';
      const spellTxt = (studentSave.syllabusMode !== 'full' && item.worldIdx === 8) ? 'if + > compare'
        : ((studentSave.syllabusMode !== 'full' && item.worldIdx === 9) ? 'vars + math' : item.spell);
      const div = document.createElement('div');
      div.className = 'map-node' + (playable ? ' playable' : ' locked') + (playable && item.worldIdx === worldIdx ? ' current' : '');
      div.innerHTML = `
        <div class="mn-top"><span>Ch. ${item.ch} ${medal}${mDone ? '💚' : ''}${studentSave.tricksterDone[item.worldIdx] ? '😈' : ''}${studentSave.spicyDone[item.worldIdx] ? '👑' : ''}${studentSave.skyStars && studentSave.skyStars[item.worldIdx] ? '⭐' : ''}</span><span>${playable ? (done ? '★'.repeat(Math.max(1, stars)) : '▶ PLAY') : '🔒 Soon'}</span></div>
        <div class="mn-name">${item.title}</div>
        <div class="mn-spell">${spellTxt}</div>
        ${bScore > 0 ? `<div class="mn-meta"><span>🏆 ${bScore}</span><span>⏱ ${formatTime(bTime || 0)}</span></div>` : ''}
      `;
      if (playable) {
        div.addEventListener('click', () => {
          ensureAudio();
          document.getElementById('map-modal').classList.remove('open');
          document.getElementById('start-modal').classList.remove('open');
          started = true; modalOpen = false; bgm.sync();
          initWorld(item.worldIdx);
        });
      }
      grid.appendChild(div);
    });
    document.getElementById('map-modal').classList.add('open');
  }

  // --- Student Save Modal UI ---
  function openSaveModal() {
    studentSave.totalCoins = Math.max(studentSave.totalCoins, state.coins);
    persistStudentSave(false);
    modalOpen = true; bgm.sync();
    keys.left = keys.right = keys.jump = false;
    const doneCount = Object.keys(studentSave.completed).length;
    const starSum = Object.values(studentSave.bestStars).reduce((a, b) => a + b, 0);
    document.getElementById('save-summary').textContent =
      `Saved at ${studentSave.savedAt} • ${doneCount}/11 Worlds Cleared • ${starSum} Stars • ${studentSave.totalCoins} Coins • Pup: ${studentSave.pupName}`;
    document.getElementById('save-code-out').value = encodeSaveCode();
    document.getElementById('save-code-in').value = '';
    document.getElementById('save-modal').classList.add('open');
  }

  // --- Active Platforms Helper ---
  function getActivePlatforms() {
    const list = state.platforms.filter(p => {
      if (p.type === 'phase') return (p.phase === 'blue') === state.phaseBlue;
      if (state.tricks && state.tricks.crumble.length > 0 && (p.type === 'float' || p.type === 'floating')) {
        const covered = state.tricks.crumble.some(cc => Math.abs(cc.y - p.y) < 12 && cc.x < p.x + p.w && cc.x + cc.w > p.x);
        if (covered) return false;
      }
      if (state.sky && state.sky.skyCrumble && state.sky.skyCrumble.length > 0 && p.type === 'sky') {
        const coveredSky = state.sky.skyCrumble.some(cc => Math.abs(cc.y - p.y) < 12 && cc.x < p.x + p.w && cc.x + cc.w > p.x);
        if (coveredSky) return false;
      }
      return true;
    });
    for (const pl of state.plates) { if (pl.lit && pl.bridge) list.push(pl.bridge); }
    for (let i = 0; i < state.bridgePoppedCount; i++) {
      list.push({ ...state.w.bridgeBlocks[i], type: 'bridge' });
    }
    for (const b of state.bopBlocks) list.push({ x: b.x, y: b.y + b.bumpY, w: b.w, h: b.h, type: 'bopRef' });
    if (state.tricks) {
      for (const cc of state.tricks.crumble) {
        if (!cc.gone) list.push({ x: cc.x, y: cc.y, w: cc.w, h: cc.h, type: 'crumbleRef', cc });
      }
    }
    if (state.sky && state.sky.skyCrumble) {
      for (const cc of state.sky.skyCrumble) {
        if (!cc.gone) list.push({ x: cc.x, y: cc.y, w: cc.w, h: cc.h, type: 'crumbleRef', cc, isSky: true });
      }
    }
    if (state.tempClouds && state.tempClouds.length > 0) {
      for (const tc of state.tempClouds) list.push(tc);
    }
    return list;
  }


  function openNpcMissionModal() {
    if (!state || modalOpen || state.won) return;
    const m = state.mission;
    if (!m) return;
    modalOpen = true; bgm.sync();
    keys.left = keys.right = keys.jump = false;
    state.kai.vx = 0;
    document.getElementById('npc-badge').textContent = m.done ? '💚 KINDNESS MISSION COMPLETE!' : (m.active ? `💚 IN PROGRESS (${m.got}/${m.total})` : '💚 KINDNESS SIDE-MISSION');
    document.getElementById('npc-title').textContent = `${m.icon} ${m.title}`;
    document.getElementById('npc-story').textContent = m.done
      ? `${m.npc}: "Thank you so much, Hero Kai! Your kindness made our whole valley glow!"`
      : `${m.npc}: "${m.story}"`;
    const pName = m.rewardPower === 'feather' ? '🪶 Wind Feather' : (m.rewardPower === 'magnet' ? '🧲 Lotus Magnet' : '🫧 Harmony Shield');
    document.getElementById('npc-reward').innerHTML = m.done
      ? `<strong>✅ Reward Claimed:</strong> +500 Kindness Score &bull; ${pName} &bull; 💚 Map Badge`
      : `<strong>Mission Goal:</strong> Collect 3 ${m.icon} ${m.short} across the valley<br><strong>Reward:</strong> +500 Kindness Score + ${pName} + 💚 Map Badge`;
    const accBtn = document.getElementById('btn-accept-mission');
    accBtn.style.display = (m.active || m.done) ? 'none' : 'inline-flex';
    document.getElementById('npc-modal').classList.add('open');
  }
  document.getElementById('npc-talk-btn').addEventListener('click', () => { ensureAudio(); openNpcMissionModal(); });
  document.getElementById('btn-close-npc').addEventListener('click', () => {
    document.getElementById('npc-modal').classList.remove('open');
    modalOpen = false; bgm.sync();
  });
  document.getElementById('btn-accept-mission').addEventListener('click', () => {
    ensureAudio();
    state.mission.active = true;
    document.getElementById('npc-modal').classList.remove('open');
    modalOpen = false; bgm.sync();
    sfx.star(); updatePowerBar();
    showToast(`${state.mission.icon} Mission Accepted! Find 3 ${state.mission.short} for +500 pts!`, 3000);
  });

  // --- Controls ---
  function triggerJump() {
    if (!started || modalOpen || state.won) return;
    const k = state.kai;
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
    const ap = state.activePower || {};
    if (ap.ember > 0 && !k.onMount && !k.onBoat && !k.onZip) {
      k.vy = Math.min(k.vy, -245); k.onGround = false;
      k.sx = 0.9; k.sy = 1.14;
      spawnParticles(k.x + k.w / 2, k.y + k.h - 4, '#fb923c', 7, 110);
      sfx.dragonWhoosh();
      return;
    }
    if (k.onGround || k.coyote > 0) {
      if (ap.toadstool > 0) {
        state.toadChain = state.toadWindow > 0 ? Math.min(3, state.toadChain + 1) : 1;
        state.toadWindow = 0;
        k.vy = [-595, -665, -740][state.toadChain - 1];
        k.onGround = false; k.coyote = 0; k.sx = 0.74; k.sy = 1.32;
        sfx.toadBoing(state.toadChain);
        spawnParticles(k.x + k.w / 2, k.y + k.h, '#fca5a5', 14, 165);
        addFloatText(k.x + k.w / 2, k.y - 12, state.toadChain >= 2 ? `🍄 SUPER HOP x${state.toadChain}!` : '🍄 BOING!', '#fecaca');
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
      state.tempClouds.push({ x: Math.round(k.x + k.w / 2 - 48), y: Math.round(k.y + k.h + 2), w: 96, h: 18, life: 4.5, maxLife: 4.5, type: 'tempCloud' });
      sfx.stagLeap();
      spawnParticles(k.x + k.w / 2, k.y + k.h, '#7dd3fc', 16, 150);
      addFloatText(k.x + k.w / 2, k.y - 10, '🦌 SKY STEP!', '#bae6fd');
    } else if ((ap.feather > 0 || ap.starlight > 0) && k.airJumps > 0) {
      const isStar = ap.starlight > 0 && ap.feather <= 0;
      k.vy = isStar ? -480 : -545; k.airJumps--;
      k.sx = 0.8; k.sy = 1.26;
      if (isStar) sfx.starlightAura(); else sfx.jump();
      spawnParticles(k.x + k.w / 2, k.y + k.h, isStar ? '#c084fc' : '#fde047', 12, 130);
      addFloatText(k.x + k.w / 2, k.y - 10, isStar ? '✨ MOON HOP!' : '🪶 DOUBLE JUMP!', isStar ? '#f3e8ff' : '#fef08a');
    }
  }
  function triggerDash() {
    if (!started || modalOpen || state.won) return;
    const k = state.kai;
    if (k.dashCd <= 0) {
      k.dashTimer = 0.16; k.dashCd = 0.65;
      k.vx = k.facing * 540; k.vy = Math.min(k.vy, 0);
      k.sx = 1.26; k.sy = 0.8;
      sfx.dash();
      spawnParticles(k.x + k.w / 2, k.y + k.h / 2, '#38bdf8', 9, 140);
    }
  }

  // --- Update Loop ---
  function update(dt) {
    if (!started || modalOpen || state.won) return;
    if (freezeTimer > 0) { freezeTimer -= dt; return; }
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
        apU.emberGlide = 1.5;
        sfx.featherGlide();
        spawnParticles(state.kai.x + state.kai.w / 2, state.kai.y + state.kai.h / 2, '#fde047', 18, 145);
        showToast('🪶 Ember zoomed ahead! Safe 1.5s Feather-Glide down!', 2200);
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
      state.tempClouds.forEach(tc => { tc.life -= dt; });
      state.tempClouds = state.tempClouds.filter(tc => tc.life > 0);
    }
    if (state.stompWaves.length > 0) {
      state.stompWaves.forEach(sw => { sw.r += 340 * dt; sw.life -= dt; });
      state.stompWaves = state.stompWaves.filter(sw => sw.life > 0);
    }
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
          rl.idx = SURPRISE_CYCLE.indexOf(rl.targetKind);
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
      if (p.bounceT > 0) p.bounceT = Math.max(0, p.bounceT - dt);
      if (state.tricks && state.tricks.crumble.length > 0 && p.type === 'float' &&
          state.tricks.crumble.some(cc => Math.abs(cc.y - p.y) < 12 && cc.x < p.x + p.w && cc.x + cc.w > p.x)) continue;
      p.prevX = p.x; p.prevY = p.y;
      if (p.type === 'moving') {
        const t = (Math.sin(state.time * p.spd) + 1) * 0.5;
        p.x = p.ax + (p.bx - p.ax) * t;
        p.y = p.ay + (p.by - p.ay) * t;
      } else if (p.type === 'orbit') {
        const a = p.ang + state.time * p.spd;
        p.x = p.cx + Math.cos(a) * p.rx - p.w / 2;
        p.y = p.cy + Math.sin(a) * p.ry - p.h / 2;
      }
    }

    const targetMist = state.w.misty ? Math.max(0, 0.16 * (1 - getBloomPct() / 100)) : 0;
    state.mistAlpha += (targetMist - state.mistAlpha) * Math.min(1, dt * 3);

    // Animated Bridge Reveal
    if (state.shrineSolved && state.bridgeReveal < 2) {
      state.bridgeReveal += dt;
      const expected = Math.min(state.w.bridgeBlocks.length, Math.floor(state.bridgeReveal / 0.26) + 1);
      while (state.bridgePoppedCount < expected) {
        const b = state.w.bridgeBlocks[state.bridgePoppedCount];
        sfx.stack(state.bridgePoppedCount);
        spawnParticles(b.x + b.w / 2, b.y + 12, '#f7c852', 14, 160);
        addFloatText(b.x + b.w / 2, b.y - 10, b.label, '#fef08a');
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
      if (state.afterimages.length < 10) state.afterimages.push({ x: k.x, y: k.y, facing: k.facing, alpha: 0.55, mountKind: apU.ember > 0 ? 'ember' : (apU.capy > 0 ? 'capy' : (apU.stag > 0 ? 'stag' : null)) });
    } else {
      const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const isEmberFly = apU.ember > 0 && !k.onMount && !k.onBoat && !k.onZip;
      const maxSpd = isEmberFly ? 330 : (apU.capy > 0 ? Math.round(275 * 1.45) : (apU.stag > 0 ? Math.round(275 * 1.25) : (apU.toadstool > 0 ? 305 : (apU.golem > 0 ? 250 : 275))));
      const accel  = isEmberFly ? 2100 : (apU.capy > 0 ? Math.round(1750 * 1.45) : (apU.stag > 0 ? 2150 : (apU.toadstool > 0 ? 1950 : (apU.golem > 0 ? 1600 : 1750))));
      if (move !== 0) {
        if (k.onGround && move !== (k.prevFacing || k.facing) && Math.abs(k.vx) > 95 && !reducedMotion) {
          k.sx = 1.14; k.sy = 0.90;
          spawnParticles(k.x + k.w / 2, k.y + k.h - 2, 'rgba(231,211,176,0.9)', 3, 72);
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
    if (k.climbCd <= 0 && !k.onMount && !k.onZip) {
      for (const cl of allClimbables) {
        if (k.x + k.w > cl.x - 10 && k.x < cl.x + cl.w + 10 && k.y + k.h >= cl.topY - 8 && k.y <= cl.botY + 8) {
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
        const targetX = onClimbable.x + onClimbable.w / 2 - k.w / 2;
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
          if (p.type === 'moving' || p.type === 'orbit') { k.x += (p.x - p.prevX); k.y += (p.y - p.prevY); }
          if (p.type === 'conveyor') { k.x += p.dir * p.speed * dt; }
          if (!wasGround) {
            k.sx = 1.2; k.sy = 0.84;
            k.landTimer = 0.16;
            if (p.type === 'ground' && state.sproutedFlowers.length < 36) {
              state.sproutedFlowers.push({ x: k.x + k.w / 2 + (Math.random() - 0.5) * 18, y: p.y, s: 0.2 });
            }
            if (apU.golem > 0 && prevVyLand > 220) {
              const gx = k.x + k.w / 2, gy = p.y;
              state.stompWaves.push({ x: gx, y: gy, r: 12, life: 0.45, maxLife: 0.45 });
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
        const finishSkyQuest = (cx, cy, msg) => {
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
        if (sq.type === 'bell_relay') {
          if (sq.started) {
            sq.timer -= dt;
            if (sq.timer <= 0) {
              sq.started = false; sq.timer = 0;
              sq.targets.forEach(t => { t.lit = false; });
              showToast('🔔 Sky Bell Relay reset — climb up & try again!', 2000);
            }
          }
          for (const t of sq.targets) {
            if (t.ringT > 0) t.ringT = Math.max(0, t.ringT - dt * 2);
            if (!t.lit && Math.hypot(kcx - t.x, kcy - t.y) < 38) {
              t.lit = true; t.ringT = 1; sfx.star();
              if (!sq.started) { sq.started = true; sq.timer = sq.maxTime; }
              spawnParticles(t.x, t.y, '#fde047', 16, 170);
              addFloatText(t.x, t.y - 20, '🔔 DING!', '#fef08a');
            }
          }
          if (sq.targets.every(t => t.lit)) {
            finishSkyQuest(kcx, kcy, `⭐ ${sq.title} Complete! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'lantern_light' || sq.type === 'ring_glide') {
          for (const t of sq.targets) {
            if (!t.lit && Math.hypot(kcx - t.x, kcy - t.y) < 38) {
              t.lit = true; sfx.coin();
              spawnParticles(t.x, t.y, '#fde047', 14, 150);
              addFloatText(t.x, t.y - 18, sq.type === 'lantern_light' ? '🏮 LIT!' : '✨ WHOOSH!', '#fef08a');
            }
          }
          if (sq.targets.every(t => t.lit)) {
            finishSkyQuest(kcx, kcy, `⭐ ${sq.title} Complete! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'parcel_drop') {
          if (!sq.carrying && Math.hypot(kcx - sq.pickup.x, kcy - sq.pickup.y) < 38) {
            sq.carrying = true; sfx.coin();
            addFloatText(sq.pickup.x, sq.pickup.y - 18, '📦 GOT PARCEL!', '#fde047');
            showToast('📦 Sky Parcel picked up! Deliver it to the Roof Basket!', 2400);
          } else if (sq.carrying && Math.hypot(kcx - sq.basket.x, kcy - sq.basket.y) < 42) {
            finishSkyQuest(sq.basket.x, sq.basket.y, `⭐ ${sq.title} Delivered! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'prism_puzzle') {
          if (Math.hypot(kcx - sq.crown.x, kcy - sq.crown.y) < 38) {
            finishSkyQuest(sq.crown.x, sq.crown.y, `⭐ ${sq.title} Claimed! +10 🪙 & Sky Star!`);
          }
        } else if (sq.type === 'oven_bell') {
          if (sq.bell.ringT > 0) sq.bell.ringT = Math.max(0, sq.bell.ringT - dt * 2);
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
        const litCount = state.bells.filter(b => b.lit).length;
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
    function getSafeRespawn(targetX, fallbackY) {
      const plats = getActivePlatforms().filter(p => p.type !== 'bopRef' && p.type !== 'phase' && p.type !== 'crumbleRef' && !p.isSky && p.w >= 60);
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
            k.vy = -590; k.sx = 0.8; k.sy = 1.25; freezeTimer = 0.045;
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
      let tx = k.x - k.facing * 52, ty = k.y + 20;
      for (const c of state.coinsList) {
        if (!c.got && Math.hypot(c.x - state.pup.x, c.y - state.pup.y) < 115) {
          tx = c.x - 16; ty = c.y - 16;
          if (Math.hypot(c.x - (state.pup.x + 18), c.y - (state.pup.y + 18)) < 26) {
            c.got = true; state.coins++; studentSave.totalCoins++; sfx.coin(); updateHud();
            spawnParticles(c.x, c.y, '#f7c852', 8, 100);
            addFloatText(c.x, c.y - 12, `🐶 ${studentSave.pupName} fetched!`, '#fde047');
          }
          break;
        }
      }
      const pp = state.pup;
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
      if (pupSpd > 90 && !reducedMotion && Math.random() < 0.14) {
        spawnParticles(pp.x + 20 - pp.facing * 12, pp.y + 32, 'rgba(231,211,176,0.75)', 1, 36);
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
          const step = 620 * dt;
          if (d <= step + 8) {
            pet.x = kcx; pet.y = kcy;
            pet.target.x = kcx; pet.target.y = kcy;
            pet.mode = 'orbit'; pet.target = null;
          } else {
            pet.x += (dx / d) * step;
            pet.y += (dy / d) * step;
            pet.target.x = pet.x; pet.target.y = pet.y;
          }
          if (Math.random() < 0.5) spawnParticles(pet.x, pet.y, '#fde047', 1, 50);
        }
      } else {
        // Scan uncollected collectibles within 240px radius of Kai
        let best = null, bestD = 240;
        const scan = (arr) => {
          for (const it of arr) {
            if (it.got) continue;
            const d = Math.hypot(it.x - kcx, it.y - kcy);
            if (d <= bestD) { bestD = d; best = it; }
          }
        };
        scan(state.orbsList);
        scan(state.starsList);
        if (state.mission && state.mission.active && !state.mission.done) scan(state.mission.items);
        if (state.bonusRush && state.bonusRush.active) scan(state.bonusRush.coins);
        scan(state.rainbowCoins);
        if (state.petEvent && state.petEvent.active && state.petEvent.type === 'parade') scan(state.petEvent.items);
        scan(state.coinsList);
        if (best) {
          pet.mode = 'fetch'; pet.target = best;
          const dx = best.x - pet.x, dy = best.y - pet.y;
          const d = Math.hypot(dx, dy);
          pet.facing = dx >= 0 ? 1 : -1;
          if (d < 24) {
            pet.mode = 'return';
            sfx.petZip();
            spawnParticles(best.x, best.y, '#facc15', 10, 120);
          } else {
            const step = 540 * dt;
            pet.x += (dx / d) * Math.min(step, d);
            pet.y += (dy / d) * Math.min(step, d);
            if (Math.random() < 0.35) spawnParticles(pet.x, pet.y, '#fef08a', 1, 40);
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
      const tx = k.x + k.w / 2 + k.facing * 78;
      const ty = k.y - 30 + (reducedMotion ? 0 : Math.sin(state.time * 5) * 8);
      ow.facing = k.facing;
      ow.x = damp(ow.x, tx, 6.8, dt);
      ow.y = damp(ow.y, ty, 6.8, dt);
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
            if (bp.got) { bp.birdY -= 72 * dt; continue; }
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
      if (foundNpc && !modalOpen && !state.won) {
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
    if (!state.shrineSolved && Math.hypot((k.x + k.w/2) - (sh.x + 24), (k.y + k.h/2) - (sh.y + 20)) < 56) {
      openShrine();
    }

    // v8.5 Rideable Golden Cloud-Dragon Kite (Vol. 1 Canon-Safe Sky-Mount!)
    for (const m of (state.skyMounts || [])) {
      if (m.cd > 0) m.cd = Math.max(0, m.cd - dt);
      if (m.burstT > 0) m.burstT = Math.max(0, m.burstT - dt);
      if (m.riding) {
        const spdMul = (keys.right ? 1.45 : (keys.left ? 0.55 : 1.0)) * (m.burstT > 0 ? 1.65 : 1.0);
        if (k.dashTimer > 0 && m.burstT <= 0) { m.burstT = 0.45; sfx.dragonWhoosh(); spawnParticles(m.x, m.y + 10, '#fde047', 16, 170); }
        m.t = Math.min(1, m.t + dt * m.speed * spdMul);
        const targetLift = keys.up ? -34 : 0;
        m.liftY += (targetLift - m.liftY) * Math.min(1, dt * 7);
        m.x = m.x0 + (m.x1 - m.x0) * m.t;
        m.y = m.y0 + (m.y1 - m.y0) * m.t - Math.sin(m.t * Math.PI) * m.arcH + m.liftY;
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
          m.y = m.y0 + (m.y1 - m.y0) * m.t - Math.sin(m.t * Math.PI) * (m.arcH * 0.6);
          if (m.t <= 0) m.returning = false;
        } else {
          m.x = m.x0;
          m.y = m.y0 + (reducedMotion ? 0 : Math.sin(state.time * 2.8) * 7);
        }
        if (!k.onMount && !k.onZip && m.cd <= 0 && !m.returning && Math.hypot((k.x + k.w / 2) - m.x, (k.y + k.h / 2) - m.y) < 56) {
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
        b.t = Math.min(1, b.t + dt * b.speed * spdMul);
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
        if (!k.onZip && !k.onMount && z.cd <= 0 && Math.hypot((k.x + k.w / 2) - zx, (k.y + 10) - zy) < 42) {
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
      if (bs.compressT > 0) bs.compressT = Math.max(0, bs.compressT - dt);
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
      const candidates = nodes.map(n => ({ x: Math.max(minX, Math.min(maxX, n.x)), y: n.y }));
      const randGroundX = Math.round(minX + Math.random() * Math.max(40, maxX - minX));
      candidates.push({ x: randGroundX, y: gY });
      // Filter spots at least 115px away from both current flag & Kai, preferring spots further along on dodge 1 & 2
      const farEnough = candidates.filter(c => Math.hypot(c.x - fp.x, c.y - fp.y) >= 115 && Math.hypot(c.x - (k.x + k.w / 2), c.y - k.y) >= 105);
      const further = farEnough.filter(c => c.x > fp.x + 55);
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
      state.won = true; modalOpen = true; bgm.sync(); sfx.win();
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

      document.getElementById('win-badge').textContent = `${medal.icon} ${medal.label} • WORLD ${state.w.ch}`;
      document.getElementById('win-title').textContent = state.w.ch === 11 ? 'The Bug King & Mantis Are Free!' : `${state.w.name} Shines!`;
      document.getElementById('win-desc').textContent = state.w.ch === 11
        ? 'You calmed the Bug King with Kindness, freed the Baby Praying Mantis, and saved all of Pythonia!'
        : `Progress auto-saved! Bloomed ${getBloomPct()}% of ${state.w.name} with zero violence!`;
      document.getElementById('win-stats').innerHTML =
        `<strong>⏱ Time:</strong> ${formatTime(state.elapsed)} (${medal.icon} Par ${state.w.parGold}s) &bull; <strong>🏆 Total Score:</strong> ${finalScore}${isNewBest ? ' <span style="color:#4ade80;">NEW BEST!</span>' : ''}<br>` +
        `<strong>⚡ Speed Bonus:</strong> +${speedBonus} &bull; <strong>💖 No-Damage:</strong> +${noDmgBonus} &bull; <strong>⭐ Stars:</strong> ${state.starsGot}/${state.starsList.length} &bull; <strong>🪙 Coins:</strong> ${state.coins}`;
      document.getElementById('btn-next-world').textContent = worldIdx + 1 < WORLDS.length ? `▶ Next: ${WORLDS[worldIdx + 1].name}` : '🗺️ Open 11-Spell Map';
      document.getElementById('win-modal').classList.add('open');
    }

    state.sproutedFlowers.forEach(f => { f.s = Math.min(1, f.s + dt * 3.5); });
    state.floatingTexts.forEach(ft => { ft.y -= 34 * dt; ft.life -= dt; });
    state.floatingTexts = state.floatingTexts.filter(ft => ft.life > 0);
    state.particles.forEach(pt => { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 320 * dt; pt.life -= dt; });
    state.particles = state.particles.filter(pt => pt.life > 0);
    state.afterimages.forEach(a => a.alpha -= dt * 3.5);
    state.afterimages = state.afterimages.filter(a => a.alpha > 0);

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

  // --- Sprite-First World Draw Helpers (Zero Stick-Figure/SVG Objects!) ---
  function drawStall(c) {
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
    ctx.fillText(c.sign, sw * 0.5, -sh + 2);
    ctx.restore();
  }

  function drawNPC(npc, bloomed) {
    const near = Math.abs((state.kai.x + 22) - npc.x) < 185;
    const ph = state.time * 3.8 + npc.x * 0.05;
    const breathe = reducedMotion ? 0 : (Math.sin(ph) * 0.032 + Math.sin(ph * 2.1) * 0.011);
    const sway = reducedMotion ? 0 : Math.sin(ph * 0.7) * (near || bloomed ? 0.045 : 0.022);
    const greetHop = (!reducedMotion && (near || bloomed)) ? -Math.abs(Math.sin(state.time * (bloomed ? 7.5 : 9) + npc.x * 0.02)) * (bloomed ? 3.2 : 4.2) : 0;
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
    if (state.mission && !state.mission.active && !state.mission.done && npc === state.w.npcs[0]) {
      const qBob = reducedMotion ? 0 : Math.sin(state.time * 5.5) * 4;
      const qy = -targetH - 58 + qBob;
      ctx.fillStyle = '#059669'; ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-36, qy, 72, 20, 999); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ecfdf5'; ctx.font = '900 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('💬 QUEST!', 0, qy + 13.5);
    }
    if (Math.abs((state.kai.x + 22) - npc.x) < 185) {
      const msg = bloomed ? npc.happyMsg : npc.quietMsg;
      ctx.font = '800 11.5px sans-serif';
      const tw = ctx.measureText(msg).width + 20;
      const by = -targetH - 34;
      const viewW = canvas.clientWidth || 390;
      const minWorldX = state.camX + tw / 2 + 10;
      const maxWorldX = state.camX + Math.max(tw + 20, viewW) - tw / 2 - 10;
      const clampDx = Math.max(minWorldX, Math.min(maxWorldX, npc.x)) - npc.x;
      ctx.fillStyle = 'rgba(255,255,255,0.96)'; ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(clampDx - tw / 2, by, tw, 26, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0f1933'; ctx.textAlign = 'center';
      ctx.fillText(msg, clampDx, by + 17);
    }
    ctx.restore();
  }

  function drawKaiSprite(x, y, facing, sx, sy, alpha = 1, forceMount = null) {
    const k = state.kai;
    const spd = Math.abs(k.vx);
    const mT = k.mountAnimT || 0;
    const apD = state.activePower || {};
    const allowMount = !k.onMount && !k.onBoat && !k.onZip;
    const activeMount = forceMount || (alpha === 1 && allowMount
      ? (apD.ember > 0 ? 'ember' : (apD.capy > 0 ? 'capy' : (apD.golem > 0 ? 'golem' : (apD.toadstool > 0 ? 'toadstool' : (apD.stag > 0 ? 'stag' : null)))))
      : null);

    ctx.save();
    ctx.globalAlpha = alpha * (alpha === 1 && k.wobbleTimer > 0 && Math.floor(state.time * 18) % 2 === 0 ? 0.58 : 1);
    if (alpha === 1 && k.onGround) {
      ctx.fillStyle = 'rgba(43,27,18,0.24)';
      ctx.beginPath(); ctx.ellipse(x + k.w / 2, y + k.h - 1, activeMount ? 26 : 18, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // --- 1. Ember the Baby Red Dragon (4-frame ping-pong wingbeat + 60 FPS lift surge) ---
    if (activeMount === 'ember') {
      const fIdx = EMBER_FLY_FRAMES[Math.floor(mT) % EMBER_FLY_FRAMES.length];
      const phase = mT * Math.PI * 0.66;
      const lift = reducedMotion ? 0 : Math.sin(phase) * 4.5;
      const flapSq = reducedMotion ? 0 : Math.cos(phase) * 0.035;
      const tilt = reducedMotion ? 0 : Math.max(-0.20, Math.min(0.20, k.vy * 0.00055 + (k.vx * facing) * 0.00018));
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
      const fIdx = !k.onGround ? ((k.vy < 0) ? 6 : 7) : (moving ? CAPY_RUN_FRAMES[Math.floor(mT) % CAPY_RUN_FRAMES.length] : (Math.floor(state.time * 4) % 2));
      const gallopTilt = (!reducedMotion && moving) ? Math.sin(mT * Math.PI * 0.5) * 0.045 : (!k.onGround && !reducedMotion ? Math.max(-0.12, Math.min(0.12, k.vy * 0.00025)) : 0);
      const bounceY = (!reducedMotion && moving) ? -Math.abs(Math.sin(mT * Math.PI * 0.5)) * 3.8 : 0;
      const dh = 92;
      ctx.translate(x + k.w / 2, y + k.h + bounceY);
      ctx.scale(facing * sx, sy);
      ctx.rotate(gallopTilt);
      if (alpha === 1) { ctx.shadowColor = 'rgba(132, 204, 22, 0.45)'; ctx.shadowBlur = 9; }
      if (drawCell4x4(capyOtterAnimImg, fIdx, -dh / 2, -dh + 10, dh, dh)) {
        // Iconic tiny green sprout leaf bobbing smoothly at 60 FPS on Capybara's brow
        const leafSway = reducedMotion ? 0 : Math.sin(state.time * (moving ? 18 : 7)) * (moving ? 0.35 : 0.14) - Math.min(0.32, spd * 0.0009);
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
      const cheer = k.cheerTimer > 0 || state.won;
      const fIdx = activeMount === 'golem'
        ? (cheer ? 7 : (!k.onGround ? 6 : (moving ? [4, 5, 6, 5][Math.floor(mT) % 4] : [4, 5][Math.floor(state.time * 3.5) % 2])))
        : (cheer ? 11 : (!k.onGround ? 10 : (moving ? [8, 9, 10, 9][Math.floor(mT) % 4] : [8, 9][Math.floor(state.time * 4) % 2])));
      const bobY = (!reducedMotion && moving) ? -Math.abs(Math.sin(mT * Math.PI * 0.5)) * (activeMount === 'golem' ? 2.6 : 4.2) : 0;
      const tilt = reducedMotion ? 0 : (activeMount === 'stag' && !k.onGround ? -0.10 : (moving ? Math.sin(mT * Math.PI * 0.5) * 0.04 : 0));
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

    // --- 4. Bouncy Toadstool (60 FPS continuous elastic spring squash & wobble) ---
    if (activeMount === 'toadstool' && power90Img.complete && power90Img.naturalWidth > 0) {
      const mr = POWER90_RECTS.toadstool;
      const dh = 88, dw = Math.round(dh * (mr.sw / mr.sh));
      const moving = k.onGround && spd > 20;
      const sq = reducedMotion ? 0 : Math.sin(k.toadPhase || 0) * (moving ? 0.10 : 0.055);
      const tilt = reducedMotion ? 0 : Math.cos(k.toadPhase || 0) * (moving ? 0.065 : 0.025);
      const hopY = (!reducedMotion && moving) ? -Math.abs(Math.sin((k.toadPhase || 0) * 0.5)) * 5 : 0;
      ctx.translate(x + k.w / 2, y + k.h + hopY);
      ctx.scale(facing * sx * (1 - sq), sy * (1 + sq));
      ctx.rotate(tilt);
      if (alpha === 1) { ctx.shadowColor = 'rgba(248, 113, 113, 0.55)'; ctx.shadowBlur = 10; }
      ctx.drawImage(power90Img, mr.sx, mr.sy, mr.sw, mr.sh, -dw / 2, -dh + 8, dw, dh);
      ctx.restore();
      return;
    }

    // --- 5. Unmounted Hero Kai: 16-Frame High-FPS State Machine + 60 FPS Micro-Stride & Tilt ---
    let sheet = kaiIdleImg, cellIdx = 0;
    if (k.cheerTimer > 0 || state.won) {
      sheet = kaiReactImg; cellIdx = KAI_CHEER_FRAMES[Math.floor(state.time * 14) % KAI_CHEER_FRAMES.length];
    } else if (k.wobbleTimer > 0) {
      sheet = kaiReactImg; cellIdx = KAI_BONK_FRAMES[Math.floor(state.time * 14) % KAI_BONK_FRAMES.length];
    } else if (k.climbing) {
      sheet = kaiJumpImg; cellIdx = KAI_CLIMB_FRAMES[Math.floor(state.time * (Math.abs(k.vy) > 10 ? 14 : 5)) % KAI_CLIMB_FRAMES.length];
    } else if (k.dashTimer > 0 || (k.onGround && spd > 215)) {
      sheet = kaiSprintImg; cellIdx = Math.floor(k.animT) % 16;
    } else if (!k.onGround) {
      sheet = kaiJumpImg;
      const airSet = k.vy < -320 ? [2, 3, 4] : (k.vy < -90 ? [5, 6, 7] : (k.vy <= 90 ? [7, 8, 9] : [9, 10, 11]));
      cellIdx = airSet[Math.floor(state.time * 16) % airSet.length];
    } else if ((k.landTimer || 0) > 0 && spd < 45) {
      sheet = kaiJumpImg;
      cellIdx = KAI_LAND_FRAMES[Math.min(KAI_LAND_FRAMES.length - 1, Math.floor((1 - k.landTimer / 0.16) * KAI_LAND_FRAMES.length))];
    } else if (spd > 20) {
      sheet = kaiWalkImg; cellIdx = Math.floor(k.animT) % 16;
    } else {
      sheet = kaiIdleImg; cellIdx = KAI_IDLE_FRAMES[Math.floor(k.animT) % KAI_IDLE_FRAMES.length];
    }

    const microBob = (!reducedMotion && k.onGround && spd > 20) ? Math.sin(k.animT * Math.PI * 0.25) * 0.02 : 0;
    const tiltDraw = reducedMotion ? 0 : (k.tilt || 0) * facing;
    ctx.translate(x + k.w / 2, y + k.h);
    ctx.scale(facing * sx * (1 - microBob), sy * (1 + microBob));
    ctx.rotate(tiltDraw);
    const drawSize = 74;
    const hatIdx = studentSave.hatIdx;
    const hSpec = HAT_SPECS[hatIdx];
    const canDrawHat = !!(hSpec && alpha === 1 && hatsImg.complete && hatsImg.naturalWidth > 0);
    const runBob = (!reducedMotion && k.onGround && spd > 25) ? Math.sin(k.animT * Math.PI * 0.5) * 1.6 : 0;
    const airLift = !k.onGround ? Math.max(-2.5, Math.min(2.5, k.vy * -0.004)) : 0;
    const hcw = canDrawHat ? hatsImg.naturalWidth / 2 : 0;
    const hch = canDrawHat ? hatsImg.naturalHeight / 2 : 0;
    const hx = canDrawHat ? (hSpec.dx - hSpec.size / 2) : 0;
    const hy = canDrawHat ? (hSpec.dy + runBob + airLift) : 0;
    const splitFrac = (canDrawHat && hSpec.backSplit) ? hSpec.backSplit : 0;
    if (canDrawHat && splitFrac > 0) {
      const srcSplit = Math.round(hch * splitFrac);
      const dstSplit = hSpec.size * splitFrac;
      ctx.drawImage(hatsImg, hSpec.c * hcw, hSpec.r * hch, hcw, srcSplit, hx, hy, hSpec.size, dstSplit);
    }
    const drewHighFps = drawCell4x4(sheet, cellIdx, -drawSize / 2, -drawSize + 8, drawSize, drawSize);
    if (!drewHighFps && kaiImg.complete && kaiImg.naturalWidth > 0) {
      let col = 0, row = 0;
      if (k.cheerTimer > 0 || state.won) { row = 3; col = 2; }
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

  function drawPup(pup) {
    const pupSpd = Math.hypot(pup.vx || 0, pup.vy || 0);
    const moving = pupSpd > 28;
    const pAnim = pup.animT || (state.time * 10);
    let cellIdx;
    if (state.won) cellIdx = PUP_WIN_FRAMES[Math.floor(state.time * 14) % PUP_WIN_FRAMES.length];
    else if ((pup.vy || 0) < -35) cellIdx = [1, 2][Math.floor(state.time * 14) % 2];
    else if (moving) cellIdx = PUP_RUN_FRAMES[Math.floor(pAnim) % PUP_RUN_FRAMES.length];
    else cellIdx = PUP_IDLE_FRAMES[Math.floor(pAnim) % PUP_IDLE_FRAMES.length];
    const hopY = (!reducedMotion && moving) ? -Math.abs(Math.sin(pAnim * Math.PI * 0.5)) * 6 : 0;
    const breathe = (!reducedMotion && !moving) ? Math.sin(state.time * 5.2) * 0.032 : 0;
    const sx = (pup.sx || 1) * (1 - breathe * 0.6), sy = (pup.sy || 1) * (1 + breathe);
    const tilt = reducedMotion ? 0 : (pup.tilt || 0) * pup.facing;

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
      const row = state.won ? 3 : (moving ? 0 : 1);
      const col = reducedMotion ? 0 : (Math.floor(state.time * (moving ? 14 : 6)) % 4);
      const cw = stringImg.naturalWidth / 4, ch = stringImg.naturalHeight / 4;
      ctx.drawImage(stringImg, col * cw, row * ch, cw, ch, -28, -50, 56, 56);
    }
    ctx.restore();
    // Show student's custom pup name tag!
    if (studentSave.pupName) {
      ctx.font = '800 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(15,25,51,0.82)';
      const nw = ctx.measureText(studentSave.pupName).width + 12;
      ctx.beginPath(); ctx.roundRect(-nw / 2, -68 + hopY * 0.6, nw, 15, 6); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.fillText(studentSave.pupName, 0, -57 + hopY * 0.6);
    }
    ctx.restore();
  }

  // --- Main Render ---
  function render() {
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
      if (py > 0) {
        const seam = ctx.createLinearGradient(0, Math.max(0, py - 24), 0, py + 48);
        seam.addColorStop(0, w.skyTop);
        seam.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = seam; ctx.fillRect(0, Math.max(0, py - 24), vw, 72);
      }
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
    ctx.translate(-state.camX, baseOffsetY - (state.camY || 0));

    // 16-Bit Wooden Picket Fences (Sprite Cell 3,1!)
    for (const p of state.platforms) {
      if (p.type === 'ground' && p.w >= 260) {
        for (let fx = p.x + 28; fx < p.x + p.w - 48; fx += 44) {
          drawPropCell(3, 1, fx, p.y - 34, 44, 38);
        }
      }
    }

    // PyStudio Scenic Foreground Trees
    const treeSpr = (w.id === 1 || w.id === 3) ? propTreeW2 : propTreeW1;
    if (treeSpr.complete && treeSpr.naturalWidth > 0) {
      for (const [tx, ty] of (w.trees || [])) {
        ctx.drawImage(treeSpr, tx - 62, ty - 122, 124, 126);
      }
    }

    // Stalls / Forges / Crystals
    (w.stalls || []).forEach(drawStall);

    // 16-Bit Wooden Directional Signpost (Sprite Cell 2,2!)
    drawPropCell(2, 2, 300, 412, 58, 58);

    // Canonical Chibi 2H NPCs
    w.npcs.forEach(n => drawNPC(n, bloom >= 50 || state.shrineSolved));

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
      ug.addColorStop(0, u.color); ug.addColorStop(1, 'rgba(255,255,255,0)');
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
        const key = `${p.cx},${p.cy}`;
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(p.cx, p.cy); ctx.lineTo(p.x + p.w / 2, p.y + p.h / 2); ctx.stroke();
        if (!drawnHubs.has(key)) {
          drawnHubs.add(key);
          ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#2b1b12'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(p.cx, p.cy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
        const fade = p.life < 1 ? (0.45 + 0.45 * Math.abs(Math.sin(state.time * 16))) : 0.92;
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
          ctx.drawImage(tileWoodPlank, p.x - 2, p.y - 4, p.w + 4, 34);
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
          if (p.dir < 0) ctx.scale(-1, 1);
          ctx.drawImage(plats85Img, cr.sx, cr.sy, cr.sw, cr.sh, -drawW / 2, 0, drawW, drawH);
        }
        ctx.restore();
        if (!reducedMotion) {
          ctx.save();
          ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
          const off = ((state.time * 54 * p.dir) % 28 + 28) % 28;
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
          const tw = 34, th = p.h;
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
        ctx.beginPath(); ctx.roundRect(p.x, p.y + 18, p.w, p.h - 18, 6); ctx.fill(); ctx.stroke();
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
        const drawSkyBadge = (x, y, emoji, lit, sub) => {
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
        if (sq.type === 'bell_relay') {
          sq.targets.forEach((t, ti) => drawSkyBadge(t.x, t.y, '🔔', t.lit, sq.started && !t.lit ? `${Math.ceil(sq.timer)}s` : (t.lit ? 'DONE!' : `BELL ${ti + 1}`)));
        } else if (sq.type === 'lantern_light') {
          sq.targets.forEach(t => drawSkyBadge(t.x, t.y, t.lit ? '🌟' : '🏮', t.lit, t.lit ? 'LIT!' : 'LIGHT'));
        } else if (sq.type === 'ring_glide') {
          sq.targets.forEach(t => drawSkyBadge(t.x, t.y, '✨', t.lit, t.lit ? 'OK!' : 'GLIDE'));
        } else if (sq.type === 'parcel_drop') {
          if (!sq.carrying && !sq.done) drawSkyBadge(sq.pickup.x, sq.pickup.y, '📦', false, 'GRAB');
          drawSkyBadge(sq.basket.x, sq.basket.y, '🧺', sq.done, sq.done ? 'SENT!' : (sq.carrying ? 'DROP!' : 'BASKET'));
        } else if (sq.type === 'prism_puzzle' && !sq.done) {
          drawSkyBadge(sq.crown.x, sq.crown.y, '👑', false, 'SKY CROWN');
        } else if (sq.type === 'oven_bell') {
          drawSkyBadge(sq.bell.x, sq.bell.y, '🥐', sq.bell.lit, sq.bell.lit ? 'YUM!' : 'OVEN BELL');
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
          const yNow = bp.got ? bp.birdY : (bp.y + (reducedMotion ? 0 : Math.sin(state.time * 4 + bp.x) * 8));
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
        ctx.font = '800 11px "Fredoka", sans-serif';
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
      const pGrad = ctx.createLinearGradient(pu.x, pu.y - 160, pu.x, pu.y + 30);
      pGrad.addColorStop(0, col + '00');
      pGrad.addColorStop(1, col + '38');
      ctx.fillStyle = pGrad;
      ctx.fillRect(pu.x - 12, pu.y - 160, 24, 190);
      ctx.translate(pu.x, pu.y + bob);
      ctx.fillStyle = col + '44'; ctx.beginPath(); ctx.arc(0, 0, 29 + Math.sin(state.time * 6) * 2.5, 0, Math.PI * 2); ctx.fill();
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
      ctx.fillStyle = '#0f1933'; ctx.strokeStyle = col; ctx.lineWidth = 2;
      const pillW = Math.max(68, tag.length * 7 + 16);
      ctx.beginPath(); ctx.roundRect(-pillW / 2, -46, pillW, 17, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '900 9.5px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(tag, 0, -34);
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
        ctx.fillStyle = '#cffafe'; ctx.font = '800 10px "Fredoka", sans-serif'; ctx.textAlign = 'center';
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
        const py = m.y0 + (m.y1 - m.y0) * st - Math.sin(st * Math.PI) * m.arcH;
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
        ctx.fillStyle = '#fef08a'; ctx.font = '800 10px "Fredoka", sans-serif'; ctx.textAlign = 'center';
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
      const oTilt = reducedMotion ? 0 : Math.max(-0.28, Math.min(0.28, ((pet.vy || 0) * 0.00055) + ((pet.vx || 0) * pet.facing * 0.00018)));
      const oStretch = reducedMotion ? 0 : Math.min(0.14, petSpd * 0.00024);
      ctx.translate(pet.x, pet.y + bob);
      ctx.scale(pet.facing * (1 + oStretch), 1 - oStretch * 0.45);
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
        ctx.beginPath(); ctx.arc(cx, cy, 34 + Math.sin(state.time * 6) * 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (state.activePower.magnet > 0) {
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.55)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, cy, 44 + Math.sin(state.time * 8) * 3, state.time * 2, state.time * 2 + Math.PI * 2); ctx.stroke();
      }
      if (state.activePower.feather > 0 || state.activePower.emberGlide > 0) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(cx, cy + 4, 28 + Math.sin(state.time * 10) * 2, 0, Math.PI * 2); ctx.stroke();
      }
      if (state.activePower.starlight > 0) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.82)'; ctx.setLineDash([7, 5]); ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(cx, cy, 48 + Math.sin(state.time * 7) * 3, state.time * 2.2, state.time * 2.2 + Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 38 + Math.cos(state.time * 8) * 2.5, 0, Math.PI * 2); ctx.stroke();
        for (let si = 0; si < 4; si++) {
          const sa = state.time * 3.4 + si * (Math.PI / 2);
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
      ctx.fillText(`${getPowerDuration(rk)}s POWER-UP!${worldIdx === 0 ? ' (W1!)' : ''}`, -cardW / 2 + 78, 27);
      ctx.restore();
    }

    // Screen-Space Quest Compass Arrow pointing to nearest off-screen Mission Relic!
    if (state.mission && state.mission.active && !state.mission.done) {
      const rem = state.mission.items.filter(it => !it.got);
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

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (state) render();
  }
  window.__KAI_QA__ = {
    getState: () => state,
    getWorlds: () => WORLDS,
    getBgm: () => bgm,
    grantPowerUp: (kind) => { if (!state) return; grantPowerUp(kind, state.kai.x + state.kai.w / 2, state.kai.y - 10); render(); },
    startRoulette: () => { if (!state) return; startPowerRoulette(state.kai.x + state.kai.w / 2, state.kai.y - 14); render(); },
    getPowerDuration: (k) => getPowerDuration(k),
    getMissingGateTasks: () => getMissingGateTasks(),
    triggerPetEvent: () => { if (state && state.petEvent) { startPetEvent(state.petEvent); render(); } },
    setKeys: (obj) => { Object.assign(keys, obj); },
    loadWorld: (i) => { started = true; modalOpen = false; bgm.sync(); document.getElementById('start-modal').classList.remove('open'); initWorld(i); },
    step: (n = 60, dt = 0.016) => { for (let i = 0; i < n; i++) update(dt); render(); }
  };
  function loop(ts) {
    const dt = Math.min(0.035, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    update(dt); render();
    rafId = requestAnimationFrame(loop);
  }

  // --- Input & Button Wiring ---
  window.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') {
      const closable = ['shrine-modal', 'map-modal', 'save-modal', 'npc-modal', 'pet-guide-modal'];
      for (const id of closable) {
        const el = document.getElementById(id);
        if (el && el.classList.contains('open')) {
          el.classList.remove('open');
          modalOpen = !started; bgm.sync();
          e.preventDefault();
          return;
        }
      }
    }
    if (modalOpen) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { if (!keys.jump) triggerJump(); keys.jump = true; }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
    if ((e.code === 'KeyE' || e.key === 'e' || e.key === 'E') && state && state.nearNpc && !modalOpen) openNpcMissionModal();
    if ((e.code === 'KeyH' || e.key === 'h' || e.key === 'H') && !modalOpen) openPetGuideModal();
  });
  window.addEventListener('keyup', e => {
    if (e.isComposing) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') keys.jump = false;
  });
  const resetKeys = () => { keys.left = keys.right = keys.jump = keys.up = false; };
  window.addEventListener('blur', resetKeys);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resetKeys();
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
      bgm.sync();
    } else {
      lastTime = performance.now();
      if (audioCtx && audioCtx.state === 'suspended' && !muted) audioCtx.resume().catch(() => {});
      bgm.sync();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });

  function bindTouch(id, onDown, onUp) {
    const el = document.getElementById(id);
    const down = e => { e.preventDefault(); ensureAudio(); el.classList.add('pressed'); onDown(); };
    const up = e => { e.preventDefault(); el.classList.remove('pressed'); if (onUp) onUp(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  }
  bindTouch('t-left',  () => keys.left = true,  () => keys.left = false);
  bindTouch('t-up',    () => keys.up = true,    () => keys.up = false);
  bindTouch('t-right', () => keys.right = true, () => keys.right = false);
  bindTouch('t-jump',  () => { triggerJump(); keys.jump = true; }, () => keys.jump = false);
  bindTouch('t-dash',  () => triggerDash(), null);

  document.getElementById('btn-play').addEventListener('click', () => {
    ensureAudio(); started = true; modalOpen = false; if (bgmEnabled && !muted) bgm.start(); sfx.worldStinger(worldIdx);
    document.getElementById('start-modal').classList.remove('open');
    initWorld(studentSave.currentWorld || 0);
  });
  document.getElementById('btn-map').addEventListener('click', () => { ensureAudio(); openMapModal(); });
  document.getElementById('btn-close-map').addEventListener('click', () => {
    document.getElementById('map-modal').classList.remove('open'); modalOpen = !started; bgm.sync();
    if (started && state && state.difficulty !== studentSave.difficulty) initWorld(worldIdx);
  });
  document.getElementById('btn-hat').addEventListener('click', () => {
    ensureAudio();
    studentSave.hatIdx = (studentSave.hatIdx + 1) % HATS.length;
    const hatBtnEl = document.getElementById('btn-hat');
    document.getElementById('hat-label').textContent = HAT_SHORT[studentSave.hatIdx] || 'None';
    if (hatBtnEl) hatBtnEl.classList.toggle('hat-equipped', studentSave.hatIdx > 0);
    persistStudentSave(true);
    if (studentSave.hatIdx > 0 && state.kai) {
      spawnParticles(state.kai.x + state.kai.w / 2, state.kai.y - 6, '#fde047', 12, 140);
    }
    showToast(`🎩 Equipped: ${HATS[studentSave.hatIdx]}`, 1600);
  });
  document.getElementById('btn-save').addEventListener('click', () => { ensureAudio(); openSaveModal(); });
  document.getElementById('btn-close-save').addEventListener('click', () => {
    document.getElementById('save-modal').classList.remove('open'); modalOpen = !started; bgm.sync();
  });
  document.getElementById('btn-copy-code').addEventListener('click', () => {
    const inp = document.getElementById('save-code-out');
    inp.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inp.value).catch(() => document.execCommand('copy'));
    } else { document.execCommand('copy'); }
    sfx.save(); showToast('📋 Student Save Code copied!', 1800);
  });
  document.getElementById('btn-download-save').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(studentSave, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'hero_kai_student_save.json'; a.click();
    sfx.save(); showToast('⬇ Downloaded hero_kai_student_save.json!', 2000);
  });
  document.getElementById('btn-load-code').addEventListener('click', () => {
    const ok = decodeSaveCode(document.getElementById('save-code-in').value);
    if (ok) {
      document.getElementById('save-modal').classList.remove('open');
      document.getElementById('start-modal').classList.remove('open');
      started = true; modalOpen = false;
      setDifficulty(studentSave.difficulty || 'story');
      initWorld(studentSave.currentWorld);
      showToast(`📂 Loaded Student Save! Welcome back, ${studentSave.pupName}!`, 2600);
    } else {
      sfx.wobble(); showToast('⚠️ Invalid Save Code — make sure it starts with KAI1- or KAI2-', 2200);
    }
  });
  document.getElementById('btn-bgm').addEventListener('click', () => {
    ensureAudio(); bgmEnabled = !bgmEnabled;
    document.getElementById('btn-bgm').textContent = bgmEnabled ? '🎵' : '🎵✕';
    if (bgmEnabled && !muted && started) bgm.start(); else bgm.stop();
  });
  document.getElementById('btn-mute').addEventListener('click', () => {
    ensureAudio(); muted = !muted;
    document.getElementById('btn-mute').textContent = muted ? '🔇' : '🔊';
    if (muted) bgm.stop(); else if (bgmEnabled && started) bgm.start();
  });
  document.getElementById('btn-clear-spell').addEventListener('click', () => { selectedSlots = []; renderShrineUI(); });
  document.getElementById('btn-cast-spell').addEventListener('click', castSpell);
  document.getElementById('pet-guide-banner').addEventListener('click', () => { ensureAudio(); openPetGuideModal(); });
  document.getElementById('btn-close-pet-guide').addEventListener('click', () => {
    document.getElementById('pet-guide-modal').classList.remove('open'); modalOpen = !started; bgm.sync();
  });
  document.getElementById('btn-close-shrine').addEventListener('click', () => {
    document.getElementById('shrine-modal').classList.remove('open'); modalOpen = false; bgm.sync();
  });
  document.getElementById('btn-next-world').addEventListener('click', () => {
    document.getElementById('win-modal').classList.remove('open'); modalOpen = false; bgm.sync();
    if (worldIdx + 1 < WORLDS.length) initWorld(worldIdx + 1);
    else openMapModal();
  });
  document.getElementById('btn-replay-world').addEventListener('click', () => {
    document.getElementById('win-modal').classList.remove('open'); modalOpen = false; bgm.sync();
    initWorld(worldIdx);
  });

  window.addEventListener('resize', resize);
  const bootGame = () => {
    loadStudentSave(); setDifficulty(studentSave.difficulty || 'story');
    initWorld(studentSave.currentWorld || 0);
    resize();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  };
  if (document.readyState === 'complete') bootGame();
  else window.addEventListener('load', bootGame, { once: true });
})();
