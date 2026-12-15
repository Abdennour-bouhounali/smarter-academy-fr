// ORACLE of the first voiced challenges (2026-12-14). Each answer is re-computed by a path that does NOT read the
// content's formula: here the story is simulated day by day.
export const ORACLE = {
  /** The snail: h metres deep, +3 by day, −2 by night. The day he passes the rim, counted by living every day. */
  'snail-in-well': {
    answer: ({ h }) => {
      let height = 0;
      for (let day = 1; ; day += 1) {
        height += 3;
        if (height >= h) return day;
        height -= 2;
      }
    },
  },
  /** The climbing gym: A = 9 € an entry; B = a card of c € then 6 € an entry. The first number of entries where B
   *  costs strictly less, found by paying entry after entry (no break-even formula). */
  'climbing-gym': {
    answer: ({ c }) => {
      let a = 0;
      let b = c;
      for (let n = 1; n < 10000; n += 1) {
        a += 9;
        b += 6;
        if (b < a) return n;
      }
      throw new Error('B is never cheaper');
    },
  },
};
