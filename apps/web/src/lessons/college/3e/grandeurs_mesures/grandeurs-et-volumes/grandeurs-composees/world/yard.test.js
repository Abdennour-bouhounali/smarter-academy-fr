// Lesson `grandeurs-composees`: what stays of the lesson beside its world « Les jeunes sapeurs-pompiers » (its story is
// tested by `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the
// training space (`waves.js`). Every expected number is computed here again by hand; every sentence in French
// typography, never « faux ». (Moved from the former road's `places.test.js` when the road was deleted.)
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BASSIN, BREVET, COMPTEUR, QUIZ, SKILLS, TOURNE, W1, W2, W3, WRITTEN } from './yard';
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

describe('the yard and the quick questions of « grandeurs-composees »', () => {
  it('the warm-up: six questions, three skills, no lesson built to send him to', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['prop', 'duree', 'lire']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([null, null, null]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: 400 ÷ 8 and 1 200 ÷ 15 ; 12 × 25 and 180 ÷ 12 ; m ÷ s, m/s × s, m ÷ m/s
    expect([W1.d, W1.t, W1.V, W1.T]).toEqual([400, 8, 1200, 15]);
    expect(holds(WRITTEN.composee.evidence, [50, 80])).toBe(true);
    expect(holds(WRITTEN.composee.evidence, [50, 18])).toBe(false);
    expect([W2.D, W2.t, W2.V]).toEqual([12, 25, 180]);
    expect(holds(WRITTEN.mesure.evidence, [300, 15])).toBe(true);
    expect(holds(WRITTEN.mesure.evidence, [300, 168])).toBe(false);
    expect(W3.map((c) => [c.ux, c.op, c.uy])).toEqual([
      ['m', '÷', 's'],
      ['m/s', '×', 's'],
      ['m', '÷', 'm/s'],
    ]);
    expect(holds(WRITTEN.unites.evidence, [3, 1, 2])).toBe(true);
    expect(holds(WRITTEN.unites.evidence, [3, 1, 3])).toBe(false);
    // by hand: the great pool — 60 ÷ 3 = 20 m³/h ; 25 × 10 × 2 = 500 m³ ; 500 ÷ 20 = 25 h ; 20 × 8 = 160 m³
    expect([BASSIN.L, BASSIN.l, BASSIN.h, COMPTEUR.V, COMPTEUR.t, TOURNE]).toEqual([25, 10, 2, 60, 3, 8]);
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(['composee', 'mesure', 'unites', 'mesure']);
    expect(holds(p1.evidence, [20])).toBe(true);
    expect(holds(p1.evidence, [180])).toBe(false);
    expect(holds(p2.evidence, [500, 25])).toBe(true);
    expect(holds(p2.evidence, [500, 480])).toBe(false);
    expect(holds(p3.evidence, [3, 2])).toBe(true);
    expect(holds(p3.evidence, [1, 1])).toBe(false);
    expect(holds(p4.evidence, [500, 160])).toBe(true);
    expect(holds(p4.evidence, [500, 28])).toBe(false);
    expect(p3.q).toContain('$500 \\times 20 = 10\\,000$');
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.composee.template)).toEqual([50, 80]);
    expect(holes(WRITTEN.mesure.template)).toEqual([300, 15]);
    expect(holes(WRITTEN.unites.template)).toEqual([3, 1, 2]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[20], [500, 25], [3, 2], [500, 160]]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { quotient: 0, unite: 0, produit: 0, duree: 0, coherence: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    // by hand: the unit of each sentence
    const QUOTIENT = ['m/s', 'L/min', 'g/L'];
    const UNIT = ['km/h', 'L/s', 'kg/m³', 'm/min', 'm³/h', 'g/cm³'];
    const PRODUCT = ['m', 'L', 'cm'];
    const DURATION = ['min', 'h', 's'];
    const CHECK = ['m', 'min', 'h', 'g', 'm³', 'L'];
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'composee' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          quotient: () => `$${w.a / w.b}$${NB}${QUOTIENT[w.s]}`,
          unite: () => UNIT[w.s],
          produit: () => `$${w.r * w.b}$${NB}${PRODUCT[w.s]}`,
          duree: () => `$${w.a / w.r}$${NB}${DURATION[w.s]}`,
          coherence: () => CHECK[w.s],
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'quotient') expect(Number.isInteger(w.a / w.b)).toBe(true);
        if (type === 'duree') expect(Number.isInteger(w.a / w.r)).toBe(true);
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
