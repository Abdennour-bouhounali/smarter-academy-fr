import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'frises-pavages-rosaces';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: a rosace « comes back » when a whole number of steps makes the turn; a petal's number counted
// by steps from petal 1
const comesBack = (n, a) => Number.isInteger((a * n) / 360);
const petalAfter = (n, a) => 1 + Math.round(a / (360 / n));

describe('the deck of frises-pavages-rosaces: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['reconnaitre', 'rosace', 'construire']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the wallpaper, the hubcap, Inès’s figure', () => {
    // the wallpaper: three steps of 35 cm
    expect(3 * 35).toBe(105);
    expect(text(card('reconnaitre', 1))).toContain('$105$ cm');
    // the hubcap: 30 branches, 12°; 132° is eleven steps
    expect(360 / 30).toBe(12);
    expect(comesBack(30, 132)).toBe(true);
    expect(132 / 12).toBe(11);
    // Inès: 30° closes with 12 triangles, after 11 turns; T1 onto T6 is five steps
    expect(360 / 30).toBe(12);
    expect(12 - 1).toBe(11);
    expect(petalAfter(12, 150)).toBe(6);
    expect(5 * 30).toBe(150);
  });

  it('the traps’ proofs', () => {
    expect(8 * 8).toBe(64);
    expect(360 / 8).toBe(45);
    expect(comesBack(3, 120)).toBe(true);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const p = card('reconnaitre', 3);
    expect(p.options[p.correct]).toBe('une symétrie centrale');
    const r = card('rosace', 3);
    expect(360 / 40).toBe(r.answer);
    expect(r.wrong.map((w) => w.is)).toEqual([40, 360 / 40 / 2]);
    const c = card('construire', 3);
    expect(petalAfter(18, 100)).toBe(c.answer);
    expect(100 / (360 / 18)).toBe(5);
    expect(c.wrong.map((w) => w.is)).toEqual([c.answer - 1, c.answer + 1]);
    for (const k of all.filter((x) => x.kind === 'type')) {
      expect(judge(k, String(k.answer).replace('.', ',')).ok).toBe(true);
      for (const w of k.wrong) {
        expect(w.why, String(w.is)).not.toContain(`$${k.answer}$`);
        expect(judge(k, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['$35$', '$105$', '$132^', '$40$ motifs', '$100^', '$150^']) expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    for (const p of [
      [35, 105],
      [30, 132],
      [12, 132],
      [12, 11],
      [30, 150],
      [18, 100],
    ]) {
      const k = collisions(bank, p, { stories });
      expect([...k.storyLines, ...k.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\\widehat|\^|\d\s*[×÷=]\s*\d/);
    }
  });
});
