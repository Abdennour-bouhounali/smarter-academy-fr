// « Le Grand Zoom » — the cable as HE cut it (`machines.js › cutPath`, PURE): what he sets is what the world shows, a
// too-short cut short of the anchor, a too-long one PAST it, hanging — never the right cable in its place.
import { describe, it, expect } from 'vitest';
import { cutPath, MIN_GAP } from './machines';

/** The last point of an absolute path (M and L only). */
const end = (d) => {
  const n = d.match(/-?[\d.]+/g).map(Number);
  return [n[n.length - 2], n[n.length - 1]];
};
// a triangle 6 × 2 drawn with 56 px a metre (the cable of « Le menuisier »), and a square side of 160 px
const CABLE = { ax: 340, ay: 600, bx: 340 + 6 * 56, by: 600 - 2 * 56, root: Math.sqrt(40) };
const SIDE = { ax: 340, ay: 600, bx: 500, by: 600, root: Math.sqrt(55) };

describe('cutPath: the cable he cut', () => {
  it('the right length reaches the anchor B, and nothing hangs', () => {
    for (const g of [CABLE, SIDE]) {
      const c = cutPath({ ...g, his: g.root });
      expect(end(c.d)).toEqual([g.bx, g.by]);
      expect(c.tip).toEqual([g.bx, g.by]);
      expect(c.over).toBe(0);
      expect(c.px).toBeCloseTo(c.full, 6);
    }
  });

  it('a too-LONG cut is drawn too long: it runs past B and hangs, at least MIN_GAP px more', () => {
    for (const [g, his] of [
      [CABLE, 6.33],
      [SIDE, 7.5],
      [CABLE, 8],
    ]) {
      const right = cutPath({ ...g, his: g.root });
      const c = cutPath({ ...g, his });
      expect(c.d).not.toBe(right.d);
      expect(c.px - c.full).toBeGreaterThanOrEqual(MIN_GAP - 1e-9);
      expect(c.over).toBeGreaterThan(0);
      expect(c.d.startsWith(`M${g.ax} ${g.ay}L${g.bx} ${g.by}L`)).toBe(true); // through B…
      const [x, y] = end(c.d);
      expect(c.tip).toEqual([x, y]);
      expect(y).toBeGreaterThan(g.by); // …and its loose end hangs below B
      expect(Math.hypot(x - g.bx, y - g.by)).toBeGreaterThan(14);
      // it stays in the window at 1366 × 768
      expect(x).toBeLessThan(1366);
      expect(y).toBeLessThan(768);
    }
  });

  it('a too-SHORT cut stops short of B, at least MIN_GAP px before it, on the line A → B', () => {
    for (const [g, his] of [
      [CABLE, 6.3],
      [SIDE, 7.4],
      [CABLE, 6.32],
    ]) {
      const c = cutPath({ ...g, his });
      const [x, y] = end(c.d);
      expect(c.over).toBe(0);
      expect(c.full - c.px).toBeGreaterThanOrEqual(MIN_GAP - 1e-9);
      expect(Math.hypot(x - g.bx, y - g.by)).toBeGreaterThanOrEqual(MIN_GAP - 0.2);
      // on the segment: the cross product with A → B is zero
      expect(Math.abs((x - g.ax) * (g.by - g.ay) - (y - g.ay) * (g.bx - g.ax))).toBeLessThan(60);
    }
  });

  it('a cut far from the root is drawn at its own scale', () => {
    const c = cutPath({ ...CABLE, his: CABLE.root / 2 });
    expect(c.px).toBeCloseTo(c.full / 2, 6);
  });
});
