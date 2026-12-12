// The deck of mettre-un-probleme-en-equation: three stops in the order of the keys, every number re-computed by an
// oracle of its own (an equation solved by trying every whole value), a wrong answer's reason never the right answer,
// every symbol in KaTeX, its headline numbers its own.
import { describe, expect, it } from 'vitest';
import { DECK } from './deck';
import { STORY } from './world/story';
import CLASS_TEST from '../../../../../../../../../content/class-tests/3e/mettre-un-probleme-en-equation.json';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
/** Every whole or half value from −100 to 200 that makes a·x + b = c·x + d true. */
const roots = (a, b, c, d) => {
  const out = [];
  for (let i = -200; i <= 400; i += 1) if (a * (i / 2) + b === c * (i / 2) + d) out.push(i / 2);
  return out;
};
/** The numbers of a sentence, in order. */
const numbers = (s) => (String(s).match(/\d+/g) ?? []).map(Number);
const numbersIn = (t) =>
  (
    t
      .replace(/\d+,\d+/g, ' ')
      .replace(/(\d)(?:\\,|\{\\,\}|[   ])(\d{3})(?!\d)/g, '$1$2')
      .match(/\d+/g) ?? []
  ).map(Number);
const BANK = Object.values(
  import.meta.glob('../../../../../../../../../content/practice/3e/mettre-un-probleme-en-equation/**/*.json', {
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
    [q.text, ...(q.options ?? []), String(q.answer)].flatMap((t) => numbersIn(String(t ?? ''))),
  ),
);

describe('the deck of mettre-un-probleme-en-equation: every number re-computed', () => {
  it('three stops, one per key, in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(Object.keys(STORY.windows));
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].ask.slice(1).map((q) => q.slice(0, 2))).toEqual(['1)', '2)', '3)']);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the rules: 7x + 4 = 3x + 24 at x = 5, both members 39', () => {
    expect(roots(7, 4, 3, 24)).toEqual([5]);
    expect([7 * 5 + 4, 3 * 5 + 24]).toEqual([39, 39]);
    expect(card('verifier', 0).formula).toBe('$7 \\times 5 + 4 = 39 \\quad 3 \\times 5 + 24 = 39$');
  });

  it('traduire: the gardeners 6x + 9 = 4x + 47 at 19; the trap 3(x + 4); five pens', () => {
    const c = card('traduire', 1);
    expect(numbers(c.ask[0])).toEqual([6, 9, 4, 47]);
    expect(roots(6, 9, 4, 47)).toEqual([19]);
    expect(c.lines[2]).toBe(`3) $2x = ${47 - 9}$, donc $x = 19$.`);
    expect(6 * 19 + 9).toBe(4 * 19 + 47);
    expect([3 * 4]).toEqual([12]);
    const t = card('traduire', 3);
    expect(roots(t.answer, 3, 0, 28)).toEqual([5]);
    expect(t.wrong.map((w) => w.is)).toEqual([t.answer + 1, 28]);
  });

  it('résoudre: the crêpes 5(x − 3) = 2x + 42 at 19, 80 good crêpes; the trap; 6x − 3 = 2x + 89 at 23', () => {
    const c = card('resoudre', 1);
    expect(roots(5, -15, 2, 42)).toEqual([19]);
    expect(5 * (19 - 3)).toBe(80);
    expect(2 * 19 + 42).toBe(80);
    expect(c.lines.at(-1)).toContain('80');
    // the trap: 4x + 7 = x + 19 gives 4x = x + 12, not x + 26
    expect([19 - 7, 19 + 7]).toEqual([12, 26]);
    const t = card('resoudre', 3);
    expect(roots(6, -3, 2, 89)).toEqual([t.answer]);
    expect(t.wrong.map((w) => w.is)).toEqual([4 * t.answer, (89 - 3) / 4]);
  });

  it('vérifier: the cinema 11n = 5n + 42 at 7, 77 €; 8 sessions 88 € and 82 €; the coaches; the florist’s 43 roses', () => {
    expect(roots(11, 0, 5, 42)).toEqual([7]);
    expect([11 * 7, 5 * 7 + 42]).toEqual([77, 77]);
    expect([11 * 8, 5 * 8 + 42]).toEqual([88, 82]);
    expect(175 / 50).toBe(3.5);
    expect([175 - 3 * 50, Math.ceil(175 / 50)]).toEqual([25, 4]);
    const t = card('verifier', 3);
    expect(roots(8, 3, 10, -7)).toEqual([5]);
    expect(t.answer).toBe(8 * 5 + 3);
    expect(t.wrong.map((w) => w.is)).toEqual([5, 8 * 5]);
    expect(t.done).toBe('$8 \\times 5 + 3 = 43$ et $10 \\times 5 - 7 = 43$');
  });

  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
  });

  it('its headline numbers are its own: none is asked in the class test, none in the exercise bank', () => {
    expect(BANK.length).toBe(50);
    expect(askedInBank.size).toBeGreaterThan(10); // the readers do read
    const own = [39, 47, 28, 80, 89, 92, 77, 88, 82, 175, 43];
    const written = all.flatMap((c) => numbersIn(text(c).replace(/\\\\/g, '\\')));
    expect(written).toEqual(expect.arrayContaining(own));
    expect(own.filter((k) => askedInClass.has(k))).toEqual([]);
    expect(own.filter((k) => askedInBank.has(k))).toEqual([]);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\d\s*[=×÷<>]\s*\d/);
    }
  });
});
