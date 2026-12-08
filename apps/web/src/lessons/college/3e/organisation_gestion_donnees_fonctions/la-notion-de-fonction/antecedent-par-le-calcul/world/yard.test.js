// Lesson `antecedent-par-le-calcul` in « La galerie des nombres » (`number-gallery`): every number the student reads
// or must find is COMPUTED — checked here against values computed independently, by plain arithmetic, and every
// machine level is passed through the world's own rules (they throw on data the machines cannot play).
import { describe, it, expect } from 'vitest';
import { answerOf, acceptHoles, fnOf, productOf, checkOf } from '../../../../../../common/gameworld/numberGallery';
import { gateOf, layout } from '../../../../../../common/gameworld/numberGallery/rules';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { BREVET, CHECKS, GATES, PIPES, PRODUCTS, PROG, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from './index';
import { LESSON_CONFIG } from '../lesson.config';

const near = (a, b) => Math.abs(a - b) < 1e-9;
/** Plain f(x) of a two-operation function, with no helper of the world. */
const run = (ops, x) => ops.reduce((v, [k, n]) => ({ times: v * n, plus: v + n, minus: v - n, div: v / n })[k], x);
const id = ([k, n]) => `${k}${n}`;
const UNDO = { times: 'div', div: 'times', plus: 'minus', minus: 'plus' };

describe('« Le ticket à l’envers »: the pipes', () => {
  const pipes = [...PIPES, ...CHECKS.filter((l) => l.mode === 'pipe')];
  it('the antecedents 7 menus, 6 parties, 2,5 heures, 2,5 litres', () => {
    expect(pipes.map((l) => [l.fn.name, l.target])).toEqual([
      ['g', 31],
      ['p', 32],
      ['m', 20],
      ['j', 16],
    ]);
    const plain = [(31 - 3) / 4, (32 + 4) / 6, (20 - 5) / 6, (16 - 1) / 6];
    expect(plain).toEqual([7, 6, 2.5, 2.5]);
    pipes.forEach((l, i) => {
      const F = fnOf(l.fn);
      expect(near(F.antecedent(l.target), plain[i]), l.cap).toBe(true);
      expect(near(run(l.fn.ops, plain[i]), l.target), l.cap).toBe(true);
    });
  });
  it('every pipe is playable: an integer or one-decimal antecedent, four different tokens', () => {
    for (const l of pipes) {
      const x = fnOf(l.fn).antecedent(l.target);
      expect(near(x * 10, Math.round(x * 10)), l.cap).toBe(true);
      const undo = l.fn.ops.map(([k, n]) => [UNDO[k], n]);
      expect(new Set([...undo, ...l.fn.ops].map(id)).size, l.cap).toBe(4);
    }
  });
  it('undoing in the wrong order never gives the order back: the forward check shows it', () => {
    for (const l of pipes) {
      const [first, last] = l.fn.ops.map(([k, n]) => [UNDO[k], n]);
      const wrong = run([first, last], l.target); // the first module undone first
      expect(near(run(l.fn.ops, wrong), l.target), l.cap).toBe(false);
    }
    expect(
      run(
        [
          ['div', 4],
          ['minus', 3],
        ],
        31,
      ),
    ).toBe(4.75);
    expect(run(G4, 4.75)).toBe(22);
  });
});
const G4 = [
  ['times', 4],
  ['plus', 3],
];

describe('« Les deux arrêts »: the products', () => {
  it('h(x) = (x − 3)(2x + 8) stops at 3 and −4; q(x) = (2x − 10)(x + 2) at 5 and −2 — and nowhere else on the grid', () => {
    const want = [
      [3, -4],
      [5, -2],
    ];
    PRODUCTS.forEach((l, i) => {
      const p = productOf(l);
      expect(p.zeros, l.cap).toEqual(want[i]);
      const h = (x) => l.factors.reduce((t, [a, b]) => t * (a * x + b), 1);
      for (let x = l.min; x <= l.max; x += l.step) expect(h(x) === 0, `${l.name}(${x})`).toBe(want[i].includes(x));
    });
    expect((3 - 3) * (2 * 3 + 8)).toBe(0);
    expect((-4 - 3) * (2 * -4 + 8) === 0).toBe(true);
    expect((2 * 5 - 10) * (5 + 2)).toBe(0);
  });
});

describe('« Vérifier une lecture »: the checks', () => {
  it('v(5) = 3 × 5 + 4 = 19: exact; j(2,4) = 6 × 2,4 + 1 = 15,4: approximate, the exact one is 2,5', () => {
    const [c1, c2] = CHECKS.filter((l) => l.mode === 'check').map((l) => checkOf(l.fn, l.target, l.read));
    expect(c1.out).toBe(3 * 5 + 4);
    expect(c1.exact).toBe(true);
    expect(near(c2.out, 15.4)).toBe(true);
    expect(c2.exact).toBe(false);
    expect(near(c2.x, (16 - 1) / 6)).toBe(true);
    // the approximate check is followed by the pipe on the same function and target
    expect(CHECKS.map((l) => l.mode)).toEqual(['check', 'check', 'pipe']);
    expect(CHECKS[2].fn).toBe(CHECKS[1].fn);
    expect(CHECKS[2].target).toBe(CHECKS[1].target);
  });
});

describe('« Les portiques »', () => {
  it('three puzzles, each with exactly one path', () => {
    const ends = GATES.map((g) => {
      const o = gateOf(g);
      const [i, j] = o.path;
      return run([g.banks[0][i], g.banks[1][j]], g.start);
    });
    expect(ends).toEqual(GATES.map((g) => g.target));
    expect(
      run(
        [
          ['times', 4],
          ['plus', 3],
        ],
        3,
      ),
    ).toBe(15);
    expect(
      run(
        [
          ['minus', 3],
          ['div', 4],
        ],
        31,
      ),
    ).toBe(7);
    expect(
      run(
        [
          ['div', 5],
          ['times', 3],
        ],
        20,
      ),
    ).toBe(12);
    expect(YARD.gates).toBe(GATES);
  });
});

describe('the written answers and the exam sheet', () => {
  it('5x + 8 = 48: 5x = 40, x = 8; (x + 6)(3x − 12) = 0: −6 or 4; f(3) = 17, exact 3,5', () => {
    expect(answerOf(WRITTEN.remonter.template)).toEqual([48 - 8, (48 - 8) / 5]);
    expect(W1.target).toBe(48);
    expect(answerOf(WRITTEN.produit.template)).toEqual([-6, 12 / 3]);
    expect(W2.factors).toEqual([
      [1, 6],
      [3, -12],
    ]);
    expect(answerOf(WRITTEN.verifier.template)).toEqual([2 * 3 + 11, (18 - 11) / 2]);
    expect(W3.read).toBe(3);
  });
  it('Lina’s programme (3x − 12)(x + 2): P(6) = 48; 0 for −2 and 4; Tom’s 3x − 12 = 39 gives 51, then 17', () => {
    expect(PROG).toEqual({ a: 3, b: 12, d: 2, read: 6, tom: 39 });
    expect(BREVET.parts.map((p) => answerOf(p.template))).toEqual([
      [(3 * 6 - 12) * (6 + 2)],
      [-2, 4],
      [39 + 12, (39 + 12) / 3],
    ]);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['verifier', 'produit', 'remonter']);
  });
  it('each claim holds exactly for the right answer', () => {
    const all = [...Object.values(WRITTEN), ...BREVET.parts];
    for (const w of all) {
      const right = answerOf(w.template);
      const label = w.prompt ?? w.q;
      expect(acceptHoles(w.template, right), label).toBe(true);
      expect(verifyClaim(w.evidence(right).claim), label).toBe(true);
      const off = right.map((v, i) => (i === 0 ? v + 1 : v));
      expect(acceptHoles(w.template, off), label).toBe(false);
      expect(verifyClaim(w.evidence(off).claim), label).toBe(false);
      if (right.length > 1) {
        const last = right.map((v, i) => (i === right.length - 1 ? v + 1 : v));
        expect(verifyClaim(w.evidence(last).claim), label).toBe(false);
      }
    }
    // the exact antecedent 3,5 typed as 3,4 is not claimed
    expect(verifyClaim(WRITTEN.verifier.evidence([17, 3.4]).claim)).toBe(false);
  });
});

describe('the warm-up and the runs', () => {
  /** True when `text` names the number `v` as a whole token (7 is not in 17 nor in 7,5). */
  const names = (text, v) => new RegExp(`(^|[^\\d,{}])${String(v).replace('-', '-?')}(?![\\d]|\\{,\\})`).test(text);
  it('each question: three different answers, a known skill, and a sentence for each wrong one that never names the right one', () => {
    for (const q of QUIZ) {
      expect(new Set(q.o).size, q.q).toBe(3);
      expect(SKILLS[q.skill], q.skill).toBeTruthy();
      expect(q.no, q.q).toHaveLength(3);
      const n = q.o[q.a].match(/^\$(-?\d+)\$$/);
      q.no.forEach((s, k) => {
        if (k === q.a) return;
        expect(s.length, q.q).toBeGreaterThan(10);
        if (n) expect(names(s, n[1]), `${q.q} — ${s}`).toBe(false);
      });
    }
    for (const s of Object.values(SKILLS)) for (const m of s.more) expect(new Set(m.o).size, m.q).toBe(3);
  });
  it('the plain check of the warm-up: 23 − 9 = 14; 3 × 7 − 5 = 16', () => {
    expect(QUIZ[0].o[QUIZ[0].a]).toBe(`$${23 - 9}$`);
    expect(QUIZ[1].o[QUIZ[1].a]).toBe(`$${(16 + 5) / 3}$`);
  });
  it('every generator gives fair waves: three different answers, one right, no reason that shows the right one', () => {
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (const [kind, gen] of Object.entries(GENERATORS)) {
      let made = 0;
      for (let i = 0; i < 300; i++) {
        const w = gen(rand, { key: 'k' });
        if (!w) continue;
        made++;
        expect(new Set(w.o).size, `${kind}: ${w.q}`).toBe(3);
        const right = w.o.filter((_, n) => isRight(w, n));
        expect(right, kind).toHaveLength(1);
        w.why.forEach((y, n) => {
          if (n !== w.good) expect(y.includes(right[0]), `${kind}: ${y}`).toBe(false);
        });
      }
      expect(made, kind).toBeGreaterThan(100);
    }
  });
  it('the waves compute right: x + b = c, ax = c, ax + b = c, the two zeros, the image compared', () => {
    let seed = 3;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 200; i++) {
      const d = GENERATORS.defaire(rand, { key: 'k' });
      if (d) {
        const right = d.o[d.good];
        const plus = d.q.match(/x \+ (\d+) = (\d+)/);
        const times = d.q.match(/(\d+)x = (\d+)/);
        if (plus) expect(right).toBe(`$x = ${plus[2] - plus[1]}$`);
        else expect(right).toBe(`$x = ${times[2] / times[1]}$`);
      }
      const a = GENERATORS.affine(rand, { key: 'k' });
      if (a) expect(a.o[a.good]).toBe(`$x = ${(a.b - Number(a.q.match(/x \+ (\d+)/)[1])) / a.a}$`);
      const z = GENERATORS.zeros(rand, { key: 'k' });
      if (z) expect(z.o[z.good]).toBe(`$x = ${z.a} \\text{ ou } x = ${-z.b}$`);
      const v = GENERATORS.verif(rand, { key: 'k' });
      if (v) {
        const shown = Number(v.q.match(/= (\d+)\$/)[1]);
        expect(v.o[v.good]).toBe(shown === v.b ? 'oui' : 'non');
      }
    }
  });
});

describe('the typography of every sentence', () => {
  const strings = [];
  const walk = (x) => {
    if (typeof x === 'string') strings.push(x);
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && Object.getPrototypeOf(x) === Object.prototype) Object.values(x).forEach(walk);
  };
  walk(YARD);
  walk(WRITTEN);
  walk(BREVET);
  const prose = (s) => s.split(/\$[^$]*\$/).join(' ');
  it('formulas closed, French spaces, ’, euros after a no-break space, no formula inside *emphasis*, never « faux »', () => {
    expect(strings.length).toBeGreaterThan(100);
    for (const s of strings) {
      expect((s.match(/\$/g) ?? []).length % 2, s).toBe(0);
      const p = prose(s);
      expect(p, s).not.toMatch(/'/);
      expect(p, s).not.toMatch(/ [:;?!]/);
      expect(p, s).not.toMatch(/[^ ]€/);
      const stars = s.split('*');
      expect(stars.length % 2, s).toBe(1); // every *emphasis* closed
      expect(
        stars.filter((_, i) => i % 2).some((e) => e.includes('$')),
        s,
      ).toBe(false);
      expect(s.toLowerCase(), s).not.toMatch(/\bfaux\b/);
      expect(s, s).not.toMatch(/\d\.\d/); // a decimal comma, never a point
    }
  });
});

describe('the lesson the platform reads', () => {
  it('three keys, one per learning point, each on the reverse machine; a place for each step', () => {
    const keys = YARD.steps.filter((s) => s.key);
    expect(keys.map((s) => s.key.id)).toEqual(['remonter', 'produit', 'verifier']);
    expect(keys.every((s) => s.machine?.kind === 'reverse')).toBe(true);
    expect(YARD.steps.find((s) => s.id === 'k1').machine.levels.map((l) => l.mode)).toEqual(['pipe', 'pipe', 'pipe']);
    expect(YARD.steps.find((s) => s.id === 'k2').machine.levels.map((l) => l.mode)).toEqual(['product', 'product']);
    expect(layout(YARD.steps, { gates: true }).steps).toHaveLength(YARD.steps.length);
    expect(lesson.yard).toBe(YARD);
    const modules = YARD.steps.map((s) => s.module).filter(Number.isInteger);
    expect(modules.every((n) => LESSON_CONFIG.modules.some((m) => m.number === n))).toBe(true);
  });
});
