/**
 * « Développer et factoriser » as a 3D WORLD — three sketches on one page (`../developper-et-factoriser-3d.html`),
 * drawn with the real engine through the stage of `../roots-world-3d/common.js`. A sketch only: no runtime, no forge.
 * Built into the page by `build.mjs`.
 */
import { THREE, stage, clear, box, bar, label, std, glow, makeTree, seeded } from '../roots-world-3d/common';
import { makeIsland } from '../../../../apps/web/src/lessons/common/gameworld/engine/builders';

const S = stage({ target: [3, 1, 3], dist: 22, az: 0.7, el: 0.6 });
const PLUS = { sq: 0x3b6fd4, strip: 0x19a38a, unit: 0xf2b84b };
const MINUS = 0xe0524f;
const st = { scene: 'A', x: 3, a: 3, b: 2, flipped: false, squares: false, moved: false, bridges: 4 };
let mover = null; // scene B: the piece that slides
let k = 0; // 0 → 1, how far it has moved

const $ = (id) => document.getElementById(id);
const sgn = (n) => (n < 0 ? '−' : '+');
const term = (c, s, first) => {
  if (c === 0) return '';
  const n = Math.abs(c);
  const body = s === '' ? String(n) : (n === 1 ? '' : n) + s;
  return first ? (c < 0 ? '−' : '') + body : ` ${sgn(c)} ${body}`;
};
const poly = (c2, c1, c0) => {
  let out = '';
  [
    [c2, 'x²'],
    [c1, 'x'],
    [c0, ''],
  ].forEach(([c, s]) => (out += term(c, s, out === '')));
  return out || '0';
};
const side = (n) => (n === 0 ? 'x' : `x ${sgn(n)} ${Math.abs(n)}`);

function slab(w, d, sign, kind, cx, cz) {
  const neg = sign < 0 !== st.flipped;
  return box(w - 0.1, 0.26, d - 0.1, std(neg ? MINUS : PLUS[kind]), cx, 0.13, cz);
}
const tag = (text, x, y, z, h = 0.8, bg) => {
  const t = label(text, h, bg);
  t.position.set(x, y, z);
  return t;
};
function trees(w, spots, seed = 5) {
  const rand = seeded(seed);
  spots.forEach(([x, z]) => {
    const t = makeTree('meadow', rand, 1.3);
    t.position.set(x, 0, z);
    w.add(t);
  });
}

/** A — the tiler's site: the terrace (x + a)(x + b) laid in slabs; red = a slab to take off. */
function sceneA() {
  const { x, a, b } = st;
  const w = S.world;
  const A = Math.abs(a);
  const B = Math.abs(b);
  const W = x + A;
  const D = x + B;
  w.add(box(W + 9, 1, D + 8, std(0xd9a066), W / 2, -0.5, D / 2));
  w.add(box(W + 0.5, 0.12, D + 0.5, std(0x8a6a44), W / 2, 0.02, D / 2));
  w.add(slab(x, x, 1, 'sq', x / 2, x / 2));
  for (let i = 0; i < A; i++) w.add(slab(1, x, Math.sign(a), 'strip', x + i + 0.5, x / 2));
  for (let j = 0; j < B; j++) w.add(slab(x, 1, Math.sign(b), 'strip', x / 2, x + j + 0.5));
  for (let i = 0; i < A; i++)
    for (let j = 0; j < B; j++) w.add(slab(1, 1, Math.sign(a * b), 'unit', x + i + 0.5, x + j + 0.5));
  // the spare piles, trees
  for (let n = 0; n < 5; n++) w.add(box(1.6, 0.24, 1.6, std(PLUS.sq), -3, 0.13 + n * 0.26, 1.2));
  for (let n = 0; n < 4; n++) w.add(box(0.9, 0.24, 2, std(PLUS.strip), -3, 0.13 + n * 0.26, 3.6));
  trees(w, [
    [-3.5, D + 2.5],
    [W + 3, -2],
    [W + 3.4, D - 1.5],
  ]);
  w.add(tag('x', x / 2, 1, -0.9), tag('x', -0.9, 1, x / 2));
  if (A) w.add(tag(`${sgn(a)} ${A}`, x + A / 2, 1, -0.9, 0.8, a < 0 ? '#b3261e' : '#0f2147'));
  if (B) w.add(tag(`${sgn(b)} ${B}`, -0.9, 1, x + B / 2, 0.8, b < 0 ? '#b3261e' : '#0f2147'));
  S.robot.root.position.set(W + 1.6, 0, D + 1.2);
  S.robot.root.rotation.y = -Math.PI * 0.75;
  S.view.target.set(W / 2, 0.6, D / 2);
  S.view.dist = 8 + (W + D) * 0.95;
  const p = poly(1, a + b, a * b);
  return st.flipped ? `−(${p}) = ${poly(-1, -(a + b), -a * b)}` : `(${side(a)})(${side(b)}) = ${p}`;
}

/** B — the land: four plots behind hedges, or the square lawn with its pond (a² − b²). */
function sceneB() {
  const { x } = st;
  const w = S.world;
  const patch = (ww, dd, col, cx, cz) => box(ww - 0.06, 0.2, dd - 0.06, std(col), cx, 0.1, cz);
  const hedge = (p, q) => bar([p[0], 0.45, p[1]], [q[0], 0.45, q[1]], 0.22, std(0x1f6b3a));
  if (st.squares) {
    const A = x + 2; // the lawn's side
    const p = Math.min(A - 1, Math.max(1, Math.abs(st.a) || 1)); // the pond's side
    w.add(box(2 * A + 6, 1, A + 7, std(0x9ccc7a), A, -0.5, A / 2));
    w.add(patch(A, A - p, 0x3aa56b, A / 2, (A - p) / 2));
    mover = patch(A - p, p, 0x57b97f, (A - p) / 2, A - p / 2);
    mover.userData = { A, p };
    w.add(mover);
    w.add(box(p - 0.1, 0.12, p - 0.1, glow(0x4aa8e8, 0.5), A - p / 2, 0.08, A - p / 2));
    w.add(tag(`étang ${p} × ${p}`, A - p / 2, 1.1, A - p / 2, 0.7, '#1c5fa8'));
    w.add(tag(`a = ${A}`, A / 2, 1, -0.9), tag(`a − b = ${A - p}`, -1.6, 1, (A - p) / 2));
    trees(w, [
      [-3, A + 2],
      [2 * A + 2, -2],
    ]);
    S.robot.root.position.set(A / 2, 0, A + 1.4);
    S.robot.root.rotation.y = Math.PI;
    S.view.target.set(A * 0.75, 0.5, A / 2);
    S.view.dist = 9 + A * 1.7;
    return `${A}² − ${p}² = (${A} + ${p})(${A} − ${p}) = ${A + p} × ${A - p} = ${A * A - p * p}`;
  }
  mover = null;
  if (st.a < 0 || st.b < 0) {
    w.add(box(16, 1, 14, std(0x9ccc7a), 4, -0.5, 4));
    w.add(tag('un terrain n’a pas de côté négatif', 4, 2.4, 4, 1, '#b3261e'));
    S.robot.root.position.set(4, 0, 6);
    S.robot.root.rotation.y = 0;
    S.view.target.set(4, 1, 4);
    S.view.dist = 22;
    return `(${side(st.a)})(${side(st.b)}) : ce terrain ne peut pas le montrer`;
  }
  const { a, b } = st;
  const W = x + a;
  const D = x + b;
  w.add(box(W + 9, 1, D + 8, std(0x9ccc7a), W / 2, -0.5, D / 2));
  w.add(patch(x, x, 0x3aa56b, x / 2, x / 2));
  if (a) w.add(patch(a, x, 0x57b97f, x + a / 2, x / 2));
  if (b) w.add(patch(x, b, 0x57b97f, x / 2, x + b / 2));
  if (a && b) w.add(patch(a, b, 0xf2b84b, x + a / 2, x + b / 2));
  w.add(hedge([0, 0], [W, 0]), hedge([0, D], [W, D]), hedge([0, 0], [0, D]), hedge([W, 0], [W, D]));
  if (a) w.add(hedge([x, 0], [x, D]));
  if (b) w.add(hedge([0, x], [W, x]));
  w.add(tag('x²', x / 2, 1.3, x / 2));
  if (a) w.add(tag(`${a}x`, x + a / 2, 1.3, x / 2, 0.7));
  if (b) w.add(tag(`${b}x`, x / 2, 1.3, x + b / 2, 0.7));
  if (a && b) w.add(tag(String(a * b), x + a / 2, 1.3, x + b / 2, 0.7, '#8a5a00'));
  trees(w, [
    [-3, D + 2],
    [W + 3, -2],
    [W + 3, D + 2],
  ]);
  S.robot.root.position.set(-1.6, 0, D / 2);
  S.robot.root.rotation.y = Math.PI / 2;
  S.view.target.set(W / 2, 0.6, D / 2);
  S.view.dist = 8 + (W + D) * 0.95;
  return `(${side(a)})(${side(b)}) = ${poly(1, a + b, a * b)}`;
}

/** C — the isles of terms: one bridge per pair of terms, each bridge carries the crate of their product. */
function sceneC() {
  const { a, b } = st;
  const w = S.world;
  const sea = new THREE.Mesh(new THREE.CircleGeometry(60, 48), std(0x3f8fd0, { transparent: true, opacity: 0.85 }));
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -1.2;
  w.add(sea);
  const left = [
    { t: 'x', c: 1, v: true, p: [-7, -3.5] },
    { t: `${sgn(a)} ${Math.abs(a)}`, c: a, v: false, p: [-7, 3.5] },
  ];
  const right = [
    { t: 'x', c: 1, v: true, p: [7, -3.5] },
    { t: `${sgn(b)} ${Math.abs(b)}`, c: b, v: false, p: [7, 3.5] },
  ];
  [...left, ...right].forEach((o, i) => {
    const isle = makeIsland(2.3, 'meadow', 11 + i);
    isle.position.set(o.p[0], 0, o.p[1]);
    w.add(isle, tag(o.t, o.p[0], 2.3, o.p[1], 1.1, o.c < 0 ? '#b3261e' : '#0f2147'));
  });
  let n = 0;
  const got = [];
  left.forEach((l) =>
    right.forEach((r) => {
      if (n++ >= st.bridges) return;
      const c = l.c * r.c;
      const what = l.v && r.v ? 'x²' : l.v || r.v ? 'x' : '';
      w.add(bar([l.p[0] + 2, 0.15, l.p[1]], [r.p[0] - 2, 0.15, r.p[1]], 0.3, std(0xb88a3e)));
      const cross = l.p[1] !== r.p[1];
      const mx = cross ? (l.p[1] < r.p[1] ? -2.4 : 2.4) : 0;
      const mz = cross ? (l.p[1] < r.p[1] ? -1.2 : 1.2) : l.p[1];
      const col = c < 0 ? MINUS : what === 'x²' ? PLUS.sq : what ? PLUS.strip : PLUS.unit;
      w.add(box(1.1, 1.1, 1.1, std(col), mx, 1, mz));
      w.add(tag(term(c, what, true) || '0', mx, 2.4, mz, 0.8, c < 0 ? '#b3261e' : '#0f2147'));
      got.push([c, what]);
    }),
  );
  S.robot.root.position.set(-7, 0.35, -3.5);
  S.robot.root.rotation.y = Math.PI / 2;
  S.view.target.set(0, 0.8, 0);
  S.view.dist = 25;
  const sum = (s) => got.filter((g) => g[1] === s).reduce((t, g) => t + g[0], 0);
  const missing = 4 - st.bridges;
  const right_ = st.bridges ? poly(sum('x²'), sum('x'), sum('')) : '…';
  return `(${side(a)})(${side(b)}) = ${right_}${missing ? `   (il manque ${missing} pont${missing > 1 ? 's' : ''})` : ''}`;
}

const NOTES = {
  A: '<b>Le chantier des dalles.</b> Zéro pose les dalles d’une terrasse de côtés x + a et x + b. Rouge = une dalle à retirer. « Retourner le lot » donne l’opposé. <i>What 3D adds:</i> the look of a site and Zéro walking on it. <i>What it does not add:</i> the slabs are flat; seen from above this is exactly the 2D board.',
  B: '<b>Le terrain.</b> Quatre parcelles derrière des haies, ou la pelouse carrée et son étang (a² − b²) : la bande se déplace pour faire un rectangle. <i>What 3D adds:</i> a pleasant garden. <i>Where it breaks:</i> give a or b a negative value — the land cannot show it.',
  C: '<b>Les îles des termes.</b> Un pont par paire de termes ; chaque pont porte la caisse de leur produit. Il manque un pont, il manque un terme. <i>What 3D adds:</i> the look of the archipelago he already knows, and a walk between isles. <i>Cost:</i> the walking takes time and shows no more than the arcs do.',
};

function build() {
  clear(S.world);
  k = 0;
  const line = st.scene === 'A' ? sceneA() : st.scene === 'B' ? sceneB() : sceneC();
  $('line').textContent = line;
  $('note').innerHTML = NOTES[st.scene];
  document.querySelectorAll('[data-scene]').forEach((b) => b.classList.toggle('on', b.dataset.scene === st.scene));
  document.querySelectorAll('[data-only]').forEach((e) => (e.hidden = !e.dataset.only.includes(st.scene)));
  $('xv').textContent = st.x;
  $('av').textContent = (st.a < 0 ? '−' : '') + Math.abs(st.a);
  $('bv').textContent = (st.b < 0 ? '−' : '') + Math.abs(st.b);
  $('nv').textContent = st.bridges;
}

S.frame((dt) => {
  if (!mover || !st.squares) return;
  k = Math.min(1, Math.max(0, k + (st.moved ? dt : -dt) * 0.8));
  const e = k * k * (3 - 2 * k);
  const { A, p } = mover.userData;
  // from the strip beside the pond to the end of the lawn, turned a quarter: the whole becomes (a + b) by (a − b)
  const from = [(A - p) / 2, A - p / 2];
  const to = [A + p / 2, (A - p) / 2];
  mover.position.set(
    from[0] + (to[0] - from[0]) * e,
    0.1 + Math.sin(e * Math.PI) * 1.2,
    from[1] + (to[1] - from[1]) * e,
  );
  mover.rotation.y = (e * Math.PI) / 2;
});

document.querySelectorAll('[data-scene]').forEach((b) => (b.onclick = () => ((st.scene = b.dataset.scene), build())));
const bind = (id, fn) => ($(id).onclick = () => (fn(), build()));
bind('xm', () => (st.x = Math.max(2, st.x - 1)));
bind('xp', () => (st.x = Math.min(5, st.x + 1)));
bind('am', () => (st.a = Math.max(-3, st.a - 1)));
bind('ap', () => (st.a = Math.min(4, st.a + 1)));
bind('bm', () => (st.b = Math.max(-3, st.b - 1)));
bind('bp', () => (st.b = Math.min(4, st.b + 1)));
bind('nm', () => (st.bridges = Math.max(0, st.bridges - 1)));
bind('np', () => (st.bridges = Math.min(4, st.bridges + 1)));
bind('flip', () => (st.flipped = !st.flipped));
bind('sq', () => ((st.squares = !st.squares), (st.moved = false)));
$('move').onclick = () => (st.moved = !st.moved);
$('zin').onclick = () => S.zoom(0.85);
$('zout').onclick = () => S.zoom(1.18);
build();
