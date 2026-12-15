// Lesson `scripts-en-parallele`: what stays of the lesson beside its world « La game jam » (its story is tested by
// `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the training
// space (`waves.js`). Every expected number is computed here again by hand (a clock that walks the glide step by step,
// not the yard's formula); every sentence in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { K } from './story';
import { BREVET, FISH, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';

const holds = (ev, values) => verifyClaim(ev(values).claim);
const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};
/** The patrol walked by hand, a hundredth of a second at a time: from −a, towards +a, bouncing at each end. */
const walk = (a, T, at) => {
  const v = (2 * a) / T;
  let x = -a;
  let dir = 1;
  const steps = Math.round(at * 100);
  for (let i = 0; i < steps; i += 1) {
    x += (dir * v) / 100;
    if (x >= a - 1e-9) {
      x = a - (x - a);
      dir = -1;
    } else if (x <= -a + 1e-9 && i > 0) {
      x = -a + (-a - x);
      dir = 1;
    }
  }
  return Math.round(x * 1000) / 1000 + 0;
};
/** A sentence with its no-break spaces as plain ones. */
const plain = (s) => s.replace(/[\u00a0\u202f]/g, ' ');
const num = (s) => Number(s.replace(/[$]|\\text\{ s\}|x = /g, '').replace('{,}', '.'));

describe('the yard and the quick questions of « scripts-en-parallele »', () => {
  it('the warm-up: six questions, three skills, the right option first, each wrong one with its reason', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['evenement', 'repere', 'glisser']);
    expect(QUIZ.map((q) => plain(q.o[q.a]))).toEqual([
      'ensemble',
      'sous « quand je reçois bravo »',
      '$40$',
      'diminuer',
      '$x = -30$',
      '$3$ s',
    ]);
    // by hand: 25 − (−15); −60 + 120 ÷ 2 × 0,5; 2 + 1
    expect([25 - -15, walk(60, 2, 0.5), 2 + 1]).toEqual([40, -30, 3]);
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      q.o.forEach((_, i) => i !== q.a && expect(q.no[i], q.q).toBeTruthy());
    }
    for (const s of Object.values(SKILLS))
      for (const m of s.more) {
        expect(new Set(m.o).size, m.q).toBe(3);
        expect(m.a).toBe(0);
      }
    expect([30 - -70, 90 / 3, 80 / 4]).toEqual([100, 30, 20]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // P1: arrival 3 + 1 = 4 s; the keeper walked by hand to 4 s
    expect(W1).toEqual({ a: 75, T: 3, wait: 3, glide: 1 });
    expect(holes(WRITTEN[K.par].template)).toEqual([4, walk(75, 3, 4)]);
    expect(walk(75, 3, 4)).toBe(25);
    expect(holds(WRITTEN[K.par].evidence, [4, 25])).toBe(true);
    expect(holds(WRITTEN[K.par].evidence, [3, 25])).toBe(false);
    // P2: (50 + 20) ÷ 2 = 35; 19 − (−12) = 31
    expect(W2).toEqual({ keeper: 50, ball: 20, kx: -12, bx: 19 });
    expect(holes(WRITTEN[K.inter].template)).toEqual([35, 31]);
    expect(holds(WRITTEN[K.inter].evidence, [35, 31])).toBe(true);
    expect(holds(WRITTEN[K.inter].evidence, [70, 31])).toBe(false);
    // P3: 5 × 13 − 2 × 13 = 39; 8 − 5 = 3
    expect(W3).toEqual({ step: 13, right: 5, left: 2, shots: 8, saves: 5 });
    expect(holes(WRITTEN[K.jeu].template)).toEqual([5 * 13 - 2 * 13, 3]);
    expect(holds(WRITTEN[K.jeu].evidence, [39, 3])).toBe(true);
    expect(holds(WRITTEN[K.jeu].evidence, [91, 3])).toBe(false);
    // the cat and the fish: 6 s, the cat walked by hand to 0; reach 40, gap 20; 20 + 10k: 2 presses to 40
    expect(FISH).toEqual({ a: 80, T: 4, wait: 5, glide: 1, aim: 20, cat: 60, fish: 20, step: 10 });
    expect(walk(80, 4, 6)).toBe(0);
    expect(BREVET.parts.map((p) => p.key)).toEqual([K.par, K.inter, K.jeu]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [6, 0],
      [40, 20],
      [2, 40],
    ]);
    expect(holds(BREVET.parts[1].evidence, [40, 20])).toBe(true);
    expect(holds(BREVET.parts[1].evidence, [80, 20])).toBe(false);
    expect(holds(BREVET.parts[2].evidence, [2, 40])).toBe(true);
    expect(holds(BREVET.parts[2].evidence, [3, 50])).toBe(false);
  });

  it('the yard: the warm-up, three keys in the order of the story, the carnet, the brevet, the fiche', () => {
    expect(YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'carnet', 'brevet', 'fiche']);
    expect(YARD.steps.filter((s) => s.key).map((s) => s.key.id)).toEqual([K.par, K.inter, K.jeu]);
    expect(YARD.steps.map((s) => s.module)).toEqual([0, 1, 2, 3, undefined, 5, 4]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(17);
    const seen = { arrivee: 0, position: 0, contact: 0, seuil: 0, touches: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: K.par });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const check = {
          arrivee: () => expect(num(right)).toBeCloseTo(w.wait + w.glide, 9),
          position: () => expect(num(right)).toBeCloseTo(walk(w.a, w.T, w.at), 6),
          contact: () => {
            const gap = Math.abs(w.b - w.k);
            expect(plain(right)).toBe(`${gap < w.reach ? 'oui' : 'non'} : écart ${gap}`);
          },
          seuil: () => expect(right).toBe(`$${(w.w1 + w.w2) / 2}$`),
          touches: () => expect(right).toBe(`$x = ${w.step * w.r - w.step * w.l}$`),
        }[type];
        check();
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(100);
  });

  it('every sentence of the carnet and the brevet is French: its spaces, never « faux »', () => {
    for (const s of [...stringsIn(WRITTEN), ...stringsIn(BREVET), ...stringsIn(QUIZ), ...stringsIn(SKILLS)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/(?<!\p{L})faux(?!\p{L})/iu.test(s), s).toBe(false);
    }
  });
});
