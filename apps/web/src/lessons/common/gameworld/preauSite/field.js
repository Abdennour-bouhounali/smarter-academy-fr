/**
 * « Le chantier du préau » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): a sand-coloured yard, the school's pale brick, a pale sky; the timber a soft wood tint with blue
 * outlines; the brand blue for shapes. One viewBox for every place: W × H (kit2d's scene box). Every figure is drawn TO
 * SCALE, the same px per unit across and up. Design: docs/reports/DESIGN_2D_RESOUDRE_UN_TRIANGLE_RECTANGLE.md.
 *   l’atelier des gabarits  a frame ABC rectangle en B on the trestles (150 px a metre, 120 for the 5 m case), the four
 *                           jigs on the wall: each grips some parts of the frame — what it grips is judged;
 *   l’établi de découpe     the side panel of a piece at 2 px a cm, its build sheet (five slots), the saw's rule on the
 *                           panel's scale and its miter dial, the cut piece, the offcut's two corners;
 *   la ferme du préau       the préau's truss at 2 px a cm — two right triangles ASH and SHB sharing the montant [SH] —,
 *                           and the school's façade at 50 px a metre, where a laser turns about P.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to `d` decimals (0,1 + 0,2 is 0,3 here). */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
const RAD = Math.PI / 180;
export const sinD = (a) => Math.sin(a * RAD);
export const cosD = (a) => Math.cos(a * RAD);
export const tanD = (a) => Math.tan(a * RAD);
const asinD = (x) => Math.asin(x) / RAD;
const acosD = (x) => Math.acos(x) / RAD;
export const atanD = (x) => Math.atan(x) / RAD;
/** A number as a sentence writes it (« 2,8 », « 1,26 »): a comma, up to `d` decimals. */
export const txtN = (x, d = 4) => fr(x, d);

/** The five measures of a frame ABC rectangle en B: the traverse AB, the montant BC, the chevron AC, the angles. */
export const PARTS = ['AB', 'BC', 'AC', 'A', 'C'];
export const isAngle = (p) => p === 'A' || p === 'C';

/**
 * A right triangle ABC (rectangle en B) from any two data, at least one a length → { AB, BC, AC, A, C }, exact (the
 * angles in degrees). PURE.
 */
export function solveTri(d) {
  let { AB, BC, AC, A, C } = d;
  if (A === undefined && C !== undefined) A = 90 - C;
  if (A !== undefined) {
    if (AC !== undefined) [AB, BC] = [AC * cosD(A), AC * sinD(A)];
    else if (AB !== undefined) [BC, AC] = [AB * tanD(A), AB / cosD(A)];
    else if (BC !== undefined) [AB, AC] = [BC / tanD(A), BC / sinD(A)];
  } else if (AB !== undefined && BC !== undefined) AC = Math.hypot(AB, BC);
  else if (AC !== undefined && AB !== undefined) BC = Math.sqrt(AC * AC - AB * AB);
  else if (AC !== undefined && BC !== undefined) AB = Math.sqrt(AC * AC - BC * BC);
  if (A === undefined) A = atanD(BC / AB);
  return { AB, BC, AC, A, C: 90 - A };
}

/** What each jig grips, by the corner its arc is laid on (Pythagoras: no arc, the three lengths). PURE. */
export const JIGS = ['pyth', 'cos', 'sin', 'tan'];
export const JIG_NAME = { pyth: 'Pythagore', cos: 'cosinus', sin: 'sinus', tan: 'tangente' };
export function gripOf(jig, corner) {
  if (jig === 'pyth') return ['AB', 'BC', 'AC'];
  const [adj, opp] = corner === 'A' ? ['AB', 'BC'] : ['BC', 'AB'];
  if (jig === 'cos') return [corner, adj, 'AC'];
  if (jig === 'sin') return [corner, opp, 'AC'];
  return [corner, opp, adj];
}
/**
 * A jig laid at a corner, judged against what is known and asked: each part it grips is 'known', 'asked' or 'neither';
 * it LOCKS with every part known but one asked. `corner` 'B' (the right angle) is refused before (null). PURE.
 */
export function jigVerdict(jig, corner, known, asked) {
  if (jig !== 'pyth' && corner === 'B') return null;
  const parts = gripOf(jig, corner).map((p) => ({
    p,
    state: known.includes(p) ? 'known' : p === asked ? 'asked' : 'neither',
  }));
  const locks = parts.filter((x) => x.state === 'asked').length === 1 && parts.every((x) => x.state !== 'neither');
  return { parts, locks };
}
/** Every (jig, corner) that locks for a list of known parts and an asked one. PURE. */
export const locksOf = (known, asked) =>
  JIGS.flatMap((j) => (j === 'pyth' ? ['*'] : ['A', 'C']).map((c) => [j, c])).filter(
    ([j, c]) => jigVerdict(j, c, known, asked)?.locks,
  );

/** The relation a locked jig writes, with the frame's letters (KaTeX). PURE. */
export function relationTex(jig, corner, asked) {
  if (jig === 'pyth')
    return asked === 'AC' ? 'AC^2 = AB^2 + BC^2' : `${asked}^2 = AC^2 - ${asked === 'AB' ? 'BC' : 'AB'}^2`;
  const [adj, opp] = corner === 'A' ? ['AB', 'BC'] : ['BC', 'AB'];
  const ang = `\\widehat{${corner}}`;
  if (jig === 'cos') return `\\cos ${ang} = \\dfrac{${adj}}{AC}`;
  if (jig === 'sin') return `\\sin ${ang} = \\dfrac{${opp}}{AC}`;
  return `\\tan ${ang} = \\dfrac{${opp}}{${adj}}`;
}

// ─────────────────────────────── shared drawings ───────────────────────────────

/** A piece of timber from p to q, `w` px thick: a soft wood tint, a blue outline. */
export const beam = (p, q, w = 14, cls = '', attrs = '') => {
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const L = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [(-dy / L) * (w / 2), (dx / L) * (w / 2)];
  const pts = [
    [p[0] + nx, p[1] + ny],
    [q[0] + nx, q[1] + ny],
    [q[0] - nx, q[1] - ny],
    [p[0] - nx, p[1] - ny],
  ]
    .map(([x, y]) => `${round(x, 1)},${round(y, 1)}`)
    .join(' ');
  return `<polygon class="ps-beam ${cls}" points="${pts}" ${attrs}/>`;
};
/** A dashed outline where a piece goes. */
const outline = (p, q, w = 14, attrs = '') => beam(p, q, w, 'ps-outline', attrs);
/** The square of a right angle at B, its sides along BA and BC (unit vectors u, v). */
export const rightMark = (B, u, v, s = 18) =>
  `<path class="ps-right" d="M${B[0] + u[0] * s} ${B[1] + u[1] * s} L${B[0] + (u[0] + v[0]) * s} ${B[1] + (u[1] + v[1]) * s} L${B[0] + v[0] * s} ${B[1] + v[1] * s}"/>`;
/** An arc of radius r at O from the direction a1 to a2 (degrees, counter-clockwise on screen: y up). */
const arcPath = (O, r, a1, a2) => {
  const p = (a) => [O[0] + r * Math.cos(a * RAD), O[1] - r * Math.sin(a * RAD)];
  const [s, e] = [p(a1), p(a2)];
  const large = Math.abs(a2 - a1) > 180 ? 1 : 0;
  return `M${round(s[0], 1)} ${round(s[1], 1)} A${r} ${r} 0 ${large} ${a2 > a1 ? 0 : 1} ${round(e[0], 1)} ${round(e[1], 1)}`;
};
/** A wedge (a sector) of radius r at O from a1 to a2, filled. */
export const wedge = (O, r, a1, a2, cls = 'ps-wedge', attrs = '') =>
  `<path class="${cls}" d="M${O[0]} ${O[1]} L${arcPath(O, r, a1, a2).slice(1)} Z" ${attrs}/>`;
/** A small text with a white halo (13 px at least). */
const label = (x, y, t, cls = '', anchor = 'middle') =>
  `<text class="ps-label ${cls}" x="${round(x, 1)}" y="${round(y, 1)}" text-anchor="${anchor}">${t}</text>`;
/** The ball Zéro rolls down a rafter: it rolls only on what he cut. */
export const ballSvg = (at) =>
  at ? `<circle class="ps-ball" cx="${round(at[0], 1)}" cy="${round(at[1] - 9, 1)}" r="9" data-ps-ball/>` : '';
/** A point from p toward q at t (0..1). */
export const lerpPt = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1, a site helmet on (a building site is not ridden). */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ps-zero><g class="ps-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M4 26q0 -24 26 -24q26 0 26 24z" fill="#ffd23f" stroke="${INK}" stroke-width="2.5"/>
      <rect x="0" y="23" width="60" height="6" rx="3" fill="#ffd23f" stroke="${INK}" stroke-width="2"/>
      <rect x="12" y="31" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="34" width="7" height="9" rx="3.5" fill="#6ff0ff"/><rect x="35" y="34" width="7" height="9" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="22" y="68" width="16" height="12" rx="4" fill="${BLUE}"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;
/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', hat = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-ps-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${hat ? `<path d="M-24 -136q24 -34 48 0z" fill="${hat}" stroke="${INK}" stroke-width="2.5"/><rect x="-28" y="-138" width="56" height="6" rx="3" fill="${hat}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="ps-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'M. Garnier': { top: '#f3df9c', hair: '#7a7f8c', hat: '#ffd23f' },
  Inès: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Tom: { top: '#c9d6f5', hair: '#8a5a2b' },
  Malo: { top: '#f6c6a8', hair: '#2b2222', skin: '#b98563' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 1: l’atelier des gabarits ───────────────────────────────

/** M. Garnier's open workshop: a pale wall, the floor, the board where the jigs hang. */
export const gabDecor = () => `<rect width="${W}" height="${H}" fill="#f6f1e6"/>
  <rect width="${W}" height="${H - 120}" fill="#f3f0ea"/>
  ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${60 + i * 64}" x2="${W}" y2="${60 + i * 64}" stroke="#ebe5d9" stroke-width="2"/>`).join('')}
  <rect x="0" y="${H - 120}" width="${W}" height="120" fill="#ece3d1"/>
  <rect x="722" y="80" width="230" height="500" rx="10" fill="#e9e2d2" stroke="#d6ccb6" stroke-width="2"/>
  <text class="ps-caption" x="837" y="72" text-anchor="middle">les gabarits</text>`;

/** The frame's layout: `k` px a metre, the traverse on y 520, centred on x 370 (zone x 40–700). PURE. */
export function frameAt(t, k = 150, { cx = 370, base = 520 } = {}) {
  const ax = cx - (t.AB * k) / 2;
  const A = [round(ax, 2), base];
  const B = [round(ax + t.AB * k, 2), base];
  const C = [B[0], round(base - t.BC * k, 2)];
  return { A, B, C, k };
}
/** The midpoint of a side of the frame, and a point beside it (outside the triangle) for its label. */
export function sideSpot(f, side) {
  const P = { A: f.A, B: f.B, C: f.C };
  const [p, q] = [P[side[0]], P[side[1]]];
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const out = side === 'AB' ? [0, 34] : side === 'BC' ? [44, 0] : [-30, -26];
  return { m, at: [m[0] + out[0], m[1] + out[1]] };
}
/** Where a corner's label stands (outside the triangle). */
export const cornerSpot = (f, c) =>
  ({ A: [f.A[0] - 22, f.A[1] + 8], B: [f.B[0] + 20, f.B[1] + 10], C: [f.C[0] + 16, f.C[1] - 14] })[c];

/** The trestles under the frame. */
const trestles = (f) =>
  [f.A[0] + 30, f.B[0] - 30]
    .map(
      (x) =>
        `<g class="ps-trestle"><rect x="${x - 34}" y="${f.A[1] + 8}" width="68" height="10" rx="3"/><path d="M${x - 26} ${f.A[1] + 18} L${x - 38} ${f.A[1] + 78} M${x + 26} ${f.A[1] + 18} L${x + 38} ${f.A[1] + 78}"/></g>`,
    )
    .join('');

/**
 * A frame on the trestles: the traverse, the montant (cut at HIS value when `montant` is given), the chevron (cut at
 * HIS angle when `angle` is given: a wrong one leaves a wedge of light at the joint), the right angle marked, `ghost`:
 * drawn pale (another frame).
 */
export function frameSvg(f, { montant = null, angle = null, ghost = false, gone = [] } = {}) {
  const { A, B, C, k } = f;
  let out = trestles(f);
  const cls = ghost ? 'is-ghost' : '';
  if (!gone.includes('AB')) out += beam(A, B, 14, cls);
  if (!gone.includes('BC')) {
    const top = montant === null ? C : [B[0], B[1] - montant * k];
    out += beam(B, top, 14, `${cls} ${montant !== null ? 'is-his' : ''}`);
  }
  if (!gone.includes('AC')) {
    if (angle === null) out += beam(A, C, 14, cls);
    else {
      // the chevron (its true length) laid from A at HIS angle: off the true one, its end misses the montant's top C
      const L = Math.hypot(C[0] - A[0], C[1] - A[1]);
      const top = [round(A[0] + L * cosD(angle), 1), round(A[1] - L * sinD(angle), 1)];
      const real = atanD((A[1] - C[1]) / (B[0] - A[0]));
      if (Math.abs(real - angle) > 0.5)
        out += `<path class="ps-light" d="M${A[0]} ${A[1]} L${C[0]} ${C[1]} L${top[0]} ${top[1]} Z"/>`;
      out += beam(A, top, 14, `${cls} is-his`);
    }
  }
  const u = [-1, 0];
  const v = [0, -1];
  out += rightMark(B, u, v, 16);
  return out;
}
/**
 * The montant cut at HIS value v (metres) under the true chevron: 'fits' (within half a step of the true height,
 * `step` the precision asked), 'gap' (too short: the chevron does not touch it), 'over' (too tall). PURE.
 */
export const montantFit = (v, real, step = 0.1) =>
  Math.abs(v - real) <= step / 2 + 1e-9 ? 'fits' : v < real ? 'gap' : 'over';

/** A jig on the wall (slot i of four, 190 × 110) or carried at (x, y): its frame, its tag, what it grips drawn small. */
export const JIG_SLOT = (i) => [742, 100 + i * 120];
export function jigSvg(jig, at, { live = true, small = false, piece = true } = {}) {
  const [x, y] = at;
  const w = small ? 120 : 190;
  const h = small ? 70 : 110;
  const sc = w / 190;
  // a little triangle in the jig, its gripped parts drawn thick
  const t = { A: [x + 30 * sc, y + 86 * sc], B: [x + 160 * sc, y + 86 * sc], C: [x + 160 * sc, y + 36 * sc] };
  const thick =
    jig === 'pyth' ? ['AB', 'BC', 'AC'] : jig === 'cos' ? ['AB', 'AC'] : jig === 'sin' ? ['BC', 'AC'] : ['AB', 'BC'];
  const seg = (s) =>
    `<line x1="${t[s[0]][0]}" y1="${t[s[0]][1]}" x2="${t[s[1]][0]}" y2="${t[s[1]][1]}" class="${thick.includes(s) ? 'ps-jig__held' : 'ps-jig__free'}"/>`;
  const arc = jig === 'pyth' ? '' : `<path class="ps-jig__arc" d="${arcPath(t.A, 26 * sc, 0, 21)}"/>`;
  return `<g class="ps-jig ${live ? 'is-live' : ''}" ${piece ? `data-ps-piece="jig-${jig}"` : ''} data-ps-jig="${jig}">
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="ps-jig__frame"/>
    ${['AB', 'BC', 'AC'].map(seg).join('')}${arc}
    <text class="ps-jig__tag" x="${x + 10 * sc}" y="${y + 24 * sc}">${JIG_NAME[jig]}</text></g>`;
}
/** The colour class of a gripped part's state. */
const STATE = { known: 'is-known', asked: 'is-asked', neither: 'is-neither', idle: 'is-idle' };
/**
 * A jig LAID on the frame: its arc at the corner (a quotient) and a clamp on each side it grips, each lit by its state
 * (green known, blue asked, red dashes neither). `verdict` from `jigVerdict`.
 */
export function laidJigSvg(f, jig, corner, verdict) {
  const P = { A: f.A, B: f.B, C: f.C };
  let out = '';
  for (const { p, state } of verdict.parts) {
    if (p === 'A' || p === 'C') {
      const O = P[p];
      const [a1, a2] =
        p === 'A'
          ? [0, atanD((f.A[1] - f.C[1]) / (f.B[0] - f.A[0]))]
          : [270, 270 - (90 - atanD((f.A[1] - f.C[1]) / (f.B[0] - f.A[0])))];
      out += `<path class="ps-grip-arc ${STATE[state]}" d="${arcPath(O, 54, Math.min(a1, a2), Math.max(a1, a2))}" data-ps-grip="${p}"/>`;
    } else {
      const { m } = sideSpot(f, p);
      const [q1, q2] = [P[p[0]], P[p[1]]];
      const ang = (Math.atan2(q2[1] - q1[1], q2[0] - q1[0]) * 180) / Math.PI;
      out += `<g transform="translate(${round(m[0], 1)} ${round(m[1], 1)}) rotate(${round(ang, 2)})" data-ps-grip="${p}"><rect x="-22" y="-16" width="44" height="32" rx="6" class="ps-clamp ${STATE[state]}"/></g>`;
    }
  }
  const tagAt =
    jig === 'pyth'
      ? [(f.A[0] + f.B[0]) / 2 - 40, f.C[1] + (f.A[1] - f.C[1]) * 0.55]
      : corner === 'A'
        ? [f.A[0] + 130, f.A[1] + 44]
        : [f.C[0] - 90, f.C[1] + 64];
  out += `<g class="ps-jig-tag ${verdict.locks ? 'is-locked' : ''}"><rect x="${tagAt[0] - 52}" y="${tagAt[1] - 17}" width="104" height="26" rx="8"/>${label(tagAt[0], tagAt[1] + 2, `${JIG_NAME[jig]}${verdict.locks ? ' 🔒' : ''}`, 'ps-label--tag')}</g>`;
  return out;
}
/** The corners a jig may be laid on (`data-ps-corner`), as large discs for a click. */
export const cornerHits = (f, live) =>
  ['A', 'B', 'C']
    .map((c) => {
      const p = { A: f.A, B: f.B, C: f.C }[c];
      return `<circle cx="${p[0]}" cy="${p[1]}" r="34" class="ps-corner-hit ${live ? 'is-live' : ''}" data-ps-corner="${c}"/>`;
    })
    .join('');
/** The sides and corners a label may be laid on (`data-ps-part`). */
export const partSpots = (f) => ({
  AB: sideSpot(f, 'AB').m,
  BC: sideSpot(f, 'BC').m,
  AC: sideSpot(f, 'AC').m,
  A: [f.A[0] + 40, f.A[1] - 14],
  C: [f.C[0] - 14, f.C[1] + 46],
});
export const partHits = (f, live) =>
  Object.entries(partSpots(f))
    .map(
      ([p, [x, y]]) =>
        `<circle cx="${round(x, 1)}" cy="${round(y, 1)}" r="30" class="ps-corner-hit ${live ? 'is-live' : ''}" data-ps-part="${p}"/>`,
    )
    .join('');
/** A label of the bench (« connu », « ? ») at (x, y). */
export const tagSvg = (id, text, at, { asked = false, piece = true } = {}) =>
  `<g class="ps-tag ${asked ? 'is-asked' : 'is-known'}" ${piece ? `data-ps-piece="${id}"` : ''} transform="translate(${round(at[0], 1)} ${round(at[1], 1)})"><rect x="-38" y="-18" width="76" height="36" rx="9"/><text y="7" text-anchor="middle">${text}</text></g>`;

// ─────────────────────────────── place 2: l’établi de découpe ───────────────────────────────

/** The cutting bench under the site's tarpaulin. */
export const decDecor = () => `<rect width="${W}" height="${H}" fill="#f4f1ea"/>
  <path d="M0 0 H${W} V34 Q${W / 2} 58 0 34 Z" fill="#dfe8f6"/>
  <rect x="18" y="78" width="644" height="374" rx="10" fill="#f8f3e8" stroke="#ddd2bc" stroke-width="2"/>
  <rect x="0" y="462" width="${W}" height="250" fill="#ece3d1"/>
  <rect x="14" y="474" width="${W - 28}" height="226" rx="10" fill="#efe6d4" stroke="#ddd2bc" stroke-width="2"/>`;
/** The panel's layout: 2 px a cm, B the right angle at the bottom right, the traverse on y 420, centred on x 340. */
export function panelAt(t, k = 2, { cx = 340, base = 420 } = {}) {
  return frameAt(t, k, { cx, base });
}
/** The build sheet's slots (x 680–940, y 90–420): five of 240 × 56. */
const SLOT = (i) => [690, 96 + i * 64];
const SLOT_UNIT = { AB: 'cm, au cm', BC: 'cm, au cm', AC: 'cm, au cm', A: '°, au degré', C: '°, au degré' };
export const SLOT_NAME = {
  AB: 'la traverse',
  BC: 'le montant',
  AC: 'le chevron',
  A: 'l’angle en A',
  C: 'l’angle en C',
};
/** The sheet: each slot its name, its unit, its value or « ? »; `live`: the slots he may tap. */
export function sheetSvg(values, live = [], lit = null) {
  return PARTS.map((p, i) => {
    const [x, y] = SLOT(i);
    const v = values[p];
    return `<g class="ps-slot ${v !== undefined ? 'is-filled' : ''} ${live.includes(p) ? 'is-live' : ''} ${lit === p ? 'is-lit' : ''}" data-ps-slot="${p}">
      <rect x="${x}" y="${y}" width="240" height="56" rx="10"/>
      <text class="ps-slot-name" x="${x + 12}" y="${y + 34}">${SLOT_NAME[p]}</text>
      <text class="ps-slot__unit" x="${x + 232}" y="${y + 48}" text-anchor="end">${SLOT_UNIT[p]}</text>
      <text class="ps-slot__val" x="${x + 232}" y="${y + 30}" text-anchor="end">${v === undefined ? '?' : `${txtN(v)}${isAngle(p) ? '°' : ''}`}</text></g>`;
  }).join('');
}
/** The saw's rule: 0 to 320 cm on the panel's scale (2 px a cm) from x 30, on y 520. */
export const RULE = { x: 30, y: 520, k: 2, max: 320 };
const ruleX = (cm) => RULE.x + cm * RULE.k;
export function ruleSvg(stop = null) {
  let out = `<rect class="ps-rule" x="${RULE.x - 6}" y="${RULE.y - 20}" width="${RULE.max * RULE.k + 12}" height="30" rx="5"/>`;
  for (let c = 0; c <= RULE.max; c += 10) {
    const big = c % 50 === 0;
    out += `<line class="ps-tick" x1="${ruleX(c)}" y1="${RULE.y - 20}" x2="${ruleX(c)}" y2="${RULE.y - (big ? 4 : 12)}"/>`;
    if (big) out += `<text class="ps-num" x="${ruleX(c)}" y="${RULE.y + 30}" text-anchor="middle">${c}</text>`;
  }
  out += `<text class="ps-caption" x="${ruleX(RULE.max) + 14}" y="${RULE.y + 2}">cm</text>`;
  if (stop !== null)
    out += `<g class="ps-stop" data-ps-stop="${round(stop, 2)}" transform="translate(${round(ruleX(stop), 1)} ${RULE.y - 5})"><rect x="-7" y="-28" width="14" height="46" rx="3"/><path d="M0 -36 L-7 -46 H7 Z"/></g>`;
  return out;
}
/** The miter dial at the rule's right end: HIS angle shown (diameter 120 px). */
const DIAL = [820, 590];
export function dialSvg(angle = null) {
  const [x, y] = DIAL;
  let out = `<circle class="ps-dial" cx="${x}" cy="${y}" r="60"/><path class="ps-dial__half" d="${arcPath(DIAL, 52, 0, 90)}"/>`;
  for (let a = 0; a <= 90; a += 10) {
    const p = [x + 52 * Math.cos(a * RAD), y - 52 * Math.sin(a * RAD)];
    const q = [x + 60 * Math.cos(a * RAD), y - 60 * Math.sin(a * RAD)];
    out += `<line class="ps-tick" x1="${round(p[0], 1)}" y1="${round(p[1], 1)}" x2="${round(q[0], 1)}" y2="${round(q[1], 1)}"/>`;
  }
  out += `<line class="ps-dial__base" x1="${x}" y1="${y}" x2="${x + 58}" y2="${y}"/>`;
  if (angle !== null) {
    out += `<line class="ps-dial__hand" x1="${x}" y1="${y}" x2="${round(x + 58 * Math.cos(angle * RAD), 1)}" y2="${round(y - 58 * Math.sin(angle * RAD), 1)}" data-ps-dial="${angle}"/>`;
    out += label(x, y + 34, `${txtN(angle)}°`, 'ps-label--big');
  } else out += label(x, y + 34, 'l’onglet', 'ps-caption');
  return out;
}
/** A cut plank lying on the bench (its length v cm at 2 px a cm), a piece he carries into its outline. */
export const PLANK_AT = [30, 616];
export const plankSvg = (id, v, at = PLANK_AT, live = true) =>
  `<g class="ps-plank ${live ? 'is-live' : ''}" ${live ? `data-ps-piece="${id}"` : ''}>${live ? `<rect class="ps-hit" x="${at[0] - 8}" y="${at[1] - 20}" width="${v * 2 + 16}" height="74" fill="transparent"/>` : ''}${beam(at, [at[0] + v * 2, at[1]], 16)}${label(at[0] + v, at[1] + 34, `${txtN(v)} cm`)}</g>`;
/** The offcut: a copy of the triangle (scaled to fit x 30–330), its two acute corners as wedges he tears off. */
export function offcutOf(t) {
  const k = Math.min(300 / t.AB, 150 / t.BC, 1.2);
  const A = [40, 680];
  const B = [40 + t.AB * k, 680];
  const C = [B[0], 680 - t.BC * k];
  return { A, B, C, k };
}
/** The panel's three pieces: laid (his value), their outline (dashed) when not yet. */
export function panelSvg(f, laid = {}) {
  let out = '';
  for (const s of ['AB', 'BC', 'AC']) {
    const P = { A: f.A, B: f.B, C: f.C };
    out += outline(P[s[0]], P[s[1]], 16, `data-ps-outline="${s}"`);
  }
  const { A, B, C, k } = f;
  if (laid.AB !== undefined) out += beam(A, [A[0] + laid.AB * k, A[1]], 16, 'is-laid');
  if (laid.BC !== undefined) out += beam(B, [B[0], B[1] - laid.BC * k], 16, 'is-laid');
  if (laid.AC !== undefined) {
    const ang = laid.angle ?? atanD((A[1] - C[1]) / (B[0] - A[0]));
    out += beam(A, [A[0] + laid.AC * k * cosD(ang), A[1] - laid.AC * k * sinD(ang)], 16, 'is-laid');
  }
  out += rightMark(B, [-1, 0], [0, -1], 16);
  return out;
}

// ─────────────────────────────── place 3: la ferme du préau ───────────────────────────────

/** The yard: sand, the school's pale brick behind, a pale sky. */
export const fermeDecor = () => `<rect width="${W}" height="${H}" fill="#f1f5fb"/>
  <rect x="0" y="40" width="${W}" height="${H - 40}" fill="#f6eee2"/>
  ${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${60 + i * 26}" x2="${W}" y2="${60 + i * 26}" stroke="#efe3d1" stroke-width="2"/>`).join('')}
  <rect x="0" y="${H - 150}" width="${W}" height="150" fill="#efe4cc"/>`;
/** The truss's layout: 2 px a cm, the traverse on y 480, centred on x 480 (every case at most 760 px wide). */
export function trussAt(t, k = 2, { cx = 480, base = 480 } = {}) {
  const ax = cx - ((t.AH + t.HB) * k) / 2;
  const A = [round(ax, 2), base];
  const Hh = [round(ax + t.AH * k, 2), base];
  const B = [round(ax + (t.AH + t.HB) * k, 2), base];
  const S = [Hh[0], round(base - t.SH * k, 2)];
  return { A, H: Hh, B, S, k };
}
/** A truss from its grand pan's data and its petit pan's angle (any two of each side, the montant shared). PURE. */
export function truss(d) {
  let { AS, AH, SH, A, B, SB, HB } = d;
  if (SH === undefined) {
    if (AS !== undefined && A !== undefined) SH = AS * sinD(A);
    else if (AH !== undefined && A !== undefined) SH = AH * tanD(A);
    else if (SB !== undefined && HB !== undefined) SH = Math.sqrt(SB * SB - HB * HB);
  }
  if (A === undefined) A = AS !== undefined ? asinD(SH / AS) : atanD(SH / AH);
  if (AH === undefined) AH = SH / tanD(A);
  if (AS === undefined) AS = SH / sinD(A);
  if (B === undefined) B = SB !== undefined ? asinD(SH / SB) : atanD(SH / HB);
  if (HB === undefined) HB = SH / tanD(B);
  if (SB === undefined) SB = SH / sinD(B);
  return { AS, AH, SH, A, B, SB, HB };
}
/**
 * The truss: the two triangles tinted (ASH, SHB; `lit` one lit, the other faded), the traverse, the montant (HIS value
 * when `montant` is given, absent when carried), the grand pan, the petit pan (HIS length when `pan` is given).
 */
export function trussSvg(f, { lit = null, montant = 'real', pan = 'real', grand = 'real', hits = false } = {}) {
  const { A, H: Hh, B, S, k } = f;
  const tri = (id, pts) =>
    `<polygon class="ps-tri ps-tri--${id} ${lit && lit !== id ? 'is-faded' : ''} ${lit === id ? 'is-lit' : ''}" points="${pts.map((p) => p.join(',')).join(' ')}" ${hits ? `data-ps-tri="${id}"` : ''}/>`;
  let out = tri('ASH', [A, S, Hh]) + tri('SHB', [S, Hh, B]);
  out += beam(A, B, 14);
  if (montant === 'real') out += beam(Hh, S, 14, 'ps-montant');
  else if (typeof montant === 'number') out += beam(Hh, [Hh[0], Hh[1] - montant * k], 14, 'ps-montant is-his');
  if (grand === 'real') out += beam(A, S, 14);
  else if (grand && typeof grand === 'object') {
    const g = grand;
    out += beam(A, [A[0] + g.len * k * cosD(g.ang), A[1] - g.len * k * sinD(g.ang)], 14, 'is-his');
  }
  if (pan === 'real') out += beam(S, B, 14);
  else if (typeof pan === 'number') {
    // HIS petit pan laid from S along the real slope
    const L = Math.hypot(B[0] - S[0], B[1] - S[1]);
    const e = lerpPt(S, B, (pan * k) / L);
    out += beam(S, e, 14, 'is-his');
  }
  out += rightMark(Hh, [-1, 0], [0, -1], 14) + rightMark(Hh, [1, 0], [0, -1], 14);
  return out;
}

/** The façade (goal 2): the yard and the wall at 50 px a metre; P at (100, 640), F the wall's foot at x 700. */
export const FACADE = { k: 50, P: [100, 640], Fx: 700 };
export const facadeY = (m) => FACADE.P[1] - m * FACADE.k;
/** The beam's end on the wall for an angle about P (degrees). */
export const beamEnd = (a) => [FACADE.Fx, round(FACADE.P[1] - (FACADE.Fx - FACADE.P[0]) * tanD(a), 2)];
/** The laser's angle for a pointer's point: about P, 5° to 45°, a magnet within 2° of each mark. PURE. */
export function laserAngle(at, magnets = []) {
  const raw = atanD((FACADE.P[1] - at[1]) / Math.max(1, at[0] - FACADE.P[0]));
  const a = Math.max(5, Math.min(45, raw));
  const near = magnets.find((m) => Math.abs(m - a) <= 2);
  return near ?? round(Math.round(a * 2) / 2, 1);
}
/** The school's wall, its clock between M and N, the yard; `marks`: the clock's bottom and top heights (metres). */
export function facadeSvg({ m, n }, { beam: a = null, tris = [], ribbon = null } = {}) {
  const { P, Fx, k } = FACADE;
  const [yM, yN] = [facadeY(m), facadeY(n)];
  let out = `<rect x="${Fx}" y="90" width="240" height="${P[1] - 90}" class="ps-wall"/>`;
  for (let i = 0; i < 20; i += 1)
    out += `<line x1="${Fx}" y1="${110 + i * 27}" x2="${Fx + 240}" y2="${110 + i * 27}" class="ps-brick"/>`;
  out += `<rect x="${Fx + 70}" y="${round(yN, 1)}" width="100" height="${round(yM - yN, 1)}" rx="10" class="ps-clockbox"/>`;
  out += `<circle cx="${Fx + 120}" cy="${round((yM + yN) / 2, 1)}" r="${round(Math.min(30, (yM - yN) / 2 - 6), 1)}" class="ps-clock"/>`;
  out += `<line x1="0" y1="${P[1]}" x2="${W}" y2="${P[1]}" class="ps-ground"/>`;
  for (const [id, h] of tris) {
    const top = [Fx, facadeY(h)];
    out += `<polygon class="ps-tri ps-tri--${id}" points="${P.join(',')} ${Fx},${P[1]} ${top.join(',')}" data-ps-tri="${id}"/>`;
  }
  out += rightMark([Fx, P[1]], [-1, 0], [0, -1], 16);
  out += `<circle cx="${Fx}" cy="${round(yM, 1)}" r="6" class="ps-mark"/><circle cx="${Fx}" cy="${round(yN, 1)}" r="6" class="ps-mark"/>`;
  if (ribbon !== null)
    out += `<rect x="${Fx + 4}" y="${round(facadeY(n), 1)}" width="12" height="${round(ribbon * k, 1)}" class="ps-ribbon" data-ps-ribbon="${ribbon}"/>`;
  if (a !== null) {
    const e = beamEnd(a);
    out += `<line class="ps-laser-beam" x1="${P[0]}" y1="${P[1]}" x2="${e[0]}" y2="${e[1]}"/>`;
    out += `<g class="ps-laser" data-ps-handle="laser" transform="translate(${e[0] - 40} ${round(e[1] + 40 * tanD(a), 1)})"><circle r="26" class="ps-hit"/><circle r="11"/></g>`;
  }
  out += `<g class="ps-laserbox" transform="translate(${P[0]} ${P[1]})"><rect x="-16" y="-14" width="32" height="22" rx="5"/></g>`;
  return out;
}

// ─────────────────────────────── the build sheet's relations ───────────────────────────────

const FN = { cos: cosD, sin: sinD, tan: tanD };
const INV = { cos: acosD, sin: asinD, tan: atanD };
/** fn(corner) = a / b, solved for p (one of corner, a, b) from `vals`. PURE. */
const solveBy = (fn, corner, a, b, p, vals) =>
  p === corner ? INV[fn](vals[a] / vals[b]) : p === a ? vals[b] * FN[fn](vals[corner]) : vals[a] / FN[fn](vals[corner]);
const okNum = (x) => (Number.isFinite(x) && x > 0 ? x : null);
/**
 * The relations that could give the part `p` of a frame from the values `vals` already on the sheet: `valid` (every
 * other part known: its value), `off` (one part not known yet: `missing`), and ONE `wrong` relation — the roles
 * exchanged (cos ↔ sin, the tangent's quotient upside down) or, with no angle in play, the lengths added — with the
 * value it would cut. PURE.
 */
export function relationsFor(p, vals) {
  const has = (x) => x !== p && vals[x] !== undefined;
  const list = [];
  if (!isAngle(p)) {
    const others = ['AB', 'BC', 'AC'].filter((x) => x !== p);
    const missing = others.find((x) => !has(x)) ?? null;
    const o = others.find((x) => x !== 'AC');
    const value = missing
      ? null
      : p === 'AC'
        ? Math.hypot(vals.AB, vals.BC)
        : okNum(Math.sqrt(vals.AC ** 2 - vals[o] ** 2));
    list.push({ id: 'pyth', tex: relationTex('pyth', null, p), value, missing });
  }
  for (const corner of ['A', 'C'])
    for (const jig of ['cos', 'sin', 'tan']) {
      const [c, a, b] = gripOf(jig, corner);
      if (![c, a, b].includes(p)) continue;
      const missing = [c, a, b].find((x) => x !== p && !has(x)) ?? null;
      list.push({
        id: `${jig}${corner}`,
        tex: relationTex(jig, corner, p),
        value: missing ? null : okNum(solveBy(jig, c, a, b, p, vals)),
        missing,
      });
    }
  const valid = list.filter((x) => !x.missing && x.value !== null);
  const off = list.filter((x) => x.missing);
  const base = valid.find((x) => x.id !== 'pyth');
  let wrong = null;
  if (base) {
    const jig = base.id.slice(0, 3);
    const corner = base.id[3];
    const [c, a, b] = gripOf(jig, corner);
    const ang = `\\widehat{${corner}}`;
    wrong =
      jig === 'tan'
        ? {
            id: 'wrong',
            tex: `\\tan ${ang} = \\dfrac{${b}}{${a}}`,
            value: okNum(solveBy('tan', c, b, a, p, vals)),
            family: 'role',
          }
        : {
            id: 'wrong',
            tex: `\\${jig === 'cos' ? 'sin' : 'cos'} ${ang} = \\dfrac{${a}}{${b}}`,
            value: okNum(solveBy(jig === 'cos' ? 'sin' : 'cos', c, a, b, p, vals)),
            family: 'role',
          };
  } else if (valid.length) {
    const o = ['AB', 'BC'].find((x) => x !== p);
    wrong =
      p === 'AC'
        ? { id: 'wrong', tex: 'AC = AB + BC', value: vals.AB + vals.BC, family: 'pythagore' }
        : { id: 'wrong', tex: `${p}^2 = AC^2 + ${o}^2`, value: Math.hypot(vals.AC, vals[o]), family: 'pythagore' };
  }
  return { valid, off, wrong };
}
