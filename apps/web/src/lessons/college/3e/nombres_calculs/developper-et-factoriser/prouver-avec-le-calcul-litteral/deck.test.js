import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const XS = [-4, -1, 0, 1, 2, 3, 7, 10];

describe('the deck of prouver-avec-le-calcul-litteral: every number re-computed', () => {
  it('four stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['programme', 'preuve', 'contre-exemple', 'entiers']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the brevet subjects', () => {
    // the programme: +6, ×2, −12 is the double
    expect((5 + 6) * 2 - 12).toBe(10);
    for (const x of XS) expect((x + 6) * 2 - 12).toBe(2 * x);
    expect(text(card('programme', 1))).toContain('22 - 12 = 10');
    // (x + 3)² and x² + 6x + 9
    expect([(2 + 3) ** 2, 2 ** 2 + 6 * 2 + 9]).toEqual([25, 25]);
    for (const x of XS) expect((x + 3) ** 2).toBe(x * x + 6 * x + 9);
    // Sam's x² + 4 and 4x: equal at 2 only
    expect([2 ** 2 + 4, 4 * 2, 1 ** 2 + 4, 4 * 1]).toEqual([8, 8, 5, 4]);
    expect(XS.filter((x) => x * x + 4 === 4 * x)).toEqual([2]);
    // four consecutive integers
    expect(5 + 6 + 7 + 8).toBe(26);
    for (const n of XS) expect(n + (n + 1) + (n + 2) + (n + 3)).toBe(2 * (2 * n + 3));
  });

  it('the traps’ proofs by a value', () => {
    expect([(1 + 4) * 3, 3 * 1 + 4]).toEqual([15, 7]);
    // x² and 3x − 2 agree with 1 and 2, not with 0
    expect([1, 2].every((x) => x * x === 3 * x - 2)).toBe(true);
    expect(0 * 0).not.toBe(3 * 0 - 2);
    expect(2 ** 2 + 4).toBe(4 * 2);
    expect(1 ** 2 + 4).not.toBe(4 * 1);
  });

  it('« à toi »: the answers and what each wrong answer did', () => {
    const p = card('programme', 3);
    expect(p.answer).toBe((7 - 3) * 5);
    expect(p.wrong.map((w) => w.is)).toEqual([7 * 5 - 3, 7 * 5, 7 - 3]);
    const q = card('preuve', 3);
    expect(q.answer).toBe(2 + 7);
    for (const x of XS) expect((x + 2) * (x + 7)).toBe(x * x + 9 * x + 14);
    expect(q.wrong.map((w) => w.is)).toEqual([2 * 7, 2, 7]);
    const e = card('entiers', 3);
    expect(e.answer * 3).toBe(72);
    expect(e.wrong.map((w) => w.is)).toEqual([23, 25, 72 / 2]);
    expect([22 + 23 + 24, 24 + 25 + 26]).toEqual([69, 75]);
    for (const c of all.filter((x) => x.kind === 'type'))
      for (const w of c.wrong) expect(w.why, String(w.is)).not.toContain(String(c.answer));
  });

  it('the one counter-example to x² = 3x among the four', () => {
    const c = card('contre-exemple', 3);
    expect(c.options[c.correct]).toBe('$x = 1$');
    expect([0, 3].every((x) => x * x === 3 * x)).toBe(true);
    expect(1 * 1).not.toBe(3 * 1);
    expect(Object.keys(c.wrong).map(Number)).toEqual([0, 1, 3]);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/[a-z]\(\w\)\s*=|\\times|\\div|\^|x\s*[-+=]/);
    }
  });
});
