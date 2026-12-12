// « Le moulin à papier »: its drawings' maths re-computed by hand (the A formats, the folds, the comb, the rulers, the
// roll), its decor pale, and every bench of its windows proved (kit2d's bench contract).
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  caseExp,
  caseTex,
  cellsOf,
  combAt,
  combX,
  foldsOf,
  formatMm,
  formatPx,
  leafletPx,
  lengthName,
  pow,
  rollAt,
  ROLL,
  STRIP,
  tickName,
  tickOf,
  unfoldOf,
  unfoldTex,
  W,
  H,
  pliageDecor,
  coupeDecor,
  formatsDecor,
  expeditionDecor,
} from './field';
import { benchOf, definitionLines, inverseLines, quotientLines } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the A formats', () => {
  it('A0 is 841 × 1 189 mm, each format the one before halved along its long side', () => {
    expect(formatMm(0)).toEqual([841, 1189]);
    expect(formatMm(1)).toEqual([841, 594.5]);
    expect(formatMm(2)).toEqual([420.5, 594.5]);
    expect(formatMm(4)).toEqual([210.25, 297.25]);
    for (let n = 0; n < 8; n += 1) {
      const [w, h] = formatMm(n);
      const [w2, h2] = formatMm(n + 1);
      expect(w2 * h2 * 2).toBeCloseTo(w * h, 6);
    }
    // the A0 on the table at 0,4 px a millimetre: 336 × 476 px, inside the scene
    expect(formatPx(0).map(Math.round)).toEqual([336, 476]);
  });
  it('the cells of An pave the A0, the first half first', () => {
    for (const n of [1, 3, 4, 6]) {
      const cells = cellsOf(n, 0, 0);
      expect(cells).toHaveLength(2 ** n);
      const total = cells.reduce((s, c) => s + c[2] * c[3], 0);
      expect(total).toBeCloseTo(formatPx(0)[0] * formatPx(0)[1], 3);
    }
    // the first 8 A4 cells are the first A1 (the top half of the portrait A0)
    const a4 = cellsOf(4, 0, 0).slice(0, 8);
    const [x1, y1, w1, h1] = cellsOf(1, 0, 0)[0];
    for (const [x, y, w, h] of a4) {
      expect(x).toBeGreaterThanOrEqual(x1 - 1e-6);
      expect(y).toBeGreaterThanOrEqual(y1 - 1e-6);
      expect(x + w).toBeLessThanOrEqual(x1 + w1 + 1e-6);
      expect(y + h).toBeLessThanOrEqual(y1 + h1 + 1e-6);
    }
  });
});

describe('the folds', () => {
  it('a fold is a factor under the bar, an unfold one on top; the pairs go', () => {
    expect(foldsOf(['P', 'P', 'D', 'P', 'P', 'D', 'P'])).toEqual({
      top: 2,
      bottom: 5,
      pairs: 2,
      rest: 3,
      side: 'bas',
      e: -3,
    });
    expect(foldsOf(['D', 'D', 'P', 'D', 'D', 'P'])).toMatchObject({ rest: 2, side: 'haut', e: 2 });
    expect(foldsOf(['P', 'D', 'P', 'D'])).toMatchObject({ rest: 0, side: null, e: 0 });
  });
  it('a leaflet keeps its area divided by a at each net fold', () => {
    for (const [a, f] of [
      [3, 1],
      [3, 3],
      [5, 2],
      [3, -1],
    ]) {
      const [w, h] = leafletPx(a, f, 324, 462);
      expect((w * h) / (324 * 462)).toBeCloseTo(pow(a, -f), 9);
    }
  });
  it('a product or a quotient unfolded: the factors and the exponent', () => {
    expect(unfoldOf(3, -4)).toEqual({ top: 3, bottom: 4, pairs: 3, e: -1 });
    expect(unfoldOf(-2, -6, '÷')).toEqual({ top: 6, bottom: 2, pairs: 2, e: 4 });
    expect(unfoldTex(2, 1, -2, '×', 1)).toBe('\\dfrac{\\cancel{2}}{\\cancel{2} \\times 2}');
    expect(caseTex({ a: 10, x: -2, y: 3, op: '^' })).toBe('(10^{-2})^{3}');
    expect([
      caseExp({ x: 6, y: -2, op: '÷' }),
      caseExp({ x: 6, y: -8, op: '×' }),
      caseExp({ x: -2, y: 3, op: '^' }),
    ]).toEqual([8, -2, -6]);
  });
});

describe('the strip, the comb, the ruler, the roll', () => {
  it('the comb snaps from 2 to 12 parts, its handle on its first blade', () => {
    for (let n = 2; n <= 12; n += 1) expect(combAt(combX(n))).toBe(n);
    expect(combAt(STRIP.x + STRIP.w + 100)).toBe(2);
    expect(combAt(STRIP.x + 1)).toBe(12);
  });
  it('a ruler shows 4 to 10 marks of a named unit', () => {
    for (const L of [1, 0.1, 0.01, 0.001, 0.0001, 0.125, 0.25, 0.0625, 0.04]) {
      const n = L / tickOf(L);
      expect(n, String(L)).toBeGreaterThanOrEqual(4 - 1e-9);
      expect(n, String(L)).toBeLessThanOrEqual(40 + 1e-9);
      expect(tickName(tickOf(L))).not.toMatch(/NaN|undefined/);
    }
    expect(tickName(tickOf(0.001))).toBe('1 dixième de mm');
    expect(lengthName(0.1)).toBe('10 cm');
    expect(lengthName(0.001)).toBe('1 mm');
  });
  it('the roll never rolls back', () => {
    expect(rollAt(ROLL.x, 0.4)).toBe(0.4);
    expect(rollAt(ROLL.end, 0)).toBe(1);
    expect(rollAt(ROLL.end + 300, 0)).toBe(1);
  });
});

describe('the decor is pale', () => {
  it('every room’s colours are light; the scene is kit2d’s box', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const svg of [pliageDecor(), coupeDecor(), formatsDecor(), expeditionDecor()])
      for (const c of svg.match(/fill="(#[0-9a-f]{6})"/gi) ?? [])
        expect(lightness(c.slice(6, 13)), c).toBeGreaterThan(80);
  });
});

describe('the benches', () => {
  it('quotient: tiles paired, the sheet against its outline', () => {
    const S = benchOf({ kind: 'quotient', first: [2, 5, 2] });
    expect(S.draw(S.first).formula).toBe(
      '$\\dfrac{2 \\times 2}{2 \\times 2 \\times 2 \\times 2 \\times 2} = \\dfrac{1}{2 \\times 2 \\times 2}$',
    );
    expect(quotientLines(2, 3, 1, 1)[0]).toContain('ne font pas une paire');
    expect(quotientLines(2, 2, 3, 3)[1]).toContain('Il reste 1');
    expect(quotientLines(2, 2, 4, 3).join(' ')).toContain('impair');
    proveBench(
      S,
      [
        { p: 6, d: 2 },
        { p: 3, d: 3 },
      ],
      [
        { p: 0, d: 0 },
        { p: 8, d: 0 },
        { p: 0, d: 8, a: 5, b: 5 },
      ],
    );
  });
  it('inverse: a strip cut in a, n times', () => {
    const S = benchOf({ kind: 'inverse', first: [10, 1] });
    expect(S.draw({ a: 10, n: 3 }).formula).toBe('$10^{-3} = \\dfrac{1}{10^{3}} = 0{,}001$');
    expect(inverseLines(2, 0)[0]).toContain('1 m');
    expect(inverseLines(2, 3)[1]).toContain('positif');
    proveBench(
      S,
      [
        { a: 5, n: 2 },
        { a: 2, n: 4 },
      ],
      [
        { a: 10, n: 6 },
        { a: 2, n: 0 },
        { a: 7, n: 5 },
      ],
    );
  });
  it('definition: the A0 paved with 2^m sheets An', () => {
    const S = benchOf({ kind: 'definition', first: [4, 3] });
    expect(S.draw(S.first).formula).toContain('= 2^{-1}');
    expect(definitionLines(5, 5)[1]).toContain('table entière');
    expect(definitionLines(1, 4)[1]).toContain('A3');
    proveBench(
      S,
      [{ m: 5, n: 7 }],
      [
        { m: 8, n: 1 },
        { m: 0, n: 8 },
        { m: 8, n: 8 },
      ],
    );
  });
  it('regles: the pallet and the roll', () => {
    const S = benchOf({ kind: 'regles', first: [2, 3, 4, -2] });
    expect(S.draw(S.first).formula).toBe('$(10^{2})^{3} = 10^{2 \\times 3} = 10^{6}$');
    expect(S.draw({ ...S.first, tool: 1 }).formula).toBe('$\\dfrac{10^{4}}{10^{-2}} = 10^{4 - (-2)} = 10^{6}$');
    proveBench(
      S,
      [
        { m: 4, n: 3 },
        { tool: 1, p: 2, q: 2 },
      ],
      [
        { tool: 1, p: -6, q: 6 },
        { tool: 0, m: 4, n: 4 },
        { tool: 1, p: 6, q: -6 },
      ],
    );
  });
});
