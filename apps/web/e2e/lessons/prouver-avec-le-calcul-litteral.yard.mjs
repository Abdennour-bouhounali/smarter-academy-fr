// The walk's descriptor of lesson `prouver-avec-le-calcul-litteral` (e2e/slab-yard.mjs): the written answers typed BY
// HAND — worked out here from each statement, never read from the lesson — and the evidence each first try must send.
export default {
  byHand: [
    // key 1 — « choisir x ; ajouter 5 ; multiplier par 4 ; soustraire 7 » : 4(x + 5) − 7 = [4]x [+] [13]
    { step: 'k1', round: 3, type: [4, '+', 13], expect: { point: 'P1', kind: 'poly', context: 'trainer' } },
    // key 2 — « (x + 2)² − 4 = x² + [4]x + [4] − 4 = x² + [4]x »
    { step: 'k2', round: 1, type: [4, 4, 4], expect: { point: 'P2', kind: 'poly', context: 'trainer' } },
    // key 3 — « x² + 6 = 5x » refuted: pour x = [4] : x² + 6 = [22] et 5x = [20] (a choice: the chip cycles 2 → 3 → 4)
    { step: 'k3', round: 4, type: ['4', 22, 20], expect: { point: 'P3', kind: 'poly', context: 'trainer' } },
    // key 4 — « n + (n + 1) + (n + 2) = [3]n + [3] = 3(n + [1]) »
    { step: 'k4', round: 2, type: [3, 3, 1], expect: { point: 'P4', kind: 'poly', context: 'trainer' } },
    // the brevet — A at 3, A at −2 (numbers alone: no evidence), A reduced, A and B the same (both P2)
    {
      step: 'brevet',
      round: 0,
      type: [[6], [-4], [5, 2, 10, 2], [2, 'oui']],
      expect: [
        null,
        null,
        { point: 'P2', kind: 'poly', context: 'case' },
        { point: 'P2', kind: 'poly', context: 'case' },
      ],
    },
  ],
};
