/**
 * « La soirée des talents » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the theatre's wall, curtains and stage; dark ink and the brand blue for Zéro, the people and
 * what he handles. One viewBox for every place: W × H (kit2d's scene box).
 * THE PIECES: a spectator's secret number sealed in an ENVELOPE is the letter (a number nobody on stage knows); a loose
 * number CARD is worth 1. So a tray holding 1 envelope and 5 cards is x + 5, and two such trays are 2(x + 5).
 *   place A  pieces PUT on a tray, the tray COPIED, cards taken away, one of two equal trays given: a programme;
 *   place B  ROPES tied from each term of a bracket to each term of the other, the product cards GATHERED in piles;
 *   place C  number cards FED to two machines that compute two expressions: one number where they differ;
 *   place D  three neighbouring seats n, n + 1, n + 2: the cards SHARED until the three piles are the same.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** Trays as an expression: each holds `env` envelopes and `cards` cards → { a1, a0 } of a1·x + a0. */
export const traysOf = (trays) => trays.reduce((s, t) => ({ a1: s.a1 + t.env, a0: s.a0 + t.cards }), { a1: 0, a0: 0 });
/** (x + p)(x + q) developed term by term: the four ropes' products, in the order of the ropes. */
export const ropesOf = (p, q) => [
  { from: 0, to: 0, a2: 1, a1: 0, a0: 0 },
  { from: 0, to: 1, a2: 0, a1: q, a0: 0 },
  { from: 1, to: 0, a2: 0, a1: p, a0: 0 },
  { from: 1, to: 1, a2: 0, a1: 0, a0: p * q },
];
/** (x + p)(x + q) reduced: { a2, a1, a0 }. */
export const productOf = (p, q) => ({ a2: 1, a1: p + q, a0: p * q });
/** a2·x² + a1·x + a0 at x = v. */
export const valueAt = ({ a2 = 0, a1 = 0, a0 = 0 }, v) => a2 * v * v + a1 * v + a0;
/** a2·x² + a1·x + a0 written as on paper, in LaTeX: « x^2 + 5x + 6 », « 2x - 7 »; `v`: the letter. */
export function polyTex({ a2 = 0, a1 = 0, a0 = 0 }, v = 'x') {
  const terms = [];
  const push = (c, t) => {
    if (!c) return;
    const abs = Math.abs(c);
    const body = t ? `${abs === 1 ? '' : abs}${t}` : String(abs);
    terms.push(terms.length ? `${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`);
  };
  push(a2, `${v}^2`);
  push(a1, v);
  push(a0, '');
  return terms.length ? terms.join(' ') : '0';
}
/** x + p written: « x + 3 », « x - 1 ». */
export const sumTex = (p, v = 'x') => `${v} ${p < 0 ? '-' : '+'} ${Math.abs(p)}`;
/** Which pile a product card goes to: 'x2', 'x' or 'n' (a number). */
export const pileOf = (c) => (c.a2 ? 'x2' : c.a1 ? 'x' : 'n');
/** The seats' piles (cards on each envelope) are the same: the sum is 3 × one pile. */
export const samePiles = (cards) => cards.every((c) => c === cards[0]);

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, a stage assistant's bow tie. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ts-zero><g class="ts-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M20 58l10 6l-10 6zM40 58l-10 6l10 6z" fill="#e0405e" stroke="${INK}" stroke-width="1.5"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. `coat`: the jacket; `hat`: a top hat (Inès). */
export const personSvg = (
  x,
  y,
  { name = '', coat = '#7d8fb8', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, hat = false, key = name } = {},
) =>
  `<g transform="translate(${x} ${y})" data-ts-person="${key}"><g transform="scale(${s})">
    <path d="M-11 -48v42M11 -48v42" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="${INK}"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="${INK}"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="${coat}" stroke-width="11" stroke-linecap="round"/>
    <path d="M-28 -108q28 -12 56 0l-4 62h-48z" fill="${coat}" stroke="${INK}" stroke-width="3"/>
    <path d="M-8 -112l8 24l8 -24" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    ${hat ? `<rect x="-26" y="-150" width="52" height="7" rx="3" fill="${INK}"/><rect x="-16" y="-184" width="32" height="36" rx="3" fill="${INK}"/><rect x="-16" y="-160" width="32" height="6" fill="#e0405e"/>` : ''}</g>
    ${name ? `<text x="0" y="${Math.round((hat ? -190 : -158) * s - 8)}" text-anchor="middle" class="ts-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same clothes in every place. */
export const LOOK = {
  Inès: { coat: '#3b2a6b', hair: '#2a1d16', skin: '#d9a27c', hat: true },
  Léa: { coat: '#2e9d5b', hair: '#a0522d' },
  Tom: { coat: '#f4a259', hair: '#3b2a20', skin: '#f0c7a4' },
  Nina: { coat: '#c2477a', hair: '#1f1a17', skin: '#b9825f' },
};

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** The theatre: a pale wall, two pale curtains, the boards of the stage and its footlights. */
export const theatreSvg = () => `<rect width="${W}" height="${H}" fill="#f6f1ec"/>
  <rect width="${W}" height="60" fill="#f1e3e3"/>
  ${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 60 + 30} 0v60" stroke="#ead2d2" stroke-width="10"/>`).join('')}
  <path d="M0 60q40 200 0 560z" fill="#f3dede"/><path d="M${W} 60q-40 200 0 560z" fill="#f3dede"/>
  <rect y="596" width="${W}" height="${H - 596}" fill="#f1e6d6"/>
  ${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${612 + i * 18}h${W}" stroke="#eadcc8" stroke-width="2"/>`).join('')}
  ${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${40 + i * 80}" cy="600" rx="14" ry="5" fill="#fbecc0"/>`).join('')}`;

// ─────────────────────────────── the pieces ───────────────────────────────

/** An envelope centred on (cx, cy), 64 × 44, the letter written on it. */
export const envelopeSvg = (cx, cy, { letter = 'x', id = '', cls = '' } = {}) =>
  `<g class="ts-env ${cls}" transform="translate(${cx - 32} ${cy - 22})"${id ? ` data-ts-piece="${id}"` : ''}>
    <rect width="64" height="44" rx="5"/><path d="M2 3l30 22l30 -22" class="ts-env__flap"/>
    <text x="32" y="38" text-anchor="middle" class="ts-env__letter">${letter}</text></g>`;

/** A number card centred on (cx, cy), 30 × 40, worth `label` (1 by default); `cls`: 'is-red' for a card owed. */
export const cardSvg = (cx, cy, { label = '1', id = '', cls = '' } = {}) =>
  `<g class="ts-card ${cls}" transform="translate(${cx - 15} ${cy - 20})"${id ? ` data-ts-piece="${id}"` : ''}>
    <rect width="30" height="40" rx="4"/><text x="15" y="27" text-anchor="middle">${label}</text></g>`;

/** A fan of n cards centred on (cx, cy): the cards overlap, their count written under them. */
export function fanSvg(cx, cy, n, { id = '', cls = '' } = {}) {
  if (n <= 0) return '';
  const step = Math.min(14, 90 / n);
  const x0 = cx - ((n - 1) * step) / 2;
  const cards = Array.from({ length: n }, (_, i) => cardSvg(x0 + i * step, cy, { cls })).join('');
  return `<g class="ts-fan${id ? ' ts-lift' : ''}"${id ? ` data-ts-piece="${id}"` : ''}>${cards}<text x="${cx}" y="${cy + 42}" text-anchor="middle" class="ts-count">${n} carte${n > 1 ? 's' : ''}</text></g>`;
}

// ─────────────────────────────── place A: the trays ───────────────────────────────

export const TRAY = { w: 250, h: 150 };
/** The trays' corners on the table: the first, the second (empty until a copy). */
export const TRAYS = [
  [110, 250],
  [410, 250],
];
export const trayCentre = (i) => [TRAYS[i][0] + TRAY.w / 2, TRAYS[i][1] + TRAY.h / 2];
export const envAt = (i) => [TRAYS[i][0] + 64, TRAYS[i][1] + 70];
export const fanAt = (i) => [TRAYS[i][0] + 172, TRAYS[i][1] + 62];
/** The pack of cards and Inès's top hat on her little table. */
export const DECK = [810, 300];
export const HAT = [810, 470];

/** A tray: its rim, its grip, then what lies on it; `live`: which of its things answer the hand ('tray', 'env', 'pile', joined). */
export function traySvg(i, { env = 0, cards = 0, live = '' } = {}) {
  const [x, y] = TRAYS[i];
  const [ex, ey] = envAt(i);
  const [fx, fy] = fanAt(i);
  const body = `<rect x="${x}" y="${y}" width="${TRAY.w}" height="${TRAY.h}" rx="18" class="ts-tray"/>
    <rect x="${x + TRAY.w / 2 - 50}" y="${y + TRAY.h - 6}" width="100" height="22" rx="11" class="ts-tray__grip"/>
    <text x="${x + TRAY.w / 2}" y="${y + TRAY.h + 10}" text-anchor="middle" class="ts-tray__name">plateau ${i + 1}</text>`;
  const content =
    (env
      ? envelopeSvg(ex, ey, { id: live.includes('env') ? `env-${i}` : '', cls: live.includes('env') ? 'ts-lift' : '' })
      : '') + fanSvg(fx, fy, cards, { id: live.includes('pile') ? `pile-${i}` : '' });
  return `<g data-ts-tray="${i}"${live.includes('tray') ? ` data-ts-piece="tray-${i}" class="ts-lift"` : ''}>${body}${content}</g>`;
}
/** The empty slot of a second tray, dashed. */
export const slotSvg = (i) => {
  const [x, y] = TRAYS[i];
  return `<rect x="${x}" y="${y}" width="${TRAY.w}" height="${TRAY.h}" rx="18" class="ts-tray is-ghost"/>
    <text x="${x + TRAY.w / 2}" y="${y + TRAY.h / 2 + 6}" text-anchor="middle" class="ts-label">place libre</text>`;
};
/** A tray carried (its outline follows the hand). */
export const trayGhostSvg = (cx, cy) =>
  `<rect x="${cx - TRAY.w / 2}" y="${cy - TRAY.h / 2}" width="${TRAY.w}" height="${TRAY.h}" rx="18" class="ts-tray is-carried"/>`;

/** The pack of cards (a piece while he may draw from it) and its label. */
export const deckSvg = (live = false) => {
  const [x, y] = DECK;
  const stack = [6, 4, 2, 0].map((d) => cardSvg(x + d, y - d)).join('');
  return `<g${live ? ' data-ts-piece="deck" class="ts-lift"' : ''}>${stack}</g>
    <text x="${x}" y="${y + 44}" text-anchor="middle" class="ts-label">le paquet</text>`;
};

/** Inès's little table and her top hat, upside down: the tray she keeps goes into it. */
export const hatSvg = () => {
  const [x, y] = HAT;
  return `<rect x="${x - 60}" y="${y + 40}" width="120" height="12" rx="4" fill="#d9c7b0"/>
    <path d="M${x - 50} ${y + 52}v70M${x + 50} ${y + 52}v70" stroke="#c9b496" stroke-width="6"/>
    <rect x="${x - 34}" y="${y - 10}" width="68" height="46" rx="4" fill="${INK}"/>
    <rect x="${x - 46}" y="${y + 34}" width="92" height="8" rx="3" fill="${INK}"/>
    <rect x="${x - 34}" y="${y + 8}" width="68" height="7" fill="#e0405e"/>
    <text x="${x}" y="${y - 22}" text-anchor="middle" class="ts-label">le chapeau d’Inès</text>`;
};

// ─────────────────────────────── place B: the ropes ───────────────────────────────

/** The two brackets' terms (centres): the first bracket on the left, the second on the right. */
const TERM_Y = 280;
export const LEFT = [
  [170, TERM_Y],
  [290, TERM_Y],
];
export const RIGHT = [
  [590, TERM_Y],
  [710, TERM_Y],
];
/** A left term's knob: the rope's free end he carries. */
export const knobAt = (k) => [LEFT[k][0], TERM_Y + 70];
/** The product cards' row, then the three piles. */
export const productAt = (r) => [215 + r * 150, 430];
export const PILES = { x2: [250, 560], x: [480, 560], n: [710, 560] };
const PILE_NAMES = { x2: 'les x²', x: 'les x', n: 'les nombres' };

/** A term written on a box or a card, as on paper with a true minus: « x² », « 3x », « −4 », « + 2 ». PURE. */
export function termText({ a2 = 0, a1 = 0, a0 = 0 }, signed = false) {
  const c = a2 || a1 || a0;
  const abs = Math.abs(c);
  const body = a2 ? `${abs === 1 ? '' : abs}x²` : a1 ? `${abs === 1 ? '' : abs}x` : String(abs);
  if (signed) return `${c < 0 ? '−' : '+'} ${body}`;
  return `${c < 0 ? '−' : ''}${body}`;
}
/** A term's box with its text. */
export const termBoxSvg = ([cx, cy], text, cls = '') =>
  `<g class="ts-term ${cls}"><rect x="${cx - 50}" y="${cy - 30}" width="100" height="60" rx="12"/>
    <text x="${cx}" y="${cy + 10}" text-anchor="middle">${text}</text></g>`;
/** A bracket drawn round two term boxes. */
export const bracketSvg = (a, b) =>
  `<path d="M${a[0] - 62} ${a[1] - 40}q-18 40 0 80M${b[0] + 62} ${b[1] - 40}q18 40 0 80" class="ts-bracket"/>`;
/** A rope from a left term to a right term, hanging in an arc above the brackets; `n`: its rank (arcs apart). */
export const ropeSvg = (k, j, n = 0) => {
  const [x1, y1] = LEFT[k];
  const [x2, y2] = RIGHT[j];
  const top = 200 - n * 14;
  return `<path d="M${x1} ${y1 - 30}C${x1} ${top} ${x2} ${top} ${x2} ${y2 - 30}" class="ts-rope"/>`;
};
/** A left term's loose rope and its knob, a piece. */
export const knobSvg = (k, id = '') => {
  const [x, y] = knobAt(k);
  return `<g${id ? ` data-ts-piece="${id}" class="ts-lift"` : ''}><path d="M${x} ${TERM_Y + 30}V${y - 16}" class="ts-rope is-loose"/>
    <circle cx="${x}" cy="${y}" r="17" class="ts-knob"/></g>`;
};
/** A knob carried (the rope's end in the hand). */
export const knobGhostSvg = (x, y) => `<circle cx="${x}" cy="${y}" r="17" class="ts-knob"/>`;
/** A product card with its text; `id`: a piece while it may be gathered. */
export const productSvg = (x, y, text, id = '') =>
  `<g${id ? ` data-ts-piece="${id}" class="ts-lift"` : ''}><g class="ts-prod"><rect x="${x - 46}" y="${y - 24}" width="92" height="48" rx="10"/>
    <text x="${x}" y="${y + 9}" text-anchor="middle">${text}</text></g></g>`;
/** A pile's basket and its name. */
export const pileSvg = (id) => {
  const [x, y] = PILES[id];
  return `<path d="M${x - 80} ${y - 34}h160l-14 78h-132z" class="ts-pile"/>
    <text x="${x}" y="${y + 66}" text-anchor="middle" class="ts-label">${PILE_NAMES[id]}</text>`;
};

// ─────────────────────────────── place C: the two machines ───────────────────────────────

const MACHINES = [
  [110, 150],
  [570, 150],
];
const MACHINE = { w: 280, h: 240 };
export const HOPPER = [480, 170];
/** The number cards of the strip, 0 to 9, at the bottom of the stage. */
export const STRIP = Array.from({ length: 10 }, (_, v) => ({ v, at: [165 + v * 70, 520] }));
export const screenAt = (i) => [MACHINES[i][0] + MACHINE.w / 2, MACHINES[i][1] + 135];

/** A machine: its body, its screen (the result is a plate), the pipe from the hopper. */
export function machineSvg(i, lit = '') {
  const [x, y] = MACHINES[i];
  const pipe =
    i === 0 ? `M${HOPPER[0] - 22} ${HOPPER[1] + 30}H${x + MACHINE.w}` : `M${HOPPER[0] + 22} ${HOPPER[1] + 30}H${x}`;
  return `<path d="${pipe}" class="ts-pipe"/>
    <rect x="${x}" y="${y}" width="${MACHINE.w}" height="${MACHINE.h}" rx="22" class="ts-machine ${lit}"/>
    <rect x="${x + 40}" y="${y + 100}" width="${MACHINE.w - 80}" height="70" rx="12" class="ts-screen"/>
    ${[0, 1, 2].map((k) => `<circle cx="${x + 70 + k * 70}" cy="${y + 205}" r="9" class="ts-bulb"/>`).join('')}`;
}
export const hopperSvg = () => {
  const [x, y] = HOPPER;
  return `<path d="M${x - 50} ${y - 40}h100l-28 70h-44z" class="ts-hopper"/>
    <text x="${x}" y="${y - 52}" text-anchor="middle" class="ts-label">la trémie</text>`;
};

// ─────────────────────────────── place D: the seats ───────────────────────────────

export const SEATS = [
  [200, 380],
  [480, 380],
  [760, 380],
];
/** Where an envelope and its k-th card sit on a seat's cushion. */
export const seatEnvAt = (s) => [SEATS[s][0] - 42, SEATS[s][1] + 4];
export const seatCardAt = (s, k) => [SEATS[s][0] + 30 + k * 34, SEATS[s][1] + 4];

/** A theatre seat (pale red velvet), its number plate above (the plate's text is KaTeX, laid over). */
export const seatSvg = (s) => {
  const [x, y] = SEATS[s];
  return `<rect x="${x - 110}" y="${y - 130}" width="220" height="140" rx="26" class="ts-seat__back"/>
    <rect x="${x - 120}" y="${y - 24}" width="240" height="60" rx="18" class="ts-seat"/>
    <path d="M${x - 90} ${y + 36}v50M${x + 90} ${y + 36}v50" stroke="#d8b9b9" stroke-width="10" stroke-linecap="round"/>`;
};
