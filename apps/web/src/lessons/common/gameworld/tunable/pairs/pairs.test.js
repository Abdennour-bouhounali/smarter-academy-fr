// The scene kind `pairs`: two experiments, the double-entry table of their outcomes. Every count is computed here
// again by hand; a miss never tells the right number.
import { describe, it, expect } from 'vitest';
import { STAR } from '../chance/chance';
import {
  addRow,
  askTex,
  cellsOf,
  checkPairs,
  die,
  eventLabel,
  eventWords,
  favOf,
  handlesOf,
  holdsOf,
  holdTex,
  neverOf,
  nextIndex,
  outcomeOf,
  playOf,
  rangeOf,
  rowTex,
  runWords,
  setHandle,
  spinner,
  startHis,
  wheel,
  winOf,
} from './pairs';
import { typographyErrors } from '../../kit/authoring/test/suites';

const HATS = wheel([0, 1, 2]); // three hats
const SCARVES = wheel([3, 4, 5, 0]); // four scarves
const STARS = wheel([STAR, 6, 6, 6]); // one star in four equal parts
const D = die();
const S = checkPairs({ goals: [{ kind: 'lines', pool: [[HATS, SCARVES]] }] });
const G = (kind, more = {}) => ({ kind, ...more });
const play = (g, nums, his) => {
  const o = outcomeOf(g, nums, his);
  return [o, playOf(g, nums, his, o)];
};
const last = (frames) => frames[frames.length - 1];

describe('the kind `pairs`: two experiments and their table', () => {
  it('an experiment is its list of equal parts', () => {
    expect(spinner(4)).toEqual({ look: 'wheel', num: true, faces: [1, 2, 3, 4] });
    expect(D.faces).toEqual([1, 2, 3, 4, 5, 6]);
    expect(D.look).toBe('die');
    expect(HATS).toEqual({ look: 'wheel', num: false, faces: [0, 1, 2] });
  });

  it('the cells: one for every face of the first with every face of the second, row after row', () => {
    const cells = cellsOf(HATS, SCARVES);
    expect(cells).toHaveLength(12);
    expect(cells[0]).toEqual({ i: 0, j: 0, x: 0, y: 3 });
    expect(cells[5]).toEqual({ i: 1, j: 1, x: 1, y: 4 });
    expect(cellsOf(D, D)).toHaveLength(36);
  });

  it('the events, counted by hand on two dice', () => {
    expect(favOf(D, D, { t: 'sum', v: 7 })).toBe(6);
    expect(favOf(D, D, { t: 'sum', v: 4 })).toBe(3); // 1+3, 2+2, 3+1
    expect(favOf(D, D, { t: 'min', v: 10 })).toBe(6); // 4+6, 5+5, 6+4, 5+6, 6+5, 6+6
    expect(favOf(D, D, { t: 'max', v: 3 })).toBe(3); // 1+1, 1+2, 2+1
    expect(favOf(D, D, { t: 'same' })).toBe(6);
    expect(favOf(D, D, { t: 'both', c: 6 })).toBe(1);
    expect(favOf(D, D, { t: 'none', c: 6 })).toBe(25);
    expect(favOf(D, D, { t: 'one', c: 6 })).toBe(11);
    expect(favOf(HATS, SCARVES, { t: 'pair', a: 0, b: 3 })).toBe(1);
    expect(favOf(HATS, SCARVES, { t: 'same' })).toBe(1); // red hat, red scarf
    // one star in four parts, spun twice: never 3 × 3, at least once the rest
    expect(favOf(STARS, STARS, { t: 'none', c: STAR })).toBe(9);
    expect(favOf(STARS, STARS, { t: 'one', c: STAR })).toBe(7);
    expect(neverOf({ t: 'one', c: STAR })).toEqual({ t: 'none', c: STAR });
    expect(holdsOf({ t: 'one', c: STAR }, 6, STAR)).toBe(true);
  });

  it('his handles: a grid that starts at one row and one column, counts that start at 0', () => {
    expect(handlesOf(G('lines'))).toEqual(['r', 'c']);
    expect(handlesOf(G('cells'))).toEqual(['n']);
    expect(handlesOf(G('table'))).toEqual(['r', 'c', 'n']);
    expect(handlesOf(G('chance'))).toEqual(['a', 'n']);
    expect(handlesOf(G('least'))).toEqual(['a', 'n']);
    expect(startHis(G('table'))).toEqual({ r: 1, c: 1, n: 0 });
    expect(startHis(G('chance'))).toEqual({ a: 0, n: 0 });
    expect(rangeOf('r')).toEqual([1, 6]);
    expect(rangeOf('n')).toEqual([0, 40]);
    const his = { r: 3, c: 1 };
    expect(setHandle(his, 'r', 9)).toEqual({ r: 6, c: 1 });
    expect(setHandle(his, 'c', 0)).toBe(his); // a grid keeps one column
    expect(setHandle({ n: 5 }, 'n', -3)).toEqual({ n: 0 });
  });

  it('`lines`: his grid is played — the faces go on his rows, then his columns, then the cells are written', () => {
    const nums = [HATS, SCARVES];
    const [o, f] = play(G('lines'), nums, { r: 3, c: 4 });
    expect(o).toMatchObject({ ok: true, why: null, values: [3, 4] });
    expect(f.map((x) => [x.rows, x.cols, x.filled])).toEqual([
      [3, 0, 0],
      [3, 4, 0],
      [3, 4, 2],
      [3, 4, 3],
    ]);
    // a row too few: the film stops at his rows, no column is tried
    const [o2, f2] = play(G('lines'), nums, { r: 2, c: 4 });
    expect(o2).toMatchObject({ ok: false, why: 'rows', side: -1 });
    expect(f2).toHaveLength(1);
    expect(last(f2)).toMatchObject({ rows: 2, cols: 0, filled: 0 });
    // a column too many: the faces of the second run out
    const [o3, f3] = play(G('lines'), nums, { r: 3, c: 5 });
    expect(o3).toMatchObject({ ok: false, why: 'cols', side: 1 });
    expect(last(f3)).toMatchObject({ rows: 3, cols: 4, filled: 0 });
    expect(winOf(G('lines'), nums)).toEqual({ r: 3, c: 4 });
  });

  it('`cells` and `table`: the cells are numbered up to HIS number', () => {
    const nums = [HATS, SCARVES];
    const [o, f] = play(G('cells'), nums, { n: 12 });
    expect(o).toMatchObject({ ok: true, total: 12, values: [12] });
    expect(f.map((x) => x.counted)).toEqual([6, 12]);
    // rows + columns: the count stops at his 7
    const [o2, f2] = play(G('cells'), nums, { n: 7 });
    expect(o2).toMatchObject({ ok: false, side: -1 });
    expect(last(f2).counted).toBe(7);
    const [o3, f3] = play(G('cells'), nums, { n: 20 });
    expect(o3.side).toBe(1);
    expect(last(f3).counted).toBe(12);
    const [o4, f4] = play(G('table'), nums, { r: 3, c: 4, n: 7 });
    expect(o4).toMatchObject({ ok: false, why: 'cells', side: -1, values: [3, 4, 7] });
    expect(last(f4)).toMatchObject({ rows: 3, cols: 4, filled: 3, counted: 7 });
    expect(outcomeOf(G('table'), nums, { r: 3, c: 4, n: 12 }).ok).toBe(true);
    expect(outcomeOf(G('table'), nums, { r: 4, c: 3, n: 12 }).why).toBe('rows'); // rows are the FIRST experiment
    expect(winOf(G('table'), nums)).toEqual({ r: 3, c: 4, n: 12 });
  });

  it('`chance`: his favourable cells are ticked, then his cells counted', () => {
    const nums = [D, D, { t: 'sum', v: 7 }];
    const [o, f] = play(G('chance'), nums, { a: 6, n: 36 });
    expect(o).toMatchObject({ ok: true, fav: 6, total: 36, values: [6, 36] });
    expect(f.map((x) => [x.ticked, x.counted])).toEqual([
      [3, 0],
      [6, 0],
      [6, 18],
      [6, 36],
    ]);
    // one sum of eleven: one cell is ticked, the count is not tried
    const [o2, f2] = play(G('chance'), nums, { a: 1, n: 11 });
    expect(o2).toMatchObject({ ok: false, why: 'fav', side: -1 });
    expect(f2).toEqual([expect.objectContaining({ ticked: 1, counted: 0 })]);
    // the faces added, not multiplied
    const [o3, f3] = play(G('chance'), nums, { a: 6, n: 12 });
    expect(o3).toMatchObject({ ok: false, why: 'total', side: -1 });
    expect(last(f3)).toMatchObject({ ticked: 6, counted: 12 });
    expect(winOf(G('chance'), nums)).toEqual({ a: 6, n: 36 });
  });

  it('`least`: the cells that never meet it are greyed, HIS cells are ticked in what is left', () => {
    const nums = [STARS, STARS, { t: 'one', c: STAR }];
    const [o, f] = play(G('least'), nums, { a: 7, n: 16 });
    expect(o).toMatchObject({ ok: true, never: 9, total: 16, values: [7, 16] });
    expect(f.map((x) => [x.shade, x.his])).toEqual([
      [true, 0],
      [true, 7],
    ]);
    // one star twice only: cells are left
    const [o2, f2] = play(G('least'), nums, { a: 1, n: 16 });
    expect(o2).toMatchObject({ ok: false, why: 'rest', side: -1 });
    expect(last(f2).his).toBe(1);
    // the contrary itself: his cells overflow what is left
    const [o3, f3] = play(G('least'), nums, { a: 9, n: 16 });
    expect(o3).toMatchObject({ ok: false, why: 'rest', side: 1 });
    expect(last(f3).his).toBe(7);
    // another total: no cell is greyed, the cells are counted
    const [o4, f4] = play(G('least'), nums, { a: 7, n: 8 });
    expect(o4).toMatchObject({ ok: false, why: 'total' });
    expect(last(f4)).toMatchObject({ shade: false, counted: 8 });
    expect(winOf(G('least'), nums)).toEqual({ a: 7, n: 16 });
  });

  it('the formula line: his numbers before, his numbers against the table after a miss', () => {
    expect(askTex(G('lines'), [HATS, SCARVES], { r: 1, c: 4 })).toBe('1\\text{ ligne} \\quad 4\\text{ colonnes}');
    expect(askTex(G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 6, n: 0 })).toBe(
      'p(\\text{somme} = 7) = \\dfrac{6}{?}',
    );
    expect(askTex(G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 0, n: 16 })).toBe(
      'p(\\text{aucune étoile}) = \\dfrac{9}{16} \\qquad p(\\text{au moins une étoile}) = \\dfrac{0}{16}',
    );
    const miss = (g, nums, his) => holdTex(g, nums, outcomeOf(g, nums, his), his);
    expect(miss(G('cells'), [HATS, SCARVES], { n: 7 })).toBe('7 \\neq \\text{le nombre de cases}');
    expect(miss(G('cells'), [HATS, SCARVES], { n: 12 })).toBe('3 \\times 4 = 12\\text{ issues}');
    expect(miss(G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 6, n: 36 })).toBe(
      'p(\\text{somme} = 7) = \\dfrac{6}{36} = \\dfrac{1}{6}',
    );
    expect(miss(G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 1, n: 11 })).toBe('1 \\neq \\text{les cases favorables}');
    expect(miss(G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 9, n: 16 })).toBe(
      '\\dfrac{9}{16} + \\dfrac{9}{16} \\neq 1',
    );
    expect(miss(G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 7, n: 16 })).toBe(
      'p(\\text{au moins une étoile}) = 1 - \\dfrac{9}{16} = \\dfrac{7}{16}',
    );
    expect(rowTex(G('table'), [HATS, SCARVES], null, { r: 3, c: 4, n: 12 })).toBe(
      '3 \\times 4\\text{,}\\ 12\\text{ issues}',
    );
  });

  it('the events are named, in a formula and in a sentence', () => {
    expect(eventLabel(D, { t: 'same' })).toBe('\\text{double}');
    expect(eventLabel(HATS, { t: 'same' })).toBe('\\text{même couleur}');
    expect(eventLabel(HATS, { t: 'pair', a: 0, b: 1 })).toBe('\\text{rouge puis bleu}');
    expect(eventLabel(D, { t: 'one', c: 6 })).toBe('\\text{au moins un 6}');
    expect(eventLabel(HATS, { t: 'none', c: 0 })).toBe('\\text{jamais rouge}');
    expect(eventWords(D, { t: 'min', v: 10 })).toBe('une somme supérieure ou égale à $10$');
    expect(eventWords(D, { t: 'same' })).toBe('un double');
    expect(eventWords(STARS, { t: 'one', c: STAR })).toBe('au moins une étoile');
    expect(eventWords(STARS, { t: 'both', c: STAR })).toBe('deux étoiles');
    expect(eventWords(HATS, { t: 'one', c: 0 })).toBe('au moins une fois le rouge');
    expect(eventWords(D, { t: 'none', c: 6 })).toBe('aucun $6$');
  });

  it('what Zéro says: a miss tells what the table does with HIS numbers, never the right ones', () => {
    const said = (g, nums, his) => runWords(S, g, nums, outcomeOf(g, nums, his), his);
    const all = [
      [G('lines'), [HATS, SCARVES], { r: 2, c: 4 }, ['3']],
      [G('lines'), [HATS, SCARVES], { r: 5, c: 4 }, ['3']],
      [G('lines'), [HATS, SCARVES], { r: 3, c: 2 }, ['4']],
      [G('cells'), [HATS, SCARVES], { n: 7 }, ['12']],
      [G('table'), [HATS, SCARVES], { r: 3, c: 4, n: 20 }, ['12']],
      [G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 1, n: 11 }, ['6', '36']],
      [G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 6, n: 12 }, ['36']],
      [G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 1, n: 16 }, ['$7$']],
      [G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 7, n: 8 }, ['16']],
    ];
    for (const [g, nums, his, hidden] of all) {
      const t = said(g, nums, his);
      expect(typographyErrors(t), t).toEqual([]);
      expect(/faux|fausse/i.test(t), t).toBe(false);
      for (const h of hidden) expect(t.includes(h), `${t} / ${h}`).toBe(false);
    }
    expect(said(G('lines'), [HATS, SCARVES], { r: 2, c: 4 })).toMatch(/reste sans ligne/);
    expect(said(G('lines'), [HATS, SCARVES], { r: 3, c: 5 })).toMatch(/Tes lignes tiennent/);
    expect(said(G('lines'), [HATS, SCARVES], { r: 3, c: 4 })).toMatch(/chaque case du tableau est une issue/);
    expect(said(G('cells'), [HATS, SCARVES], { n: 12 })).toContain('$3 \\times 4 = 12$ issues');
    expect(said(G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 6, n: 36 })).toContain(
      '$p(\\text{somme} = 7) = \\dfrac{6}{36}$, soit $\\dfrac{1}{6}$',
    );
    expect(said(G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 7, n: 16 })).toContain(
      '$p(\\text{au moins une étoile}) = 1 - \\dfrac{9}{16} = \\dfrac{7}{16}$',
    );
    for (const [g, nums, his] of [
      [G('lines'), [HATS, SCARVES], { r: 3, c: 4 }],
      [G('table'), [HATS, SCARVES], { r: 3, c: 4, n: 12 }],
      [G('chance'), [D, D, { t: 'sum', v: 7 }], { a: 6, n: 36 }],
      [G('least'), [STARS, STARS, { t: 'one', c: STAR }], { a: 7, n: 16 }],
    ])
      expect(typographyErrors(said(g, nums, his)), said(g, nums, his)).toEqual([]);
  });

  it('his answers: six rows kept; the questions turn', () => {
    let rows = [];
    for (let i = 0; i < 9; i += 1) rows = addRow(rows, { id: i });
    expect(rows.map((r) => r.id)).toEqual([3, 4, 5, 6, 7, 8]);
    expect([nextIndex([1, 2, 3], 0), nextIndex([1, 2, 3], 2)]).toEqual([1, 0]);
  });

  it('`checkPairs` refuses what the scene cannot play', () => {
    const ok = { goals: [{ kind: 'chance', pool: [[D, D, { t: 'sum', v: 7 }]] }] };
    expect(checkPairs(ok)).toMatchObject({ skin: 'discs', names: ['la première épreuve', 'la seconde épreuve'] });
    const bad =
      (goal, more = {}) =>
      () =>
        checkPairs({ goals: [goal], ...more });
    expect(bad({ kind: 'tree', pool: [[D, D]] })).toThrow(/kind/);
    expect(bad({ kind: 'lines', pool: [] })).toThrow(/pool/);
    expect(bad({ kind: 'lines', pool: [[D, { look: 'urn', num: true, faces: [1, 2] }]] })).toThrow(/wheel or a die/);
    expect(bad({ kind: 'lines', pool: [[D, spinner(7)]] })).toThrow(/2 to 6 faces/);
    expect(bad({ kind: 'lines', pool: [[D, wheel([0, 9])]] })).toThrow(/faces that exist/);
    expect(bad({ kind: 'chance', pool: [[D, D, { t: 'sum', v: 13 }]] })).toThrow(/neither impossible nor certain/);
    expect(bad({ kind: 'chance', pool: [[HATS, SCARVES, { t: 'sum', v: 3 }]] })).toThrow(/numbered/);
    expect(bad({ kind: 'chance', pool: [[HATS, SCARVES, { t: 'both', c: 2 }]] })).toThrow(/impossible/);
    expect(bad({ kind: 'chance', pool: [[HATS, D, { t: 'same' }]] })).toThrow(/same sort/);
    expect(bad({ kind: 'least', pool: [[D, D, { t: 'sum', v: 7 }]] })).toThrow(/at least once/);
    expect(bad({ kind: 'least', pool: [[D, D, { t: 'one', c: 8 }]] })).toThrow(/a face that exists/);
    expect(bad({ kind: 'lines', once: true, pool: [[D, D]] })).toThrow(/one-launch/);
    expect(
      bad({
        kind: 'lines',
        pool: [
          [D, D],
          [die(), die()],
        ],
      }),
    ).toThrow(/dealt once/);
    expect(bad({ kind: 'lines', battery: 9, pool: [[D, D]] })).toThrow(/battery/);
    expect(bad({ kind: 'cells', show: 'sum', pool: [[HATS, SCARVES]] })).toThrow(/sum is written/);
    expect(bad({ kind: 'lines', pool: [[D, D]] }, { skin: 'cards' })).toThrow(/skin/);
    expect(bad({ kind: 'lines', pool: [[D, D]] }, { names: ['a'] })).toThrow(/named/);
  });
});
