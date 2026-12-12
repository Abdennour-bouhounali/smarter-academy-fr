// The YARD of « volume-boule-et-assemblages » (the carnet, the brevet sheet, the training's quick questions): every
// number it expects is computed again here by hand, every sentence is French. Moved from the road's test when the road
// (`places.js`, on `tunable-world`) left for the flat world « La chocolaterie ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, CODE, GRANDE, W1, W2, W3, W4, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';

const holds = (build, values) => verifyClaim(build(values).claim);
const PI = Math.PI;
const d = (v) => String(v).replace('.', '{,}');
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard of « volume-boule-et-assemblages »', () => {
  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: a diameter of 12 → 6 and 4/3 × 216 ; 4 × 6 and 24π = 75,39… ; 9 × 6, 9 × 4 ÷ 3, their sum
    expect(W1.diam).toBe(12);
    expect(holds(WRITTEN.boule.evidence, [6, 288])).toBe(true);
    expect(holds(WRITTEN.boule.evidence, [12, 2304])).toBe(false);
    expect([W2.r, W2.h]).toEqual([2, 6]);
    expect(Math.round(24 * PI * 10)).toBe(754);
    expect(holds(WRITTEN.exacte.evidence, [24, 75.4])).toBe(true);
    expect(holds(WRITTEN.exacte.evidence, [24, 75.3])).toBe(false); // the display cut
    expect(holds(WRITTEN.exacte.evidence, [12, 37.7])).toBe(false); // the radius not squared
    expect(W3.map((s) => CODE[s])).toEqual([3, 4, 3, 2]);
    expect(holds(WRITTEN.decomposer.evidence, [3, 4, 3, 2])).toBe(true);
    expect(holds(WRITTEN.decomposer.evidence, [3, 4, 3, 1])).toBe(false); // a whole ball
    expect([W4.r, W4.h, W4.cone]).toEqual([3, 6, 4]);
    expect(holds(WRITTEN.assemblage.evidence, [54, 12, 66])).toBe(true);
    expect(holds(WRITTEN.assemblage.evidence, [54, 36, 90])).toBe(false); // the cone without its third
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(['decomposer', 'boule', 'assemblage', 'exacte']);
    // by hand: the buoy — a cylinder of 9 × 5 = 45, half a ball of 36 ÷ 2 = 18, 63π = 197,92… ; the lower part alone, 45π = 141,37…
    expect([GRANDE.r, GRANDE.h]).toEqual([3, 5]);
    expect(holds(p1.evidence, [3, 2])).toBe(true);
    expect(holds(p1.evidence, [3, 1])).toBe(false);
    expect(holds(p2.evidence, [36, 18])).toBe(true);
    expect(holds(p2.evidence, [36, 36])).toBe(false);
    expect(holds(p3.evidence, [45, 63])).toBe(true);
    expect(holds(p3.evidence, [45, 27])).toBe(false); // the dome taken away
    expect([Math.round(63 * PI), Math.round(45 * PI)]).toEqual([198, 141]);
    expect(holds(p4.evidence, [198, 141])).toBe(true);
    expect(holds(p4.evidence, [197, 141])).toBe(false);
    expect(holds(p4.evidence, [198, 142])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.boule.template)).toEqual([6, 288]);
    expect(holes(WRITTEN.exacte.template)).toEqual([24, 75.4]);
    expect(holes(WRITTEN.decomposer.template)).toEqual([3, 4, 3, 2]);
    expect(holes(WRITTEN.assemblage.template)).toEqual([54, 12, 66]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [3, 2],
      [36, 18],
      [45, 63],
      [198, 141],
    ]);
    // no rounding of a written answer is doubtful
    for (const [v, k] of [
      [24 * PI, 10],
      [63 * PI, 1],
      [45 * PI, 1],
    ])
      expect(Math.abs(v * k - Math.floor(v * k) - 0.5), `${v}`).toBeGreaterThan(0.04);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { formule: 0, rayon: 0, exact: 0, arrondi: 0, parties: 0, somme: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    // by hand: the name of each part described, and whether each pair is added
    const PART = ['un cylindre', 'un cône', 'une demi-boule', 'un pavé droit', 'une pyramide', 'une boule'];
    const PLUS = [true, true, false, false, true, false];
    // by hand: r² h for a cylinder ; r² × 3h ÷ 3 for a cone ; 4/3 × (3r)³ and its half for a ball, a half-ball
    const EXACT = [(w) => w.r ** 2 * w.h, (w) => w.r ** 2 * w.h, (w) => 36 * w.r ** 3, (w) => 18 * w.r ** 3];
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'boule' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          formule: () => `$\\dfrac{4}{3} \\times \\pi \\times ${w.r}^3$`,
          rayon: () => `$\\dfrac{4}{3} \\times \\pi \\times ${w.r}^3$`,
          exact: () => `$${EXACT[w.s](w)}\\pi$`,
          arrondi: () => `$${d(Math.round(w.k * PI * 10 ** w.digits) / 10 ** w.digits)}$`,
          parties: () => PART[w.s],
          somme: () => `$${PLUS[w.s] ? w.a + w.b : w.a - w.b}\\pi$`,
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'rayon') expect(w.q).toContain(`diamètre $${2 * w.r}$`);
        if (type === 'formule') expect(w.q).toContain(`rayon $${w.r}$`);
        if (type === 'somme') expect(w.a).toBeGreaterThan(w.b);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the yard is French: its spaces, never « faux », never the old pool', () => {
    for (const s of [...stringsIn(WRITTEN), ...stringsIn(BREVET), ...stringsIn(YARD)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
      expect(/bassin|bouée|balise|aquatique|litre/i.test(s), s).toBe(false);
    }
  });
});
