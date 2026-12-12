import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const text = (c) => JSON.stringify(c);
// an oracle of its own: rationals [n, d] by their own gcd
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const q = (n, d = 1) => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return [(s * n) / g, (s * d) / g];
};
const plus = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const minus = (a, b) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const times = (a, b) => q(a[0] * b[0], a[1] * b[1]);
const over = (a, b) => q(a[0] * b[1], a[1] * b[0]);

describe('the deck of calculer-avec-des-fractions: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['operation', 'reste', 'priorites']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the seamstress, the pie, the flask', () => {
    expect(times(q(2, 7), q(7, 2))).toEqual(q(1));
    const left = minus(q(7, 2), q(1));
    expect([left, over(left, q(5, 8))]).toEqual([q(5, 2), q(4)]);
    expect(text(card('operation', 1))).toContain('Elle peut couper 4 rubans');
    expect(plus(q(3, 4), q(2, 3))).toEqual(q(17, 12));
    expect(times(q(3, 4), q(2, 3))).toEqual(q(1, 2));
    expect(minus(q(4, 5), q(1, 3))).toEqual(q(7, 15));
    expect(card('operation', 3).correct).toBe(0);
  });

  it('the garden, the cake, the hall', () => {
    expect(360 / 3).toBe(120);
    const rest = minus(q(1), q(1, 3));
    const lawn = times(q(3, 4), rest);
    expect([rest, lawn, (360 * lawn[0]) / lawn[1]]).toEqual([q(2, 3), q(1, 2), 180]);
    expect(360 - 120 - 180).toBe(60);
    expect(times(q(1, 3), q(1, 2))).toEqual(q(1, 6));
    expect(plus(q(1, 2), q(1, 6))).toEqual(q(2, 3));
    expect(plus(q(1, 2), q(1, 3))).toEqual(q(5, 6));
    const hall = card('reste', 3);
    expect([480 / 5, 480 - 96, ((480 - 96) * 3) / 4]).toEqual([96, 384, 288]);
    expect(hall.answer).toBe(288);
    expect(hall.wrong.map((w) => w.is)).toEqual([(480 * 3) / 4, 384, 96]);
    expect(judge(hall, '288').ok).toBe(true);
    for (const w of hall.wrong) expect(judge(hall, String(w.is)).ok).toBe(false);
  });

  it('A and B, the half plus a half times four, the quotient first', () => {
    const A = minus(q(2, 3), times(q(5, 6), q(4, 5)));
    const B = times(minus(q(2, 3), q(5, 6)), q(4, 5));
    expect([times(q(5, 6), q(4, 5)), A, minus(q(2, 3), q(5, 6)), B]).toEqual([q(2, 3), q(0), q(-1, 6), q(-2, 15)]);
    expect(plus(q(1, 2), times(q(1, 2), q(4)))).toEqual(q(5, 2));
    expect(times(plus(q(1, 2), q(1, 2)), q(4))).toEqual(q(4)); // left to right: the trap
    const pick = card('priorites', 3);
    expect(minus(q(3, 5), over(q(1, 5), q(1, 2)))).toEqual(q(1, 5));
    expect(over(minus(q(3, 5), q(1, 5)), q(1, 2))).toEqual(q(4, 5)); // left to right
    expect(minus(q(3, 5), times(q(1, 5), q(1, 2)))).toEqual(q(1, 2)); // multiplied instead of divided
    expect(pick.options[pick.correct]).toBe('$\\tfrac{1}{5}$');
  });

  it('every formula is KaTeX and the word « faux » is never written', () => {
    for (const s of DECK.stops)
      for (const c of s.cards) {
        const t = text(c);
        expect(/\bfaux\b|\bfausse\b/i.test(t), t).toBe(false);
        expect(t.split('$').length % 2, t).toBe(1);
      }
  });
});
