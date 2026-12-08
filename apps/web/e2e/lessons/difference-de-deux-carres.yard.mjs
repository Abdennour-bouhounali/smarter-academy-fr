// The walk's descriptor of lesson `difference-de-deux-carres` (e2e/slab-yard.mjs): the written answers typed BY HAND —
// worked out here from each statement, never read from the lesson — and the evidence each first try must send.
export default {
  byHand: [
    // key 1 — « (x + 7)(x − 7) = x² − [ ] »
    { step: 'k1', round: 4, type: [49], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // key 2 — « 36x² − 121 = ([ ]x)² − [ ]² » (a and b, sent under P2)
    { step: 'k2', round: 4, type: [6, 11], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // key 2 — « x² − 64 = (x + [ ])(x − [ ]) »
    { step: 'k2', round: 5, type: [8, 8], expect: { point: 'P3', kind: 'poly', context: 'trainer' } },
    // key 3 — « (x + 5)² = x² + [ ]x + [ ] »
    { step: 'k3', round: 3, type: [10, 25], expect: { point: 'P4', kind: 'poly', context: 'trainer' } },
    // the brevet — E = (2x + 3)² − 16: developed (P4), factorised (P3), its values at x = 0 and x = 1 (no evidence)
    {
      step: 'brevet',
      round: 0,
      type: [[4, 12, '−', 7], [7, '−', 1], [-7, -7], [9]],
      expect: [
        { point: 'P4', kind: 'poly', context: 'case' },
        { point: 'P3', kind: 'poly', context: 'case' },
        null,
        null,
      ],
    },
  ],
};
