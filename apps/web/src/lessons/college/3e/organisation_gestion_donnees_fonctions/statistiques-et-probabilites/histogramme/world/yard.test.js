// The YARD of lesson `histogramme` (what the platform reads beside its game): the warm-up questions, the written
// answers, the brevet challenge, and the training space's quick questions (`waves.js`). Every number is computed here
// again by hand; every sentence is in French typography, never « faux ». These tests were the old road's (the school
// fair of « Le monde réglable », deleted on 2026-12-11): what they check of the yard and of the waves is kept whole.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, CROSS, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const KEYS = ['classes', 'tracer', 'groupe'];
// —— an histogram, by hand (values in tenths of the unit) ——
const total = (s) => {
  let t = 0;
  for (const v of s) t += v;
  return t;
};
const bandOf = (A, v) => {
  let k = 0;
  while (v >= 10 * (A.start + (k + 1) * A.step)) k += 1;
  return k;
};
const heights = (A, values) => {
  const c = Array.from({ length: A.count }, () => 0);
  for (const v of values) c[bandOf(A, v)] += 1;
  return c;
};
const part = (counts, lo, hi) => total(counts.filter((_, k) => k >= lo && k <= hi));
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard of « histogramme »', () => {
  it('the lesson plays in its flat world, with this yard and its three keys', () => {
    expect(lesson.story.places.map((p) => p.key)).toEqual(KEYS);
    expect(YARD.steps.filter((s) => /^k\d$/.test(s.id)).map((s) => s.key.id)).toEqual(KEYS);
    expect(YARD.steps.find((s) => s.id === 'brevet').rounds.length).toBeGreaterThan(0);
  });

  it('the warm-up: the yard’s questions, every skill with its name and its reminder', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['encadrer', 'effectif', 'frequence']);
    // its lessons of 5e and 4e are not built yet: no link
    for (const s of Object.values(SKILLS)) expect(s.lesson).toBeUndefined();
  });

  it('no money, no bet in what he writes', () => {
    const said = [...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(' ');
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b/i);
  });

  it('the carnet and the brevet: every number expected is computed from its histogram', () => {
    expect([total(W1.counts), Math.max(...W1.counts)]).toEqual([25, 9]);
    expect(holds(WRITTEN.classes.evidence, [25, 9, 10])).toBe(true);
    expect(holds(WRITTEN.classes.evidence, [25, 9, 20])).toBe(false); // the right bound of the class
    expect(heights(W2.axis, W2.values)).toEqual([2, 3, 5]);
    expect(holds(WRITTEN.tracer.evidence, [2, 3, 5])).toBe(true);
    expect(holds(WRITTEN.tracer.evidence, [3, 4, 3])).toBe(false); // 10 and 20 put in the class on their left
    expect([part(W3.counts, W3.lo, W3.hi), total(W3.counts)]).toEqual([12, 25]);
    expect(holds(WRITTEN.groupe.evidence, [12, 48])).toBe(true);
    expect(holds(WRITTEN.groupe.evidence, [3, 12])).toBe(false); // the class that opens at 8 forgotten
    // the cross: forty runners; three late ones, one on a bound; less than 14 min
    expect(total(CROSS.counts)).toBe(40);
    expect(heights(CROSS.axis, CROSS.late)).toEqual([0, 1, 0, 2, 0]);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [14, 40])).toBe(true);
    expect(holds(p1.evidence, [14, 5])).toBe(false); // the number of bars
    expect(holds(p2.evidence, [11, 10])).toBe(true);
    expect(holds(p2.evidence, [11, 9])).toBe(false); // 16 min put in the class on its left
    expect(holds(p3.evidence, [14, 35])).toBe(true);
    expect(holds(p3.evidence, [14, 14])).toBe(false);
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.classes.template)).toEqual([25, 9, 10]);
    expect(holes(WRITTEN.tracer.template)).toEqual([2, 3, 5]);
    expect(holes(WRITTEN.groupe.template)).toEqual([12, 48]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [14, 40],
      [11, 10],
      [14, 35],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { classe: 0, total: 0, compter: 0, groupe: 0, frequence: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'classes' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const left = type === 'classe' ? Math.floor(w.v / w.step) * w.step : 0;
        const cut = type === 'groupe' ? w.cut / 10 : 0;
        const expected = {
          classe: () => `$[${left}\\,;${left + w.step}[$`,
          total: () => `$${total(w.counts)}$`,
          compter: () => `$${w.values.filter((v) => v >= 10 && v < 20).length}$`,
          groupe: () => `$${w.least ? part(w.counts, cut, 3) : part(w.counts, 0, cut - 1)}$`,
          frequence: () => `$${(100 * w.have) / w.total}\\,\\%$`,
        }[type]();
        expect(right, w.q).toBe(expected);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        if (type === 'compter') expect(w.values).toEqual(expect.arrayContaining([10, 20]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence he writes on is French: its spaces, never « faux »', () => {
    const all = [...stringsIn(WRITTEN), ...stringsIn(BREVET)];
    expect(all.length).toBeGreaterThan(10);
    for (const s of all) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
