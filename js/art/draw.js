// Builds the stylised SVG side view of a car (640 x 262 canvas) from its
// body profile, its brand look and its paint colour.
import { PROFILES, WINDOW_TOP, pickProfile } from './profiles.js';
import { POPUP_LIGHTS, brandOf } from './brands.js';

const CHROME = '#d9dce1';
const LAMP = '#fff4cf';
const CLASSIC_YEAR = 1975; // cars older than this get chrome, round lamps and wire wheels

const fx = n => n.toFixed(1);

// Lighten (amount > 0) or darken (amount < 0) a #rrggbb colour.
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const channel = v => Math.max(0, Math.min(255, Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)));
  return '#' + [n >> 16, (n >> 8) & 255, n & 255]
    .map(v => channel(v).toString(16).padStart(2, '0'))
    .join('');
}

function headlight(p, brand, car) {
  const [x, y] = p.hl;
  const type = POPUP_LIGHTS.test(car.n) ? 'pop' : car.y < CLASSIC_YEAR ? 'round' : brand.l;
  const glow = `<ellipse cx="${x + 6}" cy="${y}" rx="34" ry="11" fill="${LAMP}" opacity=".12"/>`;

  switch (type) {
    case 'pop':
      return `<rect x="${x - 20}" y="${y - 6}" width="26" height="4" rx="2" fill="#000" opacity=".45"/>`
        + `<rect x="${x + 2}" y="${y + 6}" width="10" height="4" rx="2" fill="#f0a020"/>`;
    case 'round':
      return glow
        + `<circle cx="${x}" cy="${y}" r="8" fill="${LAMP}" stroke="${CHROME}" stroke-width="2"/>`
        + `<circle cx="${x + 1}" cy="${y - 1}" r="3" fill="#fff"/>`;
    case 'angel':
      return glow
        + `<circle cx="${x - 6}" cy="${y}" r="5" fill="none" stroke="${LAMP}" stroke-width="2.4"/>`
        + `<circle cx="${x + 6}" cy="${y}" r="5" fill="none" stroke="${LAMP}" stroke-width="2.4"/>`;
    case 'y':
      return glow
        + `<path d="M${x - 16},${y}H${x + 2}M${x + 2},${y}L${x + 12},${y - 7}M${x + 2},${y}L${x + 12},${y + 7}" stroke="${LAMP}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    case 'angular':
      return glow + `<path d="M${x - 16},${y - 1}L${x + 10},${y - 6}L${x + 8},${y + 5}L${x - 12},${y + 4}Z" fill="${LAMP}"/>`;
    case 'square':
      return glow + `<rect x="${x - 10}" y="${y - 6}" width="20" height="12" rx="2" fill="${LAMP}" stroke="${CHROME}" stroke-width="1.5"/>`;
    default: // slim
      return glow + `<path d="M${x - 18},${y}L${x + 10},${y - 4}L${x + 12},${y + 1}L${x - 16},${y + 3}Z" fill="${LAMP}"/>`;
  }
}

function grille(p, brand, car) {
  const gx = p.hl[0] + 8;
  const gy = p.hl[1] + 7;

  switch (car.y < CLASSIC_YEAR ? 'chrome' : brand.g) {
    case 'kidney':
      return `<rect x="${gx - 4}" y="${gy}" width="9" height="17" rx="4" fill="#111" stroke="${CHROME}" stroke-width="1.6"/>`;
    case 'single':
      return `<path d="M${gx - 6},${gy - 2}H${gx + 4}L${gx + 5},${gy + 22}H${gx - 5}Z" fill="#111" stroke="${CHROME}" stroke-width="1.4"/>`;
    case 'tall':
      return `<rect x="${gx - 5}" y="${gy - 12}" width="10" height="32" rx="1.5" fill="${CHROME}"/>`
        + `<path d="M${gx - 2},${gy - 10}V${gy + 18}M${gx + 2},${gy - 10}V${gy + 18}" stroke="#8a8f98" stroke-width="1"/>`;
    case 'slots':
      return `<rect x="${gx - 5}" y="${gy - 2}" width="10" height="22" rx="2" fill="#111"/>`
        + [0, 1, 2, 3].map(i => `<path d="M${gx - 4},${gy + 2 + i * 5}H${gx + 4}" stroke="#555" stroke-width="1.6"/>`).join('');
    case 'horseshoe':
      return `<path d="M${gx - 5},${gy - 4}V${gy + 12}Q${gx - 5},${gy + 22} ${gx},${gy + 22}Q${gx + 5},${gy + 22} ${gx + 5},${gy + 12}V${gy - 4}Z" fill="#111" stroke="${CHROME}" stroke-width="2"/>`;
    case 'shield':
      return `<path d="M${gx - 5},${gy - 2}H${gx + 5}L${gx},${gy + 22}Z" fill="#111" stroke="${CHROME}" stroke-width="1.6"/>`;
    case 'chrome':
      return `<rect x="${gx - 6}" y="${gy + 2}" width="10" height="14" rx="2" fill="#111" stroke="${CHROME}" stroke-width="1.6"/>`;
    case 'bar':
      return `<rect x="${gx - 5}" y="${gy + 4}" width="9" height="5" rx="2" fill="#111" stroke="${CHROME}" stroke-width="1"/>`;
    case 'none':
      return '';
    default: // mesh
      return `<rect x="${gx - 5}" y="${gy + 3}" width="9" height="13" rx="2" fill="#111"/>`;
  }
}

function wheel(x, y, r, brand, car) {
  const classic = car.y < CLASSIC_YEAR;
  const rim = classic ? 'wire' : brand.rim;
  const rimColour = brand.rc || '#aeb3bb';
  const ri = r * 0.64; // rim radius

  // A spoke from radius r0 to r1 at angle a.
  const ray = (a, r0, r1, width, colour) =>
    `<path d="M${fx(x + Math.cos(a) * r0)},${fx(y + Math.sin(a) * r0)} L${fx(x + Math.cos(a) * r1)},${fx(y + Math.sin(a) * r1)}" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`;

  // Arch, tyre, white wall (classics) and rim disc.
  let s = `<path d="M${x - r - 7},${y + 1} A${r + 7},${r + 7} 0 0 1 ${x + r + 7},${y + 1} Z" fill="#0a0a0c"/>`
    + `<circle cx="${x}" cy="${y}" r="${r}" fill="#141416"/>`;
  if (classic) s += `<circle cx="${x}" cy="${y}" r="${r * 0.8}" fill="none" stroke="#e8e8e8" stroke-width="${r * 0.12}"/>`;
  s += `<circle cx="${x}" cy="${y}" r="${ri}" fill="${rim === 'turbine' || rim === 'disc' ? rimColour : '#2a2c31'}" stroke="${rimColour}" stroke-width="2.5"/>`;

  // Brake caliper peeking through the spokes.
  if (brand.cal) {
    const cr = ri * 0.78;
    s += `<path d="M${fx(x - Math.cos(0.9) * ri * 0.78)},${fx(y - Math.sin(0.9) * ri * 0.78)} A${cr},${cr} 0 0 1 ${fx(x + Math.cos(1.2) * ri * 0.78)},${fx(y - Math.sin(1.2) * ri * 0.78)}" stroke="${brand.cal}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }

  // Spoke pattern.
  if (rim === 'five') {
    for (let i = 0; i < 5; i++) s += ray(i * 1.2566 - 0.3, 0, ri * 0.95, 6, rimColour);
  } else if (rim === 'multi') {
    for (let i = 0; i < 10; i++) s += ray(i * 0.6283, 0, ri * 0.95, 2.6, rimColour);
  } else if (rim === 'y') {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 - 0.3;
      s += ray(a, 0, ri * 0.45, 5, rimColour) + ray(a - 0.28, ri * 0.4, ri * 0.95, 3, rimColour) + ray(a + 0.28, ri * 0.4, ri * 0.95, 3, rimColour);
    }
  } else if (rim === 'wire') {
    for (let i = 0; i < 20; i++) s += ray(i * 0.314, ri * 0.15, ri * 0.95, 1, CHROME);
  } else if (rim === 'turbine') {
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566;
      s += `<path d="M${fx(x + Math.cos(a) * ri * 0.3)},${fx(y + Math.sin(a) * ri * 0.3)} Q${fx(x + Math.cos(a + 0.5) * ri * 0.7)},${fx(y + Math.sin(a + 0.5) * ri * 0.7)} ${fx(x + Math.cos(a + 0.2) * ri * 0.95)},${fx(y + Math.sin(a + 0.2) * ri * 0.95)}" stroke="#5a5f68" stroke-width="3" fill="none"/>`;
    }
  } else {
    s += `<circle cx="${x}" cy="${y}" r="${ri * 0.7}" fill="none" stroke="#8a8f98" stroke-width="1.5"/>`;
  }

  // Centre cap.
  s += `<circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="#2b2e33" stroke="${CHROME}" stroke-width="1.2"/>`;
  return s;
}

// Details painted onto the body, clipped to its outline.
function bodyDetails(p, pk, brand, car) {
  const ex = brand.ex;
  const bottom = p.wy;
  const mid = (p.wh[0] + p.wh[1]) / 2;
  const front = p.wh[0];
  const rear = p.wh[1];
  let s = '';

  if (ex === 'roof') s += `<rect x="0" y="0" width="640" height="${WINDOW_TOP[pk] + 1}" fill="#f2f2f2"/>`;
  if (ex === 'cline') {
    s += `<path d="M0,0 H${mid + 10} C${mid - 40},${p.wb + 20} ${mid - 40},${bottom - 30} ${mid + 10},${bottom} H0Z" fill="#0f1116" opacity=".7"/>`
      + `<path d="M${mid + 10},${p.wb + 4} C${mid - 40},${p.wb + 20} ${mid - 40},${bottom - 30} ${mid + 10},${bottom - 4}" stroke="${CHROME}" stroke-width="4" fill="none"/>`;
  }
  if (ex === 'stripe' && !['SUV', 'Pickup'].includes(car.body)) {
    const sy = (p.wb + bottom) / 2;
    s += `<rect x="0" y="${sy - 8}" width="640" height="7" fill="#f4f4f4" opacity=".9"/>`
      + `<rect x="0" y="${sy + 2}" width="640" height="3" fill="#f4f4f4" opacity=".9"/>`;
  }
  if (ex === 'coach') s += `<path d="M40,${p.wb + 12} L620,${p.wb + 8}" stroke="#d6a83a" stroke-width="2"/>`;

  // Sill shadow and waistline highlight.
  s += `<rect x="0" y="${bottom - 20}" width="640" height="30" fill="#000" opacity=".28"/>`
    + `<path d="M40,${p.wb + 12} L620,${p.wb + 8}" stroke="#fff" stroke-width="2" opacity="${ex === 'coach' ? 0 : 0.35}"/>`;

  // Door shut lines.
  [front + 60, ...p.pl].forEach(x => {
    if (x > front + 40 && x < rear - 40) {
      s += `<path d="M${x},${p.wb + 4} L${x + 4},${bottom - 16}" stroke="#000" stroke-width="1.6" opacity=".3"/>`;
    }
  });

  if (ex === 'intake' || (p.vent && ex !== 'hex')) {
    s += `<path d="M${front + 60},${p.wb + 30} C${front + 90},${p.wb + 14} ${front + 140},${p.wb + 12} ${front + 170},${p.wb + 16} L${front + 160},${p.wb + 34} C${front + 130},${p.wb + 30} ${front + 100},${p.wb + 34} ${front + 64},${p.wb + 44} Z" fill="#000" opacity=".5"/>`;
  }
  if (ex === 'hex') {
    s += `<path d="M${front + 70},${p.wb + 14} L${front + 150},${p.wb + 8} L${front + 164},${p.wb + 24} L${front + 144},${p.wb + 38} L${front + 76},${p.wb + 38} Z" fill="#000" opacity=".55"/>`;
  }
  if (ex === 'gill') {
    s += `<path d="M${rear - 66},${p.wb + 18} h26 l-6,10 h-20 z" fill="#000" opacity=".45"/>`
      + `<path d="M${rear - 64},${p.wb + 23} h22" stroke="${CHROME}" stroke-width="1.5"/>`;
  }
  if (ex === 'ports') {
    s += [0, 1, 2].map(i => `<ellipse cx="${rear - 80 + i * 16}" cy="${p.wb + 20}" rx="5" ry="3" fill="#000" opacity=".55"/>`).join('');
  }
  if (p.bed) s += `<path d="M70,148 L250,148" stroke="#000" stroke-width="3" opacity=".35"/>`;
  return s;
}

export function drawCar(car) {
  const brand = brandOf(car);
  const pk = pickProfile(car);
  const p = PROFILES[pk];
  const paint = car.col;
  const ex = brand.ex;

  let s = '<defs>'
    + `<linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(paint, 0.35)}"/><stop offset=".45" stop-color="${paint}"/><stop offset="1" stop-color="${shade(paint, -0.45)}"/></linearGradient>`
    + '<linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5f7389"/><stop offset="1" stop-color="#151b24"/></linearGradient>'
    + `<clipPath id="bc"><path d="${p.b}"/></clipPath>`
    + (p.w ? `<clipPath id="wc"><path d="${p.w}"/></clipPath>` : '')
    + '</defs>';

  // Things drawn behind the body.
  if (p.spare) {
    const sx = p.b.startsWith('M130') ? 118 : 52;
    s += `<circle cx="${sx}" cy="140" r="26" fill="#141416"/><circle cx="${sx}" cy="140" r="15" fill="${shade(paint, -0.2)}" stroke="${CHROME}" stroke-width="2"/>`;
  }
  if (ex === 'wing' && car.body === 'Sedan') {
    s += `<path d="M70,148 L84,120 M118,146 L112,120" stroke="${shade(paint, -0.3)}" stroke-width="5"/><rect x="66" y="114" width="64" height="8" rx="3" fill="${shade(paint, -0.15)}"/>`;
  }

  // Body and its painted details.
  s += `<path d="${p.b}" fill="url(#cb)"/>`;
  s += `<g clip-path="url(#bc)">${bodyDetails(p, pk, brand, car)}</g>`;

  // Glass, with a reflection and the pillars.
  if (p.w) {
    const pillar = ex === 'roof' ? '#222' : shade(paint, -0.2);
    s += `<path d="${p.w}" fill="url(#gl)"/>`
      + '<g clip-path="url(#wc)"><path d="M300,60 L340,60 L270,200 L230,200 Z" fill="#fff" opacity=".18"/>'
      + p.pl.map(x => `<rect x="${x - 5}" y="60" width="10" height="120" fill="${pillar}"/>`).join('')
      + '</g>';
  }

  // Convertible: seats, windscreen frame and glass.
  if (p.conv) {
    s += '<path d="M300,146 C300,128 322,124 328,140 M246,146 C246,128 268,124 274,140" stroke="#151515" stroke-width="10" fill="none" stroke-linecap="round"/>'
      + '<path d="M418,146 L448,110" stroke="#2a2d33" stroke-width="6" stroke-linecap="round"/>'
      + '<path d="M424,144 L450,114" stroke="#8fa6bd" stroke-width="3" opacity=".7"/>';
  }

  // Chrome bumpers on classics.
  if (car.y < CLASSIC_YEAR) {
    s += `<rect x="${p.hl[0] - 4}" y="${p.hl[1] + 22}" width="24" height="5" rx="2.5" fill="${CHROME}"/>`
      + `<rect x="${p.tl[0] - 16}" y="${p.tl[1] + 16}" width="24" height="5" rx="2.5" fill="${CHROME}"/>`;
  }

  s += grille(p, brand, car) + headlight(p, brand, car);

  // Taillights.
  s += brand.tl === 'round'
    ? `<circle cx="${p.tl[0] - 2}" cy="${p.tl[1]}" r="5" fill="#e3262d" stroke="#7a0f12" stroke-width="1.5"/><circle cx="${p.tl[0] + 10}" cy="${p.tl[1]}" r="5" fill="#e3262d" stroke="#7a0f12" stroke-width="1.5"/>`
    : `<rect x="${p.tl[0] - 6}" y="${p.tl[1] - 4}" width="${car.y > 2015 ? 18 : 12}" height="8" rx="3" fill="#e3262d"/>`;

  p.wh.forEach(x => { s += wheel(x, p.wy, p.r, brand, car); });
  return s;
}
