import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'programmer-des-blocs-personnalises';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: a sprite walked step by step (pas), turned degree by degree
const walkTour = (sides) => sides.reduce((s, x) => s + x, 0);
const turnsToClose = (angle) => {
  let turned = 0;
  let n = 0;
  while (turned < 360) {
    turned += angle;
    n += 1;
  }
  return turned === 360 ? n : null;
};
const fits = (whole, part) => {
  let n = 0;
  let s = 0;
  while (s < whole) {
    s += part;
    n += 1;
  }
  return s === whole ? n : null;
};
const names = (s) => s.split(' ; ');

describe('the deck of programmer-des-blocs-personnalises: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['decoupe', 'bloc', 'boucle']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the handball court, the bricks, the sun', () => {
    const calls = names('contour ; zone ; ligne médiane ; zone ; point ; point');
    expect(card('decoupe', 1).ask[0]).toContain(calls.join(' ; '));
    expect(calls).toHaveLength(6);
    expect(new Set(calls).size).toBe(4);
    expect(calls.filter((c) => c === 'zone')).toHaveLength(2);
    expect(walkTour([45, 15, 45, 15])).toBe(120);
    expect(walkTour([70, 15, 70, 15])).toBe(170);
    expect(walkTour([110, 15, 110, 15])).toBe(250);
    expect(walkTour([40, 40, 40])).toBe(120);
    expect(turnsToClose(22.5)).toBe(16);
    expect(fits(420, 60)).toBe(7);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const c1 = card('decoupe', 3);
    const calls = names('arbre ; chemin ; arbre ; banc ; arbre ; chemin ; arbre');
    expect(c1.ask[0]).toContain(calls.join(' ; '));
    expect(new Set(calls).size).toBe(c1.answer);
    expect(c1.wrong.map((w) => w.is)).toEqual([calls.length, calls.filter((c) => c === 'arbre').length, 2]);
    const c2 = card('bloc', 3);
    expect(walkTour([35, 35, 35, 35])).toBe(c2.answer);
    expect(c2.wrong.map((w) => w.is)).toEqual([35 * 2, 35 * 35, 35 + 4]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('boucle', 3);
    expect(p.options[p.correct]).toBe(`$${360 / 9}^\\circ$`);
    expect(turnsToClose(40)).toBe(9);
    expect(p.options[2]).toBe(`$${180 - 40}^\\circ$`);
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['handball', 'brique', '420', '250', '22,5°', '35)']) expect(world, n).not.toContain(n);
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    for (const p of [
      [45, 120],
      [70, 170],
      [250, 110],
      [22.5, 16],
      [420, 60],
      [35, 140],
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
