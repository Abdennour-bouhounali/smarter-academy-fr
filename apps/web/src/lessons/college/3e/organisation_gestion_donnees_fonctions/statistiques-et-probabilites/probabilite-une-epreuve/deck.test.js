import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const short = (a, b) => [a / gcd(a, b), b / gcd(a, b)];
/** The numbers of a sentence, in order. */
const numbers = (s) => (s.match(/\d+/g) ?? []).map(Number);

describe('the deck of probabilite-une-epreuve: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['issues', 'compter', 'contraire']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the die of dots: 6 + 4 + 2 = 12 faces, three colours not equally likely, twelve faces that are', () => {
    const c = card('issues', 1);
    const dots = numbers(c.ask[0].split(':')[1]);
    expect(dots).toEqual([6, 4, 2]);
    expect(dots[0] + dots[1] + dots[2]).toBe(numbers(c.ask[0])[0]);
    expect(new Set(dots).size).toBeGreaterThan(1);
    expect(c.lines[0]).toContain(`${dots.length} issues`);
    expect(c.lines[2]).toContain('12 issues');
    expect(text(card('issues', 2))).toContain('\\dfrac{6}{12}');
  });

  it('« à toi »: three colours of 5 balls — 3 outcomes; 15 and 5 told for what they count', () => {
    const c = card('issues', 3);
    expect(c.answer).toBe(3);
    expect(c.wrong.map((w) => w.is)).toEqual([5 + 5 + 5, 5]);
  });

  it('the 24 cards: 4 multiples of 5, 12 even numbers', () => {
    const cards = range(1, 24);
    const five = cards.filter((v) => v % 5 === 0);
    const even = cards.filter((v) => v % 2 === 0);
    expect(five).toEqual([5, 10, 15, 20]);
    expect(even).toHaveLength(12);
    const c = card('compter', 1);
    expect(c.lines[1]).toBe(
      `2) 5, 10, 15 et 20 : $p = \\dfrac{4}{24} = \\dfrac{${short(4, 24)[0]}}{${short(4, 24)[1]}}$`,
    );
    expect(c.lines[2]).toBe(
      `3) 12 nombres pairs : $p = \\dfrac{12}{24} = \\dfrac{${short(12, 24)[0]}}{${short(12, 24)[1]}}$`,
    );
    // the trap divides by the OTHER cards
    expect(24 - five.length).toBe(20);
  });

  it('the bag of tokens: 7 of 16; each wrong fraction says what it counted', () => {
    const c = card('compter', 3);
    expect(c.options[c.correct]).toBe(`$\\dfrac{7}{${7 + 9}}$`);
    expect(c.options[1]).toBe('$\\dfrac{7}{9}$');
    expect(c.options[2]).toBe(`$\\dfrac{9}{${7 + 9}}$`);
  });

  it('the club: 8 of 30 in quatrième, the contrary 22 of 30 = 11 of 15', () => {
    const c = card('contraire', 1);
    expect(30 - 8).toBe(22);
    expect(short(22, 30)).toEqual([11, 15]);
    expect(c.lines[2]).toBe('3) $1 - \\dfrac{8}{30} = \\dfrac{22}{30} = \\dfrac{11}{15}$');
    expect(text(card('contraire', 2))).toContain('\\dfrac{22}{30}');
  });

  it('« à toi »: cards 1 to 12, « moins de 4 » is 3 cards, « au moins 4 » 9', () => {
    const c = card('contraire', 3);
    const cards = range(1, 12);
    expect(cards.filter((v) => v < 4)).toHaveLength(3);
    expect(c.answer).toBe(cards.filter((v) => v >= 4).length);
    expect(c.wrong.map((w) => w.is)).toEqual([3, cards.filter((v) => v > 4).length]);
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
    const pick = card('compter', 3);
    for (const why of Object.values(pick.wrong)) expect(why).not.toContain(pick.options[pick.correct]);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\\leqslant|\^|\d\s*[=+<>]\s*\d/);
    }
  });
});
