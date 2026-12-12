/**
 * « La course d'orientation » — the world's GEOMETRY and DRAWINGS (inline SVG strings, PURE: no DOM). The park seen
 * from above as a map that fills the scene: pale grass, pale paths, thin grey contour lines; the figure's lines, its
 * handles and its numbers in the brand blue and dark ink (GAME_WORLD.md §0 A2). One viewBox for every place: W × H.
 *
 * A MAP IS DRAWN FROM ITS LENGTHS, never by eye: the two alleys cross at O; the ray of A makes `rayA` degrees with →
 * (clockwise, y downward), the ray of B turns from it by the angle at O that the law of cosines gives for OA, OB, AB (or
 * a given angle when the third side is not written); E and F stand on the other side of O, at OE and OF. 4 px per metre
 * on every map of a place (PX). What a map writes is what it draws (`field.test` measures it).
 *   crossing(o)        the points O, A, B, E, F (and the directions dA, dB) of one crossing
 *   halfTurn(P, O)     the image of P by the half-turn of centre O: 2O − P
 *   rotate(P, O, deg)  P turned about O
 *   alongOf(map, side, m)   the point of the alley of A (side 'a') or of B ('b') at m metres from O, m > 0 toward A / B
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const PX = 4;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
/** The formula band: nothing of a map stands above it. */
export const BAND = 92;

// ─────────────────────────────── the geometry (PURE) ───────────────────────────────

const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
export const dirOf = (a) => [Math.cos(rad(a)), Math.sin(rad(a))];
export const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const mid = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** The angle at O, in degrees, of a triangle whose sides from O are a and b, and whose third side is c. */
export const angleAt = (a, b, c) => deg(Math.acos((a * a + b * b - c * c) / (2 * a * b)));
export const halfTurn = (P, O) => [2 * O[0] - P[0], 2 * O[1] - P[1]];
function rotate(P, O, a) {
  const [c, s] = [Math.cos(rad(a)), Math.sin(rad(a))];
  const [x, y] = sub(P, O);
  return [O[0] + x * c - y * s, O[1] + x * s + y * c];
}

/**
 * ONE CROSSING from its lengths: `O` (scene px), `rayA` (degrees), `turn` (+1 or −1: the side the ray of B lies on),
 * OA, OB, and AB (the angle at O by the law of cosines) or `angle`; OE and OF on the other side of O. → { O, A, B, E,
 * F, dA, dB, rayA, rayB, angle, px }; a length not given leaves its point out.
 */
export function crossing({ O, rayA, turn = 1, OA, OB, AB = null, angle = null, OE = null, OF = null, px = PX }) {
  const g = angle ?? angleAt(OA, OB, AB);
  const rayB = rayA + turn * g;
  const dA = dirOf(rayA);
  const dB = dirOf(rayB);
  const out = { O, dA, dB, rayA, rayB, angle: g, px, A: add(O, dA, OA * px), B: add(O, dB, OB * px) };
  if (OE !== null) out.E = add(O, dA, -OE * px);
  if (OF !== null) out.F = add(O, dB, -OF * px);
  return out;
}
/** The point of an alley at m metres from O: side 'a' (the alley of A and E) or 'b'; m > 0 toward A / B. */
export const alongOf = (map, side, m) => add(map.O, side === 'a' ? map.dA : map.dB, m * map.px);

// ─────────────────────────────── the maps of the places ───────────────────────────────

/**
 * WHERE EACH MAP LIES in the scene (the story gives its lengths, `crossing` draws them): the crossing O, the ray of A,
 * the side of the ray of B. The kiosk: A west, E east; the oak: A north, the road [EF] south; the well: the same.
 */
/** Where the oak's start tape can stand, in metres from the oak (north < 0): its two ends stay on the scene. */
export const TAPE_RANGE = [-44, 76];

export const LAYOUT = {
  kiosque: { O: [402, 361], rayA: 206, turn: -1 },
  chene: { O: [500, 330], rayA: 250, turn: 1, px: 3.2 },
  prairie: { O: [480, 335], rayA: 245, turn: 1, px: 3.5 },
};
/** A place's map from its lengths `len` ({ OA, OB, AB, OE, OF }). */
export const mapOf = (id, len) => crossing({ ...LAYOUT[id], ...len });
/**
 * A secondary map (prévoir, varier): its own crossing; 50° at O when no third side is given. Its scale fills the scene:
 * its longer alley (from A to E, or B to F) is about 440 px, never more than 7 px a metre.
 */
export const sideMap = ({ O = [470, 380], rayA = 200, turn = -1, ...len }) => {
  const span = Math.max((len.OA ?? 0) + (len.OE ?? 0), (len.OB ?? 0) + (len.OF ?? 0));
  const px = span ? Math.min(7, 440 / span) : PX;
  return crossing({ O, rayA, turn, px, ...(len.AB ? {} : { angle: 50 }), ...len });
};

/** The ratio a sentence states, kept exact: a / b as a decimal when it ends, else null. */
export const ratio = (a, b) => {
  const v = a / b;
  return Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9 ? Math.round(v * 1000) / 1000 : null;
};
export const txtN = (n) => fr(n);
/** A number in KaTeX, the French comma. */
export const texN = (n) => fr(n).replace(',', '{,}');
export const fracTex = (a, b) => `\\dfrac{${a}}{${b}}`;

// ─────────────────────────────── the drawings ───────────────────────────────

const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const xy = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** The park around a map (PALE): the grass, thin contour lines, a few round bushes in the corners. */
export const parkSvg = (seed = 0) => {
  const lines = [0, 1, 2, 3, 4]
    .map(
      (i) =>
        `<path d="M-20 ${120 + i * 130 + seed * 7}q240 -${50 + i * 8} 480 0t500 ${10 + i * 6}" fill="none" stroke="#dfe7d6" stroke-width="1.6"/>`,
    )
    .join('');
  const bush = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#dcebd0"/><circle cx="${x + r * 0.6}" cy="${y - r * 0.3}" r="${r * 0.7}" fill="#e3f0d8"/>`;
  return `<rect width="${W}" height="${H}" fill="#f1f6ea"/>${lines}${bush(36, 126, 22)}${bush(924, 690, 26)}${bush(40, 686, 20)}${bush(930, 120, 18)}`;
};

/** An ALLEY of the park (a long straight path, pale), from p to q. */
export const alleySvg = (p, q, w = 26) =>
  `<path d="M${xy(p)}L${xy(q)}" stroke="#e8dfc9" stroke-width="${w}" stroke-linecap="round"/><path d="M${xy(p)}L${xy(q)}" stroke="#f6f0e2" stroke-width="${w - 8}" stroke-linecap="round"/>`;
/** A ROAD (place 2's), grey, from p to q. */
export const roadSvg = (p, q) =>
  `<path d="M${xy(p)}L${xy(q)}" stroke="#d9dde6" stroke-width="34" stroke-linecap="round"/><path d="M${xy(p)}L${xy(q)}" stroke="#fff" stroke-width="2" stroke-dasharray="14 12"/>`;

/** A segment of the figure (brand blue), `cls` for its state. */
export const segSvg = (p, q, cls = '') => `<path class="co-seg ${cls}" d="M${xy(p)}L${xy(q)}"/>`;
/** The map's parallel marks: two small arrows on the middle of [pq], pointing from p to q. */
export function arrowsSvg(p, q, cls = '') {
  const m = mid(p, q);
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const one = (k) => {
    const c = add(m, [Math.cos(a), Math.sin(a)], k);
    return `<path d="M-7 -6L3 0L-7 6" transform="translate(${xy(c)}) rotate(${deg(a).toFixed(1)})"/>`;
  };
  return `<g class="co-arrows ${cls}">${one(-5)}${one(5)}</g>`;
}
/** A BALISE (an orange-and-white flag) standing at p, its letter beside it (`dx`, `dy`: where the letter goes). */
export const flagSvg = (p, letter = '', { dx = 14, dy = -16, cls = '', id = '' } = {}) =>
  `<g class="co-flag ${cls}" transform="translate(${xy(p)})"${id ? ` data-co-balise="${id}"` : ''}><circle r="${id ? 22 : 0}" class="co-hit"/><path d="M0 0V-30" stroke="${INK}" stroke-width="2.5"/><path d="M0 -30h16v12h-16z" fill="#f08a24"/><path d="M0 -30l16 12h-16z" fill="#fff"/><circle r="5" fill="${INK}"/>${letter ? `<text class="co-letter" x="${dx}" y="${dy + 24}">${letter}</text>` : ''}</g>`;
/** A point of a map (the crossing O, a traced point): a dot and its letter. */
export const dotSvg = (p, letter = '', { dx = 12, dy = -10, cls = '' } = {}) =>
  `<g class="co-dot ${cls}"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5"/>${letter ? `<text class="co-letter" x="${(p[0] + dx).toFixed(1)}" y="${(p[1] + dy + 6).toFixed(1)}">${letter}</text>` : ''}</g>`;
/**
 * A LENGTH written on the map, beside the middle of [pq]: `side` +1 or −1 (which side of the segment), its text (« 36 m »,
 * or a KaTeX-free name). A white pill under it, so a line never crosses it.
 */
export function lenSvg(p, q, text, { side = 1, off = 22, cls = '', at = 0.5 } = {}) {
  const m = mid(p, q, at);
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const n = [-Math.sin(a) * side, Math.cos(a) * side];
  const c = add(m, n, off);
  const w = 11 + String(text).length * 9.5;
  return `<g class="co-len ${cls}"><rect x="${(c[0] - w / 2).toFixed(1)}" y="${(c[1] - 13).toFixed(1)}" width="${w.toFixed(1)}" height="26" rx="13"/><text x="${c[0].toFixed(1)}" y="${(c[1] + 6).toFixed(1)}">${text}</text></g>`;
}
/** The kiosk (a small round bandstand), the old oak, the old well, the lamp post, the bench: the crossing O's landmark. */
export const kioskSvg = ([x, y]) =>
  `<g class="co-mark"><circle cx="${x}" cy="${y}" r="26" fill="#f5efe1" stroke="#cdbf9e" stroke-width="2"/><path d="M${x - 22} ${y}a22 22 0 0 1 44 0z" fill="#f7d9b9" opacity="0.7"/></g>`;
export const oakSvg = ([x, y]) =>
  `<g class="co-mark"><circle cx="${x}" cy="${y}" r="40" fill="#cfe4c0" opacity="0.85"/><circle cx="${x + 18}" cy="${y - 12}" r="24" fill="#d8eacb"/><circle cx="${x - 16}" cy="${y + 14}" r="22" fill="#c6dfb5" opacity="0.8"/></g>`;
export const wellSvg = ([x, y]) =>
  `<g class="co-mark"><circle cx="${x}" cy="${y}" r="20" fill="#e8e4dc" stroke="#b9b1a1" stroke-width="3"/><circle cx="${x}" cy="${y}" r="10" fill="#c9dcef"/></g>`;
export const postSvg = ([x, y]) =>
  `<g class="co-mark"><circle cx="${x}" cy="${y}" r="16" fill="#eef0f4" stroke="#b9bfcc" stroke-width="2"/><circle cx="${x}" cy="${y}" r="6" fill="#f4dd8a"/></g>`;
export const benchSvg = ([x, y]) =>
  `<g class="co-mark"><rect x="${x - 22}" y="${y - 8}" width="44" height="16" rx="4" fill="#ead8be" stroke="#c4a67f" stroke-width="2"/></g>`;

/** The meadow closed for mowing (place 3): a pale hatched field over [EF], and the tractor while it is closed. */
const MEADOW = [
  [330, 620],
  [720, 612],
  [730, 712],
  [320, 712],
];
export const meadowSvg = (closed) =>
  `<g class="co-meadow${closed ? ' is-closed' : ''}"><polygon points="${pts(MEADOW)}"/>${
    closed
      ? `<g transform="translate(690 650)" class="co-tractor"><rect x="-26" y="-14" width="40" height="26" rx="5"/><rect x="-6" y="-26" width="18" height="14" rx="3"/><circle cx="-18" cy="14" r="9"/><circle cx="10" cy="14" r="7"/></g><path d="M330 616L720 608" class="co-rope"/>`
      : ''
  }</g>`;
/** The hedge beyond a balise: a row of round bushes across the path, at p. */
export const hedgeSvg = (p, a = 0) =>
  `<g class="co-hedge" transform="translate(${xy(p)}) rotate(${a.toFixed(1)})">${[-36, -12, 12, 36].map((y) => `<circle cx="0" cy="${y}" r="15"/>`).join('')}</g>`;
/** The thicket of the lamp post's leg (place 3, goal 3): a pale patch of shrubs. */
export const thicketSvg = (p, q) => {
  const m = mid(p, q);
  return `<g class="co-thicket"><ellipse cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" rx="${(dist(p, q) / 2 + 30).toFixed(1)}" ry="46" transform="rotate(${deg(Math.atan2(q[1] - p[1], q[0] - p[0])).toFixed(1)} ${xy(m)})"/></g>`;
};

/**
 * THE MEASURING WHEEL at p (a wheel on a handle with its counter): `m` the reading; `piece` when he can take it. The
 * handle leans up and to the right, the counter at its top.
 */
export const wheelSvg = (p, m, { piece = false, cls = '' } = {}) =>
  `<g class="co-wheel ${cls}" transform="translate(${xy(p)})"${piece ? ' data-co-piece="wheel"' : ''}><circle r="34" class="co-hit"/><circle r="14" class="co-wheel__rim"/><path d="M-12 0H12M0 -12V12" class="co-wheel__spoke" transform="rotate(${Math.round((m * 41) % 90)})"/><path d="M0 0L34 -44" class="co-wheel__handle"/><rect x="22" y="-76" width="64" height="30" rx="7" class="co-wheel__counter"/><text x="54" y="-55" class="co-wheel__read">${txtN(m)}</text></g>`;
/** The red pin of the tracing paper, at O. */
export const pinSvg = (O) =>
  `<g class="co-pin"><circle cx="${O[0].toFixed(1)}" cy="${O[1].toFixed(1)}" r="8"/><circle cx="${(O[0] - 2).toFixed(1)}" cy="${(O[1] - 2).toFixed(1)}" r="2.5" fill="#fff"/></g>`;

/**
 * THE TRACING PAPER (« calque ») of the triangle OAB, turned by `a` degrees about the pin O: a translucent sheet (a wide
 * round stroke around the triangle), the traced sides dashed, its letters (A′, B′ once turned). `piece`: he can take it.
 */
export function calqueSvg(O, A, B, a, { piece = false, names = ['A', 'B'], turned = false, cls = '' } = {}) {
  const [P, Q] = [rotate(A, O, a), rotate(B, O, a)];
  const tri = pts([O, P, Q]);
  const lab = (p, n) => {
    const v = sub(p, O);
    const k = 20 / (Math.hypot(...v) || 1);
    return `<text class="co-letter co-letter--calque" x="${(p[0] + v[0] * k).toFixed(1)}" y="${(p[1] + v[1] * k + 6).toFixed(1)}">${n}${turned ? '′' : ''}</text>`;
  };
  // on its start the paper lies on the map's own A and B: its letters only once it has moved away from them
  const away = Math.abs(((((a + 180) % 360) + 360) % 360) - 180) > 25;
  return `<g class="co-calque ${cls}"${piece ? ' data-co-piece="calque"' : ''}><polygon class="co-calque__sheet" points="${tri}"/><polygon class="co-calque__trace" points="${tri}"/>${away ? lab(P, names[0]) + lab(Q, names[1]) : ''}</g>`;
}
/** The dotted arc that shows the gesture once: a half-turn about O, its arrow head. */
export const arcSvg = (O, r = 90) =>
  `<path class="co-arc" d="M${O[0] + r} ${O[1]}A${r} ${r} 0 0 1 ${O[0] - r} ${O[1]}"/><path class="co-arc__head" d="M${O[0] - r - 8} ${O[1] - 10}L${O[0] - r} ${O[1] + 4}L${O[0] - r + 9} ${O[1] - 9}"/>`;

/**
 * A LENGTH TAG (Mme Garnier's clipboard, place 2; a denominator of a sheet): a white card with its name and its length,
 * centred at p. `piece`: the id he takes it by.
 */
const TAG = { w: 112, h: 44 };
export const tagSvg = (p, name, len = '', { piece = '', cls = '' } = {}) =>
  `<g class="co-tag ${cls}" transform="translate(${xy(p)})"${piece ? ` data-co-piece="${piece}"` : ''}><rect x="${-TAG.w / 2}" y="${-TAG.h / 2}" width="${TAG.w}" height="${TAG.h}" rx="10"/><text y="7">${name}${len !== '' ? ` = ${txtN(len)}` : ''}</text></g>`;
/** Mme Garnier's clipboard behind the tags, its top-left corner at (x, y). */
export const clipboardSvg = (x, y, h) =>
  `<g class="co-clip"><rect x="${x}" y="${y}" width="150" height="${h}" rx="12"/><rect x="${x + 50}" y="${y - 8}" width="50" height="16" rx="5" class="co-clip__grip"/></g>`;
/**
 * A BRACKET beside a segment (a target he drops a tag on, place 2): the segment [pq] repeated `off` px aside, its name
 * at its middle. `id`: the target's name (`data-co-target`).
 */
export function bracketSvg(p, q, name, { off = 30, side = 1, id = '', cls = '' } = {}) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const n = [-Math.sin(a) * side, Math.cos(a) * side];
  const [P, Q] = [add(p, n, off), add(q, n, off)];
  const m = add(mid(P, Q), n, 18);
  return `<g class="co-bracket ${cls}"${id ? ` data-co-target="${id}"` : ''}><path d="M${xy(add(P, n, -7))}L${xy(P)}L${xy(Q)}L${xy(add(Q, n, -7))}"/><text x="${m[0].toFixed(1)}" y="${(m[1] + 5).toFixed(1)}">${name}</text></g>`;
}
/** Where a bracket lies (its two ends), for the drop and for the bar laid along it. */
export function bracketAt(p, q, { off = 30, side = 1 } = {}) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const n = [-Math.sin(a) * side, Math.cos(a) * side];
  return [add(p, n, off), add(q, n, off)];
}
/** A coloured BAR laid from p toward q for `len` px (a length lying along another). */
export function barSvg(p, q, len, cls = '') {
  const v = sub(q, p);
  const k = len / (Math.hypot(...v) || 1);
  return `<path class="co-bar ${cls}" d="M${xy(p)}L${xy(add(p, v, k))}"/>`;
}

/** THE START TAPE (place 2): a red-and-white rubalise from M to N, with its grip in the middle when he can slide it. */
export const tapeSvg = (M, N, piece = false) => {
  const m = mid(M, N);
  return `<g class="co-tape"${piece ? ' data-co-piece="tape"' : ''}><path d="M${xy(M)}L${xy(N)}" class="co-tape__band"/><path d="M${xy(M)}L${xy(N)}" class="co-tape__red"/>${piece ? `<circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="30" class="co-hit"/><circle cx="${m[0].toFixed(1)}" cy="${m[1].toFixed(1)}" r="14" class="co-grip"/>` : ''}</g>`;
};

/** A SHEET of paper over the map (Timéo's, the control sheet): a white card at (x, y), w × h. */
export const sheetSvg = (x, y, w, h, title = '') =>
  `<g class="co-sheet"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${title ? `<text x="${x + 16}" y="${y + 28}" class="co-sheet__title">${title}</text>` : ''}</g>`;

// ─────────────────────────────── Zéro and the people ───────────────────────────────

const leg = (dx) =>
  `<path d="M${dx} -36v30" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><ellipse cx="${dx}" cy="-4" rx="10" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
/** Zéro on foot (feet on (x, y)): a bib on his chest, a compass in his hand. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-co-zero><g class="co-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M30 18v-10" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="6" r="4" fill="${BLUE}"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="15" y="66" width="30" height="24" rx="3" fill="#fff4e6" stroke="#f08a24" stroke-width="2"/><text x="30" y="84" text-anchor="middle" font-size="15" font-weight="900" fill="#c4610e">7</text>
      <path d="M6 74q-12 10 -8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M54 74q14 4 16 -10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="72" cy="60" r="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M72 53l2 7l-2 7l-2 -7z" fill="#e0405e"/>
    </g></g></g>`;

const LOOK = {
  'Mme Garnier': { top: '#7fb8a4', hair: '#6b4a32', skin: '#e9b892', cap: true },
  Chloé: { top: '#f2a9a0', hair: '#3b2a20', skin: '#d79f7c' },
  Yanis: { top: '#9fb7f4', hair: '#1f1a17', skin: '#b9845f' },
  Timéo: { top: '#f4cf72', hair: '#8a5a34', skin: '#f0c4a2' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top, hair, skin, cap = false, s = 0.8 }) =>
  `<g transform="translate(${x} ${y})" data-co-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${cap ? `<path d="M-22 -136q22 -22 44 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/><path d="M20 -138h14" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>` : ''}
    <circle cx="-7" cy="-127" r="2.6" fill="${INK}"/><circle cx="7" cy="-127" r="2.6" fill="${INK}"/>
    <path d="M-6 -118q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
  </g><text class="co-name" x="0" y="${-128 * s - 32}" text-anchor="middle">${name}</text></g>`;
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });
