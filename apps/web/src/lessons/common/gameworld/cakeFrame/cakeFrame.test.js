// « Le cadre extensible »: the scene box, the pale decor (A2), the frame's arithmetic, where each piece stands (the
// cake, its joints, the cards, the knife, the bin, the measuring frame's handle), the fiche's lab.
import { describe, expect, it } from 'vitest';
import {
  BIN,
  CAKE,
  CARD_HOME,
  H,
  KNIFE_HOME,
  STRIP_AT,
  STRIP_LINE,
  U,
  W,
  XU,
  X_VALUES,
  bakerySvg,
  cakeParts,
  cakeSvg,
  gridSvg,
  handleAt,
  jointAt,
  polyAt,
  polyTex,
  productOf,
  stripSvg,
  sumTex,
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
    const fills = [...bakerySvg().matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map(
      (m) => m[1],
    );
    expect(fills.length).toBeGreaterThan(2);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
});

describe('the frame’s arithmetic', () => {
  it('(x + p)(x + q) is x² + (p + q)x + pq, written as on paper', () => {
    expect(productOf(3, 2)).toEqual({ a2: 1, a1: 5, a0: 6 });
    expect(productOf(4, -1)).toEqual({ a2: 1, a1: 3, a0: -4 });
    expect(polyTex({ a2: 1, a1: 1, a0: -6 })).toBe('x^2 + x - 6');
    expect(polyTex({ a2: 1, a1: -5, a0: 4 })).toBe('x^2 - 5x + 4');
    expect(polyTex({ a2: 1, a1: 0, a0: -10 })).toBe('x^2 - 10');
    expect([sumTex(3), sumTex(-2)]).toEqual(['x + 3', 'x - 2']);
    expect(polyAt({ a2: 1, a1: 1, a0: -6 }, 10)).toBe(104);
  });
});

describe('the cake and its pieces', () => {
  const FRAMES = [
    [3, 2],
    [4, 1],
    [2, 5],
    [3, 3],
  ];
  it('every cake of the place fits on the scene, left of the cards and the knife', () => {
    for (const [p, q] of FRAMES)
      for (const part of cakeParts(p, q, { v: true, h: true })) {
        expect(part.x + part.w, `${p},${q}`).toBeLessThan(CARD_HOME(0)[0] - 120);
        expect(part.y + part.h, `${p},${q}`).toBeLessThan(H - 80);
      }
    for (let i = 0; i < 4; i++) expect(inside(CARD_HOME(i), 40)).toBe(true);
    expect(inside(KNIFE_HOME, 40)).toBe(true);
  });
  it('a piece measures its two sides: x is XU, a unit U', () => {
    const four = Object.fromEntries(cakeParts(3, 2, { v: true, h: true }).map((p) => [p.id, p]));
    expect([four.TL.w, four.TL.h]).toEqual([XU, XU]);
    expect([four.TR.w, four.TR.h]).toEqual([3 * U, XU]);
    expect([four.BL.w, four.BL.h]).toEqual([XU, 2 * U]);
    expect([four.BR.w, four.BR.h]).toEqual([3 * U, 2 * U]);
  });
  it('each joint is where its cut falls; a whole cake is one part', () => {
    const [vx] = jointAt(3, 2, 'v');
    const [, hy] = jointAt(3, 2, 'h');
    expect(vx).toBe(CAKE.x0 + XU);
    expect(hy).toBe(CAKE.y0 + XU);
    expect(cakeParts(3, 2).map((p) => p.id)).toEqual(['ALL']);
    expect(cakeSvg(3, 2, { cut: { v: true, h: true }, labels: { TL: 'x²' } })).toContain('is-named');
  });
  it('the strip of B is cut one unit from the top, and lies where the bin can take it', () => {
    expect(STRIP_LINE(4)[1]).toBe(CAKE.y0 + U);
    expect(STRIP_AT(4)[1]).toBeLessThan(CAKE.y0 + U);
    expect(stripSvg(...STRIP_AT(4), 4, 'strip')).toContain('−4');
    expect(inside(BIN, 40)).toBe(true);
  });
});

describe('the measuring frame of « Le contrôle »', () => {
  it('its handle stays on the scene for every value of x and every order checked', () => {
    for (const [p, q] of [
      [3, -2],
      [5, -1],
    ])
      for (const v of X_VALUES) {
        expect(inside(handleAt(v, p, q), 30), `${v}`).toBe(true);
        expect(handleAt(v, p, q)[0]).toBeLessThan(560);
      }
  });
  it('its sides say their values', () => {
    const svg = gridSvg(10, 3, -2);
    expect(svg).toContain('x + 3 = 13');
    expect(svg).toContain('x − 2 = 8');
  });
});

describe('the fiche’s lab', () => {
  it('writes the window’s calculation for his number', () => {
    expect(labLines(3, 'quatre-produits')[1]).toContain('x^2 + 5x + 6');
    expect(labLines(-4, 'preuve')[0]).toContain('(-4)(x + 2)');
    expect(labLines(1, 'signes')[1]).toContain('x^2 - 2x - 3');
    expect(labLines(10, 'controle').join(' ')).toContain('104');
  });
});
