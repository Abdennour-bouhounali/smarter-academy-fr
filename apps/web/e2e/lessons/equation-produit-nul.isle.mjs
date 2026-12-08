/**
 * The walk's descriptor of lesson `equation-produit-nul` (world `riddle-isle`, walked by `e2e/riddle-isle.mjs`): for each
 * learning point, ONE written answer typed by hand, and the evidence it must send. The values are written here from
 * the statements, never read from the lesson's own answers.
 */
export default {
  byHand: [
    // key 1: A = (x − 3)(x + 5) for x = 3 → 3 − 3 = [0], 3 + 5 = [8], A = [0]
    { step: 'k1', round: 4, type: ['0', '8', '0'], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // key 2: (x − 6)(x + 9) = 0 → x = [−9] or x = [6]
    { step: 'k2', round: 1, type: ['−9', '6'], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // key 3: x² − 49 = 0 → x = [−7] or x = [7]
    { step: 'k3', round: 3, type: ['−7', '7'], expect: { point: 'P3', kind: 'poly', context: 'trainer' } },
  ],
};
