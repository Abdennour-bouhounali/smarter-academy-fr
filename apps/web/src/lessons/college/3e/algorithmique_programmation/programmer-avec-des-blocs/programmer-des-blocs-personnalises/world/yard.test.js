// Lesson `programmer-des-blocs-personnalises`: what stays of the lesson beside its world « Le robot traceur » (its story
// is tested by `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the
// training space (`waves.js`). Every expected number is computed here again by hand; every sentence in French
// typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { K } from './story';
import { BREVET, PARKING, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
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
const r = (v) => Math.round(v * 1e6) / 1e6;

describe('the yard and the quick questions of « programmer-des-blocs-personnalises »', () => {
  it('the warm-up: six questions, three skills, the right option first, each wrong one with its reason', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['boucle', 'angle', 'diviser']);
    // by hand: 6 × 15; three turns; a quarter of 360; 360 ÷ 8; 3,6 ÷ 0,4; 4,2 ÷ 0,6
    expect(QUIZ.map((q) => q.o[q.a])).toEqual(['$90$', '$3$ fois', '$90^\\circ$', '$45^\\circ$', '$9$', '$7$']);
    expect([6 * 15, 360 / 4, 360 / 8, r(3.6 / 0.4), r(4.2 / 0.6)]).toEqual([90, 90, 45, 9, 7]);
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      q.o.forEach((_, i) => i !== q.a && expect(q.no[i], q.q).toBeTruthy());
    }
    for (const s of Object.values(SKILLS))
      for (const m of s.more) {
        expect(new Set(m.o).size, m.q).toBe(3);
        expect(m.a).toBe(0);
      }
    expect([4 * 25, 3 * 120, 360 / 5, r(5.6 / 0.8), r(2.7 / 0.3)]).toEqual([100, 360, 72, 7, 9]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // P1: bordure, coin, flèche: 3 different pieces, 6 calls
    expect(holes(WRITTEN[K.decoupe].template)).toEqual([3, W1.calls.length]);
    expect(holds(WRITTEN[K.decoupe].evidence, [3, 6])).toBe(true);
    expect(holds(WRITTEN[K.decoupe].evidence, [6, 6])).toBe(false);
    // P2: 2 × (3,4 + 1,6) = 10, 2 × (2,6 + 0,9) = 7
    expect(W2).toEqual({ a: [3.4, 1.6], b: [2.6, 0.9] });
    expect(holes(WRITTEN[K.bloc].template)).toEqual([10, 7]);
    expect(holds(WRITTEN[K.bloc].evidence, [10, 7])).toBe(true);
    expect(holds(WRITTEN[K.bloc].evidence, [5, 7])).toBe(false);
    // P3: 9,6 ÷ 1,6 = 6 turns, 6 × 4,5 = 27 m, 360 ÷ 15 = 24 motifs
    expect(W3).toEqual({ L: 9.6, step: 1.6, line: 4.5, angle: 15 });
    expect([r(W3.L / W3.step), r((W3.L / W3.step) * W3.line), 360 / W3.angle]).toEqual([6, 27, 24]);
    expect(holes(WRITTEN[K.boucle].template)).toEqual([6, 27, 24]);
    expect(holds(WRITTEN[K.boucle].evidence, [6, 27, 24])).toBe(true);
    expect(holds(WRITTEN[K.boucle].evidence, [6, 9.6, 24])).toBe(false);
    // the car park: a « U » of 5,5 + 3 + 5,5 = 14 m; 30 ÷ 3 = 10 spaces, 10 × 14 = 140 m; 2 pieces, 3 calls; 30 ÷ 15 = 2
    expect(PARKING).toEqual({ depth: 5.5, width: 3, row: 30, more: 15 });
    expect(BREVET.parts.map((p) => p.key)).toEqual([K.bloc, K.boucle, K.decoupe, K.bloc]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[14], [10, 140], [2, 3], [2]]);
    expect(holds(BREVET.parts[0].evidence, [14])).toBe(true);
    expect(holds(BREVET.parts[0].evidence, [8.5])).toBe(false);
    expect(holds(BREVET.parts[1].evidence, [10, 140])).toBe(true);
    expect(holds(BREVET.parts[1].evidence, [10, 30])).toBe(false);
    expect(holds(BREVET.parts[3].evidence, [2])).toBe(true);
  });

  it('the yard: the warm-up, three keys in the order of the story, the carnet, the brevet, the fiche', () => {
    expect(YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'carnet', 'brevet', 'fiche']);
    expect(YARD.steps.filter((s) => s.key).map((s) => s.key.id)).toEqual([K.decoupe, K.bloc, K.boucle]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { morceaux: 0, appel: 0, entree: 0, frise: 0, rosace: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const dec = (v) => String(r(v)).replace('.', '{,}');
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: K.boucle });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          // by hand: the names of the question, counted once each
          morceaux: () =>
            `$${
              new Set(
                w.q
                  .split(/\s:\s/)[1]
                  .replace(/\..*$/, '')
                  .split(';')
                  .map((x) => x.trim()),
              ).size
            }$`,
          appel: () => `$${w.n + w.k}$`,
          entree: () => `$${dec(4 * w.s)}$ m`,
          frise: () => {
            let x = 0;
            let n = 0;
            const L = Math.round(w.n * (w.c + w.g) * 100) / 100;
            while (x < L - 1e-9) {
              x += w.c + w.g;
              n += 1;
            }
            return `$${n}$`;
          },
          rosace: () => `$${360 / w.n}^\\circ$`,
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
      expect(/(?<!\p{L})(faux|fausse)(?!\p{L})/iu.test(s), s).toBe(false);
    }
  });
});
