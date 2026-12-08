/**
 * The walk's descriptor of lesson `mettre-un-probleme-en-equation` (world `riddle-isle`, walked by `e2e/riddle-isle.mjs`,
 * which also plays its first station by hand): for each learning point, ONE written answer of « Le carnet du détective »
 * typed by hand, and the evidence it must send. The values are written here from the statements, never read from the
 * lesson's own answers.
 */
export default {
  byHand: [
    // Zoé has x €, Malo 15 € more, 71 € together → x + (x + [15]) = [71]
    { step: 'carnet', round: 0, type: ['15', '71'], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // 7x − 4 = 3x + 20 → x = [6]
    { step: 'carnet', round: 2, type: ['6'], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // for x = 6: 7 × 6 − 4 = [38] and 3 × 6 + 20 = [38]
    { step: 'carnet', round: 4, type: ['38', '38'], expect: { point: 'P3', kind: 'poly', context: 'trainer' } },
  ],
};
