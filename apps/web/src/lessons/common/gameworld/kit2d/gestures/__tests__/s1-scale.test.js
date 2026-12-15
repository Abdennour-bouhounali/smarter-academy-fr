// KIT2D GESTURES S1 — geom/scale.js: t ↔ v, round trips, powers of ten, volumes in solids (§10.1 « tracks.test.js »).
import { describe, expect, it } from 'vitest';
import { custom, linear, log10, piecewise, profile } from '../geom/scale';

describe('scale — linear', () => {
  it('per = units of t for one unit of value', () => {
    const s = linear({ at: [60, 0], per: 40 });
    expect(s.toV(60)).toBe(0);
    expect(s.toV(180)).toBe(3);
    expect(s.toT(2.5)).toBe(160);
    for (const v of [-3, 0, 1, 7.5, 12]) expect(s.toV(s.toT(v))).toBe(v);
  });
  it('a negative per counts the other way (y up on screen)', () => {
    const s = linear({ at: [650, 0], per: -40 });
    expect(s.toV(570)).toBe(2);
    expect(s.toT(5)).toBe(450);
  });
});

describe('scale — log10', () => {
  it('a whole exponent is an exact power of ten, both ways', () => {
    const s = log10({ from: [0, -6], per: 50 });
    expect(s.toV(0)).toBe(1e-6);
    expect(s.toV(150)).toBe(0.001);
    expect(s.toV(450)).toBe(1000);
    expect(s.toT(1000)).toBe(450);
    expect(s.toT(1e-6)).toBe(0);
    expect(s.exponent(275)).toBe(-0.5);
    for (let e = -6; e <= 6; e += 1) expect(s.toV(s.toT(Number(`1e${e}`)))).toBe(Number(`1e${e}`));
  });
  it('between two powers, the round trip holds', () => {
    const s = log10({ from: [100, 0], per: 80 });
    for (const v of [2, 3.5, 50, 0.2]) expect(s.toV(s.toT(v))).toBeCloseTo(v, 12);
  });
});

describe('scale — profile: volume ↔ height in a solid', () => {
  it('sphere: exact cap volumes at 5 heights, in units of π', () => {
    const s = profile({ kind: 'sphere', r: 3 }, { inPi: true });
    // V = h² (3r − h) / 3
    expect([0, 1, 3, 5, 6].map(s.toV)).toEqual([0, 8 / 3, 18, (25 * 4) / 3, 36]);
    expect(s.toV(3)).toBe(36 / 2);
  });
  it('sphere with π, and the inverse', () => {
    const s = profile({ kind: 'sphere', r: 5 });
    expect(s.toV(10)).toBeCloseTo((4 / 3) * Math.PI * 125, 9);
    for (const h of [0.5, 2, 5, 7.25, 9.9]) expect(s.toT(s.toV(h))).toBeCloseTo(h, 9);
  });
  it('cylinder and cones', () => {
    const cyl = profile({ kind: 'cylinder', r: 2 }, { inPi: true });
    expect(cyl.toV(5)).toBe(20);
    expect(cyl.toT(20)).toBe(5);
    const down = profile({ kind: 'cone', r: 3, h: 9 }, { inPi: true });
    expect(down.toV(9)).toBe(27);
    expect(down.toV(3)).toBe(1); // a third of the height: a 27th of the volume
    expect(down.toT(1)).toBe(3);
    expect(down.toT(27)).toBe(9);
    const up = profile({ kind: 'cone', r: 3, h: 9, apex: 'up' }, { inPi: true });
    expect(up.toV(9)).toBe(27);
    expect(up.toV(6)).toBe(26);
    expect(up.toT(26)).toBeCloseTo(6, 9);
  });
  it('a function areaAtHeight: Simpson is exact on a cone', () => {
    const s = profile((h) => Math.PI * (h / 3) ** 2, { height: 9, inPi: true });
    expect(s.toV(9)).toBeCloseTo(27, 9);
    expect(s.toT(1)).toBeCloseTo(3, 6);
  });
});

describe('scale — piecewise and custom', () => {
  it('straight between knots, held at the ends, both ways', () => {
    const s = piecewise([
      [0, 0],
      [100, 10],
      [300, 20],
    ]);
    expect(s.toV(50)).toBe(5);
    expect(s.toV(200)).toBe(15);
    expect(s.toV(-5)).toBe(0);
    expect(s.toV(400)).toBe(20);
    expect(s.toT(15)).toBe(200);
    expect(s.toT(10)).toBe(100);
  });
  it('a decreasing piecewise inverts too', () => {
    const s = piecewise([
      [0, 100],
      [50, 0],
    ]);
    expect(s.toT(25)).toBe(37.5);
  });
  it('custom', () => {
    const s = custom(
      (t) => t * t,
      (v) => Math.sqrt(v),
    );
    expect(s.toV(3)).toBe(9);
    expect(s.toT(16)).toBe(4);
  });
});
