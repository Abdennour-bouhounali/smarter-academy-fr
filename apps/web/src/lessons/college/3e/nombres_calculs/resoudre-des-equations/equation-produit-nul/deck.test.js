import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);

describe('the deck of equation-produit-nul: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['produit-nul', 'resoudre', 'factoriser']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the programme (x − 8)(x + 5), E = (3x − 12)(x + 6), F = (x + 1)² − 64', () => {
    // the programme, played with a few numbers
    for (const x of [-3, 0, 2, 8, 11]) expect((x - 8) * (x + 5)).toBe(x * x - 3 * x - 40);
    expect((8 - 8) * (8 + 5)).toBe(0);
    expect(text(card('produit-nul', 1))).toContain('0 \\\\times 13 = 0');
    expect((3 * 0 - 12) * (0 + 6)).toBe(-72);
    for (const x of [4, -6]) expect((3 * x - 12) * (x + 6) + 0).toBe(0);
    expect((3 * 4 - 12) * (4 + 6)).toBe(0);
    expect(text(card('resoudre', 1))).toContain('0 \\\\times 10 = 0');
    for (const x of [-2, 0, 3, 7]) expect((x + 1) ** 2 - 64).toBe((x - 7) * (x + 9));
    for (const x of [7, -9]) expect((x + 1) ** 2 - 64 + 0).toBe(0);
    expect(8 ** 2).toBe(64);
  });

  it('the traps’ proofs by a value', () => {
    expect((8 - 2) * (8 + 3)).toBe(66);
    expect([(5 + 5) * (5 - 3), (-5 + 5) * (-5 - 3) + 0]).toEqual([20, 0]);
    expect([0 ** 2, 9 * 0]).toEqual([0, 0]);
  });

  it('« à toi »: the answers and what each wrong answer did', () => {
    const t = card('resoudre', 3);
    expect(3 * t.answer - 15).toBe(0);
    expect(t.answer).toBeGreaterThan(0);
    expect(t.wrong.map((w) => w.is)).toEqual([15, -t.answer, -2]);
    expect(-2 + 2).toBe(0);
    for (const c of all.filter((x) => x.kind === 'type'))
      for (const w of c.wrong) expect(w.why, String(w.is)).not.toContain(String(c.answer));
    // a × b = 0 with a = 7: b = 0
    const p = card('produit-nul', 3);
    expect(p.options[p.correct]).toBe('$b = 0$');
    expect([7 * 7, 7 * -7]).toEqual([49, -49]);
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('the solutions of 4x² − 1 among the four', () => {
    const c = card('factoriser', 3);
    expect(c.options[c.correct]).toBe('$x = 0{,}5$ ou $x = -0{,}5$');
    for (const x of [0.5, -0.5]) expect(4 * x * x - 1).toBe(0);
    for (const x of [0, 1, 3]) expect(4 * x * x - 1).toBe((2 * x - 1) * (2 * x + 1));
    expect(4 * 2 * 2 - 1).toBe(15);
    expect(4 * 0.25 * 0.25 - 1).toBe(-0.75);
    expect(0.25 * 0.25).toBe(0.0625);
    expect(Object.keys(c.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/[a-z]\(\w\)\s*=|\\times|\\div|\^|x\s*[-+=]/);
    }
  });
});
