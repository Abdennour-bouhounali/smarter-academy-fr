/**
 * « Révision » of lesson `difference-de-deux-carres` — its OWN deck (features/revision/deck.js; REVISION_PAGE.md §4):
 * three stops, one per idea of the lesson, each in the same rhythm — the rule, a subject as on the brevet, a trap,
 * « à toi ». Hand-written: contexts and numbers of its own (a terrace, a product computed in the head, a vegetable
 * plot — none is the world's, none a textbook's). Every number is re-computed by `deck.test.js` of this folder.
 */
export const DECK = {
  stops: [
    {
      id: 'developper',
      name: 'Développer',
      title: 'Le produit d’une somme par une différence',
      cards: [
        {
          kind: 'rule',
          ask: 'Que vaut le produit d’une somme par une différence ?',
          body: [
            'On multiplie la somme de deux nombres par leur différence.',
            'Les deux termes du milieu s’annulent : il reste la différence des deux carrés.',
          ],
          formula: '$(a + b)(a - b) = a^2 - b^2$',
        },
        {
          kind: 'brevet',
          ask: [
            'Une terrasse carrée de côté $x$ m est transformée : on l’allonge de 5 m et on la rétrécit de 5 m.',
            '1) Exprime l’aire $A$ de la nouvelle terrasse sous la forme d’un produit.',
            '2) Développe et réduis $A$.',
            '3) Calcule $A$ pour $x = 12$.',
          ],
          lines: [
            '1) $A = (x + 5)(x - 5)$',
            '2) $A = x^2 - 5x + 5x - 25 = x^2 - 25$',
            '3) $A = 12^2 - 25 = 144 - 25 = 119$',
            'La nouvelle terrasse mesure 119 m².',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(x + 4)(x - 4) = x^2 - 8$, puisque 4 et 4 font 8. »',
          why: [
            'Non : le second terme est multiplié par lui-même, il n’est pas doublé.',
            'La preuve avec $x = 5$ : $9 \\times 1 = 9$, alors que $5^2 - 8 = 17$.',
          ],
        },
        {
          kind: 'type',
          ask: ['Calcule de tête $31 \\times 29$.', 'Pense à $(30 + 1)(30 - 1)$.'],
          before: '$31 \\times 29 =$',
          answer: 899,
          wrong: [
            { is: 901, why: 'Tu as ajouté le carré de 1. Dans une différence de deux carrés, on le soustrait.' },
            { is: 900, why: 'Tu t’es arrêté au carré de 30 : il reste à retirer le carré de 1.' },
            { is: 898, why: 'Tu as retiré le double de 1. On retire son carré.' },
          ],
          miss: 'Pas encore. Écris le carré de 30, puis retire le carré de 1.',
          ok: 'La somme fois la différence donne la différence des carrés.',
          done: '$31 \\times 29 = 30^2 - 1^2 = 899$',
        },
      ],
    },
    {
      id: 'factoriser',
      name: 'Factoriser',
      title: 'Factoriser une différence de deux carrés',
      cards: [
        {
          kind: 'rule',
          ask: 'Comment factorise-t-on une différence de deux carrés ?',
          body: ['On écrit chaque terme comme un carré.', 'Puis on écrit le produit de la somme par la différence.'],
          formula: '$a^2 - b^2 = (a + b)(a - b)$',
        },
        {
          kind: 'brevet',
          ask: [
            'On pose $B = 9x^2 - 64$.',
            '1) Écris chaque terme de $B$ comme un carré.',
            '2) Factorise $B$.',
            '3) Calcule $B$ pour $x = 3$ avec la forme factorisée.',
          ],
          lines: [
            '1) $9x^2 = (3x)^2$ et $64 = 8^2$',
            '2) $B = (3x + 8)(3x - 8)$',
            '3) $B = (9 + 8)(9 - 8) = 17 \\times 1 = 17$',
            'Pour $x = 3$, $B$ vaut 17.',
          ],
        },
        {
          kind: 'trap',
          ask: '« $x^2 + 49 = (x + 7)(x - 7)$, car 49 est le carré de 7. »',
          why: ['Non : $x^2 + 49$ est une somme, pas une différence.', 'La preuve : $(x + 7)(x - 7) = x^2 - 49$.'],
        },
        {
          kind: 'pick',
          ask: 'Quelle est la forme factorisée de $25x^2 - 4$ ?',
          options: ['$(25x + 2)(25x - 2)$', '$(5x + 2)(5x - 2)$', '$(5x - 2)^2$', '$(5x + 4)(5x - 4)$'],
          correct: 1,
          wrong: {
            0: 'Le carré de $25x$ est $625x^2$ : cherche ce dont le carré vaut $25x^2$.',
            2: 'Ce carré contient un terme en $x$ : développe-le pour le voir.',
            3: 'Le carré de 4 est 16 : cherche le nombre dont le carré vaut 4.',
          },
          ok: '$25x^2$ est le carré de $5x$, et 4 est le carré de 2.',
        },
      ],
    },
    {
      id: 'carres',
      name: 'Les carrés',
      title: 'Le carré d’une somme, d’une différence',
      cards: [
        {
          kind: 'rule',
          ask: 'Que vaut le carré d’une somme, d’une différence ?',
          body: [
            'Entre les deux carrés, il y a le double produit des deux termes.',
            'Il s’ajoute pour une somme, il se soustrait pour une différence.',
          ],
          formula: '$(a + b)^2 = a^2 + 2ab + b^2 \\qquad (a - b)^2 = a^2 - 2ab + b^2$',
        },
        {
          kind: 'brevet',
          ask: [
            'Un potager carré de côté $x$ m est agrandi de 4 m sur deux côtés ; il reste carré.',
            '1) Exprime sa nouvelle aire $C$.',
            '2) Développe $C$.',
            '3) De combien de m² le potager a-t-il grandi si $x = 6$ ?',
          ],
          lines: [
            '1) $C = (x + 4)^2$',
            '2) $C = x^2 + 8x + 16$',
            '3) $C - x^2 = 8x + 16 = 8 \\times 6 + 16 = 64$',
            'Le potager a grandi de 64 m².',
          ],
        },
        {
          kind: 'trap',
          ask: '« $(x - 6)^2 = x^2 - 36$. »',
          why: [
            'Non : il manque le double produit, $-12x$.',
            'La preuve avec $x = 7$ : $(7 - 6)^2 = 1$, alors que $7^2 - 36 = 13$.',
          ],
        },
        {
          kind: 'type',
          ask: ['Calcule de tête $21^2$.', 'Pense à $(20 + 1)^2$.'],
          before: '$21^2 =$',
          answer: 441,
          wrong: [
            { is: 401, why: 'Tu as oublié le double produit de 20 et de 1.' },
            { is: 421, why: 'Tu n’as compté le produit de 20 et de 1 qu’une fois : il est double.' },
            { is: 42, why: 'Tu as doublé 21. Un carré multiplie le nombre par lui-même.' },
          ],
          miss: 'Pas encore. Écris le carré de 20, ajoute le double produit, puis le carré de 1.',
          ok: 'Les deux carrés, et le double produit entre eux.',
          done: '$21^2 = 400 + 40 + 1 = 441$',
        },
      ],
    },
  ],
};
