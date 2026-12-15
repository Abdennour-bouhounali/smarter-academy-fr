import { describe, expect, it } from 'vitest';
import { judge } from '../../../../../../features/revision/deck';
import { collisions, readBank, storiesOf } from '../../../../../common/gameworld/kit/authoring/test/bank';
import { STORY } from './world/story';
import { DECK } from './deck';

const card = (stop, k) => DECK.stops.find((s) => s.id === stop).cards[k];
const all = DECK.stops.flatMap((s) => s.cards);
const text = (c) => JSON.stringify(c);
// an oracle of its own, in exact thousandths: a product as a repeated addition; an area counted in unit squares, a
// volume in unit cubes
const th = (x) => Math.round(x * 1000);
const times = (a, b) => {
  let s = 0;
  for (let k = 0; k < th(b); k += 1) s += th(a);
  return s / 1e6;
};
const squares = (w, h) => {
  let n = 0;
  for (let x = 0; x < w; x += 1) for (let y = 0; y < h; y += 1) n += 1;
  return n;
};
const cubes = (a, b, c) => {
  let n = 0;
  for (let x = 0; x < a; x += 1) for (let y = 0; y < b; y += 1) for (let z = 0; z < c; z += 1) n += 1;
  return n;
};

describe('the deck of effet-d-une-homothetie: every number re-computed', () => {
  it('three stops in the same rhythm: the rule, a brevet subject, a trap, « à toi »', () => {
    expect(DECK.stops.map((s) => s.id)).toEqual(['aires', 'volumes', 'nature']);
    for (const s of DECK.stops) {
      expect(s.cards.map((c) => c.kind).slice(0, 3)).toEqual(['rule', 'brevet', 'trap']);
      expect(['type', 'pick']).toContain(s.cards[3].kind);
      expect(s.cards[1].ask).toHaveLength(4);
      expect(s.cards[1].lines.at(-1)).not.toMatch(/^\d\)/);
    }
  });

  it('the poster: its sides, the photo’s squares, the poster’s squares counted', () => {
    expect([3 * 9, 3 * 13]).toEqual([27, 39]);
    expect(squares(9, 13)).toBe(117);
    expect(squares(27, 39)).toBe(1053);
    expect(9 * 117).toBe(1053);
    expect(text(card('aires', 1))).toContain('1\\\\,053');
  });

  it('the aquarium: the model’s cubes counted (in mm for the model)', () => {
    expect(cubes(50, 30, 40)).toBe(60000);
    // the model 5 × 3 × 4 cm = 50 × 30 × 40 mm: 60 000 mm³ = 60 cm³
    expect(cubes(50, 30, 40) / 1000).toBe(60);
    expect(times(0.001, 60000)).toBe(60);
  });

  it('the stencil: a right angle and an angle of 35° kept, A’B’ = 12', () => {
    const a = (35 * Math.PI) / 180;
    // A at the origin, B on the x axis at 6, C on the y axis: the angle at B is 35°
    const C = [0, 6 * Math.tan(a)];
    const img = [
      [0, 0],
      [-12, 0],
      [0, -2 * C[1]],
    ];
    const angle = (p, q, r) => {
      const u = [q[0] - p[0], q[1] - p[1]];
      const v = [r[0] - p[0], r[1] - p[1]];
      return (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI;
    };
    expect(Math.round(angle(img[1], img[0], img[2]))).toBe(35);
    expect(Math.round(angle(img[0], img[1], img[2]))).toBe(90);
    expect(Math.hypot(...img[1])).toBe(12);
  });

  it('the traps’ proofs', () => {
    expect(4 * 5).toBe(20);
    expect(squares(4, 4) * 5).toBe(80);
    expect(3 * 3 * 2).toBe(18);
    expect(cubes(3, 3, 3) * 2).toBe(54);
  });

  it('« à toi »: the answers, and what each wrong answer did', () => {
    const c1 = card('aires', 3);
    expect(times(times(0.5, 0.5), 1.2)).toBe(c1.answer);
    expect(c1.wrong.map((w) => w.is)).toEqual([times(1.2, 0.5), 1.2 / 0.5, Math.round((1.2 - 0.5) * 10) / 10]);
    const c2 = card('volumes', 3);
    expect(cubes(2, 2, 2) * 36).toBe(c2.answer);
    expect(c2.wrong.map((w) => w.is)).toEqual([2 * 36, 4 * 36, 6 * 36]);
    for (const c of all.filter((x) => x.kind === 'type')) {
      expect(judge(c, String(c.answer).replace('.', ',')).ok).toBe(true);
      for (const w of c.wrong) {
        expect(w.why, String(w.is)).not.toContain(String(c.answer).replace('.', ','));
        expect(judge(c, String(w.is)).why).toBe(w.why);
      }
    }
    const p = card('nature', 3);
    expect(p.options[p.correct]).toBe('un carré');
    expect(Object.keys(p.wrong).map(Number)).toEqual([1, 2, 3]);
  });

  it('none of its numbers is the world’s; no pair collides (D12)', () => {
    const world = JSON.stringify({ ...STORY, voice: null });
    for (const n of ['1\\\\,053', '60\\\\,000', '0{,}3', '288', '117']) expect(world, n).not.toContain(n);
    const bank = readBank('effet-d-une-homothetie');
    const stories = storiesOf({ exceptId: 'effet-d-une-homothetie' });
    for (const p of [
      [27, 39],
      [13, 39],
      [117, 1053],
      [60000, 60],
      [50, 30],
      [30, 40],
      [36, 288],
      [36, 72],
      [36, 144],
      [36, 216],
      [16, 80],
      [27, 54],
      [50, 100],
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
