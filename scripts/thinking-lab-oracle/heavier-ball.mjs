// ORACLE of « La bille plus lourde » (#128, `heavier-ball`): n = 3^k balls, one heavier, a two-pan balance with no
// weights; the fewest weighings that find it FOR SURE. The content writes the answer as k; this file never reads that
// formula. It PROVES the minimum:
//   - n ≤ 9: an EXHAUSTIVE game search over the real balls (bitmasks): every weighing (any set on the left, any set of
//     the same size on the right, from all n balls — cleared ones included), every outcome, until one suspect is left;
//     the minimum is the first w for which a strategy exists, so w − 1 is proven impossible;
//   - any n: the counting bound (w weighings give at most 3^w different answer sequences, and n balls need n of them),
//     then a strategy reaching it — the thirds, PLAYED for every possible heavy ball and counted.
// The two must agree with a second exhaustive search over the counts of suspects (balls of one kind are alike).

/** Exhaustive search over the balls themselves: can `suspects` (bitmask of n) be resolved in w weighings? */
function exhaustive(n) {
  const all = (1 << n) - 1;
  const pop = (m) => {
    let c = 0;
    for (let x = m; x; x &= x - 1) c += 1;
    return c;
  };
  const memo = new Map();
  const can = (sus, w) => {
    if (pop(sus) <= 1) return true;
    if (w === 0) return false;
    const key = sus * 16 + w;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    for (let L = 1; L <= all && !ok; L += 1) {
      const rest = all & ~L;
      const size = pop(L);
      if (size * 2 > n) continue;
      // every R ⊆ rest with |R| = |L| (enumerate the submasks of `rest`)
      for (let R = rest; R > 0 && !ok; R = (R - 1) & rest) {
        if (pop(R) !== size || R < L) continue; // L and R swapped is the same weighing
        const outcomes = [sus & L, sus & R, sus & ~(L | R) & all];
        ok = outcomes.every((o) => o === 0 || can(o, w - 1));
      }
    }
    memo.set(key, ok);
    return ok;
  };
  for (let w = 0; ; w += 1) if (can(all, w)) return w;
}

/** Exhaustive search over the counts: s suspects, with or without a ball known to be normal. */
function byCounts(n) {
  const memo = new Map();
  const f = (s, spare) => {
    if (s <= 1) return 0;
    const key = `${s}:${spare}`;
    if (memo.has(key)) return memo.get(key);
    let best = Infinity;
    for (let a = 0; a <= s; a += 1) {
      for (let b = 0; a + b <= s; b += 1) {
        if (a + b === 0 || a === s || b === s) continue; // a weighing that cannot split the suspects
        if (a !== b && !spare) continue; // unequal numbers of suspects need known-normal balls to fill a pan
        if (a !== b && Math.abs(a - b) > n - s) continue;
        const worst = Math.max(f(a, true), f(b, true), f(s - a - b, true));
        best = Math.min(best, 1 + worst);
      }
    }
    memo.set(key, best);
    return best;
  };
  return f(n, false);
}

/** The thirds, played for each possible heavy ball: the most weighings it ever needs. */
function thirdsWorst(n) {
  let worst = 0;
  for (let heavy = 0; heavy < n; heavy += 1) {
    let sus = Array.from({ length: n }, (_, i) => i);
    let count = 0;
    while (sus.length > 1) {
      const t = Math.ceil(sus.length / 3);
      const left = sus.slice(0, t);
      const right = sus.slice(t, 2 * t);
      count += 1;
      if (left.includes(heavy)) sus = left;
      else if (right.includes(heavy)) sus = right;
      else sus = sus.slice(2 * t);
    }
    if (sus[0] !== heavy) throw new Error('the thirds lost the heavy ball');
    worst = Math.max(worst, count);
  }
  return worst;
}

/** The counting bound: the fewest w with 3^w ≥ n. */
function lowerBound(n) {
  let w = 0;
  for (let reach = 1; reach < n; reach *= 3) w += 1;
  return w;
}

function minimum(n) {
  const low = lowerBound(n);
  const high = thirdsWorst(n);
  if (low !== high) throw new Error(`no proof for ${n}: bound ${low}, strategy ${high}`);
  if (byCounts(n) !== low) throw new Error(`the count search disagrees for ${n}`);
  if (n <= 9 && exhaustive(n) !== low) throw new Error(`the exhaustive search disagrees for ${n}`);
  return low;
}

export const ORACLE = {
  'heavier-ball': {
    answer: ({ k }) => minimum(3 ** Number(k)),
  },
};
