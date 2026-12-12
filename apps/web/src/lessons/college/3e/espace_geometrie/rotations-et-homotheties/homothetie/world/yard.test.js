// Lesson `homothetie`: what stays of the lesson beside its world « Ombres et lumière » (its story is tested by
// `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the training
// space (`waves.js`). Every expected number is computed here again BY HAND (written as literals); every sentence in
// French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { AGRANDI, BREVET, QUIZ, SKILLS, TIRAGE, VIGNETTE, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';

const holds = (build, values) => verifyClaim(build(values).claim);
const NB = ' ';
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};
/** A number of tenths as the formula writes it — this test's own writing. */
const T = (n) => {
  const v = Math.abs(n);
  const s = v % 10 === 0 ? String(v / 10) : `${Math.floor(v / 10)}{,}${v % 10}`;
  return n < 0 ? `-${s}` : s;
};

describe('the yard and the quick questions of « homothetie »', () => {
  it('the warm-up: six questions, three skills, no lesson built to send him to', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['prop', 'quatrieme', 'symetrie']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([null, null, null]);
    // by hand: 1,2 × 8,5 = 10,2 ; 42 ÷ 12 = 3,5 ; 4 × 17,5 ÷ 7 = 10 ; 8 × 3 ÷ 12 = 2
    expect(QUIZ.map((q) => q.o[q.a])).toEqual([
      '$10{,}2$',
      '$3{,}5$',
      '$10$',
      '$2$',
      '$3{,}7$ cm de $O$',
      'la symétrie de centre $O$',
    ]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: 1,4 × 15 = 21 and 1,4 × 4,5 = 6,3 ; k = −2: the other side (2), 2 × 3,6 = 7,2 ; 6 ÷ 2,5 = 2,4, 2,4 × 3,5 = 8,4
    expect([W1.k, W1.OA, W1.AB]).toEqual([1.4, 15, 4.5]);
    expect(holds(WRITTEN['rapport-positif'].evidence, [21, 6.3])).toBe(true);
    expect(holds(WRITTEN['rapport-positif'].evidence, [16.4, 6.3])).toBe(false);
    expect([W2.k, W2.OM]).toEqual([-2, 3.6]);
    expect(holds(WRITTEN['rapport-negatif'].evidence, [2, 7.2])).toBe(true);
    expect(holds(WRITTEN['rapport-negatif'].evidence, [1, 7.2])).toBe(false);
    expect([W3.OA, W3.OA2, W3.AB]).toEqual([2.5, 6, 3.5]);
    expect(holds(WRITTEN['rapport-longueurs'].evidence, [2.4, 8.4])).toBe(true);
    expect(holds(WRITTEN['rapport-longueurs'].evidence, [3.5, 7])).toBe(false);
    // by hand: the enlarger −6 — 6 × 9 = 54 mm, 6 × 24 = 144 mm ; 16,5 ÷ 3 = 5,5 on the other side: −5,5 ; 0,5 × 144 = 72
    expect([AGRANDI.k, AGRANDI.largeur, AGRANDI.OP, TIRAGE.negatif, TIRAGE.photo, VIGNETTE]).toEqual([
      -6, 24, 9, 3, 16.5, 0.5,
    ]);
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual([
      'rapport-negatif',
      'rapport-negatif',
      'rapport-longueurs',
      'rapport-positif',
    ]);
    expect(holds(p1.evidence, [2, 54])).toBe(true);
    expect(holds(p1.evidence, [2, -54])).toBe(false);
    expect(holds(p2.evidence, [144])).toBe(true);
    expect(holds(p2.evidence, [30])).toBe(false);
    expect(holds(p3.evidence, [-5.5])).toBe(true);
    expect(holds(p3.evidence, [5.5])).toBe(false);
    expect(holds(p4.evidence, [2, 72])).toBe(true);
    expect(holds(p4.evidence, [1, 288])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN['rapport-positif'].template)).toEqual([21, 6.3]);
    expect(holes(WRITTEN['rapport-negatif'].template)).toEqual([2, 7.2]);
    expect(holes(WRITTEN['rapport-longueurs'].template)).toEqual([2.4, 8.4]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[2, 54], [144], [-5.5], [2, 72]]);
  });

  it('the windows of the yard: their examples, computed by hand', () => {
    const lessons = YARD.steps.filter((s) => s.lesson).map((s) => s.lesson.example);
    expect(lessons[0]).toContain('= 27$');
    expect(lessons[1]).toContain('5 \\times 13 = 65$');
    expect(lessons[2]).toContain('= 3{,}5$');
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { image: 0, nature: 0, cote: 0, distance: 0, rapport: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'rapport-positif' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          image: () => `$${T(w.k * w.a)}$${NB}cm`,
          nature: () => (w.k > 10 ? 'un agrandissement' : 'une réduction'),
          cote: () => (w.k < 0 ? 'de l’autre côté de $O$' : 'du même côté que $M$'),
          distance: () => `$${T(-w.k * w.a)}$${NB}cm`,
          rapport: () => `$${T(w.other ? -w.k : w.k)}$`,
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'rapport') expect(w.q).toContain(`$OA' = ${(w.k * w.a) / 10}$`);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
        expect(/\bfaux\b/i.test(w.why ?? ''), w.why).toBe(false);
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(200);
  });

  it('every sentence of the carnet and the brevet is French: its spaces, never « faux »', () => {
    for (const s of [...stringsIn(WRITTEN), ...stringsIn(BREVET), ...stringsIn(QUIZ)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
