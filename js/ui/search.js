// The car search box with its suggestion list and keyboard navigation.
import { CARS } from '../data/cars.js';
import { currentGame } from '../state.js';
import { $, escapeHtml, formatYears, normalize } from '../utils.js';
import { toast } from './toast.js';

const MAX_SUGGESTIONS = 8;

// Searchable text per car: name, first year and body style.
const SEARCH_TEXT = CARS.map(c => normalize(`${c.n} ${c.y0} ${c.body}`));

let matches = [];
let highlighted = 0;

function drawSuggestions() {
  $('sug').innerHTML = matches
    .map((i, k) => `<li role="option" data-i="${i}" class="${k === highlighted ? 'hl' : ''}">${escapeHtml(CARS[i].n)}<span>${formatYears(CARS[i])}</span></li>`)
    .join('');
}

export function clearSearch() {
  $('q').value = '';
  $('sug').innerHTML = '';
}

function closeSuggestions() {
  matches = [];
  $('sug').innerHTML = '';
}

function suggest() {
  const query = normalize($('q').value);
  if (!query) return closeSuggestions();

  const words = query.split(' ');
  const guessed = currentGame().g;
  matches = CARS
    .map((_, i) => i)
    .filter(i => !guessed.includes(i) && words.every(w => SEARCH_TEXT[i].includes(w)))
    .slice(0, MAX_SUGGESTIONS);
  highlighted = 0;
  drawSuggestions();
}

function moveHighlight(step) {
  highlighted = (highlighted + step + matches.length) % matches.length;
  drawSuggestions();
}

// onGuess(carIndex) is called when the player picks a car.
export function initSearch(onGuess) {
  const input = $('q');

  function submit() {
    const query = normalize(input.value);
    if (!query) return;
    const exact = CARS.findIndex(c => normalize(c.n) === query);
    if (exact >= 0) return onGuess(exact);
    if (matches.length) return onGuess(matches[highlighted]);
    toast('Pick a car from the list');
  }

  input.addEventListener('input', suggest);
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' && matches.length) {
      e.preventDefault();
      moveHighlight(1);
    } else if (e.key === 'ArrowUp' && matches.length) {
      e.preventDefault();
      moveHighlight(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'Escape') {
      closeSuggestions();
    }
  });
  // Close the list when focus leaves, after a click on it has registered.
  input.addEventListener('blur', () => setTimeout(() => { $('sug').innerHTML = ''; }, 120));

  $('sug').addEventListener('mousedown', e => {
    const item = e.target.closest('li');
    if (!item) return;
    e.preventDefault();
    onGuess(Number(item.dataset.i));
  });
  $('go').addEventListener('click', submit);
}
