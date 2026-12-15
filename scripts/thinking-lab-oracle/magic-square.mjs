// ORACLE of « Le carré magique » (#130, the Lo Shu): the nine numbers a … a + 8 in a 3 × 3 square, every row, column
// and diagonal with the same sum. The centre is found WITHOUT the formula: every arrangement of the nine numbers is
// tried (9! = 362 880), the magic ones kept, and their centre read — it must be the same in all of them (forced).
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

/** Every magic arrangement of `numbers` (each a list of 9). */
export function magicArrangements(numbers) {
  const out = [];
  const cells = Array(9);
  const used = Array(numbers.length).fill(false);
  const isMagic = () => {
    const s = cells[0] + cells[1] + cells[2];
    return LINES.every(([i, j, k]) => cells[i] + cells[j] + cells[k] === s);
  };
  (function place(pos) {
    if (pos === 9) {
      if (isMagic()) out.push(cells.slice());
      return;
    }
    for (let i = 0; i < numbers.length; i += 1) {
      if (used[i]) continue;
      used[i] = true;
      cells[pos] = numbers[i];
      place(pos + 1);
      used[i] = false;
    }
  })(0);
  return out;
}

export const ORACLE = {
  'magic-square': {
    answer: ({ a }) => {
      const numbers = Array.from({ length: 9 }, (_, i) => Number(a) + i);
      const all = magicArrangements(numbers);
      if (all.length === 0) throw new Error('no magic square');
      const centres = new Set(all.map((c) => c[4]));
      if (centres.size !== 1) throw new Error(`the centre is not forced: ${[...centres]}`);
      return [...centres][0];
    },
  },
};
