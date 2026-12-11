/**
 * « Révision » of lesson `histogramme` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three stops,
 * one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (the trips to school, tomato plants, the collège's cross-country run —
 * none is the world's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'lire',
      name: 'Lire',
      title: 'Lire un histogramme',
      cards: [
        {
          kind: 'rule',
          ask: 'Dans un histogramme, que dit la hauteur d’une barre ?',
          body: [
            'Les valeurs sont regroupées en classes de même amplitude ; les barres se touchent.',
            'La hauteur d’une barre est l’effectif de sa classe. Une classe contient sa borne de gauche, pas celle de droite.',
          ],
          formula: '$[10\\,;20[ \\quad : \\quad 10 \\leqslant t < 20$',
        },
        {
          kind: 'brevet',
          ask: [
            'On a demandé à des élèves la durée de leur trajet, en minutes. Classes $[0\\,;10[$, $[10\\,;20[$, $[20\\,;30[$, $[30\\,;40[$ ; hauteurs des barres : 8 ; 11 ; 6 ; 3.',
            '1) Combien d’élèves mettent au moins 10 minutes et moins de 20 minutes ?',
            '2) Dans quelle classe compte-t-on un trajet de 20 minutes pile ? Justifie.',
            '3) Combien d’élèves a-t-on interrogés ?',
          ],
          lines: [
            '1) La barre de $[10\\,;20[$ monte à 11 : 11 élèves.',
            '2) $20 \\leqslant 20 < 30$ : la classe $[20\\,;30[$.',
            '3) $8 + 11 + 6 + 3 = 28$',
            'On a interrogé 28 élèves.',
          ],
        },
        {
          kind: 'trap',
          ask: '« La barre de $[20\\,;30[$ monte à 6 : le trajet dure 6 minutes. »',
          why: [
            'Non : la hauteur compte des élèves, elle ne mesure pas une durée.',
            '6 élèves ont un trajet d’au moins 20 minutes et de moins de 30 minutes.',
          ],
        },
        {
          kind: 'type',
          ask: ['Un histogramme a quatre barres, de hauteurs 5, 9, 4 et 2.', 'Combien de valeurs compte la série ?'],
          before: 'La série compte',
          unit: 'valeurs',
          answer: 20,
          wrong: [
            { is: 9, why: 'Tu as lu la plus haute barre. La série compte les valeurs de toutes les barres.' },
            { is: 4, why: 'Tu as compté les barres. Chaque barre compte plusieurs valeurs.' },
          ],
          miss: 'Pas encore. Chaque valeur est dans une barre, et une seule : additionne les hauteurs.',
          ok: 'La somme des hauteurs est l’effectif total.',
          done: '$5 + 9 + 4 + 2 = 20$',
        },
      ],
    },
    {
      id: 'tracer',
      name: 'Tracer',
      title: 'Tracer un histogramme',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment passe-t-on d’une liste de valeurs à un histogramme ?',
          body: [
            'On range chaque valeur dans une seule classe, on compte, puis on trace une barre par classe.',
            'La somme des hauteurs est l’effectif total : on s’en sert pour vérifier.',
          ],
          formula:
            '$\\text{valeurs} \\rightarrow \\text{classes} \\rightarrow \\text{effectifs} \\rightarrow \\text{barres}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Les tailles de dix plants de tomates, en cm : 12 ; 25 ; 8 ; 20 ; 17 ; 31 ; 10 ; 29 ; 22 ; 15. On choisit des classes d’amplitude 10, de 0 à 40.',
            '1) Dans quelles classes range-t-on 10 cm et 20 cm ? Justifie.',
            '2) Donne la hauteur de chaque barre.',
            '3) Vérifie ton tableau.',
          ],
          lines: [
            '1) Une classe contient sa borne de gauche : 10 va dans $[10\\,;20[$, 20 dans $[20\\,;30[$.',
            '2) Les hauteurs : 1 ; 4 ; 4 ; 1.',
            '3) $1 + 4 + 4 + 1 = 10$',
            'Les dix plants sont comptés, chacun une seule fois.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 20 cm est une borne : je le compte dans $[10\\,;20[$ et dans $[20\\,;30[$. »',
          why: [
            'Non : ce plant serait compté deux fois, et la somme des hauteurs dépasserait 10.',
            'Une classe contient sa borne de gauche : 20 va dans $[20\\,;30[$, et là seulement.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Les valeurs 4 ; 10 ; 7 ; 15 ; 12 ; 9. Quelles sont les hauteurs des barres de $[0\\,;5[$, $[5\\,;10[$, $[10\\,;15[$ et $[15\\,;20[$ ?',
          options: ['1 ; 2 ; 2 ; 1', '1 ; 3 ; 2 ; 0', '1 ; 3 ; 1 ; 1', '1 ; 2 ; 3 ; 1'],
          correct: 0,
          wrong: {
            1: 'Tu as rangé 10 et 15 dans les classes qu’ils ferment. Une classe s’arrête avant sa borne de droite.',
            2: 'Tu as rangé 10 dans $[5\\,;10[$ : cette classe s’arrête avant 10.',
            3: 'Additionne tes hauteurs : tu trouves 7 pour 6 valeurs. Une valeur est comptée deux fois.',
          },
          ok: '10 ouvre $[10\\,;15[$ et 15 ouvre $[15\\,;20[$ : six valeurs, six cases.',
        },
      ],
    },
    {
      id: 'groupe',
      name: 'Un groupe',
      title: 'L’effectif et la fréquence d’un groupe',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouve-t-on l’effectif, puis la fréquence, d’un groupe de classes ?',
          body: [
            'On additionne les hauteurs des barres du groupe : c’est son effectif.',
            'On divise cet effectif par l’effectif total : c’est sa fréquence.',
          ],
          formula: '$\\text{fréquence} = \\dfrac{\\text{effectif du groupe}}{\\text{effectif total}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'Au cross du collège, 40 élèves ont couru pendant 30 minutes. Distances en km : classes $[2\\,;3[$, $[3\\,;4[$, $[4\\,;5[$, $[5\\,;6[$ ; hauteurs des barres : 4 ; 12 ; 16 ; 8.',
            '1) Combien d’élèves ont couru au moins 4 km ?',
            '2) Calcule la fréquence de ce groupe, en pourcentage.',
            '3) Le défi du professeur : la moitié des élèves, au moins, à 4 km ou plus. Est-il réussi ?',
          ],
          lines: [
            '1) $16 + 8 = 24$ élèves',
            '2) $\\dfrac{24}{40} = 0{,}6 = 60\\,\\%$',
            '3) $60\\,\\% > 50\\,\\%$',
            'Le défi est réussi : plus de la moitié des élèves ont couru au moins 4 km.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 24 élèves ont couru au moins 4 km : la fréquence est 24 %. »',
          why: [
            'Non : 24 est un effectif, sur 40 élèves et non sur 100.',
            'La fréquence est $\\dfrac{24}{40} = 0{,}6$, soit $60\\,\\%$.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Dans une série de 50 valeurs, 14 valeurs sont d’au moins 10.',
            'Quelle est la fréquence de ce groupe, en pourcentage ?',
          ],
          before: 'La fréquence est',
          unit: '%',
          answer: 28,
          wrong: [
            { is: 14, why: 'Tu as donné l’effectif du groupe. La fréquence le compare aux 50 valeurs.' },
            {
              is: 7,
              why: 'Tu as divisé 14 par 2. Sur 100, le groupe compte deux fois plus de valeurs, pas deux fois moins.',
            },
            { is: 64, why: 'Tu as ajouté 14 et 50. Une fréquence est un quotient.' },
          ],
          miss: 'Pas encore. Divise l’effectif du groupe par l’effectif total, puis écris le quotient sur 100.',
          ok: 'L’effectif du groupe, divisé par l’effectif total.',
          done: '$\\dfrac{14}{50} = 0{,}28 = 28\\,\\%$',
        },
      ],
    },
  ],
};
