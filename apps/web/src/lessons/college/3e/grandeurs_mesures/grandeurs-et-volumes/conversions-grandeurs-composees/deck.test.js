import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: everything counted in metres, seconds, litres and unit cubes — added one by one
const r6 = (x) => Math.round(x * 1e6) / 1e6;
const secondsIn = (hours) => {
  let s = 0;
  for (let h = 0; h < hours; h += 1) for (let m = 0; m < 60; m += 1) s += 60;
  return s;
};
const metresIn = (km) => r6(km * 1000);
const cubesIn = (n, d) => n ** d; // n small units a side, d directions
const SEC = secondsIn(1);

describe('the deck of conversions-grandeurs-composees: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['vitesse', 'debit', 'puissance']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the tram, the sprinkler, the aquarium', () => {
    expect(SEC).toBe(3600);
    expect(metresIn(25.2)).toBe(25200);
    expect(25200 / SEC).toBe(7);
    expect(text(card('vitesse', 1))).toContain('25\\\\,200 \\\\div 3\\\\,600 = 7');
    // 1,8 m³ an hour: litres, then a minute, then a second
    const perHour = r6(1.8 * cubesIn(10, 3));
    expect(perHour).toBe(1800);
    expect(perHour / 60).toBe(30);
    expect(perHour / SEC).toBe(0.5);
    // 0,084 m³: dm³, litres, cm³
    expect(r6(0.084 * cubesIn(10, 3))).toBe(84);
    expect(84 * cubesIn(10, 3)).toBe(84000);
    expect(text(card('puissance', 1))).toContain('84\\\\,000');
  });

  it('the traps’ proofs', () => {
    expect(126000 / 60).toBe(2100); // what the trap wrote
    expect(metresIn(126) / SEC).toBe(35);
    expect(r6(2.4 * 1000) / 60).toBe(40);
    expect(3 * cubesIn(100, 2)).toBe(30000);
    expect(3 * 100).toBe(300); // the length's factor the trap took
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const v = card('vitesse', 3);
    expect(r6((5.5 * SEC) / 1000)).toBe(v.answer);
    expect(v.wrong.map((w) => w.is)).toEqual([5.5 * SEC, 5.5 * 60]);
    const d = card('debit', 3);
    expect(r6(0.25 * 60)).toBe(d.answer);
    expect(d.wrong.map((w) => w.is)).toEqual([0.25 * 100, 0.25 * 1000]);
    const p = card('puissance', 3);
    expect(p.options[p.correct]).toBe(`$${'1\\,000'}$ cm³`);
    expect(cubesIn(10, 3)).toBe(1000);
    expect([cubesIn(10, 1), cubesIn(10, 2), cubesIn(10, 4)]).toEqual([10, 100, 10000]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['25{,}2', '5{,}5', '19{,}8', '1{,}8', '0{,}25', '0{,}084', '25,2', '5,5', '19,8', '0,084'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank('conversions-grandeurs-composees');
    const stories = storiesOf({ exceptId: 'conversions-grandeurs-composees' });
    for (const p of [
      [25.2, 25200],
      [126, 2100],
      [126, 35],
      [1800, 30],
      [2400, 40],
      [84, 84000],
      [19.8, 19800],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\dfrac|\^|\d\s*[×÷=]\s*\d/);
    }
  });
});
