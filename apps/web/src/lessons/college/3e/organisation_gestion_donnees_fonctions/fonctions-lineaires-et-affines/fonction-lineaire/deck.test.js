import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);

describe('the deck of fonction-lineaire: every number re-computed', () => {
  it('the printer, the candle, f(8) = 28, the comté', () => {
    expect(12 * 15).toBe(180);
    expect(text(card('reconnaitre', 1))).toContain('12 \\\\times 15 = 180');
    expect(1.5 * 4).toBe(6);
    expect(1.5 * 6).toBe(9);
    expect(text(card('representer', 1))).toContain('1{,}5 \\\\times 4 = 6');
    expect(28 / 8).toBe(3.5);
    expect(3.5 * 20).toBe(70);
    expect(text(card('coefficient', 1))).toContain('3{,}5 \\\\times 20 = 70');
    expect(10 / 4).toBe(2.5);
    expect(18 * 0.4).toBeCloseTo(7.2, 9);
    expect(27 / 18).toBe(1.5);
  });

  it('« à toi »: the answers and what each wrong answer did', () => {
    expect(card('representer', 3).answer).toBe(2.5 * 6);
    expect(card('representer', 3).wrong.map((w) => w.is)).toEqual([2.5 + 6, 6 / 2.5]);
    expect(card('coefficient', 3).answer).toBe(32 / 5);
    expect(card('coefficient', 3).wrong.map((w) => w.is)).toEqual([5 / 32, 32 - 5, 32 * 5]);
    expect(card('modeliser', 3).answer).toBe((45 / 6) * 10);
    expect(card('modeliser', 3).wrong.map((w) => w.is)).toEqual([45 + 4, 45 * 10, 45 / 6]);
  });

  it('the one linear function among the four', () => {
    const c = card('reconnaitre', 3);
    expect(c.options[c.correct]).toBe('$f(x) = -2{,}5x$');
  });

  it('the figure is orthonormal and its line passes through the origin and (4 ; 6)', () => {
    const fig = card('representer', 0).fig;
    // one unit = 30 px on both axes, origin at (44, 300)
    expect(fig).toContain('M44 300L224 30');
    expect(fig).toContain(`cx="${44 + 4 * 30}" cy="${300 - 6 * 30}"`);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '').replace(/"fig":"[^"]*(\\"[^"]*)*"/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/[a-z]\(\w\)\s*=|\\times|\\div/);
    }
  });
});
