/**
 * « Le samedi des jeux » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): a woodwork workshop, a médiathèque's word table, a role-play room; dark ink for text, the brand
 * blue or a saturated colour for what he handles. One viewBox for every place: W × H (kit2d's scene box).
 *   place 1  « L'atelier des dés »       stickers on a die's NET (a cross of six squares, an octahedron of eight
 *                                         triangles), folded and thrown on a felt mat; its faces grouped in COLUMNS by
 *                                         drawing (the chances); a wooden block TIPPED about a bottom edge;
 *   place 2  « La table des mots »       a cloth bag poured on a tray, letter TILES carried onto a RACK graduated from
 *                                         0 to 1 (always 860 px long: a tile is 1/n of it);
 *   place 3  « La salle des aventuriers » a 20-faced die dropped in a TOWER, its faces laid as a RING of tokens, each
 *                                         flipped blue ↔ grey; the two arcs pulled apart and pushed back: the whole ring is 1.
 */
export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

export const sumOf = (list) => list.reduce((s, v) => s + v, 0);
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** Two fractions are the same number. */
export const sameFrac = ([a, b], [c, d]) => a * d === b * c;

// —— place 1: the animals, the faces, the nets ——
const ANIMALS = ['lapin', 'tortue', 'renard', 'herisson', 'chouette'];
export const ANIMAL_NAME = {
  lapin: 'lapin',
  tortue: 'tortue',
  renard: 'renard',
  herisson: 'hérisson',
  chouette: 'chouette',
};
/** How many faces carry each animal (`faces`: an animal id or null per face), in the order of `animals`. */
export const countsOf = (faces, animals = ANIMALS) => animals.map((a) => faces.filter((f) => f === a).length);
/** Every animal on as many faces: the drawings are equally likely. */
export const evenOf = (counts) => counts.length > 0 && counts.every((c) => c === counts[0] && c > 0);
/** The faces of a die stuck by counts, in order: `counts[i]` faces of `animals[i]`. */
export const facesOf = (counts, animals = ANIMALS) => counts.flatMap((c, i) => Array(c).fill(animals[i]));
/** His sentence's two animals: the one on the most faces and the one on the fewest (first in `animals` order). */
export function extremes(counts, animals = ANIMALS) {
  const most = counts.indexOf(Math.max(...counts));
  const least = counts.indexOf(Math.min(...counts));
  return { most: animals[most], many: counts[most], least: animals[least], few: counts[least] };
}

/** The NET of the cube: a cross of six squares of 96 px in the box x 60–444, y 200–488 — [col, row] of each square. */
export const NET = { x: 60, y: 200, u: 96 };
export const CROSS = [
  [1, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [1, 2],
];
/** The centre of square k of the cross. */
const crossAt = (k) => [NET.x + NET.u * (CROSS[k][0] + 0.5), NET.y + NET.u * (CROSS[k][1] + 0.5)];
/**
 * The NET of the octahedron (eight equilateral triangles of side 108): a strip of six, one more above its second and
 * one more below its fifth (« 1-6-1 », one of its eleven nets; two strips of four side by side are NOT a net: six
 * triangles would meet at one point, flat). Each triangle: its three corners. Centred in the net box. PURE.
 */
export const TRI = 108;
const TH = (TRI * Math.sqrt(3)) / 2;
export function octaNet() {
  const x0 = NET.x + (4 * NET.u - 3.5 * TRI) / 2;
  const y0 = NET.y + (3 * NET.u - 3 * TH) / 2 + TH; // the strip's top edge
  const tris = [];
  for (let k = 0; k < 6; k += 1) {
    const x = x0 + (k * TRI) / 2;
    tris.push(
      k % 2 === 0
        ? [
            [x, y0 + TH],
            [x + TRI, y0 + TH],
            [x + TRI / 2, y0],
          ]
        : [
            [x, y0],
            [x + TRI, y0],
            [x + TRI / 2, y0 + TH],
          ],
    );
  }
  // above the second (a down triangle: its top edge), below the fifth (an up triangle: its base)
  const [a, b] = [tris[1][0], tris[1][1]];
  tris.push([a, b, [(a[0] + b[0]) / 2, a[1] - TH]]);
  const [c, d] = [tris[4][0], tris[4][1]];
  tris.push([c, d, [(c[0] + d[0]) / 2, c[1] + TH]]);
  return tris;
}
/** A triangle's centre. */
const centroid = (t) => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3];
/** The faces of a die drawn in rows (10 or 12 faces, never folded: « le patron »): squares of 60 px, 5 or 6 a row. */
const ROWS = { u: 60, gap: 8 };
function rowAt(k, n) {
  const per = n / 2;
  const w = per * ROWS.u + (per - 1) * ROWS.gap;
  const x0 = NET.x + (4 * NET.u - w) / 2;
  const y0 = NET.y + (3 * NET.u - 2 * ROWS.u - ROWS.gap) / 2;
  return [
    x0 + (k % per) * (ROWS.u + ROWS.gap) + ROWS.u / 2,
    y0 + Math.floor(k / per) * (ROWS.u + ROWS.gap) + ROWS.u / 2,
  ];
}
/** Where face k of a die of `n` faces stands on the bench of place 1. */
export const faceAt = (k, n) => (n === 6 ? crossAt(k) : n === 8 ? centroid(octaNet()[k]) : rowAt(k, n));
/** Its sticker's radius. */
export const faceR = (n) => (n === 6 ? 36 : n === 8 ? 23 : 25);

/**
 * THE BLOCK'S TIP (no frequency: one tip of the hand): a box standing on a face, seen from the side — `w` its width
 * across the edge it turns about, `h` its height. It tips over once its centre passes above the edge: tan θ = w ÷ h.
 * → θ in degrees. PURE.
 */
export const tipAngle = (w, h) => (Math.atan(w / h) * 180) / Math.PI;
/** The block 2 × 3 × 5 cm: its three faces' areas. */
export const BLOCK_DIMS = [2, 3, 5];
export const faceAreas = ([a, b, c] = BLOCK_DIMS) => [a * b, a * c, b * c];

// —— place 2: the letters ——
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);
/** The tiles of a bag: the word's letters, spaces left out, in order. */
export const tilesOf = (word) => [...word.replace(/[\s-]/g, '')];
export const isVowel = (c) => VOWELS.has(c);
/** The tiles that make him play again for an event: 'consonne', 'voyelle', a letter, or letters joined by '|'. */
export function fits(event, c) {
  if (event === 'consonne') return !isVowel(c);
  if (event === 'voyelle') return isVowel(c);
  return event.split('|').includes(c);
}
/** [favourable, possible] of an event on a bag. */
export const chanceOf = (word, event) => {
  const t = tilesOf(word);
  return [t.filter((c) => fits(event, c)).length, t.length];
};
/** How many different letters a word has. */
export const lettersOf = (word) => new Set(tilesOf(word)).size;

/** THE RACK: ALWAYS 860 px long (x 50–910): two fractions of different bags are read on the same line. */
export const RACK = { x: 50, y: 560, w: 860, h: 60 };
const slotW = (n) => RACK.w / n;
/** The centre of slot k (from 0) of a rack of n slots, and the tile's side there. */
export const slotAt = (k, n) => [RACK.x + slotW(n) * (k + 0.5), RACK.y + RACK.h / 2];
export const tileOn = (n) => Math.min(slotW(n) - 4, 60);
/** The x of a share on the rack's edge (0 at its left end, 1 at its right one). */
export const edgeX = (p) => RACK.x + RACK.w * p;
/** The share a point at x gives the pin (free, not snapped), from 0 to 1. */
export const shareAt = (x) => Math.max(0, Math.min(1, (x - RACK.x) / RACK.w));
/** Where tile k of the tray lies (rows of 8, 52 px tiles). */
export const TRAY = { x: 240, y: 140, w: 520, h: 260 };
export const trayAt = (k) => [TRAY.x + 56 + (k % 8) * 58, TRAY.y + 48 + Math.floor(k / 8) * 64];
export const BAG = { x: 40, y: 120, w: 160, h: 180 };

// —— place 3: the ring ——
export const RING = { cx: 380, cy: 370, r: 220 };
/** The angle (degrees, 0 at the top, clockwise) of the centre of face i (from 0) of a ring of n: face 1 just after the top, so the arc of the k first faces runs from 0 to k ÷ n of the turn. */
export const angleOf = (i, n) => (360 * (i + 0.5)) / n;
/** A point of the ring's circle at angle `a` (degrees from the top, clockwise), at radius r. */
export const polar = (a, r = RING.r, { cx, cy } = RING) => [
  cx + r * Math.sin((a * Math.PI) / 180),
  cy - r * Math.cos((a * Math.PI) / 180),
];
/** The angle of a point about the ring's centre, 0 at the top, clockwise, in [0 ; 360[. */
export const angleAt = ([x, y], { cx, cy } = RING) => {
  const a = (Math.atan2(x - cx, cy - y) * 180) / Math.PI;
  return (a + 360) % 360;
};
/** A share of the ring set by a point (snapped to 0,01): the arc from the top, clockwise. */
export const decimalAt = (at) => Math.round(angleAt(at) / 3.6) / 100;
/** The faces i … j (from 1) of a die: a list. */
export const range = (i, j) => Array.from({ length: Math.max(0, j - i + 1) }, (_, k) => i + k);
/** The faces of a 20-faced die from 1 that are NOT in an event and NOT in his contrary: the ring's gap. */
export const gapOf = (n, A, B) => range(1, n).filter((f) => !A.includes(f) && !B.includes(f));
/** An arc's path on the ring from angle a0 to a1 (degrees), between radii r0 and r1. */
export function arcPath(a0, a1, r0 = RING.r - 34, r1 = RING.r + 34, c = RING) {
  const big = a1 - a0 > 180 ? 1 : 0;
  if (a1 - a0 >= 359.99) {
    const [x0, y0] = polar(0, r1, c);
    const [x1, y1] = polar(180, r1, c);
    const [x2, y2] = polar(0, r0, c);
    const [x3, y3] = polar(180, r0, c);
    return `M${x0} ${y0}A${r1} ${r1} 0 1 1 ${x1} ${y1}A${r1} ${r1} 0 1 1 ${x0} ${y0}ZM${x2} ${y2}A${r0} ${r0} 0 1 0 ${x3} ${y3}A${r0} ${r0} 0 1 0 ${x2} ${y2}Z`;
  }
  const p = (a, r) => polar(a, r, c).map((v) => Math.round(v * 10) / 10);
  const [ax, ay] = p(a0, r1);
  const [bx, by] = p(a1, r1);
  const [cx2, cy2] = p(a1, r0);
  const [dx, dy] = p(a0, r0);
  return `M${ax} ${ay}A${r1} ${r1} 0 ${big} 1 ${bx} ${by}L${cx2} ${cy2}A${r0} ${r0} 0 ${big} 0 ${dx} ${dy}Z`;
}
/** A number as the scene writes it (0,35). */
export const dec = (v, d = 2) =>
  (Math.round(v * 10 ** d) / 10 ** d).toFixed(d).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1: on a Saturday of games, a die on his chest. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-sj-zero><g class="sj-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="20" y="66" width="20" height="20" rx="4" fill="${BLUE}"/><circle cx="25" cy="71" r="2.2" fill="#fff"/><circle cx="35" cy="81" r="2.2" fill="#fff"/><circle cx="30" cy="76" r="2.2" fill="#fff"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head; `top`: the colour of the sweater. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 1, apron = '' }) =>
  `<g transform="translate(${x} ${y})" data-sj-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-16 -96h32l-2 46h-28z" fill="${apron}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-152 * s - 10)}" text-anchor="middle" class="sj-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same sweater in every place. */
const LOOK = {
  'Mme Delorme': { top: '#c9d6f5', hair: '#7a7d88', apron: '#e9d3b4' },
  Bilal: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Elsa: { top: '#e6c9f2', hair: '#8a4b22' },
  Noam: { top: '#f4a259', hair: '#2f2420', skin: '#d9a47e' },
};
/** Someone of the story by name, feet on (x, y), in the look he keeps. */
export const who = (name, x, y, s = 1.15) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 1: the workshop ───────────────────────────────

/** The woodwork workshop of the maison de quartier: a pale wall with a tool board, a shelf, the box of the game. */
export const workshopSvg = () => `<rect width="${W}" height="${H}" fill="#f5f1e8"/>
  <rect width="${W}" height="520" fill="#eef1f6"/>
  <rect x="470" y="60" width="200" height="120" rx="8" fill="#ece4d4"/>
  ${[0, 1, 2, 3].map((i) => `<path d="M${495 + i * 46} 80v60" stroke="#d8cdb8" stroke-width="6" stroke-linecap="round"/>`).join('')}
  <rect x="700" y="70" width="220" height="12" rx="5" fill="#e3d8c3"/>
  <rect x="712" y="88" width="130" height="80" rx="8" fill="#f6ecd6"/>
  <text x="777" y="122" text-anchor="middle" class="sj-caption">La course</text><text x="777" y="142" text-anchor="middle" class="sj-caption">des animaux</text>
  <rect x="0" y="512" width="${W}" height="18" fill="#eadfca"/>
  <rect x="0" y="530" width="${W}" height="${H - 530}" fill="#f1e8d8"/>`;

const GLYPH = {
  lapin: (c) =>
    `<ellipse cx="-7" cy="-13" rx="4.5" ry="12" fill="${c}"/><ellipse cx="7" cy="-13" rx="4.5" ry="12" fill="${c}"/><circle cx="0" cy="5" r="12" fill="${c}"/><circle cx="-4" cy="3" r="1.8" fill="#fff"/><circle cx="4" cy="3" r="1.8" fill="#fff"/>`,
  tortue: (c) =>
    `<path d="M-16 6a16 14 0 0 1 32 0z" fill="${c}"/><circle cx="19" cy="2" r="5.5" fill="${c}"/><path d="M-12 6v6M10 6v6" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/><path d="M-8 0l6 -6l6 6" fill="none" stroke="#fff" stroke-width="2"/>`,
  renard: (c) =>
    `<path d="M-16 -14l7 -10l5 8h8l5 -8l7 10l-16 24z" fill="${c}"/><path d="M-6 0l6 8l6 -8z" fill="#fff"/><circle cx="-5" cy="-6" r="1.8" fill="#fff"/><circle cx="5" cy="-6" r="1.8" fill="#fff"/>`,
  herisson: (c) =>
    `<path d="M-17 8l3 -10l4 6l3 -11l4 9l3 -11l4 10l3 -7l4 8a12 10 0 0 1 -7 6h-21z" fill="${c}"/><circle cx="14" cy="7" r="2.6" fill="${INK}"/>`,
  chouette: (c) =>
    `<path d="M-13 -16l5 7h16l5 -7v24a13 13 0 0 1 -26 0z" fill="${c}"/><circle cx="-5" cy="-2" r="5" fill="#fff"/><circle cx="5" cy="-2" r="5" fill="#fff"/><circle cx="-5" cy="-2" r="2" fill="${INK}"/><circle cx="5" cy="-2" r="2" fill="${INK}"/><path d="M-2 4l2 4l2 -4z" fill="#f4c542"/>`,
};
const ANIMAL_COLOUR = {
  lapin: BLUE,
  tortue: '#1f9461',
  renard: '#e0712a',
  herisson: '#93602f',
  chouette: '#7b54c4',
};
/** A STICKER: a white disc ringed with its animal's colour and its drawing, centred on (x, y), radius r. */
export const stickerSvg = (a, x, y, r = 34, { piece = '', cls = '' } = {}) =>
  `<g class="sj-sticker is-${a} ${cls}" transform="translate(${x} ${y})"${piece ? ` data-sj-piece="${piece}"` : ''}><circle r="${r}" fill="#fff" stroke="${ANIMAL_COLOUR[a]}" stroke-width="${Math.max(3, r / 9)}"/><g transform="scale(${r / 34})">${GLYPH[a](ANIMAL_COLOUR[a])}</g></g>`;
/** The sheet of stickers (x 40–420, y 80–170): one pile per animal, each a COPY source (it never runs out). */
const SHEET = { x: 40, y: 80, w: 380, h: 90 };
export const pileAt = (k, m) => [SHEET.x + (SHEET.w / m) * (k + 0.5), SHEET.y + SHEET.h / 2];
export const sheetSvg = (animals, { blink = false } = {}) =>
  `<g class="sj-sheet${blink ? ' is-blink' : ''}"><rect x="${SHEET.x}" y="${SHEET.y}" width="${SHEET.w}" height="${SHEET.h}" rx="12" class="sj-sheet__back"/>${animals
    .map((a, k) => {
      const [x, y] = pileAt(k, animals.length);
      return `<circle cx="${x + 5}" cy="${y + 4}" r="34" class="sj-sheet__under"/>${stickerSvg(a, x, y, 34, { piece: `pile:${a}` })}`;
    })
    .join('')}</g>`;
/** The die's NET of n faces (6: the cross, 8: the octahedron, 10 or 12: its faces in two rows) with his stickers. */
export function netSvg(n, faces, { live = false, fold = 0, lit = null } = {}) {
  let out = `<g class="sj-net${live ? ' is-live' : ''}" data-sj-net="${n}" style="--fold:${fold}">`;
  if (n === 6)
    CROSS.forEach((_cell, k) => {
      const [x, y] = crossAt(k);
      const k2 = (1 - fold * (k === 2 ? 0 : 0.85)).toFixed(3);
      out += `<g data-sj-face="${k}" transform="translate(${x} ${y}) scale(${k2})"><rect x="${-NET.u / 2 + 2}" y="${-NET.u / 2 + 2}" width="${NET.u - 4}" height="${NET.u - 4}" rx="6" class="sj-face${lit?.includes(k) ? ' is-lit' : ''}"/>${faces[k] ? stickerSvg(faces[k], 0, 0, 36) : ''}</g>`;
    });
  else if (n === 8)
    octaNet().forEach((t, k) => {
      const [x, y] = centroid(t);
      const s = (1 - fold * 0.85).toFixed(3);
      out += `<g data-sj-face="${k}" transform="translate(${x} ${y}) scale(${s})"><path d="M${t.map((p) => `${(p[0] - x).toFixed(1)} ${(p[1] - y).toFixed(1)}`).join('L')}Z" class="sj-face${lit?.includes(k) ? ' is-lit' : ''}"/>${faces[k] ? stickerSvg(faces[k], 0, 0, 23) : ''}</g>`;
    });
  else
    for (let k = 0; k < n; k += 1) {
      const [x, y] = rowAt(k, n);
      out += `<g data-sj-face="${k}" transform="translate(${x} ${y})"><rect x="${-ROWS.u / 2}" y="${-ROWS.u / 2}" width="${ROWS.u}" height="${ROWS.u}" rx="6" class="sj-face"/>${faces[k] ? stickerSvg(faces[k], 0, 0, 25) : ''}</g>`;
    }
  return `${out}</g>`;
}
/** The FOLDED die resting on the mat: a cube (6) or an octahedron (8), the face on top showing `top`. */
export function dieSvg(n, x, y, top, { piece = '', cls = '', s = 1 } = {}) {
  const body =
    n === 8
      ? `<path d="M0 -58L50 0L0 58L-50 0Z" class="sj-die__side"/><path d="M0 -58L50 0L-50 0Z" class="sj-die__top"/>${top ? stickerSvg(top, 0, -20, 18) : ''}`
      : `<path d="M-40 -22L0 -44L40 -22L0 0Z" class="sj-die__top"/><path d="M-40 -22L0 0V48L-40 26Z" class="sj-die__side"/><path d="M40 -22L0 0V48L40 26Z" class="sj-die__side is-dark"/>${top ? `<g transform="translate(0 -22) scale(1 0.55)">${stickerSvg(top, 0, 0, 26)}</g>` : ''}`;
  return `<g class="sj-die ${cls}" transform="translate(${x} ${y}) scale(${s})"${piece ? ` data-sj-piece="${piece}"` : ''}><ellipse cx="0" cy="${n === 8 ? 62 : 52}" rx="44" ry="9" class="sj-shadow"/>${body}</g>`;
}
/** The felt mat (x 500–820, y 300–620). */
export const MAT = { x: 500, y: 300, w: 320, h: 320 };
export const matSvg = () =>
  `<g class="sj-mat"><rect x="${MAT.x}" y="${MAT.y}" width="${MAT.w}" height="${MAT.h}" rx="18"/><text x="${MAT.x + MAT.w / 2}" y="${MAT.y + 26}" text-anchor="middle" class="sj-caption">le tapis de lancer</text></g>`;
/**
 * The die's faces grouped in COLUMNS, one per drawing, side by side (its chances, built with pieces): `counts[i]`
 * faces of `animals[i]` stacked from (x, bottom). `his`: a number he typed, written over the columns.
 */
export function columnsSvg(counts, animals, { x = 520, bottom = 470, u = 40, label = true } = {}) {
  let out = '<g class="sj-columns" data-sj-columns="' + counts.join('-') + '">';
  counts.forEach((c, i) => {
    const cx = x + i * (u + 18) + u / 2;
    for (let j = 0; j < c; j += 1)
      out += `<rect x="${cx - u / 2}" y="${bottom - (j + 1) * u}" width="${u}" height="${u - 3}" rx="5" class="sj-colface"/>${stickerSvg(animals[i], cx, bottom - (j + 0.5) * u - 1, u / 2 - 5)}`;
    if (label) out += `<text x="${cx}" y="${bottom + 22}" text-anchor="middle" class="sj-count">${c}</text>`;
  });
  return `${out}</g>`;
}
/**
 * The wooden BLOCK seen from the side, standing on the mat's floor at its right bottom corner (px, py), `w` × `h`
 * (px), tilted by `deg` about that corner. `arc`: the tilt drawn on an arc with its angle.
 */
export function blockSvg(px, py, w, h, deg, { id = 'block', label = '', grip = true, cls = '' } = {}) {
  const a = (deg * Math.PI) / 180;
  const rot = (x, y) => [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)];
  const pts = [rot(0, 0), rot(-w, 0), rot(-w, -h), rot(0, -h)];
  const top = rot(-w / 2, -h);
  const r = 46;
  const arc =
    deg > 0.5
      ? `<path d="M${px - r} ${py}A${r} ${r} 0 0 1 ${rot(-r, 0)[0].toFixed(1)} ${rot(-r, 0)[1].toFixed(1)}" class="sj-tiparc"/>`
      : '';
  return `<g class="sj-block ${cls}" data-sj-block="${id}">
    <path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z" class="sj-block__body"/>
    ${label ? `<text x="${((pts[0][0] + pts[2][0]) / 2).toFixed(1)}" y="${((pts[0][1] + pts[2][1]) / 2 + 6).toFixed(1)}" text-anchor="middle" class="sj-block__label">${label}</text>` : ''}
    ${arc}
    ${grip ? `<circle cx="${top[0].toFixed(1)}" cy="${top[1].toFixed(1)}" r="16" class="sj-grip" data-sj-handle="${id}"/>` : ''}
    <circle cx="${px}" cy="${py}" r="5" class="sj-pivot"/>
  </g>`;
}
/** A letter TILE (wooden): a square of side `u` centred on (x, y), its letter live text. */
export const tileSvg = (c, x, y, u = 52, { piece = '', cls = '' } = {}) =>
  `<g class="sj-tile ${cls}"${piece ? ` data-sj-piece="${piece}"` : ''}><rect x="${x - u / 2}" y="${y - u / 2}" width="${u}" height="${u}" rx="${Math.round(u / 7)}"/><text x="${x}" y="${y + u * 0.18}" text-anchor="middle" style="font-size:${Math.max(14, Math.round(u * 0.5))}px">${c}</text></g>`;

// ─────────────────────────────── place 2: the word table ───────────────────────────────

/** The médiathèque's long table of word games: pale shelves of books, the table's front edge at y 530. */
export const librarySvg = () => `<rect width="${W}" height="${H}" fill="#f2f1ec"/>
  <rect width="${W}" height="440" fill="#f1f0f8"/>
  ${[0, 1].map((r) => `<rect x="560" y="${96 + r * 64}" width="370" height="8" rx="3" fill="#e3dccb"/>${Array.from({ length: 13 }, (_, i) => `<rect x="${570 + i * 27}" y="${58 + r * 64 + (i % 3) * 4}" width="19" height="${38 - (i % 3) * 4}" rx="3" fill="${['#e7ddf3', '#dcebdd', '#f5e7cf', '#d9e7f7'][(i + r) % 4]}"/>`).join('')}`).join('')}`;
/** The table's top (behind the tiles) and its FRONT (in front of the people's legs). */
export const tableTopSvg = () => `<rect x="20" y="110" width="920" height="420" rx="16" class="sj-table"/>`;
export const tableFrontSvg = () => `<rect x="0" y="520" width="${W}" height="${H - 520}" class="sj-table__front"/>`;
/** The cloth bag, closed or poured; `label`: the word on its tag. */
export const bagSvg = ({ open = false, label = '', piece = '' } = {}) => {
  const { x, y, w, h } = BAG;
  return `<g class="sj-bag${open ? ' is-open' : ''}"${piece ? ` data-sj-piece="${piece}"` : ''}>
    <path d="M${x + 20} ${y + 40}q-24 ${h - 30} ${w / 2 - 20} ${h - 30}q${w / 2} 0 ${w / 2 - 20} ${-(h - 30)}z" class="sj-bag__cloth"/>
    ${open ? `<ellipse cx="${x + w / 2}" cy="${y + 40}" rx="${w / 2 - 22}" ry="12" class="sj-bag__mouth"/>` : `<path d="M${x + 28} ${y + 40}q${w / 2 - 28} -28 ${w - 56} 0" class="sj-bag__string"/>`}
    ${label ? `<rect x="${x + 14}" y="${y + h / 2}" width="${w - 28}" height="34" rx="8" class="sj-bag__tag"/><text x="${x + w / 2}" y="${y + h / 2 + 23}" text-anchor="middle" class="sj-bag__word" style="font-size:${label.length > 10 ? 14 : 17}px">${label}</text>` : ''}
  </g>`;
};
/** The tray where poured tiles land face up. */
export const traySvg = () =>
  `<rect x="${TRAY.x}" y="${TRAY.y}" width="${TRAY.w}" height="${TRAY.h}" rx="14" class="sj-tray"/>`;
/**
 * THE RACK of n slots (always 860 px), its laid tiles (`laid[k]`: a letter or null), its edge graduated from 0 to 1,
 * the MARK under the last laid tile (`mark`: how many are laid from the left). `blink`: slots he asked for that stay
 * empty. `small`: no edge labels (a second rack under it).
 */
export function rackSvg(n, laid = [], { mark = null, blink = [], y = RACK.y, edge = true, cls = '' } = {}) {
  const u = slotW(n);
  let out = `<g class="sj-rack ${cls}" data-sj-rack="${n}"><rect x="${RACK.x - 8}" y="${y - 6}" width="${RACK.w + 16}" height="${RACK.h + 12}" rx="10" class="sj-rack__wood"/>`;
  for (let k = 0; k < n; k += 1)
    out += `<rect x="${RACK.x + k * u + 1}" y="${y + 3}" width="${u - 2}" height="${RACK.h - 6}" rx="4" class="sj-slot${blink.includes(k) ? ' is-blink' : ''}"/>`;
  laid.forEach((c, k) => {
    if (c) out += tileSvg(c, RACK.x + u * (k + 0.5), y + RACK.h / 2, tileOn(n), { cls: 'is-laid', piece: `laid:${k}` });
  });
  if (edge) {
    const e = y + RACK.h + 10;
    out += `<path d="M${RACK.x} ${e}H${RACK.x + RACK.w}" class="sj-edge"/>`;
    for (let k = 0; k <= n; k += 1)
      out += `<path d="M${RACK.x + k * u} ${e}v${k === 0 || k === n || 2 * k === n ? 12 : 6}" class="sj-edge__tick"/>`;
    if (n % 2) out += `<path d="M${RACK.x + RACK.w / 2} ${e}v12" class="sj-edge__tick is-half"/>`;
    out += `<text x="${RACK.x}" y="${e + 30}" text-anchor="middle" class="sj-edge__num">0</text><text x="${RACK.x + RACK.w}" y="${e + 30}" text-anchor="middle" class="sj-edge__num">1</text>`;
    out += `<g class="sj-edge__num"><text x="${RACK.x + RACK.w / 2}" y="${e + 26}" text-anchor="middle" style="font-size:13px">1</text><path d="M${RACK.x + RACK.w / 2 - 6} ${e + 30}h12" stroke="${INK}" stroke-width="1.5"/><text x="${RACK.x + RACK.w / 2}" y="${e + 44}" text-anchor="middle" style="font-size:13px">2</text></g>`;
  }
  if (mark !== null) {
    const x = RACK.x + u * mark;
    out += `<g class="sj-mark" data-sj-mark="${mark}"><path d="M${x} ${y - 8}l-9 -16h18z"/><path d="M${x} ${y - 8}V${y + RACK.h + 12}"/></g>`;
  }
  return `${out}</g>`;
}
/** A fraction drawn as a share of the same 860 px (his fraction under the rack): `b` parts, `a` shaded. */
export function shareBarSvg(a, b, y, { cls = '' } = {}) {
  const u = RACK.w / b;
  let out = `<g class="sj-sharebar ${cls}" data-sj-sharebar="${a}-${b}">`;
  for (let k = 0; k < b; k += 1)
    out += `<rect x="${RACK.x + k * u + 1}" y="${y}" width="${u - 2}" height="18" rx="3" class="${k < a ? 'is-on' : ''}"/>`;
  if (a > b) out += `<rect x="${RACK.x + RACK.w + 4}" y="${y - 4}" width="40" height="26" rx="6" class="is-over"/>`;
  return `${out}</g>`;
}
/** The pin of his estimate on the rack's edge (pale), its handle below the rack. */
export const pinSvg = (p, { live = false } = {}) => {
  const x = edgeX(p);
  return `<g class="sj-pin${live ? ' is-live' : ''}" data-sj-pin="${p.toFixed(2)}"><path d="M${x} ${RACK.y - 10}V${RACK.y + RACK.h + 34}"/><circle cx="${x}" cy="${RACK.y + RACK.h + 46}" r="13" data-sj-handle="pin"/></g>`;
};

// ─────────────────────────────── place 3: the role-play room ───────────────────────────────

/** The role-play room of the maison des jeunes: pale walls, a curtain, a pale floor. */
export const roomSvg = () => `<rect width="${W}" height="${H}" fill="#f2eef4"/>
  <rect width="${W}" height="96" fill="#ebe5f1"/>
  <path d="M0 96h${W}" stroke="#ddd3e6" stroke-width="3"/>
  ${Array.from({ length: 8 }, (_, i) => `<path d="M${30 + i * 120} 0q20 48 0 96" fill="none" stroke="#e3d9ee" stroke-width="6"/>`).join('')}
  <ellipse cx="380" cy="372" rx="300" ry="292" fill="#f7f3fa"/>`;
/** Elsa's map: a bridge over a ravine (x 20–200, y 600–700). */
export const mapSvg = () => `<g class="sj-map"><rect x="20" y="600" width="180" height="100" rx="10"/>
  <path d="M40 690q20 -40 50 -40M200 650q-30 0 -50 40" class="sj-map__cliff"/><path d="M84 652h70" class="sj-map__bridge"/>
  <text x="110" y="628" text-anchor="middle" class="sj-caption">le pont</text></g>`;
/** The wooden dice tower (x 740–880, y 120–440) and its tray (x 710–940, y 450–560). */
export const TOWER = { x: 740, y: 120, w: 140, h: 320 };
export const TRAY3 = { x: 710, y: 450, w: 230, h: 110 };
export const towerSvg = () => `<g class="sj-tower">
  <rect x="${TOWER.x}" y="${TOWER.y}" width="${TOWER.w}" height="${TOWER.h}" rx="10" class="sj-tower__wood"/>
  <rect x="${TOWER.x + 22}" y="${TOWER.y - 10}" width="${TOWER.w - 44}" height="28" rx="8" class="sj-tower__mouth"/>
  ${[0, 1, 2].map((i) => `<path d="M${TOWER.x + 12} ${TOWER.y + 80 + i * 80}l${TOWER.w - 24} ${i % 2 ? -26 : 26}" class="sj-tower__step"/>`).join('')}
  <rect x="${TOWER.x + 30}" y="${TOWER.y + TOWER.h - 46}" width="${TOWER.w - 60}" height="46" rx="6" class="sj-tower__door"/>
  <text x="${TOWER.x + TOWER.w / 2}" y="${TOWER.y + 50}" text-anchor="middle" class="sj-caption">la tour</text></g>`;
export const tray3Svg = () =>
  `<rect x="${TRAY3.x}" y="${TRAY3.y}" width="${TRAY3.w}" height="${TRAY3.h}" rx="16" class="sj-tray3"/>`;
/** The 20-faced die (a pentagon look), a number on its top face. */
export const d20Svg = (x, y, face = null, { piece = '', cls = '' } = {}) =>
  `<g class="sj-d20 ${cls}" transform="translate(${x} ${y})"${piece ? ` data-sj-piece="${piece}"` : ''}><path d="M0 -34L32 -10L20 28H-20L-32 -10Z" class="sj-d20__body"/><path d="M0 -20L18 10H-18Z" class="sj-d20__face"/><text x="0" y="6" text-anchor="middle" class="sj-d20__num">${face ?? ''}</text></g>`;
/** The size of a token on a ring of n. */
export const tokenSize = (n) => Math.min(60, (0.82 * 2 * Math.PI * RING.r) / n);
/**
 * THE RING of n faces: token i (face i + 1) at angle i·360/n, face 1 at the top, numbers going clockwise. `grey`: the
 * faces flipped grey (from 1); `lit`: faces lit; `gem`: gems instead of triangles (their colours once tapped).
 */
export function ringSvg(
  n,
  { grey = [], blue = null, pale = false, lit = [], hollow = [], gems = null, live = false, nums = true } = {},
) {
  const s = tokenSize(n);
  let out = `<g class="sj-ring${live ? ' is-live' : ''}" data-sj-ring="${n}">`;
  for (let i = 0; i < n; i += 1) {
    const f = i + 1;
    const [x, y] = polar(angleOf(i, n));
    const a = angleOf(i, n);
    const state = hollow.includes(f)
      ? 'is-hollow'
      : grey.includes(f)
        ? 'is-grey'
        : pale || (blue && !blue.includes(f))
          ? 'is-pale'
          : 'is-blue';
    const cls = `sj-token ${state}${lit.includes(f) ? ' is-lit' : ''}`;
    if (gems) {
      const g = gems[i];
      out += `<g class="${cls} sj-gem${g?.shown ? ` is-${g.kind}` : ''}" data-sj-token="${f}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(s / 2).toFixed(1)}"/></g>`;
    } else
      out += `<g class="${cls}" data-sj-token="${f}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><path d="M0 ${(-s / 2).toFixed(1)}L${(s / 2).toFixed(1)} ${(s / 2.6).toFixed(1)}H${(-s / 2).toFixed(1)}Z"/>${nums ? `<text x="0" y="${(s / 4.2).toFixed(1)}" text-anchor="middle" transform="rotate(${(-a).toFixed(1)} 0 ${(s / 8).toFixed(1)})" style="font-size:${s >= 50 ? 17 : 14}px">${f}</text>` : ''}</g>`;
  }
  return `${out}</g>`;
}
/** The decimal ring: 100 ticks on the same circle (a longer one every 10). */
export function ticksSvg() {
  let out = '<g class="sj-ticks">';
  for (let k = 0; k < 100; k += 1) {
    const a = 3.6 * k;
    const [x0, y0] = polar(a, RING.r - (k % 10 ? 10 : 20));
    const [x1, y1] = polar(a, RING.r + (k % 10 ? 10 : 20));
    out += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}" class="${k % 10 ? '' : 'is-ten'}"/>`;
  }
  return `${out}</g>`;
}
/** An arc of the ring from share p0 to share p1 (0 to 1 of a full turn), `cls`: is-blue, is-grey, is-his… */
export const shareArcSvg = (p0, p1, cls, { dx = 0, dy = 0, piece = '' } = {}) =>
  p1 - p0 > 0.0001
    ? `<path d="${arcPath(360 * p0, 360 * p1, RING.r - 34, RING.r + 34, { cx: RING.cx + dx, cy: RING.cy + dy })}" class="sj-arc ${cls}"${piece ? ` data-sj-piece="${piece}"` : ''}/>`
    : '';
/** The handle at the end of an arc of share p. */
export const arcEndSvg = (p) => {
  const [x, y] = polar(360 * p, RING.r + 52);
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="16" class="sj-grip" data-sj-handle="end"/>`;
};
/** Elsa's card (a scenario card): one line of KaTeX is put over it as a plate by the place. */
export const cardSvg = (x, y, w = 230, h = 92) =>
  `<g class="sj-card"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/></g>`;
