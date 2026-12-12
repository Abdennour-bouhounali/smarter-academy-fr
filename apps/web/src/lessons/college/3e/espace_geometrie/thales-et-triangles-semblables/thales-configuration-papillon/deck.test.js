// The deck of thales-configuration-papillon: three stops (the keys, the story's window `partenaire` between them), every number re-computed by an oracle
// of its own (a cross product written out, a length cut at the vertex), a wrong answer's reason never the right answer,
// every symbol in KaTeX, no pair of numbers of another lesson's bank or story of the chapter.
import { describe, expect, it } from 'vitest';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { DECK } from './deck';
import { KEYS } from './world/journey';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
const numbers = (s) => (s.replace(/\{,\}/g, ',').match(/\d+(?:,\d+)?/g) ?? []).map((n) => Number(n.replace(',', '.')));
/** The fourth proportional by hand: x such that a / b = c / x. */
const fourth = (a, b, c) => (c * b) / a;

describe('the deck of thales-configuration-papillon: every number re-computed', () => {
  it('three stops — the first key, the partners (P2), the second key — in the same rhythm: rule, brevet, trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual([KEYS[0], 'partenaire', KEYS[1]]);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].ask.slice(1).map((q) => q.slice(0, 2))).toEqual(['1)', '2)', '3)']);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });
  it('the footbridge: 33/88 = 21/56 = 18/48 = 0,375; EF = 18 × 88 ÷ 33 = 48', () => {
    expect([33 / 88, 21 / 56, 18 / 48]).toEqual([0.375, 0.375, 0.375]);
    expect(fourth(33, 88, 18)).toBe(48);
    expect(card('papillon', 1).lines[2]).toContain('= 48');
  });
  it('« à toi »: 33, 55, 21 → 35; the inverse 21 × 33 ÷ 55 = 12,6; the gap added 21 + 22 = 43', () => {
    const c = card('papillon', 3);
    expect(c.answer).toBe(fourth(33, 55, 21));
    expect(c.wrong.map((w) => w.is)).toEqual([(21 * 33) / 55, 21 + (55 - 33)]);
  });
  it('the roof: 27/72 = 24/64 = 0,375; OE = 27 × 64 ÷ 24 = 72', () => {
    expect([27 / 72, 24 / 64]).toEqual([0.375, 0.375]);
    expect((27 * 64) / 24).toBe(72);
    expect(card('partenaire', 1).lines[2]).toContain('= 72');
  });
  it('« à toi » (partners): only OB/OF = AB/EF pairs each length with its partner; every wrong option has its reason', () => {
    const c = card('partenaire', 3);
    expect(c.options[c.correct]).toBe('$\\dfrac{OB}{OF} = \\dfrac{AB}{EF}$');
    expect(Object.keys(c.wrong).map(Number).sort()).toEqual([0, 2, 3]);
  });
  it('the orchard: OE = 91 − 35 = 56, EF = 25 × 56 ÷ 35 = 40; the trap with AE: 25 × 91 ÷ 35 = 65', () => {
    expect(91 - 35).toBe(56);
    expect(fourth(35, 56, 25)).toBe(40);
    expect(fourth(35, 91, 25)).toBe(65);
    expect(card('calcul-depuis-le-sommet', 2).ask).toContain('= 65');
  });
  it('« à toi »: OF = 112 − 32 = 80, EF = 28 × 80 ÷ 32 = 70; 98 with BF, 11,2 inverted, 76 the gap added', () => {
    const c = card('calcul-depuis-le-sommet', 3);
    const OF = 112 - 32;
    expect(c.answer).toBe(fourth(32, OF, 28));
    expect(c.wrong.map((w) => w.is)).toEqual([fourth(32, 112, 28), (28 * 32) / OF, 28 + (OF - 32)]);
  });
  it('a wrong answer’s reason never gives the right one', () => {
    for (const c of all.filter((x) => x.kind === 'type')) {
      for (const w of c.wrong) expect(numbers(w.why), String(w.is)).not.toContain(c.answer);
      expect(numbers(c.miss)).not.toContain(c.answer);
    }
  });
  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\^|\\dfrac|\\parallel|\d\s*[=×÷<>]\s*\d/);
    }
  });
  it('no pair of its numbers stands on a line of another lesson’s bank or story of the chapter', () => {
    const groups = [
      [33, 88],
      [21, 56],
      [18, 48],
      [33, 55],
      [21, 35],
      [35, 91],
      [35, 56],
      [25, 40],
      [25, 56],
      [32, 112],
      [32, 80],
      [28, 70],
      [24, 27],
      [24, 64],
      [27, 64],
      [27, 72],
      [64, 72],
    ];
    const stories = storiesOf({ exceptId: 'thales-configuration-papillon' });
    const bank = readBank('thales-configuration-papillon');
    for (const g of groups) expect(collisions(bank, g, { stories }).clear, g.join(' ; ')).toBe(true);
  });
});
