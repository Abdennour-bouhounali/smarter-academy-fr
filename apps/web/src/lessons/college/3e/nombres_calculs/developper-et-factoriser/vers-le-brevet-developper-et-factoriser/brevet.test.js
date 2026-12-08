import { describe, expect, it } from 'vitest';
import { compile, identical, lettersOf, shown, value } from './algebra';
import { UNIT } from './brevet';
import { ROUNDS } from './manips';
import { LESSON_CONFIG } from './lesson.config';

/**
 * « Vers le brevet — Développer et factoriser » — every expression of `brevet.js` and of its manipulations, checked BY
 * CODE (`algebra.js` expands nothing by hand: it evaluates both sides on a grid of values of every letter).
 */
const N = (s) => s.replace(/ | /g, ' ');
/** The LaTeX of a `$…$` formula as the student reads it. */
const plain = (tex) =>
  tex
    .replace(/\\times/g, '×')
    .replace(/\^2/g, '²')
    .replace(/-/g, '−');
const formulas = (text) => [...N(text).matchAll(/\$([^$]+)\$/g)].map((m) => plain(m[1]));
/** Every side of « a = b = c » is the same expression. */
const chainHolds = (f) => {
  const sides = f.split('=').map((s) => s.trim());
  return sides.every((s) => identical(s, sides[0]));
};
/** What follows the last `sep` (all of it when there is none). */
const after = (t, sep) => {
  const k = N(t).lastIndexOf(sep);
  return (k < 0 ? N(t) : N(t).slice(k + sep.length)).trim();
};

describe('algebra — an expression as it is read', () => {
  it('reads the French writing: U+2212, ×, ², implicit products, a decimal comma', () => {
    expect(value('(x + 4)(x − 3) − (x² − 5)', { x: 2 })).toBe(-5);
    expect(value('−3x + 4', { x: 2 })).toBe(-2);
    expect(value('(2x)² − 7²', { x: 1 })).toBe(-45);
    expect(value('6 × 0', {})).toBe(0);
    expect(value('12,5', {})).toBe(12.5);
    expect(value('2ab', { a: 3, b: 5 })).toBe(30);
    expect(lettersOf('(a + b)(c + d)', 'n')).toEqual(['a', 'b', 'c', 'd', 'n']);
    expect(shown(-7)).toBe('−7');
  });

  it('tells an identity from an equality that holds for a few values only', () => {
    expect(identical('(x + 3)(x + 2)', 'x² + 5x + 6')).toBe(true);
    expect(identical('a² − b²', '(a + b)(a − b)')).toBe(true);
    expect(identical('(x + 2)²', 'x² + 4')).toBe(false); // equal at x = 0 only
    expect(identical('(a + b)²', 'a² + b²')).toBe(false);
  });

  it('refuses what it cannot read', () => {
    expect(() => compile('x +')).toThrow();
    expect(() => compile('(x + 1')).toThrow();
    expect(() => compile('x = 2')).toThrow();
  });
});

describe('the four lessons of the unit', () => {
  it('are the unit’s four lessons, in order, each with its idea, rule, trap, words and its board gesture', () => {
    expect(UNIT.lessons.map((l) => l.id)).toEqual(['oppose', 'double', 'carres', 'prouver']);
    expect(LESSON_CONFIG.priorKnowledge).toHaveLength(UNIT.lessons.length);
    for (const l of UNIT.lessons) {
      for (const key of ['title', 'short', 'idea', 'rule', 'example', 'trap', 'manip'])
        expect(l[key], `${l.id}.${key}`).toBeTruthy();
      expect(l.words.length).toBeGreaterThanOrEqual(3);
      expect(typeof l.Manip).toBe('function');
      expect(l.oneAtATime, 'the board is one engine per page').toBe(true);
      expect(ROUNDS[l.id].length, `${l.id}: a gesture, then « Encore »`).toBeGreaterThanOrEqual(2);
    }
  });

  it('every formula of a tile, a rule and an example is an identity', () => {
    let n = 0;
    for (const l of UNIT.lessons)
      for (const text of [l.short, l.rule, l.example])
        for (const f of formulas(text)) {
          expect(chainHolds(f), `${l.id}: ${f}`).toBe(true);
          n += 1;
        }
    expect(n).toBe(13);
  });

  it('every trap names an equality that does NOT hold, and its right form', () => {
    const [oppose, double, carres, prouver] = UNIT.lessons;
    const pairs = (l) => formulas(l.trap);
    const [a1, b1] = pairs(oppose);
    expect(identical(a1, b1)).toBe(false);
    expect(identical(a1, '−2x − 3')).toBe(true);
    const [a2, b2] = pairs(double);
    expect(identical(a2, b2)).toBe(false);
    const [sq, pa, pb] = pairs(carres);
    expect(identical(sq, '(2x)² − 7²')).toBe(true); // the sides 2x and 7 the trap names
    expect(N(carres.trap)).toContain('a vaut 2x et b vaut 7');
    expect(identical(pa, pb)).toBe(false);
    const [r4, w4] = pairs(prouver);
    const program = (x) => (x + 3) * 2; // « ajouter 3 puis multiplier par 2 »
    for (const x of [-2, 0, 1, 4]) expect(value(r4, { x })).toBe(program(x));
    expect(identical(r4, w4)).toBe(false);
  });

  it('the examples written in the words hold', () => {
    expect(identical('−(3x − 2)', '−3x + 2')).toBe(true); // opposé
    expect(identical('6x − 2x', '4x')).toBe(true); // réduire
    expect(identical('(x + 1)(x + 3)', 'x² + 4x + 3')).toBe(true); // développer
    expect(identical('x² − 16', '(x + 4)(x − 4)')).toBe(true); // factoriser
    expect([7 ** 2, value('(2x)²', { x: 3 })]).toEqual([49, value('4x²', { x: 3 })]); // carré
    const words = UNIT.lessons.flatMap((l) => l.words.map((w) => N(w.d)));
    for (const s of ['3x − 2 est −3x + 2', '6x − 2x = 4x', 'devient x² + 4x + 3', 'devient (x + 4)(x − 4)'])
      expect(
        words.some((d) => d.includes(s)),
        s,
      ).toBe(true);
  });

  it('the map joins lessons of the unit, and every link has its words', () => {
    const ids = UNIT.lessons.map((l) => l.id);
    expect(Object.keys(UNIT.map.tiles).sort()).toEqual([...ids].sort());
    for (const link of UNIT.map.links) {
      const [from, to] = link.id.split('-');
      expect(ids).toContain(from);
      expect(ids).toContain(to);
      expect(UNIT.links[link.id]).toBeTruthy();
    }
  });
});

describe('the gestures of the board', () => {
  it('« nommer » : the sides squared give the two areas, and the factorisation holds', () => {
    for (const r of ROUNDS.carres.filter((x) => x.namer)) {
      const { expr, t1, t2, A, B, chips } = r.namer;
      expect(identical(`(${A})²`, t1)).toBe(true);
      expect(identical(`(${B})²`, t2)).toBe(true);
      expect(N(expr)).toBe(`${t1} − ${t2}`);
      expect(identical(expr, r.namer.result)).toBe(true);
      expect(chips).toContain(A);
      expect(chips).toContain(B);
      // every other chip is a trap, not a second right side
      for (const c of chips.filter((v) => v !== A && v !== B)) {
        expect(identical(`(${c})²`, t1) || identical(`(${c})²`, t2), c).toBe(false);
      }
    }
  });

  it('« démasquer » : the cheater’s equality is false, one offered value saves it, another unmasks it', () => {
    for (const { cheat } of ROUNDS.prouver) {
      const [fl, gl, xs] = cheat;
      expect(identical(fl, gl)).toBe(false);
      const agree = xs.filter((x) => value(fl, { x }) === value(gl, { x }));
      expect(agree.length, `${fl} = ${gl}`).toBeGreaterThanOrEqual(1);
      expect(agree.length).toBeLessThan(xs.length);
    }
    expect(value('(x + 2)²', { x: 0 })).toBe(value('x² + 4', { x: 0 })); // « x = 0 ne prouve rien »
  });

  it('« couper » : the terrace’s sides are what the round says', () => {
    for (const { cols, rows } of ROUNDS.double) {
      for (const atoms of [cols, rows]) expect(atoms[0]).toBe('x');
      const p = `(x + ${cols.length - 1})(x + ${rows.length - 1})`;
      expect(identical(p, `x² + ${cols.length + rows.length - 2}x + ${(cols.length - 1) * (rows.length - 1)}`)).toBe(
        true,
      );
    }
  });
});

describe('the two solved exercises', () => {
  const [reduire, factoriser] = UNIT.solved;

  it('each line to choose has exactly one right option, and a reason for every other one', () => {
    for (const ex of UNIT.solved) {
      expect(typeof ex.picture.draw).toBe('function');
      expect(N(ex.text)).toContain(ex.picture.start);
      expect(ex.picture.forms).toHaveLength(ex.lines.length);
      for (const l of ex.lines) {
        expect(l.ask && l.tag && l.t && l.why).toBeTruthy();
        expect(l.options.filter((o) => o.ok)).toHaveLength(1);
        for (const o of l.options.filter((x) => !x.ok)) expect(o.why).toBeTruthy();
      }
      // the right option is not always the first one
      expect(new Set(ex.lines.map((l) => l.options.findIndex((o) => o.ok))).size).toBeGreaterThan(1);
    }
  });

  it('A = (x + 4)(x − 3) − (x² − 5): every line equals A, every other option does not', () => {
    const A = reduire.picture.start;
    reduire.picture.forms.forEach((f, k) => {
      expect(identical(f, A), f).toBe(true);
      expect(identical(after(reduire.lines[k].t, 'A = '), A)).toBe(true);
    });
    const [l1, l2, l3] = reduire.lines;
    for (const o of l1.options) expect(identical(o.t, '(x + 4)(x − 3)'), o.t).toBe(o.ok);
    for (const o of [...l2.options, ...l3.options]) expect(identical(after(o.t, '= '), A), o.t).toBe(o.ok);
    expect(identical(A, 'x − 7')).toBe(true);
  });

  it('E = (x + 5)² − 9: a and b, the factorisation, its reduction, E(−2)', () => {
    const E = factoriser.picture.start;
    factoriser.picture.forms.filter(Boolean).forEach((f) => expect(identical(f, E), f).toBe(true));
    const [l1, l2, l3, l4] = factoriser.lines;
    for (const o of l1.options) {
      const [, a, b] = N(o.t).match(/a = (.+) et b = (.+)/);
      expect(identical(`(${a})² − (${b})²`, E), o.t).toBe(o.ok);
    }
    for (const o of [...l2.options, ...l3.options]) expect(identical(o.t, E), o.t).toBe(o.ok);
    expect(identical(after(l2.t, 'E = '), E) && identical(after(l3.t, 'E = '), E)).toBe(true);
    // x = −2 in the factorised form: the factors, then the product
    const x = factoriser.picture.focus;
    expect(x).toBe(-2);
    const [f1, f2] = [value('x + 8', { x }), value('x + 2', { x })];
    for (const o of l4.options) {
      const [, p, q, r] = N(o.t).match(/(.+) × (.+) = (.+)/);
      const right = Number(p) === f1 && Number(q) === f2 && Number(r) === value(E, { x });
      expect(right && Number(p) * Number(q) === Number(r), o.t).toBe(o.ok);
    }
    expect(N(l4.t)).toBe(`Pour x = −2 : E = (−2 + 8)(−2 + 2) = ${f1} × ${f2} = ${value(E, { x })}`);
    expect(value('3² − 9', {})).toBe(value(E, { x })); // the reason after the line
  });
});

describe('the quick quiz', () => {
  const ids = UNIT.lessons.map((l) => l.id);
  /** The expression each question asks about, as the right answer must equal it. */
  const asked = (q) => {
    const t = N(q.q);
    if (t.startsWith('L’opposé de')) return `−(${t.match(/L’opposé de (.+) est…/)[1]})`;
    if (t.includes(' : ')) return after(t, ' : ');
    return null;
  };

  it('eleven questions — the prototype’s six and its chest’s five — one right answer each, a lesson of the unit', () => {
    expect(UNIT.quiz).toHaveLength(11);
    for (const q of UNIT.quiz) {
      expect(q.choices.filter((c) => c.ok)).toHaveLength(1);
      expect(ids).toContain(q.lesson);
      expect(q.why).toBeTruthy();
    }
    for (const id of ids)
      expect(
        UNIT.quiz.some((q) => q.lesson === id),
        id,
      ).toBe(true);
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
  });

  it('a question on an expression: the right choice equals it, no other choice does', () => {
    let n = 0;
    for (const q of UNIT.quiz) {
      const e = asked(q);
      if (!e || N(q.q).includes('affirme')) continue;
      for (const c of q.choices) expect(identical(c.t, e), `${q.q} → ${c.t}`).toBe(c.ok);
      n += 1;
    }
    expect(n).toBe(9);
  });

  it('the program and the cheater', () => {
    const program = UNIT.quiz.find((q) => N(q.q).startsWith('« Ajouter 4'));
    for (const c of program.choices) {
      const ok = [-3, 0, 1, 2, 7].every((x) => value(c.t, { x }) === (x + 4) * 3);
      expect(ok, c.t).toBe(c.ok);
    }
    const cheater = UNIT.quiz.find((q) => N(q.q).includes('affirme'));
    const [, fl, gl] = N(cheater.q).match(/affirme : (.+) = (.+)\. Quelle/);
    for (const c of cheater.choices) {
      const x = Number(after(c.t, '= ').replace('−', '-'));
      expect(value(fl, { x }) !== value(gl, { x }), c.t).toBe(c.ok);
    }
    expect([value('(3 − 1)²', {}), value('3² − 1', {})]).toEqual([4, 8]); // its reason
  });
});
