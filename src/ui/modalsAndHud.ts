import { CAMPAIGN_11, WORLD_MISSIONS } from '../worlds/campaignData';
import { SURPRISE_CYCLE } from '../worlds/act2Builder';
import { HATS, HAT_SHORT } from '../save/kai2Codec';
import { SURPRISE_META, formatTime, getMedal, getPowerDuration } from '../entities/powerDeck';
import type { GameRuntime } from '../engine/runtime';
import type { PetEventState, WorldDef } from '../types/game';

export function attachUiModalsAndBoot(rt: GameRuntime): void {
  const { canvas } = rt;
  const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
  const WORLDS = rt.worlds;
  const audioEngine = rt.audio;
  const { ensureAudio, sfx, bgm } = rt.audio;
  const loadStudentSave = () => rt.loadStudentSave();
  const persistStudentSave = (silent?: boolean) => rt.persistStudentSave(silent);
  const encodeSaveCode = () => rt.encodeSaveCode();
  const decodeSaveCode = (code: string) => rt.decodeSaveCode(code);
  const getActiveShrine = (w: WorldDef, idx: number) => rt.getActiveShrine(w, idx);
  const initWorld = (idx: number) => rt.initWorld(idx);
  const getBloomPct = () => rt.getBloomPct();
  const addScore = (pts: number, x?: number | null, y?: number | null, label?: string) => rt.addScore(pts, x, y, label);
  const getMissingGateTasks = () => rt.getMissingGateTasks();
  const startPetEvent = (ev: PetEventState) => rt.startPetEvent(ev);
  const startPowerRoulette = (x: number, y: number) => rt.startPowerRoulette(x, y);
  const grantPowerUp = (kind: string, x?: number, y?: number) => rt.grantPowerUp(kind, x, y);
  const spawnParticles = (x: number, y: number, color: string, count?: number, speed?: number) => rt.spawnParticles(x, y, color, count, speed);
  const triggerJump = () => rt.triggerJump();
  const triggerDash = () => rt.triggerDash();
  const update = (dt: number) => rt.update(dt);
  const render = () => rt.render();

  function showToast(msg: string, ms = 2500): void {
    const t = byId('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(rt.toastTimer ?? undefined);
    rt.toastTimer = window.setTimeout(() => t.classList.remove('show'), ms);
  }


  // --- v7.0 Trickster / Spicy Difficulty & 7 Non-Violent Trap Engine ---
  function setDifficulty(diff: string): void {
    const valid = (diff === 'trickster' || diff === 'spicy') ? diff : 'story';
    rt.studentSave.difficulty = valid;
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
      setDifficulty(d || 'story');
      if (btn.classList.contains('mode-btn') && byId('map-modal').classList.contains('open')) {
        openMapModal();
      }
    });
  });
  function updatePowerBar() {
    const bar = document.getElementById('power-bar');
    if (!bar || !rt.state) return;
    const ap = rt.state.activePower;
    const bannerPrimary = (['ember', 'capy', 'golem', 'toadstool', 'stag', 'pet', 'owl', 'starlight'] as const).find(k => (ap[k] || 0) > 0) || null;
    let html = '';
    if (ap.ember > 0 && bannerPrimary !== 'ember') html += `<div class="power-pill ember">🐉 Ember Flight ${Math.ceil(ap.ember)}s</div>`;
    else if (ap.emberGlide > 0) html += `<div class="power-pill glide">🪶 Feather-Glide ${ap.emberGlide.toFixed(1)}s</div>`;
    if (ap.capy > 0 && bannerPrimary !== 'capy') html += `<div class="power-pill capy">🦫 Turbo Capybara ${Math.ceil(ap.capy)}s</div>`;
    if (ap.golem > 0 && bannerPrimary !== 'golem') html += `<div class="power-pill golem">🪨 Moss Golem ${Math.ceil(ap.golem)}s</div>`;
    if (ap.toadstool > 0 && bannerPrimary !== 'toadstool') html += `<div class="power-pill toadstool">🍄 Toadstool ${Math.ceil(ap.toadstool)}s</div>`;
    if (ap.stag > 0 && bannerPrimary !== 'stag') html += `<div class="power-pill stag">🦌 Cloud Stag ${Math.ceil(ap.stag)}s</div>`;
    if (ap.pet > 0 && bannerPrimary !== 'pet') html += `<div class="power-pill pet">⭐ Zippy Pet ${Math.ceil(ap.pet)}s</div>`;
    if (ap.owl > 0 && bannerPrimary !== 'owl') html += `<div class="power-pill owl">🦉 Prism Owl ${Math.ceil(ap.owl)}s</div>`;
    if (ap.starlight > 0 && bannerPrimary !== 'starlight') html += `<div class="power-pill starlight">✨ Starlight ${Math.ceil(ap.starlight)}s</div>`;
    if (rt.state.petEvent && rt.state.petEvent.active && !rt.state.petEvent.done) {
      const ev = rt.state.petEvent;
      const tStr = ev.type === 'parade' ? ` ${Math.ceil(ev.timer)}s` : '';
      html += `<div class="power-pill petev">${ev.icon} ${ev.title}${tStr} (${ev.got}/${ev.total})</div>`;
    }
    if (ap.feather > 0) html += `<div class="power-pill">🪶 Wind Feather ${Math.ceil(ap.feather)}s</div>`;
    if (ap.magnet > 0) html += `<div class="power-pill magnet">🧲 Lotus Magnet ${Math.ceil(ap.magnet)}s</div>`;
    if (ap.shield) html += `<div class="power-pill shield">🫧 Harmony Shield</div>`;
    if (rt.state.bonusRush && rt.state.bonusRush.active) {
      html += `<div class="power-pill" style="border-color:#fb923c;color:#fed7aa;">🔔 BONUS RUSH ${Math.ceil(rt.state.bonusRush.timer)}s (${rt.state.bonusRush.got}/${rt.state.bonusRush.total})</div>`;
    }
    bar.innerHTML = html;
    updatePetGuideBanner();
    const qg = document.getElementById('quest-guide');
    if (qg && rt.state) {
      const m = rt.state.mission;
      const miss = getMissingGateTasks();
      const ev = rt.state.petEvent;
      if (rt.state.difficulty !== 'story') {
        qg.textContent = miss.length > 0
          ? `🔒 Goal Sealed — ${m.done ? '✅' : `📜 ${m.got}/${m.total}`} • ${ev && ev.done ? '✅' : '🐾 Event'} • ${rt.state.shrineSolved ? '✅' : '✨ Shrine'}`
          : '🔓 Goal Flag UNLOCKED! Sprint right to win!';
      } else if (rt.state.shrineSolved) {
        qg.textContent = '🚩 Bridge Open! Sprint right to the Goal Flag!';
      } else if (m && m.active && !m.done) {
        qg.textContent = `💚 Quest ${m.icon} ${m.got}/${m.total} • ${ev && ev.done ? '✅ Pet Event' : '🐾 Pet Event'} • Story (Free-Play!)`;
      } else {
        qg.textContent = `🎯 ${rt.state.orbsGot}/3 ${rt.state.w.orbIcon} • ${ev && ev.done ? '✅ Pet Event' : '🐾 Pet Event'} • ✨ PY Shrine`;
      }
    }
  }
  function updatePetGuideBanner() {
    const banner = document.getElementById('pet-guide-banner');
    const titleEl = byId('pg-title');
    const descEl = byId('pg-desc');
    const pillEl = byId('pg-pill');
    const fillEl = byId('pg-progress-fill');
    const iconCvs = byId<HTMLCanvasElement>('pg-icon');
    if (!banner || !rt.state) return;
    const ap = rt.state.activePower;
    const mountOrder = ['ember', 'capy', 'golem', 'toadstool', 'stag'] as const;
    const helperOrder = ['pet', 'owl', 'starlight'] as const;
    const activeMount = mountOrder.find(k => (ap[k] || 0) > 0);
    const activeHelper = helperOrder.find(k => (ap[k] || 0) > 0);
    const primary = activeMount || activeHelper || null;
    if (primary) {
      const meta = SURPRISE_META[primary];
      const rem = ap[primary] || 0;
      const maxD = Math.max(getPowerDuration(primary, rt.worldIdx), rem);
      banner.classList.add('pg-active');
      banner.style.borderColor = meta.col;
      const stack = (activeMount && activeHelper) ? ` + ${SURPRISE_META[activeHelper].emo}` : '';
      titleEl.textContent = `${meta.emo} ${meta.name} (${Math.ceil(rem)}s)${stack}`;
      titleEl.style.color = meta.col;
      descEl.textContent = `${meta.controls} — ${meta.tip}`;
      pillEl.textContent = 'All 8 ?';
      fillEl.style.background = meta.col;
      fillEl.style.width = `${Math.max(0, Math.min(100, (rem / maxD) * 100))}%`;
      rt.sprites.drawPowerThumb(iconCvs, primary, meta.emo);
    } else if (ap.emberGlide > 0) {
      banner.classList.add('pg-active');
      banner.style.borderColor = '#fde047';
      titleEl.textContent = `🪶 Safe Feather-Glide (${ap.emberGlide.toFixed(1)}s)`;
      titleEl.style.color = '#fef08a';
      descEl.textContent = 'Floating safely down! Steer ◀ ▶ to pick your landing spot.';
      pillEl.textContent = 'All 8 ?';
      fillEl.style.background = '#fde047';
      fillEl.style.width = `${Math.max(0, Math.min(100, (ap.emberGlide / 1.5) * 100))}%`;
      rt.sprites.drawPowerThumb(iconCvs, 'ember', '🪶');
    } else {
      const idxTip = rt.reducedMotion ? 0 : (Math.floor((rt.state.time || 0) / 6) % SURPRISE_CYCLE.length);
      const tipKind = SURPRISE_CYCLE[idxTip];
      const meta = SURPRISE_META[tipKind];
      banner.classList.remove('pg-active');
      banner.style.borderColor = 'rgba(247, 200, 82, 0.55)';
      titleEl.textContent = `🐾 Pet Tip: ${meta.name}`;
      titleEl.style.color = '#fef08a';
      descEl.textContent = `${meta.controls} — ${meta.tip}`;
      pillEl.textContent = 'All 8 ?';
      fillEl.style.width = '0%';
      rt.sprites.drawPowerThumb(iconCvs, tipKind, meta.emo);
    }
  }
  function openPetGuideModal() {
    if (!rt.state) return;
    rt.modalOpen = true; bgm.sync();
    rt.keys.left = rt.keys.right = rt.keys.jump = rt.keys.up = false;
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
        rt.sprites.drawPowerThumb(cvs, kind, meta.emo);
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
    byId('pet-guide-modal').classList.add('open');
  }
  function updateHud() {
    byId('hearts').textContent = '❤️'.repeat(rt.state.hearts) + '🤍'.repeat(3 - rt.state.hearts);
    byId('orb-count').textContent = `${rt.state.orbsGot}/${rt.state.orbsList.length}`;
    byId('coin-count').textContent = String(rt.state.coins);
    byId('star-count').textContent = `${rt.state.starsGot}/${rt.state.starsList.length}`;
    byId('bloom-fill').style.width = `${getBloomPct()}%`;
    const tEl = document.getElementById('time-count');
    if (tEl) tEl.textContent = formatTime(rt.state.elapsed || 0);
    const scEl = document.getElementById('score-count');
    if (scEl) scEl.textContent = String(rt.state.score || 0);
    const bkEl = document.getElementById('bonk-count');
    if (bkEl) bkEl.textContent = String(rt.state.bonks || 0);
    updatePowerBar();
  }

  let selectedSlots: number[] = [];
  function openShrine() {
    if (rt.state.shrineSolved || rt.modalOpen) return;
    rt.modalOpen = true; bgm.sync();
    rt.keys.left = rt.keys.right = rt.keys.jump = false;
    rt.state.kai.vx = 0; rt.state.kai.vy = 0;
    const sh = getActiveShrine(rt.state.w, rt.worldIdx);
    selectedSlots = [];
    byId('shrine-badge').textContent = sh.badge;
    byId('shrine-title').textContent = sh.title;
    byId('shrine-desc').textContent = sh.desc;
    byId('spell-feedback').textContent = '';
    const pnWrap = byId('pet-name-wrap');
    pnWrap.style.display = sh.isPetNaming ? 'block' : 'none';
    if (sh.isPetNaming) byId<HTMLInputElement>('pet-name-input').value = rt.studentSave.pupName || 'String';
    renderShrineUI();
    byId('shrine-modal').classList.add('open');
  }
  function renderShrineUI() {
    const sh = getActiveShrine(rt.state.w, rt.worldIdx);
    const tray = byId('code-tray');
    const bank = byId('chip-bank');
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
        byId('spell-feedback').textContent = '';
        renderShrineUI();
      });
      bank.appendChild(b);
    });
  }
  function castSpell() {
    ensureAudio();
    const sh = getActiveShrine(rt.state.w, rt.worldIdx);
    const picked = selectedSlots.map(i => sh.chips[i].text);
    const ok = picked.length === sh.answer.length && picked.every((t, i) => t === sh.answer[i]);
    if (ok) {
      if (sh.isPetNaming) {
        const typed = (byId<HTMLInputElement>('pet-name-input').value || '').trim().slice(0, 12);
        rt.studentSave.pupName = typed || 'String';
        persistStudentSave(true);
      }
      rt.state.shrineSolved = true; rt.state.bridgeReveal = 0; rt.state.bridgePoppedCount = 0;
      rt.state.kai.cheerTimer = 1.1;
      byId('shrine-modal').classList.remove('open');
      rt.modalOpen = false; bgm.sync();
      addScore(300, (sh.x ?? 0) + 24, (sh.y ?? 0) - 20, '✨ SPELL +300!'); sfx.orb(); updateHud();
      spawnParticles((sh.x ?? 0) + 24, (sh.y ?? 0) + 10, '#f7c852', 26, 220);
      showToast(sh.isPetNaming ? `🐶 pup = "${rt.studentSave.pupName}" — Rainbow Bridge woven!` : sh.successToast, 3400);
    } else {
      sfx.wobble();
      byId('spell-feedback').textContent = '✨ Almost! Check the order of the code blocks and try again!';
    }
  }

  // --- 11-Spell Campaign Map UI ---
  function openMapModal() {
    rt.modalOpen = true; bgm.sync();
    rt.keys.left = rt.keys.right = rt.keys.jump = false;
    const fBtn = document.getElementById('syl-foundations');
    const aBtn = document.getElementById('syl-full');
    if (fBtn && aBtn) {
      fBtn.classList.toggle('active', rt.studentSave.syllabusMode !== 'full');
      aBtn.classList.toggle('active', rt.studentSave.syllabusMode === 'full');
      fBtn.onclick = () => { rt.studentSave.syllabusMode = 'foundations'; persistStudentSave(true); openMapModal(); showToast('🎓 Syllabus: Foundations (No def/loops)', 2200); };
      aBtn.onclick = () => { rt.studentSave.syllabusMode = 'full'; persistStudentSave(true); openMapModal(); showToast('🎓 Syllabus: Full Python (+ for & lists)', 2200); };
    }
    const grid = byId('map-grid');
    grid.innerHTML = '';
    CAMPAIGN_11.forEach(item => {
      const playable = item.worldIdx >= 0;
      const done = playable && !!rt.studentSave.completed[item.worldIdx];
      const stars = playable ? (rt.studentSave.bestStars[item.worldIdx] || 0) : 0;
      const bScore = rt.studentSave.bestScores[item.worldIdx] || 0;
      const bTime = rt.studentSave.bestTimes[item.worldIdx];
      const mDone = !!rt.studentSave.missionsDone[item.worldIdx];
      const medal = bTime != null ? getMedal(bTime, WORLDS[item.worldIdx]).icon : '';
      const spellTxt = (rt.studentSave.syllabusMode !== 'full' && item.worldIdx === 8) ? 'if + > compare'
        : ((rt.studentSave.syllabusMode !== 'full' && item.worldIdx === 9) ? 'vars + math' : item.spell);
      const div = document.createElement('button');
      div.type = 'button';
      div.disabled = !playable;
      div.className = 'map-node' + (playable ? ' playable' : ' locked') + (playable && item.worldIdx === rt.worldIdx ? ' current' : '');
      div.innerHTML = `
        <div class="mn-top"><span>Ch. ${item.ch} ${medal}${mDone ? '💚' : ''}${rt.studentSave.tricksterDone[item.worldIdx] ? '😈' : ''}${rt.studentSave.spicyDone[item.worldIdx] ? '👑' : ''}${rt.studentSave.skyStars && rt.studentSave.skyStars[item.worldIdx] ? '⭐' : ''}</span><span>${playable ? (done ? '★'.repeat(Math.max(1, stars)) : '▶ PLAY') : '🔒 Soon'}</span></div>
        <div class="mn-name">${item.title}</div>
        <div class="mn-spell">${spellTxt}</div>
        ${bScore > 0 ? `<div class="mn-meta"><span>🏆 ${bScore}</span><span>⏱ ${formatTime(bTime || 0)}</span></div>` : ''}
      `;
      if (playable) {
        div.addEventListener('click', () => {
          ensureAudio();
          byId('map-modal').classList.remove('open');
          byId('start-modal').classList.remove('open');
          rt.started = true; rt.modalOpen = false; bgm.sync();
          initWorld(item.worldIdx);
        });
      }
      grid.appendChild(div);
    });
    byId('map-modal').classList.add('open');
  }

  // --- Student Save Modal UI ---
  function openSaveModal() {
    rt.studentSave.totalCoins = Math.max(rt.studentSave.totalCoins, rt.state.coins);
    persistStudentSave(false);
    rt.modalOpen = true; bgm.sync();
    rt.keys.left = rt.keys.right = rt.keys.jump = false;
    const doneCount = Object.keys(rt.studentSave.completed).length;
    const starSum = Object.values(rt.studentSave.bestStars).reduce((a, b) => a + b, 0);
    byId('save-summary').textContent =
      `Saved at ${rt.studentSave.savedAt} • ${doneCount}/11 Worlds Cleared • ${starSum} Stars • ${rt.studentSave.totalCoins} Coins • Pup: ${rt.studentSave.pupName}`;
    byId<HTMLInputElement>('save-code-out').value = encodeSaveCode();
    byId<HTMLInputElement>('save-code-in').value = '';
    byId('save-modal').classList.add('open');
  }

  function openNpcMissionModal() {
    if (!rt.state || rt.modalOpen || rt.state.won) return;
    const m = rt.state.mission;
    if (!m) return;
    rt.modalOpen = true; bgm.sync();
    rt.keys.left = rt.keys.right = rt.keys.jump = false;
    rt.state.kai.vx = 0;
    byId('npc-badge').textContent = m.done ? '💚 KINDNESS MISSION COMPLETE!' : (m.active ? `💚 IN PROGRESS (${m.got}/${m.total})` : '💚 KINDNESS SIDE-MISSION');
    byId('npc-title').textContent = `${m.icon} ${m.title}`;
    byId('npc-story').textContent = m.done
      ? `${m.npc}: "Thank you so much, Hero Kai! Your kindness made our whole valley glow!"`
      : `${m.npc}: "${m.story}"`;
    const pName = m.rewardPower === 'feather' ? '🪶 Wind Feather' : (m.rewardPower === 'magnet' ? '🧲 Lotus Magnet' : '🫧 Harmony Shield');
    byId('npc-reward').innerHTML = m.done
      ? `<strong>✅ Reward Claimed:</strong> +500 Kindness Score &bull; ${pName} &bull; 💚 Map Badge`
      : `<strong>Mission Goal:</strong> Collect 3 ${m.icon} ${m.short} across the valley<br><strong>Reward:</strong> +500 Kindness Score + ${pName} + 💚 Map Badge`;
    const accBtn = byId('btn-accept-mission');
    accBtn.style.display = (m.active || m.done) ? 'none' : 'inline-flex';
    byId('npc-modal').classList.add('open');
  }
  byId('npc-talk-btn').addEventListener('click', () => { ensureAudio(); openNpcMissionModal(); });
  byId('btn-close-npc').addEventListener('click', () => {
    byId('npc-modal').classList.remove('open');
    rt.modalOpen = false; bgm.sync();
  });
  byId('btn-accept-mission').addEventListener('click', () => {
    ensureAudio();
    rt.state.mission.active = true;
    byId('npc-modal').classList.remove('open');
    rt.modalOpen = false; bgm.sync();
    sfx.star(); updatePowerBar();
    showToast(`${rt.state.mission.icon} Mission Accepted! Find 3 ${rt.state.mission.short} for +500 pts!`, 3000);
  });

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement!.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    if (rt.state) render();
  }
  window.__KAI_QA__ = {
    getState: () => rt.state,
    getWorlds: () => WORLDS,
    getBgm: () => bgm,
    grantPowerUp: (kind: string) => { if (!rt.state) return; grantPowerUp(kind, rt.state.kai.x + rt.state.kai.w / 2, rt.state.kai.y - 10); render(); },
    startRoulette: () => { if (!rt.state) return; startPowerRoulette(rt.state.kai.x + rt.state.kai.w / 2, rt.state.kai.y - 14); render(); },
    getPowerDuration: (k: string) => getPowerDuration(k, rt.worldIdx),
    getMissingGateTasks: () => getMissingGateTasks(),
    triggerPetEvent: () => { if (rt.state && rt.state.petEvent) { startPetEvent(rt.state.petEvent); render(); } },
    setKeys: (obj: Partial<typeof rt.keys>) => { Object.assign(rt.keys, obj); },
    loadWorld: (i: number) => { rt.started = true; rt.modalOpen = false; bgm.sync(); byId('start-modal').classList.remove('open'); initWorld(i); },
    step: (n = 60, dt = 0.016) => { for (let i = 0; i < n; i++) update(dt); render(); }
  };
  function loop(ts: number): void {
    const dt = Math.min(0.035, (ts - rt.lastTime) / 1000 || 0.016);
    rt.lastTime = ts;
    update(dt); render();
    rt.rafId = requestAnimationFrame(loop);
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
          if (id === 'shrine-modal' && rt.state) rt.state.shrineExitCd = 1.2;
          rt.modalOpen = !rt.started || !!document.querySelector('.modal-backdrop.open');
          bgm.sync();
          e.preventDefault();
          return;
        }
      }
    }
    if (rt.modalOpen) return;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') rt.keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') rt.keys.right = true;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') rt.keys.up = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { if (!rt.keys.jump) triggerJump(); rt.keys.jump = true; }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash();
    if ((e.code === 'KeyE' || e.key === 'e' || e.key === 'E') && rt.state && rt.state.nearNpc && !rt.modalOpen) openNpcMissionModal();
    if ((e.code === 'KeyH' || e.key === 'h' || e.key === 'H') && !rt.modalOpen) openPetGuideModal();
  });
  window.addEventListener('keyup', e => {
    if (e.isComposing) return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') rt.keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') rt.keys.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW') rt.keys.up = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') rt.keys.jump = false;
  });
  const resetKeys = () => {
    rt.keys.left = rt.keys.right = rt.keys.jump = rt.keys.up = false;
    document.querySelectorAll('.t-btn.pressed').forEach(el => el.classList.remove('pressed'));
  };
  window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') document.body.classList.add('touch-active'); }, { passive: true });
  window.addEventListener('blur', resetKeys);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resetKeys();
      if (rt.rafId) { cancelAnimationFrame(rt.rafId); rt.rafId = null; }
      audioEngine.suspendAudio();
      bgm.stop();
    } else {
      rt.lastTime = performance.now();
      audioEngine.resumeAudio();
      if (rt.started && audioEngine.getBgmEnabled() && !audioEngine.getMuted()) bgm.start();
      bgm.sync();
      if (!rt.rafId) rt.rafId = requestAnimationFrame(loop);
    }
  });

  function bindTouch(id: string, onDown: () => void, onUp: (() => void) | null): void {
    const el = byId(id);
    const down = (e: PointerEvent) => { e.preventDefault(); ensureAudio(); el.classList.add('pressed'); onDown(); };
    const up = (e: PointerEvent) => { e.preventDefault(); el.classList.remove('pressed'); if (onUp) onUp(); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', up);
  }
  bindTouch('t-left',  () => rt.keys.left = true,  () => rt.keys.left = false);
  bindTouch('t-up',    () => rt.keys.up = true,    () => rt.keys.up = false);
  bindTouch('t-right', () => rt.keys.right = true, () => rt.keys.right = false);
  bindTouch('t-jump',  () => { triggerJump(); rt.keys.jump = true; }, () => rt.keys.jump = false);
  bindTouch('t-dash',  () => triggerDash(), null);

  byId('btn-play').addEventListener('click', () => {
    ensureAudio(); rt.started = true; rt.modalOpen = false; if (audioEngine.getBgmEnabled() && !audioEngine.getMuted()) bgm.start(); sfx.worldStinger(rt.worldIdx);
    byId('start-modal').classList.remove('open');
    initWorld(rt.studentSave.currentWorld || 0);
  });
  byId('btn-map').addEventListener('click', () => { ensureAudio(); openMapModal(); });
  byId('btn-close-map').addEventListener('click', () => {
    byId('map-modal').classList.remove('open'); rt.modalOpen = !rt.started || !!document.querySelector('.modal-backdrop.open'); bgm.sync();
    if (rt.started && rt.state && rt.state.difficulty !== rt.studentSave.difficulty) initWorld(rt.worldIdx);
  });
  byId('btn-hat').addEventListener('click', () => {
    ensureAudio();
    rt.studentSave.hatIdx = (rt.studentSave.hatIdx + 1) % HATS.length;
    const hatBtnEl = document.getElementById('btn-hat');
    byId('hat-label').textContent = HAT_SHORT[rt.studentSave.hatIdx] || 'None';
    if (hatBtnEl) hatBtnEl.classList.toggle('hat-equipped', rt.studentSave.hatIdx > 0);
    persistStudentSave(true);
    if (rt.studentSave.hatIdx > 0 && rt.state.kai) {
      spawnParticles(rt.state.kai.x + rt.state.kai.w / 2, rt.state.kai.y - 6, '#fde047', 12, 140);
    }
    showToast(`🎩 Equipped: ${HATS[rt.studentSave.hatIdx]}`, 1600);
  });
  byId('btn-save').addEventListener('click', () => { ensureAudio(); openSaveModal(); });
  byId('btn-close-save').addEventListener('click', () => {
    byId('save-modal').classList.remove('open'); rt.modalOpen = !rt.started || !!document.querySelector('.modal-backdrop.open'); bgm.sync();
  });
  byId('btn-copy-code').addEventListener('click', () => {
    const inp = byId<HTMLInputElement>('save-code-out');
    inp.select();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(inp.value).catch(() => document.execCommand('copy'));
    } else { document.execCommand('copy'); }
    sfx.save(); showToast('📋 Student Save Code copied!', 1800);
  });
  byId('btn-download-save').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(rt.studentSave, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = 'hero_kai_student_save.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    sfx.save(); showToast('⬇ Downloaded hero_kai_student_save.json!', 2000);
  });
  byId('btn-load-code').addEventListener('click', () => {
    const ok = decodeSaveCode(byId<HTMLInputElement>('save-code-in').value);
    if (ok) {
      byId('save-modal').classList.remove('open');
      byId('start-modal').classList.remove('open');
      rt.started = true; rt.modalOpen = false;
      setDifficulty(rt.studentSave.difficulty || 'story');
      initWorld(rt.studentSave.currentWorld);
      showToast(`📂 Loaded Student Save! Welcome back, ${rt.studentSave.pupName}!`, 2600);
    } else {
      sfx.wobble(); showToast('⚠️ Invalid Save Code — make sure it starts with KAI1- or KAI2-', 2200);
    }
  });
  byId('btn-bgm').addEventListener('click', () => {
    ensureAudio(); const nextBgm = !audioEngine.getBgmEnabled(); audioEngine.setBgmEnabled(nextBgm);
    byId('btn-bgm').textContent = nextBgm ? '🎵' : '🎵✕';
    if (nextBgm && !audioEngine.getMuted() && rt.started) bgm.start(); else bgm.stop();
  });
  byId('btn-mute').addEventListener('click', () => {
    ensureAudio(); const nextMuted = !audioEngine.getMuted(); audioEngine.setMuted(nextMuted);
    byId('btn-mute').textContent = nextMuted ? '🔇' : '🔊';
    if (nextMuted) bgm.stop(); else if (audioEngine.getBgmEnabled() && rt.started) bgm.start();
  });
  byId('btn-clear-spell').addEventListener('click', () => { selectedSlots = []; renderShrineUI(); });
  byId('btn-cast-spell').addEventListener('click', castSpell);
  byId('pet-guide-banner').addEventListener('click', () => { ensureAudio(); openPetGuideModal(); });
  byId('btn-close-pet-guide').addEventListener('click', () => {
    byId('pet-guide-modal').classList.remove('open'); rt.modalOpen = !rt.started || !!document.querySelector('.modal-backdrop.open'); bgm.sync();
  });
  byId('btn-close-shrine').addEventListener('click', () => {
    byId('shrine-modal').classList.remove('open');
    if (rt.state) rt.state.shrineExitCd = 1.2;
    rt.modalOpen = !rt.started || !!document.querySelector('.modal-backdrop.open');
    bgm.sync();
  });
  byId('btn-next-world').addEventListener('click', () => {
    byId('win-modal').classList.remove('open'); rt.modalOpen = false; bgm.sync();
    if (rt.worldIdx + 1 < WORLDS.length) initWorld(rt.worldIdx + 1);
    else openMapModal();
  });
  byId('btn-replay-world').addEventListener('click', () => {
    byId('win-modal').classList.remove('open'); rt.modalOpen = false; bgm.sync();
    initWorld(rt.worldIdx);
  });

  window.addEventListener('resize', resize);
  const bootGame = () => {
    loadStudentSave(); setDifficulty(rt.studentSave.difficulty || 'story');
    initWorld(rt.studentSave.currentWorld || 0);
    resize();
    if (rt.rafId) cancelAnimationFrame(rt.rafId);
    rt.rafId = requestAnimationFrame(loop);
  };
  if (document.readyState === 'complete') bootGame();
  else window.addEventListener('load', bootGame, { once: true });

  rt.showToast = showToast;
  rt.setDifficulty = setDifficulty;
  rt.updatePowerBar = updatePowerBar;
  rt.updatePetGuideBanner = updatePetGuideBanner;
  rt.openPetGuideModal = openPetGuideModal;
  rt.updateHud = updateHud;
  rt.openShrine = openShrine;
  rt.renderShrineUI = renderShrineUI;
  rt.castSpell = castSpell;
  rt.openMapModal = openMapModal;
  rt.openSaveModal = openSaveModal;
  rt.openNpcMissionModal = openNpcMissionModal;
  rt.resize = resize;
}
