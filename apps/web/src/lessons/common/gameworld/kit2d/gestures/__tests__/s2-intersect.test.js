// KIT2D GESTURES S2 — geom/intersect.js: compass arcs and rubber bands meet at exact points (§5.4, §10.1).
import { describe, expect, it } from 'vitest';
import { circleCircle, lineCircle, lineLine, lineSeg, segCircle, segSeg } from '../geom/intersect';

describe('intersect — straight lines', () => {
  it('lineLine: a point, or null when parallel', () => {
    expect(
      lineLine(
        [
          [0, 0],
          [4, 4],
        ],
        [
          [0, 4],
          [4, 0],
        ],
      ),
    ).toEqual([2, 2]);
    expect(
      lineLine(
        [
          [0, 0],
          [1, 0],
        ],
        [
          [0, 1],
          [1, 1],
        ],
      ),
    ).toBeNull();
    expect(
      lineLine(
        [
          [0, 0],
          [1, 0],
        ],
        [
          [3, 0],
          [5, 0],
        ],
      ),
    ).toBeNull();
    expect(
      lineLine(
        [
          [0, 0],
          [3, 1],
        ],
        [
          [0, 3],
          [1, 0],
        ],
      ),
    ).toEqual([0.9, 0.3]);
  });
  it('lineSeg: only on the segment, ends included', () => {
    expect(
      lineSeg(
        [
          [0, 0],
          [1, 0],
        ],
        [
          [2, -1],
          [2, 1],
        ],
      ),
    ).toEqual([2, 0]);
    expect(
      lineSeg(
        [
          [0, 0],
          [1, 0],
        ],
        [
          [2, 1],
          [2, 3],
        ],
      ),
    ).toBeNull();
    expect(
      lineSeg(
        [
          [0, 1],
          [1, 1],
        ],
        [
          [2, -1],
          [2, 1],
        ],
      ),
    ).toEqual([2, 1]);
  });
  it('segSeg: crossing, touching ends, apart, collinear', () => {
    expect(
      segSeg(
        [
          [0, 0],
          [4, 4],
        ],
        [
          [0, 4],
          [4, 0],
        ],
      ),
    ).toEqual([2, 2]);
    expect(
      segSeg(
        [
          [0, 0],
          [1, 1],
        ],
        [
          [0, 4],
          [4, 0],
        ],
      ),
    ).toBeNull();
    expect(
      segSeg(
        [
          [0, 0],
          [2, 0],
        ],
        [
          [2, 0],
          [2, 5],
        ],
      ),
    ).toEqual([2, 0]);
    expect(
      segSeg(
        [
          [0, 0],
          [2, 0],
        ],
        [
          [2, 0],
          [5, 0],
        ],
      ),
    ).toEqual([2, 0]);
    expect(
      segSeg(
        [
          [0, 0],
          [3, 0],
        ],
        [
          [2, 0],
          [5, 0],
        ],
      ),
    ).toBeNull();
    expect(
      segSeg(
        [
          [0, 0],
          [1, 0],
        ],
        [
          [2, 0],
          [5, 0],
        ],
      ),
    ).toBeNull();
  });
});

describe('intersect — circles', () => {
  it('lineCircle: two points along a → b, tangent, none', () => {
    expect(
      lineCircle(
        [
          [-10, 0],
          [10, 0],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([
      [-5, 0],
      [5, 0],
    ]);
    expect(
      lineCircle(
        [
          [10, 0],
          [-10, 0],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([
      [5, 0],
      [-5, 0],
    ]);
    expect(
      lineCircle(
        [
          [0, 3],
          [1, 3],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([
      [-4, 3],
      [4, 3],
    ]);
    expect(
      lineCircle(
        [
          [0, 5],
          [1, 5],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([[0, 5]]);
    expect(
      lineCircle(
        [
          [0, 5 + 1e-12],
          [1, 5 + 1e-12],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([[0, 5]]);
    expect(
      lineCircle(
        [
          [0, 6],
          [1, 6],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([]);
  });
  it('segCircle keeps the points on the segment', () => {
    expect(
      segCircle(
        [
          [0, 0],
          [10, 0],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([[5, 0]]);
    expect(
      segCircle(
        [
          [0, 0],
          [1, 0],
        ],
        [0, 0],
        5,
      ),
    ).toEqual([]);
  });
  it('circleCircle: whole circles meet at whole points; ordered by side', () => {
    const [p, q] = circleCircle([0, 0], 5, [6, 0], 5);
    expect(p).toEqual([3, 4]); // cross((6,0), p) > 0 first
    expect(q).toEqual([3, -4]);
    expect(circleCircle([0, 0], 5, [8, 4], 5)).toHaveLength(2);
    circleCircle([0, 0], 5, [8, 4], 5).forEach((r) => {
      expect(Math.hypot(r[0], r[1])).toBeCloseTo(5, 12);
      expect(Math.hypot(r[0] - 8, r[1] - 4)).toBeCloseTo(5, 12);
    });
  });
  it('circleCircle: tangent outside and inside, apart, nested, the same circle', () => {
    expect(circleCircle([0, 0], 2, [5, 0], 3)).toEqual([[2, 0]]);
    expect(circleCircle([0, 0], 5, [2, 0], 3)).toEqual([[5, 0]]);
    expect(circleCircle([0, 0], 1, [5, 0], 1)).toEqual([]);
    expect(circleCircle([0, 0], 5, [1, 0], 1)).toEqual([]);
    expect(circleCircle([0, 0], 5, [0, 0], 5)).toEqual([]);
  });
  it('a result within EPS of a named point IS that point', () => {
    const named = [[1, Math.sqrt(3)]];
    const pts = circleCircle([0, 0], 2, [2, 0], 2, { named });
    expect(pts[0]).toBe(named[0]);
  });
});
