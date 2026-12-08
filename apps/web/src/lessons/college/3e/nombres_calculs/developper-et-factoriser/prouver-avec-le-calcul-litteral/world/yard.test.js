// Lesson `prouver-avec-le-calcul-litteral` in the slab yard: every number the student reads or must find is COMPUTED —
// checked here against values computed independently (each expression evaluated at several x), never against the
// lesson's own; every round has a solver (the yard's rounds are imperative: their solvers are run by the walk, and every
// round is one of the engine's rounds or of this folder, each of which registers one — checked on the sources below).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { answerOf } from '../../../../../../common/gameworld/slabYard';
import {
  WRITTEN,
  BREVET,
  YARD,
  QUIZ,
  STORY,
  STORY_SIDES,
  INES,
  MALIK,
  CHLOE,
  DAN,
  MACHINES,
  BALANCE,
  CLAIMS,
  CHEATER,
  COUNTER,
  FICHE,
  gen,
} from './yard';
import { THREE_STARTS, TWO_STARTS } from './integers';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const XS = [-3, -1, 0, 1, 2, 7];
/** An expression as the student reads it (« 2(x + 3) », « (x + 2)² − 4 », « 2 × 3x − 4 ») → a function of x (or n). */
function fn(expr) {
  const js = expr
    .replace(/−/g, '-')
    .replace(/²/g, '**2')
    .replace(/³/g, '**3')
    .replace(/×/g, '*')
    .replace(/(\d)\s*([xn(])/g, '$1*$2')
    .replace(/\)\s*([xn(\d])/g, ')*$1')
    .replace(/([xn])\s*\(/g, '$1*(');
  return new Function('x', 'n', `return ${js};`);
}
const at = (expr, v) => fn(expr)(v, v);
const same = (e1, e2) => XS.every((v) => at(e1, v) === at(e2, v));
const valueOfSigned = ([c1, s, c0], x) => c1 * x + (s === '−' ? -c0 : c0);

describe('the evaluator of this test', () => {
  it('reads the shapes of the lesson', () => {
    expect(at('2(x + 3)', 5)).toBe(16);
    expect(at('(x + 2)² − 4', 3)).toBe(21);
    expect(at('2 × 3x − 4', 2)).toBe(8);
    expect(at('x + 2²', 1)).toBe(5);
    expect(at('3(n + 1)', 4)).toBe(15);
  });
});

describe('the written answers', () => {
  it('choisir x ; ajouter 5 ; × 4 ; soustraire 7 → 4x + 13', () => {
    for (const x of XS) expect(valueOfSigned(answerOf(WRITTEN.programme.template), x)).toBe((x + 5) * 4 - 7);
  });
  it('(x + 2)² − 4 = x² + 4x + 4 − 4 = x² + 4x', () => {
    const [h1, h2, h3] = answerOf(WRITTEN.malik.template);
    for (const x of XS) {
      expect(x * x + h1 * x + h2 - 4).toBe((x + 2) ** 2 - 4);
      expect(x * x + h3 * x).toBe((x + 2) ** 2 - 4);
    }
  });
  it('the counter-example of « x² + 6 = 5x »: the sides agree at 2 and 3 only, the answer is another number', () => {
    const [choice, v1, v2] = answerOf(WRITTEN.counter.template);
    const n = Number(choice);
    expect(v1).toBe(n * n + 6);
    expect(v2).toBe(5 * n);
    expect(v1).not.toBe(v2);
    expect(COUNTER.options.filter((m) => m * m + 6 === 5 * m)).toEqual([2, 3]);
    expect(WRITTEN.counter.prompt).toContain('x² + 6 = 5x');
    expect(WRITTEN.counter.prompt).toContain('vérifié avec 2 et avec 3');
    expect(WRITTEN.counter.bravo).toContain('4² + 6 = 22 et 5 × 4 = 20 : 22 ≠ 20');
  });
  it('n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)', () => {
    const [h1, h2, h3] = answerOf(WRITTEN.entiers.template);
    for (const n of XS) {
      expect(h1 * n + h2).toBe(n + (n + 1) + (n + 2));
      expect(3 * (n + h3)).toBe(n + (n + 1) + (n + 2));
    }
  });
  it('the brevet: A at 3 and at −2, A reduced, A and B the same', () => {
    const A = (x) => (x + 5) * 2 - 10;
    const [p1, p2, p3, p4] = BREVET.parts.map((p) => answerOf(p.template));
    expect(p1).toEqual([A(3)]);
    expect(p2).toEqual([A(-2)]);
    const [h0, h1, h2, h3] = p3;
    for (const x of XS) {
      expect(2 * (x + h0) - 10).toBe(A(x));
      expect(h1 * x + h2 - 10).toBe(A(x));
      expect(h3 * x).toBe(A(x));
      expect(p4[0] * x).toBe(2 * x);
    }
    expect(p4[1]).toBe(XS.every((x) => A(x) === 2 * x) ? 'oui' : 'non');
  });
  it('the sentences of the prototype are kept, word for word', () => {
    expect(WRITTEN.programme.prompt).toBe(
      'Choisir un nombre x ; ajouter 5 ; multiplier par 4 ; soustraire 7.<br>Écris le résultat réduit.',
    );
    expect(WRITTEN.programme.help).toBe('Les parenthèses d’abord : 4(x + 5) − 7 = 4x + 20 − 7.');
    expect(WRITTEN.programme.bravo).toBe('4(x + 5) − 7 = 4x + 20 − 7 = 4x + 13.');
    expect(WRITTEN.programme.lineText).toBe('x → x + 5 → 4(x + 5) → 4(x + 5) − 7 = ?');
    expect(WRITTEN.malik.help).toBe('(x + 2)² = x² + 2 × x × 2 + 2² = x² + 4x + 4.');
    expect(WRITTEN.malik.bravo).toBe('(x + 2)² − 4 = x² + 4x + 4 − 4 = x² + 4x.');
    expect(WRITTEN.entiers.help).toBe('Trois n, et 1 + 2 = 3 dalles. Puis 3n + 3 = 3 × n + 3 × 1.');
    expect(WRITTEN.entiers.bravo).toBe('3n + 3 = 3(n + 1) : un multiple de 3, quel que soit n.');
    expect(BREVET.statement).toBe(
      '<b>Programme A</b> : choisir un nombre ; ajouter 5 ; multiplier le résultat par 2 ; soustraire 10.<br><b>Programme B</b> : choisir un nombre ; le multiplier par 2.',
    );
    expect(BREVET.parts.map((p) => p.q)).toEqual([
      'Quel résultat donne le programme A avec 3 ?',
      'Et avec −2 ?',
      'On choisit x. Écris le résultat de A, puis réduis-le.',
      'A et B donnent-ils toujours le même résultat ?',
    ]);
    expect(BREVET.parts.map((p) => p.help)).toEqual([
      '3 + 5 = 8 ; 8 × 2 = 16 ; 16 − 10 = 6.',
      '−2 + 5 = 3 ; 3 × 2 = 6 ; 6 − 10 = −4.',
      'x + 5, le tout × 2 : 2(x + 5) = 2x + 10.',
      'B : x multiplié par 2. Compare les deux expressions réduites.',
    ]);
    expect(BREVET.parts.map((p) => p.ok)).toEqual([
      '(3 + 5) × 2 − 10 = 6',
      '(−2 + 5) × 2 − 10 = −4',
      '2(x + 5) − 10 = 2x',
      'A = B = 2x pour tout x : c’est prouvé.',
    ]);
    expect(BREVET.parts[2].template.filter((p) => typeof p === 'string')).toEqual([
      '2(x + ',
      ') − 10 = ',
      'x + ',
      ' − 10 = ',
      'x',
    ]);
  });
});

describe('the story, the machines, the recipes', () => {
  it('the story: side 2 gives 12 and 12, side 5 gives 45 and 45 — computed by the two recipes', () => {
    expect(STORY_SIDES).toEqual([2, 5]);
    expect(STORY[0].say).toBe('Le client donne le côté : 2. Inès trouve 12 dalles avec sa recette. Malik aussi : 12 !');
    expect(STORY[1].say).toBe('Un autre client : côté 5. Inès : 45. Malik : 45. « On a les deux la bonne recette ! »');
    expect(STORY[2].say).toBe(
      'Pareil pour 2 et pour 5. Mais pour TOUS les côtés ? Un essai de plus ne suffira jamais. Une lettre, si.',
    );
    for (const v of STORY_SIDES) {
      expect(INES.chain(v).at(-1)).toBe(v * (v + 4));
      expect(MALIK.chain(v).at(-1)).toBe((v + 2) ** 2 - 4);
    }
  });
  it('the recipes: A and B always agree; C and D agree at 0 and 1 only, among the numbers offered', () => {
    for (const x of XS) expect(INES.chain(x).at(-1)).toBe(MALIK.chain(x).at(-1));
    const agree = [0, 1, 2, -1, 3].filter((v) => CHLOE.chain(v).at(-1) === DAN.chain(v).at(-1));
    expect(agree).toEqual([0, 1]);
  });
  it('each machine: the right card is the programme so far, every other card differs, the final form is right', () => {
    const apply = (op, y) => {
      if (op === 'au carré') return y * y;
      const m = /^([+−×]) (\d+)$/.exec(op);
      const k = Number(m[2]);
      return m[1] === '+' ? y + k : m[1] === '−' ? y - k : y * k;
    };
    for (const M of MACHINES) {
      for (const x of XS) {
        let y = x;
        M.steps.forEach((s) => {
          y = apply(s.op, y);
          expect(s.cards[0][1](x), `${s.op} ${x}`).toBe(y);
          expect(at(s.cards[0][0], x), s.cards[0][0]).toBe(y);
        });
        expect(at(M.final, x), M.final).toBe(y);
      }
      for (const s of M.steps)
        for (const [label, f] of s.cards.slice(1)) {
          expect(
            XS.some((x) => f(x) !== s.cards[0][1](x)),
            label,
          ).toBe(true);
          for (const x of XS) expect(at(label, x), label).toBe(f(x));
        }
    }
  });
  it('the balance: both reduced forms are x² + 4x; a wrong card differs', () => {
    expect(same(BALANCE.A.expr, BALANCE.A.red)).toBe(true);
    expect(same(BALANCE.B.expr, BALANCE.B.red)).toBe(true);
    for (const c of BALANCE.cards) {
      expect(same(c.t, BALANCE.A.red)).toBe(c.t === BALANCE.A.red);
      for (const x of XS) expect(c.f(x)).toBe(at(c.t, x));
    }
  });
});

describe('the counter-examples and the integers', () => {
  it('the claims: the first and the last are refuted by a number offered, the second is true for every one', () => {
    const refuted = CLAIMS.map((c) => c.nums.some((v) => !c.test(v).ok));
    expect(refuted).toEqual([true, false, true]);
    expect(CLAIMS[0].nums.filter((v) => !(v * v > v))).toEqual(CLAIMS[0].nums.filter((v) => !CLAIMS[0].test(v).ok));
    expect(CLAIMS[2].nums.filter((v) => !(2 * v > v))).toEqual(CLAIMS[2].nums.filter((v) => !CLAIMS[2].test(v).ok));
    expect(CLAIMS[0].test(0.5).detail).toBe('0,5² = 0,25 < 0,5');
    expect(CLAIMS[1].test(-2).detail).toBe('(−2)² + (−2) = 2, pair');
    expect(CLAIMS[2].test(-2).detail).toBe('2 × (−2) = −4 < −2');
  });
  it('the cheater: (x + 1)² and x² + 1 agree at 0 only, among the values offered', () => {
    expect(CHEATER.xs.filter((x) => CHEATER.f(x) === CHEATER.g(x))).toEqual([0]);
    for (const x of XS) {
      expect(CHEATER.f(x)).toBe(at(CHEATER.fl, x));
      expect(CHEATER.g(x)).toBe(at(CHEATER.gl, x));
    }
  });
  it('three integers that follow each other sum to 3 × the middle one; two sum to an odd number', () => {
    for (const s of THREE_STARTS) expect(s + (s + 1) + (s + 2)).toBe(3 * (s + 1));
    expect(TWO_STARTS.map((s) => s + (s + 1))).toEqual([7, 21, 51]);
  });
});

describe('the warm-up, the sprint, the fiche', () => {
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  // each warm-up question, computed here as a function of x (or n): the right option is it, the others are not
  const VALUES = [(x) => 2 * x, (x) => x * x, (x) => (x + 3) * 2, (n) => n + 1, (n) => 2 * n, (x) => 3 * (x + 2)];
  it('every warm-up answer is the value of its question, and only that option is', () => {
    expect(QUIZ.map((q) => strip(q.q))).toEqual([
      'le double de x',
      'le carré de x',
      'ajouter 3 à x, puis multiplier le résultat par 2',
      'l’entier qui suit n',
      'un nombre pair s’écrit… (n entier)',
      '3(x + 2)',
    ]);
    QUIZ.forEach((q, i) =>
      q.o.forEach((o, k) =>
        expect(
          XS.every((x) => at(o, x) === VALUES[i](x)),
          `${strip(q.q)} ${o}`,
        ).toBe(k === q.a),
      ),
    );
  });
  it('the sprint: the right option is the programme, the three options differ (500 draws)', () => {
    const programme = (q) => {
      const steps = strip(q)
        .replace(/^Choisir x, /, '')
        .replace(/\.$/, '')
        .split(/, (?:puis )?/);
      return (x) =>
        steps.reduce((y, s) => {
          let m = /^ajouter (\d+)$/.exec(s);
          if (m) return y + Number(m[1]);
          m = /^soustraire (\d+)$/.exec(s);
          if (m) return y - Number(m[1]);
          m = /^multiplier par (\d+)$/.exec(s);
          if (m) return y * Number(m[1]);
          expect(s).toBe('élever au carré');
          return y * y;
        }, x);
    };
    for (let i = 0; i < 500; i++) {
      const it = gen();
      const p = programme(it.q);
      expect(new Set(it.o).size, it.q).toBe(3);
      it.o.forEach((o, k) =>
        expect(
          XS.every((x) => at(o, x) === p(x)),
          `${it.q} ${o}`,
        ).toBe(k === it.a),
      );
    }
  });
  it('the fiche: its examples are equalities that hold', () => {
    expect(same('2(x + 3)', '2x + 6')).toBe(true);
    expect(same('x(x + 4)', 'x² + 4x') && same('x² + 4x', '(x + 2)² − 4')).toBe(true);
    expect([at('(x + 1)²', 1), at('x² + 1', 1)]).toEqual([4, 2]);
    expect(same('n + (n + 1) + (n + 2)', '3n + 3')).toBe(true);
    expect(FICHE.example[1]).toBe('A = 2(x + 5) − 10 = 2x + 10 − 10 = 2x');
    expect(same('2(x + 5) − 10', '2x')).toBe(true);
  });
});

describe('the lesson object and the modules', () => {
  it('four keys, each forged by a step that marks the module teaching its learning point', () => {
    expect(lesson.keys).toEqual(['machine', 'preuve', 'contre-exemple', 'entiers']);
    const points = { machine: 'P1', preuve: 'P2', 'contre-exemple': 'P3', entiers: 'P4' };
    for (const step of YARD.steps.filter((s) => s.key)) {
      const mod = LESSON_CONFIG.modules.find((m) => m.number === step.module);
      expect(mod.teachesLearningPointIds).toEqual([`3e_prouver-avec-le-calcul-litteral_${points[step.key.id]}`]);
      expect(lesson.rules[step.key.id].lines.length).toBeGreaterThan(0);
      // the key step has a written answer (its evidence)
      expect(
        step.rounds.some((r) => /\bwritten\b/.test(String(r))),
        step.id,
      ).toBe(true);
    }
    expect(lesson.keysFromModules(['1', '4'])).toEqual(['machine', 'entiers']);
  });
  it('every learning point is taught by a module; every module a step names exists; step ids are unique', () => {
    const taught = new Set(LESSON_CONFIG.modules.flatMap((m) => m.teachesLearningPointIds ?? []));
    for (const n of [1, 2, 3, 4]) expect(taught.has(`3e_prouver-avec-le-calcul-litteral_P${n}`)).toBe(true);
    const numbers = new Set(LESSON_CONFIG.modules.map((m) => m.number));
    for (const s of YARD.steps) if (s.module !== undefined) expect(numbers.has(s.module), s.id).toBe(true);
    expect(new Set(YARD.steps.map((s) => s.id)).size).toBe(YARD.steps.length);
  });
  it('the bets: the right option is what the lesson shows', () => {
    const bet = (id) => YARD.steps.find((s) => s.id === id).bet;
    expect(bet('k2').o[bet('k2').a]).toBe('on ne sait pas encore');
    expect(bet('k3').o[bet('k3').a]).toBe('non, elle est réfutée');
    expect(bet('k4').o[bet('k4').a]).toBe('un multiple de 3');
  });
  it('the next lesson is the unit’s « Vers le brevet »', () => {
    expect(YARD.next.path).toBe('/courses/college/3e/nombres_calculs/vers-le-brevet-developper-et-factoriser');
  });
  it('every round of this folder registers a solver, and ends through `finish`', () => {
    for (const file of ['machine.js', 'twins.js', 'claim.js', 'integers.js']) {
      const src = readFileSync(fileURLToPath(new URL(`./${file}`, import.meta.url)), 'utf8');
      const rounds = [...src.matchAll(/^export function (\w+)/gm)].map((m) => m[1]);
      expect(rounds.length, file).toBeGreaterThan(0);
      expect((src.match(/setSolver\(/g) ?? []).length, file).toBe(rounds.length);
      expect(src, file).not.toMatch(/\bdone\(/);
    }
  });
});
