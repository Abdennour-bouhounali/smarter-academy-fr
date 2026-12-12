import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const text = (c) => JSON.stringify(c);
const sum = (list) => list.reduce((s, v) => s + v, 0);
/** The numbers of a sentence, in order (a space groups thousands). */
const numbers = (s) => (s.replace(/(\d) (\d{3})/g, '$1$2').match(/\d+/g) ?? []).map(Number);

describe('the deck of frequence-et-probabilite: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['simuler', 'stabiliser', 'juger']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the pencils: 40 pencils, 14 blue; 0…40 is 41 numbers', () => {
    const c = card('simuler', 1);
    expect(numbers(c.ask[0]).slice(0, 2)).toEqual([40, 14]);
    expect(c.lines[0]).toContain('$N = 40$');
    expect(c.lines[1]).toContain('n \\leqslant 14');
    expect(40 - 0 + 1).toBe(41);
    expect(c.lines[2]).toContain('41 nombres');
    expect(c.lines[3]).toContain('\\dfrac{14}{40}');
  });

  it('« à toi »: 15 parts, 6 yellow → yellow if n ⩽ 6; the wrong answers are the bound and the others', () => {
    const c = card('simuler', 3);
    expect(c.answer).toBe(6);
    expect(c.wrong.map((w) => w.is)).toEqual([15, 15 - 6]);
  });

  it('the drawing pin: 21 of 50 is 42 %, 760 of 2 000 is 38 %', () => {
    const c = card('stabiliser', 1);
    expect(numbers(c.ask[0])).toEqual([50, 21, 2000, 760]);
    expect([(100 * 21) / 50, (100 * 760) / 2000]).toEqual([42, 38]);
    expect(c.lines[0]).toBe('1) $\\dfrac{21}{50} = 0{,}42 = 42\\,\\%$');
    expect(c.lines[1]).toBe('2) $\\dfrac{760}{2\\,000} = 0{,}38 = 38\\,\\%$');
    expect(c.lines[3]).toContain('38');
    // the trap: 3 of 4 is 75 %
    expect((100 * 3) / 4).toBe(75);
    expect(text(card('stabiliser', 2))).toContain('75');
  });

  it('« à toi »: 296 of 800 is 37 %; the count and the decimal are its wrong answers', () => {
    const c = card('stabiliser', 3);
    expect((100 * 296) / 800).toBe(c.answer);
    expect(c.wrong.map((w) => w.is)).toEqual([296, 296 / 800]);
    expect(c.done).toBe('$\\dfrac{296}{800} = 0{,}37 = 37\\,\\%$');
  });

  it('the wheel of four colours: 1 200 spins, 300 each; red 310 ≈ 25,8 %; the gaps are 12 at most', () => {
    const c = card('juger', 1);
    const counts = numbers(c.ask[0]).slice(-4);
    expect(counts).toEqual([296, 310, 288, 306]);
    expect(sum(counts)).toBe(1200);
    expect(1200 / 4).toBe(300);
    expect(Math.round((1000 * 310) / 1200) / 10).toBe(25.8);
    expect(Math.max(...counts.map((v) => Math.abs(v - 300)))).toBe(12);
    expect(c.lines[0]).toBe('1) $\\dfrac{1}{4} \\times 1\\,200 = 300$');
    expect(c.lines[2]).toContain('12 au plus');
    expect(text(card('juger', 2))).toContain('288 fois au lieu de 300');
  });

  it('« à toi »: of 1 200 throws, 200 expected per face; only 370 is far', () => {
    const c = card('juger', 3);
    expect(1200 / 6).toBe(200);
    const gaps = c.options.map((o) => Math.abs(Number(o) - 200));
    expect(gaps[c.correct]).toBeGreaterThan(100);
    gaps.forEach((g, i) => i !== c.correct && expect(g).toBeLessThanOrEqual(14));
  });
});
