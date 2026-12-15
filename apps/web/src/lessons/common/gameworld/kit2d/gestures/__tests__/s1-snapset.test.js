// KIT2D GESTURES S1 — geom/snapset.js: stops by whole index, written back exactly; magnets that never judge (§5.3, §5.4).
import { describe, expect, it } from 'vitest';
import { angles, compose, lattice, list, magnet, none, rationals, step, ticks } from '../geom/snapset';

describe('snapset — step', () => {
  it('index × step is written back with the step decimals: 3 × 0.1 is 0.3', () => {
    const s = step(0.1);
    expect(s.snap(0.29999)).toBe(0.3);
    expect(s.at(3)).toBe(0.3);
    expect(s.next(0.2, 1)).toBe(0.3);
    expect(s.next(0.7, -1, 4)).toBe(0.3);
    let v = 0;
    for (let k = 0; k < 7; k += 1) v = s.next(v, 1);
    expect(v).toBe(0.7);
  });
  it('an origin, a tie, a value between two stops', () => {
    const s = step(5, { origin: 2 });
    expect(s.snap(9)).toBe(7);
    expect(s.snap(9.5)).toBe(12);
    expect(s.next(9, 1)).toBe(12);
    expect(s.next(9, -1)).toBe(7);
    expect(s.next(9, 1, 3)).toBe(22);
    expect(s.list(0, 20)).toEqual([2, 7, 12, 17]);
    expect(step(0.25, { origin: 0.1 }).list(0, 1)).toEqual([0.1, 0.35, 0.6, 0.85]);
  });
  it('exact gives the fraction of a stop', () => {
    expect(step(0.05).exact(step(0.05).at(7))).toEqual({ n: 7, d: 20 });
  });
  it('a step must be positive', () => expect(() => step(0)).toThrow());
});

describe('snapset — list, ticks, rationals, angles', () => {
  it('list: uneven stops, nearest wins, a tie goes to the smaller', () => {
    const s = list([-2, -1, { n: -1, d: 2 }, { n: 1, d: 2 }, 1, 2]);
    expect(s.values).toEqual([-2, -1, -0.5, 0.5, 1, 2]);
    expect(s.snap(0)).toBe(-0.5);
    expect(s.snap(0.6)).toBe(0.5);
    expect(s.next(-0.5, 1)).toBe(0.5);
    expect(s.next(-0.5, 1, 10)).toBe(2);
    expect(s.next(0, -1)).toBe(-0.5);
    expect(s.next(5, 1)).toBe(5);
    expect(s.next(5, -1)).toBe(2);
    expect(s.exact(-0.5)).toEqual({ n: -1, d: 2 });
    expect(s.list(-1, 1)).toEqual([-1, -0.5, 0.5, 1]);
  });
  it('ticks: snaps on the minor step, marks the majors', () => {
    const s = ticks({ major: 1, minor: 0.1 });
    expect(s.snap(0.47)).toBe(0.5);
    const m = s.marks(0, 1);
    expect(m.length).toBe(11);
    expect(m.filter((x) => x.major).map((x) => x.v)).toEqual([0, 1]);
    expect(m[3]).toEqual({ v: 0.3, major: false });
  });
  it('rationals: AM/AB = k/n, each value once, exact fraction', () => {
    const s = rationals({ dens: [2, 4] });
    expect(s.values).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(s.exact(0.5)).toEqual({ n: 1, d: 2 });
    expect(s.snap(0.3)).toBe(0.25);
    const t = rationals({ dens: 3, lo: -1, hi: 1 });
    expect(t.values.length).toBe(7);
    expect(t.exact(t.snap(0.7))).toEqual({ n: 2, d: 3 });
  });
  it('angles: a step or a list', () => {
    expect(angles({ step: 15 }).snap(52)).toBe(45);
    expect(angles({ list: [0, 30, 45, 60, 90] }).next(45, 1)).toBe(60);
  });
});

describe('snapset — lattice', () => {
  const L = lattice({ origin: [100, 600], unit: [40, -40], step: [1, 0.5], bounds: { x: [0, 10], y: [0, 5] } });
  it('values ↔ scene, snap, bounds kept', () => {
    expect(L.toPoint([2, 3])).toEqual([180, 480]);
    expect(L.fromPoint([180, 480])).toEqual([2, 3]);
    expect(L.snapPoint([183, 470])).toEqual({ v: [2, 3.5], p: [180, 460] });
    expect(L.snap([-3, 9])).toEqual([0, 5]);
    expect(L.next([2, 3], [1, 0])).toEqual([3, 3]);
    expect(L.next([2, 3], [0, -1], 2)).toEqual([2, 2]);
    expect(L.next([10, 5], [1, 1])).toEqual([10, 5]);
    expect(L.list().length).toBe(11 * 11);
  });
});

describe('snapset — magnet: snaps, never judges', () => {
  it('pulls to the nearest of ALL candidates within tol, else leaves v', () => {
    const m = magnet([10, 20, 30], 2);
    expect(m.snap(11.5)).toBe(10);
    expect(m.snap(19)).toBe(20);
    expect(m.snap(15)).toBe(15);
    expect(m.catches(15)).toBe(false);
    expect(m.next(10, 1)).toBe(20);
    expect(m.next(15, -1)).toBe(10);
    expect(m.next(30, 1)).toBe(30);
  });
  it('a 2-D magnet on dots', () => {
    const m = magnet(
      [
        [0, 0],
        [100, 0],
      ],
      10,
    );
    expect(m.snap([95, 3])).toEqual([100, 0]);
    expect(m.snap([50, 0])).toEqual([50, 0]);
  });
  it('compose(magnet, step): the magnet first, else the grid; keys stop at both', () => {
    const c = compose(magnet([3.14], 0.2), step(0.5));
    expect(c.snap(3.05)).toBe(3.14);
    expect(c.snap(2.7)).toBe(2.5);
    expect(c.next(3, 1)).toBe(3.14);
    expect(c.next(3.14, 1)).toBe(3.5);
    expect(c.next(2.5, 1, 3)).toBe(3.5);
    expect(c.list(2, 4)).toEqual([2, 2.5, 3, 3.14, 3.5, 4]);
  });
  it('none', () => {
    expect(none().snap(1.234)).toBe(1.234);
    expect(none().next(1, -1, 3)).toBe(-2);
  });
});
