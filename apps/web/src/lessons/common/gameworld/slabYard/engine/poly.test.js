// The written mathematics of the slab yard (poly.js): what the bottom line writes, what a list of slabs is worth, and
// the expansion the claims of a lesson are built on — checked against values computed here, at several x.
import { describe, it, expect } from 'vitest';
import {
  sum,
  poly,
  side,
  num,
  term,
  S,
  many,
  exprOf,
  reduce,
  valueAt,
  witness,
  expand,
  same,
  tx,
  m,
  numT,
  sumT,
  polyT,
  sideT,
  termT,
  exprT,
  plain,
} from './poly';

describe('writing a sum', () => {
  it('writes terms in the order given, with the minus sign U+2212, never reducing', () => {
    expect(
      sum([
        [7, 'x'],
        [-3, 'x'],
        [-5, ''],
      ]),
    ).toBe('7x − 3x − 5');
    expect(
      sum([
        [-1, 'x'],
        [8, ''],
      ]),
    ).toBe('−x + 8');
    expect(
      sum([
        [0, 'x'],
        [0, ''],
      ]),
    ).toBe('0');
    expect(poly(1, -2, 1)).toBe('x² − 2x + 1');
    expect(poly(0, 0, -4)).toBe('−4');
    expect(term(1, 'x', false)).toBe(' + x');
    expect(side(-3)).toBe('x − 3');
    expect(num(-2.5)).toBe('−2,5');
  });
});

describe('slabs', () => {
  const list = [S('sq'), S('strip'), S('strip', true), ...many(3, 'unit', true)];
  it('writes a list as it lies and reduces it', () => {
    expect(exprOf(list)).toBe('x² + x − x − 3');
    expect(reduce(list)).toEqual([1, 0, -3]);
    expect(exprOf([])).toBe('0');
  });
  it('a witness is a value of x where two different expressions differ', () => {
    const [c, d] = [
      [1, 0, -3],
      [1, 1, -3],
    ];
    const x = witness(c, d);
    expect(valueAt(c, x)).not.toBe(valueAt(d, x));
    expect(same(c, c)).toBe(true);
    expect(same(c, d)).toBe(false);
  });
});

describe('expand Σ k·Π(a·x + b)', () => {
  const at = (terms, x) => terms.reduce((s, { k, f }) => s + k * f.reduce((p, [a, b]) => p * (a * x + b), 1), 0);
  const cases = [
    [
      { k: 7, f: [[1, 0]] },
      { k: -1, f: [[3, 5]] },
    ],
    [{ k: -4, f: [[2, -1]] }],
    [
      {
        k: 1,
        f: [
          [1, 2],
          [1, -3],
        ],
      },
      { k: 5, f: [] },
    ],
    [
      {
        k: -2,
        f: [
          [3, 1],
          [-1, 4],
        ],
      },
    ],
  ];
  it('gives the coefficients whose value is the expression’s at every x', () => {
    for (const terms of cases) {
      const c = expand(terms);
      for (const x of [-3, -1, 0, 1, 2, 5]) expect(valueAt(c, x)).toBe(at(terms, x));
    }
  });
  it('refuses a degree above 2', () => {
    expect(
      expand([
        {
          k: 1,
          f: [
            [1, 0],
            [1, 0],
            [1, 0],
          ],
        },
      ]),
    ).toBe(null);
  });
});

describe('the TeX twins: what the student reads is typeset', () => {
  it('writes every formatter as TeX — the minus is « - », a square is « ^{2} », a decimal comma « {,} »', () => {
    expect(polyT(1, -2, 1)).toBe('x^{2} - 2x + 1');
    expect(
      sumT([
        [-3, 'x'],
        [5, ''],
      ]),
    ).toBe('-3x + 5');
    expect(sideT(-3)).toBe('x - 3');
    expect(numT(-2.5)).toBe('-2{,}5');
    expect(termT(-1, 'x²', false)).toBe(' - x^{2}');
    expect(exprT([S('sq'), ...many(2, 'unit', true)])).toBe('x^{2} - 2');
    expect(m('−(2x² + 3,5)')).toBe('$-(2x^{2} + 3{,}5)$');
  });
  it('is idempotent: TeX stays TeX', () => {
    for (const s of ['x^{2} - 1', '-3 \\times 4{,}5', '-(a + b) = -a - b']) expect(tx(s)).toBe(s);
    expect(tx(tx('x² − 2,5'))).toBe(tx('x² − 2,5'));
  });
  it('reads a marked sentence back as plain text, the way the engine writes it', () => {
    expect(plain('Le client annule $-(2x + 3)$ : il rend $x^{2} - 4$.')).toBe(
      'Le client annule −(2x + 3) : il rend x² − 4.',
    );
    expect(plain('$-3 \\times (-5) = +\\,15$ et $2{,}5$')).toBe('−3 × (−5) = + 15 et 2,5');
    expect(plain('$\\text{A} = \\dfrac{1}{2}$')).toBe('A = 1/2');
    // the plain writer and the TeX one say the same thing
    for (const c of [
      [1, -2, 1],
      [0, -6, 11],
      [-1, 0, 4],
    ])
      expect(plain(`$${polyT(...c)}$`)).toBe(poly(...c));
  });
});
