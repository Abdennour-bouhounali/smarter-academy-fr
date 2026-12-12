import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: the solutions of x² = a by trying every hundredth from −50 to 50 (no square root)
const solve = (a) => {
  const out = [];
  for (let i = -5000; i <= 5000; i += 1) if (Math.abs((i / 100) ** 2 - a) < 1e-9) out.push(i / 100);
  return out;
};
const sq = (x) => Math.round(x * x * 1e6) / 1e6;

describe('the deck of equation-x-carre-egal-a: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['combien', 'racines', 'ramener']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the gutter, the tablecloth, the yard of slabs', () => {
    expect(solve(0.16)).toEqual([-0.4, 0.4]);
    expect(solve(0)).toEqual([0]);
    expect(solve(-0.5)).toEqual([]);
    expect(solve(2.89)).toEqual([-1.7, 1.7]);
    expect(text(card('racines', 1))).toContain('1{,}7');
    expect(41 - 13).toBe(28);
    expect(28 / 7).toBe(4);
    expect(solve(4)).toEqual([-2, 2]);
    expect(text(card('ramener', 1))).toContain('7x^2 = 28');
  });

  it('the traps’ proofs', () => {
    expect((-3) ** 2).toBe(9);
    expect(solve(-9)).toEqual([]);
    expect(sq(3.32)).toBe(11.0224);
    expect(solve(11)).toEqual([]); // no decimal of two places is √11
    expect([38 - 6, (38 - 6) / 2]).toEqual([32, 16]);
    // the trap's x² + 6 = 19 gives x² = 13, not 16
    expect(19 - 6).not.toBe(16);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const r = card('racines', 3);
    expect(solve(4.41).filter((x) => x > 0)).toEqual([r.answer]);
    expect(r.wrong.map((w) => w.is)).toEqual([4.41 / 2, -2.1, 21]);
    const m = card('ramener', 3);
    expect(solve((0 + 1) / 4).filter((x) => x > 0)).toEqual([m.answer]);
    expect(m.wrong.map((w) => w.is)).toEqual([0.25, 0.25 / 2, 2]);
    expect(sq(2)).toBe(4 / 1);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('the one equation with exactly one solution among the four', () => {
    const c = card('combien', 3);
    // how many times the curve y = x² meets the height a: its crossings on a fine grid, and the points it touches
    const meets = (a) => {
      let n = 0;
      for (let i = -5000; i < 5000; i += 1) {
        const [u, v] = [(i / 1000) ** 2 - a, ((i + 1) / 1000) ** 2 - a];
        if (u === 0 || u * v < 0) n += 1;
      }
      return n;
    };
    const counts = [1, 0, -1, 0.5].map(meets);
    expect(counts).toEqual([2, 1, 0, 2]);
    expect(counts.indexOf(1)).toBe(c.correct);
    expect(Object.keys(c.wrong).map(Number)).toEqual([0, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['0{,}16', '2{,}89', '4{,}41', '3{,}32', '0,16', '2,89', '4,41', '3,32'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('equation-x-carre-egal-a');
    const stories = storiesOf({ exceptId: 'equation-x-carre-egal-a' });
    for (const p of [
      [13, 41],
      [41, 28],
      [38, 32],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
    expect(world).not.toMatch(/(^|[^\d,}])41([^\d,{]|$)/);
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/[a-z]\(\w\)\s*=|\\times|\\div|\\sqrt|\^|x\s*[-+=]/);
    }
  });
});
