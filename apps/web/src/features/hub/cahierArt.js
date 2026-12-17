/**
 * « MON CAHIER » (founder, 2026-12-17) — the ring notebook open on the desk, the pile of cards that wait to be turned
 * over, the closed notebook of an empty review. Pure SVG strings coloured by the variables of `port.css`, like
 * `portArt.js`; what is written on the paper is HTML laid over them (`portCahier.css` holds the same numbers).
 */
const bx = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const CARD = 'var(--card)';
const COVER = 'var(--c4)';
const LIP = 'color-mix(in srgb,var(--c4) 72%,var(--k1))';

/** The colour of a type of note: its mark in the margin, its tag. */
export const TYPE_HUE = {
  note: 'var(--card)', erreur: 'var(--c3)', question: 'var(--c5)', rappel: 'var(--c2)', astuce: 'var(--c1)', exemple: 'var(--c6)', resume: 'var(--c4)',
};

/** The paper: where the pages start and end, and the pitch of their lines — every row of words sits on one. */
const TOP = 134;
const BOTTOM = 674;
const PITCH = 34;

/** The desk seen from above, its far edge under the head of the page. */
export const deskTop = () => bx(-1200, 104, 3700, 1400, 0, 'var(--sand)') + pa('M-1200 112H2500', 'none', 'opacity=".2"');
/** The desk seen from the front, as in a lesson's home. */
export const deskFront = () => bx(-1200, 452, 3700, 1100, 0, 'var(--sand)') + pa('M-1200 474H2500', 'none', 'opacity=".2"');

/** A page: `outer` is the side of its round corners (-1 left, 1 right). */
const page = (x1, x2, outer, d = 0, f = CARD) => {
  const [a, b, t, e] = [x1 + (outer < 0 ? -d : 0), x2 + (outer > 0 ? d : 0), TOP + d, BOTTOM + d];
  return outer < 0
    ? pa(`M${b} ${t}H${a + 14}Q${a} ${t} ${a} ${t + 14}V${e - 14}Q${a} ${e} ${a + 14} ${e}H${b}Z`, f)
    : pa(`M${a} ${t}H${b - 14}Q${b} ${t} ${b} ${t + 14}V${e - 14}Q${b} ${e} ${b - 14} ${e}H${a}Z`, f);
};
const rule = (x1, x2, from) =>
  Array.from({ length: 15 }, (_, k) => TOP + 10 + PITCH * (k + 1))
    .filter((y) => y >= from && y < BOTTOM - 8)
    .map((y) => pa(`M${x1 + 2} ${y}H${x2 - 2}`, 'none', 'stroke="var(--c4)" stroke-width="2" opacity=".55"'))
    .join('');
const ring = (x, y) =>
  `<circle cx="${x - 24}" cy="${y}" r="6" fill="var(--on)" stroke="none"/><circle cx="${x + 24}" cy="${y}" r="6" fill="var(--on)" stroke="none"/>` +
  pa(`M${x - 24} ${y}C${x - 22} ${y - 17} ${x + 22} ${y - 17} ${x + 24} ${y}`, 'none', 'stroke-width="11"') +
  pa(`M${x - 24} ${y}C${x - 22} ${y - 17} ${x + 22} ${y - 17} ${x + 24} ${y}`, 'none', `stroke="${CARD}" stroke-width="5"`);

/**
 * The open notebook: `x1` its left page's outer edge, `x` its rings, `x2` its right page's outer edge.
 * `left`, `right`: from which height a page is ruled (none: plain). The left page has the red margin of an exercise book,
 * down to `foot` above its edge.
 */
export function notebook({ x1, x, x2, left = null, right = null, foot = 2 }) {
  const [a, b] = [x - 12, x + 12];
  return (
    bx(x1 - 16, TOP - 16, x2 - x1 + 32, BOTTOM - TOP + 42, 24, LIP) +
    bx(x1 - 16, TOP - 16, x2 - x1 + 32, BOTTOM - TOP + 32, 24, COVER) +
    page(x1, a, -1, 6) +
    page(b, x2, 1, 6) +
    page(x1, a, -1) +
    page(b, x2, 1) +
    (left === null ? '' : rule(x1, a, left)) +
    (right === null ? '' : rule(b, x2, right)) +
    pa(`M${x1 + 44} ${TOP + 2}V${BOTTOM - foot}`, 'none', 'stroke="var(--c3)" stroke-width="3"') +
    Array.from({ length: 9 }, (_, k) => ring(x, TOP + 34 + k * 59)).join('')
  );
}

/** The pencil (a box of 24): the key that writes a new note. */
export const pencilKey = () =>
  `<g stroke="var(--on)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${pa('M3 21 4.6 15.4 16 4 20 8 8.6 19.4Z', 'var(--c2)')}${pa('M3 21 4.6 15.4 8.6 19.4Z', CARD)}${pa('M16 4 17.6 2.4Q19 1.4 20.4 2.8L21.2 3.6Q22.6 5 21.6 6.4L20 8Z', 'var(--c3)')}</g>`;
/** The pencil and the rubber left on the desk, when no card waits there. */
export const deskPencil = () =>
  `<g transform="translate(112 612) rotate(-38)">${bx(-58, -10, 104, 20, 0, 'var(--c2)')}${pa('M-58-3H46M-58 4H46', 'none', 'opacity=".3" stroke-width="2"')}${pa('M46-10 76 0 46 10Z', CARD)}${pa('M66-3.4 76 0 66 3.4Z', 'var(--on)')}${bx(-72, -10, 14, 20, 0, CARD)}${pa('M-72-10H-82Q-90-10-90 0-90 10-82 10H-72Z', 'var(--c3)')}</g>`;

const index = (x, y, w, h, rot, lined) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})">${bx(-w / 2, -h / 2, w, h, 10, CARD)}${pa(`M${-w / 2 + 2} ${-h / 2 + 18}H${w / 2 - 2}`, 'none', 'stroke="var(--c3)"')}${[36, 52, 68]
    .filter((d) => lined && d < h - 8)
    .map((d) => pa(`M${-w / 2 + 12} ${-h / 2 + d}H${w / 2 - 12}`, 'none', 'stroke="var(--c4)"'))
    .join('')}</g>`;
/** The cards that wait, `n` of them (six drawn at most), the next one on top (`lined`: nothing is written over it); none
 *  left: the place they were in. */
export function pile(x, y, n, { w = 130, h = 88, lined = true } = {}) {
  if (n <= 0) return bx(x - w / 2, y - h / 2, w, h, 10, 'none', 'stroke-dasharray="9 9" opacity=".45"');
  const turn = [-3, 5, -6, 3, -2, 4];
  const many = Math.min(n, 6);
  // counted from the top, so that the top card always lies the same way
  return Array.from({ length: many }, (_, k) => index(x + (k % 2 ? 3 : -3), y + (many - 1 - k) * 8, w, h, turn[many - 1 - k], lined)).join('');
}

/** The notebook closed, standing on the desk: the end of a review, or nothing to review. Its feet at (x, y). */
export const closedBook = (x, y) =>
  `<g transform="translate(${x} ${y})">${bx(14, -252, 190, 252, 14, CARD)}${bx(0, -260, 196, 260, 16, COVER)}${pa('M34-260V0', 'none', 'opacity=".3"')}${bx(62, -206, 108, 62, 10, CARD)}${pa('M78-184H154M78-166H130', 'none', 'stroke-width="4"')}${Array.from({ length: 6 }, (_, k) => {
    const d = `M-10 ${-226 + k * 39}H16`;
    return pa(d, 'none', 'stroke-width="12"') + pa(d, 'none', `stroke="${CARD}" stroke-width="5"`);
  }).join('')}</g>`;
