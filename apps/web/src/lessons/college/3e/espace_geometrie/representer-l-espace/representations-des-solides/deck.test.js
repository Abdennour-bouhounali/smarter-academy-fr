import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: every stack on the cases of a top view counted by hand, its fewest and its most cubes
const stacks = (face, rowsN) => {
  const counts = [];
  const cells = face.length * rowsN;
  const total = face.reduce((m, h) => m * h, 1) ** rowsN;
  for (let code = 0; code < total; code += 1) {
    let x = code;
    const h = [];
    for (let i = 0; i < cells; i += 1) {
      const max = face[i % face.length];
      h.push((x % max) + 1);
      x = Math.floor(x / max);
    }
    const seen = face.map((_, c) => Math.max(...h.filter((_, i) => i % face.length === c)));
    if (seen.every((v, c) => v === face[c])) counts.push(h.reduce((a, b) => a + b, 0));
  }
  return [Math.min(...counts), Math.max(...counts)];
};

describe('the deck of representations-des-solides: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['vues', 'patron', 'cavaliere']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the straw bales, the display stand, the board-game box', () => {
    expect(stacks([5, 4, 1], 2)).toEqual([13, 20]);
    expect(text(card('vues', 1))).toContain('= 13$');
    expect(text(card('vues', 1))).toContain('= 20$');
    // the stand: a right triangle 15-20-25, 18 cm long
    expect(15 ** 2 + 20 ** 2).toBe(25 ** 2);
    expect([18 * (15 + 20 + 25), 2 * ((15 * 20) / 2)]).toEqual([1080, 300]);
    expect(18 * (15 + 20 + 25) + 2 * ((15 * 20) / 2)).toBe(1380);
    expect(text(card('patron', 1))).toContain('= 1\\\\,380$');
    // the box at 1/4: 8 by 2 in front, 20 / 4 × 0,5 = 2,5 receding
    expect([32 / 4, 8 / 4, (20 / 4) * 0.5]).toEqual([8, 2, 2.5]);
    expect(text(card('cavaliere', 1))).toContain('= 2{,}5$');
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const c1 = card('vues', 3);
    const [least, most] = stacks([3, 2], 2);
    expect(most).toBe(c1.answer);
    expect(c1.wrong.map((w) => w.is)).toEqual([3 + 2, 2 * 2, least]);
    const c2 = card('patron', 3);
    expect((3 / 12) * 360).toBe(c2.answer);
    expect(c2.wrong.map((w) => w.is)).toEqual([3 * 12, (3 / 12) * 180, 360 - (3 / 12) * 360]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(`$${c.answer}$`);
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('cavaliere', 3);
    expect(p.options[p.correct]).toBe(`$${6 / 0.5}$ cm`);
    expect(judge(p, p.correct).ok).toBe(true);
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['bottes', '1380', '1\\\\,380', '18 cm', '32 cm', '20 cm', 'présentoir'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('representations-des-solides');
    const stories = storiesOf({ exceptId: 'representations-des-solides' });
    for (const q of [
      [13, 20],
      [18, 25],
      [15, 20],
      [1080, 300],
      [32, 20],
      [12, 90],
      [20, 25],
    ]) {
      const c = collisions(bank, q, { stories });
      expect([...c.storyLines, ...c.bankLines], q.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\^|\d\s*[=×÷]\s*\d/);
    }
  });
});
