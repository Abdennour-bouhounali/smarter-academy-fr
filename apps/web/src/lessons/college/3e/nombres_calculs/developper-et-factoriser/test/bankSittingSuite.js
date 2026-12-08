/**
 * TEST HELPERS of the unit « Développer et factoriser » (imported by the four `world/practice.test.js`, never by the app).
 *
 *   coeffs(text)            « −3x² + 5x − 1 » (or « -3x+5 ») → [c2, c1, c0], read here letter by letter, independently
 *                           of the slab yard's own formatter (`slabYard/engine/poly.js`).
 *   describeUnitSitting()   the « Espace brevet » of a lesson of the unit, served from its REAL bank as it is: the checks of
 *                           the kit's `describeSitting` (`kit/authoring/test/suites.js`), answered with the kit's own
 *                           `bankAnswer` — which gives an `affine` step its two boxes `{ a, b }` since 2026-12-03 — plus
 *                           this unit's own: ten sheets a level, a wrong expression earns nothing, the copy writes « ax + b ».
 */
import { describe, it, expect } from 'vitest';
import { bankAnswer as screenAnswer } from '../../../../../common/gameworld/kit/authoring/test/suites.js';
import { rng } from '../../../../../common/gameworld/kit/random';
import { keysOfPoints } from '../../../../../common/gameworld/kit/bankSitting';
import { allQuestions } from '../../../../../common/gameworld/kit/sitting';

export function coeffs(text) {
  const c = [0, 0, 0];
  const flat = String(text).replace(/−/g, '-').replace(/\s+/g, '');
  for (const t of flat.match(/[+-]?[^+-]+/g) ?? []) {
    const m = /^([+-]?)(\d*)(x²|x\^2|x)?$/.exec(t);
    if (!m || (m[2] === '' && !m[3])) throw new Error(`unreadable term « ${t} » in « ${text} »`);
    const n = (m[1] === '-' ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2]));
    c[m[3] === 'x' ? 1 : m[3] ? 0 : 2] += n;
  }
  return c;
}

/**
 * A written expression in x (or n) as a function, read here: « (6x)² − 11² », « 3(x + 4) − 3x », « 2(3x − 4) »,
 * « 2 × 3x − 4 » — the minus sign U+2212, a decimal comma, an implicit product before a letter or a bracket.
 */
export function valueOf(expr) {
  const js = String(expr)
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/²/g, '**2')
    .replace(/³/g, '**3')
    .replace(/(\d|\))\s*(?=[xn(])/g, '$1*')
    .replace(/([xn])\s*(?=\()/g, '$1*');
  if (!/^[\dxn+\-*/().\s]+$/.test(js)) throw new Error(`unreadable expression « ${expr} »`);
  // eslint-disable-next-line no-new-func
  return new Function('x', 'n', `return ${js};`);
}
/** Two expressions are the same polynomial when they agree at seven points (degree ≤ 3 here). */
export const sameExpr = (e, f) => [-3, -2, -1, 0, 1, 2, 5].every((v) => valueOf(e)(v, v) === valueOf(f)(v, v));

export function describeUnitSitting({ id, lesson, sittings, levels }) {
  const keyOf = keysOfPoints(id, lesson);
  describe(`the sitting of « ${id} » — its bank as it is`, () => {
    it('loads the five levels of the bank, ten sheets each, with points and minutes', async () => {
      await sittings.prepare();
      expect(sittings.ready()).toBe(true);
      for (const L of levels) {
        expect(sittings.sheetIds(L.n), `level ${L.n}`).toHaveLength(10);
        expect(sittings.levelPoints(L), `level ${L.n}`).toBeTruthy();
        expect(sittings.levelMinutes(L), `level ${L.n}`).toBeTruthy();
      }
    });

    it('serves real sheets, whole; every step earns its points with the answer the bank expects, typed on the screen', async () => {
      await sittings.prepare();
      const seen = new Set();
      const types = new Set();
      for (const L of levels)
        for (let seed = 1; seed <= 30; seed += 1) {
          const s = sittings.makeSubject(rng(seed * 7 + L.n), L.n, [], keyOf);
          const qs = allQuestions(s);
          expect(s.exercises).toHaveLength(L.sheets);
          expect(new Set(qs.map((q) => q.id)).size).toBe(qs.length);
          for (const e of s.exercises) {
            seen.add(e.bankId);
            expect(e.bankId).toMatch(new RegExp(`^ex-[0-9a-z]+-${id}-l${L.n}-\\d{3}$`));
            expect(e.questions.reduce((t, q) => t + q.points, 0)).toBe(e.points);
          }
          const full = Object.fromEntries(qs.map((q) => [q.id, screenAnswer(q)]));
          expect(sittings.totalMark(s, full), s.exercises.map((e) => e.bankId).join()).toBe(s.total);
          expect(sittings.totalMark(s, {})).toBe(0);
          for (const q of qs) {
            types.add(q.answerType);
            expect(sittings.model(q).length, q.id).toBeGreaterThan(0);
            if (q.key) expect(lesson.keys).toContain(q.key);
            // a wrong expression earns nothing: the opposite of what the bank expects
            if (q.answerType === 'affine') {
              const v = full[q.id];
              expect(sittings.mark(q, { a: String(-Number(v.a) || 1), b: String(-Number(v.b) || 1) }), q.id).toBe(0);
              expect(sittings.written(q, v)).toMatch(/^\$-?\d+x [+-] \d+\$$/);
            }
            for (const l of [q.text, q.lead, ...sittings.model(q), ...sittings.guide(q)].filter(Boolean)) {
              expect(l).not.toMatch(/undefined|NaN/);
              expect(l).not.toMatch(/[\u0600-\u06FF]/);
            }
          }
        }
      expect(seen.size).toBeGreaterThan(30);
      expect(types.has('rational')).toBe(true);
    });

    it('hands in only the steps he answered, as he typed them; the next sheet of a level puts the missed one aside', async () => {
      await sittings.prepare();
      const s = sittings.makeSubject(rng(3), 2, [], keyOf);
      const qs = allQuestions(s).filter((q) => !q.paper);
      let n = 0;
      const sheet = sittings.sheetOf(s, { [qs[0].id]: screenAnswer(qs[0]) }, () => `id-${(n += 1)}`);
      expect(sheet).toMatchObject({ lesson: id, level: 2 });
      expect(sheet.items).toHaveLength(1);
      expect(sheet.items[0]).toMatchObject({ exerciseId: s.exercises[0].bankId, outcome: 'correct' });
      const first = sittings.makeSubject(rng(9), 1, [], keyOf);
      const weak = sittings.weakKinds(first, {});
      expect(weak).toContain(`ex:${first.exercises[0].bankId}`);
      for (let seed = 1; seed <= 10; seed += 1)
        expect(sittings.makeSubject(rng(seed), 1, weak, keyOf).exercises[0].bankId).not.toBe(first.exercises[0].bankId);
    });
  });
}
