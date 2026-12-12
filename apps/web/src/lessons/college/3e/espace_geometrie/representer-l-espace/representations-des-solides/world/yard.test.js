// Lesson `representations-des-solides`: what stays of the lesson beside its world « La maquette du parc » (its story is
// tested by `story.test.js`) — the yard's warm-up questions, its carnet and its brevet, and the quick questions of the
// training space (`waves.js`). Every expected number is computed here again by hand; every sentence in French
// typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, QUIZ, SKILLS, TENTE, W1, W2, W3, WRITTEN } from './yard';
import { GENERATORS, VIEWS, isRight } from './waves';

const holds = (build, values) => verifyClaim(build(values).claim);
const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard and the quick questions of « representations-des-solides »', () => {
  it('the warm-up: six questions, three skills, no lesson built to send him to', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['solides', 'patrons', 'echelle']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([null, null, null]);
    // by hand: 12 edges; 2 + 3 faces; 6 squares; 1 + 4 faces; 300 ÷ 50; 3 × 50 = 150 cm
    expect(QUIZ.map((q) => q.o[q.a])).toEqual([
      '$12$ arêtes',
      '$5$ faces',
      '$6$ carrés',
      '$5$ faces',
      '$6$ cm',
      '$1{,}5$ m',
    ]);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: face 3-2-1 over two full rows: at least (3 + 1) + (2 + 1) + (1 + 1) = 9, at most 6 + 4 + 2 = 12
    expect(W1.face).toEqual([3, 2, 1]);
    expect(holes(WRITTEN.vues.template)).toEqual([9, 12]);
    expect(holds(WRITTEN.vues.evidence, [9, 12])).toBe(true);
    expect(holds(WRITTEN.vues.evidence, [6, 12])).toBe(false);
    // a hexagonal prism: 2 + 6 faces, 6 rectangles
    expect(W2.n).toBe(6);
    expect(holes(WRITTEN.patron.template)).toEqual([8, 6]);
    expect(holds(WRITTEN.patron.evidence, [8, 6])).toBe(true);
    expect(holds(WRITTEN.patron.evidence, [7, 6])).toBe(false);
    // a box 18 wide, 14 deep: 18 in front, 14 × 0,5 = 7 receding
    expect([W3.w, W3.d]).toEqual([18, 14]);
    expect(holes(WRITTEN.cavaliere.template)).toEqual([18, 7]);
    expect(holds(WRITTEN.cavaliere.evidence, [18, 7])).toBe(true);
    expect(holds(WRITTEN.cavaliere.evidence, [18, 14])).toBe(false);
    // the tent: an isosceles triangle 16 / 17 / 15 (8² + 15² = 17²), 24 dm long; 5 faces, 3 rectangles; 24 × 0,5 = 12
    expect((TENTE.b / 2) ** 2 + TENTE.h ** 2).toBe(TENTE.s ** 2);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['vues', 'patron', 'patron', 'cavaliere']);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[16, 15], [5, 3], [24, 17], [12]]);
    expect(holds(BREVET.parts[0].evidence, [16, 15])).toBe(true);
    expect(holds(BREVET.parts[0].evidence, [16, 17])).toBe(false);
    expect(holds(BREVET.parts[3].evidence, [12])).toBe(true);
    expect(holds(BREVET.parts[3].evidence, [24])).toBe(false);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { vue: 0, blocs: 0, faces: 0, secteur: 0, fuyante: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const dec = (v) => String(v).replace('.', '{,}');
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'vues' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          vue: () => VIEWS[w.s][1],
          blocs: () => {
            // by hand: the front view's squares are the tallest of each file; the top view's cases are the non-empty ones
            const face = w.front.map((h, i) => (h > w.back[i] ? h : w.back[i]));
            let top = 0;
            for (const h of [...w.front, ...w.back]) if (h) top += 1;
            return `$${w.side ? face[0] + face[1] + face[2] : top}$`;
          },
          faces: () => `$${w.prism ? w.n + 2 : w.n + 1}$`,
          secteur: () => `$${(360 * w.r) / w.g}^\\circ$`,
          fuyante: () => `$${dec(w.d / 2)}$ cm en biais`,
        }[type]();
        expect(right, w.q).toBe(expected);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(100);
  });

  it('every sentence of the carnet and the brevet is French: its spaces, never « faux »', () => {
    for (const s of [...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/(?<!\p{L})(faux|fausse)(?!\p{L})/iu.test(s), s).toBe(false);
    }
  });
});
