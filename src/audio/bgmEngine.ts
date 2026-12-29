import { BGM_TRACK_URI } from '../assets/manifest';
import type { AudioRuntimeSnapshot } from '../types/game';

export function createAudioEngine(getSnap: () => AudioRuntimeSnapshot) {
  let audioCtx: AudioContext | null = null, muted = false, bgmEnabled = true;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) { try { audioCtx = new AC(); } catch (_) { audioCtx = null; } }
    }
    if (audioCtx && audioCtx.state === 'suspended' && !muted) audioCtx.resume().catch(() => {});
    if (bgm && !bgm.timer && bgmEnabled && !muted && getSnap().started) bgm.start();
  }
  function playTone(f1: number, f2: number, dur: number, type: OscillatorType = 'triangle', vol = 0.12, delay = 0): void {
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
  function playNoiseWhoosh(dur = 0.28, vol = 0.09, startFreq = 600, endFreq = 1900): void {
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
    stack:  (i: number) => playTone(440 + i * 110, 560 + i * 110, 0.14, 'triangle', 0.13),
    save:   () => { playTone(587, 880, 0.1, 'sine', 0.1); playTone(880, 1174, 0.14, 'triangle', 0.11, 0.08); },
    win:    () => [523, 659, 784, 1046, 1318].forEach((f, i) => playTone(f, f, 0.2, 'triangle', 0.14, i * 0.085)),
    worldStinger: (idx: number) => {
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
    flagPrank: (num: number) => {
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
    const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

    let trackEl: HTMLAudioElement | null = null;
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

    let step = 0, timer: ReturnType<typeof setInterval> | null = null, mode = 'pause', lastInterval = 185, active = false;

    function getDesiredMode() {
      const { started, modalOpen, state } = getSnap();
      if (!started || !state || state.won) return 'pause';
      if (modalOpen) return 'duck';
      const ap = state.activePower;
      if ((state.kai && (state.kai.onMount || state.kai.onBoat)) || (ap && (ap.ember > 0 || ap.capy > 0 || ap.golem > 0 || ap.toadstool > 0 || ap.stag > 0)) || (state.petEvent && state.petEvent.active && !state.petEvent.done)) return 'ride';
      if (state.flagPrank && (state.flagPrank.dodgesDone || 0) > 0 && (state.flagPrank.runsLeft || 0) > 0) return 'chase';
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
        const clampedVol = Math.max(0, Math.min(1, targetVol));
        if (Math.abs(trackEl.volume - clampedVol) > 0.005) { try { trackEl.volume = clampedVol; } catch (_) {} }
        if (shouldPlay) {
          if (trackEl.paused) {
            try {
              const p = trackEl.play();
              if (p && typeof p.catch === 'function') {
                p.catch((err: unknown) => {
                  const name = err instanceof Error ? err.name : '';
                  if (name !== 'NotAllowedError' && name !== 'AbortError') useFallback = true;
                });
              }
            } catch (_) {}
          }
        } else if (!trackEl.paused) {
          try { trackEl.pause(); } catch (_) {}
        }
        return;
      }
      // Offline Web Audio chiptune fallback (only if MP3 asset fails to load)
      if (!shouldPlay || m === 'duck' || !audioCtx || audioCtx.state !== 'running') return;
      const desiredInterval = m === 'ride' ? 140 : (m === 'chase' ? 148 : 185);
      if (desiredInterval !== lastInterval) {
        lastInterval = desiredInterval;
        if (timer) clearInterval(timer);
        timer = setInterval(syncTrack, desiredInterval);
      }
      const { worldIdx } = getSnap();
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
        if (timer) { if (timer) clearInterval(timer); timer = null; }
        mode = 'pause';
      },
      sync: syncTrack
    };
  })();

  return {
    ensureAudio,
    playTone,
    playNoiseWhoosh,
    sfx,
    bgm,
    getMuted: () => muted,
    setMuted: (v: boolean) => { muted = v; },
    getBgmEnabled: () => bgmEnabled,
    setBgmEnabled: (v: boolean) => { bgmEnabled = v; },
    suspendAudio: () => {
      if (audioCtx && audioCtx.state === 'running') audioCtx.suspend().catch(() => {});
    },
    resumeAudio: () => {
      if (audioCtx && audioCtx.state === 'suspended' && !muted) audioCtx.resume().catch(() => {});
    }
  };
}
