// ORACLE of « L’échelle du peintre » (#9003, ladder-wall). The answer is re-computed WITHOUT the cosine: the ladder of
// l m is put in coordinates (the foot of the wall at the origin), its top found by Pythagore (h = √(L² − x²)), its
// angle with the ground read with atan2; the farthest foot x whose angle is still ≥ 65° is found by bisection, then
// rounded to the centimetre as the statement asks.
export const ORACLE = {
  'ladder-wall': {
    answer: ({ l }) => {
      const L = 100 * Number(l); // cm
      const angle = (x) => (Math.atan2(Math.sqrt(L * L - x * x), x) * 180) / Math.PI;
      let lo = 0; // angle 90° ≥ 65°
      let hi = L; // angle 0° < 65°
      for (let i = 0; i < 200; i += 1) {
        const mid = (lo + hi) / 2;
        if (angle(mid) >= 65) lo = mid;
        else hi = mid;
      }
      const best = Math.round(lo);
      // the rounded distance must not be ambiguous for a pupil (« 253 to be safe »): the boundary is below .5
      if (lo - Math.floor(lo) >= 0.5) throw new Error(`the boundary ${lo} rounds up past the rule`);
      return best;
    },
  },
};
