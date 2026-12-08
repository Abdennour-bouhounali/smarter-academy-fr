// The scene kind `plot` — its pure part: every area computed again by hand, the tape that finds a value where a wrong
// expression fails, the words of a launch (what the tape counts against HIS number, never the answer), the data the
// scene refuses.
import { describe, expect, it } from 'vitest';
import { verifyClaim } from '../../kit/claims';
import { typographyErrors } from '../../kit/authoring/test/suites';
import {
  askTex,
  boardTex,
  checkPlot,
  expandOf,
  HANDLES,
  holdTex,
  leftTex,
  isSide,
  linT,
  mustChoose,
  nominalOf,
  outcomeOf,
  productTex,
  quadT,
  rowTex,
  runWords,
  setHandle,
  squaresAt,
  startHis,
  termsOf,
  winOf,
} from './plot';

const G = (kind, more = {}) => ({ kind, ...more });
const P = [3, 1, 4, 4]; // (x + 3)(x + 4), the tape says 4
const B = [2, 2, 1, 3]; // (x + 2)(2x + 1), the tape says 3
const S = [-2, 1, 3, 5]; // (x − 2)(x + 3), the tape says 5
const SS = [-1, 1, -4, 7]; // (x − 1)(x − 4)
const C = [3, 1, 0, 3]; // the board: (x + 3)(x + 1) = x² + 3

describe('the kind `plot`: the area of a plot is a product of two sums', () => {
  it('expressions are written as he reads them', () => {
    expect(linT(1, 3)).toBe('x + 3');
    expect(linT(2, -1)).toBe('2x - 1');
    expect(quadT(1, 7, 12)).toBe('x^2 + 7x + 12');
    expect(quadT(1, 1, -6)).toBe('x^2 + x - 6');
    expect(quadT(1, -5, 4)).toBe('x^2 - 5x + 4');
    expect(quadT(2, 5, 2)).toBe('2x^2 + 5x + 2');
    expect(quadT(1, 0, 3)).toBe('x^2 + 3');
    expect(productTex(G('sum'), P)).toBe('(x + 3)(x + 4)');
    expect(productTex(G('signs'), S)).toBe('(x - 2)(x + 3)');
    expect(productTex(G('check'), C)).toBe('(x + 3)(x + 1)');
    expect(leftTex(G('bands'), B)).toBe('x(2x + 1) + 2(2x + 1)');
    expect(boardTex(G('check'), C)).toBe('(x + 3)(x + 1) = x^2 + 3');
  });

  it('the product expanded: each term by each term', () => {
    expect(expandOf(G('sum'), P)).toEqual([1, 7, 12]);
    expect(expandOf(G('bands'), B)).toEqual([2, 5, 2]);
    expect(expandOf(G('signs'), S)).toEqual([1, 1, -6]);
    expect(expandOf(G('signs'), SS)).toEqual([1, -5, 4]);
    expect(expandOf(G('check'), C)).toEqual([1, 4, 3]);
    // the squares the tape counts are the product itself
    for (let x = 2; x < 8; x += 1) {
      expect(squaresAt(G('sum'), P, x)).toBe((x + 3) * (x + 4));
      expect(squaresAt(G('signs'), S, x)).toBe(x * x + x - 6);
      expect(squaresAt(G('bands'), B, x)).toBe(2 * x * x + 5 * x + 2);
    }
  });

  it('the beds: three areas he announces; the tape counts each of them', () => {
    expect(HANDLES.parts).toEqual(['b', 'c', 'k']);
    expect(winOf(G('parts'), P)).toEqual({ b: 4, c: 3, k: 12 });
    const ok = outcomeOf(G('parts'), P, { b: 4, c: 3, k: 12 });
    expect(ok.ok).toBe(true);
    expect(ok.beds.map((q) => q.count)).toEqual([16, 12, 12]); // 4x, 3x, 12 with x = 4
    // the corner taken for a sum (3 + 4): only the corner fails
    const off = outcomeOf(G('parts'), P, { b: 4, c: 3, k: 7 });
    expect(off.ok).toBe(false);
    expect(off.beds.map((q) => q.fits)).toEqual([true, true, false]);
    expect(off.beds[2]).toMatchObject({ id: 'coin', count: 12, mine: 7 });
  });

  it('the whole area: a wrong expression is caught by ONE value — the tape takes one where it fails', () => {
    expect(winOf(G('sum'), P)).toEqual({ c1: 7, c0: 12 });
    const ok = outcomeOf(G('sum'), P, { c1: 7, c0: 12 });
    expect(ok).toMatchObject({ ok: true, X: 4, values: [7, 12] });
    expect(ok.beds[0]).toMatchObject({ count: 56, mine: 56 });
    // x² + 12: the two bands in x forgotten
    const off = outcomeOf(G('sum'), P, { c1: 0, c0: 12 });
    expect(off).toMatchObject({ ok: false, X: 4 });
    expect(off.beds[0]).toMatchObject({ count: 56, mine: 28, fits: false });
    // x² + 8x + 8 is wrong but gives 56 too when x = 4: the tape says 5
    const sly = outcomeOf(G('sum'), P, { c1: 8, c0: 8 });
    expect(sly).toMatchObject({ ok: false, X: 5 });
    expect(sly.beds[0].count).toBe(72);
    expect(sly.beds[0].mine).toBe(73);
  });

  it('two bands: the simple distributivity, twice', () => {
    expect(winOf(G('bands'), B)).toEqual({ l1: 1, r1: 4, r0: 2 });
    const ok = outcomeOf(G('bands'), B, { l1: 1, r1: 4, r0: 2 });
    expect(ok.ok).toBe(true);
    expect(ok.beds.map((q) => q.count)).toEqual([21, 14]); // 3 × 7 and 2 × 7
    // 2(2x + 1) = 4x + 1: the second term not multiplied
    const off = outcomeOf(G('bands'), B, { l1: 1, r1: 4, r0: 1 });
    expect(off.beds.map((q) => q.fits)).toEqual([true, false]);
    expect(off.beds[1]).toMatchObject({ count: 14, mine: 13 });
  });

  it('with a minus: each term keeps its sign; a launch needs both signs', () => {
    expect(startHis(G('signs'))).toEqual({ s1: -1, n1: 0, s0: -1, n0: 0 });
    expect(mustChoose(G('signs'), startHis(G('signs')))).toBe(true);
    expect(mustChoose(G('sum'), startHis(G('sum')))).toBe(false);
    expect(winOf(G('signs'), S)).toEqual({ s1: 0, n1: 1, s0: 1, n0: 6 });
    expect(winOf(G('signs'), SS)).toEqual({ s1: 1, n1: 5, s0: 0, n0: 4 });
    expect(outcomeOf(G('signs'), S, { s1: 0, n1: 1, s0: 1, n0: 6 })).toMatchObject({ ok: true, values: [1, -6] });
    // + 6 instead of − 6
    const off = outcomeOf(G('signs'), S, { s1: 0, n1: 1, s0: 0, n0: 6 });
    expect(off.ok).toBe(false);
    expect(off.beds[0]).toMatchObject({ count: 24, mine: 36 });
    expect(outcomeOf(G('signs'), SS, { s1: 1, n1: 5, s0: 1, n0: 4 }).ok).toBe(false);
  });

  it('the signboard: a value that fails refutes it; a value that works proves nothing', () => {
    // x = 0: both sides are 3
    const open = outcomeOf(G('check'), C, { x: 0, l: 3, r: 3 });
    expect(open).toMatchObject({ ok: false, open: true, refuted: false, L: 3, R: 3 });
    const ok = outcomeOf(G('check'), C, { x: 2, l: 15, r: 7 });
    expect(ok).toMatchObject({ ok: true, open: false, refuted: true, L: 15, R: 7, values: [2, 15, 7] });
    // a slip in his own computation is not a refutation
    const slip = outcomeOf(G('check'), C, { x: 2, l: 15, r: 8 });
    expect(slip).toMatchObject({ ok: false, open: false, right: [true, false] });
    const win = winOf(G('check'), C);
    expect(outcomeOf(G('check'), C, win).ok).toBe(true);
    expect(win.x).toBe(1);
  });

  it('a handle stays in its range', () => {
    const his = startHis(G('sum'));
    expect(setHandle(his, 'c1', -3)).toBe(his);
    expect(setHandle(his, 'c1', 999).c1).toBe(60);
    expect(setHandle(startHis(G('check')), 'x', 12).x).toBe(9);
  });

  it('the formula line holds HIS numbers; a miss shows the two counts, never the expansion', () => {
    expect(askTex(G('sum'), P, { c1: 7, c0: 12 })).toBe('(x + 3)(x + 4) = x^2 + 7x + 12\\;?');
    expect(askTex(G('parts'), P, { b: 4, c: 3, k: 12 })).toBe('(x + 3)(x + 4) = x^2 + 4x + 3x + 12\\;?');
    expect(askTex(G('bands'), B, { l1: 1, r1: 4, r0: 2 })).toBe('x(2x + 1) + 2(2x + 1) = 2x^2 + 1x + 4x + 2\\;?');
    expect(askTex(G('signs'), S, startHis(G('signs')))).toBe('(x - 2)(x + 3) = x^2\\;\\square\\;0x\\;\\square\\;0\\;?');
    expect(askTex(G('check'), C, { x: 2, l: 15, r: 7 })).toContain('(x + 3)(x + 1) = 15 \\qquad x^2 + 3 = 7');
    const his = { c1: 0, c0: 12 };
    const off = outcomeOf(G('sum'), P, his);
    expect(holdTex(G('sum'), P, off, his)).toContain('28 \\neq 56');
    expect(holdTex(G('sum'), P, off, his)).not.toContain('7x');
    expect(rowTex(G('sum'), P, off, his)).toBe('(x + 3)(x + 4) \\neq x^2 + 0x + 12');
    const won = { b: 4, c: 3, k: 12 };
    expect(holdTex(G('parts'), P, outcomeOf(G('parts'), P, won), won)).toBe(
      '(x + 3)(x + 4) = x^2 + 4x + 3x + 12 = x^2 + 7x + 12',
    );
    const t = { x: 0, l: 3, r: 3 };
    expect(rowTex(G('check'), C, outcomeOf(G('check'), C, t), t)).toContain('3 = 3');
  });

  it('the words of a launch: French, never « faux », and a miss never gives the answer', () => {
    const cases = [
      [G('parts'), P, { b: 4, c: 3, k: 12 }],
      [G('parts'), P, { b: 4, c: 3, k: 7 }],
      [G('parts'), P, { b: 3, c: 4, k: 7 }],
      [G('sum'), P, { c1: 7, c0: 12 }],
      [G('sum'), P, { c1: 0, c0: 12 }],
      [G('bands'), B, { l1: 1, r1: 4, r0: 2 }],
      [G('bands'), B, { l1: 1, r1: 4, r0: 1 }],
      [G('signs'), S, { s1: 0, n1: 1, s0: 1, n0: 6 }],
      [G('signs'), SS, { s1: 1, n1: 5, s0: 0, n0: 4 }],
      [G('signs'), S, { s1: 0, n1: 1, s0: 0, n0: 6 }],
      [G('check'), C, { x: 2, l: 15, r: 7 }],
      [G('check'), C, { x: 0, l: 3, r: 3 }],
      [G('check'), C, { x: 2, l: 15, r: 8 }],
      [G('check'), C, { x: 2, l: 14, r: 7 }],
      [G('check'), C, { x: 2, l: 1, r: 1 }],
    ];
    const said = new Set();
    for (const [goal, nums, his] of cases) {
      const o = outcomeOf(goal, nums, his);
      const words = runWords(goal, nums, o);
      said.add(words);
      expect(typographyErrors(words), words).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(words), words).toBe(false);
    }
    expect(said.size).toBe(cases.length);
    expect(runWords(G('signs'), SS, outcomeOf(G('signs'), SS, { s1: 1, n1: 5, s0: 0, n0: 4 }))).toContain(
      'Moins par moins donne plus',
    );
    expect(runWords(G('signs'), S, outcomeOf(G('signs'), S, { s1: 0, n1: 1, s0: 1, n0: 6 }))).toContain(
      'Plus par moins donne moins',
    );
    const miss = runWords(G('parts'), P, outcomeOf(G('parts'), P, { b: 4, c: 3, k: 7 }));
    expect(miss).toContain('le coin ne compte pas');
    expect(miss).toContain('tu annonces $7$');
    // a computation slip: the board's own value is not said
    expect(runWords(G('check'), C, outcomeOf(G('check'), C, { x: 2, l: 15, r: 8 }))).not.toContain('$7$');
  });

  it('the claim of a launch is the question itself', () => {
    const claim = (goal, nums, out) => verifyClaim({ kind: 'poly', terms: termsOf(goal, nums), out });
    expect(claim(G('sum'), P, [1, 7, 12])).toBe(true);
    expect(claim(G('sum'), P, [1, 0, 12])).toBe(false);
    expect(claim(G('signs'), S, [1, 1, -6])).toBe(true);
    expect(claim(G('signs'), S, [1, 1, 6])).toBe(false);
    expect(claim(G('bands'), B, [2, 5, 2])).toBe(true);
  });

  it('the scene refuses data it cannot play', () => {
    const spec = (goal) => ({ goals: [goal] });
    expect(checkPlot(spec(G('sum', { pool: [P] }))).host).toBe('Malo, au jardin');
    expect(() => checkPlot({ goals: [] })).toThrow(/goals/);
    expect(() => checkPlot(spec(G('area', { pool: [P] })))).toThrow(/kind/);
    expect(() => checkPlot(spec(G('sum', { pool: [P], battery: 9 })))).toThrow(/1 to 8 cells/);
    expect(() => checkPlot(spec(G('sum', { pool: [P], once: true })))).toThrow(/other numbers/);
    expect(() => checkPlot(spec(G('sum', { pool: [P, P] })))).toThrow(/dealt once/);
    expect(() => checkPlot(spec(G('sum', { pool: [S] })))).toThrow(/all positive/);
    expect(() => checkPlot(spec(G('sum', { pool: [[3, 1, 4, 9]] })))).toThrow(/tape the plan can draw/);
    expect(() => checkPlot(spec(G('bands', { pool: [[2, 2, 1, 5]] })))).toThrow(/tape the plan can draw/);
    expect(() => checkPlot(spec(G('signs', { pool: [P] })))).toThrow(/with a minus/);
    expect(() => checkPlot(spec(G('signs', { pool: [[-3, 1, 3, 5]] })))).toThrow(/x term stays/);
    // the path would take the whole width
    expect(() => checkPlot(spec(G('signs', { pool: [[-5, 1, 2, 5]] })))).toThrow(/leaves a plot/);
    // a signboard that is right cannot be refuted
    expect(() => checkPlot(spec(G('check', { pool: [[3, 1, 4, 3]] })))).toThrow(/cannot be refuted/);
    expect(() => checkPlot(spec(G('sum', { pool: [[3, 1, 4]] })))).toThrow(/four whole numbers/);
  });

  // —— a square plot of side cx: the exchange, the pond ——
  const W = [3, 1, 5]; // (x − 3)(x + 3), the tape says 5
  const WX = [5, 2, 4]; // (2x − 5)(2x + 5), the tape says 4
  const PO = [4, 1, 6]; // x² − 16, the tape says 6
  const PX = [3, 2, 3]; // 4x² − 9, the tape says 3

  it('the exchange: b metres taken, b metres given back — the plot loses b × b squares, whatever x', () => {
    expect(['swap', 'swapx', 'pond'].every(isSide)).toBe(true);
    expect(isSide('signs')).toBe(false);
    expect(HANDLES.swap).toEqual(['k']);
    expect(HANDLES.swapx).toEqual(['m', 'k']);
    expect(productTex(G('swap'), W)).toBe('(x - 3)(x + 3)');
    expect(productTex(G('swapx'), WX)).toBe('(2x - 5)(2x + 5)');
    expect(expandOf(G('swap'), W)).toEqual([1, 0, -9]);
    expect(expandOf(G('swapx'), WX)).toEqual([4, 0, -25]);
    for (const x of [4, 5, 9]) expect(x * x - squaresAt(G('swap'), W, x)).toBe(9);
    expect(squaresAt(G('swapx'), WX, 4)).toBe(3 * 13);
    expect(startHis(G('swap'))).toEqual({ k: 0 });
    expect(winOf(G('swap'), W)).toEqual({ k: 9 });
    expect(winOf(G('swapx'), WX)).toEqual({ m: 4, k: 25 });
    const won = outcomeOf(G('swap'), W, { k: 9 });
    expect(won).toMatchObject({ ok: true, X: 5, values: [9] });
    expect(won.beds[0]).toEqual({ id: 'all', count: 16, mine: 16, fits: true });
    // « the same area »: nothing lost
    const same = outcomeOf(G('swap'), W, { k: 0 });
    expect(same.ok).toBe(false);
    expect(same.beds[0]).toMatchObject({ count: 16, mine: 25 });
    expect(runWords(G('swap'), W, same)).toContain('ton expression donne $25$');
    expect(runWords(G('swap'), W, same)).not.toMatch(/\$9\$|x\^2/);
    expect(runWords(G('swap'), W, won)).toContain('il manque un coin de $3 \\times 3$');
    expect(askTex(G('swap'), W, { k: 6 })).toBe('(x - 3)(x + 3) = x^2 - 6\\;?');
    expect(holdTex(G('swap'), W, won, { k: 9 })).toBe('(x - 3)(x + 3) = x^2 - 9');
    // a side 2x: its square is 4x² — the 2 forgotten is seen by the tape
    const two = outcomeOf(G('swapx'), WX, { m: 2, k: 25 });
    expect(two.ok).toBe(false);
    expect(two.beds[0]).toMatchObject({ count: 39, mine: 7 });
    const four = outcomeOf(G('swapx'), WX, { m: 4, k: 25 });
    expect(four).toMatchObject({ ok: true, values: [4, 25] });
    expect(runWords(G('swapx'), WX, four)).toContain('Le carré de $2x$ est $4x^2$');
    expect(rowTex(G('swapx'), WX, two, { m: 2, k: 25 })).toBe('(2x - 5)(2x + 5) \\neq 2x^2 - 25');
    expect(verifyClaim({ kind: 'poly', terms: termsOf(G('swap'), W), out: [1, 0, -9] })).toBe(true);
    expect(verifyClaim({ kind: 'poly', terms: termsOf(G('swapx'), WX), out: [2, 0, -25] })).toBe(false);
    for (const o of [won, same]) expect(typographyErrors(runWords(G('swap'), W, o))).toEqual([]);
    for (const o of [two, four]) expect(typographyErrors(runWords(G('swapx'), WX, o))).toEqual([]);
  });

  it('the pond: ONE rectangle of the same area — (cx + b) wide, (cx − b) deep, b the SIDE of the pond', () => {
    expect(HANDLES.pond).toEqual(['p', 'q']);
    expect(productTex(G('pond'), PO)).toBe('x^2 - 16');
    expect(productTex(G('pond'), PX)).toBe('4x^2 - 9');
    expect(squaresAt(G('pond'), PO, 6)).toBe(20);
    expect(squaresAt(G('pond'), PX, 3)).toBe(27);
    expect(winOf(G('pond'), PO)).toEqual({ p: 4, q: 4 });
    const won = outcomeOf(G('pond'), PO, { p: 4, q: 4 });
    expect(won).toMatchObject({ ok: true, X: 6, flat: false, values: [4, 4] });
    expect(won.beds[0]).toEqual({ id: 'all', count: 20, mine: 20, fits: true });
    expect(holdTex(G('pond'), PO, won, { p: 4, q: 4 })).toBe('x^2 - 16 = (x + 4)(x - 4)');
    expect(askTex(G('pond'), PX, { p: 3, q: 0 })).toBe('4x^2 - 9 = (2x + 3)(2x - 0)\\;?');
    // the area of the pond taken for its side
    const area = outcomeOf(G('pond'), PO, { p: 16, q: 16 });
    expect(area).toMatchObject({ ok: false, flat: true });
    expect(runWords(G('pond'), PO, area)).toContain('n’a plus de profondeur');
    // 16 halved twice: 2 — the rectangle exists, its area is another
    const half = outcomeOf(G('pond'), PO, { p: 2, q: 2 });
    expect(half.ok).toBe(false);
    expect(half.beds[0].mine).not.toBe(half.beds[0].count);
    const said = runWords(G('pond'), PO, half);
    expect(said).toContain(`ton rectangle compte $${half.beds[0].mine}$ carrés`);
    expect(said).not.toMatch(/x \+ 4|x - 4/);
    // (x + 2)(x − 8): the tape finds an x where the two areas differ
    const odd = outcomeOf(G('pond'), PO, { p: 2, q: 8 });
    expect(odd.ok).toBe(false);
    expect(odd.beds[0].mine).not.toBe(odd.beds[0].count);
    expect(outcomeOf(G('pond'), PX, { p: 3, q: 3 })).toMatchObject({ ok: true, X: 3 });
    for (const o of [won, area, half]) expect(typographyErrors(runWords(G('pond'), PO, o))).toEqual([]);
  });

  it('a square is written as a square when the goal says so; the plan draws a side long enough', () => {
    expect(productTex(G('sum', { square: true }), [3, 1, 3, 4])).toBe('(x + 3)^2');
    expect(productTex(G('signs', { square: true }), [-2, 1, -2, 5])).toBe('(x - 2)^2');
    expect(productTex(G('sum'), [3, 1, 3, 4])).toBe('(x + 3)(x + 3)');
    expect(productTex(G('sum', { square: true }), P)).toBe('(x + 3)(x + 4)');
    expect(expandOf(G('signs'), [-2, 1, -2, 5])).toEqual([1, -4, 4]);
    expect(nominalOf(G('sum'), P)).toBe(4.4);
    expect(nominalOf(G('signs'), [-4, 1, 2, 6])).toBeCloseTo(5.4);
    expect(nominalOf(G('signs'), [-7, 1, -7, 8])).toBeCloseTo(8.4);
    expect(nominalOf(G('pond'), [7, 1, 8])).toBeCloseTo(8.4);
    expect(nominalOf(G('pond'), [3, 2, 3])).toBe(4.4);
    expect(nominalOf(G('check'), C)).toBe(4.4);
  });

  it('refuses a square plot it cannot play', () => {
    const one = (kind, n) => () => checkPlot({ goals: [{ kind, pool: [n] }] });
    expect(one('swap', [3, 1, 5])).not.toThrow();
    expect(one('swap', [3, 2, 3])).toThrow(/a side/);
    expect(one('swap', [3, 1, 3])).toThrow(/leaves a plot/);
    expect(one('swap', [3, 1, 5, 0])).toThrow(/three whole numbers/);
    expect(one('swapx', [5, 2, 4])).not.toThrow();
    expect(one('swapx', [5, 1, 6])).toThrow(/a side/);
    expect(one('swapx', [1, 3, 3])).toThrow(/leaves a plot/);
    expect(one('pond', [7, 1, 8])).not.toThrow();
    expect(one('pond', [8, 1, 8])).toThrow(/b from 1 to 7/);
    expect(one('pond', [3, 2, 3])).not.toThrow();
    expect(one('signs', [-7, 1, -7, 8])).not.toThrow();
  });
});
