// The poster's few colours, and how a car's own paint is toned to match them.
export const INK = '#1d2740';
export const CREAM = '#f6e3bd';
export const GOLD = '#f0a63c';
export const RED = '#e4482f';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

export const mix = (a, b, share) => '#' + rgb(a)
  .map((v, i) => Math.round(v + (rgb(b)[i] - v) * share).toString(16).padStart(2, '0'))
  .join('');

export function paintTones(colour) {
  const [r, g, b] = rgb(colour);
  const brightness = 0.3 * r + 0.6 * g + 0.1 * b;
  const paint = mix(colour, CREAM, brightness < 70 ? 0.2 : 0.1); // near-black paint needs lifting off the dark outlines
  return {
    paint,
    light: mix(paint, CREAM, 0.5),
    dark: mix(paint, INK, 0.45),
    tail: r > 150 && g < 100 && b < 100 ? GOLD : RED, // red lights would vanish on a red car
  };
}
