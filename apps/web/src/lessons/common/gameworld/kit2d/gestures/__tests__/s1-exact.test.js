// KIT2D GESTURES S1 — geom/exact.js: fractions of integers, decimal strings shifted without a float (§5.4).
import { describe, expect, it } from 'vitest';
import {
  add,
  cmp,
  decimalOf,
  decimals,
  div,
  eq,
  fix,
  frac,
  fracOf,
  fracText,
  gcd,
  isFrac,
  mul,
  neg,
  sciOf,
  shiftComma,
  sub,
  value,
} from '../geom/exact';

describe('exact — fractions', () => {
  it('reduced, d > 0', () => {
    expect(frac(6, -8)).toEqual({ n: -3, d: 4 });
    expect(frac(0, 5)).toEqual({ n: 0, d: 1 });
    expect(gcd(-12, 18)).toBe(6);
    expect(() => frac(1, 0)).toThrow();
    expect(() => frac(0.5, 2)).toThrow();
    expect(isFrac({ n: 1, d: 2 })).toBe(true);
    expect(isFrac(0.5)).toBe(false);
  });
  it('arithmetic stays exact where floats do not', () => {
    expect(add(0.1, 0.2)).toEqual({ n: 3, d: 10 });
    expect(eq(add(0.1, 0.2), 0.3)).toBe(true);
    expect(sub(frac(1, 2), frac(1, 3))).toEqual({ n: 1, d: 6 });
    expect(mul(frac(2, 3), frac(9, 4))).toEqual({ n: 3, d: 2 });
    expect(div(frac(1, 2), frac(3, 4))).toEqual({ n: 2, d: 3 });
    expect(neg(frac(1, 2))).toEqual({ n: -1, d: 2 });
    expect(cmp(frac(2, 3), frac(3, 5))).toBe(1);
    expect(value(frac(3, 8))).toBe(0.375);
    expect(() => div(1, 0)).toThrow();
  });
  it('fracOf reads decimals exactly, French or not', () => {
    expect(fracOf('0,35')).toEqual({ n: 7, d: 20 });
    expect(fracOf(1.25)).toEqual({ n: 5, d: 4 });
    expect(fracOf('−2')).toEqual({ n: -2, d: 1 });
    expect(fracOf(1e-7)).toEqual({ n: 1, d: 10000000 });
  });
  it('text and decimal writing', () => {
    expect(fracText(frac(-1, 2))).toBe('−1/2');
    expect(fracText(frac(4, 2))).toBe('2');
    expect(decimalOf(frac(3, 4))).toBe('0,75');
    expect(decimalOf(frac(-7, 20))).toBe('-0,35');
    expect(decimalOf(frac(5, 1))).toBe('5');
    expect(decimalOf(frac(1, 3))).toBeNull();
  });
});

describe('exact — decimals of a float', () => {
  it('decimals and fix', () => {
    expect(decimals(0.1)).toBe(1);
    expect(decimals(12)).toBe(0);
    expect(decimals(1e-7)).toBe(7);
    expect(decimals(2.5e-8)).toBe(9);
    expect(decimals(0.1 * 3)).toBe(17);
    expect(fix(0.1 * 3, 1)).toBe(0.3);
  });
});

describe('exact — the comma moved on strings', () => {
  it('shiftComma', () => {
    expect(shiftComma('3200000', -6)).toBe('3,2');
    expect(shiftComma('3,2', 4)).toBe('32000');
    expect(shiftComma('3,2', -4)).toBe('0,00032');
    expect(shiftComma('0,00032', 4)).toBe('3,2');
    expect(shiftComma('-1,5', 1)).toBe('-15');
    expect(shiftComma('1 200', -2)).toBe('12');
    expect(shiftComma('0', 5)).toBe('0');
    expect(() => shiftComma('abc', 1)).toThrow();
  });
  it('sciOf', () => {
    expect(sciOf('3200000')).toEqual({ mantissa: '3,2', exp: 6, text: '3,2 × 10^6' });
    expect(sciOf('0,00032')).toEqual({ mantissa: '3,2', exp: -4, text: '3,2 × 10^−4' });
    expect(sciOf('7')).toMatchObject({ mantissa: '7', exp: 0 });
    expect(sciOf('-45,6')).toMatchObject({ mantissa: '-4,56', exp: 1 });
    expect(sciOf('0')).toMatchObject({ mantissa: '0', exp: 0 });
  });
});
