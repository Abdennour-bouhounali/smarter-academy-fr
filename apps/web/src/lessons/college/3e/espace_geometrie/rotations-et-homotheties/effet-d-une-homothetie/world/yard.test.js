// Lesson `effet-d-une-homothetie`: what stays of the lesson beside its world « La savonnerie » (its story is tested by
// `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the training
// space (`waves.js`). Every expected number is computed here again BY HAND (written as literals); every sentence in
// French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BOITE, BREVET, ETIQUETTE, LOSANGE, QUIZ, SAVON, SKILLS, W0, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';

const holds = (build, values) => verifyClaim(build(values).claim);
const NB = ' ';
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};
/** A decimal as the formula writes it — this test's own writing. */
const T = (v) => {
  const r = Math.round(v * 1000) / 1000;
  const s = String(Math.abs(r)).replace('.', '{,}');
  return r < 0 ? `-${s}` : s;
};

describe('the yard and the quick questions of « effet-d-une-homothetie »', () => {
  it('the warm-up: six questions, three skills, no lesson built to send him to', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['carre', 'aire', 'volume']);
    // by hand: 2,5 × 2,5 = 6,25 ; 0,5 × 0,5 × 0,5 = 0,125 ; 7 × 1,5 = 10,5 ; 5 × 3 ÷ 2 = 7,5 ; 5 × 4 × 1,5 = 30 ; 27
    expect(QUIZ.map((q) => q.o[q.a])).toEqual([
      '$6{,}25$',
      '$0{,}125$',
      `$10{,}5$${NB}cm²`.replace(NB, ' '),
      '$7{,}5$ cm²',
      '$30$ cm³',
      '$27$ cm³',
    ]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: 2,5 × 3,4 = 8,5 and 2,5 × 1,8 = 4,5 ; 3² = 9, 9 × 3,5 = 31,5 ; 0,5³ = 0,125, 0,125 × 24 = 3 ; 37°, 2 × 4,5 = 9
    expect([W0.k, W0.a, W0.b]).toEqual([-2.5, 3.4, 1.8]);
    expect(holds(WRITTEN.longueurs.evidence, [8.5, 4.5])).toBe(true);
    expect(holds(WRITTEN.longueurs.evidence, [-8.5, 4.5])).toBe(false);
    expect([W1.k, W1.A]).toEqual([3, 3.5]);
    expect(holds(WRITTEN.aires.evidence, [9, 31.5])).toBe(true);
    expect(holds(WRITTEN.aires.evidence, [3, 10.5])).toBe(false);
    expect([W2.k, W2.V]).toEqual([0.5, 24]);
    expect(holds(WRITTEN.volumes.evidence, [0.125, 3])).toBe(true);
    expect(holds(WRITTEN.volumes.evidence, [0.25, 6])).toBe(false);
    expect([W3.k, W3.angle, W3.cote]).toEqual([-2, 37, 4.5]);
    expect(holds(WRITTEN.nature.evidence, [37, 9])).toBe(true);
    expect(holds(WRITTEN.nature.evidence, [74, 9])).toBe(false);
    // the box: 12 × 8 × 5 = 480 ; 0,5 × 12 = 6 ; the lid 96 × 0,25 = 24 ; 0,125 × 480 = 60 ; still a rectangle
    expect([BOITE.a, BOITE.b, BOITE.c, BOITE.k]).toEqual([12, 8, 5, 0.5]);
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(['volumes', 'aires', 'volumes', 'nature']);
    expect(holds(p1.evidence, [480])).toBe(true);
    expect(holds(p1.evidence, [25])).toBe(false);
    expect(holds(p2.evidence, [6, 24])).toBe(true);
    expect(holds(p2.evidence, [6, 48])).toBe(false);
    expect(holds(p3.evidence, [60])).toBe(true);
    expect(holds(p3.evidence, [120])).toBe(false);
    expect(holds(p4.evidence, [1])).toBe(true);
    expect(holds(p4.evidence, [2])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.longueurs.template)).toEqual([8.5, 4.5]);
    expect(holes(WRITTEN.aires.template)).toEqual([9, 31.5]);
    expect(holes(WRITTEN.volumes.template)).toEqual([0.125, 3]);
    expect(holes(WRITTEN.nature.template)).toEqual([37, 9]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[480], [6, 24], [60], [1]]);
  });

  it('the windows of the yard: their examples, computed by hand', () => {
    expect([ETIQUETTE.a, ETIQUETTE.b, ETIQUETTE.k]).toEqual([4.4, 2.4, 2]);
    expect([SAVON.a, SAVON.b, SAVON.c, SAVON.k]).toEqual([7, 4.5, 2.5, 2]);
    expect([LOSANGE.cote, LOSANGE.angle, LOSANGE.k]).toEqual([3.8, 64, -2.4]);
    const lessons = YARD.steps.filter((s) => s.lesson).map((s) => s.lesson.example);
    expect(lessons).toHaveLength(3);
    expect(lessons[0]).toContain('42{,}24');
    expect(lessons[1]).toContain('630');
    expect(lessons[2]).toContain('9{,}12');
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { longueur: 0, aire: 0, volume: 0, garde: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'aires' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          longueur: () => `$${T(Math.abs(w.k) * w.a)}$${NB}cm`,
          aire: () => `$${T(w.k * w.k * w.A)}$${NB}cm²`,
          volume: () => `$${T(w.k * w.k * w.k * w.V)}$${NB}cm³`,
          garde: () => `$${w.a}^\\circ$`,
        }[type]();
        expect(right, w.q).toBe(expected);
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
