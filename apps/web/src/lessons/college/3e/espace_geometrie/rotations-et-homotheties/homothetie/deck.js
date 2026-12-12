/**
 * « Révision » of lesson `homothetie` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three stops, one
 * per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a video projector, a magnifying glass, a camera's sensor, a street
 * lamp — none is the world's, none the bank's, none a textbook's). Every number is re-computed by `deck.test.js` of
 * this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'rapport-positif',
      name: 'Rapport positif',
      title: 'L’image par une homothétie de rapport positif',
      cards: [
        {
          kind: 'rule',
          ask: 'Où est l’image d’un point par une homothétie de centre $O$ et de rapport $k > 0$ ?',
          body: [
            "Sur la demi-droite $[OM)$, et $OM' = k \\times OM$ : chaque longueur est multipliée par $k$.",
            'Si $k > 1$, c’est un agrandissement ; si $0 < k < 1$, une réduction.',
          ],
          formula: "$M' \\in [OM) \\qquad OM' = k \\times OM$",
        },
        {
          kind: 'brevet',
          ask: [
            'Un vidéoprojecteur $O$ projette une diapositive sur un mur : c’est une homothétie de centre $O$ et de rapport $12$. Sur la diapositive, un logo mesure $1{,}8$ cm et un point $P$ est à $3{,}5$ cm de $O$.',
            '1) Est-ce un agrandissement ou une réduction ?',
            '2) Calcule la longueur du logo sur le mur.',
            "3) Calcule $OP'$.",
          ],
          lines: [
            '1) $12 > 1$ : un agrandissement',
            '2) $12 \\times 1{,}8 = 21{,}6$ cm',
            "3) $OP' = 12 \\times 3{,}5 = 42$ cm",
            'Sur le mur, le logo mesure 21,6 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: "« Rapport $1{,}5$ : $OM = 12$ donne $OM' = 18$, donc $ON = 30$ donne $ON' = 36$. »",
          why: ['Non : on a ajouté $6$ au lieu de multiplier par $1{,}5$.', "$ON' = 1{,}5 \\times 30 = 45$."],
        },
        {
          kind: 'type',
          ask: [
            'Une loupe agrandit par une homothétie de rapport $2{,}5$.',
            'Un timbre de $3{,}2$ cm apparaît long de combien de cm ?',
          ],
          before: 'longueur :',
          answer: 8,
          wrong: [
            { is: 5.7, why: 'Tu as ajouté le rapport : une homothétie multiplie les longueurs.' },
            { is: 1.28, why: 'Tu as divisé par le rapport : la loupe agrandit.' },
            { is: 0.7, why: 'Tu as retranché le rapport : une homothétie multiplie.' },
          ],
          miss: 'Pas encore. Combien de fois plus long, et à partir de quelle longueur ?',
          ok: 'La longueur multipliée par le rapport.',
          done: '$2{,}5 \\times 3{,}2 = 8$ cm',
        },
      ],
    },
    {
      id: 'rapport-negatif',
      name: 'Rapport négatif',
      title: 'Un rapport négatif : de l’autre côté du centre',
      cards: [
        {
          kind: 'rule',
          ask: 'Où est l’image d’un point si le rapport $k$ est négatif ?',
          body: [
            "Sur la droite $(OM)$, de l’autre côté de $O$, et $OM' = (-k) \\times OM$.",
            'Le rapport $-1$ est la symétrie de centre $O$.',
          ],
          formula: "$k < 0 : \\; OM' = (-k) \\times OM$",
        },
        {
          kind: 'brevet',
          ask: [
            'Dans un appareil photo, l’image sur le capteur est celle d’un arbre par une homothétie de centre l’objectif $O$ et de rapport $-0{,}002$. L’arbre mesure $7{,}5$ m.',
            '1) L’image est-elle du même côté de $O$ que l’arbre ?',
            '2) Calcule la hauteur de l’image, en mm.',
            '3) L’image a-t-elle la tête en bas ?',
          ],
          lines: [
            '1) $-0{,}002 < 0$ : non, de l’autre côté',
            '2) $0{,}002 \\times 7\\,500 = 15$ mm',
            '3) oui : un rapport négatif retourne l’image',
            'Sur le capteur, l’arbre mesure 15 mm, la tête en bas.',
          ],
        },
        {
          kind: 'trap',
          ask: "« Rapport $-4$ et $OM = 2{,}5$ cm, donc $OM' = -10$ cm. »",
          why: [
            'Non : une distance n’est jamais négative.',
            "Le signe dit le côté : $OM' = 4 \\times 2{,}5 = 10$ cm, de l’autre côté de $O$.",
          ],
        },
        {
          kind: 'pick',
          ask: 'Une homothétie de centre $O$ envoie chaque point sur son symétrique par rapport à $O$. Son rapport est…',
          options: ['$-1$', '$1$', '$0$', '$2$'],
          correct: 0,
          wrong: {
            1: 'Le rapport $1$ laisse chaque point à sa place.',
            2: 'Le rapport $0$ envoie tous les points sur le centre.',
            3: 'Le rapport $2$ garde le côté et double la distance.',
          },
          ok: 'Même distance, de l’autre côté : le rapport $-1$.',
        },
      ],
    },
    {
      id: 'rapport-longueurs',
      name: 'Deux longueurs',
      title: 'Trouver le rapport à partir de deux longueurs',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouver le rapport d’une homothétie ?',
          body: [
            'On divise une longueur de l’image par la longueur qui lui correspond, mesurées depuis le centre ou sur la figure.',
            'C’est la propriété de Thalès ; le signe vient du côté.',
          ],
          formula: "$k = \\dfrac{OA'}{OA} = \\dfrac{A'B'}{AB}$",
        },
        {
          kind: 'brevet',
          ask: [
            "Un réverbère $O$ éclaire un panneau $[AB]$ haut de $0{,}6$ m, à $2{,}4$ m du réverbère. Son ombre $[A'B']$ sur un mur parallèle au panneau mesure $1{,}5$ m.",
            '1) Calcule le rapport de l’homothétie de centre $O$.',
            '2) À quelle distance du réverbère est le mur ?',
            '3) Quelle propriété justifie ce calcul ?',
          ],
          lines: [
            '1) $k = 1{,}5 \\div 0{,}6 = 2{,}5$',
            '2) $2{,}5 \\times 2{,}4 = 6$ m',
            "3) la propriété de Thalès, car $(AB) \\parallel (A'B')$",
            'Le mur est à 6 m du réverbère.',
          ],
        },
        {
          kind: 'trap',
          ask: "« $OA = 4$ cm et $OA' = 10$ cm, donc $k = 4 \\div 10 = 0{,}4$. »",
          why: ['Non : le quotient est pris à l’envers.', "$k = \\dfrac{OA'}{OA} = 10 \\div 4 = 2{,}5$."],
        },
        {
          kind: 'type',
          ask: ["$OA = 6$ cm et $OA' = 7{,}8$ cm, $A'$ du même côté que $A$.", 'Quel est le rapport de l’homothétie ?'],
          before: 'rapport :',
          answer: 1.3,
          wrong: [
            { is: 1.8, why: 'Tu as retranché les distances : le rapport est un quotient.' },
            { is: -1.3, why: 'L’image est du même côté : le rapport est positif.' },
            { is: 0.77, why: "Tu as divisé à l’envers : $OA$ par $OA'$." },
          ],
          miss: 'Pas encore. Quelle distance divise l’autre ?',
          ok: 'La distance de l’image au centre divisée par celle du point.',
          done: '$k = \\dfrac{7{,}8}{6} = 1{,}3$',
        },
      ],
    },
  ],
};
