// « Le festival de la BD »: the scene box, the pale decor (A2), the pieces and how they cancel, where each piece stands
// (the table, the note, the baskets, the board), the fiche's lab.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  BOARD,
  H,
  NOTE,
  SOURCES,
  TABLE,
  W,
  basketAt,
  boardSvg,
  cancelled,
  exprOf,
  exprTex,
  exprText,
  noteSpots,
  noteSvg,
  pileSvg,
  piecesOf,
  tableSpots,
  tentSvg,
  termAt,
} from './field';
import { benchOf, chainTex, labLines, productTex } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decor is PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    const fills = [...tentSvg().matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
    expect(fills.length).toBeGreaterThan(2);
    for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
  });
});

describe('the pieces', () => {
  it('ax + b is a cartons and b albums, blue when they arrive, red when they leave', () => {
    const p = piecesOf(3, -2);
    expect(p.filter((q) => q.t === 'x' && q.s === 1)).toHaveLength(3);
    expect(p.filter((q) => q.t === '1' && q.s === -1)).toHaveLength(2);
    expect(exprOf(p)).toEqual({ a: 3, b: -2 });
    expect(pileSvg(piecesOf(1, -1))).toContain('is-neg');
  });
  it('a blue and a red piece of the same kind leave together; other pieces stay', () => {
    expect(exprOf(cancelled([...piecesOf(7, 4), ...piecesOf(-2, -3)]))).toEqual({ a: 5, b: 1 });
    expect(cancelled([...piecesOf(2, 0), ...piecesOf(0, -2)])).toHaveLength(4);
  });
  it('an expression is written as on paper', () => {
    expect([
      exprTex({ a: -3, b: -5 }),
      exprTex({ a: 1, b: 2 }),
      exprTex({ a: 0, b: 4 }),
      exprTex({ a: -1, b: 0 }),
    ]).toEqual(['-3x - 5', 'x + 2', '4', '-x']);
    expect(exprText({ a: -3, b: 5 })).toBe('−3x + 5');
  });
});

describe('where the pieces stand', () => {
  it('the table holds nine cartons and twelve albums, all on its top', () => {
    const spots = tableSpots(piecesOf(9, 12));
    for (const [x] of spots) {
      expect(x - 24).toBeGreaterThanOrEqual(TABLE.x0);
      expect(x + 24).toBeLessThanOrEqual(TABLE.x1);
    }
  });
  it('the return note holds ten cartons and sixteen albums inside its sheet, each piece a handle', () => {
    const pile = [...piecesOf(-10, -16)];
    for (const [x, y] of noteSpots(pile)) {
      expect(x).toBeGreaterThan(NOTE.x);
      expect(x).toBeLessThan(NOTE.x + NOTE.w);
      expect(y).toBeGreaterThan(NOTE.y + 36);
      expect(y).toBeLessThan(NOTE.y + NOTE.h);
    }
    expect(noteSvg(piecesOf(-1, -1))).toContain('data-bd-pc="n1"');
    // the tray's sources sit under the note, beside the table
    for (const s of Object.values(SOURCES)) {
      expect(s.at[0]).toBeGreaterThan(TABLE.x1);
      expect(s.at[1]).toBeGreaterThan(NOTE.y + NOTE.h);
    }
  });
  it('the three baskets do not overlap and stay left of the slip', () => {
    for (let i = 0; i < 2; i++) expect(basketAt(i + 1)[0] - basketAt(i)[0]).toBeGreaterThan(148);
    expect(basketAt(2)[0] + 74).toBeLessThan(840 - 66);
  });
  it('the board’s two terms sit inside its plate; a term the chip reached is marked done', () => {
    for (const j of [0, 1]) {
      expect(termAt(j)[0] - 54).toBeGreaterThan(BOARD.x);
      expect(termAt(j)[0] + 54).toBeLessThan(BOARD.x + BOARD.w);
    }
    const b = boardSvg(-3, { a: 2, b: 5 }, [0]);
    expect(b.match(/is-done/g)).toHaveLength(1);
    expect(b).toContain('data-bd-term="1"');
  });
});

describe('the fiche’s lab', () => {
  it('writes what its window names, for any whole number he types', () => {
    expect(labLines(3, 'oppose')).toEqual(['$A = 3x + 4$', '$-A = -3x - 4$']);
    expect(labLines(3, 'parenthese')).toEqual(['$7x + 4 - (2x + 3) = 7x + 4 - 2x - 3$', '$= 5x + 1$']);
    expect(labLines(-2, 'parenthese')).toEqual(['$7x + 4 - (2x - 2) = 7x + 4 - 2x + 2$', '$= 5x + 6$']);
    expect(labLines(-3, 'facteur')).toEqual([
      '$-3 \\times 2x = -6x$ et $-3 \\times (-5) = 15$',
      '$-3(2x - 5) = -6x + 15$',
    ]);
  });
});

describe('the benches of the fiche', () => {
  it('every bench draws what it is given, and every challenge is won by his hand, never at the opening', () => {
    proveBench(
      benchOf({ kind: 'oppose' }),
      [
        { c: -3, d: -5 },
        { a: 4, b: -7, c: -4, d: 7 },
      ],
      [
        { a: 9, b: 9, c: 9, d: 9 },
        { a: -9, b: -9, c: 9, d: 9 },
        { a: 0, b: 0, c: 0, d: 0 },
      ],
    );
    proveBench(
      benchOf({ kind: 'parenthese' }),
      [
        { out: true, tc: true, td: true },
        { out: true, sign: 1 },
      ],
      [
        { c: 0, d: 0, out: true },
        { c: -6, d: -9, out: true, x: 0 },
        { a: 9, b: 0, c: 6, d: 9, out: true, x: 50 },
        { at: [300, 250] },
      ],
    );
    proveBench(
      benchOf({ kind: 'facteur' }),
      [{ k: -3 }, { k: -3, b: -5 }],
      [
        { k: 0, a: 0, b: 0 },
        { k: -6, a: -6, b: -6 },
        { k: 6, a: 6, b: 0 },
      ],
    );
  });
  it('the opposite empties the table, whatever A is; one sign changed leaves the other term twice', () => {
    const b = benchOf({ kind: 'oppose' });
    for (let a = -9; a <= 9; a += 3)
      for (let n = -8; n <= 9; n += 4) {
        const shown = b.draw({ ...b.first, a, b: n, c: -a, d: -n });
        expect(shown.tone, `${a}x + ${n}`).toBe('ok');
        expect(shown.formula.endsWith('= 0$')).toBe(true);
      }
    expect(b.draw({ a: 3, b: 5, c: -3, d: 5 }).formula).toBe('$(3x + 5) + (-3x + 5) = 10$');
  });
  it('the poured line equals the calculation only when every sign is right: the value of x says it too', () => {
    const b = benchOf({ kind: 'parenthese' });
    for (const sign of [-1, 1])
      for (const [c, d] of [
        [2, 3],
        [4, -6],
        [-5, 1],
      ])
        for (const tc of [false, true])
          for (const td of [false, true]) {
            const v = { ...b.first, c, d, sign, tc, td, out: true };
            const x = 11;
            const asked = 7 * x + 4 + sign * (c * x + d);
            const his = 7 * x + 4 + (tc ? -c : c) * x + (td ? -d : d);
            expect(b.draw(v).tone, JSON.stringify(v)).toBe(asked === his ? 'ok' : 'no');
          }
    // a bag let go above the table is not poured; let go on it, it is
    expect(b.settle({ ...b.first, at: [500, 100] }).out).toBe(false);
    expect(b.settle({ ...b.first, at: [500, 250] }).out).toBe(true);
  });
  it('a chain of terms and a product are written as on paper', () => {
    expect(
      chainTex([
        [7, 'x'],
        [0, ''],
        [-1, 'x'],
        [3, ''],
      ]),
    ).toBe('7x - x + 3');
    expect(chainTex([[0, 'x']])).toBe('0');
    expect([
      productTex(-1, { a: 2, b: 5 }),
      productTex(-3, { a: 2, b: -5 }),
      productTex(0, { a: 2, b: 5 }),
      productTex(4, { a: 0, b: -2 }),
    ]).toEqual(['-(2x + 5)', '-3(2x - 5)', '0 \\times (2x + 5)', '4 \\times (-2)']);
  });
});
