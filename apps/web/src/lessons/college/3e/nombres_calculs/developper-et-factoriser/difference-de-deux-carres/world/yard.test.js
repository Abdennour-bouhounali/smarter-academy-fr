// Lesson `difference-de-deux-carres` in the slab yard: every number the student reads or must find is COMPUTED — checked
// here against values computed independently (each expression evaluated at several x), never against the lesson's own.
import { describe, it, expect } from 'vitest';
import { answerOf } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET, YARD, QUIZ, NAMERS, FICHE, gen, E, E_F, K1_BET } from './yard';
import { CARDS, ruleProduct, ruleSquare, FORGE1_A, FORGE3_A } from './rounds';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const XS = [-3, -1, 0, 1, 2, 7];
/** An expression as the student reads it (« 4x² − 9 », « (x + 3)(x − 3) », « (2x − 3)² ») evaluated at x. */
const at = (s, x) => {
  const js = s
    .replace(/−/g, '-')
    .replace(/²/g, '**2')
    .replace(/(\d)x/g, '$1*x')
    .replace(/(\d|x|\))\s*\(/g, '$1*(')
    .replace(/\)\s*x/g, ')*x');
  return new Function('x', `"use strict"; return (${js});`)(x);
};
const same = (s, f) => XS.every((x) => at(s, x) === f(x));

describe('the written answers', () => {
  it('key 1: (x + 7)(x − 7) = x² − 49 and (2x + 3)(2x − 3) = 4x² − 9', () => {
    const [c0] = answerOf(WRITTEN.produit.template);
    for (const x of XS) expect(x * x - c0).toBe((x + 7) * (x - 7));
    const [a, b] = answerOf(WRITTEN.produit2.template);
    for (const x of XS) expect(a * x * x - b).toBe((2 * x + 3) * (2 * x - 3));
  });
  it('key 2 (added round): 36x² − 121 = (6x)² − 11², with the sides, not the areas', () => {
    expect(WRITTEN.nommer.template[0]).toBe('36x² − 121 = (');
    const [a, b] = answerOf(WRITTEN.nommer.template);
    for (const x of XS) expect((a * x) ** 2 - b ** 2).toBe(36 * x * x - 121);
    expect([a, b]).toEqual([6, 11]);
  });
  it('key 2: x² − 64 = (x + 8)(x − 8) and 9x² − 25 = (3x + 5)(3x − 5)', () => {
    const [p, q] = answerOf(WRITTEN.factoriser.template);
    for (const x of XS) expect((x + p) * (x - q)).toBe(x * x - 64);
    const [a1, b1, a2, b2] = answerOf(WRITTEN.factoriser2.template);
    for (const x of XS) expect((a1 * x + b1) * (a2 * x - b2)).toBe(9 * x * x - 25);
  });
  it('key 3: (x + 5)², (x − 4)², x² + 6x + 9 = (x + 3)²', () => {
    const [b, c] = answerOf(WRITTEN.carre.template);
    for (const x of XS) expect(x * x + b * x + c).toBe((x + 5) ** 2);
    const [d, e] = answerOf(WRITTEN.carre2.template);
    for (const x of XS) expect(x * x - d * x + e).toBe((x - 4) ** 2);
    const [a] = answerOf(WRITTEN.carre3.template);
    for (const x of XS) expect((x + a) ** 2).toBe(x * x + 6 * x + 9);
  });
  it('the brevet: E = (2x + 3)² − 16, developed, factorised, at x = 0 and x = 1', () => {
    const Ex = (x) => (2 * x + 3) ** 2 - 16;
    const [p1, p2, p3, p4] = BREVET.parts.map((p) => answerOf(p.template));
    for (const x of XS) {
      expect(p1[0] * x * x + p1[1] * x + (p1[2] === '−' ? -1 : 1) * p1[3]).toBe(Ex(x));
      expect((2 * x + p2[0]) * (2 * x + (p2[1] === '−' ? -1 : 1) * p2[2])).toBe(Ex(x));
    }
    expect(p3).toEqual([Ex(0), Ex(0)]);
    expect(p4).toEqual([Ex(1)]);
    expect(E).toEqual([4, 12, -7]);
    expect(E_F).toEqual([7, -1]);
  });
  it('the sentences of the prototype are kept, word for word', () => {
    expect(WRITTEN.produit.template[0]).toBe('(x + 7)(x − 7) = x² − ');
    expect(WRITTEN.produit.bravo).toBe('x² − 49 : un carré moins un carré.');
    expect(WRITTEN.produit2.help).toBe('(2x)² = 2x × 2x = 4x², et 3² = 9.');
    expect(WRITTEN.produit2.bravo).toBe('4x² − 9 = (2x)² − 3².');
    expect(WRITTEN.factoriser.help).toBe('64 = 8 × 8 : b = 8, pas 32.');
    expect(WRITTEN.factoriser.bravo).toBe('x² − 64 = (x + 8)(x − 8).');
    expect(WRITTEN.factoriser2.intro).toBe('Deux côtés à trouver : celui de 9x² et celui de 25.');
    expect(WRITTEN.factoriser2.bravo).toBe('9x² − 25 = (3x + 5)(3x − 5).');
    expect(WRITTEN.carre.help).toBe('2 × x × 5 = 10x, et 5² = 25.');
    expect(WRITTEN.carre.bravo).toBe('x² + 10x + 25 : deux bandes de 5, et 25 dalles.');
    expect(WRITTEN.carre2.help).toBe('2 × x × 4 = 8x à retirer ; (−4)² = + 16.');
    expect(WRITTEN.carre2.bravo).toBe('x² − 8x + 16 : le dernier terme est à poser.');
    expect(WRITTEN.carre3.template[0]).toBe('x² + 6x + 9 = (x + ');
    expect(WRITTEN.carre3.bravo).toBe('x² + 6x + 9 = (x + 3)² : une terrasse carrée.');
    expect(BREVET.parts.map((p) => p.ok)).toEqual([
      'E = 4x² + 12x − 7',
      'E = (2x + 7)(2x − 1)',
      '−7 des deux côtés : les formes sont d’accord',
      '(2 + 7)(2 − 1) = 9',
    ]);
    expect(BREVET.parts.map((p) => p.help)).toEqual([
      '(2x + 3)² = 4x² + 12x + 9, puis 9 − 16 = −7.',
      'a = 2x + 3, b = 4 : (2x + 3 + 4)(2x + 3 − 4).',
      '7 × (−1) = −7 : les deux formes donnent la même valeur.',
      'Avec la forme factorisée : (2 + 7)(2 − 1) = 9 × 1.',
    ]);
    expect(BREVET.parts[1].q).toBe('Factorise E : 16 = 4², c’est une différence de deux carrés.');
  });
});

describe('the bets, the forges, the sort, the namers, the fiche', () => {
  it('key 1’s bet: (x + 3)(x − 3) leaves 0 strips', () => {
    const k1 = YARD.steps.find((s) => s.id === 'k1');
    expect(k1.bet.q).toBe('(x + 3)(x − 3) : combien de bandes x restera-t-il ?');
    expect(k1.bet.o).toEqual(['6', '0', '3']);
    expect(Number(k1.bet.o[k1.bet.a])).toBe(3 - 3);
    expect(K1_BET).toBe(0);
  });
  it('key 3’s bet: (x + 3)² = x² + 6x + 9, and only that option', () => {
    const k3 = YARD.steps.find((s) => s.id === 'k3');
    expect(k3.bet.o).toEqual(['x² + 9', 'x² + 6x + 9', 'x² + 3x + 9']);
    k3.bet.o.forEach((o, i) =>
      expect(
        same(o, (x) => (x + 3) ** 2),
        o,
      ).toBe(i === k3.bet.a),
    );
  });
  it('the forge of key 1: only « − a² » announces what (x + 4)(x − 4) lays', () => {
    expect(FORGE1_A).toBe(4);
    for (const said of ['− a²', '+ a²', '− 2a', '− a']) {
      const c0 = ruleProduct(said);
      expect(
        XS.every((x) => x * x + c0 === (x + 4) * (x - 4)),
        said,
      ).toBe(said === '− a²');
    }
  });
  it('the forge of key 3: only « 2a » and « a² » order the terrace (x + 4)²', () => {
    expect(FORGE3_A).toBe(4);
    for (const b of ['2a', 'a', 'a²'])
      for (const c of ['a²', '2a', 'a']) {
        const [c2, c1, c0] = ruleSquare({ b, c });
        expect(
          XS.every((x) => c2 * x * x + c1 * x + c0 === (x + 4) ** 2),
          `${b} ${c}`,
        ).toBe(b === '2a' && c === 'a²');
      }
  });
  it('the sort: a card goes to « oui » exactly when it is (px)² − q² or q² − (px)² with whole p, q', () => {
    const square = (n) => n > 0 && Number.isInteger(Math.sqrt(n));
    const isDiff = (e) => {
      let m = /^(\d*)x² − (\d+)$/.exec(e);
      if (m) return square(Number(m[1] || 1)) && square(Number(m[2]));
      m = /^(\d+) − (\d*)x²$/.exec(e);
      if (m) return square(Number(m[1])) && square(Number(m[2] || 1));
      return false;
    };
    for (const c of CARDS) expect(isDiff(c.e), c.e).toBe(c.yes);
    // the « why » of a yes-card is the same expression
    for (const c of CARDS.filter((k) => k.yes))
      expect(
        same(c.why.slice(2), (x) => at(c.e, x)),
        c.e,
      ).toBe(true);
    expect(CARDS.filter((c) => c.yes).length).toBe(4);
  });
  it('the namers: the sides squared give the areas, and the product is the expression', () => {
    for (const n of NAMERS) {
      expect(
        same(`(${n.A})² − ${n.B}²`, (x) => at(n.expr, x)),
        n.expr,
      ).toBe(true);
      expect(
        same(n.result, (x) => at(n.expr, x)),
        n.result,
      ).toBe(true);
      expect(same(n.t1, (x) => at(`(${n.A})²`, x))).toBe(true);
      expect(n.chips).toContain(n.A);
      expect(n.chips).toContain(n.B);
    }
  });
  it('the fiche: every example is an identity, and the worked example ends on E', () => {
    for (const r of FICHE.rules) {
      const [l, rr] = r.ex.split(' = ');
      expect(
        same(l, (x) => at(rr, x)),
        r.ex,
      ).toBe(true);
    }
    expect(FICHE.example).toEqual([
      'E = (2x + 3)² − 16 = (2x + 3)² − 4²',
      '= (2x + 3 + 4)(2x + 3 − 4)',
      '= (2x + 7)(2x − 1)',
    ]);
    expect(same('(2x + 7)(2x − 1)', (x) => (2 * x + 3) ** 2 - 16)).toBe(true);
  });
});

describe('the warm-up and the sprint', () => {
  it('every warm-up answer is the value of its question, and only that option is', () => {
    const checks = [
      (o) => o === String(7 * 7),
      (o) => o === String(Math.sqrt(49)),
      (o) => o === '4x²',
      (o) => o === String((-3) ** 2),
      (o) => o === 'x²',
      (o) => o.includes('x') && same(o, (x) => (x + 2) * (x + 5)),
    ];
    QUIZ.forEach((q, i) => q.o.forEach((o, k) => expect(checks[i](o), `${q.q} ${o}`).toBe(k === q.a)));
  });
  it('the sprint: the right option equals the question, the two others do not (500 draws)', () => {
    for (let i = 0; i < 500; i++) {
      const it = gen();
      expect(it.o.length, it.q).toBe(3);
      expect(new Set(it.o).size, it.q).toBe(3);
      it.o.forEach((o, k) =>
        expect(
          same(o, (x) => at(it.q, x)),
          `${it.q} ${o}`,
        ).toBe(k === it.a),
      );
    }
  });
});

describe('the lesson object and the modules', () => {
  it('three keys, P4 last; each key step marks the module teaching its learning points', () => {
    expect(lesson.keys).toEqual(['somme-difference', 'factoriser', 'carres']);
    const points = { 'somme-difference': ['P1'], factoriser: ['P2', 'P3'], carres: ['P4'] };
    for (const step of YARD.steps.filter((s) => s.key)) {
      const mod = LESSON_CONFIG.modules.find((m) => m.number === step.module);
      expect(mod.teachesLearningPointIds).toEqual(points[step.key.id].map((p) => `3e_difference-de-deux-carres_${p}`));
      expect(lesson.rules[step.key.id].lines.length).toBeGreaterThan(0);
    }
    expect(lesson.keysFromModules(['1', '3'])).toEqual(['somme-difference', 'carres']);
  });
  it('every learning point is taught by a module', () => {
    const taught = new Set(LESSON_CONFIG.modules.flatMap((m) => m.teachesLearningPointIds ?? []));
    for (const p of ['P1', 'P2', 'P3', 'P4']) expect(taught.has(`3e_difference-de-deux-carres_${p}`), p).toBe(true);
  });
  it('every module a step names exists, and step ids are unique', () => {
    const numbers = new Set(LESSON_CONFIG.modules.map((m) => m.number));
    for (const s of YARD.steps) if (s.module !== undefined) expect(numbers.has(s.module), s.id).toBe(true);
    expect(new Set(YARD.steps.map((s) => s.id)).size).toBe(YARD.steps.length);
  });
  it('the next lesson is the unit’s lesson 4', () => {
    expect(YARD.next.path).toBe('/courses/college/3e/nombres_calculs/prouver-avec-le-calcul-litteral');
  });
  it('no sentence says « faux », and every minus is U+2212', () => {
    const words = JSON.stringify([
      YARD.steps.map((s) => [s.text, s.bravo, s.bet]),
      WRITTEN,
      BREVET,
      QUIZ,
      FICHE,
      CARDS,
    ]);
    expect(words).not.toMatch(/\bfaux\b/i);
    // outside a formula: a `$…$` is TeX, where `-` is the minus KaTeX draws (U+2212)
    expect(words.replace(/\$[^$]*\$/g, '$$')).not.toMatch(/\d ?- ?\d|x ?- |- ?x/);
  });
});
