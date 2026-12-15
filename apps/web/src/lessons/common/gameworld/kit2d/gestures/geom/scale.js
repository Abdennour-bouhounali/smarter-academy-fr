/**
 * KIT2D GESTURES — geom/scale.js: FROM A PLACE ON A SUPPORT (t) TO A VALUE (v), AND BACK (GESTURE_LIBRARY_DESIGN.md §5.4
 * « Scales »). PURE: no DOM, no clock, no chance.
 *
 *   Scale = { kind, toV(t), toT(v) }
 *
 *   linear({ at: [t0, v0], per })        v = v0 + (t − t0) / per — `per` is how much t one unit of value takes (40 scene
 *                                         units per cm: per = 40); a negative `per` counts the other way
 *   log10({ from: [t0, e0], per })       v = 10^(e0 + (t − t0) / per): one power of ten every `per` units of t; a whole
 *                                         exponent gives the exact power (1e-3, never 0.0010000000000000002), and toT of
 *                                         an exact power gives a whole exponent
 *   profile(solid, { inPi })             t = the height of liquid in a solid, v = its volume (closed forms):
 *                                         { kind: 'cylinder', r }   V = π r² h
 *                                         { kind: 'cone', r, h, apex: 'down' | 'up' }   (r: the radius of the base,
 *                                            h: its height; 'down' = a glass with its point at the bottom)
 *                                         { kind: 'sphere', r }     V = π h² (3r − h) / 3 (a cap of height h)
 *                                         or a function areaAtHeight(h) with { height } (Simpson, 256 slices, fixed)
 *                                         `inPi: true`: values in units of π (a sphere filled: 4/3 r³), exact for whole r
 *                                         and h; the inverse (volume → height) is closed where it can be (cylinder,
 *                                         cone down), else a bisection of 200 fixed steps (deterministic)
 *   piecewise([[t, v], …])               straight between knots (t strictly increasing, v monotone), held at the ends
 *   custom(toV, toT)                     any pair the world writes
 *
 * Choice (spec silent): `per` is in units of t per unit of value, because that is what a world measures on its drawing.
 */

import { tidy } from './vec';

/** A linear scale (both ways tidied: 0.7 × 40 is 28, never 28.000000000000004). */
export function linear({ at: [t0, v0] = [0, 0], per = 1 } = {}) {
  if (!per) throw new Error('linear: per ≠ 0');
  return { kind: 'linear', toV: (t) => tidy(v0 + (t - t0) / per), toT: (v) => tidy(t0 + (v - v0) * per) };
}

const pow10 = (e) => (Number.isInteger(e) ? Number(`1e${e}`) : 10 ** e);

/** A logarithmic scale: one power of ten every `per` units of t. */
export function log10({ from: [t0, e0] = [0, 0], per = 1 } = {}) {
  if (!per) throw new Error('log10: per ≠ 0');
  const exp = (t) => {
    const e = e0 + (t - t0) / per;
    const r = Math.round(e);
    return Math.abs(e - r) < 1e-12 ? r : e;
  };
  return {
    kind: 'log10',
    exponent: exp,
    toV: (t) => pow10(exp(t)),
    toT: (v) => {
      let e = Math.log10(v);
      const r = Math.round(e);
      if (Math.abs(e - r) < 1e-12) e = r;
      return t0 + (e - e0) * per;
    },
  };
}

/** The bisection of a monotone increasing g on [lo, hi]: g(x) = y. 200 fixed steps. */
function invert(g, y, lo, hi) {
  if (y <= g(lo)) return lo;
  if (y >= g(hi)) return hi;
  let [a, b] = [lo, hi];
  for (let k = 0; k < 200 && b - a > 0; k += 1) {
    const m = (a + b) / 2;
    if (m === a || m === b) break;
    if (g(m) < y) a = m;
    else b = m;
  }
  const x = Math.abs(g(a) - y) <= Math.abs(g(b) - y) ? a : b;
  // a height with a short writing that fits as well wins (sphere: 5, never 4.999999999999999)
  const c = Number(x.toPrecision(12));
  return c >= lo && c <= hi && Math.abs(g(c) - y) <= Math.abs(g(x) - y) ? c : x;
}

/** Height of liquid ↔ volume in a solid. */
export function profile(solid, opts = {}) {
  const k = opts.inPi ? 1 : Math.PI;
  if (typeof solid === 'function') return areaProfile(solid, opts);
  const { kind, r } = solid;
  if (kind === 'cylinder') {
    return { kind: 'profile', height: solid.h ?? Infinity, toV: (t) => k * r * r * t, toT: (v) => v / (k * r * r) };
  }
  if (kind === 'cone') {
    const H = solid.h;
    const full = (k * r * r * H) / 3;
    const down = (t) => (k * r * r * t * t * t) / (3 * H * H);
    if ((solid.apex ?? 'down') === 'down') {
      const cbrt = (x) => {
        const c = Math.cbrt(x);
        const n = Math.round(c);
        return n * n * n === x ? n : c;
      };
      return {
        kind: 'profile',
        height: H,
        toV: (t) => down(Math.max(0, Math.min(H, t))),
        toT: (v) => cbrt((3 * H * H * Math.max(0, Math.min(full, v))) / (k * r * r)),
      };
    }
    const up = (t) => full - down(H - Math.max(0, Math.min(H, t)));
    return { kind: 'profile', height: H, toV: up, toT: (v) => invert(up, v, 0, H) };
  }
  if (kind === 'sphere') {
    const cap = (t) => {
      const h = Math.max(0, Math.min(2 * r, t));
      return (k * h * h * (3 * r - h)) / 3;
    };
    return { kind: 'profile', height: 2 * r, toV: cap, toT: (v) => invert(cap, v, 0, 2 * r) };
  }
  throw new Error(`profile: solide inconnu (${kind})`);
}

/** A profile from areaAtHeight(h): the volume is its integral (Simpson, 256 slices from 0). */
function areaProfile(area, { height, inPi = false }) {
  if (!(height > 0)) throw new Error('profile: { height } attendu avec une fonction');
  const S = 256;
  const div = inPi ? Math.PI : 1;
  const vol = (t) => {
    const h = Math.max(0, Math.min(height, t));
    if (!h) return 0;
    const dx = h / S;
    let s = area(0) + area(h);
    for (let i = 1; i < S; i += 1) s += (i % 2 ? 4 : 2) * area(i * dx);
    return (s * dx) / 3 / div;
  };
  return { kind: 'profile', height, toV: vol, toT: (v) => invert(vol, v, 0, height) };
}

/** Straight between knots [[t, v], …], held at the ends. */
export function piecewise(knots) {
  if (knots.length < 2) throw new Error('piecewise: deux nœuds au moins');
  for (let i = 1; i < knots.length; i += 1) {
    if (!(knots[i][0] > knots[i - 1][0])) throw new Error('piecewise: t strictement croissant');
  }
  const ts = knots.map((k) => k[0]);
  const vs = knots.map((k) => k[1]);
  const up = vs[vs.length - 1] >= vs[0];
  const through = (xs, ys, x) => {
    const n = xs.length;
    const inc = xs[n - 1] >= xs[0];
    const before = (a, b) => (inc ? a <= b : a >= b);
    if (before(x, xs[0])) return ys[0];
    if (before(xs[n - 1], x)) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && !before(x, xs[i + 1])) i += 1;
    if (x === xs[i]) return ys[i];
    if (x === xs[i + 1]) return ys[i + 1];
    if (xs[i + 1] === xs[i]) return ys[i];
    return ys[i] + ((ys[i + 1] - ys[i]) * (x - xs[i])) / (xs[i + 1] - xs[i]);
  };
  return {
    kind: 'piecewise',
    increasing: up,
    toV: (t) => through(ts, vs, t),
    toT: (v) => through(vs, ts, v),
  };
}

/** Any pair the world writes. */
export function custom(toV, toT) {
  return { kind: 'custom', toV, toT };
}
