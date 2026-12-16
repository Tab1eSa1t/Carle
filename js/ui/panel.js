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
  applyTheme();
}

// Light or dark: the player's choice, else the system's. The page sets it once before
// the first paint (index.html); this keeps it in step after that.
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const SKY = { light: '#2f6f78', dark: '#2b2550' }; // also colours the browser bar
const ORB = { light: '#f0a63c', dark: '#efe0bb' }; // the sun by day, the moon at night

// Tab and bookmark icon: the striped sun or moon on the sky.
const favicon = theme => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><rect width='40' height='40' rx='8' fill='${SKY[theme]}'/>`
  + `<circle cx='20' cy='20' r='14' fill='${ORB[theme]}'/><path d='M4 19h32v2H4zM4 24h32v2.6H4zM4 29h32v3.2H4z' fill='${SKY[theme]}'/></svg>`);

export function applyTheme() {
  const theme = state.settings.theme || (systemDark.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]').content = SKY[theme];
  $('favicon').href = favicon(theme);
  $('tLight').classList.toggle('on', theme === 'light');
  $('tDark').classList.toggle('on', theme === 'dark');
  $('bTheme').setAttribute('aria-label', theme === 'dark' ? 'Light mode' : 'Dark mode');
}

systemDark.addEventListener('change', () => {
  if (!state.settings.theme) applyTheme();
});

// Keep the "Next car in ..." countdown ticking on a finished daily.
export function refreshCountdown() {
  if (isDaily() && currentGame().done) {
    $('rSub').textContent = $('rSub').textContent.replace(/Next car in .*$/, `Next car in ${timeToMidnight()}.`);
  }
}
