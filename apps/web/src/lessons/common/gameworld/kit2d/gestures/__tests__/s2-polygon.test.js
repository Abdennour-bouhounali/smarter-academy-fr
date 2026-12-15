// KIT2D GESTURES S2 — geom/polygon.js: cut and rebuild, proved (the hauban: 36 → 4 triangles, + 9 → 45; §5.4, §10.1).
import { describe, expect, it } from 'vitest';
import {
  area,
  bbox,
  centroid,
  clipHalfPlane,
  contains,
  convexParts,
  covers,
  cut,
  intersectionArea,
  isConvex,
  orient,
  overlap,
  perimeter,
  sideOf,
  signedArea,
  triangulate,
} from '../geom/polygon';
import { apply, compose, rotate, translate } from '../geom/transform';

const sq = (x, y, s) => [
  [x, y],
  [x + s, y],
  [x + s, y + s],
  [x, y + s],
];
const U = [
  [0, 0],
  [6, 0],
  [6, 6],
  [4, 6],
  [4, 2],
  [2, 2],
  [2, 6],
  [0, 6],
]; // a U, open at the bottom of the screen (y = 6)

describe('polygon — measures', () => {
  it('area, signed area, perimeter, centroid, bbox, orient', () => {
    expect(area(sq(0, 0, 6))).toBe(36);
    expect(signedArea(sq(0, 0, 6))).toBe(36);
    expect(signedArea([...sq(0, 0, 6)].reverse())).toBe(-36);
    expect(perimeter(sq(1, 1, 3))).toBe(12);
    expect(centroid(sq(1, 1, 2))).toEqual([2, 2]);
    expect(area(U)).toBe(28);
    expect(bbox(U)).toEqual([0, 0, 6, 6]);
    expect(signedArea(orient([...U].reverse()))).toBe(28);
  });
  it('isConvex, contains (edges inside), sideOf', () => {
    expect(isConvex(sq(0, 0, 2))).toBe(true);
    expect(
      isConvex([
        [0, 0],
        [1, 0],
        [2, 0],
        [2, 2],
        [0, 2],
      ]),
    ).toBe(true);
    expect(isConvex(U)).toBe(false);
    expect(contains(U, [3, 4])).toBe(false);
    expect(contains(U, [3, 2])).toBe(true);
    expect(contains(U, [1, 5])).toBe(true);
    expect(
      sideOf(
        [0, 1],
        [
          [0, 0],
          [1, 0],
        ],
      ),
    ).toBe(1);
    expect(
      sideOf(
        [5, 1e-12],
        [
          [0, 0],
          [1, 0],
        ],
      ),
    ).toBe(0);
  });
});

describe('polygon — cut', () => {
  it('a square cut by a vertical line gives its two halves, the side cross > 0 first', () => {
    const [p, q] = cut(sq(0, 0, 6), [
      [3, 0],
      [3, 1],
    ]);
    expect(area(p)).toBe(18);
    expect(area(q)).toBe(18);
    expect(p.every(([x]) => x <= 3)).toBe(true); // cross((0,1), (x−3, y)) = −(x − 3) > 0 for x < 3
    expect(q.every(([x]) => x >= 3)).toBe(true);
  });
  it('a rectangle cut along its diagonal gives two triangles of 9 (no extra point)', () => {
    const pieces = cut(
      [
        [0, 0],
        [3, 0],
        [3, 6],
        [0, 6],
      ],
      [
        [0, 0],
        [3, 6],
      ],
    );
    expect(pieces).toHaveLength(2);
    pieces.forEach((t) => {
      expect(t).toHaveLength(3);
      expect(area(t)).toBe(9);
    });
  });
  it('a line that misses or only touches gives the polygon back', () => {
    const s = sq(0, 0, 2);
    expect(
      cut(s, [
        [5, 0],
        [5, 1],
      ]),
    ).toEqual([s]);
    expect(
      cut(s, [
        [2, 0],
        [2, 1],
      ]),
    ).toEqual([s]);
    expect(
      cut(s, [
        [0, 2],
        [2, 0],
      ]),
    ).toHaveLength(2);
    expect(
      cut(s, [
        [0, 4],
        [4, 0],
      ]),
    ).toEqual([s]); // touches the corner (2, 2) only
  });
  it('a U cut across both arms gives THREE pieces, areas kept', () => {
    const pieces = cut(U, [
      [0, 4],
      [1, 4],
    ]);
    expect(pieces).toHaveLength(3);
    expect(pieces.map(area).sort((a, b) => a - b)).toEqual([4, 4, 20]);
    expect(covers(U, pieces).ok).toBe(true);
  });
  it('new points are snapped to named points within EPS', () => {
    const named = [[2.1, 10]];
    const pieces = cut(
      sq(0, 0, 10),
      [
        [0.1, 0],
        [0.30000000000000004, 1],
      ],
      { named },
    );
    expect(pieces.flat()).toContain(named[0]);
    const p2 = cut(
      [
        [0, 0],
        [3, 0],
        [3, 3],
      ],
      [
        [1, -1],
        [1, 5],
      ],
      { named: [[1, 1]] },
    );
    expect(p2.flat()).toContainEqual([1, 1]);
  });
  it('clipHalfPlane: the side kept, null when nothing is left', () => {
    expect(
      area(
        clipHalfPlane(
          sq(0, 0, 4),
          [
            [1, 0],
            [1, 1],
          ],
          -1,
        ),
      ),
    ).toBe(12);
    expect(
      clipHalfPlane(
        sq(0, 0, 4),
        [
          [9, 0],
          [9, 1],
        ],
        -1,
      ),
    ).toBeNull();
  });
});

describe('polygon — overlap and covers', () => {
  it('triangulate and convexParts keep the area', () => {
    const tris = triangulate(U);
    expect(tris.reduce((s, t) => s + area(t), 0)).toBe(28);
    expect(convexParts(sq(0, 0, 2))).toHaveLength(1);
  });
  it('touching edges or corners are not an overlap; a shared inside is', () => {
    expect(overlap(sq(0, 0, 2), sq(2, 0, 2))).toBe(false);
    expect(overlap(sq(0, 0, 2), sq(2, 2, 2))).toBe(false);
    expect(overlap(sq(0, 0, 2), sq(1, 1, 2))).toBe(true);
    // a square sitting in the U's gap touches both arms and the bridge, inside none
    expect(overlap(U, sq(2, 2, 2))).toBe(false);
    expect(overlap(U, sq(2.5, 1.5, 1))).toBe(true);
    expect(intersectionArea(sq(0, 0, 2), sq(1, 1, 2))).toBe(1);
  });
  it('THE HAUBAN: the mast’s square 36 cut into 4 triangles, + the square 9, rebuild the square 45', () => {
    // 36 → two rectangles 3 × 6 → each cut by its diagonal: four right triangles of legs 3 and 6 (area 9)
    const [left, right] = cut(sq(0, 0, 6), [
      [3, 0],
      [3, 6],
    ]);
    const tris = [
      ...cut(left, [
        [0, 0],
        [3, 6],
      ]),
      ...cut(right, [
        [3, 0],
        [6, 6],
      ]),
    ];
    expect(tris).toHaveLength(4);
    tris.forEach((t) => expect(area(t)).toBe(9));
    // the tilted square of side √45 = √(3² + 6²): its sides are the hypotenuses
    const outline = [
      [3, 0],
      [9, 3],
      [6, 9],
      [0, 6],
    ];
    expect(area(outline)).toBe(45);
    // the four triangles laid on its sides by quarter turns and translations (exact), the small square in the middle
    const base = [
      [0, 0],
      [6, 0],
      [0, -3],
    ]; // legs 6 and 3, right angle at (0, 0)
    const placed = [0, 1, 2, 3].map((k) => apply(compose(rotate(90 * k, [0, 0], { yDown: false })), base));
    const shifts = [
      [3, 3],
      [6, 3],
      [6, 6],
      [3, 6],
    ];
    const laid = placed.map((t, k) => apply(translate(shifts[k]), t));
    laid.forEach((t) => expect(t.flat().every(Number.isInteger)).toBe(true));
    const small = sq(3, 3, 3);
    const r = covers(outline, [...laid, small]);
    expect(r).toMatchObject({ ok: true, outside: [], overlaps: [], area: 45, sum: 45 });
  });
  it('covers refuses pieces of the right total area that stick out of the outline', () => {
    const outline = sq(0, 0, 4);
    const out = [sq(0, 0, 2), sq(2, 0, 2), sq(0, 2, 2), sq(3, 3, 2)]; // the last one sticks out
    const r = covers(outline, out);
    expect(r.sum).toBe(16);
    expect(r.ok).toBe(false);
    expect(r.outside).toEqual([3]);
  });
  it('covers refuses an overlap and a gap', () => {
    const outline = sq(0, 0, 4);
    const r1 = covers(outline, [sq(0, 0, 2), sq(1, 0, 2), sq(0, 2, 2), sq(2, 2, 2)]);
    expect(r1.ok).toBe(false);
    expect(r1.overlaps).toEqual([[0, 1]]);
    const r2 = covers(outline, [sq(0, 0, 2), sq(2, 0, 2), sq(0, 2, 2)]);
    expect(r2.ok).toBe(false);
    expect(r2.outside).toEqual([]);
    expect(covers(outline, [sq(0, 0, 2), sq(2, 0, 2), sq(0, 2, 2), sq(2, 2, 2)]).ok).toBe(true);
  });
});
