// « La galerie des nombres » — the mathematics of the three machines, PURE: each builder is right (checked against
// plain arithmetic), refuses what it cannot play, and NO sentence said after a wrong answer names the right one.
import { describe, it, expect } from 'vitest';
import { fnOf, curveOf, substTex, productOf, checkOf, namesNumber, nTex } from './functions';

const G = {
  name: 'g',
  ops: [
    ['times', 4],
    ['plus', 3],
  ],
  unit: '€',
  x: 'menus',
};
const K = {
  name: 'k',
  ops: [
    ['times', 3],
    ['minus', 2],
  ],
};
const BAT = {
  name: 'f',
  tex: '5x(8 - x)',
  f: (x) => 5 * x * (8 - x),
  xMax: 8,
  yMax: 90,
  yStep: 10,
  snap: 5,
  xUnit: 'h',
  yUnit: '%',
  xLabel: 'heures',
  yLabel: 'batterie (%)',
  what: 'la batterie',
};

describe('fnOf', () => {
  it('computes the two modules in order', () => {
    const g = fnOf(G);
    expect(g.f(3)).toBe(15);
    expect(g.run(3)).toEqual([3, 12, 15]);
    expect(g.f(7)).toBe(31);
    expect(g.f(-2)).toBe(-5);
  });
  it('writes the expression, the mapping, the call and the calculation', () => {
    const g = fnOf(G);
    expect(g.expr).toBe('4x + 3');
    expect(g.maps).toBe('g : x \\mapsto 4x + 3');
    expect(g.call(3)).toBe('g(3)');
    expect(g.calc(3)).toBe('g(3) = 4 \\times 3 + 3 = 15');
    expect(g.calc(-2)).toBe('g(-2) = 4 \\times (-2) + 3 = -5');
    expect(g.firstExpr).toBe('4x');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['plus', 3],
          ['times', 4],
        ],
      }).expr,
    ).toBe('4(x + 3)');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['plus', 3],
          ['times', 4],
        ],
      }).calc(2),
    ).toBe('h(2) = 4 \\times (2 + 3) = 20');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['minus', 1],
          ['plus', 3],
        ],
      }).expr,
    ).toBe('x + 2');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['div', 2],
          ['plus', 1],
        ],
      }).expr,
    ).toBe('\\dfrac{x}{2} + 1');
    expect(
      fnOf({
        name: 'h',
        ops: [
          ['plus', 1],
          ['div', 2],
        ],
      }).expr,
    ).toBe('\\dfrac{x + 1}{2}');
    expect(fnOf(K).expr).toBe('3x - 2');
  });
  it('undoes the last operation first', () => {
    const g = fnOf(G);
    expect(g.inverse).toEqual([
      ['minus', 3],
      ['div', 4],
    ]);
    expect(g.antecedent(31)).toBe(7);
    expect(g.steps(31)).toBe('4x + 3 = 31 \\qquad 4x = 28 \\qquad x = 7');
    expect(fnOf(K).antecedent(19)).toBe(7);
  });
  it('refuses what it cannot play', () => {
    expect(() => fnOf({ name: 'g', ops: [['times', 4]] })).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 4],
          ['plus', 3],
          ['plus', 1],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['pow', 2],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 0],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 1],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        name: 'g',
        ops: [
          ['times', 2.5],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() =>
      fnOf({
        ops: [
          ['times', 2],
          ['plus', 3],
        ],
      }),
    ).toThrow();
    expect(() => fnOf({ ...G, labels: ['un'] })).toThrow();
  });
});

describe('namesNumber — the guard of every sentence', () => {
  it('finds a number as a whole token only', () => {
    expect(namesNumber('$g(3) = 15$', 15)).toBe(true);
    expect(namesNumber('$7{,}75$', 7)).toBe(false);
    expect(namesNumber('$7{,}75$', 7.75)).toBe(true);
    expect(namesNumber('$17$', 7)).toBe(false);
    expect(namesNumber('$-4$', 4)).toBe(false);
    expect(namesNumber('$-4$', -4)).toBe(true);
    expect(namesNumber('$8 - 3$', 3)).toBe(true);
    expect(namesNumber('$1\\,000$', 1000)).toBe(true);
  });
});

describe('the battery', () => {
  it('curveOf: the points, the antecedents', () => {
    const c = curveOf(BAT);
    expect(c.pts).toEqual([0, 35, 60, 75, 80, 75, 60, 35, 0]);
    expect(c.antecedents(60)).toEqual([2, 6]);
    expect(c.antecedents(75)).toEqual([3, 5]);
    expect(c.antecedents(80)).toEqual([4]);
    expect(c.yTicks).toHaveLength(10);
  });
  it('curveOf: refuses a point off the snap or off the wall', () => {
    expect(() => curveOf({ ...BAT, snap: 10 })).toThrow(); // 35, 75 are not multiples of 10
    expect(() => curveOf({ ...BAT, yMax: 70 })).toThrow();
    expect(() => curveOf({ ...BAT, f: (x) => x - 1 })).toThrow();
    expect(() => curveOf({ ...BAT, xMax: 1 })).toThrow();
    expect(() => curveOf({ ...BAT, yMax: 95 })).toThrow();
  });
  it('substTex: the calculation with a number in place of x', () => {
    expect(substTex('5x(8 - x)', 3)).toBe('5 \\times 3 \\times (8 - 3)');
    expect(substTex('x^{2} + 1', -2)).toBe('(-2)^{2} + 1');
    expect(substTex('\\text{max}(x)', 2)).toBe('\\text{max}(2)');
  });
});

describe('the reverse', () => {
  it('productOf: the two zeros, the factors at x, refused off the grid', () => {
    const p = productOf({
      name: 'h',
      factors: [
        [1, -3],
        [2, 8],
      ],
    });
    expect(p.zeros).toEqual([3, -4]);
    expect(p.tex).toBe('(x - 3)(2x + 8)');
    expect(p.at(2)).toEqual([-1, 12, -12]);
    expect(p.at(3)[2]).toBe(0);
    expect(
      productOf({
        factors: [
          [1, 0],
          [1, 2],
        ],
      }).tex,
    ).toBe('x(x + 2)');
    expect(() =>
      productOf({
        factors: [
          [1, -3],
          [1, -3],
        ],
      }),
    ).toThrow();
    expect(() =>
      productOf({
        factors: [
          [2, -3],
          [1, 1],
        ],
      }),
    ).toThrow(); // 1,5 is not on a grid of 1
    expect(
      productOf({
        factors: [
          [2, -3],
          [1, 1],
        ],
        step: 0.5,
      }).zeros,
    ).toEqual([1.5, -1]);
    expect(() =>
      productOf({
        factors: [
          [1, -9],
          [1, 1],
        ],
      }),
    ).toThrow(); // 9 > max
    expect(() =>
      productOf({
        factors: [
          [0, 1],
          [1, 1],
        ],
      }),
    ).toThrow();
  });
  it('checkOf: exact or not, and what the kiosk shows', () => {
    expect(checkOf(G, 31, 7)).toEqual({ out: 31, exact: true, x: 7 });
    expect(checkOf(G, 18, 3.5)).toEqual({ out: 17, exact: false, x: 3.75 });
    expect(() => checkOf(G, 18, NaN)).toThrow();
  });
});

describe('numbers', () => {
  it('nTex: French comma, long decimals cut', () => {
    expect(nTex(7.75)).toBe('7{,}75');
    expect(nTex(1 / 3)).toBe('0{,}33\\ldots');
    expect(nTex(-4)).toBe('-4');
  });
});
