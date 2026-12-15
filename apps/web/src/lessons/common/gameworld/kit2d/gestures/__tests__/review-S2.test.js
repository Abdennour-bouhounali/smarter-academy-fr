/**
 * Adversarial review of step S2 (geom figures): each block proves one defect found, then guards its fix.
 */
import { describe, expect, it } from 'vitest';
import { lineSeg, segSeg } from '../geom/intersect';
import { area, covers, cut, sideOf, triangulate } from '../geom/polygon';
import { isRight, lawOfCosines, triangleBySides } from '../geom/solve';
import { law, layout, spinPlan, weighted } from '../geom/chance';
import { wrap } from '../geom/vec';

describe('review S2 — intersect: a zero-length segment', () => {
  it('segSeg never answers NaN: a point apart gives null', () => {
    expect(
      segSeg(
        [
          [1, 1],
          [1, 1],
        ],
        [
          [5, 5],
          [6, 6],
        ],
      ),
    ).toBeNull();
    expect(
      segSeg(
        [
          [5, 5],
          [6, 6],
        ],
        [
          [1, 1],
          [1, 1],
        ],
      ),
    ).toBeNull();
  });
  it('segSeg gives the point when it lies on the other segment (either order)', () => {
    expect(
      segSeg(
        [
          [1, 1],
          [1, 1],
        ],
        [
          [0, 0],
          [2, 2],
        ],
      ),
    ).toEqual([1, 1]);
    expect(
      segSeg(
        [
          [0, 0],
          [2, 2],
        ],
        [
          [1, 1],
          [1, 1],
        ],
      ),
    ).toEqual([1, 1]);
    expect(
      segSeg(
        [
          [3, 4],
          [3, 4],
        ],
        [
          [3, 4],
          [3, 4],
        ],
      ),
    ).toEqual([3, 4]);
    expect(
      segSeg(
        [
          [3, 4],
          [3, 4],
        ],
        [
          [3, 5],
          [3, 5],
        ],
      ),
    ).toBeNull();
  });
  it('lineSeg gives the point of a zero-length segment that lies on the line', () => {
    expect(
      lineSeg(
        [
          [0, 0],
          [1, 1],
        ],
        [
          [2, 2],
          [2, 2],
        ],
      ),
    ).toEqual([2, 2]);
    expect(
      lineSeg(
        [
          [0, 0],
          [1, 1],
        ],
        [
          [2, 3],
          [2, 3],
        ],
      ),
    ).toBeNull();
  });
});

describe('review S2 — solve: degenerate inputs never give a silent wrong answer', () => {
  it('triangleBySides with B on A still builds C (AB laid along +x)', () => {
    const t = triangleBySides({ a: 4, b: 3, c: 5 }, { A: [0, 0], B: [0, 0] });
    expect(t.kind).toBe('yes');
    expect(t.B).toEqual([5, 0]);
    expect(t.C).toBeDefined();
    expect(Math.hypot(t.C[0], t.C[1])).toBeCloseTo(3, 9);
  });
  it('lawOfCosines refuses three sides that make no triangle (never 0°, 0°, 180°)', () => {
    expect(() => lawOfCosines({ a: 1, b: 1, c: 5 })).toThrow();
    expect(() => lawOfCosines({ a: 0, b: 3, c: 3 })).toThrow();
  });
  it('lawOfCosines still answers a flat triangle and a real one', () => {
    expect(lawOfCosines({ a: 3, b: 4, c: 5 }).C).toBe(90);
    expect(lawOfCosines({ a: 1, b: 2, c: 3 }).C).toBe(180);
  });
  it('isRight: sides 0, 5, 5 are no right triangle (not a triangle at all)', () => {
    expect(isRight(0, 5, 5).right).toBe(false);
    expect(isRight('2,5', 6, '6.5').right).toBe(true);
  });
});

describe('review S2 — chance: law of a device with decimal weights', () => {
  it('a wheel given by its probabilities 0,3 and 0,7 has an exact law', () => {
    const d = weighted([
      { label: 'rouge', weight: 0.3 },
      { label: 'bleu', weight: 0.7 },
    ]);
    expect(law(d)).toEqual([
      { label: 'rouge', p: { n: 3, d: 10 } },
      { label: 'bleu', p: { n: 7, d: 10 } },
    ]);
  });
});

describe('review S2 — guards that hold (no defect, kept as regression)', () => {
  it('spinPlan: at the end the sector under the pointer is the drawn one (7 uneven sectors, many seeds)', () => {
    const sectors = [1, 2, 3, 1, 1, 2, 5].map((w) => ({ weight: w }));
    const L = layout(sectors);
    let s = 11;
    const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let from = 0;
    for (let k = 0; k < 500; k += 1) {
      const p = spinPlan(rand, sectors, { from, pointer: 90 });
      const under = wrap(90 - p.to, [0, 360]);
      const i = L.findIndex((x) => under >= x.from && under < x.to);
      expect(i).toBe(p.index);
      expect(Number.isInteger(p.to)).toBe(true);
      from = p.to;
    }
  });
  it('cut then covers on lattice polygons: pieces rebuild the outline and each lies on one side', () => {
    const U = [
      [0, 0],
      [6, 0],
      [6, 6],
      [4, 6],
      [4, 2],
      [2, 2],
      [2, 6],
      [0, 6],
    ];
    for (const line of [
      [
        [0, 4],
        [1, 4],
      ],
      [
        [0, 2],
        [1, 2],
      ],
      [
        [4, 2],
        [5, 3],
      ],
      [
        [2, 6],
        [4, 2],
      ],
      [
        [0, 0],
        [6, 6],
      ],
    ]) {
      const pcs = cut(U, line);
      expect(covers(U, pcs).ok).toBe(true);
      for (const pc of pcs) {
        const s = pc.map((p) => sideOf(p, line));
        expect(s.every((x) => x >= 0) || s.every((x) => x <= 0)).toBe(true);
      }
    }
    expect(triangulate(U).reduce((t, x) => t + area(x), 0)).toBe(area(U));
  });
});
