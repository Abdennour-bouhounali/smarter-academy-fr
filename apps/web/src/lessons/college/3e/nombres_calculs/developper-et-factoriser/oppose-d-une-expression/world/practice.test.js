// « Espace d’entraînement » of oppose-d-une-expression (`world/practice.js`): its practice ladder (« Espace jeu ») and its
// exam sittings served from the REAL bank (« Espace brevet »). Every right answer is checked against the question
// RE-COMPUTED HERE from the words of the question (an independent reader of « −3(x + 5) »), never against the lesson's own
// formatter; every wrong answer is a different expression, its reason a clean French sentence that does not give the answer.
import { describe, it, expect } from 'vitest';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { coeffs, describeUnitSitting } from '../../test/bankSittingSuite';
import { lesson } from './index';
import {
  GENERATORS,
  LEVELS,
  LEVEL_NAMES,
  PRACTICE_MAP,
  PRACTICE_NODES,
  SUMMARY_NODE,
  isRight,
  ladder,
  makeJourney,
  sittings,
} from './practice';

const ID = 'oppose-d-une-expression';
/** French typography of a sentence — every rule, the no-break spaces before « : » and « ? » included (fixed 2026-12-03). */
const typo = (s) => typographyErrors(s);

/** The question « [H ±] f(I) » re-computed: H + sign × f × I, with f « » (1), « − » (−1) or « −k ». */
function valueOfQuestion(q) {
  const m = /^(?:(.+?) ([+−]) )?(−?\d*)\((.+)\)$/.exec(q);
  if (!m) throw new Error(`unreadable question « ${q} »`);
  const head = m[1] ? coeffs(m[1]) : [0, 0, 0];
  const sign = m[2] === '−' ? -1 : 1;
  const f = m[3] === '' ? 1 : m[3] === '−' ? -1 : Number(m[3].replace('−', '-'));
  return coeffs(m[4]).map((v, i) => head[i] + sign * f * v);
}

const waves = function* (runs = 40) {
  for (const [i, node] of PRACTICE_NODES.entries())
    for (const [l] of node.levels.entries())
      for (let seed = 1; seed <= runs; seed += 1)
        for (const w of ladder.makeRun(rng(seed * 31 + i * 7 + l), i, l)) yield { w, i, l };
};

describe(`${ID} — the practice ladder (« Espace jeu »)`, () => {
  it('its nodes are the lesson’s three keys in the order of the yard, then the summary; every level is named', () => {
    expect(PRACTICE_NODES.map((n) => n.id)).toEqual([...lesson.keys, SUMMARY]);
    expect(PRACTICE_NODES.map((n) => n.levels.length)).toEqual([2, 2, 2, 2]);
    for (const n of PRACTICE_NODES) expect(LEVEL_NAMES[n.id], n.id).toHaveLength(n.levels.length);
    // every kind of a level's mix is a generator, and every wave carries the key its node practises (or a key of the lesson)
    for (const n of PRACTICE_NODES)
      for (const l of n.levels)
        for (const [kind, p] of l.mix) {
          expect(GENERATORS[kind], kind).toBeTypeOf('function');
          expect(lesson.keys).toContain(p.key);
        }
  });

  it('every wave is fair: three different expressions, exactly one right, the right one equal to the question', () => {
    const kinds = new Set();
    for (const { w } of waves()) {
      kinds.add(w.type);
      expect(w.gates).toEqual([0, 1, 2]);
      expect(
        w.gates.filter((n) => isRight(w, n)),
        JSON.stringify(w),
      ).toHaveLength(1);
      expect(new Set(w.o).size).toBe(3);
      const want = valueOfQuestion(w.q);
      expect(coeffs(w.o[w.good]), `${w.q} → ${w.o[w.good]}`).toEqual(want);
      // a wrong pallet is a DIFFERENT expression: no other value of the question
      for (const g of w.gates.filter((n) => n !== w.good))
        expect(coeffs(w.o[g]), `${w.q} ← ${w.o[g]}`).not.toEqual(want);
      expect(lesson.keys).toContain(w.key);
    }
    expect([...kinds].sort()).toEqual(['facteur', 'oppose', 'parenthese', 'plus']);
  });

  it('the reasons: none for the right pallet, one clean sentence for each wrong one, never the right expression', () => {
    for (const { w } of waves(15)) {
      expect(w.why[w.good]).toBeNull();
      for (const g of w.gates.filter((n) => n !== w.good)) {
        const why = w.why[g];
        expect(why, `${w.q} ← ${w.o[g]}`).toBeTruthy();
        expect(typo(why), why).toEqual([]);
        expect(why).not.toMatch(/\bfaux\b/i);
        expect(why).not.toContain(w.o[w.good]);
      }
    }
  });

  it('the questions themselves, kind by kind (numbers drawn from the generators’ ranges)', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const o = ladder.waveOf(rng(seed), 'oppose', { key: 'oppose' });
      expect(o.q).toMatch(/^−\(\dx [+−] \d\)$/);
      const p = ladder.waveOf(rng(seed), 'parenthese', { key: 'parenthese' });
      expect(p.q).toMatch(/^\d+x − \(\dx [+−] \d\)$/);
      // c > a: the x term of the answer is never zero
      expect(valueOfQuestion(p.q)[1]).toBeGreaterThan(0);
      const f = ladder.waveOf(rng(seed), 'facteur', { key: 'facteur-negatif' });
      expect(f.q).toMatch(/^−\d\(x [+−] \d\)$/);
      expect(valueOfQuestion(f.q)[1]).toBeLessThan(0);
    }
  });

  it('a run never asks the same numbers twice in a row', () => {
    for (const [i, node] of PRACTICE_NODES.entries())
      for (const [l] of node.levels.entries())
        for (let seed = 1; seed <= 30; seed += 1) {
          const run = ladder.makeRun(rng(seed), i, l);
          for (let k = 1; k < run.length; k += 1)
            expect(
              run[k].type === run[k - 1].type && run[k].a === run[k - 1].a && run[k].b === run[k - 1].b,
              `${run[k - 1].q} / ${run[k].q}`,
            ).toBe(false);
        }
  });

  it('the hub, shown before any key: its names tell no rule; its map holds every node', () => {
    const rule = /signe|oppos|chang|parenth|distribu|facteur/i;
    for (const n of Object.values(LEVEL_NAMES).flat()) {
      expect(n, n).not.toMatch(rule);
      expect(typo(n), n).toEqual([]);
    }
    for (const [, , label] of PRACTICE_MAP.edges) if (label) expect(label).not.toMatch(rule);
    expect(Object.keys(PRACTICE_MAP.positions).sort()).toEqual(['root', ...lesson.keys, SUMMARY].sort());
    for (const s of [SUMMARY_NODE.title, SUMMARY_NODE.text]) expect(typo(s), s).toEqual([]);
  });

  it('the summary node opens once the first level of every key is passed', () => {
    const summary = PRACTICE_NODES.findIndex((n) => n.id === SUMMARY);
    expect(ladder.nodeOpen(summary, [], {})).toBe(false);
    const firsts = Object.fromEntries(lesson.keys.map((k, i) => [ladder.levelId(i, 0), { stars: 1, best: 0 }]));
    expect(ladder.nodeOpen(summary, [], firsts)).toBe(true);
  });
});

describe(`${ID} — the road (journey)`, () => {
  it('its exam levels are the bank’s five, with the owner’s numbers 4, 4, 4, 3, 3; a sitting passed promotes', () => {
    expect(LEVELS.map((l) => l.n)).toEqual([1, 2, 3, 4, 5]);
    expect(LEVELS.map((l) => l.sheets)).toEqual([4, 4, 4, 3, 3]);
    const journey = makeJourney(9);
    const pass = journey.applySitting({ best: {}, fails: {}, weak: {}, sittings: 0 }, 1, 10, 10);
    expect(pass.result).toMatchObject({ passed: true, promoted: true, nextLevel: 2 });
    const fail = journey.applySitting({ best: {}, fails: {}, weak: {}, sittings: 0 }, 1, 2, 10);
    expect(fail.result).toMatchObject({ passed: false, nextLevel: null, fails: 1 });
  });
  it('the world content the pack loads carries the training space', () => {
    expect(lesson.ladder).toBe(ladder);
    expect(lesson.sittings).toBe(sittings);
    expect(lesson.practiceMap).toBe(PRACTICE_MAP);
    expect(lesson.text.levels).toBe(LEVEL_NAMES);
  });
});

describeUnitSitting({ id: ID, lesson, sittings, levels: LEVELS });
