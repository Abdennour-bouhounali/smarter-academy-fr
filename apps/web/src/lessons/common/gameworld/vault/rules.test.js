// The vault's claims: true exactly on the right answer — judged by the kit's verifier (the server's rule).
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../kit/claims';
import { fractionOf, solutionOf, rootsOf, squareRootsOf, numbersOf } from './rules';

const ok = (ev) => verifyClaim(ev.claim);
describe('the claims of unit 4', () => {
  it('a fraction: equal and irreducible', () => {
    const f = fractionOf('k', [3, 6]);
    expect(ok(f([1, 2]))).toBe(true);
    expect(ok(f([3, 6]))).toBe(false);
    expect(ok(f([2, 3]))).toBe(false);
    expect(ok(f([null, 2]))).toBe(false);
    expect(ok(fractionOf('k', [40, 1], { at: [0, null] })([40]))).toBe(true);
    expect(f([1, 2]).key).toBe('k');
  });
  it('the solution of ax + b = cx + d', () => {
    const s = solutionOf('k', [5, -3, 2, 9]); // 5x − 3 = 2x + 9 → x = 4
    for (let v = -9; v <= 9; v++) expect(ok(s([v]))).toBe(v === 4);
    expect(ok(s([null]))).toBe(false);
    expect(ok(s([4.5]))).toBe(false);
  });
  it('the two zeros of a product, and of x² = a', () => {
    const r = rootsOf('k', [2, -6], [1, 5]); // (2x − 6)(x + 5) → 3 and −5
    for (let u = -6; u <= 6; u++)
      for (let v = -6; v <= 6; v++)
        expect(ok(r([u, v])), `${u} ${v}`).toBe(
          new Set([u, v]).size === 2 && [u, v].includes(3) && [u, v].includes(-5),
        );
    const q = squareRootsOf('k', 49);
    expect(ok(q([7, -7]))).toBe(true);
    expect(ok(q([7, 7]))).toBe(false);
    expect(ok(q([-7, 7]))).toBe(true);
    expect(ok(q([null, -7]))).toBe(false);
  });
  it('numbers typed, each in its place', () => {
    const nb = numbersOf('k', [12, 58, 7]);
    expect(ok(nb([12, 58, 7]))).toBe(true);
    for (const v of [
      [58, 12, 7],
      [12, 58, 8],
      [13, 57, 7],
      [12, 58, null],
      [12, 58, -7],
      [1012, 57, 7],
    ])
      expect(ok(nb(v)), String(v)).toBe(false);
    expect(ok(numbersOf('k', [17, 17])([17, 17]))).toBe(true);
    expect(ok(numbersOf('k', [17, 17])([17, 16]))).toBe(false);
  });
});
