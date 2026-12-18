// The specs shown for every guess, and how a guess compares with the mystery car.
import { CARS, REGION } from './data/cars.js';
import { state } from './state.js';

const imperial = () => state.settings.imp;

// key: car field, label: tile title, numeric: has a slider and higher/lower arrows,
// format: how to show the value, isClose: what counts as "close" (amber),
// hints: where to go next when the mystery car's number is [higher, lower] than the guess.
export const SPECS = [
  { key: 'y', label: 'Year', numeric: true, hints: ['Go newer', 'Go older'], format: v => v, isClose: (g, t) => Math.abs(g - t) <= 3 },
  { key: 'country', label: 'Manufacturer country', isClose: (g, t) => REGION[g] === REGION[t] },
  { key: 'hp', label: 'Horsepower', numeric: true, hints: ['Go higher', 'Go lower'], format: v => v + ' hp', isClose: (g, t) => Math.abs(g - t) <= Math.max(15, t * 0.1) },
  {
    key: 'nm', label: 'Torque', numeric: true, hints: ['Go higher', 'Go lower'],
    format: v => (imperial() ? Math.round(v * 0.7376) + ' lb-ft' : v + ' Nm'),
    isClose: (g, t) => Math.abs(g - t) <= Math.max(20, t * 0.1),
  },
  { key: 'disp', label: 'Displacement', numeric: true, hints: ['Go bigger', 'Go smaller'], format: v => (v ? v.toFixed(1) + ' L' : 'Electric'), isClose: (g, t) => Math.abs(g - t) <= 0.4 },
  { key: 'cyl', label: 'Cylinders', numeric: true, hints: ['Go higher', 'Go lower'], format: v => v || 'None', isClose: (g, t) => Math.abs(g - t) <= 2 },
  { key: 'asp', label: 'Aspiration' },
  { key: 'acc', label: '0–100 km/h', numeric: true, hints: ['Go slower', 'Go faster'], format: v => v.toFixed(1) + ' s', isClose: (g, t) => Math.abs(g - t) <= 0.5 },
  {
    key: 'top', label: 'Top speed', numeric: true, hints: ['Go faster', 'Go slower'],
    format: v => (imperial() ? Math.round(v * 0.6214) + ' mph' : v + ' km/h'),
    isClose: (g, t) => Math.abs(g - t) <= 15,
  },
  { key: 'dr', label: 'Drivetrain' },
  { key: 'tr', label: 'Transmission' },
  { key: 'body', label: 'Body' },
];

// Lowest and highest value of each numeric spec across all cars (for the sliders).
export const RANGES = Object.fromEntries(
  SPECS.filter(s => s.numeric).map(s => {
    const values = CARS.map(c => c[s.key]);
    return [s.key, [Math.min(...values), Math.max(...values)]];
  }),
);

// Returns { result: 'hit' | 'close' | 'miss', direction: 1 target higher, -1 lower, 0 equal }.
export function compare(spec, guess, target) {
  const a = guess[spec.key];
  const b = target[spec.key];

  if (!spec.numeric) {
    const result = a === b ? 'hit' : spec.isClose && spec.isClose(a, b) ? 'close' : 'miss';
    return { result, direction: 0 };
  }

  const equal = Math.abs(a - b) < 1e-6;
  return {
    result: equal ? 'hit' : spec.isClose(a, b) ? 'close' : 'miss',
    direction: equal ? 0 : b > a ? 1 : -1,
  };
}
