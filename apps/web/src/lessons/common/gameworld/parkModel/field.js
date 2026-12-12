/**
 * « La maquette du parc » — the world's MATHS and DRAWINGS (inline SVG strings, PURE: no DOM). PALE decor (GAME_WORLD.md
 * §0 A2); the solids' faces in three tints of the brand blue, their edges brand blue, hidden edges dashed; dark ink for
 * text. One viewBox for every place: W × H (kit2d's scene box). Design: docs/reports/DESIGN_2D_REPRESENTATIONS_DES_SOLIDES.md.
 * EVERY DRAWING IS COMPUTED from a 3-D model, nothing by eye:
 *   cavalier    a point (x ; y ; z) — x right, y up, z depth — is drawn at (x + k z cos α ; y + k z sin α); a face is
 *               HIDDEN when its outward normal n points away from the eye: n · d > 0 with d = (−k cos α ; −k sin α ; 1),
 *               the direction the projection flattens; an edge is hidden when both its faces are;
 *   views       the face, top and left views of a stack of cubes (`rows[r][c]`, row 0 in front, column 0 on the left);
 *               every build that gives two views, enumerated;
 *   nets        faces hinged on each other, folded in 3-D (Rodrigues about the hinge, the parent's fold composed);
 *               a fold's closing angle, the closed solid, two faces that bump; drawn on the mat seen from above and in
 *               front (an orthographic view: up = 0,6 y + 0,8 z, depth = 0,6 z − 0,8 y).
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
/** The faces' three tints of the brand blue: the light face, the side face, the top face. */
export const TINT = { front: '#cfdcfd', side: '#a9c0fb', top: '#e6edfe', back: '#dfe6f5' };
const RED = '#e0485f';

export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
export const txtN = (x, d = 2) => fr(x, d);
const r1 = (x) => Math.round(x * 10) / 10;
const deg = Math.PI / 180;

// ─────────────────────────────── vectors ───────────────────────────────
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => Math.hypot(...a);
const unit = (a) => mul(a, 1 / norm(a));
const dist = (a, b) => norm(sub(a, b));
/** p rotated by θ (radians) about the axis through `o` along the unit vector `u` (Rodrigues). */
function rotate(p, o, u, th) {
  const v = sub(p, o);
  const c = Math.cos(th);
  const s = Math.sin(th);
  return add(o, add(add(mul(v, c), mul(cross(u, v), s)), mul(u, dot(u, v) * (1 - c))));
}

// ─────────────────────────────── cavalier perspective ───────────────────────────────
export const CAV = { k: 0.5, a: 45 };
/** A 3-D point drawn in cavalier: [X, Y] with Y UP. */
export const cav = ([x, y, z], k = CAV.k, a = CAV.a) => [x + k * z * Math.cos(a * deg), y + k * z * Math.sin(a * deg)];
/** The direction the cavalier projection flattens (it is drawn as one point). */
const flatDir = (k = CAV.k, a = CAV.a) => [-k * Math.cos(a * deg), -k * Math.sin(a * deg), 1];
/** A face is hidden in cavalier when its outward normal points away from the eye: n · d > 0. */
const faceHidden = (n, k = CAV.k, a = CAV.a) => dot(n, flatDir(k, a)) > 1e-9;

/** A solid: vertices and faces (index lists); each face's OUTWARD normal (away from the solid's centre). */
function solidOf(V, F) {
  const c = mul(
    V.reduce((s, p) => add(s, p), [0, 0, 0]),
    1 / V.length,
  );
  const normals = F.map((f) => {
    const [a, b, d] = [V[f[0]], V[f[1]], V[f[2]]];
    let n = cross(sub(b, a), sub(d, a));
    const fc = mul(
      f.reduce((s, i) => add(s, V[i]), [0, 0, 0]),
      1 / f.length,
    );
    if (dot(n, sub(fc, c)) < 0) n = mul(n, -1);
    return n;
  });
  const edges = [];
  F.forEach((f, fi) =>
    f.forEach((a, j) => {
      const b = f[(j + 1) % f.length];
      const e = edges.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
      if (e) e.faces.push(fi);
      else edges.push({ a, b, faces: [fi] });
    }),
  );
  return { V, F, normals, edges };
}
/** Which faces and edges of a solid are hidden in cavalier (k, α). PURE. */
export function hiddenParts(solid, k = CAV.k, a = CAV.a) {
  const faces = solid.normals.map((n) => faceHidden(n, k, a));
  const edges = solid.edges.map((e) => e.faces.every((f) => faces[f]));
  return { faces, edges };
}
/** A box w × h × d, its front-bottom-left corner at the origin. */
export function pave(w, h, d) {
  const V = [];
  for (const z of [0, d]) for (const y of [0, h]) for (const x of [0, w]) V.push([x, y, z]);
  // 0 (0,0,0) 1 (w,0,0) 2 (0,h,0) 3 (w,h,0) 4 (0,0,d) 5 (w,0,d) 6 (0,h,d) 7 (w,h,d)
  return solidOf(V, [
    [0, 1, 3, 2],
    [4, 5, 7, 6],
    [0, 1, 5, 4],
    [2, 3, 7, 6],
    [0, 2, 6, 4],
    [1, 3, 7, 5],
  ]);
}
/** A regular pyramid: a square base c × c on the ground (x, z from 0 to c), its apex h above the centre. */
export function pyramid(c, h) {
  const V = [
    [0, 0, 0],
    [c, 0, 0],
    [c, 0, c],
    [0, 0, c],
    [c / 2, h, c / 2],
  ];
  return solidOf(V, [
    [0, 1, 2, 3],
    [0, 1, 4],
    [1, 2, 4],
    [2, 3, 4],
    [3, 0, 4],
  ]);
}

// ─────────────────────────────── the stacks of cubes and their views ───────────────────────────────
/** The face view: the highest column of each file (left to right). */
export const faceView = (rows) => rows[0].map((_, c) => Math.max(...rows.map((r) => r[c])));
/** The top view: the cases with at least one cube, row by row (front row first). */
export const topView = (rows) => rows.map((r) => r.map((h) => (h > 0 ? 1 : 0)));
/** The left view: the highest column of each row, seen from the left: the back row on the left, the front on the right. */
export const leftView = (rows) => rows.map((r) => Math.max(...r)).reverse();
export const cubes = (rows) => rows.flat().reduce((s, h) => s + h, 0);
export const sameRows = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Every build of `nr` rows whose face view is `face` and top view `top` (each column at most its file's height). */
export function buildsFor(face, top) {
  const cells = [];
  top.forEach((row, r) => row.forEach((on, c) => on && cells.push([r, c])));
  const out = [];
  const rows = top.map((row) => row.map(() => 0));
  const walk = (i) => {
    if (i === cells.length) {
      if (sameRows(faceView(rows), face)) out.push(rows.map((r) => [...r]));
      return;
    }
    const [r, c] = cells[i];
    for (let h = 1; h <= face[c]; h += 1) {
      rows[r][c] = h;
      walk(i + 1);
    }
    rows[r][c] = 0;
  };
  walk(0);
  return out;
}

// ─────────────────────────────── nets: folded in 3-D ───────────────────────────────
/**
 * A NET: faces [{ id, pts: [[x, z]…] flat on the mat (cm), parent, hinge: [i, j] (the edge of `pts` it shares with its
 * parent), angle (degrees, 0 flat) }]. Folding turns a face about its hinge, upward; a child turns with its parent.
 */
export function netOf(faces) {
  const byId = Object.fromEntries(faces.map((f) => [f.id, { angle: 0, ...f }]));
  return { faces: Object.values(byId), byId };
}
const flat3 = ([x, z]) => [x, 0, z];
/** The 3-D points of every face of a net at its angles: { id: [[x, y, z]…] }. PURE. */
export function folded(net, angles = {}) {
  const out = {};
  const place = (f) => {
    if (out[f.id]) return out[f.id];
    const th = (angles[f.id] ?? f.angle ?? 0) * deg;
    let pts = f.pts.map(flat3);
    if (f.parent) {
      const [i, j] = f.hinge;
      const o = flat3(f.pts[i]);
      let u = unit(sub(flat3(f.pts[j]), o));
      // the fold lifts the face: its centre must go UP for a small angle
      const c = mul(
        pts.reduce((s, p) => add(s, p), [0, 0, 0]),
        1 / pts.length,
      );
      if (rotate(c, o, u, 0.01)[1] < 0) u = mul(u, -1);
      pts = pts.map((p) => rotate(p, o, u, th));
      // then the parent's own fold, all the way up the chain
      const chain = [];
      for (let g = net.byId[f.parent]; g; g = g.parent ? net.byId[g.parent] : null) chain.push(g);
      for (const g of chain) {
        if (!g.parent) break;
        const gth = (angles[g.id] ?? g.angle ?? 0) * deg;
        const [gi, gj] = g.hinge;
        const go = flat3(g.pts[gi]);
        let gu = unit(sub(flat3(g.pts[gj]), go));
        const gc = mul(
          g.pts.map(flat3).reduce((s, p) => add(s, p), [0, 0, 0]),
          1 / g.pts.length,
        );
        if (rotate(gc, go, gu, 0.01)[1] < 0) gu = mul(gu, -1);
        pts = pts.map((p) => rotate(p, go, gu, gth));
      }
    }
    out[f.id] = pts;
    return pts;
  };
  net.faces.forEach(place);
  return out;
}
/** The angle (degrees, 0 to 180) at which face `id`'s vertex `k` reaches `target`, its parents at `angles`. PURE. */
export function closingAngle(net, id, k, target, angles = {}) {
  const at = (a) => dist(folded(net, { ...angles, [id]: a })[id][k], target);
  let best = 0;
  for (let a = 0; a <= 180; a += 0.5) if (at(a) < at(best)) best = a;
  let [lo, hi] = [Math.max(0, best - 0.5), Math.min(180, best + 0.5)];
  for (let i = 0; i < 60; i += 1) {
    const m1 = lo + (hi - lo) / 3;
    const m2 = hi - (hi - lo) / 3;
    if (at(m1) < at(m2)) hi = m2;
    else lo = m1;
  }
  return round((lo + hi) / 2, 4);
}
const centre = (pts) =>
  mul(
    pts.reduce((s, p) => add(s, p), [0, 0, 0]),
    1 / pts.length,
  );
/** Two faces of a folded net that lie on each other (the same centre): [[id, id]…]. PURE. */
export function bumps(pts3) {
  const ids = Object.keys(pts3);
  const out = [];
  for (let i = 0; i < ids.length; i += 1)
    for (let j = i + 1; j < ids.length; j += 1)
      if (dist(centre(pts3[ids[i]]), centre(pts3[ids[j]])) < 1e-3) out.push([ids[i], ids[j]]);
  return out;
}
/** Does a folded net close the solid? Every face of the solid is covered once, by a face of the net. PURE. */
export function closes(pts3, solid) {
  const want = solid.F.map((f) => centre(f.map((i) => solid.V[i])));
  const got = Object.values(pts3).map(centre);
  if (got.length !== want.length || bumps(pts3).length) return false;
  return want.every((w) => got.some((g) => dist(g, w) < 1e-3));
}
/** Two convex flat polygons overlap (more than a shared edge or corner): the separating-axis test. PURE. */
export function overlap(a, b) {
  for (const poly of [a, b])
    for (let i = 0; i < poly.length; i += 1) {
      const [p, q] = [poly[i], poly[(i + 1) % poly.length]];
      const n = [q[1] - p[1], p[0] - q[0]];
      const pa = a.map((v) => v[0] * n[0] + v[1] * n[1]);
      const pb = b.map((v) => v[0] * n[0] + v[1] * n[1]);
      if (Math.max(...pa) <= Math.min(...pb) + 1e-6 || Math.max(...pb) <= Math.min(...pa) + 1e-6) return false;
    }
  return true;
}

// ── the nets of the story ──
/** The abri at 1/50: a prism 13 cm long, its gable a triangle 6-5-5 (height 4). Base 6 × 13, roofs 5 × 13. */
export const ABRI = { b: 6, s: 5, h: 4, L: 13 };
export function abriNet(roof = ABRI.s) {
  const { b, h, L } = ABRI;
  return netOf([
    {
      id: 'base',
      pts: [
        [0, 0],
        [b, 0],
        [b, L],
        [0, L],
      ],
    },
    {
      id: 'toitG',
      parent: 'base',
      hinge: [0, 1],
      pts: [
        [0, L],
        [0, 0],
        [-roof, 0],
        [-roof, L],
      ],
    },
    {
      id: 'toitD',
      parent: 'base',
      hinge: [0, 1],
      pts: [
        [b, 0],
        [b, L],
        [b + roof, L],
        [b + roof, 0],
      ],
    },
    {
      id: 'pignonAv',
      parent: 'base',
      hinge: [0, 1],
      pts: [
        [0, 0],
        [b, 0],
        [b / 2, -h],
      ],
    },
    {
      id: 'pignonAr',
      parent: 'base',
      hinge: [0, 1],
      pts: [
        [b, L],
        [0, L],
        [b / 2, L + h],
      ],
    },
  ]);
}
/** The abri itself: its gable in the plane z = 0 seen from x (0 → 6) — here on the mat: the base y = 0, x 0 → 6, z 0 → 13. */
export const abriSolid = () =>
  solidOf(
    [
      [0, 0, 0],
      [ABRI.b, 0, 0],
      [ABRI.b / 2, ABRI.h, 0],
      [0, 0, ABRI.L],
      [ABRI.b, 0, ABRI.L],
      [ABRI.b / 2, ABRI.h, ABRI.L],
    ],
    [
      [0, 1, 4, 3],
      [0, 2, 5, 3],
      [1, 2, 5, 4],
      [0, 1, 2],
      [3, 4, 5],
    ],
  );
/** The rope pyramid at 1/50: base 10 × 10, height 11, apothem √146 (lateral edge √171). */
export const PYR = { c: 10, h: 11, a: Math.hypot(5, 11) };
/** Its lateral triangle on a side [p, q] of the square, outward. */
const lateral = (p, q) => {
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const o = [PYR.c / 2, PYR.c / 2];
  const d = [m[0] - o[0], m[1] - o[1]];
  const l = Math.hypot(...d);
  return [p, q, [m[0] + (d[0] / l) * PYR.a, m[1] + (d[1] / l) * PYR.a]];
};
/** The square's four sides, each with its lateral triangle (counter-clockwise on the mat). */
const SIDES = {
  S: [
    [PYR.c, 0],
    [0, 0],
  ],
  E: [
    [PYR.c, PYR.c],
    [PYR.c, 0],
  ],
  N: [
    [0, PYR.c],
    [PYR.c, PYR.c],
  ],
  W: [
    [0, 0],
    [0, PYR.c],
  ],
};
export const SQUARE = {
  id: 'carre',
  pts: [
    [0, 0],
    [PYR.c, 0],
    [PYR.c, PYR.c],
    [0, PYR.c],
  ],
};
export const sideFace = (s) => ({ id: `tri${s}`, parent: 'carre', hinge: [0, 1], pts: lateral(...SIDES[s]) });
/** A triangle hung on the slanted side `which` (0: from the base corner p to the apex, 1: from the apex to q) of `parent`. */
export function hungOn(parentFace, which, id = 'triX') {
  const [p, q, t] = parentFace.pts;
  // its glued side is the parent's slanted side; its third corner lies outside, a base 10 away from the base corner
  const [A, B] = which === 0 ? [p, t] : [q, t];
  const ab = [B[0] - A[0], B[1] - A[1]];
  const L = Math.hypot(...ab);
  const ang = Math.acos(PYR.c / 2 / L); // the base angle of a lateral face
  const away = [A[0] - parentFace.pts[which === 0 ? 1 : 0][0], A[1] - parentFace.pts[which === 0 ? 1 : 0][1]];
  const turn = (s) => {
    const a0 = Math.atan2(ab[1], ab[0]) + s * ang;
    return [A[0] + PYR.c * Math.cos(a0), A[1] + PYR.c * Math.sin(a0)];
  };
  const C = [turn(1), turn(-1)].sort(
    (u, v) =>
      -((u[0] - A[0]) * away[0] + (u[1] - A[1]) * away[1]) + ((v[0] - A[0]) * away[0] + (v[1] - A[1]) * away[1]),
  )[0];
  return { id, parent: parentFace.id, hinge: [0, 1], pts: [A, B, C] };
}
export const pyrSolid = () => pyramid(PYR.c, PYR.h);
/** A pyramid's net: the square and the lateral triangles of `sides`, and the triangles `hung` [[parentSide, which]]. */
export function pyrNet(sides, hung = []) {
  const faces = [SQUARE, ...sides.map(sideFace)];
  hung.forEach(([s, which], i) => faces.push(hungOn(sideFace(s), which, `triH${i}`)));
  return netOf(faces);
}
/** The closing angle of a lateral face (114,44°) and of a triangle hung on a slanted side, computed once. */
export const PYR_FOLD = (() => {
  const net = pyrNet(['N'], [['N', 0]]);
  const solid = pyrSolid();
  const lat = closingAngle(net, 'triN', 2, solid.V[4]);
  // hung on the N triangle's west slanted side, its far corner closes on the square's corner (0 ; 0)
  const hung = closingAngle(net, 'triH0', 2, [0, 0, 0], { triN: lat });
  return { lat, hung };
})();
/** The cube's nets: squares on cells [col, row] of the mat, their tree breadth-first from the first. */
export function cubeNet(cells) {
  const key = ([c, r]) => `${c},${r}`;
  const seen = new Map([[key(cells[0]), 'f0']]);
  const faces = [
    {
      id: 'f0',
      pts: [
        [cells[0][0], cells[0][1]],
        [cells[0][0] + 1, cells[0][1]],
        [cells[0][0] + 1, cells[0][1] + 1],
        [cells[0][0], cells[0][1] + 1],
      ],
    },
  ];
  const queue = [cells[0]];
  while (queue.length) {
    const [c, r] = queue.shift();
    const pid = seen.get(key([c, r]));
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = [c + dc, r + dr];
      if (!cells.some((x) => key(x) === key(n)) || seen.has(key(n))) continue;
      const id = `f${seen.size}`;
      seen.set(key(n), id);
      // the shared edge first (the hinge), then the far corners
      const [x, y] = n;
      const sq = {
        '1,0': [
          [x, y],
          [x, y + 1],
          [x + 1, y + 1],
          [x + 1, y],
        ],
        '-1,0': [
          [x + 1, y + 1],
          [x + 1, y],
          [x, y],
          [x, y + 1],
        ],
        '0,1': [
          [x + 1, y],
          [x, y],
          [x, y + 1],
          [x + 1, y + 1],
        ],
        '0,-1': [
          [x, y + 1],
          [x + 1, y + 1],
          [x + 1, y],
          [x, y],
        ],
      }[`${dc},${dr}`];
      faces.push({ id, parent: pid, hinge: [0, 1], pts: sq });
      queue.push(n);
    }
  }
  return netOf(faces);
}
/** All the faces of a net at their closing angle (`fold`: id → degrees, or one number for all but the root). */
export const allAt = (net, fold) =>
  Object.fromEntries(net.faces.filter((f) => f.parent).map((f) => [f.id, typeof fold === 'number' ? fold : fold(f)]));

// ── the curved nets: the tipi (a cone) and the tunnel (a cylinder) ──
/** The tipi at 1/50: r 2, génératrice 5 → sector 144°. The tunnel: r 1,5, length 6 → its rectangle 2π × 1,5 long. */
export const TIPI = { r: 2, g: 5 };
export const TUNNEL = { r: 1.5, L: 6 };
export const sectorAngle = (r, g) => (r / g) * 360;
/** The tunnel's rectangle rolled by s (0 flat, 1 closed): a point at arc length u, depth z → 3-D. EXACT. */
export function tubePoint(u, z, s, x0 = 0) {
  if (s < 1e-6) return [x0 + u, 0, z];
  const R = TUNNEL.r / s;
  return [x0 + R * Math.sin(u / R), R * (1 - Math.cos(u / R)), z];
}

/**
 * The tipi's sector rolled by s (from its own flat cone, s = α / 2π, to closed, s = 1): a point at distance ρ from the
 * apex and angle φ (0 → α) lies on a cone of slant g whose base circle has radius R = g·α / (2π·s), apex above (cx ; cz).
 * At s = α / 2π the cone is flat (R = g); at s = 1, R = r: the arc goes once round the disc. EXACT.
 */
export function conePoint(rho, phi, s, { g = TIPI.g, r = TIPI.r, cx = 0, cz = 0 } = {}) {
  const alpha = (2 * Math.PI * r) / g;
  const R = (g * alpha) / (2 * Math.PI * Math.max(s, alpha / (2 * Math.PI)));
  const sinB = Math.min(1, R / g);
  const cosB = Math.sqrt(1 - sinB ** 2);
  const psi = (phi * g) / R;
  return [cx + rho * sinB * Math.cos(psi), g * cosB - rho * cosB, cz + rho * sinB * Math.sin(psi)];
}
/** The arc (degrees) of a circle of radius `rad` covered by a length `len` wrapped round it. PURE. */
export const wrapDeg = (len, rad) => Math.min(360, (len / (2 * Math.PI * rad)) * 360);

// ─────────────────────────────── the mat seen from above and in front ───────────────────────────────
/** An orthographic view of the mat: up = 0,6 y + 0,8 z; x as it is; `s` px a cm; (ox, oy) the mat's origin. */
export const matView = (s, ox, oy) => ({
  s,
  pt: ([x, y, z]) => [r1(ox + s * x), r1(oy - s * (0.6 * y + 0.8 * z))],
  depth: ([, y, z]) => 0.6 * z - 0.8 * y,
});

// ─────────────────────────────── drawings ───────────────────────────────
export const text = (x, y, s, cls = 'mq-num', anchor = 'middle', extra = '') =>
  `<text class="${cls}" x="${r1(x)}" y="${r1(y)}" text-anchor="${anchor}"${extra}>${s}</text>`;
const poly = (pts, attrs) => `<polygon points="${pts.map((p) => p.map(r1).join(',')).join(' ')}" ${attrs}/>`;
export const polySvg = poly;
export const line = ([x1, y1], [x2, y2], attrs = '') =>
  `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" ${attrs}/>`;

/** Zéro, on foot, feet on (x, y): the robot with a builder's orange helmet. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-mq-zero><g class="mq-zero">
    <path d="M-9 -40v36M9 -40v36" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-11" cy="-3" rx="11" ry="5" fill="${INK}"/><ellipse cx="11" cy="-3" rx="11" ry="5" fill="${INK}"/>
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M4 26q0 -24 26 -24q26 0 26 24z" fill="#f59e2b" stroke="${INK}" stroke-width="2.5"/>
      <rect x="0" y="23" width="60" height="6" rx="3" fill="#f59e2b" stroke="${INK}" stroke-width="2"/>
      <rect x="12" y="31" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="${BLUE}" stroke="${INK}" stroke-width="3.5"/>
      <rect x="18" y="66" width="24" height="18" rx="4" fill="#fff" opacity=".85"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Roussel': { top: '#5f7d6a', hair: '#3a2a22', skin: '#d9a27c', bun: true },
  'M. Caron': { top: '#8a6f55', hair: '#6b6b6b', skin: '#e7b48f', glasses: true },
  Lila: { top: '#c46b8f', hair: '#2a1d18', skin: '#b9825e', bun: true },
  Noham: { top: '#4f6fb3', hair: '#1f1a17', skin: '#8d5a3b' },
  Arthur: { top: '#7a8a3a', hair: '#b07a3a', skin: '#f0c4a0' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. */
export const who = (name, x, y, s = 0.78) => {
  const L = LOOK[name] ?? LOOK.Noham;
  return `<g transform="translate(${x} ${y})" data-mq-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#4a5068" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${L.top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${L.top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${L.skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${L.hair}"/>
    ${L.bun ? `<circle cx="0" cy="-152" r="9" fill="${L.hair}"/>` : ''}
    ${L.glasses ? `<path d="M-13 -128h10M3 -128h10" stroke="${INK}" stroke-width="2.5"/><circle cx="-8" cy="-127" r="6" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-127" r="6" fill="none" stroke="${INK}" stroke-width="2"/>` : `<circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>`}
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="mq-name">${name}</text>` : ''}
  </g>`;
};

// ── place 1: the park's site ──
export const siteDecor = () =>
  `<rect width="960" height="712" fill="#f4f7f1"/>
  <rect y="430" width="960" height="282" fill="#eceee4"/>
  <path d="M0 430h960" stroke="#d9dccd" stroke-width="3"/>
  ${Array.from({ length: 25 }, (_, i) => `<rect x="${i * 40 + 4}" y="196" width="6" height="234" fill="#e3e6dc"/>`).join('')}
  <path d="M0 214h960M0 300h960" stroke="#e3e6dc" stroke-width="4"/>
  ${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % 960}" cy="${450 + ((i * 53) % 250)}" r="2.2" fill="#d7dacb"/>`).join('')}`;
/** The grid painted on the gravel: 3 × 3 squares of 1 m, drawn in cavalier at 96 px a metre. */
export const GRID = { ox: 300, oy: 640, m: 96, cols: 3, rows: 3 };
/** A point of the site (x m right, y m up, z m deep) on the screen. */
const sitePt = (p) => {
  const [X, Y] = cav(p);
  return [r1(GRID.ox + GRID.m * X), r1(GRID.oy - GRID.m * Y)];
};
/** The grid on the gravel, its cells tappable (`data-mq-cell="r-c"`). */
export function gridSvg({ live = false, mark = null } = {}) {
  let s = '';
  for (let r = 0; r < GRID.rows; r += 1)
    for (let c = 0; c < GRID.cols; c += 1) {
      const pts = [
        [c, 0, r],
        [c + 1, 0, r],
        [c + 1, 0, r + 1],
        [c, 0, r + 1],
      ].map(sitePt);
      const on = mark?.[r]?.[c];
      s += `<g data-mq-cell="${r}-${c}">${poly(pts, `fill="${on ? '#fde7e9' : '#f6f4ea'}" stroke="#c9c3a4" stroke-width="2" ${live ? 'class="mq-cell is-live"' : ''}`)}</g>`;
    }
  return s;
}
/** One cube of the site at file c, row r, level y: its front, right and top faces (the three seen in cavalier). */
function cubeSvg(c, r, y, tone = '') {
  const P = (dx, dy, dz) => sitePt([c + dx, y + dy, r + dz]);
  const front = [P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)];
  const side = [P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0)];
  const top = [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)];
  const st = `stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"`;
  const f = tone === 'red' ? '#f6c9cf' : TINT.front;
  return `${poly(side, `fill="${tone === 'red' ? '#eeb4bc' : TINT.side}" ${st}`)}${poly(top, `fill="${TINT.top}" ${st}`)}${poly(front, `fill="${f}" ${st}`)}`;
}
/** A build of foam cubes, painted back to front, bottom to top, left to right. The top cube of a column is a piece. */
export function buildSvg(rows, { live = false, lifted = null } = {}) {
  let s = '';
  for (let r = rows.length - 1; r >= 0; r -= 1)
    for (let c = 0; c < rows[r].length; c += 1)
      for (let y = 0; y < rows[r][c]; y += 1) {
        const topCube = y === rows[r][c] - 1;
        const isLifted = lifted === `${r}-${c}` && topCube;
        if (isLifted) continue;
        s +=
          topCube && live
            ? `<g data-mq-piece="col-${r}-${c}" class="mq-cube is-live">${cubeSvg(c, r, y)}</g>`
            : cubeSvg(c, r, y);
      }
  return s;
}
/** A cube held by the hand, centred on (x, y). */
export const heldCube = (x, y) => {
  const m = GRID.m;
  const d = m * 0.5 * Math.SQRT1_2;
  const P = (dx, dy, dz) => [x - m / 2 + dx * m + dz * d, y + m / 2 - dy * m - dz * d];
  const st = `stroke="${BLUE}" stroke-width="2.5"`;
  return `<g class="mq-held">${poly([P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0)], `fill="${TINT.side}" ${st}`)}${poly([P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)], `fill="${TINT.top}" ${st}`)}${poly([P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], `fill="${TINT.front}" ${st}`)}</g>`;
};
/** The centre of the column (r, c) at its top: where a carried cube lands. */
export const cellTop = (rows, r, c) => sitePt([c + 0.5, (rows[r]?.[c] ?? 0) + 0.5, r + 0.5]);
/** The pallet of foam cubes at the right: three cubes stacked; the top one is a piece. */
export const PALLET = { x: 850, y: 590 };
export function palletSvg(live) {
  const m = 62;
  const base = `<rect x="${PALLET.x - 70}" y="${PALLET.y + 52}" width="140" height="16" rx="3" fill="#d8c39b" stroke="#a88f62" stroke-width="2"/>`;
  const box = (dy) =>
    `<rect x="${PALLET.x - m / 2}" y="${PALLET.y - dy}" width="${m}" height="${m}" rx="4" fill="${TINT.front}" stroke="${BLUE}" stroke-width="2.5"/>`;
  return `${base}${box(-(52 - m))}${box(m - 52 + m - 52 + 10) /* the second */}<g data-mq-piece="pallet" class="${live ? 'mq-cube is-live' : ''}">${box(2 * m - 42)}</g>${text(PALLET.x, PALLET.y + 92, 'blocs de 1 m', 'mq-cap')}`;
}

/** A VIEW drawn on squared paper: columns of unit squares (heights), or a top view (rows of 0/1), at (x, y). */
export function viewSvg(view, { x, y, u = 24, kind = 'face', title = '', tone = '', cols = 3, rowsN = 3 } = {}) {
  const w = Math.max(cols, kind === 'top' ? view[0].length : view.length) * u;
  const h = (kind === 'top' ? rowsN : Math.max(rowsN, ...view)) * u;
  let s = `<rect x="${x - 10}" y="${y - 30}" width="${w + 20}" height="${h + 42}" rx="8" class="mq-sheet ${tone}"/>`;
  for (let i = 0; i <= w / u; i += 1) s += line([x + i * u, y], [x + i * u, y + h], 'class="mq-grid"');
  for (let j = 0; j <= h / u; j += 1) s += line([x, y + j * u], [x + w, y + j * u], 'class="mq-grid"');
  const sq = (cx, cy) =>
    `<rect x="${cx}" y="${cy}" width="${u}" height="${u}" fill="${TINT.front}" stroke="${BLUE}" stroke-width="2"/>`;
  if (kind === 'top')
    // the top view: the front row at the BOTTOM of the sheet (the eye above, the front towards him)
    view.forEach((row, r) => row.forEach((on, c) => on && (s += sq(x + c * u, y + h - (r + 1) * u))));
  else view.forEach((hgt, c) => Array.from({ length: hgt }, (_, k) => (s += sq(x + c * u, y + h - (k + 1) * u))));
  if (title) s += text(x + w / 2, y - 11, title, 'mq-sheet__t');
  return s;
}

/** The phone on its stick: the four stations round the build where it snaps. */
export const STATIONS = {
  face: { at: [444, 690], label: 'face' },
  dessus: { at: [444, 150], label: 'dessus' },
  gauche: { at: [205, 470], label: 'gauche' },
  cavaliere: { at: [740, 380], label: 'en biais' },
};
/** The phone at a station (a handle) and the stations' marks. */
export function phoneSvg(station, live, only = null) {
  let s = '';
  for (const [id, st] of Object.entries(STATIONS)) {
    if (only && !only.includes(id)) continue;
    const on = id === station;
    s += `<g data-mq-station="${id}" class="mq-station ${live ? 'is-live' : ''}"><circle cx="${st.at[0]}" cy="${st.at[1]}" r="24" class="mq-station__dot ${on ? 'is-on' : ''}"/>${on ? '' : text(st.at[0], st.at[1] + 5, st.label, 'mq-station__t')}</g>`;
  }
  const [x, y] = STATIONS[station].at;
  s += `<g data-mq-handle="phone" class="mq-phone ${live ? 'is-live' : ''}" transform="translate(${x} ${y})">
    <rect x="-18" y="-30" width="36" height="58" rx="7" fill="${INK}"/><rect x="-14" y="-25" width="28" height="44" rx="3" fill="#9fd0ff"/>
    <circle cx="0" cy="22" r="2.5" fill="#fff"/>${text(0, 52, STATIONS[station].label, 'mq-station__on')}</g>`;
  return s;
}
/** The phone's screen at the top right: what it sees, live. */
export const SCREEN = { x: 712, y: 16, w: 232, h: 178 };
export function screenSvg(content, title) {
  const { x, y, w, h } = SCREEN;
  return `<g data-mq-screen><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${INK}"/><rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" rx="8" fill="#f5f9ff"/>
    ${text(x + w / 2, y + 30, `📱 ${title}`, 'mq-screen__t')}${content}</g>`;
}
/** A small cavalier drawing of a build inside a box (the phone « en biais »). */
export function miniBuild(rows, { x, y, m = 20 }) {
  let s = '';
  const P = (p) => {
    const [X, Y] = cav(p);
    return [x + m * X, y - m * Y];
  };
  const st = `stroke="${BLUE}" stroke-width="1.5"`;
  for (let r = rows.length - 1; r >= 0; r -= 1)
    for (let c = 0; c < rows[r].length; c += 1)
      for (let k = 0; k < rows[r][c]; k += 1) {
        const Q = (dx, dy, dz) => P([c + dx, k + dy, r + dz]);
        s += poly([Q(1, 0, 0), Q(1, 0, 1), Q(1, 1, 1), Q(1, 1, 0)], `fill="${TINT.side}" ${st}`);
        s += poly([Q(0, 1, 0), Q(1, 1, 0), Q(1, 1, 1), Q(0, 1, 1)], `fill="${TINT.top}" ${st}`);
        s += poly([Q(0, 0, 0), Q(1, 0, 0), Q(1, 1, 0), Q(0, 1, 0)], `fill="${TINT.front}" ${st}`);
      }
  return s;
}
/** The sheet pinned on the fence (or held): a framed view, a pin (green when the build matches it). */
export function pinnedSheet(view, { x, y, kind, title, pin = '', u = 22, id = '' }) {
  return `<g ${id ? `data-mq-sheet="${id}"` : ''}>${viewSvg(view, { x, y, u, kind, title })}${pin ? `<circle cx="${x + 3 * u + 2}" cy="${y - 24}" r="9" class="mq-pin ${pin}"/>` : ''}</g>`;
}

// ── place 1, goal 3: the five modules and their coupes ──
/**
 * The modules of the park on the site's table, at 1 m = `MOD.u` px, each drawn in cavalier from its 3-D model (a
 * convex solid: its outline is the convex hull of its points, sampled finely), and the coupe each shows when it is cut
 * by the plane through its middle parallel to the front: the tunnel lies along the depth (r 0,75 m, wall 0,2 m, 3 m
 * long), the tipi is a cone (r 1 m, génératrice 2,5 m), the rope pyramid has a 5 m square base and is 6 m high, the
 * abri lies along the depth (gable 3 m wide, 2 m high, 6,5 m long), the dome is a half shell (r 1,5 m, 0,2 m thick).
 */
const MOD = { u: 26, y: 600 };
export const MODULES = {
  tunnel: { name: 'le tunnel', coupe: 'ring', words: 'un anneau : sa paroi', x: 110, r: 0.75, wall: 0.2, L: 3 },
  tipi: { name: 'le tipi', coupe: 'tipi', words: 'un triangle de 2 m de large', x: 270, r: 1, g: 2.5 },
  pyramide: { name: 'la pyramide de cordes', coupe: 'pyr', words: 'un triangle de 5 m de large', x: 430, c: 5, h: 6 },
  abri: { name: 'l’abri', coupe: 'abri', words: 'un triangle de 3 m de large', x: 640, b: 3, h: 2, L: 6.5 },
  dome: { name: 'le dôme', coupe: 'half', words: 'un demi-anneau : sa coque', x: 830, r: 1.5, wall: 0.2 },
};
/** The convex hull of 2-D points (monotone chain). PURE. */
export function hull(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [];
  for (const q of p) {
    while (lo.length >= 2 && turn(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up = [];
  for (const q of p.reverse()) {
    while (up.length >= 2 && turn(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
const ring = (n, f) => Array.from({ length: n }, (_, i) => f((2 * Math.PI * i) / n));
/** The 3-D points of a module (metres; x centred on 0, y up from the ground, z from its front). PURE. */
function modulePoints(id) {
  const M = MODULES[id];
  if (id === 'tunnel') {
    const c = ring(48, (t) => [M.r * Math.cos(t), M.r + M.r * Math.sin(t), 0]);
    return [...c, ...c.map(([x, y]) => [x, y, M.L])];
  }
  if (id === 'tipi') {
    const h = Math.sqrt(M.g ** 2 - M.r ** 2);
    return [...ring(48, (t) => [M.r * Math.cos(t), 0, M.r + M.r * Math.sin(t)]), [0, h, M.r]];
  }
  if (id === 'pyramide')
    return [
      [-M.c / 2, 0, 0],
      [M.c / 2, 0, 0],
      [M.c / 2, 0, M.c],
      [-M.c / 2, 0, M.c],
      [0, M.h, M.c / 2],
    ];
  if (id === 'abri')
    return [0, M.L].flatMap((z) => [
      [-M.b / 2, 0, z],
      [M.b / 2, 0, z],
      [0, M.h, z],
    ]);
  // the dome: a half sphere on the ground, its centre at depth r
  const out = [];
  for (let i = 0; i <= 12; i += 1)
    for (let j = 0; j < 36; j += 1) {
      const ph = (i / 12) * (Math.PI / 2);
      const th = (j / 36) * 2 * Math.PI;
      out.push([M.r * Math.cos(ph) * Math.cos(th), M.r * Math.sin(ph), M.r + M.r * Math.cos(ph) * Math.sin(th)]);
    }
  return out;
}
/** A module's point on the screen: its x on the table, the ground at MOD.y, 1 m = MOD.u px, in cavalier. */
const modPt = (id, p) => {
  const [X, Y] = cav(p);
  return [r1(MODULES[id].x + MOD.u * X), r1(MOD.y - MOD.u * Y)];
};
/** A module drawn in cavalier (its outline filled, its seen edges), or OPENED along its cut (`open` 0 → 1). */
export function moduleSvg(id, { open = 0, live = false, label = true } = {}) {
  const M = MODULES[id];
  const st = `stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"`;
  const P = (p) => modPt(id, p);
  let s = poly(hull(modulePoints(id).map(P)), `fill="${TINT.side}" ${st}`);
  if (id === 'tunnel') {
    s += `<ellipse cx="${P([0, M.r, 0])[0]}" cy="${P([0, M.r, 0])[1]}" rx="${M.r * MOD.u}" ry="${M.r * MOD.u}" fill="${TINT.front}" ${st}/>`;
    const ri = M.r - M.wall;
    s += `<ellipse cx="${P([0, M.r, 0])[0]}" cy="${P([0, M.r, 0])[1]}" rx="${r1(ri * MOD.u)}" ry="${r1(ri * MOD.u)}" fill="#fff" ${st}/>`;
  }
  if (id === 'tipi' || id === 'dome') {
    const base = ring(48, (t) => P([M.r * Math.cos(t), 0, M.r + M.r * Math.sin(t)]));
    s += `<polyline points="${base
      .filter((_, i) => i >= 24)
      .concat([base[0]])
      .map((q) => q.join(','))
      .join(' ')}" fill="none" ${st}/>`;
  }
  if (id === 'pyramide' || id === 'abri') {
    const sol =
      id === 'pyramide'
        ? solidOf(modulePoints(id), [
            [0, 1, 2, 3],
            [0, 1, 4],
            [1, 2, 4],
            [2, 3, 4],
            [3, 0, 4],
          ])
        : solidOf(modulePoints(id), [
            [0, 1, 2],
            [3, 4, 5],
            [0, 1, 4, 3],
            [0, 2, 5, 3],
            [1, 2, 5, 4],
          ]);
    const hid = hiddenParts(sol);
    sol.F.forEach((f, i) => {
      if (!hid.faces[i])
        s += poly(
          f.map((v) => P(sol.V[v])),
          `fill="${i === 0 || (id === 'pyramide' && i === 1) ? TINT.front : TINT.side}" ${st}`,
        );
    });
  }
  if (open > 0) s = `<g opacity="${r1(1 - open * 0.7)}">${s}</g>${coupeSvg(M.coupe, M.x, MOD.y, open)}`;
  if (label) s += text(M.x, MOD.y + 30, M.name, 'mq-cap');
  return `<g data-mq-module="${id}" class="${live ? 'mq-module is-live' : 'mq-module'}">${s}</g>`;
}
/** A coupe drawn hatched, true size (1 m = u px), standing on (x, ground y), grown by `k` (0 → 1). */
function coupeSvg(kind, x, y, k = 1, u = MOD.u) {
  const z = k * u;
  const st = `fill="url(#mq-hatch)" stroke="${BLUE}" stroke-width="3" stroke-linejoin="round"`;
  const T = (w, h) =>
    poly(
      [
        [x - (w * z) / 2, y],
        [x + (w * z) / 2, y],
        [x, y - h * z],
      ],
      st,
    );
  if (kind === 'abri') return T(MODULES.abri.b, MODULES.abri.h);
  if (kind === 'tipi') return T(2 * MODULES.tipi.r, Math.sqrt(MODULES.tipi.g ** 2 - MODULES.tipi.r ** 2));
  if (kind === 'pyr') return T(MODULES.pyramide.c, MODULES.pyramide.h);
  if (kind === 'ring') {
    const R = MODULES.tunnel.r * z;
    const ri = (MODULES.tunnel.r - MODULES.tunnel.wall) * z;
    const cy = y - R;
    return `<path d="M${r1(x - R)} ${r1(cy)}a${r1(R)} ${r1(R)} 0 1 0 ${r1(2 * R)} 0a${r1(R)} ${r1(R)} 0 1 0 ${r1(-2 * R)} 0zM${r1(x - ri)} ${r1(cy)}a${r1(ri)} ${r1(ri)} 0 1 1 ${r1(2 * ri)} 0a${r1(ri)} ${r1(ri)} 0 1 1 ${r1(-2 * ri)} 0z" fill-rule="evenodd" ${st}/>`;
  }
  // the dome: a half ring, its outer radius 1,5 m, its shell 0,2 m
  const R = MODULES.dome.r * z;
  const ri = (MODULES.dome.r - MODULES.dome.wall) * z;
  return `<path d="M${r1(x - R)} ${y}A${r1(R)} ${r1(R)} 0 0 1 ${r1(x + R)} ${y}H${r1(x + ri)}A${r1(ri)} ${r1(ri)} 0 0 0 ${r1(x - ri)} ${y}z" ${st}/>`;
}
/** A coupe sheet: the coupe drawn on a small sheet centred on (x, y), its ground 22 px under the centre. */
export function coupeSheet(kind, [x, y], tone = '', id = '') {
  return `<g ${id ? `data-mq-piece="${id}"` : ''} class="${id ? 'mq-cube is-live' : ''}"><rect x="${x - 78}" y="${y - 62}" width="156" height="112" rx="8" class="mq-sheet ${tone}"/>${text(x, y - 44, 'coupe', 'mq-sheet__t')}${coupeSvg(kind, x, y + 40, 1, 20)}</g>`;
}
/** The hatching of a cut face. */
export const HATCH = `<defs><pattern id="mq-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#dbe5fe"/><line x1="0" y1="0" x2="0" y2="8" stroke="${BLUE}" stroke-width="2.5"/></pattern></defs>`;

// ── place 2: the cutting table ──
export const matDecor = () =>
  `<rect width="960" height="712" fill="#f7f4ec"/>
  <rect x="20" y="60" width="920" height="640" rx="14" fill="#e3efe2" stroke="#c7dac5" stroke-width="3"/>
  ${Array.from({ length: 46 }, (_, i) => `<path d="M${40 + i * 20} 70v620" stroke="#d3e5d1" stroke-width="1"/>`).join('')}
  ${Array.from({ length: 32 }, (_, j) => `<path d="M30 ${80 + j * 20}h900" stroke="#d3e5d1" stroke-width="1"/>`).join('')}
  ${HATCH}`;
/** A folded net drawn on the mat: its faces sorted far to near; `tone(id)` → 'is-red' | 'is-live' | ''. */
export function netSvg(pts3, view, { tone = () => '', handles = [], labels = {} } = {}) {
  const ids = Object.keys(pts3).sort(
    (a, b) =>
      pts3[b].reduce((s, p) => s + view.depth(p), 0) / pts3[b].length -
      pts3[a].reduce((s, p) => s + view.depth(p), 0) / pts3[a].length,
  );
  let s = '';
  for (const id of ids) {
    const p3 = pts3[id];
    const n = cross(sub(p3[1], p3[0]), sub(p3[2], p3[0]));
    const up = Math.abs(n[1]) / (norm(n) || 1);
    const fill = tone(id) === 'is-red' ? '#f7c6cd' : up > 0.95 ? TINT.top : up > 0.5 ? TINT.front : TINT.side;
    s += `<g data-mq-face="${id}" class="mq-face ${tone(id)}">${poly(p3.map(view.pt), `fill="${fill}" stroke="${tone(id) === 'is-red' ? RED : BLUE}" stroke-width="2.5" stroke-linejoin="round" fill-opacity=".92"`)}</g>`;
    if (labels[id]) {
      const c = view.pt(centre(p3));
      s += text(c[0], c[1] + 6, labels[id], 'mq-face__t');
    }
  }
  for (const h of handles)
    s += `<g data-mq-handle="${h.id}" class="mq-grip ${h.on ? 'is-on' : ''}"><circle cx="${h.at[0]}" cy="${h.at[1]}" r="22"/><path d="M${h.at[0] - 8} ${h.at[1] + 4}l8 -9l8 9" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>`;
  return s;
}
/** M. Caron's sheet: the model's measures at 1/50. */
export function caronSheet(lines) {
  const h = 38 + lines.length * 24;
  return `<g><rect x="626" y="72" width="308" height="${h}" rx="10" class="mq-sheet"/>${text(780, 96, 'Mesures de la maquette (1/50)', 'mq-sheet__t')}${lines.map((l, i) => text(642, 122 + i * 24, l, 'mq-sheet__l', 'start')).join('')}</g>`;
}

// ── place 3: the poster ──
/** The poster: a white sheet with a light 1 cm grid (20 px a cm); the origin of a drawing at (ox, oy), y UP. */
const POSTER = { x: 40, y: 70, w: 880, h: 600, u: 20 };
export const posterDecor = () =>
  `<rect width="960" height="712" fill="#f3f0f8"/>
  <rect x="${POSTER.x - 8}" y="${POSTER.y - 8}" width="${POSTER.w + 16}" height="${POSTER.h + 16}" rx="10" fill="#d9d2e6"/>
  <rect x="${POSTER.x}" y="${POSTER.y}" width="${POSTER.w}" height="${POSTER.h}" fill="#fff"/>
  ${Array.from({ length: POSTER.w / POSTER.u + 1 }, (_, i) => `<path d="M${POSTER.x + i * POSTER.u} ${POSTER.y}v${POSTER.h}" stroke="#eef1f8" stroke-width="1"/>`).join('')}
  ${Array.from({ length: POSTER.h / POSTER.u + 1 }, (_, j) => `<path d="M${POSTER.x} ${POSTER.y + j * POSTER.u}h${POSTER.w}" stroke="#eef1f8" stroke-width="1"/>`).join('')}
  <rect x="30" y="684" width="900" height="16" rx="4" fill="#c9bfa8"/>
  <path d="M600 690l70 0l0 -50z" fill="#cde3f7" stroke="#6b8fb0" stroke-width="2"/>`;
/** A point of a drawing on the poster (cm, y up) → the screen. */
export const posterPt = (o, [x, y]) => [r1(o[0] + POSTER.u * x), r1(o[1] - POSTER.u * y)];
/** The drawn edges of a solid in cavalier: each edge solid or dashed (`dash[i]`), the faces filled pale. */
export function cavSvg(
  solid,
  o,
  { dash = [], drawn = null, faces = true, k = CAV.k, a = CAV.a, hit = false, tone = {} } = {},
) {
  const P = (p) => posterPt(o, cav(p, k, a));
  const hid = hiddenParts(solid, k, a);
  let s = '';
  if (faces)
    solid.F.forEach((f, i) => {
      if (!hid.faces[i])
        s += poly(
          f.map((v) => P(solid.V[v])),
          `fill="${TINT.top}" fill-opacity=".55" stroke="none"`,
        );
    });
  solid.edges.forEach((e, i) => {
    if (drawn && !drawn[i]) return;
    const d = dash[i];
    s += `<g ${hit ? `data-mq-edge="${i}"` : ''} class="mq-edge ${tone[i] ?? ''}">${hit ? line(P(solid.V[e.a]), P(solid.V[e.b]), 'class="mq-edge__hit"') : ''}${line(P(solid.V[e.a]), P(solid.V[e.b]), `stroke="${tone[i] === 'is-no' ? RED : BLUE}" stroke-width="3.5" stroke-linecap="round" ${d ? 'stroke-dasharray="9 8"' : ''}`)}</g>`;
  });
  return s;
}
