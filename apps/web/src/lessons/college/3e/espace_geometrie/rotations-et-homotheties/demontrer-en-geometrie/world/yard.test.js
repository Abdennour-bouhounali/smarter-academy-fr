// Lesson `demontrer-en-geometrie`: what stays of the lesson beside its world « Le jour du déménagement » (its story is
// tested by `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the
// training space (`waves.js`). Every expected number is computed here again BY HAND (written as literals); every
// sentence in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { ARMOIRE, BREVET, BUREAU, QUIZ, RAMPE, SKILLS, TOIT, W0, W1, W2, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';

const holds = (build, values) => verifyClaim(build(values).claim);
const NB = '\u00a0';
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};
/** A decimal as the formula writes it — this test's own writing. */
const T = (v) => String(Math.round(v * 10) / 10).replace('.', '{,}');

describe('the yard and the quick questions of « demontrer-en-geometrie »', () => {
  it('the warm-up: six questions, three skills', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['rotation', 'perp', 'pythagore']);
    // by hand: 3² + 4² = 25 = 5² ; 5² + 12² = 25 + 144 = 169
    expect(QUIZ.map((q) => q.o[q.a])).toEqual([
      'les longueurs',
      '$5$ cm',
      'parallèles',
      'deux angles droits sur le même montant',
      '$5$',
      '$169$',
    ]);
    for (const q of QUIZ) expect(new Set(q.o).size).toBe(3);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: the arm 43 cm turned 75° ; 74 × 135 = 9 990, ÷ 185 = 54 ; 220 × 95 = 20 900, ÷ 275 = 76 < 77
    expect([W0.arm, W0.turn]).toEqual([43, 75]);
    expect(holds(WRITTEN.propriete.evidence, [43, 75])).toBe(true);
    expect(holds(WRITTEN.propriete.evidence, [86, 75])).toBe(false);
    expect([W1.TF, W1.RF, W1.RD]).toEqual([74, 185, 135]);
    expect(holds(WRITTEN.fiche.evidence, [54])).toBe(true);
    expect(holds(WRITTEN.fiche.evidence, [20])).toBe(false);
    expect([W2.ME, W2.AM, W2.AH, W2.hatch]).toEqual([220, 275, 95, 77]);
    expect(holds(WRITTEN.chaine.evidence, [76, 1])).toBe(true);
    expect(holds(WRITTEN.chaine.evidence, [76, 2])).toBe(false);
    // the wardrobe: 216² + 63² = 46 656 + 3 969 = 50 625 = 225²; 225 > 220, it touches
    expect([ARMOIRE.PT, ARMOIRE.TC, ARMOIRE.ceiling]).toEqual([216, 63, 220]);
    const [p1, p2, p3] = BREVET.parts;
    expect(holds(p1.evidence, [1])).toBe(true);
    expect(holds(p1.evidence, [3])).toBe(false);
    expect(holds(p2.evidence, [225])).toBe(true);
    expect(holds(p2.evidence, [279])).toBe(false);
    expect(holds(p3.evidence, [1])).toBe(true);
    expect(holds(p3.evidence, [2])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.propriete.template)).toEqual([43, 75]);
    expect(holes(WRITTEN.fiche.template)).toEqual([54]);
    expect(holes(WRITTEN.chaine.template)).toEqual([76, 1]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[1], [225], [1]]);
  });

  it('the windows of the yard: their examples, computed by hand', () => {
    expect([BUREAU.plateau, BUREAU.wardrobe]).toEqual([47, 63]);
    expect([RAMPE.TF, RAMPE.RF, RAMPE.RD]).toEqual([74, 185, 135]);
    expect([TOIT.ME, TOIT.AM, TOIT.AH, TOIT.hatch]).toEqual([220, 275, 95, 77]);
    const lessons = YARD.steps.filter((s) => s.lesson).map((s) => s.lesson.example);
    expect(lessons).toHaveLength(3);
    expect(lessons[0]).toContain('47');
    expect(lessons[1]).toContain('= 54$');
    expect(lessons[2]).toContain('HK = 76$');
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { propriete: 0, rotation: 0, role: 0, cale: 0, trappe: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const WORD = { data: '« On sait que »', prop: '« Or »', conc: '« Donc »' };
    for (let n = 0; n < 300; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'on-sait-que-or-donc' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          propriete: () => null,
          rotation: () => `$${T(w.a)}$${NB}cm`,
          role: () => WORD[w.role],
          cale: () => `$${T((w.TF * w.RD) / w.RF)}$${NB}cm`,
          trappe: () => `$${T((w.ME * w.AH) / w.AM)}$${NB}cm`,
        }[type]();
        if (expected !== null)
          expect(right.replace(/[\u00a0\u202f]/g, ' '), w.q).toBe(expected.replace(/[\u00a0\u202f]/g, ' '));
        if (type === 'cale') expect(Number.isInteger((w.TF * w.RD) / w.RF), w.q).toBe(true);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
        expect(/\bfaux\b/i.test(w.why ?? ''), w.why).toBe(false);
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(150);
  });

  it('every sentence of the carnet and the brevet is French: its spaces, never « faux »', () => {
    for (const s of [...stringsIn(WRITTEN), ...stringsIn(BREVET), ...stringsIn(QUIZ)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
