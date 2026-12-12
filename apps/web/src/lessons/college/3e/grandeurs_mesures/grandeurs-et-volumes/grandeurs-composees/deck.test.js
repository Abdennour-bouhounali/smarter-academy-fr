import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: a quotient found by counting hundredths (the piece that, repeated n times, gives the whole)
const per = (whole, n) => {
  for (let i = 1; i <= 1000000; i += 1) if (Math.abs((i / 100) * n - whole) < 1e-9) return i / 100;
  return null;
};
// a product as a repeated addition of tenths
const times = (a, n) => {
  let s = 0;
  for (let k = 0; k < Math.round(n * 10); k += 1) s += a / 10;
  return Math.round(s * 1000) / 1000;
};

describe('the deck of grandeurs-composees: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['composee', 'mesure', 'unites']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the conveyor belt and the honey, the sprinkler, the coach', () => {
    expect(per(42, 35)).toBe(1.2);
    expect(per(4.2, 3)).toBe(1.4);
    expect(1.4).toBeGreaterThan(1);
    expect(text(card('composee', 1))).toContain('1{,}2');
    expect(times(14, 25)).toBe(350);
    expect(per(266, 14)).toBe(19);
    expect(350 - 300).toBe(50);
    expect(per(540, 90)).toBe(6);
  });

  it('the traps’ proofs', () => {
    expect(Math.round((35 / 42) * 100) / 100).toBe(0.83);
    expect((4 + 7) / 2).toBe(5.5);
    expect(per(times(4, 2) + times(7, 1), 3)).toBe(5);
    expect(per(15, 60)).toBe(0.25);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const c1 = card('composee', 3);
    expect(per(26, 4)).toBe(c1.answer);
    expect(c1.wrong.map((w) => w.is)).toEqual([26 * 4, 26 - 4, 26 + 4]);
    const c2 = card('mesure', 3);
    expect(times(64, 2.5)).toBe(c2.answer);
    expect(c2.wrong.map((w) => w.is)).toEqual([64 / 2.5, 64 + 2.5, 64 * 2]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('unites', 3);
    // the units by hand: kg/L × L — the L up and the L down cancel
    const bag = { kg: 1, L: -1 + 1 };
    const left = Object.entries(bag)
      .filter(([, e]) => e)
      .map(([u]) => u);
    expect(p.options[p.correct]).toBe(left.join('·'));
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
    expect(times(2.5, 8)).toBe(20);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['42 m', '35 s', '266', '540', '64 km', '26 L', '4{,}2', '4,2 kg'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('grandeurs-composees');
    const stories = storiesOf({ exceptId: 'grandeurs-composees' });
    for (const p of [
      [42, 35],
      [14, 25],
      [266, 14],
      [540, 90],
      [64, 160],
      [26, 4],
    ].filter((q) => q.every((n) => n >= 10))) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\^|\d\s*[=×÷]\s*\d/);
    }
  });
});
