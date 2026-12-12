import { describe, expect, it } from 'vitest';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const range = (n) => Array.from({ length: n }, (_, k) => k + 1);
/** Every case of two experiments, in order (first ; second). */
const cases = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const where = (list, test) => list.filter(([x, y]) => test(x, y)).length;

describe('the deck of probabilite-deux-epreuves: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['issues', 'evenement', 'contraire']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the urn and the coin: 6 cases, 1/6 for (2 ; pile), 2/6 = 1/3 for odd and face', () => {
    const all = cases(range(3), ['pile', 'face']);
    expect(all).toHaveLength(6);
    expect(where(all, (j, f) => j === 2 && f === 'pile')).toBe(1);
    expect(where(all, (j, f) => j % 2 === 1 && f === 'face')).toBe(2);
    const c = card('issues', 1);
    expect(c.lines[0]).toContain('3 \\times 2 = 6');
    expect(c.lines[2]).toContain('\\dfrac{2}{6} = \\dfrac{1}{3}');
    expect(card('issues', 2).ask).toContain('3 + 2 = 5');
  });

  it('« à toi »: a die of 8 and a wheel of 3 give 24 cases', () => {
    const c = card('issues', 3);
    expect(c.answer).toBe(cases(range(8), range(3)).length);
    expect(c.wrong.map((w) => w.is)).toEqual([8 + 3, 8]);
  });

  it('two four-faced dice: 16 cases, sum 6 in 3 of them, sum 7 in 2', () => {
    const all = cases(range(4), range(4));
    expect(all).toHaveLength(16);
    expect(where(all, (a, b) => a + b === 6)).toBe(3);
    expect(where(all, (a, b) => a + b === 7)).toBe(2);
    const c = card('evenement', 1);
    expect(c.lines[1]).toContain('\\dfrac{3}{16}');
    expect(c.lines[2]).toContain('\\dfrac{2}{16} < \\dfrac{3}{16}');
  });

  it('« à toi »: a sum of 4 with two six-faced dice is 3 cases of 36', () => {
    const all = cases(range(6), range(6));
    const c = card('evenement', 3);
    expect(c.answer).toBe(where(all, (a, b) => a + b === 4));
    expect(c.done).toContain(`sur ${all.length}`);
    // the wrongs: the pairs without order, and (2 ; 2) counted twice
    const unordered = new Set(all.filter(([a, b]) => a + b === 4).map(([a, b]) => [a, b].sort().join()));
    expect(c.wrong.map((w) => w.is)).toEqual([unordered.size, c.answer + 1]);
  });

  it('a wheel of 5 with 2 green, spun twice: 9/25 none, 16/25 at least one; the trap adds to 20', () => {
    const wheel = ['v', 'v', 'b', 'r', 'j'];
    const all = cases(wheel, wheel);
    expect(all).toHaveLength(25);
    expect(where(all, (a, b) => a !== 'v' && b !== 'v')).toBe(9);
    expect(where(all, (a, b) => a === 'v' || b === 'v')).toBe(16);
    expect(where(all, (a) => a === 'v') + where(all, (_, b) => b === 'v')).toBe(20);
    expect(card('contraire', 1).lines[2]).toBe('3) $1 - \\dfrac{9}{25} = \\dfrac{16}{25}$');
  });

  it('« à toi »: a coin twice, at least one pile is 3/4', () => {
    const all = cases(['pile', 'face'], ['pile', 'face']);
    expect(where(all, (a, b) => a === 'pile' || b === 'pile')).toBe(3);
    const c = card('contraire', 3);
    expect(c.options[c.correct]).toBe('$\\dfrac{3}{4}$');
  });

  it('no fair word, no « faux »', () => {
    const text = JSON.stringify(DECK);
    expect(text).not.toMatch(/faux|pari|mise|casino/i);
  });
});
