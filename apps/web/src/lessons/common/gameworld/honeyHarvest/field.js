/**
 * « La récolte du rucher » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the club's honey house, the market stall, the cooperative's office; dark ink and the brand blue
 * for Zéro, the people and what he handles. One viewBox for every place: W × H (kit2d's scene box).
 * A LOT of honey is shared with a SEPARATOR of 2, 3, 5, 7, 11 or 13 compartments (the shelf holds only those): the
 * sharing works when the pots fall in equal parts with none left over — the separator is a prime that divides the lot.
 *   l’atelier       a separator carried onto the lot: equal groups, or the pots left over blinking;
 *   l’étiqueteuse   equal labels piled (an exponent), a carton opened box by box, two trays that carry the same labels;
 *   l’étal          a display of n pots in full rows: a handle sets the rows, « la ligne du carré » shows where rows
 *                   and columns cross;
 *   le bureau       a spreadsheet of remainders: column A the primes, column B the remainder, a fill handle.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** The separators of the shelf, in order. */
export const SHELF = [2, 3, 5, 7, 11, 13];
export const isPrime = (n) => {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false;
  return true;
};
/** The primes up to `max`. */
export const primesTo = (max) => Array.from({ length: max + 1 }, (_, i) => i).filter(isPrime);
/** The prime factors of n, smallest first, with repeats (60 → [2, 2, 3, 5]). */
export function primeFactors(n) {
  const out = [];
  let m = n;
  for (let d = 2; d * d <= m; d += 1)
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  if (m > 1) out.push(m);
  return out;
}
/** A list of primes grouped with their exponents, in the order first met: [2, 2, 3] → [{ p: 2, e: 2 }, { p: 3, e: 1 }]. */
export function powersOf(list) {
  const out = [];
  for (const p of list) {
    const f = out.find((x) => x.p === p);
    if (f) f.e += 1;
    else out.push({ p, e: 1 });
  }
  return out;
}
/** The value of [{ p, e }]. */
export const valueOf = (fs) => fs.reduce((v, { p, e }) => v * p ** e, 1);
/** The largest prime p with p × p ⩽ n: the last separator to try before saying n is prime. */
export const lastToTry = (n) => primesTo(Math.floor(Math.sqrt(n))).at(-1) ?? null;
/** n as KaTeX writes it (2431 → `2\,431`). */
export const texN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
/** n as a sentence writes it (2431 → « 2 431 » with a narrow no-break space). */
export const txtN = (n) => fr(n);
/** A product of numbers in KaTeX: [2, 2, 3] → `2 \times 2 \times 3`. */
export const productTex = (xs) => xs.map(texN).join(' \\times ');
/** Grouped factors in KaTeX: `2^{3} \times 3^{2} \times 5`. */
export const powTex = (fs) => fs.map(({ p, e }) => (e === 1 ? texN(p) : `${texN(p)}^{${e}}`)).join(' \\times ');
/** The divisor of a list whose remainder is 0 first, or null. */
export const firstZero = (n, ds) => ds.find((d) => n % d === 0) ?? null;
/** The rows of a display: r rows of c pots, and what is left over. */
export const rowsOf = (n, r) => ({ r, c: Math.floor(n / r), rest: n % r });
/** Do the two trays carry the same labels (the same primes, as many times each), whatever their order? */
export const traysMatch = (a, b) => [...a].sort().join() === [...b].sort().join();

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro on foot, feet on (x, y), 150 px at scale 1: a beekeeper's apron, a honey pot badge. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-hh-zero><g class="hh-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 64h32v30q-16 8 -32 0z" fill="#f7d774" stroke="${INK}" stroke-width="2.5"/>
      <rect x="24" y="70" width="12" height="13" rx="3" fill="${BLUE}"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-hh-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="hh-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same sweater in every place. */
const LOOK = {
  'Mme Castel': { top: '#f3df9c', hair: '#8a8f9c' },
  Inès: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Malo: { top: '#c9d6f5', hair: '#8a5a2b' },
  Sacha: { top: '#f6c6a8', hair: '#4a2f22' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── the things ───────────────────────────────

/** A HONEY POT seen from the front, centred on (x, y), `s` px wide. `cls`: 'is-left' (left over), 'is-pick'. */
const potSvg = (x, y, s, cls = '') => {
  const h = s * 1.1;
  return `<g class="hh-pot ${cls}"><rect x="${x - s / 2}" y="${y - h / 2 + s * 0.18}" width="${s}" height="${h - s * 0.18}" rx="${s * 0.22}"/><rect class="hh-pot__lid" x="${x - s * 0.4}" y="${y - h / 2}" width="${s * 0.8}" height="${s * 0.24}" rx="${s * 0.08}"/></g>`;
};
/** The best grid for k pots in a w × h box: { cols, rows, size } (a pot at most `max` px). PURE. */
export function fitGrid(k, w, h, max = 34) {
  let best = { cols: 1, rows: k, size: 0 };
  for (let cols = 1; cols <= Math.max(1, k); cols += 1) {
    const rows = Math.ceil(k / cols);
    const size = Math.min(max, w / cols, h / (rows * 1.15));
    if (size > best.size) best = { cols, rows, size };
  }
  return best;
}
/** k pots in a grid centred in the box (x, y, w, h): their centres. PURE. */
function potsIn(k, x, y, w, h, max = 34) {
  const g = fitGrid(k, w, h, max);
  const gw = g.cols * g.size;
  const gh = g.rows * g.size * 1.15;
  return Array.from({ length: k }, (_, i) => [
    x + (w - gw) / 2 + (i % g.cols) * g.size + g.size / 2,
    y + (h - gh) / 2 + Math.floor(i / g.cols) * g.size * 1.15 + (g.size * 1.15) / 2,
    g.size * 0.82,
  ]);
}
/** A closed CARTON centred on (x, y): its count written on its side. */
export const cartonSvg = (x, y, w, h, text, cls = '') =>
  `<g class="hh-carton ${cls}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="8"/><path class="hh-carton__flap" d="M${x - w / 2} ${y - h / 2 + 16}H${x + w / 2}M${x} ${y - h / 2}v16"/>${
    text
      ? `<text x="${x}" y="${y + 9}" text-anchor="middle" style="font-size:${Math.min(22, w / 4)}px">${text}</text>`
      : ''
  }</g>`;
/** A SEPARATOR of p compartments (a cardboard insert seen from above) at (x, y), `w` wide; `piece`: it answers the hand. */
export function separatorSvg(x, y, p, { w = 120, h = 58, piece = '', cls = '' } = {}) {
  const cols = p <= 3 ? p : p <= 7 ? Math.ceil(p / 2) : Math.ceil(p / 3);
  const rows = Math.ceil(p / cols);
  const cw = (w - 44) / cols;
  const ch = (h - 12) / rows;
  const cells = Array.from({ length: p }, (_, i) => {
    const cx = x + 38 + (i % cols) * cw;
    const cy = y + 6 + Math.floor(i / cols) * ch;
    return `<rect x="${cx}" y="${cy}" width="${cw - 3}" height="${ch - 3}" rx="2"/>`;
  }).join('');
  return `<g class="hh-sep ${cls}"${piece ? ` data-hh-piece="${piece}"` : ''}><rect class="hh-sep__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><text x="${x + 18}" y="${y + h / 2 + 8}" text-anchor="middle">${p}</text><g class="hh-sep__cells">${cells}</g></g>`;
}
/** A LABEL (a hexagonal tag) centred on (x, y): its text is KaTeX-free (a number); `n`: a pile of n labels. */
export function labelSvg(x, y, text, { piece = '', cls = '', n = 1, r = 26, sup = '' } = {}) {
  const hex = (cx, cy) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
  const under = Array.from({ length: Math.min(n, 6) - 1 }, (_, i) => {
    const k = Math.min(n, 6) - 1 - i;
    return `<polygon class="hh-label__under" points="${hex(x + 4 * k, y - 5 * k)}"/>`;
  }).join('');
  return `<g class="hh-label ${cls}"${piece ? ` data-hh-piece="${piece}"` : ''}>${under}<polygon points="${hex(x, y)}"/><text x="${x}" y="${y + 7}" text-anchor="middle">${text}${sup ? `<tspan class="hh-label__sup" dy="-10">${sup}</tspan>` : ''}</text>${
    n > 1 && !sup
      ? `<g class="hh-label__badge"><circle cx="${x + r}" cy="${y - r + 2}" r="13"/><text x="${x + r}" y="${y - r + 8}" text-anchor="middle">${n}</text></g>`
      : ''
  }</g>`;
}
/** A TRAY (seen from the front) centred on (x, y): where labels are laid. */
export const traySvg = (x, y, name, cls = '') =>
  `<g class="hh-tray ${cls}" data-hh-tray="${name}"><path d="M${x - 150} ${y - 40}h300l-20 80h-260z"/><text x="${x}" y="${y + 70}" text-anchor="middle" class="hh-caption">${name}</text></g>`;

// ─────────────────────────────── the decors (PALE) ───────────────────────────────

/** The club's honey house: a pale wall, frames of comb on a rack, a pale work table. */
export const houseSvg = () => `<rect width="${W}" height="${H}" fill="#f6f2e8"/>
  <rect width="${W}" height="600" fill="#f2f3f8"/>
  <path d="M0 600h${W}" stroke="#e4ddcc" stroke-width="3"/>
  <rect x="190" y="112" width="760" height="470" rx="14" fill="#fbf6ea"/>
  ${[0, 1, 2, 3, 4, 5]
    .map((i) => `<path d="M${i * 180 - 30} ${H}l100 -112" stroke="#ece6d6" stroke-width="2"/>`)
    .join('')}
  <rect x="14" y="112" width="166" height="490" rx="12" fill="#efe7d6"/>`;
/** The market: a pale awning, the town square behind, the stall's table. */
export const marketSvg = () => `<rect width="${W}" height="${H}" fill="#f3f1ea"/>
  <rect width="${W}" height="620" fill="#eef3f9"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => `<path d="M${i * 120} 0h120v44q-60 30 -120 0z" fill="${i % 2 ? '#fdf3d6' : '#e7eefb'}"/>`)
    .join('')}
  <rect x="120" y="610" width="660" height="26" rx="6" fill="#ead9c0"/>
  <rect x="760" y="92" width="190" height="430" rx="12" fill="#fbf8ef"/>`;
/** The cooperative's office: a pale wall, a window, a shelf of pots, a desk. */
export const officeSvg = () => `<rect width="${W}" height="${H}" fill="#f3f1ec"/>
  <rect width="${W}" height="640" fill="#f1f4f9"/>
  <path d="M0 640h${W}" stroke="#e1ddd2" stroke-width="3"/>
  <rect x="680" y="430" width="260" height="10" rx="4" fill="#e6dcc8"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${694 + i * 40}" y="${398 + (i % 2) * 4}" width="26" height="${32 - (i % 2) * 4}" rx="6" fill="#f6e7b8"/>`).join('')}
  <rect x="40" y="60" width="620" height="630" rx="12" fill="#e8ecf4"/>`;

// ─────────────────────────────── place 1: l’atelier ───────────────────────────────

/** The shelf: where each separator stands (its top-left corner). */
export const shelfAt = (i) => [32, 132 + i * 78];
/** The lot's box on the table. */
export const LOT = { x: 210, y: 150, w: 720, h: 410 };
/** The largest lot drawn pot by pot; a bigger one is cartons (design, « Rules shared »). */
export const POTS_MAX = 90;

/** The room kept over a lot of pots for its count, and the count itself: « 11 pots », « 1 pot ». */
const COUNT_H = 34;
const countSvg = (n, x, y, size = 18) =>
  `<text class="hh-count" data-hh-count="${n}" x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${INK}">${txtN(n)} pot${n > 1 ? 's' : ''}</text>`;
/** The count of the pots left over, beside them: « Reste : 4 ». */
const restSvg = (rest, x, y) =>
  `<text class="hh-count" data-hh-rest="${rest}" x="${x}" y="${y}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">Reste : ${rest}</text>`;
/**
 * THE LOT on the table. `split`: { p, ok } — the pots fall in p groups (ok: the groups are equal and none is left; not
 * ok: `n % p` pots left over, blinking). A lot of more than 90 pots is a carton, or p cartons with their count. → svg
 */
export function lotSvg(n, split = null, { pick = false, box = LOT } = {}) {
  const mid = [box.x + box.w / 2, box.y + box.h / 2];
  const big = n > POTS_MAX;
  if (!split) {
    if (big) return cartonSvg(mid[0], mid[1], 300, 200, `${txtN(n)} pots`, 'is-lot') + `<g data-hh-lot="${n}"></g>`;
    // the count is written over the lot whatever its size (founder, 2026-12-11: 11 pots had no number)
    return `<g data-hh-lot="${n}">${potsIn(n, box.x, box.y + COUNT_H, box.w, box.h - COUNT_H)
      .map(([x, y, s]) => potSvg(x, y, s))
      .join('')}${countSvg(n, mid[0], box.y + 26)}</g>`;
  }
  const { p } = split;
  const k = Math.floor(n / p);
  const rest = n % p;
  const restW = rest ? 120 : 0;
  const gc = Math.ceil(Math.sqrt(p * 1.8));
  const gr = Math.ceil(p / gc);
  const bw = (box.w - restW) / gc;
  const bh = box.h / gr;
  let out = `<g data-hh-lot="${n}" data-hh-split="${p}">`;
  for (let g = 0; g < p; g += 1) {
    const bx = box.x + (g % gc) * bw;
    const by = box.y + Math.floor(g / gc) * bh;
    const cls = pick && g === 0 ? 'is-pick' : '';
    out += `<rect class="hh-group ${cls}" x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" rx="10"/>`;
    if (big) out += cartonSvg(bx + bw / 2, by + bh / 2, Math.min(bw - 24, 150), Math.min(bh - 24, 90), txtN(k), cls);
    else
      out +=
        potsIn(k, bx + 8, by + 8 + COUNT_H, bw - 16, bh - 16 - COUNT_H, 30)
          .map(([x, y, s]) => potSvg(x, y, s, cls))
          .join('') + countSvg(k, bx + bw / 2, by + 28, 15);
  }
  if (rest)
    out += `<rect class="hh-rest" x="${box.x + box.w - restW + 6}" y="${box.y + 4}" width="${restW - 10}" height="${box.h - 8}" rx="10"/>${potsIn(
      rest,
      box.x + box.w - restW + 10,
      box.y + 10 + COUNT_H,
      restW - 20,
      box.h - 20 - COUNT_H,
      34,
    )
      .map(([x, y, s]) => potSvg(x, y, s, 'is-left'))
      .join('')}${restSvg(rest, box.x + box.w - restW / 2 + 1, box.y + 28)}`;
  return `${out}</g>`;
}
/** The table when parts are set aside: the lot keeps the left, the reserve stands on the right. */
export const LOT_LEFT = { x: 210, y: 150, w: 536, h: 410 };
/**
 * WHERE A SEPARATOR IS DROPPED: the lot's whole box (LOT_LEFT), corners included, and not the reserve beside it. Four
 * catches of radius `r`, one per quarter of the box: one circle wide enough for the corners also took the reserve.
 */
export const LOT_CATCH = {
  r: 170,
  at: [0.25, 0.75].flatMap((v) => [0.25, 0.75].map((u) => [LOT_LEFT.x + LOT_LEFT.w * u, LOT_LEFT.y + LOT_LEFT.h * v])),
};
/**
 * THE RESERVE: where the other parts of each sharing went (founder, 2026-12-11: « the student must see where those pots
 * are going »). `history`: [{ p, k }] in HIS order — a sharing in p parts of k pots keeps one part on the table and
 * sets p − 1 aside, here, as a carton with their count. The newest is lit. Empty, the reserve is already there:
 * he sees the place before anything goes to it. → svg
 */
export function reserveSvg(history) {
  const x = 756;
  const rows = history
    .map(({ p, k }, i) => {
      const y = 204 + i * 58;
      const last = i === history.length - 1 ? 'is-new' : '';
      const parts = p - 1;
      return `<g class="hh-aside ${last}" data-hh-aside="${parts}x${k}">${cartonSvg(x + 30, y + 22, 44, 36, '', last)}<text x="${x + 60}" y="${y + 18}">${parts} part${parts > 1 ? 's' : ''}</text><text x="${x + 60}" y="${y + 36}">de ${txtN(k)} pot${k > 1 ? 's' : ''}</text></g>`;
    })
    .join('');
  return `<rect class="hh-reserve" x="${x}" y="154" width="170" height="402" rx="12"/><text class="hh-reserve__title" x="${x + 85}" y="182" text-anchor="middle">Mises de côté</text>${rows}`;
}
/** The rail of labels at the top of the table: the sharings done, in HIS order. */
export const railSvg = (labels, y = 94) =>
  labels.map((p, i) => labelSvg(250 + i * 62, y, String(p), { r: 22, cls: 'is-small' })).join('');

// ─────────────────────────────── place 2: l’étiqueteuse ───────────────────────────────

/** The bench: where the i-th pile of a row of `n` stands. */
export const benchAt = (i, n, y = 250) => [480 + (i - (n - 1) / 2) * 92, y];
/** The two trays. */
export const TRAYS = { A: [300, 470], B: [700, 470] };
/** Where the k-th label laid on a tray stands (five fit: the labels of 72 may all be on one tray). */
export const onTray = (name, k) => [TRAYS[name][0] - 112 + k * 56, TRAYS[name][1] - 20];
/** The one label two trays do not share ([2, 2, 3] and [2, 3] → 2); null when they differ otherwise. PURE. */
export function loneLabel(a, b) {
  const [long, short] = a.length > b.length ? [a, b] : [b, a];
  const left = [...long];
  for (const v of short) {
    const i = left.indexOf(v);
    if (i < 0) return null;
    left.splice(i, 1);
  }
  return left.length === 1 ? left[0] : null;
}
/**
 * A CARTON OPENED box by box: p^e pots as p^(e−1) boxes of p pots (2³: 2 boxes, each 2 bags, each 2 pots), in the box
 * (x, y, w, h), each box with the count of its pots (over them, or beside them in a low box). → svg
 */
export function openedSvg(p, e, x, y, w, h) {
  const boxes = p ** (e - 1);
  // the boxes stand in FULL rows (a divisor of their count nearest a wide grid): 2³'s 4 boxes 2 by 2, never 3 + 1
  const aim = Math.sqrt(boxes * 1.6);
  const gc = Array.from({ length: boxes }, (_, i) => i + 1)
    .filter((c) => boxes % c === 0)
    .reduce((best, c) => (Math.abs(c - aim) < Math.abs(best - aim) ? c : best), 1);
  const gr = Math.ceil(boxes / gc);
  const bw = w / gc;
  const bh = h / gr;
  let out = `<g data-hh-opened="${p ** e}">`;
  for (let b = 0; b < boxes; b += 1) {
    const bx = x + (b % gc) * bw;
    const by = y + Math.floor(b / gc) * bh;
    out += `<rect class="hh-group" x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${bh - 6}" rx="8"/>`;
    const low = bh < 90;
    const top = low ? 0 : COUNT_H - 8;
    const side = low ? 80 : 0;
    out += potsIn(p, bx + 6 + side, by + 6 + top, bw - 12 - side, bh - 12 - top, 34)
      .map(([cx, cy, s]) => potSvg(cx, cy, s))
      .join('');
    out += low ? countSvg(p, bx + 52, by + bh / 2 + 6, 15) : countSvg(p, bx + bw / 2, by + 24, 15);
  }
  return `${out}</g>`;
}
/** A full SQUARE of side c × c pots in the box (x, y, w): what two identical trays build — c rows of c, counted. */
export const squareSvg = (c, x, y, w) => {
  const u = Math.min(30, w / c);
  const x0 = x + (w - c * u) / 2;
  let out = `<g data-hh-square="${c}">`;
  for (let i = 0; i < c; i += 1)
    for (let j = 0; j < c; j += 1) out += potSvg(x0 + j * u + u / 2, y + i * u + u / 2, u * 0.82, 'is-pick');
  return `${out}${countSvg(c * c, x + w + 62, y + (c * u) / 2)}</g>`;
};

// ─────────────────────────────── place 3: l’étal ───────────────────────────────

/** The display: its bottom-left corner (the rows go up, the columns right) and the room it has. */
export const DISPLAY = { x: 230, y: 596, w: 430, h: 430 };
/** The handle's rail: the y of each snap (the rows it sets: the shelf's numbers). */
export const snapY = (i) => 572 - i * 78;
export const HANDLE_X = 160;
/** Where the knob waits, under the first snap, while no rows are set: a handle to take, and no number chosen yet. */
export const KNOB_REST = 630;
const knobY = (at) => (at === null ? KNOB_REST : snapY(at));
/** The snap nearest to a pointer's y. */
export const snapAt = (y) =>
  SHELF.reduce((best, _, i) => (Math.abs(snapY(i) - y) < Math.abs(snapY(best) - y) ? i : best), 0);
/** The size of one pot of the display for r rows of c: the rectangle fits, and its cells are SQUARE. */
export const cellOf = (r, c) => Math.min(40, DISPLAY.w / Math.max(c, 1), DISPLAY.h / Math.max(r, 1));
/**
 * THE DISPLAY of n pots in r rows: the full rows, the pots left over beside it (blinking), and « la ligne du carré »
 * — the dashed diagonal where rows = columns, on the SAME cells. → svg
 */
export function displaySvg(n, r, { line = true } = {}) {
  if (!r) {
    // no rows set: the pots stand LOOSE — staggered rows whose length never divides the lot, so the stall shows no
    // rectangle (91 drawn 7 by 7 would hand him 7 × 13) before his hand sets the rows. ALL of them are drawn: the count
    // is written beside them
    let cols = Math.max(9, Math.ceil(Math.sqrt(n)));
    while (n % cols === 0) cols += 1;
    const lines = Math.ceil(n / cols);
    const s = Math.min(34, DISPLAY.w / (cols + 0.5), DISPLAY.h / (lines * 0.92));
    return `<g data-hh-display="${n}">${Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      return potSvg(
        DISPLAY.x + (i % cols) * s + s / 2 + (row % 2) * (s / 2),
        DISPLAY.y - row * s * 0.92 - s / 2,
        s * 0.82,
      );
    }).join('')}</g>`;
  }
  const { c, rest } = rowsOf(n, r);
  const u = cellOf(r, c);
  let out = `<g data-hh-display="${n}" data-hh-rows="${r}">`;
  out += `<rect class="hh-frame" x="${DISPLAY.x - 4}" y="${DISPLAY.y - r * u - 4}" width="${c * u + 8}" height="${r * u + 8}" rx="6"/>`;
  for (let i = 0; i < r; i += 1)
    for (let j = 0; j < c; j += 1)
      out += potSvg(DISPLAY.x + j * u + u / 2, DISPLAY.y - i * u - u / 2, u * 0.78, rest ? '' : 'is-full');
  if (rest)
    out +=
      potsIn(rest, DISPLAY.x + DISPLAY.w + 4, DISPLAY.y - 200, 90, 200, 24)
        .map(([x, y, s]) => potSvg(x, y, s, 'is-left'))
        .join('') + restSvg(rest, DISPLAY.x + DISPLAY.w + 49, DISPLAY.y - 210);
  if (line) {
    const L = Math.min(DISPLAY.h, DISPLAY.w);
    out += `<path class="hh-square-line" d="M${DISPLAY.x} ${DISPLAY.y}l${L} ${-L}"/><text class="hh-caption" x="${DISPLAY.x + L - 6}" y="${DISPLAY.y - L - 10}" text-anchor="end">la ligne du carré</text>`;
  }
  return `${out}</g>`;
}
/** The handle's rail and its knob on the snap `at` (an index of SHELF); null: it waits at rest while he may take it. */
export const handleSvg = (at, live = true) =>
  `<g class="hh-handle${live ? ' is-live' : ''}"><path class="hh-handle__rail" d="M${HANDLE_X} ${snapY(0) + 20}V${snapY(SHELF.length - 1) - 20}"/>${SHELF.map(
    (p, i) =>
      `<g data-hh-snap="${i}"><rect class="hh-handle__zone" x="${HANDLE_X - 60}" y="${snapY(i) - 30}" width="104" height="60"/><circle cx="${HANDLE_X}" cy="${snapY(i)}" r="6"/><text x="${HANDLE_X - 22}" y="${snapY(i) + 7}" text-anchor="end">${p}</text></g>`,
  ).join('')}${
    at === null && !live
      ? ''
      : `<g class="hh-handle__knob" data-hh-handle="rows"><rect x="${HANDLE_X - 26}" y="${knobY(at) - 18}" width="52" height="36" rx="12"/><text x="${HANDLE_X}" y="${knobY(at) + 7}" text-anchor="middle">⇕</text></g>`
  }<text class="hh-caption" x="${HANDLE_X - 40}" y="${snapY(SHELF.length - 1) - 34}">rangées</text></g>`;
/** The table of tries: rows, columns, pots left over — a head over each column (one line of the three overran the scene). */
const TRIES_COLS = [22, 88, 152];
export const triesSvg = (tries, x = 774, y = 110) =>
  `<g class="hh-tries">${['rangées', 'colonnes', 'reste']
    .map((h, j) => `<text class="hh-tries__head" x="${x + TRIES_COLS[j]}" y="${y}" text-anchor="middle">${h}</text>`)
    .join('')}${tries
    .map(
      (t, i) =>
        `<g class="${t.rest ? '' : 'is-full'}"><rect x="${x - 6}" y="${y + 12 + i * 38}" width="184" height="32" rx="7"/>${[
          t.r,
          t.c,
          t.rest,
        ]
          .map((v, j) => `<text x="${x + TRIES_COLS[j]}" y="${y + 34 + i * 38}" text-anchor="middle">${v}</text>`)
          .join('')}</g>`,
    )
    .join('')}</g>`;

// ─────────────────────────────── place 4: le bureau ───────────────────────────────

/** The spreadsheet: where its rows are; its divisors (column A) — the primes up to 53. */
export const SHEET = { x: 60, y: 112, row: 30, num: 34, a: 210, b: 210 };
export const DIVISORS = primesTo(53);
/** The y of the top of sheet row k (1: the number, 2: the heads, 3…: the divisors). */
export const rowY = (k) => SHEET.y + (k - 1) * SHEET.row;
/** The sheet row a pointer's y is on, or null. */
export const rowAt = (y) => {
  const k = Math.floor((y - SHEET.y) / SHEET.row) + 1;
  return k >= 1 && k <= DIVISORS.length + 2 ? k : null;
};
/** The column a pointer's x is on: 'A', 'B' or null. */
export const colAtX = (x) => {
  const a = SHEET.x + SHEET.num;
  if (x >= a && x < a + SHEET.a) return 'A';
  if (x >= a + SHEET.a && x < a + SHEET.a + SHEET.b) return 'B';
  return null;
};
/**
 * The formula of the remainders, laid on its bar by the place (`plate`, over the sheet's « fx »): KaTeX's `\texttt`, as
 * the revision page writes it — a bare `$` on screen reads as a leaked formula, so the sheet's own `$` (B$1: the number
 * stays when the formula is copied down) is `\textdollar`. Its left edge, in the scene: FX_AT.
 */
export const MOD_TEX = '$\\texttt{=MOD(B\\textdollar 1;A3)}$';
export const FX_AT = [SHEET.x + 44, SHEET.y - 25];
/**
 * THE SHEET: N in B1, the divisors in A, the remainders of the rows filled (`filled`: how many divisor rows), the row
 * lit (`lit`: a divisor), « the square line » under the last divisor whose square does not pass N (`square`: true).
 * → svg
 */
export function sheetSvg(N, { filled = 0, lit = null, square = false, live = false } = {}) {
  const { x, num, a, b, row } = SHEET;
  const xa = x + num;
  const xb = xa + a;
  const cell = (k, col, text, cls = '') => {
    const cx = col === 'A' ? xa : xb;
    return `<g class="hh-cell ${cls}" data-hh-cell="${col}${k}"><rect x="${cx}" y="${rowY(k)}" width="${col === 'A' ? a : b}" height="${row}"/><text x="${cx + (col === 'A' ? a : b) - 12}" y="${rowY(k) + 21}" text-anchor="end">${text}</text></g>`;
  };
  let out = `<g class="hh-sheet" data-hh-sheet="${N ?? ''}"><rect class="hh-sheet__bar" x="${x}" y="${SHEET.y - 40}" width="${num + a + b}" height="30" rx="4"/><text class="hh-sheet__fx" x="${x + 10}" y="${SHEET.y - 19}">fx</text>`;
  out += `<text class="hh-sheet__colname" x="${xa + a / 2}" y="${SHEET.y - 46}" text-anchor="middle">A</text><text class="hh-sheet__colname" x="${xb + b / 2}" y="${SHEET.y - 46}" text-anchor="middle">B</text>`;
  const rows = DIVISORS.length + 2;
  for (let k = 1; k <= rows; k += 1)
    out += `<rect class="hh-sheet__num" x="${x}" y="${rowY(k)}" width="${num}" height="${row}"/><text class="hh-sheet__n" x="${x + num / 2}" y="${rowY(k) + 21}" text-anchor="middle">${k}</text>`;
  out += cell(1, 'A', 'Nombre', 'is-head');
  out += cell(1, 'B', N === null ? '' : txtN(N), `is-number${N === null ? ' is-empty' : ''}`);
  out += cell(2, 'A', 'Diviseur', 'is-head');
  out += cell(2, 'B', 'Reste', 'is-head');
  DIVISORS.forEach((d, i) => {
    const k = i + 3;
    const done = N !== null && i < filled;
    const r = done ? N % d : null;
    out += cell(k, 'A', String(d), d === lit ? 'is-lit' : '');
    out += cell(
      k,
      'B',
      done ? String(r) : '',
      `${done ? (r === 0 ? 'is-zero' : '') : 'is-empty'}${d === lit ? ' is-lit' : ''}`,
    );
  });
  if (square && N !== null) {
    const last = DIVISORS.filter((d) => d * d <= N).length;
    const y = rowY(last + 3);
    out += `<path class="hh-square-line" d="M${x - 8} ${y}H${xb + b + 8}"/><text class="hh-caption" x="${xb + b + 12}" y="${y + 5}">carré</text>`;
  }
  if (live && N !== null) {
    const k = Math.max(filled, 1) + 2;
    out += `<rect class="hh-fill" data-hh-handle="fill" x="${xb + b - 9}" y="${rowY(k) + row - 9}" width="18" height="18" rx="3"/>`;
  }
  return `${out}</g>`;
}
/** The PROGRAM of the cooperative: its six lines, the line being run lit. */
const PROGRAM = [
  'Facteurs ← liste vide\u202f; d ← 2',
  'tant que N > 1\u00a0:',
  '   si N modulo d = 0\u00a0:',
  '      ajouter d à Facteurs',
  '      N ← N ÷ d',
  '   sinon\u00a0: d ← d + 1',
];
export const programSvg = (run, x = 676, y = 96) =>
  `<g class="hh-program" data-hh-program="${run.factors.join('-')}"><rect x="${x}" y="${y}" width="272" height="300" rx="12"/>${PROGRAM.map(
    (l, i) =>
      `<text class="${run.line === i ? 'is-lit' : ''}" x="${x + 12}" y="${y + 30 + i * 26}" xml:space="preserve">${l}</text>`,
  ).join(
    '',
  )}<text class="hh-program__var" x="${x + 12}" y="${y + 212}">d = ${run.d}</text><text class="hh-program__var" x="${x + 140}" y="${y + 212}">N = ${txtN(run.N)}</text><text class="hh-program__var" x="${x + 12}" y="${y + 250}">Facteurs\u00a0: ${run.factors.join(', ')}</text></g>`;
/** One step of the program (PURE): the next test of d on N. */
export function programStep(run) {
  if (run.N <= 1) return { ...run, line: null, done: true };
  if (run.N % run.d === 0)
    return { ...run, N: run.N / run.d, factors: [...run.factors, run.d], line: 4, done: run.N / run.d === 1 };
  return { ...run, d: run.d + 1, line: 5 };
}
