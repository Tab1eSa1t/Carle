// The stage: the mystery car under a white blanket that lifts a little with
// every wrong guess and comes off when the game ends.
import { CARS } from '../data/cars.js';
import { drawCar } from '../art/draw.js';
import { drapeOver } from '../art/drape.js';
import { state, currentGame } from '../state.js';
import { $, escapeHtml, formatYears } from '../utils.js';

// How far the blanket is lifted after n wrong guesses: [hem y, left edge x, right edge x]
// on the 640 x 262 canvas. Wheels show first, then lights, then the roofline.
const LIFT = [
  [262, 0, 640], [214, 0, 640], [200, 0, 640], [186, 0, 640], [186, 0, 556],
  [186, 100, 556], [170, 100, 540], [156, 124, 520], [142, 144, 500], [128, 164, 480],
];

const OUTSIDE = 'M-10,-10H650V272H-10Z';

// Wavy hem from right to left along y.
function wavyHem(left, right, y) {
  const folds = Math.max(1, Math.round((right - left) / 36));
  const width = (right - left) / folds;
  let d = '';
  for (let i = 0; i < folds; i++) {
    const x = right - i * width;
    d += ` Q${(x - width / 2).toFixed(1)},${y + (i % 2 ? -5 : 5)} ${(x - width).toFixed(1)},${y}`;
  }
  return d;
}

// Cut the blanket to the car on stage.
function shapeBlanket() {
  const carLayer = $('car');
  const drape = drapeOver(carLayer);
  $('sheetP').setAttribute('d', drape.outline);
  $('sheetClipP').setAttribute('d', drape.outline);
  $('foldsP').setAttribute('d', drape.folds);

  // Dark tyres and the floor shadow show under the hem while the car is still covered.
  $('tyres').innerHTML = [...carLayer.querySelectorAll('.shadow, .tyre')].map(el => el.outerHTML).join('');
}

function liftBlanket(wrongGuesses, done) {
  const [y, left, right] = LIFT[Math.min(wrongGuesses, LIFT.length - 1)];
  const cover = `M${left},0H${right}V${y}${wavyHem(left, right, y)}Z`;

  // The blanket is clipped to `cover`; the car shows everywhere outside it.
  $('coverP').setAttribute('d', cover);
  $('revealP').setAttribute('d', OUTSIDE + (done ? '' : ' ' + cover));

  // Bright hem line along the lifted edge.
  let edge = '';
  if (wrongGuesses) {
    edge = `M${right},${y}${wavyHem(left, right, y)}`
      + (left > 0 ? ` M${left},0V${y}` : '')
      + (right < 640 ? ` M${right},0V${y}` : '');
  }
  $('hemP').setAttribute('d', edge);
  $('hemS').setAttribute('d', edge);
  $('hemG').style.opacity = done ? 0 : 1;
}

export function renderStage(animate) {
  const game = currentGame();
  const car = CARS[game.t];
  const carLayer = $('car');
  const stage = $('stage');
  const key = state.mode + game.t;

  if (!animate) stage.classList.add('instant');

  // Only redraw the car and its blanket when the car changes.
  if (carLayer.dataset.k !== key) {
    carLayer.innerHTML = drawCar(car);
    carLayer.dataset.k = key;
    shapeBlanket();
  }
  carLayer.classList.add('on');

  liftBlanket(game.g.length, game.done);
  $('blanket').classList.toggle('off', game.done);

  const plate = $('plate');
  plate.innerHTML = game.done ? `<b>${escapeHtml(car.n)}</b>${formatYears(car)} · ${escapeHtml(car.country)}` : '';
  plate.hidden = !game.done;

  if (!animate) {
    stage.getBoundingClientRect(); // apply the instant state before re-enabling transitions
    requestAnimationFrame(() => stage.classList.remove('instant'));
  }
}

// Little shake of the blanket on each guess.
export function tugBlanket() {
  const blanket = $('blanket');
  blanket.classList.remove('tug');
  void blanket.getBoundingClientRect(); // restart the animation
  blanket.classList.add('tug');
}
