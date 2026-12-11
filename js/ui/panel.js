// The guess panel: title, attempts bar, and the result once the game is over.
import { CARS } from '../data/cars.js';
import { state, currentGame, isDaily, MAX_GUESSES } from '../state.js';
import { $, dayNumber, formatYears, timeToMidnight } from '../utils.js';

function resultTitle(game) {
  const n = game.g.length;
  if (!game.won) return 'Out of tries.';
  return n === 1 ? 'Hole in one. First try!' : `Got it in ${n}!`;
}

function resultText(game) {
  const car = CARS[game.t];
  const reveal = (game.won ? 'The car was the ' : 'It was the ') + `${car.n} (${formatYears(car)}).`;
  return reveal + (isDaily() ? ` Next car in ${timeToMidnight()}.` : '');
}

export function renderPanel() {
  const game = currentGame();
  const n = game.g.length;
  const daily = isDaily();

  $('panel').classList.toggle('done', game.done);
  $('ptitle').textContent = daily ? `Daily challenge #${dayNumber()}` : 'Unlimited';
  $('attL').textContent = daily ? "Today's attempts" : 'Attempts';
  $('attN').textContent = `${n} / ${MAX_GUESSES}`;
  $('attB').style.width = (n / MAX_GUESSES) * 100 + '%';

  $('mDaily').classList.toggle('on', daily);
  $('mUnl').classList.toggle('on', !daily);
  $('bNext').style.display = daily ? 'none' : '';

  if (game.done) {
    $('rTitle').textContent = resultTitle(game);
    $('rSub').textContent = resultText(game);
  }

  $('uMet').classList.toggle('on', !state.settings.imp);
  $('uImp').classList.toggle('on', state.settings.imp);
}

// Keep the "Next car in ..." countdown ticking on a finished daily.
export function refreshCountdown() {
  if (isDaily() && currentGame().done) {
    $('rSub').textContent = $('rSub').textContent.replace(/Next car in .*$/, `Next car in ${timeToMidnight()}.`);
  }
}
