/**
 * « Ombres et lumière » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2); dark ink for text, the brand blue for what he handles and for the figures, the light a soft
 * yellow, HIS marks orange. One viewBox for every place: W × H (kit2d's scene box). Design:
 * docs/reports/DESIGN_2D_HOMOTHETIE.md.
 *
 * EVERY SHADOW IS CAST BY ITS LIGHT RAY (design « Rules shared by the three places »): the line from the lamp through
 * the point, followed to the table (`castOnTable`), the paper (`castThroughLens`) or the drap (`castOnDrap`) — never
 * computed from the rule k × d; `shadowLight.test.js` checks that the rays and the homothety agree.
 *   la table d’ombres  the light table from above, 4 px a cm, the lamp's foot O at (260, 520); the lamp 84 cm above it
 *                      on the side gauge (5 px a cm) where the glass plate's stand slides; the bird, the hedgehog, the
 *                      star painted on the plate, their shadows on the table, the rays from O, the chalk marks;
 *   le labo photo      the darkroom's baseboard as a plan, 2 px a mm, the lens O at (480, 384): the negative small around
 *                      O (± 18 mm), the photo's frame (± 90 mm), the pins, the rays through the lens;
 *   le spectacle       the shadow theatre from the side: the lamp at (60, 400), the rail, the drap; 2,2 px a cm (the
 *                      dragon) then 2,1 (the cat); the pinhole box at 8 px a cm.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
const BLUE = '#3b6cf6';
const LIGHT = '#fff1a8';
const ORANGE = '#f08a24';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number as a sentence writes it (« 1,5 »). */
export const txtN = (x, d = 3) => fr(x, d);
/** A number in KaTeX (`1{,}5`, `-2{,}5`). */
export const texN = (x, d = 3) =>
  fr(x, d)
    .replace('−', '-')
    .replace(',', '{,}')
    .replace(/[\s  ]/g, '\\,');
/** A value snapped to a step, kept between lo and hi. */
export const snapTo = (x, step, lo, hi) => round(Math.max(lo, Math.min(hi, Math.round(x / step) * step)), 6);
/** The point at distance d along the angle a (degrees). */
export const polar = (d, a) => [
  round(d * Math.cos((a * Math.PI) / 180), 9),
  round(d * Math.sin((a * Math.PI) / 180), 9),
];
export const dist = ([x, y]) => round(Math.hypot(x, y), 6);

/**
 * THE LAMP OVER THE TABLE: the lamp at height L above its foot (0, 0); a point (x, y) of a plate at height h. Its ray,
 * (0, 0, L) + t × ((x, y, h) − (0, 0, L)), meets the table z = 0 when t = L ÷ (L − h). PURE.
 */
export const castOnTable = (L, h, [x, y]) => {
  const t = L / (L - h);
  return [round(t * x), round(t * y)];
};
/** The ratio a plate at height h gives, read on the gauge (the ray of the point (1, 0)). PURE. */
export const plateRatio = (L, h) => castOnTable(L, h, [1, 0])[0];
/**
 * THE ENLARGER: the negative `above` above the lens O, the paper `below` under it; the ray from (x, y, above) through
 * (0, 0, 0) meets z = −below when t = −below ÷ above. PURE.
 */
export const castThroughLens = (above, below, [x, y]) => {
  const t = -below / above;
  return [round(t * x), round(t * y)];
};
/**
 * THE THEATRE, side view: the lamp at (0, 0), a puppet standing on the lamp's axis at distance d, its top h above it;
 * the ray from the lamp through the top meets the drap at distance D at the height h × D ÷ d (Thalès). A screen BEHIND
 * a hole (D < 0) gives a negative height: the image upside down. PURE.
 */
export const castOnDrap = (D, d, h) => round((h * D) / d);

// ─────────────────────────────── shared drawings ───────────────────────────────

const text = (x, y, s, cls = 'ol-num', anchor = 'middle', extra = '') =>
  `<text class="${cls}" x="${round(x, 2)}" y="${round(y, 2)}" text-anchor="${anchor}"${extra}>${s}</text>`;
export const label = (x, y, s, anchor = 'middle', cls = 'ol-caption') => text(x, y, s, cls, anchor);

const leg = (dx) =>
  `<path d="M${dx} -48v40" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${dx} -48v40" stroke="#33498a" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#2b2f3a"/>`;
/** Zéro on foot, his feet on (x, y): the robot with a little torch at his belt. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ol-zero><g class="ol-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="14" width="48" height="38" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="25" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M30 14v-9" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="4" r="4" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="${BLUE}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="40" y="84" width="16" height="9" rx="3" fill="${LIGHT}" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const LOOK = {
  'Mme Lefort': { top: '#c66a9e', hair: '#3a2a22', skin: '#e3b08c' },
  'M. Kessler': { top: '#5b7a6a', hair: '#9a9a9a', skin: '#e7b48f' },
  Nour: { top: '#e0a33a', hair: '#1f1a18', skin: '#b9825c' },
  Basile: { top: '#6a86c9', hair: '#c98a3a', skin: '#f0c7a5' },
  Hugo: { top: '#7b9b4a', hair: '#5a3a22', skin: '#e9bb98' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. */
export const who = (name, x, y, s = 0.8) => {
  const { top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f' } = LOOK[name] ?? {};
  return `<g transform="translate(${x} ${y})" data-ol-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#4a5a86" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.4" fill="${INK}"/><circle cx="7" cy="-127" r="2.4" fill="${INK}"/>
    <path d="M-7 -117q7 5 14 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  </g>${text(0, -s * 160, name, 'ol-name')}</g>`;
};

/** A mark of HIS (orange): a ring with a cross, a big transparent grip when it answers his hand. */
export const markSvg = ([x, y], { id = '', live = false, tone = '' } = {}) =>
  `<g class="ol-mark ${tone} ${live ? 'is-live' : ''}" ${id ? `data-ol-handle="${id}"` : ''}>${live ? `<circle cx="${x}" cy="${y}" r="24" class="ol-hit"/>` : ''}<circle cx="${x}" cy="${y}" r="11" fill="#fff" stroke="${ORANGE}" stroke-width="4"/><path d="M${x - 6} ${y - 6}l12 12M${x + 6} ${y - 6}l-12 12" stroke="${ORANGE}" stroke-width="3" stroke-linecap="round"/></g>`;

// ─────────────────────────────── place 1: the light table ───────────────────────────────

/** The light table from above: 4 px a cm, the lamp's foot O at (260, 520), y upwards. */
export const TB = { ox: 260, oy: 520, k: 4, lamp: 84 };
export const tpx = ([x, y]) => [round(TB.ox + TB.k * x, 3), round(TB.oy - TB.k * y, 3)];
/** The gauge of the plate's stand: 5 px a cm, 0 at y = 640, the lamp (84 cm) at y = 220; its stand's grip. */
export const GAUGE = { x: 880, y0: 640, k: 5 };
export const gy = (h) => round(GAUGE.y0 - GAUGE.k * h, 3);
/** The table's height (cm) under a pointer on the gauge. */
export const gaugeAt = (y) => (GAUGE.y0 - y) / GAUGE.k;

export const tableDecor = () => `<rect width="${W}" height="${H}" fill="#f5f2ea"/>
  <rect x="0" y="0" width="${W}" height="40" fill="#ebe6da"/>
  <rect x="30" y="56" width="790" height="630" rx="22" fill="#fbfaf3" stroke="#d9d2bf" stroke-width="4"/>
  <rect x="44" y="70" width="762" height="602" rx="16" fill="#fffdf2" stroke="#ece5cf" stroke-width="2"/>
  <g opacity="0.35">${Array.from({ length: 18 }, (_, i) => `<path d="M${64 + i * 42} 74v594" stroke="#efe7cc" stroke-width="1.5"/>`).join('')}</g>`;

/** The lamp's foot O: a cross under the lamp, its light pool. */
export const footSvg = (on) =>
  `${on ? `<circle cx="${TB.ox}" cy="${TB.oy}" r="320" fill="url(#ol-pool)" class="ol-pool"/>` : ''}<defs><radialGradient id="ol-pool"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.85"/><stop offset="1" stop-color="${LIGHT}" stop-opacity="0"/></radialGradient></defs>
  <path d="M${TB.ox - 12} ${TB.oy - 12}l24 24M${TB.ox + 12} ${TB.oy - 12}l-24 24" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
  ${text(TB.ox - 18, TB.oy + 30, 'pied de la lampe', 'ol-caption ol-caption--small', 'start')}`;

/** A ray from the foot O through a point (cm), drawn faint to the table's edge; `tone`: 'is-lit' while he works on it. */
export const raySvg = (p, tone = '') => {
  const d = dist(p);
  const [ux, uy] = [p[0] / d, -p[1] / d];
  const [x0, y0] = tpx([0, 0]);
  // stopped at the table's inner edge (x 44–806, y 70–672): a ray never crosses the gauge
  const reach = (u, from, lo, hi) => (u > 0 ? (hi - from) / u : u < 0 ? (lo - from) / u : Infinity);
  const t = Math.min(reach(ux, x0, 44, 806), reach(uy, y0, 70, 672));
  return `<line x1="${x0}" y1="${y0}" x2="${round(x0 + t * ux, 2)}" y2="${round(y0 + t * uy, 2)}" class="ol-ray ${tone}"/>`;
};

/** A figure painted on the plate (points in cm): its outline in the brand blue, its shadow grey on the table. */
export const figureSvg = (pts, { shadow = null, close = true, cls = '' } = {}) => {
  const path = (list) => `M${list.map((p) => tpx(p).join(' ')).join('L')}${close ? 'z' : ''}`;
  return `${shadow ? `<path d="${path(shadow)}" class="ol-shadow"/>` : ''}<path d="${path(pts)}" class="ol-glass ${cls}"/>`;
};
/** A point of a figure (cm), a dot with its name. */
export const dotSvg = (p, name = '') => {
  const [x, y] = tpx(p);
  // its name below, on the side away from its ray (the ray leaves the foot towards the upper right): a mark set on the
  // point never hides it
  return `<circle cx="${x}" cy="${y}" r="6" fill="${BLUE}" stroke="#fff" stroke-width="2"/>${name ? text(x + 6, y + 30, name, 'ol-caption ol-caption--small', 'middle') : ''}`;
};
/** A shadow's point (cm), the grey disc where it lands. */
export const shadowDot = (p) => {
  const [x, y] = tpx(p);
  return `<circle cx="${x}" cy="${y}" r="9" class="ol-shadow-dot"/>`;
};

/** The bird of glass (its corners, design « Place 1 »: (40 ; 9), (35 ; 12), (28 ; 21), (21 ; 20) cm) and its outline. */
export const BIRD = [
  [40, 9],
  [28, 21],
  [21, 20],
  [35, 12],
];
/** The hedgehog: a body around its nose and tail (polar points at the angles of the design). */
export const hogShape = (nose, tail) => {
  const n = polar(nose.d, nose.a);
  const t = polar(tail.d, tail.a);
  const mid = [(n[0] + t[0]) / 2, (n[1] + t[1]) / 2];
  // a lens-shaped body: the nose, two sides bulging off the line, the tail
  const ux = t[0] - n[0];
  const uy = t[1] - n[1];
  const len = Math.hypot(ux, uy);
  const nx = -uy / len;
  const ny = ux / len;
  return [n, [mid[0] + 7 * nx, mid[1] + 7 * ny], t, [mid[0] - 5 * nx, mid[1] - 5 * ny]].map(([x, y]) => [
    round(x, 3),
    round(y, 3),
  ]);
};
/** A five-pointed star whose first tip is at `tip` (cm), its centre at 0,55 of the way from O. */
export const starShape = (tip) => {
  const d = dist(tip);
  const a = Math.atan2(tip[1], tip[0]);
  const c = [Math.cos(a) * d * 0.82, Math.sin(a) * d * 0.82];
  const R = d * 0.18;
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const ang = a + (i * Math.PI) / 5;
    const r = i % 2 ? R * 0.45 : R;
    pts.push([round(c[0] + r * Math.cos(ang), 3), round(c[1] + r * Math.sin(ang), 3)]);
  }
  return pts;
};

/** The side gauge: the lamp at 84 cm, the plate at h, its four heights, « × k » printed beside the stand. */
export function gaugeSvg(h, { live = false, k = null } = {}) {
  const x = GAUGE.x;
  let s = `<rect x="${x - 46}" y="${gy(TB.lamp) - 40}" width="92" height="${GAUGE.k * TB.lamp + 70}" rx="14" fill="#fff" stroke="#d9d2bf" stroke-width="3"/>`;
  s += `<path d="M${x} ${gy(TB.lamp) - 26}v20" stroke="${INK}" stroke-width="3"/><path d="M${x - 20} ${gy(TB.lamp) + 4}l20 -12l20 12z" fill="${LIGHT}" stroke="${INK}" stroke-width="2.5"/>`;
  s += text(x, gy(TB.lamp) - 30, 'lampe', 'ol-caption ol-caption--small');
  s += text(x + 30, gy(TB.lamp) + 6, '84', 'ol-num ol-num--small', 'start');
  s += `<line x1="${x}" y1="${gy(0)}" x2="${x}" y2="${gy(TB.lamp)}" stroke="${INK}" stroke-width="3"/>`;
  for (const t of [28, 36, 49, 56])
    s += `<line x1="${x - 8}" y1="${gy(t)}" x2="${x + 8}" y2="${gy(t)}" stroke="${INK}" stroke-width="2"/>${text(x + 14, gy(t) + 5, String(t), 'ol-num ol-num--small', 'start')}`;
  s += text(x, gy(0) + 22, 'table', 'ol-caption ol-caption--small');
  s += `<g data-ol-handle="stand" class="ol-stand ${live ? 'is-live' : ''}"><rect x="${x - 40}" y="${gy(h) - 9}" width="80" height="18" rx="9" class="ol-stand__plate"/>${live ? `<rect x="${x - 46}" y="${gy(h) - 26}" width="92" height="52" class="ol-hit"/>` : ''}</g>`;
  s += text(x - 54, gy(h) + 6, `${h} cm`, 'ol-read', 'end');
  if (k !== null) s += text(x - 54, gy(h) - 20, `× ${txtN(k)}`, 'ol-gauge-k', 'end');
  return s;
}

/** The parallel rays of the sun over a plate (the trap): the same-size shadow, offset. */
export function sunSvg(pts) {
  const off = [-30, -22];
  const shadow = pts.map(([x, y]) => [x + off[0], y + off[1]]);
  let s = '';
  for (const p of pts.filter((_, i) => i % 2 === 0)) {
    const [x0, y0] = tpx([p[0] - off[0] * 1.4, p[1] - off[1] * 1.4]);
    const [x1, y1] = tpx([p[0] + off[0], p[1] + off[1]]);
    s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="ol-sunray"/>`;
  }
  return `${figureSvg(pts, { shadow })}${s}<circle cx="760" cy="120" r="36" fill="${LIGHT}" stroke="#e6c74a" stroke-width="4"/>${text(760, 182, 'le soleil', 'ol-caption ol-caption--small')}`;
}

// ─────────────────────────────── place 2: the darkroom ───────────────────────────────

/** The baseboard as a plan: 2 px a mm, the lens O at (480, 384), y upwards. */
export const LB = { ox: 480, oy: 384, k: 2, neg: 18, photo: 90 };
export const lpx = ([x, y]) => [round(LB.ox + LB.k * x, 3), round(LB.oy - LB.k * y, 3)];
/** The point (mm) under a pointer, snapped to the millimetre. */
export const laboAt = ([x, y]) => [Math.round((x - LB.ox) / LB.k), Math.round((LB.oy - y) / LB.k)];

export const laboDecor = () => `<rect width="${W}" height="${H}" fill="#fbeeee"/>
  <rect x="0" y="0" width="${W}" height="40" fill="#f6e0e0"/>
  <circle cx="900" cy="24" r="12" fill="#f3a5a5" stroke="#d87b7b" stroke-width="2"/>
  <rect x="260" y="114" width="440" height="540" rx="14" fill="#efe6e2" stroke="#d8c4bd" stroke-width="3"/>
  <rect x="280" y="134" width="400" height="500" fill="#fffdfb" stroke="#e2d3cd" stroke-width="2"/>
  ${text(480, 670, 'le papier', 'ol-caption ol-caption--small')}
  <g transform="translate(790 150)"><rect x="-8" y="0" width="16" height="470" fill="#d8c4bd"/><rect x="-60" y="40" width="120" height="70" rx="12" fill="#f4ebe8" stroke="${INK}" stroke-width="2.5"/>
  <rect x="-40" y="112" width="80" height="16" rx="4" fill="#e6d2cc" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="146" r="16" fill="#dfe8fb" stroke="${INK}" stroke-width="2.5"/>
  ${text(0, 82, 'agrandisseur', 'ol-caption ol-caption--small')}</g>`;

/** The cat of the negative (mm): its eye at (12 ; 5), the tip of its tail at (−8 ; −15) — design « Place 2 ». */
export const CAT = {
  body: [
    [6, 1],
    [9, 7],
    [11, 10],
    [12, 8],
    [15, 9],
    [16, 5],
    [14, 1],
    [8, -2],
    [6, -7],
    [-4, -7],
    [-7, -4],
    [-8, -15],
    [-10, -11],
    [-9, -3],
    [-4, 0],
  ],
  eye: [12, 5],
  tail: [-8, -15],
};
/** A house (the first negative), mm: a square and its roof — upright when the roof is up. */
export const HOUSE = [
  [-10, -10],
  [10, -10],
  [10, 4],
  [0, 13],
  [-10, 4],
];
/** A figure in mm, scaled by `s` from O (the negative: s = 1; the photo: s = ratio). */
export const labFigure = (pts, s, cls) =>
  `<path d="M${pts.map(([x, y]) => lpx([s * x, s * y]).join(' ')).join('L')}z" class="${cls}"/>`;

/** The negative, small around O, in its carrier (± 18 mm); `turn`: the carrier's handle answers his hand. */
export const negativeSvg = (inner, { live = false } = {}) => {
  const [x0, y0] = lpx([-LB.neg, LB.neg]);
  const s = 2 * LB.neg * LB.k;
  return `<g data-ol-carrier class="ol-carrier ${live ? 'is-live' : ''}"><rect x="${x0 - 10}" y="${y0 - 10}" width="${s + 20}" height="${s + 20}" rx="8" class="ol-carrier__frame"/><rect x="${x0}" y="${y0}" width="${s}" height="${s}" class="ol-negative"/>${inner}${live ? `<rect x="${x0 - 30}" y="${y0 - 30}" width="${s + 60}" height="${s + 60}" class="ol-hit"/>` : ''}</g>`;
};
/** The photo's frame (± 90 mm) on the paper, dashed. */
export const photoFrame = () => {
  const [x0, y0] = lpx([-LB.photo, LB.photo]);
  return `<rect x="${x0}" y="${y0}" width="${2 * LB.photo * LB.k}" height="${2 * LB.photo * LB.k}" class="ol-photo"/>`;
};
/** A ray through the lens: from a point of the negative (mm) to its image. */
export const lensRay = (p, q) => {
  const [x0, y0] = lpx(p);
  const [x1, y1] = lpx(q);
  return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="ol-ray is-lit"/>`;
};
/** The lens O at the centre of the plan. */
export const lensSvg = () =>
  `<circle cx="${LB.ox}" cy="${LB.oy}" r="7" fill="#dfe8fb" stroke="${INK}" stroke-width="2.5"/>${text(LB.ox, LB.oy + 64, 'lentille O', 'ol-caption ol-caption--small')}`;
/** A pin (mm): HIS orange one, or the image's point (blue) when exposed. */
export const pinSvg = (p, { his = true, name = '' } = {}) => {
  const [x, y] = lpx(p);
  return his
    ? `<g class="ol-pin"><circle cx="${x}" cy="${y}" r="9" fill="${ORANGE}" stroke="#fff" stroke-width="3"/><path d="M${x} ${y}l9 -22" stroke="${INK}" stroke-width="3"/>${name ? text(x + 14, y - 22, name, 'ol-caption ol-caption--small', 'start') : ''}</g>`
    : `<circle cx="${x}" cy="${y}" r="7" fill="${BLUE}" stroke="#fff" stroke-width="2"/>`;
};
/** A point of the negative (mm), named. */
export const negDot = (p, name = '') => {
  const [x, y] = lpx(p);
  return `<circle cx="${x}" cy="${y}" r="4.5" fill="${BLUE}" stroke="#fff" stroke-width="1.5"/>${name ? text(x + 8, y - 8, name, 'ol-caption ol-caption--small', 'start') : ''}`;
};

// ─────────────────────────────── place 3: the shadow theatre ───────────────────────────────

/** The theatre from the side: the lamp O at (60, 400) on the rail's axis; `k` px a cm; the floor at 650. */
export const TH = { ox: 60, oy: 400, floor: 650 };
export const thx = (k, cm) => round(TH.ox + k * cm, 3);
export const thy = (k, cm) => round(TH.oy - k * cm, 3);

export const hallDecor = () => `<rect width="${W}" height="${H}" fill="#f1effa"/>
  <rect x="0" y="0" width="${W}" height="40" fill="#e6e2f5"/>
  <rect x="0" y="${TH.floor}" width="${W}" height="${H - TH.floor}" fill="#e7e1d6"/>
  <path d="M0 ${TH.floor}h${W}" stroke="#cfc6b6" stroke-width="3"/>`;

/** The lamp O on its stand, the rail along its axis to the drap. */
export const lampSvg = (k, drap) =>
  `<path d="M${TH.ox} ${TH.oy + 14}V${TH.floor}" stroke="${INK}" stroke-width="4"/><path d="M${TH.ox - 26} ${TH.floor}h52" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M${TH.ox - 22} ${TH.oy - 16}h30l14 16l-14 16h-30z" fill="${LIGHT}" stroke="${INK}" stroke-width="3"/>
  <circle cx="${TH.ox}" cy="${TH.oy}" r="4" fill="${INK}"/>${text(TH.ox, TH.oy - 26, 'lampe O', 'ol-caption ol-caption--small')}
  <line x1="${TH.ox + 24}" y1="${TH.oy}" x2="${thx(k, drap) - 6}" y2="${TH.oy}" class="ol-rail"/>`;
/** The drap at distance `drap` (cm): a pale cloth from the ceiling to the floor. */
export const drapSvg = (k, drap) => {
  const x = thx(k, drap);
  return `<rect x="${x}" y="60" width="14" height="${TH.floor - 60}" fill="#fbfaf6" stroke="#d6d0c4" stroke-width="2"/><path d="M${x - 6} 56h26" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${text(x + 7, 50, 'drap', 'ol-caption ol-caption--small')}`;
};
/** A puppet standing on the rail at distance d (cm), h cm tall; `live`: it slides along the rail; `tilt`: leaned. */
export const puppetSvg = (k, d, h, { live = false, name = '', tilt = 0 } = {}) => {
  const x = thx(k, d);
  const top = [round(x + tilt * k, 3), thy(k, h)];
  return `<g data-ol-handle="${live ? 'puppet' : ''}" class="ol-puppet ${live ? 'is-live' : ''}">${live ? `<rect x="${x - 30}" y="${top[1] - 20}" width="60" height="${TH.oy - top[1] + 50}" class="ol-hit"/>` : ''}
    <line x1="${x}" y1="${TH.oy}" x2="${top[0]}" y2="${top[1]}" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="${top[0]}" cy="${top[1]}" r="8" fill="${BLUE}" stroke="#fff" stroke-width="2"/>
    <path d="M${x} ${TH.oy}v${TH.floor - TH.oy - 120}" stroke="#9aa7c4" stroke-width="3"/>
    <rect x="${x - 16}" y="${TH.oy - 4}" width="32" height="10" rx="5" fill="${INK}"/>
    ${name ? text(x, TH.oy + 28, name, 'ol-caption ol-caption--small') : ''}</g>`;
};
/** The shadow on the drap of a puppet (cm), from its two rays (lamp → foot, lamp → top). */
export const dropShadow = (k, drap, d, h, { tilt = 0 } = {}) => {
  const x = thx(k, drap);
  // the foot is on the axis: its ray stays on the axis; the top's ray meets the drap at castOnDrap
  const topH = castOnDrap(drap, d + tilt, h);
  const y = thy(k, topH);
  return `<line x1="${TH.ox}" y1="${TH.oy}" x2="${x}" y2="${y}" class="ol-ray is-lit"/><rect x="${x - 4}" y="${Math.min(y, TH.oy)}" width="12" height="${Math.abs(TH.oy - y)}" class="ol-drop"/>`;
};
/** A tape laid from the lamp along the floor: its length written (m). */
export const tapeSvg = (k, cm, y, words) => {
  const x1 = thx(k, cm);
  return `<g class="ol-tape"><path d="M${TH.ox} ${y}H${x1}" stroke="#e2b33c" stroke-width="10" stroke-linecap="round"/><path d="M${TH.ox} ${y - 9}v18M${x1} ${y - 9}v18" stroke="${INK}" stroke-width="2.5"/>${text((TH.ox + x1) / 2, y - 12, words, 'ol-read')}</g>`;
};

/** The pinhole box: 8 px a cm, the hole at (520, 420); a candle `d` cm before it, the screen `screen` cm behind. */
const PIN = { hx: 520, hy: 420, k: 8 };
export function pinholeSvg({ d, screen, candle, open = false }) {
  const x0 = PIN.hx - PIN.k * d;
  const xs = PIN.hx + PIN.k * screen;
  const top = PIN.hy - PIN.k * candle;
  const img = castOnDrap(-screen, d, candle);
  const yi = PIN.hy - PIN.k * img;
  let s = `<rect x="${PIN.hx - 4}" y="${PIN.hy - 130}" width="${xs - PIN.hx + 24}" height="260" rx="10" fill="#f4efe6" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="${PIN.hx - 6}" y="${PIN.hy - 4}" width="12" height="8" fill="#fff"/>${text(PIN.hx, PIN.hy + 150, 'trou', 'ol-caption ol-caption--small')}`;
  s += `<rect x="${xs}" y="${PIN.hy - 110}" width="8" height="220" fill="#fbfaf6" stroke="#d6d0c4" stroke-width="2"/>${text(xs + 4, PIN.hy - 118, 'écran', 'ol-caption ol-caption--small')}`;
  s += `<rect x="${x0 - 10}" y="${top + 26}" width="20" height="${PIN.hy - top - 26}" fill="#fbf3dc" stroke="${INK}" stroke-width="2.5"/><path d="M${x0} ${top}q-10 14 0 26q10 -12 0 -26z" fill="#f6b74a" stroke="#d8892c" stroke-width="2"/>`;
  s += `<line x1="${x0}" y1="${PIN.hy}" x2="${PIN.hx}" y2="${PIN.hy}" class="ol-axis"/>`;
  if (open) {
    s += `<line x1="${x0}" y1="${top}" x2="${xs}" y2="${yi}" class="ol-ray is-lit"/>`;
    s += `<rect x="${xs - 10}" y="${PIN.hy}" width="8" height="${yi - PIN.hy}" fill="#f6b74a" opacity="0.85"/>`;
  }
  s += `<path d="M${x0} ${PIN.hy + 60}H${PIN.hx}" stroke="#e2b33c" stroke-width="6"/>${text((x0 + PIN.hx) / 2, PIN.hy + 84, `${txtN(d)} cm`, 'ol-read')}`;
  s += `<path d="M${PIN.hx} ${PIN.hy + 60}H${xs}" stroke="#7fb2e8" stroke-width="6"/>${text((PIN.hx + xs) / 2 + 20, PIN.hy + 84, `${txtN(screen)} cm`, 'ol-read', 'start')}`;
  s += text(x0 - 18, (top + PIN.hy) / 2, `${txtN(candle)} cm`, 'ol-read', 'end');
  return s;
}

/** Bars of a prediction: the puppet h, its shadow s, HIS k × h (orange) — one scale fitted to the tallest. */
export function barsSvg({ h, s, his = null }) {
  const top = Math.max(h, s, his ?? 0);
  const k = 380 / top;
  const bar = (x, v, cls, words) =>
    `<rect x="${x}" y="${round(560 - k * v, 2)}" width="80" height="${round(k * Math.abs(v), 2)}" class="${cls}"/>${text(x + 40, round(560 - k * v - 12, 2), words, 'ol-read')}`;
  let out = `<path d="M180 560h620" stroke="${INK}" stroke-width="3"/>`;
  out += bar(240, h, 'ol-bar', `${txtN(h)} cm`) + text(280, 590, 'marionnette', 'ol-caption ol-caption--small');
  out +=
    bar(420, s, 'ol-bar ol-bar--shadow', `${txtN(s)} cm`) + text(460, 590, 'ombre', 'ol-caption ol-caption--small');
  if (his !== null)
    out +=
      bar(600, his, 'ol-bar ol-bar--his', `${txtN(his)} cm`) +
      text(640, 590, 'ton rapport', 'ol-caption ol-caption--small');
  return out;
}

// ─────────────────────────────── the opening question ───────────────────────────────

/** The opening's situation: the lamp, the puppet at 1,6 m, the drap at 6,4 m — no shadow drawn, nothing of the answer. */
export const hookSvg = () => `<rect width="480" height="190" rx="14" fill="#f1effa"/>
  <path d="M0 160h480" stroke="#cfc6b6" stroke-width="3"/>
  <path d="M40 84h22l10 12l-10 12h-22z" fill="${LIGHT}" stroke="${INK}" stroke-width="2.5"/><path d="M50 108v52" stroke="${INK}" stroke-width="3"/>
  <line x1="74" y1="96" x2="430" y2="96" stroke="#c9c2e4" stroke-width="2" stroke-dasharray="6 6"/>
  <path d="M140 96v-30" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/><circle cx="140" cy="62" r="6" fill="${BLUE}"/>
  <rect x="432" y="20" width="12" height="140" fill="#fbfaf6" stroke="#d6d0c4" stroke-width="2"/>
  <path d="M50 176H140" stroke="#e2b33c" stroke-width="5"/><text class="ol-caption ol-caption--small" x="95" y="186" text-anchor="middle">1,6 m</text>
  <path d="M50 150H438" stroke="#7fb2e8" stroke-width="3"/><text class="ol-caption ol-caption--small" x="300" y="144" text-anchor="middle">6,4 m</text>
  <text class="ol-caption ol-caption--small" x="160" y="58" text-anchor="start">23 cm</text>
  <text class="ol-caption ol-caption--small" x="438" y="14" text-anchor="middle">drap</text>`;
