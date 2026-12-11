// Carle: guess the mystery car from its specs.
// Wires the game state to the page.
import {
  state, currentGame, isDaily, MAX_GUESSES,
  saveDaily, saveSettings, recordDailyResult, startNewUnlimited,
} from './state.js';
import { $ } from './utils.js';
import { renderStage, tugBlanket } from './ui/stage.js';
import { renderGuesses } from './ui/guesses.js';
import { renderPanel, refreshCountdown } from './ui/panel.js';
import { initSearch, clearSearch } from './ui/search.js';
import { initModals, openModal, refreshStatsCountdown } from './ui/modals.js';
import { toast } from './ui/toast.js';

const REVEAL_DELAY = 2600; // let the blanket come off before showing the stats

function render(animate) {
  renderPanel();
  renderGuesses();
  renderStage(animate);
}

function guess(carIndex) {
  const game = currentGame();
  if (game.done) return;
  if (game.g.includes(carIndex)) {
    toast('Already guessed');
    return;
  }

  game.g.push(carIndex);
  tugBlanket();

  if (carIndex === game.t || game.g.length >= MAX_GUESSES) {
    game.done = true;
    game.won = carIndex === game.t;
    if (isDaily()) recordDailyResult(game);
  }
  if (isDaily()) saveDaily();

  clearSearch();
  render(true);

  if (game.done) {
    setTimeout(() => { if (isDaily()) openModal('ovStats'); }, REVEAL_DELAY);
  }
}

function setMode(mode) {
  if (mode === state.mode) return;
  state.mode = mode;
  clearSearch();
  render(false);
}

initSearch(guess);
initModals(settings => {
  Object.assign(state.settings, settings);
  saveSettings();
  render(false);
});

$('mDaily').addEventListener('click', () => setMode('daily'));
$('mUnl').addEventListener('click', () => setMode('unl'));
$('bNext').addEventListener('click', () => {
  startNewUnlimited();
  render(false);
  $('q').focus();
});

setInterval(() => {
  refreshCountdown();
  refreshStatsCountdown();
}, 1000);

render(false);
