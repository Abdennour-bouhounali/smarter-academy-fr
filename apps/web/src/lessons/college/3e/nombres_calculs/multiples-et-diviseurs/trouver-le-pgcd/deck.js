/**
 * « Révision » of lesson `trouver-le-pgcd` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): four stops,
 * one per key of the lesson (`world/keys.js › K`), each in the same rhythm — the rule, a subject as on the brevet, a
 * trap, « à toi ». Hand-written: contexts and numbers of its own (a dressmaker's ribbons, an association's parcels, a
 * nursery's bulbs, a climbing club's ropes — none is the world's workshop, none a textbook's). Every number is
 * re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'diviseurs-communs',
      name: 'PGCD',
      title: 'Diviseurs communs et PGCD',
      cards: [
        {
          kind: 'rule',
          ask: 'Qu’est-ce que le PGCD de deux nombres ?',
          body: [
            'Un diviseur commun de deux nombres les divise tous les deux.',
            'Le plus grand de leurs diviseurs communs est leur PGCD.',
          ],
          formula: '$\\text{PGCD}(18 ; 24) = 6$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une couturière coupe deux rubans de 48 cm et 72 cm en morceaux de même longueur, les plus longs possible, sans chute.',
            '1) Écris les diviseurs de 48.',
            '2) Quelle est la longueur d’un morceau ? Justifie.',
            '3) Combien de morceaux obtient-elle ?',
          ],
          lines: [
            '1) Diviseurs de 48 : 1 ; 2 ; 3 ; 4 ; 6 ; 8 ; 12 ; 16 ; 24 ; 48.',
            '2) $72 = 24 \\times 3$ : 24 divise 72, et 48 ne divise pas 72, donc $\\text{PGCD}(48 ; 72) = 24$.',
            '3) $48 \\div 24 = 2$ et $72 \\div 24 = 3$',
            'Elle obtient 5 morceaux de 24 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 3 divise 18 et 27 : le PGCD de 18 et 27 est 3. »',
          why: [
            'Non : 3 est un diviseur commun, mais pas le plus grand.',
            '$18 = 9 \\times 2$ et $27 = 9 \\times 3$ : le PGCD de 18 et 27 est 9.',
          ],
        },
        {
          kind: 'type',
          ask: ['On cherche le PGCD de 20 et 50.', 'Quel est le plus grand nombre qui divise 20 et 50 ?'],
          before: 'Le PGCD est',
          answer: 10,
          wrong: [
            { is: 5, why: '5 divise 20 et 50, mais un diviseur commun plus grand existe.' },
            { is: 2, why: '2 divise 20 et 50, mais ce n’est pas le plus grand diviseur commun.' },
            { is: 50, why: '50 ne divise pas 20.' },
          ],
          miss: 'Pas encore. Écris les diviseurs de 20, puis garde ceux qui divisent aussi 50.',
          ok: '$20 = 10 \\times 2$ et $50 = 10 \\times 5$ : 2 et 5 n’ont que 1 en commun.',
          done: '$\\text{PGCD}(20 ; 50) = 10$',
        },
      ],
    },
    {
      id: 'lots-identiques',
      name: 'Lots',
      title: 'Partager en lots identiques',
      cards: [
        {
          kind: 'rule',
          ask: 'Combien de lots identiques peut-on faire avec deux quantités, en utilisant tout ?',
          body: [
            'Le nombre de lots doit diviser chacune des deux quantités : c’est un diviseur commun.',
            'Le plus grand nombre de lots possible est leur PGCD.',
          ],
          formula: '$\\text{PGCD}(90 ; 60) = 30$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une association prépare des colis identiques avec 90 cahiers et 60 stylos, en utilisant tout.',
            '1) Peut-elle faire 10 colis ? Justifie.',
            '2) Combien de colis peut-elle faire, au plus ?',
            '3) Que contient alors chaque colis ?',
          ],
          lines: [
            '1) $90 = 10 \\times 9$ et $60 = 10 \\times 6$ : 10 colis, c’est possible.',
            '2) $\\text{PGCD}(90 ; 60) = 30$',
            '3) $90 \\div 30 = 3$ et $60 \\div 30 = 2$',
            'Au plus 30 colis, chacun avec 3 cahiers et 2 stylos.',
          ],
        },
        {
          kind: 'trap',
          ask: '« 48 billes et 27 jetons : 5 divise $48 + 27 = 75$, on peut faire 5 sachets identiques. »',
          why: [
            'Non : 48 billes en 5 sachets en laissent 3.',
            'Le nombre de sachets doit diviser 48 et diviser 27, pas leur total.',
          ],
        },
        {
          kind: 'type',
          ask: [
            'Avec 56 billes et 42 jetons, on fait des sachets identiques sans rien laisser.',
            'Combien de sachets, au plus ?',
          ],
          before: 'Au plus',
          answer: 14,
          wrong: [
            { is: 7, why: '7 sachets marchent, mais on peut en faire plus.' },
            { is: 2, why: '2 sachets marchent, mais on peut en faire bien plus.' },
            { is: 98, why: 'C’est le total des pièces : le nombre de sachets doit diviser 56 et 42.' },
          ],
          miss: 'Pas encore. Le nombre de sachets doit diviser 56 et 42 : cherche le plus grand.',
          ok: '$56 = 14 \\times 4$ et $42 = 14 \\times 3$ : 4 billes et 3 jetons par sachet.',
          done: '$\\text{PGCD}(56 ; 42) = 14$',
        },
      ],
    },
    {
      id: 'pgcd-facteurs',
      name: 'Facteurs',
      title: 'Le PGCD par les facteurs premiers',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment trouve-t-on le PGCD avec les décompositions en facteurs premiers ?',
          body: [
            'On décompose les deux nombres en produits de facteurs premiers.',
            'Le PGCD garde les facteurs communs, chacun avec le plus petit des deux exposants.',
          ],
          formula: '$\\text{PGCD}(2^3 \\times 5 ; 2 \\times 5^2) = 2 \\times 5$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une pépinière a 756 bulbes et 120 pots. On donne $756 = 2^2 \\times 3^3 \\times 7$ et $120 = 2^3 \\times 3 \\times 5$.',
            '1) Écris le PGCD de 756 et 120 en produit de facteurs premiers.',
            '2) Calcule-le.',
            '3) Combien de lots identiques, au plus, et que contient chacun ?',
          ],
          lines: [
            '1) Facteurs communs : 2 et 3. $\\text{PGCD} = 2^2 \\times 3$',
            '2) $2^2 \\times 3 = 12$',
            '3) $756 \\div 12 = 63$ et $120 \\div 12 = 10$',
            'Au plus 12 lots, chacun avec 63 bulbes et 10 pots.',
          ],
        },
        {
          kind: 'trap',
          ask: '« Le PGCD de $2^3 \\times 3$ et $2^2 \\times 3^2$ est $2^3 \\times 3^2$. »',
          why: [
            'Non : c’est le plus grand exposant de chaque facteur qui a été gardé.',
            'On garde le plus petit : $2^2 \\times 3 = 12$.',
          ],
        },
        {
          kind: 'type',
          ask: ['$A = 2^2 \\times 3 \\times 5$ et $B = 2 \\times 3^2$.', 'Quel est le PGCD de A et B ?'],
          before: 'Le PGCD est',
          answer: 6,
          wrong: [
            { is: 180, why: 'Avec 180, chaque facteur garde son plus grand exposant.' },
            { is: 30, why: '5 n’est pas un facteur de B : on ne le garde pas.' },
            { is: 3, why: '2 est un facteur commun de A et B : il manque.' },
          ],
          miss: 'Pas encore. Garde les facteurs communs, chacun avec son plus petit exposant.',
          ok: 'Les facteurs communs sont 2 et 3, chacun une fois.',
          done: '$\\text{PGCD}(A ; B) = 2 \\times 3 = 6$',
        },
      ],
    },
    {
      id: 'euclide',
      name: 'Euclide',
      title: 'L’algorithme d’Euclide',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment fonctionne l’algorithme d’Euclide ?',
          body: [
            'On divise le plus grand nombre par le plus petit, puis le diviseur par le reste, et ainsi de suite.',
            'On s’arrête au reste 0 : le PGCD est le dernier reste non nul.',
          ],
          formula: '$45 = 3 \\times 15 + 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un club d’escalade coupe deux cordes de 345 cm et 150 cm en morceaux de même longueur, les plus longs possible, sans chute.',
            '1) Écris les divisions de l’algorithme d’Euclide.',
            '2) Quelle est la longueur d’un morceau ?',
            '3) Combien de morceaux obtient-il ?',
          ],
          lines: [
            '1) $345 = 2 \\times 150 + 45$ ; $150 = 3 \\times 45 + 15$ ; $45 = 3 \\times 15 + 0$',
            '2) Le dernier reste non nul est 15 : $\\text{PGCD}(345 ; 150) = 15$.',
            '3) $345 \\div 15 = 23$ et $150 \\div 15 = 10$',
            'Il obtient 33 morceaux de 15 cm.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $75 = 1 \\times 54 + 21$, donc le PGCD de 75 et 54 est 21. »',
          why: [
            'Non : 21 ne divise pas 54, on s’est arrêté au premier reste.',
            'On continue jusqu’au reste 0 : le PGCD de 75 et 54 est 3.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Après $156 = 2 \\times 66 + 24$, quelle division vient ensuite ?',
          options: ['$66 = 2 \\times 24 + 18$', '$156 = 6 \\times 24 + 12$', '$24 = 0 \\times 66 + 24$'],
          correct: 0,
          wrong: {
            1: 'On ne revient pas à 156 : on divise le diviseur par le reste.',
            2: 'On divise le diviseur par le reste, pas le reste par le diviseur.',
          },
          ok: 'Puis $24 = 1 \\times 18 + 6$ et $18 = 3 \\times 6 + 0$ : le PGCD de 156 et 66 est 6.',
        },
      ],
    },
  ],
};
