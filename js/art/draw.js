// Draws a car as a retro poster, seen from the side, on a 640 x 262 canvas.
// Every car shares this recipe; only its points (shapes.js) and paint differ.
import { shapeOf } from './shapes.js';
import { drawWheel } from './wheels.js';
import { INK, CREAM, paintTones } from './colours.js';

const GROUND = 232;     // where the tyres touch the floor
const MAX_WIDTH = 530;  // cars are scaled to fill this box
const MAX_HEIGHT = 158;

const f = v => +v.toFixed(1);

// Smooth closed line through [x, y, isCorner] points.
function curve(points) {
  const n = points.length;
  const at = i => points[(i + n) % n];
  let d = `M${f(points[0][0])},${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = at(i);
    const b = at(i + 1);
    const before = a[2] ? a : at(i - 1);
    const after = b[2] ? b : at(i + 2);
    d += `C${f(a[0] + (b[0] - before[0]) / 6)},${f(a[1] + (b[1] - before[1]) / 6)}`
      + ` ${f(b[0] - (after[0] - a[0]) / 6)},${f(b[1] - (after[1] - a[1]) / 6)} ${f(b[0])},${f(b[1])}`;
  }
  return d + 'Z';
}

// `id` keeps the clip paths apart when several cars are on one page.
export function drawCar(car, id = 'c') {
  const shape = shapeOf(car);
  const { paint, light, dark, tail } = paintTones(car.col);
  const [length, height, rear, front, r, sill = 18] = shape.s.split(' ').map(Number);
  const scale = Math.min(MAX_WIDTH / length, MAX_HEIGHT / height);

  // Centimetres to canvas.
  const X = x => 320 + (x - length / 2) * scale;
  const Y = y => GROUND - y * scale;
  const points = list => list.split(' ').map(p => {
    const [x, y] = p.split(',').map(parseFloat);
    return [X(x), Y(y), p.endsWith('!')];
  });
  const numbers = list => (list ? list.split(' ').map(Number) : []);
  const pieces = (list, fill) => (list ? list.split(' / ').map(p => `<path d="${curve(points(p))}" fill="${fill}"/>`).join('') : '');

  const body = curve([...points(shape.b), [X(front + r), Y(sill), true], [X(rear - r), Y(sill + 2), true]]);

  // Height of the waistline, where the windows start (or just under the top of an open car).
  const heights = list => list.split(' ').map(p => parseFloat(p.split(',')[1]));
  const waist = shape.g ? Math.min(...heights(shape.g)) : Math.max(...heights(shape.b)) * 0.94;
  const shadeTop = sill + (waist - sill) * 0.62;
  const shadeFull = sill + (waist - sill) * 0.27;

  let s = `<defs><clipPath id="${id}B"><path d="${body}"/></clipPath>`
    + `<pattern id="${id}R" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="3" fill="${dark}"/></pattern></defs>`
    + `<ellipse class="shadow" cx="320" cy="${GROUND}" rx="${f((length * scale) / 2 + 6)}" ry="6" fill="${INK}"/>`
    + pieces(shape.w, INK);

  // Paint: a light edge along the top, ruled lines fading into the dark lower half, wheel arches and doors.
  s += `<path d="${body}" fill="${light}"/>`
    + `<g clip-path="url(#${id}B)"><path d="${body}" fill="${paint}" transform="translate(0 5)"/>`
    + `<rect width="640" y="${f(Y(shadeTop))}" height="${f((shadeTop - shadeFull) * scale)}" fill="url(#${id}R)"/>`
    + `<rect width="640" y="${f(Y(shadeFull))}" height="200" fill="${dark}"/>`
    + `<rect width="640" y="${f(Y(sill + 4))}" height="200" fill="${INK}"/>`
    + [rear, front].map(x => `<circle cx="${f(X(x))}" cy="${f(Y(r))}" r="${f(r * scale * 1.14)}" fill="${INK}"/>`).join('')
    + numbers(shape.d).map(x => `<path d="M${f(X(x))},${f(Y(waist))}V${f(Y(sill))}" stroke="${INK}" stroke-width="1.8"/>`).join('')
    + pieces(shape.i, INK) + '</g>';

  // Dark underside between the wheels.
  s += `<path d="M${f(X(rear))},${f(Y(sill + 4))}H${f(X(front))}V${GROUND}H${f(X(rear))}Z" fill="${INK}"/>`;

  // Windows with their pillars, and a mirror at the front corner.
  if (shape.g) {
    const glass = curve(points(shape.g));
    const [mx, my] = points(shape.g)[0];
    s += `<clipPath id="${id}G"><path d="${glass}"/></clipPath><path d="${glass}" fill="${INK}"/>`
      + `<g clip-path="url(#${id}G)"><path d="${glass}" fill="${CREAM}" stroke="${INK}" stroke-width="7"/>`
      + numbers(shape.p).map(x => `<rect x="${f(X(x) - 4)}" width="8" height="262" fill="${INK}"/>`).join('') + '</g>'
      + `<path d="M${f(mx - 20)},${f(my + 3)}q1,-11 12,-11t10,11z" fill="${INK}"/>`;
  }

  return s + pieces(shape.o, INK) + pieces(shape.h, CREAM) + pieces(shape.t, tail) + pieces(shape.c, CREAM)
    + drawWheel(X(rear), Y(r), r * scale, car, shape) + drawWheel(X(front), Y(r), r * scale, car, shape);
}
