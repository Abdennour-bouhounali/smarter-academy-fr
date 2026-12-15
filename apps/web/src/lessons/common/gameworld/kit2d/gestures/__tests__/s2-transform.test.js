// KIT2D GESTURES S2 — geom/transform.js: moves of a figure, exact quarter turns and mirrors, coincide (§5.4, §10.1).
import { describe, expect, it } from 'vitest';
import {
  apply,
  coincide,
  compose,
  det,
  equals,
  identity,
  invert,
  isIsometry,
  keepsOrientation,
  motionOnto,
  reflect,
  reflectPoint,
  rotate,
  scale,
  toSvg,
  translate,
  unwrap,
} from '../geom/transform';
import { unwrap as vecUnwrap } from '../geom/vec';

const tri = [
  [0, 0],
  [4, 0],
  [0, 3],
];

describe('transform — the moves', () => {
  it('translate and identity', () => {
    expect(apply(translate([2, -1]), [3, 3])).toEqual([5, 2]);
    expect(apply(identity(), tri)).toEqual(tri);
  });
  it('a quarter turn of whole points gives whole points (no 6e-17)', () => {
    // yDown (default): counter-clockwise ON SCREEN, so +x goes to −y (up)
    expect(apply(rotate(90), [1, 0])).toEqual([0, -1]);
    expect(apply(rotate(90, [0, 0], { yDown: false }), [1, 0])).toEqual([0, 1]);
    expect(apply(rotate(180, [2, 2]), [5, 3])).toEqual([-1, 1]);
    // 270° counter-clockwise on screen = a quarter turn clockwise on screen
    expect(apply(rotate(270, [1, 1]), tri)).toEqual([
      [2, 0],
      [2, 4],
      [-1, 0],
    ]);
    for (let k = -8; k <= 8; k += 1) {
      const p = apply(rotate(90 * k, [3, 7]), [10, -4]);
      expect(p.every(Number.isInteger)).toBe(true);
    }
  });
  it('four quarter turns are the identity, exactly', () => {
    const r = rotate(90, [5, 5]);
    expect(compose(r, r, r, r)).toEqual(identity());
  });
  it('a 30° turn three times is a quarter turn within EPS', () => {
    const r = rotate(30, [1, 2]);
    expect(equals(compose(r, r, r), rotate(90, [1, 2]), 1e-12)).toBe(true);
  });
  it('mirrors parallel to an axis or a diagonal are exact', () => {
    expect(
      apply(
        reflect([
          [0, 2],
          [10, 2],
        ]),
        [3, 7],
      ),
    ).toEqual([3, -3]);
    expect(
      apply(
        reflect([
          [4, 0],
          [4, 1],
        ]),
        [1, 9],
      ),
    ).toEqual([7, 9]);
    expect(
      apply(
        reflect([
          [0, 0],
          [1, 1],
        ]),
        [5, 2],
      ),
    ).toEqual([2, 5]);
    expect(
      apply(
        reflect([
          [0, 0],
          [1, -1],
        ]),
        [5, 2],
      ),
    ).toEqual([-2, -5]);
    const m = reflect([
      [1, 1],
      [4, 5],
    ]);
    expect(equals(compose(m, m), identity(), 1e-12)).toBe(true);
    expect(keepsOrientation(m)).toBe(false);
  });
  it('central symmetry and homothety (signed k)', () => {
    expect(apply(reflectPoint([1, 1]), [3, 4])).toEqual([-1, -2]);
    expect(apply(scale(2, [1, 1]), [3, 4])).toEqual([5, 7]);
    expect(apply(scale(-0.5, [0, 0]), [4, -2])).toEqual([-2, 1]);
    expect(det(scale(3))).toBe(9);
    expect(isIsometry(scale(-1))).toBe(true);
    expect(isIsometry(scale(2))).toBe(false);
    expect(() => scale(Infinity)).toThrow();
  });
  it('compose applies the first one first', () => {
    const t = compose(translate([1, 0]), scale(2));
    expect(apply(t, [1, 1])).toEqual([4, 2]); // (1,1)→(2,1)→(4,2)
    const u = compose(scale(2), translate([1, 0]));
    expect(apply(u, [1, 1])).toEqual([3, 2]);
  });
  it('invert undoes, and a flat map throws', () => {
    const t = compose(rotate(90, [2, 3]), scale(-3, [1, 1]), translate([5, -2]));
    expect(apply(compose(t, invert(t)), [7, -4])).toEqual([7, -4]);
    expect(() => invert({ a: 1, b: 2, c: 2, d: 4, e: 0, f: 0 })).toThrow();
  });
  it('apply snaps to a named point within EPS, never farther', () => {
    const r = rotate(37, [0, 0]);
    const p = apply(r, [10, 0]);
    const back = apply(rotate(-37, [0, 0]), p, { named: [[10, 0]] });
    expect(back).toEqual([10, 0]);
    expect(apply(translate([1e-6, 0]), [10, 0], { named: [[10, 0]] })).toEqual([10.000001, 0]);
  });
  it('toSvg writes the svg matrix', () => {
    expect(toSvg(translate([3, 4]))).toBe('matrix(1 0 0 1 3 4)');
  });
  it('motionOnto lays a piece along a side, exactly on quarter turns', () => {
    const m = motionOnto(
      [
        [0, 0],
        [4, 0],
      ],
      [
        [10, 10],
        [10, 14],
      ],
    );
    expect(isIsometry(m)).toBe(true);
    expect(apply(m, tri)).toEqual([
      [10, 10],
      [10, 14],
      [7, 10],
    ]);
    const f = motionOnto(
      [
        [0, 0],
        [4, 0],
      ],
      [
        [10, 10],
        [10, 14],
      ],
      { flip: true },
    );
    expect(apply(f, tri)).toEqual([
      [10, 10],
      [10, 14],
      [13, 10],
    ]);
  });
  it('unwrap is vec.unwrap, re-exported', () => {
    expect(unwrap).toBe(vecUnwrap);
    expect(unwrap(179, -179)).toBe(181);
    expect(unwrap(12, 1, 12)).toBe(13);
  });
});

describe('transform — coincide (cyclic order and parity)', () => {
  const sq = [
    [0, 0],
    [2, 0],
    [2, 2],
    [0, 2],
  ];
  it('the same polygon from another start', () => {
    const r = coincide(sq, [sq[2], sq[3], sq[0], sq[1]]);
    expect(r.ok).toBe(true);
    expect(r.reversed).toBe(false);
    expect(r.map).toEqual([2, 3, 0, 1]);
    expect(r.err).toBe(0);
  });
  it('a quarter turn of the square onto itself coincides (rotated vertex order)', () => {
    const turned = apply(rotate(90, [1, 1]), sq);
    const r = coincide(turned, sq);
    expect(r.ok).toBe(true);
    expect(r.reversed).toBe(false);
  });
  it('a flip reverses the order: parity seen', () => {
    const flipped = apply(
      reflect([
        [1, 0],
        [1, 1],
      ]),
      sq,
    );
    const r = coincide(flipped, sq);
    expect(r.ok).toBe(true);
    expect(r.reversed).toBe(true);
    flipped.forEach((p, i) => expect(sq[r.map[i]]).toEqual(p));
  });
  it('a triangle that is its mirror only by a flip', () => {
    const t2 = apply(
      reflect([
        [0, 0],
        [0, 1],
      ]),
      tri,
    );
    expect(coincide(t2, tri).ok).toBe(false);
    const back = apply(
      reflect([
        [0, 0],
        [0, 1],
      ]),
      t2,
    );
    expect(coincide(back, tri).ok).toBe(true);
  });
  it('tolerance, err, and other counts', () => {
    const near = sq.map(([x, y]) => [x + 0.3, y]);
    const r = coincide(near, sq, 0.5);
    expect(r.ok).toBe(true);
    expect(r.err).toBeCloseTo(0.3, 12);
    expect(coincide(near, sq).ok).toBe(false);
    expect(coincide(tri, sq)).toMatchObject({ ok: false, err: Infinity });
  });
});
