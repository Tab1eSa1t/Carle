// The list of guesses, newest first, each with a tile per spec.
import { CARS } from '../data/cars.js';
import { SPECS, RANGES, compare } from '../specs.js';
import { currentGame } from '../state.js';
import { $, escapeHtml, formatYears } from '../utils.js';

const WORDS = { hit: 'Match', close: 'Close', miss: 'Different' };

function specTile(spec, guess, target) {
  const { result, direction } = compare(spec, guess, target);
  const word = WORDS[result];

  if (!spec.numeric) {
    return `<div class="sp s-${result}">
      <div class="lab"><span>${spec.label}</span></div>
      <div class="box"><strong>${escapeHtml(guess[spec.key])}</strong><em>${word}</em></div>
    </div>`;
  }

  // Where the guessed value sits among all cars.
  const [lo, hi] = RANGES[spec.key];
  const pct = Math.max(2, Math.min(98, ((guess[spec.key] - lo) / (hi - lo)) * 100));
  const arrow = direction === 0 ? '✓ Exact' : direction > 0 ? '↑ Target higher' : '↓ Target lower';

  return `<div class="sp s-${result}">
    <div class="lab"><span>${spec.label}</span><span class="dir">${arrow}</span></div>
    <div class="trk"><i style="width:${pct}%"></i><b style="left:${pct}%"></b></div>
    <div class="val"><strong>${escapeHtml(spec.format(guess[spec.key]))}</strong><em>${word}</em></div>
  </div>`;
}

function guessCard(carIndex, number, game) {
  const car = CARS[carIndex];
  const target = CARS[game.t];
  return `<article class="g${carIndex === game.t ? ' win' : ''}">
    <div class="gh">
      <span class="num">${number}</span>
      <div><h3>${escapeHtml(car.n)}</h3><small>${formatYears(car)}</small></div>
    </div>
    <div class="grid">${SPECS.map(spec => specTile(spec, car, target)).join('')}</div>
  </article>`;
}

export function renderGuesses() {
  const game = currentGame();
  const list = $('guesses');

  if (!game.g.length) {
    list.innerHTML = '<p class="empty">No guesses yet. Start with any car you know; its specs will steer you toward the mystery car.</p>';
    return;
  }

  list.innerHTML = game.g
    .map((carIndex, i) => guessCard(carIndex, i + 1, game))
    .reverse()
    .join('');
}
