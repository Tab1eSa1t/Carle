// Game state: the daily and unlimited games, statistics and settings.
// The saved shapes and storage keys must stay the same so players keep their progress.
import { CARS } from './data/cars.js';
import { load, save, todayKey } from './utils.js';

export const MAX_GUESSES = 10;

const KEYS = { daily: 'carle-daily', stats: 'carle-stats', settings: 'carle-set' };

// A game is { t: target car index, g: guessed car indexes, done, won } (+ date for the daily).
const newGame = target => ({ t: target, g: [], done: false, won: false });

const freshStats = () => ({ played: 0, wins: 0, cur: 0, max: 0, dist: Array(MAX_GUESSES).fill(0) });

// Same car for everyone on a given day: FNV-1a hash of the date.
function dailyIndex() {
  let h = 2166136261;
  for (const ch of 'carle' + todayKey()) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % CARS.length;
}

function loadDaily() {
  const saved = load(KEYS.daily, null);
  if (saved && saved.date === todayKey() && saved.t === dailyIndex()) return saved;
  return { date: todayKey(), ...newGame(dailyIndex()) };
}

const randomCar = () => Math.floor(Math.random() * CARS.length);

export const state = {
  mode: 'daily',                                 // 'daily' or 'unl'
  daily: loadDaily(),
  unlimited: newGame(randomCar()),
  stats: load(KEYS.stats, freshStats()),
  settings: load(KEYS.settings, { imp: false }), // imp: imperial units; theme: 'light' or 'dark' once chosen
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
