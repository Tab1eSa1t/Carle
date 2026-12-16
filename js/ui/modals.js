// The How to play, Statistics and Settings windows.
import { state, resetStats } from '../state.js';
import { $, timeToMidnight } from '../utils.js';
import { toast } from './toast.js';

function drawStats() {
  const { stats, daily } = state;
  const winPct = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;

  $('sNums').innerHTML = [
    [stats.played, 'Played'],
    [winPct, 'Win %'],
    [stats.cur, 'Streak'],
    [stats.max, 'Best streak'],
  ].map(([value, label]) => `<div><b>${value}</b><span>${label}</span></div>`).join('');

  // Bar per number of guesses; today's winning row is highlighted.
  const most = Math.max(1, ...stats.dist);
  const todayRow = daily.done && daily.won ? daily.g.length - 1 : -1;
  $('sDist').innerHTML = stats.dist
    .map((count, i) => `<div><span style="width:22px">${i + 1}</span><i class="${i === todayRow ? 'me' : ''}" style="width:${Math.max(8, (count / most) * 100)}%">${count}</i></div>`)
    .join('');

  $('sNext').textContent = daily.done ? `Next daily car in ${timeToMidnight()}.` : "Today's car is still under wraps.";
}

export function openModal(id) {
  if (id === 'ovStats') drawStats();
  $(id).classList.add('open');
}

// Keep the countdown in the open statistics window ticking.
export function refreshStatsCountdown() {
  if ($('ovStats').classList.contains('open') && state.daily.done) {
    $('sNext').textContent = `Next daily car in ${timeToMidnight()}.`;
  }
}

// onSettingsChange() is called after the units or the theme are switched.
export function initModals(onSettingsChange) {
  const overlays = document.querySelectorAll('.ov');

  // Close on the backdrop, the × button, or Escape.
  overlays.forEach(overlay => overlay.addEventListener('click', e => {
    if (e.target === overlay || e.target.hasAttribute('data-close')) overlay.classList.remove('open');
  }));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.ov.open').forEach(o => o.classList.remove('open'));
  });

  $('bHelp').addEventListener('click', () => openModal('ovHelp'));
  $('bStats').addEventListener('click', () => openModal('ovStats'));
  $('bStats2').addEventListener('click', () => openModal('ovStats'));
  $('bSet').addEventListener('click', () => openModal('ovSet'));

  $('uMet').addEventListener('click', () => onSettingsChange({ imp: false }));
  $('uImp').addEventListener('click', () => onSettingsChange({ imp: true }));
  $('tLight').addEventListener('click', () => onSettingsChange({ theme: 'light' }));
  $('tDark').addEventListener('click', () => onSettingsChange({ theme: 'dark' }));
  $('bTheme').addEventListener('click', () => {
    onSettingsChange({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' });
  });

  // Reset needs a second tap to confirm.
  $('bReset').addEventListener('click', e => {
    const button = e.currentTarget;
    if (button.dataset.arm) {
      resetStats();
      button.textContent = 'Reset';
      delete button.dataset.arm;
      toast('Statistics cleared');
    } else {
      button.dataset.arm = 1;
      button.textContent = 'Tap again to confirm';
    }
  });
}
