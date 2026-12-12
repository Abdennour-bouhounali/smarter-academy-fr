/**
 * « La chocolaterie » — the world's MATHS and DRAWINGS (inline SVG strings, PURE: no DOM). Pale decor (GAME_WORLD.md
 * §0 A2); the moulds, the frames and the handles brand blue; the chocolate a warm saturated brown (it carries the
 * quantity). One viewBox for every place: W × H (kit2d's scene box). Design:
 * docs/reports/DESIGN_2D_VOLUME_BOULE_ET_ASSEMBLAGES.md.
 *
 * Solids are seen from the side: a flat face is an ellipse (a disc seen slightly from above), a hidden part (a hollow)
 * is dashed. A piece is a STACK of segments, bottom first — { kind, r, h } for the round ones ('cyl', 'cone' point up,
 * 'coneDown' point down, 'dome' flat side down, 'domeDown' flat side up, 'ball'), { kind, w, d, h } for 'pave' and
 * 'pyr', { kind: 'frustum', r, r2, h }, and a `hole` ({ kind, r, h, from }) carved inside a segment. Its volume is
 * exact (π kept as a factor: `kOf`), its fill under a height is integrated numerically (`volBelow`), so a pour is drawn
 * at the right level whatever the shape.
 *   les moules     (place 1) four moulds of radius r and height r: a cone point down, a half-ball, two cylinders;
 *   la tempéreuse  (place 2) a tube graduated 0–200 cm³ (2,7 px a cm³), a clip, a loupe ×10 / ×100, a tray of moulds;
 *   la guitare     (place 3) the piece on its turntable (30 px a cm), the wire, the shelf of six moulds;
 *   la vitrine     (place 4) the counter (20 px a cm): pieces stacked or carved, the custom mould, the copper pot.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
/** The flat face of a solid seen from the side: an ellipse of height E × its width. */
const E = 0.28;

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number as a sentence writes it (« 4,5 », « 1 543,5 »). */
export const txtN = (x, d = 4) => fr(x, d);
/** A number in KaTeX (`4{,}5`, `1\,543{,}5`). */
export const texN = (x, d = 4) => fr(x, d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');

/** The numbers in front of π. */
export const kBall = (r) => round((4 * r ** 3) / 3);
export const kDome = (r) => round((2 * r ** 3) / 3);
export const kCyl = (r, h) => round(r * r * h);
export const kCone = (r, h) => round((r * r * h) / 3);

/** A fraction typed (numerator, denominator) → its value, or null. Two fractions are equal when a·d = b·c. */
export const fracEq = (a, b, c, d) => b !== 0 && d !== 0 && Math.abs(a * d - b * c) < 1e-9;

/** One segment's height in cm. */
export const segH = (s) => (s.kind === 'ball' ? 2 * s.r : s.kind === 'dome' || s.kind === 'domeDown' ? s.r : s.h);
/** A stack's height in cm. */
export const stackH = (stack) => round(stack.reduce((t, s) => t + segH(s), 0));
/** The joints of a stack: the heights where one segment meets the next (cm). */
export const jointsOf = (stack) => {
  const out = [];
  let z = 0;
  for (let i = 0; i < stack.length - 1; i += 1) {
    z = round(z + segH(stack[i]));
    out.push(z);
  }
  return out;
};

/** A segment's EXACT volume: { k (the factor of π), c (the cm³ without π) }. A hole is taken away. */
export function kOf(s) {
  let v;
  switch (s.kind) {
    case 'cyl':
      v = { k: kCyl(s.r, s.h), c: 0 };
      break;
    case 'cone':
    case 'coneDown':
      v = { k: kCone(s.r, s.h), c: 0 };
      break;
    case 'dome':
    case 'domeDown':
      v = { k: kDome(s.r), c: 0 };
      break;
    case 'ball':
      v = { k: kBall(s.r), c: 0 };
      break;
    case 'pave':
      v = { k: 0, c: round(s.w * s.d * s.h) };
      break;
    case 'pyr':
      v = { k: 0, c: round((s.w * s.d * s.h) / 3) };
      break;
    case 'frustum':
      v = { k: round(((s.r * s.r + s.r * s.r2 + s.r2 * s.r2) * s.h) / 3), c: 0 };
      break;
    default:
      v = { k: 0, c: 0 };
  }
  for (const hole of [].concat(s.hole ?? [])) {
    const n = hole.n ?? 1;
    const hv = kOf({ ...hole, hole: null });
    v = { k: round(v.k - n * hv.k), c: round(v.c - n * hv.c) };
  }
  return v;
}
/** A stack's exact volume { k, c } and in cm³. */
export const stackK = (stack) =>
  stack.reduce(
    (t, s) => {
      const v = kOf(s);
      return { k: round(t.k + v.k), c: round(t.c + v.c) };
    },
    { k: 0, c: 0 },
  );

/** The area (cm²) of a segment's cross-section at local height t (0 at its bottom), its holes taken away. */
function areaAt(s, t) {
  const h = segH(s);
  if (t < 0 || t > h) return 0;
  const P = Math.PI;
  let a;
  switch (s.kind) {
    case 'cyl':
      a = P * s.r * s.r;
      break;
    case 'cone':
      a = P * (s.r * (1 - t / h)) ** 2;
      break;
    case 'coneDown':
      a = P * ((s.r * t) / h) ** 2;
      break;
    case 'dome':
      a = P * (s.r * s.r - t * t);
      break;
    case 'domeDown':
      a = P * (s.r * s.r - (s.r - t) ** 2);
      break;
    case 'ball':
      a = P * (s.r * s.r - (t - s.r) ** 2);
      break;
    case 'pave':
      a = s.w * s.d;
      break;
    case 'pyr':
      a = s.w * s.d * (1 - t / h) ** 2;
      break;
    case 'frustum':
      a = P * (s.r + ((s.r2 - s.r) * t) / h) ** 2;
      break;
    default:
      a = 0;
  }
  for (const hole of [].concat(s.hole ?? []))
    a -= (hole.n ?? 1) * areaAt({ ...hole, hole: null }, t - (hole.from ?? 0));
  return Math.max(0, a);
}
/** The volume (cm³) of a stack under the height z, integrated (Simpson, 600 slices a segment). */
export function volBelow(stack, z) {
  let base = 0;
  let v = 0;
  for (const s of stack) {
    const h = segH(s);
    const top = Math.min(h, z - base);
    if (top > 0) {
      const n = 600;
      const dt = top / n;
      let sum = areaAt(s, 0) + areaAt(s, top);
      for (let i = 1; i < n; i += 1) sum += (i % 2 ? 4 : 2) * areaAt(s, i * dt);
      v += (sum * dt) / 3;
    }
    base += h;
  }
  return v;
}
/** Where a pour of V cm³ stands in a stack: { z (cm), over (cm³ spilled, 0 when it holds) }. */
export function fillOf(stack, V) {
  const Ht = stackH(stack);
  const cap = volBelow(stack, Ht);
  if (V >= cap - 1e-6) return { z: Ht, over: Math.max(0, V - cap), cap };
  let lo = 0;
  let hi = Ht;
  for (let i = 0; i < 50; i += 1) {
    const mid = (lo + hi) / 2;
    if (volBelow(stack, mid) < V) lo = mid;
    else hi = mid;
  }
  return { z: (lo + hi) / 2, over: 0, cap };
}
/** The mould a segment drops into (a cone point down is a cone, a half-ball is a half-ball either way up). */
export const mouldOf = (s) =>
  ({
    cyl: 'cyl',
    cone: 'cone',
    coneDown: 'cone',
    dome: 'dome',
    domeDown: 'dome',
    ball: 'ball',
    pave: 'pave',
    pyr: 'pyr',
  })[s.kind] ?? null;
/** A stack cut at the height c (cm): its two parts, and whether the wire passed at a joint. */
export function cutStack(stack, c) {
  const joints = jointsOf(stack);
  const atJoint = joints.some((j) => Math.abs(j - c) < 1e-9);
  let z = 0;
  const lower = [];
  const upper = [];
  for (const s of stack) {
    const h = segH(s);
    if (z + h <= c + 1e-9) lower.push(s);
    else if (z >= c - 1e-9) upper.push(s);
    else {
      lower.push({ ...s, part: 'low', cut: round(c - z) });
      upper.push({ ...s, part: 'high', cut: round(c - z) });
    }
    z = round(z + h);
  }
  return { atJoint, lower, upper };
}

// ─────────────────────────────── the side views of the solids ───────────────────────────────

const f1 = (x) => Math.round(x * 10) / 10;
/**
 * One segment drawn standing, its bottom centre at (cx, y), `k` px a cm. `cls`: the material ('cw-choc', 'cw-mould',
 * 'cw-ghost'). → { svg, top } (top: the y of its upper end).
 */
export function segSvg(s, cx, y, k, cls = 'cw-choc') {
  const h = segH(s) * k;
  const r = (s.r ?? 0) * k;
  const e = r * E;
  const top = y - h;
  let svg = '';
  switch (s.kind) {
    case 'cyl':
      svg = `<path class="${cls}" d="M${f1(cx - r)} ${f1(top)}L${f1(cx - r)} ${f1(y)}A${f1(r)} ${f1(e)} 0 0 0 ${f1(cx + r)} ${f1(y)}L${f1(cx + r)} ${f1(top)}Z"/><ellipse class="${cls} cw-face" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(r)}" ry="${f1(e)}"/>`;
      break;
    case 'cone':
      svg = `<path class="${cls}" d="M${f1(cx - r)} ${f1(y)}A${f1(r)} ${f1(e)} 0 0 0 ${f1(cx + r)} ${f1(y)}L${f1(cx)} ${f1(top)}Z"/>`;
      break;
    case 'coneDown':
      svg = `<path class="${cls}" d="M${f1(cx - r)} ${f1(top)}L${f1(cx)} ${f1(y)}L${f1(cx + r)} ${f1(top)}Z"/><ellipse class="${cls} cw-face" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(r)}" ry="${f1(e)}"/>`;
      break;
    case 'dome':
      svg = `<path class="${cls}" d="M${f1(cx - r)} ${f1(y)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(cx + r)} ${f1(y)}A${f1(r)} ${f1(e)} 0 0 1 ${f1(cx - r)} ${f1(y)}Z"/>`;
      break;
    case 'domeDown':
      svg = `<path class="${cls}" d="M${f1(cx - r)} ${f1(top)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(cx + r)} ${f1(top)}Z"/><ellipse class="${cls} cw-face" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(r)}" ry="${f1(e)}"/>`;
      break;
    case 'ball':
      svg = `<circle class="${cls}" cx="${f1(cx)}" cy="${f1(y - r)}" r="${f1(r)}"/><path class="cw-equator" d="M${f1(cx - r)} ${f1(y - r)}A${f1(r)} ${f1(e)} 0 0 0 ${f1(cx + r)} ${f1(y - r)}"/>`;
      break;
    case 'pave': {
      const w = s.w * k;
      const dx = s.d * k * 0.3;
      const dy = s.d * k * 0.22;
      const x0 = cx - w / 2 - dx / 2;
      svg = `<path class="${cls}" d="M${f1(x0)} ${f1(y)}h${f1(w)}v${f1(-h)}h${f1(-w)}Z"/><path class="${cls} cw-face" d="M${f1(x0)} ${f1(top)}l${f1(dx)} ${f1(-dy)}h${f1(w)}l${f1(-dx)} ${f1(dy)}Z"/><path class="${cls} cw-side" d="M${f1(x0 + w)} ${f1(y)}l${f1(dx)} ${f1(-dy)}v${f1(-h)}l${f1(-dx)} ${f1(dy)}Z"/>`;
      break;
    }
    case 'pyr': {
      const w = s.w * k;
      const dx = s.d * k * 0.3;
      const dy = s.d * k * 0.22;
      const x0 = cx - w / 2 - dx / 2;
      const ax = cx;
      const ay = top - dy / 2;
      svg = `<path class="${cls}" d="M${f1(x0)} ${f1(y)}h${f1(w)}L${f1(ax)} ${f1(ay)}Z"/><path class="${cls} cw-side" d="M${f1(x0 + w)} ${f1(y)}l${f1(dx)} ${f1(-dy)}L${f1(ax)} ${f1(ay)}Z"/>`;
      break;
    }
    case 'frustum': {
      const r2 = s.r2 * k;
      svg = `<path class="${cls}" d="M${f1(cx - r)} ${f1(y)}A${f1(r)} ${f1(e)} 0 0 0 ${f1(cx + r)} ${f1(y)}L${f1(cx + r2)} ${f1(top)}L${f1(cx - r2)} ${f1(top)}Z"/><ellipse class="${cls} cw-face" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(r2)}" ry="${f1(r2 * E)}"/>`;
      break;
    }
    default:
  }
  // a hole carved inside: dashed, the hollow seen through
  for (const hole of [].concat(s.hole ?? [])) {
    const n = hole.n ?? 1;
    for (let i = 0; i < n; i += 1) {
      const off = n > 1 ? (i - (n - 1) / 2) * (s.w ?? 2 * s.r) * k * (0.8 / n) : 0;
      svg += segSvg({ ...hole, hole: null }, cx + off, y - (hole.from ?? 0) * k, k, 'cw-hollow').svg;
    }
  }
  return { svg, top };
}
/** A stack drawn standing, bottom centre at (cx, y). → { svg, tops: [y of each segment's top] }. */
export function stackSvg(stack, cx, y, k, cls = 'cw-choc') {
  let at = y;
  let svg = '';
  const tops = [];
  for (const s of stack) {
    const d = segSvg(s, cx, at, k, cls);
    svg += d.svg;
    at = d.top;
    tops.push(at);
  }
  return { svg, tops };
}
/**
 * A pour inside a stack's mould: the mould's cavity outlined, the chocolate up to the height of `V` cm³ (a clip of
 * the stack's own shape under the level), the overflow as a puddle with its amount. → svg.
 */
export function pourSvg(stack, cx, y, k, V, { id = 'p', spill = true } = {}) {
  const { z, over } = fillOf(stack, Math.max(0, V));
  const Ht = stackH(stack) * k;
  const level = y - z * k;
  const shape = stackSvg(stack, cx, y, k, 'cw-cavity').svg;
  const chocolate = stackSvg(
    stack.map((s) => ({ ...s, hole: null })),
    cx,
    y,
    k,
    'cw-choc cw-choc--poured',
  ).svg;
  const holes = stackSvg(
    stack.filter((s) => s.hole),
    cx,
    y,
    k,
    'cw-none',
  ).svg;
  const W2 = 220;
  let svg = `<defs><clipPath id="cw-clip-${id}"><rect x="${f1(cx - W2)}" y="${f1(level)}" width="${2 * W2}" height="${f1(y - level + 30)}"/></clipPath></defs>`;
  svg += shape;
  svg += `<g clip-path="url(#cw-clip-${id})">${chocolate}</g>${holes}`;
  if (z > 0.01 && z < stackH(stack) - 0.01)
    svg += `<line class="cw-level" x1="${f1(cx - 110)}" y1="${f1(level)}" x2="${f1(cx + 110)}" y2="${f1(level)}"/>`;
  if (over > 0.05 && spill) {
    // the overflow runs down OUTSIDE the mould, from its widest rim, into a puddle beside its foot
    const R = Math.max(...stack.map((s) => Math.max(s.r ?? 0, s.r2 ?? 0, (s.w ?? 0) / 2))) * k;
    svg += `<path class="cw-choc" d="M${f1(cx + R - 10)} ${f1(y - Ht)}q22 -6 22 14v${f1(Math.max(0, Ht - 14))}" fill="none" stroke-width="8" stroke-linecap="round"/><path class="cw-choc" d="M${f1(cx + R - 30)} ${f1(y + 4)}q42 -14 84 0q-42 14 -84 0z"/>`;
  }
  return svg;
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1, a white toque and a blue apron (indoors, in a workshop). */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-cw-zero><g class="cw-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <path d="M12 12q-6 -16 8 -16q4 -10 14 -6q12 -6 16 6q12 0 6 16z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M16 62h28v30q-14 8 -28 0z" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (
  x,
  y,
  { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', toque = false, s = 0.8 } = {},
) =>
  `<g transform="translate(${x} ${y})" data-cw-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <path d="M-16 -100h32l-2 50h-28z" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${toque ? `<path d="M-18 -142q-10 -22 6 -24q4 -12 14 -8q12 -6 16 8q14 2 0 24z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-(toque ? 178 : 160) * s - 6)}" text-anchor="middle" class="cw-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Roux': { top: '#e9b8a6', hair: '#6e6e7a', toque: true },
  Inès: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Malo: { top: '#f3df9c', hair: '#8a5a2b', toque: true },
  Théo: { top: '#c9d6f5', hair: '#2b2222', skin: '#b98563' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.66) => personSvg(x, y, { name, ...LOOK[name], s });

/** A workshop's back wall: pale tiles, a cream floor from `floor` down. */
export const roomDecor = (floor = 600, wall = '#fbf6ee', ground = '#f2ebe0') =>
  `<rect width="${W}" height="${H}" fill="${wall}"/>${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 64}" y1="0" x2="${i * 64}" y2="${floor}" stroke="#f1e8da" stroke-width="2"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<line x1="0" y1="${i * 64}" x2="${W}" y2="${i * 64}" stroke="#f1e8da" stroke-width="2"/>`).join('')}<rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="${ground}"/>`;

/** A big label on the scene (SVG text, never under 14 px), with a white halo. */
export const label = (x, y, text, { size = 16, anchor = 'middle', cls = '' } = {}) =>
  `<text class="cw-label ${cls}" x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" font-size="${size}">${text}</text>`;

// ─────────────────────────────── place 1: the moulds ───────────────────────────────

/** The moulds' scale and places: r = h = 4 cm at 22 px a cm, their bottoms on the table at y = 560. */
export const MOULD = { k: 22, r: 4, base: 560, cone: 270, dome: 460, a: 660, b: 850 };
/** The height of one cylinder of radius r and height r (px). */
export const MH = MOULD.k * MOULD.r;
/** The fraction of the cylinder each mould holds (exact for every r: cone 1/3, half-ball 2/3, ball 4/3). */
export const FRACTION = {
  cone: (r) => kCone(r, r) / kCyl(r, r),
  dome: (r) => kDome(r) / kCyl(r, r),
  ball: (r) => kBall(r) / kCyl(r, r),
};

/** A cylinder mould (clear, blue rim) at cx, bottom on `base`, filled to `level` px (and a mark line `mark`). */
export function cylMouldSvg(cx, base, rpx, hpx, level = 0, { name = '', marks = [], live = false, his = null } = {}) {
  const e = rpx * E;
  const top = base - hpx;
  let svg = `<g class="cw-mould-cyl ${live ? 'is-live' : ''}" data-cw-mould="${name}">`;
  svg += `<path class="cw-glass" d="M${f1(cx - rpx)} ${f1(top)}L${f1(cx - rpx)} ${f1(base)}A${f1(rpx)} ${f1(e)} 0 0 0 ${f1(cx + rpx)} ${f1(base)}L${f1(cx + rpx)} ${f1(top)}"/>`;
  if (level > 0.5) {
    const l = Math.min(level, hpx);
    svg += `<path class="cw-choc" d="M${f1(cx - rpx)} ${f1(base - l)}L${f1(cx - rpx)} ${f1(base)}A${f1(rpx)} ${f1(e)} 0 0 0 ${f1(cx + rpx)} ${f1(base)}L${f1(cx + rpx)} ${f1(base - l)}Z"/><ellipse class="cw-choc cw-face" cx="${f1(cx)}" cy="${f1(base - l)}" rx="${f1(rpx)}" ry="${f1(e)}"/>`;
  }
  for (const [frac, text] of marks) {
    const y = base - hpx * frac;
    svg += `<line class="cw-mark" x1="${f1(cx - rpx - 8)}" y1="${f1(y)}" x2="${f1(cx + rpx + 8)}" y2="${f1(y)}"/><text class="cw-mark-t" x="${f1(cx + rpx + 12)}" y="${f1(y + 6)}">${text}</text>`;
  }
  if (his !== null) {
    const y = base - hpx * his;
    svg += `<line class="cw-his" x1="${f1(cx - rpx - 10)}" y1="${f1(y)}" x2="${f1(cx + rpx + 10)}" y2="${f1(y)}"/>`;
  }
  svg += `<ellipse class="cw-rim" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rpx)}" ry="${f1(e)}"/></g>`;
  return svg;
}
/** The cone mould, point down in its ring stand, rim at `top`; `full`: its chocolate to the brim. */
export function coneMouldSvg(cx, base, rpx, hpx, full, { live = false, tilt = 0 } = {}) {
  const top = base - hpx;
  const e = rpx * E;
  const body = `<path class="${full ? 'cw-choc' : 'cw-glass-fill'}" d="M${f1(cx - rpx)} ${f1(top)}L${f1(cx)} ${f1(base)}L${f1(cx + rpx)} ${f1(top)}Z"/><path class="cw-glass" d="M${f1(cx - rpx)} ${f1(top)}L${f1(cx)} ${f1(base)}L${f1(cx + rpx)} ${f1(top)}"/>${full ? `<ellipse class="cw-choc cw-face" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rpx)}" ry="${f1(e)}"/>` : ''}<ellipse class="cw-rim" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rpx)}" ry="${f1(e)}"/>`;
  const stand = `<path class="cw-stand" d="M${f1(cx - 40)} ${f1(base)}h80M${f1(cx - 30)} ${f1(base - hpx / 2)}L${f1(cx - 40)} ${f1(base)}M${f1(cx + 30)} ${f1(base - hpx / 2)}L${f1(cx + 40)} ${f1(base)}"/>`;
  return `<g class="cw-mould-cone ${live ? 'is-live' : ''}">${tilt ? '' : stand}<g transform="rotate(${tilt} ${cx} ${top})">${body}</g></g>`;
}
/** The half-ball mould, rim up at `base − r`, round bottom on `base`; `full`: to the brim. */
export function domeMouldSvg(cx, base, rpx, full, { tilt = 0, live = false } = {}) {
  const top = base - rpx;
  const e = rpx * E;
  const body = `<path class="${full ? 'cw-choc' : 'cw-glass-fill'}" d="M${f1(cx - rpx)} ${f1(top)}A${f1(rpx)} ${f1(rpx)} 0 0 0 ${f1(cx + rpx)} ${f1(top)}Z"/><path class="cw-glass" d="M${f1(cx - rpx)} ${f1(top)}A${f1(rpx)} ${f1(rpx)} 0 0 0 ${f1(cx + rpx)} ${f1(top)}"/>${full ? `<ellipse class="cw-choc cw-face" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rpx)}" ry="${f1(e)}"/>` : ''}<ellipse class="cw-rim" cx="${f1(cx)}" cy="${f1(top)}" rx="${f1(rpx)}" ry="${f1(e)}"/>`;
  return `<g class="cw-mould-dome ${live ? 'is-live' : ''}"><g transform="rotate(${tilt} ${cx} ${top})">${body}</g></g>`;
}
/** A ball of chocolate, two half-balls soldered (its seam glows when `seam`). */
export const ballSvg = (cx, cy, rpx, { seam = false } = {}) =>
  `<g class="cw-ball"><circle class="cw-choc" cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rpx)}"/><path class="${seam ? 'cw-seam is-on' : 'cw-seam'}" d="M${f1(cx - rpx)} ${f1(cy)}A${f1(rpx)} ${f1(rpx * E)} 0 0 0 ${f1(cx + rpx)} ${f1(cy)}"/></g>`;

// ─────────────────────────────── place 2: the tempering machine ───────────────────────────────

/** The graduated tube: 0 cm³ at y = 640, 200 cm³ at y = 100 (2,7 px a cm³); x 420–500. */
export const TUBE = { x0: 420, x1: 500, y0: 640, y1: 100, max: 200, k: 2.7 };
export const tubeY = (v) => round(TUBE.y0 - TUBE.k * v, 6);
const tubeV = (py) => (TUBE.y0 - py) / TUBE.k;
/** The clip's value for a pointer's y: every `step` cm³ (1, or 0,1 under the loupe ×100), within the tube. */
export const clipAt = (py, step = 1) => {
  const raw = Math.max(0, Math.min(TUBE.max, tubeV(py)));
  return round(Math.round(raw / step) * step, 4);
};
/** The loupe's inset beside the tube: x 520–700, ×10 (27 px a cm³) or ×100 (27 px a tenth), centred on `c`. */
const LOUPE = { x0: 520, x1: 700, half: 90 };
const loupePx = (zoom) => (zoom === 100 ? 270 : 27);
/** Rounded as the machine's label asks: to the unit (0) or the tenth (1). */
export const roundTo = (v, d) => round(Math.round(v * 10 ** d) / 10 ** d, 6);

/** The tube with its graduations, its chocolate up to `v` cm³, Inès's ticks, his clip. */
export function tubeSvg({ v = 0, line = null, ticks = [], clip = null, clipLive = false, label: lab = '' } = {}) {
  const { x0, x1, y0, y1 } = TUBE;
  let svg = `<rect class="cw-tube" x="${x0}" y="${y1 - 14}" width="${x1 - x0}" height="${y0 - y1 + 22}" rx="12"/>`;
  if (v > 0) {
    const y = tubeY(Math.min(v, TUBE.max + 4));
    svg += `<rect class="cw-choc" x="${x0 + 3}" y="${f1(y)}" width="${x1 - x0 - 6}" height="${f1(y0 - y + 5)}" rx="6"/>`;
  }
  for (let g = 0; g <= TUBE.max; g += 1) {
    const big = g % 10 === 0;
    const y = tubeY(g);
    svg += `<line class="cw-grad" x1="${x0}" y1="${f1(y)}" x2="${x0 + (big ? 22 : g % 5 === 0 ? 14 : 8)}" y2="${f1(y)}"/>`;
    if (big && g % 20 === 0)
      svg += `<text class="cw-gradnum" x="${x0 - 8}" y="${f1(y + 5)}" text-anchor="end">${g}</text>`;
  }
  for (const t of ticks)
    svg += `<line class="cw-ines" x1="${x0 - 4}" y1="${f1(tubeY(t))}" x2="${x0 + 30}" y2="${f1(tubeY(t))}"/>`;
  if (line !== null)
    svg += `<line class="cw-line" x1="${x0 - 6}" y1="${f1(tubeY(line.v))}" x2="${x1 + 6}" y2="${f1(tubeY(line.v))}"/><text class="cw-line-t" x="${x0 - 12}" y="${f1(tubeY(line.v) - 8)}" text-anchor="end">${line.text}</text>`;
  if (clip !== null) {
    const y = tubeY(clip);
    svg += `<g class="cw-clip ${clipLive ? 'is-live' : ''}" data-cw-handle="clip" transform="translate(${x1} ${f1(y)})"><rect class="cw-hit" x="-8" y="-24" width="84" height="48" fill="transparent"/><path d="M-6 0L8 -10H64V10H8Z"/><text x="36" y="6" text-anchor="middle">${txtN(clip, 1)}</text></g>`;
  }
  if (lab) svg += label((x0 + x1) / 2, y0 + 50, lab, { size: 15 });
  return svg;
}
/** The loupe's inset at the height of `c`: graduations magnified, the level, Inès's ticks, his clip. */
export function insetSvg({ c, zoom, v = null, ticks = [], clip = null }) {
  const { x0, x1, half } = LOUPE;
  // the inset stays whole on screen: low in the tube, it sits higher and its arm slants to the level
  const cy = Math.min(tubeY(c), 590);
  const k = loupePx(zoom);
  const iy = (v) => round(cy - (v - c) * k, 6);
  const step = zoom === 100 ? 0.1 : 1;
  let svg = `<defs><clipPath id="cw-inset"><circle cx="${(x0 + x1) / 2}" cy="${f1(cy)}" r="${half}"/></clipPath></defs>`;
  svg += `<line class="cw-loupe-arm" x1="${TUBE.x1 + 6}" y1="${f1(tubeY(c))}" x2="${x0 + 2}" y2="${f1(cy)}"/>`;
  svg += `<g clip-path="url(#cw-inset)"><rect class="cw-inset-bg" x="${x0}" y="${f1(cy - half)}" width="${x1 - x0}" height="${2 * half}"/>`;
  if (v !== null) {
    const y = iy(v);
    svg += `<rect class="cw-choc" x="${x0}" y="${f1(y)}" width="${x1 - x0}" height="${f1(cy + half - y + 2)}"/>`;
  }
  const from = Math.floor((c - half / k) / step) - 1;
  const to = Math.ceil((c + half / k) / step) + 1;
  for (let i = from; i <= to; i += 1) {
    const g = round(i * step, 4);
    if (g < 0) continue;
    const y = iy(g);
    const big = Math.abs(g * (zoom === 100 ? 1 : 0.1) - Math.round(g * (zoom === 100 ? 1 : 0.1))) < 1e-9;
    svg += `<line class="cw-grad" x1="${x0}" y1="${f1(y)}" x2="${x0 + (big ? 60 : 34)}" y2="${f1(y)}"/><text class="cw-gradnum" x="${x0 + 66}" y="${f1(y + 5)}">${txtN(g, 1)}</text>`;
  }
  for (const t of ticks)
    svg += `<line class="cw-ines" x1="${x0 + 100}" y1="${f1(iy(t))}" x2="${x1}" y2="${f1(iy(t))}"/>`;
  if (clip !== null) svg += `<path class="cw-clip-mark" d="M${x1 - 4} ${f1(iy(clip))}l-22 -10v20z"/>`;
  svg += `</g><circle class="cw-loupe" cx="${(x0 + x1) / 2}" cy="${f1(cy)}" r="${half}"/>`;
  svg += label(
    (x0 + x1) / 2,
    f1(cy + half + 22),
    zoom === 100 ? 'loupe × 100 : les dixièmes' : 'loupe × 10 : les unités',
    {
      size: 14,
    },
  );
  return svg;
}
/** The loupe resting in its tray (a piece he drops on the tube; a click switches ×10 / ×100). */
export const LOUPE_REST = [600, 660];
export const loupeRestSvg = (live) =>
  `<g class="cw-loupe-rest ${live ? 'is-live' : ''}" data-cw-piece="loupe"><circle cx="${LOUPE_REST[0]}" cy="${LOUPE_REST[1]}" r="26" class="cw-loupe-glass"/><path d="M${LOUPE_REST[0] + 18} ${LOUPE_REST[1] + 18}l22 22" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><rect x="${LOUPE_REST[0] - 40}" y="${LOUPE_REST[1] - 40}" width="90" height="90" fill="transparent"/></g>`;

// ─────────────────────────────── place 3: the chocolate guitar ───────────────────────────────

/** The turntable: 30 px a cm, the piece centred at x = 300, its base at y = 640. */
export const GUITAR = { k: 30, cx: 300, base: 640, wire: [120, 480] };
/** The wire's height (cm) for a pointer's y: every 0,5 cm, from 0,5 to the piece's height. */
export const wireAt = (py, top) => {
  const raw = (GUITAR.base - py) / GUITAR.k;
  return round(Math.max(0.5, Math.min(top - 0.5, Math.round(raw * 2) / 2)), 4);
};
export const wireY = (c) => round(GUITAR.base - GUITAR.k * c, 6);
/** The shelf of moulds: two columns × three rows of 180 × 160 px. */
export const SHELF = ['ball', 'dome', 'cyl', 'cone', 'pave', 'pyr'];
export const SHELF_NAMES = {
  ball: 'boule',
  dome: 'demi-boule',
  cyl: 'cylindre',
  cone: 'cône',
  pave: 'pavé droit',
  pyr: 'pyramide',
};
export const cellOf = (kind) => {
  const i = SHELF.indexOf(kind);
  return { x: 560 + (i % 2) * 190, y: 112 + Math.floor(i / 2) * 176, w: 180, h: 160 };
};
/** The shape a mould of the shelf shows (its recess), drawn at the cell's size. */
export const SHELF_SHAPE = {
  ball: { kind: 'ball', r: 1.6 },
  dome: { kind: 'dome', r: 2.2 },
  cyl: { kind: 'cyl', r: 1.6, h: 3 },
  cone: { kind: 'cone', r: 1.8, h: 3.2 },
  pave: { kind: 'pave', w: 3.6, d: 2.4, h: 2.2 },
  pyr: { kind: 'pyr', w: 3.4, d: 2.4, h: 3 },
};
/** The recess of a mould kind or a piece, scaled to fit a cell; { svg }. */
function inCellSvg(s, kind, cls) {
  const c = cellOf(kind);
  const h = segH(s);
  const wide = s.w ? s.w + s.d * 0.3 : 2 * (s.r2 ? Math.max(s.r, s.r2) : s.r);
  const k = Math.min((c.h - 60) / h, (c.w - 40) / wide, 26);
  const shape = s.kind === 'coneDown' ? { ...s, kind: 'cone' } : s.kind === 'domeDown' ? { ...s, kind: 'dome' } : s;
  return segSvg({ ...shape, hole: null }, c.x + c.w / 2, c.y + c.h - 34, k, cls).svg;
}
/** The shelf: six cells, their recess drawn, their name once known; `fitted`: { kind: segment } shown inside. */
export function shelfSvg({ named = [], fitted = {}, misfit = null, live = false, icons = false } = {}) {
  let svg = `<rect class="cw-shelf" x="548" y="98" width="400" height="560" rx="16"/>`;
  for (const kind of SHELF) {
    const c = cellOf(kind);
    svg += `<g class="cw-cell ${live ? 'is-live' : ''}" data-cw-cell="${kind}" ${icons ? `data-cw-piece="icon-${kind}"` : ''}><rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="12" class="cw-cell__box"/>`;
    svg += inCellSvg(SHELF_SHAPE[kind], kind, 'cw-recess');
    if (fitted[kind]) svg += inCellSvg(fitted[kind], kind, 'cw-choc');
    if (misfit?.kind === kind) svg += inCellSvg(misfit.seg, kind, 'cw-choc cw-misfit');
    if (named.includes(kind)) svg += label(c.x + c.w / 2, c.y + c.h - 10, SHELF_NAMES[kind], { size: 15 });
    svg += `</g>`;
  }
  return svg;
}
/** The guitar's frame and its wire at the height c (cm) of the piece; `live`: its handle answers. */
export function wireSvg(c, live) {
  const y = wireY(c);
  const [x0, x1] = GUITAR.wire;
  return `<g class="cw-frame"><rect x="${x0 - 16}" y="80" width="10" height="${GUITAR.base - 72}" rx="4"/><rect x="${x1 + 6}" y="80" width="10" height="${GUITAR.base - 72}" rx="4"/></g><g class="cw-wire ${live ? 'is-live' : ''}" data-cw-handle="wire"><rect class="cw-hit" x="${x0 - 30}" y="${f1(y - 22)}" width="${x1 - x0 + 60}" height="44" fill="transparent"/><line x1="${x0 - 10}" y1="${f1(y)}" x2="${x1 + 10}" y2="${f1(y)}"/><circle cx="${x0 - 11}" cy="${f1(y)}" r="9"/><circle cx="${x1 + 11}" cy="${f1(y)}" r="9"/></g>${label(x1 + 22, f1(y - 12), `${txtN(c)} cm`, { size: 17, anchor: 'start' })}`;
}
/** The turntable under the piece. */
export const turntableSvg = () =>
  `<ellipse class="cw-turntable" cx="${GUITAR.cx}" cy="${GUITAR.base + 8}" rx="150" ry="22"/>`;

// ─────────────────────────────── place 4: the shop window ───────────────────────────────

/** The counter: 20 px a cm; pieces x 40–420 (bottom on y = 690), the custom mould around x = 580, the pot at 800. */
export const COUNTER = { k: 20, base: 690, mould: 580, pot: 800 };
/** The copper pot (with its ladle) at (x, y). */
export const potSvg = (x, y, live = false) =>
  `<g class="cw-pot ${live ? 'is-live' : ''}"><path d="M${x - 70} ${y - 60}h140l-12 74q-58 18 -116 0z" class="cw-copper"/><ellipse cx="${x}" cy="${y - 60}" rx="70" ry="16" class="cw-choc"/><path d="M${x + 40} ${y - 70}l40 -60" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>`;
/** The window's four stands across the top, with the pieces done (drawn small). */
export function windowSvg(done = []) {
  let svg = `<rect class="cw-window" x="20" y="70" width="920" height="270" rx="18"/>`;
  for (let i = 0; i < 4; i += 1) {
    const x = 130 + i * 230;
    svg += `<rect class="cw-stand-top" x="${x - 80}" y="300" width="160" height="16" rx="6"/>`;
    const p = done[i];
    if (p) svg += stackSvg(p, x, 300, Math.min(12, 180 / stackH(p)), 'cw-choc').svg;
  }
  return svg;
}
