/**
 * « Le totem au trempé » — the world's GEOMETRY and DRAWINGS (inline SVG strings, PURE: no DOM). Design:
 * docs/reports/DESIGN_2D_SECTIONS_PLANES.md. Every solid is a 3-D model; every trace is COMPUTED by the clipper below
 * (`sectionOf`: the polygon a level plane z = d cuts in a convex polyhedron), never drawn by eye. Two views side by side,
 * as in a technical drawing: LEFT the solid in cavalier perspective (45°, k = 0,5; a face is seen when its outward normal
 * points to the viewer, `seen`), RIGHT « Vu de dessus », the paint's surface and the hole in TRUE shape (scale written).
 * PALE decor (the art room's cream and pale wood, GAME_WORLD.md §0 A2); the solids in the brand blue in three tints; the
 * section in the paint's colour; Zéro and his handles saturated; HIS numbers orange.
 *   le bac de peinture   a pavé, a cube, a cylinder in a clamp over the tray (24 px a cm), the hole at 20 px a cm;
 *   l'émaillage          the ball cut by a vertical plane through its centre (9 px a cm), the glaze line, O, H, M;
 *   les pointes          a pyramid or a cone point down (18 px a cm), the base in true size (20 px a cm), the stamp;
 *   l'affiche du totem   the pavé ABCDEFGH of the poster (28 px a poster's cm), M on [AD], N on [AE].
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
/** The paint of the art room (place 1, 4), the glaze of the ceramist (place 2), the points' paint (place 3). */
export const PAINT = { bac: '#12a07c', email: '#1593b0', pointes: '#8a4fd8' };
export const PALE = { bac: '#d4f1e7', email: '#d6eff5', pointes: '#ece2fb' };

// ─────────────────────────────── numbers (PURE) ───────────────────────────────

/** A number kept to 9 decimals. */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** A number as a sentence writes it: a comma, a narrow space between thousands. */
export const txtN = (x, d = 2) => fr(round(x, d), d);
/** A number in KaTeX (`5{,}66`). */
export const texN = (x, d = 2) => fr(round(x, d), d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');

// ─────────────────────────────── 3-D: vectors and convex solids (PURE) ───────────────────────────────

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid = (pts) =>
  pts.reduce((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length, m[2] + p[2] / pts.length], [0, 0, 0]);
const dist = (a, b) => Math.hypot(...sub(a, b));

/**
 * A convex SOLID from its vertices and faces (index lists); each face's order is turned so its normal points OUT.
 * `smooth`: a function (i, j) → true when the edge i–j only cuts a curved surface in facets (a cylinder's, a cone's
 * side): never drawn between two faces seen.
 */
function solid(V, F, smooth = () => false) {
  const c = mid(V);
  const faces = F.map((f) => {
    const n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]]));
    return dot(n, sub(mid(f.map((i) => V[i])), c)) < 0 ? [...f].reverse() : f;
  });
  const normals = faces.map((f) => {
    const n = cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]]));
    const l = Math.hypot(...n);
    return n.map((x) => x / l);
  });
  const edges = new Map();
  faces.forEach((f, k) =>
    f.forEach((a, i) => {
      const b = f[(i + 1) % f.length];
      const key = a < b ? `${a}-${b}` : `${b}-${a}`;
      const e = edges.get(key) ?? { a: Math.min(a, b), b: Math.max(a, b), faces: [] };
      e.faces.push(k);
      edges.set(key, e);
    }),
  );
  const list = [...edges.values()].map((e) => ({ ...e, smooth: smooth(e.a, e.b) }));
  return { V, F: faces, N: normals, E: list };
}

/** A pavé a × b × c: x along a, y (the depth) along b, z (up) along c, a corner at the origin. */
export function pave(a, b, c) {
  const V = [
    [0, 0, 0],
    [a, 0, 0],
    [a, b, 0],
    [0, b, 0],
    [0, 0, c],
    [a, 0, c],
    [a, b, c],
    [0, b, c],
  ];
  const F = [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
  ];
  return solid(V, F);
}

const N_ROUND = 48;
/** A cylinder of radius r and length L, its axis along z (`lying`: along x), lying on the planes x, y, z ≥ 0. */
export function cylinder(r, L, lying = false) {
  const V = [];
  for (let e = 0; e < 2; e += 1)
    for (let i = 0; i < N_ROUND; i += 1) {
      const t = (2 * Math.PI * i) / N_ROUND;
      const u = r + r * Math.cos(t);
      const v = r + r * Math.sin(t);
      V.push(lying ? [e * L, u, v] : [u, v, e * L]);
    }
  const F = [
    Array.from({ length: N_ROUND }, (_, i) => i),
    Array.from({ length: N_ROUND }, (_, i) => N_ROUND + i),
    ...Array.from({ length: N_ROUND }, (_, i) => [i, (i + 1) % N_ROUND, N_ROUND + ((i + 1) % N_ROUND), N_ROUND + i]),
  ];
  return solid(V, F, (a, b) => Math.abs(a - b) === N_ROUND);
}

/** A pyramid POINT DOWN: its apex at the origin's level, its square base of side `a` at the height h, above it. */
export function pyramidDown(a, h) {
  const V = [
    [a / 2, a / 2, 0],
    [0, 0, h],
    [a, 0, h],
    [a, a, h],
    [0, a, h],
  ];
  const F = [
    [1, 2, 3, 4],
    [0, 1, 2],
    [0, 2, 3],
    [0, 3, 4],
    [0, 4, 1],
  ];
  return solid(V, F);
}

/** A cone POINT DOWN: its apex at the origin's level, its base of radius r at the height h. */
export function coneDown(r, h) {
  const V = [[r, r, 0]];
  for (let i = 0; i < N_ROUND; i += 1) {
    const t = (2 * Math.PI * i) / N_ROUND;
    V.push([r + r * Math.cos(t), r + r * Math.sin(t), h]);
  }
  const F = [
    Array.from({ length: N_ROUND }, (_, i) => i + 1),
    ...Array.from({ length: N_ROUND }, (_, i) => [0, i + 1, ((i + 1) % N_ROUND) + 1]),
  ];
  return solid(V, F, (a, b) => Math.min(a, b) === 0);
}

/** The same solid turned: every vertex through `f`, then lifted so its LOWEST point is at z = 0. */
function moved(S, f) {
  const V = S.V.map(f);
  const low = Math.min(...V.map((p) => p[2]));
  const smooth = new Set(S.E.filter((e) => e.smooth).map((e) => `${e.a}-${e.b}`));
  return solid(
    V.map((p) => [round(p[0]), round(p[1]), round(p[2] - low)]),
    S.F,
    (a, b) => smooth.has(`${Math.min(a, b)}-${Math.max(a, b)}`),
  );
}
/** TIPPED about its edge along y through the origin (the clamp's hinge) by `deg`: the x side rises. */
export const tipped = (S, deg) => {
  const t = (deg * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return moved(S, ([x, y, z]) => [x * c - z * s, y, x * s + z * c]);
};
/** Held by a CORNER: the cube's long diagonal (0,0,0)–(a,a,a) turned upright. */
export const onCorner = (S) => {
  // a rotation that sends (1, 1, 1)/√3 to (0, 0, 1): about the axis (1, −1, 0)/√2 by acos(1/√3)
  const ct = 1 / Math.sqrt(3);
  const st = Math.sqrt(2 / 3);
  const k = [Math.SQRT1_2, -Math.SQRT1_2, 0];
  return moved(S, (p) => {
    const kxp = cross(k, p);
    const kp = dot(k, p);
    return [0, 1, 2].map((i) => p[i] * ct + kxp[i] * st + k[i] * kp * (1 - ct));
  });
};

/**
 * THE CLIPPER: the polygon the level plane z = d cuts in a convex solid → its corners [x, y, d] in turn round the hole
 * (empty when the plane misses the solid or only touches it).
 */
export function sectionOf(S, d) {
  const pts = [];
  const eps = 1e-9;
  for (const e of S.E) {
    const [p, q] = [S.V[e.a], S.V[e.b]];
    const [zp, zq] = [p[2] - d, q[2] - d];
    if (Math.abs(zp) < eps) pts.push(p);
    if (Math.abs(zq) < eps) pts.push(q);
    if ((zp < -eps && zq > eps) || (zp > eps && zq < -eps)) {
      const t = zp / (zp - zq);
      pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), d]);
    }
  }
  const uniq = [];
  for (const p of pts) if (!uniq.some((u) => Math.hypot(u[0] - p[0], u[1] - p[1]) < 1e-7)) uniq.push(p);
  if (uniq.length < 3) return [];
  const c = mid(uniq);
  return uniq
    .map((p) => [round(p[0]), round(p[1]), round(d)])
    .sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]));
}
/** The sides of a polygon, in turn. */
export const sidesOf = (poly) => poly.map((p, i) => round(dist(p, poly[(i + 1) % poly.length]), 6));
/** Its two different lengths when it is a rectangle (the shorter first), else null. */
export function rectOf(poly) {
  if (poly.length !== 4) return null;
  const s = sidesOf(poly);
  const right = poly.every((p, i) => {
    const a = sub(poly[(i + 1) % 4], p);
    const b = sub(poly[(i + 3) % 4], p);
    return Math.abs(dot(a, b)) < 1e-6;
  });
  if (!right || Math.abs(s[0] - s[2]) > 1e-6 || Math.abs(s[1] - s[3]) > 1e-6) return null;
  return [Math.min(s[0], s[1]), Math.max(s[0], s[1])];
}
/** The name of a hole: « rectangle », « carré », « triangle », « disque » (a round solid's), or its corners. */
export function shapeOf(poly, round = false) {
  if (round) return 'disque';
  if (poly.length === 3) return 'triangle';
  const r = rectOf(poly);
  if (r) return Math.abs(r[0] - r[1]) < 1e-6 ? 'carré' : 'rectangle';
  return `${poly.length} côtés`;
}

// ─────────────────────────────── the sections' formulas (PURE; the tests check the clipper against them) ───────────────────────────────

/** The pavé a (along x) × b (the depth) × c (up) TIPPED by θ about its b edge, dipped d: the trace's other side. */
export function tippedWidth(a, c, deg, d) {
  const t = (deg * Math.PI) / 180;
  const P = [
    [0, 0],
    [a * Math.cos(t), a * Math.sin(t)],
    [a * Math.cos(t) - c * Math.sin(t), a * Math.sin(t) + c * Math.cos(t)],
    [-c * Math.sin(t), c * Math.cos(t)],
  ];
  const xs = [];
  P.forEach((p, i) => {
    const q = P[(i + 1) % 4];
    if ((p[1] - d) * (q[1] - d) < 0 || Math.abs(p[1] - d) < 1e-12)
      xs.push(Math.abs(q[1] - p[1]) < 1e-12 ? p[0] : p[0] + ((d - p[1]) * (q[0] - p[0])) / (q[1] - p[1]));
  });
  return xs.length ? round(Math.max(...xs) - Math.min(...xs), 9) : 0;
}
/** The chord a level plane cuts in a lying cylinder of radius r, dipped d (0 ≤ d ≤ 2r). */
export const lyingChord = (r, d) => round(2 * Math.sqrt(Math.max(0, r * r - (r - d) ** 2)), 9);
/** A ball of radius R dipped d: OH (the centre to the plane) and r (the circle's radius). */
export function ballCut(R, d) {
  const oh = round(Math.abs(R - d), 9);
  return { oh, r: round(Math.sqrt(Math.max(0, R * R - oh * oh)), 9) };
}
/** A point (pyramid of base side a, cone of base radius a) of height h, dipped t from its apex: k and the trace. */
export const pointCut = (a, h, t) => ({ k: round(t / h, 9), side: round((a * t) / h, 9) });

// ─────────────────────────────── cavalier drawing (PURE) ───────────────────────────────

/** Cavalier perspective: the depth y drawn at 45°, shortened by K. */
const K = 0.5;
const C45 = Math.SQRT1_2;
/** The direction to the viewer: a face is seen when its normal points there. */
const VIEW = [K * C45, -1, K * C45];
const seen = (n) => dot(n, VIEW) > 1e-9;
/** A point of the solid → the screen (`o`: where the origin is drawn, `s`: px a cm). */
export const proj = (p, o, s) => [
  round(o[0] + s * (p[0] + K * p[1] * C45), 3),
  round(o[1] - s * (p[2] + K * p[1] * C45), 3),
];
const pts = (list, o, s) => list.map((p) => proj(p, o, s).join(',')).join(' ');

/** A face's own tint of the brand blue: the top lightest, the right side darkest. */
const tint = (n) => (n[2] > 0.6 ? '#e3ebfe' : n[0] > 0.6 ? '#b9cbf6' : n[2] < -0.6 ? '#c9d6f7' : '#d0dcfa');

/** Sutherland–Hodgman: the part of a polygon on one side of the level z = d (`above`: z ≥ d). */
function clipZ(poly, d, above) {
  const inside = (p) => (above ? p[2] >= d - 1e-9 : p[2] <= d + 1e-9);
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    if (inside(p)) out.push(p);
    if (inside(p) !== inside(q)) {
      const t = (d - p[2]) / (q[2] - p[2]);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]), d]);
    }
  });
  return out;
}
const segZ = (p, q, d, above) => {
  const c = clipZ([p, q], d, above);
  return c.length >= 2 ? [c[0], c[c.length - 1]] : null;
};

/**
 * A SOLID DRAWN (`o`, `s`): the faces seen, filled in three tints of the blue; the edges between a face seen and a
 * hidden one — and the edges of faces seen — solid; the edges of two hidden faces dashed. `cut`: the level of the paint in
 * the solid's own height — then { below, above } are the parts under the paint (drawn first, the paint over them) and
 * over it. `ring`: the level of a trace left on it — drawn in `color`, dashed where it runs on a hidden face.
 */
export function solidSvg(S, o, s, { cut = null, ring = null, color = PAINT.bac, cls = '' } = {}) {
  const vis = S.N.map(seen);
  const part = (keep) => {
    let faces = '';
    S.F.forEach((f, k) => {
      if (!vis[k]) return;
      const poly = keep
        ? clipZ(
            f.map((i) => S.V[i]),
            cut,
            keep === 'above',
          )
        : f.map((i) => S.V[i]);
      if (poly.length >= 3)
        faces += `<polygon points="${pts(poly, o, s)}" fill="${tint(S.N[k])}" stroke="${tint(S.N[k])}" stroke-width="0.8"/>`;
    });
    let lines = '';
    for (const e of S.E) {
      const v = e.faces.map((k) => vis[k]);
      const drawn = v.some(Boolean) && !(e.smooth && v.every(Boolean));
      if (!drawn) continue;
      const seg = keep ? segZ(S.V[e.a], S.V[e.b], cut, keep === 'above') : [S.V[e.a], S.V[e.b]];
      if (!seg) continue;
      const [a, b] = seg.map((p) => proj(p, o, s));
      lines += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="dy-edge"/>`;
    }
    return faces + lines;
  };
  let hidden = '';
  for (const e of S.E) {
    if (e.smooth || e.faces.some((k) => vis[k])) continue;
    const [a, b] = [S.V[e.a], S.V[e.b]].map((p) => proj(p, o, s));
    hidden += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="dy-edge is-hidden"/>`;
  }
  let trace = '';
  if (ring !== null) {
    const poly = sectionOf(S, ring);
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, ring];
      // the face the side runs on: the one whose plane holds the side's middle
      const k = S.F.findIndex((f, j) => Math.abs(dot(S.N[j], sub(m, S.V[f[0]]))) < 1e-6);
      const [a, b] = [proj(p, o, s), proj(q, o, s)];
      trace += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" class="dy-ring${k >= 0 && vis[k] ? '' : ' is-hidden'}"/>`;
    });
  }
  const g = (x) => `<g class="dy-solid ${cls}">${x}</g>`;
  if (cut === null) return { whole: g(hidden + part(null) + trace) };
  return { below: g(hidden + part('below')), above: g(part('above') + trace) };
}

// ─────────────────────────────── shared drawings ───────────────────────────────

/** A text of the scene. */
export const label = (x, y, s, cls = 'dy-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`;

/** A handle he takes (a round grip with arrows along `dir`): `data-dy-handle="<id>"`. */
export const handleSvg = (id, x, y, live, dir = 'y') => {
  const turns = dir === 'x' ? [0, 180] : dir === 'y' ? [90, 270] : dir === 'r' ? [-90, 0] : [0, 90, 180, 270];
  const arrow = (deg) => `<path d="M 17 -5 L 24 0 L 17 5 Z" transform="rotate(${deg})"/>`;
  return `<g class="dy-handle${live ? ' is-live' : ''}" data-dy-handle="${id}" transform="translate(${round(x, 2)} ${round(y, 2)})"><circle r="26" class="dy-hit"/><circle r="12"/>${turns.map(arrow).join('')}</g>`;
};

/** Zéro on foot (feet at x, y), in the art room's smock; `s` his scale. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-dy-zero><g class="dy-zero">
    <path d="M-9 -46v38M9 -46v38" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-9 -46v38M9 -46v38" stroke="#8a97b8" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="-10" cy="-4" rx="10" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="10" cy="-4" rx="10" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <ellipse cx="34" cy="16" rx="20" ry="7" fill="${PAINT.bac}" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="8" r="3" fill="${INK}"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M8 58q22 -8 44 0l4 42q-26 8 -52 0z" fill="#f6efe2" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="22" cy="74" r="4" fill="${PAINT.pointes}"/><circle cx="36" cy="84" r="3.5" fill="${PAINT.email}"/><circle cx="30" cy="66" r="3" fill="${PAINT.bac}"/>
      <path d="M6 64q-12 10 -8 26M54 64q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top, hair, skin, apron = '', s = 0.8 }) =>
  `<g transform="translate(${x} ${y})" data-dy-person="${name}"><g transform="scale(${s})">
    <path d="M-10 -54v48M10 -54v48" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-10 -54v48M10 -54v48" stroke="#6f7c9e" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-25 -104q-12 24 -6 46M25 -104q12 24 6 46" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-25 -104q-12 24 -6 46M25 -104q12 24 6 46" fill="none" stroke="${top}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-25 -108q25 -12 50 0l-2 62h-46z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-17 -100h34l-1 56h-32z" fill="${apron}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="0" cy="-128" r="19" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-20 -131q1 -24 21 -23q21 1 19 25q-6 -13 -21 -13q-13 0 -19 11z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -117q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-170 * s - 6)}" text-anchor="middle" class="dy-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Vasseur': { top: '#c9b8f0', hair: '#5a3a26', skin: '#efc6a3', apron: '#f6efe2' },
  'M. Lenoir': { top: '#a8c4e8', hair: '#3a3a3a', skin: '#c98e66', apron: '#e9dcc6' },
  Marius: { top: '#9fd6b0', hair: '#2b1d16', skin: '#d9a37c' },
  Maëlys: { top: '#f2b6a7', hair: '#7a4a24', skin: '#f0c7a4' },
  Victor: { top: '#f4d27a', hair: '#1f1a17', skin: '#b9825c' },
};
export const who = (name, x, y, s = 0.62) => personSvg(x, y, { name, ...LOOK[name], s });

/** The room's floor and wall, pale (`wall` its colour): the place fills the screen. */
const room = (wall = '#fbf7ee') => `<rect width="${W}" height="${H}" fill="${wall}"/>
  <rect y="${H - 86}" width="${W}" height="86" fill="#efe3cf"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 84 - 20}" y="${H - 86}" width="2" height="86" fill="#e6d7bf"/>`).join('')}`;
/** The « Vu de dessus » panel: its title, its scale written, a grid of 1 cm. */
export function topPanel(P, pale, title = 'Vu de dessus') {
  let grid = '';
  for (let x = P.x + 10; x <= P.x + P.w - 10; x += P.s)
    grid += `<line x1="${x}" y1="${P.y + 40}" x2="${x}" y2="${P.y + P.h - 10}" class="dy-grid"/>`;
  for (let y = P.y + 40; y <= P.y + P.h - 10; y += P.s)
    grid += `<line x1="${P.x + 10}" y1="${y}" x2="${P.x + P.w - 10}" y2="${y}" class="dy-grid"/>`;
  return `<g class="dy-top"><rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="12" fill="#fff" stroke="#d9d2c2" stroke-width="2"/>
    <rect x="${P.x + 10}" y="${P.y + 40}" width="${P.w - 20}" height="${P.h - 50}" fill="${pale}"/>${grid}
    ${label(P.x + 14, P.y + 26, `👁 ${title}`, 'dy-panel-title', 'start')}${label(P.x + P.w - 14, P.y + 26, `1 carreau = 1 cm`, 'dy-scale', 'end')}</g>`;
}

// ─────────────────────────────── place 1: le bac de peinture ───────────────────────────────

/** The tray in cavalier: the paint's level at y = 470 for the front, 24 px a cm; the hole at 20 px a cm. */
export const BAC = { o: [180, 470], s: 24, tray: { x0: -5.5, x1: 15, y0: -3, y1: 11, deep: 7.5 }, lift: 2.5 };
export const BAC_TOP = { x: 636, y: 70, w: 314, h: 330, s: 20 };
/** The rack's ruler: the depth set, from the paint's level down. */
export const RACK = { x: 64, y0: 470, s: 24, max: 6 };
const rackY = (d) => round(RACK.y0 + d * RACK.s, 3);
/** The pointer's height on the rack → a depth, to the millimetre (`step`), 0 to `max`. */
export const rackDepth = (y, { step = 0.1, max = RACK.max } = {}) =>
  round(Math.max(0, Math.min(max, Math.round((y - RACK.y0) / RACK.s / step) * step)), 6);
/** The tilt of the hinge from the pointer (the hinge drawn at `h`): 0° flat to 90° up, every 5°. */
export function tiltOf(px, py, h, { step = 5 } = {}) {
  const deg = (Math.atan2(h[1] - py, px - h[0]) * 180) / Math.PI;
  return Math.max(0, Math.min(90, Math.round(deg / step) * step));
}

/** The art room: the cream wall, the shelf of wooden solids, the tray on its low table. */
export const bacDecor = () => `${room()}
  <rect x="20" y="96" width="120" height="10" rx="3" fill="#e0cba7"/><rect x="24" y="66" width="26" height="30" fill="#efe1c6"/><circle cx="74" cy="82" r="14" fill="#efe1c6"/><path d="M100 96l16 -30l16 30z" fill="#efe1c6"/>
  <rect x="60" y="560" width="520" height="16" rx="4" fill="#e3d2b4"/><rect x="80" y="576" width="14" height="${H - 86 - 576}" fill="#e3d2b4"/><rect x="546" y="576" width="14" height="${H - 86 - 576}" fill="#e3d2b4"/>`;

/** The tray (cavalier), the paint's surface drawn by `paint()` after what is under it. */
function trayParts(o, s, color, pale) {
  const T = BAC.tray;
  const P = (x, y, z) => proj([x, y, z], o, s).join(',');
  const back = `<polygon points="${P(T.x0, T.y1, -T.deep)} ${P(T.x1, T.y1, -T.deep)} ${P(T.x1, T.y1, 0.6)} ${P(T.x0, T.y1, 0.6)}" class="dy-tray-in"/>
    <polygon points="${P(T.x0, T.y0, -T.deep)} ${P(T.x0, T.y1, -T.deep)} ${P(T.x0, T.y1, 0.6)} ${P(T.x0, T.y0, 0.6)}" class="dy-tray-in"/>`;
  const paint = `<polygon points="${P(T.x0, T.y0, 0)} ${P(T.x1, T.y0, 0)} ${P(T.x1, T.y1, 0)} ${P(T.x0, T.y1, 0)}" fill="${pale}" stroke="${color}" stroke-width="2" opacity="0.86" class="dy-paint"/>`;
  const front = `<polygon points="${P(T.x0, T.y0, -T.deep)} ${P(T.x1, T.y0, -T.deep)} ${P(T.x1, T.y0, 0.6)} ${P(T.x0, T.y0, 0.6)}" class="dy-tray"/>
    <polygon points="${P(T.x1, T.y0, -T.deep)} ${P(T.x1, T.y1, -T.deep)} ${P(T.x1, T.y1, 0.6)} ${P(T.x1, T.y0, 0.6)}" class="dy-tray dy-tray--side"/>
    <polygon points="${P(T.x0, T.y0, 0)} ${P(T.x1, T.y0, 0)} ${P(T.x1, T.y0, -T.deep)} ${P(T.x0, T.y0, -T.deep)}" fill="${pale}" opacity="0.55"/>`;
  return { back, paint, front };
}

/**
 * The tray with a solid over it or in it. `S` (its own height from 0), `at` the solid's place in the tray (cm, its
 * origin), `u`: how deep its lowest point is under the paint (negative: above it), `ring`: the trace left on it.
 */
export function bathSvg({ S, at = [0, 0], u, ring = null, color = PAINT.bac, pale = PALE.bac, o = BAC.o, s = BAC.s }) {
  const T = trayParts(o, s, color, pale);
  // the solid's origin: at (at.x, at.y), its lowest point u under the paint
  const so = proj([at[0], at[1], -u], o, s);
  if (u <= 0) {
    const d = solidSvg(S, so, s, { ring, color });
    return T.back + T.front + T.paint + d.whole;
  }
  const d = solidSvg(S, so, s, { cut: u, ring: ring ?? u, color });
  return T.back + d.below + T.front + T.paint + d.above;
}
/** Where a point of the solid (its own coordinates) is drawn, the solid at `at`, `u` under the paint. */
export const bathPoint = (p, { at = [0, 0], u, o = BAC.o, s = BAC.s }) =>
  proj([p[0] + at[0], p[1] + at[1], p[2] - u], o, s);

/**
 * A HOLE in the « Vu de dessus » panel `P`: a polygon (the clipper's) or a disc (`round`: its centre and radius in cm),
 * centred in the panel, filled with the paint's colour; `tape`: its sides written beside it. `his`: HIS shape drawn
 * dashed orange beside it ({ w, h } a rectangle, { r } a disc).
 */
export function holeSvg(
  P,
  { poly = null, disc = null, tapeSides = null, color = PAINT.bac, his = null, cls = '' } = {},
) {
  const cx = P.x + P.w / 2;
  const cy = P.y + 40 + (P.h - 50) / 2;
  let out = '';
  if (poly?.length) {
    const xs = poly.map((p) => p[0]);
    const ys = poly.map((p) => p[1]);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const my = (Math.min(...ys) + Math.max(...ys)) / 2;
    const at = (p) => [round(cx + (p[0] - mx) * P.s, 2), round(cy - (p[1] - my) * P.s, 2)];
    const sp = poly.map(at);
    out += `<polygon points="${sp.map((p) => p.join(',')).join(' ')}" fill="#fff" stroke="${color}" class="dy-hole ${cls}" data-dy-hole="${poly.length}"/>`;
    if (tapeSides) {
      // a side's length written in its middle, outside the hole
      tapeSides.forEach(([i, txt]) => {
        const a = sp[i];
        const b = sp[(i + 1) % sp.length];
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const out2 = [m[0] - cx, m[1] - cy];
        const l = Math.hypot(...out2) || 1;
        out += label(round(m[0] + (out2[0] / l) * 22, 1), round(m[1] + (out2[1] / l) * 22 + 6, 1), txt, 'dy-tape');
      });
    }
  }
  if (disc) {
    const r = disc.r * P.s;
    out += `<circle cx="${cx}" cy="${cy}" r="${round(r, 2)}" fill="#fff" stroke="${color}" class="dy-hole ${cls}" data-dy-hole="disc"/>`;
    if (disc.tape)
      out += `<line x1="${round(cx - r, 2)}" y1="${cy}" x2="${round(cx + r, 2)}" y2="${cy}" class="dy-tape-line"/>${label(cx, cy - 8, disc.tape, 'dy-tape')}`;
  }
  if (his?.r !== undefined)
    out += `<circle cx="${cx}" cy="${cy}" r="${round(Math.max(1, his.r * P.s), 2)}" class="dy-his" data-dy-his/>`;
  if (his?.w !== undefined)
    out += `<rect x="${round(cx - (his.w * P.s) / 2, 2)}" y="${round(cy - (his.h * P.s) / 2, 2)}" width="${round(his.w * P.s, 2)}" height="${round(his.h * P.s, 2)}" class="dy-his" data-dy-his/>`;
  return out;
}

/** The clamp: a rack rising from the table, an arm over the tray, a jaw on the solid's top point `top` (screen). */
export const clampSvg = (top, live) =>
  `<g class="dy-clamp"><rect x="${RACK.x - 6}" y="60" width="12" height="${RACK.y0 + RACK.max * RACK.s - 50}" rx="4" class="dy-rack"/>
    <path d="M${RACK.x} 74H${round(top[0], 1)}V${round(top[1] - 12, 1)}" class="dy-arm"/>
    <rect x="${round(top[0] - 16, 1)}" y="${round(top[1] - 16, 1)}" width="32" height="14" rx="4" class="dy-jaw${live ? ' is-live' : ''}"/></g>`;
/** The rack's ruler: centimetres from the paint's level down to `max`; the depth set `d`, his handle on it. */
export function rackSvg(d, live, { max = RACK.max, word = 'profondeur' } = {}) {
  let out = `<line x1="${RACK.x + 22}" y1="${RACK.y0}" x2="${RACK.x + 22}" y2="${rackY(max)}" class="dy-ruler"/>`;
  for (let k = 0; k <= max; k += 1)
    out += `<line x1="${RACK.x + 16}" y1="${rackY(k)}" x2="${RACK.x + 30}" y2="${rackY(k)}" class="dy-ruler"/>${label(RACK.x + 46, rackY(k) + 5, String(k), 'dy-num', 'start')}`;
  out += label(RACK.x + 10, RACK.y0 - 14, `${word} : ${txtN(d, 2)} cm`, 'dy-count', 'start');
  return out + handleSvg('rack', RACK.x, rackY(d), live, 'y');
}

// ─────────────────────────────── place 2: l'émaillage ───────────────────────────────

/** The glaze bucket in a cut view: the glaze's level at y = 360, 12 px a cm; the ball's axis at x = 300. */
export const EMAIL = { cx: 300, gy: 360, s: 12, bucket: { x0: 96, x1: 504, y1: H - 30 } };
export const EMAIL_TOP = { x: 620, y: 70, w: 330, h: 340, s: 8 };
/** The rod's ruler beside the bucket: the depth of the ball’s lowest point, 0 to 20 cm, every 0,5 cm. */
export const ROD = { x: 548, y0: 360, s: 12, max: 20 };
const rodY = (d) => round(ROD.y0 + d * ROD.s, 3);
export const rodDepth = (y, max = ROD.max, step = 0.5) =>
  round(Math.max(0, Math.min(max, Math.round((y - ROD.y0) / ROD.s / step) * step)), 6);
/** The ball's centre O on the screen for a ball R dipped d. */
const ballCentre = (R, d) => [EMAIL.cx, round(EMAIL.gy + (d - R) * EMAIL.s, 3)];
/** A point of the ball's circle at the angle `deg` (0 to the right, counted up). */
const onCircle = (R, d, deg) => {
  const [x, y] = ballCentre(R, d);
  const t = (deg * Math.PI) / 180;
  return [round(x + R * EMAIL.s * Math.cos(t), 3), round(y - R * EMAIL.s * Math.sin(t), 3)];
};
/** The angle of the point M on the circle where it meets the glaze's line (right side), or null when it misses. */
export function meetAngle(R, d) {
  const oy = R - d; // O above the line by R − d (cm); the line is at −(R − d) from O
  if (Math.abs(oy) > R) return null;
  return round((Math.asin(-oy / R) * 180) / Math.PI, 9) + 0;
}
/** The pointer → the angle of M on the circle (degrees, −90 to 90: the right half), snapped to `meet` within 6°. */
export function angleOn(R, d, px, py) {
  const [x, y] = ballCentre(R, d);
  let deg = (Math.atan2(y - py, px - x) * 180) / Math.PI;
  deg = Math.max(-89, Math.min(89, deg));
  const m = meetAngle(R, d);
  return m !== null && Math.abs(deg - m) < 6 ? m : round(deg, 3);
}
export const emailDecor = () => `${room('#f7f4ee')}
  ${Array.from({ length: 3 }, (_, i) => `<rect x="${606 + i * 4}" y="${440 + i * 70}" width="${330 - i * 8}" height="10" rx="3" fill="#e0cba7"/>`).join('')}
  <path d="M640 440q14 -40 28 0z M700 440q10 -30 22 0z M760 440q18 -46 34 0z M820 510q12 -36 26 0z M880 510q16 -44 30 0z" fill="#efe1c6"/>`;
/** The bucket (cut), the glaze in it, the ball's disc and its glazed cap, its rod. */
export function bucketSvg({ R, d, dipped, glazed = null }) {
  const B = EMAIL.bucket;
  const [ox, oy] = ballCentre(R, dipped ? d : -3);
  const rp = R * EMAIL.s;
  let out = `<rect x="${B.x0}" y="${EMAIL.gy - 30}" width="${B.x1 - B.x0}" height="${B.y1 - EMAIL.gy + 30}" rx="8" class="dy-bucket"/>
    <rect x="${B.x0 + 8}" y="${EMAIL.gy}" width="${B.x1 - B.x0 - 16}" height="${B.y1 - EMAIL.gy - 8}" fill="${PALE.email}"/>`;
  out += `<line x1="${ox}" y1="40" x2="${ox}" y2="${round(oy - rp, 2)}" class="dy-rod"/>`;
  out += `<circle cx="${ox}" cy="${oy}" r="${rp}" class="dy-ball"/>`;
  // the glazed cap: the part of the disc under the glaze's level (once dipped), or the cap of the depth `glazed`
  const cap = glazed ?? (dipped ? d : null);
  if (cap) {
    const yl = dipped ? EMAIL.gy : round(oy + (R - cap) * EMAIL.s, 3);
    const h = Math.min(rp, Math.max(-rp, yl - oy));
    const half = Math.sqrt(Math.max(0, rp * rp - h * h));
    const large = yl < oy ? 1 : 0;
    out += `<path d="M${round(ox - half, 2)} ${round(yl, 2)} A ${rp} ${rp} 0 ${large} 0 ${round(ox + half, 2)} ${round(yl, 2)} Z" fill="${PAINT.email}" opacity="0.35"/>`;
  }
  out += `<line x1="${B.x0 + 8}" y1="${EMAIL.gy}" x2="${B.x1 - 8}" y2="${EMAIL.gy}" class="dy-glaze"/>`;
  out += `<circle cx="${ox}" cy="${oy}" r="5" fill="${INK}"/>${label(ox - 14, oy + 6, 'O', 'dy-point', 'end')}`;
  return out;
}
/** The rod's ruler beside the bucket, the depth `d` and its handle. */
export function rodSvg(d, live) {
  let out = `<line x1="${ROD.x}" y1="${ROD.y0}" x2="${ROD.x}" y2="${rodY(ROD.max)}" class="dy-ruler"/>`;
  for (let k = 0; k <= ROD.max; k += 2)
    out += `<line x1="${ROD.x - 6}" y1="${rodY(k)}" x2="${ROD.x + (k % 10 ? 6 : 12)}" y2="${rodY(k)}" class="dy-ruler"/>${k % 10 === 0 ? label(ROD.x + 16, rodY(k) + 5, String(k), 'dy-num', 'start') : ''}`;
  out += label(ROD.x, ROD.y0 - 34, `trempée de ${txtN(d, 1)} cm`, 'dy-count', 'middle');
  return out + handleSvg('rod', ROD.x, rodY(d), live, 'y');
}
/** The right triangle OHM of the cut view, right at H, its sides named (`oh`, `om` the words). */
export function ohmSvg(R, d, deg, { om = '', oh = '', hm = '' } = {}) {
  const O = ballCentre(R, d);
  const Mp = onCircle(R, d, deg);
  const Hp = [O[0], Mp[1]];
  let out = `<polygon points="${O.join(',')} ${Hp.join(',')} ${Mp.join(',')}" class="dy-ohm"/>`;
  if (Math.abs(Hp[1] - O[1]) > 8)
    out += `<path d="M${Hp[0]} ${Hp[1] + (Hp[1] < O[1] ? 12 : -12)}h12v${Hp[1] < O[1] ? -12 : 12}" class="dy-right"/>`;
  out += `<circle cx="${Hp[0]}" cy="${Hp[1]}" r="5" fill="${PAINT.email}"/>${label(Hp[0] - 12, Hp[1] + 20, 'H', 'dy-point', 'end')}`;
  if (om) out += label(round((O[0] + Mp[0]) / 2 + 12, 1), round((O[1] + Mp[1]) / 2 - 10, 1), om, 'dy-tape', 'start');
  if (oh && Math.abs(Hp[1] - O[1]) > 20)
    out += label(O[0] - 10, round((O[1] + Hp[1]) / 2 + 6, 1), oh, 'dy-tape', 'end');
  if (hm) out += label(round((Hp[0] + Mp[0]) / 2, 1), Hp[1] - 10, hm, 'dy-tape');
  return out;
}
/** The point M he slides, on the circle. */
export const mSvg = (R, d, deg, live) => {
  const p = onCircle(R, d, deg);
  return `${label(p[0] + 18, p[1] - 12, 'M', 'dy-point', 'start')}${handleSvg('m', p[0], p[1], live, 'xy')}`;
};

// ─────────────────────────────── place 3: les pointes ───────────────────────────────

/** The point over its tray: 18 px a cm, the paint at y = 520; its base drawn true size at 20 px a cm. */
export const POINTES = { o: [208, 520], s: 18, tray: { x0: -3, x1: 13, y0: -3, y1: 11, deep: 7 } };
export const POINTES_TOP = { x: 620, y: 70, w: 330, h: 290, s: 20 };
/** The stamp pad, under the panel. */
export const PAD = { x: 620, y: 372, w: 330, h: 120 };
export const pointesDecor = () => `${room('#f5f3fb')}
  <rect x="40" y="610" width="560" height="14" rx="4" fill="#e3d2b4"/>
  <rect x="${PAD.x}" y="${PAD.y}" width="${PAD.w}" height="${PAD.h}" rx="12" fill="#fff" stroke="#d9d2c2" stroke-width="2"/>
  ${label(PAD.x + 14, PAD.y + 24, '🖃 Le tampon', 'dy-panel-title', 'start')}`;
/** The base of a point in TRUE size in its panel: a square of side a (or a disc of radius a), and its grid of cells. */
export function baseSvg(P, { a, round: disc = false, cells = 0, laid = [], his = null, trace = null }) {
  const cx = P.x + P.w / 2;
  const cy = P.y + 40 + (P.h - 50) / 2;
  const side = a * P.s;
  let out = '';
  if (disc) out += `<circle cx="${cx}" cy="${cy}" r="${round(side, 2)}" class="dy-base"/>`;
  else
    out += `<rect x="${round(cx - side / 2, 2)}" y="${round(cy - side / 2, 2)}" width="${round(side, 2)}" height="${round(side, 2)}" class="dy-base" data-dy-base/>`;
  if (cells > 0) {
    const c = side / cells;
    for (const [i, j] of laid)
      out += `<rect x="${round(cx - side / 2 + i * c + 1.5, 2)}" y="${round(cy - side / 2 + j * c + 1.5, 2)}" width="${round(c - 3, 2)}" height="${round(c - 3, 2)}" class="dy-print" data-dy-print/>`;
  }
  if (trace) {
    // a trace that does not divide the base: laid in a corner, a strip left
    const t = trace.side * P.s;
    out += disc
      ? `<circle cx="${cx}" cy="${cy}" r="${round(t, 2)}" class="dy-print"/>`
      : `<rect x="${round(cx - side / 2, 2)}" y="${round(cy - side / 2, 2)}" width="${round(t, 2)}" height="${round(t, 2)}" class="dy-print" data-dy-print/>`;
  }
  if (his) {
    const t = his.side * P.s;
    out += disc
      ? `<circle cx="${cx}" cy="${cy}" r="${round(Math.max(1, t), 2)}" class="dy-his" data-dy-his/>`
      : `<rect x="${round(cx - t / 2, 2)}" y="${round(cy - t / 2, 2)}" width="${round(t, 2)}" height="${round(t, 2)}" class="dy-his" data-dy-his/>`;
  }
  return out;
}
/** The centre of a cell of the base on the screen. */
export function cellCentre(P, a, cells, [i, j]) {
  const cx = P.x + P.w / 2;
  const cy = P.y + 40 + (P.h - 50) / 2;
  const c = (a * P.s) / cells;
  return [round(cx - (a * P.s) / 2 + (i + 0.5) * c, 2), round(cy - (a * P.s) / 2 + (j + 0.5) * c, 2)];
}
/** The stamp on its pad: a square of side `t` (cm, 20 px a cm), or a disc. */
export const stampSvg = (t, x, y, { disc = false, live = false } = {}) => {
  const p = t * POINTES_TOP.s;
  return `<g class="dy-stamp${live ? ' is-live' : ''}" data-dy-piece="stamp" transform="translate(${round(x, 2)} ${round(y, 2)})">${
    disc
      ? `<circle r="${round(p, 2)}"/>`
      : `<rect x="${round(-p / 2, 2)}" y="${round(-p / 2, 2)}" width="${round(p, 2)}" height="${round(p, 2)}"/>`
  }<circle r="34" class="dy-hit"/></g>`;
};
/** The axial cut of a cone point (the triangle, the paint's line): two triangles of the same shape. */
export function coneCutSvg(r, h, t, x, y, s) {
  const A = [x, y + h * s];
  const L = [x - r * s, y];
  const R = [x + r * s, y];
  const ly = y + (h - t) * s;
  const lw = (r * t) / h;
  return `<polygon points="${A.join(',')} ${L.join(',')} ${R.join(',')}" class="dy-axial"/>
    <line x1="${round(x - lw * s, 2)}" y1="${round(ly, 2)}" x2="${round(x + lw * s, 2)}" y2="${round(ly, 2)}" stroke="${PAINT.pointes}" class="dy-ring"/>
    <line x1="${x}" y1="${y}" x2="${A[0]}" y2="${A[1]}" class="dy-edge is-hidden"/>
    ${label(x + 10, A[1] + 4, 'S', 'dy-point', 'start')}`;
}

// ─────────────────────────────── place 4: l'affiche du totem ───────────────────────────────

/** The poster's pavé ABCDEFGH: AB = 14, AD = 10 (receding, drawn halved at 45°), AE = 8; 28 px a poster's cm. */
export const POSTER = { A: [110, 568], s: 28, AB: 14, AD: 10, AE: 8 };
/** A point of the pavé (x along [AB], y along [AD] true cm, z along [AE]) → the poster (px). */
export const poster = ([x, y, z]) => proj([x, y, z], POSTER.A, POSTER.s);
export const VERTS = {
  A: [0, 0, 0],
  B: [14, 0, 0],
  C: [14, 10, 0],
  D: [0, 10, 0],
  E: [0, 0, 8],
  F: [14, 0, 8],
  G: [14, 10, 8],
  H: [0, 10, 8],
};
/** The edges of the pavé; hidden: the three from D. */
const POSTER_EDGES = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
const hiddenEdge = (e) => e.includes('D');
/** The section through M (AM on [AD]) and N (AN on [AE]) parallel to [AB]: its corners and its sides. */
export function posterSection(am, an) {
  const M = [0, am, 0];
  const N = [0, 0, an];
  const M2 = [14, am, 0];
  const N2 = [14, 0, an];
  return { M, N, M2, N2, mn: round(Math.hypot(am, an), 9) };
}
/** The four sides of the section, each with the face it lies on and whether that face is seen. */
export const SECTION_SIDES = [
  { id: 'MM2', name: "[MM']", face: 'ABCD', hidden: true },
  { id: 'NN2', name: "[NN']", face: 'ABFE', hidden: false },
  { id: 'M2N2', name: "[M'N']", face: 'BCGF', hidden: false },
  { id: 'MN', name: '[MN]', face: 'ADHE', hidden: true },
];
/** A drawn length on the poster (in the poster's cm) between two points of the pavé. */
export const drawnLength = (p, q) => {
  const a = poster(p);
  const b = poster(q);
  return round(Math.hypot(a[0] - b[0], a[1] - b[1]) / POSTER.s, 9);
};
/** The pointer along the drawn [AD] → AM (true cm, every 0,5), and how far past D it went (drawn cm). */
export function amOf(px, py) {
  const A = poster(VERTS.A);
  const D = poster(VERTS.D);
  const ux = (D[0] - A[0]) / Math.hypot(D[0] - A[0], D[1] - A[1]);
  const uy = (D[1] - A[1]) / Math.hypot(D[0] - A[0], D[1] - A[1]);
  const drawn = ((px - A[0]) * ux + (py - A[1]) * uy) / POSTER.s;
  const t = drawn / K; // a drawn cm on the receding edge is two true cm
  return {
    am: round(Math.max(0, Math.min(POSTER.AD, Math.round(t * 2) / 2)), 6),
    past: round(drawn - POSTER.AD * K, 6),
  };
}
/** The pointer along [AE] → AN (true cm, every 0,5). */
export function anOf(py) {
  const A = poster(VERTS.A);
  const t = (A[1] - py) / POSTER.s;
  return round(Math.max(0, Math.min(POSTER.AE, Math.round(t * 2) / 2)), 6);
}
export const totemDecor = () => `${room('#f6f3ec')}
  <rect x="26" y="70" width="610" height="560" rx="6" fill="#fff" stroke="#d9d2c2" stroke-width="2"/>
  <circle cx="44" cy="86" r="5" fill="#d9d2c2"/><circle cx="618" cy="86" r="5" fill="#d9d2c2"/>
  ${label(46, 118, 'Le pied du totem', 'dy-poster-title', 'start')}`;
/** The pavé of the poster: its edges (the three from D dashed), its letters. */
export function posterSvg() {
  let out = '';
  // the faces seen, pale
  const face = (ids, fill) =>
    `<polygon points="${ids
      .split('')
      .map((k) => poster(VERTS[k]).join(','))
      .join(' ')}" fill="${fill}"/>`;
  out += face('ABFE', '#e9effd') + face('EFGH', '#f2f6fe') + face('BCGF', '#dbe5fb');
  for (const e of POSTER_EDGES) {
    const [a, b] = [poster(VERTS[e[0]]), poster(VERTS[e[1]])];
    out += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="dy-edge${hiddenEdge(e) ? ' is-hidden' : ''}"/>`;
  }
  const at = {
    A: [-16, 18],
    B: [12, 18],
    C: [12, 6],
    D: [-16, -6],
    E: [-16, -6],
    F: [10, -6],
    G: [10, -8],
    H: [-16, -8],
  };
  for (const [k, [dx, dy]] of Object.entries(at)) {
    const p = poster(VERTS[k]);
    out += label(round(p[0] + dx, 1), round(p[1] + dy, 1), k, 'dy-letter');
  }
  return out;
}
/** The « vu de face » of the face ADHE in true size (14 px a cm) and the triangle AMN in it. */
const FACE = { x: 670, y: 120, s: 14 };
export function faceSvg(am, an, { mn = '', show = false } = {}) {
  const X = (y) => FACE.x + y * FACE.s;
  const Y = (z) => FACE.y + (8 - z) * FACE.s + 20;
  let out = `<rect x="${FACE.x - 30}" y="${FACE.y - 30}" width="${10 * FACE.s + 70}" height="${8 * FACE.s + 100}" rx="12" fill="#fff" stroke="#d9d2c2" stroke-width="2"/>
    ${label(FACE.x - 18, FACE.y - 8, 'La face ADHE en vrai', 'dy-panel-title', 'start')}
    <rect x="${X(0)}" y="${Y(8)}" width="${10 * FACE.s}" height="${8 * FACE.s}" class="dy-face-true"/>
    ${label(X(0) - 10, Y(0) + 6, 'A', 'dy-letter', 'end')}${label(X(10) + 10, Y(0) + 6, 'D', 'dy-letter', 'start')}${label(X(0) - 10, Y(8) + 6, 'E', 'dy-letter', 'end')}${label(X(10) + 10, Y(8) + 6, 'H', 'dy-letter', 'start')}`;
  if (show) {
    out += `<polygon points="${X(0)},${Y(0)} ${X(am)},${Y(0)} ${X(0)},${Y(an)}" class="dy-amn"/>
      <path d="M${X(0)} ${Y(0) - 10}h10v10" class="dy-right"/>
      ${label(X(am / 2), Y(0) + 20, `${txtN(am)} cm`, 'dy-tape')}${label(X(0) - 6, Y(an / 2) + 4, `${txtN(an)} cm`, 'dy-tape', 'end')}`;
    if (mn) out += label(round(X(am / 2) + 10, 1), round(Y(an / 2) - 6, 1), mn, 'dy-tape is-his', 'start');
  }
  return out;
}

// ─────────────────────────────── the opening question's picture ───────────────────────────────

/** The hook: the totem's top piece, a pyramid point down over the tray, its base and height written (no answer). */
export const hookSvg = () => {
  const S = pyramidDown(15, 25);
  const o = [120, 176];
  const s = 5.2;
  const d = solidSvg(S, proj([0, 0, 2], o, s), s);
  return `<rect width="480" height="200" rx="14" fill="#fbf7ee"/>
    <polygon points="${[[0], [0], [0], [0]]
      .map((p) => proj(p, o, s).join(','))
      .join(' ')}" fill="${PALE.pointes}" stroke="${PAINT.pointes}" stroke-width="2"/>
    ${d.whole}${label(282, 64, 'base : carré de 15 cm', 'dy-caption', 'start')}${label(282, 92, 'hauteur : 25 cm', 'dy-caption', 'start')}${label(282, 120, 'trempée sur 10 cm', 'dy-caption', 'start')}`;
};
