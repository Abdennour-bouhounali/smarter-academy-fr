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
