import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: the lines of an angle by their series (no Math.sin), in degrees
const rad = (d) => (d * Math.PI) / 180;
const sin = (d) => {
  const x = rad(d);
  let t = x;
  let s = x;
  for (let n = 1; n < 12; n += 1) {
    t *= -(x * x) / (2 * n * (2 * n + 1));
    s += t;
  }
  return s;
};
const cos = (d) => sin(90 - d);
const tan = (d) => sin(d) / cos(d);
const tenth = (x) => Math.round(x * 10) / 10;

describe('the deck of cosinus-sinus-tangente: every number re-computed', () => {
  it('four stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['cotes', 'rapports', 'choisir', 'longueur']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the bracket, the tablet stand, the panel, the ramp', () => {
    // the bracket: 33, 56 and its brace by Pythagoras
    expect(33 ** 2 + 56 ** 2).toBe(4225);
    expect(65 ** 2).toBe(4225);
    expect(text(card('cotes', 1))).toContain('EG = 65');
    // the tablet stand: 5, 12, 13 is a right triangle; its three quotients to the thousandth
    expect(5 ** 2 + 12 ** 2).toBe(13 ** 2);
    expect([12 / 13, 5 / 13, 5 / 12].map((q) => Math.round(q * 1000) / 1000)).toEqual([0.923, 0.385, 0.417]);
    expect(text(card('rapports', 1))).toContain('0{,}923');
    // the solar panel
    expect(tenth(150 * sin(33))).toBe(81.7);
    expect(text(card('choisir', 1))).toContain('81{,}7');
    // the garage's ramp, and the trap's multiplication
    expect(tenth(84 / sin(11))).toBe(440.2);
    expect(tenth(84 * sin(11))).toBe(16);
    expect(text(card('longueur', 1))).toContain('440{,}2');
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const q = card('rapports', 3);
    expect(9 ** 2 + 12 ** 2).toBe(15 ** 2);
    expect(q.answer).toBe(9 / 15);
    expect(q.wrong.map((w) => w.is)).toEqual([12 / 15, 9 / 12, 15 / 12]);
    const l = card('longueur', 3);
    expect(tenth(50 * tan(38))).toBe(l.answer);
    expect(l.wrong.map((w) => w.is)).toEqual([tenth(50 / tan(38)), tenth(50 * sin(38)), tenth(50 * cos(38))]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is).replace('.', ',')).why).toBe(w.why);
      }
    }
  });

  it('the picks: the side and the quotient the roles name', () => {
    // RST right-angled at S, angle at T: the side that touches T and is not the hypotenuse
    const touchesT = ['ST', 'RS', 'RT'].filter((s) => s.includes('T') && !s.includes('R'));
    expect(card('cotes', 3).options[card('cotes', 3).correct]).toBe(`$[${touchesT[0]}]$`);
    // adjacent known, opposite wanted: the quotient that holds both
    const QUOT = { cosinus: ['adj', 'hyp'], sinus: ['opp', 'hyp'], tangente: ['opp', 'adj'] };
    const right = Object.keys(QUOT).find((k) => QUOT[k].includes('adj') && QUOT[k].includes('opp'));
    const c = card('choisir', 3);
    expect(c.options[c.correct]).toBe(`la ${right}`);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['440,2', '81,7', '39,1', '0,923', '0,385', '0,417']) expect(world, n).not.toContain(n);
    const bank = readBank('cosinus-sinus-tangente');
    const stories = storiesOf({ exceptId: 'cosinus-sinus-tangente' });
    for (const p of [
      [150, 33],
      [84, 11],
      [50, 38],
      [33, 56],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\sin|\\cos|\\tan|\^|[A-Z]{2}\s*=/);
    }
  });
});
