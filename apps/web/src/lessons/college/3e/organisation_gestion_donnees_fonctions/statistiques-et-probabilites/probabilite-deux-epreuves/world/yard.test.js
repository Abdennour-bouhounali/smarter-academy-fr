// The YARD of lesson `probabilite-deux-epreuves` (what the platform reads beside its game): the warm-up questions, the
// written answers, the brevet challenge, and the training space's quick questions (`waves.js`). Every number is
// computed here again by hand; every sentence is in French typography, never « faux ». These tests were the old road's
// (the school fair of « Le monde réglable », deleted on 2026-12-12): what they checked of the yard and of the waves is
// kept whole; the yard's examples are now the chime's (3 bars and 5 bells, the minuet's 7, the wheel of 4 notes).
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, CLOCHETTES, DE, LAMES, QUIZ, ROUE, SACS, SEPT, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight, sumsOf } from './waves';
import { lesson } from '.';

const KEYS = ['tableau', 'cases', 'aumoins'];
// —— two experiments, by hand: every pair of their equal parts ——
const spin = (n) => ({ faces: Array.from({ length: n }, (_, i) => i + 1) });
/** How many pairs (x, y) of the two experiments a test keeps. */
const count = ([A, B], test) => {
  let k = 0;
  for (const x of A.faces) for (const y of B.faces) if (test(x, y)) k += 1;
  return k;
};
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard of « probabilite-deux-epreuves »', () => {
  it('the lesson is played on its own flat world, its yard keeps the three keys in order', () => {
    expect(lesson.story.title).toBe('La nouvelle sonnerie');
    const keys = YARD.steps.filter((s) => s.key).map((s) => s.key.id);
    expect(keys).toEqual(KEYS);
    expect(YARD.world).toBe('La nouvelle sonnerie');
    expect(YARD.steps.map((s) => s.name)).toContain('Le menuet aux dés');
  });
  it('the yard’s examples are the chime’s, computed again', () => {
    expect(LAMES.length * CLOCHETTES.length).toBe(15);
    expect(count([spin(DE), spin(DE)], (x, y) => x + y === SEPT)).toBe(6);
    const flags = ROUE.parts.map((_, i) => i >= ROUE.parts.length - ROUE.high);
    let none = 0;
    for (const a of flags) for (const b of flags) if (!a && !b) none += 1;
    expect(none).toBe(9);
    const k1 = YARD.steps.find((s) => s.id === 'k1').lesson.example;
    expect(k1).toContain('3 \\times 5 = 15');
    expect(YARD.steps.find((s) => s.id === 'k2').lesson.example).toContain('\\dfrac{6}{36}');
    expect(YARD.steps.find((s) => s.id === 'k3').lesson.example).toContain('\\dfrac{7}{16}');
  });
  it('the warm-up: every question has three different answers, its skill named', () => {
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(SKILLS[q.skill], q.q).toBeTruthy();
      expect(q.no[q.a], q.q).toBe(null);
    }
  });
  it('the carnet and the brevet: every number expected is computed from its experiment', () => {
    // a coin then a wheel of five parts: 2 lines, 5 columns, 10 cells
    expect([W1.coin, W1.wheel]).toEqual([2, 5]);
    expect(holds(WRITTEN.tableau.evidence, [2, 5, 10])).toBe(true);
    expect(holds(WRITTEN.tableau.evidence, [2, 5, 7])).toBe(false);
    // two draws among 1 … 4, the sum 5: 1 + 4, 2 + 3, 3 + 2, 4 + 1
    expect([W2.tokens, W2.sum, sumsOf(W2.tokens, W2.sum)]).toEqual([4, 5, 4]);
    expect(holds(WRITTEN.cases.evidence, [4, 16])).toBe(true);
    expect(holds(WRITTEN.cases.evidence, [1, 7])).toBe(false); // one sum of seven
    // a coin thrown twice: one cell of four has no « pile »
    expect(W3.faces).toBe(2);
    expect(holds(WRITTEN.aumoins.evidence, [3, 4])).toBe(true);
    expect(holds(WRITTEN.aumoins.evidence, [2, 4])).toBe(false);
    // the two bags: 3 × 4 cells; the sum 5 in 1 + 4, 2 + 3, 3 + 2; the token 1 in 3 + 4 − 1 cells
    const bags = [spin(3), spin(4)];
    expect([SACS.first, SACS.second]).toEqual([3, 4]);
    expect(count(bags, (x, y) => x + y === SACS.sum)).toBe(3);
    expect(count(bags, (x, y) => x === SACS.face || y === SACS.face)).toBe(6);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [3, 4, 12])).toBe(true);
    expect(holds(p1.evidence, [3, 4, 7])).toBe(false);
    expect(holds(p2.evidence, [3, 12])).toBe(true);
    expect(holds(p2.evidence, [1, 6])).toBe(false); // one sum of six
    expect(holds(p3.evidence, [6, 12])).toBe(true);
    expect(holds(p3.evidence, [7, 12])).toBe(false); // the cell 1 and 1 counted twice
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.tableau.template)).toEqual([2, 5, 10]);
    expect(holes(WRITTEN.cases.template)).toEqual([4, 16]);
    expect(holes(WRITTEN.aumoins.template)).toEqual([3, 4]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [3, 4, 12],
      [3, 12],
      [6, 12],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { cases: 0, somme: 0, double: 0, aucun: 0, aumoins: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const frac = (a, n) => `$\\dfrac{${a}}{${n}}$`;
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'tableau' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          cases: () => `$${w.a * w.b}$`,
          somme: () =>
            frac(
              count([spin(w.n), spin(w.n)], (x, y) => x + y === w.s),
              w.n * w.n,
            ),
          double: () => frac(w.n, w.n * w.n),
          aucun: () =>
            frac(
              count([spin(w.n), spin(w.n)], (x, y) => x > w.k && y > w.k),
              w.n * w.n,
            ),
          aumoins: () => frac(w.n - w.a, w.n),
        }[type]();
        expect(right, w.q).toBe(expected);
        expect(typographyErrors(w.q), w.q).toEqual([]);
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the yard is French: its spaces, never « faux », no fair left', () => {
    const all = [...stringsIn(YARD), ...stringsIn(WRITTEN), ...stringsIn(BREVET), ...stringsIn(SKILLS)];
    expect(all.length).toBeGreaterThan(30);
    for (const s of all) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
      expect(/photomaton|chapeau|écharpe|étoile|la fête/i.test(s), s).toBe(false);
    }
  });
});
