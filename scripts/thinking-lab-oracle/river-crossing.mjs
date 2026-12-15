// ORACLE of « La traversée de la rivière » (#129, river-crossing). The answer is re-computed without reading the
// content: a breadth-first search over every state of the two banks (where Inès and her boat are, where each of the
// three things is), one edge per legal crossing (Inès alone or with ONE thing of her bank; the bank she leaves must hold
// no pair « eater, eaten »). The depth of the first state with everything across is the least number of crossings.
const THINGS = ['renard', 'poule', 'grain'];
const EATS = [
  ['renard', 'poule'],
  ['poule', 'grain'],
];

function leastCrossings() {
  const key = (side, at) => `${side}:${THINGS.map((t) => at[t]).join('')}`;
  const start = { side: 0, at: Object.fromEntries(THINGS.map((t) => [t, 0])) };
  const seen = new Set([key(start.side, start.at)]);
  let frontier = [start];
  for (let depth = 0; frontier.length; depth += 1) {
    const next = [];
    for (const { side, at } of frontier) {
      if (side === 1 && THINGS.every((t) => at[t] === 1)) return depth;
      for (const cargo of [null, ...THINGS.filter((t) => at[t] === side)]) {
        const to = { ...at };
        if (cargo) to[cargo] = 1 - side;
        const unsafe = EATS.some(([a, b]) => to[a] === side && to[b] === side);
        if (unsafe) continue;
        const k = key(1 - side, to);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ side: 1 - side, at: to });
      }
    }
    frontier = next;
  }
  throw new Error('no way across');
}

export const ORACLE = {
  'river-crossing': {
    answer: () => leastCrossings(),
  },
};
