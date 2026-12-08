// The scene kind `recipe` — its pure part: every slip computed again by hand, the tray that is opened where a wrong
// announcement fails, the film of a launch (closed trays when he is right, plants counted when he is not), the words
// (what a tray counts against HIS number, never the answer), the data the scene refuses.
import { describe, expect, it } from 'vitest';
import { typographyErrors } from '../../kit/authoring/test/suites';
import {
  askTex,
  checkRecipe,
  exprTex,
  formOf,
  HANDLES,
  holdTex,
  letterOf,
  mustChoose,
  numbersOf,
  outcomeOf,
  playOf,
  rowsCount,
  rowsForm,
  rowsTex,
  rowTex,
  runWords,
  setHandle,
  startHis,
  statesOf,
  stepWords,
  valueOf,
  winOf,
} from './recipe';

const G = (kind, more = {}) => ({ kind, ...more });
const PT = [
  ['plus', 3],
  ['times', 2],
]; // (x + 3) × 2
const TP = [
  ['times', 2],
  ['plus', 6],
]; // 2x + 6
const T3 = [
  ['times', 2],
  ['plus', 3],
]; // 2x + 3
const X3 = [
  ['times', 3],
  ['plus', 1],
]; // 3x + 1
const LONG = [
  ['times', 2],
  ['plus', 1],
  ['times', 3],
]; // 3(2x + 1)

describe('the kind `recipe`: a slip is a programme played on the bench', () => {
  it('a slip is played step by step, from one closed tray: each step acts on everything', () => {
    expect(statesOf(PT)).toEqual([
      [1, 0],
      [1, 3],
      [2, 6],
    ]);
    expect(formOf(PT)).toEqual([2, 6]);
    expect(formOf(T3)).toEqual([2, 3]);
    expect(formOf(LONG)).toEqual([6, 3]);
    expect(
      formOf([
        ['plus', 5],
        ['minus', 2],
        ['times', 3],
      ]),
    ).toEqual([3, 9]);
    expect(numbersOf(PT, 4)).toEqual([4, 7, 14]);
    expect(valueOf(LONG, 2)).toBe(15);
    for (const x of [0, 1, 5]) expect(valueOf(PT, x)).toBe((x + 3) * 2);
  });

  it('the expression keeps the order of the steps; the words of a step are the slip’s', () => {
    expect(exprTex(PT)).toBe('2(x + 3)');
    expect(exprTex(TP)).toBe('2x + 6');
    expect(exprTex(LONG)).toBe('3(2x + 1)');
    expect(
      exprTex([
        ['times', 2],
        ['times', 3],
      ]),
    ).toBe('3 \\times 2x');
    expect(
      exprTex([
        ['plus', 4],
        ['times', 3],
        ['minus', 5],
      ]),
    ).toBe('3(x + 4) - 5');
    expect(stepWords(['plus', 3])).toBe('Ajoute 3 pots.');
    expect(stepWords(['minus', 1])).toBe('Retire 1 pot.');
    expect(stepWords(['times', 2])).toBe('Double tout.');
    expect(stepWords(['times', 3])).toBe('Triple tout.');
    expect(stepWords(['times', 4])).toBe('Multiplie tout par 4.');
    expect(letterOf('hold')).toBe('x');
    expect(letterOf('equal')).toBe('n');
  });

  it('`hold`: the right bench is played with the tray closed; another one opens a tray that shows it', () => {
    expect(HANDLES.hold).toEqual(['a', 'b']);
    expect(startHis(G('hold'))).toEqual({ a: 0, b: 0 });
    expect(winOf(G('hold'), [PT, 4])).toEqual({ a: 2, b: 6 });
    const won = outcomeOf(G('hold'), [PT, 4], { a: 2, b: 6 });
    expect(won).toMatchObject({ ok: true, X: 4, values: [2, 6] });
    const film = playOf(G('hold'), [PT, 4], { a: 2, b: 6 }, won);
    expect(film.map((f) => f.bench)).toEqual([
      [1, 0],
      [1, 3],
      [2, 6],
    ]);
    expect(film.map((f) => f.step)).toEqual([-1, 0, 1]);
    expect(film.every((f) => f.opened === null && f.card === 'A')).toBe(true);
    expect(runWords(G('hold'), [PT, 4], won)).toContain('$2(x + 3) = 2x + 6$');
    expect(runWords(G('hold'), [PT, 4], won)).toContain('les pots aussi');
    expect(holdTex(G('hold'), [PT, 4], won, { a: 2, b: 6 })).toBe('2(x + 3) = 2x + 6');
    expect(holdTex(G('hold'), [TP, 4], outcomeOf(G('hold'), [TP, 4], { a: 2, b: 6 }), { a: 2, b: 6 })).toBe('2x + 6');
    // the pots not doubled: 2x + 3
    const off = outcomeOf(G('hold'), [PT, 4], { a: 2, b: 3 });
    expect(off).toMatchObject({ ok: false, X: 4, mine: 11, count: 14 });
    const seen = playOf(G('hold'), [PT, 4], { a: 2, b: 3 }, off);
    expect(seen.map((f) => f.bench)).toEqual([
      [0, 4],
      [0, 7],
      [0, 14],
    ]);
    expect(seen.every((f) => f.opened === 4)).toBe(true);
    const said = runWords(G('hold'), [PT, 4], off);
    expect(said).toContain('La fiche donne $14$ plants');
    expect(said).toContain('ton annonce en compte $11$');
    expect(said).not.toMatch(/2x \+ 6|x \+ 3|barquettes/);
    expect(holdTex(G('hold'), [PT, 4], off, { a: 2, b: 3 })).toBe('x = 4\\text{ :}\\quad 11 \\neq 14');
    // an announcement that fits the first tray by chance: the tape takes the next one
    const luck = outcomeOf(G('hold'), [PT, 4], { a: 3, b: 2 });
    expect(luck.ok).toBe(false);
    expect(luck.X).toBe(5);
    expect(luck.mine).not.toBe(luck.count);
    expect(askTex(G('hold'), [PT, 4], { a: 1, b: 3 })).toBe('\\text{la fiche donne}\\quad 1x + 3\\;?');
  });

  it('`twin`: the same reduced form proves it — his two benches AND his word', () => {
    const Q = [PT, TP, 3];
    expect(startHis(G('twin')).v).toBe(-1);
    expect(mustChoose(G('twin'), startHis(G('twin')))).toBe(true);
    expect(mustChoose(G('twin'), { ...startHis(G('twin')), v: 1 })).toBe(false);
    expect(mustChoose(G('hold'), { a: 0, b: 0 })).toBe(false);
    expect(winOf(G('twin'), Q)).toEqual({ a1: 2, b1: 6, a2: 2, b2: 6, v: 0 });
    expect(winOf(G('twin'), [PT, T3, 3]).v).toBe(1);
    const his = { a1: 2, b1: 6, a2: 2, b2: 6, v: 0 };
    const won = outcomeOf(G('twin'), Q, his);
    expect(won).toMatchObject({ ok: true, same: true, values: [2, 6, 2, 6, 0] });
    const film = playOf(G('twin'), Q, his, won);
    expect(film.every((f) => f.opened === null)).toBe(true);
    expect(film.at(-1).chip).toEqual({ A: '2x + 6', B: '2x + 6' });
    expect(film.filter((f) => f.card === 'A').length).toBe(3);
    expect(runWords(G('twin'), Q, won)).toContain('C’est prouvé');
    expect(holdTex(G('twin'), Q, won, his)).toBe('2(x + 3) = 2x + 6 \\qquad 2x + 6');
    expect(rowTex(G('twin'), Q, won, his)).toBe('2x + 6 = 2x + 6');
    // the right forms, the wrong word: nothing is opened, his own forms answer
    const shy = outcomeOf(G('twin'), Q, { ...his, v: 1 });
    expect(shy).toMatchObject({ ok: false, why: 'word', same: true });
    expect(playOf(G('twin'), Q, { ...his, v: 1 }, shy).every((f) => f.opened === null)).toBe(true);
    expect(runWords(G('twin'), Q, shy)).toContain('Tes deux écritures sont les mêmes');
    // Inès's pots not doubled: her slip alone is played on an opened tray
    const offA = outcomeOf(G('twin'), Q, { ...his, b1: 3, v: 1 });
    expect(offA).toMatchObject({ ok: false, why: 'form', card: 'A', X: 3, mine: 9, count: 12 });
    const seen = playOf(G('twin'), Q, { ...his, b1: 3, v: 1 }, offA);
    expect(new Set(seen.map((f) => f.card))).toEqual(new Set(['A']));
    expect(seen.at(-1).chip).toEqual({ A: '12' });
    expect(runWords(G('twin'), Q, offA)).toContain('La fiche d’Inès donne $12$ plants');
    expect(runWords(G('twin'), Q, offA)).not.toMatch(/2x \+ 6/);
    expect(outcomeOf(G('twin'), Q, { ...his, a2: 3 })).toMatchObject({ why: 'form', card: 'B' });
    // two slips that differ: « pas toujours » wins; « toujours pareil » meets a tray where they differ
    const D = [PT, T3, 3];
    const hd = { a1: 2, b1: 6, a2: 2, b2: 3, v: 1 };
    expect(outcomeOf(G('twin'), D, hd)).toMatchObject({ ok: true, same: false });
    expect(runWords(G('twin'), D, outcomeOf(G('twin'), D, hd))).toContain('$2x + 6$ et $2x + 3$');
    expect(rowTex(G('twin'), D, outcomeOf(G('twin'), D, hd), hd)).toBe('2x + 6 \\neq 2x + 3');
    const bold = outcomeOf(G('twin'), D, { ...hd, v: 0 });
    expect(bold).toMatchObject({ ok: false, why: 'word', same: false, X: 3, counts: [12, 9] });
    expect(playOf(G('twin'), D, { ...hd, v: 0 }, bold).at(-1).chip).toEqual({ A: '12', B: '9' });
    expect(holdTex(G('twin'), D, bold, hd)).toBe('x = 3\\text{ :}\\quad 12 \\neq 9');
  });

  it('`counter`: one tray for which the two slips differ refutes « toujours pareil »; one that agrees proves nothing', () => {
    const Q = [T3, X3]; // 2x + 3 and 3x + 1 agree for x = 2 only
    expect(valueOf(T3, 2)).toBe(valueOf(X3, 2));
    expect(startHis(G('counter'))).toEqual({ x: 1, l: 0, r: 0 });
    const agree = outcomeOf(G('counter'), Q, { x: 2, l: 7, r: 7 });
    expect(agree).toMatchObject({ ok: false, open: true, refuted: false });
    expect(runWords(G('counter'), Q, agree)).toContain('ne prouve rien');
    const won = outcomeOf(G('counter'), Q, { x: 1, l: 5, r: 4 });
    expect(won).toMatchObject({ ok: true, open: false, L: 5, R: 4, values: [1, 5, 4] });
    expect(runWords(G('counter'), Q, won)).toContain('Un seul contre-exemple suffit');
    const film = playOf(G('counter'), Q, { x: 1, l: 5, r: 4 }, won);
    expect(film.every((f) => f.opened === 1)).toBe(true);
    expect(film.at(-1).chip).toEqual({ A: '5', B: '4' });
    const slip = outcomeOf(G('counter'), Q, { x: 1, l: 5, r: 5 });
    expect(slip).toMatchObject({ ok: false, open: false });
    expect(runWords(G('counter'), Q, slip)).toContain('la fiche de Malik ne donne pas ton nombre');
    expect(runWords(G('counter'), Q, slip)).not.toMatch(/\$4\$/);
    expect(runWords(G('counter'), Q, outcomeOf(G('counter'), Q, { x: 1, l: 0, r: 0 }))).toContain('aucune des deux');
    expect(winOf(G('counter'), Q)).toEqual({ x: 0, l: 3, r: 1 });
    expect(holdTex(G('counter'), Q, won, { x: 1, l: 5, r: 4 })).toBe('x = 1\\text{ :}\\quad 5 \\neq 4');
  });

  it('`rows` and `equal`: whole numbers that follow one another — n, n + 1, n + 2', () => {
    expect(rowsForm(3)).toEqual([3, 3]);
    expect(rowsForm(2)).toEqual([2, 1]);
    expect(rowsForm(4)).toEqual([4, 6]);
    expect(rowsForm(5)).toEqual([5, 10]);
    expect(rowsCount(3, 4)).toBe(4 + 5 + 6);
    expect(rowsTex(3)).toBe('n + (n + 1) + (n + 2)');
    const won = outcomeOf(G('rows'), [3, 4], { a: 3, b: 3 });
    expect(won).toMatchObject({ ok: true, values: [3, 3] });
    const film = playOf(G('rows'), [3, 4], { a: 3, b: 3 }, won);
    expect(film.map((f) => f.lines?.length ?? 0)).toEqual([1, 2, 3, 0]);
    expect(film[2].lines).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
    expect(film.at(-1).bench).toEqual([3, 3]);
    expect(holdTex(G('rows'), [3, 4], won, { a: 3, b: 3 })).toBe('n + (n + 1) + (n + 2) = 3n + 3');
    expect(runWords(G('rows'), [3, 4], won)).toContain('$3n + 3$');
    // 3n + 2: « 0 + 1 + 2 » miscounted
    const off = outcomeOf(G('rows'), [3, 4], { a: 3, b: 2 });
    expect(off).toMatchObject({ ok: false, X: 4, mine: 14, count: 15 });
    const seen = playOf(G('rows'), [3, 4], { a: 3, b: 2 }, off);
    expect(seen[2].lines).toEqual([
      [0, 4],
      [0, 5],
      [0, 6],
    ]);
    expect(seen.at(-1).bench).toEqual([0, 15]);
    expect(runWords(G('rows'), [3, 4], off)).toContain('$n = 4$');
    expect(runWords(G('rows'), [3, 4], off)).not.toMatch(/3n \+ 3/);
    expect(askTex(G('rows'), [3, 4], { a: 3, b: 2 })).toBe('n + (n + 1) + (n + 2) = 3n + 2\\;?');
    // equal rows: 3(n + 1), 5(n + 2)
    expect(winOf(G('equal'), [3, 4])).toEqual({ c: 1 });
    expect(winOf(G('equal'), [5, 2])).toEqual({ c: 2 });
    const even = outcomeOf(G('equal'), [3, 4], { c: 1 });
    expect(even).toMatchObject({ ok: true, mine: 15, count: 15 });
    expect(playOf(G('equal'), [3, 4], { c: 1 }, even).at(-1).lines).toEqual([
      [1, 1],
      [1, 1],
      [1, 1],
    ]);
    expect(runWords(G('equal'), [3, 4], even)).toContain('toujours un multiple de $3$');
    expect(holdTex(G('equal'), [3, 4], even, { c: 1 })).toBe('n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)');
    const odd = outcomeOf(G('equal'), [3, 4], { c: 2 });
    expect(odd).toMatchObject({ ok: false, mine: 18, count: 15 });
    expect(playOf(G('equal'), [3, 4], { c: 2 }, odd).at(-1).lines).toEqual([
      [0, 6],
      [0, 6],
      [0, 6],
    ]);
    expect(runWords(G('equal'), [3, 4], odd)).toContain('en compteraient $18$');
  });

  it('a handle stays in its range; every sentence is French', () => {
    expect(setHandle({ a: 3 }, 'a', 99)).toEqual({ a: 12 });
    expect(setHandle({ c: 3 }, 'c', -4)).toEqual({ c: 0 });
    const same = { v: 1 };
    expect(setHandle(same, 'v', 1)).toBe(same);
    const said = [
      runWords(G('hold'), [PT, 4], outcomeOf(G('hold'), [PT, 4], { a: 2, b: 6 })),
      runWords(G('hold'), [TP, 4], outcomeOf(G('hold'), [TP, 4], { a: 2, b: 6 })),
      runWords(G('hold'), [PT, 4], outcomeOf(G('hold'), [PT, 4], { a: 2, b: 3 })),
      runWords(G('twin'), [PT, TP, 3], outcomeOf(G('twin'), [PT, TP, 3], { a1: 2, b1: 6, a2: 2, b2: 6, v: 0 })),
      runWords(G('twin'), [PT, TP, 3], outcomeOf(G('twin'), [PT, TP, 3], { a1: 2, b1: 6, a2: 2, b2: 6, v: 1 })),
      runWords(G('twin'), [PT, TP, 3], outcomeOf(G('twin'), [PT, TP, 3], { a1: 2, b1: 3, a2: 2, b2: 6, v: 1 })),
      runWords(G('twin'), [PT, T3, 3], outcomeOf(G('twin'), [PT, T3, 3], { a1: 2, b1: 6, a2: 2, b2: 3, v: 1 })),
      runWords(G('twin'), [PT, T3, 3], outcomeOf(G('twin'), [PT, T3, 3], { a1: 2, b1: 6, a2: 2, b2: 3, v: 0 })),
      runWords(G('counter'), [T3, X3], outcomeOf(G('counter'), [T3, X3], { x: 2, l: 7, r: 7 })),
      runWords(G('counter'), [T3, X3], outcomeOf(G('counter'), [T3, X3], { x: 1, l: 5, r: 4 })),
      runWords(G('counter'), [T3, X3], outcomeOf(G('counter'), [T3, X3], { x: 1, l: 5, r: 5 })),
      runWords(G('rows'), [3, 4], outcomeOf(G('rows'), [3, 4], { a: 3, b: 3 })),
      runWords(G('rows'), [3, 4], outcomeOf(G('rows'), [3, 4], { a: 3, b: 2 })),
      runWords(G('equal'), [3, 4], outcomeOf(G('equal'), [3, 4], { c: 1 })),
      runWords(G('equal'), [3, 4], outcomeOf(G('equal'), [3, 4], { c: 2 })),
    ];
    for (const s of said) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b/i.test(s), s).toBe(false);
    }
  });

  it('refuses a greenhouse it cannot play', () => {
    const one =
      (kind, n, more = {}) =>
      () =>
        checkRecipe({ goals: [{ kind, pool: [n], ...more }] });
    expect(one('hold', [PT, 4])).not.toThrow();
    expect(checkRecipe({ goals: [{ kind: 'hold', pool: [[PT, 4]] }] }).host).toBe('Chloé, à la serre');
    expect(one('hold', [[], 4])).toThrow(/one to three steps/);
    expect(one('hold', [[['div', 2]], 4])).toThrow(/plus, minus or times/);
    expect(one('hold', [[['times', 1]], 4])).toThrow(/a step's number/);
    expect(one('hold', [[['minus', 2]], 4])).toThrow(/0 to 30 pots/);
    expect(
      one('hold', [
        [
          ['times', 4],
          ['times', 2],
        ],
        4,
      ]),
    ).toThrow(/6 trays/);
    expect(one('hold', [PT, 9])).toThrow(/2 to 6 seedlings/);
    expect(one('hold', [PT, 4], { once: true })).toThrow(/deals other numbers/);
    expect(() =>
      checkRecipe({
        goals: [
          {
            kind: 'hold',
            pool: [
              [PT, 4],
              [PT, 4],
            ],
          },
        ],
      }),
    ).toThrow(/dealt once/);
    expect(one('twin', [PT, TP, 3])).not.toThrow();
    expect(one('twin', [PT, PT, 3])).toThrow(/two different slips/);
    expect(one('counter', [T3, X3])).not.toThrow();
    expect(one('counter', [PT, TP])).toThrow(/cannot be refuted/);
    expect(one('counter', [PT, T3])).toThrow(/exactly one tray/);
    expect(one('rows', [3, 4])).not.toThrow();
    expect(one('rows', [6, 4])).toThrow(/2 to 5 rows/);
    expect(one('equal', [5, 2])).not.toThrow();
    expect(one('equal', [4, 2])).toThrow(/an odd number of rows/);
    expect(() => checkRecipe({ goals: [{ kind: 'mix', pool: [[PT, 4]] }] })).toThrow(/kind/);
    expect(() => checkRecipe({ goals: [] })).toThrow(/has goals/);
  });
});

describe('recipe: the terms a claim reads', () => {
  const at = (terms, x) => terms.reduce((sum, t) => sum + t.k * t.f.reduce((p, [a, b]) => p * (a * x + b), 1), 0);
  it('the terms compute what the slip computes, for every tray', async () => {
    const { termsOf, valueOf } = await import('./recipe');
    const slips = [
      [
        ['plus', 3],
        ['times', 2],
      ],
      [
        ['times', 2],
        ['plus', 3],
      ],
      [
        ['plus', 4],
        ['times', 2],
        ['minus', 3],
      ],
      [
        ['times', 3],
        ['plus', 2],
        ['times', 2],
      ],
      [
        ['times', 2],
        ['plus', 2],
        ['minus', 1],
      ],
    ];
    for (const steps of slips)
      for (let x = 0; x < 7; x += 1) {
        expect(at(termsOf(steps), x), JSON.stringify(steps)).toBe(valueOf(steps, x));
        expect(at(termsOf(steps, x), 99), JSON.stringify(steps)).toBe(valueOf(steps, x));
      }
    expect(termsOf(slips[0])).toEqual([{ k: 2, f: [[1, 3]] }]);
    expect(termsOf(slips[2])).toEqual([
      { k: 2, f: [[1, 4]] },
      { k: -3, f: [] },
    ]);
    expect(termsOf(slips[3])).toEqual([{ k: 2, f: [[3, 2]] }]);
  });
});

describe('recipe: five rows on the formula line and in the table', () => {
  it('the formula line shortens five rows; the table keeps the reduced sum only', async () => {
    const { askTex, holdTex, outcomeOf, rowTex } = await import('./recipe');
    const rows = { kind: 'rows' };
    const equal = { kind: 'equal' };
    expect(askTex(rows, [5, 2], { a: 5, b: 10 })).toBe('n + (n + 1) + \\dots + (n + 4) = 5n + 10\\;?');
    expect(askTex(rows, [3, 2], { a: 3, b: 3 })).toBe('n + (n + 1) + (n + 2) = 3n + 3\\;?');
    const won = outcomeOf(equal, [5, 2], { c: 2 });
    expect(holdTex(equal, [5, 2], won, { c: 2 })).toBe('n + (n + 1) + \\dots + (n + 4) = 5n + 10 = 5(n + 2)');
    expect(rowTex(equal, [5, 2], won, { c: 2 })).toBe('5n + 10 = 5(n + 2)');
    expect(rowTex(rows, [4, 3], outcomeOf(rows, [4, 3], { a: 4, b: 6 }), { a: 4, b: 6 })).toBe('4n + 6');
    // a miss keeps what the opened tray counted against HIS number, never the sum
    const off = outcomeOf(rows, [4, 3], { a: 4, b: 3 });
    expect(rowTex(rows, [4, 3], off, { a: 4, b: 3 })).toBe(holdTex(rows, [4, 3], off, { a: 4, b: 3 }));
    expect(rowTex(rows, [4, 3], off, { a: 4, b: 3 })).not.toContain('4n + 6');
  });
});
