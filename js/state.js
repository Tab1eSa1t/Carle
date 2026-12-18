// Game state: the daily and unlimited games, statistics and settings.
// The saved shapes and storage keys must stay the same so players keep their progress.
import { CARS } from './data/cars.js';
import { load, save, todayKey } from './utils.js';

export const MAX_GUESSES = 10;

const KEYS = { daily: 'carle-daily', stats: 'carle-stats', settings: 'carle-set' };

// A game is { t: target car index, g: guessed car indexes, done, won } (+ date for the daily).
const newGame = target => ({ t: target, g: [], done: false, won: false });

const freshStats = () => ({ played: 0, wins: 0, cur: 0, max: 0, dist: Array(MAX_GUESSES).fill(0) });

// Days with a car picked by hand, by its name in cars.js.
const PICKED = { '2026-12-18': 'Audi R8 V10' };

// Same car for everyone on a given day: the picked one, else an FNV-1a hash of the date.
function dailyIndex() {
  const picked = CARS.findIndex(c => c.n === PICKED[todayKey()]);
  if (picked >= 0) return picked;

  let h = 2166136261;
  for (const ch of 'carle' + todayKey()) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % CARS.length;
}

// Saved data is checked as it loads: anything edited or broken in storage is
// dropped instead of reaching the page.
const isCar = i => Number.isInteger(i) && i >= 0 && i < CARS.length;
const count = n => (Number.isInteger(n) && n >= 0 ? n : 0);

function loadDaily() {
  const saved = load(KEYS.daily, null);
  const valid = saved && saved.date === todayKey() && saved.t === dailyIndex()
    && Array.isArray(saved.g) && saved.g.length <= MAX_GUESSES && saved.g.every(isCar);
  if (valid) return { date: saved.date, t: saved.t, g: saved.g, done: saved.done === true, won: saved.won === true };
  return { date: todayKey(), ...newGame(dailyIndex()) };
}

function loadStats() {
  const saved = load(KEYS.stats, null) || {};
  const dist = Array.isArray(saved.dist) ? saved.dist : [];
  return {
    played: count(saved.played), wins: count(saved.wins), cur: count(saved.cur), max: count(saved.max),
    dist: Array.from({ length: MAX_GUESSES }, (_, i) => count(dist[i])),
  };
}

function loadSettings() {
  const saved = load(KEYS.settings, null) || {};
  const settings = { imp: saved.imp === true }; // imp: imperial units
  if (saved.theme === 'light' || saved.theme === 'dark') settings.theme = saved.theme; // once chosen
  return settings;
}

const randomCar = () => Math.floor(Math.random() * CARS.length);

export const state = {
  mode: 'daily',                                 // 'daily' or 'unl'
  daily: loadDaily(),
  unlimited: newGame(randomCar()),
  stats: loadStats(),
  settings: loadSettings(),
};

export const isDaily = () => state.mode === 'daily';
export const currentGame = () => (isDaily() ? state.daily : state.unlimited);

export function startNewUnlimited() {
  state.unlimited = newGame(randomCar());
}

export const saveDaily = () => save(KEYS.daily, state.daily);
export const saveSettings = () => save(KEYS.settings, state.settings);

// Count a finished daily game in the statistics.
export function recordDailyResult(game) {
  const s = state.stats;
  s.played++;
  if (game.won) {
    s.wins++;
    s.cur++;
    s.dist[game.g.length - 1]++;
    s.max = Math.max(s.max, s.cur);
  } else {
    s.cur = 0;
  }
  save(KEYS.stats, s);
}

export function resetStats() {
  state.stats = freshStats();
  save(KEYS.stats, state.stats);
}
