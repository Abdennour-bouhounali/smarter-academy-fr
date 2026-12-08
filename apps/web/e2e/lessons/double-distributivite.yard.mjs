/**
 * The walk's descriptor of lesson `double-distributivite` (world `slab-yard`): for each learning point, ONE written
 * answer the walk types by hand (every other round is played by its solver), and the evidence it must send.
 * `step` is a step id of `world/yard.js › YARD.steps`, `round` the index of the round in that step, `type` what goes in
 * each hole of its template, in order (a number as typed, a sign « + » / « − »).
 */
export default {
  byHand: [
    // key 1, after the forge: (x + 6)(x + 7) = x² + [13]x + [42]
    { step: 'k1', round: 5, type: ['13', '42'], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // key 2, the last round: x(x + 9) + 8(x + 9) = x² + [17]x + [72]
    { step: 'k2', round: 4, type: ['17', '72'], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // key 3: (x − 4)(x + 6) = x² [+] [2]x [−] [24]
    { step: 'k3', round: 3, type: ['+', '2', '−', '24'], expect: { point: 'P3', kind: 'poly', context: 'trainer' } },
    // key 4: (2x − 1)(x + 3) = [3] × [5] = [15] ; 2x² + 5x − 3 = [15]
    { step: 'k4', round: 2, type: ['3', '5', '15', '15'], expect: { point: 'P4', kind: 'poly', context: 'trainer' } },
  ],
};
