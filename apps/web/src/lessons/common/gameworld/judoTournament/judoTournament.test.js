// « Le tournoi de judo »: the scene box, the pale decor (A2), the tatami's arithmetic, where each piece stands (the
// strip and its slot, the square that sticks out, the corners he drags, the rack and its slots), the fiche's lab.
import { describe, expect, it } from 'vitest';
import {
  BIG_SIDES,
  H,
  POST_SIDES,
  RACK,
  T0,
  TROLLEY_DROP,
  U,
  W,
  XS,
  XU,
  bigHandle,
  cutSlots,
  cutSvg,
  diffOf,
  growSlots,
  growSvg,
  gymSvg,
  isFlat,
  overAt,
  polyTex,
  postHandle,
  productOf,
  squareOf,
  stripHome,
  stripSlot,
  sumTex,
  swapSvg,
  zoneSvg,
  rootOf,
} from './field';
import { labLines } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const inside = ([x, y], m = 0) => x >= m && x <= W - m && y >= m && y <= H - m;

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    const fills = [...gymSvg().matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(2);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
});

describe('the tatami’s arithmetic', () => {
  it('a sum times a difference, a square, written as on paper', () => {
    expect(diffOf(3)).toEqual({ a2: 1, a1: 0, a0: -9 });
    expect(diffOf(7, 2)).toEqual({ a2: 4, a1: 0, a0: -49 });
    expect(squareOf(3)).toEqual({ a2: 1, a1: 6, a0: 9 });
    expect(squareOf(-5)).toEqual({ a2: 1, a1: -10, a0: 25 });
    expect(productOf(2, 5)).toEqual({ a2: 1, a1: 7, a0: 10 });
    expect([polyTex(diffOf(3)), polyTex(squareOf(-3)), polyTex(diffOf(7, 2))]).toEqual([
      'x^2 - 9',
      'x^2 - 6x + 9',
      '4x^2 - 49',
    ]);
    expect([sumTex(3), sumTex(-2), sumTex(7, 2)]).toEqual(['x + 3', 'x - 2', '2x + 7']);
    expect([rootOf(16), rootOf(49), rootOf(10)]).toEqual([4, 7, null]);
    // the two forms agree for every x: the mats are only moved
    const polyAt = ({ a2 = 0, a1 = 0, a0 = 0 }, v) => a2 * v * v + a1 * v + a0;
    for (let x = 4; x <= 12; x++) {
      expect((x + 3) * (x - 3)).toBe(polyAt(diffOf(3), x));
      expect((x + 3) ** 2).toBe(polyAt(squareOf(3), x));
      expect((x - 3) ** 2).toBe(polyAt(squareOf(-3), x));
    }
  });
});

describe('where the pieces stand', () => {
  it('place A: the strip leaves the right side and lies under the tatami; what sticks out is b by b', () => {
    for (const b of [2, 3, 4, 5, 6]) {
      const [hx, hy] = stripHome(b);
      expect(hx + (b * U) / 2).toBe(T0.x + XU); // its right edge is the tatami's
      expect(hy).toBe(T0.y + XU / 2);
      const [sx, sy] = stripSlot(b);
      expect(sy - (b * U) / 2).toBe(T0.y + XU); // its top edge is the tatami's bottom
      expect(sx).toBe(T0.x + XU / 2);
      expect(isFlat(hy)).toBe(false);
      expect(isFlat(sy)).toBe(true);
      const [ox, oy] = overAt(b);
      expect([ox + (b * U) / 2, oy - (b * U) / 2]).toEqual([T0.x + XU, T0.y + XU]);
      expect(XU - b * U).toBeGreaterThan(40); // the tatami keeps a width one can see
      expect(inside([sx, sy + (b * U) / 2], 10)).toBe(true);
    }
    expect(inside(TROLLEY_DROP, 40)).toBe(true);
    expect(swapSvg({ b: 3 })).toContain('x − 3');
    expect(swapSvg({ b: 3, moved: true, gone: true })).toContain('x + 3');
    expect(swapSvg({ b: 3, moved: true, gone: true })).toContain('data-jd-hole');
    expect(swapSvg({ b: 3, moved: true, gone: true, side: '2x', blocks: 2 })).toContain('2x + 3');
  });
  it('place B: the post’s corner snaps one metre at a time, the big square’s one x at a time', () => {
    for (const c of POST_SIDES) {
      const [x, y] = postHandle(c);
      expect([T0.x + XU - x, T0.y + XU - y]).toEqual([c * U, c * U]);
      expect(c * U).toBeLessThan(XU);
    }
    for (const k of BIG_SIDES) {
      const [x, y] = bigHandle(k);
      expect([x - T0.x, y - T0.y]).toEqual([k * XS, k * XS]);
      expect(inside([x, y], 20)).toBe(true);
    }
    // two neighbouring snaps are far enough apart to be told by the hand
    expect(Math.hypot(U, U)).toBeGreaterThan(40);
    expect(zoneSvg({ c: 4 })).toContain('data-jd-mats="post"');
    expect(zoneSvg({ c: 4, rebuilt: true })).toContain('x + 4');
    expect(zoneSvg({ c: 4, rebuilt: true })).toContain('x − 4');
  });
  it('place C: two strips and a corner fill the outline; two films overlap on the corner', () => {
    // the square he BUILDS (b = 3) never reaches the rack; a bigger one is only shown, the rack put away
    expect(T0.x + XU + 3 * U).toBeLessThan(630);
    for (const b of [2, 3, 4, 5, 7]) {
      const g = growSlots(b);
      expect(g.right[0] - (b * U) / 2).toBe(T0.x + XU);
      expect(g.bottom[1] - (b * U) / 2).toBe(T0.y + XU);
      expect(g.corner).toEqual([g.right[0], g.bottom[1]]);
      expect(inside([T0.x + XU + b * U, T0.y + XU + b * U], 2)).toBe(true);
      const c = cutSlots(b);
      expect(c.right[0] + (b * U) / 2).toBe(T0.x + XU);
      expect(c.bottom[1] + (b * U) / 2).toBe(T0.y + XU);
    }
    expect(inside(RACK.strip, 40) && inside(RACK.corner, 40)).toBe(true);
    expect(growSvg({ b: 3, laid: { right: true } })).not.toContain('data-jd-mats="corner"');
    expect(growSvg({ b: 3, laid: { right: true, bottom: true, corner: true } })).toContain('data-jd-mats="corner"');
    expect(cutSvg({ b: 3, laid: { right: true } })).not.toContain('data-jd-twice');
    expect(cutSvg({ b: 3, laid: { right: true, bottom: true } })).toContain('data-jd-twice');
  });
});

describe('the fiche’s lab', () => {
  it('writes each window’s identity with his number', () => {
    expect(labLines(4, 'somme-difference')).toEqual(['$(x + 4)(x - 4) = x^2 - 4x + 4x - 16$', '$= x^2 - 16$']);
    expect(labLines(4, 'factoriser')).toEqual(['$x^2 - 16 = x^2 - 4^2$', '$= (x + 4)(x - 4)$']);
    expect(labLines(4, 'carres')).toEqual(['$(x + 4)^2 = x^2 + 8x + 16$', '$(x - 4)^2 = x^2 - 8x + 16$']);
  });
});
