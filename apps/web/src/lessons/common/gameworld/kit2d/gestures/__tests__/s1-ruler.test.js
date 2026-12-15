// KIT2D GESTURES S1 — geom/ruler.js: one formula for a place and a bench (§5.4 « ruler »; §10.1 toValue(toPoint(v)) = v).
import { describe, expect, it } from 'vitest';
import { ruler } from '../geom/ruler';
import { linear, log10 } from '../geom/scale';
import { list, rationals, step, ticks } from '../geom/snapset';
import { arc, bezier, circle, polyline, segment } from '../geom/support';

describe('ruler — straight', () => {
  const r = ruler({
    support: segment([100, 500], [700, 500]),
    scale: linear({ at: [0, 0], per: 60 }),
    snap: step(0.5),
  });
  it('bounds default to the support ends; clamp then snap', () => {
    expect(r.min()).toBe(0);
    expect(r.max()).toBe(10);
    expect(r.value([100 + 3.2 * 60, 470])).toBe(3);
    expect(r.value([100 + 3.3 * 60, 470])).toBe(3.5);
    expect(r.value([-500, 500])).toBe(0);
    expect(r.value([9000, 500])).toBe(10);
    expect(r.point(2.5)).toEqual([250, 500]);
  });
  it('value(point(v)) = v on every stop', () => {
    for (let k = 0; k <= 20; k += 1) expect(r.value(r.point(k / 2))).toBe(k / 2);
  });
  it('next steps and stays at a bound', () => {
    expect(r.next(3, 1)).toBe(3.5);
    expect(r.next(10, 1)).toBe(10);
    expect(r.next(0, -1, 4)).toBe(0);
    expect(r.next(1, 1, 4)).toBe(3);
  });
  it('bounds that follow the state, and a stop past a bound steps back inside', () => {
    let cap = 4.2;
    const b = ruler({ support: segment([0, 0], [600, 0]), scale: linear({ per: 60 }), snap: step(1), max: () => cap });
    expect(b.value([600, 0])).toBe(4);
    cap = 7;
    expect(b.value([600, 0])).toBe(7);
  });
  it('ticks for the world to draw', () => {
    const t = ruler({
      support: segment([0, 0], [100, 0]),
      scale: linear({ per: 10 }),
      snap: ticks({ major: 5, minor: 1 }),
    });
    const marks = t.ticks();
    expect(marks.length).toBe(11);
    expect(marks[5]).toEqual({ v: 5, major: true, at: [50, 0] });
  });
  it('a bench drag function from the same formula', () => {
    expect(r.drag('n')([100 + 7 * 60, 0], { n: 1 })).toEqual({ n: 7 });
  });
});

describe('ruler — round trips on every support', () => {
  it('polyline, bezier, arc: value(point(v)) = v', () => {
    const P = polyline([
      [0, 0],
      [200, 0],
      [200, 100],
    ]);
    const rp = ruler({ support: P, scale: linear({ per: 30 }), snap: step(0.25) });
    for (let k = 0; k <= 40; k += 1) expect(rp.value(rp.point(k / 4))).toBe(k / 4);
    const B = bezier([
      [0, 0],
      [100, -200],
      [300, 200],
      [400, 0],
    ]);
    const rb = ruler({ support: B, scale: linear({ per: B.length / 10 }), snap: step(1) });
    for (let v = 0; v <= 10; v += 1) expect(rb.value(rb.point(v))).toBe(v);
    const A = arc([0, 0], 100, 0, 180);
    const ra = ruler({ support: A, snap: step(15) });
    for (let v = 0; v <= 180; v += 15) expect(ra.value(ra.point(v))).toBe(v);
  });
  it('log10: one power of ten every 60 units', () => {
    const rl = ruler({
      support: segment([0, 0], [600, 0]),
      scale: log10({ from: [0, -5], per: 60 }),
      snap: list([1e-5, 1e-4, 1e-3, 0.01, 0.1, 1, 10, 100, 1000, 1e4, 1e5]),
    });
    expect(rl.value([125, 3])).toBe(0.001);
    expect(rl.point(1)).toEqual([300, 0]);
    expect(rl.next(1, 1)).toBe(10);
  });
  it('rationals on a segment: AM/AB', () => {
    const rr = ruler({ support: segment([0, 0], [300, 0]), scale: linear({ per: 300 }), snap: rationals({ dens: 3 }) });
    expect(rr.value([210, 0])).toBe(2 / 3);
    expect(rr.snap.exact(rr.value([210, 0]))).toEqual({ n: 2, d: 3 });
  });
});

describe('ruler — wrap and turns', () => {
  it('a dial of 360° goes round: 359 → 0', () => {
    const d = ruler({ support: circle([0, 0], 100), snap: step(10), wrap: [0, 360] });
    expect(d.value(circle([0, 0], 100).point(-2))).toBe(0);
    expect(d.value(circle([0, 0], 100).point(-30))).toBe(330);
    expect(d.next(350, 1)).toBe(0);
    expect(d.next(0, -1)).toBe(350);
    expect(d.ticks().length).toBe(36);
  });
  it('a clock of 12 hours: 12 → 1 wraps', () => {
    // 0 h at the top, clockwise on screen: t (degrees, counter-clockwise) = 90 − 30·h
    const clock = ruler({
      support: circle([0, 0], 80),
      scale: linear({ at: [90, 0], per: -30 }),
      snap: step(1),
      wrap: [0, 12],
    });
    expect(clock.value([0, -80])).toBe(0);
    expect(clock.value([80, 0])).toBe(3);
    expect(clock.value([-80, 0])).toBe(9);
    expect(clock.next(11, 1)).toBe(0);
  });
  it('without wrap a circle counts turns against the last value', () => {
    const c = circle([0, 0], 50);
    const turns = ruler({ support: c, snap: step(1), min: -10000, max: 10000 });
    let v = 0;
    for (let k = 1; k <= 80; k += 1) v = turns.value(c.point(k * 10), v);
    expect(v).toBe(800);
  });
});
