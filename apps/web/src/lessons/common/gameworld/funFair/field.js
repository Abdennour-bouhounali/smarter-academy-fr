/**
 * « La fête foraine » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor (sand
 * ground, pale sky, the wheel's steel a soft grey, GAME_WORLD.md §0 A2); dark ink and the brand blue for Zéro, the
 * people and what he handles; the lamps, the chalk and the tags are the only saturated colours. One viewBox for every
 * place: W × H (kit2d's scene box). Design: docs/reports/DESIGN_2D_ROTATION.md.
 *   la grande roue     the wheel seen from the front: hub O at (470, 380), 18 px a metre, its rim (the nacelles' hooks)
 *                      17 m from the hub, 12 spokes a « cran » (30°) apart; the nacelles HANG STRAIGHT (only their hooks
 *                      turn); lamps on the spokes; the technician's rope tied at the hub; the boom lift's basket;
 *   le camion-grue     the car park seen from above, a chalked grid of 1 m (40 px a metre), the turret O at (400, 330);
 *                      the jib, the stands' footprints, the plywood template, the chalk crosses;
 *   l’arche lumineuse  the sun sign lying on its tarpaulin, seen from above: O at (480, 384), 100 px a metre, a disc of
 *                      1,6 m and six identical rays, each the image of the previous one by the rotation of 60°.
 * Every point is computed: `rot` with cos / sin, the quarter turns exact. Angles are in degrees, counted
 * counter-clockwise (« sens inverse des aiguilles d’une montre », ↺) from the right; the y axis of the maths points UP.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const LAMP = '#ffcf33';
const STEEL = '#b7c0d3';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d + 0;
/** A number as a sentence writes it (« 5,2 », « 28,8 »). */
export const txtN = (x, d = 2) => fr(x, d);
/** A number in KaTeX (`5{,}2`, `-4{,}5`). */
export const texN = (x, d = 2) => fr(x, d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');

/** An angle in [0, 360). */
export const norm360 = (a) => round(((a % 360) + 360) % 360, 6);
/** An angle in (−180, 180]. */
export const norm180 = (a) => {
  const n = norm360(a);
  return n > 180 ? round(n - 360, 6) : n;
};
const QUARTERS = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] };
/**
 * THE ROTATION: the point `p` turned by `deg` degrees (↺ positive) about `c`. A multiple of 90° is exact (no float
 * dust): (x ; y) → (−y ; x) for ↺ 90°.
 */
export function rot(p, deg, c = [0, 0]) {
  const n = norm360(deg);
  const [cs, sn] = QUARTERS[n] ?? [Math.cos((n * Math.PI) / 180), Math.sin((n * Math.PI) / 180)];
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [round(c[0] + x * cs - y * sn), round(c[1] + x * sn + y * cs)];
}
/** A polygon turned. */
export const rotPoly = (poly, deg, c = [0, 0]) => poly.map((p) => rot(p, deg, c));
/** A point from its distance to the origin and its angle. */
export const polar = (r, deg) => rot([r, 0], deg);
/** The distance of two points. */
export const dist = (a, b = [0, 0]) => round(Math.hypot(a[0] - b[0], a[1] - b[1]), 9);
/** The angle of a point seen from `c`, in [0, 360). */
export const angleOf = (p, c = [0, 0]) => norm360((Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI);
/** Do two polygons lie on each other, vertex on vertex IN ORDER (a template on its stand)? */
const coincide = (a, b, eps = 0.06) => a.length === b.length && a.every((p, i) => dist(p, b[i]) < eps);
/** The sens of a signed angle: ↺ (« inverse ») when positive, ↻ when negative. */
export const ARROW = { ccw: '↺', cw: '↻' };
/** A turn `alpha` (≥ 0) in a sens → a signed angle. */
export const signed = (alpha, sens) => (sens === 'ccw' ? alpha : -alpha);
/** A signed angle read as the ring reads it: { alpha: 0 to 180, sens }. Never a negative number. */
export const reading = (d) => {
  const n = norm180(d);
  return { alpha: Math.abs(n), sens: n >= 0 ? 'ccw' : 'cw' };
};

// ── place 1: the wheel ──
/** The wheel: hub, scale, rim (the hooks), the crans. */
export const WHEEL = { x: 470, y: 380, k: 18, R: 17, cran: 30, n: 12, ground: 704 };
/** A point of the wheel (metres, from the hub) → the scene. */
export const wheelPx = ([x, y]) => [round(WHEEL.x + WHEEL.k * x, 3), round(WHEEL.y - WHEEL.k * y, 3)];
/** The scene → a point of the wheel (metres). */
export const wheelM = ([px, py]) => [(px - WHEEL.x) / WHEEL.k, (WHEEL.y - py) / WHEEL.k];
/** THE ROPE'S POLAR SNAP: whole metres (1 to 17) and 5°. */
export function ropeSnap(p) {
  const r = Math.max(1, Math.min(WHEEL.R, Math.round(dist(p))));
  const a = norm360(Math.round(angleOf(p) / 5) * 5);
  return { r, a };
}
/**
 * THE VERDICT ON HIS BASKET: a lamp at (r, a) turned by `alpha` in `sens`; his rope (len, ang) → 'ok' | { why:
 * 'distance' | 'angle' | 'sens', len, alpha (HIS angle from the lamp, 0 to 180), sens (HIS) }.
 */
export function basketVerdict(lamp, turn, rope) {
  const target = norm360(lamp.a + signed(turn.alpha, turn.sens));
  if (rope.len === lamp.r && norm360(rope.ang) === target) return 'ok';
  const his = reading(rope.ang - lamp.a);
  if (rope.len !== lamp.r) return { why: 'distance', len: rope.len, ...his };
  if (his.alpha === turn.alpha && his.sens !== turn.sens) return { why: 'sens', len: rope.len, ...his };
  return { why: 'angle', len: rope.len, ...his };
}

// ── place 2: the crane ──
/** The car park: the turret, the scale, the grid's extent (metres). */
export const PARK = { x: 400, y: 330, k: 40, x0: -9, x1: 13, y0: -8.9, y1: 6.8 };
export const parkPx = ([x, y]) => [round(PARK.x + PARK.k * x, 3), round(PARK.y - PARK.k * y, 3)];
export const parkM = ([px, py]) => [(px - PARK.x) / PARK.k, (PARK.y - py) / PARK.k];
/** Inside the car park? */
export const inPark = ([x, y]) => x >= PARK.x0 && x <= PARK.x1 && y >= PARK.y0 && y <= PARK.y1;
/** The nearest node of the grid. */
export const node = ([x, y]) => [Math.round(x), Math.round(y)];
/**
 * THE TEMPLATE: a polygon `poly` (metres) whose pin is its vertex `pin`, laid with its pin at `pose.p`, turned by
 * `pose.a` degrees about its pin, `pose.f` flipped (mirrored over the line of its first side) → its vertices.
 */
export function templateOf(poly, pin, pose) {
  const c = poly[pin];
  const u = angleOf(poly[(pin + 1) % poly.length], c); // the direction of its side from the pin
  return poly.map((p) => {
    let rel = rot([p[0] - c[0], p[1] - c[1]], -u);
    if (pose.f) rel = [rel[0], -rel[1]];
    rel = rot(rel, u + pose.a);
    return [round(rel[0] + pose.p[0]), round(rel[1] + pose.p[1])];
  });
}
/**
 * THE VERDICT ON HIS TEMPLATE: the stand `poly` (pin `pin`) turned `alpha` in `sens` about the turret; his pose →
 * 'ok' | { why: 'flip' | 'slid' | 'sens' | 'angle' | 'place', a (his turn, signed), d (his pin's distance to O), d0
 * (the stand's pin's distance to O) }.
 */
export function templateVerdict(poly, pin, turn, pose) {
  const image = rotPoly(poly, signed(turn.alpha, turn.sens));
  const his = templateOf(poly, pin, pose);
  if (coincide(his, image)) return 'ok';
  const a = norm180(pose.a);
  const out = { a, d: dist(pose.p), d0: dist(poly[pin]) };
  if (pose.f) return { why: 'flip', ...out };
  if (a === 0) return { why: 'slid', ...out };
  const want = norm180(signed(turn.alpha, turn.sens));
  if (a === want) return { why: 'place', ...out };
  if (a === norm180(-want)) return { why: 'sens', ...out };
  return { why: 'angle', ...out };
}

// ── place 3: the sun ──
/** The sun sign: its centre, the scale, the disc, one ray (its base's middle, half its base, its tip). */
export const SUN = { x: 480, y: 384, k: 100, disc: 1.6, mid: 1.7, half: 0.9, tip: 2.9, n: 6 };
export const sunPx = ([x, y]) => [round(SUN.x + SUN.k * x, 3), round(SUN.y - SUN.k * y, 3)];
/** The axis of ray k (1 to n): ray 1 points down-right, ray 3 straight up. */
export const axisOf = (k, n = SUN.n) => norm360(90 - (360 / n) * 2 + (360 / n) * (k - 1));
/** Ray k: [left base corner, tip, right base corner] (metres). */
export function rayOf(k, { n = SUN.n, mid = SUN.mid, half = SUN.half, tip = SUN.tip } = {}) {
  const a = axisOf(k, n);
  return [rot([mid, half], a), rot([tip, 0], a), rot([mid, -half], a)];
}
/** One ray's measures: its slanted side, its base, its height, its area, its tip angle (degrees). */
export function rayMeasures({ mid = SUN.mid, half = SUN.half, tip = SUN.tip } = {}) {
  const h = round(tip - mid, 9);
  const side = round(Math.hypot(h, half), 9);
  return {
    side,
    base: round(2 * half, 9),
    height: h,
    area: round(half * h, 9),
    tipAngle: round((2 * Math.atan(half / h) * 180) / Math.PI, 6),
  };
}

// ─────────────────────────────── shared drawings ───────────────────────────────

/** A text of the scene. */
export const label = (x, y, s, cls = 'ff-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
const pts = (list) => list.map((p) => `${p[0]},${p[1]}`).join(' ');

const leg = (dx) =>
  `<path d="M${dx} -46v38" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${dx} -46v38" stroke="#8a97b8" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
/** Zéro on foot (feet at x, y), the festival service's cap on his head; `s` his scale. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ff-zero><g class="ff-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M4 26q26 -22 52 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="30" cy="76" r="9" fill="none" stroke="${BLUE}" stroke-width="3"/><path d="M30 67v18M21 76h18" stroke="${BLUE}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', vest = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-ff-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${vest ? `<path d="M-20 -104h40l-2 52h-36z" fill="${vest}" opacity="0.9"/><path d="M-20 -84h40M-20 -70h40" stroke="#fff" stroke-width="4"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="ff-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Roussel': { top: '#f2a7b8', hair: '#6b4a2f', skin: '#e9b997', vest: '#f4c542' },
  'M. Ferrand': { top: '#9fb7d9', hair: '#3a3a3a', skin: '#d9a37c', vest: '#f4c542' },
  'M. Diallo': { top: '#9fd6b0', hair: '#1f1a17', skin: '#8d5b3e', vest: '#f4c542' },
  Maëlle: { top: '#c9b8f0', hair: '#a5652d', skin: '#f0c7a4' },
  Sofiane: { top: '#ffd59a', hair: '#1f1a17', skin: '#c98e66' },
  Jules: { top: '#bfe3f2', hair: '#e0b04a', skin: '#f0c7a4' },
};
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

/** A round handle he takes (≥ 44 px), with its arrows. */
const handleSvg = (id, x, y, live = true, ring = false) =>
  `<g class="ff-handle${live ? ' is-live' : ''}" data-ff-handle="${id}" transform="translate(${x} ${y})"><circle r="28" class="ff-hit"/>${
    ring
      ? `<circle r="20" class="ff-ring"/><circle r="7" class="ff-dot"/>`
      : `<circle r="15" class="ff-grip"/><path d="M-7 0h14M0 -7v14" stroke="#fff" stroke-width="3"/>`
  }</g>`;

/** A circular arrow of a turn about (cx, cy) radius r, from angle a0 by d degrees (signed, ↺ positive), scene y down. */
export function arcSvg(cx, cy, r, a0, d, cls = 'ff-arc', head = true) {
  if (Math.abs(d) < 0.5) return '';
  const steps = Math.max(2, Math.ceil(Math.abs(d) / 6));
  let path = '';
  for (let i = 0; i <= steps; i += 1) {
    const a = ((a0 + (d * i) / steps) * Math.PI) / 180;
    path += `${i ? 'L' : 'M'}${round(cx + r * Math.cos(a), 2)} ${round(cy - r * Math.sin(a), 2)}`;
  }
  let tip = '';
  if (head) {
    const a = ((a0 + d) * Math.PI) / 180;
    const [x, y] = [cx + r * Math.cos(a), cy - r * Math.sin(a)];
    // the tangent, in the sens of the turn
    const s = Math.sign(d);
    const [tx, ty] = [-Math.sin(a) * s, -Math.cos(a) * s];
    const [nx, ny] = [-ty, tx];
    tip = `<path class="${cls}-head" d="M${round(x + tx * 11, 2)} ${round(y + ty * 11, 2)}L${round(x + nx * 6, 2)} ${round(y + ny * 6, 2)}L${round(x - nx * 6, 2)} ${round(y - ny * 6, 2)}z"/>`;
  }
  return `<path class="${cls}" d="${path}"/>${tip}`;
}

// ── place 1: the wheel ──
export const roueDecor = () => `<rect width="${W}" height="${H}" fill="#f1f6fd"/>
  <path d="M0 520q120 -40 240 -10t240 0t240 -20t240 10V${H}H0z" fill="#e8eef8"/>
  <g fill="#e1e9f5">${[60, 820, 900].map((x) => `<rect x="${x}" y="560" width="50" height="144" rx="4"/>`).join('')}</g>
  <rect x="0" y="${WHEEL.ground}" width="${W}" height="${H - WHEEL.ground}" fill="#efe3c8"/>
  <g stroke="${STEEL}" stroke-width="9" stroke-linecap="round"><path d="M${WHEEL.x} ${WHEEL.y}L${WHEEL.x - 150} ${WHEEL.ground}M${WHEEL.x} ${WHEEL.y}L${WHEEL.x + 150} ${WHEEL.ground}"/></g>`;

/** The wheel turned by `turn` degrees: rim, spokes, the hooks' nacelles hanging straight, the hub's ring. */
export function wheelSvg(turn = 0, { green = null } = {}) {
  const { x, y, k, R, n, cran } = WHEEL;
  let s = `<circle cx="${x}" cy="${y}" r="${R * k}" class="ff-rim"/><circle cx="${x}" cy="${y}" r="${R * k - 10}" class="ff-rim2"/>`;
  for (let i = 0; i < n; i += 1) {
    const [px, py] = wheelPx(polar(R, i * cran + turn));
    s += `<line x1="${x}" y1="${y}" x2="${px}" y2="${py}" class="ff-spoke"/>`;
  }
  for (let i = 0; i < n; i += 1) {
    const a = i * cran + turn;
    const [px, py] = wheelPx(polar(R, a));
    const isGreen = green !== null && i === green;
    s += `<g class="ff-nacelle${isGreen ? ' is-green' : ''}" data-ff-nacelle="${i}"><line x1="${px}" y1="${py}" x2="${px}" y2="${py + 6}"/><rect x="${px - 15}" y="${py + 5}" width="30" height="15" rx="5"/><circle cx="${px}" cy="${py}" r="3.5"/></g>`;
  }
  s += `<circle cx="${x}" cy="${y}" r="16" class="ff-hub"/>`;
  return s;
}
/** A lamp hanging on a spoke at (r, a) metres / degrees; `lit`: its light on; `id` for the walk. */
export const lampSvg = (id, r, a, { lit = true, burnt = false, cls = '' } = {}) => {
  const [px, py] = wheelPx(polar(r, a));
  return `<g class="ff-lamp${burnt ? ' is-burnt' : ''}${lit ? ' is-lit' : ''} ${cls}" data-ff-lamp="${id}"><circle cx="${px}" cy="${py}" r="22" class="ff-hit"/><circle cx="${px}" cy="${py}" r="9" fill="${burnt ? '#8a8f9c' : LAMP}" stroke="${INK}" stroke-width="2"/></g>`;
};
/** A lamp's trail: the arc of its circle from angle a0 by d degrees. */
export const trailSvg = (r, a0, d, cls = 'ff-trail') => arcSvg(WHEEL.x, WHEEL.y, r * WHEEL.k, a0, d, cls, false);
/** The hub's graduated ring: from the lamp's angle `a0` to the rope's `a1`, the arc and its arrow. */
export function ringSvg(a0, a1) {
  const { alpha, sens } = reading(a1 - a0);
  let s = `<circle cx="${WHEEL.x}" cy="${WHEEL.y}" r="60" class="ff-dial"/>`;
  for (let d = 0; d < 360; d += 30) {
    const a = (d * Math.PI) / 180;
    s += `<line x1="${round(WHEEL.x + 52 * Math.cos(a), 2)}" y1="${round(WHEEL.y - 52 * Math.sin(a), 2)}" x2="${round(WHEEL.x + 60 * Math.cos(a), 2)}" y2="${round(WHEEL.y - 60 * Math.sin(a), 2)}" class="ff-dial-tick"/>`;
  }
  s += arcSvg(WHEEL.x, WHEEL.y, 44, a0, signed(alpha, sens), 'ff-ring-arc');
  return s;
}
/** The boom lift: its base at the right, its arm to the basket at (bx, by) of the scene. */
export function liftSvg(bx, by, his = false) {
  const base = [880, WHEEL.ground - 30];
  return `<g class="ff-lift"><rect x="${base[0] - 46}" y="${base[1] - 6}" width="92" height="30" rx="8" class="ff-lift-body"/><circle cx="${base[0] - 28}" cy="${base[1] + 26}" r="9" class="ff-wheelie"/><circle cx="${base[0] + 28}" cy="${base[1] + 26}" r="9" class="ff-wheelie"/>
    <line x1="${base[0]}" y1="${base[1]}" x2="${bx}" y2="${by + 22}" class="ff-arm"/>
    <g data-ff-basket transform="translate(${bx} ${by})"><rect x="-22" y="8" width="44" height="26" rx="5" class="ff-basket${his ? ' is-his' : ''}"/><path d="M-22 8h44" class="ff-basket-rim"/></g></g>`;
}

// ── place 2: the car park ──
export const grueDecor = () => {
  let g = `<rect width="${W}" height="${H}" fill="#eef0f4"/>`;
  for (let x = Math.ceil(PARK.x0); x <= PARK.x1; x += 1) {
    const [px] = parkPx([x, 0]);
    g += `<line x1="${px}" y1="${parkPx([0, PARK.y1])[1]}" x2="${px}" y2="${parkPx([0, PARK.y0])[1]}" class="ff-grid${x === 0 ? ' is-axis' : ''}"/>`;
  }
  for (let y = Math.ceil(PARK.y0); y <= PARK.y1; y += 1) {
    const [, py] = parkPx([0, y]);
    g += `<line x1="${parkPx([PARK.x0, 0])[0]}" y1="${py}" x2="${parkPx([PARK.x1, 0])[0]}" y2="${py}" class="ff-grid${y === 0 ? ' is-axis' : ''}"/>`;
  }
  // the ruler of the car park: 1 m
  g += `<g transform="translate(830 692)"><path d="M0 0h40" stroke="${INK}" stroke-width="3"/><path d="M0 -6v12M40 -6v12" stroke="${INK}" stroke-width="2"/>${label(20, -10, '1 m', 'ff-caption')}</g>`;
  return g;
};
/** The crane truck seen from above, its turret at O, its jib at `a` degrees. */
export function craneSvg(a = 0, { live = false, len = 7, part = 'all' } = {}) {
  const [ox, oy] = parkPx([0, 0]);
  const [tx, ty] = parkPx(polar(len, a));
  // seen from above, the jib passes OVER the load it carries: `part` 'truck' is drawn under the load, 'jib' over it
  const jib = `<line x1="${ox}" y1="${oy}" x2="${tx}" y2="${ty}" class="ff-jib"/>
    ${live ? handleSvg('jib', tx, ty, true) : `<circle cx="${tx}" cy="${ty}" r="7" class="ff-jib-tip"/>`}`;
  if (part === 'jib') return jib;
  const truck = `<g class="ff-truck"><rect x="${ox - 70}" y="${oy - 34}" width="176" height="68" rx="10" class="ff-truck-body"/><rect x="${ox + 110}" y="${oy - 30}" width="42" height="60" rx="10" class="ff-cab"/></g>
    <circle cx="${ox}" cy="${oy}" r="50" class="ff-turret-ring"/><circle cx="${ox}" cy="${oy}" r="24" class="ff-turret"/>`;
  return part === 'truck' ? truck : truck + jib;
}
/** A chalk cross at a node (metres). */
export const crossSvg = (p, cls = 'ff-chalk') => {
  const [x, y] = parkPx(p);
  return `<path d="M${x - 9} ${y - 9}L${x + 9} ${y + 9}M${x + 9} ${y - 9}L${x - 9} ${y + 9}" class="${cls}"/>`;
};

// ── place 3: the sun ──
export const archeDecor = () => `<rect width="${W}" height="${H}" fill="#f4efe4"/>
  <rect x="150" y="40" width="660" height="660" rx="26" class="ff-tarp"/>
  <g transform="translate(700 688)"><path d="M0 0h100" stroke="${INK}" stroke-width="3"/><path d="M0 -6v12M100 -6v12" stroke="${INK}" stroke-width="2"/>${label(50, -10, '1 m', 'ff-caption')}</g>`;
/** The sun: its disc and its n rays (`film`: which rays are still under their film; `lit`: the rays lit). */
export function sunSvg({ n = SUN.n, film = [], lit = [], rays = null, odd = null } = {}) {
  const [cx, cy] = sunPx([0, 0]);
  let s = `<circle cx="${cx}" cy="${cy}" r="${SUN.disc * SUN.k}" class="ff-disc"/>`;
  for (let k = 1; k <= n; k += 1) {
    const ray = (rays?.[k] ?? rayOf(k, { n })).map(sunPx);
    const cls = `ff-ray${film.includes(k) ? ' is-film' : ''}${lit.includes(k) ? ' is-lit' : ''}${odd === k ? ' is-odd' : ''}`;
    s += `<polygon points="${pts(ray)}" class="${cls}" data-ff-ray="${k}"/>`;
    const [lx, ly] = sunPx(polar(SUN.mid - 0.32, axisOf(k, n)));
    s += label(lx, ly + 6, String(k), 'ff-ray-n');
  }
  return s;
}
/** A ghost of ray 1 turned by `deg` (its copy lying on another ray). */
export const ghostSvg = (deg) => `<polygon points="${pts(rotPoly(rayOf(1), deg).map(sunPx))}" class="ff-ghost"/>`;
// ── the opening question: the small children's wheel, six nacelles, a hook 5,2 m from the hub (40 px a metre) ──
export function hookSvg() {
  const c = [240, 236];
  const r = 208;
  let s = `<rect width="480" height="500" fill="#f1f6fd"/><rect y="470" width="480" height="30" fill="#efe3c8"/>`;
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="none" stroke="${STEEL}" stroke-width="6"/>`;
  for (let i = 0; i < 6; i += 1) {
    const a = ((90 + 60 * i) * Math.PI) / 180;
    const [x, y] = [round(c[0] + r * Math.cos(a), 2), round(c[1] - r * Math.sin(a), 2)];
    s += `<line x1="${c[0]}" y1="${c[1]}" x2="${x}" y2="${y}" stroke="${STEEL}" stroke-width="5"/>`;
    s += `<g><line x1="${x}" y1="${y}" x2="${x}" y2="${y + 6}" stroke="${INK}" stroke-width="2"/><rect x="${x - 17}" y="${y + 5}" width="34" height="18" rx="6" fill="${i === 0 ? '#8fd3a3' : '#cfe0fb'}" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="${BLUE}"/></g>`;
  }
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="12" fill="${BLUE}"/>`;
  // the written spoke: 5,2 m from the hub to the hook
  const a = ((90 + 60) * Math.PI) / 180;
  const m = [c[0] + (r / 2) * Math.cos(a), c[1] - (r / 2) * Math.sin(a)];
  s += `<g transform="translate(${round(m[0] - 48, 2)} ${round(m[1] - 40, 2)})"><rect width="96" height="38" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/><text x="48" y="27" text-anchor="middle" font-size="24" font-weight="800" fill="${INK}">5,2 m</text></g>`;
  return s;
}
