// The vault's mathematics, checked against values computed by hand.
import { describe, it, expect } from 'vitest';
import {
  F,
  add,
  sub,
  mul,
  div,
  compute,
  legal,
  why,
  step,
  exprT,
  lin,
  solve,
  zeros,
  squareCount,
  wholeRoot,
  fracT,
  fr,
} from './math';

describe('fractions', () => {
  it('are reduced, the sign on top', () => {
    expect(F(6, -8)).toEqual([-3, 4]);
    expect(F(0, 5)).toEqual([0, 1]);
    expect(add(F(1, 3), F(1, 6))).toEqual([1, 2]);
    expect(sub(F(1), F(1, 3))).toEqual([2, 3]);
    expect(mul(F(1, 4), F(2, 3))).toEqual([1, 6]);
    expect(div(F(3, 4), F(9, 8))).toEqual([2, 3]);
    expect(fracT(F(-1, 2))).toBe('-\\dfrac{1}{2}');
    expect(fr(-2.5)).toBe('−2,5');
  });
});
describe('a calculation step by step', () => {
  const E = [F(1, 2), '+', F(1, 3), '×', F(3, 4)];
  it('× before +', () => {
    expect(legal(E, 1)).toBe(false);
    expect(why(E, 1)).toMatch(/multiplication/);
    expect(legal(E, 3)).toBe(true);
    expect(step(E, 3)).toEqual([F(1, 2), '+', F(1, 4)]);
    expect(compute(E)).toEqual([3, 4]);
  });
  it('the bracket first, then left to right', () => {
    const B = [F(5, 6), '−', '(', F(1, 2), '+', F(1, 6), ')', '÷', F(2)];
    expect(legal(B, 1)).toBe(false);
    expect(legal(B, 7)).toBe(false);
    expect(legal(B, 4)).toBe(true);
    expect(step(B, 4)).toEqual([F(5, 6), '−', F(2, 3), '÷', F(2)]);
    expect(compute(B)).toEqual([1, 2]);
    const L = [F(7), '−', F(2), '−', F(1)];
    expect(legal(L, 3)).toBe(false);
    expect(compute(L)).toEqual([4, 1]);
    expect(exprT(B)).toContain('\\left(');
  });
});
describe('equations', () => {
  it('first degree, zeros of a product, x² = a', () => {
    expect(lin(3, -5)).toBe('3x - 5');
    expect(lin(1, 0)).toBe('x');
    expect(lin(-1, 4)).toBe('-x + 4');
    expect(solve(3, 5, 1, 11)).toEqual([3, 1]);
    expect(solve(2, 1, 2, 3)).toBe(null);
    expect(zeros([1, -2], [1, 3])).toEqual([
      [-3, 1],
      [2, 1],
    ]);
    expect(zeros([2, -1], [1, 0])).toEqual([
      [0, 1],
      [1, 2],
    ]);
    expect(zeros([1, -4], [2, -8])).toEqual([[4, 1]]);
    expect([squareCount(9), squareCount(0), squareCount(-9)]).toEqual([2, 1, 0]);
    expect([wholeRoot(49), wholeRoot(7)]).toEqual([7, null]);
  });
});
