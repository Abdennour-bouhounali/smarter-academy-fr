// Lesson `reciproque-de-thales`: what stays of the lesson beside its world « La course de caisses à savon » (its story
// is tested by `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of
// the training space (`waves.js`). Every expected number is computed here again by hand; every sentence in French
// typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, QUIZ, SKILLS, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { evidence } from './evidence';

const holds = (build, values) => verifyClaim(build(values).claim);
const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard and the quick questions of « reciproque-de-thales »', () => {
  it('the warm-up: six questions, three skills, the papillon sends him to its lesson', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['ordre', 'quotients', 'papillon']);
    expect(SKILLS.papillon.lesson.path).toBe('/courses/college/3e/espace_geometrie/thales-configuration-papillon');
    for (const q of QUIZ) {
      expect(q.a, q.q).toBe(0);
      expect(q.no[0]).toBe(null);
      expect(
        q.no.slice(1).every((w) => w.length > 5),
        q.q,
      ).toBe(true);
    }
    // by hand: 17 × 54 = 918 = 20 × 45,9 ; 19 ÷ 25 = 0,76 ; 9 × 8 = 72 = 12 × 6
    expect(17 * 54).toBe(918);
    expect(Math.round(20 * 45.9 * 10) / 10).toBe(918);
    expect(19 / 25).toBe(0.76);
    expect([9 * 8, 12 * 6]).toEqual([72, 72]);
    expect(3 * 8).toBe(5 * 4.8);
  });

  it('the carnet: the order’s code, the Banane’s 5/7, the property and the conclusion', () => {
    expect(holes(WRITTEN.ordre.template)).toEqual([2]);
    expect(holds(WRITTEN.ordre.evidence, [2])).toBe(true);
    expect(holds(WRITTEN.ordre.evidence, [1])).toBe(false);
    // 50/70: both divided by gcd 10 = 5/7 — and 55/77 is 5/7 as well
    const g = gcd(50, 70);
    expect([50 / g, 70 / g]).toEqual([5, 7]);
    expect([55 / gcd(55, 77), 77 / gcd(55, 77)]).toEqual([5, 7]);
    expect(holes(WRITTEN.rapports.template)).toEqual([5, 7]);
    expect(holds(WRITTEN.rapports.evidence, [5, 7])).toBe(true);
    expect(holds(WRITTEN.rapports.evidence, [7, 5])).toBe(false);
    expect(holes(WRITTEN.preuve.template)).toEqual([1, 1]);
    expect(holds(WRITTEN.preuve.evidence, [1, 1])).toBe(true);
    expect(holds(WRITTEN.preuve.evidence, [2, 1])).toBe(false);
    // the Fusée of the prompt: 53,3 / 65 = 69,7 / 85 = 0,82
    expect(Math.round((53.3 / 65) * 1e6) / 1e6).toBe(0.82);
    expect(Math.round((69.7 / 85) * 1e6) / 1e6).toBe(0.82);
  });

  it('the brevet: La Comète — same order, 55/80 = 11/16 = 66/96, the converse; the Hérisson beyond the programme', () => {
    const [p1, p2, p3, p4] = BREVET.parts;
    expect(BREVET.parts.map((p) => p.key)).toEqual(['meme-ordre', 'rapports-egaux', 'demonstration', 'demonstration']);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[1], [11, 16], [1, 1], [3, 2]]);
    const g = gcd(55, 80);
    expect([55 / g, 80 / g]).toEqual([11, 16]);
    expect([66 / gcd(66, 96), 96 / gcd(66, 96)]).toEqual([11, 16]);
    expect(holds(p1.evidence, [1])).toBe(true);
    expect(holds(p1.evidence, [2])).toBe(false);
    expect(holds(p2.evidence, [11, 16])).toBe(true);
    expect(holds(p2.evidence, [55, 80])).toBe(false);
    expect(holds(p3.evidence, [1, 1])).toBe(true);
    expect(holds(p3.evidence, [2, 1])).toBe(false);
    // the Hérisson: 37,7/65 = 0,58 against 43,3/76 ≈ 0,5697 — the contrapositive, not parallel; sent under P4
    expect(Math.round((37.7 / 65) * 1e6) / 1e6).toBe(0.58);
    expect(Math.floor((43.3 / 76) * 1e4) / 1e4).toBe(0.5697);
    expect(holds(p4.evidence, [3, 2])).toBe(true);
    expect(holds(p4.evidence, [1, 1])).toBe(false);
    expect(p4.evidence([3, 2]).point).toBe('P4');
    expect(p4.q).toMatch(/Hors programme en 2020/);
    const sent = evidence.payloadOf('reciproque-de-thales', 'brevet', p4.evidence([3, 2]), 'a1');
    expect(sent.learningPoint).toBe('3e_reciproque-de-thales_P4');
    expect(evidence.answerKeys).toEqual({ P4: 'demonstration' });
  });

  it('the steps of the yard: the warm-up, the three keys in order, the carnet, the brevet, the fiche', () => {
    expect(YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'carnet', 'brevet', 'fiche']);
    expect(YARD.steps.filter((s) => s.key).map((s) => s.key.id)).toEqual([
      'meme-ordre',
      'rapports-egaux',
      'demonstration',
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { ordre: 0, milieu: 0, rapport: 0, croix: 0, preuve: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let k = 0; k < 300; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'meme-ordre' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        if (type === 'rapport') {
          const [OM, OB, ON, OC] = [...w.q.matchAll(/= (\d+)\$/g)].map((m) => Number(m[1]));
          expect(right, w.q).toBe(OM * OC === OB * ON ? 'parallèles' : 'pas parallèles');
        }
        if (type === 'croix') {
          const [, a, b, c, d] = w.q.match(/\\dfrac\{([\d{},]+)\}\{(\d+)\}\$ et \$\\dfrac\{(\d+)\}\{(\d+)\}/);
          const A = Number(a.replace('{,}', '.'));
          const ad = String(Math.round(A * Number(d) * 100) / 100).replace('.', '{,}');
          expect(right, w.q).toBe(`$${a} \\times ${d} = ${ad}$ et $${b} \\times ${c} = ${Number(b) * Number(c)}$`);
        }
        if (type === 'ordre') {
          const nested = w.q.startsWith('$O,');
          expect(right.startsWith('$O,'), w.q).toBe(nested);
        }
        if (type === 'milieu') expect(right).toMatch(/^\$[A-Z], O, [A-Z]\$$/);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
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
