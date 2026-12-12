import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'sections-planes';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: squares counted as sums, roots found by walking up the integers, ratios as fractions
const sq = (x) => {
  let s = 0;
  for (let i = 0; i < 100; i += 1) s += x / 100;
  return Math.round(s * x * 1e6) / 1e6;
};
const rootOf = (n) => {
  for (let r = 0; r <= 1000; r += 0.5) if (Math.abs(r * r - n) < 1e-9) return r;
  return NaN;
};
const r6 = (x) => Math.round(x * 1e6) / 1e6;

describe('the deck of sections-planes: every number re-computed', () => {
  it('four stops, one per key, in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['nature', 'boule', 'red', 'dessin']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the beam, the globe, the ice-cream cone, the shoe box', () => {
    expect(18 * 7).toBe(126);
    expect(text(card('nature', 1))).toContain('18 \\\\times 7 = 126');
    expect(sq(50)).toBe(2500);
    expect(sq(14)).toBe(196);
    expect(rootOf(2500 - 196)).toBe(48);
    expect(text(card('boule', 1))).toContain('2\\\\,304$, $HM = 48');
    const k = 8 / 12;
    expect(r6(3 * k)).toBe(2);
    expect(r6(k)).toBe(r6(2 / 3));
    expect(rootOf(sq(16) + sq(12))).toBe(20);
    expect(sq(16) + sq(12)).toBe(400);
    expect(16 * 0.5).toBe(8);
  });

  it('the traps’ proofs', () => {
    expect(sq(5) - sq(2)).toBe(21); // what the trap wrote
    expect(rootOf(sq(5) - sq(5 - 2))).toBe(4);
    expect(sq(1 / 2)).toBe(0.25); // half the height: a quarter of the area
    expect(7 * 0.5).toBe(3.5);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const b = card('boule', 3);
    expect(rootOf(r6(sq(6.5) - sq(2.5)))).toBe(b.answer);
    expect(b.wrong.map((w) => w.is)).toEqual([6.5 - 2.5, r6(sq(6.5) - sq(2.5))]);
    const red = card('red', 3);
    const k = 4 / 20;
    expect(r6(125 * sq(k))).toBe(red.answer);
    expect(red.wrong.map((w) => w.is)).toEqual([r6(125 * k), r6(125 * sq((20 - 4) / 20))]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(`$${String(c.answer).replace('.', '{,}')}$`);
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    for (const c of all.filter((x) => x.kind === 'pick')) expect(judge(c, c.correct).ok).toBe(true);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['6{,}5', '42{,}25', '2\\\\,304', '126', '$32$', '$125$', '$48$', '$50$'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    for (const p of [
      [18, 126],
      [50, 14],
      [50, 48],
      [2500, 196],
      [2304, 48],
      [25, 21],
      [25, 16],
      [42.25, 36],
      [20, 125],
      [32, 20],
      [400, 20],
      [32, 18],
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
