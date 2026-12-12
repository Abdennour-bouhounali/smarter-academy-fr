// Lesson `cosinus-sinus-tangente`: what its yard (`yard.js`) and its quick questions (`waves.js`) still give the
// lesson since it plays in « Le club d’agility » — the carnet, the brevet and the training waves. Moved here, unchanged,
// from the tests of the former treetop road (`places.test.js`, deleted with its road): every number is computed again
// by hand, every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, CODE, ESSAI, NOUVELLE, W1, W2, W3, W4, WRITTEN } from './yard';
import { GENERATORS, isRight } from './waves';

const KEYS = ['cotes', 'rapports', 'choisir', 'longueur'];
const holds = (build, values) => verifyClaim(build(values).claim);
const rad = (a) => (a * Math.PI) / 180;
const tenth = (v) => Math.round(v * 10) / 10;
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard and the waves of « cosinus-sinus-tangente »', () => {
  it('the carnet and the brevet: every number expected is computed from its triangle', () => {
    expect(W1.adj ** 2 + W1.opp ** 2).toBe(W1.hyp ** 2);
    expect(W2.adj ** 2 + W2.opp ** 2).toBe(W2.hyp ** 2);
    expect(ESSAI.d ** 2 + ESSAI.h ** 2).toBe(ESSAI.L ** 2);
    expect(holds(WRITTEN.cotes.evidence, [15, 9, 12])).toBe(true);
    expect(holds(WRITTEN.cotes.evidence, [15, 12, 9])).toBe(false); // adjacent and opposite swapped
    expect(holds(WRITTEN.rapports.evidence, [0.8, 0.6, 0.75])).toBe(true);
    expect(holds(WRITTEN.rapports.evidence, [0.6, 0.8, 0.75])).toBe(false); // cosine and sine swapped
    expect([CODE[W3.a], CODE[W3.b]]).toEqual([2, 3]);
    expect(holds(WRITTEN.choisir.evidence, [2, 3])).toBe(true);
    expect(holds(WRITTEN.choisir.evidence, [1, 3])).toBe(false);
    const w4 = [tenth(W4.L * Math.sin(rad(W4.a))), tenth(W4.d / Math.cos(rad(W4.b)))];
    expect(w4).toEqual([10.3, 15.6]);
    expect(holds(WRITTEN.longueur.evidence, w4)).toBe(true);
    expect(holds(WRITTEN.longueur.evidence, [10.3, 6.4])).toBe(false); // multiplied where the cable is below
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [13, 5])).toBe(true);
    expect(holds(p1.evidence, [13, 12])).toBe(false);
    expect(holds(p2.evidence, [5, 13, 12])).toBe(true);
    expect(holds(p2.evidence, [12, 13, 12])).toBe(false);
    expect(holds(p3.evidence, [3, 1])).toBe(true);
    expect(holds(p3.evidence, [2, 1])).toBe(false);
    const fresh = [tenth(NOUVELLE.d * Math.tan(rad(NOUVELLE.a))), tenth(NOUVELLE.d / Math.cos(rad(NOUVELLE.a)))];
    expect(fresh).toEqual([13.5, 24.1]);
    expect(holds(p4.evidence, fresh)).toBe(true);
    expect(holds(p4.evidence, [13.5, 16.6])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.cotes.template)).toEqual([15, 9, 12]);
    expect(holes(WRITTEN.rapports.template)).toEqual([0.8, 0.6, 0.75]);
    expect(holes(WRITTEN.choisir.template)).toEqual([2, 3]);
    expect(holes(WRITTEN.longueur.template)).toEqual(w4);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[13, 5], [5, 13, 12], [3, 1], fresh]);
    // no rounding of a written answer is doubtful
    for (const v of [
      W4.L * Math.sin(rad(W4.a)),
      W4.d / Math.cos(rad(W4.b)),
      20 * Math.tan(rad(34)),
      20 / Math.cos(rad(34)),
    ])
      expect(Math.abs(v * 10 - Math.floor(v * 10) - 0.5)).toBeGreaterThan(0.04);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { nom: 0, quotient: 0, valeur: 0, ligne: 0, operation: 0, calcul: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const NAMES = ['l’hypoténuse', 'le côté adjacent', 'le côté opposé'];
    const LINES = ['le cosinus', 'le sinus', 'la tangente'];
    const TEX = ['\\cos', '\\sin', '\\tan'];
    const comma = (v) => String(Number(v.toFixed(2))).replace('.', '{,}');
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'cotes' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const f = `${TEX[w.line]} ${w.angle}^\\circ`;
        const expected = {
          nom: () => NAMES[w.r],
          quotient: () =>
            [
              '$\\dfrac{\\text{côté adjacent}}{\\text{hypoténuse}}$',
              '$\\dfrac{\\text{côté opposé}}{\\text{hypoténuse}}$',
              '$\\dfrac{\\text{côté opposé}}{\\text{côté adjacent}}$',
            ][w.line],
          valeur: () => `$${comma((w.line === 0 ? w.adj : w.opp) / w.hyp)}$`,
          ligne: () => LINES[w.line],
          operation: () => (w.top ? `$${w.len} \\times ${f}$` : `$${w.len} \\div ${f}$`),
          calcul: () => {
            const value = [Math.cos, Math.sin, Math.tan][w.line](rad(w.angle));
            // the value given in the question is the line of its angle, to the hundredth
            const said = Number(w.q.match(/(?:=|\\approx) ([\d{},]+)\$/)[1].replace('{,}', '.'));
            expect(Math.abs(said - value), w.q).toBeLessThan(0.006);
            return `$${comma(w.top ? w.len * said : w.len / said)}$`;
          },
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'valeur') expect(w.adj ** 2 + w.opp ** 2, w.q).toBe(w.hyp ** 2);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the carnet and the brevet is French: its spaces, never « faux »', () => {
    for (const s of [...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
