// Lesson `oppose-d-une-expression` in the slab yard: every number the student reads or must find is COMPUTED — checked
// here against values computed independently (each expression evaluated at several x), never against the lesson's own.
import { describe, it, expect } from 'vitest';
import { answerOf, exprOf, reduce } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET, YARD, QUIZ, ORDER, LOTS, TEST_ORDERS, gen, AT_X } from './yard';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const XS = [-3, -1, 0, 1, 2, 7];
/** The value of « c1·x ± c0 » as the holes hold it. */
const valueOfSigned = ([c1, s, c0], x) => c1 * x + (s === '−' ? -c0 : c0);

describe('the written answers', () => {
  it('−(6x − 11) = −6x + 11, and its numbers are on no other screen', () => {
    for (const x of XS) expect(valueOfSigned(answerOf(WRITTEN.oppose.template), x)).toBe(-(6 * x - 11));
    expect(WRITTEN.oppose.template[0]).toBe('−(6x − 11) = ');
    expect(answerOf(WRITTEN.oppose.template)).toEqual([-6, '+', 11]);
    expect(WRITTEN.oppose.bravo).toBe('−6x + 11 : les deux termes ont changé de signe.');
    expect(WRITTEN.oppose.help).toBe(
      'L’opposé de 6x est −6x. L’opposé de −11 est + 11 : chaque terme change de signe.',
    );
    // never the orders the forge tests the rule on (x + 2, x − 2)
    for (const o of Object.values(TEST_ORDERS)) expect(exprOf(o)).not.toContain('11');
  });
  it('7x − (3x + 5) = 4x − 5', () => {
    for (const x of XS) expect(valueOfSigned(answerOf(WRITTEN.parenthese.template), x)).toBe(7 * x - (3 * x + 5));
  });
  it('−4(2x − 1) = −8x + 4', () => {
    for (const x of XS) expect(valueOfSigned(answerOf(WRITTEN.facteur.template), x)).toBe(-4 * (2 * x - 1));
  });
  it('the brevet: A, B, A + B and its value at x = 3', () => {
    const A = (x) => 9 * x - (4 * x + 7);
    const B = (x) => -3 * (2 * x - 5);
    const [pa, pb, pab, pval] = BREVET.parts.map((p) => answerOf(p.template));
    for (const x of XS) {
      expect(valueOfSigned(pa, x)).toBe(A(x));
      expect(valueOfSigned(pb, x)).toBe(B(x));
      expect(pab[0] * x + pab[1]).toBe(A(x) + B(x));
    }
    expect(AT_X).toBe(3);
    expect(pval).toEqual([A(3) + B(3)]);
    expect(BREVET.statement).toContain('A = 9x − (4x + 7)');
    expect(BREVET.statement).toContain('B = −3(2x − 5)');
  });
  it('the sentences of the prototype are kept, word for word', () => {
    expect(WRITTEN.parenthese.template[0]).toBe('7x − (3x + 5) = ');
    expect(WRITTEN.parenthese.help).toBe(
      '7x − (3x + 5) = 7x − 3x − 5 : chaque terme de la parenthèse change de signe.',
    );
    expect(WRITTEN.parenthese.bravo).toBe('7x − 3x − 5 = 4x − 5. La parenthèse a disparu, les signes ont changé.');
    expect(WRITTEN.facteur.help).toBe('−4 × 2x = −8x, et −4 × (−1) = + 4 : moins par moins donne plus.');
    expect(WRITTEN.facteur.bravo).toBe('−8x + 4 : le −4 a multiplié les deux termes, signes compris.');
    expect(BREVET.parts.map((p) => p.ok)).toEqual(['A = 5x − 7', 'B = −6x + 15', 'A + B = −x + 8', '−3 + 8 = 5']);
    expect(BREVET.parts[1].help).toBe('−3 × 2x = −6x et −3 × (−5) = + 15.');
    expect(BREVET.parts[2].help).toBe('5x − 6x = −x, et −7 + 15 = 8.');
    expect(BREVET.parts[3].help).toBe('Remplace x par 3 dans −x + 8.');
  });
});

describe('the story and the bets', () => {
  it('the order is 2x + 3: five slabs', () => {
    expect(exprOf(ORDER)).toBe('2x + 3');
    expect(ORDER.length).toBe(5);
    const k1 = YARD.steps.find((s) => s.id === 'k1');
    expect(k1.bet.o[k1.bet.a]).toBe('les 5 dalles');
    expect(k1.bet.q).toBe('Pour annuler la commande 2x + 3, que faut-il retourner ?');
  });
  it('the bet of key 2: the « + 1 » becomes « − 1 »; of key 3: −3(x + 2) gives 6 small slabs to remove', () => {
    const k2 = YARD.steps.find((s) => s.id === 'k2');
    expect(k2.bet.q).toBe('5x + 4 − (2x + 1) : que devient le « + 1 » de la parenthèse ?');
    expect(k2.bet.o[k2.bet.a]).toBe('− 1');
    const k3 = YARD.steps.find((s) => s.id === 'k3');
    expect(k3.bet.q).toBe('−3(x + 2) : combien de dalles 1, et de quelle sorte ?');
    expect(k3.bet.o[k3.bet.a]).toBe(`${Math.abs(-3 * 2)} à retirer`);
  });
  it('the forge: the right lots cancel the test orders, the others do not', () => {
    const sumOf = (list) => reduce(list);
    const cancels = (order, lot) => sumOf([...order, ...lot]).every((c) => c === 0);
    expect(cancels(TEST_ORDERS.p, LOTS['−a − b'])).toBe(true);
    expect(cancels(TEST_ORDERS.m, LOTS['−a + b'])).toBe(true);
    for (const wrong of ['−a + b', 'a − b', 'a + b']) expect(cancels(TEST_ORDERS.p, LOTS[wrong])).toBe(false);
    for (const wrong of ['−a − b', 'a − b', 'a + b']) expect(cancels(TEST_ORDERS.m, LOTS[wrong])).toBe(false);
  });
});

describe('the warm-up and the sprint', () => {
  // each warm-up question, computed here: the right option is its value; the others are not
  const VALUES = [
    (o) => o === '−7',
    (o) => o === '4',
    (o) => o === String(6 + -6),
    (o) => o === `${5 + 2}x`,
    (o) => o === `−${5 - 3}x`,
    (o) => o === `3x + ${3 * 2}`,
  ];
  it('every warm-up answer is the value of its question, and only that option is', () => {
    QUIZ.forEach((it, i) => it.o.forEach((o, k) => expect(VALUES[i](o), `${it.q} ${o}`).toBe(k === it.a)));
  });
  it('the sprint: the right option is the expansion, the three options differ (500 draws)', () => {
    const parse = (s) => {
      const m = /^(−?)(\d*)x(?: ([+−]) (\d+))?$/.exec(s);
      expect(m, s).not.toBe(null);
      const c1 = (m[1] ? -1 : 1) * (m[2] === '' ? 1 : Number(m[2]));
      const c0 = m[3] ? (m[3] === '−' ? -1 : 1) * Number(m[4]) : 0;
      return [c1, c0];
    };
    const valueOf = (q) => {
      let m = /^−\((\d+)x ([+−]) (\d+)\)$/.exec(q);
      if (m) return [-Number(m[1]), -(m[2] === '−' ? -1 : 1) * Number(m[3])];
      m = /^(\d+)x − \((\d+)x ([+−]) (\d+)\)$/.exec(q);
      if (m) return [Number(m[1]) - Number(m[2]), -(m[3] === '−' ? -1 : 1) * Number(m[4])];
      m = /^−(\d+)\(x ([+−]) (\d+)\)$/.exec(q);
      expect(m, q).not.toBe(null);
      return [-Number(m[1]), -Number(m[1]) * (m[2] === '−' ? -1 : 1) * Number(m[3])];
    };
    for (let i = 0; i < 500; i++) {
      const it = gen();
      expect(new Set(it.o).size, it.q).toBe(3);
      expect(parse(it.o[it.a]), it.q).toEqual(valueOf(it.q));
      it.o.forEach((o, k) => k !== it.a && expect(parse(o), `${it.q} ${o}`).not.toEqual(valueOf(it.q)));
    }
  });
});

describe('the lesson object and the modules', () => {
  it('three keys, each forged by a step that marks the module teaching its learning point', () => {
    expect(lesson.keys).toEqual(['oppose', 'parenthese', 'facteur-negatif']);
    const points = { oppose: 'P1', parenthese: 'P2', 'facteur-negatif': 'P3' };
    for (const step of YARD.steps.filter((s) => s.key)) {
      const mod = LESSON_CONFIG.modules.find((m) => m.number === step.module);
      expect(mod.teachesLearningPointIds).toEqual([`3e_oppose-d-une-expression_${points[step.key.id]}`]);
      expect(lesson.rules[step.key.id].lines.length).toBeGreaterThan(0);
    }
    expect(lesson.keysFromModules(['1', '3'])).toEqual(['oppose', 'facteur-negatif']);
  });
  it('every module a step names exists, and step ids are unique', () => {
    const numbers = new Set(LESSON_CONFIG.modules.map((m) => m.number));
    for (const s of YARD.steps) if (s.module !== undefined) expect(numbers.has(s.module), s.id).toBe(true);
    expect(new Set(YARD.steps.map((s) => s.id)).size).toBe(YARD.steps.length);
  });
  it('the next lesson is the unit’s lesson 2', () => {
    expect(YARD.next.path).toBe('/courses/college/3e/nombres_calculs/double-distributivite');
  });
});
