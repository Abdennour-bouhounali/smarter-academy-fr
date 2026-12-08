/**
 * The walk's descriptor of lesson `equation-x-carre-egal-a` (world `riddle-isle`, walked by `e2e/riddle-isle.mjs`): for each
 * learning point, ONE written answer typed by hand, and the evidence it must send. The values are written here from
 * the statements, never read from the lesson's own answers.
 */
export default {
  byHand: [
    // key 1: x² = 81 has [2] solutions, x² = 0 has [1], x² = −5 has [0]
    { step: 'k1', round: 5, type: ['2', '1', '0'], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // key 2: x² = 64 → x = [8] or x = [−8]
    { step: 'k2', round: 3, type: ['8', '−8'], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // key 3: 2x² = 50, that is x² = 25 → x = [5] or x = [−5]
    { step: 'k3', round: 2, type: ['5', '−5'], expect: { point: 'P3', kind: 'poly', context: 'trainer' } },
  ],
};
