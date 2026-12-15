// KIT2D GESTURES S2 — geom/polygon.js: cuts through vertices and along sides of a non-convex outline (§5.4 « Polygons »).
import { describe, expect, it } from 'vitest';
import { area, covers, cut } from '../geom/polygon';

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
const L = [
  [0, 0],
  [4, 0],
  [4, 1],
  [1, 1],
  [1, 4],
  [0, 4],
];
const areas = (ps) => ps.map(area).sort((a, b) => a - b);

describe('cut — degenerate lines on a non-convex outline', () => {
  it.each([
    [
      'along the bridge, through two vertices',
      [
        [0, 2],
        [1, 2],
      ],
      [8, 8, 12],
    ],
    [
      'through the gap and the bridge',
      [
        [3, 0],
        [3, 1],
      ],
      [14, 14],
    ],
    [
      'along an inner side',
      [
        [2, 0],
        [2, 1],
      ],
      [12, 16],
    ],
    [
      'along an outer side (no cut)',
      [
        [6, 0],
        [6, 1],
      ],
      [28],
    ],
    [
      'a diagonal through two corners',
      [
        [0, 0],
        [6, 6],
      ],
      null,
    ],
    [
      'the other diagonal',
      [
        [0, 6],
        [6, 0],
      ],
      null,
    ],
  ])('U %s', (_, line, want) => {
    const p = cut(U, line);
    if (want) expect(areas(p)).toEqual(want);
    expect(covers(U, p).ok).toBe(true);
  });
  it('an L cut through its reflex corner gives two halves', () => {
    const q = cut(L, [
      [0, 0],
      [4, 4],
    ]);
    expect(areas(q)).toEqual([3.5, 3.5]);
    expect(covers(L, q).ok).toBe(true);
  });
});
