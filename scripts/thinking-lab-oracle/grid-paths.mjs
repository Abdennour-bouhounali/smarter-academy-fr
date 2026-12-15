// ORACLE of « Les chemins du quartier » (#132, grid-paths). The answer is re-computed WITHOUT the content's formula
// (a product over 6) nor Pascal's sums: every word of 3 + r letters over {E, N} is enumerated, and the words that
// reach the school (exactly 3 steps east and r steps north, never leaving the grid) are counted one by one.
export const ORACLE = {
  'grid-paths': {
    answer: ({ r }) => {
      const c = 3;
      const len = c + r;
      let count = 0;
      for (let mask = 0; mask < 2 ** len; mask += 1) {
        let x = 0;
        let y = 0;
        let inside = true;
        for (let k = 0; k < len; k += 1) {
          if ((mask >> k) & 1) x += 1;
          else y += 1;
          if (x > c || y > r) inside = false;
        }
        if (inside && x === c && y === r) count += 1;
      }
      return count;
    },
  },
};
