import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: a turn made with cos / sin, rounded; areas counted as half a rectangle
const r6 = (x) => Math.round(x * 1e6) / 1e6 + 0;
const turn = ([x, y], deg) => {
  const a = (deg * Math.PI) / 180;
  return [r6(x * Math.cos(a) - y * Math.sin(a)), r6(x * Math.sin(a) + y * Math.cos(a))];
};
const dist = ([x, y]) => Math.hypot(x, y);

describe('the deck of rotation: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['image-point', 'image-figure', 'conservation']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the clock, the triangle on the grid, the fan', () => {
    // the minute hand: a full turn in 60 minutes; its tip turned stays 9 cm from O
    expect(360 / 60).toBe(6);
    expect(20 * 6).toBe(120);
    const tip = [9, 0];
    expect(r6(dist(turn(tip, -120)))).toBe(9);
    // the triangle turned a quarter turn ↺
    expect(turn([2, 1], 90)).toEqual([-1, 2]);
    expect(turn([5, 1], 90)).toEqual([-1, 5]);
    expect(turn([2, 3], 90)).toEqual([-3, 2]);
    expect(text(card('image-figure', 1))).toContain("A'(-1 ; 2)");
    // (AB) horizontal, (A'B') vertical: perpendicular
    expect(turn([5, 1], 90)[0] - turn([2, 1], 90)[0]).toBe(0);
    // the fan
    expect((3 * 16) / 2).toBe(24);
    expect(7 * 24).toBe(168);
    expect((7 - 1) * 18).toBe(108);
  });

  it('the traps’ proofs', () => {
    expect(360 - 40).toBe(320);
    // 40° ↻ and 40° ↺ do not land on one point; 40° ↻ and 320° ↺ do
    expect(turn([1, 0], -40)).not.toEqual(turn([1, 0], 40));
    expect(turn([1, 0], -40)).toEqual(turn([1, 0], 320));
    expect(30 + 50).toBe(80); // what the trap wrote
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const p = card('image-point', 3);
    expect(r6(dist(turn([4.2, 0], 150)))).toBe(p.answer);
    expect(p.wrong.map((w) => w.is)).toEqual([4.2 * 2, 4.2 / 2]);
    const f = card('image-figure', 3);
    expect(turn([3, 4], -90)).toEqual([4, -3]);
    expect(f.options[f.correct]).toBe('$(4 ; -3)$');
    expect(turn([3, 4], 90)).toEqual([-4, 3]);
    expect(turn([3, 4], 180)).toEqual([-3, -4]);
    const c = card('conservation', 3);
    expect(r6(5 * 13.4)).toBe(c.answer);
    expect(c.wrong.map((w) => w.is)).toEqual([13.4, 360 / 5]);
    for (const k of all.filter((x) => x.kind === 'type')) {
      expect(judge(k, String(k.answer).replace('.', ',')).ok).toBe(true);
      for (const w of k.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(k.answer).replace('.', ','));
        expect(judge(k, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['4{,}2', '13{,}4', '4,2', '13,4', '168', '108^', '$16$']) expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('rotation');
    const stories = storiesOf({ exceptId: 'rotation' });
    for (const p of [
      [20, 120],
      [16, 24],
      [24, 168],
      [18, 108],
      [13.4, 67],
      [360, 320],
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
