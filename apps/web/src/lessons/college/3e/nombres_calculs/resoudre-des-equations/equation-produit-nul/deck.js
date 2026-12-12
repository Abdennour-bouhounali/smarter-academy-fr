/**
 * « Révision » of lesson `equation-produit-nul` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4): three
 * stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap, « à toi ».
 * Hand-written: contexts and numbers of its own (a calculation programme, an expression E, an expression F — none is
 * the world's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'produit-nul',
      name: 'Le produit nul',
      title: 'Quand un produit vaut zéro',
      cards: [
        {
          kind: 'rule',
          ask: 'Quand un produit est-il nul ?',
          body: [
            'Un produit est nul si et seulement si l’un au moins de ses facteurs est nul.',
            'Si un facteur n’est pas nul, c’est l’autre qui l’est.',
          ],
          formula: '$A \\times B = 0$ si et seulement si $A = 0$ ou $B = 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'Voici un programme : choisir un nombre, lui soustraire 8, puis multiplier le résultat par le nombre de départ augmenté de 5.',
            '1) Montrer qu’avec le nombre $x$, le résultat est $(x - 8)(x + 5)$.',
            '2) Calculer le résultat quand on choisit 8.',
            '3) Le résultat vaut 0 et le nombre choisi n’est pas 8. Que vaut $x + 5$ ?',
          ],
          lines: [
            '1) $x - 8$, puis $(x - 8) \\times (x + 5) = (x - 8)(x + 5)$',
            '2) $(8 - 8)(8 + 5) = 0 \\times 13 = 0$',
            '3) $x - 8 \\neq 0$ et le produit est nul, donc $x + 5 = 0$',
            'Un seul facteur nul suffit : l’autre facteur vaut alors 0.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(x - 2)(x + 3) = 6$, donc $x - 2 = 6$ ou $x + 3 = 6$. »',
          why: [
            'Non : la règle ne parle que d’un produit égal à 0.',
            'La preuve avec $x = 8$ : $6 \\times 11 = 66$, pas 6.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Le produit $a \\times b$ vaut 0 et $a = 7$. Alors…',
          options: ['$b = 0$', '$b = 7$', '$b = -7$', 'on ne peut rien dire de $b$'],
          correct: 0,
          wrong: {
            1: 'Avec $b = 7$ : $7 \\times 7 = 49$, pas 0.',
            2: 'Avec $b = -7$ : $7 \\times (-7) = -49$, pas 0.',
            3: '$a$ n’est pas nul : regarde ce que la règle dit alors de l’autre facteur.',
          },
          ok: '$a$ n’est pas nul : c’est l’autre facteur qui l’est.',
        },
      ],
    },
    {
      id: 'resoudre',
      name: 'Résoudre',
      title: 'Résoudre une équation produit nul',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment résout-on $(ax + b)(cx + d) = 0$ ?',
          body: [
            'On écrit que chaque facteur vaut 0 : deux petites équations.',
            'Chacune donne une solution : on les écrit toutes les deux.',
          ],
          formula: '$(ax + b)(cx + d) = 0$ : $ax + b = 0$ ou $cx + d = 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'On pose $E = (3x - 12)(x + 6)$.',
            '1) Calculer $E$ pour $x = 0$.',
            '2) Résoudre l’équation $E = 0$.',
            '3) Vérifier la solution positive.',
          ],
          lines: [
            '1) $E = (0 - 12)(0 + 6) = -12 \\times 6 = -72$',
            '2) $3x - 12 = 0$ ou $x + 6 = 0$, donc $x = 4$ ou $x = -6$',
            '3) $(3 \\times 4 - 12)(4 + 6) = 0 \\times 10 = 0$',
            'Les solutions de $E = 0$ sont 4 et $-6$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(x + 5)(x - 3) = 0$ donne $x = 5$ ou $x = -3$. »',
          why: [
            'Non : les signes sont recopiés. $x + 5 = 0$ donne $x = -5$.',
            'La preuve avec $x = 5$ : $10 \\times 2 = 20$, pas 0.',
          ],
        },
        {
          kind: 'type',
          ask: ['Résous $(3x - 15)(x + 2) = 0$.', 'Donne sa solution positive.'],
          before: '$x =$',
          answer: 5,
          wrong: [
            { is: 15, why: 'Tu as oublié de diviser par le coefficient de $x$.' },
            { is: -5, why: 'Le signe est recopié : avec un nombre négatif, le premier facteur est négatif, pas nul.' },
            { is: -2, why: 'Ce nombre annule l’autre facteur, et il est négatif.' },
          ],
          miss: 'Pas encore. Écris que $3x - 15$ vaut 0, puis divise par le coefficient.',
          ok: 'Chaque facteur égal à 0 donne une solution.',
          done: '$3x - 15 = 0$ donne $3x = 15$, puis $x = 5$',
        },
      ],
    },
    {
      id: 'factoriser',
      name: 'Factoriser',
      title: 'Se ramener à un produit nul',
      cards: [
        {
          kind: 'rule',
          ask: 'Que faire quand l’équation n’est pas un produit égal à 0 ?',
          body: [
            'Tout d’un côté, 0 de l’autre, puis je factorise.',
            'Je ne divise jamais par $x$ : la solution 0 serait perdue.',
          ],
          formula: '$x^2 = 7x$ devient $x^2 - 7x = 0$, puis $x(x - 7) = 0$',
        },
        {
          kind: 'brevet',
          ask: [
            'On pose $F = (x + 1)^2 - 64$.',
            '1) Factoriser $F$.',
            '2) Résoudre l’équation $F = 0$.',
            '3) Vérifier la solution positive.',
          ],
          lines: [
            '1) $F = (x + 1)^2 - 8^2 = (x + 1 - 8)(x + 1 + 8) = (x - 7)(x + 9)$',
            '2) $x - 7 = 0$ ou $x + 9 = 0$, donc $x = 7$ ou $x = -9$',
            '3) $(7 + 1)^2 - 64 = 64 - 64 = 0$',
            'Les solutions de $F = 0$ sont 7 et $-9$.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $x^2 = 9x$, je divise par $x$ : $x = 9$. »',
          why: [
            'Non : diviser par $x$ suppose $x \\neq 0$, et 0 est aussi une solution.',
            'La preuve : $0^2 = 0$ et $9 \\times 0 = 0$.',
          ],
        },
        {
          kind: 'pick',
          ask: 'Quelles sont les solutions de $4x^2 - 1 = 0$ ?',
          options: [
            '$x = 0{,}5$ ou $x = -0{,}5$',
            '$x = 0{,}5$ seulement',
            '$x = 2$ ou $x = -2$',
            '$x = 0{,}25$ ou $x = -0{,}25$',
          ],
          correct: 0,
          wrong: {
            1: '$4x^2 - 1 = (2x - 1)(2x + 1)$ : l’autre facteur s’annule aussi.',
            2: 'Avec 2 : $4 \\times 4 - 1 = 15$, pas 0.',
            3: 'Avec $0{,}25$ : $4 \\times 0{,}0625 - 1 = -0{,}75$, pas 0.',
          },
          ok: '$4x^2 - 1 = (2x - 1)(2x + 1)$ : chaque facteur donne une solution.',
        },
      ],
    },
  ],
};
