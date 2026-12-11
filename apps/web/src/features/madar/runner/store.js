/**
 * « Les rails de Zéro » — what the run keeps ON THIS DEVICE, per student: the best points, the most coins in one run,
 * every coin ever gathered. The server keeps the rest (the best distance = the score, the right gates, the rounds, the
 * week's ranking); it has no field for coins or points (MADAR_GAME.md §16ter).
 */
const key = (userId) => `madar.runner.${userId ?? 'guest'}`;
const EMPTY = Object.freeze({ bestPoints: 0, bestCoins: 0, totalCoins: 0 });

export function readRunnerStore(userId) {
  try {
    const raw = JSON.parse(window.localStorage.getItem(key(userId)) ?? 'null');
    return raw && typeof raw === 'object' ? { ...EMPTY, ...raw } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

/** Keep a finished run: returns the new store and what it beat ({ points, coins } true when a record). */
export function keepRun(userId, { points = 0, coins = 0 }) {
  const cur = readRunnerStore(userId);
  const next = {
    bestPoints: Math.max(cur.bestPoints, points),
    bestCoins: Math.max(cur.bestCoins, coins),
    totalCoins: cur.totalCoins + Math.max(0, coins),
  };
  try {
    window.localStorage.setItem(key(userId), JSON.stringify(next));
  } catch {
    // no storage: the record lives for this run only
  }
  return { store: next, beat: { points: points > cur.bestPoints && points > 0, coins: coins > cur.bestCoins && coins > 0 } };
}
