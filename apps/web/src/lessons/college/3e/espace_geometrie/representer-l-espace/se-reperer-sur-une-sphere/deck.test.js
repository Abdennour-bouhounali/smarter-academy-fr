import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: longitudes walked degree by degree (+ E, − O), the short way round
const lonGap = (a, b) => {
  let east = 0;
  for (let x = a; (((x - b) % 360) + 360) % 360 !== 0; x -= 1) east += 1;
  return Math.min(east, 360 - east);
};

describe('the deck of se-reperer-sur-une-sphere: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['grand', 'coord', 'placer']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the ball, the lighthouse, the cargo ship', () => {
    // the third circle's centre is 12 cm from O: its radius √(23² − 12²) is less than 23
    expect(Math.sqrt(23 ** 2 - 12 ** 2)).toBeLessThan(23);
    expect(text(card('grand', 1))).toContain('$23$ cm');
    expect(text(card('coord', 1))).toContain('(38^\\\\circ\\\\,\\\\text{S} ; 143^\\\\circ\\\\,\\\\text{O})');
    expect(lonGap(67, -29)).toBe(96);
    expect(text(card('placer', 1))).toContain('96^\\\\circ');
  });

  it('the traps’ proofs', () => {
    expect(143).toBeGreaterThan(90);
    expect(lonGap(172, -175)).toBe(13);
    expect(175 - 172).not.toBe(13);
    expect(180 - 172 + (180 - 175)).toBe(13);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const c1 = card('grand', 3);
    expect(Math.round((3.4 / 2) * 10) / 10).toBe(c1.answer);
    expect(c1.wrong.map((w) => w.is)).toEqual([3.4, 6.8]);
    const c2 = card('coord', 3);
    expect(90 - 57).toBe(c2.answer);
    expect(c2.wrong.map((w) => w.is)).toEqual([57, 90 + 57, 57 - 8]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('placer', 3);
    expect(p.options[p.correct]).toContain('$46^\\circ$ S et le méridien $118^\\circ$ E');
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
    for (const why of Object.values(p.wrong)) expect(why).not.toMatch(/46\^\\circ\$ S|118\^\\circ\$ E/);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['23', '143', '38^', '67', '172', '175', '118', '57^']) expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('se-reperer-sur-une-sphere');
    const stories = storiesOf({ exceptId: 'se-reperer-sur-une-sphere' });
    for (const p of [
      [23, 12],
      [38, 143],
      [24, 67],
      [67, 29],
      [172, 175],
      [46, 118],
      [57, 33],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\^|\\circ|\d\s*[=×÷+−-]\s*\d/);
    }
  });
});
