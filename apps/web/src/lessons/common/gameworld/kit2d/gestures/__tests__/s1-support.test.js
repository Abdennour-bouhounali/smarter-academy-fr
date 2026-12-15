// KIT2D GESTURES S1 — geom/support.js: projection exact on straight supports, degrees that count turns on a circle,
// arc ends, polyline and bezier walked by distance (GESTURE_LIBRARY_DESIGN.md §10.1 « geom.test.js »).
import { describe, expect, it } from 'vitest';
import { arc, axis, bezier, circle, curve, line, path, polyline, ray, segment } from '../geom/support';
import { dist } from '../geom/vec';

describe('support — straight', () => {
  it('segment: t is the distance from a, ends are THE end points', () => {
    const a = [100, 200];
    const b = [400, 600];
    const s = segment(a, b);
    expect(s.length).toBe(500);
    expect(s.project([250, 400])).toEqual({ t: 250, p: [250, 400], d: 0 });
    expect(s.project([0, 0]).p).toBe(a);
    expect(s.project([1000, 1000]).p).toBe(b);
    expect(s.project([1000, 1000]).t).toBe(500);
    expect(s.point(500)).toBe(b);
    expect(s.point(-3)).toBe(a);
    // a point 8 units off the middle, at a right angle
    expect(s.project([250 + 8 * 0.8, 400 - 8 * 0.6]).d).toBeCloseTo(8, 12);
    expect(s.tangent(0)).toEqual([0.6, 0.8]);
    expect(s.sign(100, 250)).toBe(-1);
  });
  it('segment: a projection within EPS of an end is the end', () => {
    const s = segment([0, 0], [10, 0]);
    expect(s.project([10 - 1e-12, 3]).t).toBe(10);
    expect(s.project([1e-12, 3]).t).toBe(0);
  });
  it('ray: t ≥ 0, and with through: true it crosses its origin with a sign', () => {
    const r = ray([0, 0], [0, 10]);
    expect(r.project([3, -20])).toEqual({ t: 0, p: [0, 0], d: Math.hypot(3, 20) });
    expect(r.project([3, 50]).t).toBe(50);
    const rt = ray([0, 0], [0, 10], { through: true });
    expect(rt.project([3, -20]).t).toBe(-20);
    expect(rt.sign(rt.project([3, -20]).t)).toBe(-1);
    expect(rt.sign(rt.project([3, 20]).t)).toBe(1);
    expect(rt.length).toBe(Infinity);
  });
  it('line: signed, unbounded', () => {
    const l = line([0, 0], [3, 4]);
    expect(l.project([-6, -8]).t).toBe(-10);
    expect(l.project([6, 8]).p).toEqual([6, 8]);
  });
  it('axis: t counts unit vectors (a graph axis reads its own number)', () => {
    const ax = axis([60, 650], [40, 0], { min: -2, max: 10 });
    expect(ax.project([60 + 3 * 40, 600]).t).toBe(3);
    expect(ax.project([0, 650]).t).toBe(-1.5);
    expect(ax.project([-1000, 650]).t).toBe(-2);
    expect(ax.point(5)).toEqual([260, 650]);
    expect(ax.length).toBe(480);
    const vy = axis([60, 650], [0, -40]);
    expect(vy.project([60, 650 - 2.5 * 40]).t).toBe(2.5);
  });
});

describe('support — circle and arc (degrees, counter-clockwise on screen)', () => {
  it('circle: exact quarter points, d = 0 on the circle', () => {
    const c = circle([480, 356], 100);
    expect(c.point(0)).toEqual([580, 356]);
    expect(c.point(90)).toEqual([480, 256]);
    expect(c.point(180)).toEqual([380, 356]);
    expect(c.point(270)).toEqual([480, 456]);
    expect(c.project([480, 200])).toEqual({ t: 90, p: [480, 256], d: 56 });
    expect(c.project([580, 356]).d).toBe(0);
    expect(c.tangent(0)).toEqual([0, -1]);
    expect(c.closed).toBe(true);
  });
  it('circle: unwrapped against the last t, it counts turns', () => {
    const c = circle([0, 0], 50);
    let t = 0;
    for (let k = 1; k <= 72; k += 1) t = c.project(c.point(k * 10), t).t;
    expect(t).toBeCloseTo(720, 9);
    expect(c.project([0, 50], 0).t).toBe(-90);
    expect(c.project([0, 50], 200).t).toBe(270);
  });
  it('circle yDown: false counts in the frame of the numbers', () => {
    const c = circle([0, 0], 10, { yDown: false });
    expect(c.point(90)).toEqual([0, 10]);
    expect(c.project([0, 10]).t).toBe(90);
  });
  it('arc: inside it is the angle, beyond it lands on the nearer end along the circle', () => {
    const a = arc([0, 0], 100, 0, 90);
    expect(a.project([100, -100]).t).toBe(45);
    expect(a.project([100, 10]).t).toBe(0); // just below 0° (screen): the 0° end
    expect(a.project([-100, -10]).t).toBe(90); // just past 180°... nearer 90°
    expect(a.project([-100, 30]).t).toBe(90); // 196.7°: 106.7 from 90, 163.3 from 0
    expect(a.project([0, 100]).t).toBe(0); // 270° = −90°: 90 from 0, 180 from 90
    expect(a.point(90)).toEqual([0, -100]);
    expect(a.length).toBeCloseTo(50 * Math.PI, 12);
    const wide = arc([0, 0], 10, -45, 225);
    expect(wide.project([0, 10]).t).toBe(-45); // 270°: 45 from 225 and 45 from −45, a tie goes to the low end
  });
});

describe('support — walked by distance', () => {
  it('polyline: t is the distance along it, vertices exact', () => {
    const P = polyline([
      [0, 0],
      [100, 0],
      [100, 50],
    ]);
    expect(P.length).toBe(150);
    expect(P.project([50, -20])).toEqual({ t: 50, p: [50, 0], d: 20 });
    expect(P.project([130, 30]).t).toBe(130);
    expect(P.point(100)).toEqual([100, 0]);
    expect(P.point(125)).toEqual([100, 25]);
    expect(P.tangent(120)).toEqual([0, 1]);
    expect(P.project([200, 200]).p).toEqual([100, 50]);
  });
  it('closed polyline wraps', () => {
    const P = polyline(
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10],
      ],
      { closed: true },
    );
    expect(P.length).toBe(40);
    expect(P.point(45)).toEqual([5, 0]);
    expect(P.project([-3, 5]).t).toBe(35);
  });
  it('bezier: ends exact, t monotone along the curve, round trip point ↔ project', () => {
    const B = bezier([
      [0, 0],
      [100, 300],
      [300, -100],
      [400, 200],
    ]);
    expect(B.point(0)).toEqual([0, 0]);
    expect(B.point(B.length)).toEqual([400, 200]);
    let last = -1;
    for (let k = 0; k <= 50; k += 1) {
      const { t, d } = B.project(B.point((B.length * k) / 50));
      expect(t).toBeGreaterThan(last - 1e-9);
      expect(d).toBeLessThan(1e-6);
      last = t;
    }
    expect(last).toBeCloseTo(B.length, 6);
  });
  it('bezier length: a straight cubic is its chord', () => {
    const B = bezier([
      [0, 0],
      [10, 0],
      [20, 0],
      [30, 0],
    ]);
    expect(B.length).toBeCloseTo(30, 9);
    expect(B.project([15, 7]).t).toBeCloseTo(15, 6);
    const Q = bezier([
      [0, 0],
      [50, 100],
      [100, 0],
    ]);
    expect(Q.point(Q.length / 2)[0]).toBeCloseTo(50, 6);
  });
  it('curve: the graph of f, t = x', () => {
    const C = curve((x) => (x * x) / 100, { from: -100, to: 100 });
    const o = C.project([30, 9 - 5]);
    expect(dist(o.p, [o.t, (o.t * o.t) / 100])).toBe(0);
    expect(o.t).toBeGreaterThan(25);
    expect(o.t).toBeLessThan(35);
    expect(C.project([20, 4]).t).toBeCloseTo(20, 6);
    expect(C.project([500, 0]).t).toBe(100);
    expect(C.tangent(0)[1]).toBeCloseTo(0, 6);
  });
  it('path: any parametric line, t = its parameter; the same answer every time', () => {
    const P = path((s) => [100 * s, 50 * Math.sin(Math.PI * s)], { from: 0, to: 1 });
    const a = P.project([50, 60]);
    expect(a.t).toBeCloseTo(0.5, 6);
    expect(P.project([50, 60])).toEqual(a);
  });
});
