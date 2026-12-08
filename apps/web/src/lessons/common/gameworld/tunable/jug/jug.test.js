// The scene kind `jug` — its pure part: every fraction computed again by hand, the words of a launch (HIS numbers,
// never the answer he missed), the data the scene refuses.
import { describe, expect, it } from 'vitest';
import {
  addRow,
  askTex,
  checkJug,
  firstOf,
  fractionsOf,
  HANDLES,
  holdTex,
  leftOf,
  lineBy,
  mustChoose,
  outcomeOf,
  RANGE,
  recipeBy,
  runWords,
  setHandle,
  startHis,
  tokensOf,
  TYPES,
  winOf,
} from './jug';

const G = (kind, more = {}) => ({ kind, ...more });
/** a/b as a reduced pair, by hand. */
const red = (n, d) => {
  const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
  const k = g(n, d);
  return [n / k, d / k];
};

describe('the kind `jug`: an operation on fractions is something done to the juice', () => {
  it('an order is told by ONE operation; the bar plays HIS calculation', () => {
    expect(TYPES).toEqual({ sum: 0, left: 1, of: 2, times: 3 });
    const order = ['of', 2, 3, 3, 4]; // the 2/3 of 3/4 L
    expect(fractionsOf(G('op'), order)).toEqual([
      [2, 3],
      [3, 4],
    ]);
    const right = outcomeOf(G('op'), order, { op: 2 });
    expect(right).toMatchObject({ ok: true, r: red(2 * 3, 3 * 4) });
    const sum = outcomeOf(G('op'), order, { op: 0 });
    expect(sum).toMatchObject({ ok: false, r: red(2 * 4 + 3 * 3, 12) });
    const words = runWords(G('op'), order, sum, { op: 0 });
    expect(words).toContain('\\frac{17}{12}');
    expect(words).not.toContain('\\frac{1}{2}');
    expect(words).not.toMatch(/multipli/);
    expect(runWords(G('op'), order, right, { op: 2 })).toContain('on multiplie');
    expect(winOf(G('op'), order)).toEqual({ op: 2 });
    expect(outcomeOf(G('op'), ['times', 3, 2, 1, 4], { op: 3 }).r).toEqual([6, 1]);
    // more served than there is: said as such
    const less = outcomeOf(G('op'), ['sum', 1, 4, 1, 2], { op: 1 });
    expect(runWords(G('op'), ['sum', 1, 4, 1, 2], less, { op: 1 })).toContain('retirer plus');
  });

  it('he must choose before a launch: an operation, or which one comes first', () => {
    expect(startHis(G('op'))).toEqual({ op: -1 });
    expect(mustChoose(G('op'), { op: -1 })).toBe(true);
    expect(mustChoose(G('op'), { op: 0 })).toBe(false);
    expect(mustChoose(G('calc'), startHis(G('calc')))).toBe(true);
    expect(mustChoose(G('rest'), startHis(G('rest')))).toBe(false);
    expect(askTex(G('op'), ['sum', 1, 4, 1, 2], { op: -1 })).toContain('\\square');
  });

  it('a fraction of WHAT IS LEFT: the second serving is cut in the rest, not in the whole', () => {
    const t = leftOf([1, 3, 1, 4]);
    expect(t.first).toEqual([2, 3]);
    expect(t.second).toEqual(red(1 * 2, 4 * 3)); // 1/4 of 2/3 = 1/6 of the tank
    expect(t.left).toEqual([1, 2]);
    const first = outcomeOf(G('serve'), [1, 3, 1, 4], { d: 6, n: 2 }, 0); // 2/6 is 1/3
    expect(first).toMatchObject({ ok: true, after: [2, 3] });
    const second = outcomeOf(G('serve'), [1, 3, 1, 4], { d: 4, n: 1 }, 1);
    expect(second).toMatchObject({ ok: true, part: [1, 6], after: [1, 2] });
    expect(outcomeOf(G('serve'), [1, 3, 1, 4], { d: 4, n: 1 }, 0).ok).toBe(false);
    expect(winOf(G('serve'), [2, 5, 1, 3], 1)).toEqual({ d: 3, n: 1 });
    expect(runWords(G('serve'), [1, 3, 1, 4], second, { d: 4, n: 1 })).toContain(
      '\\frac{1}{4} \\times \\frac{2}{3} = \\frac{1}{6}',
    );
  });

  it('what is left, announced: the two fractions added is a miss, a reducible fraction too', () => {
    const nums = [1, 3, 1, 4];
    expect(outcomeOf(G('rest'), nums, { p: 1, q: 2 }).ok).toBe(true);
    const added = outcomeOf(G('rest'), nums, { p: 5, q: 12 }); // 1 − (1/3 + 1/4)
    expect(added).toMatchObject({ ok: false, equal: false });
    const words = runWords(G('rest'), nums, added, { p: 5, q: 12 });
    expect(words).toContain('\\frac{5}{12}');
    expect(words).not.toContain('\\frac{1}{2}');
    const loose = outcomeOf(G('rest'), nums, { p: 3, q: 6 });
    expect(loose).toMatchObject({ ok: false, equal: true, reduced: false });
    expect(runWords(G('rest'), nums, loose, { p: 3, q: 6 })).toContain('irréductible');
    expect(winOf(G('rest'), [2, 5, 1, 3])).toEqual({ p: 2, q: 5 });
    expect(holdTex(G('rest'), nums, outcomeOf(G('rest'), nums, { p: 1, q: 2 }))).toContain('\\dfrac{1}{2}');
    // in litres
    const tank = [1, 5, 1, 2, 60]; // 60 L: 1/5, then 1/2 of what is left
    expect(outcomeOf(G('litres'), tank, { y: 24 }).ok).toBe(true);
    expect(outcomeOf(G('litres'), tank, { y: 18 }).ok).toBe(false); // 60 − 12 − 30
    expect(winOf(G('litres'), tank)).toEqual({ y: 24 });
  });

  it('a recipe: × and ÷ before + and −, brackets first; the result irreducible', () => {
    const plain = [1, 4, 0, 3, 4, 2, 1, 3]; // 1/4 + 3/4 × 1/3
    expect(firstOf(plain)).toBe(2);
    expect(recipeBy(plain, 2)).toEqual([1, 2]);
    expect(recipeBy(plain, 1)).toEqual([1, 3]);
    const brackets = [1, 2, 0, 1, 4, 2, 2, 3, 1]; // (1/2 + 1/4) × 2/3
    expect(firstOf(brackets)).toBe(1);
    expect(tokensOf(brackets)[0]).toBe('(');
    const front = [2, 3, 2, 3, 4, 0, 1, 4]; // 2/3 × 3/4 + 1/4
    expect(firstOf(front)).toBe(1);
    expect(winOf(G('calc'), front)).toEqual({ first: 1, p: 3, q: 4 });
    expect(outcomeOf(G('calc'), plain, { first: 2, p: 1, q: 2 }).ok).toBe(true);
    const left = outcomeOf(G('calc'), plain, { first: 1, p: 1, q: 3 });
    expect(left).toMatchObject({ ok: false, order: false, hisWay: [1, 3] });
    const words = runWords(G('calc'), plain, left, { first: 1, p: 1, q: 3 });
    expect(words).toContain('l’addition');
    expect(words).not.toContain('\\frac{1}{2}');
    const loose = outcomeOf(G('calc'), plain, { first: 2, p: 2, q: 4 });
    expect(loose).toMatchObject({ ok: false, equal: true, reduced: false });
    const off = outcomeOf(G('calc'), plain, { first: 2, p: 3, q: 4 });
    expect(runWords(G('calc'), plain, off, { first: 2, p: 3, q: 4 })).toContain('repère de la recette');
  });

  it('a recipe’s order is chosen ON the recipe: HIS next line, by either sign, with and without brackets', () => {
    const line = (nums, first) => lineBy(nums, first);
    // 1/4 + 3/4 × 1/3: × first → 1/4 + 1/4; + first → 1 × 1/3
    const plain = [1, 4, 0, 3, 4, 2, 1, 3];
    expect(line(plain, 2)).toEqual([[1, 4], '+', red(3, 12)]);
    expect(line(plain, 1)).toEqual([red(4, 4), '×', [1, 3]]);
    // 2/3 × 3/4 + 1/4: × first → 1/2 + 1/4; + first → 2/3 × 1
    const front = [2, 3, 2, 3, 4, 0, 1, 4];
    expect(line(front, 1)).toEqual([red(6, 12), '+', [1, 4]]);
    expect(line(front, 2)).toEqual([[2, 3], '×', red(16, 16)]);
    // (1/2 + 1/4) × 2/3: the bracket first → 3/4 × 2/3; the × first cuts through the bracket → 1/2 + 1/6
    const brackets = [1, 2, 0, 1, 4, 2, 2, 3, 1];
    expect(line(brackets, 1)).toEqual([red(6, 8), '×', [2, 3]]);
    expect(line(brackets, 2)).toEqual([[1, 2], '+', red(2, 12)]);
    // `legal` refuses that step: tapping the second sign is HIS choice, judged a wrong order — never a right one
    expect(firstOf(brackets)).toBe(1);
    const cut = outcomeOf(G('calc'), brackets, { first: 2, p: 2, q: 3 });
    expect(cut).toMatchObject({ ok: false, order: false, hisWay: [2, 3] });
    // each line, finished, gives what his order gives
    for (const n of [plain, front, brackets])
      for (const f of [1, 2]) {
        const [x, s, y] = line(n, f);
        const r = { '+': [x[0] * y[1] + y[0] * x[1], x[1] * y[1]], '×': [x[0] * y[0], x[1] * y[1]] }[s];
        expect(red(...r)).toEqual(recipeBy(n, f));
      }
    // 3/2 − 1/2 × 2/3 by − first: 1 × 2/3; 1/6 − 2/3 + 1/4 left to right: a relative, −1/2 + 1/4
    expect(line([3, 2, 1, 1, 2, 2, 2, 3], 1)).toEqual([[1, 1], '×', [2, 3]]);
    expect(line([1, 6, 1, 2, 3, 0, 1, 4], 1)).toEqual([[-1, 2], '+', [1, 4]]);
  });

  it('a wrong order: the words say what HIS order made of the recipe, never the right sign nor the value', () => {
    const plain = [1, 4, 0, 3, 4, 2, 1, 3]; // 1/4 + 3/4 × 1/3 = 1/2
    const his = { first: 1, p: 1, q: 3 };
    const words = runWords(G('calc'), plain, outcomeOf(G('calc'), plain, his), his);
    expect(words).toContain('Tu commences par l’addition');
    expect(words).toContain('la recette devient $1 \\times \\frac{1}{3}$, soit $\\frac{1}{3}$\u00a0L');
    expect(words).toContain('repère de la recette');
    expect(words).not.toContain('\\frac{1}{2}');
    expect(words).not.toMatch(/multiplication|passent|d’abord|parenth/);
    // his order wrong, his announcement on the recipe's mark: what his order gives is not what he announced
    const lucky = { first: 1, p: 1, q: 2 };
    const w2 = runWords(G('calc'), plain, outcomeOf(G('calc'), plain, lucky), lucky);
    expect(w2).toContain('soit $\\frac{1}{3}$\u00a0L, pas les $\\frac{1}{2}$\u00a0L que tu annonces.');
    expect(w2).not.toMatch(/multiplication|passent|parenth/);
    // against the brackets
    const brackets = [1, 2, 0, 1, 4, 2, 2, 3, 1];
    const cut = { first: 2, p: 2, q: 3 };
    const w3 = runWords(G('calc'), brackets, outcomeOf(G('calc'), brackets, cut), cut);
    expect(w3).toContain('Tu commences par la multiplication');
    expect(w3).toContain('$\\frac{1}{2} + \\frac{1}{6}$, soit $\\frac{2}{3}$\u00a0L');
    expect(w3).not.toMatch(/\\frac\{1\}\{2\}\$\u00a0L|parenth|passent/);
  });

  it('a handle stays in its range; he cannot take more parts than he cut', () => {
    expect(Object.keys(HANDLES)).toEqual(['op', 'serve', 'rest', 'litres', 'calc']);
    for (const names of Object.values(HANDLES)) for (const n of names) expect(RANGE[n]).toHaveLength(2);
    expect(setHandle({ d: 4, n: 1 }, 'n', 9)).toEqual({ d: 4, n: 4 });
    expect(setHandle({ d: 4, n: 4 }, 'd', 3)).toEqual({ d: 3, n: 3 });
    expect(setHandle({ p: 1, q: 1 }, 'q', 0)).toEqual({ p: 1, q: 1 });
    const his = { y: 5 };
    expect(setHandle(his, 'y', 5)).toBe(his);
    expect(addRow([{ id: 'a' }], { id: 'a', cells: [1] })).toHaveLength(1);
  });

  it('refuses data the scene cannot play', () => {
    const ok = { kind: 'jug', goals: [G('op', { pool: [['sum', 3, 4, 1, 2]] }), G('rest', { pool: [[1, 3, 1, 4]] })] };
    expect(checkJug(ok).host).toBe('Inès, au bar');
    const bad = (goal) => () => checkJug({ kind: 'jug', goals: [goal] });
    expect(bad(G('mix', { pool: [[1]] }))).toThrow(/kind/);
    expect(bad(G('op'))).toThrow(/a pool/);
    expect(bad(G('op', { battery: 9, pool: [['sum', 1, 2, 1, 2]] }))).toThrow(/1 to 8 cells/);
    expect(bad(G('op', { pool: [['sum', 3, 2, 3, 4]] }))).toThrow(/pitcher can show/); // 9/4 L
    expect(bad(G('op', { pool: [['left', 1, 4, 1, 2]] }))).toThrow(/pitcher can show/); // negative
    expect(bad(G('op', { pool: [['times', 3, 2, 2, 5]] }))).toThrow(/pitcher can show/); // 15/4 glasses
    expect(bad(G('op', { pool: [['of', 3, 2, 1, 2]] }))).toThrow(/under 1/);
    expect(
      bad(
        G('op', {
          once: true,
          pool: [
            ['sum', 1, 2, 1, 2],
            ['left', 1, 2, 1, 4],
          ],
        }),
      ),
    ).toThrow(/four kinds/);
    expect(
      bad(
        G('serve', {
          once: true,
          pool: [
            [1, 3, 1, 4],
            [1, 2, 1, 2],
          ],
        }),
      ),
    ).toThrow(/not one launch/);
    expect(bad(G('rest', { pool: [[4, 3, 1, 4]] }))).toThrow(/under 1/);
    expect(bad(G('litres', { pool: [[1, 3, 1, 4, 50]] }))).toThrow(/whole litres/);
    expect(bad(G('calc', { pool: [[1, 4, 1, 3, 4, 2, 1, 3]] }))).toThrow(/between 0 and/); // 1/4 − 1/4 = 0
    expect(bad(G('calc', { pool: [[1, 2, 2, 1, 2, 2, 1, 2]] }))).toThrow(/order changes/); // × then ×
    expect(() => checkJug({ kind: 'jug', goals: [] })).toThrow(/goals/);
  });
});
