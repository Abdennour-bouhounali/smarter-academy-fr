import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own, in exact thousandths: a product as a repeated addition, a quotient by counting
const th = (x) => Math.round(x * 1000);
const times = (a, b) => {
  let s = 0;
  for (let k = 0; k < th(b); k += 1) s += th(a);
  return s / 1e6;
};
const per = (whole, part) => {
  // the number of hundredths q such that q × part = whole
  for (let q = 1; q <= 100000; q += 1) if (q * th(part) === 100 * th(whole)) return q / 100;
  return null;
};

describe('the deck of homothetie: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['rapport-positif', 'rapport-negatif', 'rapport-longueurs']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the projector, the camera, the street lamp', () => {
    expect(times(12, 1.8)).toBe(21.6);
    expect(times(12, 3.5)).toBe(42);
    expect(times(0.002, 7500)).toBe(15);
    expect(per(1.5, 0.6)).toBe(2.5);
    expect(times(2.5, 2.4)).toBe(6);
    expect(text(card('rapport-positif', 1))).toContain('21{,}6');
  });

  it('the traps’ proofs', () => {
    expect(18 - 12).toBe(6);
    expect(30 + 6).toBe(36);
    expect(times(1.5, 30)).toBe(45);
    expect(times(4, 2.5)).toBe(10);
    expect(per(10, 4)).toBe(2.5);
    expect(per(4, 10)).toBe(0.4);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const c1 = card('rapport-positif', 3);
    expect(times(2.5, 3.2)).toBe(c1.answer);
    expect(c1.wrong.map((w) => w.is)).toEqual([3.2 + 2.5, per(3.2, 2.5), Math.round((3.2 - 2.5) * 10) / 10]);
    expect(times(1.28, 2.5)).toBe(3.2);
    const c3 = card('rapport-longueurs', 3);
    expect(per(7.8, 6)).toBe(c3.answer);
    expect(c3.wrong.map((w) => w.is)).toEqual([
      Math.round((7.8 - 6) * 10) / 10,
      -c3.answer,
      Math.round((6 / 7.8) * 100) / 100,
    ]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('rapport-negatif', 3);
    // the symmetry: the same distance, the other side — the ratio whose image of 1 is −1
    expect(p.options[p.correct]).toBe('$-1$');
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['21{,}6', '7\\\\,500', '2{,}4 m', '3{,}2', '7{,}8']) expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('homothetie');
    const stories = storiesOf({ exceptId: 'homothetie' });
    for (const p of [
      [12, 42],
      [12, 21.6],
      [7500, 15],
      [30, 45],
      [30, 36],
    ]) {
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
