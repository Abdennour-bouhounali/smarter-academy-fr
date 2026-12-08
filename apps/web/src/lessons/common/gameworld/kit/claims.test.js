import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CLAIM_KINDS, scaleClaim, verifyClaim } from './claims';

const api = (path) => fileURLToPath(new URL(`../../../../../../api/${path}`, import.meta.url));
const FIXTURE = JSON.parse(readFileSync(api('tests/Fixtures/game-claims.json'), 'utf8'));
const SERVER = readFileSync(api('app/Domain/GameWorld/ClaimVerifier.php'), 'utf8');

describe('the claims of a game answer — one rule for the browser and for the server', () => {
  it('knows exactly the kinds the server knows', () => {
    const list = /const KINDS = \[([^\]]+)\]/.exec(SERVER)[1];
    const server = [...list.matchAll(/'([a-zA-Z]+)'/g)].map((m) => m[1]);
    expect([...CLAIM_KINDS].sort()).toEqual(server.sort());
  });

  it('gives the SAME verdict as the server on the shared fixture, and every kind has rows of both verdicts', () => {
    expect(FIXTURE.cases.length).toBeGreaterThan(30);
    for (const c of FIXTURE.cases) expect(verifyClaim(c.claim), JSON.stringify(c.claim)).toBe(c.ok);
    for (const kind of CLAIM_KINDS) {
      const rows = FIXTURE.cases.filter((c) => c.claim.kind === kind);
      expect(
        rows.some((c) => c.ok),
        `${kind}: a row that is true`,
      ).toBe(true);
      expect(
        rows.some((c) => !c.ok),
        `${kind}: a row that is false`,
      ).toBe(true);
    }
  });

  it('a common divisor OTHER THAN 1 (`notOne: true`) refuses 1; only the boolean true asks for it, as on the server', () => {
    const c = { kind: 'commonDivisor', a: 85, b: 119 };
    expect(verifyClaim({ ...c, d: 1 })).toBe(true);
    expect(verifyClaim({ ...c, d: 1, notOne: true })).toBe(false);
    expect(verifyClaim({ ...c, d: 17, notOne: true })).toBe(true);
    expect(verifyClaim({ ...c, d: 1, notOne: 1 })).toBe(true);
  });

  it('a fraction with `op` states the calculation: its result a/b is computed from x/y op z/w, never taken as sent', () => {
    const c = { kind: 'fraction', op: '+', x: 5, y: 12, z: 1, w: 12, p: 1, q: 2 };
    expect(verifyClaim({ ...c, a: 6, b: 12 })).toBe(true);
    expect(verifyClaim({ ...c, a: 3, b: 6 })).toBe(true); // a/b may be sent in any equal writing
    // a wrong result sent by the browser, with the student's p/q equal to it: true without `op`, false with it
    expect(verifyClaim({ kind: 'fraction', a: 7, b: 12, p: 7, q: 12 })).toBe(true);
    expect(verifyClaim({ ...c, a: 7, b: 12, p: 7, q: 12 })).toBe(false);
    expect(verifyClaim({ ...c, op: '*', x: 4, y: 9, z: 3, w: 8, a: 12, b: 72, p: 1, q: 6 })).toBe(true);
    expect(verifyClaim({ ...c, op: '-', x: 1, y: 10, z: 7, w: 10, a: 6, b: 10, p: 3, q: 5 })).toBe(false); // negative
    // an op that is not one of the three strings is never right — an array is not '+' (the server reads it strictly)
    expect(verifyClaim({ ...c, a: 6, b: 12, op: ['+'] })).toBe(false);
    expect(verifyClaim({ ...c, a: 6, b: 12, op: 'constructor' })).toBe(false);
  });

  it('a scale holds for EVERY pair and names its direction; a decimal length travels as a natural of a smaller unit', () => {
    const c = { kind: 'scale', from: [680, 920], to: [425, 575] };
    expect(verifyClaim({ ...c, p: 5, q: 8, says: 'reduction' })).toBe(true);
    expect(verifyClaim({ ...c, p: 85, q: 136 })).toBe(true);
    expect(verifyClaim({ ...c, p: 8, q: 5 })).toBe(false); // the inverted k
    expect(verifyClaim({ ...c, p: 5, q: 8, says: 'enlargement' })).toBe(false);
    expect(verifyClaim({ ...c, to: [425, 576], p: 5, q: 8 })).toBe(false);
    expect(verifyClaim({ ...c, to: [42.5, 57.5], p: 5, q: 80 })).toBe(false);
    expect(verifyClaim({ ...c, from: { 0: 680, 1: 920, length: 2 }, p: 5, q: 8 })).toBe(false);
    expect(verifyClaim({ kind: 'scale', from: [7], to: [7], p: 2, q: 2 })).toBe(true);
    expect(verifyClaim({ kind: 'scale', from: [7], to: [7], p: 2, q: 2, says: null })).toBe(false);
  });

  it('`scaleClaim` reads the lengths exactly (« 42,5 », 2.75, « 7{,}5 ») and brings them to one unit', () => {
    const k4 = scaleClaim({ from: [68, 92], to: ['42,5', '57,5'], p: 5, q: 8, says: 'reduction' });
    // 42,5 = 85/2: the unit is the half
    expect(k4).toEqual({ kind: 'scale', from: [136, 184], to: [85, 115], p: 5, q: 8, says: 'reduction' });
    expect(verifyClaim(k4)).toBe(true);
    expect(scaleClaim({ from: ['99'], to: [2.75], p: 1, q: 36 })).toEqual({
      kind: 'scale',
      from: [396],
      to: [11],
      p: 1,
      q: 36,
    });
    // the student's 57,4 for MN: false; halves and quarters together take the quarter
    expect(verifyClaim(scaleClaim({ from: [68, 92], to: ['42,5', '57,4'], p: 5, q: 8 }))).toBe(false);
    expect(scaleClaim({ from: ['0,5', '7{,}5'], to: ['0,25', 1], p: 1, q: 2 }).from).toEqual([2, 30]);
    // what is not a number never makes a true claim
    expect(verifyClaim(scaleClaim({ from: ['abc'], to: [1], p: 1, q: 1 }))).toBe(false);
    expect(verifyClaim(scaleClaim({ from: [''], to: [''], p: 1, q: 1 }))).toBe(false);
  });

  it('the smallest common multiple (`ppcm`): of two numbers or more, never 0, a common multiple that is not the smallest is false', () => {
    const lcm = (ns) => {
      for (let m = 1; ; m += 1) if (ns.every((x) => m % x === 0)) return m;
    };
    // every pair up to 40 against a brute count
    for (let a = 1; a <= 40; a += 1)
      for (let b = 1; b <= 40; b += 1) {
        const m = lcm([a, b]);
        expect(verifyClaim({ kind: 'ppcm', a, b, m })).toBe(true);
        expect(verifyClaim({ kind: 'ppcm', a, b, m: 2 * m })).toBe(false);
        if (m > 1) expect(verifyClaim({ kind: 'ppcm', a, b, m: m - 1 })).toBe(false);
      }
    expect(verifyClaim({ kind: 'ppcm', a: 2, b: 3, more: [4, 5, 6], m: 60 })).toBe(true);
    expect(verifyClaim({ kind: 'ppcm', a: 8, b: 17, more: [20], m: 680 })).toBe(true);
    expect(verifyClaim({ kind: 'ppcm', a: 16, b: 20, m: 0 })).toBe(false);
    expect(verifyClaim({ kind: 'ppcm', a: 0, b: 20, m: 0 })).toBe(false);
    expect(verifyClaim({ kind: 'ppcm', a: 16, b: 20, more: [1, 1, 1, 1, 1], m: 80 })).toBe(false); // at most 6 numbers
    expect(verifyClaim({ kind: 'ppcm', a: 16, b: 20, more: [2.5], m: 80 })).toBe(false);
    // a multiple past 10^6 is never claimed right, even when it is the true one
    expect(verifyClaim({ kind: 'ppcm', a: 999983, b: 999979, m: 999983 * 999979 })).toBe(false);
  });

  it('a `poly` claim: a development or a factorization, true exactly when the two polynomials are equal', () => {
    const poly = (terms, out) => verifyClaim({ kind: 'poly', terms, out });
    // −(3x − 5) = −3x + 5; the sign error −3x − 5 is false
    expect(poly([{ k: -1, f: [[3, -5]] }], [0, -3, 5])).toBe(true);
    expect(poly([{ k: -1, f: [[3, -5]] }], [0, -3, -5])).toBe(false);
    // (x + 3)² = x² + 6x + 9; the forgotten middle term is false
    const square = [
      {
        k: 1,
        f: [
          [1, 3],
          [1, 3],
        ],
      },
    ];
    expect(poly(square, [1, 6, 9])).toBe(true);
    expect(poly(square, [1, 0, 9])).toBe(false);
    // against a brute evaluation at five points, for random products of two factors minus a constant
    let seed = 7;
    const rnd = () => ((seed = (seed * 48271) % 2147483647) % 41) - 20;
    for (let i = 0; i < 300; i += 1) {
      const [k, a, b, c, d, e] = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd()];
      const terms = [
        {
          k,
          f: [
            [a, b],
            [c, d],
          ],
        },
        { k: e, f: [] },
      ];
      const out = [k * a * c, k * (a * d + b * c), k * b * d + e];
      expect(poly(terms, out)).toBe(true);
      expect(poly(terms, [out[0], out[1], out[2] + 1])).toBe(false);
      for (const x of [-2, -1, 0, 1, 2])
        expect(k * (a * x + b) * (c * x + d) + e).toBe(out[0] * x * x + out[1] * x + out[2]);
    }
    // what is not the shape is false, never an exception
    for (const bad of [
      { terms: [{ k: 1, f: [[1, 0]] }] },
      { terms: [{ k: 1, f: [[1, 0]] }], out: '0,1,0' },
      { terms: { 0: { k: 1, f: [[1, 0]] }, length: 1 }, out: [0, 1, 0] },
      { terms: [{ k: 1, f: [[1, 0]], 0: 1 }, null], out: [0, 1, 0] },
      { terms: [{ k: 1, f: [[1, Number.NaN]] }], out: [0, 1, 0] },
      { terms: [{ k: 1, f: [[1, Infinity]] }], out: [0, 1, 0] },
      { terms: [{ k: 1n, f: [] }], out: [0, 0, 1] },
    ])
      expect(verifyClaim({ kind: 'poly', ...bad })).toBe(false);
  });

  it('never trusts a claim it does not understand', () => {
    expect(verifyClaim(null)).toBe(false);
    expect(verifyClaim({})).toBe(false);
    expect(verifyClaim({ kind: 'toString', a: 1, b: 1 })).toBe(false);
    expect(verifyClaim({ kind: 'division', a: 143, b: 0, q: 0, r: 143, fits: false })).toBe(false);
  });
});
