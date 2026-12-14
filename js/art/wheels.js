// Draws a wheel: a dark tyre, a pale rim, and dark gaps between the spokes.
import { INK, CREAM, GOLD } from './colours.js';

const CLASSIC_YEAR = 1975; // older cars get hubcaps unless their shape says otherwise

// Gaps per style: [how many, half width in degrees, slant in degrees].
const GAPS = {
  five: [[5, 24, 0]],
  six: [[6, 19, 0]],
  y: [[5, 20, 0], [5, 7, 36]],
  multi: [[10, 11, 0]],
  turbine: [[7, 16, 16]],
  wire: [[18, 5, 0]],
};

const BRAND_STYLE = [
  [/^(Mercedes|Volkswagen|Pagani|Fiat|Maserati|McLaren|Aston Martin|Range Rover|Bentley|Lexus|Nissan|Kia|Genesis|Cadillac|Bugatti|Koenigsegg)/, 'multi'],
  [/^(BMW|Lamborghini|Cupra)/, 'y'],
  [/^(Tesla|Rivian|Polestar|Saab|Lucid|BYD|Xiaomi)/, 'turbine'],
  [/^Rolls-Royce/, 'cap'],
  [/^MG /, 'wire'],
];

const f = v => +v.toFixed(1);

function styleOf(car, shape) {
  if (shape.rim) return shape.rim;
  const brand = BRAND_STYLE.find(([name]) => name.test(car.n))?.[1];
  return brand === 'wire' ? brand : car.y < CLASSIC_YEAR ? 'cap' : brand || 'five';
}

export function drawWheel(cx, cy, r, car, shape) {
  const style = styleOf(car, shape);
  const colour = /^Subaru.*STI/i.test(car.n) ? GOLD : CREAM;
  const circle = (size, attrs) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * size)}" ${attrs}/>`;
  const point = (degrees, distance) => {
    const a = ((degrees - 54) * Math.PI) / 180;
    return `${f(cx + Math.cos(a) * r * distance)},${f(cy + Math.sin(a) * r * distance)}`;
  };

  let s = circle(1, `class="tyre" fill="${INK}"`) + circle(0.7, `fill="${colour}"`);
  if (style === 'cap') return s + circle(0.5, `fill="none" stroke="${INK}" stroke-width="${f(r * 0.07)}"`) + circle(0.16, `fill="${INK}"`);

  for (const [count, half, slant] of GAPS[style]) {
    const inner = count === 5 && half < 10 ? 0.42 : 0.24;
    for (let i = 0; i < count; i++) {
      const a = (i * 360) / count + (half < 10 && count === 5 ? slant : 0);
      const lean = count === 5 ? 0 : slant;
      const R = f(r * 0.59);
      s += `<path d="M${point(a, inner)}L${point(a - half + lean, 0.59)}A${R},${R} 0 0 1 ${point(a + half + lean, 0.59)}Z" fill="${INK}"/>`;
    }
  }
  return s;
}
