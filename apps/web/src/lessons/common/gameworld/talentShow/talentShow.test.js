// « La soirée des talents »: the maths of its drawings, and where each piece stands on the stage.
import { describe, expect, it } from 'vitest';
import {
  DECK,
  H,
  HAT,
  HOPPER,
  LEFT,
  PILES,
  RIGHT,
  SEATS,
  STRIP,
  TRAY,
  TRAYS,
  W,
  fanSvg,
  knobAt,
  pileOf,
  polyTex,
  productAt,
  productOf,
  ropesOf,
  samePiles,
  seatCardAt,
  sumTex,
  termText,
  traySvg,
  traysOf,
  valueAt,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { agreeOf, benchOf, labLines, seatsSum, slipNumbers, slipResult } from './labs';

const inside = ([x, y]) => x > 0 && x < W && y > 0 && y < H;

describe('the pieces as expressions', () => {
  it('a tray is x + its cards; two equal trays are twice one', () => {
    expect(traysOf([{ env: 1, cards: 5 }])).toEqual({ a1: 1, a0: 5 });
    expect(
      traysOf([
        { env: 1, cards: 5 },
        { env: 1, cards: 5 },
      ]),
    ).toEqual({ a1: 2, a0: 10 });
    // the envelope copied alone: 2x + 5
    expect(
      traysOf([
        { env: 1, cards: 5 },
        { env: 1, cards: 0 },
      ]),
    ).toEqual({ a1: 2, a0: 5 });
  });
  it('the four ropes of (x + p)(x + q) add up to the product, for every p and q', () => {
    for (const [p, q] of [
      [2, 3],
      [-1, 4],
      [5, -2],
      [-3, -2],
    ]) {
      const sum = ropesOf(p, q).reduce((s, r) => ({ a2: s.a2 + r.a2, a1: s.a1 + r.a1, a0: s.a0 + r.a0 }), {
        a2: 0,
        a1: 0,
        a0: 0,
      });
      expect(sum).toEqual(productOf(p, q));
      for (const x of [-2, 0, 3, 7]) expect(valueAt(productOf(p, q), x)).toBe((x + p) * (x + q));
      // each rope joins a left term to a right term, never twice the same pair
      expect(new Set(ropesOf(p, q).map((r) => `${r.from}${r.to}`)).size).toBe(4);
    }
  });
  it('each product card has one basket', () => {
    expect(ropesOf(2, 3).map(pileOf)).toEqual(['x2', 'x', 'x', 'n']);
    expect(Object.keys(PILES)).toEqual(['x2', 'x', 'n']);
  });
  it('the seats’ piles are the same only when every seat holds as many cards', () => {
    expect(samePiles([1, 1, 1])).toBe(true);
    expect(samePiles([0, 1, 2])).toBe(false);
    expect(samePiles([1, 0, 2])).toBe(false);
  });
  it('writes as on paper, with a true minus on the cards', () => {
    expect(polyTex({ a2: 1, a1: 5, a0: 6 })).toBe('x^2 + 5x + 6');
    expect(polyTex({ a1: 2, a0: -7 })).toBe('2x - 7');
    expect(polyTex({ a1: 1 }, 'n')).toBe('n');
    expect(sumTex(-1)).toBe('x - 1');
    expect([{ a2: 1 }, { a1: 3 }, { a0: -4 }, { a1: -1 }].map((t) => termText(t))).toEqual(['x²', '3x', '−4', '−x']);
    expect(termText({ a0: 2 }, true)).toBe('+ 2');
    expect(termText({ a0: -1 }, true)).toBe('− 1');
  });
});

describe('where the pieces stand', () => {
  it('every piece and every target is on the stage', () => {
    const points = [
      DECK,
      HAT,
      HOPPER,
      ...TRAYS,
      ...LEFT,
      ...RIGHT,
      ...Object.values(PILES),
      ...SEATS,
      ...STRIP.map((c) => c.at),
      knobAt(0),
      knobAt(1),
      ...[0, 1, 2, 3].map(productAt),
      seatCardAt(2, 2),
    ];
    for (const p of points) expect(inside(p), String(p)).toBe(true);
  });
  it('the two trays, the pack and the hat do not overlap', () => {
    const [a, b] = TRAYS;
    expect(a[0] + TRAY.w).toBeLessThan(b[0]);
    expect(b[0] + TRAY.w).toBeLessThan(DECK[0] - 20);
    expect(HAT[1] - DECK[1]).toBeGreaterThan(100);
  });
  it('the number cards of the strip are apart, 0 to 9', () => {
    expect(STRIP.map((c) => c.v)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (let v = 1; v < 10; v++) expect(STRIP[v].at[0] - STRIP[v - 1].at[0]).toBeGreaterThanOrEqual(40);
  });
  it('a tray offers only what answers the hand', () => {
    expect(traySvg(0, { env: 1, cards: 5, live: 'tray env' })).toMatch(
      /data-ts-piece="tray-0"[\s\S]*data-ts-piece="env-0"/,
    );
    expect(traySvg(0, { env: 1, cards: 5 })).not.toMatch(/data-ts-piece/);
    expect(fanSvg(100, 100, 5)).toMatch(/5 cartes/);
    expect(fanSvg(100, 100, 0)).toBe('');
  });
});

describe('the benches of the fiche', () => {
  const settle = (spec, s) => ({ ...s, ...(spec.settle?.(s) ?? {}) });
  const draw = (spec, patch) => spec.draw(settle(spec, { ...spec.first, ...patch }));

  it('every bench is readable at its ends, answers the hand, and each challenge can be won', () => {
    proveBench(
      benchOf({ kind: 'machine' }),
      [{ step: 3 }, { step: 3, k: 3, a: 4, b: 12 }],
      [
        { x: -9, step: 1 },
        { x: 12, a: 6, k: 3, b: 20, step: 3 },
        { a: 1, k: 2, b: 0, step: 2 },
        { a: 1, k: 2, b: 20, step: 3 },
      ],
    );
    proveBench(
      benchOf({ kind: 'preuve' }),
      [{ ropes: ['0-0', '0-1', '1-0', '1-1'] }, { p: 1, q: 4, ropes: ['0-0', '1-1', '0-1', '1-0'] }],
      [
        { p: 6, q: 6, t: -9, ropes: ['1-1'] },
        { p: 1, q: 1, t: 12, claim: 'trial', ropes: ['0-0', '0-1', '1-0', '1-1'] },
      ],
    );
    proveBench(
      benchOf({ kind: 'contre-exemple' }),
      [{ x: 0 }, { tried: [2, 5] }],
      [
        { x: -9, b: 0, c: 0 },
        { x: 12, b: 12, c: 20 },
        { fed: 2, x: 2, lastX: 2, tried: [2] },
      ],
    );
    proveBench(
      benchOf({ kind: 'entiers' }),
      [{ cards: [1, 1, 1] }, { s: 5, cards: [2, 2, 2, 2, 2] }],
      [
        { n: 0, s: 2 },
        { n: 20, s: 5 },
        { s: 2, cards: [1, 0] },
        { s: 4, cards: [1, 2, 1, 2] },
        { letters: true, s: 5 },
      ],
    );
  });

  it('the slip played on the tray gives k·x + k·a − b, checked on numbers', () => {
    const spec = benchOf({ kind: 'machine' });
    for (const k of [2, 3])
      for (let a = 1; a <= 6; a += 1)
        for (let b = 0; b <= 20; b += 1) {
          const r = slipResult({ a, k, b });
          for (const x of [-9, 0, 4, 12]) expect(slipNumbers({ a, k, b }, x)[3]).toBe(r.a1 * x + r.a0);
        }
    expect(draw(spec, { step: 3 }).formula).toBe('$x \\to x + 5 \\to 2(x + 5) \\to 2(x + 5) - 10 = 2x$');
    expect(draw(spec, { step: 3, a: 1, b: 5 }).svg).toContain('is-red');
    expect(draw(spec, { step: 2, trap: true }).tone).toBe('no');
    // a step is played only after the one before it
    expect(spec.press.step(spec.first, '3')).toEqual({});
    expect(spec.press.step({ ...spec.first, step: 2 }, '3')).toEqual({ step: 3, trap: false });
  });

  it('four ropes develop the product; two trials that agree are not a proof', () => {
    const spec = benchOf({ kind: 'preuve' });
    const all = ['0-0', '0-1', '1-0', '1-1'];
    for (let p = 1; p <= 6; p += 1)
      for (let q = 1; q <= 6; q += 1) {
        const shown = draw(spec, { p, q, ropes: all });
        expect(shown.tone).toBe('ok');
        for (const t of [-3, 0, 7]) expect((t + p) * (t + q) + 0).toBe(t * t + (p + q) * t + p * q + 0);
        // the trap's sheet agrees at 1 and 2, never at 0
        const B = (t) => (p + q + 3) * t + p * q - 2;
        expect(B(1)).toBe((1 + p) * (1 + q));
        expect(B(2)).toBe((2 + p) * (2 + q));
        expect(B(0)).not.toBe(p * q);
      }
    // a rope dropped on a term of the second bracket is tied, once
    const tied = settle(spec, { ...spec.first, at: [322, 115], from: 1 });
    expect(tied.ropes).toEqual(['1-0']);
    expect(settle(spec, { ...tied, at: [322, 115], from: 1 }).ropes).toEqual(['1-0']);
    expect(settle(spec, { ...spec.first, at: [600, 300], from: 0 }).ropes).toEqual([]);
    expect(draw(spec, { claim: 'trial', ropes: all }).lines[1]).toContain('ne prouvent rien');
  });

  it('a number card fed to the machines: x² + 10 and 7x agree only at 2 and 5', () => {
    const spec = benchOf({ kind: 'contre-exemple' });
    expect(agreeOf(7, 10)).toEqual([2, 5]);
    expect(agreeOf(5, 6)).toEqual([2, 3]);
    for (let t = 0; t <= 9; t += 1) expect(agreeOf(7, 10).includes(t)).toBe(t * t - 7 * t + 10 === 0);
    const fed = settle(spec, { ...spec.first, at: [360, 100], held: 0 });
    expect(fed).toMatchObject({ fed: 0, x: 0, tried: [0] });
    expect(spec.draw(fed).formula).toBe('$x = 0$ : $0^2 + 10 = 10$ mais $7 \\times 0 = 0$');
    expect(settle(spec, { ...spec.first, at: [360, 320], held: 4 }).fed).toBe(null);
    expect(draw(spec, { fed: 2, x: 2, lastX: 2, tried: [2] }).lines[0]).toContain('ne prouve rien');
    // the opening is not a number fed
    expect(settle(spec, spec.first).fed).toBe(null);
  });

  it('the seats’ cards shared: an odd number of seats gives a multiple, two seats an odd sum', () => {
    const spec = benchOf({ kind: 'entiers' });
    for (let s = 2; s <= 5; s += 1) {
      const { a1, a0 } = seatsSum(s);
      for (const n of [0, 4, 20])
        expect(a1 * n + a0).toBe(Array.from({ length: s }, (_, i) => n + i).reduce((x, y) => x + y));
      expect(a0 % s === 0).toBe(s % 2 === 1);
    }
    const moved = settle(spec, { ...spec.first, at: [100, 290], held: 2 });
    expect(moved.cards).toEqual([1, 1, 1]);
    expect(spec.draw(moved).formula).toBe('$n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$');
    expect(settle(spec, { ...spec.first, at: [100, 290], held: 0 }).cards).toEqual([0, 1, 2]);
    expect(settle(spec, { ...spec.first, s: 5 }).cards).toEqual([0, 1, 2, 3, 4]);
    expect(draw(spec, { s: 2, cards: [1, 0] }).lines[0]).toContain('impair');
  });

  it('keeps the old lines of the lab', () => {
    expect(labLines(4, 'entiers')).toEqual(['$4 + 5 + 6 = 15$', '$= 3 \\times 5$ : trois fois le siège du milieu.']);
    expect(labLines(4, 'machine')[0]).toBe('$4 \\to 9 \\to 18 \\to 8 \\to 4$');
  });
});
