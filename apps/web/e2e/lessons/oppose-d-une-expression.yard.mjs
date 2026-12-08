// The walk's descriptor of lesson `oppose-d-une-expression` (e2e/slab-yard.mjs): the written answers typed BY HAND —
// worked out here from each statement, never read from the lesson — and the evidence each first try must send.
export default {
  byHand: [
    // key 1 — « −(6x − 11) = [ ]x [±] [ ] »
    { step: 'k1', round: 5, type: [-6, '+', 11], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // key 2 — « 7x − (3x + 5) = [ ]x [±] [ ] »
    { step: 'k2', round: 6, type: [4, '−', 5], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // the brevet — A = 9x − (4x + 7) · B = −3(2x − 5) · A + B · its value at x = 3 (a number alone: no evidence)
    {
      step: 'brevet',
      round: 0,
      type: [[5, '−', 7], [-6, '+', 15], [-1, 8], [5]],
      expect: [
        { point: 'P2', kind: 'poly', context: 'case' },
        { point: 'P3', kind: 'poly', context: 'case' },
        { point: 'P2', kind: 'poly', context: 'case' },
        null,
      ],
    },
  ],
  shoot: { 'k1:4': 'forge', 'k3:3': 'written-solved' },
};
