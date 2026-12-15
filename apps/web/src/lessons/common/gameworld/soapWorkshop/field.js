/**
 * « La savonnerie » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor (GAME_WORLD.md
 * §0 A2): cream and lavender rooms; dark ink for text, the brand blue for what he handles and for the figures, the
 * paste a soft pink, HIS paper and HIS paste orange. One viewBox for every place: W × H (kit2d's scene box). Design:
 * docs/reports/DESIGN_2D_EFFET_D_UNE_HOMOTHETIE.md.
 *
 * EXACT (design « Rules shared by the three places »): an enlarged label, mould or figure is the image of the small one
 * by `scalePoly` / `scaleBox` from a marked corner or centre; an area is the shoelace area of the drawn polygon, a
 * volume the product of the drawn edges, an angle the one measured on the drawn image — never the rule k², k³ itself;
 * `soapWorkshop.test.js` checks that the pieces tile, the bricks fill and the angles are kept.
 *   l’étiquette   the packing table from above, 40 px a cm; the gabarit's pinned corner G at (380, 150), y downwards;
 *                 the roll and the cut pieces on the left;
 *   les moules    the moulding bench in cavalier perspective, 20 px a cm, the depth drawn at 45° and halved;
 *   l’enseigne    the sign-maker's screen: a drawing software, a centre O, the figure and its image, 20 or 30 px a cm,
 *                 the property tags in its right panel.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
const BLUE = '#3b6cf6';
const PASTE = '#f6c9dd';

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
/** The area of a polygon (shoelace), its points in order. PURE. */
export const areaOf = (pts) =>
  round(
    Math.abs(pts.reduce((s, [x, y], i) => s + x * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y, 0)) /
      2,
    9,
  );
/** The image of a polygon by the homothety of centre c and ratio k: c + k × (P − c). PURE. */
export const scalePoly = (pts, k, c = [0, 0]) =>
  pts.map(([x, y]) => [round(c[0] + k * (x - c[0])), round(c[1] + k * (y - c[1]))]);
/** A rectangle from its corner (x, y), its width and height. PURE. */
export const rectPts = (x, y, w, h) => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];
/** The angle (degrees) of a polygon at its corner i, measured on the drawn points. PURE. */
export const angleAt = (pts, i) => {
  const n = pts.length;
  const [px, py] = pts[i];
  const [ax, ay] = pts[(i + n - 1) % n];
  const [bx, by] = pts[(i + 1) % n];
  const u = [ax - px, ay - py];
  const v = [bx - px, by - py];
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return round((Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI, 6);
};
/** The length of the side from corner i to corner i + 1. PURE. */
export const sideOf = (pts, i) => {
  const [ax, ay] = pts[i];
  const [bx, by] = pts[(i + 1) % pts.length];
  return round(Math.hypot(bx - ax, by - ay), 9);
};
/** A box's three edges multiplied by k (an image by a homothety from its corner). PURE. */
export const scaleBox = (dims, k) => dims.map((x) => round(Math.abs(k) * x));
/** The volume of a box: the product of its edges. PURE. */
export const volumeOf = ([a, b, c]) => round(a * b * c, 9);

// ─────────────────────────────── shared drawings ───────────────────────────────

const text = (x, y, s, cls = 'sv-num', anchor = 'middle') =>
  `<text class="${cls}" x="${round(x, 2)}" y="${round(y, 2)}" text-anchor="${anchor}">${s}</text>`;
const path = (pts) => `M${pts.map(([x, y]) => `${round(x, 2)} ${round(y, 2)}`).join('L')}z`;

const leg = (dx) =>
  `<path d="M${dx} -48v40" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${dx} -48v40" stroke="#33498a" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#2b2f3a"/>`;
/** Zéro on foot, his feet on (x, y): the robot with a soap-pink apron. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-sv-zero><g class="sv-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="14" width="48" height="38" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="25" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="28" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M30 14v-9" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="4" r="4" fill="${PASTE}" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="${BLUE}" stroke="${INK}" stroke-width="3.5"/>
      <path d="M16 70h28v22q-14 8 -28 0z" fill="${PASTE}" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const LOOK = {
  'Mme Perrin': { top: '#b77fb0', hair: '#7a7a7a', skin: '#e9bb98' },
  Inaya: { top: '#e0a33a', hair: '#1f1a18', skin: '#b9825c' },
  Gabin: { top: '#6a86c9', hair: '#c98a3a', skin: '#f0c7a5' },
  Arthur: { top: '#7b9b4a', hair: '#5a3a22', skin: '#e9bb98' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. */
export const who = (name, x, y, s = 0.8) => {
  const { top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f' } = LOOK[name] ?? {};
  return `<g transform="translate(${x} ${y})" data-sv-person="${name}"><g transform="scale(${s})">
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
  </g>${text(0, -s * 160, name, 'sv-name')}</g>`;
};

// ─────────────────────────────── place 1: the packing table ───────────────────────────────

/** The packing table from above: 40 px a cm; the gabarit's pinned corner G. */
export const ET = { gx: 380, gy: 150, s: 40 };
/** A point of the table in cm (from G, y downwards) → px. */
export const epx = ([x, y]) => [round(ET.gx + ET.s * x, 3), round(ET.gy + ET.s * y, 3)];

export const etiquetteDecor = () => `<rect width="${W}" height="${H}" fill="#f7f2ea"/>
  <rect x="0" y="0" width="${W}" height="40" fill="#efe6da"/>
  <rect x="22" y="56" width="916" height="420" rx="22" fill="#fdfaf3" stroke="#e2d8c3" stroke-width="4"/>
  <rect x="34" y="96" width="304" height="364" rx="14" fill="#f6efe2" stroke="#e6dcc8" stroke-width="2"/>
  ${text(186, 86, 'la table d’emballage', 'sv-caption sv-caption--small')}
  <path d="M0 610h${W}" stroke="#eadfcf" stroke-width="3"/>`;

/** A piece of paper (cm, from G or from its own px corner): the label's pale paper, its blue edge, a word inside. */
export const paperSvg = (x, y, w, h, { cls = '', word = '', id = '' } = {}) =>
  `<g class="sv-paper ${cls}" ${id ? `data-sv-piece="${id}"` : ''}><rect x="${round(x, 2)}" y="${round(y, 2)}" width="${round(w, 2)}" height="${round(h, 2)}" rx="3"/>${
    word ? text(x + w / 2, y + h / 2 + 7, word, 'sv-word') : ''
  }</g>`;
/** The gabarit printed on the table (cm from G): its dashed outline, the pin of its corner G. */
export const gabaritSvg = (w, h, { tone = '' } = {}) => {
  const [x, y] = epx([0, 0]);
  return `<rect x="${x}" y="${y}" width="${ET.s * w}" height="${ET.s * h}" class="sv-gabarit ${tone}"/>
  <circle cx="${x}" cy="${y}" r="8" fill="${INK}"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`;
};
/** A triangle (cm from G): `cls` the paper's look. */
export const triSvg = (pts, { cls = '', id = '', at = null } = {}) => {
  const list = at ? pts.map(([x, y]) => [at[0] + ET.s * x, at[1] + ET.s * y]) : pts.map(epx);
  return `<path d="${path(list)}" class="sv-paper-tri ${cls}" ${id ? `data-sv-piece="${id}"` : ''}/>`;
};
/** The ribbon laid around a rectangle of px (x, y, w, h): pink, with its length. */
export const ribbonSvg = (x, y, w, h, len) =>
  `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" rx="6" class="sv-ribbon"/>${text(x + w / 2, y - 16, `ruban ${len} cm`, 'sv-read')}`;
/** The roll of ribbon (a thing he taps). */
export const ribbonRoll = (x, y, live) =>
  `<g data-sv-tap="ribbon" class="sv-roll ${live ? 'is-live' : ''}"><circle cx="${x}" cy="${y}" r="30" fill="#f8d7e6" stroke="${BLUE}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="10" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${text(x, y + 50, 'ruban', 'sv-caption sv-caption--small')}</g>`;

/** The label (cm) and the cut pieces of goal 2: whole, halves, quarter — sizes in cm. */
export const LABEL = { a: 4.4, b: 2.4 };
export const PIECES = {
  entiere: { w: 4.4, h: 2.4, word: '1' },
  demiLarge: { w: 2.2, h: 2.4, word: '½' },
  demiHaute: { w: 4.4, h: 1.2, word: '½' },
  quart: { w: 2.2, h: 1.2, word: '¼' },
};
/** The places of the pieces on the gabarit × 1,5 (cm from G): the whole at the pin, the halves, the quarter. */
export const MID_SLOTS = [
  { kind: 'entiere', x: 0, y: 0 },
  { kind: 'demiLarge', x: 4.4, y: 0 },
  { kind: 'demiHaute', x: 0, y: 2.4 },
  { kind: 'quart', x: 4.4, y: 2.4 },
];
/** Where a piece waits on the table (px, its top-left corner). */
export const TRAY = {
  entiere: [52, 120],
  demiLarge: [240, 120],
  demiHaute: [52, 250],
  quart: [240, 250],
};
/** The four places of goal 1 on the gabarit × 2. */
export const BIG_SLOTS = [
  { x: 0, y: 0 },
  { x: 4.4, y: 0 },
  { x: 0, y: 2.4 },
  { x: 4.4, y: 2.4 },
];
/** The lid's triangle (cm, from its own corner): base 3, height 2,6, apex above 1,2. */
export const LID = [
  [0, 2.6],
  [3, 2.6],
  [1.2, 0],
];
/** The four triangles tiling the lid × 2 (cm from G): three point up, the middle one point down. */
export const lidSlots = () => {
  const up = (dx, dy) => LID.map(([x, y]) => [round(x + dx), round(y + dy)]);
  return [
    { kind: 'haut', pts: up(1.2, 0) },
    { kind: 'haut', pts: up(0, 2.6) },
    { kind: 'haut', pts: up(3, 2.6) },
    {
      kind: 'bas',
      pts: [
        [1.2, 2.6],
        [4.2, 2.6],
        [3, 5.2],
      ],
    },
  ];
};
/** The centre of a list of points. */
export const centreOf = (pts) => [
  round(pts.reduce((s, p) => s + p[0], 0) / pts.length, 6),
  round(pts.reduce((s, p) => s + p[1], 0) / pts.length, 6),
];

// ─────────────────────────────── place 2: the moulding bench ───────────────────────────────

/** Cavalier perspective: 20 px a cm across and up, the depth at 45° and halved. */
const CAV = { s: 20, d: round(10 * Math.SQRT1_2, 6) };
/** A point (x across, y in depth, z up; cm) of a box whose front-bottom-left corner is at px O. */
export const cav = (O, [x, y, z]) => [round(O[0] + CAV.s * x + CAV.d * y, 3), round(O[1] - CAV.s * z - CAV.d * y, 3)];

/** A solid box (a soap, the paste): its front, top and right faces. */
export const boxSvg = (O, [x0, y0, z0], [a, b, c], { cls = 'sv-soap', id = '' } = {}) => {
  const P = (x, y, z) => cav(O, [x0 + x, y0 + y, z0 + z]);
  const front = [P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)];
  const top = [P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)];
  const right = [P(a, 0, 0), P(a, b, 0), P(a, b, c), P(a, 0, c)];
  return `<g class="${cls}" ${id ? `data-sv-piece="${id}"` : ''}><path d="${path(right)}" class="is-side"/><path d="${path(top)}" class="is-top"/><path d="${path(front)}" class="is-front"/></g>`;
};
/** An open mould's back (the floor, the back and left walls), drawn before what it holds. */
export const mouldBack = (O, [a, b, c]) => {
  const P = (x, y, z) => cav(O, [x, y, z]);
  return `<g class="sv-mould-back"><path d="${path([P(0, 0, 0), P(a, 0, 0), P(a, b, 0), P(0, b, 0)])}"/><path d="${path([P(0, b, 0), P(a, b, 0), P(a, b, c), P(0, b, c)])}"/><path d="${path([P(0, 0, 0), P(0, b, 0), P(0, b, c), P(0, 0, c)])}"/></g>`;
};
/** An open mould's front (its front and right walls, glassy), drawn after what it holds; its rim. */
export const mouldFront = (O, [a, b, c], { tone = '' } = {}) => {
  const P = (x, y, z) => cav(O, [x, y, z]);
  return `<g class="sv-mould-front ${tone}"><path d="${path([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)])}"/><path d="${path([P(a, 0, 0), P(a, b, 0), P(a, b, c), P(a, 0, c)])}"/><path d="${path([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)])}" class="is-rim"/></g>`;
};
/** The paste in a mould up to `level` cm (over the rim: the rim's level and a spill). */
export const pasteSvg = (O, [a, b, c], level, { his = false } = {}) => {
  if (level <= 0) return '';
  const lv = Math.min(level, c);
  let s = boxSvg(O, [0, 0, 0], [a, b, lv], { cls: `sv-paste ${his ? 'is-his' : ''}` });
  if (level > c + 1e-9) {
    const [x, y] = cav(O, [a, 0, c]);
    s += `<path d="M${x} ${y}q16 10 10 40q-4 18 12 26" class="sv-spill ${his ? 'is-his' : ''}"/>`;
  }
  return s;
};
/** The cells of a box filled by bricks a × b × c, n across, m in depth, l high (painter's order: back to front). */
export const cellsOf = ([a, b, c], [n, m, l]) => {
  const out = [];
  for (let j = m - 1; j >= 0; j -= 1)
    for (let z = 0; z < l; z += 1) for (let i = 0; i < n; i += 1) out.push({ i, j, z, at: [i * a, j * b, z * c] });
  return out;
};
/** The centre (px) of a cell of bricks a × b × c. */
export const cellCentre = (O, [a, b, c], cell) => cav(O, [cell.at[0] + a / 2, cell.at[1] + b / 2, cell.at[2] + c / 2]);

export const mouldDecor = () => `<rect width="${W}" height="${H}" fill="#f4f0f8"/>
  <rect x="0" y="0" width="${W}" height="40" fill="#e9e2f1"/>
  <rect x="22" y="480" width="916" height="34" rx="8" fill="#e8dfd2" stroke="#d6cab6" stroke-width="3"/>
  <rect x="34" y="96" width="290" height="374" rx="14" fill="#efe9f4" stroke="#ddd3e8" stroke-width="2"/>
  ${text(178, 86, 'le chariot', 'sv-caption sv-caption--small')}
  <path d="M0 610h${W}" stroke="#e3dbea" stroke-width="3"/>`;

// ─────────────────────────────── place 3: the sign-maker's screen ───────────────────────────────

/** The screen: the canvas of the software and its right panel of tags. */
export const SCR = { x: 30, y: 52, w: 900, h: 470, panel: 700 };
export const screenDecor = () => `<rect width="${W}" height="${H}" fill="#eef2f8"/>
  <rect x="${SCR.x - 10}" y="${SCR.y - 10}" width="${SCR.w + 20}" height="${SCR.h + 20}" rx="18" fill="#dfe5ef"/>
  <rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" rx="10" fill="#fff" stroke="#c9d3e6" stroke-width="2"/>
  <rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="34" rx="10" fill="#f1f4fa"/>
  ${text(SCR.x + 18, SCR.y + 23, 'Enseigne — logiciel de dessin', 'sv-caption sv-caption--small', 'start')}
  <rect x="${SCR.panel}" y="${SCR.y + 34}" width="${SCR.x + SCR.w - SCR.panel}" height="${SCR.h - 34}" fill="#f6f8fc"/>
  ${text((SCR.panel + SCR.x + SCR.w) / 2, SCR.y + 62, 'Propriétés', 'sv-caption sv-caption--small')}
  <path d="M300 ${SCR.y + SCR.h + 10}v40M660 ${SCR.y + SCR.h + 10}v40" stroke="#c9d3e6" stroke-width="10"/>
  <path d="M0 610h${W}" stroke="#dde4ef" stroke-width="3"/>`;
/** A plan of the screen: the centre O at px (ox, oy), s px a cm, y upwards. */
export const planPx =
  ({ ox, oy, s }) =>
  ([x, y]) => [round(ox + s * x, 3), round(oy - s * y, 3)];
/** A figure of the software (cm, y up) in its plan: blue (his figure) or grey-blue (the image). */
export const shapeSvg = (pl, pts, { cls = 'sv-shape' } = {}) =>
  `<path d="${path(pts.map(planPx(pl)))}" class="${cls}"/>`;
/** The centre O, a cross and its name. */
export const centreSvg = (pl) => {
  const [x, y] = planPx(pl)([0, 0]);
  return `<path d="M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>${text(x - 14, y + 24, 'O', 'sv-num', 'end')}`;
};
/** The dashed lines from O through each corner of the figure to its image's. */
export const raysSvg = (pl, pts, img) => {
  const p = planPx(pl);
  return pts
    .map((q, i) => {
      const [x0, y0] = p(img[i]);
      const [x1, y1] = p(q);
      const [ox, oy] = p([0, 0]);
      const far = Math.hypot(x0 - ox, y0 - oy) > Math.hypot(x1 - ox, y1 - oy) ? [x0, y0] : [x1, y1];
      const near = far[0] === x0 && far[1] === y0 ? [x1, y1] : [x0, y0];
      // a negative ratio: the line crosses O, from the figure to the image
      const from = Math.sign((x0 - ox) * (x1 - ox) + (y0 - oy) * (y1 - oy)) < 0 ? near : [ox, oy];
      return `<line x1="${from[0]}" y1="${from[1]}" x2="${far[0]}" y2="${far[1]}" class="sv-ray"/>`;
    })
    .join('');
};
/** The software's protractor reading at a corner: the angle written beside it, outside the figure. */
export const angleMark = (pl, pts, i, { cls = 'sv-read' } = {}) => {
  const p = planPx(pl);
  const [x, y] = p(pts[i]);
  const [cx, cy] = p(centreOf(pts));
  const d = Math.hypot(cx - x, cy - y) || 1;
  // written OUTSIDE the corner, away from the figure's centre: two corners of a small figure never share their place
  return `${text(x - ((cx - x) / d) * 26, y - ((cy - y) / d) * 26 + 6, `${txtN(angleAt(pts, i), 0)}°`, cls)}`;
};
/** A tag of the panel: a rounded label he carries onto the image. */
export const tagSvg = (x, y, words, { id = '', cls = '' } = {}) =>
  `<g class="sv-tag ${cls}" ${id ? `data-sv-piece="${id}"` : ''}><rect x="${round(x, 2)}" y="${round(y, 2)}" width="210" height="46" rx="12"/>${text(x + 105, y + 29, words, 'sv-tag-word')}</g>`;
/** A button drawn on the screen (a thing he taps). */
export const screenBtn = (x, y, words, name, live) =>
  `<g data-sv-tap="${name}" class="sv-screen-btn ${live ? 'is-live' : ''}"><rect x="${x}" y="${y}" width="150" height="44" rx="10"/>${text(x + 75, y + 29, words, 'sv-btn-word')}</g>`;

// ─────────────────────────────── the opening question ───────────────────────────────

/** The soap and the guest soap, side by side in cavalier perspective — nothing of the answer. */
export const hookSvg = () => {
  const O = [40, 160];
  const O2 = [330, 160];
  const k = 14 / CAV.s;
  const big = boxSvg([0, 0], [0, 0, 0], [8, 7, 3], { cls: 'sv-soap' });
  const small = boxSvg([0, 0], [0, 0, 0], [4, 3.5, 1.5], { cls: 'sv-soap' });
  return `<rect width="480" height="190" rx="14" fill="#f7f2ea"/><path d="M0 162h480" stroke="#e2d8c3" stroke-width="3"/>
  <g transform="translate(${O[0]} ${O[1]}) scale(${k})">${big}</g><g transform="translate(${O2[0]} ${O2[1]}) scale(${k})">${small}</g>
  ${text(115, 184, '168 cm³', 'sv-caption sv-caption--small')}${text(380, 184, '?', 'sv-caption sv-caption--small')}`;
};
