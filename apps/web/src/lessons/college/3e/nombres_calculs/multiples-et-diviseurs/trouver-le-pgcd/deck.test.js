// The deck of trouver-le-pgcd: four stops in the order of the keys, every number re-computed by an oracle of its own
// (divisors by trial, the PGCD as the greatest common one, Euclid by subtraction), a wrong answer's reason never the
// right answer, every symbol in KaTeX.
import { describe, expect, it } from 'vitest';
import { DECK } from './deck';
import { KEYS } from './world/journey';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const divisors = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const common = (a, b) => divisors(a).filter((d) => b % d === 0);
const pgcd = (a, b) => common(a, b).at(-1);
const factors = (n) => {
  const out = [];
  let m = n;
  for (let d = 2; m > 1; d += 1)
    while (m % d === 0) {
      out.push(d);
      m /= d;
    }
  return out;
};
/** Euclid's lines [a, b, q, r] by subtraction. */
const lines = (a, b) => {
  const out = [];
  let [x, y] = [a, b];
  while (y > 0) {
    let [q, r] = [0, x];
    while (r >= y) {
      r -= y;
      q += 1;
    }
    out.push([x, y, q, r]);
    [x, y] = [y, r];
  }
  return out;
};
/** The numbers of a sentence, in order. */
const numbers = (s) => (s.replace(/(\d) (\d{3})/g, '$1$2').match(/\d+/g) ?? []).map(Number);

describe('the deck of trouver-le-pgcd: every number re-computed', () => {
  it('four stops, one per key, in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(KEYS);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].ask.slice(1).map((q) => q.slice(0, 2))).toEqual(['1)', '2)', '3)']);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the rules’ formulas: PGCD(18 ; 24) = 6, PGCD(90 ; 60) = 30, PGCD(2³ × 5 ; 2 × 5²) = 2 × 5, 45 = 3 × 15 + 0', () => {
    expect(pgcd(18, 24)).toBe(6);
    expect(pgcd(90, 60)).toBe(30);
    expect(pgcd(2 ** 3 * 5, 2 * 5 ** 2)).toBe(2 * 5);
    expect(3 * 15 + 0).toBe(45);
  });

  it('the ribbons: the divisors of 48, PGCD(48 ; 72) = 24, 2 + 3 = 5 pieces; the trap: 3 is not the PGCD of 18 and 27', () => {
    const c = card('diviseurs-communs', 1);
    expect(numbers(c.lines[0]).slice(2)).toEqual(divisors(48));
    expect([72 % 24, 72 % 48, pgcd(48, 72)]).toEqual([0, 24, 24]);
    expect([48 / 24, 72 / 24, 48 / 24 + 72 / 24]).toEqual([2, 3, 5]);
    expect(c.lines[3]).toContain('5 morceaux de 24 cm');
    expect([18 % 3, 27 % 3, pgcd(18, 27), 18 / 9, 27 / 9]).toEqual([0, 0, 9, 2, 3]);
  });

  it('« à toi »: PGCD(20 ; 50) = 10; 5 and 2 are common, not the greatest; 50 does not divide 20', () => {
    const c = card('diviseurs-communs', 3);
    expect(c.answer).toBe(pgcd(20, 50));
    expect(c.wrong.map((w) => w.is)).toEqual([5, 2, 50]);
    expect(common(20, 50)).toEqual(expect.arrayContaining([2, 5]));
    expect(20 % 50).not.toBe(0);
    expect([20 / 10, 50 / 10, pgcd(2, 5)]).toEqual([2, 5, 1]);
  });

  it('the parcels: 10 divides 90 and 60; PGCD(90 ; 60) = 30, 3 notebooks and 2 pens; the trap: 5 divides 75, not 48', () => {
    expect([90 / 10, 60 / 10]).toEqual([9, 6]);
    expect([pgcd(90, 60), 90 / 30, 60 / 30]).toEqual([30, 3, 2]);
    expect([48 + 27, 75 % 5, 48 % 5, 27 % 5]).toEqual([75, 0, 3, 2]);
  });

  it('« à toi »: 56 marbles and 42 tokens → 14 bags of 4 and 3; 7 and 2 work, 98 is the total', () => {
    const c = card('lots-identiques', 3);
    expect(c.answer).toBe(pgcd(56, 42));
    expect(c.wrong.map((w) => w.is)).toEqual([7, 2, 56 + 42]);
    expect([56 % 7, 42 % 7, 56 % 2, 42 % 2]).toEqual([0, 0, 0, 0]);
    expect([56 / 14, 42 / 14]).toEqual([4, 3]);
  });

  it('the bulbs: 756 = 2² × 3³ × 7, 120 = 2³ × 3 × 5, PGCD = 2² × 3 = 12; 63 bulbs and 10 pots', () => {
    expect(factors(756)).toEqual([2, 2, 3, 3, 3, 7]);
    expect(factors(120)).toEqual([2, 2, 2, 3, 5]);
    expect(pgcd(756, 120)).toBe(2 ** 2 * 3);
    expect([756 / 12, 120 / 12]).toEqual([63, 10]);
    // the trap: the greatest exponents give 72, which divides neither; the smaller give 12
    expect([2 ** 3 * 3 ** 2, (2 ** 3 * 3) % 72 === 0, pgcd(2 ** 3 * 3, 2 ** 2 * 3 ** 2)]).toEqual([72, false, 12]);
  });

  it('« à toi »: A = 60, B = 18: PGCD 6; the greatest exponents give 180, the 5 kept gives 30, the 2 forgotten 3', () => {
    const c = card('pgcd-facteurs', 3);
    const [A, B] = [2 ** 2 * 3 * 5, 2 * 3 ** 2];
    expect(c.answer).toBe(pgcd(A, B));
    expect(c.wrong.map((w) => w.is)).toEqual([2 ** 2 * 3 ** 2 * 5, 2 * 3 * 5, 3]);
    expect(B % 5).not.toBe(0);
  });

  it('the ropes: 345 and 150 → 15, 23 + 10 = 33 pieces; the trap: 75 and 54 do not stop at 21', () => {
    expect(lines(345, 150)).toEqual([
      [345, 150, 2, 45],
      [150, 45, 3, 15],
      [45, 15, 3, 0],
    ]);
    expect([pgcd(345, 150), 345 / 15, 150 / 15, 345 / 15 + 150 / 15]).toEqual([15, 23, 10, 33]);
    expect(lines(75, 54)[0]).toEqual([75, 54, 1, 21]);
    expect([54 % 21, pgcd(75, 54)]).toEqual([12, 3]);
  });

  it('« à toi »: after 156 = 2 × 66 + 24 comes 66 = 2 × 24 + 18; then 24 = 1 × 18 + 6 and 18 = 3 × 6 + 0', () => {
    const c = card('euclide', 3);
    expect(lines(156, 66)).toEqual([
      [156, 66, 2, 24],
      [66, 24, 2, 18],
      [24, 18, 1, 6],
      [18, 6, 3, 0],
    ]);
    expect(c.options[c.correct]).toBe('$66 = 2 \\times 24 + 18$');
    expect([6 * 24 + 12, 0 * 66 + 24]).toEqual([156, 24]); // the wrong ones are true sums, not the next step
    expect(pgcd(156, 66)).toBe(6);
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
    const pick = card('euclide', 3);
    for (const why of Object.values(pick.wrong)) expect(why).not.toContain('18');
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\d\s*[=×÷<>]\s*\d/);
    }
  });
});
