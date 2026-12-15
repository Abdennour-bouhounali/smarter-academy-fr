/**
 * KIT2D GESTURES — geom/snapset.js: WHERE A VALUE MAY STOP (GESTURE_LIBRARY_DESIGN.md §5.4 « Snap sets »). PURE: no DOM,
 * no clock, no chance.
 *
 *   SnapSet = { kind, snap(v), next(v, dir = ±1, mult = 1), list?(lo, hi) → values, exact?(v) → frac | null,
 *               catches?(v) → bool (a magnet: does it hold v) }
 *
 *   step(s, { origin = 0 })      origin + k·s, k a whole INDEX, written back with the step's decimals
 *                                (3 × 0.1 = 0.3, never 0.30000000000000004); also index(v), at(k)
 *   list(values)                 uneven stops, numbers or exact fractions { n, d } (−2, −1, −1/2, 1/2 …); the nearest
 *                                wins, a tie goes to the smaller
 *   ticks({ major, minor, origin })   snaps on the minor step; marks(lo, hi) → [{ v, major }]
 *   rationals({ dens, lo = 0, hi = 1 })  every k/n in [lo, hi] for n in `dens` (a number or a list), each value once,
 *                                exact(v) its reduced fraction (AM/AB = k/n)
 *   angles({ step, origin } | { list })  degrees: a step or a list (a dial's notches)
 *   lattice({ origin, unit, step, bounds })  a 2-D grid, on VALUES [a, b]: snap([a, b]), next([a, b], [dx, dy], mult),
 *                                toPoint(v) / fromPoint(p) to the scene (origin = the scene point of [0, 0], unit =
 *                                scene units per value on each axis, negative to count upwards), snapPoint(p) →
 *                                { v, p }, list() every node inside `bounds` { x: [lo, hi], y: [lo, hi] }
 *   magnet(targets, tol)         snaps to the nearest target within tol, else leaves v; NEVER JUDGES: its targets are
 *                                all the candidates, never the answer alone (§5.4). Targets are numbers, or points
 *                                [x, y] for a 2-D magnet
 *   compose(a, b, …)             the first set that catches v snaps it (compose(magnet, step)); next() stops at the
 *                                nearest stop of any of them
 *   none()                       v as it is; next moves by dir·mult
 *
 * Choices (spec silent): a tie between two stops goes to the larger for `step` (Math.round) and to the smaller for
 * `list`; `rationals({ dens: 8 })` means eighths only (their reduced forms included), `dens: [2, 3, 4]` several.
 */
import { decimals, fix, frac, fracOf } from './exact';
import { EPS, dist } from './vec';

const near = (x) => Math.abs(x - Math.round(x)) <= 1e-9;
/** Math.round, but a WRITTEN tie goes up too: 1.15 / 0.1 is 11.499999999999998, and 1,15 is a tie. */
const roundUp = (x) => {
  const f = Math.floor(x);
  return Math.abs(x - f - 0.5) <= 1e-9 ? f + 1 : Math.round(x);
};

/** origin + k·step. */
export function step(s, { origin = 0 } = {}) {
  if (!(s > 0)) throw new Error('step: un pas > 0');
  const d = Math.max(decimals(s), decimals(origin));
  const at = (k) => fix(origin + k * s, d) + 0;
  const index = (v) => (v - origin) / s;
  return {
    kind: 'step',
    step: s,
    origin,
    at,
    index,
    snap: (v) => at(roundUp(index(v))),
    next(v, dir = 1, mult = 1) {
      const x = index(v);
      const sg = Math.sign(dir) || 1;
      if (near(x)) return at(Math.round(x) + sg * mult);
      return at((sg > 0 ? Math.ceil(x) : Math.floor(x)) + sg * (mult - 1));
    },
    list(lo, hi) {
      const k0 = Math.ceil(index(lo) - 1e-9);
      const k1 = Math.floor(index(hi) + 1e-9);
      const out = [];
      for (let k = k0; k <= k1 && out.length < 10000; k += 1) out.push(at(k));
      return out;
    },
    exact(v) {
      try {
        return fracOf(v);
      } catch {
        return null;
      }
    },
  };
}

/** Uneven stops: numbers or exact fractions. */
export function list(values) {
  const items = values
    .map((x) => (typeof x === 'number' ? { v: x, f: null } : { v: x.n / x.d, f: frac(x.n, x.d) }))
    .sort((a, b) => a.v - b.v)
    .filter((x, i, all) => i === 0 || Math.abs(x.v - all[i - 1].v) > EPS);
  if (!items.length) throw new Error('list: une valeur au moins');
  const vs = items.map((x) => x.v);
  const nearest = (v) => {
    let bi = 0;
    for (let i = 1; i < vs.length; i += 1) if (Math.abs(vs[i] - v) < Math.abs(vs[bi] - v)) bi = i;
    return bi;
  };
  return {
    kind: 'list',
    values: vs,
    snap: (v) => vs[nearest(v)],
    next(v, dir = 1, mult = 1) {
      const sg = Math.sign(dir) || 1;
      const on = vs.findIndex((x) => Math.abs(x - v) <= EPS);
      let i;
      if (on >= 0) i = on + sg * mult;
      else {
        const above = vs.findIndex((x) => x > v);
        const first = sg > 0 ? (above < 0 ? vs.length : above) : (above < 0 ? vs.length : above) - 1;
        i = first + sg * (mult - 1);
      }
      const r = vs[Math.max(0, Math.min(vs.length - 1, i))];
      return on < 0 && sg * (r - v) <= 0 ? v : r; // no stop beyond v that way: v stays
    },
    list: (lo, hi) => vs.filter((x) => x >= lo - EPS && x <= hi + EPS),
    exact(v) {
      const i = vs.findIndex((x) => Math.abs(x - v) <= EPS);
      if (i < 0) return null;
      if (items[i].f) return items[i].f;
      try {
        return fracOf(vs[i]);
      } catch {
        return null;
      }
    },
  };
}

/** A minor step, with major marks. */
export function ticks({ major, minor = major, origin = 0 } = {}) {
  const base = step(minor, { origin });
  const isMajor = (v) => near((v - origin) / major);
  return {
    ...base,
    kind: 'ticks',
    major,
    minor,
    isMajor,
    marks: (lo, hi) => base.list(lo, hi).map((v) => ({ v, major: isMajor(v) })),
  };
}

/** Every k/n in [lo, hi] for n in `dens`. */
export function rationals({ dens, lo = 0, hi = 1 } = {}) {
  const ns = Array.isArray(dens) ? dens : [dens];
  const fs = [];
  for (const n of ns) {
    if (!(Number.isInteger(n) && n > 0)) throw new Error('rationals: dénominateurs entiers > 0');
    for (let k = Math.ceil(lo * n - 1e-9); k <= Math.floor(hi * n + 1e-9); k += 1) fs.push(frac(k, n));
  }
  return { ...list(fs), kind: 'rationals' };
}

/** Degrees: a step or a list. */
export function angles({ step: s, origin = 0, list: l } = {}) {
  const base = l ? list(l) : step(s, { origin });
  return { ...base, kind: 'angles' };
}

/** A 2-D grid on values [a, b], mapped to the scene by origin and unit. */
export function lattice({ origin = [0, 0], unit = [1, 1], step: st = 1, bounds } = {}) {
  const [sx, sy] = Array.isArray(st) ? st : [st, st];
  const ax = step(sx);
  const ay = step(sy);
  const inside = (v, axis, i) => {
    const b = bounds?.[i === 0 ? 'x' : 'y'];
    if (!b) return v;
    let s = axis.snap(Math.max(b[0], Math.min(b[1], v)));
    if (s > b[1] + EPS) s = axis.next(s, -1);
    if (s < b[0] - EPS) s = axis.next(s, 1);
    return s;
  };
  const snap = ([a, b]) => [inside(ax.snap(a), ax, 0), inside(ay.snap(b), ay, 1)];
  const toPoint = ([a, b]) => [origin[0] + a * unit[0], origin[1] + b * unit[1]];
  const fromPoint = (p) => [(p[0] - origin[0]) / unit[0], (p[1] - origin[1]) / unit[1]];
  return {
    kind: 'lattice',
    snap,
    toPoint,
    fromPoint,
    snapPoint(p) {
      const v = snap(fromPoint(p));
      return { v, p: toPoint(v) };
    },
    next([a, b], [dx, dy] = [1, 0], mult = 1) {
      const na = dx ? ax.next(a, dx, mult) : a;
      const nb = dy ? ay.next(b, dy, mult) : b;
      return snap([na, nb]);
    },
    list() {
      if (!bounds?.x || !bounds?.y) throw new Error('lattice: list() demande bounds');
      const out = [];
      for (const b of ay.list(bounds.y[0], bounds.y[1]))
        for (const a of ax.list(bounds.x[0], bounds.x[1])) out.push([a, b]);
      return out;
    },
  };
}

/** Snaps to the nearest of ALL the candidates within tol; never judges. */
export function magnet(targets, tol) {
  if (!(tol >= 0)) throw new Error('magnet: une tolérance ≥ 0');
  const two = targets.length > 0 && Array.isArray(targets[0]);
  const ts = two ? targets : [...targets].sort((a, b) => a - b);
  const gap = two ? dist : (a, b) => Math.abs(a - b);
  const nearest = (v) => {
    let best = null;
    let bd = Infinity;
    for (const t of ts) {
      const d = gap(t, v);
      if (d < bd) [best, bd] = [t, d];
    }
    return bd <= tol + EPS ? best : null;
  };
  return {
    kind: 'magnet',
    targets: ts,
    tolerance: tol,
    catches: (v) => nearest(v) !== null,
    snap: (v) => nearest(v) ?? v,
    next(v, dir = 1, mult = 1) {
      if (two) return v;
      const sg = Math.sign(dir) || 1;
      const beyond = sg > 0 ? ts.filter((t) => t > v + EPS) : ts.filter((t) => t < v - EPS).reverse();
      return beyond.length ? beyond[Math.min(beyond.length, mult) - 1] : v;
    },
    list: (lo, hi) => (two ? ts : ts.filter((t) => t >= lo - EPS && t <= hi + EPS)),
  };
}

/** The first set that catches v snaps it; next() stops at the nearest stop of any. */
export function compose(...sets) {
  const one = (v, sg) => {
    let best = v;
    for (const s of sets) {
      const n = s.next(v, sg, 1);
      if (sg * (n - v) > EPS && (best === v || sg * (n - best) < 0)) best = n;
    }
    return best;
  };
  return {
    kind: 'compose',
    sets,
    catches: (v) => sets.some((s) => !s.catches || s.catches(v)),
    snap(v) {
      for (const s of sets) if (!s.catches || s.catches(v)) return s.snap(v);
      return v;
    },
    next(v, dir = 1, mult = 1) {
      const sg = Math.sign(dir) || 1;
      let x = v;
      for (let i = 0; i < mult; i += 1) x = one(x, sg);
      return x;
    },
    list(lo, hi) {
      const all = sets.flatMap((s) => (s.list ? s.list(lo, hi) : [])).sort((a, b) => a - b);
      return all.filter((x, i) => i === 0 || Math.abs(x - all[i - 1]) > EPS);
    },
    exact(v) {
      for (const s of sets) {
        const f = s.exact?.(v);
        if (f) return f;
      }
      return null;
    },
  };
}

/** No snapping. */
export function none() {
  return { kind: 'none', snap: (v) => v, next: (v, dir = 1, mult = 1) => v + (Math.sign(dir) || 1) * mult };
}
