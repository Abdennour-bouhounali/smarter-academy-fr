// Lesson `calculer-un-angle`: its YARD (`yard.js` — the carnet, the brevet challenge, the quick questions, the keys'
// lessons) as the platform reads it, whatever its world (since 2026-12-12 « La base nautique », `sailing-base`; the
// world's story is tested by `story.test.js`). Every number expected is computed again here by hand; every sentence is
// in French typography, never « faux ». Ported from the former road's test (`places.test.js`, deleted with the road).
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import {
  BREVET,
  CODE,
  FICHE,
  FILET,
  LIMITE,
  PETITS,
  QUIZ,
  SKILLS,
  TOBOGGAN,
  W1,
  W2,
  W3,
  WRITTEN,
  YARD,
  display,
} from './yard';
import { GENERATORS, isRight } from './waves';

const holds = (build, values) => verifyClaim(build(values).claim);
const rad = (a) => (a * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard of « calculer-un-angle »', () => {
  it('its world is the sailing base; its quick check-up questions and skills', () => {
    expect(YARD.world).toBe('La base nautique');
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['ecrire', 'nommer', 'arrondir']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([
      '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      null,
    ]);
  });

  it('each key states its lesson with its own numbers', () => {
    expect(deg(Math.asin(TOBOGGAN.h / TOBOGGAN.L))).toBeCloseTo(30, 9);
    expect(YARD.steps.find((s) => s.id === 'k1').lesson.example).toContain('\\arcsin(0{,}5) = 30^\\circ');
    expect(Math.round(deg(Math.atan(FILET.h / FILET.d)))).toBe(53);
    expect(YARD.steps.find((s) => s.id === 'k2').lesson.example).toContain('\\approx 53^\\circ');
    expect(display(deg(Math.asin(FICHE.h / FICHE.L)))).toBe('22{,}619864');
    expect(YARD.steps.find((s) => s.id === 'k3').lesson.example).toContain('22{,}619864');
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    const w1 = [deg(Math.asin(W1.sin)), deg(Math.acos(W1.cos)), deg(Math.atan(W1.tan))].map(Math.round);
    expect(w1).toEqual([30, 60, 45]);
    expect(holds(WRITTEN.mesure.evidence, w1)).toBe(true);
    expect(holds(WRITTEN.mesure.evidence, [60, 30, 45])).toBe(false); // sine and cosine swapped
    expect(W2.map((l) => CODE[l])).toEqual([2, 3, 1]);
    expect(holds(WRITTEN.ligne.evidence, [2, 3, 1])).toBe(true);
    expect(holds(WRITTEN.ligne.evidence, [1, 3, 2])).toBe(false);
    expect(W3).toBeCloseTo(deg(Math.acos(0.8)), 12);
    expect(display(W3)).toBe('36{,}869897');
    expect(holds(WRITTEN.arrondir.evidence, [37, 36.9])).toBe(true);
    expect(holds(WRITTEN.arrondir.evidence, [36, 36.9])).toBe(false); // cut to the degree
    expect(holds(WRITTEN.arrondir.evidence, [37, 36.8])).toBe(false); // cut to the tenth
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(['ligne', 'mesure', 'arrondir']);
    // by hand: the tower is opposite, the chute is the hypotenuse — the sine
    const slide = deg(Math.asin(PETITS.h / PETITS.L));
    expect(display(slide)).toBe('23{,}578178');
    expect(holds(p1.evidence, [2])).toBe(true);
    expect(holds(p1.evidence, [3])).toBe(false);
    expect(holds(p2.evidence, [24])).toBe(true);
    expect(holds(p2.evidence, [23])).toBe(false); // cut
    expect(holds(p2.evidence, [Math.round(deg(Math.acos(PETITS.h / PETITS.L)))])).toBe(false); // the cosine
    expect(slide).toBeLessThan(LIMITE);
    expect(holds(p3.evidence, [23.6, 1])).toBe(true);
    expect(holds(p3.evidence, [23.5, 1])).toBe(false);
    expect(holds(p3.evidence, [23.6, 2])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.mesure.template)).toEqual([30, 60, 45]);
    expect(holes(WRITTEN.ligne.template)).toEqual([2, 3, 1]);
    expect(holes(WRITTEN.arrondir.template)).toEqual([37, 36.9]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[2], [24], [23.6, 1]]);
    expect(p2.ok).toContain('23{,}578178\\ldots');
    expect(BREVET.statement).toContain('7{,}5');
    // no rounding of a written answer is doubtful
    for (const [v, k] of [
      [W3, 1],
      [W3, 10],
      [slide, 1],
      [slide, 10],
    ])
      expect(Math.abs(v * k - Math.floor(v * k) - 0.5)).toBeGreaterThan(0.04);
  });
  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { touche: 0, connu: 0, deux: 0, degre: 0, dixieme: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const comma = (v) => String(v).replace('.', '{,}');
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'mesure' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          touche: () => ['$\\arccos$', '$\\arcsin$', '$\\arctan$'][w.line],
          connu: () => {
            // the value given in the question is the line of its angle, to the hundredth
            const said = Number(w.q.match(/(?:=|\\approx) ([\d{},]+)\$/)[1].replace('{,}', '.'));
            const value = [Math.cos, Math.sin, Math.tan][w.line](rad(w.angle));
            expect(Math.abs(said - value), w.q).toBeLessThan(0.006);
            return `$${w.angle}^\\circ$`;
          },
          deux: () => ['son cosinus', 'son sinus', 'sa tangente'][w.line],
          degre: () => `$${Math.round(w.u + w.h / 100)}^\\circ$`,
          dixieme: () => {
            const v = w.u + w.t / 10 + w.c / 100 + w.m / 1000;
            return `$${comma(Math.round(v * 10) / 10)}^\\circ$`;
          },
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'degre') expect(w.q).toContain(`${w.u}{,}${w.h}\\ldots`);
        if (type === 'dixieme') expect(w.q).toContain(`${w.u}{,}${w.t}${w.c}${w.m}\\ldots`);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the yard is French: its spaces, never « faux »', () => {
    const steps = YARD.steps.map(({ rounds, ...s }) => s);
    for (const s of [...stringsIn({ ...YARD, steps }), ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
