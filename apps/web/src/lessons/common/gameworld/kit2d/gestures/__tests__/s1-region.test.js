// KIT2D GESTURES S1 — geom/region.js: a drop counts anywhere on the target's shape (§5.4 « Regions »; §10.1).
import { describe, expect, it } from 'vitest';
import { ruler } from '../geom/ruler';
import { arcBand, band, capsule, circle, inset, polygon, rect, union } from '../geom/region';
import { linear } from '../geom/scale';
import { segment } from '../geom/support';

describe('region — rect and circle', () => {
  it('rect: edges inside, distance outside, depth inside', () => {
    const r = rect(100, 100, 510, 80); // the bdFestival table: 510 wide
    expect(r.contains([605, 150])).toBe(true);
    expect(r.contains([610, 180])).toBe(true);
    expect(r.distance([620, 200])).toBeCloseTo(Math.hypot(10, 20), 12);
    expect(r.distance([300, 150])).toBe(0);
    expect(r.depth([300, 150])).toBe(30);
    expect(r.centre).toEqual([355, 140]);
    expect(rect(10, 10, -10, -10).bbox).toEqual([0, 0, 10, 10]);
  });
  it('circle', () => {
    const c = circle([0, 0], 10);
    expect(c.contains([6, 8])).toBe(true);
    expect(c.distance([0, 15])).toBe(5);
    expect(c.depth([0, 4])).toBe(6);
  });
});

describe('region — polygon', () => {
  const L = polygon([
    [0, 0],
    [100, 0],
    [100, 40],
    [40, 40],
    [40, 100],
    [0, 100],
  ]); // an L, not convex
  it('inside / outside a non-convex polygon, with distances', () => {
    expect(L.contains([20, 80])).toBe(true);
    expect(L.contains([80, 20])).toBe(true);
    expect(L.contains([80, 80])).toBe(false);
    expect(L.distance([80, 80])).toBe(40);
    expect(L.distance([70, 50])).toBe(10);
    expect(L.distance([20, 20])).toBe(0);
    expect(L.depth([20, 20])).toBe(20);
    expect(L.contains([100, 20])).toBe(true); // on an edge
    expect(L.distance([-30, -40])).toBe(50);
  });
  it('its centre is the area centroid', () => {
    const sq = polygon([
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
    ]);
    expect(sq.centre).toEqual([5, 5]);
    expect(L.bbox).toEqual([0, 0, 100, 100]);
  });
});

describe('region — thin sides and bands', () => {
  it('capsule: a thin side is hit, never under 28 wide', () => {
    const c = capsule([0, 0], [300, 0], 4);
    expect(c.radius).toBe(14);
    expect(c.contains([150, 13])).toBe(true);
    expect(c.contains([150, 15])).toBe(false);
    expect(c.distance([150, 20])).toBe(6);
    expect(c.distance([310, 0])).toBe(0);
    expect(c.distance([324, 0])).toBe(10);
    expect(c.depth([150, 4])).toBe(10);
  });
  it('arcBand: inside the ring piece, outside by radius or by an end', () => {
    const a = arcBand([0, 0], 50, 100, 0, 90); // the upper right quarter on screen
    expect(a.contains([50, -50])).toBe(true);
    expect(a.contains([50, 50])).toBe(false);
    expect(a.distance([0, -120])).toBe(20); // along the 90° side, beyond r1
    expect(a.distance([0, -30])).toBe(20);
    expect(a.distance([70, 10])).toBe(10); // below the 0° end
    expect(a.depth([75, 0])).toBe(0); // on the 0° side
    expect(a.depth([Math.SQRT1_2 * 75, -Math.SQRT1_2 * 75])).toBeCloseTo(25, 9);
    expect(a.bbox).toEqual([0, -100, 100, 0]);
    const ring = arcBand([0, 0], 50, 100, 0, 360);
    expect(ring.contains([0, 75])).toBe(true);
    expect(ring.distance([0, 10])).toBe(40);
  });
  it('band: a stretch of a ruler between two values', () => {
    const r = ruler({ support: segment([0, 0], [600, 0]), scale: linear({ per: 60 }) });
    const b = band(2, 5, r, { width: 30 });
    expect(b.contains([200, 10])).toBe(true);
    expect(b.contains([200, 20])).toBe(false);
    expect(b.contains([100, 0])).toBe(false);
    expect(b.distance([200, 25])).toBe(10);
    expect(b.distance([60, 0])).toBe(45);
    expect(b.depth([210, 0])).toBe(15);
    expect(b.centre[0]).toBeCloseTo(210, 9);
  });
});

describe('region — union and inset', () => {
  it('union: any of them', () => {
    const u = union(rect(0, 0, 10, 10), circle([100, 0], 5));
    expect(u.contains([100, 4])).toBe(true);
    expect(u.contains([50, 0])).toBe(false);
    expect(u.distance([50, 0])).toBe(40);
    expect(u.bbox).toEqual([0, -5, 105, 10]);
  });
  it('inset: a reach pad grows it, a positive k shrinks it', () => {
    const r = rect(0, 0, 100, 100);
    const pad = inset(r, -20);
    expect(pad.contains([110, 50])).toBe(true);
    expect(pad.contains([125, 50])).toBe(false);
    expect(pad.distance([125, 50])).toBe(5);
    expect(pad.depth([110, 50])).toBe(10);
    const core = inset(r, 20);
    expect(core.contains([10, 50])).toBe(false);
    expect(core.contains([30, 50])).toBe(true);
    expect(core.distance([10, 50])).toBe(10);
    expect(core.distance([-10, 50])).toBe(30);
    expect(core.bbox).toEqual([20, 20, 80, 80]);
  });
});
