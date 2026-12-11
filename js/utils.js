// Small helpers shared across the game.

export const $ = id => document.getElementById(id);

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = value => String(value).replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);

// localStorage that never throws (private mode, storage full, blocked cookies...).
export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore: the game still works, it just won't remember.
  }
}

// Lower-case, strip accents and punctuation, so "Škoda" matches "skoda".
export const normalize = text => text
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const pad = n => String(n).padStart(2, '0');

// Local date as YYYY-MM-DD.
export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Daily challenge number, counting from 1 January 2026.
export function dayNumber() {
  const d = new Date();
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((midnight - new Date(2026, 0, 1)) / 864e5) + 1;
}

// Time left until local midnight, e.g. "4h 07m 12s".
export function timeToMidnight() {
  const d = new Date();
  const ms = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d;
  const h = Math.floor(ms / 36e5);
  const m = Math.floor((ms % 36e5) / 6e4);
  const s = Math.floor((ms % 6e4) / 1e3);
  return `${h}h ${pad(m)}m ${pad(s)}s`;
}

// Production years of a car, e.g. "2004–2008".
export const formatYears = car => (car.y0 === car.y1 ? String(car.y0) : `${car.y0}–${car.y1}`);
