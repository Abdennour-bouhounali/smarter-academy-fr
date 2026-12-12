// The YARD of lesson `frequence-et-probabilite` (what the platform reads beside its game): the warm-up questions, the
// written answers, the brevet challenge, the lesson windows' examples and the training space's quick questions
// (`waves.js`). Every number is computed here again by hand; every sentence is in French typography, never « faux ».
// These tests were the old road's (the school fair of « Le monde réglable », `places.test.js`, deleted on 2026-12-12
// with the road): what they checked of the yard and of the waves is kept whole.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, CLUB, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const KEYS = ['simuler', 'stabiliser', 'juger'];
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the yard of « frequence-et-probabilite »', () => {
  it('its steps: the warm-up, three keys, the carnet, the brevet, the fiche; the fablab’s names', () => {
    expect(YARD.steps.map((s) => s.id)).toEqual(['warm', 'k1', 'k2', 'k3', 'carnet', 'brevet', 'fiche']);
    expect(YARD.steps.filter((s) => s.key).map((s) => s.key.id)).toEqual(KEYS);
    expect(YARD.world).toBe('Le fablab du collège');
    expect(YARD.steps.slice(1, 4).map((s) => s.name)).toEqual([
      'Le poste du tableur',
      'Le sac des jetons d’or',
      'Le contrôle des dés',
    ]);
    expect(lesson.yard).toBe(YARD);
  });

  it('no money, no bet, no tree', () => {
    const said = [...stringsIn(YARD), ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(' ');
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|gagn|\blot\b|tombola|loterie/i);
    expect(said).not.toMatch(/\barbres?\b|branche/i);
  });

  it('the warm-up: six questions, three skills', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['frequence', 'compter', 'partager']);
    for (const q of QUIZ) {
      expect(q.o).toHaveLength(3);
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(q.a, q.q).toBe(0);
    }
  });

  it('the lesson windows’ examples say the place’s own numbers', () => {
    const ex = (id) => YARD.steps.find((s) => s.id === id).lesson.example;
    expect(ex('k1')).toContain('entre $1$ et $10$');
    // the gold bag: 7 of 10 by hand, 70 %; 3 594 of 10 000 by the spreadsheet, 35,94 %; 9 of 25, 36 %
    expect([(100 * 7) / 10, (100 * 3594) / 10000, (100 * 9) / 25]).toEqual([70, 35.94, 36]);
    expect(ex('k2')).toContain('$7$ jetons dorés sur $10$ tirages, soit $70\\,\\%$');
    expect(ex('k2')).toContain('$3\\,594$ sur $10\\,000$, soit $35{,}94\\,\\%$');
    expect(ex('k2')).toContain('\\dfrac{9}{25} = 36\\,\\%');
    expect(ex('k3')).toContain('$600 \\div 6 = 100$');
    for (const id of ['k1', 'k2', 'k3']) expect(typographyErrors(ex(id)), ex(id)).toEqual([]);
  });

  it('the carnet and the brevet: every number expected is computed from its experiment', () => {
    // a wheel of eight parts, three of them green
    expect([W1.parts, W1.green]).toEqual([8, 3]);
    expect(holds(WRITTEN.simuler.evidence, [8, 3])).toBe(true);
    expect(holds(WRITTEN.simuler.evidence, [8, 5])).toBe(false);
    // 64 red out of 200 draws: 32 %; 7 red tokens out of 20: 35 %
    expect([(100 * W2.hits) / W2.draws, (100 * W2.red) / W2.tokens]).toEqual([32, 35]);
    expect(holds(WRITTEN.stabiliser.evidence, [32, 35])).toBe(true);
    expect(holds(WRITTEN.stabiliser.evidence, [64, 35])).toBe(false); // the count taken for the frequency
    expect(holds(WRITTEN.stabiliser.evidence, [32, 32])).toBe(false); // the observed frequency taken for the level
    // 600 throws of a die: 100 per face; a 6 that comes 180 times: 30 %
    expect([W3.throws / W3.faces, (100 * W3.six) / W3.throws]).toEqual([100, 30]);
    expect(holds(WRITTEN.juger.evidence, [100, 30])).toBe(true);
    expect(holds(WRITTEN.juger.evidence, [100, 18])).toBe(false);
    // the club's wheel: 5 parts, 2 red; 820 out of 2000: 41 %, near 40 %; 500 spins: 200 expected, 290 seen: 58 %
    expect([(100 * CLUB.shown) / CLUB.draws, (100 * CLUB.red) / CLUB.parts]).toEqual([41, 40]);
    expect([(CLUB.spins * CLUB.red) / CLUB.parts, (100 * CLUB.seen) / CLUB.spins]).toEqual([200, 58]);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [5, 2])).toBe(true);
    expect(holds(p1.evidence, [5, 3])).toBe(false);
    expect(holds(p2.evidence, [41, 40])).toBe(true);
    expect(holds(p2.evidence, [82, 40])).toBe(false);
    expect(holds(p3.evidence, [200, 58])).toBe(true);
    expect(holds(p3.evidence, [100, 58])).toBe(false); // the spins shared between the five parts
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.simuler.template)).toEqual([8, 3]);
    expect(holes(WRITTEN.stabiliser.template)).toEqual([32, 35]);
    expect(holes(WRITTEN.juger.template)).toEqual([100, 30]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [5, 2],
      [41, 40],
      [200, 58],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { bornes: 0, code: 0, frequence: 0, stable: 0, attendu: 0, ecart: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'simuler' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          bornes: () => `$${w.n}$`,
          code: () => `$${w.k}$`,
          frequence: () => `$${(100 * w.hits) / w.total}\\,\\%$`,
          stable: () => `$${(100 * w.k) / w.n}\\,\\%$`,
          attendu: () => `$${w.total / w.faces}$ fois`,
          ecart: () => `$${w.far}$ fois`,
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'frequence') expect(Number.isInteger((100 * w.hits) / w.total), w.q).toBe(true);
        if (type === 'ecart') expect(w.far / w.each, w.q).toBeGreaterThanOrEqual(1.6);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the yard is French: its spaces, never « faux »', () => {
    for (const s of [...stringsIn(YARD), ...stringsIn(WRITTEN), ...stringsIn(BREVET), ...stringsIn(QUIZ)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
