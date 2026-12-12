/**
 * « Le musée des automates » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): a small museum of old automata that reopens on Saturday; dark ink and the brand blue for Zéro,
 * the people and what he handles. One viewBox for every place: W × H (kit2d's scene box).
 *   la boîte à musique  a paper tape of 100 notches, two rows of holes (the drum's, the bell's), a punch slid along it,
 *                       the scissors that cut a loop;
 *   la toile de fond    a painted canvas on two rollers, two friezes, cut where they do not fit; prime cards carried to
 *                       the rail « longueur de la toile », then one drawer per prime with its exponent;
 *   les engrenages      two meshed wheels TO SCALE (one pitch: a wheel's radius follows its teeth), a red mark on each,
 *                       a crank, the counters of teeth and turns;
 *   le calendrier       the great hall's wall calendar, rows of 7 days, a coloured peg per automaton on its days.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
/** The second rhythm's colour (the bell, the clouds, the acrobat): an amber that reads beside the blue. */
export const AMBER = '#d9822b';
/** The third (the dragon). */
export const GREEN = '#1f9d6b';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** The greatest common divisor (Euclid's own way). */
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** The smallest common multiple that is not 0, of two whole numbers ≥ 1. */
export const lcm = (a, b) => (a / gcd(a, b)) * b;
/** … of a list. */
export const lcmOf = (xs) => xs.reduce(lcm, 1);
/** Is this what he typed a whole number he may give here (`min`: the smallest one that makes sense)? */
export const whole = (v, min = 1) => Number.isInteger(v) && v >= min;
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
/** n as [{ p, e }], primes increasing (360 → 2³, 3², 5). */
export function powersOf(n) {
  const out = [];
  for (const p of primeFactors(n)) {
    const last = out.at(-1);
    if (last?.p === p) last.e += 1;
    else out.push({ p, e: 1 });
  }
  return out;
}
/** Every prime of the decompositions, each with its LARGER exponent: the smallest common multiple. */
export function lcmPowers(...lists) {
  const best = new Map();
  for (const fs of lists) for (const { p, e } of fs) best.set(p, Math.max(best.get(p) ?? 0, e));
  return [...best.entries()].sort((x, y) => x[0] - y[0]).map(([p, e]) => ({ p, e }));
}
/** The value of [{ p, e }]. */
export const valueOf = (fs) => fs.reduce((v, { p, e }) => v * p ** e, 1);
/** n as KaTeX writes it (1260 → `1\,260`). */
export const texN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
/** n as a sentence writes it (1260 → « 1 260 », a narrow no-break space). */
export const txtN = (n) => fr(n);
/** Grouped factors in KaTeX: `2^{2} \times 3` (an exponent 1 is not written; none at all is 1). */
export const powTex = (fs) =>
  fs.filter((f) => f.e > 0).length
    ? fs
        .filter((f) => f.e > 0)
        .map(({ p, e }) => (e === 1 ? texN(p) : `${texN(p)}^{${e}}`))
        .join(' \\times ')
    : '1';
/** A product of numbers in KaTeX: [2, 3, 5] → `2 \times 3 \times 5`. */
export const productTex = (xs) => xs.map(texN).join(' \\times ');
/** Does the multiset `has` hold every card of `need`? (the rail « contient 30 »). PURE. */
export function holds(has, need) {
  const left = [...has];
  for (const p of need) {
    const i = left.indexOf(p);
    if (i < 0) return false;
    left.splice(i, 1);
  }
  return true;
}
/** The cards of `need` the multiset `has` lacks, with repeats ([2, 3, 5] for 30 in [2, 5] → [3]). PURE. */
export function lacking(has, need) {
  const left = [...has];
  const out = [];
  for (const p of need) {
    const i = left.indexOf(p);
    if (i < 0) out.push(p);
    else left.splice(i, 1);
  }
  return out;
}
/** « un 5 », « un 2 et un 5 », « deux 5 » — cards said in words. PURE. */
export function cardsSaid(list) {
  const by = new Map();
  for (const p of list) by.set(p, (by.get(p) ?? 0) + 1);
  const NUM = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six'];
  const parts = [...by.entries()].map(([p, k]) => `${NUM[k] ?? k} ${p}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : (parts[0] ?? '');
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro on foot, feet on (x, y), 150 px at scale 1: a museum lanyard and its blue badge. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-am-zero><g class="am-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M18 58l12 22l12 -22" fill="none" stroke="${BLUE}" stroke-width="3"/>
      <rect x="23" y="78" width="14" height="17" rx="3" fill="${BLUE}"/><rect x="26" y="82" width="8" height="3" rx="1" fill="#fff"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-am-person="${name}"><g transform="scale(${s})">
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
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="am-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same clothes in every room. */
const LOOK = {
  'Mme Vidal': { top: '#c9d6f5', hair: '#8a8f9c' },
  Lise: { top: '#f6c6a8', hair: '#3a2418' },
  Karim: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Nino: { top: '#f3df9c', hair: '#8a5a2b' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** A room of the museum: a pale wall with two framed pictures, a wainscot, a wooden floor from `floor`. */
export const museumSvg = (floor = 600) => `<rect width="${W}" height="${H}" fill="#f3ede2"/>
  <rect width="${W}" height="${floor}" fill="#f4f1fa"/>
  <rect y="${floor - 46}" width="${W}" height="46" fill="#eee8f4"/>
  <path d="M0 ${floor - 46}h${W}" stroke="#e2dbee" stroke-width="3"/>
  <path d="M0 ${floor}h${W}" stroke="#e1d8c6" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 160} ${floor}l-60 ${H - floor}" stroke="#ebe3d2" stroke-width="2"/>`).join('')}`;

// ─────────────────────────────── place 1: la boîte à musique ───────────────────────────────

/** The tape: x of notch 0, px per notch, its top and height, the drum's row and the bell's row; 100 notches. */
export const TAPE = { x0: 74, step: 8.6, top: 318, h: 156, drum: 392, bell: 446, n: 100 };
/** The x of notch n (counted from the tape's first notch `from`). */
export const tapeX = (n, from = 0) => TAPE.x0 + (n - from) * TAPE.step;
/** The notch a pointer's x is on, between `min` and the tape's last. */
export const notchAt = (x, from = 0, min = 0) =>
  Math.max(min, Math.min(from + TAPE.n - 1, from + Math.round((x - TAPE.x0) / TAPE.step)));
/** The multiples of a in [from, to], 0 included when in range. PURE. */
export const multiplesIn = (a, from, to) => {
  const out = [];
  for (let k = Math.ceil(from / a) * a; k <= to; k += a) out.push(k);
  return out;
};
/**
 * THE LOOP cut at L: the tape [0, L) played again after itself. For each row, where the second turn's holes stand
 * (L + its holes) and where the rhythm wants them; the first notch where they part (null: the loop is right). PURE.
 */
export function loopOf(a, b, L, to = 99) {
  const row = (r) => {
    const played = multiplesIn(r, 0, L - 1).map((k) => k + L);
    const wanted = multiplesIn(r, L, to + L);
    const bad = [
      ...played.filter((k) => !wanted.includes(k)),
      ...wanted.filter((k) => !played.includes(k) && k < 2 * L),
    ]
      .filter((k) => k <= to)
      .sort((x, y) => x - y);
    return { played: played.filter((k) => k <= to), wanted: wanted.filter((k) => k <= to), bad: bad[0] ?? null };
  };
  const A = row(a);
  const B = row(b);
  return { a: A, b: B, right: L % a === 0 && L % b === 0 };
}

/**
 * The music box itself (top left): its lid open, its cylinder, the drum automaton and the bell automaton on it; `hit`:
 * 'a', 'b', 'ab' (who strikes now) — a struck automaton lifts its arm.
 */
export function musicBoxSvg(x, y, hit = '') {
  const arm = (on, cx) =>
    on
      ? `<path d="M${cx} ${y - 54}l18 -20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      : `<path d="M${cx} ${y - 54}l20 6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  return `<g class="am-box">
    <path d="M${x} ${y}h240l-18 -96h-204z" fill="#f3e2c4" stroke="${BLUE}" stroke-width="3"/>
    <rect x="${x - 6}" y="${y}" width="252" height="58" rx="8" fill="#ead2a8" stroke="${BLUE}" stroke-width="3"/>
    <rect x="${x + 40}" y="${y + 16}" width="170" height="26" rx="13" fill="#fff8e6" stroke="${INK}" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${x + 58 + i * 22}" cy="${y + 29}" r="3" fill="${INK}"/>`).join('')}
    <g class="am-auto${hit.includes('a') ? ' is-hit' : ''}"><rect x="${x + 44}" y="${y - 40}" width="34" height="40" rx="8" fill="#dbe6ff" stroke="${BLUE}" stroke-width="2.5"/>
      <circle cx="${x + 61}" cy="${y - 58}" r="14" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${arm(hit.includes('a'), x + 70)}
      <ellipse cx="${x + 100}" cy="${y - 10}" rx="20" ry="9" fill="#fff" stroke="${BLUE}" stroke-width="3"/><rect x="${x + 80}" y="${y - 10}" width="40" height="10" fill="#fff" stroke="${BLUE}" stroke-width="2"/></g>
    <g class="am-auto${hit.includes('b') ? ' is-hit' : ''}"><rect x="${x + 150}" y="${y - 40}" width="34" height="40" rx="8" fill="#ffe9cf" stroke="${AMBER}" stroke-width="2.5"/>
      <circle cx="${x + 167}" cy="${y - 58}" r="14" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${arm(hit.includes('b'), x + 176)}
      <path d="M${x + 196} ${y - 4}q0 -26 14 -26q14 0 14 26z" fill="#ffd89a" stroke="${AMBER}" stroke-width="3"/></g>
  </g>`;
}

/**
 * THE TAPE from notch `from` (100 notches): the drum's holes `ha`, the bell's `hb`; `bad`: a hole refused (a red ring);
 * `lit`: notches lit as columns (two holes one above the other, or HIS notch: `mine`); `loop`: a cut at L whose second
 * turn is drawn after it, with the rhythm's wanted marks; `names`: the rows' labels.
 */
export function tapeSvg({
  from = 0,
  ha = [],
  hb = [],
  bad = null,
  lit = [],
  mine = null,
  loop = null,
  names = ['tambour', 'cloche'],
} = {}) {
  const last = from + TAPE.n - 1;
  const { x0, step, top, h, drum, bell } = TAPE;
  let out = `<g class="am-tape" data-am-tape="${from}"><rect class="am-tape__paper" x="${x0 - 10}" y="${top}" width="${(TAPE.n - 1) * step + 20}" height="${h}" rx="6"/>`;
  out += `<text class="am-tape__row" x="${x0 - 14}" y="${drum + 5}" text-anchor="end">${names[0]}</text><text class="am-tape__row" x="${x0 - 14}" y="${bell + 5}" text-anchor="end">${names[1]}</text>`;
  if (loop) {
    const x = tapeX(loop.L, from) - step / 2;
    if (loop.L <= last)
      out += `<rect class="am-tape__turn2" x="${x}" y="${top}" width="${tapeX(last, from) + 10 - x}" height="${h}"/><text class="am-tape__turn2-name" x="${x + 8}" y="${top + h - 8}">2e tour</text>`;
  }
  for (let n = from; n <= last; n += 1) {
    const x = tapeX(n, from);
    const big = n % 10 === 0;
    out += `<path class="am-tape__notch${big ? ' is-big' : ''}" d="M${x} ${top + 8}v${big ? 22 : 10}"/>`;
    if (big) out += `<text class="am-tape__num" x="${x}" y="${top + 48}" text-anchor="middle">${n}</text>`;
  }
  for (const n of lit) {
    if (n < from || n > last) continue;
    const x = tapeX(n, from);
    out += `<rect class="am-tape__col${n === mine ? ' is-mine' : ''}" data-am-col="${n}" x="${x - 7}" y="${top + 56}" width="14" height="${h - 62}" rx="7"/>`;
  }
  if (mine !== null && !lit.includes(mine) && mine >= from && mine <= last) {
    const x = tapeX(mine, from);
    out += `<rect class="am-tape__col is-mine" data-am-col="${mine}" x="${x - 7}" y="${top + 56}" width="14" height="${h - 62}" rx="7"/>`;
  }
  const hole = (n, y, cls, data) =>
    n >= from && n <= last
      ? `<circle class="am-hole ${cls}" ${data}="${n}" cx="${tapeX(n, from)}" cy="${y}" r="${step * 0.42}"/>`
      : '';
  out += ha.map((n) => hole(n, drum, 'is-a', 'data-am-ha')).join('');
  out += hb.map((n) => hole(n, bell, 'is-b', 'data-am-hb')).join('');
  if (loop) {
    for (const [r, y] of [
      [loop.fault.a, drum],
      [loop.fault.b, bell],
    ]) {
      out += r.wanted
        .filter((n) => n >= from && n <= last)
        .map((n) => `<circle class="am-want" cx="${tapeX(n, from)}" cy="${y}" r="${step * 0.62}"/>`)
        .join('');
      if (r.bad !== null && r.bad <= last)
        out += `<circle class="am-hole is-bad" data-am-off="${r.bad}" cx="${tapeX(r.bad, from)}" cy="${y}" r="${step * 0.9}"/>`;
    }
  }
  if (bad)
    out += `<circle class="am-hole is-bad" data-am-bad="${bad.n}" cx="${tapeX(bad.n, from)}" cy="${bad.row === 'b' ? bell : drum}" r="${step * 0.9}"/>`;
  return `${out}</g>`;
}

/** THE PUNCH hanging over notch n, its number read big above it; `kind`: 'a' (drum) or 'b' (bell); `live`. */
export const punchSvg = (n, kind, live, from = 0) => {
  const x = tapeX(n, from);
  const y = kind === 'b' ? TAPE.bell : TAPE.drum;
  const c = kind === 'b' ? AMBER : BLUE;
  return `<g class="am-punch${live ? ' is-live' : ''}" data-am-handle="punch"><rect class="am-zone" x="${x - 26}" y="${TAPE.top - 98}" width="52" height="${y - TAPE.top + 104}"/>
    <rect x="${x - 25}" y="${TAPE.top - 96}" width="50" height="38" rx="10" fill="#fff" stroke="${c}" stroke-width="3"/>
    <text class="am-punch__n" x="${x}" y="${TAPE.top - 68}" text-anchor="middle">${n}</text>
    <path d="M${x} ${TAPE.top - 58}V${y - 12}" stroke="${c}" stroke-width="4" stroke-dasharray="2 5"/>
    <path d="M${x - 9} ${y - 24}h18l-5 12h-8z" fill="${c}"/></g>`;
};
/** THE SCISSORS on the cut at notch L (the tape stops just before L: L notches, 0 … L − 1). */
export const scissorsSvg = (L, live, from = 0) => {
  const x = tapeX(L, from) - TAPE.step / 2;
  return `<g class="am-scissors${live ? ' is-live' : ''}" data-am-handle="cut"><rect class="am-zone" x="${x - 26}" y="${TAPE.top - 98}" width="52" height="${TAPE.h + 104}"/>
    <path d="M${x} ${TAPE.top - 52}V${TAPE.top + TAPE.h + 6}" stroke="${INK}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <rect x="${x - 25}" y="${TAPE.top - 96}" width="50" height="38" rx="10" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <text class="am-punch__n" x="${x}" y="${TAPE.top - 68}" text-anchor="middle">${L}</text>
    <g transform="translate(${x} ${TAPE.top - 46})"><circle cx="-7" cy="0" r="5" fill="none" stroke="${INK}" stroke-width="2.5"/><circle cx="7" cy="0" r="5" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M-4 -4l9 -10M4 -4l-9 -10" stroke="${INK}" stroke-width="2.5"/></g></g>`;
};
/** The reader of the tape, a light line at notch n (null: none). */
export const readerSvg = (n, from = 0) =>
  n === null ? '' : `<path class="am-reader" d="M${tapeX(n, from)} ${TAPE.top - 6}V${TAPE.top + TAPE.h + 6}"/>`;

// ─────────────────────────────── place 2: la toile de fond ───────────────────────────────

/** The canvas between its rollers: its band's box; the friezes' rows; the seam is its right end. */
export const CANVAS = { x: 60, y: 84, w: 700, h: 140 };
/**
 * A FRIEZE of motifs `len` cm long on a canvas L cm long, as cells of the band (x, w in px): each whole motif, and the
 * last one cut by the seam (`cut`: its share, 0 … 1; null: none is cut). PURE.
 */
export function friezeOf(len, L) {
  const k = CANVAS.w / L;
  const whole = Math.floor(L / len);
  const cells = Array.from({ length: whole }, (_, i) => ({ x: CANVAS.x + i * len * k, w: len * k, cut: null }));
  const rest = L - whole * len;
  if (rest) cells.push({ x: CANVAS.x + whole * len * k, w: len * k, cut: rest / len });
  return { cells, whole, rest };
}
/** A motif drawn in a cell of width w centred on (cx, cy): a tree, a cloud, a flower, a house. */
const motifSvg = (kind, cx, cy, w) => {
  const s = Math.max(0.35, Math.min(1, w / 70));
  const g = (inner) => `<g transform="translate(${cx} ${cy}) scale(${s})">${inner}</g>`;
  if (kind === 'tree')
    return g(
      `<rect x="-4" y="6" width="8" height="22" fill="#b98a55"/><circle cx="0" cy="-6" r="20" fill="#b9e2c0" stroke="${BLUE}" stroke-width="2.5"/>`,
    );
  if (kind === 'cloud')
    return g(
      `<path d="M-26 10q-8 -16 10 -18q4 -14 18 -10q14 -8 20 8q14 2 8 20z" fill="#fff" stroke="${AMBER}" stroke-width="2.5"/>`,
    );
  if (kind === 'flower')
    return g(
      `${[0, 72, 144, 216, 288].map((d) => `<ellipse cx="0" cy="-12" rx="7" ry="11" transform="rotate(${d})" fill="#dbe6ff" stroke="${BLUE}" stroke-width="2"/>`).join('')}<circle r="6" fill="#ffd89a"/>`,
    );
  return g(
    `<path d="M-20 20v-20l20 -18l20 18v20z" fill="#ffe9cf" stroke="${AMBER}" stroke-width="2.5"/><rect x="-5" y="6" width="10" height="14" fill="#fff" stroke="${AMBER}" stroke-width="2"/>`,
  );
};
/**
 * THE CANVAS L cm long (null: not sewn yet) with its two friezes `[{ len, kind }, …]`; `long`: it drags on the floor.
 * Each frieze whole or cut at the seam (a red edge), its count written beside it. → svg
 */
export function canvasSvg(L, friezes, { long = false, sewing = false } = {}) {
  const { x, y, w, h } = CANVAS;
  let out = `<g class="am-canvas${sewing ? ' is-sewing' : ''}" data-am-canvas="${L ?? ''}">
    <rect class="am-roller" x="${x - 34}" y="${y - 10}" width="26" height="${h + 20}" rx="13"/><rect class="am-roller" x="${x + w + 8}" y="${y - 10}" width="26" height="${h + 20}" rx="13"/>`;
  if (L === null) {
    out += `<rect class="am-canvas__empty" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/><text class="am-canvas__hint" x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle">la toile n’est pas encore cousue</text></g>`;
    return out;
  }
  out += `<rect class="am-canvas__band" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
  if (long)
    out += `<path class="am-canvas__drag" d="M${x + w + 21} ${y + h + 8}q34 28 4 52q-30 22 22 30h-70q40 -8 18 -30q-20 -22 26 -52z"/><text class="am-canvas__note" x="${x + w - 30}" y="${y + h + 62}" text-anchor="end">trop longue : elle traîne par terre</text>`;
  const rows = [y + 40, y + 102];
  friezes.forEach((f, i) => {
    const { cells } = friezeOf(f.len, L);
    const cy = rows[i];
    const shown = cells.length > 60 ? [] : cells;
    out += `<g class="am-frieze" data-am-frieze="${f.len}">`;
    for (const c of shown) {
      if (c.cut === null) out += motifSvg(f.kind, c.x + c.w / 2, cy, c.w);
      else {
        const id = `amclip${i}`;
        out += `<clipPath id="${id}"><rect x="${c.x}" y="${y}" width="${Math.max(1, c.w * c.cut)}" height="${h}"/></clipPath><g clip-path="url(#${id})">${motifSvg(f.kind, c.x + c.w / 2, cy, c.w)}</g>`;
      }
    }
    if (!shown.length)
      out += `<path d="M${x + 6} ${cy}h${w - 12}" stroke="${i ? AMBER : BLUE}" stroke-width="10" stroke-dasharray="3 3" opacity="0.5"/>`;
    out += '</g>';
  });
  out += `<path class="am-seam" d="M${x + w - 2} ${y}v${h}"/>`;
  friezes.forEach((f, i) => {
    const { whole: k, rest } = friezeOf(f.len, L);
    const cy = rows[i];
    if (rest)
      out += `<path class="am-cutmark" d="M${x + w - 2} ${cy - 30}v60"/><text class="am-frieze__say is-no" x="${x + w + 46}" y="${cy + 6}">coupé</text>`;
    else out += `<text class="am-frieze__say is-ok" x="${x + w + 46}" y="${cy + 6}">${k} entiers</text>`;
  });
  return `${out}<text class="am-canvas__len" x="${x + w / 2}" y="${y - 14}" text-anchor="middle">toile de ${txtN(L)} cm</text></g>`;
}
/** The two shelves of prime cards and the rail, as boxes. */
export const SHELF = { L: [24, 300, 256, 120], R: [680, 300, 256, 120] };
export const RAIL = [300, 300, 360, 120];
/** Where card i of n stands on a shelf (closer when there are many), or on the rail. */
export const shelfAt = (side, i, n) => {
  const [x, y, w] = SHELF[side];
  return [x + w / 2 + (i - (n - 1) / 2) * Math.min(62, (w - 40) / Math.max(n, 1)), y + 74];
};
export const railAt = (i, n) => {
  const step = Math.min(50, (RAIL[2] - 40) / Math.max(n, 1));
  return [RAIL[0] + RAIL[2] / 2 + (i - (n - 1) / 2) * step, RAIL[1] + 74];
};
/** A PRIME CARD centred on (x, y): its number; `piece`: it answers the hand; `w`: its width. */
export const cardSvg = (x, y, p, { piece = '', cls = '', w = 48 } = {}) =>
  `<g class="am-card ${cls}"${piece ? ` data-am-piece="${piece}"` : ''}><rect x="${x - w / 2}" y="${y - 30}" width="${w}" height="60" rx="8"/><text x="${x}" y="${y + 9}" text-anchor="middle">${p}</text></g>`;
/** A shelf: its name above (« 30 », the product its cards make). */
export const shelfSvg = (side, name) => {
  const [x, y, w, h] = SHELF[side];
  return `<g class="am-shelf"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="am-shelf__name" x="${x + w / 2}" y="${y + 28}" text-anchor="middle">${name}</text></g>`;
};
/** The rail « longueur de la toile » with the product of its cards, and its lamps [{ text, on }]. */
export function railSvg(product, lamps = []) {
  const [x, y, w, h] = RAIL;
  let out = `<g class="am-rail" data-am-rail><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="am-rail__name" x="${x + w / 2}" y="${y + 28}" text-anchor="middle">longueur de la toile${product ? ` : ${txtN(product)} cm` : ''}</text>`;
  return `${out}${lampsSvg(x, y + h, w, lamps)}</g>`;
}
/** The lamps « contient 30 », « contient 50 » under a box (x, its bottom y, its width): lit when its number is inside. */
export const lampsSvg = (x, y, w, lamps) =>
  lamps
    .map((l, i) => {
      const lx = x + 20 + i * (w / 2);
      return `<g class="am-lamp${l.on ? ' is-on' : ''}" data-am-lamp="${i}"><circle cx="${lx + 12}" cy="${y + 24}" r="11"/><text x="${lx + 30}" y="${y + 30}">${l.text}</text></g>`;
    })
    .join('');
/** Goal 2: one drawer per prime, its cards stacked as its exponent says; the drawers' row and a drawer's box. */
export const DRAWER = { y: 300, w: 112, h: 120, gap: 12 };
export const drawerX = (i, n) => W / 2 + (i - (n - 1) / 2) * (DRAWER.w + DRAWER.gap);
export function drawersSvg(primes, exps, { cls = [] } = {}) {
  return primes
    .map((p, i) => {
      const cx = drawerX(i, primes.length);
      const e = exps[i];
      const x = cx - DRAWER.w / 2;
      let out = `<g class="am-drawer ${cls[i] ?? ''}" data-am-drawer="${p}"><rect x="${x}" y="${DRAWER.y}" width="${DRAWER.w}" height="${DRAWER.h}" rx="12"/>`;
      const k = Number.isInteger(e) ? Math.min(e, 6) : 0;
      for (let j = 0; j < k; j += 1)
        out += `<rect class="am-drawer__card" x="${x + 10 + j * 11}" y="${DRAWER.y + 12 + j * 4}" width="34" height="44" rx="6"/><text class="am-drawer__p" x="${x + 27 + j * 11}" y="${DRAWER.y + 41 + j * 4}" text-anchor="middle">${p}</text>`;
      out += `<text class="am-drawer__pow" x="${cx}" y="${DRAWER.y + DRAWER.h - 18}" text-anchor="middle">${Number.isInteger(e) ? `${p}<tspan dy="-10" font-size="16">${e}</tspan>` : `${p}<tspan dy="-10" font-size="16">?</tspan>`}</text>`;
      return `${out}</g>`;
    })
    .join('');
}

// ─────────────────────────────── place 3: les engrenages ───────────────────────────────

/** The wheels' axle line, the small wheel's centre x, the largest radius allowed. */
const GEARS = { y: 330, x0: 60, rmax: 200 };
/** The pitch (px of rim per tooth) that lets both wheels fit: the largest wheel at most `rmax`. PURE. */
const pitchOf = (na, nb) => Math.min(30, (2 * Math.PI * GEARS.rmax) / Math.max(na, nb));
/** A wheel's radius (to its pitch circle): N teeth of pitch p. PURE. */
const radiusOf = (n, p) => (n * p) / (2 * Math.PI);
/**
 * THE MESH after t teeth have passed (t ≥ 0, a real number): each wheel's angle in degrees (the small one clockwise, the
 * large one the other way), its whole turns, and whether the marks are face to face. PURE.
 */
export function meshAt(na, nb, t) {
  const ta = Math.floor(t / na + 1e-9);
  const tb = Math.floor(t / nb + 1e-9);
  const near = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  return {
    angA: (360 * t) / na,
    angB: (-360 * t) / nb,
    turnsA: ta,
    turnsB: tb,
    face: t > 0 && near(t / na) && near(t / nb),
  };
}
/** The centres of the two wheels (the small one at the left), meshed at their pitch circles. PURE. */
export function centresOf(na, nb) {
  const p = pitchOf(na, nb);
  const ra = radiusOf(na, p);
  const rb = radiusOf(nb, p);
  const xa = GEARS.x0 + ra + 20;
  return { p, ra, rb, A: [xa, GEARS.y], B: [xa + ra + rb, GEARS.y] };
}
/**
 * A WHEEL of n teeth at (cx, cy), pitch p, turned by `deg`; `phase`: its teeth's start (0: a tooth at angle 0 — the
 * small wheel's, toward the other; 0.5: a gap there — the large wheel's at 180°); its red mark at `markDeg`. → svg
 */
function wheelSvg(cx, cy, n, p, deg, { phase = 0, markDeg = 0, cls = '', id = '' } = {}) {
  const r = radiusOf(n, p);
  const depth = Math.min(10, p * 0.38);
  const ro = r + depth;
  const ri = r - depth;
  const pts = [];
  for (let k = 0; k < n; k += 1) {
    const c = ((k + phase) / n) * 2 * Math.PI;
    const half = Math.PI / n;
    for (const [a, rad] of [
      [c - half * 0.98, ri],
      [c - half * 0.45, ro],
      [c + half * 0.45, ro],
      [c + half * 0.98, ri],
    ])
      pts.push(`${(Math.cos(a) * rad).toFixed(1)},${(Math.sin(a) * rad).toFixed(1)}`);
  }
  const m = (markDeg * Math.PI) / 180;
  return `<g class="am-wheel ${cls}" ${id ? `data-am-wheel="${id}"` : ''} transform="translate(${cx} ${cy}) rotate(${deg.toFixed(3)})">
    <polygon points="${pts.join(' ')}"/>
    <circle class="am-wheel__hub" r="${Math.max(14, r * 0.22)}"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<path class="am-wheel__spoke" d="M0 0L${(Math.cos((a * Math.PI) / 180) * ri * 0.78).toFixed(1)} ${(Math.sin((a * Math.PI) / 180) * ri * 0.78).toFixed(1)}"/>`).join('')}
    <circle class="am-wheel__mark" cx="${(Math.cos(m) * (r - depth - 8)).toFixed(1)}" cy="${(Math.sin(m) * (r - depth - 8)).toFixed(1)}" r="${Math.min(9, p * 0.3).toFixed(1)}"/>
  </g>`;
}
/**
 * The large wheel's teeth start where a GAP faces the small wheel (at 180°, its mark's place): its teeth's centres are
 * at 180° + (k + ½) × 360° / n, so `phase` is n / 2 + ½, modulo 1. PURE.
 */
const phaseOf = (n) => (n / 2 + 0.5) % 1;
/** The two meshed wheels after t teeth (`na` the small one at the left); `crank`: its handle drawn on the small wheel. */
export function gearsSvg(na, nb, t, { crank = false, live = false, flash = false } = {}) {
  const { p, ra, A, B } = centresOf(na, nb);
  const m = meshAt(na, nb, t);
  const crankR = ra * 0.62;
  const a = (m.angA * Math.PI) / 180;
  const hx = A[0] + Math.cos(a + Math.PI / 2) * crankR;
  const hy = A[1] + Math.sin(a + Math.PI / 2) * crankR;
  return `<g class="am-gears${m.face ? ' is-face' : ''}${flash ? ' is-flash' : ''}" data-am-gears="${na}-${nb}">
    ${wheelSvg(...A, na, p, m.angA, { id: 'a', cls: 'is-small' })}
    ${wheelSvg(...B, nb, p, m.angB, { phase: phaseOf(nb), markDeg: 180, id: 'b', cls: 'is-large' })}
    <text class="am-wheel__n" x="${A[0]}" y="${A[1] + 6}" text-anchor="middle">${na}</text>
    <text class="am-wheel__n" x="${B[0]}" y="${B[1] + 6}" text-anchor="middle">${nb}</text>
    ${
      crank
        ? `<g class="am-crank${live ? ' is-live' : ''}" data-am-handle="crank"><path d="M${A[0]} ${A[1]}L${hx.toFixed(1)} ${hy.toFixed(1)}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle class="am-crank__grip" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="17"/><circle class="am-zone" cx="${A[0]}" cy="${A[1]}" r="${(ra + 30).toFixed(1)}"/></g>`
        : ''
    }
  </g>`;
}
/** The counters (right of the wheels): teeth passed, each wheel's turns, and under each the teeth at each full turn. */
const COUNT = { x: 690, y: 96, w: 250 };
export function countersSvg(na, nb, t, { names = ['petite roue', 'grande roue'], show = true } = {}) {
  const m = meshAt(na, nb, t);
  const row = (y, label, value, cls = '') =>
    `<text class="am-count__label" x="${COUNT.x + 16}" y="${y}">${label}</text><text class="am-count__v ${cls}" x="${COUNT.x + COUNT.w - 16}" y="${y}" text-anchor="end">${value}</text>`;
  const list = (n, k) =>
    Array.from({ length: Math.min(k, 6) }, (_, i) => txtN((i + 1) * n)).join(' · ') + (k > 6 ? ' …' : '');
  return `<g class="am-count" data-am-count="${Math.floor(t + 1e-9)}"><rect x="${COUNT.x}" y="${COUNT.y}" width="${COUNT.w}" height="300" rx="14"/>
    ${row(COUNT.y + 36, 'dents passées', show ? txtN(Math.floor(t + 1e-9)) : '?', 'is-big')}
    ${row(COUNT.y + 92, `tours, ${names[0]}`, show ? m.turnsA : '?')}
    <text class="am-count__list" x="${COUNT.x + 16}" y="${COUNT.y + 122}">${show ? list(na, m.turnsA) : ''}</text>
    ${row(COUNT.y + 182, `tours, ${names[1]}`, show ? m.turnsB : '?')}
    <text class="am-count__list" x="${COUNT.x + 16}" y="${COUNT.y + 212}">${show ? list(nb, m.turnsB) : ''}</text>
    ${m.face ? `<text class="am-count__face" x="${COUNT.x + COUNT.w / 2}" y="${COUNT.y + 272}" text-anchor="middle">repères face à face</text>` : ''}
  </g>`;
}
/** A turntable with its automaton (place 3, VARIER: the dancer, the flute player), turned by `deg`. */
export function turntableSvg(cx, cy, r, deg, name, color) {
  return `<g class="am-table"><ellipse cx="${cx}" cy="${cy + 10}" rx="${r}" ry="${r * 0.32}" fill="#efe9fb" stroke="${color}" stroke-width="3"/>
    <g transform="translate(${cx} ${cy}) rotate(${deg.toFixed(2)})"><circle r="${r * 0.6}" fill="none" stroke="#d6dcf0" stroke-width="2"/><circle cx="${r * 0.6}" cy="0" r="8" fill="${color}"/></g>
    <rect x="${cx - 16}" y="${cy - 70}" width="32" height="62" rx="10" fill="#fff" stroke="${color}" stroke-width="3"/><circle cx="${cx}" cy="${cy - 86}" r="15" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <text class="am-table__name" x="${cx}" y="${cy + r * 0.32 + 36}" text-anchor="middle">${name}</text></g>`;
}
/** The room's clock: hours, minutes and seconds written big. */
export const clockSvg = (x, y, h, m, s) =>
  `<g class="am-clock" data-am-clock="${h}:${m}:${s}"><rect x="${x}" y="${y}" width="230" height="74" rx="14"/><text x="${x + 115}" y="${y + 50}" text-anchor="middle">${h} h ${String(m).padStart(2, '0')} min ${String(s).padStart(2, '0')} s</text></g>`;
/** h, m, s after `secs` seconds from h0:00:00. PURE. */
export const clockAfter = (h0, secs) => {
  const t = h0 * 3600 + secs;
  return [Math.floor(t / 3600) % 24, Math.floor((t % 3600) / 60), t % 60];
};

/**
 * A NOTE CARD (place 3, « se retrouver ou partager ? »): a situation in a few lines, centred on (x, y), w wide; `piece`:
 * it answers the hand.
 */
export const noteSvg = (x, y, w, lines, { piece = '', cls = '' } = {}) => {
  const h = 26 + lines.length * 22;
  return `<g class="am-note ${cls}"${piece ? ` data-am-piece="${piece}"` : ''}><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="12"/>${lines
    .map((l, i) => `<text x="${x}" y="${y - h / 2 + 30 + i * 22}" text-anchor="middle">${l}</text>`)
    .join('')}</g>`;
};
/** A HOOK on the wall with its label, where a note card is hung (`on`: a card hangs there). */
export const hookSvg = (x, y, w, label, { on = false, id = '' } = {}) =>
  `<g class="am-hook${on ? ' is-on' : ''}" data-am-hook="${id}"><rect x="${x - w / 2}" y="${y - 70}" width="${w}" height="140" rx="14"/><circle cx="${x}" cy="${y - 52}" r="7"/><text class="am-hook__name" x="${x}" y="${y + 92}" text-anchor="middle">${label}</text></g>`;

// ─────────────────────────────── place 4: le calendrier ───────────────────────────────

/** The calendar: its box, a cell's size, 7 columns, 5 rows a page (35 days). */
export const CAL = { x: 40, y: 110, cw: 66, ch: 62, rows: 5 };
export const PAGE = 7 * CAL.rows;
/** The page that shows day d (from 0). */
export const pageOf = (d) => Math.floor((d - 1) / PAGE);
/** The centre of day d on its page. */
export const dayAt = (d) => {
  const i = (d - 1) % PAGE;
  return [CAL.x + (i % 7) * CAL.cw + CAL.cw / 2, CAL.y + 34 + Math.floor(i / 7) * CAL.ch + CAL.ch / 2];
};
/** Does an automaton of this cycle play on day d (it played on day 1)? PURE. */
export const playsOn = (d, cycle) => d >= 1 && (d - 1) % cycle === 0;
/** The first day after day 1 when every cycle plays again: 1 + their smallest common multiple. PURE. */
export const dayTogether = (cycles) => 1 + lcmOf(cycles);
/** Its play days in [from, to]. PURE. */
export const playDays = (cycle, from, to) => {
  const out = [];
  for (let d = 1; d <= to; d += cycle) if (d >= from) out.push(d);
  return out;
};
const WEEK = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
/**
 * THE CALENDAR page `page`: each automaton's pegs [{ color, days }], HIS day `mine` (a blue ring), a day refused `bad`,
 * days `lit` (all play). → svg
 */
export function calendarSvg(page, pegs = [], { mine = null, bad = null, lit = [], live = false } = {}) {
  const { x, y, cw, ch, rows } = CAL;
  const first = page * PAGE + 1;
  let out = `<g class="am-cal${live ? ' is-live' : ''}" data-am-cal="${page}"><rect class="am-cal__wall" x="${x - 14}" y="${y - 52}" width="${7 * cw + 28}" height="${rows * ch + 100}" rx="14"/>
    <text class="am-cal__title" x="${x + (7 * cw) / 2}" y="${y - 20}" text-anchor="middle">jours ${first} à ${first + PAGE - 1}</text>`;
  WEEK.forEach((d, i) => {
    out += `<text class="am-cal__wd" x="${x + i * cw + cw / 2}" y="${y + 22}" text-anchor="middle">${d}</text>`;
  });
  for (let d = first; d < first + PAGE; d += 1) {
    const [cx, cy] = dayAt(d);
    const cls = `${lit.includes(d) ? ' is-lit' : ''}${d === mine ? ' is-mine' : ''}${d === bad ? ' is-bad' : ''}`;
    out += `<g class="am-day${cls}" data-am-day="${d}"><rect x="${cx - cw / 2 + 3}" y="${cy - ch / 2 + 3}" width="${cw - 6}" height="${ch - 6}" rx="8"/><text class="am-day__n" x="${cx - cw / 2 + 10}" y="${cy - ch / 2 + 22}">${d}</text>`;
    const here = pegs.filter((p) => p.days.includes(d));
    here.forEach((p, k) => {
      out += `<circle class="am-peg" data-am-peg="${p.id}" cx="${cx - 14 + k * 15}" cy="${cy + 14}" r="6.5" fill="${p.color}"/>`;
    });
    out += '</g>';
  }
  return `${out}</g>`;
}
/** An automaton on its stand (right of the calendar): its name, its peg colour, what it does. */
export function standSvg(x, y, name, color, line, { on = false } = {}) {
  return `<g class="am-stand${on ? ' is-on' : ''}" data-am-stand="${name}"><rect x="${x}" y="${y}" width="330" height="92" rx="14"/>
    <circle cx="${x + 40}" cy="${y + 46}" r="24" fill="#fff" stroke="${color}" stroke-width="4"/><circle cx="${x + 40}" cy="${y + 46}" r="9" fill="${color}"/>
    <text class="am-stand__name" x="${x + 78}" y="${y + 38}">${name}</text><text class="am-stand__line" x="${x + 78}" y="${y + 66}">${line}</text></g>`;
}
