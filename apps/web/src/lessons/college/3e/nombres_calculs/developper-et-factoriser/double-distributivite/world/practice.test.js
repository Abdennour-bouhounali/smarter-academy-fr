// « Espace d’entraînement » of double-distributivite (`world/practice.js`): its practice ladder (« Espace jeu ») and its
// exam sittings served from the REAL bank (« Espace brevet »). Every right answer is checked against the question
// RE-COMPUTED HERE from its words (« (x − 3)(x + 5) » multiplied out here, « … pour x = 2 » evaluated here), never against
// the lesson's own formatter; every wrong answer is a different value, its reason a clean sentence that does not give it.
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
  NOTES,
  PRACTICE_MAP,
  PRACTICE_NODES,
  SUMMARY_NODE,
  isRight,
  ladder,
  makeJourney,
  sittings,
} from './practice';

const ID = 'double-distributivite';
/** French typography of a sentence — every rule, the no-break spaces before « : » and « ? » included (fixed 2026-12-03). */
const typo = (s) => typographyErrors(s);

/** [c2, c1, c0] × [d2, d1, d0], both of degree ≤ 1. */
const times = (p, q) => [p[1] * q[1], p[1] * q[2] + p[2] * q[1], p[2] * q[2]];
const numberOf = (s) => Number(String(s).replace('−', '-'));
/** The question re-computed: a polynomial [c2, c1, c0], or a number for « … pour x = v ». */
function valueOfQuestion(q) {
  let m = /^\((.+)\)\((.+)\) pour x = (\d+)$/.exec(q);
  if (m) {
    const v = Number(m[3]);
    const at = (p) => p[0] * v * v + p[1] * v + p[2];
    return at(coeffs(m[1])) * at(coeffs(m[2]));
  }
  m = /^\((.+)\)\((.+)\)$/.exec(q);
  if (m) return times(coeffs(m[1]), coeffs(m[2]));
  m = /^(\d+)\((.+)\)$/.exec(q);
  if (m) return coeffs(m[2]).map((c) => Number(m[1]) * c);
  throw new Error(`unreadable question « ${q} »`);
}
const valueOfAnswer = (w, t) => (w.type === 'controle' ? numberOf(t) : coeffs(t));

const waves = function* (runs = 40) {
  for (const [i, node] of PRACTICE_NODES.entries())
    for (const [l] of node.levels.entries())
      for (let seed = 1; seed <= runs; seed += 1)
        for (const w of ladder.makeRun(rng(seed * 31 + i * 7 + l), i, l)) yield { w, i, l };
};

describe(`${ID} — the practice ladder (« Espace jeu »)`, () => {
  it('its nodes are the lesson’s four keys in the order of the yard, then the summary; every level is named', () => {
    expect(PRACTICE_NODES.map((n) => n.id)).toEqual([...lesson.keys, SUMMARY]);
    expect(PRACTICE_NODES.map((n) => n.levels.length)).toEqual([2, 1, 2, 1, 2]);
    for (const n of PRACTICE_NODES) expect(LEVEL_NAMES[n.id], n.id).toHaveLength(n.levels.length);
    for (const n of PRACTICE_NODES)
      for (const l of n.levels)
        for (const [kind, p] of l.mix) {
          expect(GENERATORS[kind], kind).toBeTypeOf('function');
          expect(lesson.keys).toContain(p.key);
        }
  });

  it('every wave is fair: three different answers, exactly one right, the right one equal to the question', () => {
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
      expect(valueOfAnswer(w, w.o[w.good]), `${w.q} → ${w.o[w.good]}`).toEqual(want);
      for (const g of w.gates.filter((n) => n !== w.good))
        expect(valueOfAnswer(w, w.o[g]), `${w.q} ← ${w.o[g]}`).not.toEqual(want);
      expect(lesson.keys).toContain(w.key);
    }
    expect([...kinds].sort()).toEqual(['controle', 'preuve', 'produits', 'signes']);
  });

  it('the kinds ask what their key is about', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const p = ladder.waveOf(rng(seed), 'produits', { key: 'quatre-produits' });
      expect(p.q).toMatch(/^\(x \+ \d\)\(x \+ \d\)$/);
      const s = ladder.waveOf(rng(seed), 'signes', { key: 'signes' });
      // at least one of the two numbers is negative: the signs are the point
      expect(s.q).toMatch(/−/);
      const d = ladder.waveOf(rng(seed), 'preuve', { key: 'preuve' });
      expect(d.q).toMatch(/^[2-7]\(x \+ [2-7]\)$/);
      const c = ladder.waveOf(rng(seed), 'controle', { key: 'controle' });
      expect(c.q).toMatch(/^\(x [+−] \d\)\(x [+−] \d\) pour x = [1-4]$/);
      // the slip « forgot the two middle products » is one of its pallets: x² + ab at that x
      const m = /^\(x ([+−]) (\d)\)\(x ([+−]) (\d)\) pour x = (\d)$/.exec(c.q);
      const a = (m[1] === '−' ? -1 : 1) * Number(m[2]);
      const b = (m[3] === '−' ? -1 : 1) * Number(m[4]);
      const v = Number(m[5]);
      if (v * v + a * b !== (v + a) * (v + b)) expect(c.o.map(numberOf)).toContain(v * v + a * b);
    }
  });

  it('the reasons: none for the right pallet, one clean sentence for each wrong one, never the right answer', () => {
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
    const rule = /produit|distribu|signe|chaque|terme|développ/i;
    for (const n of Object.values(LEVEL_NAMES).flat()) {
      expect(n, n).not.toMatch(rule);
      expect(typo(n), n).toEqual([]);
    }
    for (const [, , label] of PRACTICE_MAP.edges) if (label) expect(label).not.toMatch(rule);
    expect(Object.keys(PRACTICE_MAP.positions).sort()).toEqual(['root', ...lesson.keys, SUMMARY].sort());
    for (const s of [SUMMARY_NODE.title, SUMMARY_NODE.text]) expect(typo(s), s).toEqual([]);
  });

  it('the rule tablets: one note per key, the same keys as the lesson, written in clean French', () => {
    expect(Object.keys(NOTES).sort()).toEqual([...lesson.keys].sort());
    for (const k of lesson.keys) {
      expect(lesson.rules[k].notes).toEqual([NOTES[k]]);
      expect(typo(NOTES[k]), NOTES[k]).toEqual([]);
    }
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
