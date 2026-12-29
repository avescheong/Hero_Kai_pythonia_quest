import type { ActivePowers, PowerId, SpriteRect, WorldDef } from '../types/game';
import { SURPRISE_CYCLE } from '../worlds/act2Builder';

export interface SurprisePowerMeta {
  readonly name: string;
  readonly pill: string;
  readonly short: string;
  readonly col: string;
  readonly emo: string;
  readonly dur: number;
  readonly isMount: boolean;
  readonly controls: string;
  readonly tip: string;
}

export const SURPRISE_META: Record<string, SurprisePowerMeta> = {
  ember:     { name: 'Ember Flight',        pill: '🐉 Ember Flight',     short: 'EMBER',      col: '#fb923c', emo: '🐉', dur: 10, isMount: true,  controls: 'Hold ▲ / JUMP + ◀ ▶',  tip: 'Fly freely through the sky! Safe 1.5s Feather-Glide when time ends.' },
  capy:      { name: 'Turbo Capybara',      pill: '🦫 Turbo Capybara',   short: 'CAPYBARA',   col: '#84cc16', emo: '🦫', dur: 12, isMount: true,  controls: 'Run ◀ ▶ + JUMP',        tip: '1.45× turbo speed & 1.35× super jumps across wide gaps!' },
  golem:     { name: 'Moss Golem Stomp',    pill: '🪨 Moss Golem',       short: 'GOLEM',      col: '#34d399', emo: '🪨', dur: 12, isMount: true,  controls: 'Jump & Land to Stomp',  tip: 'Wind & crumble-cloud proof! Stomp for +2 coins & flip switches.' },
  toadstool: { name: 'Bouncy Toadstool',    pill: '🍄 Bouncy Toadstool', short: 'TOADSTOOL',  col: '#f87171', emo: '🍄', dur: 12, isMount: true,  controls: 'Hold JUMP on landing',  tip: 'Chain hops go higher (x1→x2→x3) & cheer nearby Static Puffs!' },
  stag:      { name: 'Cloud Stag Leaper',   pill: '🦌 Cloud Stag',       short: 'CLOUD STAG', col: '#38bdf8', emo: '🦌', dur: 12, isMount: true,  controls: 'Press JUMP mid-air 3×', tip: 'Spawns glowing Sky-Cloud Steps under your hooves to reach sky vaults!' },
  pet:       { name: 'Zippy Collector Pet', pill: '⭐ Zippy Pet',        short: 'ZIPPY PET',  col: '#facc15', emo: '⭐', dur: 15, isMount: false, controls: 'Automatic (240px)',     tip: 'Orbits Kai and zips out to scoop nearby coins, orbs, stars & relics!' },
  owl:       { name: 'Prism Owl Scout',     pill: '🦉 Prism Owl',        short: 'PRISM OWL',  col: '#e879f9', emo: '🦉', dur: 15, isMount: false, controls: 'Automatic Scout',       tip: 'Reveals hidden traps, spawns 6 Rainbow Coins & doubles coin score!' },
  starlight: { name: 'Starlight Wildcard',  pill: '✨ Starlight',        short: 'STARLIGHT',  col: '#c084fc', emo: '✨', dur: 10, isMount: false, controls: 'Moon-Hop + Magnet',     tip: 'Low-gravity jumps, 240px coin magnet & super-boings off dough & springs!' }
};

export const TRICK_RECTS: Record<'spring' | 'flag' | 'cloud' | 'bonk', SpriteRect> = {
  spring: { sx: 73,  sy: 66,  sw: 110, sh: 150 },
  flag:   { sx: 320, sy: 52,  sw: 139, sh: 164 },
  cloud:  { sx: 30,  sy: 322, sw: 196, sh: 126 },
  bonk:   { sx: 311, sy: 308, sw: 146, sh: 154 }
};

export function createPowerDeck(rng: () => number = Math.random) {
  let deck: PowerId[] = [];
  let lastRolled: PowerId | null = null;
  return {
    drawNextPower(): PowerId {
      if (deck.length === 0) {
        deck = [...SURPRISE_CYCLE] as PowerId[];
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          const tmp = deck[i];
          deck[i] = deck[j];
          deck[j] = tmp;
        }
        if (deck.length > 1 && deck[deck.length - 1] === lastRolled) {
          const tmp = deck[0];
          deck[0] = deck[deck.length - 1];
          deck[deck.length - 1] = tmp;
        }
      }
      const next = deck.pop() as PowerId;
      lastRolled = next;
      return next;
    }
  };
}

export function getPowerDuration(kind: string, worldIdx: number): number {
  const base = (SURPRISE_META[kind] && SURPRISE_META[kind].dur) || 12;
  return worldIdx === 0 ? Math.round(base * 1.6) : base;
}

export function clearMounts(ap: Partial<ActivePowers> | Record<string, number>): void {
  ap.ember = 0;
  ap.emberGlide = 0;
  ap.capy = 0;
  ap.golem = 0;
  ap.toadstool = 0;
  ap.stag = 0;
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}

export function getMedal(sec: number, w: Pick<WorldDef, 'id'> & { parGold?: number; parSilver?: number }): { icon: string; label: string } {
  if (sec <= (w.parGold || 55)) return { icon: '🥇', label: 'GOLD PAR!' };
  if (sec <= (w.parSilver || 85)) return { icon: '🥈', label: 'SILVER PAR!' };
  return { icon: '🥉', label: 'BRONZE CLEAR' };
}
