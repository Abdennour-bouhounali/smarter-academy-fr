// ORACLE of « La tablette de chocolat » (#133). The answer is NOT read from a formula: every way of breaking the bar is
// searched. A state is the multiset of the pieces still to break (as sorted "h×w" sizes); a break replaces one piece by
// the two pieces cut along one of its grooves. The smallest AND the largest number of breaks that leave only squares
// are computed by memoised search over all break orders — they must be equal (the surprise of the puzzle), and the
// oracle refuses to answer otherwise.
const key = (pieces) => pieces.map(([h, w]) => `${Math.min(h, w)}x${Math.max(h, w)}`).sort().join(',');

function extremes(rows, cols) {
  const memo = new Map();
  const walk = (pieces) => {
    const todo = pieces.filter(([h, w]) => h * w > 1);
    if (!todo.length) return [0, 0];
    const k = key(todo);
    if (memo.has(k)) return memo.get(k);
    let lo = Infinity;
    let hi = -Infinity;
    todo.forEach(([h, w], i) => {
      const rest = todo.filter((_, j) => j !== i);
      const cuts = [];
      for (let a = 1; a < w; a += 1) cuts.push([[h, a], [h, w - a]]);
      for (let a = 1; a < h; a += 1) cuts.push([[a, w], [h - a, w]]);
      for (const [p, q] of cuts) {
        const [l, m] = walk([...rest, p, q]);
        lo = Math.min(lo, l + 1);
        hi = Math.max(hi, m + 1);
      }
    });
    memo.set(k, [lo, hi]);
    return [lo, hi];
  };
  return walk([[rows, cols]]);
}

export const ORACLE = {
  /** A bar of 4 × c squares: the fewest breaks over every order, checked equal to the most. */
  'chocolate-bar': {
    answer: ({ c }) => {
      const [lo, hi] = extremes(4, Number(c));
      if (lo !== hi) throw new Error(`the order matters for 4 × ${c}: ${lo} to ${hi}`);
      return lo;
    },
  },
};
