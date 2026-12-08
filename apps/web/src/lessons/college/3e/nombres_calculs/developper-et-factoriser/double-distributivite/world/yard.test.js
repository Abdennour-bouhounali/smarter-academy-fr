// Lesson `double-distributivite` in the slab yard: every number the student reads or must find is COMPUTED — checked
// here against values computed independently (each expression evaluated at several x), never against the lesson's own.
import { describe, it, expect } from 'vitest';
import { answerOf, expand, valueAt } from '../../../../../../common/gameworld/slabYard';
import { WRITTEN, BREVET, YARD, QUIZ, RULE, TEST, TERRACE, K1, K3, CHEAT, CHECK, AT_X, gen } from './yard';
import { BANDS, BANDS_LINE, PROOF, COPIES, COPIES_SOLVER_XS } from './rounds';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const XS = [-3, -1, 0, 1, 2, 7];
const sgn = (s) => (s === '−' ? -1 : 1);
/** « x² + [c1]x + [c0] » as the holes hold it. */
const quadPlus = ([c1, c0], x) => x * x + c1 * x + c0;
/** « x² [±] [c1]x [±] [c0] ». */
const quadSigned = ([s1, c1, s0, c0], x) => x * x + sgn(s1) * c1 * x + sgn(s0) * c0;
/** « [c1]x [±] [c0] ». */
const linSigned = ([c1, s, c0], x) => c1 * x + sgn(s) * c0;

describe('the written answers', () => {
  it('key 1 (added): (x + 6)(x + 7) = x² + 13x + 42', () => {
    expect(WRITTEN.produits.template[0]).toBe('(x + 6)(x + 7) = x² + ');
    for (const x of XS) expect(quadPlus(answerOf(WRITTEN.produits.template), x)).toBe((x + 6) * (x + 7));
    expect(WRITTEN.produits.help).toBe('x × x, x × 7, 6 × x, 6 × 7 : x² + 7x + 6x + 42.');
  });
  it('key 2 (added): x(x + 9) + 8(x + 9) = x² + 17x + 72, which is (x + 8)(x + 9)', () => {
    expect(WRITTEN.preuve.template[0]).toBe('x(x + 9) + 8(x + 9) = x² + ');
    for (const x of XS) {
      expect(quadPlus(answerOf(WRITTEN.preuve.template), x)).toBe(x * (x + 9) + 8 * (x + 9));
      expect(x * (x + 9) + 8 * (x + 9)).toBe((x + 8) * (x + 9));
    }
    expect(WRITTEN.preuve.help).toBe('x(x + 9) = x² + 9x et 8(x + 9) = 8x + 72 : puis 9x + 8x.');
  });
  it('the numbers of the two added answers are on no other screen of the lesson', () => {
    const others = JSON.stringify([BREVET, K1, K3, TEST, TERRACE, CHEAT, CHECK, COPIES.product, BANDS.block]);
    for (const n of ['42', '13', '72', '17', '(x + 6)(x + 7)', '(x + 8)(x + 9)', 'x(x + 9)', '(x + 7)'])
      expect(others, n).not.toContain(n);
  });
  it('key 3: (x − 4)(x + 6) = x² + 2x − 24 and (x + 3)(x − 2) − (x² − 5) = x − 1', () => {
    for (const x of XS) {
      expect(quadSigned(answerOf(WRITTEN.signes.template), x)).toBe((x - 4) * (x + 6));
      expect(linSigned(answerOf(WRITTEN.isoles.template), x)).toBe((x + 3) * (x - 2) - (x * x - 5));
    }
  });
  it('key 4: the check of (2x − 1)(x + 3) = 2x² + 5x − 3 at x = 2', () => {
    const x = CHECK.at;
    expect(x).toBe(2);
    expect(answerOf(WRITTEN.controle.template)).toEqual([
      2 * x - 1,
      x + 3,
      (2 * x - 1) * (x + 3),
      2 * x * x + 5 * x - 3,
    ]);
    expect(WRITTEN.controle.prompt).toBe('On a développé : (2x − 1)(x + 3) = 2x² + 5x − 3. Contrôle avec x = 2.');
  });
  it('the brevet: (x + 5)(x − 2), x(x + 6), A and its value at x = −4', () => {
    const A = (x) => (x + 5) * (x - 2) - x * (x + 6);
    const [p1, p2, p3, p4] = BREVET.parts.map((p) => answerOf(p.template));
    for (const x of XS) {
      expect(quadSigned(p1, x)).toBe((x + 5) * (x - 2));
      expect(x * x + p2[0] * x).toBe(x * (x + 6));
      expect(linSigned(p3, x)).toBe(A(x));
    }
    expect(AT_X).toBe(-4);
    expect(p4).toEqual([A(-4)]);
  });
  it('the sentences of the prototype are kept, word for word', () => {
    expect(WRITTEN.signes.template[0]).toBe('(x − 4)(x + 6) = x² ');
    expect(WRITTEN.signes.help).toBe('x² + 6x − 4x − 24 : les bandes donnent 6x − 4x, les dalles −4 × 6.');
    expect(WRITTEN.signes.bravo).toBe('x² + 2x − 24 : 6 bandes posées, 4 retirées, et −4 × 6 = −24.');
    expect(WRITTEN.isoles.template[0]).toBe('(x + 3)(x − 2) − (x² − 5) = ');
    expect(WRITTEN.isoles.help).toBe('x² − 2x + 3x − 6 − x² + 5 : le moins change le signe de x² ET de −5.');
    expect(WRITTEN.isoles.bravo).toBe('x² + x − 6 − x² + 5 = x − 1 : les x² s’annulent.');
    expect(WRITTEN.controle.help).toBe(
      '2 × 2 − 1 = 3 et 2 + 3 = 5. Puis 2 × 2² = 2 × 4 = 8 (pas 16), 5 × 2 = 10, et 8 + 10 − 3.',
    );
    expect(WRITTEN.controle.bravo).toBe(
      'Les deux côtés valent 15 : le contrôle passe. Il ne prouve rien, mais il aurait attrapé une erreur.',
    );
    expect(WRITTEN.controle.lineText).toBe('x = 2 : (2x − 1)(x + 3) = ?   2x² + 5x − 3 = ?');
    expect(BREVET.parts.map((p) => p.ok)).toEqual([
      '(x + 5)(x − 2) = x² + 3x − 10',
      'x(x + 6) = x² + 6x',
      'A = −3x − 10',
      '−3 × (−4) − 10 = 2',
    ]);
    expect(BREVET.parts.map((p) => p.help)).toEqual([
      'x × x, x × (−2), 5 × x, 5 × (−2) : x² − 2x + 5x − 10.',
      'x × x = x² et x × 6 = 6x.',
      'A = x² + 3x − 10 − (x² + 6x) = x² + 3x − 10 − x² − 6x.',
      'Dans −3x − 10 : −3 × (−4) = 12, puis 12 − 10.',
    ]);
    expect(BREVET.parts.map((p) => p.q)).toEqual([
      'Développe (x + 5)(x − 2).',
      'Développe x(x + 6).',
      'Déduis-en la forme réduite de A.',
      'Calcule A pour x = −4.',
    ]);
  });
});

describe('the story, the forge and the bets', () => {
  const step = (id) => YARD.steps.find((s) => s.id === id);
  it('the terrace x + 3 by x + 2 needs 5 strips', () => {
    expect(TERRACE).toEqual([3, 2]);
    const k1 = step('k1');
    expect(k1.bet.q).toBe('Pour couvrir x + 3 sur x + 2, combien de bandes x ?');
    expect(k1.bet.o[k1.bet.a]).toBe(String(3 + 2));
  });
  it('the forge: only « a + b » strips and « a × b » small slabs cover (x + 2)(x + 5)', () => {
    const [a, b] = TEST;
    const need = expand([
      {
        k: 1,
        f: [
          [1, a],
          [1, b],
        ],
      },
    ]);
    expect(need).toEqual([1, 7, 10]);
    expect(RULE['a + b']).toBe(need[1]);
    expect(RULE['a × b']).toBe(need[2]);
    for (const wrong of ['a × b', 'a', 'b']) expect(RULE[wrong]).not.toBe(need[1]);
    for (const wrong of ['a + b', 'a', 'b']) expect(RULE[wrong]).not.toBe(need[2]);
  });
  it('the evidence table of the forge: strips a + b, small slabs a × b, for the three terraces', () => {
    for (const [a, b] of [K1.cover, K1.order, K1.cut]) {
      const c = expand([
        {
          k: 1,
          f: [
            [1, a],
            [1, b],
          ],
        },
      ]);
      expect([c[1], c[2]]).toEqual([a + b, a * b]);
    }
    expect([K1.cover, K1.order, K1.cut]).toEqual([
      [3, 2],
      [1, 4],
      [3, 4],
    ]);
  });
  it('the bet of key 3: (x − 3)(x + 2) leaves − x', () => {
    expect(K3[0]).toEqual([-3, 2]);
    expect(
      expand([
        {
          k: 1,
          f: [
            [1, -3],
            [1, 2],
          ],
        },
      ])[1],
    ).toBe(-1);
    const k3 = step('k3');
    expect(k3.bet.o[k3.bet.a]).toBe('− x');
    expect(k3.bet.q).toBe('(x − 3)(x + 2) : après avoir annulé les paires, il restera…');
  });
  it('key 4: the camarade’s x² − 6 is not (x − 3)(x + 2), and x = 1 shows it', () => {
    const f = (x) => (x + CHEAT.a) * (x + CHEAT.b);
    expect(XS.some((x) => f(x) !== valueAt(CHEAT.wrong, x))).toBe(true);
    expect([f(1), valueAt(CHEAT.wrong, 1)]).toEqual([-6, -5]);
  });
});

describe('the lesson’s own rounds', () => {
  it('bands: every label is the area of its piece, width × height', () => {
    const { a, b } = BANDS;
    const area = {
      L: (x) => x * (x + b),
      R: (x) => a * (x + b),
      TL: (x) => x * x,
      BL: (x) => x * b,
      TR: (x) => a * x,
      BR: () => a * b,
    };
    for (const id of Object.keys(area))
      for (const x of XS) expect(valueAt(expand(BANDS.terms[id]), x), id).toBe(area[id](x));
    expect({ ...BANDS.band, ...BANDS.piece }).toEqual({
      L: 'x(x + 5)',
      R: '2(x + 5)',
      TL: 'x²',
      BL: '5x',
      TR: '2x',
      BR: '10',
    });
    // the decoys are none of the right labels
    for (const d of [...BANDS.bandDecoys, ...BANDS.pieceDecoys])
      expect([...Object.values(BANDS.band), ...Object.values(BANDS.piece)]).not.toContain(d);
    expect(BANDS_LINE).toBe('x(x + 5) + 2(x + 5) = x² + 5x + 2x + 10 = x² + 7x + 10');
  });
  it('proof: three lines, three reasons and one decoy (the mistake ac + bd)', () => {
    expect(PROOF.lines).toHaveLength(3);
    expect(PROOF.why).toHaveLength(4);
    expect(PROOF.why[3]).toBe('a par c, b par d, c’est tout');
  });
  it('copies: one right expansion; the solver’s values strike the two others, one each', () => {
    const right = COPIES.copies.filter((c) => c.ok);
    expect(right).toHaveLength(1);
    for (const x of XS) expect(valueAt(right[0].c, x)).toBe((x + 5) * (x - 3));
    for (const c of COPIES.copies.filter((k) => !k.ok))
      expect(XS.some((x) => valueAt(c.c, x) !== COPIES.at(x))).toBe(true);
    // x = 0 strikes only the copy with the wrong constant; x = 1 then strikes the one without its middle term
    const struck = (x) => COPIES.copies.filter((c) => valueAt(c.c, x) !== COPIES.at(x)).map((c) => c.who);
    expect(COPIES_SOLVER_XS.map(struck)).toEqual([['Sami'], ['Léo', 'Sami']]);
    expect(COPIES.line).toBe('(x + 5)(x − 3) = x² − 3x + 5x − 15 = x² + 2x − 15');
  });
});

describe('the warm-up and the sprint', () => {
  const VALUES = [
    (o) => o === `3x + ${3 * 4}`,
    (o) => o === `${3 + 2}x`,
    (o) => o === 'x²',
    (o) => o === '3x',
    (o) => o === `${5 * 3} m²`,
    (o) => o === `2x + ${2 * 5}`,
  ];
  it('every warm-up answer is the value of its question, and only that option is', () => {
    QUIZ.forEach((it, i) => it.o.forEach((o, k) => expect(VALUES[i](o), `${it.q} ${o}`).toBe(k === it.a)));
  });
  it('the sprint: the right option is the expansion, the three options differ (500 draws)', () => {
    const parse = (s) => {
      const m = /^x²(?: ([+−]) (\d*)x)?(?: ([+−]) (\d+))?$/.exec(s);
      expect(m, s).not.toBe(null);
      const c1 = m[1] ? sgn(m[1]) * (m[2] === '' ? 1 : Number(m[2])) : 0;
      const c0 = m[3] ? sgn(m[3]) * Number(m[4]) : 0;
      return [c1, c0];
    };
    const valueOf = (q) => {
      const m = /^\(x ([+−]) (\d)\)\(x ([+−]) (\d)\)$/.exec(q);
      expect(m, q).not.toBe(null);
      const a = sgn(m[1]) * Number(m[2]),
        b = sgn(m[3]) * Number(m[4]);
      return [a + b, a * b];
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
  it('four keys, each forged by a step that marks the module teaching its learning point', () => {
    expect(lesson.keys).toEqual(['quatre-produits', 'preuve', 'signes', 'controle']);
    const points = { 'quatre-produits': 'P1', preuve: 'P2', signes: 'P3', controle: 'P4' };
    for (const step of YARD.steps.filter((s) => s.key)) {
      const mod = LESSON_CONFIG.modules.find((m) => m.number === step.module);
      expect(mod.teachesLearningPointIds).toEqual([`3e_double-distributivite_${points[step.key.id]}`]);
      expect(lesson.rules[step.key.id].lines.length).toBeGreaterThan(0);
    }
    expect(lesson.keysFromModules(['1', '4'])).toEqual(['quatre-produits', 'controle']);
  });
  it('every learning point is taught by a module', () => {
    const taught = new Set(LESSON_CONFIG.modules.flatMap((m) => m.teachesLearningPointIds ?? []));
    for (const p of ['P1', 'P2', 'P3', 'P4']) expect(taught.has(`3e_double-distributivite_${p}`)).toBe(true);
  });
  it('every module a step names exists, and step ids are unique', () => {
    const numbers = new Set(LESSON_CONFIG.modules.map((m) => m.number));
    for (const s of YARD.steps) if (s.module !== undefined) expect(numbers.has(s.module), s.id).toBe(true);
    expect(new Set(YARD.steps.map((s) => s.id)).size).toBe(YARD.steps.length);
  });
  it('every round of every step is a function (each registers its solver when it runs: the walk plays them)', () => {
    for (const s of YARD.steps) for (const r of s.rounds) expect(typeof r, s.id).toBe('function');
  });
  it('the next lesson is the unit’s lesson 3', () => {
    expect(YARD.next.path).toBe('/courses/college/3e/nombres_calculs/difference-de-deux-carres');
  });
});
