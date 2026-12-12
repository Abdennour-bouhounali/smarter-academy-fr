/**
 * « Les carreaux de ciment » — the world's DRAWINGS and their maths (inline SVG strings, PALE decor — cement grey,
 * ochre —, the brand blue for the motifs, HIS tracing orange; PURE: no DOM). One viewBox for every place: W × H
 * (kit2d's scene box). Design: docs/reports/DESIGN_2D_FRISES_PAVAGES_ROSACES.md.
 *   le mur d’échantillons  a sample panel of 20 cm tiles at 9 px a centimetre (180 px a tile), its centre at (480, 372);
 *                          the motifs are polygons in the panel's centimetres (y up); the tracing paper copies motif 1 and
 *                          is moved by HIS gestures — slid, flipped over an axis he draws, turned or enlarged about a pin;
 *                          the world judges by laying it: it covers motif 2 or it does not (`coincide`);
 *   la rosace              the rosace panel, its centre O at (480, 384), pixels; a pinned tracing turned freely: it
 *                          « clicks » only where the turned point set lies on the panel's (`backOn`), and a fold is an
 *                          axis only where the reflected set does (`foldsOn`) — a coincidence test, never a snap;
 *   le sol de l’entrée     the entrance floor from above, 4 × 4 tiles (720 px), its centre's cross at (480, 356); Léon's
 *                          stamp (a petal on a pin) stamps, turns by HIS typed angle, stamps again.
 * Angles in degrees, counted counter-clockwise (↺) from the right; the y axis of the maths points UP.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const OCHRE = '#e8c98a';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d + 0;
/** An angle in [0, 360). */
export const norm360 = (a) => round(((a % 360) + 360) % 360, 6);
/** An angle in (−180, 180]. */
export const norm180 = (a) => {
  const n = norm360(a);
  return n > 180 ? round(n - 360, 6) : n;
};
const QUARTERS = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] };
/** The point `p` turned by `deg` (↺ positive) about `c`; a multiple of 90° is exact. */
export function rot(p, deg, c = [0, 0]) {
  const n = norm360(deg);
  const [cs, sn] = QUARTERS[n] ?? [Math.cos((n * Math.PI) / 180), Math.sin((n * Math.PI) / 180)];
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [round(c[0] + x * cs - y * sn), round(c[1] + x * sn + y * cs)];
}
export const rotAll = (pts, deg, c) => pts.map((p) => rot(p, deg, c));
export const move = (pts, [dx, dy]) => pts.map(([x, y]) => [round(x + dx), round(y + dy)]);
/** The point `p` reflected over the line through `a` and `b`. */
function reflect(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l2 = dx * dx + dy * dy;
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2;
  const f = [a[0] + t * dx, a[1] + t * dy];
  return [round(2 * f[0] - p[0]), round(2 * f[1] - p[1])];
}
export const reflectAll = (pts, a, b) => pts.map((p) => reflect(p, a, b));
/** The point `p` sent by the homothety of centre `c` and ratio `k`. */
const scale = (p, k, c) => [round(c[0] + k * (p[0] - c[0])), round(c[1] + k * (p[1] - c[1]))];
export const scaleAll = (pts, k, c) => pts.map((p) => scale(p, k, c));
export const dist = (a, b = [0, 0]) => round(Math.hypot(a[0] - b[0], a[1] - b[1]));
export const angleOf = (p, c = [0, 0]) => norm360((Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI);
export const centroid = (pts) => [
  round(pts.reduce((s, p) => s + p[0], 0) / pts.length),
  round(pts.reduce((s, p) => s + p[1], 0) / pts.length),
];
/** The middle of a point set's box (a flag's box, whatever its shape). */
const boxMid = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [round((Math.min(...xs) + Math.max(...xs)) / 2), round((Math.min(...ys) + Math.max(...ys)) / 2)];
};
/**
 * THE COINCIDENCE TEST: do two point sets lie on each other, whatever the order of their points (a motif and HIS
 * tracing, a rosace and its turned copy)? Every point of each has a point of the other within `eps`.
 */
export const coincide = (a, b, eps = 0.05) =>
  a.length === b.length &&
  a.every((p) => b.some((q) => dist(p, q) < eps)) &&
  b.every((p) => a.some((q) => dist(p, q) < eps));

// ── place 1: the motifs (centimetres, in their tile: 0 to 20) ──
/** The flag: a pole and its pennant — it has no symmetry, so every move of the tracing shows. */
export const FLAG = [
  [5, 3],
  [7, 3],
  [7, 9],
  [15, 13],
  [7, 17],
  [5, 17],
];
/** The flag's parts read by the world: the pole's two ends, the pennant's tip. */
const FLAG_PARTS = { foot: [0, 1], top: [4, 5], tip: 3 };
/** The flag with a shorter pennant (the trap: it looks like an image, it is not one). */
export const FLAG_SHORT = [
  [5, 3],
  [7, 3],
  [7, 9],
  [13, 13],
  [7, 17],
  [5, 17],
];
/** The nested tile's squares: 5,5 cm and 11 cm about the tile's centre. */
export const square = (side, c = [10, 10]) => {
  const h = side / 2;
  return [
    [c[0] - h, c[1] - h],
    [c[0] + h, c[1] - h],
    [c[0] + h, c[1] + h],
    [c[0] - h, c[1] + h],
  ];
};
/** A motif of a tile (col, row from the panel's bottom left) placed in the panel. */
export const inTile = (motif, col, row) => move(motif, [20 * col, 20 * row]);

/** A direction as words (the larger of its two parts). */
const word = ([x, y]) =>
  Math.abs(x) >= Math.abs(y) ? (x > 0 ? 'vers la droite' : 'vers la gauche') : y > 0 ? 'vers le haut' : 'vers le bas';
/** Where a flag (6 points, in the FLAG's order) points, and where its pennant sits on its pole. */
export function flagLook(pts) {
  const foot = centroid(FLAG_PARTS.foot.map((i) => pts[i]));
  const top = centroid(FLAG_PARTS.top.map((i) => pts[i]));
  const mid = centroid([foot, top]);
  const tip = pts[FLAG_PARTS.tip];
  const pennant = centroid([pts[2], pts[3], pts[4]]);
  // the pennant's end of the pole: its middle measured ALONG the pole, as the scene shows it (en haut, à gauche …)
  const u = [top[0] - foot[0], top[1] - foot[1]];
  const k = ((pennant[0] - mid[0]) * u[0] + (pennant[1] - mid[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1);
  const along = word([k * u[0], k * u[1]]);
  return {
    points: word([tip[0] - mid[0], tip[1] - mid[1]]),
    sits: {
      'vers le haut': 'en haut',
      'vers le bas': 'en bas',
      'vers la droite': 'à droite',
      'vers la gauche': 'à gauche',
    }[along],
    pole: dist(foot, top),
  };
}
/**
 * THE VERDICT ON HIS TRACING: `his` (the tracing's points) against `target` → 'ok' | { why: 'size', his, want } (a
 * length of the motif, cm) | { why: 'far', d } (cm between the middles of their boxes) | { why: 'points', his, want } (where the
 * flag points) | { why: 'sits', his, want } (at which end of the pole its pennant is: en haut, à gauche …) | { why: 'tilt' } (leaning
 * otherwise). `kind`: 'flag' | 'square'.
 */
export function tracingVerdict(his, target, kind = 'flag') {
  if (coincide(his, target)) return 'ok';
  const len = (pts) => (kind === 'flag' ? flagLook(pts).pole : dist(pts[0], pts[1]));
  if (Math.abs(len(his) - len(target)) > 0.05)
    return { why: 'size', his: round(len(his), 2), want: round(len(target), 2) };
  const d = dist(boxMid(his), boxMid(target));
  if (d > 0.5) return { why: 'far', d: round(d, 1) };
  const a = flagLook(his);
  const b = flagLook(target);
  if (a.points !== b.points) return { why: 'points', his: a.points, want: b.points };
  if (a.sits !== b.sits) return { why: 'sits', his: a.sits, want: b.sits };
  return { why: 'tilt' };
}

// ── place 1: the wall's panel (9 px a centimetre) ──
export const K1 = 9;
const WALL = { cx: 480, cy: 372 };
/** A panel of w × h centimetres → its corner (px of its (0, 0), its bottom left). */
export const panelOf = (w, h) => ({ w, h, x0: WALL.cx - (K1 * w) / 2, y0: WALL.cy + (K1 * h) / 2 });
export const wallPx = (P, [x, y]) => [round(P.x0 + K1 * x, 3), round(P.y0 - K1 * y, 3)];
/** The panel's nodes: every 10 cm (tile corners, joints' middles, tile centres). */
function nodesOf(P) {
  const out = [];
  for (let x = 0; x <= P.w; x += 10) for (let y = 0; y <= P.h; y += 10) out.push([x, y]);
  return out;
}
/** A slide snapped to 5 cm. */
export const snap5 = ([x, y]) => [Math.round(x / 5) * 5 + 0, Math.round(y / 5) * 5 + 0];
/** An angle snapped to 15°. */
export const snap15 = (a) => Math.round(a / 15) * 15 + 0;
/** A ratio snapped to the tracing's four marks. */
const RATIOS = [0.5, 1, 2, 3];
export const snapRatio = (k) => RATIOS.reduce((b, r) => (Math.abs(r - k) < Math.abs(b - k) ? r : b), 1);

// ── place 2: the rosace panel (pixels about O) ──
export const ROS = { x: 480, y: 384, r0: 44, r1: 160, r2: 292 };
/** One petal (pointing right, pixels from O): a kite, symmetric about its axis; narrower when there are many. */
export function petal(n) {
  const w = Math.min(40, round(ROS.r1 * Math.tan(Math.PI / n) * 0.78, 3));
  return [
    [ROS.r0, 0],
    [ROS.r1, w],
    [ROS.r2, 0],
    [ROS.r1, -w],
  ];
}
/** One arm of a pinwheel: its blade on one side only — no symmetry. */
export const ARM = [
  [ROS.r0, 0],
  [ROS.r2, 0],
  [210, 84],
];
/** The rosace: the motif and its images by the rotations of centre O and angle 360° ÷ n (petal i at 90° + i·360/n). */
export function rosaceOf(n, motif = petal(n), start = 90) {
  const out = [];
  for (let i = 0; i < n; i += 1) out.push(rotAll(motif, start + (360 * i) / n));
  return out;
}
const flat = (polys) => polys.flat();
/** The click: the rosace turned by `deg` lies on itself (every vertex within `eps` px of one). */
export const backOn = (polys, deg, eps = 7) => coincide(rotAll(flat(polys), deg), flat(polys), eps);
/** The fold: the rosace folded along the line through O at `deg` lies on itself. */
export const foldsOn = (polys, deg, eps = 7) =>
  coincide(reflectAll(flat(polys), [0, 0], rot([100, 0], deg)), flat(polys), eps);
export const rosPx = ([x, y]) => [round(ROS.x + x, 3), round(ROS.y - y, 3)];

// ── place 3: the floor (pixels; 9 px a centimetre, a node every 10 cm) ──
export const FLOOR = { x0: 120, y0: -4, size: 720, cx: 480, cy: 356, node: 90 };
/** The stamp's petal (pointing right, pixels from its pin). */
export const STAMP = [
  [40, 0],
  [150, 20],
  [280, 0],
  [150, -20],
];
/** The angle of stamp i (0, 1, 2 …) turned by α from the first, which points up. */
export const stampAngle = (i, alpha) => 90 + i * alpha;
/**
 * THE STAMPS of an angle: stamp, turn by α, stamp again … until the next stamp lands on the first (it closes) or goes
 * past a turn without landing on it (it overlaps). → { n, closes, over } — `n` the stamps laid in one turn, `over` the
 * angle of the stamp past the turn (degrees from the first) when it does not close.
 */
export function stampsOf(alpha, max = 400) {
  if (!(alpha > 0)) return { n: 1, closes: false, over: null };
  for (let i = 1; i <= max; i += 1) {
    const a = round(i * alpha, 6);
    if (Math.abs(a - 360) < 1e-6) return { n: i, closes: true, over: null };
    if (a > 360) return { n: i, closes: false, over: a };
  }
  return { n: max, closes: false, over: null };
}
/** The nearest node of the floor to a point of the scene. */
export const floorNode = ([px, py]) => [
  Math.max(FLOOR.x0, Math.min(FLOOR.x0 + FLOOR.size, FLOOR.x0 + FLOOR.node * Math.round((px - FLOOR.x0) / FLOOR.node))),
  Math.max(
    FLOOR.y0 + FLOOR.node,
    Math.min(FLOOR.y0 + FLOOR.size - FLOOR.node, FLOOR.y0 + FLOOR.node * Math.round((py - FLOOR.y0) / FLOOR.node)),
  ),
];
/** A stamp in the scene: the petal turned by `deg` about the pin (px, y down). */
export const stampPoly = (pin, deg) => rotAll(STAMP, deg).map(([x, y]) => [round(pin[0] + x, 3), round(pin[1] - y, 3)]);

// ─────────────────────────────── shared drawings ───────────────────────────────

export const label = (x, y, s, cls = 'tw-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;
export const pts = (list) => list.map((p) => `${round(p[0], 2)},${round(p[1], 2)}`).join(' ');

const leg = (dx) =>
  `<path d="M${dx} -46v38" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${dx} -46v38" stroke="#8a97b8" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
/** Zéro on foot (feet at x, y), an apron of the workshop; `s` his scale. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-tw-zero><g class="tw-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 64h32v30q-16 8 -32 0z" fill="${OCHRE}" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const personSvg = (
  x,
  y,
  { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', apron = '', s = 0.8 } = {},
) =>
  `<g transform="translate(${x} ${y})" data-tw-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-18 -98h36l-2 58h-32z" fill="${apron}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="tw-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Achour': { top: '#b9c7e6', hair: '#2b211c', skin: '#c98e66', apron: OCHRE },
  Léon: { top: '#9fd6b0', hair: '#6b4a2f', skin: '#f0c7a4', apron: OCHRE },
  Romy: { top: '#c9b8f0', hair: '#a5652d', skin: '#f0c7a4' },
  Malik: { top: '#ffd59a', hair: '#1f1a17', skin: '#8d5b3e' },
  Enzo: { top: '#bfe3f2', hair: '#e0b04a', skin: '#f0c7a4' },
};
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

/** A round handle he takes (≥ 44 px). */
export const handleSvg = (id, x, y, { live = true, icon = '' } = {}) =>
  `<g class="tw-handle${live ? ' is-live' : ''}" data-tw-handle="${id}" transform="translate(${round(x, 2)} ${round(y, 2)})"><circle r="28" class="tw-hit"/><circle r="17" class="tw-grip"/>${icon ? `<text y="7" class="tw-grip-t" text-anchor="middle">${icon}</text>` : ''}</g>`;

/** A circular arrow of a turn about (cx, cy) radius r, from angle a0 by d degrees (signed, ↺ positive), y down. */
export function arcSvg(cx, cy, r, a0, d, cls = 'tw-arc') {
  if (Math.abs(d) < 0.5) return '';
  const steps = Math.max(2, Math.ceil(Math.abs(d) / 6));
  let path = '';
  for (let i = 0; i <= steps; i += 1) {
    const a = ((a0 + (d * i) / steps) * Math.PI) / 180;
    path += `${i ? 'L' : 'M'}${round(cx + r * Math.cos(a), 2)} ${round(cy - r * Math.sin(a), 2)}`;
  }
  const a = ((a0 + d) * Math.PI) / 180;
  const [x, y] = [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  const s = Math.sign(d);
  const [tx, ty] = [-Math.sin(a) * s, -Math.cos(a) * s];
  const [nx, ny] = [-ty, tx];
  return `<path class="${cls}" d="${path}"/><path class="${cls}-head" d="M${round(x + tx * 11, 2)} ${round(y + ty * 11, 2)}L${round(x + nx * 6, 2)} ${round(y + ny * 6, 2)}L${round(x - nx * 6, 2)} ${round(y - ny * 6, 2)}z"/>`;
}

// ── place 1: the showroom ──
export const murDecor = () => `<rect width="${W}" height="${H}" fill="#f6f2ea"/>
  <rect y="600" width="${W}" height="${H - 600}" fill="#ece4d4"/>
  <g fill="#efe8db" stroke="#e2d8c4" stroke-width="2">${[24, 846].map((x) => `<rect x="${x}" y="90" width="90" height="120" rx="6"/><rect x="${x}" y="230" width="90" height="120" rx="6"/>`).join('')}</g>`;
/** A sample panel: its tiles (pale cement, an ochre border), the motifs in brand blue, the circled ones numbered. */
export function panelSvg(P, motifs, { circled = [], names = [] } = {}) {
  let s = `<rect x="${P.x0 - 12}" y="${P.y0 - K1 * P.h - 12}" width="${K1 * P.w + 24}" height="${K1 * P.h + 24}" rx="10" class="tw-frame"/>`;
  for (let x = 0; x < P.w; x += 20)
    for (let y = 0; y < P.h; y += 20) {
      const [px, py] = wallPx(P, [x, y + 20]);
      s += `<rect x="${px}" y="${py}" width="${20 * K1}" height="${20 * K1}" class="tw-tile"/><rect x="${px + 8}" y="${py + 8}" width="${20 * K1 - 16}" height="${20 * K1 - 16}" class="tw-tile-in"/>`;
    }
  motifs.forEach((m, i) => {
    s += `<polygon points="${pts(m.map((p) => wallPx(P, p)))}" class="tw-motif" data-tw-motif="${i}"/>`;
  });
  const seen = [];
  circled.forEach((i, k) => {
    const c = wallPx(P, centroid(motifs[i]));
    // two motifs about the same centre (the nested squares): one circle, the second tag on the other side
    const twin = seen.some((q) => dist(q, c) < 1);
    seen.push(c);
    if (!twin) s += `<circle cx="${c[0]}" cy="${c[1]}" r="${K1 * 10.4}" class="tw-circle"/>`;
    s += label(c[0] + (twin ? 1 : -1) * K1 * 8.6, c[1] - K1 * 7.4, names[k] ?? String(k + 1), 'tw-tag');
  });
  return s;
}
/** HIS tracing paper: the motif copied in orange on a translucent sheet. */
export const tracingSvg = (P, poly, { cls = '' } = {}) => {
  const q = poly.map((p) => wallPx(P, p));
  return `<g class="tw-tracing ${cls}" data-tw-handle="calque"><polygon points="${pts(q)}" class="tw-tracing-sheet"/><polygon points="${pts(q)}" class="tw-tracing-line"/></g>`;
};
/** The pins of the wall's nodes: each its own target (a replayed tap names its node, never a position). */
export const nodesSvg = (P, on = true) =>
  on
    ? nodesOf(P)
        .map(([x, y]) => {
          const [px, py] = wallPx(P, [x, y]);
          return `<g class="tw-node" data-tw-node="${x}_${y}"><circle cx="${px}" cy="${py}" r="22" class="tw-hit"/><circle cx="${px}" cy="${py}" r="6" class="tw-node-dot"/></g>`;
        })
        .join('')
    : '';
export const pinSvg = (x, y) =>
  `<g class="tw-pin"><circle cx="${x}" cy="${y}" r="11" class="tw-pin-head"/><circle cx="${x - 3}" cy="${y - 3}" r="3.5" fill="#fff"/></g>`;

// ── place 2: the workshop's table ──
export const rosaceDecor = () => `<rect width="${W}" height="${H}" fill="#f3efe7"/>
  <rect x="96" y="20" width="768" height="728" rx="28" class="tw-table"/>
  <circle cx="${ROS.x}" cy="${ROS.y}" r="318" class="tw-panel-disc"/>`;
/** The rosace panel's motifs (`polys`, pixels about O) in brand blue. */
export const rosaceSvg = (polys, cls = 'tw-petal') =>
  polys.map((p, i) => `<polygon points="${pts(p.map(rosPx))}" class="${cls}" data-tw-petal="${i}"/>`).join('');

// ── place 3: the entrance floor ──
export const solDecor = () => {
  let s = `<rect width="${W}" height="${H}" fill="#efe9de"/><rect x="0" y="0" width="${FLOOR.x0 - 8}" height="${H}" fill="#e6dfd1"/><rect x="${FLOOR.x0 + FLOOR.size + 8}" y="0" width="${W - FLOOR.x0 - FLOOR.size - 8}" height="${H}" fill="#e6dfd1"/>`;
  for (let i = 0; i < 4; i += 1)
    for (let j = 0; j < 4; j += 1)
      s += `<rect x="${FLOOR.x0 + 180 * i}" y="${FLOOR.y0 + 180 * j}" width="180" height="180" class="tw-floor-tile"/>`;
  s += `<path d="M${FLOOR.cx - 22} ${FLOOR.cy}h44M${FLOOR.cx} ${FLOOR.cy - 22}v44" class="tw-cross"/>`;
  return s;
};
export const stampSvg = (poly, cls = 'tw-stamp', id = '') =>
  `<polygon points="${pts(poly)}" class="${cls}"${id ? ` data-tw-stamp="${id}"` : ''}/>`;

// ── the opening question: the floor's plan, a flower of 9 petals, ONE drawn ──
export function hookSvg() {
  const c = [240, 250];
  let s = `<rect width="480" height="500" fill="#f6f2ea"/><rect x="20" y="30" width="440" height="440" rx="8" fill="#fff" stroke="#d8cfbd" stroke-width="3"/>`;
  for (let i = 1; i < 4; i += 1)
    s += `<path d="M${20 + 110 * i} 30v440M20 ${30 + 110 * i}h440" stroke="#ece4d4" stroke-width="2"/>`;
  s += `<circle cx="${c[0]}" cy="${c[1]}" r="178" fill="none" stroke="#c9cfdc" stroke-width="2" stroke-dasharray="7 6"/>`;
  for (let i = 1; i < 9; i += 1) {
    const poly = rotAll(
      STAMP.map(([x, y]) => [x * 0.62, y * 0.62]),
      90 + 40 * i,
    ).map(([x, y]) => [c[0] + x, c[1] - y]);
    s += `<polygon points="${pts(poly)}" fill="none" stroke="#c9cfdc" stroke-width="2" stroke-dasharray="5 5"/>`;
  }
  const first = rotAll(
    STAMP.map(([x, y]) => [x * 0.62, y * 0.62]),
    90,
  ).map(([x, y]) => [c[0] + x, c[1] - y]);
  s += `<polygon points="${pts(first)}" fill="#cfdcfd" stroke="${BLUE}" stroke-width="3"/>`;
  s += `<path d="M${c[0] - 14} ${c[1]}h28M${c[0]} ${c[1] - 14}v28" stroke="${INK}" stroke-width="3"/>`;
  s += `<g transform="translate(262 424)"><rect width="196" height="46" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="2"/><text x="98" y="32" text-anchor="middle" font-size="28" font-weight="800" fill="${INK}">9 pétales</text></g>`;
  return s;
}
