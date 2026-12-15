import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'boucles-et-conditions';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: plain loops, run as the programme says
const until = (a, d, stop) => {
  const seen = [];
  let v = a;
  for (let i = 0; i < 100 && !stop(v); i += 1) {
    seen.push(v);
    v += d;
  }
  return { seen, end: stop(v) ? v : null };
};

describe('the deck of boucles-et-conditions: every number re-computed', () => {
  it('four stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['jusqua', 'si', 'simul', 'teste']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the rain tank, the building site’s light, the marbles, the cups', () => {
    const tank = until(20, 15, (v) => v > 100);
    expect([...tank.seen, tank.end]).toEqual([20, 35, 50, 65, 80, 95, 110]);
    expect(tank.seen).toHaveLength(6);
    expect(until(20, 15, (v) => v === 100).end).toBe(null);
    let c = 0;
    const cs = [];
    let back = 0;
    for (let i = 0; i < 10; i += 1) {
      c += 1;
      if (c > 3) {
        c = 1;
        back += 1;
      }
      cs.push(c);
    }
    expect([cs[4], cs.at(-1), back]).toEqual([2, 1, 3]);
    expect(cs).toEqual([1, 2, 3, 1, 2, 3, 1, 2, 3, 1]);
    // the « si » after the loop: c climbs to 10 first
    expect(10 > 3).toBe(true);
    expect(3 / 10).toBe(0.3);
    expect(Math.round(700 * 0.3)).toBe(210);
    const cups = until(12, -2, (v) => v < 0);
    expect([...cups.seen, cups.end]).toEqual([12, 10, 8, 6, 4, 2, 0, -2]);
    expect(cups.seen.length - 6).toBe(1);
    expect(until(12, -2, (v) => v === 0).seen).toHaveLength(6);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const t1 = card('jusqua', 3);
    const run = until(5, 6, (v) => v > 45);
    expect(run.seen).toHaveLength(t1.answer);
    expect(t1.wrong.map((w) => w.is)).toEqual([run.seen.length + 1, run.seen.length - 1, run.end]);
    const t2 = card('si', 3);
    expect(7 * 9).toBe(t2.answer);
    expect(t2.wrong.map((w) => w.is)).toEqual([7 + 9, 9, 7]);
    const t3 = card('simul', 3);
    let ok = 0;
    for (let v = 1; v <= 8; v += 1) if (v <= 6) ok += 1;
    expect((400 * ok) / 8).toBe(t3.answer);
    expect(t3.wrong.map((w) => w.is)).toEqual([400 / 8, 400 * 6, (400 * (8 - ok)) / 8]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer)).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('teste', 3);
    expect(p.options[p.correct]).toBe('la condition de la boucle');
    expect(until(5, -1, (v) => v === 0).seen).toHaveLength(5);
    expect(until(5, -1, (v) => v < 0).seen).toHaveLength(6);
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['cuve', 'chantier', 'billes', 'gobelet', 'bulbe', '110', '210', '300'])
      expect(world, n).not.toContain(n);
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    for (const p of [
      [20, 100],
      [95, 110],
      [15, 110],
      [5, 45],
      [45, 47],
      [41, 47],
      [63, 7],
      [63, 9],
      [700, 210],
      [700, 0.3],
      [400, 300],
      [12, -2],
      [12, 6],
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
