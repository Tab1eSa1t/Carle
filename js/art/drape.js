// Shapes a blanket to the car drawn on the stage, so every body type gets
// its own drape and nothing ever sticks out through the cloth.
const STEP = 4;      // px between points along the cloth
const MARGIN = 7;    // how far the cloth sits off the car
const FLOOR = 222;   // where the cloth ends
const REACH = 100;   // how far a high point holds up the cloth around it
const SAG = 0.006;   // how quickly the cloth falls away from a high point

// Highest point of the drawn car in each column, keyed by column number.
function carTop(carLayer) {
  const top = new Map();
  carLayer.querySelectorAll('path, rect, circle').forEach(el => {
    if (el.closest('defs, [clip-path]:not(#car)')) return; // details painted inside the body
    const length = el.getTotalLength();
    for (let d = 0; d <= length; d += STEP) {
      const { x, y } = el.getPointAtLength(d);
      const column = Math.round(x / STEP);
      top.set(column, Math.min(y, top.get(column) ?? FLOOR));
    }
  });
  return top;
}

// Returns SVG path data: the cloth's outline and its folds.
export function drapeOver(carLayer) {
  const top = carTop(carLayer);
  const columns = [...top.keys()];
  const first = Math.min(...columns);
  const last = Math.max(...columns);

  const points = [];
  for (let c = first; c <= last; c++) {
    let y = FLOOR;
    for (let i = -REACH / STEP; i <= REACH / STEP; i++) {
      if (top.has(c + i)) y = Math.min(y, top.get(c + i) + SAG * (i * STEP) ** 2);
    }
    points.push([c * STEP, y - MARGIN]);
  }

  // Ends hang down with a soft corner and flare out a little at the floor.
  const [x0, y0] = points[0];
  const [x1, y1] = points[points.length - 1];
  const left = x0 - 8;
  const right = x1 + 8;

  // Wavy hem along the floor, from right to left.
  const waves = Math.round((right - left) / 44);
  const width = (right - left + 10) / waves;
  let hem = '';
  for (let i = 0; i < waves; i++) {
    const x = right + 5 - i * width;
    hem += ` Q${(x - width / 2).toFixed(1)},${FLOOR + (i % 2 ? -7 : 9)} ${(x - width).toFixed(1)},${FLOOR}`;
  }

  const line = pts => pts.map(([x, y]) => `${x},${y.toFixed(1)}`).join(' L');
  const at = share => points[Math.round(share * (points.length - 1))];

  const folds = [0.12, 0.27, 0.4, 0.53, 0.66, 0.79, 0.91].map((share, i) => {
    const [x, y] = at(share);
    const bend = i % 2 ? -9 : 9;
    const mid = (y + FLOOR) / 2;
    return `M${x},${(y + 5).toFixed(1)} C${x + bend},${mid.toFixed(1)} ${x - bend},${mid.toFixed(1)} ${x + bend / 2},${FLOOR - 5}`;
  }).join(' ');

  return {
    outline: `M${left - 5},${FLOOR} Q${left},${(y0 + FLOOR) / 2} ${left},${y0 + 9} Q${left},${y0} ${line(points)}`
      + ` Q${right},${y1} ${right},${y1 + 9} Q${right},${(y1 + FLOOR) / 2} ${right + 5},${FLOOR}${hem} Z`,
    folds,
  };
}
