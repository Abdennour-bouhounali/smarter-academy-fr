// The yard of `probabilite-une-epreuve` (« Le samedi des jeux »): the written answers, the exam sheet « Le défi de la
// maison des jeunes », the warm-up, the quick questions. Every number expected is computed here again by hand, every
// first try is evidence the server can check, every sentence is in French typography, never « faux ».
import { describe, expect, it } from 'vitest';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BREVET, DE, DEFI, PONT, QUIZ, SAC, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { OPENING, STORY } from './story';
import { lesson } from '.';

const KEYS = ['issues', 'compter', 'contraire'];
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

describe('the yard of « Le samedi des jeux »', () => {
  it('is the lesson’s yard, its world named, its steps the three tables', () => {
    expect(lesson.yard).toBe(YARD);
    expect(YARD.world).toBe('Le samedi des jeux');
    expect(YARD.steps.filter((s) => /^k\d$/.test(s.id)).map((s) => [s.name, s.key.id])).toEqual([
      ['L’atelier des dés', 'issues'],
      ['La table des mots', 'compter'],
      ['La salle des aventuriers', 'contraire'],
    ]);
  });

  it('its experiments are the story’s: the die 3 + 2 + 1, the bag MEDIATHEQUE, the bridge, the challenge', () => {
    expect(DE).toEqual(STORY.places[0].set.die321);
    expect(SAC).toBe(STORY.places[1].set.word1);
    expect([PONT.faces, PONT.need]).toEqual([STORY.places[2].set.bridge.n, STORY.places[2].set.bridge.need]);
    expect(DEFI).toEqual(OPENING);
  });

  it('the written answers: every number expected is computed from its experiment', () => {
    // a die: six faces, the multiples of 3 are 3 and 6
    const mult = Array.from({ length: W1.faces }, (_, i) => i + 1).filter((v) => v % W1.multiple === 0);
    expect([W1.faces, mult]).toEqual([6, [3, 6]]);
    expect(holds(WRITTEN.issues.evidence, [6, 2])).toBe(true);
    expect(holds(WRITTEN.issues.evidence, [6, 3])).toBe(false);
    // an urn: 5 + 4 + 3 = 12 balls, 4 green
    expect(W2.balls[0] + W2.balls[1] + W2.balls[2]).toBe(12);
    expect(W2.balls[W2.pick]).toBe(4);
    expect(holds(WRITTEN.compter.evidence, [4, 12])).toBe(true);
    expect(holds(WRITTEN.compter.evidence, [4, 8])).toBe(false); // the other balls as the denominator
    // a class of 25, 7 by bike: 18 do not
    expect(W3.total - W3.bike).toBe(18);
    expect(holds(WRITTEN.contraire.evidence, [18, 25])).toBe(true);
    expect(holds(WRITTEN.contraire.evidence, [7, 25])).toBe(false);
    expect(holes(WRITTEN.issues.template)).toEqual([6, 2]);
    expect(holes(WRITTEN.compter.template)).toEqual([4, 12]);
    expect(holes(WRITTEN.contraire.template)).toEqual([18, 25]);
    expect(Object.values(WRITTEN).map((w) => w.evidence([0, 0]).key)).toEqual(KEYS);
  });

  it('the challenge: 12 faces and 32 tiles; 11 vowels of 32; Ewen wins with 8 of 12 — the opening’s numbers', () => {
    expect(BREVET.title).toBe('Le défi de la maison des jeunes');
    const lose = DEFI.atLeast - 1;
    const win = Array.from({ length: DEFI.faces }, (_, i) => i + 1).filter((v) => v >= DEFI.atLeast).length;
    expect([lose, win]).toEqual([4, 8]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [12, 32],
      [11, 32],
      [8, 12],
    ]);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [12, 32])).toBe(true);
    expect(holds(p1.evidence, [26, 32])).toBe(false); // the letters, not the tiles
    expect(holds(p2.evidence, [11, 32])).toBe(true);
    expect(holds(p2.evidence, [11, 21])).toBe(false); // the other tiles as the denominator
    expect(holds(p3.evidence, [8, 12])).toBe(true);
    expect(holds(p3.evidence, [4, 12])).toBe(false); // the event itself
    expect(holds(p3.evidence, [8, 8])).toBe(false);
    expect(p3.ok).toContain('\\dfrac{2}{3}');
  });

  it('the warm-up: six questions, every skill with its name and its reminder', () => {
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['issue', 'part', 'reste']);
    for (const s of Object.values(SKILLS)) {
      expect(s.name.length).toBeGreaterThan(5);
      expect(s.recall.length).toBeGreaterThan(20);
      for (const m of s.more) expect(m.o[m.a]).toBeTruthy();
    }
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { issues: 0, equi: 0, proba: 0, union: 0, contraire: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const frac = (a, n) => `$\\dfrac{${a}}{${n}}$`;
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'issues' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          issues: () => `$${w.counts.length}$`,
          equi: () =>
            w.parts[0] === w.parts[1] && w.parts[1] === w.parts[2] ? 'sont équiprobables' : 'ne sont pas équiprobables',
          proba: () => frac(w.a, w.n),
          union: () => frac(w.balls[0] + w.balls[1], w.balls[0] + w.balls[1] + w.balls[2]),
          contraire: () => frac(w.n - w.a, w.n),
        }[type]();
        expect(right, w.q).toBe(expected);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        if (type === 'equi') expect(w.q).toMatch(/lapins.*tortues.*renards/);
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the yard is French: its spaces, never « faux », no money, no bet', () => {
    const all = [...stringsIn(YARD), ...stringsIn(WRITTEN), ...stringsIn(BREVET)];
    expect(all.length).toBeGreaterThan(40);
    for (const s of all) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
      expect(s, s).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|tombola|loterie/i);
    }
  });
});
