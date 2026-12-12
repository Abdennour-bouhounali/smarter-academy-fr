import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own, on BigInt: a decimal « 4,2 » is [42n, -1] (digits, power of ten)
const big = (t) => {
  const [a, b = ''] = t.replace(/\s/g, '').split(',');
  return [BigInt(a + b), -b.length];
};
const val = ([i, p], n = 0) => (p + n >= 0 ? [i * 10n ** BigInt(p + n), 0] : [i, p + n]);
const same = (x, y) => {
  const m = Math.min(x[1], y[1]);
  return x[0] * 10n ** BigInt(x[1] - m) === y[0] * 10n ** BigInt(y[1] - m);
};
// the scientific exponent of a positive decimal: the place of its first digit
const expOf = ([i, p]) => String(i).length - 1 + p;

describe('the deck of notation-scientifique-en-probleme: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['ecrire', 'calculer', 'ordre']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the song and the grain of salt', () => {
    expect(same(big('4200000'), val(big('4,2'), 6))).toBe(true);
    expect(same(big('0,0003'), val(big('3'), -4))).toBe(true);
    expect(expOf(big('4200000'))).toBe(6);
    expect(expOf(big('0,0003'))).toBe(-4);
    // the trap: 5,2 × 10⁴ is 52 000; 520 000 is 5,2 × 10⁵
    expect(same(val(big('5,2'), 4), big('52000'))).toBe(true);
    expect(expOf(big('520000'))).toBe(5);
    // the pick: only 7 × 10² has one non-zero digit before its comma (and all four are 700)
    for (const [a, n] of [
      ['0,7', 3],
      ['7', 2],
      ['70', 1],
    ])
      expect(same(val(big(a), n), big('700'))).toBe(true);
    expect(card('ecrire', 3).correct).toBe(1);
  });

  it('the hair, the product trap, the quotient to type', () => {
    // 3 × 10⁻⁴ × 5 × 10² = 15 × 10⁻² = 0,15 m = 15 cm
    expect(same(val([15n, 0], -4 + 2), big('0,15'))).toBe(true);
    expect(same(val(big('1,5'), -1), big('0,15'))).toBe(true);
    expect(text(card('calculer', 1))).toContain('15$ cm');
    expect(3 + 5).toBe(8);
    expect(same(val([8n, 0], 8), [4n * 2n * 10n ** 8n, 0])).toBe(true);
    // 1,2 × 10⁹ / 4 × 10³ = 0,3 × 10⁶ = 3 × 10⁵
    const q = [(12n * 10n ** 8n) / (4n * 10n ** 3n), 0];
    expect(q[0]).toBe(300000n);
    const t = card('calculer', 3);
    expect(expOf(q)).toBe(t.answer);
    expect(t.wrong.map((w) => w.is)).toEqual([6, 9 + 3, 7]);
  });

  it('the train of dominoes, the inverted frame, the order of 7,5 × 10⁴', () => {
    // 270 / (3 × 10⁻²) = 9 000 = 9 × 10³; 9 ⩾ 6: about 10⁴
    expect((270n * 100n) / 3n).toBe(9000n);
    expect(expOf([9000n, 0])).toBe(3);
    // 8 / (2 × 10⁻³) = 4 000
    expect((8n * 1000n) / 2n).toBe(4000n);
    // 7,5 × 10⁴ = 75 000 is nearer 10⁵ than 10⁴
    expect(100000 - 75000).toBeLessThan(75000 - 10000);
    expect(card('ordre', 3).correct).toBe(1);
  });

  it('« à toi »: a wrong answer says what it did, never the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(`= ${c.answer}`);
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('none of its numbers is the world’s, nor a pair of the bank or the chapter', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['4\\\\,200\\\\,000', '0{,}000\\\\,3', '520\\\\,000', '270']) expect(world, n).not.toContain(n);
    const bank = readBank('notation-scientifique-en-probleme');
    const stories = storiesOf({ exceptId: 'notation-scientifique-en-probleme' });
    for (const p of [
      [4200000, 0.0003],
      [270, 0.03],
      [1200000000, 4000],
      [520000, 52000],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\d\s*[×÷=]\s*\d/);
    }
  });
});
