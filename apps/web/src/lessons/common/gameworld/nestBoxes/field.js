/**
 * « L’atelier des nichoirs » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the technology workshop of the collège; dark ink and the brand blue for Zéro, the people and
 * what he handles. One viewBox for every place: W × H (kit2d's scene box). A length on screen is TO SCALE: the two
 * battens of the saw share one ruler, the panel's two sides one unit.
 *   la scie       two battens under one ruler, a stop that sets the length of a piece, the saw's cuts and the offcut;
 *   les sachets   a tray of screws, a tray of hooks, a row of bags the pieces travel to, a round at a time;
 *   les cartons   two cartons whose labels are rows of prime cards, the tray « commun », stacks and their level lines;
 *   le panneau    a plywood panel cut into the biggest squares, again and again: Euclid's divisions.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** The greatest common divisor (Euclid's own way). */
export const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** Is this what he typed a whole number he may give here (`min`: the smallest one that makes sense)? */
export const whole = (v, min = 1) => Number.isInteger(v) && v >= min;
/** The divisors of n, increasing. */
export const divisorsOf = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
/** The common divisors of a and b, increasing. */
export const commonDivisors = (a, b) => divisorsOf(Math.min(a, b)).filter((d) => a % d === 0 && b % d === 0);
/** The prime factors of n, smallest first, with repeats (126 → [2, 3, 3, 7]). */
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
/** n as [{ p, e }], primes increasing (504 → 2³, 3², 7). */
export function powersOf(n) {
  const out = [];
  for (const p of primeFactors(n)) {
    const last = out.at(-1);
    if (last?.p === p) last.e += 1;
    else out.push({ p, e: 1 });
  }
  return out;
}
/** The common part of two decompositions: each common prime with its SMALLER exponent. */
export const commonPowers = (xs, ys) =>
  xs
    .filter((x) => ys.some((y) => y.p === x.p))
    .map((x) => ({ p: x.p, e: Math.min(x.e, ys.find((y) => y.p === x.p).e) }));
/** The pairs of equal cards of two rows of primes, in the order the left row meets them: [[i, j], …]. A null is the
 *  place of a card already paired: it pairs with nothing. */
export function pairsOf(left, right) {
  const used = new Set();
  const out = [];
  left.forEach((p, i) => {
    if (p === null) return;
    const j = right.findIndex((q, k) => q === p && !used.has(k));
    if (j >= 0) {
      used.add(j);
      out.push([i, j]);
    }
  });
  return out;
}
/** Euclid's divisions of a by b, down to the remainder 0: [{ a, b, q, r }]. */
export function euclid(a, b) {
  const out = [];
  let [x, y] = [a, b];
  while (y) {
    out.push({ a: x, b: y, q: Math.floor(x / y), r: x % y });
    [x, y] = [y, x % y];
  }
  return out;
}
/** n as KaTeX writes it (1078 → `1\,078`). */
export const texN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
/** n as a sentence writes it (1078 → « 1 078 », a narrow no-break space). */
export const txtN = (n) => fr(n);
/** A product of numbers in KaTeX: [2, 3, 3] → `2 \times 3 \times 3`. */
export const productTex = (xs) => xs.map(texN).join(' \\times ');
/** Grouped factors in KaTeX: `2^{2} \times 3^{2}` (an exponent 1 is not written). */
export const powTex = (fs) =>
  fs.length ? fs.map(({ p, e }) => (e === 1 ? texN(p) : `${texN(p)}^{${e}}`)).join(' \\times ') : '1';
/** A division line in KaTeX: `72 = 1 \times 42 + 30`. */
export const lineTex = ({ a, b, q, r }) => `${texN(a)} = ${texN(q)} \\times ${texN(b)} + ${texN(r)}`;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro on foot, feet on (x, y), 150 px at scale 1: a workshop apron, a pencil behind his ear. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-nx-zero><g class="nx-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M52 22l10 -14" stroke="#e8b44a" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 62h32v32q-16 8 -32 0z" fill="#c9d6f5" stroke="${INK}" stroke-width="2.5"/>
      <rect x="24" y="68" width="12" height="9" rx="2" fill="${BLUE}"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-nx-person="${name}"><g transform="scale(${s})">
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
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="nx-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same sweater in every place. */
const LOOK = {
  'M. Brunet': { top: '#c9d6f5', hair: '#8a8f9c' },
  Zoé: { top: '#f6c6a8', hair: '#3a2418' },
  Jules: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Maël: { top: '#f3df9c', hair: '#8a5a2b' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** The technology workshop: a pale wall, a pegboard of tools, the floor; `bench`: a work table [x, y, w, h]. */
export const workshopSvg = (bench = [40, 140, 880, 430]) => `<rect width="${W}" height="${H}" fill="#f4f1ea"/>
  <rect width="${W}" height="600" fill="#f1f4f9"/>
  <path d="M0 600h${W}" stroke="#e1ddd2" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5, 6]
    .map((i) => `<path d="M${i * 160 - 40} ${H}l90 -112" stroke="#ebe5d6" stroke-width="2"/>`)
    .join('')}
  <rect x="${bench[0]}" y="${bench[1]}" width="${bench[2]}" height="${bench[3]}" rx="14" fill="#f7efdf"/>
  <rect x="${bench[0] + 10}" y="${bench[1] + bench[3] - 6}" width="${bench[2] - 20}" height="10" rx="4" fill="#e9dcc2"/>`;

// ─────────────────────────────── place 1: la scie ───────────────────────────────

/** The saw's ruler: x of 0 cm, pixels per cm, the y of its marks; the two battens' tops; their thickness. */
export const SAW = { x0: 70, cm: 10.6, ruler: 168, a: 218, b: 336, h: 46 };
/** The x of a length on the ruler. */
export const sawX = (cm) => SAW.x0 + cm * SAW.cm;
/** The whole centimetre a pointer's x is on, between 1 and `max`. */
export const sawCm = (x, max) => Math.max(1, Math.min(max, Math.round((x - SAW.x0) / SAW.cm)));
/** What a batten of `len` cm became once sawn at `cut` cm: « 4 morceaux de 8 cm », and the offcut in cm (0: none). PURE. */
export const sawn = (len, cut) => {
  const k = Math.floor(len / cut);
  const rest = len - k * cut;
  return {
    pieces: `${k} morceau${k > 1 ? 'x' : ''} de ${cut} cm`,
    rest,
    off: rest ? `chute : ${rest} cm` : 'sans chute',
  };
};
/** The board « Longueurs sans chute »: its box, and where its k-th hook of n stands. */
export const BOARD = { x: 300, y: 446, w: 360, h: 120 };
export const hookAt = (k, n) => [BOARD.x + BOARD.w / 2 + (k - (n - 1) / 2) * 52, BOARD.y + 74];

/** The ruler in cm along the saw, up to `max` cm: a mark each cm, a number each 5. */
export function rulerSvg(max) {
  let out = `<g class="nx-ruler"><rect x="${SAW.x0 - 14}" y="${SAW.ruler - 28}" width="${max * SAW.cm + 28}" height="34" rx="6"/>`;
  for (let c = 0; c <= max; c += 1) {
    const x = sawX(c);
    out += `<path d="M${x} ${SAW.ruler}v${c % 5 ? -7 : -14}"/>`;
    if (c % 10 === 0 || c === max) out += `<text x="${x}" y="${SAW.ruler - 16}" text-anchor="middle">${c}</text>`;
  }
  return `${out}<text class="nx-ruler__unit" x="${sawX(max) + 22}" y="${SAW.ruler - 8}">cm</text></g>`;
}
/**
 * A BATTEN of `len` cm whose top is at `y`; `cut`: the length of a piece once sawn (null: whole). The pieces alternate
 * in shade, the offcut (what is left) is red and blinks; above it, at the right of the stop, what it became: its number
 * of pieces and its offcut in cm (one line per batten, whatever the cut). → svg
 */
export function battenSvg(len, y, cut = null, name = '') {
  const w = len * SAW.cm;
  let out = `<g class="nx-batten" data-nx-batten="${len}"${cut ? ` data-nx-cut="${cut}"` : ''}>`;
  if (!cut) out += `<rect class="nx-wood" x="${SAW.x0}" y="${y}" width="${w}" height="${SAW.h}" rx="4"/>`;
  else {
    const k = Math.floor(len / cut);
    for (let i = 0; i < k; i += 1)
      out += `<rect class="nx-wood${i % 2 ? ' is-alt' : ''}" x="${sawX(i * cut) + 1.5}" y="${y}" width="${cut * SAW.cm - 3}" height="${SAW.h}" rx="3"/>`;
    const rest = len - k * cut;
    if (rest)
      out += `<rect class="nx-offcut" x="${sawX(k * cut) + 1.5}" y="${y}" width="${rest * SAW.cm - 1.5}" height="${SAW.h}" rx="3"/>`;
    const { pieces, off } = sawn(len, cut);
    out += `<text class="nx-batten__sawn" data-nx-sawn x="${sawX(cut) + 12}" y="${y - 12}">${pieces} · <tspan class="${rest ? 'is-off' : 'is-none'}">${off}</tspan></text>`;
  }
  out += `<text class="nx-batten__len" x="${SAW.x0 + w + 12}" y="${y + SAW.h / 2 + 7}">${name || `${len} cm`}</text>`;
  return `${out}</g>`;
}
/** The STOP on the ruler at `cm`, its line down through both battens; `live`: it answers the hand. */
export const stopSvg = (cm, live) => {
  const x = sawX(cm);
  return `<g class="nx-stop${live ? ' is-live' : ''}"><path class="nx-stop__line" d="M${x} ${SAW.ruler}V${SAW.b + SAW.h + 10}"/>
    <g data-nx-handle="stop"><rect class="nx-stop__zone" x="${x - 30}" y="${SAW.ruler - 66}" width="60" height="72"/><path class="nx-stop__knob" d="M${x - 20} ${SAW.ruler - 62}h40v26l-20 20l-20 -20z"/><text x="${x}" y="${SAW.ruler - 42}" text-anchor="middle">${cm}</text></g></g>`;
};
/** The lengths that worked for ONE batten, as chips under it. */
export const marksSvg = (list, y) =>
  list
    .map(
      (c, i) =>
        `<g class="nx-mark"><rect x="${SAW.x0 + i * 52}" y="${y}" width="46" height="24" rx="12"/><text x="${SAW.x0 + i * 52 + 23}" y="${y + 17}" text-anchor="middle">${c}</text></g>`,
    )
    .join('');
/** The board « Longueurs sans chute »: `n` hooks, the lengths pinned so far (sorted) on the first ones. */
export function boardSvg(pinned, n) {
  let out = `<g class="nx-board"><rect x="${BOARD.x}" y="${BOARD.y}" width="${BOARD.w}" height="${BOARD.h}" rx="12"/><text class="nx-board__title" x="${BOARD.x + BOARD.w / 2}" y="${BOARD.y + 28}" text-anchor="middle">Longueurs sans chute</text>`;
  const list = [...pinned].sort((x, y) => x - y);
  for (let k = 0; k < Math.max(n, list.length); k += 1) {
    const [x, y] = hookAt(k, Math.max(n, list.length));
    out += `<circle class="nx-board__hook" cx="${x}" cy="${y - 22}" r="4"/>`;
    if (k < list.length)
      out += `<g class="nx-tag" data-nx-pinned="${list[k]}"><rect x="${x - 22}" y="${y - 16}" width="44" height="30" rx="6"/><text x="${x}" y="${y + 5}" text-anchor="middle">${list[k]}</text></g>`;
    else out += `<rect class="nx-board__empty" x="${x - 22}" y="${y - 16}" width="44" height="30" rx="6"/>`;
  }
  return `${out}</g>`;
}

// ─────────────────────────────── place 2: les sachets ───────────────────────────────

/** The two trays (screws above, hooks under) and the table where the bags stand. */
export const TRAY = { x: 56, w: 250, screws: 140, hooks: 345, h: 195 };
/** The bags' area; `max` is a bag's largest cell, `ratio` a row's height over a cell's width. */
export const BAGS = { x: 336, y: 140, w: 584, h: 400, max: 190, ratio: 1.08 };
/** The best grid for k things in a w × h box, each about as tall as `ratio` × its width: { cols, rows, size }. PURE. */
export function fitGrid(k, w, h, max = 40, ratio = 1) {
  let best = { cols: 1, rows: Math.max(k, 1), size: 0 };
  for (let cols = 1; cols <= Math.max(1, k); cols += 1) {
    const rows = Math.ceil(k / cols);
    const size = Math.min(max, w / cols, h / (rows * ratio));
    if (size > best.size) best = { cols, rows, size };
  }
  return best;
}
/** k things in a grid centred in the box (x, y, w, h): their centres and size. PURE. */
export function gridIn(k, x, y, w, h, max = 40, ratio = 1) {
  const g = fitGrid(k, w, h, max, ratio);
  const gw = g.cols * g.size;
  const gh = g.rows * g.size * ratio;
  return Array.from({ length: k }, (_, i) => [
    x + (w - gw) / 2 + (i % g.cols) * g.size + g.size / 2,
    y + (h - gh) / 2 + Math.floor(i / g.cols) * g.size * ratio + (g.size * ratio) / 2,
    g.size,
  ]);
}
/** A SCREW drawn at (x, y), `s` px tall. */
const screwSvg = (x, y, s, cls = '') =>
  `<g class="nx-screw ${cls}"><rect x="${x - s * 0.32}" y="${y - s * 0.46}" width="${s * 0.64}" height="${s * 0.2}" rx="${s * 0.08}"/><path d="M${x} ${y - s * 0.26}V${y + s * 0.44}"/></g>`;
/** A HOOK drawn at (x, y), `s` px tall. */
const hookSvg = (x, y, s, cls = '') =>
  `<g class="nx-hook ${cls}"><path d="M${x} ${y - s * 0.44}V${y + s * 0.12}a${s * 0.2} ${s * 0.2} 0 1 1 ${-s * 0.4} 0"/><circle cx="${x}" cy="${y - s * 0.44}" r="${s * 0.09}"/></g>`;
/** Where the pieces of a tray holding `total` at the start stand (`y`: its top): [[x, y, size], …]. The grid is laid on
 *  the delivery's total, so a piece that leaves moves no other one. PURE. */
export const trayCells = (total, y) => gridIn(total, TRAY.x + 12, y + 34, TRAY.w - 24, TRAY.h - 46, 30, 1.1);
/**
 * What a tray's label says: what is in it NOW — « 18 crochets », and « Reste : 3 crochets » once a deal left them. PURE.
 */
export const trayLabel = (kind, n, left = false) => {
  const word = kind === 'vis' ? 'vis' : `crochet${n > 1 ? 's' : ''}`;
  return `${left && n ? 'Reste : ' : ''}${n} ${word}`;
};
/** A tray with `n` of its `total` pieces left (`kind` 'vis' or 'crochets'), its top at `y`; `left`: they are left over. */
export function traySvg(kind, n, y, { left = false, total = n } = {}) {
  const draw = kind === 'vis' ? screwSvg : hookSvg;
  return `<g class="nx-tray${left && n ? ' is-left' : ''}" data-nx-tray="${kind}" data-nx-count="${n}"><rect x="${TRAY.x}" y="${y}" width="${TRAY.w}" height="${TRAY.h}" rx="14"/><text class="nx-tray__name" x="${TRAY.x + 14}" y="${y + 24}">${trayLabel(kind, n, left)}</text>${trayCells(
    total,
    y,
  )
    .slice(0, n)
    .map(([x, py, s]) => draw(x, py, s * 0.9, left ? 'is-left' : ''))
    .join('')}</g>`;
}
/**
 * The row of `n` bags that will each hold `per` = [screws, hooks]: per bag its centre, its size and the cell of each of
 * its pieces (the screws first). Laid on what a bag holds at the END, so a piece that lands moves no other one. PURE.
 */
export const bagsAt = (n, per = [0, 0]) =>
  gridIn(n, BAGS.x, BAGS.y, BAGS.w, BAGS.h, BAGS.max, BAGS.ratio).map(([x, y, s]) => {
    const bw = s * 0.86;
    const bh = s * 0.9;
    return { x, y, bw, bh, cells: gridIn(per[0] + per[1], x - bw / 2 + 6, y - bh / 2 + 16, bw - 12, bh - 26, 30, 1.1) };
  });
/** The row of `n` bags, each holding `held[i]` = [screws, hooks] of the `per` it will hold. → svg */
export function bagsSvg(n, held = [], { lit = false, per = [0, 0] } = {}) {
  return `<g class="nx-bags" data-nx-bags="${n}">${bagsAt(n, per)
    .map(({ x, y, bw, bh, cells }, i) => {
      const [v, c] = held[i] ?? [0, 0];
      const inner =
        cells
          .slice(0, v)
          .map(([ix, iy, is]) => screwSvg(ix, iy, is * 0.9))
          .join('') +
        cells
          .slice(per[0], per[0] + c)
          .map(([ix, iy, is]) => hookSvg(ix, iy, is * 0.9))
          .join('');
      const count =
        v + c
          ? `<text class="nx-bag__count" x="${x}" y="${y + bh / 2 + 16}" text-anchor="middle">${v} + ${c}</text>`
          : '';
      return `<g class="nx-bag${lit ? ' is-lit' : ''}"><path d="M${x - bw / 2} ${y - bh / 2 + 8}h${bw}l-6 ${bh - 8}h${-bw + 12}z"/><path class="nx-bag__zip" d="M${x - bw / 2} ${y - bh / 2 + 8}h${bw}"/>${inner}${count}</g>`;
    })
    .join('')}</g>`;
}
/**
 * THE WAVES of a deal into `k` bags of `per` = [screws, hooks]: a full round (one piece for each bag) travels at a time,
 * the screws first; a long deal sends several rounds together, so it never takes more than about `most` waves.
 * → [{ kind: 'v' | 'c', round, n }]: `n` rounds from the round `round`. PURE.
 */
export function wavesOf(per, most = 10) {
  const step = Math.max(1, Math.ceil((per[0] + per[1]) / most));
  const out = [];
  ['v', 'c'].forEach((kind, m) => {
    for (let round = 0; round < per[m]; round += step) out.push({ kind, round, n: Math.min(step, per[m] - round) });
  });
  return out;
}
/**
 * The road of each piece of a wave among `k` bags: from its cell in the tray (the last pieces leave first: what stays is
 * at the top) to its cell in its bag. `st`: the delivery { v, c }. → [{ kind, from, to }], points [x, y, size]. PURE.
 */
export function roadsOf({ kind, round, n }, k, per, st) {
  const total = kind === 'v' ? st.v : st.c;
  const tray = trayCells(total, kind === 'v' ? TRAY.screws : TRAY.hooks);
  const bags = bagsAt(k, per);
  const out = [];
  for (let r = round; r < round + n; r += 1)
    for (let i = 0; i < k; i += 1)
      out.push({ kind, from: tray[total - 1 - (r * k + i)], to: bags[i].cells[(kind === 'v' ? 0 : per[0]) + r] });
  return out;
}
/** Pieces on their road, seen travelling for `ms` (`back`: from the bags to the trays). → svg */
export const flightsSvg = (roads, ms, back = false) =>
  roads
    .map(({ kind, from, to }) => {
      const [a, b] = back ? [to, from] : [from, to];
      const px = (v) => `${Math.round(v * 10) / 10}px`;
      return `<g class="nx-fly" style="--nx-ax:${px(a[0])};--nx-ay:${px(a[1])};--nx-bx:${px(b[0])};--nx-by:${px(b[1])};--nx-k:${Math.round((b[2] / a[2]) * 100) / 100};animation-duration:${ms}ms">${(kind === 'v' ? screwSvg : hookSvg)(0, 0, a[2] * 0.9)}</g>`;
    })
    .join('');

// ─────────────────────────────── place 3: les cartons ───────────────────────────────

/** The two cartons (their boxes) and the tray « commun » between them. */
export const CARTON = { L: [40, 120, 360, 250], R: [560, 120, 360, 250] };
export const COMMON = [300, 420, 360, 130];
/** Where card i of a row of n stands on a carton's label (its centre). */
export const cardAt = (side, i, n) => {
  const [x, y, w] = CARTON[side];
  const step = Math.min(72, (w - 40) / Math.max(n, 1));
  return [x + w / 2 + (i - (n - 1) / 2) * step, y + 172];
};
/** Where the k-th card of the common tray stands. */
export const commonAt = (k, n) => [COMMON[0] + COMMON[2] / 2 + (k - (n - 1) / 2) * 66, COMMON[1] + 80];
/** A PRIME CARD centred on (x, y): its number; `piece`: it answers the hand. */
export const cardSvg = (x, y, p, { piece = '', cls = '' } = {}) =>
  `<g class="nx-card ${cls}"${piece ? ` data-nx-piece="${piece}"` : ''}><rect x="${x - 26}" y="${y - 32}" width="52" height="64" rx="8"/><text x="${x}" y="${y + 10}" text-anchor="middle">${p}</text></g>`;
/** A CARTON with its label: its count written on the side (`name` above). */
export const cartonSvg = (side, name, count) => {
  const [x, y, w, h] = CARTON[side];
  return `<g class="nx-carton" data-nx-carton="${side}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/><path class="nx-carton__flap" d="M${x} ${y + 26}H${x + w}M${x + w / 2} ${y}v26"/><rect class="nx-carton__label" x="${x + 16}" y="${y + 46}" width="${w - 32}" height="${h - 62}" rx="8"/><text class="nx-carton__name" x="${x + w / 2}" y="${y + 84}" text-anchor="middle">${name}${count ? ` : ${count}` : ''}</text></g>`;
};
/** The tray « commun ». */
export const commonSvg = (title = 'commun') =>
  `<g class="nx-common"><rect x="${COMMON[0]}" y="${COMMON[1]}" width="${COMMON[2]}" height="${COMMON[3]}" rx="14"/><text x="${COMMON[0] + COMMON[2] / 2}" y="${COMMON[1] + 28}" text-anchor="middle">${title}</text></g>`;

/** Goal 2: the stacks of one prime side by side. Column i of n: its centre; a card's height; the floor of the stacks. */
export const STACK = { floor: 500, card: 56, top: 3 };
export const stackX = (i, n) => 480 + (i - (n - 1) / 2) * 205;
/** The y of a level line at height h (cards). */
export const levelY = (h) => STACK.floor - h * STACK.card;
/** The height nearest a pointer's y, between 0 and `max`. */
export const levelAt = (y, max) => Math.max(0, Math.min(max, Math.round((STACK.floor - y) / STACK.card)));
/**
 * The two stacks of prime p (left: e1 cards, right: e2), column i of n, and its level line at `level` (null: not set);
 * `names`: what stands under each stack (the two numbers); `cls`: 'is-ok' | 'is-no'. → svg
 */
export function stacksSvg(p, e1, e2, i, n, level, { cls = '', live = false, names = ['', ''] } = {}) {
  const cx = stackX(i, n);
  const card = (x, k) =>
    `<g class="nx-card is-small"><rect x="${x - 24}" y="${levelY(k + 1) + 2}" width="48" height="${STACK.card - 4}" rx="6"/><text x="${x}" y="${levelY(k + 1) + STACK.card / 2 + 8}" text-anchor="middle">${p}</text></g>`;
  let out = `<g class="nx-stacks" data-nx-stacks="${p}"><path class="nx-stacks__floor" d="M${cx - 80} ${STACK.floor}h160"/>`;
  for (let k = 0; k < e1; k += 1) out += card(cx - 34, k);
  for (let k = 0; k < e2; k += 1) out += card(cx + 34, k);
  if (!e1)
    out += `<text class="nx-stacks__none" x="${cx - 34}" y="${STACK.floor - 14}" text-anchor="middle">aucun</text>`;
  if (!e2)
    out += `<text class="nx-stacks__none" x="${cx + 34}" y="${STACK.floor - 14}" text-anchor="middle">aucun</text>`;
  const max = Math.max(e1, e2, 1);
  const h = level ?? null;
  out += `<g class="nx-level ${cls}${live ? ' is-live' : ''}" data-nx-handle="lvl-${p}"><rect class="nx-level__zone" x="${cx - 84}" y="${levelY(max) - 26}" width="168" height="${max * STACK.card + 44}"/>`;
  if (h !== null)
    out += `<path class="nx-level__line" d="M${cx - 76} ${levelY(h)}h152"/><rect class="nx-level__knob" x="${cx + 64}" y="${levelY(h) - 14}" width="34" height="28" rx="9"/><text class="nx-level__h" x="${cx + 81}" y="${levelY(h) + 6}" text-anchor="middle">${h}</text>`;
  else
    out += `<path class="nx-level__line is-unset" d="M${cx - 76} ${levelY(0)}h152"/><rect class="nx-level__knob" x="${cx + 64}" y="${levelY(0) - 14}" width="34" height="28" rx="9"/><text class="nx-level__h" x="${cx + 81}" y="${levelY(0) + 6}" text-anchor="middle">⇕</text>`;
  out += `</g><text class="nx-stacks__name" x="${cx - 34}" y="${STACK.floor + 18}" text-anchor="middle">${names[0]}</text><text class="nx-stacks__name" x="${cx + 34}" y="${STACK.floor + 18}" text-anchor="middle">${names[1]}</text>`;
  return `${out}<text class="nx-stacks__p" x="${cx}" y="${STACK.floor + 44}" text-anchor="middle">facteur ${p}</text></g>`;
}

/**
 * « J’ai fini » on the stacks: every column judged, a line he never touched standing at height 0, where it is drawn. Each
 * stack { p, e1, e2, level } comes back with its level and its verdict `cls`: 'is-ok' when both stacks reach the line and
 * no more. PURE.
 */
export const judgeLevels = (stacks) =>
  stacks.map((t) => {
    const level = t.level ?? 0;
    return { ...t, level, cls: level === Math.min(t.e1, t.e2) ? 'is-ok' : 'is-no' };
  });

// ─────────────────────────────── place 4: le panneau ───────────────────────────────

/** The panel's corner and the room it may take; the template's corner (bottom left); the sheet's column. */
export const PANEL = { x: 50, y: 118, w: 540, h: 260 };
export const TEMPLATE = { x: 60, y: 690 };
/** The pixels per cm of an a × b panel: the panel and its template fit their room. */
export const panelScale = (a, b) => Math.min(PANEL.w / a, PANEL.h / b);
/**
 * THE CUTS of an a × b panel (a ⩾ b): every square of Euclid's tiling, in the order the saw takes them — { x, y, s } in
 * cm from the panel's top-left corner, its line `k` (the division it belongs to) — and the strip left after each line.
 * PURE.
 */
export function cutsOf(a, b) {
  const squares = [];
  let [x, y, w, h] = [0, 0, a, b];
  let k = 0;
  while (w > 0 && h > 0) {
    if (w >= h) {
      const q = Math.floor(w / h);
      for (let i = 0; i < q; i += 1) squares.push({ x: x + i * h, y, s: h, k });
      x += q * h;
      w -= q * h;
    } else {
      const q = Math.floor(h / w);
      for (let i = 0; i < q; i += 1) squares.push({ x, y: y + i * w, s: w, k });
      y += q * w;
      h -= q * w;
    }
    k += 1;
  }
  return squares;
}
/** The strip left after the first `done` squares of the tiling: { x, y, w, h } in cm (w or h 0: nothing left). PURE. */
export function stripAfter(a, b, done) {
  const sq = cutsOf(a, b).slice(0, done);
  let [x, y, w, h] = [0, 0, a, b];
  for (const s of sq) {
    if (s.y === y && s.x === x && s.s === h && w >= h) {
      x += s.s;
      w -= s.s;
    } else {
      y += s.s;
      h -= s.s;
    }
  }
  return { x, y, w, h };
}
/**
 * THE PANEL a × b cm at scale `u` px/cm: the squares cut (`done` of them; `split`: the index of a square broken into
 * squares of side `small`), the strip left lit, the sides labelled. → svg
 */
export function panelSvg(a, b, { done = 0, broken = [], small = null, live = false } = {}) {
  const u = panelScale(a, b);
  const X = (c) => PANEL.x + c * u;
  const Y = (c) => PANEL.y + c * u;
  const sq = cutsOf(a, b);
  let out = `<g class="nx-panel" data-nx-panel="${a}x${b}" data-nx-done="${done}"><rect class="nx-ply" x="${X(0)}" y="${Y(0)}" width="${a * u}" height="${b * u}" rx="3"/>`;
  sq.slice(0, done).forEach((s, i) => {
    const cls = `nx-square is-k${s.k % 4}${broken.includes(i) ? ' is-broken' : ''}`;
    out += `<g class="${cls}" data-nx-sq="${i}"><rect x="${X(s.x) + 1.5}" y="${Y(s.y) + 1.5}" width="${s.s * u - 3}" height="${s.s * u - 3}" rx="2"/>`;
    if (broken.includes(i) && small) {
      const n = s.s / small;
      for (let t = 1; t < n; t += 1)
        out += `<path class="nx-square__grid" d="M${X(s.x + t * small)} ${Y(s.y)}v${s.s * u}M${X(s.x)} ${Y(s.y + t * small)}h${s.s * u}"/>`;
    }
    // a broken square shows its small squares, no more its own side
    if (s.s * u >= 34 && !broken.includes(i))
      out += `<text x="${X(s.x + s.s / 2)}" y="${Y(s.y + s.s / 2) + 7}" text-anchor="middle">${s.s}</text>`;
    out += '</g>';
  });
  const st = stripAfter(a, b, done);
  if (st.w > 0 && st.h > 0)
    out += `<rect class="nx-strip${live ? ' is-live' : ''}" data-nx-strip x="${X(st.x) + 2}" y="${Y(st.y) + 2}" width="${st.w * u - 4}" height="${st.h * u - 4}" rx="3"/>`;
  out += `<text class="nx-side" x="${X(a / 2)}" y="${Y(0) - 12}" text-anchor="middle">${a} cm</text><text class="nx-side" x="${X(a) + 12}" y="${Y(b / 2) + 6}">${b} cm</text>`;
  return `${out}</g>`;
}
/** The TEMPLATE: a square of `s` cm drawn at the panel's scale `u`, its bottom-left corner at (x, y); `piece`. */
export const templateSvg = (s, u, x = TEMPLATE.x, y = TEMPLATE.y, { piece = '', cls = '' } = {}) =>
  `<g class="nx-template ${cls}"${piece ? ` data-nx-piece="${piece}"` : ''}><rect x="${x}" y="${y - s * u}" width="${s * u}" height="${s * u}" rx="3"/><text x="${x + (s * u) / 2}" y="${y - (s * u) / 2 + 7}" text-anchor="middle">${s}</text></g>`;
