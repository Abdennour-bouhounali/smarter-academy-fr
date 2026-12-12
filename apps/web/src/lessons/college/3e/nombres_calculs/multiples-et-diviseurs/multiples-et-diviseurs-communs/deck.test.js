// The deck of multiples-et-diviseurs-communs: four stops in the order of the keys, every number re-computed by an
// oracle of its own (multiples listed one by one, the smallest common one found by walking them, factors by trial), a
// wrong answer's reason never the right answer, every symbol in KaTeX, never the acronym.
import { describe, expect, it } from 'vitest';
import { DECK } from './deck';
import { KEYS } from './world/journey';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const multiples = (n, upTo) => Array.from({ length: Math.floor(upTo / n) }, (_, i) => n * (i + 1));
/** The smallest common multiple of several numbers, by walking the multiples of the first. */
const ppm = (...ns) => {
  for (let m = ns[0]; ; m += ns[0]) if (ns.every((n) => m % n === 0)) return m;
};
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
/** The numbers of a sentence, in order. */
const numbers = (s) => (s.replace(/(\d)[  ](\d{3})/g, '$1$2').match(/\d+/g) ?? []).map(Number);

describe('the deck of multiples-et-diviseurs-communs: every number re-computed', () => {
  it('four stops, one per key, in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(KEYS);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind)).toEqual(['rule', 'brevet', 'trap', 'type']);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].ask.slice(1).map((q) => q.slice(0, 2))).toEqual(['1)', '2)', '3)']);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
      expect(s.cards[1].lines.length).toBeLessThanOrEqual(4);
    }
  });

  it('the rules’ formulas: 30 = 6 × 5 = 10 × 3, 2³ × 3² = 72, 60 ÷ 12 = 5, 1 + 12 = 13', () => {
    expect(ppm(6, 10)).toBe(30);
    expect([6 * 5, 10 * 3]).toEqual([30, 30]);
    expect(2 ** 3 * 3 ** 2).toBe(72);
    expect(60 / 12).toBe(5);
    expect(1 + ppm(3, 4)).toBe(13);
  });

  it('the runners: the multiples of 9, the first common with 12 is 36, 4 laps and 3 laps', () => {
    const c = card('pilier-commun', 1);
    expect(numbers(c.lines[0]).slice(2)).toEqual(multiples(9, 45));
    expect([9, 18, 27].map((m) => m % 12 === 0)).toEqual([false, false, false]);
    expect([ppm(9, 12), 12 * 3, 36 / 9, 36 / 12]).toEqual([36, 36, 4, 3]);
    expect(c.lines[3]).toContain('36 minutes');
    // the trap: 24 is common to 4 and 6, 12 is the smallest
    expect([24 % 4, 24 % 6, ppm(4, 6), 4 * 3, 6 * 2]).toEqual([0, 0, 12, 12, 12]);
  });

  it('« à toi »: the fountains meet after 30 minutes; 150 is the product, 5 a divisor, 60 not the smallest', () => {
    const c = card('pilier-commun', 3);
    expect(c.answer).toBe(ppm(10, 15));
    expect(c.wrong.map((w) => w.is)).toEqual([10 * 15, 5, 60]);
    expect([10 % 5, 15 % 5, 60 % 10, 60 % 15]).toEqual([0, 0, 0, 0]);
  });

  it('the tiles: 18 = 2 × 3², 30 = 2 × 3 × 5, the smallest common multiple 2 × 3² × 5 = 90, 5 × 3 = 15 tiles', () => {
    expect(factors(18)).toEqual([2, 3, 3]);
    expect(factors(30)).toEqual([2, 3, 5]);
    expect(ppm(18, 30)).toBe(2 * 3 ** 2 * 5);
    expect([90 / 18, 90 / 30, (90 / 18) * (90 / 30)]).toEqual([5, 3, 15]);
    // the trap: the smaller exponent of 2 gives 60, not a multiple of 40; the smallest common multiple is 120
    expect([2 ** 2 * 3 * 5, 60 % 40 === 0, 2 ** 3 * 5, ppm(2 ** 3 * 5, 2 ** 2 * 3)]).toEqual([60, false, 40, 120]);
  });

  it('« à toi »: A = 36, B = 42: 252; 6 divides both, 1 512 is the product, 36 forgets the 7', () => {
    const c = card('ppcm-facteurs', 3);
    const [A, B] = [2 ** 2 * 3 ** 2, 2 * 3 * 7];
    expect(c.answer).toBe(ppm(A, B));
    expect(c.answer).toBe(2 ** 2 * 3 ** 2 * 7);
    expect(c.wrong.map((w) => w.is)).toEqual([6, A * B, 36]);
    expect([A % 6, B % 6, 36 % 7]).toEqual([0, 0, 1]);
  });

  it('the shuttles: 20 = 2² × 5, 25 = 5², 100 minutes = 1 h 40 min, back at 10 h 40, 5 and 4 trips', () => {
    expect(factors(20)).toEqual([2, 2, 5]);
    expect(factors(25)).toEqual([5, 5]);
    expect(ppm(20, 25)).toBe(2 ** 2 * 5 ** 2);
    expect([Math.floor(100 / 60), 100 % 60]).toEqual([1, 40]);
    expect([9 * 60 + 100]).toEqual([10 * 60 + 40]);
    expect([100 / 20, 100 / 25]).toEqual([5, 4]);
    // the trap: 12 minutes, 3 rings and 2 rings
    expect([ppm(4, 6), 12 / 4, 12 / 6]).toEqual([12, 3, 2]);
  });

  it('« à toi »: the lighthouses meet after 24 s, 3 flashes of the first; 2 flashes is 16 s, 12 flashes is 96 s', () => {
    const c = card('traduire-rendez-vous', 3);
    expect(c.answer).toBe(ppm(8, 12) / 8);
    expect(c.wrong.map((w) => w.is)).toEqual([ppm(8, 12), 2, 12]);
    expect([2 * 8, (2 * 8) % 12 === 0, 12 * 8, 12 * 8 > ppm(8, 12)]).toEqual([16, false, 96, true]);
    expect([24 / 12]).toEqual([2]);
  });

  it('the watchers: rests 2, 3, 5 → cycles 3, 4, 6 → 12 → night 13; the trap counts from day 0', () => {
    const cycles = [2, 3, 5].map((r) => r + 1);
    expect(cycles).toEqual([3, 4, 6]);
    expect(ppm(...cycles)).toBe(12);
    expect(multiples(6, 12)).toEqual([6, 12]);
    expect([12 % 3, 12 % 4, 6 % 4]).toEqual([0, 0, 2]);
    expect(1 + ppm(...cycles)).toBe(13);
    expect(1 + ppm(4, 6)).toBe(13);
  });

  it('« à toi »: the horses: rests 4 and 5 → cycles 5 and 6 → day 31; 30, 21 and 20 each miss for its own reason', () => {
    const c = card('cinq-equipes', 3);
    expect(c.answer).toBe(1 + ppm(5, 6));
    expect(c.wrong.map((w) => w.is)).toEqual([ppm(5, 6), 1 + ppm(4, 5), ppm(4, 5)]);
    expect([30 - 1, 29 % 5, 29 % 6]).toEqual([29, 4, 5]);
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
  });

  it('every symbol is KaTeX, never « faux », never the acronym', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\d\s*[=×÷<>]\s*\d/);
      expect(text(c)).not.toMatch(/PPCM|ppcm\b|\bfaux\b/i);
    }
  });
});
