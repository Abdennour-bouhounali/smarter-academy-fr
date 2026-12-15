// The deck of decomposer-en-facteurs-premiers: four stops in the order of the keys, every number re-computed by an
// oracle of its own (trial division), a wrong answer's reason never the right answer, every symbol in KaTeX.
import { describe, expect, it } from 'vitest';
import { DECK } from './deck';
import { KEYS } from './world/journey';
import CLASS_TEST from '../../../../../../../../../content/class-tests/3e/decomposer-en-facteurs-premiers.json';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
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
const prime = (n) => n > 1 && factors(n).length === 1;
const lastTry = (n) => {
  let last = null;
  for (let p = 2; p * p <= n; p += 1) if (prime(p)) last = p;
  return last;
};
const primesTo = (n) => Array.from({ length: n + 1 }, (_, i) => i).filter(prime);
/** The numbers of a sentence, in order (« 1 001 » with its narrow no-break space is one number). */
const numbers = (s) => (s.replace(/(\d) (\d{3})/g, '$1$2').match(/\d+/g) ?? []).map(Number);

/** The whole numbers a text writes (« 1\\,400 », « 1 400 » with any space: one number; « 76,684 » is none). */
const numbersIn = (t) =>
  (
    t
      .replace(/\d+,\d+/g, ' ')
      .replace(/(\d)(?:\\,|\{\\,\}|[\u202f\u00a0 ])(\d{3})(?!\d)/g, '$1$2')
      .match(/\d+/g) ?? []
  ).map(Number);
/** What the student is ASKED in the bank and in the class test: the statements, the choices — never the solutions. */
const BANK = Object.values(
  import.meta.glob('../../../../../../../../../content/practice/3e/decomposer-en-facteurs-premiers/**/*.json', {
    eager: true,
    import: 'default',
  }),
);
const askedInBank = new Set(
  BANK.flatMap((x) => [x.statement, ...x.questions.map((q) => [q.lead, q.statement])]).flatMap((v) =>
    numbersIn(JSON.stringify(v ?? '').replace(/\\\\/g, '\\')),
  ),
);
const askedInClass = new Set(
  [...CLASS_TEST.start, ...CLASS_TEST.end, ...CLASS_TEST.pool].flatMap((q) =>
    // (a choice that is a product only re-writes the number of its question)
    [q.text, ...(q.options ?? []).filter((o) => !o.includes('\\times')), String(q.answer)].flatMap(numbersIn),
  ),
);

describe('the deck of decomposer-en-facteurs-premiers: every number re-computed', () => {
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

  it('the rules’ formulas: 550 = 2 × 5 × 5 × 11, 567 = 3⁴ × 7, 11² > 109 (prime), 1 001 = 7 × 143', () => {
    expect(factors(550)).toEqual([2, 5, 5, 11]);
    expect(card('plus-petit-premier', 0).formula).toBe('$550 = 2 \\times 5 \\times 5 \\times 11$');
    expect([3 * 3 * 3 * 3 * 7, 3 ** 4 * 7]).toEqual([567, 567]);
    expect(card('arret', 0).formula).toBe('$11 \\times 11 = 121 > 109$');
    expect([prime(109), lastTry(109), 11 * 11]).toEqual([true, 7, 121]);
    expect(7 * 143).toBe(1001);
  });

  it('the library: 392 = 2 × 2 × 2 × 7 × 7, so 7 shelves of 56 books', () => {
    const c = card('plus-petit-premier', 1);
    expect(numbers(c.ask[0])).toEqual([392]);
    expect(factors(392)).toEqual([2, 2, 2, 7, 7]);
    expect(c.lines[0]).toBe(`1) $392 = ${factors(392).join(' \\times ')}$`);
    expect(392 / 7).toBe(56);
    expect(c.lines[2]).toBe('3) $392 \\div 7 = 56$');
    expect(c.lines[3]).toContain('56');
    // the trap: 84 = 4 × 21, neither prime; 84 = 2 × 2 × 3 × 7
    expect([4 * 21, prime(4), prime(21)]).toEqual([84, false, false]);
    expect(factors(84)).toEqual([2, 2, 3, 7]);
  });

  it('« à toi »: the first prime dividing 75 is 3; 5 comes later, 2 does not divide, 15 is not prime', () => {
    const c = card('plus-petit-premier', 3);
    expect(factors(75)).toEqual([3, 5, 5]);
    expect(c.answer).toBe(factors(75)[0]);
    expect(c.wrong.map((w) => w.is)).toEqual([5, 2, 15]);
    expect([75 % 5, 75 % 2, 75 % 15, prime(15)]).toEqual([0, 1, 0, false]);
    expect(c.done).toBe('$75 = 3 \\times 5 \\times 5$');
    expect((7 + 5) % 3).toBe(0); // « la somme des chiffres de 75 est 12 »
    expect(c.ok).toContain('est 12');
  });

  it('the theatres: 684 = 2² × 3² × 19; the other has 2⁴ × 3 × 5 = 240 seats', () => {
    const c = card('puissances', 1);
    expect(numbers(c.ask[0])[0]).toBe(684);
    expect(factors(684)).toEqual([2, 2, 3, 3, 19]);
    expect(c.lines[0]).toBe(`1) $684 = ${factors(684).join(' \\times ')}$`);
    expect(c.lines[1]).toBe('2) $684 = 2^2 \\times 3^2 \\times 19$');
    expect(2 ** 2 * 3 ** 2 * 19).toBe(684);
    expect([2 ** 4, 3 * 5, 2 ** 4 * 3 * 5]).toEqual([16, 15, 240]);
    expect(c.lines[2]).toBe('3) $2^4 \\times 3 \\times 5 = 16 \\times 15 = 240$');
    expect(240).toBeLessThan(684);
    // the trap: 2⁴ is 16, not 2 × 4
    expect([2 ** 4, 2 * 4]).toEqual([16, 8]);
  });

  it('« à toi »: 2³ × 3² = 72; read as products it gives 36, added it gives 17', () => {
    const c = card('puissances', 3);
    expect(c.answer).toBe(2 ** 3 * 3 ** 2);
    expect(c.wrong.map((w) => w.is)).toEqual([2 * 3 * (3 * 2), 2 ** 3 + 3 ** 2]);
  });

  it('the copies: 157 is prime, tried up to 11 since 13 × 13 = 169 > 157; 187 = 11 × 17', () => {
    const c = card('arret', 1);
    expect([prime(157), lastTry(157)]).toEqual([true, 11]);
    expect([11 * 11, 13 * 13]).toEqual([121, 169]);
    expect(numbers(c.lines[1]).slice(1, 6)).toEqual(primesTo(11));
    for (const p of primesTo(11)) expect(157 % p, `${p}`).not.toBe(0);
    expect(factors(187)).toEqual([11, 17]);
    expect(lastTry(187)).toBe(13);
  });

  it('« à toi »: for 211 the last prime to try is 13 (169 ⩽ 211 < 289)', () => {
    const c = card('arret', 3);
    expect([prime(211), lastTry(211)]).toEqual([true, 13]);
    expect(Number(c.options[c.correct])).toBe(lastTry(211));
    expect([13 * 13, 17 * 17]).toEqual([169, 289]);
    expect(c.options.map(Number)).toEqual([13, 11, 17, 211]);
  });

  it('the spreadsheet: 1 001 = 7 × 11 × 13, its remainders 1, 2, 1, 0; 143’s by 7 and 11 are 3 and 0', () => {
    const c = card('tableur', 1);
    expect([2, 3, 5, 7].map((d) => 1001 % d)).toEqual([1, 2, 1, 0]);
    expect(c.ask[0]).toContain('1 ; 2 ; 1 ; 0');
    expect([143 % 7, 143 % 11]).toEqual([3, 0]);
    expect(factors(1001)).toEqual([7, 11, 13]);
    expect([1001 / 7, 143 / 11]).toEqual([143, 13]);
    expect(c.lines[2]).toBe('3) $1\\,001 = 7 \\times 11 \\times 13$');
  });

  it('« à toi »: 527 = 17 × 31, its remainders 1, 2, 2, 2, 10, 7, 0; the remainder, the quotient and 2 told apart', () => {
    const c = card('tableur', 3);
    const ds = [2, 3, 5, 7, 11, 13, 17];
    expect(c.ask[0]).toContain(`${ds.map((d) => 527 % d).join(' ; ')}.`);
    expect(factors(527)).toEqual([17, 31]);
    expect(c.done).toBe('$527 = 17 \\times 31$');
    expect(c.answer).toBe(17);
    expect(c.wrong.map((w) => w.is)).toEqual([0, 527 / 17, 2]);
    expect(527 % 2).toBe(1);
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
    const pick = card('arret', 3);
    for (const why of Object.values(pick.wrong)) expect(numbers(why)).not.toContain(Number(pick.options[pick.correct]));
  });

  it('its numbers are its own: none is asked in the class test, none in the exercise bank', () => {
    expect(BANK.length).toBe(50);
    expect([askedInClass.has(252), askedInBank.has(90)]).toEqual([true, true]); // the readers do read
    const own = [550, 392, 84, 75, 684, 240, 72, 109, 157, 187, 211, 1001, 143, 527];
    const written = all.flatMap((c) => numbersIn(text(c).replace(/\\\\/g, '\\')));
    expect(written).toEqual(expect.arrayContaining(own));
    expect([...own, 567].filter((k) => askedInClass.has(k))).toEqual([]);
    expect([...own, 567].filter((k) => askedInBank.has(k))).toEqual([]);
    // the powers of a rule are a number too: 3⁴ × 7 = 567, not the 2³ × 5² of the bank
    expect(card('puissances', 0).formula).toBe('$3 \\times 3 \\times 3 \\times 3 \\times 7 = 3^4 \\times 7$');
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\d\s*[=×÷<>]\s*\d/);
    }
  });
});
