// « Espace d’entraînement » of prouver-avec-le-calcul-litteral (`world/practice.js`): its practice ladder (« Espace jeu »)
// and its exam sittings served from the REAL bank (« Espace brevet »). Every answer is judged HERE, independently of the
// lesson: a programme in words is run step by step from its words, an expression is evaluated (`valueOf`), a claim is
// re-tested with its own inequality, a parity is checked for every n from −20 to 20; every reason's computed case
// (« Avec 5, le programme donne 16 ; ton expression donne 13. ») is recomputed.
import { describe, it, expect } from 'vitest';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { describeUnitSitting, sameExpr, valueOf } from '../../test/bankSittingSuite';
import { lesson } from './index';
import { YARD } from './yard';
import {
  CLAIMS,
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

const ID = 'prouver-avec-le-calcul-litteral';
const number = (s) => Number(String(s).replace('−', '-').replace(',', '.'));

/** « Choisir x, ajouter 4, puis multiplier par 3. » run on v, step by step, from its words. */
function runProgramme(q, v) {
  const words = /^Choisir x, (.+)\.$/.exec(q)[1].split(', ');
  return words.reduce((r, step) => {
    const s = step.replace(/^puis /, '');
    let m;
    if ((m = /^ajouter (\d+)$/.exec(s))) return r + Number(m[1]);
    if ((m = /^soustraire (\d+)$/.exec(s))) return r - Number(m[1]);
    if ((m = /^multiplier par (\d+)$/.exec(s))) return r * Number(m[1]);
    if (s === 'élever au carré') return r * r;
    throw new Error(`unknown step « ${s} »`);
  }, v);
}
/** The claim a question names, by its LaTeX (« Quel nombre casse « $x^{2} > x$ » ? »). */
const claimOf = (q) => CLAIMS.find((C) => q.includes(`$${C.tex}$`)).say;
/** The claims, re-written here as inequalities. */
const TRUTH = {
  'x² > x': (v) => v * v > v,
  '2x > x': (v) => 2 * v > v,
  'x² > 2x': (v) => v * v > 2 * v,
  'x + 3 > 3': (v) => v + 3 > 3,
};
const ALWAYS = {
  pair: (f) => NS.every((n) => f(n) % 2 === 0),
  impair: (f) => NS.every((n) => Math.abs(f(n) % 2) === 1),
  'multiple de 3': (f) => NS.every((n) => f(n) % 3 === 0),
};
const NS = Array.from({ length: 41 }, (_, i) => i - 20);
/** « Avec 5, … donne 16 ; ton expression donne 13. » → [5, 16, 13]. */
const caseOf = (why) => {
  const m = /^Avec (?:[xn] = )?(−?[\d,]+), .+ donne (−?[\d,]+) ; ton expression donne (−?[\d,]+)\.$/.exec(why);
  return m ? m.slice(1).map(number) : null;
};

const waves = function* (runs = 40) {
  for (const [i, node] of PRACTICE_NODES.entries())
    for (const [l] of node.levels.entries())
      for (let seed = 1; seed <= runs; seed += 1)
        for (const w of ladder.makeRun(rng(seed * 31 + i * 7 + l), i, l)) yield { w, i, l };
};
const right = (w) => w.o[w.good];
const wrongs = (w) => w.gates.filter((n) => n !== w.good);

describe(`${ID} — the practice ladder (« Espace jeu »)`, () => {
  it('its nodes are the lesson’s four keys in the order of the yard, then the summary; every level is named', () => {
    expect(PRACTICE_NODES.map((n) => n.id)).toEqual([...lesson.keys, SUMMARY]);
    expect(PRACTICE_NODES.map((n) => n.levels.length)).toEqual([2, 2, 1, 2, 2]);
    for (const n of PRACTICE_NODES) expect(LEVEL_NAMES[n.id], n.id).toHaveLength(n.levels.length);
    for (const n of PRACTICE_NODES)
      for (const l of n.levels)
        for (const [kind, p] of l.mix) {
          expect(GENERATORS[kind], kind).toBeTypeOf('function');
          expect(lesson.keys).toContain(p.key);
        }
  });

  it('every wave is fair: three different answers, exactly one right, judged here', () => {
    const kinds = new Set();
    for (const { w } of waves()) {
      kinds.add(w.type);
      expect(w.gates).toEqual([0, 1, 2]);
      expect(
        w.gates.filter((n) => isRight(w, n)),
        JSON.stringify(w),
      ).toHaveLength(1);
      expect(new Set(w.o).size).toBe(3);
      expect(lesson.keys).toContain(w.key);
      const ok = (t) => {
        if (w.type === 'machine') return [-2, 0, 1, 3, 5, 7].every((v) => valueOf(t)(v) === runProgramme(w.q, v));
        if (w.type === 'preuve') return sameExpr(t, w.q);
        if (w.type === 'somme') return NS.every((n) => valueOf(t)(n, n) === valueOf(w.q)(n, n));
        if (w.type === 'contre') return !TRUTH[claimOf(w.q)](number(t));
        return ALWAYS[t](valueOf(/^Avec n entier, (.+) est toujours/.exec(w.q)[1]).bind(null, 0));
      };
      expect(ok(right(w)), `${w.q} → ${right(w)}`).toBe(true);
      for (const g of wrongs(w)) expect(ok(w.o[g]), `${w.q} ← ${w.o[g]}`).toBe(false);
    }
    expect([...kinds].sort()).toEqual(['contre', 'machine', 'parite', 'preuve', 'somme']);
  });

  it('a slip’s reason is a case computed where it parts from the question — recomputed here', () => {
    for (const { w } of waves(15)) {
      expect(w.why[w.good]).toBeNull();
      for (const g of wrongs(w)) {
        const why = w.why[g];
        const t = w.o[g];
        expect(why, `${w.q} ← ${t}`).toBeTruthy();
        expect(typographyErrors(why), why).toEqual([]);
        expect(why).not.toMatch(/\bfaux\b/i);
        if (['machine', 'preuve', 'somme'].includes(w.type)) {
          const [v, asked, his] = caseOf(why) ?? [];
          expect(v, why).toBeTypeOf('number');
          const want = w.type === 'machine' ? runProgramme(w.q, v) : valueOf(w.q)(v, v);
          expect([asked, his], why).toEqual([want, valueOf(t)(v, v)]);
          expect(asked).not.toBe(his);
          expect(why).not.toContain(` ${right(w)} `);
        }
        if (w.type === 'contre') {
          // the number he chose, the two sides at it, and « la phrase marche »: it breaks nothing
          const m = /^Avec x = (−?[\d,]+), .+ = (−?[\d,]+) et .+ = (−?[\d,]+) : la phrase marche\.$/.exec(why);
          expect(m, why).toBeTruthy();
          expect(number(m[1])).toBe(number(t));
          expect(TRUTH[claimOf(w.q)](number(t))).toBe(true);
          expect(number(m[2])).toBeGreaterThan(number(m[3]));
        }
        if (w.type === 'parite') {
          const m = /^Avec n = (\d), (.+) = (−?\d+) : ce n’est pas (.+)\.$/.exec(why);
          expect(m, why).toBeTruthy();
          const f = valueOf(m[2]);
          expect(f(0, Number(m[1]))).toBe(Number(m[3]));
          expect(m[4]).toBe(t === 'multiple de 3' ? 'un multiple de 3' : t);
          expect(
            { pair: (x) => x % 2 === 0, impair: (x) => Math.abs(x % 2) === 1, 'multiple de 3': (x) => x % 3 === 0 }[t](
              Number(m[3]),
            ),
          ).toBe(false);
        }
      }
    }
  });

  it('the claims: each is broken by its « breaks » and holds for its « holds »', () => {
    for (const C of CLAIMS) {
      for (const v of C.breaks) expect(TRUTH[C.say](v), `${C.say} at ${v}`).toBe(false);
      for (const v of C.holds) expect(TRUTH[C.say](v), `${C.say} at ${v}`).toBe(true);
      for (const v of [...C.breaks, ...C.holds]) expect(C.l(v) > C.r(v)).toBe(TRUTH[C.say](v));
    }
  });

  it('the questions are the yard’s: a programme in words, an expression to reduce, n with its followers', () => {
    for (let seed = 1; seed <= 200; seed += 1) {
      expect(ladder.waveOf(rng(seed), 'machine', { key: 'machine' }).q).toMatch(/^Choisir x, .+\.$/);
      const s = ladder.waveOf(rng(seed), 'somme', { key: 'entiers' });
      expect(s.q).toMatch(/^n( \+ \(n \+ \d\))+$/);
      expect(right(s)).toMatch(/^[2-5]n \+ \d+$/);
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

  it('every question and level name is clean French; the hub tells no rule', () => {
    for (const { w } of waves(5)) expect(typographyErrors(w.q), w.q).toEqual([]);
    const rule = /prouv|preuve|réduit|contre-exemple|toujours|essai|3n|consécutif|se suivent/i;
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
    expect(lesson.text.title).toBe('Prouver avec des lettres : programmes de calcul');
    expect(lesson.keys).toEqual(['machine', 'preuve', 'contre-exemple', 'entiers']);
    expect(Object.keys(lesson.rules).sort()).toEqual([...lesson.keys].sort());
    expect(lesson.knowledge).toBeTruthy();
  });
});

describeUnitSitting({ id: ID, lesson, sittings, levels: LEVELS });
