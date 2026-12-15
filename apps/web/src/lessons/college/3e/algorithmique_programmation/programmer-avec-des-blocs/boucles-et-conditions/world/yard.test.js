// Lesson `boucles-et-conditions`: what stays of the lesson beside its world « Le club de tennis » (its story is tested
// by `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the training
// space (`waves.js`). Every expected number is computed here again by hand; every sentence in French typography, never
// « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { K } from './story';
import { BREVET, QUIZ, SHUTTLE, SKILLS, W1, W2, W3, W4, WRITTEN, YARD } from './yard';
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

describe('the yard and the quick questions of « boucles-et-conditions »', () => {
  it('the warm-up: six questions, three skills, the right option first, each wrong one with its reason', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['variable', 'comparer', 'frequence']);
    // by hand: 14 + 6; 1 + 4 × 2; 12 > 12 is not true; 3, 6, 9 never 7; 3 red of 10; 27 ÷ 90
    expect(QUIZ.map((q) => q.o[q.a])).toEqual(['$20$', '$9$', 'pas vraie', 'jamais', '$\\dfrac{3}{10}$', '$0{,}3$']);
    expect([14 + 6, 1 + 4 * 2, 27 / 90]).toEqual([20, 9, 0.3]);
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      q.o.forEach((_, i) => i !== q.a && expect(q.no[i], q.q).toBeTruthy());
    }
    for (const s of Object.values(SKILLS))
      for (const m of s.more) {
        expect(new Set(m.o).size, m.q).toBe(3);
        expect(m.a).toBe(0);
      }
    expect([9 - 4, 2 + 3 * 5, 12 / 60]).toEqual([5, 17, 0.2]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // P1: 11, 19, 27, 35, 43, 51: five turns, 51 at the end
    expect(W1).toEqual({ a: 11, d: 8, L: 50 });
    expect(holes(WRITTEN[K.jusqua].template)).toEqual([5, 51]);
    expect(holds(WRITTEN[K.jusqua].evidence, [5, 51])).toBe(true);
    expect(holds(WRITTEN[K.jusqua].evidence, [6, 51])).toBe(false);
    // P2: 4, 7, 10 → 1, 4, 7, 10 → 1, 4: x = 4, put back twice
    expect(W2).toEqual({ x: 1, d: 3, top: 9, turns: 7 });
    expect(holes(WRITTEN[K.si].template)).toEqual([4, 2]);
    expect(holds(WRITTEN[K.si].evidence, [4, 2])).toBe(true);
    expect(holds(WRITTEN[K.si].evidence, [22, 0])).toBe(false);
    // P3: 120 × 2/6 = 40; 42 ÷ 120 = 0,35, i.e. 35 %
    expect(W3).toEqual({ m: 6, k: 2, N: 120, seen: 42 });
    expect(holes(WRITTEN[K.simul].template)).toEqual([40, 35]);
    expect(holds(WRITTEN[K.simul].evidence, [40, 35])).toBe(true);
    expect(holds(WRITTEN[K.simul].evidence, [20, 35])).toBe(false);
    // P4: 30, 27, …, 3, 0 then −3: 11 launches; « = 0 »: 10
    expect(W4).toEqual({ b: 30, d: 3, basket: 10 });
    expect(holes(WRITTEN[K.teste].template)).toEqual([11, 10]);
    expect(holds(WRITTEN[K.teste].evidence, [11, 10])).toBe(true);
    expect(holds(WRITTEN[K.teste].evidence, [10, 10])).toBe(false);
    // the shuttles: 2; 3,5; 5; 6,5; 2; 3,5 … 12 shuttles, the 5th back at 2 m, three at 6,5 m; 2 000 ÷ 4 = 500;
    // n = 1, 3, …, 11 then 13 > 12: 6 shuttles
    expect(SHUTTLE).toEqual({ n: 12, h: 2, dh: 1.5, top: 6.5, m: 4, many: 2000, odd: 1, odd2: 2 });
    expect(BREVET.parts.map((p) => p.key)).toEqual([K.jusqua, K.si, K.simul, K.teste]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[12], [5, 3], [500], [6]]);
    expect(holds(BREVET.parts[1].evidence, [5, 3])).toBe(true);
    expect(holds(BREVET.parts[1].evidence, [8, 3])).toBe(false);
    expect(holds(BREVET.parts[3].evidence, [6])).toBe(true);
    expect(holds(BREVET.parts[3].evidence, [7])).toBe(false);
  });

  it('the yard: the warm-up, four keys in the order of the story, the carnet, the brevet, the fiche', () => {
    expect(YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'k4', 'carnet', 'brevet', 'fiche']);
    expect(YARD.steps.filter((s) => s.key).map((s) => s.key.id)).toEqual([K.jusqua, K.si, K.simul, K.teste]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { tours: 0, finale: 0, si: 0, imbrique: 0, proba: 0, attendu: 0, decompte: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const up = (a, d, L) => {
      const vs = [];
      for (let v = a; ; v += d) {
        vs.push(v);
        if (v > L) return vs;
      }
    };
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: K.jusqua });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          tours: () => `$${up(w.a, w.d, w.L).length - 1}$`,
          finale: () => `$${up(w.a, w.d, w.L).at(-1)}$`,
          si: () => {
            let x = 0;
            for (let i = 0; i < w.turns; i += 1) x = x + w.d > w.top ? 0 : x + w.d;
            return `$${x}$`;
          },
          imbrique: () => `$${w.a * w.b}$`,
          proba: () => `$\\dfrac{${w.k}}{${w.m}}$`,
          attendu: () => `$${String((w.N * w.k) / w.m).replace(/(\d)(\d{3})$/, '$1\\,$2')}$`,
          decompte: () => {
            let n = 0;
            for (let b = w.s; !(b < 0); b -= w.d) n += 1;
            return `$${n}$`;
          },
        }[type]();
        expect(right, w.q).toBe(expected);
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
