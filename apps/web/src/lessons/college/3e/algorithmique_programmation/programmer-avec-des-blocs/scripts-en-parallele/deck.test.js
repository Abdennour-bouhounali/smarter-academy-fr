import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'scripts-en-parallele';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: the patrol walked a tenth of a second at a time, costumes as intervals
const walk = (a, T, at) => {
  const v = (2 * a) / T;
  let x = -a;
  let dir = 1;
  for (let i = 0; i < Math.round(at * 10); i += 1) {
    x += (dir * v) / 10;
    if (x >= a - 1e-9) {
      x = 2 * a - x;
      dir = -1;
    } else if (x <= -a + 1e-9 && dir < 0) {
      x = -2 * a - x;
      dir = 1;
    }
  }
  return Math.round(x * 1000) / 1000 + 0;
};
const overlap = (x1, w1, x2, w2) => Math.min(x1 + w1 / 2, x2 + w2 / 2) - Math.max(x1 - w1 / 2, x2 - w2 / 2) > 1e-9;

describe('the deck of scripts-en-parallele: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['par', 'inter', 'jeu']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the aquarium, the space game, the brick breaker', () => {
    // the shark ±90 in 6 s; the diver 4 + 2; then 7 + 2
    expect([10 + 2, walk(90, 6, 12), 15 + 2, walk(90, 6, 17), (2 * 90) / 6]).toEqual([12, -90, 17, 60, 30]);
    // the ship 64, the meteorite 26: reach by sliding; −10 and 28; −10 and 35
    let reach = 0;
    while (overlap(0, 64, reach, 26)) reach += 1;
    expect(reach).toBe(45);
    expect([Math.abs(28 + 10), overlap(-10, 64, 28, 26), Math.abs(35 + 10), overlap(-10, 64, 35, 26)]).toEqual([
      38,
      true,
      45,
      false,
    ]);
    // the paddle: 6 right, 2 left of 14; back to −28; three lives
    let x = 0;
    for (let i = 0; i < 6; i += 1) x += 14;
    for (let i = 0; i < 2; i += 1) x -= 14;
    let presses = 0;
    for (let y = x; y > -28; y -= 14) presses += 1;
    let lives = 3;
    let sent = 0;
    while (lives !== 0) {
      lives -= 1;
      sent += 1;
    }
    expect([x, presses, sent]).toEqual([56, 6, 3]);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const t1 = card('par', 3);
    expect(t1.answer).toBe(13 + 5);
    expect(t1.wrong.map((w) => w.is)).toEqual([13, 5, 13 - 5]);
    const t2 = card('inter', 3);
    let reach = 0;
    while (overlap(0, 52, reach, 30)) reach += 1;
    expect(t2.answer).toBe(reach);
    expect(t2.wrong.map((w) => w.is)).toEqual([52 + 30, 52 / 2, 52 - 30]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer)).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('jeu', 3);
    expect(p.options[p.correct]).toBe('stop ce script');
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['aquarium', 'requin', 'plongeur', 'météorite', 'casse-briques', 'drone', 'raquette'])
      expect(world, n).not.toContain(n);
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    for (const p of [
      [10, 12],
      [15, 17],
      [17, 60],
      [64, 26],
      [45, 38],
      [-10, 28],
      [14, 56],
      [56, -28],
      [52, 30],
      [41, 82],
      [13, 18],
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
