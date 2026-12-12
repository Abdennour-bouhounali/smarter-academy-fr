import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const ID = 'resoudre-un-triangle-rectangle';
const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own: the sine by its series, an angle by bisection, a root by Newton (no Math.sin, no Math.asin)
const PI = 3.141592653589793;
const sinO = (d) => {
  const x = (d * PI) / 180;
  let [t, s] = [x, x];
  for (let n = 1; n < 20; n += 1) {
    t *= (-x * x) / (2 * n * (2 * n + 1));
    s += t;
  }
  return s;
};
const cosO = (d) => sinO(90 - d);
const tanO = (d) => sinO(d) / cosO(d);
const angleO = (f, v) => {
  let [lo, hi] = [0, 90];
  const up = f(60) > f(30);
  for (let i = 0; i < 80; i += 1) {
    const m = (lo + hi) / 2;
    if (f(m) < v === up) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const rootO = (a) => {
  let x = a > 1 ? a : 1;
  for (let i = 0; i < 60; i += 1) x = (x + a / x) / 2;
  return x;
};
const to = (x, step) => Math.round(x / step) * step;

describe('the deck of resoudre-un-triangle-rectangle: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['outil', 'resoudre', 'accoles']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4); // a situation, then 1) 2) 3)
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/); // … and a sentence that concludes
    }
  });

  it('the ladder: 14,56 and 3,8 m', () => {
    expect(to(4 ** 2 - 1.2 ** 2, 0.01)).toBeCloseTo(14.56, 9);
    expect(to(rootO(14.56), 0.1)).toBeCloseTo(3.8, 9);
    expect(text(card('outil', 1))).toContain('3{,}8');
  });

  it('the ramp: 0,45 m, 6,48 m, 86°', () => {
    expect(to(6.5 * sinO(4), 0.01)).toBeCloseTo(0.45, 9);
    expect(to(6.5 * cosO(4), 0.01)).toBeCloseTo(6.48, 9);
    expect(90 - 4).toBe(86);
  });

  it('the tent: 1,50 m, then 54° (also from the rounded 1,50); the type card 50°', () => {
    const sh = 1.9 * sinO(52);
    expect(to(sh, 0.01)).toBeCloseTo(1.5, 9);
    expect(Math.round(angleO(tanO, sh / 1.1))).toBe(54);
    expect(Math.round(angleO(tanO, 1.5 / 1.1))).toBe(54);
    expect(26 * sinO(30)).toBeCloseTo(13, 9);
    const t = card('accoles', 3);
    expect(Math.round(angleO(sinO, 13 / 17))).toBe(t.answer);
    expect(t.wrong.map((w) => w.is)).toEqual([30, Math.round(angleO(cosO, 13 / 17)), to(13 / 17, 0.01)]);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const r = card('resoudre', 3);
    expect(r.answer).toBe(90 - 34);
    expect(r.wrong.map((w) => w.is)).toEqual([180 - 34, 34, 34 + 90]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('outil', 3);
    expect(p.options[p.correct]).toMatch(/cosinus/);
    expect(Object.keys(p.wrong).map(Number)).toEqual([0, 2, 3]);
  });

  it('none of its numbers is the world’s', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['1{,}2', '14{,}56', '3{,}8', '6{,}5', '0{,}45', '6{,}48', '1{,}9', '1{,}1', '1{,}50'])
      expect(world, n).not.toContain(n);
    // the design's rule D12: no pair of numbers ≥ 10 on one line of the chapter's stories or of the bank
    const bank = readBank(ID);
    const stories = storiesOf({ exceptId: ID });
    for (const p of [
      [26, 30],
      [13, 17],
      [17, 50],
    ]) {
      const c = collisions(bank, p, { stories });
      expect([...c.storyLines, ...c.bankLines], p.join(' & ')).toEqual([]);
    }
  });

  it('every symbol is KaTeX: no bare formula outside dollars', () => {
    for (const c of all) {
      const outside = text(c).replace(/\$[^$]*\$/g, '');
      expect(outside, text(c).slice(0, 60)).not.toMatch(/\\times|\\div|\\sqrt|\\dfrac|\\widehat|\^|[A-Z]{2}\s*=/);
    }
  });
});
