import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: multiplications and divisions one at a time, an exponent found by dividing until 1
const near = (a, b) => Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));
const times = (a, e) => {
  let v = 1;
  for (let i = 0; i < Math.abs(e); i += 1) v = e > 0 ? v * a : v / a;
  return v;
};
const expOf = (a, v) => {
  let k = 0;
  let x = v;
  for (let i = 0; i < 80 && !near(x, 1); i += 1) {
    if (x > 1) {
      x /= a;
      k += 1;
    } else {
      x *= a;
      k -= 1;
    }
  }
  return near(x, 1) ? k : null;
};

describe('the deck of puissances-d-exposant-negatif: every number re-computed', () => {
  it('four stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['quotient', 'inverse', 'definition', 'regles']);
    expect(DECK.stops.map((s) => s.id)).toEqual(Object.keys(STORY.windows));
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the photocopier, the bacterium, the tiled wall, the data centre', () => {
    // 5 reductions in 3, 2 enlargements: × 3² ÷ 3⁵ = 1/27; 54 cm → 2 cm
    expect(expOf(3, times(3, 2) / times(3, 5))).toBe(-3);
    expect(near(54 * (times(3, 2) / times(3, 5)), 2)).toBe(true);
    expect(text(card('quotient', 1))).toContain('54 \\\\div 27 = 2');
    // 10⁻⁶ m: 0,000 001 m; a million side by side make 1 m
    expect(near(times(10, -6), 0.000001)).toBe(true);
    expect(Math.round(1 / times(10, -6))).toBe(1000000);
    // 3⁴ tiles of 3⁻⁶ m²: 3⁻², 1/9 m²
    expect(expOf(3, times(3, 4) * times(3, -6))).toBe(-2);
    expect(near(times(3, 4) * times(3, -6), 1 / 9)).toBe(true);
    // 10³ racks × 10² disks × 10¹³ bytes = 10¹⁸; × 10⁻¹⁵ kWh = 10³ kWh
    expect(expOf(10, times(10, 3) * times(10, 2))).toBe(5);
    expect(expOf(10, times(10, 5) * times(10, 13))).toBe(18);
    expect(expOf(10, times(10, 18) * times(10, -15))).toBe(3);
  });

  it('the traps’ proofs', () => {
    expect(near((5 * 5) / (5 * 5), 1)).toBe(true);
    expect(near(times(3, -3), 1 / 27)).toBe(true);
    expect(times(3, -3)).toBeGreaterThan(0);
    expect(expOf(10, times(10, 3) * times(10, -5))).toBe(-2);
    expect(3 * -5).toBe(-15); // the trap's exponents multiplied
    expect(expOf(10, times(times(10, -2), 3))).toBe(-6);
    expect(-2 + 3).toBe(1); // the trap's exponents added
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const q = card('quotient', 3);
    expect(Math.round(times(7, 6) / times(7, 4))).toBe(q.answer);
    expect(q.wrong.map((w) => w.is)).toEqual([6 - 4, 7, 0]);
    const i = card('inverse', 3);
    expect(times(2, -5)).toBe(i.answer);
    expect(i.wrong.map((w) => w.is)).toEqual([-times(2, 5), 2 * -5, times(2, 5)]);
    const r = card('regles', 3);
    expect(expOf(10, times(10, 5) / times(10, -4))).toBe(r.answer);
    expect(r.wrong.map((w) => w.is)).toEqual([5 - 4, 5 * -4, -9]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('the one product equal to 5⁻¹ among the four', () => {
    const c = card('definition', 3);
    const exps = [
      [2, -3],
      [2, 3],
      [-2, -3],
      [6, -6],
    ].map(([x, y]) => expOf(5, times(5, x) * times(5, y)));
    expect(exps).toEqual([-1, 5, -5, 0]);
    expect(exps.indexOf(-1)).toBe(c.correct);
    expect(Object.keys(c.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['54', '27', '49', '0{,}031', '10^{-6}', '10^{13}', '10^{18}', '10^{-15}', '3^{-6}'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('puissances-d-exposant-negatif');
    const stories = storiesOf({ exceptId: 'puissances-d-exposant-negatif' });
    for (const p of [
      [54, 27],
      [13, 18],
      [18, 15],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\^|\d\s*[×÷=]\s*\d/);
    }
  });
});
