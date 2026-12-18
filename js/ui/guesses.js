// The list of guesses, newest first: a small poster of the guessed car and a tile per spec.
import { drawCar } from '../art/draw.js';
import { CARS } from '../data/cars.js';
import { SPECS, RANGES, compare } from '../specs.js';
import { currentGame } from '../state.js';
import { $, escapeHtml, formatYears } from '../utils.js';

// Solid icons, cut flat like the car drawings.
const icon = (width, path, name) => `<svg class="${name}" viewBox="0 0 ${width} 14" width="${width}" height="14" aria-hidden="true"><path d="${path}"/></svg>`;
const ARROW = 'M6 0 12 6.6H8.6V14H3.4V6.6H0Z';
const UP = icon(12, ARROW, 'up');
const DOWN = icon(12, ARROW, 'down');
const CHECK = icon(15, 'M0 7.4 2.9 4.5 5.8 7.4 12.1 1 15 3.9 5.8 13.2Z', 'check');

const WORDS = { hit: 'Match', close: 'Close', miss: 'Different' };

function specTile(spec, guess, target) {
  const { result, direction } = compare(spec, guess, target);
  const word = WORDS[result];

  if (!spec.numeric) {
    return `<div class="sp s-${result}">
      <div class="lab"><span>${spec.label}</span><em>${word}</em></div>
      <div class="val"><strong>${escapeHtml(guess[spec.key])}</strong></div>
    </div>`;
  }

  // Where the guessed value sits among all cars.
  const [lo, hi] = RANGES[spec.key];
  const pct = Math.max(2, Math.min(98, ((guess[spec.key] - lo) / (hi - lo)) * 100));
  const [higher, lower] = spec.hints;
  const hint = direction === 0 ? CHECK + 'Exact' : direction > 0 ? UP + higher : DOWN + lower;

  return `<div class="sp s-${result}">
    <div class="lab"><span>${spec.label}</span><em>${word}</em></div>
    <div class="val"><strong>${escapeHtml(spec.format(guess[spec.key]))}</strong><span class="dir">${hint}</span></div>
    <div class="trk"><b style="left:${pct}%"></b></div>
  </div>`;
}

function guessCard(carIndex, number, game) {
  const car = CARS[carIndex];
  const target = CARS[game.t];
  return `<article class="g${carIndex === game.t ? ' win' : ''}">
    <div class="gh">
      <div class="cap"><span class="num">${number}</span><div><h3>${escapeHtml(car.n)}</h3><small>${formatYears(car)}</small></div></div>
      <svg viewBox="0 -22 640 284" aria-hidden="true">${$('scene').innerHTML}${drawCar(car, 'g' + number)}</svg>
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
