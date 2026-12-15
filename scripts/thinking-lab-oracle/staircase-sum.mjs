// ORACLE of « L’escalier de cubes » (#131, 2026-12-14). The answer is re-computed WITHOUT the content's formula
// n(n + 1)/2: the staircase is built cube by cube on a grid (step k is a column of k cubes) and every cube laid is
// counted.
export const ORACLE = {
  'staircase-sum': {
    answer: ({ n }) => {
      const grid = Array.from({ length: n }, () => new Array(n).fill(false));
      for (let step = 1; step <= n; step += 1) for (let h = 0; h < step; h += 1) grid[step - 1][h] = true;
      return grid.flat().filter(Boolean).length;
    },
  },
};
