// ORACLE of « Les billes de Lina et Tom » (#123, `singapore-bars`). The statement: Lina has k times Tom's marbles;
// if she gives g = (k − 1)² marbles to Tom, they have as many. The answer is re-computed WITHOUT the bar model's
// formula: every possible count of Tom's marbles is tried, the gift is played, and the first count where both
// children end level gives Lina's marbles.
export const ORACLE = {
  'singapore-bars': {
    answer: ({ k }) => {
      const g = (k - 1) * (k - 1);
      for (let tom = 0; tom <= 10000; tom += 1) {
        const lina = k * tom;
        if (lina < g) continue; // she cannot give marbles she has not got
        if (lina - g === tom + g) return lina;
      }
      throw new Error('no count of marbles makes them level');
    },
  },
};
