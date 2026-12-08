/**
 * The walk's descriptor of lesson `calculer-avec-des-fractions` (world `riddle-isle`, walked by `e2e/riddle-isle.mjs`): for
 * each learning point, ONE written answer typed by hand, and the evidence it must send. The values are written here
 * from the statements, never read from the lesson's own answers.
 */
export default {
  byHand: [
    // key 1: the 2/3 of 3/4 kg → [1] / [2]
    { step: 'k1', round: 2, type: ['1', '2'], expect: { point: 'P1', kind: 'fraction', context: 'trainer' } },
    // key 2: 3/5 emptied, then 1/2 of the 2/5 left → [1] / [5]
    { step: 'k2', round: 4, type: ['1', '5'], expect: { point: 'P2', kind: 'fraction', context: 'trainer' } },
    // key 3: A = 1/4 + 3/4 × 1/3 = 1/4 + 1/4 → [1] / [2]
    { step: 'k3', round: 4, type: ['1', '2'], expect: { point: 'P3', kind: 'fraction', context: 'trainer' } },
  ],
};
