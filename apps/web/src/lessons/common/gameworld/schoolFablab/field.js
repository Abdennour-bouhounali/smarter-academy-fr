/**
 * « Le fablab du collège » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the fablab (its 3D printer, its old computer, its cork board) and the maths room; dark ink
 * and the brand blue for Zéro, the people and what he handles. One viewBox for every place: W × H (kit2d's scene box).
 *   place 1  « Le poste du tableur »: a NUMBER RIBBON 0…30 with two brackets (the bounds of `ALEA.ENTRE.BORNES`), the
 *            F9 key, the piece the formula plays (a die, a wheel of equal parts, a bag of numbered tokens);
 *   place 2  « Le sac des jetons d'or »: the cloth bag, the tally cards in bundles, the whiteboard's STRIPS (one axis
 *            0–100 %, one row per number of draws: the rows are categories, not a scale), the tableur's lever;
 *   place 3  « Le contrôle des dés »: the shaker and its bead TUBES on one vertical ruler, the red band, two trays.
 * A SEEDED SERIES IS DATA: every tally of the design is given, and a series is built from it segment by segment (the
 * given successes placed at random positions by the stage's `rand`), so the counts at every checkpoint are exactly
 * the design's and the resume tape replays them (kit2d/resume.js).
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
export const COLORS = {
  orange: '#f08a24',
  vert: '#2e9d5b',
  rouge: '#e0405e',
  violet: '#7b4fd6',
  jaune: '#f2c230',
  bleu: '#3b6cf6',
  or: '#e3a90f',
  blanc: '#ffffff',
};

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

export const sumOf = (list) => list.reduce((s, v) => s + v, 0);
/** A share in percent, as a number (13 of 25 → 52). */
export const pctOf = (k, n) => (n ? (100 * k) / n : 0);
/** A percent as it is written (52 → « 52 », 35.5 → « 35,5 », 35.94 → « 35,94 »). */
export const pctTxt = (p) => fr(Math.round(p * 100) / 100, 2);

/**
 * A SERIES of `n` trials with EXACTLY `hits` successes, placed at random positions (`rand`): each trial is a success
 * with the chance of what is left to place (sequential draw without replacement). → [true | false] × n. PURE.
 */
export function seriesOf(n, hits, rand) {
  const out = new Array(n);
  let left = hits;
  for (let i = 0; i < n; i += 1) {
    const yes = rand() * (n - i) < left;
    out[i] = yes;
    if (yes) left -= 1;
  }
  return out;
}
/** The successes among the first `m` trials of a series. PURE. */
export function countAt(series, m) {
  let c = 0;
  const top = Math.min(m, series.length);
  for (let i = 0; i < top; i += 1) if (series[i]) c += 1;
  return c;
}
/** A list of outcomes with EXACTLY `counts[i]` times outcome i, in a random order (Fisher–Yates on `rand`). PURE. */
export function drawsOf(counts, rand) {
  const out = counts.flatMap((c, i) => Array(c).fill(i));
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** A whole number from lo to hi (both in), equally likely. PURE. */
export const between = (lo, hi, rand) => lo + Math.floor(rand() * (hi - lo + 1));
/** How many times each of 1…parts came out in a list of drawn numbers (a number with no part is not counted). */
export function tallyOf(draws, parts) {
  const t = Array(parts).fill(0);
  for (const d of draws) if (d >= 1 && d <= parts) t[d - 1] += 1;
  return t;
}
/**
 * What the bounds [lo ; hi] give a piece of `parts` equally likely outcomes: the numbers with no part (`extra`), the parts
 * with no number (`dark`), and whether every part has its number and no number is too many (`ok`). PURE.
 */
export function boundsOf(lo, hi, parts) {
  const extra = [];
  for (let n = lo; n <= hi; n += 1) if (n < 1 || n > parts) extra.push(n);
  const dark = [];
  for (let p = 1; p <= parts; p += 1) if (p < lo || p > hi) dark.push(p);
  return { extra, dark, ok: extra.length === 0 && dark.length === 0 };
}
/** The tubes' scale of a run: a round top above both twice the expected count and the tallest tube. PURE. */
export function topOf(expected, tallest) {
  const need = Math.max(2 * expected, tallest * 1.08, 10);
  const NICE = [10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000];
  return NICE.find((t) => t >= need) ?? Math.ceil(need / 1000) * 1000;
}
/**
 * The tallies of a balanced die thrown `n` times when the design gives none (place 3's reverse): each face n ÷ faces,
 * the small gaps of `gaps` added, the sum kept to n exactly. PURE.
 */
export function spreadOf(n, faces, gaps = [2, -4, 0, 4, -3, 1, -2, 2, 0, -1, 3, -2]) {
  const base = Math.floor(n / faces);
  const t = Array.from({ length: faces }, (_, i) => base + (i < n - base * faces ? 1 : 0));
  const scale = Math.max(1, Math.round(Math.sqrt(n / faces) / 3));
  for (let i = 0; i < faces; i += 1) t[i] += gaps[i % gaps.length] * scale;
  const off = n - sumOf(t);
  t[faces - 1] += off;
  return t.map((x) => Math.max(0, x));
}
/** The biggest gap between a tally and the count a model expects. PURE. */
export const gapOf = (tally, expected) => Math.max(...tally.map((c) => Math.abs(c - expected)));

// ─────────────────────────────── shared pieces ───────────────────────────────

export const txt = (x, y, s, { size = 16, cls = 'fb-t', anchor = 'middle', weight = 800 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" class="${cls}">${s}</text>`;

/** A sector of a wheel, from angle a0 to a1 (degrees, 0 at the top, clockwise). */
export function sector(cx, cy, r, a0, a1) {
  const p = (a) => {
    const t = ((a - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
  };
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const big = a1 - a0 > 180 ? 1 : 0;
  if (a1 - a0 >= 359.999) return `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z`;
  return `M${cx} ${cy}L${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${big} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}Z`;
}
/** A point at angle a (degrees from the top, clockwise) and radius r. */
export const polar = (cx, cy, r, a) => {
  const t = ((a - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(t), cy + r * Math.sin(t)];
};

// ─────────────────────────────── Zéro and the people ───────────────────────────────

const leg = (x) =>
  `<path d="M${x} -40v34" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 2} -4h12" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y): his round head, his visor, the fablab's safety glasses pushed up on it. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-fb-zero><g class="fb-zero">${leg(-10)}${leg(10)}
    <g transform="translate(-30 -134)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M30 13v5" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="36" rx="15" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="11" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="11" rx="3.5" fill="#6ff0ff"/>
      <rect x="10" y="17" width="40" height="8" rx="4" fill="#bfe3ff" stroke="${INK}" stroke-width="2"/>
      <ellipse cx="30" cy="80" rx="26" ry="25" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="22" y="70" width="16" height="16" rx="3" fill="${BLUE}"/><path d="M26 78h8M30 74v8" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M5 76q-12 10 -8 26M55 76q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const LOOK = {
  Maëlle: { top: '#f2a3b5', hair: '#3a2418', skin: '#e7b48f', long: true },
  Sacha: { top: '#9fd6b0', hair: '#c98a3a', skin: '#f0c9a4' },
  Bastien: { top: '#f5cf6b', hair: '#5a3a22', skin: '#d9a07a' },
  'M. Lemaire': { top: '#9db4d9', hair: '#8a8f99', skin: '#e9bf9b', coat: true },
  'Mme Ferrand': { top: '#c7b3e6', hair: '#2e2a26', skin: '#e2b08c', long: true },
};
/** A person of the story, feet on (x, y), the name ABOVE the head. */
export function who(name, x, y, s = 0.82) {
  const L = LOOK[name] ?? LOOK.Sacha;
  return `<g transform="translate(${x} ${y})" data-fb-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -54v48M11 -54v48" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -54v48M11 -54v48" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <path d="M-30 -60q0 -62 30 -62q30 0 30 62z" fill="${L.coat ? '#ffffff' : L.top}" stroke="${INK}" stroke-width="3"/>
    ${L.coat ? `<path d="M-12 -118l12 26l12 -26" fill="${L.top}" stroke="${INK}" stroke-width="2"/>` : ''}
    <path d="M-28 -104q-14 20 -10 42M28 -104q14 20 10 42" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-146" r="25" fill="${L.skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-25 -150q2 -28 25 -28q23 0 25 28${L.long ? 'q4 22 -4 34q-4 -26 -10 -34' : 'q-10 -12 -25 -12'}q-12 0 -25 12z" fill="${L.hair}"/>
    <circle cx="-8" cy="-146" r="3" fill="${INK}"/><circle cx="8" cy="-146" r="3" fill="${INK}"/>
    <path d="M-7 -134q7 6 14 0" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
  </g>${txt(0, -186 * s - 10, name, { size: 15, cls: 'fb-name' })}</g>`;
}

// ─────────────────────────────── the decors (PALE) ───────────────────────────────

/** The fablab: a pale wall with shelves of spools and boxes, a workbench line, a pale floor. */
export const fablabSvg = () => `<rect width="${W}" height="${H}" fill="#f3f2ee"/>
  <rect width="${W}" height="480" fill="#eef1f6"/>
  <path d="M0 480h${W}" stroke="#dcdfe6" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 160 - 60} ${H}l90 -232" stroke="#e8e7e1" stroke-width="2"/>`).join('')}
  <rect x="0" y="40" width="${W}" height="6" fill="#e3e7ef"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    .map(
      (i) =>
        `<circle cx="${40 + i * 80}" cy="30" r="9" fill="${['#f3dccb', '#dcebdd', '#e3ddf2', '#f5ecc6'][i % 4]}"/>`,
    )
    .join('')}`;
/** The maths room: a pale wall, a strip of posters, a pale floor. */
export const roomSvg = () => `<rect width="${W}" height="${H}" fill="#f2f1ec"/>
  <rect width="${W}" height="560" fill="#f1f0f7"/>
  <path d="M0 560h${W}" stroke="#dfdfe8" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 190 - 40} ${H}l110 -152" stroke="#e8e6df" stroke-width="2"/>`).join('')}`;

// ─────────────────────────────── place 1: the spreadsheet's desk ───────────────────────────────

/** The ribbon: 0 to 30, 15 px per integer, x 246 → 696, on y 330. */
export const RIB = { x0: 246, step: 15, y: 330, max: 30 };
export const ribX = (n) => RIB.x0 + RIB.step * n;
/** The integer of the ribbon under x (0 … 30). */
export const ribAt = (x) => Math.max(0, Math.min(RIB.max, Math.round((x - RIB.x0) / RIB.step)));
/** The F9 key (the cell « Tirage », the formula bar and the piece panel are drawn by their own functions). */
const F9 = { x: 406, y: 560, w: 120, h: 84 };
export const WHEEL = { cx: 840, cy: 236, r: 96 };
export const SCISSORS = [800, 612];

/** The cork board: the order sheet and the sketch of the piece the formula must play. */
export function corkSvg(sketch) {
  return `<rect x="16" y="72" width="180" height="388" rx="10" fill="#e8d6b8" stroke="#d4bf9a" stroke-width="3"/>
    <rect x="28" y="86" width="156" height="120" rx="6" fill="#fffdf6" stroke="#e3dccb"/>
    ${txt(106, 110, 'Commande', { size: 15, cls: 'fb-caption' })}
    ${txt(106, 132, 'kit des 5e', { size: 14, cls: 'fb-caption fb-thin', weight: 600 })}
    ${txt(106, 156, 'dés · roues · sacs', { size: 14, cls: 'fb-caption fb-thin', weight: 600 })}
    ${txt(106, 186, '— Mme Ferrand', { size: 13, cls: 'fb-caption fb-thin', weight: 600 })}
    <rect x="28" y="222" width="156" height="226" rx="6" fill="#ffffff" stroke="#e3dccb"/>
    ${txt(106, 244, 'Croquis', { size: 15, cls: 'fb-caption' })}
    <g data-fb-sketch>${sketch}</g>
    <circle cx="106" cy="92" r="5" fill="#e0405e"/><circle cx="106" cy="228" r="5" fill="#e0405e"/>`;
}
/** A sketch: a small die, or a small wheel of `parts` equal parts (`colors`: the colour of each part). */
export function sketchSvg(piece) {
  if (!piece) return '';
  if (piece.die)
    return `<rect x="66" y="280" width="80" height="80" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/>
      ${[
        [86, 300],
        [126, 300],
        [86, 320],
        [126, 320],
        [86, 340],
        [126, 340],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${INK}"/>`)
        .join('')}${txt(106, 400, '6 faces', { size: 15, cls: 'fb-caption' })}`;
  const { parts, colors, label = '' } = piece;
  const angles = piece.angles ?? Array.from({ length: parts + 1 }, (_, i) => (360 * i) / parts);
  let s = '';
  for (let i = 0; i < parts; i += 1)
    s += `<path d="${sector(106, 330, 64, angles[i], angles[i + 1])}" fill="${COLORS[colors[i]] ?? '#fff'}" stroke="${INK}" stroke-width="2"/>`;
  return `${s}${txt(106, 424, label, { size: 15, cls: 'fb-caption' })}`;
}
/** The computer: its screen frame, the cell « Tirage » (`shown`: what it prints), the formula bar. */
export function screenSvg({ lo, hi, shown = '', mode = 'ribbon', grey = false }) {
  const cell = `<rect x="236" y="92" width="160" height="60" rx="6" fill="#fff" stroke="#b9c4dd" stroke-width="2"/>
    ${txt(244, 108, 'Tirage', { size: 13, cls: 'fb-caption', anchor: 'start' })}
    ${txt(316, 146, shown === '' ? '' : String(shown), { size: 40, cls: `fb-cellnum${grey ? ' is-grey' : ''}` })}`;
  const bar = `<rect x="412" y="104" width="288" height="36" rx="6" fill="#fff" stroke="#b9c4dd" stroke-width="2"/>
    <text x="422" y="128" class="fb-mono" data-fb-formula-bar>=ALEA.ENTRE.BORNES(${lo};${hi})</text>`;
  return `<rect x="216" y="72" width="500" height="398" rx="14" fill="#1f2a4a"/>
    <rect x="226" y="82" width="480" height="378" rx="8" fill="#f7f9fd"/>
    <rect x="436" y="470" width="60" height="22" fill="#cfd5e2"/>
    ${mode === 'ribbon' ? cell + bar : ''}`;
}
/** The ribbon with its two brackets [lo ; hi]; `cut`: the threshold marker (numbers up to it in `color`). */
export function ribbonSvg({ lo, hi, cut = null, color = 'orange', live = true, lit = null }) {
  let s = `<rect x="${ribX(0) - 12}" y="${RIB.y - 14}" width="${ribX(30) - ribX(0) + 24}" height="28" rx="14" fill="#e9eefb" stroke="#c9d4f2" stroke-width="2"/>`;
  for (let n = 0; n <= RIB.max; n += 1) {
    const x = ribX(n);
    const inside = n >= lo && n <= hi;
    const hot = cut !== null && inside && n <= cut;
    s += `<rect x="${x - 6.5}" y="${RIB.y - 10}" width="13" height="20" rx="4" fill="${hot ? COLORS[color] : inside ? '#c9d8ff' : 'transparent'}"${lit === n ? ' stroke="#16203d" stroke-width="2.5"' : ''}/>`;
    if (n % 5 === 0) s += txt(x, RIB.y + 34, n, { size: 15, cls: 'fb-ribnum' });
    else s += `<path d="M${x} ${RIB.y + 14}v6" stroke="#9aa6c4" stroke-width="1.5"/>`;
  }
  const br = (n, side) => {
    const x = ribX(n);
    return `<g class="fb-bracket${live ? ' is-live' : ''}" data-fb-handle="${side}" transform="translate(${x} ${RIB.y - 40})">
      <circle r="24" cy="10" class="fb-hit"/>
      <rect x="-13" y="-12" width="26" height="44" rx="6" fill="#d9a441" stroke="#8a5a12" stroke-width="2.5"/>
      <path d="${side === 'lo' ? 'M5 -4h-8v28h8' : 'M-5 -4h8v28h-8'}" fill="none" stroke="#5a3a08" stroke-width="3"/>
      ${txt(0, -18, n, { size: 16, cls: 'fb-brnum' })}</g>`;
  };
  s += br(lo, 'lo') + br(hi, 'hi');
  if (cut !== null)
    s += `<g class="fb-marker${live ? ' is-live' : ''}" data-fb-handle="cut" transform="translate(${ribX(cut) + 7.5} ${RIB.y + 38})">
      <circle r="24" cy="6" class="fb-hit"/><path d="M0 -8l11 20h-22z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/></g>`;
  return s;
}
/** The F9 key among pale keys; `held`: pressed down. */
export function keyboardSvg(held = false) {
  let s = `<rect x="216" y="500" width="500" height="200" rx="16" fill="#e6e9f0" stroke="#cfd5e2" stroke-width="2"/>`;
  for (let r = 0; r < 3; r += 1)
    for (let c = 0; c < 10; c += 1) {
      const x = 232 + c * 48;
      const y = 516 + r * 58;
      if (y + 40 > F9.y - 4 && y < F9.y + F9.h && x + 40 > F9.x - 4 && x < F9.x + F9.w + 4) continue;
      s += `<rect x="${x}" y="${y}" width="40" height="40" rx="6" fill="#f6f7fa" stroke="#d6dbe6"/>`;
    }
  const dy = held ? 4 : 0;
  s += `<g data-fb-key="F9" class="fb-key${held ? ' is-held' : ''}"><rect x="${F9.x}" y="${F9.y + 6}" width="${F9.w}" height="${F9.h}" rx="12" fill="#2747b8"/>
    <rect x="${F9.x}" y="${F9.y + dy}" width="${F9.w}" height="${F9.h - 4}" rx="12" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
    ${txt(F9.x + F9.w / 2, F9.y + 50 + dy, 'F9', { size: 32, cls: 'fb-keytxt' })}</g>`;
  return s;
}
/** The die drawn by the design software: six faces in a column, each with its tally at the right. */
export function dieColumnSvg({ tally, lit = null, dark = [] }) {
  let s = txt(840, 94, 'Le dé', { size: 15, cls: 'fb-caption' });
  for (let f = 1; f <= 6; f += 1) {
    const y = 104 + (f - 1) * 60;
    const off = dark.includes(f);
    s += `<g class="fb-face${lit === f ? ' is-lit' : ''}${off ? ' is-dark' : ''}"><rect x="770" y="${y}" width="52" height="52" rx="10"/>
      ${txt(796, y + 35, f, { size: 24, cls: 'fb-facenum' })}</g>
      ${txt(836, y + 34, tally[f - 1] ?? 0, { size: 20, cls: 'fb-tally', anchor: 'start' })}`;
  }
  return s;
}
/**
 * A wheel of equal (or given) parts: `colors[i]` the colour of part i ('' white), `nums[i]` the number it carries (null:
 * hatched, never drawn), `lit` the part lit by the last draw; `tap`: each part answers a tap (`data-fb-part`).
 */
export function wheelSvg({ parts, colors = [], nums = [], lit = null, tap = false, angles = null, cutLine = false }) {
  const { cx, cy, r } = WHEEL;
  const A = angles ?? Array.from({ length: parts + 1 }, (_, i) => (360 * i) / parts);
  let s = `<defs><pattern id="fb-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#eef0f5"/><path d="M0 0v8" stroke="#a9b2c8" stroke-width="3"/></pattern></defs>`;
  for (let i = 0; i < parts; i += 1) {
    const none = nums[i] === null;
    const fill = colors[i] ? COLORS[colors[i]] : none ? 'url(#fb-hatch)' : '#ffffff';
    s += `<path d="${sector(cx, cy, r, A[i], A[i + 1])}" fill="${fill}" class="fb-part${lit === i ? ' is-lit' : ''}"${tap ? ` data-fb-part="${i}"` : ''}/>`;
  }
  for (let i = 0; i < parts; i += 1) {
    const mid = (A[i] + A[i + 1]) / 2;
    const [x, y] = polar(cx, cy, r * (parts > 16 ? 0.8 : 0.68), mid);
    if (nums[i] !== null && nums[i] !== undefined)
      s += txt(x, y + 5, nums[i], { size: parts > 18 ? 13 : 15, cls: `fb-partnum${colors[i] ? ' is-on' : ''}` });
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < parts; i += 1) {
    const [x, y] = polar(cx, cy, r, A[i]);
    s += `<path d="M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${INK}" stroke-width="${parts > 18 ? 1.2 : 2}"/>`;
  }
  if (cutLine) {
    const [x, y] = polar(cx, cy, r, cutLine);
    s += `<path d="M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5" data-fb-cutline/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="5" fill="${INK}"/><path d="M${cx} ${cy - r - 18}l-9 -14h18z" fill="${INK}"/>`;
  return s;
}
/** A bag's tokens, numbered on screen (place 1's case of a bag): `n` tokens, the first `k` in `color`. */
export function numberedTokensSvg(n, k, color, lit = null, maxNum = n) {
  let s = '';
  const per = 5;
  for (let i = 0; i < n; i += 1) {
    const x = 762 + (i % per) * 38;
    const y = 122 + Math.floor(i / per) * 44;
    s += `<g class="fb-ntoken${lit === i ? ' is-lit' : ''}"><circle cx="${x}" cy="${y}" r="16" fill="${i < k ? COLORS[color] : '#fff'}" stroke="${INK}" stroke-width="2"/>${
      i + 1 <= maxNum ? txt(x, y + 5, i + 1, { size: 13, cls: `fb-ntxt${i < k ? ' is-on' : ''}` }) : ''
    }</g>`;
  }
  return s;
}
/** The scissors in their pot (the trap of place 1), or in his hand (`at`). */
export const scissorsSvg = (x, y, piece = '') =>
  `<g class="fb-scissors" transform="translate(${x} ${y})"${piece ? ` data-fb-piece="${piece}"` : ''}>
    <circle r="34" class="fb-hit"/>
    <path d="M-6 -30l6 30l6 -30" fill="none" stroke="#7d8bb0" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-10" cy="14" r="10" fill="none" stroke="${BLUE}" stroke-width="5"/><circle cx="10" cy="14" r="10" fill="none" stroke="${BLUE}" stroke-width="5"/></g>`;
export const potSvg = () =>
  `<path d="M764 600h72l-8 60h-56z" fill="#dfe5f0" stroke="#b9c4dd" stroke-width="2"/>${txt(800, 682, 'ciseaux', { size: 13, cls: 'fb-caption' })}`;
/** The program editor (generic blocks, no brand): `lines` [text, indent], `count`: the counter's value. */
export function programSvg(lines, counter = null) {
  let s = `${txt(246, 112, 'Le programme', { size: 16, cls: 'fb-caption', anchor: 'start' })}`;
  lines.forEach(([t, indent, tone], i) => {
    const x = 246 + indent * 26;
    const y = 128 + i * 46;
    const w = Math.min(440 - indent * 26, 30 + t.length * 8.6);
    s += `<rect x="${x}" y="${y}" width="${w}" height="36" rx="8" fill="${tone === 'loop' ? '#f5c869' : tone === 'if' ? '#8fc7ff' : '#b8a7f0'}" stroke="${INK}" stroke-width="1.5"/>
      ${txt(x + 12, y + 24, t, { size: 15, cls: 'fb-block', anchor: 'start', weight: 700 })}`;
  });
  if (counter !== null)
    s += `<rect x="520" y="380" width="170" height="64" rx="10" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>
      ${txt(605, 402, counter.name, { size: 14, cls: 'fb-caption' })}${txt(605, 434, counter.value, { size: 26, cls: 'fb-cellnum' })}`;
  return s;
}

// ─────────────────────────────── place 2: the maths room ───────────────────────────────

/** The whiteboard's strips: 0 % → 100 % on x 380 → 920 (5,4 px per 1 %); rows y 140 … 490 (pitch 50). */
export const STRIPS = { x0: 380, x1: 920, top: 90, y0: 140, pitch: 50 };
export const pctX = (p) => STRIPS.x0 + ((STRIPS.x1 - STRIPS.x0) * p) / 100;
export const pctAt = (x) => Math.max(0, Math.min(100, Math.round(((x - STRIPS.x0) * 100) / (STRIPS.x1 - STRIPS.x0))));
export const rowY = (k) => STRIPS.y0 + STRIPS.pitch * k;
/** The bundles on the cork board: two columns of three, 110 × 84. */
export const bundleAt = (i) => [26 + 120 * (i % 2) + 55, 90 + 96 * Math.floor(i / 2) + 42];
export const BAG = [120, 516];
export const PILE = { x: 400, y: 590, w: 240, h: 110 };
export const LEVER = { x: 860, y: 580, w: 70, h: 120 };

/** The whiteboard and its rows: `rows` [{ label, dot: percent | null, mine?: percent (his typed value), bad?: bool, line? }]. */
export function boardSvg({ rows, each = [], line = null, sealed = null, flag = null, flagRow = 7, ticks = true }) {
  let s = `<rect x="300" y="72" width="644" height="468" rx="12" fill="#ffffff" stroke="#cfd5e2" stroke-width="3"/>`;
  const strip = (y, label, cls = '') =>
    `${txt(362, y + 5, label, { size: 14, cls: 'fb-rowlabel', anchor: 'end', weight: 700 })}
     <rect x="${STRIPS.x0}" y="${y - 7}" width="${STRIPS.x1 - STRIPS.x0}" height="14" rx="7" class="fb-strip ${cls}"/>`;
  s += strip(STRIPS.top, 'chaque fiche', 'is-thin');
  for (const p of each) s += `<circle cx="${pctX(p).toFixed(1)}" cy="${STRIPS.top}" r="5" class="fb-card-dot"/>`;
  rows.forEach((r, k) => {
    const y = rowY(k);
    s += strip(y, r.label);
    if (r.sealed !== undefined && r.sealed !== null)
      s += `<circle cx="${pctX(r.sealed).toFixed(1)}" cy="${y}" r="9" class="fb-dot is-sealed"/>`;
    if (r.dot !== null && r.dot !== undefined && !r.hidden)
      s += `<circle cx="${pctX(r.dot).toFixed(1)}" cy="${y}" r="9" class="fb-dot${r.fresh ? ' is-new' : ''}" data-fb-dot="${k}"/>${
        r.write
          ? txt(Math.min(pctX(r.dot) + 14, 880), y - 12, `${pctTxt(r.dot)} %`, {
              size: 14,
              cls: 'fb-dotnum',
              anchor: 'start',
            })
          : ''
      }`;
    if (r.mine !== undefined && r.mine !== null) {
      // his mark; its number only when the dot's own number does not already say it
      const twice = r.write && !r.hidden && r.dot === r.mine;
      s += `<g class="fb-mine${r.bad ? ' is-bad' : ''}" transform="translate(${pctX(r.mine).toFixed(1)} ${y})"><path d="M0 -16v32" stroke-width="4"/>${twice ? '' : txt(0, -20, `${pctTxt(r.mine)} %`, { size: 13, cls: 'fb-minetxt' })}</g>`;
    }
  });
  if (ticks)
    for (let p = 0; p <= 100; p += 25)
      s += `${txt(pctX(p), 522, `${p} %`, { size: 13, cls: 'fb-axisnum' })}<path d="M${pctX(p)} 504v8" stroke="#9aa6c4" stroke-width="1.5"/>`;
  if (line !== null)
    s += `<path d="M${pctX(line).toFixed(1)} ${STRIPS.top - 14}V${rowY(rows.length - 1) + 16}" class="fb-proba" data-fb-proba/>`;
  if (sealed) s += sealed;
  if (flag !== null)
    s += `<g class="fb-flag" data-fb-handle="flag" transform="translate(${pctX(flag).toFixed(1)} ${rowY(flagRow)})"><circle r="24" cy="-14" class="fb-hit"/><path d="M0 12V-34" stroke="${INK}" stroke-width="3"/><path d="M0 -34h18l-5 8l5 8h-18z" fill="#e0405e"/></g>`;
  return s;
}
/** A bundle of tally cards on the cork board (`n` cards, the count written on it). */
export const bundleSvg = (x, y, n, label, piece = '') =>
  `<g class="fb-bundle" transform="translate(${x} ${y})"${piece ? ` data-fb-piece="${piece}"` : ''}>
    ${n > 1 ? `<rect x="-49" y="-36" width="104" height="78" rx="6" fill="#efe6cf" stroke="#cbb890"/>` : ''}
    <rect x="-55" y="-42" width="104" height="78" rx="6" fill="#fffdf4" stroke="#cbb890" stroke-width="2"/>
    ${txt(-3, -14, label, { size: 14, cls: 'fb-caption' })}
    ${txt(-3, 14, n === 1 ? '1 fiche' : `${n} fiches`, { size: 17, cls: 'fb-bundlenum' })}</g>`;
/** The cork board of place 2 and its bundles (`left`: the indexes still pinned). */
export function corkboardSvg() {
  return `<rect x="16" y="72" width="260" height="300" rx="10" fill="#e8d6b8" stroke="#d4bf9a" stroke-width="3"/>`;
}
/** The cloth bag (open or closed), its label; `wobble`: the hint. */
export const bagSvg = ({
  x = BAG[0],
  y = BAG[1],
  label = '',
  piece = '',
  sealed = false,
  cls = '',
  labelSize = 14,
} = {}) =>
  `<g class="fb-bag ${cls}" transform="translate(${x} ${y})"${piece ? ` data-fb-piece="${piece}"` : ''} data-fb-bag>
    <circle r="80" class="fb-hit"/>
    <path d="M-62 -40q-14 70 10 112h104q24 -42 10 -112z" fill="#d9c7a6" stroke="#8a6d3f" stroke-width="3"/>
    <path d="M-50 -40q50 -26 100 0" fill="${sealed ? '#8a6d3f' : '#5a4423'}" stroke="#8a6d3f" stroke-width="3"/>
    <path d="M-40 -30q40 16 80 0" fill="none" stroke="#e0405e" stroke-width="3"/>
    ${label ? `<rect x="-58" y="6" width="116" height="34" rx="6" fill="#fff" stroke="#8a6d3f"/>${txt(0, 23 + labelSize / 2, label, { size: labelSize, cls: 'fb-caption' })}` : ''}
  </g>`;
/** A token: gold, white, violet, red… */
export const tokenSvg = (x, y, color, { r = 16, attr = '', cls = '' } = {}) =>
  `<g class="fb-token ${cls}" transform="translate(${x} ${y})"${attr}><circle r="${r + 8}" class="fb-hit"/><circle r="${r}" fill="${COLORS[color] ?? '#fff'}" stroke="${INK}" stroke-width="2"/>${
    color === 'or' ? `<circle r="${r - 6}" fill="none" stroke="#fff3c4" stroke-width="2"/>` : ''
  }</g>`;
export const pileSvg = (label) =>
  `<rect x="${PILE.x}" y="${PILE.y}" width="${PILE.w}" height="${PILE.h}" rx="12" fill="#eef2fb" stroke="#9fb3e8" stroke-width="2.5" stroke-dasharray="8 6" data-fb-pile/>
  ${txt(PILE.x + PILE.w / 2, PILE.y + 26, 'le tas de la classe', { size: 15, cls: 'fb-caption' })}
  ${txt(PILE.x + PILE.w / 2, PILE.y + 68, label, { size: 22, cls: 'fb-pilenum' })}`;
export const leverSvg = (down = false, live = false) =>
  `<g class="fb-lever${live ? ' is-live' : ''}" data-fb-press="lever"><rect x="${LEVER.x}" y="${LEVER.y + 60}" width="${LEVER.w}" height="60" rx="10" fill="#dfe5f0" stroke="#9fb3e8" stroke-width="2"/>
    <path d="M${LEVER.x + 35} ${LEVER.y + 70}L${LEVER.x + (down ? 62 : 35)} ${LEVER.y + (down ? 40 : 6)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="${LEVER.x + (down ? 62 : 35)}" cy="${LEVER.y + (down ? 40 : 6)}" r="13" fill="#e0405e" stroke="${INK}" stroke-width="2.5"/>
    ${txt(LEVER.x + 35, LEVER.y + 108, 'tableur', { size: 13, cls: 'fb-caption' })}<rect x="${LEVER.x - 10}" y="${LEVER.y - 10}" width="${LEVER.w + 20}" height="${LEVER.h + 20}" fill="transparent"/></g>`;
/** The dome pawn: flat side and round side. `up`: dome up. */
export const domeSvg = (x, y, up = true, piece = '') =>
  `<g class="fb-dome" transform="translate(${x} ${y})"${piece ? ` data-fb-press="${piece}"` : ''}><circle r="40" class="fb-hit"/>
    <path d="${up ? 'M-26 10a26 26 0 0 1 52 0z' : 'M-26 -10a26 26 0 0 0 52 0z'}" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-30 ${up ? 12 : -12}h60" stroke="${INK}" stroke-width="3"/></g>`;

// ─────────────────────────────── place 3: the shaker and its tubes ───────────────────────────────

/** The ruler and the tubes: y 280 (top of the scale) → 660 (0); tubes from x 310, 30 wide, pitch 36. */
export const TUBES = { x0: 310, w: 30, pitch: 36, top: 280, bottom: 660 };
export const valY = (v, top) => TUBES.bottom - ((TUBES.bottom - TUBES.top) * v) / top;
export const valAt = (y, top) =>
  Math.max(0, Math.min(top, Math.round(((TUBES.bottom - y) * top) / (TUBES.bottom - TUBES.top))));
const SLOT = { x: 455, y: 80, w: 70, h: 30 };
export const OUT = [600, 200]; // where a thrown die waits, on the shaker's lid
export const TRAYS = { kit: { x: 780, y: 300, w: 164, h: 160 }, redo: { x: 780, y: 490, w: 164, h: 160 } };
export const trayCentre = (t) => [TRAYS[t].x + TRAYS[t].w / 2, TRAYS[t].y + TRAYS[t].h / 2 + 10];
export const DIE_HOME = (i) => [48 + 56 * i, 380];

/** A printed die (seen from above): its colour, its faces count written on it. */
export const dieSvg = (x, y, color, { faces = 6, piece = '', cls = '', label = '' } = {}) =>
  `<g class="fb-die ${cls}" transform="translate(${x} ${y})"${piece ? ` data-fb-piece="${piece}"` : ''}>
    <circle r="30" class="fb-hit"/>
    ${faces === 6 ? `<rect x="-22" y="-22" width="44" height="44" rx="9" fill="${COLORS[color]}" stroke="${INK}" stroke-width="2.5"/><circle r="5" fill="#fff"/><circle cx="-10" cy="-10" r="4" fill="#fff"/><circle cx="10" cy="10" r="4" fill="#fff"/>` : `<path d="M0 -25l23 13v24l-23 13l-23 -13v-24z" fill="${COLORS[color]}" stroke="${INK}" stroke-width="2.5"/>${txt(0, 6, faces, { size: 15, cls: 'fb-dietxt' })}`}
    ${label ? txt(0, 44, label, { size: 13, cls: 'fb-caption' }) : ''}</g>`;
/** The printer and its tray of new dice. */
export const printerSvg = () =>
  `<rect x="16" y="72" width="220" height="258" rx="14" fill="#e4e8f0" stroke="#c3cadb" stroke-width="3"/>
   <rect x="36" y="96" width="180" height="150" rx="8" fill="#f8f9fc" stroke="#cfd5e2"/>
   <rect x="66" y="120" width="120" height="12" rx="4" fill="#c3cadb"/><rect x="112" y="132" width="28" height="22" rx="4" fill="#9fb3e8"/>
   <rect x="56" y="222" width="140" height="14" rx="4" fill="#dfe3ec"/>
   ${txt(126, 284, 'imprimante 3D', { size: 15, cls: 'fb-caption' })}
   <rect x="26" y="340" width="200" height="80" rx="10" fill="#eef1f6" stroke="#cfd5e2" stroke-width="2"/>`;
/** The shaker: a clear box on a motor, a camera on a stalk, the lit slot. `busy`: it shakes. */
export const shakerSvg = (busy = false, die = null) =>
  `<g class="fb-shaker${busy ? ' is-busy' : ''}">
    <rect x="330" y="120" width="320" height="130" rx="16" fill="#e8f1ff" stroke="#8fb0ee" stroke-width="3" data-fb-shaker/>
    <rect x="${SLOT.x}" y="${SLOT.y + 10}" width="${SLOT.w}" height="${SLOT.h + 20}" rx="10" fill="#ffe9a8" stroke="#d9a441" stroke-width="2.5"/>
    <path d="M610 120v-38h30" stroke="#7d8bb0" stroke-width="5" fill="none"/><rect x="636" y="70" width="26" height="20" rx="4" fill="#7d8bb0"/>
    <rect x="360" y="250" width="260" height="20" rx="6" fill="#c3cadb"/>
    ${die ? `<g transform="translate(490 186)">${die}</g>` : ''}
    ${txt(490, 236, 'le secoueur', { size: 14, cls: 'fb-caption' })}</g>`;
/** The ruler and the tubes of a run: `tally` (what has fallen so far), `top` the scale, `names` under each tube. */
export function tubesSvg({ tally, top, names, wide = [], band = null, bandLive = false, faded = false }) {
  const n = tally.length;
  let s = `<g class="fb-tubes${faded ? ' is-faded' : ''}">`;
  s += `<rect x="270" y="${TUBES.top}" width="30" height="${TUBES.bottom - TUBES.top}" rx="4" fill="#fffbea" stroke="#d9c88f"/>`;
  for (let k = 0; k <= 20; k += 1) {
    const v = (top * k) / 20;
    const y = valY(v, top);
    s += `<path d="M${k % 5 ? 290 : 280} ${y.toFixed(1)}H300" stroke="#8a7a45" stroke-width="${k % 5 ? 1 : 2}"/>`;
    if (k % 5 === 0) s += txt(264, y + 5, fr(v, 0), { size: 14, cls: 'fb-rulenum', anchor: 'end' });
  }
  let x = TUBES.x0;
  for (let i = 0; i < n; i += 1) {
    const w = wide.includes(i) ? TUBES.w * 2 + 6 : TUBES.w;
    const h = Math.max(0, TUBES.bottom - valY(tally[i], top));
    s += `<rect x="${x}" y="${TUBES.top}" width="${w}" height="${TUBES.bottom - TUBES.top}" rx="6" fill="rgba(255,255,255,0.7)" stroke="#9fb3e8" stroke-width="2"/>
      <rect x="${x + 3}" y="${(TUBES.bottom - h).toFixed(1)}" width="${w - 6}" height="${h.toFixed(1)}" rx="3" fill="url(#fb-beads)" data-fb-tube="${i}"/>
      ${txt(x + w / 2, TUBES.bottom + 22, names[i], { size: 15, cls: 'fb-tubename' })}`;
    x += (wide.includes(i) ? TUBES.w * 2 + 6 : TUBES.w) + (TUBES.pitch - TUBES.w);
  }
  if (band !== null) {
    const y = valY(band, top);
    s += `<g class="fb-band${bandLive ? ' is-live' : ''}" data-fb-handle="band"><path d="M300 ${y.toFixed(1)}H${x - 2}" stroke="#e0405e" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(286 ${y.toFixed(1)})"><circle r="24" class="fb-hit"/><rect x="-14" y="-10" width="28" height="20" rx="5" fill="#e0405e" stroke="${INK}" stroke-width="2"/></g></g>`;
  }
  return `<defs><pattern id="fb-beads" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#cfe0ff"/><circle cx="4" cy="4" r="3.2" fill="${BLUE}"/></pattern></defs>${s}</g>`;
}
/** The two trays (« Pour le kit », « À réimprimer »). */
export const traysSvg = () =>
  `<g data-fb-tray="kit"><rect x="${TRAYS.kit.x}" y="${TRAYS.kit.y}" width="${TRAYS.kit.w}" height="${TRAYS.kit.h}" rx="14" fill="#e3f4e8" stroke="#2e9d5b" stroke-width="3"/>${txt(TRAYS.kit.x + 82, TRAYS.kit.y + 28, 'Pour le kit', { size: 16, cls: 'fb-trayname' })}</g>
   <g data-fb-tray="redo"><rect x="${TRAYS.redo.x}" y="${TRAYS.redo.y}" width="${TRAYS.redo.w}" height="${TRAYS.redo.h}" rx="14" fill="#fdeedd" stroke="#d9730d" stroke-width="3"/>${txt(TRAYS.redo.x + 82, TRAYS.redo.y + 28, 'À réimprimer', { size: 16, cls: 'fb-trayname' })}</g>`;
/** A die cut in two: the hollow of a bad infill under the face that came too often. */
export const cutDieSvg = (x, y) =>
  `<g transform="translate(${x} ${y})" data-fb-cut><rect x="-60" y="-34" width="54" height="68" rx="8" fill="${COLORS.rouge}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="6" y="-34" width="54" height="68" rx="8" fill="${COLORS.rouge}" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="33" cy="-12" rx="18" ry="12" fill="#fff3f3" stroke="${INK}" stroke-width="2"/><ellipse cx="-33" cy="-12" rx="18" ry="12" fill="#fff3f3" stroke="${INK}" stroke-width="2"/>
    ${txt(0, 56, 'creux sous le 6', { size: 14, cls: 'fb-caption' })}</g>`;
