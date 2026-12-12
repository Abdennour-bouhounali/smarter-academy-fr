/**
 * « Le club d'agility » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor (grass,
 * sky, soft wood); the brand blue for what he handles, dark ink for text. One viewBox for every place: W × H (kit2d's
 * scene box). Every triangle is drawn EXACT from its lengths at ONE scale for both directions (the angle on screen is
 * the angle of the statement): `world` points are computed here and `agilityClub.test.js` re-measures them.
 * Design: docs/reports/DESIGN_2D_COSINUS_SINUS_TANGENTE.md.
 *   l'atelier des cales    the wedge (80, 60, 100 cm) at 5 px a cm, tipped about its right angle; the long wedge
 *                          (120, 50, 130) at 4 px a cm; the « table basse » (hypotenuse on the ground); three tapes;
 *   la palissade           the A-frame's face at 3 px a cm (200 cm of ground, 150 cm high, a 250 cm board), the props
 *                          that extend until they touch the board, Mme Roche's notebook; the trap zoomed to 2 px a cm;
 *   l'escalier du chalet   the stairs' triangle at 1,8 px a cm (handrail, run, rise), the tarp, the three plates;
 *   la passerelle          the passerelle at 2,2 px a cm, the saw bench (a ruler from 0 to 230 cm), the club's phone.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const GREEN = '#1f9e63';
const ORANGE = '#ee8320';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to `d` decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
const rad = (d) => (d * Math.PI) / 180;
export const deg = (r) => (r * 180) / Math.PI;
/** The three lines of an angle in degrees. */
export const FN = {
  sin: (d) => Math.sin(rad(d)),
  cos: (d) => Math.cos(rad(d)),
  tan: (d) => Math.tan(rad(d)),
};
/** A length rounded to the tenth (a millimetre), to the nearest. */
export const tenth = (x) => Math.round(x * 10 + 1e-9) / 10;
/** A number as a sentence writes it (« 194,2 »). */
export const txt = (x, d = 2) => fr(x, d);
/** A number in KaTeX (`194{,}2`). */
export const texN = (x, d = 2) => fr(x, d).replace('−', '-').replace(',', '{,}');
/** The phone's long value: three decimals then « … » (« 194,164… »), a whole value without them. */
export const longValue = (x) =>
  Math.abs(x - Math.round(x)) < 1e-9 ? fr(Math.round(x), 0) : `${fr(Math.trunc(x * 1000) / 1000, 3)}…`;

/** What each quotient divides: [top, bottom]. */
export const QUOT = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const ROLES = ['hyp', 'adj', 'opp'];
/** The quotient that holds the two roles a and b (null: they are the same role). */
export const quotientOf = (a, b) =>
  a === b ? null : Object.keys(QUOT).find((q) => QUOT[q].includes(a) && QUOT[q].includes(b));
/** The role left out by a and b. */
const thirdRole = (a, b) => ROLES.find((r) => r !== a && r !== b);
/** The role a quotient leaves out. */
export const leftOut = (q) => thirdRole(...QUOT[q]);

/**
 * A length found from an angle (degrees) and another length: the quotient that holds both sides, and whether the
 * wanted length is on top of it (multiply) or under it (divide). → { fn, op, value }.
 */
export function solveLength(angle, known, len, wanted) {
  const fn = quotientOf(known, wanted);
  const op = QUOT[fn][0] === wanted ? '×' : '÷';
  const r = FN[fn](angle);
  return { fn, op, value: op === '×' ? len * r : len / r };
}
/** What the phone shows for `len op fn(angle)`. */
export const phoneValue = (len, op, fn, angle) => (op === '×' ? len * FN[fn](angle) : len / FN[fn](angle));

/** The three sides of a right triangle from an angle and the length of one side of a role. */
export function sidesOf(angle, role, len) {
  const hyp = role === 'hyp' ? len : role === 'opp' ? len / FN.sin(angle) : len / FN.cos(angle);
  return { hyp, adj: hyp * FN.cos(angle), opp: hyp * FN.sin(angle) };
}

/** A side's name: its two letters in alphabetical order (`AC`). */
const sideName = (p, q) => [p, q].sort().join('');
/**
 * The roles of the sides of a triangle `letters` (three letters) whose right angle is at `right`, for the angle at
 * `at`: { hyp, adj, opp } → side names.
 */
export function rolesOf(letters, right, at) {
  const other = letters.split('').find((l) => l !== right && l !== at);
  return { hyp: sideName(at, other), adj: sideName(at, right), opp: sideName(right, other) };
}
export const roleOfSide = (roles, side) => ROLES.find((r) => roles[r] === side) ?? null;

// ─────────────────────────────── plane geometry (PURE) ───────────────────────────────

const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const mul = (p, k) => [p[0] * k, p[1] * k];
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const unit = (v) => mul(v, 1 / Math.hypot(v[0], v[1]));
/** A vector turned CLOCKWISE on the screen (y down) by `d` degrees. */
const turn = (v, d) => {
  const c = Math.cos(rad(d));
  const s = Math.sin(rad(d));
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
};
/** Points along every side of `pts`, every `step` px: drop targets that cover the whole side. */
export function sideTargets(pts, step = 18) {
  const L = Object.keys(pts);
  const out = [];
  for (let i = 0; i < L.length; i += 1)
    for (let j = i + 1; j < L.length; j += 1) {
      const P = pts[L[i]];
      const Q = pts[L[j]];
      const n = Math.max(2, Math.round(dist(P, Q) / step));
      for (let k = 1; k < n; k += 1) out.push({ c: add(P, mul(sub(Q, P), k / n)), side: sideName(L[i], L[j]) });
    }
  return out;
}
const f1 = (x) => Math.round(x * 10) / 10;
const pt = (p) => `${f1(p[0])},${f1(p[1])}`;
/** The arc marking the angle at V between its sides to P and Q. */
export function arcSvg(V, P, Q, r = 46, cls = 'ag-arc') {
  const a = add(V, mul(unit(sub(P, V)), r));
  const b = add(V, mul(unit(sub(Q, V)), r));
  const cross = (P[0] - V[0]) * (Q[1] - V[1]) - (P[1] - V[1]) * (Q[0] - V[0]);
  return `<path class="${cls}" d="M${pt(a)} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${pt(b)}"/>`;
}
/** The square of the right angle at R. */
export function squareSvg(R, P, Q, s = 18) {
  const u = mul(unit(sub(P, R)), s);
  const v = mul(unit(sub(Q, R)), s);
  return `<path class="ag-square" d="M${pt(add(R, u))} L${pt(add(add(R, u), v))} L${pt(add(R, v))}"/>`;
}
/** A point beside the middle of [P, Q], `d` px outside the triangle whose centroid is `G`. */
export function outside(P, Q, G, d = 30) {
  const M = mid(P, Q);
  const n = unit([-(Q[1] - P[1]), Q[0] - P[0]]);
  const sgn = (G[0] - M[0]) * n[0] + (G[1] - M[1]) * n[1] > 0 ? -1 : 1;
  return add(M, mul(n, sgn * d));
}
export const centroid = (pts) => {
  const v = Object.values(pts);
  return [v.reduce((s, p) => s + p[0], 0) / v.length, v.reduce((s, p) => s + p[1], 0) / v.length];
};
/** A text with a white halo. */
export const label = (x, y, text, cls = '', anchor = 'middle') =>
  `<text class="ag-label ${cls}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}">${text}</text>`;
/** A letter of a vertex, outside the triangle. */
const letterSvg = (V, G, name, d = 22) => {
  const v = unit(sub(V, G));
  const p = add(V, mul(v, d));
  return `<text class="ag-letter" x="${f1(p[0])}" y="${f1(p[1] + 8)}" text-anchor="middle">${name}</text>`;
};
/** The scale bar: « 1 cm ↔ k px » drawn as 20 cm. */
export const scaleBar = (x, y, k, cm = 20) =>
  `<g class="ag-scale"><path d="M${x} ${y - 6}v12M${x} ${y}h${f1(cm * k)}M${f1(x + cm * k)} ${y - 6}v12"/>${label(x + (cm * k) / 2, y - 12, `${cm} cm`, 'ag-label--small')}</g>`;

// ─────────────────────────────── the people, Zéro and Biscotte ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px tall at scale 1. */
export const zeroSvg = (x, y, s = 1, flip = false) =>
  `<g transform="translate(${f1(x)} ${f1(y)}) scale(${flip ? -s : s} ${s})" data-ag-zero><g class="ag-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="22" y="68" width="16" height="12" rx="4" fill="${BLUE}"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** Biscotte, the club's dog, feet on (x, y). */
export const dogSvg = (x, y, s = 1) =>
  `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})" data-ag-dog><g class="ag-dog">
    <path d="M-26 -6v-14M-14 -6v-14M14 -6v-14M24 -6v-14" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="0" cy="-26" rx="32" ry="15" fill="#e9b87a" stroke="${INK}" stroke-width="3"/>
    <path d="M-30 -30q-14 -4 -16 -16" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="32" cy="-44" r="13" fill="#e9b87a" stroke="${INK}" stroke-width="3"/>
    <path d="M24 -54q-6 14 4 16" fill="#9a6a3a" stroke="${INK}" stroke-width="2"/>
    <circle cx="36" cy="-47" r="2.4" fill="${INK}"/><circle cx="45" cy="-41" r="3" fill="${INK}"/>
    <rect x="22" y="-36" width="16" height="5" rx="2.5" fill="${BLUE}"/></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', cap = '', s = 0.8 } = {}) =>
  `<g transform="translate(${f1(x)} ${f1(y)})" data-ag-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${cap ? `<path d="M-20 -140q20 -22 40 0z" fill="${cap}" stroke="${INK}" stroke-width="2.5"/><rect x="-4" y="-142" width="32" height="6" rx="3" fill="${cap}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="ag-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Roche': { top: '#f2d98f', hair: '#8b8f99', cap: '#3b6cf6' },
  Rayan: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Lina: { top: '#f5c6d6', hair: '#6b3b1f' },
  Noé: { top: '#c9d6f5', hair: '#d8a24a' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.6) => personSvg(x, y, { name, ...LOOK[name], s });

/** The club's field: a pale sky, the grass from `ground`, a fence far behind. */
const fieldDecor = (ground = 600, extra = '') => `<defs><linearGradient id="ag-sky" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="#dfe6ff"/><stop offset="1" stop-color="#fff4e6"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#ag-sky)"/>
  <rect x="0" y="${ground}" width="${W}" height="${H - ground}" fill="#e6f1dd"/>
  <path d="M0 ${ground}H${W}" stroke="#cfe0c2" stroke-width="3"/>
  <g opacity="0.45">${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 80 + 20} ${ground - 46}v46" stroke="#d9cdb4" stroke-width="5"/>`).join('')}<path d="M0 ${ground - 36}H${W}M0 ${ground - 18}H${W}" stroke="#e2d6bd" stroke-width="4"/></g>${extra}`;

// ─────────────────────────────── place 1: the wedge, its tapes, its tags ───────────────────────────────

/** The colours of the three tapes and the words on their tags. */
export const TAPE = {
  hyp: { color: BLUE, tag: 'hypoténuse', name: 'bleue' },
  adj: { color: GREEN, tag: 'adjacent', name: 'verte' },
  opp: { color: ORANGE, tag: 'opposé', name: 'orange' },
};
/** The first wedge: ground 80, upright 60, board 100 cm at 5 px a cm; B, the right angle, at the back. */
export const WEDGE = { k: 5, B: [600, 600], AB: 80, BC: 60 };
/** The long wedge: 120, 50, 130 cm at 4 px a cm. */
export const LONG = { k: 4, B: [640, 600], AB: 120, BC: 50 };
/**
 * A wedge's corners when it is tipped by `theta` degrees (0: on its side AB, the slope's angle at A; 90: on its side BC,
 * the slope's angle at C) — turned about its right angle B, which stays on the ground.
 */
export function wedgePts({ k, B, AB, BC }, theta = 0) {
  return { A: add(B, turn([-AB * k, 0], theta)), B, C: add(B, turn([0, -BC * k], theta)) };
}
/** The tipping angle for a pointer at p (the top corner held), clamped to 0–90. */
export function tipAt(B, p) {
  const phi = deg(Math.atan2(p[1] - B[1], p[0] - B[0]));
  if (phi > 90) return 0;
  return Math.max(0, Math.min(90, phi + 90));
}
/** Magnetic: a wedge left between its two sides falls onto the nearer one. */
export const snapTip = (theta) => (theta >= 45 ? 90 : 0);
/** The slope's angle: at A when it lies on AB, at C when it lies on BC. */
export const slopeAt = (theta) => (theta >= 45 ? 'C' : 'A');
/** The « table basse »: its hypotenuse (100 cm) on the ground, its right angle UP, the left strut 80 cm. */
export const TABLE = (() => {
  const k = 5;
  const L = [200, 600];
  const R = [200 + 100 * k, 600];
  const T = [200 + 64 * k, 600 - 48 * k];
  return { k, pts: { A: L, B: T, C: R } };
})();

/** The wooden wedge (or the table) drawn: its corners `pts` (letters A, B, C), B the right angle. */
export function wedgeSvg(
  pts,
  { at = 'A', tapes = {}, letters = false, glow = null, flash = null, tags = {}, paw = true, id = 'wedge' } = {},
) {
  const { A, B, C } = pts;
  const G = centroid(pts);
  const sides = { AB: [A, B], BC: [B, C], AC: [A, C] };
  let out = `<g data-ag-wedge="${id}"><polygon class="ag-wood" points="${pt(A)} ${pt(B)} ${pt(C)}"/>`;
  out += `<path class="ag-grain" d="M${pt(add(A, mul(sub(G, A), 0.35)))} L${pt(add(C, mul(sub(G, C), 0.35)))}"/>`;
  for (const [s, color] of Object.entries(tapes)) {
    const [P, Q] = sides[s];
    out += `<line class="ag-tape" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}" stroke="${color}" data-ag-tape="${s}"/>`;
  }
  if (glow) {
    const [P, Q] = sides[glow];
    out += `<line class="ag-glow" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}"/>`;
  }
  if (flash) {
    const [P, Q] = sides[flash];
    out += `<line class="ag-flash" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}"/>`;
  }
  out += squareSvg(B, A, C);
  const V = pts[at];
  const [P, Q] = at === 'A' ? [B, C] : [A, B];
  out += arcSvg(V, P, Q, 48);
  if (paw && !letters) {
    // a paw print where a puppy steps on, along the board near the slope's angle
    const p = add(V, mul(sub(at === 'A' ? C : A, V), 0.42));
    out += `<g class="ag-paw" transform="translate(${pt(p)})"><ellipse cx="0" cy="-2" rx="6" ry="5"/><circle cx="-7" cy="-10" r="2.6"/><circle cx="-2" cy="-13" r="2.6"/><circle cx="4" cy="-13" r="2.6"/><circle cx="8" cy="-9" r="2.6"/></g>`;
  }
  if (letters) for (const [n, Pp] of Object.entries(pts)) out += letterSvg(Pp, G, n);
  // the tags hang beside their side; a wrong one is red
  const used = {};
  for (const [role, t] of Object.entries(tags)) {
    if (!t?.side) continue;
    const [S1, S2] = sides[t.side];
    const k = (used[t.side] = (used[t.side] ?? 0) + 1);
    const p = outside(S1, S2, G, 26 + (k - 1) * 30);
    out += tagSvg(role, p, t.state ?? '', t.live);
  }
  // the sides answer a tap (the prediction): a wide invisible stroke each
  for (const [s, [Pp, Qq]] of Object.entries(sides))
    out += `<line class="ag-side-hit" x1="${f1(Pp[0])}" y1="${f1(Pp[1])}" x2="${f1(Qq[0])}" y2="${f1(Qq[1])}" data-ag-side="${s}"/>`;
  return `${out}</g>`;
}
/** A tag (« hypoténuse », « adjacent », « opposé ») centred on p; `live`: he may carry it. */
const tagSvg = (role, p, state = '', live = false) => {
  const w = role === 'hyp' ? 112 : role === 'adj' ? 96 : 78;
  return `<g class="ag-tag is-${role} ${state ? `is-${state}` : ''} ${live ? 'is-live' : ''}" transform="translate(${pt(p)})" ${live ? `data-ag-piece="tag-${role}"` : ''} data-ag-tag="${role}"><rect x="${-w / 2}" y="-15" width="${w}" height="30" rx="9"/><text x="0" y="6" text-anchor="middle">${TAPE[role].tag}</text></g>`;
};
/** The rack of tape rolls, left of the wedge. */
export const ROLLS = { hyp: [92, 250], adj: [92, 345], opp: [92, 440] };
export const rollSvg = (role, [x, y], { live = false, gone = false, piece = true } = {}) =>
  gone
    ? `<g class="ag-roll is-gone" transform="translate(${f1(x)} ${f1(y)})"><circle r="24"/></g>`
    : `<g class="ag-roll ${live ? 'is-live' : 'is-idle'}" transform="translate(${f1(x)} ${f1(y)})" ${piece && live ? `data-ag-piece="roll-${role}"` : ''}><circle r="30" class="ag-hit"/><circle r="24" fill="${TAPE[role].color}"/><circle r="10" fill="#fff"/><path d="M0 24 L52 24" stroke="${TAPE[role].color}" stroke-width="8"/><g transform="translate(52 24)"><rect x="-2" y="-14" width="${role === 'hyp' ? 104 : 86}" height="28" rx="8" class="ag-rolltag"/><text x="${role === 'hyp' ? 50 : 41}" y="5" text-anchor="middle" class="ag-rolltag__t">${TAPE[role].tag}</text></g></g>`;
/** The workshop: the club's container opened as a workshop, behind the wedge; the rack on the left. */
export const atelierDecor = () =>
  fieldDecor(
    600,
    `<g opacity="0.8"><rect x="300" y="250" width="420" height="350" rx="6" fill="#e9eef8" stroke="#cdd6ea" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${318 + i * 31} 262v326" stroke="#dbe2f1" stroke-width="3"/>`).join('')}</g>
    <rect x="30" y="196" width="190" height="300" rx="12" fill="#f4ecdc" stroke="#e0cfae" stroke-width="3"/>`,
  );

// ─────────────────────────────── place 2: the palissade ───────────────────────────────

/** The palissade at 3 px a cm: the foot A, 200 cm of ground to B, the top C 150 cm high (zoom 2 px a cm in the trap). */
export const PAL = { k: 3, A: [90, 640], ground: 200, height: 150 };
export const palPts = ({ k, A, ground, height } = PAL) => ({
  A,
  B: [A[0] + ground * k, A[1]],
  C: [A[0] + ground * k, A[1] - height * k],
});
/** A prop at g cm from the foot: its height to the board and the board's length to its head. */
export const propAt = (g, { ground, height } = PAL) => ({
  g,
  h: round((g * height) / ground, 6),
  b: round((g * Math.hypot(ground, height)) / ground, 6),
});
/** The ground's ruler: a position for a pointer's x, every 10 cm, from 10 to 190. */
export const propSnap = (px, { k, A } = PAL) => Math.max(10, Math.min(190, Math.round((px - A[0]) / k / 10) * 10));
export const palDecor = () =>
  fieldDecor(
    640,
    '<rect x="712" y="96" width="236" height="470" rx="14" fill="#fffdf6" stroke="#e5dcc6" stroke-width="3"/>',
  );

/** The face of the palissade: its frame, its board (lifted when a prop is too tall), the ruler, the tape. */
export function palissadeSvg({ geo = PAL, lift = 0, letters = false, ruler = true, tape = true } = {}) {
  const { A, B, C } = palPts(geo);
  const k = geo.k;
  const Ct = [C[0], C[1] - lift];
  let out = `<g data-ag-palissade><path class="ag-frame" d="M${pt(B)} L${pt(C)}"/><rect class="ag-frame-post" x="${B[0] - 6}" y="${f1(C[1])}" width="12" height="${f1(B[1] - C[1])}"/>`;
  out += `<line class="ag-board" x1="${A[0]}" y1="${A[1]}" x2="${f1(Ct[0])}" y2="${f1(Ct[1])}"/>`;
  out += arcSvg(A, B, Ct, 54) + squareSvg(B, A, C);
  if (ruler) {
    out += `<path class="ag-ruler" d="M${A[0]} ${A[1] + 14}H${B[0]}"/>`;
    for (let g = 0; g <= geo.ground; g += 10) {
      const x = A[0] + g * k;
      const big = g % 50 === 0;
      out += `<path class="ag-tick" d="M${f1(x)} ${A[1] + 8}v${big ? 14 : 8}"/>`;
      if (big) out += label(x, A[1] + 42, `${g}`, 'ag-label--small');
    }
  }
  if (tape) {
    // the measuring tape along the board, a mark every 50 cm
    const len = Math.hypot(geo.ground, geo.height);
    const u = unit(sub(Ct, A));
    for (let b = 50; b < len; b += 50) {
      const p = add(A, mul(u, b * k));
      out += `<circle class="ag-tapemark" cx="${f1(p[0])}" cy="${f1(p[1])}" r="3.5"/>`;
    }
  }
  if (letters) {
    const G = centroid({ A, B, C });
    out += letterSvg(A, G, 'A') + letterSvg(B, G, 'B') + letterSvg(C, G, 'C');
  }
  return `${out}</g>`;
}
/** A prop standing at g cm, its head at `h` cm (it may stop short of the board, or lift it), its readings. */
export function propSvg(g, h, { geo = PAL, read = true, state = '', id = '' } = {}) {
  const { A } = palPts(geo);
  const k = geo.k;
  const x = A[0] + g * k;
  const top = A[1] - h * k;
  const p = propAt(g, geo);
  let out = `<g class="ag-prop ${state ? `is-${state}` : ''}" ${id ? `data-ag-prop="${id}"` : ''}><rect class="ag-prop__foot" x="${f1(x - 14)}" y="${A[1] - 8}" width="28" height="8" rx="3"/><rect class="ag-prop__tube" x="${f1(x - 5)}" y="${f1(top)}" width="10" height="${f1(A[1] - top)}" rx="3"/><rect class="ag-prop__head" x="${f1(x - 12)}" y="${f1(top - 4)}" width="24" height="6" rx="2"/>`;
  if (read) {
    out += label(x + 10, A[1] - (h * k) / 2, `h = ${txt(h, 1)}`, 'ag-label--h', 'start');
    out += label(x, A[1] + 62, `g = ${txt(g, 1)}`, 'ag-label--g');
    const bp = add(A, mul(unit(sub(palPts(geo).C, A)), p.b * k));
    out += label(bp[0] - 12, bp[1] - 14, `b = ${txt(p.b, 1)}`, 'ag-label--b', 'end');
  }
  return `${out}</g>`;
}
/** The stack of props, top left: one is taken from it. */
export const STACK = [120, 110];
export const stackSvg = (live) =>
  `<g class="ag-stack ${live ? 'is-live' : ''}" ${live ? 'data-ag-handle="stack"' : ''}><rect class="ag-hit" x="${STACK[0] - 70}" y="${STACK[1] - 50}" width="140" height="100"/>${[-24, -8, 8, 24].map((d) => `<rect class="ag-prop__tube" x="${STACK[0] - 60}" y="${STACK[1] + d - 4}" width="120" height="9" rx="4" />`).join('')}${label(STACK[0], STACK[1] + 52, 'les étais', 'ag-label--small')}</g>`;

// ─────────────────────────────── place 3: the chalet's stairs ───────────────────────────────

/** The stairs at 1,8 px a cm, the handrail's foot A on the ground. */
export const STAIR = { k: 1.8, A: [150, 620] };
/** A stair set from its angle at the foot and its run (cm): A foot, B under the post, C top of the handrail. */
export function stairPts(angle, run, { k, A } = STAIR) {
  const B = [A[0] + run * k, A[1]];
  return { A, B, C: [B[0], A[1] - run * FN.tan(angle) * k] };
}
export const chaletDecor = () =>
  fieldDecor(
    620,
    `<g opacity="0.85"><rect x="620" y="210" width="330" height="410" fill="#f6eadb" stroke="#e2cfb3" stroke-width="3"/><path d="M600 214 L785 120 L970 214Z" fill="#ecd9c0" stroke="#e2cfb3" stroke-width="3"/><rect x="760" y="430" width="80" height="190" rx="6" fill="#efe0cb" stroke="#e2cfb3" stroke-width="3"/></g>`,
  );
/** The stairs' triangle: steps under the handrail, the posts, the arc of the angle looked at. */
export function stairsSvg(pts, { at = 'A', letters = false, names = null, tarp = null, tags = {}, live = false } = {}) {
  const { A, B, C } = pts;
  const G = centroid(pts);
  let out = `<g data-ag-stairs><polygon class="ag-stairfill" points="${pt(A)} ${pt(B)} ${pt(C)}"/>`;
  // steps: about 18 cm of rise each, under the handrail
  const n = Math.max(3, Math.round((B[1] - C[1]) / 32));
  for (let i = 1; i <= n; i += 1) {
    const y = A[1] - ((B[1] - C[1]) * i) / n;
    const x = A[0] + ((B[0] - A[0]) * i) / n;
    const x0 = A[0] + ((B[0] - A[0]) * (i - 1)) / n;
    out += `<path class="ag-step" d="M${f1(x0)} ${f1(A[1] - ((B[1] - C[1]) * (i - 1)) / n)} V${f1(y)} H${f1(x)}"/>`;
  }
  out += `<line class="ag-rail" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(C[0])}" y2="${f1(C[1])}"/>`;
  out += `<path class="ag-postline" d="M${pt(B)} L${pt(C)}"/><path class="ag-runline" d="M${pt(A)} L${pt(B)}"/>`;
  out += squareSvg(B, A, C);
  out += at === 'A' ? arcSvg(A, B, C, 52) : arcSvg(C, A, B, 52);
  if (letters) for (const [n2, P] of Object.entries(pts)) out += letterSvg(P, G, n2);
  const sides = { AB: [A, B], BC: [B, C], AC: [A, C] };
  for (const [s, t] of Object.entries(tags)) {
    if (!t) continue;
    const p = outside(...sides[s], G, s === 'AB' ? 30 : 40);
    out += `<g class="ag-mtag is-${t.kind}" transform="translate(${pt(p)})"><rect x="${-t.w / 2}" y="-16" width="${t.w}" height="32" rx="9"/><text x="0" y="6" text-anchor="middle">${t.text}</text></g>`;
  }
  if (names)
    for (const [s, name] of Object.entries(names)) {
      if (!name) continue;
      const p = outside(...sides[s], G, s === 'AB' ? 64 : 80);
      out += label(p[0], p[1] + 6, name, 'ag-label--role');
    }
  if (tarp) {
    const [P, Q] = sides[tarp];
    out += `<line class="ag-tarp-on" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}"/>`;
  }
  for (const [s, [P, Q]] of Object.entries(sides))
    out += `<line class="ag-side-hit ${live ? 'is-live' : ''}" x1="${f1(P[0])}" y1="${f1(P[1])}" x2="${f1(Q[0])}" y2="${f1(Q[1])}" data-ag-side="${s}"/>`;
  return `${out}</g>`;
}
/** The folded tarp on the ground, at the right of the stairs. */
export const TARP = [820, 640];
export const tarpSvg = ([x, y], live = false, piece = true) =>
  `<g class="ag-tarp ${live ? 'is-live' : ''}" transform="translate(${f1(x)} ${f1(y)})" ${live && piece ? 'data-ag-piece="tarp"' : ''}><rect class="ag-hit" x="-64" y="-36" width="128" height="62"/><path d="M-56 -22 L50 -26 L56 14 L-50 18Z"/><path d="M-50 -8 L52 -12M-48 6 L54 2" class="ag-tarp__fold"/></g>`;
/** The yellow tape measure (the known length) or a « ? » tag (the wanted one), on the floor. */
export const METER = [700, 664];
export const meterSvg = ([x, y], live = false) =>
  `<g class="ag-meter ${live ? 'is-live' : ''}" transform="translate(${f1(x)} ${f1(y)})" ${live ? 'data-ag-piece="meter"' : ''}><rect class="ag-hit" x="-40" y="-32" width="80" height="60"/><rect x="-26" y="-22" width="52" height="40" rx="10"/><circle cx="0" cy="-2" r="9" class="ag-meter__eye"/><path d="M26 6 H46" class="ag-meter__tongue"/></g>`;
/** A garden path along the chalet: its post leans, 100° with the ground — no right angle. */
export const LEANING = (() => {
  const A = [150, 620];
  const B = [620, 620];
  const post = 150 * 1.8;
  const C = add(B, [post * Math.cos(rad(80)), -post * Math.sin(rad(80))]);
  return { A, B, C };
})();

// ─────────────────────────────── place 4: the passerelle, the saw, the phone ───────────────────────────────

/** The passerelle at 2,2 px a cm: a plank 60 cm high and 70 cm long, a ramp each side; the ground at y 330. */
export const PASS = { k: 2.2, ground: 330, high: 60, plank: 70 };
/** The passerelle's corners for a left ramp at `left`° and a right one at `right`°, centred in the scene. */
export function passerelleGeo(left, right, { k, ground, high, plank } = PASS) {
  const gl = high / FN.tan(left);
  const gr = high / FN.tan(right);
  const width = (gl + plank + gr) * k;
  const x0 = (W - width) / 2;
  const P1 = [x0 + gl * k, ground - high * k];
  const P2 = [P1[0] + plank * k, P1[1]];
  return { width, L: [x0, ground], P1, P2, R: [P2[0] + gr * k, ground], gl, gr };
}
/** The saw bench: a ruler of 230 cm at 2,2 px a cm, from x 60, on y 600. */
export const SAWBENCH = { k: 2.2, x: 60, y: 600, max: 230 };
export const cutPx = (cm) => SAWBENCH.x + cm * SAWBENCH.k;
/** The stop's position (cm, a tenth) for a pointer's x. */
export const stopAt = (px) =>
  Math.max(1, Math.min(SAWBENCH.max, Math.round(((px - SAWBENCH.x) / SAWBENCH.k) * 10) / 10));
/** The club's phone, used as a calculator in degrees. */
export const PHONE = { x: 760, y: 430, w: 180, h: 270 };
export const PHONE_SCREEN = [PHONE.x + PHONE.w / 2, PHONE.y + 62];

export const passDecor = () =>
  fieldDecor(
    PASS.ground,
    `<rect x="0" y="380" width="${W}" height="${H - 380}" fill="#f6efe2"/><path d="M0 380H${W}" stroke="#e5d6bb" stroke-width="3"/>`,
  );

/** The saw bench: the ruler, the stock plank, the stop at `stop` cm (null: none), the pieces cut and kept aside. */
export function sawBenchSvg({ stop = null, live = false, cut = null, kept = [] } = {}) {
  const { k, x, y, max } = SAWBENCH;
  let out = `<g data-ag-saw><rect class="ag-bench" x="${x - 20}" y="${y + 6}" width="${max * k + 40}" height="22" rx="6"/>`;
  out += `<rect class="ag-plank" x="${x}" y="${y - 22}" width="${f1(max * k)}" height="22" rx="3"/>`;
  if (cut !== null)
    out += `<rect class="ag-plank is-cut" x="${x}" y="${y - 22}" width="${f1(cut * k)}" height="22" rx="3"/>`;
  for (let c = 0; c <= max; c += 10) {
    const big = c % 50 === 0;
    out += `<path class="ag-tick" d="M${f1(cutPx(c))} ${y + 6}v${big ? 12 : 6}"/>`;
    if (big) out += label(cutPx(c), y + 46, `${c}`, 'ag-label--small');
  }
  out += label(x + max * k + 14, y + 46, 'cm', 'ag-label--small', 'start');
  if (stop !== null) {
    const sx = cutPx(stop);
    out += `<g class="ag-stop ${live ? 'is-live' : ''}" data-ag-handle="stop" transform="translate(${f1(sx)} ${y})"><rect class="ag-hit" x="-24" y="-80" width="48" height="110"/><rect x="-4" y="-52" width="8" height="62" rx="3"/><path d="M-14 -66 h28 l-14 16z"/></g>`;
    out += label(sx, y - 88, `${txt(stop, 1)} cm`, 'ag-label--stop');
  }
  kept.forEach((len, i) => {
    out += `<g class="ag-kept"><rect x="${x}" y="${y + 70 + i * 18}" width="${f1(len * k)}" height="12" rx="3"/>${label(x + len * k + 8, y + 80 + i * 18, `${txt(len, 1)} cm`, 'ag-label--tiny', 'start')}</g>`;
  });
  return `${out}</g>`;
}
/** The phone: its screen (what he composed), its keys × ÷ and sin cos tan; `deg`: always degrees. */
export function phoneSvg({ shown = '', result = '', live = false, keys = true, hold = false } = {}) {
  const { x, y, w, h } = PHONE;
  let out = `<g class="ag-phone ${live ? 'is-live' : ''} ${hold ? 'is-hold' : ''}" data-ag-phone><rect class="ag-phone__body" x="${x}" y="${y}" width="${w}" height="${h}" rx="22"/><rect class="ag-phone__screen" x="${x + 12}" y="${y + 18}" width="${w - 24}" height="92" rx="10"/>`;
  out += `<text class="ag-phone__deg" x="${x + w - 20}" y="${y + 36}" text-anchor="end">DEG</text>`;
  out += `<text class="ag-phone__in" x="${x + w - 20}" y="${y + 64}" text-anchor="end">${shown}</text>`;
  out += `<text class="ag-phone__out" x="${x + w - 20}" y="${y + 98}" text-anchor="end">${result}</text>`;
  if (keys) {
    const K = [
      ['×', 0, 0],
      ['÷', 1, 0],
      ['sin', 0, 1],
      ['cos', 1, 1],
      ['tan', 0, 2],
      ['C', 1, 2],
    ];
    for (const [key, c, r] of K) {
      const kx = x + 14 + c * 80;
      const ky = y + 124 + r * 46;
      out += `<g class="ag-key ${live ? 'is-live' : ''}" data-ag-key="${key}" transform="translate(${kx} ${ky})"><rect width="72" height="38" rx="10"/><text x="36" y="26" text-anchor="middle">${key}</text></g>`;
    }
  }
  return `${out}</g>`;
}
/** The tag of a known length, carried onto the phone's screen. */
export const lenTagSvg = ([x, y], text, live = false) =>
  `<g class="ag-lentag ${live ? 'is-live' : ''}" transform="translate(${f1(x)} ${f1(y)})" ${live ? 'data-ag-piece="len"' : ''}><rect class="ag-hit" x="-50" y="-24" width="100" height="48"/><rect x="-44" y="-16" width="88" height="32" rx="9"/><text x="0" y="6" text-anchor="middle">${text}</text></g>`;
/** Trestles under the plank. */
export const trestleSvg = (P1, P2, ground) =>
  `<g class="ag-trestle"><path d="M${f1(P1[0] + 14)} ${f1(P1[1])} L${f1(P1[0] + 4)} ${ground} M${f1(P1[0] + 14)} ${f1(P1[1])} L${f1(P1[0] + 26)} ${ground} M${f1(P2[0] - 14)} ${f1(P2[1])} L${f1(P2[0] - 26)} ${ground} M${f1(P2[0] - 14)} ${f1(P2[1])} L${f1(P2[0] - 4)} ${ground}"/></g>`;
/** A low hurdle of the course at x on the ground y. */
export const hurdleSvg = (x, y) =>
  `<g class="ag-hurdle" transform="translate(${f1(x)} ${y})"><path d="M-22 0v-34M22 0v-34"/><rect x="-26" y="-30" width="52" height="7" rx="3"/></g>`;
