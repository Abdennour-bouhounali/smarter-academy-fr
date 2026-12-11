import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const sum = (list) => list.reduce((s, v) => s + v, 0);
/** The heights of a list of values in classes [from + k·step ; from + (k + 1)·step[ — the left bound in. */
const heights = (values, from, step, count) =>
  Array.from(
    { length: count },
    (_, k) => values.filter((v) => v >= from + k * step && v < from + (k + 1) * step).length,
  );
/** The numbers of a sentence, in order. */
const numbers = (s) => (s.match(/\d+/g) ?? []).map(Number);

describe('the deck of histogramme: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['lire', 'tracer', 'groupe']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the trips to school: 11 pupils in [10 ; 20[, 20 min opens [20 ; 30[, 28 pupils in all', () => {
    const c = card('lire', 1);
    const bars = numbers(c.ask[0].split('barres')[1]);
    expect(bars).toEqual([8, 11, 6, 3]);
    expect(sum(bars)).toBe(28);
    expect(c.lines[0]).toContain('monte à 11');
    expect(c.lines[2]).toBe('3) $8 + 11 + 6 + 3 = 28$');
    expect(c.lines[3]).toContain('28');
    // 20 belongs to the class it opens
    expect(heights([20], 0, 10, 4)).toEqual([0, 0, 1, 0]);
    // the trap reads a height as a duration: 6 is the bar of [20 ; 30[
    expect(bars[2]).toBe(6);
    expect(text(card('lire', 2))).toContain('monte à 6');
  });

  it('« à toi »: four bars of 5, 9, 4 and 2 count 20 values; each wrong answer says what it did', () => {
    const c = card('lire', 3);
    expect(c.answer).toBe(5 + 9 + 4 + 2);
    expect(c.wrong.map((w) => w.is)).toEqual([Math.max(5, 9, 4, 2), 4]);
    expect(c.done).toBe('$5 + 9 + 4 + 2 = 20$');
  });

  it('the tomato plants: ten sizes in classes of 10 give 1, 4, 4 and 1', () => {
    const c = card('tracer', 1);
    const sizes = numbers(c.ask[0].split(':')[1].split('.')[0]);
    expect(sizes).toHaveLength(10);
    expect(heights(sizes, 0, 10, 4)).toEqual([1, 4, 4, 1]);
    expect(c.lines[1]).toBe('2) Les hauteurs : 1 ; 4 ; 4 ; 1.');
    expect(c.lines[2]).toBe('3) $1 + 4 + 4 + 1 = 10$');
    // 10 and 20 are both on the list, each on a bound
    expect(sizes).toEqual(expect.arrayContaining([10, 20]));
    // the trap: 20 counted in both classes makes eleven for ten plants
    const twice = [0, 10, 20, 30].map((lo) => sizes.filter((v) => v >= lo && v <= lo + 10).length);
    expect(sum(twice)).toBeGreaterThan(10);
  });

  it('the one right table among the four, and what each other one did', () => {
    const c = card('tracer', 3);
    const values = numbers(c.ask.split('Quelles')[0]);
    expect(values).toEqual([4, 10, 7, 15, 12, 9]);
    expect(c.options[c.correct]).toBe(heights(values, 0, 5, 4).join(' ; '));
    expect(Object.keys(c.wrong).map(Number)).toEqual([1, 2, 3]);
    // option 1: a value on a bound ranged in the class it closes (right bound in, left bound out)
    const closes = [0, 5, 10, 15].map((lo) => values.filter((v) => v > lo && v <= lo + 5).length);
    expect(c.options[1]).toBe(closes.join(' ; '));
    // option 2: 10 alone ranged in [5 ; 10[
    expect(numbers(c.options[2])).toEqual([1, 3, 1, 1]);
    expect(sum(numbers(c.options[2]))).toBe(values.length);
    // option 3: seven cells for six values
    expect(sum(numbers(c.options[3]))).toBe(7);
    expect(c.wrong[3]).toContain('7 pour 6 valeurs');
  });

  it('the cross-country run: 24 of 40 pupils is 60 %, more than half', () => {
    const c = card('groupe', 1);
    const bars = numbers(c.ask[0].split('barres')[1]);
    expect(bars).toEqual([4, 12, 16, 8]);
    expect(sum(bars)).toBe(40);
    expect(bars[2] + bars[3]).toBe(24); // the classes that open at 4 km and at 5 km
    expect((100 * 24) / 40).toBe(60);
    expect(c.lines).toEqual([
      '1) $16 + 8 = 24$ élèves',
      '2) $\\dfrac{24}{40} = 0{,}6 = 60\\,\\%$',
      '3) $60\\,\\% > 50\\,\\%$',
      'Le défi est réussi : plus de la moitié des élèves ont couru au moins 4 km.',
    ]);
    expect(text(card('groupe', 2))).toContain('24 %');
  });

  it('« à toi »: 14 of 50 is 28 %; the count, the half and the sum are told for what they are', () => {
    const c = card('groupe', 3);
    expect(c.answer).toBe((100 * 14) / 50);
    expect(c.wrong.map((w) => w.is)).toEqual([14, 14 / 2, 14 + 50]);
    expect(c.unit).toBe('%');
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
    const pick = card('tracer', 3);
    for (const why of Object.values(pick.wrong)) expect(why).not.toContain(pick.options[pick.correct]);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\\leqslant|\^|\d\s*[=+<>]\s*\d|\[\d/);
    }
  });
});
