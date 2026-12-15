// KIT2D GESTURES S2 — geom/solve.js: a dragged right triangle keeps its right angle and what the lesson keeps (§10.1).
import { describe, expect, it } from 'vitest';
import { frac } from '../geom/exact';
import { inequality, isRight, lawOfCosines, pythagoras, rightTriangle, triangleBySides, trig } from '../geom/solve';
import { dist, dot, sub } from '../geom/vec';

const T0 = { A: [0, 0], B: [8, 6], C: [8, 0] }; // right at C, AC = 8, BC = 6, AB = 10
const rightAt = (t, v = 'C') => {
  const [p, q] = ['A', 'B', 'C'].filter((n) => n !== v);
  return dot(sub(t[p], t[v]), sub(t[q], t[v]));
};

describe('solve.rightTriangle', () => {
  it('keep hyp: the right-angle vertex runs on the Thalès circle; A and B stay', () => {
    for (const at of [
      [2, 9],
      [5, -3],
      [-1, 1],
      [9, 9],
      [4, 30],
    ]) {
      const t = rightTriangle({ ...T0, keep: 'hyp', drag: 'C', at });
      expect(t.A).toEqual(T0.A);
      expect(t.B).toEqual(T0.B);
      expect(dist(t.C, [4, 3])).toBeCloseTo(5, 12);
      expect(Math.abs(rightAt(t))).toBeLessThan(1e-9);
    }
  });
  it('keep hyp: the vertex never reaches a hypotenuse end (minLeg)', () => {
    const t = rightTriangle({ ...T0, keep: 'hyp', drag: 'C', at: [0.1, -0.2], minLeg: 1 });
    expect(dist(t.C, T0.A)).toBeGreaterThanOrEqual(1 - 1e-9);
    expect(Math.abs(rightAt(t))).toBeLessThan(1e-9);
  });
  it('keep hyp: dragging A turns the triangle about B, every length kept', () => {
    const t = rightTriangle({ ...T0, keep: 'hyp', drag: 'A', at: [8, -10] });
    expect(t.B).toEqual(T0.B);
    expect(dist(t.A, [8, -4])).toBeLessThan(1e-9); // A turned onto the ray from B towards the hand
    expect(dist(t.A, t.C)).toBeCloseTo(8, 12);
    expect(dist(t.B, t.C)).toBeCloseTo(6, 12);
  });
  it('keep angleA: an enlargement about A; cos, sin, tan of A stay constant', () => {
    const before = trig(T0, 'A');
    expect(before).toMatchObject({ adj: 8, opp: 6, hyp: 10, cos: 0.8, sin: 0.6, tan: 0.75 });
    for (const [drag, at] of [
      ['B', [12, 9]],
      ['B', [4, 3]],
      ['C', [20, 4]],
      ['B', [100, 0]],
    ]) {
      const t = rightTriangle({ ...T0, keep: 'angleA', drag, at });
      expect(t.A).toEqual([0, 0]);
      expect(Math.abs(rightAt(t))).toBeLessThan(1e-9);
      const r = trig(t, 'A');
      expect(r.cos).toBeCloseTo(0.8, 12);
      expect(r.sin).toBeCloseTo(0.6, 12);
      expect(r.tan).toBeCloseTo(0.75, 12);
    }
    expect(rightTriangle({ ...T0, keep: 'angleA', drag: 'B', at: [12, 9] })).toMatchObject({
      B: [12, 9],
      C: [12, 0],
      k: 1.5,
    });
  });
  it('keep angleA: a leg never under minLeg; dragging A moves the whole triangle', () => {
    const t = rightTriangle({ ...T0, keep: 'angleA', drag: 'B', at: [-5, -5], minLeg: 1.5 });
    expect(Math.min(dist(t.B, t.C), dist(t.A, t.C))).toBeCloseTo(1.5, 12);
    const m = rightTriangle({ ...T0, keep: 'angleA', drag: 'A', at: [1, 1] });
    expect(m).toMatchObject({ A: [1, 1], B: [9, 7], C: [9, 1] });
  });
  it('keep legA: B runs on the perpendicular at C, on its own side', () => {
    const t = rightTriangle({ ...T0, keep: 'legA', drag: 'B', at: [3, 2.5] });
    expect(t).toMatchObject({ A: [0, 0], C: [8, 0], B: [8, 2.5] });
    const u = rightTriangle({ ...T0, keep: 'legA', drag: 'B', at: [3, -4], minLeg: 1 });
    expect(u.B).toEqual([8, 1]);
    const w = rightTriangle({ ...T0, keep: 'legA', drag: 'A', at: [8, 20] });
    expect(w.C).toEqual([8, 0]);
    expect(w.A).toEqual([8, 8]);
    expect(Math.abs(rightAt(w))).toBeLessThan(1e-9);
  });
  it('keep shape follows the hand; snaps to named points; refuses nonsense', () => {
    expect(rightTriangle({ ...T0, keep: 'shape', drag: 'C', at: [9, 1] })).toMatchObject({ A: [1, 1], C: [9, 1] });
    const s = rightTriangle({ ...T0, keep: 'angleA', drag: 'B', at: [12, 9 + 1e-13], named: [[12, 9]] });
    expect(s.B).toEqual([12, 9]);
    expect(() => rightTriangle({ ...T0, keep: 'angleC', drag: 'B', at: [0, 0] })).toThrow();
    expect(() => rightTriangle({ ...T0, keep: 'what', drag: 'B', at: [0, 0] })).toThrow();
  });
});

describe('solve — triangles from sides', () => {
  it('the triangle inequality, exact on decimals', () => {
    expect(inequality(3, 4, 5)).toBe('yes');
    expect(inequality('2,5', '3,5', 6)).toBe('flat');
    expect(inequality(0.1, 0.2, 0.3)).toBe('flat'); // 0.1 + 0.2 is 0.30000000000000004 in floats: not here
    expect(inequality(1, 2, 4)).toBe('no');
    expect(inequality(0, 2, 2)).toBe('no');
  });
  it('triangleBySides: the compass build, above AB on screen by default', () => {
    const t = triangleBySides({ a: 5, b: 5, c: 6 });
    expect(t).toMatchObject({ A: [0, 0], B: [6, 0], C: [3, -4], kind: 'yes' });
    expect(triangleBySides({ a: 5, b: 5, c: 6 }, { side: -1 }).C).toEqual([3, 4]);
    expect(triangleBySides({ a: 4, b: 3, c: 5 }).C).toEqual([1.8, -2.4]);
    expect(triangleBySides({ a: 2, b: 3, c: 5 })).toMatchObject({ C: [3, 0], kind: 'flat' });
    expect(triangleBySides({ a: 1, b: 1, c: 5 })).toEqual({ kind: 'no' });
    const r = triangleBySides({ a: 5, b: 5, c: 6 }, { A: [1, 1], B: [1, 50] });
    expect(r.B).toEqual([1, 7]);
    expect(dist(r.C, r.A)).toBeCloseTo(5, 12);
  });
  it('law of cosines both ways, exact on special angles', () => {
    expect(lawOfCosines({ a: 3, b: 4, C: 90 })).toEqual({ c: 5 });
    expect(lawOfCosines({ a: 5, b: 5, C: 60 })).toEqual({ c: 5 });
    expect(lawOfCosines({ a: 3, b: 4, c: 5 })).toMatchObject({ C: 90 });
    expect(lawOfCosines({ a: 7, b: 7, c: 7 })).toEqual({ A: 60, B: 60, C: 60 });
    const t = lawOfCosines({ a: 5, b: 6, c: 7 });
    expect(t.A + t.B + t.C).toBeCloseTo(180, 10);
  });
  it('pythagoras and its converse (exact)', () => {
    expect(pythagoras({ a: 3, b: 4 })).toEqual({ a: 3, b: 4, c: 5 });
    expect(pythagoras({ a: 6, c: 10 })).toEqual({ a: 6, b: 8, c: 10 });
    expect(pythagoras({ b: 3, c: Math.sqrt(45) }).a).toBe(6);
    expect(() => pythagoras({ a: 6, c: 5 })).toThrow();
    expect(isRight('2,5', 6, '6.5')).toMatchObject({ right: true, big: frac(169, 4), rest: frac(169, 4) });
    expect(isRight(0.3, 0.4, 0.5).right).toBe(true);
    expect(isRight(4, 5, 6).right).toBe(false);
  });
  it('trig: the angle is whole when it is', () => {
    expect(trig({ A: [0, 0], B: [5, 5], C: [5, 0] }, 'A').angle).toBe(45);
  });
});
