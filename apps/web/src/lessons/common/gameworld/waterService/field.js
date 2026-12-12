/**
 * « Le service des eaux » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor (the
 * depot's walls pale stone and sky blue, GAME_WORLD.md §0 A2); dark ink and the brand blue for Zéro, the people and
 * what he handles; the water a pale blue. One viewBox for every place: W × H (kit2d's scene box).
 * Design: docs/reports/DESIGN_2D_CONVERSIONS_GRANDEURS_COMPOSEES.md.
 *   la piste            « la bande de l'heure » (the GPS's printed strip: its top edge the distance, its bottom edge a
 *                       tick a minute, 14 px apart) cut at its ticks; the track's plan (0 to 84 m, 10 px a metre) where
 *                       a piece is laid and the truck runs one piece a second; the yard at life size below;
 *   le banc des pompes  the depot's clock (its second hand, its minute hand, 6° a step), the nozzle over a 10 L bucket,
 *                       the 1 m³ cages of the yard (56 px, rows of 9); a gauge for the predictions;
 *   la réserve          the demonstration cage of 1 m (cavalier, 300 px a metre, depth at 45° halved), swept by rows of
 *                       one-litre bricks into a floor then a cube; the loupe (one brick, 25 px a centimetre).
 * The pure maths the places and the tests share: `cutStrip`, `pourFor`, `sweep`, `planPx`.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const WATER_DEEP = '#6fa8e6';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals (0,1 + 0,2 is 0,3 here). */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number as a sentence writes it (« 43,2 », « 21 600 »): a comma, a narrow space between thousands. */
export const txtN = (x, d = 4) => fr(x, d);
/** A number in KaTeX (`43{,}2`, `21\,600`). */
export const texN = (x, d = 4) => fr(x, d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');
/** A unit written in KaTeX: « m³/h » → `\text{ m}^{3}\text{/h}` (an exponent never inside \text). */
export const unitTex = (u) =>
  `\\text{ ${u}}`.replace(/([²³])/g, (m) => `}^{${m === '²' ? 2 : 3}}\\text{`).replace(/\\text\{\}/g, '');

/**
 * A STRIP CUT AT ITS TICKS: a strip of `dist` (any unit) over `ticks` equal steps, the cutter passed `c` ticks (0 to
 * `ticks`; at `ticks` every inner tick is cut). → { parts: [{ from, to, steps, dist }], whole: every part is one step }.
 */
export function cutStrip(dist, ticks, c) {
  const k = Math.max(0, Math.min(ticks, Math.round(c)));
  const parts = [];
  const step = dist / ticks;
  const cuts = Math.min(k, ticks - 1);
  for (let i = 0; i < cuts; i += 1) parts.push({ from: i, to: i + 1, steps: 1, dist: round(step) });
  parts.push({ from: cuts, to: ticks, steps: ticks - cuts, dist: round(step * (ticks - cuts)) });
  return { parts, whole: parts.every((p) => p.steps === 1) };
}

/** The plan of the track: 0 to 84 m, 10 px a metre, from x = 60. */
export const PLAN = { x0: 60, len: 84, k: 10, y: 262 };
/** A length of the plan in px. */
export const planPx = (m) => round(m * PLAN.k, 6);

/**
 * WATER POURED: a flow of `perMin` litres a minute, the clock wound `sec` seconds → { litres, bucket (the 10 L
 * bucket's litres, it fills first when `bucket`), cages (the full 1 m³ cages after it), part (the litres of the cage
 * being filled) }.
 */
export function pourFor(perMin, sec, { bucket = true, size = 10 } = {}) {
  const litres = round((perMin * sec) / 60, 6);
  const inBucket = bucket ? Math.min(size, litres) : 0;
  const rest = round(litres - inBucket, 6);
  const cages = Math.floor(rest / 1000 + 1e-9);
  return { litres, bucket: inBucket, cages, part: round(rest - cages * 1000, 6) };
}
/** A flow in litres a minute, from a value and its unit (L/s, L/min, m³/h, m³/min). */
export const perMinOf = (v, unit) =>
  round({ 'L/s': v * 60, 'L/min': v, 'L/h': v / 60, 'm³/h': (v * 1000) / 60, 'm³/min': v * 1000 }[unit], 6);

/** The units of a length, each 10 times the next: their exponent of 10 in metres. */
export const UNITS = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
/**
 * A SWEEP: a big unit, a small unit (of length), the directions swept (1 a row, 2 a floor, 3 a cube) → the exponent
 * of 10 between 1 big^d and the small^d: { len: the length's exponent, exp: len × d }.
 */
export function sweep(big, small, dirs) {
  const len = UNITS[big] - UNITS[small];
  return { len, exp: len * dirs };
}

/** Where a pointer lies along a line of `n` ticks `step` px apart from `x0`: the nearest tick, 0 to n. */
export const tickAt = (px, x0, step, n) => Math.max(0, Math.min(n, Math.round((px - x0) / step)));

/** An angle of the clock for a pointer, in degrees from 12 o'clock, clockwise, [0, 360). */
export const clockAngle = (cx, cy, px, py) => ((Math.atan2(px - cx, cy - py) * 180) / Math.PI + 360) % 360;
/** A hand wound by his hand: the turn so far `acc` (degrees, 0 to `max`), from `last` to `now` → { acc, last }. */
export function windHand(acc, last, now, max = 360) {
  const delta = ((now - last + 540) % 360) - 180;
  return { acc: Math.max(0, Math.min(max, acc + delta)), last: now };
}
/** The steps (6° each) a wound turn shows. */
export const stepsOf = (acc) => Math.round(acc / 6);

// ─────────────────────────────── shared drawings ───────────────────────────────

/** A text of the scene. */
export const label = (x, y, s, cls = 'ws-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;

const leg = (dx) =>
  `<path d="M${dx} -46v38" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${dx} -46v38" stroke="#8a97b8" stroke-width="8" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
/** Zéro on foot (feet at x, y), a water service's cap on his head; `s` his scale. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ws-zero><g class="ws-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M4 26q26 -22 52 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M22 70q8 -10 16 0q0 12 -8 14q-8 -2 -8 -14z" fill="${WATER_DEEP}"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', vest = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-ws-person="${name}"><g transform="scale(${s})">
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
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="ws-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  Nadia: { top: '#7fb0e8', hair: '#2b1d16', skin: '#c98e66', vest: '#f4c542' },
  Inès: { top: '#f2a7b8', hair: '#3a2418', skin: '#d9a37c' },
  Malik: { top: '#9fd6b0', hair: '#1f1a17', skin: '#b9825c' },
  Bastien: { top: '#c9b8f0', hair: '#8a5a2b', skin: '#f0c7a4' },
};
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

/** A handle he takes (a round grip with arrows along `dir`): `data-ws-handle="<id>"`. */
export const handleSvg = (id, x, y, live, dir = 'x') => {
  const turns = dir === 'x' ? [0, 180] : dir === 'y' ? [90, 270] : dir === 'd' ? [-45, 135] : [0, 90, 180, 270];
  const arrow = (deg) => `<path d="M 17 -5 L 24 0 L 17 5 Z" transform="rotate(${deg})"/>`;
  return `<g class="ws-handle${live ? ' is-live' : ''}" data-ws-handle="${id}" transform="translate(${x} ${y})"><circle r="26" class="ws-hit"/><circle r="12"/>${turns.map(arrow).join('')}</g>`;
};

// ─────────────────────────────── place 1: la piste ───────────────────────────────

/** The hour's strip: 840 px from x = 60, 60 ticks 14 px apart; its body from y 84 to 128. */
export const STRIP = { x0: 60, len: 840, step: 14, n: 60, y: 84, h: 44 };
export const stripX = (i) => STRIP.x0 + STRIP.step * i;
/** The open zone under the strip, where a part is laid to open it. */
export const OPEN = { y: 166, h: 40 };
/** The yard at life size: its ground line. */
export const GROUND = 640;

/** The depot's yard: pale stone walls, the sky, the track, the plan's board. */
export const pisteDecor = () => `<rect width="${W}" height="${H}" fill="#eef4fb"/>
  <rect y="${GROUND - 300}" width="${W}" height="300" fill="#f1ede6"/>
  ${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 124 + 8}" y="${GROUND - 292}" width="108" height="64" rx="4" fill="#ebe5da"/>`).join('')}
  <rect y="${GROUND - 120}" width="${W}" height="${H - GROUND + 120}" fill="#e4e7ee"/>
  <rect y="${GROUND - 40}" width="${W}" height="6" fill="#d3d8e3"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 84 + 20}" y="${GROUND - 2}" width="44" height="5" rx="2" fill="#fff"/>`).join('')}
  <rect x="${PLAN.x0 - 24}" y="${PLAN.y - 42}" width="${PLAN.len * PLAN.k + 48}" height="84" rx="10" fill="#fbfcff" stroke="#d3dbec" stroke-width="2"/>`;

/**
 * The strip (a strip of `dist` over `ticks`; `c` the cuts made, `held` the part in his hand left out): its top edge
 * reads the distance, its bottom edge the ticks; the parts apart by a cut. `top`: the distance's words (« 43 200 m »),
 * `dur`: the duration's (« 1 h »), `tickWord`: what a tick is (« min », « s »).
 */
export function stripSvg({ top, dur, tickWord, c = 0, held = null, live = false, marks = [] }) {
  const { parts } = cutStrip(1, STRIP.n, c);
  let out = '';
  parts.forEach((p, i) => {
    if (held === i) return;
    const gap = parts.length > 1 ? 1.5 : 0;
    const x = stripX(p.from) + (p.from ? gap : 0);
    const w = stripX(p.to) - stripX(p.from) - (p.from ? gap : 0) - (p.to < STRIP.n ? gap : 0);
    out += `<g class="ws-part${live ? ' is-live' : ''}" ${live ? `data-ws-piece="part-${i}"` : ''}><rect x="${x}" y="${STRIP.y}" width="${w}" height="${STRIP.h}" rx="2"/></g>`;
  });
  for (let i = 0; i <= STRIP.n; i += 1) {
    const big = i % 10 === 0;
    out += `<line class="ws-tick" x1="${stripX(i)}" y1="${STRIP.y + STRIP.h}" x2="${stripX(i)}" y2="${STRIP.y + STRIP.h + (big ? 12 : 7)}"/>`;
  }
  for (let i = 1; i < Math.min(c + 1, STRIP.n); i += 1)
    out += `<line class="ws-cut" x1="${stripX(i)}" y1="${STRIP.y - 4}" x2="${stripX(i)}" y2="${STRIP.y + STRIP.h + 4}"/>`;
  out += label(STRIP.x0 + STRIP.len / 2, STRIP.y + 29, top, 'ws-strip-top');
  out += label(STRIP.x0 + STRIP.len / 2, STRIP.y + STRIP.h + 28, `${dur} — un trait par ${tickWord}`, 'ws-caption');
  for (const m of marks) out += m;
  return out;
}
/** A part of the strip in his hand, `w` px wide, its words. */
export const partSvg = (x, y, w, words, cls = '') =>
  `<g class="ws-part is-held ${cls}"><rect x="${x - w / 2}" y="${y - STRIP.h / 2}" width="${w}" height="${STRIP.h}" rx="2"/>${label(x, y - STRIP.h / 2 - 8, words, 'ws-caption ws-caption--halo')}</g>`;

/** The cutter riding on the strip at tick `c`. */
export const cutterSvg = (c, live) =>
  `<g class="ws-cutter${live ? ' is-live' : ''}" data-ws-handle="cutter" transform="translate(${stripX(c)} ${STRIP.y - 14})"><circle r="26" class="ws-hit"/><path d="M-12 -16h24l-12 18z"/><rect x="-14" y="-30" width="28" height="14" rx="4"/></g>`;

/** The open zone: where a part is laid to see it at full width. */
export const openZoneSvg = (live) =>
  `<g class="ws-open${live ? ' is-live' : ''}"><rect x="${STRIP.x0}" y="${OPEN.y}" width="${STRIP.len}" height="${OPEN.h}" rx="10"/>${label(STRIP.x0 + STRIP.len / 2, OPEN.y + 26, 'la table : pose une part ici pour l’ouvrir', 'ws-caption')}</g>`;

/** The plan of the track: 0 to 84 m, a post every 12 m, the truck's icon at `at` metres. `pieces`: [{ from, m, his }]. */
export function planSvg({ at = 0, pieces = [], icon = 'truck', extra = '' } = {}) {
  const y = PLAN.y;
  let out = `<line class="ws-axis" x1="${PLAN.x0}" y1="${y + 14}" x2="${PLAN.x0 + planPx(PLAN.len)}" y2="${y + 14}"/>`;
  for (let m = 0; m <= PLAN.len; m += 12)
    out += `<line class="ws-tick" x1="${PLAN.x0 + planPx(m)}" y1="${y + 8}" x2="${PLAN.x0 + planPx(m)}" y2="${y + 22}"/>${label(PLAN.x0 + planPx(m), y + 38, `${m}`, 'ws-num ws-num--small')}`;
  out += label(PLAN.x0 + planPx(PLAN.len) + 12, y + 38, 'm', 'ws-num ws-num--small', 'start');
  for (const p of pieces) {
    const x = PLAN.x0 + planPx(p.from);
    const full = planPx(p.m);
    const w = Math.min(full, PLAN.x0 + planPx(PLAN.len) + 20 - x);
    out += `<rect class="ws-piece${p.his ? ' is-his' : ''}${p.off ? ' is-off' : ''}" x="${x}" y="${y - (p.row ?? 0) * 16}" width="${Math.max(2, w)}" height="12" rx="2"/>`;
    // his piece's words at the plan's right end: the vehicle runs on the left (no label under its icon)
    if (p.label && p.his && p.row)
      out += label(PLAN.x0 + planPx(PLAN.len), y - p.row * 16 - 8, p.label, 'ws-caption ws-caption--halo', 'end');
    else if (p.label)
      out += label(x + Math.min(w, 300) / 2, y - (p.row ?? 0) * 16 - 6, p.label, 'ws-caption ws-caption--halo');
    if (full > w) out += `<path class="ws-arrow" d="M${x + w - 2} ${y - 4 - (p.row ?? 0) * 16}l14 10l-14 10z"/>`;
  }
  const tx = PLAN.x0 + planPx(Math.min(at, PLAN.len));
  out +=
    icon === 'drone'
      ? `<g transform="translate(${tx} ${y - 26})" class="ws-icon"><rect x="-14" y="-5" width="28" height="10" rx="4"/><line x1="-22" y1="-9" x2="-6" y2="-9"/><line x1="6" y1="-9" x2="22" y2="-9"/></g>`
      : `<g transform="translate(${tx} ${y - 22})" class="ws-icon"><rect x="-26" y="-10" width="36" height="18" rx="4"/><rect x="10" y="-6" width="14" height="14" rx="3"/><circle cx="-16" cy="10" r="5"/><circle cx="14" cy="10" r="5"/></g>`;
  return out + extra;
}

/** The yard's water truck at life size (its tank, its cab), front at (x, ground). */
export const truckSvg = (x, y = GROUND, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" class="ws-truck"><rect x="-230" y="-120" width="170" height="92" rx="40" class="ws-tank"/><path d="M-220 -74h150" stroke="#fff" stroke-width="6" opacity="0.6"/>
    <rect x="-56" y="-132" width="64" height="104" rx="12" class="ws-cab"/><rect x="-46" y="-120" width="38" height="34" rx="6" fill="#dff1ff" stroke="${INK}" stroke-width="2"/>
    <rect x="-240" y="-34" width="252" height="14" rx="5" fill="#c9d2e6" stroke="${INK}" stroke-width="2"/>
    <circle cx="-190" cy="-16" r="20" class="ws-wheel"/><circle cx="-24" cy="-16" r="20" class="ws-wheel"/></g>`;
/** The agents' small electric cart. */
export const cartSvg = (x, y = GROUND, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" class="ws-cart"><rect x="-60" y="-62" width="96" height="38" rx="10" class="ws-cab"/><path d="M-52 -62v-30h64l12 30" fill="none" stroke="${INK}" stroke-width="4"/><rect x="-66" y="-30" width="108" height="10" rx="4" fill="#c9d2e6" stroke="${INK}" stroke-width="2"/><circle cx="-40" cy="-14" r="13" class="ws-wheel"/><circle cx="22" cy="-14" r="13" class="ws-wheel"/></g>`;
/** The yard's speed sign. */
export const signSvg = (x, y, v = 20) =>
  `<g transform="translate(${x} ${y})" class="ws-sign"><rect x="-3" y="0" width="6" height="96" fill="#9aa6c2"/><circle cx="0" cy="-26" r="30" fill="#fff" stroke="#d6334f" stroke-width="8"/><text x="0" y="-17" text-anchor="middle" class="ws-sign__n">${v}</text></g>`;
/** The yard's board (« le tableau de la cour »), lit with `text`. */
export const boardSvg = (x, y, text, lit) =>
  `<g transform="translate(${x} ${y})" class="ws-board${lit ? ' is-lit' : ''}" data-ws-board="${lit ? 'lit' : ''}"><rect x="-96" y="-34" width="192" height="68" rx="10"/>${label(0, -12, 'tableau de la cour', 'ws-board__t')}<text x="0" y="22" text-anchor="middle" class="ws-board__n">${text}</text></g>`;

/** The hook's picture: the yard's sign at 20 and the cart (no answer drawn). */
export const hookSvg = () =>
  `<rect width="480" height="190" rx="14" fill="#eef4fb"/><rect y="132" width="480" height="58" fill="#e4e7ee"/><rect y="152" width="480" height="5" fill="#fff" opacity="0.8"/>
  ${signSvg(80, 60, 20)}<text x="80" y="176" text-anchor="middle" class="ws-caption">limite : 20 km/h</text>
  <g transform="translate(300 0)">${cartSvg(0, 160, 1)}</g><text x="300" y="70" text-anchor="middle" class="ws-caption">le chariot : 6 m/s</text>`;

// ─────────────────────────────── place 2: le banc des pompes ───────────────────────────────

/** The depot's clock: centre (300, 170), radius 90. */
export const CLOCK = { cx: 300, cy: 170, r: 90 };
/** The nozzle and the 10 L bucket under it (60 × 80 px, a line every litre). */
const BUCKET = { x: 270, y: 330, w: 60, h: 80, size: 10 };
/** The cages' yard: x 430 to 934, y 260 to 652, cages of 56 px in rows of 9. */
export const CAGES = { x: 430, y: 260, s: 56, per: 9, rows: 7 };

/** The bench's decor: the wall, the pump panel and its plate, the yard's floor. */
export const pompesDecor = () => `<rect width="${W}" height="${H}" fill="#eef4fb"/>
  <rect y="0" width="${W}" height="250" fill="#f1ede6"/>
  <rect y="250" width="${W}" height="${H - 250}" fill="#e8ebf1"/>
  <rect x="${CAGES.x - 6}" y="${CAGES.y - 6}" width="${CAGES.s * CAGES.per + 12}" height="${CAGES.s * CAGES.rows + 12}" rx="10" fill="#f6f8fc" stroke="#d3dbec" stroke-width="2"/>
  <rect x="20" y="60" width="180" height="200" rx="12" fill="#dfe6f2" stroke="#b9c4dc" stroke-width="2"/>
  <circle cx="70" cy="232" r="20" fill="#c9d2e6" stroke="${INK}" stroke-width="2"/><circle cx="150" cy="234" r="14" fill="#c9d2e6" stroke="${INK}" stroke-width="2"/>
  <path d="M200 230h70v70" fill="none" stroke="#9aa6c2" stroke-width="14" stroke-linejoin="round"/>`;

/** The pump's plate (its lines, the first « Pompe n° 3 : 450 L/min »); `tap`: a line answers the hand. */
export const plateSvg = (lines) =>
  `<g class="ws-plate"><rect x="28" y="70" width="164" height="${28 + lines.length * 24}" rx="8"/>${lines.map((l, i) => label(110, 92 + i * 24, l, `ws-plate__t${i ? ' is-new' : ''}`)).join('')}</g>`;

/** The clock: a dial of 60 ticks, the second hand at `sec`, the minute hand at `min` (null: not there). */
export function clockSvg({ sec = 0, min = null, live = null }) {
  const { cx, cy, r } = CLOCK;
  let out = `<circle cx="${cx}" cy="${cy}" r="${r + 8}" class="ws-clock__rim"/><circle cx="${cx}" cy="${cy}" r="${r}" class="ws-clock"/>`;
  for (let i = 0; i < 60; i += 1) {
    const a = (i * 6 * Math.PI) / 180;
    const r1 = i % 5 ? r - 8 : r - 16;
    out += `<line class="ws-clock__tick" x1="${round(cx + r1 * Math.sin(a), 3)}" y1="${round(cy - r1 * Math.cos(a), 3)}" x2="${round(cx + (r - 2) * Math.sin(a), 3)}" y2="${round(cy - (r - 2) * Math.cos(a), 3)}"/>`;
  }
  for (const n of [0, 15, 30, 45]) {
    const a = (n * 6 * Math.PI) / 180;
    out += label(
      round(cx + (r - 30) * Math.sin(a), 3),
      round(cy - (r - 30) * Math.cos(a) + 6, 3),
      `${n}`,
      'ws-num ws-num--small',
    );
  }
  const hand = (id, steps, len, cls) => {
    const a = (steps * 6 * Math.PI) / 180;
    const [x, y] = [round(cx + len * Math.sin(a), 3), round(cy - len * Math.cos(a), 3)];
    return `<line class="${cls}" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>${live === id ? handleSvg(id, x, y, true, 'xy') : `<circle cx="${x}" cy="${y}" r="7" class="${cls}__end"/>`}`;
  };
  if (min !== null) out += hand('min', min, r - 30, 'ws-hand ws-hand--min');
  out += hand('sec', sec, r - 10, 'ws-hand ws-hand--sec');
  out += `<circle cx="${cx}" cy="${cy}" r="7" fill="${INK}"/>`;
  return out;
}
/** The nozzle over the bucket, running or not. */
export const nozzleSvg = (running, toCages = false) =>
  `<g class="ws-nozzle"><rect x="282" y="296" width="36" height="16" rx="4"/>${
    running && !toCages
      ? `<rect x="294" y="312" width="12" height="${BUCKET.y + BUCKET.h - 312}" class="ws-stream"/>`
      : ''
  }${running && toCages ? `<path d="M318 304h90q16 0 16 16v8" class="ws-hose"/><rect x="418" y="328" width="10" height="12" class="ws-stream"/>` : ''}</g>`;
/** The bucket holding `litres` (0 to 10), a line every litre; `over`: it overflows. */
export function bucketSvg(litres, over = false) {
  const { x, y, w, h, size } = BUCKET;
  const lh = (h * Math.min(size, litres)) / size;
  let out = `<rect x="${x}" y="${y + h - lh}" width="${w}" height="${lh}" class="ws-water"/>`;
  for (let i = 1; i < size; i += 1)
    out += `<line x1="${x}" y1="${y + h - (h * i) / size}" x2="${x + (i % 5 ? 10 : 18)}" y2="${y + h - (h * i) / size}" class="ws-grad"/>`;
  out += `<path d="M${x} ${y}v${h}h${w}v-${h}" class="ws-bucket"/><path d="M${x - 4} ${y}h${w + 8}" class="ws-bucket"/>`;
  if (over) out += `<path d="M${x + w} ${y}q14 6 10 ${h}" class="ws-spill"/>`;
  out += label(x + w / 2, y + h + 24, `${txtN(Math.min(size, litres), 2)} L`, 'ws-count-line');
  return out;
}
/** The cages: `full` closed cages and one holding `part` litres; `count`: their number written beside the rows. */
export function cagesSvg(full, part = 0, { count = true, his = null } = {}) {
  const { x, y, s, per } = CAGES;
  let out = '';
  const n = full + (part > 0 ? 1 : 0);
  for (let k = 0; k < n; k += 1) {
    const cx = x + (k % per) * s;
    const cy = y + Math.floor(k / per) * s;
    const fill = k < full ? 1 : part / 1000;
    out += `<g class="ws-cage${k < full ? ' is-full' : ''}"><rect x="${cx + 3}" y="${cy + 3 + (s - 6) * (1 - fill)}" width="${s - 6}" height="${(s - 6) * fill}" class="ws-water"/><rect x="${cx + 3}" y="${cy + 3}" width="${s - 6}" height="${s - 6}" class="ws-cage__bars"/></g>`;
  }
  if (count && full > 0) {
    const rows = Math.ceil(n / per);
    out += label(
      x + s * per - 4,
      y + rows * s + 26,
      `${full} cage${full > 1 ? 's' : ''} pleine${full > 1 ? 's' : ''} de 1 m³ = 1 000 L`,
      'ws-count-line',
      'end',
    );
  }
  if (his !== null) out += his;
  return out;
}
/**
 * The gauge of the predictions: a tall jar graduated in `unit`, the real level `real` and HIS line `his` (scaled to
 * the larger, × 1,25). → svg.
 */
export function gaugeSvg({ real, his = null, unit, showReal = true, top: full = null }) {
  const [x, y, w, h] = [520, 280, 150, 330];
  const top = Math.max(full ?? real, his ?? 0) * 1.25 || 1;
  const yOf = (v) => y + h - (h * Math.min(v, top)) / top;
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="ws-jar"/>`;
  if (showReal)
    out += `<rect x="${x + 4}" y="${yOf(real)}" width="${w - 8}" height="${Math.max(0, y + h - yOf(real) - 4)}" class="ws-water"/>`;
  if (showReal)
    out += `<line x1="${x - 10}" y1="${yOf(real)}" x2="${x + w + 10}" y2="${yOf(real)}" class="ws-level"/>${label(x + w + 16, yOf(real) + 6, `${txtN(real)} ${unit}`, 'ws-count-line', 'start')}`;
  if (his !== null)
    out += `<line x1="${x - 10}" y1="${yOf(his)}" x2="${x + w + 10}" y2="${yOf(his)}" class="ws-level is-his"/>${label(x - 16, yOf(his) + 6, `ton nombre : ${txtN(his)}`, 'ws-count-line is-his', 'end')}`;
  return out;
}
/** The truck's closed tank (the trap of a volume), drawn beside the clock: it pours nothing. */
export const tankSvg = (x, y) =>
  `<g transform="translate(${x} ${y})" class="ws-truck"><rect x="0" y="0" width="230" height="110" rx="50" class="ws-tank"/><rect x="96" y="-14" width="38" height="16" rx="4" fill="#c9d2e6" stroke="${INK}" stroke-width="2"/>${label(115, 64, '3,5 m³ — fermée', 'ws-caption')}</g>`;

// ─────────────────────────────── place 3: la réserve ───────────────────────────────

/** The cage of 1 m: its front face x 60 to 360, y 300 to 600 (30 px a dm); its depth at 45°, halved (10,6 px a dm). */
export const CAGE = { x: 60, y: 600, k: 30, d: round(15 * Math.SQRT1_2, 6), n: 10 };
/** The loupe: one brick of 1 dm, 22 px a cm, its front-bottom-left corner at (590, 560). */
export const LOUPE = { x: 590, y: 560, k: 22, d: round(11 * Math.SQRT1_2, 6), n: 10 };
/** A point of a cage (i along its width, j in depth, k up) → the scene. */
export const cav = (C, i, j, k) => [round(C.x + C.k * i + C.d * j, 3), round(C.y - C.k * k - C.d * j, 3)];

/**
 * A box of bricks a × b × c (width, depth, height, in steps of the cage `C`) from its corner: its three visible
 * faces, each with the lines of its bricks. `cls`: its colour.
 */
export function boxSvg(C, a, b, c, cls = 'ws-brick') {
  if (a <= 0 || b <= 0 || c <= 0) return '';
  const P = (i, j, k) => cav(C, i, j, k).join(',');
  const face = (pts) => `<polygon class="${cls}" points="${pts.join(' ')}"/>`;
  let out = face([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)]);
  out += face([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)]).replace(cls, `${cls} ${cls}--top`);
  out += face([P(a, 0, 0), P(a, b, 0), P(a, b, c), P(a, 0, c)]).replace(cls, `${cls} ${cls}--side`);
  const line = (p, q) => `<line class="ws-brick__line" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  for (let i = 1; i < a; i += 1) out += line(cav(C, i, 0, 0), cav(C, i, 0, c)) + line(cav(C, i, 0, c), cav(C, i, b, c));
  for (let k = 1; k < c; k += 1) out += line(cav(C, 0, 0, k), cav(C, a, 0, k)) + line(cav(C, a, 0, k), cav(C, a, b, k));
  for (let j = 1; j < b; j += 1) out += line(cav(C, 0, j, c), cav(C, a, j, c)) + line(cav(C, a, j, 0), cav(C, a, j, c));
  return out;
}
/** The cage's wire frame (1 m each way), its rulers of 10 ticks on the three edges from the corner. */
export function cageFrameSvg(C, { back = true, ruler = 'dm' } = {}) {
  const n = C.n;
  const P = (i, j, k) => cav(C, i, j, k);
  const edge = (p, q, cls = 'ws-cage-edge') =>
    `<line class="${cls}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
  let out = '';
  if (back)
    out +=
      edge(P(0, n, 0), P(n, n, 0), 'ws-cage-edge is-back') +
      edge(P(0, n, 0), P(0, n, n), 'ws-cage-edge is-back') +
      edge(P(0, 0, 0), P(0, n, 0), 'ws-cage-edge is-back');
  out +=
    edge(P(0, 0, 0), P(n, 0, 0)) +
    edge(P(n, 0, 0), P(n, n, 0)) +
    edge(P(n, n, 0), P(n, n, n)) +
    edge(P(0, 0, n), P(n, 0, n)) +
    edge(P(n, 0, n), P(n, n, n)) +
    edge(P(0, n, n), P(n, n, n)) +
    edge(P(0, 0, 0), P(0, 0, n)) +
    edge(P(n, 0, 0), P(n, 0, n)) +
    edge(P(0, 0, n), P(0, n, n));
  // the rulers: ticks along the front bottom edge, the right bottom edge (depth) and the front left edge (height)
  for (let t = 1; t < n; t += 1) {
    const [a, b] = [P(t, 0, 0), P(0, 0, t)];
    out += `<line class="ws-ruler" x1="${a[0]}" y1="${a[1]}" x2="${a[0]}" y2="${a[1] + (t % 5 ? 7 : 12)}"/>`;
    out += `<line class="ws-ruler" x1="${b[0]}" y1="${b[1]}" x2="${b[0] - (t % 5 ? 7 : 12)}" y2="${b[1]}"/>`;
    const c = P(n, t, 0);
    out += `<line class="ws-ruler" x1="${c[0]}" y1="${c[1]}" x2="${c[0] + (t % 5 ? 6 : 10)}" y2="${c[1] + (t % 5 ? 6 : 10)}"/>`;
  }
  const mid = P(n / 2, 0, 0);
  out += label(mid[0], mid[1] + 32, `10 ${ruler} = 1 ${ruler === 'dm' ? 'm' : 'dm'}`, 'ws-caption');
  return out;
}
/** The reserve's room: the visitors' room, the plate on the wall, the loupe on its stand, the pile of bricks. */
export const reserveDecor = () => `<rect width="${W}" height="${H}" fill="#eef4fb"/>
  <rect y="${CAGE.y + 20}" width="${W}" height="${H - CAGE.y - 20}" fill="#e6e2da"/>
  <rect x="560" y="200" width="388" height="400" rx="18" fill="#fbfcff" stroke="#c9d4f2" stroke-width="4"/>
  <rect x="742" y="600" width="24" height="60" fill="#c9d2e6"/><rect x="700" y="656" width="108" height="10" rx="4" fill="#c9d2e6"/>
  <text x="754" y="226" text-anchor="middle" class="ws-caption">la loupe : une brique d’un litre</text>`;
/** The plate of the town's reservoir, on the wall (its lines). */
export const reservePlateSvg = (lines) =>
  `<g class="ws-plate"><rect x="20" y="60" width="300" height="${30 + lines.length * 26}" rx="8"/>${label(170, 84, 'Réservoir du quartier', 'ws-plate__t')}${lines.map((l, i) => label(170, 110 + i * 26, l, 'ws-plate__t is-new')).join('')}</g>`;
/** The pile of one-litre bricks (the first one answers the hand). */
export const pileSvg = (live) =>
  `<g class="ws-pile${live ? ' is-live' : ''}" ${live ? 'data-ws-piece="brick"' : ''}>${boxSvg({ ...CAGE, x: 400, y: 680 }, 3, 2, 2)}${label(445, 700, 'briques d’un litre', 'ws-caption')}</g>`;
/** One brick in his hand at (x, y) (its front-bottom-left corner). */
export const brickAt = (x, y) => boxSvg({ ...CAGE, x, y }, 1, 1, 1, 'ws-brick is-held');
