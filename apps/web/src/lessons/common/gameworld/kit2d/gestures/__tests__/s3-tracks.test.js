// KIT2D GESTURES S3 — tracks/: toValue(toPoint(v)) = v for every track; log10 ticks; stops rest and dead zone; the
// bench functions (§5.4 « Tracks », §10.1 tracks.test).
import { describe, expect, it } from 'vitest';
import { graph } from '../../graph';
import { circle as circleSupport, polyline } from '../geom/support';
import { profile } from '../geom/scale';
import { angle, axis, columns, diagonal, expSteps, lattice, line, log10, path, stops } from '../tracks';

const roundTrip = (t, values, arg) => {
  for (const v of values) expect(t.toValue(t.toPoint(v, arg), v, arg)).toEqual(v);
};

describe('tracks — toValue(toPoint(v)) = v', () => {
  it('line (step, values, backwards, bounds that follow the state)', () => {
    const t = line({ from: [100, 400], to: [700, 400], min: 0, max: 12, step: 0.1 });
    roundTrip(
      t,
      Array.from({ length: 121 }, (_, k) => Number((k / 10).toFixed(1))),
    );
    expect(t.toValue([100 + 0.3 * 50, 380])).toBe(0.3); // never 0.30000000000000004
    const back = line({ from: [80, 600], to: [880, 100], min: 4, max: -4, values: [-4, -2, -0.5, 0.5, 2, 4] });
    roundTrip(back, [-4, -2, -0.5, 0.5, 2, 4]);
    let cap = 5;
    const saw = line({ from: [0, 0], to: [600, 0], min: 0, max: 10, step: 1, hi: () => cap });
    expect(saw.toValue([600, 0])).toBe(5);
    cap = 8;
    expect(saw.toValue([600, 0])).toBe(8);
    expect(saw.next(8, 1)).toBe(8);
    expect(saw.tangent(3)).toEqual([1, 0]);
  });

  it('axis of a kit graph: the value is the graph’s own number', () => {
    const G = graph({ gx: 80, gy: 600, unit: 40, xMax: 20, yMax: 12, step: 1 });
    const x = axis(G, 'x', { min: 0, max: 20, step: 0.5 });
    roundTrip(
      x,
      Array.from({ length: 41 }, (_, k) => k / 2),
    );
    expect(x.toValue([G.px(7.3), 10])).toBe(7.5);
    const y = axis(G, 'y', { min: 0, max: 12, step: 1 });
    roundTrip(y, [0, 1, 6, 12]);
    expect(y.toValue([300, G.py(3.4)])).toBe(3);
  });

  it('path over any support', () => {
    const p = path(
      polyline([
        [0, 0],
        [300, 0],
        [300, 400],
      ]),
      { step: 25 },
    );
    roundTrip(
      p,
      Array.from({ length: 29 }, (_, k) => k * 25),
    );
    const pr = path(circleSupport([0, 0], 100), { step: 1, wrap: [0, 360] });
    roundTrip(pr, [0, 90, 180, 270, 359]);
  });

  it('angle: degrees from zero, counter-clockwise on screen, unwrapped; quarter turns exact', () => {
    const a = angle({ centre: [480, 356], zero: [680, 356], step: 15 });
    expect(a.toPoint(90)).toEqual([480, 156]);
    roundTrip(a, [-360, -90, -15, 0, 15, 45, 90, 180, 345, 720]);
    // continuous: from 170 past the left side, the value goes on (no −180 jump)
    expect(a.toValue([480 - 200, 356 + 10], 175)).toBe(180);
    expect(a.toValue([480 - 200, 356 + 60], 180)).toBe(195);
    // too near the centre: nothing read
    expect(a.toValue([490, 356], 45)).toBe(45);
    const wrapped = angle({ centre: [0, 0], zero: 0, radius: 50, unwrap: false, step: 30 });
    expect(wrapped.toValue([0, 50])).toBe(270); // y down: below the centre is 270
    roundTrip(wrapped, [0, 30, 300, 330]);
    const cw = angle({ centre: [0, 0], zero: 0, radius: 50, clockwise: true, step: 90 });
    expect(cw.toValue([0, 50], 0)).toBe(90);
  });

  it('diagonal: one mapping for x, y, mean, max and a vector', () => {
    for (const mode of ['x', 'y', 'mean', 'max', [3, 4]]) {
      const d = diagonal(mode, { origin: [100, 500], per: 20, dir: [1, -1], min: 0, max: 15, step: 0.5 });
      roundTrip(
        d,
        Array.from({ length: 31 }, (_, k) => k / 2),
      );
    }
    const mean = diagonal('mean', { origin: [0, 0], per: 10 });
    expect(mean.toValue([40, 20])).toBe(3);
    expect(diagonal('max', { origin: [0, 0], per: 10 }).toValue([40, 20])).toBe(4);
  });

  it('lattice: nodes, bounds, and a curve the point stays on', () => {
    const l = lattice({ origin: [100, 600], unit: [40, -40], step: 1, bounds: { x: [0, 10], y: [0, 8] } });
    roundTrip(l, [
      [0, 0],
      [3, 5],
      [10, 8],
    ]);
    expect(l.toValue([100 + 3.4 * 40, 600 - 5.6 * 40])).toEqual([3, 6]);
    expect(l.toValue([2000, -2000])).toEqual([10, 8]);
    expect(l.nodes()).toHaveLength(99);
    expect(l.next([3, 5], [1, 0], 2)).toEqual([5, 5]);
    const c = lattice({ origin: [0, 0], unit: [10, -10], step: 0.5, bounds: { x: [-4, 4] }, curve: (x) => 2 * x + 1 });
    expect(c.toValue([23, -999])).toEqual([2.5, 6]);
    roundTrip(c, [
      [-4, -7],
      [0.5, 2],
    ]);
    expect(c.next([0.5, 2], [1, 0])).toEqual([1, 3]);
    expect(c.nodes()).toHaveLength(17);
  });

  it('stops: the nearest within the dead zone; rest beyond it, or the value stays', () => {
    const s = stops(
      [
        { v: 10, at: [100, 100] },
        { v: 25, at: [160, 100] },
        { v: 60, at: [300, 100] },
      ],
      { dead: 40 },
    );
    roundTrip(s, [10, 25, 60]);
    expect(s.toValue([129, 100])).toBe(10);
    expect(s.toValue([131, 100])).toBe(25);
    expect(s.toValue([230, 100], 25)).toBe(25); // in the dead zone: it stays
    expect(s.next(25, 1)).toBe(60);
    expect(s.next(60, 1, 3)).toBe(60);
    expect(s.values()).toEqual([10, 25, 60]);
    const r = stops([{ v: 'low', at: [0, 0] }], { dead: 20, rest: { v: 'rest', at: [0, 100] } });
    expect(r.toValue([0, 60])).toBe('rest');
    expect(r.toPoint('rest')).toEqual([0, 100]);
  });

  it('log10: powers of ten written exactly; its ticks', () => {
    const t = log10({ from: [100, 300], to: [700, 300], e0: -3, e1: 3 });
    const powers = [1e-3, 1e-2, 1e-1, 1, 10, 100, 1000];
    roundTrip(t, powers);
    expect(t.toValue([210, 300])).toBe(0.01);
    expect(t.ticks().map((k) => k.v)).toEqual(powers);
    expect(t.ticks().every((k) => k.major)).toBe(true);
    expect(t.next(0.001, 1)).toBe(0.01);
    expect(t.exponentOf(1e-3)).toBe(-3);
    const half = expSteps(0.5);
    expect(half.list(1, 100)).toEqual([1, 10 ** 0.5, 10, 10 ** 1.5, 100]);
  });

  it('columns: a value per column, its zone, a bench drag per index', () => {
    const c = columns(
      [
        { x: 200, max: 6 },
        { x: 300, max: 4 },
      ],
      { unit: 50, floor: 600, halfWidth: 30 },
    );
    roundTrip(c, [0, 1, 6], 0);
    roundTrip(c, [0, 4], 1);
    expect(c.toValue([200, 600 - 9 * 50], 2, 0)).toBe(6);
    expect(c.toValue([300, 600 - 9 * 50], 2, 1)).toBe(4);
    expect(c.zone([215, 400])).toBe(0);
    expect(c.zone([272, 400])).toBe(1);
    expect(c.zone([250, 400])).toBe(false);
    expect(c.zone([200, 700])).toBe(false);
    const drag = c.drag('h');
    expect(drag([300, 600 - 2.4 * 50], { h: [3, 1] }, null, '1')).toEqual({ h: [3, 2] });
  });
});

describe('tracks — the same object for a bench', () => {
  it('drag(id) is a bench spec.drag; { step } re-snaps it inside the bounds', () => {
    const t = line({ from: [0, 0], to: [600, 0], min: 0, max: 60, step: 1 });
    expect(t.drag('n')([123, 40], { n: 4 })).toEqual({ n: 12 });
    expect(t.drag('n', { step: 5 })([123, 40], { n: 4 })).toEqual({ n: 10 });
    expect(t.drag('n', { step: 25 })([600, 0], { n: 4 })).toEqual({ n: 50 }); // 75 would pass 60
  });

  it('a profile scale is a track too (a sphere filled, in units of π)', () => {
    const s = profile({ kind: 'sphere', r: 3 }, { inPi: true });
    const p = path(
      polyline([
        [0, 600],
        [0, 0],
      ]),
      { scale: { toV: (t) => s.toV(t / 100), toT: (v) => s.toT(v) * 100 } },
    );
    // V(h) = h²(9 − h)/3 in units of π: h = 3 (half) → 18, h = 6 (full) → 36
    expect(p.toValue([0, 300])).toBe(18);
    expect(p.toValue([0, 0])).toBe(36);
  });
});
