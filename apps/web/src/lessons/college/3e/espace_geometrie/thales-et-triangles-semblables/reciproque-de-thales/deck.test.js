import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: a ratio as an exact fraction of tenths, compared by integers
const tenths = (v) => Math.round(v * 10);
const sameRatio = (a, b, c, d) => tenths(a) * tenths(d) === tenths(b) * tenths(c);
// a quotient found by counting thousandths (the piece that, repeated b times, gives a)
const per = (a, b) => {
  for (let i = 1; i <= 100000; i += 1) if (Math.abs((i / 1000) * b - a) < 1e-9) return i / 1000;
  return null;
};
/** Same order? the place of O and of the first letter, read from the words. */
const shape = (order, front) =>
  order
    .split(', ')
    .map((l) => (l === 'O' ? 'O' : l === front ? 'f' : 'r'))
    .join('');

describe('the deck of reciproque-de-thales: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['ordre', 'rapports', 'preuve']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the gate: equal ratios, but not the same order', () => {
    expect(per(31.5, 84)).toBe(0.375);
    expect(per(13.5, 36)).toBe(0.375);
    // A, O, E against O, F, B — A ↔ F, E ↔ B
    expect(shape('A, O, E', 'A')).not.toBe(shape('O, F, B', 'F'));
    expect(text(card('ordre', 1))).toContain('0{,}375');
    // « à toi »: R, O, T and S, O, U
    const p = card('ordre', 3);
    expect(shape('R, O, T', 'R')).toBe(shape(p.options[p.correct].replace(/\$/g, ''), 'S'));
    for (const k of Object.keys(p.wrong))
      expect(shape('R, O, T', 'R')).not.toBe(shape(p.options[k].replace(/\$/g, ''), 'S'));
  });

  it('the scissor lift, the trap of the rounded quotients, the length that makes the lines parallel', () => {
    expect(per(13.2, 55)).toBe(0.24);
    expect(per(20.4, 85)).toBe(0.24);
    expect(sameRatio(13.2, 55, 20.4, 85)).toBe(true);
    // the trap: both round to 0,34 (13,9/41 and 16,3/48), the cross products differ
    expect(Math.round((13.9 / 41) * 100) / 100).toBe(0.34);
    expect(Math.round((16.3 / 48) * 100) / 100).toBe(0.34);
    expect(Math.round(13.9 * 48 * 10) / 10).toBe(667.2);
    expect(Math.round(41 * 16.3 * 10) / 10).toBe(668.3);
    // « à toi »: 7,2/20 = 0,36, OC = 15,3 / 0,36 = 42,5; the inverse 15,3 × 7,2 / 20, the same gap 15,3 + 12,8
    const c = card('rapports', 3);
    expect(per(7.2, 20)).toBe(0.36);
    expect(sameRatio(7.2, 20, 15.3, c.answer)).toBe(true);
    expect(c.wrong.map((w) => w.is)).toEqual([
      Math.round(((15.3 * 7.2) / 20) * 1000) / 1000,
      Math.round((15.3 + 20 - 7.2) * 10) / 10,
    ]);
  });

  it('the lamp: 0,56 and 0,56, the converse', () => {
    expect(per(15.4, 27.5)).toBe(0.56);
    expect(per(26.6, 47.5)).toBe(0.56);
    expect(text(card('preuve', 1))).toContain('réciproque du théorème de Thalès');
    expect(card('preuve', 3).options[card('preuve', 3).correct]).toMatch(/réciproque/);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer));
        expect(judge(c, String(w.is).replace('.', ',')).why).toBe(w.why);
      }
    }
    for (const c of all.filter((x) => x.kind === 'pick')) {
      expect(judge(c, c.correct).ok).toBe(true);
      for (const k of Object.keys(c.wrong)) expect(judge(c, Number(k)).why).toBe(c.wrong[k]);
    }
  });

  it('none of its numbers is the world’s, nor a pair of the chapter', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of [
      '31{,}5',
      '84 cm',
      '13{,}2',
      '20{,}4',
      '15{,}3',
      '15{,}4',
      '26{,}6',
      '0{,}375',
      '0{,}24',
      '0{,}56',
    ])
      expect(world, n).not.toContain(n);
    // the rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('reciproque-de-thales');
    const stories = storiesOf({ exceptId: 'reciproque-de-thales' });
    for (const p of [
      [31.5, 84],
      [13.5, 36],
      [31.5, 13.5],
      [84, 36],
      [13.2, 55],
      [20.4, 85],
      [55, 85],
      [13.9, 41],
      [16.3, 48],
      [41, 48],
      [15.3, 42.5],
      [20, 42.5],
      [15.4, 27.5],
      [26.6, 47.5],
      [27.5, 47.5],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\\parallel|\^|\d\s*[=×÷]\s*\d/);
    }
  });
});
