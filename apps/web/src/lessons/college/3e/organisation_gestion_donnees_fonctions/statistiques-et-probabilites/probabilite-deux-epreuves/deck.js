/**
 * « Révision » of lesson `probabilite-deux-epreuves` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (an urn and a coin, two four-faced dice, a wheel spun twice —
 * none is the world's « La nouvelle sonnerie »). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'issues',
      name: 'Les issues',
      title: 'Compter les issues de deux épreuves',
      cards: [
        {
          kind: 'rule',
          ask: 'Deux épreuves se suivent : combien d’issues en tout ?',
          body: [
            'Chaque issue de la première se combine avec chaque issue de la seconde : un tableau à double entrée les range.',
            'Si la première a $n$ issues et la seconde $m$, il y a $n \\times m$ cases.',
          ],
          formula: '$n \\times m$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une urne contient trois jetons numérotés 1, 2 et 3. On tire un jeton au hasard, puis on lance une pièce équilibrée.',
            '1) Combien d’issues cette expérience a-t-elle ?',
            '2) Quelle est la probabilité d’obtenir le jeton 2 et pile ?',
            '3) Quelle est la probabilité d’obtenir un jeton impair et face ?',
          ],
          lines: [
            '1) $3 \\times 2 = 6$ issues, toutes équiprobables.',
            '2) Une seule case : $\\dfrac{1}{6}$.',
            '3) (1 ; face) et (3 ; face) : $\\dfrac{2}{6} = \\dfrac{1}{3}$.',
            'La probabilité d’un jeton impair et face est $\\dfrac{1}{3}$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Trois jetons et deux faces : $3 + 2 = 5$ issues. »',
          why: [
            'Non : chaque jeton va avec pile ET avec face.',
            'Le tableau a 3 lignes et 2 colonnes : $3 \\times 2 = 6$ cases.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'On lance un dé à 8 faces, puis on tourne une roue de 3 secteurs égaux.',
            'Combien de cases a le tableau des issues ?',
          ],
          before: 'Le tableau a',
          unit: 'cases',
          answer: 24,
          wrong: [
            { is: 11, why: 'Tu as additionné. Chaque face du dé va avec chacun des 3 secteurs.' },
            { is: 8, why: 'Tu as compté le dé seul. Chaque face se combine avec la roue.' },
          ],
          miss: 'Pas encore. Une ligne par face du dé, une colonne par secteur : compte les cases.',
          ok: 'Une ligne par face, une colonne par secteur.',
          done: '$8 \\times 3 = 24$',
        },
      ],
    },
    {
      id: 'evenement',
      name: 'Un événement',
      title: 'La probabilité d’un événement',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calcule-t-on la probabilité d’un événement sur deux épreuves ?',
          body: [
            'Les cases du tableau sont équiprobables : on compte celles qui réalisent l’événement.',
            'On divise ce nombre par le nombre de cases.',
          ],
          formula: '$p(A) = \\dfrac{\\text{cases de } A}{\\text{toutes les cases}}$',
        },
        {
          kind: 'brevet',
          ask: [
            'On lance deux dés équilibrés à quatre faces, numérotées de 1 à 4, et on additionne les deux nombres.',
            '1) Combien de cases a le tableau des sommes ?',
            '2) Calcule la probabilité d’obtenir une somme de 6.',
            '3) Léo affirme : « Une somme de 7 est aussi probable qu’une somme de 6. » A-t-il raison ?',
          ],
          lines: [
            '1) $4 \\times 4 = 16$ cases.',
            '2) (2 ; 4), (3 ; 3), (4 ; 2) : $\\dfrac{3}{16}$.',
            '3) (3 ; 4), (4 ; 3) : $\\dfrac{2}{16}$, et $\\dfrac{2}{16} < \\dfrac{3}{16}$.',
            'Léo a tort : une somme de 6 est plus probable.',
          ],
        },
        {
          kind: 'trap',
          ask: '« (1 ; 3) et (3 ; 1), c’est la même chose : je ne la compte qu’une fois. »',
          why: [
            'Non : les deux dés sont deux épreuves ; (1 ; 3) et (3 ; 1) sont deux cases.',
            'Les cases ne sont équiprobables que si on les compte toutes.',
          ],
        },
        {
          kind: 'type',
          ask: ['On lance deux dés équilibrés à six faces.', 'Combien de cases donnent une somme de 4 ?'],
          before: 'Il y a',
          unit: 'cases',
          answer: 3,
          wrong: [
            { is: 2, why: 'Tu as compté (1 ; 3) et (3 ; 1) une seule fois. Ce sont deux cases.' },
            { is: 4, why: 'Tu as compté (2 ; 2) deux fois. Elle n’occupe qu’une case.' },
          ],
          miss: 'Pas encore. Écris les couples (dé 1 ; dé 2) dont la somme fait 4.',
          ok: 'Chaque couple est une case.',
          done: '(1 ; 3), (2 ; 2), (3 ; 1) : 3 cases sur 36.',
        },
      ],
    },
    {
      id: 'contraire',
      name: 'Au moins un',
      title: '« Au moins une fois » : l’événement contraire',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment calcule-t-on la probabilité d’obtenir « au moins une fois » un résultat ?',
          body: [
            '« Au moins une fois » est le contraire de « aucune fois ».',
            'On compte les cases où le résultat n’apparaît pas, puis on retire de 1.',
          ],
          formula: '$p(\\text{au moins un}) = 1 - p(\\text{aucun})$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une roue a cinq secteurs égaux, dont deux sont verts. On la tourne deux fois.',
            '1) Combien de cases a le tableau des issues ?',
            '2) Calcule la probabilité de n’obtenir aucun vert.',
            '3) Déduis-en la probabilité d’obtenir au moins une fois vert.',
          ],
          lines: [
            '1) $5 \\times 5 = 25$ cases.',
            '2) Trois secteurs ne sont pas verts : $\\dfrac{3 \\times 3}{25} = \\dfrac{9}{25}$.',
            '3) $1 - \\dfrac{9}{25} = \\dfrac{16}{25}$',
            'La probabilité d’obtenir au moins une fois vert est $\\dfrac{16}{25}$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Vert au 1er tour, $\\dfrac{2}{5}$, vert au 2e, $\\dfrac{2}{5}$ : au moins un vert, $\\dfrac{4}{5}$. »',
          why: [
            'Non : les cases vert puis vert sont comptées deux fois.',
            'Il y a 16 cases avec au moins un vert, pas 20 : $\\dfrac{16}{25}$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'On lance deux fois une pièce équilibrée. Quelle est la probabilité d’obtenir au moins une fois pile ?',
          options: ['$\\dfrac{3}{4}$', '$\\dfrac{1}{2}$', '$1$', '$\\dfrac{1}{4}$'],
          correct: 0,
          wrong: {
            1: 'Tu as regardé un seul lancer. Deux lancers donnent quatre cases.',
            2: 'Tu as ajouté $\\dfrac{1}{2}$ et $\\dfrac{1}{2}$ : la case (pile ; pile) est comptée deux fois.',
            3: 'C’est la probabilité de deux piles. « Au moins une fois » compte aussi un seul pile.',
          },
          ok: 'Seule (face ; face) n’a aucun pile : $1 - \\dfrac{1}{4} = \\dfrac{3}{4}$.',
        },
      ],
    },
  ],
};
