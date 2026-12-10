/**
 * « Le tournoi de judo » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the gymnasium's wall and floor; dark ink and the brand blue for Zéro, the people and what he
 * handles. One viewBox for every place: W × H (kit2d's scene box).
 * THE TATAMI: a judo tatami is made of MATS of 1 m by 1 m, so an area in m² is a number of mats, and a strip of mats is
 * moved by hand. A side is x metres (the club has not chosen the size yet) plus or minus a number of metres.
 *   place A  the square x by x loses a strip of b on the right; the SAME strip, turned, lengthens it: it sticks out by
 *            a square of b by b — (x + b)(x − b) = x² − b²;
 *   place B  a square of mats with a square taken out of its corner, known by its AREAS (x² − 16): the corner square's
 *            side is the number whose square is the area; its mats are laid again as ONE rectangle (x + 4) by (x − 4);
 *   place C  the square grown by b on two sides is built with two strips and a corner — (x + b)² = x² + 2bx + b²;
 *            shrunk by b, two strips are taken off and they overlap on a corner — (x − b)² = x² − 2bx + b².
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';
/** The length 1 m is drawn (one mat), and the length x is drawn (a side nobody knows). */
export const U = 36;
export const XU = 288;
/** The tatami's top-left corner on the floor. */
export const T0 = { x: 170, y: 110 };

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** (cx + p)(cx + q) developed: { a2, a1, a0 } for a2·x² + a1·x + a0. */
export const productOf = (p, q, c = 1) => ({ a2: c * c, a1: c * (p + q), a0: p * q });
/** (cx + b)(cx − b) = c²x² − b². */
export const diffOf = (b, c = 1) => productOf(b, -b, c);
/** (cx + b)² = c²x² + 2cb·x + b² (b may be negative). */
export const squareOf = (b, c = 1) => productOf(b, b, c);
/** a2·x² + a1·x + a0 at x = v. */
export const polyAt = ({ a2 = 0, a1 = 0, a0 = 0 }, v) => a2 * v * v + a1 * v + a0;
/** The whole number whose square is n, or null (16 → 4, 10 → null). */
export const rootOf = (n) => {
  const r = Math.round(Math.sqrt(n));
  return n >= 0 && r * r === n ? r : null;
};
/** a2·x² + a1·x + a0 written as on paper, in LaTeX: « x^2 - 9 », « 4x^2 - 12x + 9 ». */
export function polyTex({ a2 = 0, a1 = 0, a0 = 0 }) {
  const terms = [];
  const push = (c, t) => {
    if (!c) return;
    const abs = Math.abs(c);
    const body = t ? `${abs === 1 ? '' : abs}${t}` : String(abs);
    terms.push(terms.length ? `${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`);
  };
  push(a2, 'x^2');
  push(a1, 'x');
  push(a0, '');
  return terms.length ? terms.join(' ') : '0';
}
/** cx + b written: « x + 3 », « 2x - 7 ». */
export const sumTex = (b, c = 1) => `${c === 1 ? '' : c}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, a judo belt round his body. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-jd-zero><g class="jd-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M18 60l12 16l12 -16" fill="none" stroke="${INK}" stroke-width="2"/>
      <path d="M6 82h48" stroke="#f4a259" stroke-width="7"/><path d="M27 82l-5 16M33 82l5 16" stroke="#f4a259" stroke-width="5" stroke-linecap="round"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story in a judogi, feet on (x, y); the name ABOVE the head; `belt`: the belt's colour. */
export const personSvg = (
  x,
  y,
  { name = '', belt = '#16203d', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, key = name } = {},
) =>
  `<g transform="translate(${x} ${y})" data-jd-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-12 -46v40M12 -46v40" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="10" ry="5" fill="${skin}" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="10" ry="5" fill="${skin}" stroke="${INK}" stroke-width="2"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M-28 -108q28 -12 56 0l-4 66h-48z" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <path d="M-10 -112l10 34l10 -34" fill="none" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-25 -62h50" stroke="${belt}" stroke-width="8"/><path d="M-3 -62l-6 18M3 -62l6 18" stroke="${belt}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="jd-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same belt in every place. */
export const LOOK = {
  'Mme Marchand': { belt: '#16203d', hair: '#3b2a20' },
  Hugo: { belt: '#f4a259', hair: '#6b4426' },
};

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** The gymnasium: a pale wall with wall bars and high windows; a pale wooden floor with a court line. */
export const gymSvg = () => `<rect width="${W}" height="${H}" fill="#f3f1ea"/>
  <rect width="${W}" height="86" fill="#eef1f7"/>
  ${[0, 1, 2].map((i) => `<rect x="${560 + i * 118}" y="14" width="96" height="46" rx="6" fill="#e3ecfa"/>`).join('')}
  <rect x="26" y="10" width="92" height="70" rx="4" fill="#e9e2d2"/>
  ${[0, 1, 2, 3, 4].map((i) => `<path d="M26 ${20 + i * 13}h92" stroke="#dcd3bf" stroke-width="3"/>`).join('')}
  <path d="M0 86h${W}" stroke="#e2dccd" stroke-width="3"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${150 + i * 70}h${W}" stroke="#ece8dd" stroke-width="2"/>`).join('')}
  <path d="M-40 640q520 -70 1040 0" fill="none" stroke="#e4ecf7" stroke-width="6"/>`;

// ─────────────────────────────── mats, rulers, the trolley ───────────────────────────────

/**
 * A rectangle of mats: `cols` / `rows` given (whole numbers of metres) draw the seams between the mats that way; a
 * side of x metres has no seam (nobody knows how many mats it holds). `cls`: the mats' colour class.
 */
export function matsSvg(x, y, w, h, { cls = '', cols = 0, rows = 0, id = '' } = {}) {
  let seams = '';
  for (let i = 1; i < cols; i++) seams += `<path d="M${x + (w / cols) * i} ${y}v${h}"/>`;
  for (let j = 1; j < rows; j++) seams += `<path d="M${x} ${y + (h / rows) * j}h${w}"/>`;
  return `<g class="jd-mats ${cls}" ${id ? `data-jd-mats="${id}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>${seams ? `<g class="jd-seams">${seams}</g>` : ''}</g>`;
}
/** A ruler along a side with its length written: horizontal above the side, or vertical on its left. */
export const rulerH = (x1, x2, y, text) =>
  `<path d="M${x1} ${y}H${x2}M${x1} ${y - 6}v12M${x2} ${y - 6}v12" class="jd-ruler"/><text x="${(x1 + x2) / 2}" y="${y - 9}" text-anchor="middle" class="jd-side">${text}</text>`;
export const rulerV = (y1, y2, x, text) =>
  `<path d="M${x} ${y1}V${y2}M${x - 6} ${y1}h12M${x - 6} ${y2}h12" class="jd-ruler"/><text x="${x - 12}" y="${(y1 + y2) / 2 + 6}" text-anchor="end" class="jd-side">${text}</text>`;
/** The trolley of the storeroom; `load`: an SVG drawn on its deck (the mats that go back). */
export const TROLLEY = [800, 500];
export const trolleySvg = (load = '', label = 'le chariot') =>
  `<g class="jd-trolley"><rect x="${TROLLEY[0] - 80}" y="${TROLLEY[1] - 16}" width="160" height="22" rx="8"/>
    <path d="M${TROLLEY[0] + 80} ${TROLLEY[1] - 10}h22v-70" class="jd-trolley__bar"/>
    <circle cx="${TROLLEY[0] - 52}" cy="${TROLLEY[1] + 14}" r="9"/><circle cx="${TROLLEY[0] + 52}" cy="${TROLLEY[1] + 14}" r="9"/>
    ${load}<text x="${TROLLEY[0]}" y="${TROLLEY[1] + 48}" text-anchor="middle" class="jd-side jd-side--s">${label}</text></g>`;
/** A small square of b by b mats standing on the trolley (drawn smaller than on the floor: every mat is seen). */
export const loadSvg = (b) => {
  const u = Math.min(14, 84 / b);
  return matsSvg(TROLLEY[0] - (b * u) / 2, TROLLEY[1] - 20 - b * u, b * u, b * u, { cls: 'is-over', cols: b, rows: b });
};

// ─────────────────────────────── place A: the strip that changes side ───────────────────────────────

/** The centre of the strip of b where it lies in the square (on the right), and once turned under the tatami. */
export const stripHome = (b) => [T0.x + XU - (b * U) / 2, T0.y + XU / 2];
export const stripSlot = (b) => [T0.x + XU / 2, T0.y + XU + (b * U) / 2];
/** The strip lies flat (turned) once it is carried lower than the tatami's last metre. */
export const isFlat = (y) => y > T0.y + XU - 30;
/** The strip of b by x, centred on (cx, cy): standing as in the square, or flat (turned) under it. */
export function stripSvg(cx, cy, b, flat, id = '') {
  const [w, h] = flat ? [XU, b * U] : [b * U, XU];
  return `<g ${id ? `data-jd-piece="${id}"` : ''} class="jd-grab">${matsSvg(cx - w / 2, cy - h / 2, w, h, {
    cls: 'is-strip',
    cols: flat ? 0 : b,
    rows: flat ? b : 0,
  })}</g>`;
}
/**
 * The tatami of place A, without its strip while it is a piece in the hand. `moved`: the strip lies under it (the part
 * that sticks out is the square `over`); `gone`: that square is back on the trolley. `side`: the text of the side
 * (« x », « 2x »); `blocks`: 2 draws the square as 2 × 2 squares of x (a side 2x).
 */
export function swapSvg({ b, moved = false, gone = false, side = 'x', blocks = 1 }) {
  const [x0, y0] = [T0.x, T0.y];
  const bw = b * U;
  let out = matsSvg(x0, y0, XU - bw, XU, { cls: 'is-main' });
  if (blocks === 2 && moved)
    out += `<path d="M${x0 + XU / 2} ${y0}v${XU}M${x0} ${y0 + XU / 2}h${XU - bw}" class="jd-block"/>`;
  if (moved) {
    // the strip, turned: (x − b) of it lengthens the tatami, b by b sticks out
    out += matsSvg(x0, y0 + XU, XU - bw, bw, { cls: 'is-strip', rows: b });
    out += gone
      ? `<rect x="${x0 + XU - bw}" y="${y0 + XU}" width="${bw}" height="${bw}" rx="5" class="jd-hole" data-jd-hole/>`
      : matsSvg(x0 + XU - bw, y0 + XU, bw, bw, { cls: 'is-over', cols: b, rows: b, id: 'over' });
    out += rulerH(x0, x0 + XU - bw, y0 - 22, `${side} − ${b}`);
    out += rulerV(y0, y0 + XU + bw, x0 - 22, `${side} + ${b}`);
    return out;
  }
  out += `<path d="M${x0 + XU - bw} ${y0 - 14}v${XU + 28}" class="jd-joint"/>`;
  out += rulerH(x0, x0 + XU - bw, y0 - 22, `${side} − ${b}`) + rulerH(x0 + XU - bw, x0 + XU, y0 - 22, String(b));
  out += rulerV(y0, y0 + XU, x0 - 22, side);
  return out;
}
/** The jury's table, the reason for the strip: decor, on the right of the tatami. */
export const jurySvg = () =>
  `<g class="jd-jury"><rect x="${T0.x + XU + 40}" y="${T0.y + 60}" width="54" height="120" rx="8"/>
    <text x="${T0.x + XU + 67}" y="${T0.y + 206}" text-anchor="middle" class="jd-side jd-side--s">le jury</text></g>`;

// ─────────────────────────────── place B: a square taken out of a square ───────────────────────────────

/** The sides the corner square can take (metres), and the sides the big square can take (in x). */
export const POST_SIDES = [1, 2, 3, 4, 5, 6, 7];
export const BIG_SIDES = [1, 2, 3];
/** The length x is drawn on the lattice of x (the big square whose side is a number of x). */
export const XS = 110;
/** The corner square's handle (its top-left corner) for a side c; the big square's handle for a side k·x. */
export const postHandle = (c) => [T0.x + XU - c * U, T0.y + XU - c * U];
export const bigHandle = (k) => [T0.x + k * XS, T0.y + k * XS];
/**
 * The warm-up area: a square of mats of side x with the corner square of side c (the first-aid post) taken out of
 * its bottom-right corner. `rebuilt`: the mats above the post lie under the left part — ONE rectangle.
 */
export function zoneSvg({ c, side = 'x', rebuilt = false }) {
  const [x0, y0] = [T0.x, T0.y];
  const cw = c * U;
  let out = matsSvg(x0, y0, XU - cw, XU, { cls: 'is-zone' });
  if (rebuilt) {
    out += matsSvg(x0, y0 + XU, XU - cw, cw, { cls: 'is-zone is-moved', rows: c, id: 'moved' });
    out += `<rect x="${x0 + XU - cw}" y="${y0}" width="${cw}" height="${XU - cw}" rx="5" class="jd-hole"/>`;
    out += postSvg(c);
    out += rulerH(x0, x0 + XU - cw, y0 - 22, `${side} − ${c}`);
    out += rulerV(y0, y0 + XU + cw, x0 - 22, `${side} + ${c}`);
    return out;
  }
  out += matsSvg(x0 + XU - cw, y0, cw, XU - cw, { cls: 'is-zone', cols: c });
  out += postSvg(c);
  out += rulerH(x0, x0 + XU, y0 - 22, side) + rulerV(y0, y0 + XU, x0 - 22, side);
  return out;
}
/** The first-aid post: a square of c by c mats (every mat seen), a cross on it. */
export function postSvg(c) {
  const [x, y] = postHandle(c);
  const w = c * U;
  return `${matsSvg(x, y, w, w, { cls: 'is-post', cols: c, rows: c, id: 'post' })}
    <path d="M${x + w / 2 - 9} ${y + w / 2}h18M${x + w / 2} ${y + w / 2 - 9}v18" class="jd-cross"/>`;
}
/** A big square of side k·x on the lattice of x: k × k squares, each written x². */
export function bigSvg(k) {
  let out = '';
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++)
      out += `<g class="jd-mats is-zone" data-jd-xsq><rect x="${T0.x + i * XS}" y="${T0.y + j * XS}" width="${XS}" height="${XS}" rx="5"/>
        <text x="${T0.x + i * XS + XS / 2}" y="${T0.y + j * XS + XS / 2 + 8}" text-anchor="middle" class="jd-x2">x²</text></g>`;
  out += rulerH(T0.x, T0.x + k * XS, T0.y - 22, k === 1 ? 'x' : `${k}x`);
  return out;
}
/** A round handle he drags: a square's corner. */
export const handleSvg = (x, y, id = '') =>
  `<g ${id ? `data-jd-piece="${id}"` : ''} class="jd-handle" transform="translate(${x} ${y})"><circle r="17"/><path d="M-7 -7l14 14M-7 7l14 -14"/></g>`;

// ─────────────────────────────── place C: the square that grows, the square that shrinks ───────────────────────────────

/** The rack beside the tatami: where a strip and a corner square wait (their centres). */
export const RACK = { strip: [700, 250], corner: [840, 175] };
/** The three slots round the square x by x for a growth of b: the right strip, the bottom strip, the corner. */
export const growSlots = (b) => ({
  right: [T0.x + XU + (b * U) / 2, T0.y + XU / 2],
  bottom: [T0.x + XU / 2, T0.y + XU + (b * U) / 2],
  corner: [T0.x + XU + (b * U) / 2, T0.y + XU + (b * U) / 2],
});
/** The two slots of the films that take b off the square x by x: along its right side, along its bottom side. */
export const cutSlots = (b) => ({
  right: [T0.x + XU - (b * U) / 2, T0.y + XU / 2],
  bottom: [T0.x + XU / 2, T0.y + XU - (b * U) / 2],
});
/** A strip of b by x of the rack (standing, or flat), centred on (cx, cy). `cls`: is-add (mats) or is-film. */
export function rackStripSvg(cx, cy, b, flat, id = '', cls = 'is-add') {
  const [w, h] = flat ? [XU, b * U] : [b * U, XU];
  return `<g ${id ? `data-jd-piece="${id}"` : ''} class="jd-grab">${matsSvg(cx - w / 2, cy - h / 2, w, h, {
    cls,
    cols: flat ? 0 : b,
    rows: flat ? b : 0,
  })}</g>`;
}
/** A corner square of b by b mats of the rack, centred on (cx, cy). */
export const rackCornerSvg = (cx, cy, b, id = '') =>
  `<g ${id ? `data-jd-piece="${id}"` : ''} class="jd-grab">${matsSvg(cx - (b * U) / 2, cy - (b * U) / 2, b * U, b * U, { cls: 'is-add', cols: b, rows: b })}</g>`;
/** The final's tatami growing: the square x by x, the outline of the square to come, what `laid` holds. */
export function growSvg({ b, laid = {} }) {
  const [x0, y0] = [T0.x, T0.y];
  const bw = b * U;
  let out = `<rect x="${x0}" y="${y0}" width="${XU + bw}" height="${XU + bw}" rx="6" class="jd-outline"/>`;
  out += matsSvg(x0, y0, XU, XU, { cls: 'is-main' });
  if (laid.right) out += matsSvg(x0 + XU, y0, bw, XU, { cls: 'is-add', cols: b, id: 'right' });
  if (laid.bottom) out += matsSvg(x0, y0 + XU, XU, bw, { cls: 'is-add', rows: b, id: 'bottom' });
  if (laid.corner) out += matsSvg(x0 + XU, y0 + XU, bw, bw, { cls: 'is-add', cols: b, rows: b, id: 'corner' });
  out += rulerH(x0, x0 + XU, y0 - 22, 'x') + rulerH(x0 + XU, x0 + XU + bw, y0 - 22, String(b));
  out += rulerV(y0, y0 + XU, x0 - 22, 'x') + rulerV(y0 + XU, y0 + XU + bw, x0 - 22, String(b));
  return out;
}
/**
 * The children's tatami: the square x by x and the red films laid on what leaves ({ right, bottom }); where the two
 * films overlap, the corner is darker — it is counted twice.
 */
export function cutSvg({ b, laid = {} }) {
  const [x0, y0] = [T0.x, T0.y];
  const bw = b * U;
  let out = matsSvg(x0, y0, XU, XU, { cls: 'is-main' });
  out += `<rect x="${x0}" y="${y0}" width="${XU - bw}" height="${XU - bw}" rx="5" class="jd-keep"/>`;
  if (laid.right) out += matsSvg(x0 + XU - bw, y0, bw, XU, { cls: 'is-film', cols: b, id: 'right' });
  if (laid.bottom) out += matsSvg(x0, y0 + XU - bw, XU, bw, { cls: 'is-film', rows: b, id: 'bottom' });
  if (laid.right && laid.bottom)
    out += `<rect x="${x0 + XU - bw}" y="${y0 + XU - bw}" width="${bw}" height="${bw}" rx="5" class="jd-twice" data-jd-twice/>`;
  out += rulerH(x0, x0 + XU - bw, y0 - 22, `x − ${b}`) + rulerH(x0 + XU - bw, x0 + XU, y0 - 22, String(b));
  out += rulerV(y0, y0 + XU - bw, x0 - 22, `x − ${b}`) + rulerV(y0 + XU - bw, y0 + XU, x0 - 22, String(b));
  return out;
}

// ─────────────────────────────── pieces the places add ───────────────────────────────

/** Place A: the square of b by b that sticks out, a piece he carries to the trolley (centre (cx, cy)). */
export const overAt = (b) => [T0.x + XU - (b * U) / 2, T0.y + XU + (b * U) / 2];
export const overSvg = (cx, cy, b, id = '') =>
  `<g ${id ? `data-jd-piece="${id}"` : ''} class="jd-grab">${matsSvg(cx - (b * U) / 2, cy - (b * U) / 2, b * U, b * U, { cls: 'is-over', cols: b, rows: b })}</g>`;
/** Where a piece is dropped on the trolley. */
export const TROLLEY_DROP = [TROLLEY[0], TROLLEY[1] - 50];
/** Place B: the post's corner in the hand at (x, y) — the outline of the square it would make. */
export const postGhostSvg = (x, y) => {
  const s = Math.max(0, Math.min(T0.x + XU - x, T0.y + XU - y));
  return `<rect x="${T0.x + XU - s}" y="${T0.y + XU - s}" width="${s}" height="${s}" rx="5" class="jd-outline"/>${handleSvg(x, y)}`;
};
/** Place B: the big square's corner in the hand at (x, y) — the outline of the square it would make. */
export const bigGhostSvg = (x, y) => {
  const s = Math.max(0, Math.min(x - T0.x, y - T0.y));
  return `<rect x="${T0.x}" y="${T0.y}" width="${s}" height="${s}" rx="5" class="jd-outline"/>${handleSvg(x, y)}`;
};
/** Place B: the first-aid post drawn in the corner of the big square of side k·x, its area written. */
export const bigPostSvg = (k, label) => {
  const s = 84;
  const [x, y] = [T0.x + k * XS - s, T0.y + k * XS - s];
  return `<g class="jd-mats is-post" data-jd-mats="bigpost"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="5"/></g>
    <text x="${x + s / 2}" y="${y + s / 2 + 7}" text-anchor="middle" class="jd-side">${label}</text>`;
};
/** Place C: the rack's frame (decor) round the pieces that wait. */
export const rackSvg = (label = 'le râtelier') =>
  `<g class="jd-rack"><rect x="630" y="92" width="290" height="318" rx="14"/>
    <text x="775" y="436" text-anchor="middle" class="jd-side jd-side--s">${label}</text></g>`;
/** Place A: the square of side 2x read as 2 × 2 squares of x — dashed lines over the WHOLE square. */
export const blocksSvg = () =>
  `<path d="M${T0.x + XU / 2} ${T0.y}v${XU}M${T0.x} ${T0.y + XU / 2}h${XU}" class="jd-block" pointer-events="none"/>`;
