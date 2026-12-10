import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);

describe('the deck of difference-de-deux-carres: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['developper', 'factoriser', 'carres']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the terrace, B = 9x² − 64, the vegetable plot', () => {
    expect((12 + 5) * (12 - 5)).toBe(119);
    expect(12 ** 2 - 25).toBe(119);
    expect(text(card('developper', 1))).toContain('144 - 25 = 119');
    expect(9 * 3 ** 2 - 64).toBe(17);
    expect((3 * 3 + 8) * (3 * 3 - 8)).toBe(17);
    expect(text(card('factoriser', 1))).toContain('17 \\\\times 1 = 17');
    expect((6 + 4) ** 2 - 6 ** 2).toBe(64);
    expect(8 * 6 + 16).toBe(64);
    expect(text(card('carres', 1))).toContain('8 \\\\times 6 + 16 = 64');
  });

  it('the traps’ proofs by a value', () => {
    expect([(5 + 4) * (5 - 4), 5 ** 2 - 8, 5 ** 2 - 16]).toEqual([9, 17, 9]);
    expect([(7 - 6) ** 2, 7 ** 2 - 36, 7 ** 2 - 12 * 7 + 36]).toEqual([1, 13, 1]);
    // (x + 7)(x − 7) at x = 10 is x² − 49, never x² + 49
    expect((10 + 7) * (10 - 7)).toBe(10 ** 2 - 49);
  });

  it('« à toi »: the answers and what each wrong answer did', () => {
    expect(card('developper', 3).answer).toBe(31 * 29);
    expect(card('developper', 3).answer).toBe(30 ** 2 - 1 ** 2);
    expect(card('developper', 3).wrong.map((w) => w.is)).toEqual([30 ** 2 + 1, 30 ** 2, 30 ** 2 - 2 * 1]);
    expect(card('carres', 3).answer).toBe(21 ** 2);
    expect(card('carres', 3).answer).toBe(400 + 40 + 1);
    expect(card('carres', 3).wrong.map((w) => w.is)).toEqual([20 ** 2 + 1, 20 ** 2 + 20 + 1, 21 * 2]);
    for (const c of all.filter((x) => x.kind === 'type'))
      for (const w of c.wrong) expect(w.why, String(w.is)).not.toContain(String(c.answer));
  });

  it('the one factorised form of 25x² − 4 among the four', () => {
    const c = card('factoriser', 3);
    expect(c.options[c.correct]).toBe('$(5x + 2)(5x - 2)$');
    for (const x of [1, 2, 3]) {
      expect((5 * x + 2) * (5 * x - 2)).toBe(25 * x * x - 4);
      expect((25 * x + 2) * (25 * x - 2)).not.toBe(25 * x * x - 4);
      expect((5 * x - 2) ** 2).not.toBe(25 * x * x - 4);
      expect((5 * x + 4) * (5 * x - 4)).not.toBe(25 * x * x - 4);
    }
    expect(Object.keys(c.wrong).map(Number)).toEqual([0, 2, 3]);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/[a-z]\(\w\)\s*=|\\times|\\div|\^|x\s*[-+=]/);
    }
  });
});
