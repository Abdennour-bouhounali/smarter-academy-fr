// « Espace d’entraînement » of difference-de-deux-carres (`world/practice.js`): its practice ladder (« Espace jeu ») and
// its exam sittings served from the REAL bank (« Espace brevet »). Every right answer is checked against the question
// EVALUATED HERE (`valueOf`: « (2x + 3)(2x − 3) », « (6x)² − 11² » read as numbers at seven values of x), never against the
// lesson's own formatter; every wrong answer is a different expression, its reason a clean sentence that does not give it.
import { describe, it, expect } from 'vitest';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { describeUnitSitting, sameExpr } from '../../test/bankSittingSuite';
import { lesson } from './index';
import { YARD } from './yard';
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

const ID = 'difference-de-deux-carres';

const waves = function* (runs = 40) {
  for (const [i, node] of PRACTICE_NODES.entries())
    for (const [l] of node.levels.entries())
      for (let seed = 1; seed <= runs; seed += 1)
        for (const w of ladder.makeRun(rng(seed * 31 + i * 7 + l), i, l)) yield { w, i, l };
};
const right = (w) => w.o[w.good];
const wrongs = (w) => w.gates.filter((n) => n !== w.good);

describe(`${ID} — the practice ladder (« Espace jeu »)`, () => {
  it('its nodes are the lesson’s three keys in the order of the yard, then the summary; every level is named', () => {
    expect(PRACTICE_NODES.map((n) => n.id)).toEqual([...lesson.keys, SUMMARY]);
    expect(PRACTICE_NODES.map((n) => n.levels.length)).toEqual([2, 2, 2, 2]);
    for (const n of PRACTICE_NODES) expect(LEVEL_NAMES[n.id], n.id).toHaveLength(n.levels.length);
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
      expect(sameExpr(right(w), w.q), `${w.q} → ${right(w)}`).toBe(true);
      for (const g of wrongs(w)) expect(sameExpr(w.o[g], w.q), `${w.q} ← ${w.o[g]}`).toBe(false);
      expect(lesson.keys).toContain(w.key);
    }
    expect([...kinds].sort()).toEqual(
      ['carre', 'carreMoins', 'factoriser', 'factoriserK', 'nommer', 'produit', 'produitK'].sort(),
    );
  });

  it('each kind asks what its key taught, in the shape the yard writes it', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      const p = ladder.waveOf(rng(seed), 'produit', { key: 'somme-difference' });
      expect(p.q).toMatch(/^\(x \+ (\d)\)\(x − \1\)$/);
      const pk = ladder.waveOf(rng(seed), 'produitK', { key: 'somme-difference' });
      expect(pk.q).toMatch(/^\(([23])x \+ (\d)\)\(\1x − \2\)$/);
      // naming a and b: the answer is « (kx)² − n² », k and n the square roots of the question's numbers
      const n = ladder.waveOf(rng(seed), 'nommer', { key: 'factoriser' });
      const [, k2, n2] = /^(\d+)x² − (\d+)$/.exec(n.q);
      const [, k, m] = /^\((\d+)x\)² − (\d+)²$/.exec(right(n));
      expect([Number(k) ** 2, Number(m) ** 2]).toEqual([Number(k2), Number(n2)]);
      // factorising: a PRODUCT of a sum and a difference, never a square
      for (const kind of ['factoriser', 'factoriserK']) {
        const f = ladder.waveOf(rng(seed), kind, { key: 'factoriser' });
        expect(right(f)).toMatch(/^\((\d*)x \+ (\d)\)\(\1x − \2\)$/);
      }
      const c = ladder.waveOf(rng(seed), 'carre', { key: 'carres' });
      expect(c.q).toMatch(/^\(x \+ \d\)²$/);
      const cm = ladder.waveOf(rng(seed), 'carre', { key: 'carres', minus: true });
      expect(cm.q).toMatch(/^\(x − \d\)²$/);
    }
  });

  it('the reasons: none for the right pallet, one clean sentence for each wrong one, never the right answer', () => {
    for (const { w } of waves(15)) {
      expect(w.why[w.good]).toBeNull();
      for (const g of wrongs(w)) {
        const why = w.why[g];
        expect(why, `${w.q} ← ${w.o[g]}`).toBeTruthy();
        expect(typographyErrors(why), why).toEqual([]);
        expect(why).not.toMatch(/\bfaux\b/i);
        expect(why).not.toContain(right(w));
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
    const rule = /carr|différence|somme|produit|factor|identit|développ|²/i;
    for (const n of Object.values(LEVEL_NAMES).flat()) {
      expect(n, n).not.toMatch(rule);
      expect(typographyErrors(n), n).toEqual([]);
    }
    for (const [, , label] of PRACTICE_MAP.edges) if (label) expect(label).not.toMatch(rule);
    expect(Object.keys(PRACTICE_MAP.positions).sort()).toEqual(['root', ...lesson.keys, SUMMARY].sort());
    for (const s of [SUMMARY_NODE.title, SUMMARY_NODE.text]) expect(typographyErrors(s), s).toEqual([]);
  });

  it('the summary node opens once the first level of every key is passed', () => {
    const summary = PRACTICE_NODES.findIndex((n) => n.id === SUMMARY);
    expect(ladder.nodeOpen(summary, [], {})).toBe(false);
    const firsts = Object.fromEntries(lesson.keys.map((k, i) => [ladder.levelId(i, 0), { stars: 1, best: 0 }]));
    expect(ladder.nodeOpen(summary, [], firsts)).toBe(true);
  });
});

describe(`${ID} — the road (journey) and the world content the pack loads`, () => {
  it('its exam levels are the bank’s five, with the unit’s numbers 4, 4, 4, 3, 3; a sitting passed promotes', () => {
    expect(LEVELS.map((l) => l.n)).toEqual([1, 2, 3, 4, 5]);
    expect(LEVELS.map((l) => l.sheets)).toEqual([4, 4, 4, 3, 3]);
    const journey = makeJourney(YARD.steps.length);
    const pass = journey.applySitting({ best: {}, fails: {}, weak: {}, sittings: 0 }, 1, 10, 10);
    expect(pass.result).toMatchObject({ passed: true, promoted: true, nextLevel: 2 });
    const fail = journey.applySitting({ best: {}, fails: {}, weak: {}, sittings: 0 }, 1, 2, 10);
    expect(fail.result).toMatchObject({ passed: false, nextLevel: null, fails: 1 });
  });
  it('carries the training space beside what the yard gave (keys, rules, knowledge kept)', () => {
    expect(lesson.ladder).toBe(ladder);
    expect(lesson.sittings).toBe(sittings);
    expect(lesson.practiceMap).toBe(PRACTICE_MAP);
    expect(lesson.text.levels).toBe(LEVEL_NAMES);
    expect(lesson.text.summary).toBe(SUMMARY_NODE);
    expect(lesson.text.title).toBe('Factoriser une différence de deux carrés');
    expect(lesson.keys).toEqual(['somme-difference', 'factoriser', 'carres']);
    expect(Object.keys(lesson.rules).sort()).toEqual([...lesson.keys].sort());
    expect(lesson.knowledge).toBeTruthy();
    expect(lesson.cards).toBeTruthy();
  });
});

describeUnitSitting({ id: ID, lesson, sittings, levels: LEVELS });
