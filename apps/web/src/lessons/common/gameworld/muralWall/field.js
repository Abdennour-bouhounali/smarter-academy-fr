/**
 * « La fresque du préau » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the covered playground of a collège, its long wall; dark ink and the brand blue for Zéro, the
 * people and what he handles. One viewBox for every place: W × H (kit2d's scene box).
 *
 * THE WALL is a rectangle of equal TILES (« carreaux »), some painted: the share painted is « painted tiles over the
 * wall's tiles ». A STENCIL (« pochoir ») of p tiles REGROUPS the tiles p by p: the joints are redrawn with bigger tiles,
 * the paint does not move and the wall keeps its size — only the two numbers get smaller. That is the proof that the
 * share is the same, so the drawing obeys it exactly:
 *   - the PAINT is drawn at the wall's first resolution (R0 rows × C0 columns, row-major), never redrawn;
 *   - the JOINTS are drawn at the current resolution (R × C): a regrouping by p divides C (columns merge) or R (rows
 *     merge) by p;
 *   - a regrouping is possible exactly when every new big tile is all painted or all bare (`regroup` refuses it
 *     otherwise). The first layout (`wallStart`) takes C among the divisors of PGCD(painted, wall) — the painted tiles
 *     then fill whole rows, and every stencil that divides both numbers regroups them, in any order (tested).
 *   le pochoir         a stencil of the rack carried onto the wall; prime CARDS struck in pairs, top and bottom;
 *   le mur qui tient   every stencil tried on a wall; small walls on easels carried onto two rails;
 *   le grand pochoir   ONE stencil whose size he types; Euclid's sheet;
 *   les deux équipes   two teams paint their fractions of a wall whose size he chooses; prepared tiles; a rain.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** The stencils of the rack, in order (place 2 adds 17 for its second goal). */
export const RACK = [2, 3, 5, 7, 11, 13];
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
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
/** The irreducible form of a / b: [p, q]. */
export const reduce = (a, b) => {
  const g = gcd(a, b);
  return [a / g, b / g];
};
/** Do a / b and c / d say the same share? */
export const sameShare = (a, b, c, d) => a * d === b * c;
/** Euclid's divisions of a by b (a > b): [[dividend, quotient, divisor, remainder]] down to the remainder 0. */
export function euclid(a, b) {
  const out = [];
  let [x, y] = [Math.max(a, b), Math.min(a, b)];
  while (y > 0) {
    out.push([x, Math.floor(x / y), y, x % y]);
    [x, y] = [y, x % y];
  }
  return out;
}
/** The divisors of n, increasing. */
const divisorsOf = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);

/** n as KaTeX writes it (2431 → `2\,431`). */
export const texN = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
/** n as a sentence writes it (with a narrow no-break space past 9 999). */
export const txtN = (n) => fr(n);
/** A fraction in KaTeX (inside `$…$`). */
export const fracTex = (a, b) => `\\dfrac{${texN(a)}}{${texN(b)}}`;
/** A product of factors in KaTeX; `struck`: the indexes crossed out (`\cancel`). */
export const productTex = (xs, struck = []) =>
  xs.map((x, i) => (struck.includes(i) ? `\\cancel{${texN(x)}}` : texN(x))).join(' \\times ');

// ─────────────────────────────── the wall (PURE) ───────────────────────────────

/** Where a wall is drawn, by default: right of the rack, under the formula line. */
export const WALL = { x: 200, y: 96, w: 720, h: 300 };
/** Place 2's first wall: less tall, its two lists stand under it. */
export const HIGH = { ...WALL, h: 210 };
/**
 * WHERE A DROP IS CAUGHT: centres spread over a whole box (a wall, a rail), any point of it within `CATCH` of one — so a
 * piece let go at the end of a rail is taken as well as in its middle —, while a piece barely moved from its own place
 * (the rack, an easel) is out of reach and glides back. `o`: what the slots carry (the rail's name). PURE.
 */
export const CATCH = 130;
export function catchOf({ x, y, w, h }, o = {}) {
  const gaps = Math.ceil((w - 120) / 150);
  const rows = Math.ceil(h / 180);
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: gaps + 1 }, (_, i) => ({
      c: [x + 60 + (i * (w - 120)) / gaps, y + ((r + 0.5) * h) / rows],
      ...o,
    })),
  ).flat();
}
/** How square a cell of the box would be with C columns and R rows: 0 is square. */
const skew = (box, R, C) => Math.abs(Math.log(box.w / C / (box.h / R)));

/**
 * A NEW WALL of n tiles, `paint` its painted tiles: a number k (the first k tiles, row-major, painted 'p') or an array
 * of n marks ('' bare, 'p' painted, 'a' / 'b' a team's colour, 'prep' prepared). `g`: the PGCD the wall will be
 * regrouped by (default PGCD(k, n)); its columns C divide g (else n) and its cells are as square as the box allows.
 */
export function wallStart(n, paint, { g = null, box = WALL } = {}) {
  const marks = Array.isArray(paint) ? [...paint] : Array.from({ length: n }, (_, i) => (i < paint ? 'p' : ''));
  const k = marks.filter(isPaint).length;
  const by = g ?? gcd(n, k);
  const pool = divisorsOf(by > 1 ? by : n).filter((c) => by > 1 || c > 1 || n === 1);
  const C = pool.reduce((best, c) => (skew(box, n / c, c) < skew(box, n / best, best) ? c : best), pool[0]);
  return { R0: n / C, C0: C, R: n / C, C, marks };
}
/** The wall's numbers now: { n, k } — its tiles and its painted tiles (a prepared tile is not painted). */
export function countOf(wall) {
  const n = wall.R * wall.C;
  const per = (wall.R0 * wall.C0) / n;
  const k = wall.marks.filter(isPaint).length / per;
  return { n, k };
}
/** The original cells (indexes in `marks`) inside the current cell `i`. */
function cellsOf(wall, i) {
  const fr0 = wall.R0 / wall.R;
  const fc0 = wall.C0 / wall.C;
  const r = Math.floor(i / wall.C);
  const c = i % wall.C;
  const out = [];
  for (let a = 0; a < fr0; a += 1) for (let b = 0; b < fc0; b += 1) out.push((r * fr0 + a) * wall.C0 + c * fc0 + b);
  return out;
}
/** Is a mark paint? (a prepared tile is not; the two teams' colours are both paint) */
const isPaint = (m) => Boolean(m) && m !== 'prep';
/** Is every current cell all painted or all bare? (the joints fall where the paint ends) */
const uniform = (wall) =>
  Array.from({ length: wall.R * wall.C }, (_, i) => cellsOf(wall, i)).every((cs) =>
    cs.every((j) => isPaint(wall.marks[j]) === isPaint(wall.marks[cs[0]])),
  );
/**
 * THE WALL REGROUPED BY p (a prime): the columns merge p by p when they can, else the rows; null when p does not
 * divide both numbers, or when the new joints would cut the paint. PURE.
 */
export function regroup(wall, p) {
  const { n, k } = countOf(wall);
  if (p < 2 || n % p || k % p) return null;
  const tries = [];
  if (wall.C % p === 0) tries.push({ ...wall, C: wall.C / p });
  if (wall.R % p === 0) tries.push({ ...wall, R: wall.R / p });
  return tries.find(uniform) ?? null;
}
/** The wall regrouped by s (any whole number), prime by prime; null when one step fails. */
export function regroupBy(wall, s) {
  let w = wall;
  for (const p of primeFactors(s)) {
    w = w && regroup(w, p);
    if (!w) return null;
  }
  return s > 1 ? w : null;
}
/** Can a stencil of p regroup the wall now? → 'ok' | 'painted' (the painted tiles do not fit) | 'wall' | 'both'. */
export function stencilOn(wall, p) {
  const { n, k } = countOf(wall);
  const a = k % p !== 0;
  const b = n % p !== 0;
  if (a && b) return 'both';
  if (a) return 'painted';
  if (b) return 'wall';
  return 'ok';
}
/**
 * THE TILES THAT DO NOT FIT a group of p (the current cells, to blink): the last `k mod p` painted ones when the
 * painted tiles do not fit, else the last `n mod p` of the wall. PURE.
 */
export function misfits(wall, p) {
  const { n, k } = countOf(wall);
  const painted = Array.from({ length: n }, (_, i) => i).filter((i) => {
    return isPaint(wall.marks[cellsOf(wall, i)[0]]);
  });
  if (k % p) return painted.slice(painted.length - (k % p));
  if (n % p) return Array.from({ length: n % p }, (_, i) => n - (n % p) + i);
  return [];
}

// ─────────────────────────────── the drawings ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro on foot, feet on (x, y), 150 px at scale 1: a painter's cap, a brush in his hand. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-mw-zero><g class="mw-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <path d="M6 22q24 -22 48 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/><path d="M50 18h14" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M12 66h36v26q-18 9 -36 0z" fill="#e9eefc" stroke="${INK}" stroke-width="2.5"/>
      <circle cx="22" cy="80" r="3" fill="#f4a261"/><circle cx="36" cy="74" r="3" fill="${BLUE}"/>
      <path d="M6 74q-12 10 -8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M54 74q14 4 16 -10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M70 64l8 -22" stroke="#b07a4a" stroke-width="4" stroke-linecap="round"/><path d="M76 44l6 -12l4 2l-4 12z" fill="${BLUE}"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-mw-person="${name}"><g transform="scale(${s})">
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
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="mw-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same sweater in every place (a team keeps its colour). */
const LOOK = {
  'Mme Roche': { top: '#d9c8ef', hair: '#8a8f9c' },
  Rayan: { top: '#b9cdf7', hair: '#1f1a1a', skin: '#c99672' },
  Clara: { top: '#fbd2b0', hair: '#8a5a2b' },
  Tim: { top: '#c6e6cf', hair: '#4a2f22' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

/** The covered playground (PALE): the roof's beams, the posts, the long wall's plaster, the ground. */
export const preauSvg = () => `<rect width="${W}" height="${H}" fill="#f4f2ec"/>
  <rect width="${W}" height="620" fill="#f1f4f9"/>
  <path d="M0 26L${W} 26" stroke="#e3e7f0" stroke-width="14"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${i * 160 - 6}" y="26" width="12" height="594" fill="#eceff5"/>`).join('')}
  <rect x="180" y="70" width="770" height="540" rx="10" fill="#f8f6f1"/>
  <path d="M0 620H${W}" stroke="#e2ddd0" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 180 - 30} ${H}l90 -92" stroke="#ebe6da" stroke-width="2"/>`).join('')}`;
/** The shelf of the stencils: it stands only while there are stencils to take. */
export const shelfSvg = (k) => `<rect x="10" y="96" width="152" height="${k * 70 + 12}" rx="12" fill="#efeae0"/>`;
/** A BARE WALL in its box: the plaster and the frame, no tile yet. */
export const bareSvg = (box) =>
  `<g data-mw-bare><rect class="mw-wall__bg" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}"/><rect class="mw-wall__frame" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}"/></g>`;

/** The colours of the paint, by mark (pale shapes, the brand blue for the class's own paint). */
const PAINT = { p: '#8fb0fb', a: '#7ea2fa', b: '#f6c08f', prep: '#e4ecfd', x: '#f1f4f9' };

/**
 * THE WALL in its box: the paint at the first resolution, the joints at the current one, the frame, and the count of
 * the wall's tiles and of the painted ones written over it (whatever its size). `left`: current cells to blink (they do
 * not fit a group); `tap`: the original cells answer the hand (`data-mw-cell`); `count`: false — no count line. → svg
 */
export function wallSvg(wall, box = WALL, { left = [], tap = false, count = true, id = 'wall', cls = '' } = {}) {
  const { R0, C0, R, C, marks } = wall;
  const cw = box.w / C0;
  const ch = box.h / R0;
  let out = `<g class="mw-wall ${cls}" data-mw-wall="${id}" data-mw-rc="${R}x${C}">`;
  out += `<rect class="mw-wall__bg" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}"/>`;
  marks.forEach((m, j) => {
    const x = box.x + (j % C0) * cw;
    const y = box.y + Math.floor(j / C0) * ch;
    if (m || tap)
      out += `<rect class="mw-paint${m ? ` is-${m}` : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(cw + 0.4).toFixed(1)}" height="${(ch + 0.4).toFixed(1)}" fill="${m ? PAINT[m] : 'transparent'}"${tap ? ` data-mw-cell="${j}"` : ''}/>`;
  });
  const thin = C > 30 || R > 14 ? ' is-thin' : '';
  for (let c = 1; c < C; c += 1) {
    const x = box.x + (c * box.w) / C;
    out += `<path class="mw-joint${thin}" d="M${x.toFixed(1)} ${box.y}V${box.y + box.h}"/>`;
  }
  for (let r = 1; r < R; r += 1) {
    const y = box.y + (r * box.h) / R;
    out += `<path class="mw-joint${thin}" d="M${box.x} ${y.toFixed(1)}H${box.x + box.w}"/>`;
  }
  for (const i of left) {
    const x = box.x + ((i % C) * box.w) / C;
    const y = box.y + (Math.floor(i / C) * box.h) / R;
    out += `<rect class="mw-left" data-mw-left="${i}" x="${(x + 2).toFixed(1)}" y="${(y + 2).toFixed(1)}" width="${(box.w / C - 4).toFixed(1)}" height="${(box.h / R - 4).toFixed(1)}"/>`;
  }
  if (left.length) {
    // what is left over is counted, over the wall's right corner
    const painted = left.every((i) => isPaint(marks[cellsOf(wall, i)[0]]));
    const s = left.length > 1 ? 's' : '';
    out += `<text class="mw-left-count" data-mw-left-count="${left.length}" x="${box.x + box.w}" y="${box.y - 8}" text-anchor="end">${left.length} carreau${s && 'x'}${painted ? ` peint${s}` : ''} de reste</text>`;
  }
  out += `<rect class="mw-wall__frame" x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}"/>`;
  if (count) {
    const { n, k } = countOf(wall);
    out += `<text class="mw-count" data-mw-count="${k}/${n}" x="${box.x + box.w / 2}" y="${box.y + box.h + 30}" text-anchor="middle">${txtN(n)} carreau${n > 1 ? 'x' : ''}, dont ${txtN(k)} peint${k > 1 ? 's' : ''}</text>`;
  }
  return `${out}</g>`;
}

/** THE CONTOUR OF THE PAINT of a wall, dashed: what stays to compare with once the tiles are regrouped (place 1). */
export function contourSvg(wall, box = WALL) {
  const { R0, C0, marks } = wall;
  const [cw, ch] = [box.w / C0, box.h / R0];
  const on = (r, c) => r >= 0 && c >= 0 && r < R0 && c < C0 && Boolean(isPaint(marks[r * C0 + c]));
  const at = (r, c) => `${(box.x + c * cw).toFixed(1)} ${(box.y + r * ch).toFixed(1)}`;
  let d = '';
  for (let r = 0; r < R0; r += 1)
    for (let c = 0; c < C0; c += 1) {
      if (!on(r, c)) continue;
      if (!on(r - 1, c)) d += `M${at(r, c)}L${at(r, c + 1)}`;
      if (!on(r + 1, c)) d += `M${at(r + 1, c)}L${at(r + 1, c + 1)}`;
      if (!on(r, c - 1)) d += `M${at(r, c)}L${at(r + 1, c)}`;
      if (!on(r, c + 1)) d += `M${at(r, c + 1)}L${at(r + 1, c + 1)}`;
    }
  return `<path class="mw-was" data-mw-was d="${d}"/>`;
}

/**
 * A STENCIL of p tiles at (x, y), `w` × `h`: its size big on the left, p small holes — all of them, or none when they
 * would be too small to count (more than 24). `piece`: it answers the hand.
 */
export function stencilSvg(x, y, p, { w = 128, h = 58, piece = '', cls = '', label = String(p) } = {}) {
  const k = p > 24 ? 1 : p;
  const cols = k <= 4 ? k : Math.ceil(k / 2);
  const rows = Math.ceil(k / cols);
  const hw = (w - 54) / cols;
  const hh = (h - 14) / rows;
  const holes = Array.from(
    { length: k },
    (_, i) =>
      `<rect x="${(x + 48 + (i % cols) * hw).toFixed(1)}" y="${(y + 7 + Math.floor(i / cols) * hh).toFixed(1)}" width="${(hw - 3).toFixed(1)}" height="${(hh - 3).toFixed(1)}" rx="2"/>`,
  ).join('');
  return `<g class="mw-stencil ${cls}"${piece ? ` data-mw-piece="${piece}"` : ''}><rect class="mw-stencil__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="9"/><text x="${x + 24}" y="${y + h / 2 + 9}" text-anchor="middle">${label}</text><g class="mw-stencil__holes">${holes}</g></g>`;
}
/** Where stencil i of the rack stands (its top-left corner). */
export const rackAt = (i) => [24, 108 + i * 70];
export const STENCIL = { w: 128, h: 56 };

/** A PRIME CARD centred on (x, y): its number; struck: crossed and pale; `sel`: chosen, waiting for its pair. */
const cardSvg = (x, y, v, { struck = false, sel = false, no = false, tap = '' } = {}) =>
  `<g class="mw-card${struck ? ' is-struck' : ''}${sel ? ' is-sel' : ''}${no ? ' is-no' : ''}"${tap ? ` data-mw-card="${tap}"` : ''}><rect x="${x - 22}" y="${y - 27}" width="44" height="54" rx="8"/><text x="${x}" y="${y + 9}" text-anchor="middle">${v}</text>${struck ? `<path class="mw-card__strike" d="M${x - 16} ${y + 18}L${x + 16} ${y - 18}"/>` : ''}</g>`;
/** The cards of a fraction: the top's primes over the bottom's, a bar between; `cx` the centre. */
export const CARDS = { cx: 690, top: 478, bar: 522, bottom: 566, step: 52 };
/** Cards alone, no wall: in the middle of the scene. */
export const CARDS_MID = { cx: 560, top: 250, bar: 300, bottom: 350, step: 60 };
export const cardAt = (row, i, k, at = CARDS) => [
  at.cx + (i - (k - 1) / 2) * at.step,
  row === 't' ? at.top : at.bottom,
];
/** `sel`: the card chosen, { row, i }; `bad`: the two cards of a refused pair, [i of the top, i of the bottom]. */
export function cardsSvg(
  top,
  bottom,
  { struckT = [], struckB = [], sel = null, bad = null, live = false, at = CARDS } = {},
) {
  const wide = Math.max(top.length, bottom.length) * at.step + 20;
  let out = `<g class="mw-cards" data-mw-cards="${top.join('x')}/${bottom.join('x')}"><path class="mw-cards__bar" d="M${at.cx - wide / 2} ${at.bar}H${at.cx + wide / 2}"/>`;
  top.forEach((v, i) => {
    const [x, y] = cardAt('t', i, top.length, at);
    out += cardSvg(x, y, v, {
      struck: struckT.includes(i),
      sel: sel?.row === 't' && sel.i === i,
      no: bad?.[0] === i,
      tap: live && !struckT.includes(i) ? `t-${i}` : '',
    });
  });
  bottom.forEach((v, i) => {
    const [x, y] = cardAt('b', i, bottom.length, at);
    out += cardSvg(x, y, v, {
      struck: struckB.includes(i),
      sel: sel?.row === 'b' && sel.i === i,
      no: bad?.[1] === i,
      tap: live && !struckB.includes(i) ? `b-${i}` : '',
    });
  });
  return `${out}</g>`;
}
/** Every pair that can be struck, at once: the indexes of the top and of the bottom. PURE. */
export function allPairs(top, bottom) {
  const struckT = [];
  const struckB = [];
  top.forEach((v, i) => {
    const j = bottom.findIndex((q, k) => q === v && !struckB.includes(k));
    if (j < 0) return;
    struckT.push(i);
    struckB.push(j);
  });
  return { struckT, struckB };
}
/** The cards left once the struck pairs are gone: the product of each row. */
export const leftOf = (xs, struck) => xs.filter((_, i) => !struck.includes(i)).reduce((a, b) => a * b, 1);
/** The pairs still to strike: a prime in both rows, unstruck. */
export function commonLeft(top, bottom, struckT, struckB) {
  const b = bottom.filter((_, i) => !struckB.includes(i));
  return top.filter((v, i) => {
    const j = struckT.includes(i) ? -1 : b.indexOf(v);
    if (j >= 0) b.splice(j, 1); // one card below serves one card above
    return j >= 0;
  });
}

/** A SMALL WALL on its easel (place 2), centred on (x, y): its painted share as a band, its count under it. */
export const EASEL = { w: 128, h: 64 };
export function easelSvg(x, y, n, k, { piece = '', cls = '', tilt = false } = {}) {
  const { w, h } = EASEL;
  const cols = n <= 36 ? n : 0;
  const paint = (k / n) * w;
  const joints = cols
    ? Array.from(
        { length: cols - 1 },
        (_, i) => `<path class="mw-joint is-thin" d="M${x - w / 2 + ((i + 1) * w) / cols} ${y - h / 2}v${h}"/>`,
      ).join('')
    : '';
  return `<g class="mw-easel ${cls}"${piece ? ` data-mw-piece="${piece}"` : ''}>${tilt ? '' : `<path class="mw-easel__legs" d="M${x - 40} ${y + h / 2 + 34}L${x - 20} ${y - h / 2}M${x + 40} ${y + h / 2 + 34}L${x + 20} ${y - h / 2}"/>`}<rect class="mw-wall__bg" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"/><rect fill="${PAINT.p}" x="${x - w / 2}" y="${y - h / 2}" width="${paint.toFixed(1)}" height="${h}"/>${joints}<rect class="mw-wall__frame" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"/><text class="mw-easel__count" data-mw-count="${k}/${n}" x="${x}" y="${y + h / 2 + 20}" text-anchor="middle">${txtN(k)} peints</text><text class="mw-easel__count" x="${x}" y="${y + h / 2 + 38}" text-anchor="middle">sur ${txtN(n)}</text></g>`;
}
/** The two rails of place 2, their names, and where the i-th wall laid on a rail stands. */
export const RAILS = {
  encore: { x: 200, y: 254, w: 730, h: 138, name: 'se regroupe encore' },
  plus: { x: 200, y: 402, w: 730, h: 138, name: 'ne se regroupe plus' },
};
export const onRail = (rail, i) => [RAILS[rail].x + 284 + i * 150, RAILS[rail].y + 62];
export const railSvg = (id, lit = false) => {
  const r = RAILS[id];
  return `<g class="mw-rail${lit ? ' is-lit' : ''}" data-mw-rail="${id}"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="14"/><text x="${r.x + 22}" y="${r.y + 34}">${r.name}</text></g>`;
};
/** Where the i-th easel of the row stands (place 2, goal 2). */
export const easelAt = (i, k = 5) => [560 + (i - (k - 1) / 2) * 150, 160];

/** The lists of place 2, goal 1: the stencils that regroup the painted tiles, those that regroup the wall. */
export const LISTS = { top: [370, 396], bottom: [740, 396] };
export const listsSvg = (top, bottom) =>
  [
    ['top', 'regroupe les carreaux peints', top],
    ['bottom', 'regroupe tout le mur', bottom],
  ]
    .map(
      ([id, name, ps]) =>
        `<g class="mw-list" data-mw-list="${id}"><rect x="${LISTS[id][0] - 170}" y="${LISTS[id][1] - 26}" width="340" height="120" rx="12"/><text class="mw-list__name" x="${LISTS[id][0]}" y="${LISTS[id][1]}" text-anchor="middle">${name}</text>${ps
          .map((p, i) =>
            stencilSvg(LISTS[id][0] - 160 + i * 108, LISTS[id][1] + 16, p, { w: 100, h: 50, cls: 'is-small' }),
          )
          .join(
            '',
          )}${ps.length ? '' : `<text class="mw-list__none" x="${LISTS[id][0]}" y="${LISTS[id][1] + 50}" text-anchor="middle">aucun pochoir pour l’instant</text>`}</g>`,
    )
    .join('');

/** THE ADJUSTABLE STENCIL of place 3, at (x, y): the size he typed (or « ? »). */
const BIG = { x: 744, y: 100 };
/** Place 3's wall: narrower, the stencil and the sheet stand on its right. */
export const WALL3 = { x: 190, y: 96, w: 520, h: 300 };
export const bigStencilSvg = (s, cls = '') =>
  `<g class="mw-big ${cls}" data-mw-big="${s ?? ''}">${stencilSvg(BIG.x, BIG.y, s ?? 1, { w: 190, h: 74, label: s ? String(s) : '?' })}<text class="mw-caption" x="${BIG.x + 95}" y="${BIG.y + 100}" text-anchor="middle">le pochoir réglable</text></g>`;
/** EUCLID'S SHEET of place 3 (its lines are KaTeX plates laid on it): folded, a small sheet; unfolded, the page. */
export const SHEET = { x: 722, y: 226, w: 226, h: 270 };
/** The centre of line i of the sheet. */
export const sheetLine = (i) => [SHEET.x + SHEET.w / 2, SHEET.y + 58 + i * 50];
export const sheetSvg = (open) =>
  open
    ? `<g class="mw-sheet is-open" data-mw-sheet="open"><rect x="${SHEET.x}" y="${SHEET.y}" width="${SHEET.w}" height="${SHEET.h}" rx="8"/><text class="mw-caption" x="${SHEET.x + SHEET.w / 2}" y="${SHEET.y + 28}" text-anchor="middle">les divisions d’Euclide</text></g>`
    : `<g class="mw-sheet" data-mw-sheet="folded"><rect x="${SHEET.x + 50}" y="${SHEET.y + 10}" width="106" height="74" rx="6"/><path d="M${SHEET.x + 50} ${SHEET.y + 47}h106" stroke-dasharray="5 4"/><text class="mw-caption" x="${SHEET.x + 103}" y="${SHEET.y + 108}" text-anchor="middle">feuille pliée</text></g>`;

/** Tim's wall under the true one (place 1): two walls of the same length, a marker he slides on Tim's. */
export const TWO = { top: { x: 200, y: 120, w: 720, h: 110 }, low: { x: 200, y: 330, w: 720, h: 110 } };
/** The x of the joint j of a single-row wall of n tiles in a box. */
export const jointX = (box, n, j) => box.x + (j * box.w) / n;
export const markerSvg = (x, box = TWO.low, piece = true) =>
  `<g class="mw-marker"${piece ? ' data-mw-piece="marker"' : ''}><path d="M${x} ${box.y - 18}V${box.y + box.h + 8}"/><path class="mw-marker__head" d="M${x - 14} ${box.y - 34}h28l-14 16z"/></g>`;

/** The groups of 8 of the prepared tiles (place 4, goal 2): a bracket under each prepared row. */
export const bracketSvg = (box, R, rows, text) =>
  rows
    .map((r) => {
      const y = box.y + ((r + 0.5) * box.h) / R;
      return `<g class="mw-bracket"><path d="M${box.x - 12} ${y - box.h / R / 2 + 6}h-8v${box.h / R - 12}h8"/><text x="${box.x - 26}" y="${y + 5}" text-anchor="end">${text}</text></g>`;
    })
    .join('');

/** The rain of place 4: drops over the cells washed, and the gutter where the washed paint runs, with its count. */
const GUTTER = { x: 460, y: 462, w: 460, h: 56 };
/** The centre of the i-th washed tile once it is in the gutter. */
export const gutterAt = (i) => [GUTTER.x + 32 + i * 36, GUTTER.y + GUTTER.h / 2];
/** A washed tile's paint on its way, centred on (x, y), `w` × `h`. */
export const washedSvg = ([x, y, w, h]) =>
  `<rect class="mw-washed" x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${PAINT.p}"/>`;
/** The size of a washed tile in the gutter. */
export const WASHED = 28;
export const gutterSvg = (n) => {
  const tiles = Array.from({ length: n }, (_, i) => washedSvg([...gutterAt(i), WASHED, WASHED])).join('');
  const text = n ? `${n} carreau${n > 1 ? 'x' : ''} lavé${n > 1 ? 's' : ''}, dans le caniveau` : 'le caniveau';
  return `<g class="mw-gutter" data-mw-gutter="${n}"><rect class="mw-gutter__box" x="${GUTTER.x}" y="${GUTTER.y}" width="${GUTTER.w}" height="${GUTTER.h}" rx="12"/>${tiles}<text x="${GUTTER.x + GUTTER.w - 18}" y="${GUTTER.y + 34}" text-anchor="end">${text}</text></g>`;
};
export const rainSvg = (box) =>
  Array.from({ length: 18 }, (_, i) => {
    const x = box.x + 20 + ((i * 97) % (box.w - 40));
    const y = box.y - 30 + ((i * 53) % 60);
    return `<path class="mw-drop" d="M${x} ${y}l-6 16"/>`;
  }).join('');
/** The cloud he clicks: it rains on the wall under it. */
export const CLOUD = { x: 840, y: 62 };
export const cloudSvg = (piece = true) =>
  `<g class="mw-cloud"${piece ? ' data-mw-piece="cloud"' : ''}><path d="M${CLOUD.x - 70} ${CLOUD.y + 22}q-26 0 -26 -22q0 -20 22 -22q4 -26 32 -26q22 0 30 18q8 -8 22 -8q26 0 28 26q22 2 22 20q0 18 -24 18z"/></g>`;
