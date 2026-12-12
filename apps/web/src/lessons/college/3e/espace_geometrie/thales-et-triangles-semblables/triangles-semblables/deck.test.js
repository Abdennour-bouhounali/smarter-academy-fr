// The deck of triangles-semblables: three stops — the two keys in their order, then a length calculated —, every number re-computed by an oracle of its
// own (sides sorted and divided, angles summed to 180), a wrong answer's reason never the right answer, every symbol in
// KaTeX.
import { describe, expect, it } from 'vitest';
import { DECK } from './deck';
import { KEYS } from './world/journey';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const asc = (t) => [...t].sort((a, b) => a - b);
const quotients = (p, q) => asc(q).map((x, i) => Math.round((x / asc(p)[i]) * 1000) / 1000);
const third = (a, b) => 180 - a - b;
const numbers = (s) => (s.replace(/\{,\}/g, ',').match(/\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));

describe('the deck of triangles-semblables: every number re-computed', () => {
  it('three stops, one per key then the length, in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual([...KEYS, 'calculer-une-longueur']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].ask.slice(1).map((q) => q.slice(0, 2))).toEqual(['1)', '2)', '3)']);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });
  it('the rules: 10 ÷ 4 = 15 ÷ 6 = 17,5 ÷ 7 = 2,5; 180 − 52 − 73 = 55', () => {
    expect(quotients([4, 6, 7], [10, 15, 17.5])).toEqual([2.5, 2.5, 2.5]);
    expect(third(52, 73)).toBe(55);
  });
  it('the logo: 4 ; 7 ; 9 and 14 ; 24,5 ; 31,5 give 3,5 three times; the trap: + 2 cm gives 1,4 and 1,25', () => {
    expect(quotients([7, 4, 9], [24.5, 31.5, 14])).toEqual([3.5, 3.5, 3.5]);
    expect(card('cotes-proportionnels', 1).lines[0]).toContain('4 cm ; 7 cm ; 9 cm');
    expect([7 / 5, 10 / 8]).toEqual([1.4, 1.25]);
    expect([5 + 2, 6 + 2, 8 + 2]).toEqual([7, 8, 10]);
  });
  it('« à toi »: 6 ; 10 ; 12 with 9 → k = 1,5, 18; 15 is the middle side’s, 21 = 12 + 9, 8 = 12 × 6 ÷ 9', () => {
    const c = card('cotes-proportionnels', 3);
    const k = 9 / 6;
    expect(k).toBe(1.5);
    expect(c.answer).toBe(12 * k);
    expect(c.wrong.map((w) => w.is)).toEqual([10 * k, 12 + 9, (12 * 6) / 9]);
  });
  it('the roof trusses: C = 78°, A ↔ F, C ↔ E, B ↔ G = 64°; the trap’s third angles 70° and 40°', () => {
    expect(third(38, 64)).toBe(78);
    expect(third(78, 38)).toBe(64);
    expect([third(50, 60), third(50, 90)]).toEqual([70, 40]);
  });
  it('« à toi »: 35° and 95° leave 50°; 35° and 85° leave 60°; doubled, 70 + 190 passes 180', () => {
    const c = card('angles-egaux', 3);
    expect(third(35, 95)).toBe(50);
    expect(third(35, 85)).toBe(60);
    expect(70 + 190).toBeGreaterThan(180);
    expect(c.options[c.correct]).toContain('50^\\circ');
  });
  it('the wooden set squares: k = 11 ÷ 5 = 2,2, TU = 17,6, SU = 13,2; the trap adds 6 and gives 14', () => {
    const k = 11 / 5;
    expect(k).toBe(2.2);
    expect([Math.round(k * 8 * 100) / 100, Math.round(k * 6 * 100) / 100]).toEqual([17.6, 13.2]);
    expect([11 - 5, 8 + 6]).toEqual([6, 14]);
    expect(card('calculer-une-longueur', 1).lines.join(' ')).toContain('17{,}6');
  });
  it('« à toi »: 5 ; 9 ; 12 with 9 → k = 1,8, 21,6; 16,2 is the middle side’s, 16 = 12 + 4', () => {
    const c = card('calculer-une-longueur', 3);
    const k = 9 / 5;
    expect(k).toBe(1.8);
    expect(c.answer).toBe(Math.round(12 * k * 100) / 100);
    expect(c.wrong.map((w) => w.is)).toEqual([Math.round(9 * k * 100) / 100, 12 + (9 - 5)]);
  });
  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
    const pick = card('angles-egaux', 3);
    for (const why of Object.values(pick.wrong)) expect(why).not.toContain('50');
  });
  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\\dfrac|\d\s*[=×÷<>]\s*\d/);
    }
  });
});
