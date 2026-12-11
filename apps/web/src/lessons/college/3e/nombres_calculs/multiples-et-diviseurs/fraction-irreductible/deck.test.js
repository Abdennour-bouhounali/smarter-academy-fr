// The deck of fraction-irreductible: four stops in the order of the keys, every number re-computed by an oracle of its
// own (common divisors by listing, primes by trial division), a wrong answer's reason never the right answer, every
// symbol in KaTeX.
import { describe, expect, it } from 'vitest';
import { DECK } from './deck';
import { KEYS } from './world/journey';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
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
const pgcd = (a, b) => {
  let best = 1;
  for (let d = 1; d <= Math.min(a, b); d += 1) if (a % d === 0 && b % d === 0) best = d;
  return best;
};
const irr = (a, b) => [a / pgcd(a, b), b / pgcd(a, b)];
/** p/q + r/s, or the product, irreducible — by cross products, no helper of the app. */
const add = ([p, q], [r, s]) => irr(p * s + r * q, q * s);
const times = ([p, q], [r, s]) => irr(p * r, q * s);
const numbers = (s) => (s.match(/\d+/g) ?? []).map(Number);

describe('the deck of fraction-irreductible: every number re-computed', () => {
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

  it('EVERY chain of fractions « a/b = c/d » the deck states as true is true', () => {
    // the traps' own lines (`ask`) are the student's mistakes: everything else is checked
    const truths = all.flatMap((c) => [
      ...(c.body ?? []),
      c.formula,
      ...(c.lines ?? []),
      ...(c.why ?? []),
      c.done,
      c.ok,
    ]);
    let seen = 0;
    for (const t of truths.filter(Boolean))
      for (const [, f] of t.matchAll(/\$([^$]*)\$/g)) {
        const sides = f.split('=');
        if (sides.length < 2 || /PGCD/.test(f)) continue;
        const value = (x) =>
          Function(
            `return (${x
              .replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))')
              .replace(/\\times/g, '*')
              .replace(/\\div/g, '/')})`,
          )();
        for (const side of sides) expect(value(side), f).toBeCloseTo(value(sides[0]), 10);
        seen += 1;
      }
    expect(seen).toBeGreaterThan(15);
  });

  it('the cinema: 130 = 2 × 5 × 13, 182 = 2 × 7 × 13, 5/7 is more than 2/3', () => {
    const c = card('simplifier-facteurs', 1);
    expect(factors(130)).toEqual([2, 5, 13]);
    expect(factors(182)).toEqual([2, 7, 13]);
    expect(irr(130, 182)).toEqual([5, 7]);
    expect(5 * 3).toBeGreaterThan(2 * 7);
    expect(c.lines.at(-1)).toMatch(/^Oui/);
    expect(irr(78, 102)).toEqual([13, 17]);
    // the trap: (7 + 9)/(7 + 5) = 16/12 = 4/3, not 9/5
    expect(irr(16, 12)).toEqual([4, 3]);
  });

  it('« à toi »: 52/91 = 4/7; a 2 struck alone, the struck factor, 52 − 13 told apart', () => {
    const c = card('simplifier-facteurs', 3);
    expect(factors(52)).toEqual([2, 2, 13]);
    expect(factors(91)).toEqual([7, 13]);
    expect(c.answer).toBe(irr(52, 91)[0]);
    expect(c.wrong.map((w) => w.is)).toEqual([2, 13, 52 - 13]);
  });

  it('the trail: 35/54 is irreducible; 4 km more, 39/54 = 13/18 is not', () => {
    const c = card('irreductible', 1);
    expect(pgcd(35, 54)).toBe(1);
    expect(factors(54)).toEqual([2, 3, 3, 3]);
    expect(35 + 4).toBe(39);
    expect([pgcd(39, 54), irr(39, 54)]).toEqual([3, [13, 18]]);
    expect(c.lines[1]).toContain('est irréductible');
    expect([pgcd(28, 45), pgcd(8, 15)]).toEqual([1, 1]);
    for (const n of [28, 45, 8, 15]) expect(factors(n).length, `${n} is not prime`).toBeGreaterThan(1);
  });

  it('« à toi »: one irreducible fraction among four, each other with the divisor its reason names', () => {
    const c = card('irreductible', 3);
    const pairs = c.options.map(numbers);
    expect(pairs.map(([a, b]) => pgcd(a, b))).toEqual([1, 3, 7, 17]);
    expect(pairs.findIndex(([a, b]) => pgcd(a, b) === 1)).toBe(c.correct);
    for (const [k, why] of Object.entries(c.wrong)) expect(numbers(why)).toEqual([...pairs[k], pgcd(...pairs[k])]);
  });

  it('the canteen: Euclid on 333 and 259 gives 37; 7/9 is more than 3/4', () => {
    expect(333 - 259).toBe(74);
    expect(259 - 3 * 74).toBe(37);
    expect(74 - 2 * 37).toBe(0);
    expect(pgcd(259, 333)).toBe(37);
    expect(irr(259, 333)).toEqual([7, 9]);
    expect(7 * 4).toBeGreaterThan(3 * 9);
    expect([pgcd(64, 112), irr(64, 112)]).toEqual([16, [4, 7]]);
    // the trap: by 4, 21/35 is left, 7 still common; the PGCD is 28
    expect([84 / 4, 140 / 4, pgcd(21, 35), pgcd(84, 140)]).toEqual([21, 35, 7, 28]);
  });

  it('« à toi »: 54/126 is finished in one step by 18; 2, 6 and 9 leave what their reason says', () => {
    const c = card('diviser-par-le-pgcd', 3);
    expect(c.answer).toBe(pgcd(54, 126));
    for (const w of c.wrong) {
      expect(numbers(w.why).slice(0, 3), w.why).toEqual([w.is, 54 / w.is, 126 / w.is]);
      expect(pgcd(54 / w.is, 126 / w.is), w.why).toBeGreaterThan(1);
    }
  });

  it('the garden: 2/9 + 5/18 = 1/2, 180 m² of 360, tomatoes 1/6', () => {
    expect(add([2, 9], [5, 18])).toEqual([1, 2]);
    expect(360 / 2).toBe(180);
    expect(times([3, 5], [5, 18])).toEqual([1, 6]);
    expect(add([1, 10], [1, 15])).toEqual([1, 6]);
    expect(add([2, 5], [1, 10])).toEqual([1, 2]);
  });

  it('« à toi »: 7/12 − 1/4 = 1/3; not simplified, half simplified, denominators subtracted', () => {
    const c = card('resultat-irreductible', 3);
    expect(add([7, 12], [-1, 4].map(Number))[1]).toBe(c.answer);
    expect(c.wrong.map((w) => w.is)).toEqual([12, 12 / 2, 12 - 4]);
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = JSON.stringify(c).replace(/\$[^$]*\$/g, '');
      expect(outside, outside.slice(0, 60)).not.toMatch(/\\times|\\div|dfrac|\^|\d\s*[=×÷<>]\s*\d/);
    }
  });
});
