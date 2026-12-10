// Roots in whole numbers (root.js). Every root is recomputed here by hand.
import { describe, it, expect } from 'vitest';
import { decTex, decText, flooredOf, isqrt, isSquare, roundedOf } from './root';

describe('root: roots in whole numbers', () => {
  it('the whole part, the cut and the rounding — never a float', () => {
    expect([isqrt(0), isqrt(24), isqrt(25), isqrt(26), isqrt(143)]).toEqual([0, 4, 5, 5, 11]);
    // √30 = 5,4772… ; √20 = 4,4721… ; √90 = 9,4868… ; √50 = 7,0710…
    expect([flooredOf(30, 1), roundedOf(30, 1), roundedOf(30, 2), roundedOf(30, 0)]).toEqual([54, 55, 548, 5]);
    expect([roundedOf(20, 1), roundedOf(90, 0), roundedOf(90, 2), roundedOf(50, 2), roundedOf(50, 1)]).toEqual([
      45, 9, 949, 707, 71,
    ]);
    for (let r = 2; r < 144; r += 1)
      for (const p of [0, 1, 2]) expect(roundedOf(r, p), `√${r}, ${p}`).toBe(Math.round(Math.sqrt(r) * 10 ** p));
  });
  it('a perfect square is told from the others', () => {
    expect([0, 1, 4, 9, 144].every(isSquare)).toBe(true);
    expect([2, 3, 8, 15, 143].some(isSquare)).toBe(false);
  });
  it('numbers as the screen writes them', () => {
    expect([decTex(55, 1), decTex(707, 2), decTex(5, 0), decTex(50, 1), decTex(3025, 2, true)]).toEqual([
      '5{,}5',
      '7{,}07',
      '5',
      '5{,}0',
      '30{,}25',
    ]);
    expect(decTex(1960000, 2, true)).toBe('19\\,600');
    expect([decText(55, 1), decText(3025, 2, true), decText(50, 1, true)]).toEqual(['5,5', '30,25', '5']);
    expect(decText(1960000, 2, true)).toBe('19\u202f600');
  });
});
