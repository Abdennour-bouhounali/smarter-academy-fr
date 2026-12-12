/**
 * « La base nautique » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor (GAME_WORLD.md
 * §0 A2): sand, sea and sky; dark ink and the brand blue for Zéro, the people and what he handles; the roles of the sides
 * in three colours. One viewBox for every place: W × H (kit2d's scene box). Design:
 * docs/reports/DESIGN_2D_CALCULER_UN_ANGLE.md.
 *   le cerf-volant        the beach: a kite on its line tied to a stake, turned about it (the angle at the whole degree),
 *                         its altimeter (L sin α), a protractor, a décamètre (L cos α); the kite club's CALCULATOR —
 *                         six keys, a DEG / RAD mode, « Erreur » above 1, its display cut at six decimals;
 *   la passerelle du port the harbour: the quay's hinge Q, the wall and its tide scale, the pontoon's deck, the gangway QP
 *                         drawn in its true shape at 50 px a metre; a fraction built from tags; a GHOST gangway drawn at
 *                         the angle the fraction gives — it lands on the hinge or on the deck, or it does not;
 *   le cap                the sea chart seen from above (1 km squares, ORTHONORMAL, 52 px a km), the port O and its
 *                         meridian, the buoys, the set square slid up the meridian, the dividers, the boat's route; in
 *                         the cockpit column: Zéro at the tiller, the compass, the autopilot, the compass loupe.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
/** The roles of the sides for the asked angle (the same three colours in every place and bench). */
export const ROLE = { opp: '#e8590c', adj: '#2f9e44', hyp: '#7048e8' };
export const ROLE_NAME = { opp: 'opposé', adj: 'adjacent', hyp: 'hypoténuse' };

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to `d` decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const rad = (a) => (a * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
/** A number as a sentence writes it (« 0,35 », « 20,5 »): a comma, up to `d` decimals. */
export const txtN = (x, d = 4) => fr(x, d);
/** A number in KaTeX (`0{,}35`). */
export const texN = (x, d = 4) => fr(x, d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');

/** THE CALCULATOR'S KEYS: the direct ones start from an angle, the arc ones from a quotient. */
export const KEYS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan'];
export const ARC = { cos: 'acos', sin: 'asin', tan: 'atan' };
export const isArc = (key) => key.startsWith('a');
/**
 * A key pressed on x, as a real calculator does: in DEG mode the direct keys read x as DEGREES and the arc keys give
 * degrees; in RAD mode, radians. « Erreur » (`{ err: true }`) for arcsin or arccos of a number above 1. → { v } | { err }
 */
export function calc(key, x, mode = 'deg') {
  const k = mode === 'deg' ? Math.PI / 180 : 1;
  if (key === 'sin') return { v: Math.sin(x * k) };
  if (key === 'cos') return { v: Math.cos(x * k) };
  if (key === 'tan') return Math.abs(Math.cos(x * k)) < 1e-12 ? { err: true } : { v: Math.tan(x * k) };
  if ((key === 'asin' || key === 'acos') && Math.abs(x) > 1 + 1e-12) return { err: true };
  if (key === 'asin') return { v: Math.asin(clamp(x, -1, 1)) / k };
  if (key === 'acos') return { v: Math.acos(clamp(x, -1, 1)) / k };
  if (key === 'atan') return { v: Math.atan(x) / k };
  return { err: true };
}
/** What the calculator's screen shows: six decimals, CUT, never rounded (« 20,487315 »). */
export function display(v) {
  const t = Math.trunc(v * 1e6 + (v >= 0 ? 1e-7 : -1e-7)) / 1e6;
  return `${t < 0 ? '−' : ''}${Math.abs(t).toFixed(6).replace('.', ',')}`;
}
/** The display in KaTeX, with its dots: `20{,}487315\ldots`. */
export const displayTex = (v) => `${display(v).replace('−', '-').replace(',', '{,}')}\\ldots`;
/** The key's name as the screen writes it: « sin », « sin⁻¹ ». */
export const keyText = (key) => (isArc(key) ? `${key.slice(1)}⁻¹` : key);
/** The key's name in KaTeX: `\sin`, `\sin^{-1}`. */
export const keyTex = (key) => (isArc(key) ? `\\${key.slice(1)}^{-1}` : `\\${key}`);

/** A value rounded to the tenth of a degree. */
export const toTenth = (v) => Math.round(v * 10) / 10;

// ─────────────────────────────── place 1: the kite ───────────────────────────────

/** The stake in the sand; the line is ALWAYS drawn 480 px long (its scale bar follows each kite). */
export const KITE = { x: 160, y: 640, len: 480 };
/** The kite's point at the angle a (degrees above the sand). */
export const kiteAt = (a) => [
  round(KITE.x + KITE.len * Math.cos(rad(a)), 3),
  round(KITE.y - KITE.len * Math.sin(rad(a)), 3),
];
/** The angle of a pointer about the stake, clamped to [0 ; 90], at the WHOLE degree. */
export const angleAt = ([x, y]) => clamp(Math.round(deg(Math.atan2(KITE.y - y, x - KITE.x))), 0, 90);
/** Is the pointer on the kite (within 60 px of it)? */
export const onKite = ([x, y], a) => {
  const [kx, ky] = kiteAt(a);
  return Math.hypot(x - kx, y - ky) <= 60;
};
/** A kite's three instruments at the angle a: the altimeter L sin a, the décamètre L cos a. */
export const altimeter = (L, a) => round(L * Math.sin(rad(a)), 9);
export const decametre = (L, a) => round(L * Math.cos(rad(a)), 9);

/** The beach: pale sky, the sea at the back, the sand in front. */
export const beachDecor = () => `<rect width="${W}" height="${H}" fill="#f6efe0"/>
  <rect width="${W}" height="292" fill="#eef4fb"/>
  <circle cx="860" cy="70" r="34" fill="#fde9b4" opacity="0.7"/>
  <rect y="262" width="${W}" height="52" fill="#d9ebf6"/>
  <path d="M0 268 q40 -6 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="#c4def0" stroke-width="2"/>
  <path d="M0 314 q120 -10 240 0 t240 0 t240 0 t240 0" fill="#efe4cc"/>`;

/** The protractor lying on the sand at the stake: its half-disc, a mark every 10°, the angle's arc. */
function protractorSvg(a) {
  const r = 92;
  let ticks = '';
  for (let t = 0; t <= 90; t += 10) {
    const [c, s] = [Math.cos(rad(t)), Math.sin(rad(t))];
    ticks += `<line x1="${KITE.x + (r - 10) * c}" y1="${KITE.y - (r - 10) * s}" x2="${KITE.x + r * c}" y2="${KITE.y - r * s}" class="bn-tick"/>`;
  }
  const end = [KITE.x + 56 * Math.cos(rad(a)), KITE.y - 56 * Math.sin(rad(a))];
  const arc = a > 0 ? `<path d="M${KITE.x + 56} ${KITE.y} A56 56 0 0 0 ${end[0]} ${end[1]}" class="bn-arc"/>` : '';
  const mid = rad(a / 2);
  return `<g data-bn-protractor><path d="M${KITE.x + r} ${KITE.y} A${r} ${r} 0 0 0 ${KITE.x} ${KITE.y - r} L${KITE.x} ${KITE.y} Z" class="bn-protractor"/>${ticks}${arc}
    <text class="bn-num" x="${KITE.x + 108 * Math.cos(mid) + 4}" y="${a < 14 ? KITE.y + 22 : KITE.y - 108 * Math.sin(mid) + 6}" data-bn-angle="${a}">${txtN(a, 1)}°</text></g>`;
}

/** A kite (a diamond and its tail) at (x, y); `ghost`: a dashed outline. */
const kiteShape = (x, y, cls = '') =>
  `<g class="bn-kite ${cls}" transform="translate(${x} ${y}) rotate(-18)"><path d="M0 -30 L20 0 L0 34 L-20 0 Z"/><path d="M0 -30 L0 34 M-20 0 L20 0" class="bn-kite__ribs"/><path d="M0 34 q8 14 -2 26 q-8 12 4 22" class="bn-kite__tail"/></g>`;

/**
 * The kite on its line and its instruments. `a`: the angle; `L`: the line's length (null: no counter on this kite —
 * its scale follows `scale`); `alt` / `deca`: show the altimeter, the décamètre; `live`: the kite answers the hand;
 * `ghosts`: [{ a, label }] kites flown before, dashed.
 */
export function kiteSvg({
  a = 30,
  L = 20,
  scale = null,
  alt = true,
  deca = false,
  live = false,
  ghosts = [],
  who = '',
}) {
  const len = L ?? scale ?? 20;
  const [kx, ky] = kiteAt(a);
  const foot = [kx, KITE.y];
  let g = '';
  for (const gh of ghosts) {
    const [gx, gy] = kiteAt(gh.a);
    g += `<line x1="${KITE.x}" y1="${KITE.y}" x2="${gx}" y2="${gy}" class="bn-line bn-line--ghost"/>${kiteShape(gx, gy, 'is-ghost')}`;
    if (gh.label)
      g += `<text class="bn-caption bn-caption--halo" x="${gx + 26}" y="${gy - 18}" data-bn-ghost="${gh.a}">${gh.label}</text>`;
  }
  // the triangle the kite makes: stake, kite, the point of the sand under it (the height dashed)
  const height = alt
    ? `<line x1="${kx}" y1="${ky + 34}" x2="${foot[0]}" y2="${foot[1]}" class="bn-height"/><rect x="${foot[0] - 9}" y="${foot[1] - 9}" width="9" height="9" class="bn-right"/>`
    : '';
  const tape = deca
    ? `<g data-bn-deca><rect x="${KITE.x}" y="${KITE.y + 18}" width="${Math.max(0, kx - KITE.x)}" height="10" rx="3" class="bn-tape"/>
      <text class="bn-reading" x="${(KITE.x + kx) / 2}" y="${KITE.y + 50}" text-anchor="middle">décamètre : ${txtN(decametre(len, a), 1)} m</text></g>`
    : '';
  // the altimeter's reading beside the kite (left of it when the kite is near the calculator)
  const left = kx > 470;
  const ax = left ? kx - 172 : kx + 30;
  const ay = Math.max(ky - 14, 100);
  const altText = alt
    ? `<g data-bn-alt><rect x="${ax}" y="${ay - 22}" width="142" height="32" rx="8" class="bn-label"/><text class="bn-reading" x="${ax + 71}" y="${ay}" text-anchor="middle">altimètre : ${txtN(altimeter(len, a), 1)} m</text></g>`
    : '';
  // the reel's counter, and the scale bar: 480 px are the line's length
  const reel = `<g data-bn-reel><circle cx="58" cy="676" r="22" class="bn-reel"/><circle cx="58" cy="676" r="7" class="bn-reel__hub"/>
    <text class="bn-caption" x="88" y="672">ligne : ${L === null ? '?' : `${txtN(L)} m`}</text></g>`;
  const ten = (10 * KITE.len) / len;
  const bar = `<g data-bn-scale><line x1="260" y1="700" x2="${260 + ten}" y2="700" class="bn-scale"/><line x1="260" y1="692" x2="260" y2="708" class="bn-scale"/><line x1="${260 + ten}" y1="692" x2="${260 + ten}" y2="708" class="bn-scale"/><text class="bn-caption" x="${268 + ten}" y="706">10 m</text></g>`;
  const handle = live ? `<circle cx="${kx}" cy="${ky}" r="60" class="bn-hit" data-bn-handle="kite"/>` : '';
  return `<g data-bn-beach data-bn-kite-at="${a}">${g}${protractorSvg(a)}${height}${tape}
    <line x1="${KITE.x}" y1="${KITE.y}" x2="${kx}" y2="${ky}" class="bn-line"/>
    <rect x="${KITE.x - 5}" y="${KITE.y - 22}" width="10" height="34" rx="3" class="bn-stake"/>
    ${kiteShape(kx, ky, live ? 'is-live' : '')}${altText}${reel}${bar}${who}${handle}</g>`;
}

/** The calculator on its towel: its box, its screen, its fraction slots, its keys (≥ 44 px each). */
const CALC = { x: 712, y: 384, w: 220, h: 312 };
/** The fraction's two slots on the calculator (a tag is carried there). */
const SLOTS = {
  num: { x: 766, y: 462, w: 112, h: 30 },
  den: { x: 766, y: 504, w: 112, h: 30 },
};
export const slotCentre = (s) => [SLOTS[s].x + SLOTS[s].w / 2, SLOTS[s].y + SLOTS[s].h / 2];
/** The keys' places: three rows of three (60 × 46). */
const KEY_ROWS = [
  ['sin', 'cos', 'tan'],
  ['asin', 'acos', 'atan'],
  ['mode', 'clear', 'equals'],
];
const keyBox = (key) => {
  const r = KEY_ROWS.findIndex((row) => row.includes(key));
  const c = KEY_ROWS[r].indexOf(key);
  return { x: 724 + c * 68, y: 544 + r * 52, w: 60, h: 46 };
};
const keyLabel = (key, mode) => {
  if (key === 'mode') return `<tspan>${mode === 'deg' ? 'DEG' : 'RAD'}</tspan>`;
  if (key === 'clear') return 'C';
  if (key === 'equals') return '=';
  if (!isArc(key)) return key;
  return `${key.slice(1)}<tspan dy="-8" font-size="13">−1</tspan>`;
};
/**
 * The calculator. `screen`: [expression, result]; `num` / `den`: the values in the fraction's slots (null: empty);
 * `live`: the keys that answer the hand (a list); `slots`: the slots take a tag; `mode`: 'deg' | 'rad'; `err`: the
 * result is « Erreur ».
 */
export function calcSvg({
  screen = ['', '0'],
  num = null,
  den = null,
  live = [],
  slots = false,
  mode = 'deg',
  lit = null,
} = {}) {
  const { x, y, w, h } = CALC;
  let keys = '';
  for (const row of KEY_ROWS)
    for (const key of row) {
      const b = keyBox(key);
      const on = live.includes(key);
      const small = isArc(key)
        ? `<text class="bn-key__small" x="${b.x + b.w / 2}" y="${b.y + 40}" text-anchor="middle">arc${key.slice(1)}</text>`
        : '';
      keys += `<g class="bn-key ${on ? 'is-live' : ''} ${lit === key ? 'is-lit' : ''} ${key === 'mode' ? 'bn-key--mode' : ''}" data-bn-key="${key}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="9"/>
        <text class="bn-key__text" x="${b.x + b.w / 2}" y="${b.y + (isArc(key) ? 22 : 29)}" text-anchor="middle">${keyLabel(key, mode)}</text>${small}</g>`;
    }
  const slot = (s, v) =>
    `<rect x="${SLOTS[s].x}" y="${SLOTS[s].y}" width="${SLOTS[s].w}" height="${SLOTS[s].h}" rx="7" class="bn-slot ${slots ? 'is-live' : ''} ${v === null ? '' : 'is-full'}" data-bn-slot="${s}"/>
     <text class="bn-slot__text" x="${SLOTS[s].x + SLOTS[s].w / 2}" y="${SLOTS[s].y + 22}" text-anchor="middle">${v === null ? '' : txtN(v)}</text>`;
  return `<g data-bn-calc><rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" rx="14" class="bn-towel"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" class="bn-calc"/>
    <rect x="724" y="396" width="196" height="58" rx="8" class="bn-screen"/>
    <text class="bn-screen__mode" x="912" y="410" text-anchor="end">${mode === 'deg' ? 'DEG' : 'RAD'}</text>
    <text class="bn-screen__expr" x="732" y="414">${screen[0]}</text>
    <text class="bn-screen__value ${screen[1] === 'Erreur' ? 'is-err' : ''}" x="912" y="446" text-anchor="end" data-bn-display>${screen[1]}</text>
    ${slot('num', num)}<line x1="760" y1="498" x2="884" y2="498" class="bn-bar"/>${slot('den', den)}
    <text class="bn-caption" x="730" y="502">( </text><text class="bn-caption" x="890" y="502"> )</text>
    ${keys}</g>`;
}

/** A measure's TAG he carries into a fraction: its caption above, its value inside (`?`: nobody knows it). */
export const tagSvg = (id, x, y, caption, value, { live = false, used = false, unit = 'm' } = {}) =>
  `<g class="bn-tag ${live ? 'is-live' : ''} ${used ? 'is-used' : ''} ${value === null ? 'is-unknown' : ''}" data-bn-piece="${id}">
    <text class="bn-tag__cap" x="${x}" y="${y - 24}" text-anchor="middle">${caption}</text>
    <rect x="${x - 48}" y="${y - 18}" width="96" height="36" rx="10"/>
    <text class="bn-tag__text" x="${x}" y="${y + 7}" text-anchor="middle">${value === null ? '?' : `${txtN(value)} ${unit}`}</text></g>`;
/** The same tag, held in the hand (no caption). */
export const heldTagSvg = (x, y, value, unit = 'm') =>
  `<g class="bn-tag is-held"><rect x="${x - 48}" y="${y - 18}" width="96" height="36" rx="10"/><text class="bn-tag__text" x="${x}" y="${y + 7}" text-anchor="middle">${value === null ? '?' : `${txtN(value)} ${unit}`}</text></g>`;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1, in his orange life jacket. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-bn-zero><g class="bn-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M12 62 h36 v26 q-18 10 -36 0 z" fill="${ORANGE}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;
/** Zéro SITTING at the tiller (the cockpit column), drawn big: 150 px at scale 1, the tiller in his hand. */
export const zeroSeatedSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-bn-zero><g class="bn-zero">
    <path d="M-12 -6 h40 M28 -6 v-2" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(-30 -112)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="80" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M12 64 h36 v26 q-18 10 -36 0 z" fill="${ORANGE}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M54 76 q22 0 40 -10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g>
    <line x1="64" y1="-46" x2="120" y2="-22" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', hat = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-bn-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#e9dcc0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${hat ? `<path d="M-22 -138q22 -26 44 0z" fill="${hat}" stroke="${INK}" stroke-width="2.5"/><rect x="-30" y="-140" width="60" height="6" rx="3" fill="${hat}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="bn-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  Lou: { top: '#bfe3c8', hair: '#3b2a20', skin: '#d9a57f' },
  Yanis: { top: '#f3df9c', hair: '#1f1a1a', skin: '#b98563', hat: '#ffffff' },
  'Mme Kerbrat': { top: '#c9d6f5', hair: '#7a7f8c', hat: '#1f3a75' },
  Sacha: { top: '#f6c6a8', hair: '#8a5a2b', hat: '#ffd23f' },
  Tom: { top: '#e2d1f3', hair: '#4a2f22' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.6) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 2: the gangway ───────────────────────────────

/** The harbour at 50 px a metre: the hinge Q on the quay; the wall goes down from it; the deck is H's level. */
const PORT = { k: 50, qx: 150, qy: 300 };
/** The three points of a gangway: Q (the hinge), H (the deck at the wall), P (its foot on the deck). */
export const portPoints = (qh, hp) => ({
  Q: [PORT.qx, PORT.qy],
  H: [PORT.qx, round(PORT.qy + PORT.k * qh, 3)],
  P: [round(PORT.qx + PORT.k * hp, 3), round(PORT.qy + PORT.k * qh, 3)],
});
/** The sides' roles for the asked corner: at P the drop is opposite; at Q it touches the angle, adjacent. */
const rolesAt = (corner) =>
  corner === 'P' ? { QH: 'opp', HP: 'adj', QP: 'hyp' } : { QH: 'adj', HP: 'opp', QP: 'hyp' };
/** The quotient of a line from a corner's roles: cos adj/hyp, sin opp/hyp, tan opp/adj (the sides' names). */
export const sidesOf = (line, corner) => {
  const r = rolesAt(corner);
  const side = (role) => Object.keys(r).find((s) => r[s] === role);
  return { cos: [side('adj'), side('hyp')], sin: [side('opp'), side('hyp')], tan: [side('opp'), side('adj')] }[line];
};
/** The angle at the corner of a right triangle QHP (right angle at H) from its two legs, in degrees. */
export const angleOfPort = (corner, qh, hp) => (corner === 'P' ? deg(Math.atan(qh / hp)) : deg(Math.atan(hp / qh)));

/**
 * A GHOST gangway drawn at the angle `a` from the asked corner. From P: up towards the wall, `len` long when the plate's
 * length is known, else as far as the wall; from Q: hanging from the hinge, `len` long, else down to the deck. → { end:
 * [x, y] in metres from H (x to the right, y up), lands } — it lands when its end is the other corner (within 1 cm).
 */
export function ghostOf({ corner, a, qh, hp, len = null }) {
  const t = rad(a);
  if (corner === 'P') {
    const end = len !== null ? [hp - len * Math.cos(t), len * Math.sin(t)] : [0, hp * Math.tan(t)];
    return { end: end.map((v) => round(v, 6)), lands: Math.hypot(end[0], end[1] - qh) <= 0.01 };
  }
  const end = len !== null ? [len * Math.sin(t), qh - len * Math.cos(t)] : [qh * Math.tan(t), 0];
  return { end: end.map((v) => round(v, 6)), lands: Math.hypot(end[0] - hp, end[1]) <= 0.01 };
}

/** The harbour's decor: the sky, the quay and its wall, the water. */
export const portDecor = () => `<rect width="${W}" height="${H}" fill="#e3f0f8"/>
  <rect width="${W}" height="${PORT.qy}" fill="#eef4fb"/>
  <rect x="0" y="${PORT.qy - 6}" width="${PORT.qx}" height="${H}" fill="#e6e1d6"/>
  <rect x="0" y="${PORT.qy - 10}" width="${PORT.qx + 4}" height="10" fill="#d4cdbd"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<line x1="0" y1="${PORT.qy + 40 + i * 50}" x2="${PORT.qx}" y2="${PORT.qy + 40 + i * 50}" stroke="#dbd5c6" stroke-width="2"/>`).join('')}
  <path d="M${PORT.qx} 640 q60 -8 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0" fill="none" stroke="#cfe3f0" stroke-width="2"/>`;

/**
 * The harbour: the wall's tide scale, the pontoon's deck, the gangway QP and its plate, the dial at the hinge, the roles'
 * colours for the asked corner, a ghost. `plate` / `scale` / `deck`: the known measures (null: « ? » on its object);
 * `asked`: 'P' | 'Q' | null; `ghost`: { corner, a, len, lands } | null; `dial`: the angle with the wall shown at the hinge
 * (null: none); `hidden`: a boat moored against the wall hides the tide scale; `tap`: the corners answer the hand.
 */
export function portSvg({
  qh,
  hp,
  asked = 'P',
  ghost = null,
  dial = null,
  hidden = false,
  tap = false,
  roles = true,
  who: people = '',
}) {
  const { Q, H: Hh, P } = portPoints(qh, hp);
  const k = PORT.k;
  const r = rolesAt(asked ?? 'P');
  const col = (s) => (roles && asked ? ROLE[r[s]] : BLUE);
  // the tide scale painted on the wall, a mark every 0,5 m from the quay down
  let scale = '';
  for (let m = 0; m <= 4 + 1e-9; m += 0.5) {
    const y = PORT.qy + k * m;
    scale += `<line x1="${PORT.qx - (m % 1 ? 10 : 18)}" y1="${y}" x2="${PORT.qx}" y2="${y}" class="bn-tick"/>`;
    if (!(m % 1) && m)
      scale += `<text class="bn-num bn-num--small" x="${PORT.qx - 22}" y="${y + 5}" text-anchor="end">${m}</text>`;
  }
  const boat = hidden
    ? `<g data-bn-boat><path d="M${PORT.qx + 2} ${Hh[1] - 60} h160 q-10 52 -60 60 h-100 z" class="bn-hull"/><rect x="${PORT.qx + 40}" y="${Hh[1] - 96}" width="70" height="36" rx="6" class="bn-cabin"/></g>`
    : '';
  const deck = `<rect x="${PORT.qx}" y="${Hh[1]}" width="${W - PORT.qx}" height="18" class="bn-deck"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((i) => `<line x1="${PORT.qx + i * 50}" y1="${Hh[1]}" x2="${PORT.qx + i * 50}" y2="${Hh[1] + 18}" class="bn-deck__joint"/>`).join('')}
    <rect x="${PORT.qx + 30}" y="${Hh[1] + 18}" width="60" height="26" class="bn-float"/><rect x="${W - 140}" y="${Hh[1] + 18}" width="60" height="26" class="bn-float"/>`;
  const side = (a, b, s, w = 6) =>
    `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col(s)}" stroke-width="${w}" stroke-linecap="round" data-bn-side="${s}"/>`;
  const right = `<rect x="${Hh[0]}" y="${Hh[1] - 14}" width="14" height="14" class="bn-right"/>`;
  // the asked angle's arc
  let arc = '';
  if (asked === 'P') {
    const t = Math.atan2(qh, hp);
    arc = `<path d="M${P[0] - 46} ${P[1]} A46 46 0 0 1 ${P[0] - 46 * Math.cos(t)} ${P[1] - 46 * Math.sin(t)}" class="bn-arc"/>`;
  } else if (asked === 'Q') {
    const t = Math.atan2(hp, qh);
    arc = `<path d="M${Q[0]} ${Q[1] + 46} A46 46 0 0 0 ${Q[0] + 46 * Math.sin(t)} ${Q[1] + 46 * Math.cos(t)}" class="bn-arc"/>`;
  }
  const labels = `<text class="bn-point" x="${Q[0] + 10}" y="${Q[1] - 12}">Q</text><text class="bn-point" x="${Hh[0] + 10}" y="${Hh[1] + 40}">H</text><text class="bn-point" x="${P[0] - 6}" y="${P[1] + 40}">P</text>`;
  // the corners he taps to move the asked angle
  const taps = tap
    ? `<circle cx="${P[0]}" cy="${P[1]}" r="34" class="bn-corner ${asked === 'P' ? 'is-on' : ''}" data-bn-corner="P"/><circle cx="${Q[0]}" cy="${Q[1]}" r="34" class="bn-corner ${asked === 'Q' ? 'is-on' : ''}" data-bn-corner="Q"/>`
    : '';
  const dialSvg =
    dial === null
      ? ''
      : `<g data-bn-dial="${round(dial, 1)}"><circle cx="${Q[0]}" cy="${Q[1] - 40}" r="26" class="bn-dial"/><line x1="${Q[0]}" y1="${Q[1] - 40}" x2="${Q[0] + 20 * Math.sin(rad(dial))}" y2="${Q[1] - 40 + 20 * Math.cos(rad(dial))}" class="bn-dial__hand"/><text class="bn-caption bn-caption--halo" x="${Q[0] + 32}" y="${Q[1] - 34}">cadran : ${txtN(dial, 1)}°</text></g>`;
  let gh = '';
  if (ghost) {
    const { end } = ghostOf({ corner: ghost.corner, a: ghost.a, qh, hp, len: ghost.len });
    const from = ghost.corner === 'P' ? P : Q;
    const to = [round(PORT.qx + k * end[0], 3), round(Hh[1] - k * end[1], 3)];
    gh = `<g data-bn-ghost="${ghost.lands ? 'lands' : 'misses'}"><line x1="${from[0]}" y1="${from[1]}" x2="${to[0]}" y2="${to[1]}" class="bn-ghost ${ghost.lands ? 'is-ok' : 'is-no'}"/><circle cx="${to[0]}" cy="${to[1]}" r="7" class="bn-ghost__end ${ghost.lands ? 'is-ok' : 'is-no'}"/></g>`;
  }
  return `<g data-bn-port>${scale}${deck}${side(Q, Hh, 'QH', 5)}${side(Hh, P, 'HP', 5)}
    <circle cx="${Q[0]}" cy="${Q[1]}" r="9" class="bn-hinge"/>${side(Q, P, 'QP', 9)}${right}${arc}${boat}${labels}${dialSvg}${people}${gh}${taps}</g>`;
}

/** The fraction of place 2 and place 3, drawn in the scene: three names he taps, two slots a tag is carried into. Its
 * panel's top-left corner is `at` (place 2: over the harbour's sky; place 3: the chart's east, where no buoy is). */
export const FRAC_AT = { port: [660, 64], chart: [478, 214] };
const NAMES = ['cos', 'sin', 'tan'];
export const fracLayout = ([x, y]) => ({
  panel: { x, y, w: 260, h: 196 },
  num: { x: x + 140, y: y + 58, w: 104, h: 34 },
  den: { x: x + 140, y: y + 112, w: 104, h: 34 },
  name: (n) => ({ x: x + 10 + NAMES.indexOf(n) * 82, y: y + 10, w: 76, h: 36 }),
  bar: [x + 134, y + 104, x + 250],
  label: [x + 72, y + 104],
});
export const fracCentre = (at, s) => {
  const r = fracLayout(at)[s];
  return [r.x + r.w / 2, r.y + r.h / 2];
};
/** The fraction panel: `name` chosen (null: none), the slots' values (null: empty), what answers the hand. */
export function fracSvg({
  at,
  name = null,
  num = null,
  den = null,
  names = false,
  slots = false,
  unit = 'm',
  result = '',
}) {
  const L = fracLayout(at);
  let out = `<g data-bn-frac><rect x="${L.panel.x}" y="${L.panel.y}" width="${L.panel.w}" height="${L.panel.h}" rx="14" class="bn-panel"/>`;
  for (const n of NAMES) {
    const b = L.name(n);
    out += `<g class="bn-name-key ${names ? 'is-live' : ''} ${name === n ? 'is-on' : ''}" data-bn-name="${n}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="9"/><text x="${b.x + b.w / 2}" y="${b.y + 25}" text-anchor="middle" class="bn-key__text">${n}</text></g>`;
  }
  const slot = (s, v) =>
    `<rect x="${L[s].x}" y="${L[s].y}" width="${L[s].w}" height="${L[s].h}" rx="8" class="bn-slot ${slots ? 'is-live' : ''} ${v === null ? '' : 'is-full'}" data-bn-fslot="${s}"/><text class="bn-slot__text" x="${L[s].x + L[s].w / 2}" y="${L[s].y + 24}" text-anchor="middle">${v === null ? '' : `${txtN(v)} ${unit}`}</text>`;
  out += `${slot('num', num)}<line x1="${L.bar[0]}" y1="${L.bar[1]}" x2="${L.bar[2]}" y2="${L.bar[1]}" class="bn-bar"/>${slot('den', den)}`;
  out += `<text class="bn-reading" x="${L.panel.x + L.panel.w / 2}" y="${L.panel.y + L.panel.h - 12}" text-anchor="middle" data-bn-result>${result}</text></g>`;
  return out;
}

// ─────────────────────────────── place 3: the chart ───────────────────────────────

/** The chart: the port O at its bottom left, 52 px a km on BOTH axes, 14 km east and 12 km north. */
export const CHART = { k: 52, ox: 10, oy: 690, east: 14, north: 12 };
/** A point of the chart (km east, km north) → the scene. */
export const cx = (e) => round(CHART.ox + CHART.k * e, 3);
export const cy = (n) => round(CHART.oy - CHART.k * n, 3);
/** The cap of a buoy (from the north, clockwise; every buoy is north-east of the port). */
export const capOf = (e, n) => deg(Math.atan2(e, n));
export const distOf = (e, n) => Math.hypot(e, n);
/** The miss, in metres, of a boat on cap c towards a buoy at (e, n): D sin|Δ| (the route passes beside it). */
export const missOf = (e, n, c) => round(distOf(e, n) * 1000 * Math.sin(Math.abs(rad(c - capOf(e, n)))), 6);
/** The buoy's circle: a boat passing within 70 m of it touches it. */
const BUOY_R = 70;
/** The set square's height for a pointer's y: every km, and the buoy's height within 0,3 km (a strong snap). */
export function squareAt(py, magnet = null) {
  const n = clamp((CHART.oy - py) / CHART.k, 0, CHART.north);
  if (magnet !== null && Math.abs(n - magnet) <= 0.3) return magnet;
  return clamp(Math.round(n), 0, CHART.north);
}
/** The dividers' tip for a pointer: the buoy's place within 0,6 km, else the point itself (km). */
export function dividersAt([x, y], buoy) {
  const p = [(x - CHART.ox) / CHART.k, (CHART.oy - y) / CHART.k];
  if (buoy && Math.hypot(p[0] - buoy[0], p[1] - buoy[1]) <= 0.6) return [...buoy];
  return [round(clamp(p[0], 0, CHART.east), 2), round(clamp(p[1], 0, CHART.north), 2)];
}

/** The sea seen from above: pale water, the 1 km grid, the meridian through O, the port. */
export const chartDecor = () => {
  let grid = '';
  for (let e = 0; e <= CHART.east; e += 1)
    grid += `<line x1="${cx(e)}" y1="${cy(0)}" x2="${cx(e)}" y2="${cy(CHART.north)}" class="${e % 5 ? 'bn-grid' : 'bn-grid bn-grid--big'}"/>`;
  for (let n = 0; n <= CHART.north; n += 1)
    grid += `<line x1="${cx(0)}" y1="${cy(n)}" x2="${cx(CHART.east)}" y2="${cy(n)}" class="${n % 5 ? 'bn-grid' : 'bn-grid bn-grid--big'}"/>`;
  return `<rect width="${W}" height="${H}" fill="#f2f6fb"/><rect x="${cx(0)}" y="${cy(CHART.north)}" width="${CHART.k * CHART.east}" height="${CHART.k * CHART.north}" fill="#e3f0f9"/>${grid}
  <path d="M${cx(0)} ${cy(0)} q30 -4 52 6 q20 10 30 0 l0 18 h-82 z" fill="#efe4cc"/>`;
};

/**
 * The chart's things: the meridian, the port O, the buoys ([{ id, at: [e, n], color, label }]), the set square at the
 * height `sq` (null: on the chart's edge), the lit triangle OHB (`tri`: the buoy, its legs' readings), the dividers, the
 * boat's routes ([{ cap, d, cls }]), the boat. A route ends where the boat stops.
 */
export function chartSvg({
  buoys = [],
  sq = null,
  sqLive = false,
  tri = null,
  divs = null,
  divLive = false,
  routes = [],
  boat = null,
  scaleBar = true,
}) {
  let out = `<line x1="${cx(0)}" y1="${cy(0)}" x2="${cx(0)}" y2="${cy(CHART.north)}" class="bn-meridian"/><text class="bn-caption bn-caption--halo" x="${cx(0) + 8}" y="${cy(CHART.north) + 18}">N ↑ méridien</text>`;
  if (scaleBar)
    out += `<g data-bn-scale><line x1="${cx(5)}" y1="${cy(0) - 14}" x2="${cx(6)}" y2="${cy(0) - 14}" class="bn-scale"/><text class="bn-caption" x="${cx(6) + 8}" y="${cy(0) - 8}">1 km</text></g>`;
  for (const r of routes) {
    const end = [r.d * Math.sin(rad(r.cap)), r.d * Math.cos(rad(r.cap))];
    out += `<line x1="${cx(0)}" y1="${cy(0)}" x2="${cx(end[0])}" y2="${cy(end[1])}" class="bn-route ${r.cls ?? ''}" data-bn-route="${round(r.cap, 2)}"/>`;
  }
  if (tri) {
    const [e, n] = tri.at;
    out += `<g data-bn-tri><polygon points="${cx(0)},${cy(0)} ${cx(0)},${cy(n)} ${cx(e)},${cy(n)}" class="bn-tri"/>
      <rect x="${cx(0)}" y="${cy(n)}" width="12" height="12" class="bn-right"/>
      <text class="bn-reading bn-caption--halo" x="${cx(0) + 10}" y="${(cy(0) + cy(n)) / 2}">${tri.oh}</text>
      <text class="bn-reading bn-caption--halo" x="${(cx(0) + cx(e)) / 2}" y="${cy(n) - 12}" text-anchor="middle">${tri.hb}</text>
      <text class="bn-point" x="${cx(0) - 2}" y="${cy(n) - 10}">H</text></g>`;
  }
  out += `<text class="bn-point" x="${cx(0) + 6}" y="${cy(0) - 10}">O</text><circle cx="${cx(0)}" cy="${cy(0)}" r="6" class="bn-port"/>`;
  for (const b of buoys)
    out += `<g data-bn-buoy="${b.id}"><circle cx="${cx(b.at[0])}" cy="${cy(b.at[1])}" r="9" fill="${b.color}" class="bn-buoy"/><text class="bn-caption bn-caption--halo" x="${cx(b.at[0]) + 14}" y="${cy(b.at[1]) - 8}">${b.label ?? ''}</text></g>`;
  if (sq !== null || sqLive) {
    const n = sq ?? 0;
    const y = cy(n);
    out += `<g class="bn-square ${sqLive ? 'is-live' : ''}" data-bn-handle="square" data-bn-square="${n}"><polygon points="${cx(0)},${y} ${cx(0)},${y + 130} ${cx(0) + 130},${y}" class="bn-square__body"/><polygon points="${cx(0) + 18},${y + 18} ${cx(0) + 18},${y + 74} ${cx(0) + 74},${y + 18}" class="bn-square__hole"/>
      <line x1="${cx(0)}" y1="${y}" x2="${cx(CHART.east)}" y2="${y}" class="bn-square__leg"/>
      <rect x="${cx(0) - 30}" y="${y - 30}" width="190" height="${y + 160 > cy(0) ? cy(0) - y + 30 : 190}" class="bn-hit"/></g>`;
  }
  if (divs) {
    const tip = divs.tip;
    out += `<g class="bn-dividers ${divLive ? 'is-live' : ''}" data-bn-dividers><line x1="${cx(0)}" y1="${cy(0)}" x2="${cx(tip[0]) / 2 + cx(0) / 2 - 20}" y2="${(cy(tip[1]) + cy(0)) / 2 - 40}" class="bn-dividers__arm"/><line x1="${cx(tip[0]) / 2 + cx(0) / 2 - 20}" y1="${(cy(tip[1]) + cy(0)) / 2 - 40}" x2="${cx(tip[0])}" y2="${cy(tip[1])}" class="bn-dividers__arm"/>
      <circle cx="${cx(tip[0])}" cy="${cy(tip[1])}" r="8" class="bn-dividers__tip"/>${divs.text ? `<text class="bn-reading bn-caption--halo" x="${cx(tip[0]) + 14}" y="${cy(tip[1]) + 24}">${divs.text}</text>` : ''}
      ${divLive ? `<circle cx="${cx(tip[0])}" cy="${cy(tip[1])}" r="34" class="bn-hit" data-bn-handle="dividers"/>` : ''}</g>`;
  }
  if (boat) {
    const p = [boat.d * Math.sin(rad(boat.cap)), boat.d * Math.cos(rad(boat.cap))];
    out += `<g data-bn-boat transform="translate(${cx(p[0])} ${cy(p[1])}) rotate(${boat.cap})"><path d="M0 -16 q10 12 8 26 h-16 q-2 -14 8 -26 z" class="bn-boat"/></g>`;
  }
  return `<g data-bn-chart>${out}</g>`;
}

/**
 * The ARRIVAL'S LOUPE around a buoy: its 70 m circle, the boat's route passing at `miss` metres from it (0,35 px a
 * metre), the miss written. Drawn in the chart's free corner (south-east, where no buoy floats).
 */
const ARRIVAL = { x: 610, y: 560, r: 100, k: 0.35 };
export function arrivalSvg(miss, cap, touched) {
  const { x, y, r, k } = ARRIVAL;
  const t = rad(cap);
  const dir = [Math.sin(t), -Math.cos(t)];
  const nrm = [Math.cos(t), Math.sin(t)];
  const off = clamp(miss * k, 0, r - 6);
  const a = [x + nrm[0] * off - dir[0] * r, y + nrm[1] * off - dir[1] * r];
  const b = [x + nrm[0] * off + dir[0] * r * 0.4, y + nrm[1] * off + dir[1] * r * 0.4];
  return `<g data-bn-arrival="${Math.round(miss)}"><circle cx="${x}" cy="${y}" r="${r + 6}" class="bn-loupe__rim"/><circle cx="${x}" cy="${y}" r="${r}" class="bn-loupe"/>
    <circle cx="${x}" cy="${y}" r="${BUOY_R * k}" class="bn-buoy-zone"/><circle cx="${x}" cy="${y}" r="7" class="bn-buoy" fill="#f5c518"/>
    <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="bn-route ${touched ? 'is-ok' : 'is-no'}"/>
    <path d="M0 -10 q7 8 6 18 h-12 q-1 -10 6 -18 z" class="bn-boat" transform="translate(${b[0]} ${b[1]}) rotate(${cap})"/>
    <text class="bn-reading bn-caption--halo" x="${x}" y="${y + r + 28}" text-anchor="middle">${touched ? 'bouée touchée' : 'à côté'} : ${Math.round(miss)} m</text></g>`;
}

/**
 * THE COMPASS LOUPE (the cockpit column): the ring between `lo` and `hi` magnified, marked every `step`; the exact
 * value a fine red NEEDLE (null: none), his heading a blue MARK (null: none); `live`: the needle answers the hand.
 */
export const LOUPE = { x: 752, y: 560, w: 196, h: 120 };
export const loupeX = (v, lo, hi) => round(LOUPE.x + 10 + ((v - lo) / (hi - lo)) * (LOUPE.w - 20), 3);
export const loupeValue = (px, lo, hi, step) => {
  const v = lo + ((px - LOUPE.x - 10) / (LOUPE.w - 20)) * (hi - lo);
  return round(clamp(Math.round(v / step) * step, lo, hi), 6);
};
export function compassLoupeSvg({ lo, hi, step, needle = null, mark = null, live = false, label = '' }) {
  const { x, y, w, h } = LOUPE;
  let ticks = '';
  const n = Math.round((hi - lo) / step);
  for (let i = 0; i <= n; i += 1) {
    const v = round(lo + i * step, 6);
    const big = Math.abs(v * (step < 0.1 ? 10 : 1) - Math.round(v * (step < 0.1 ? 10 : 1))) < 1e-9;
    const X = loupeX(v, lo, hi);
    ticks += `<line x1="${X}" y1="${y + 46}" x2="${X}" y2="${y + (big ? 76 : 62)}" class="bn-tick"/>`;
    if (big)
      ticks += `<text class="bn-num bn-num--small" x="${X}" y="${y + 94}" text-anchor="middle">${txtN(v, 2)}</text>`;
  }
  const nd =
    needle === null
      ? ''
      : `<line x1="${loupeX(needle, lo, hi)}" y1="${y + 30}" x2="${loupeX(needle, lo, hi)}" y2="${y + 82}" class="bn-needle" data-bn-needle="${needle}"/>${live ? `<rect x="${loupeX(needle, lo, hi) - 22}" y="${y + 20}" width="44" height="72" class="bn-hit" data-bn-handle="needle"/>` : ''}`;
  const mk =
    mark === null
      ? ''
      : `<path d="M${loupeX(mark, lo, hi)} ${y + 44} l-9 -14 h18 z" class="bn-mark" data-bn-mark="${mark}"/>`;
  return `<g data-bn-loupe><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" class="bn-panel"/><text class="bn-caption" x="${x + 12}" y="${y + 22}">${label}</text>${ticks}${mk}${nd}</g>`;
}

/** The compass rose (the cockpit column): the north up, the boat's heading `cap` a needle, its whole degree written. */
const ROSE = { x: 850, y: 318, r: 66 };
export function roseSvg(cap = null, text = '') {
  const { x, y, r } = ROSE;
  let ticks = '';
  for (let t = 0; t < 360; t += 10)
    ticks += `<line x1="${x + (r - (t % 90 ? 6 : 12)) * Math.sin(rad(t))}" y1="${y - (r - (t % 90 ? 6 : 12)) * Math.cos(rad(t))}" x2="${x + r * Math.sin(rad(t))}" y2="${y - r * Math.cos(rad(t))}" class="bn-tick"/>`;
  const hand =
    cap === null
      ? ''
      : `<line x1="${x}" y1="${y}" x2="${x + (r - 14) * Math.sin(rad(cap))}" y2="${y - (r - 14) * Math.cos(rad(cap))}" class="bn-rose__hand"/>`;
  return `<g data-bn-rose><circle cx="${x}" cy="${y}" r="${r + 8}" class="bn-rose__rim"/><circle cx="${x}" cy="${y}" r="${r}" class="bn-rose"/>${ticks}<text class="bn-num bn-num--small" x="${x}" y="${y - r + 26}" text-anchor="middle">N</text>${hand}<circle cx="${x}" cy="${y}" r="5" fill="${INK}"/>
    <text class="bn-caption" x="${x}" y="${y + r + 30}" text-anchor="middle">compas${text ? ` : ${text}` : ''}</text></g>`;
}
/** The autopilot's screen: its heading to the tenth. */
export const autopilotSvg = (text = '— , —') =>
  `<g data-bn-autopilot><rect x="760" y="456" width="180" height="58" rx="10" class="bn-pilot"/><text class="bn-caption bn-pilot__cap" x="770" y="476">pilote automatique</text><text class="bn-pilot__text" x="930" y="504" text-anchor="end">${text}</text></g>`;
/** The cockpit column: the boat's side, the tiller, Zéro sitting at it. */
export const cockpitSvg = () =>
  `<g data-bn-cockpit><rect x="744" y="0" width="${W - 744}" height="${H}" fill="#f7f2e6"/><line x1="744" y1="0" x2="744" y2="${H}" stroke="#d9cfb8" stroke-width="3"/>
    <path d="M752 244 h196 v-18 q-98 -22 -196 0 z" fill="#e9dfc6"/></g>`;

/** The opening question's situation: the gangway, its plate's 6 m, the tide scale's 2,5 m, the angle « ? ». */
export function hookSvg() {
  const k = 26;
  const Q = [70, 40];
  const qh = 2.5;
  const hp = Math.sqrt(36 - qh * qh);
  const Hh = [70, 40 + k * qh];
  const P = [70 + k * hp, 40 + k * qh];
  return `<rect width="480" height="190" rx="14" fill="#eef4fb"/><rect x="0" y="${Hh[1]}" width="480" height="${190 - Hh[1]}" fill="#e3f0f8"/>
    <rect x="0" y="30" width="70" height="160" fill="#e6e1d6"/><rect x="70" y="${Hh[1]}" width="400" height="12" fill="#d8c3a0"/>
    <line x1="${Q[0]}" y1="${Q[1]}" x2="${P[0]}" y2="${P[1]}" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/>
    <line x1="${Q[0]}" y1="${Q[1]}" x2="${Hh[0]}" y2="${Hh[1]}" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="${Q[0]}" cy="${Q[1]}" r="6" fill="${INK}"/>
    <text x="${(Q[0] + P[0]) / 2 + 8}" y="${(Q[1] + P[1]) / 2 - 10}" font-size="17" font-weight="800" fill="${INK}">passerelle : 6 m</text>
    <text x="12" y="${(Q[1] + Hh[1]) / 2 + 6}" font-size="16" font-weight="800" fill="${INK}">2,5 m</text>
    <path d="M${P[0] - 40} ${P[1]} A40 40 0 0 1 ${P[0] - 40 * Math.cos(Math.atan2(qh, hp))} ${P[1] - 40 * Math.sin(Math.atan2(qh, hp))}" fill="none" stroke="${ORANGE}" stroke-width="3"/>
    <text x="${P[0] - 70}" y="${P[1] - 8}" font-size="18" font-weight="900" fill="${ORANGE}">?</text>
    <text x="${P[0] + 10}" y="${P[1] + 34}" font-size="15" font-weight="800" fill="#4a5578">ponton</text>`;
}
