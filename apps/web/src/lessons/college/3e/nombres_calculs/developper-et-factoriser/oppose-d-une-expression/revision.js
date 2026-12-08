/**
 * « La page de révision » of the lesson (docs/architecture/REVISION_PAGE.md §2): plain data, drawn by features/revision.
 * The rules are those of the yard's keys and of its step « La fiche » (world/yard.js), in their words; the numbers are
 * the page's own — none is a number of the yard's written answers or of its brevet. This lesson has no exercise bank
 * yet. An equality between NUMBERS is computed by features/revision/revision.test.js; an equality with a letter is not
 * read by it: each of those was computed by hand at x = 0, 1 and 2. Reached only through the lesson's pack
 * (`lesson.pack.js › revision`).
 */
export const REVISION = {
  intro:
    'Cette page reprend toute la leçon. Lis-la étape par étape, et fais chaque exercice sur ta feuille avant d’ouvrir le corrigé.',
  steps: [
    {
      id: 'recall',
      short: 'Rappel',
      title: 'Rappel : développer et réduire',
      blocks: [
        {
          kind: 'rule',
          tag: 'La distributivité simple',
          body: [
            { p: 'Développer, c’est transformer un produit en somme : le facteur multiplie chaque terme.' },
            { formula: '$k(a + b) = ka + kb$' },
            { p: 'Réduire, c’est regrouper les termes de même sorte : les $x$ ensemble, les nombres ensemble.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ p: '$3(2x + 5) = 6x + 15$. Et $6x + 15 - 2x = 4x + 15$.' }],
        },
        {
          kind: 'task',
          title: 'Vérifie',
          level: null,
          body: [{ p: 'Développe et réduis $5(x + 2) + 3x$.' }],
          solution: ['$5(x + 2) + 3x = 5x + 10 + 3x = 8x + 10$.'],
        },
      ],
    },
    {
      id: 'lesson',
      short: 'La leçon',
      title: 'La leçon',
      blocks: [
        {
          kind: 'rule',
          tag: 'L’opposé d’une expression',
          body: [
            {
              p: 'L’opposé d’une expression est ce qui, ajouté à elle, donne 0. Pour l’écrire, on change le signe de CHAQUE terme.',
            },
            { formula: '$-(a + b) = -a - b \\qquad -(a - b) = -a + b$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { p: '$-(5x + 4) = -5x - 4$ et $-(2x - 9) = -2x + 9$.' },
            { p: 'On contrôle : $(2x - 9) + (-2x + 9) = 0$.' },
          ],
        },
        {
          kind: 'rule',
          tag: 'Un moins devant une parenthèse',
          body: [
            {
              p: 'Soustraire une expression, c’est ajouter son opposé. On supprime la parenthèse en changeant le signe de chacun de ses termes, puis on réduit.',
            },
            { formula: '$a - (b + c) = a - b - c \\qquad a - (b - c) = a - b + c$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ formula: '$8x - (5x + 2) = 8x - 5x - 2 = 3x - 2$' }],
        },
        {
          kind: 'rule',
          tag: 'Un facteur négatif',
          body: [
            {
              p: 'Le facteur négatif multiplie chaque terme de la parenthèse, signes compris. Moins par moins donne plus.',
            },
            { formula: '$-k(a + b) = -ka - kb \\qquad -k(a - b) = -ka + kb$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ p: '$-5 \\times 2x = -10x$ et $-5 \\times (-3) = 15$.' }, { formula: '$-5(2x - 3) = -10x + 15$' }],
        },
      ],
    },
    {
      id: 'examples',
      short: 'Exemples',
      title: 'Exemples corrigés',
      blocks: [
        {
          kind: 'example',
          tag: 'Exemple 1 : écrire l’opposé de $7x - 12$',
          body: [
            { steps: ['L’opposé de $7x$ est $-7x$.', 'L’opposé de $-12$ est $+12$.'] },
            { concl: '$-(7x - 12) = -7x + 12$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 2 : réduire $10x - (6x - 4)$',
          body: [
            {
              steps: [
                'On supprime la parenthèse : $6x$ devient $-6x$ et $-4$ devient $+4$.',
                '$10x - (6x - 4) = 10x - 6x + 4$.',
              ],
            },
            { concl: '$10x - (6x - 4) = 4x + 4$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 3 : développer et réduire $12x - 2(4x - 7)$',
          body: [
            {
              steps: ['$-2 \\times 4x = -8x$ et $-2 \\times (-7) = 14$.', '$12x - 2(4x - 7) = 12x - 8x + 14$.'],
            },
            { concl: '$12x - 2(4x - 7) = 4x + 14$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 4 : une situation',
          body: [
            {
              p: 'Un chantier a reçu $15x + 8$ dalles. Le client en rend $4x + 3$. Combien de dalles restent sur le chantier ?',
            },
            {
              steps: [
                'Il reste $15x + 8 - (4x + 3)$ dalles.',
                '$15x + 8 - (4x + 3) = 15x + 8 - 4x - 3 = 11x + 5$.',
                'Pour $x = 10$ : $11 \\times 10 + 5 = 115$.',
              ],
            },
            { concl: 'Il reste $11x + 5$ dalles : 115 dalles quand $x = 10$.' },
          ],
        },
      ],
    },
    {
      id: 'traps',
      short: 'Pièges',
      title: 'Les pièges',
      blocks: [
        {
          kind: 'trap',
          tag: 'Piège 1 : changer un seul signe',
          body: [
            {
              p: '$-(3x + 8) \\neq -3x + 8$. Essaie avec $x = 1$ : $-(3 + 8) = -11$, alors que $-3 + 8 = 5$. Les deux signes changent : $-(3x + 8) = -3x - 8$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 2 : oublier que moins par moins donne plus',
          body: [
            {
              p: '$-4(x - 6) \\neq -4x - 24$. Le facteur $-4$ multiplie aussi le $-6$ : $-4 \\times (-6) = 24$. Donc $-4(x - 6) = -4x + 24$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 3 : réduire avant d’avoir supprimé la parenthèse',
          body: [
            {
              p: '$9x - (2x + 5) \\neq 7x + 5$. Le moins porte sur toute la parenthèse : $9x - (2x + 5) = 9x - 2x - 5 = 7x - 5$.',
            },
          ],
        },
      ],
    },
    {
      id: 'exercises',
      short: 'Exercices',
      title: 'Exercices',
      blocks: [
        {
          kind: 'task',
          title: 'Exercice 1',
          level: 'Facile',
          body: [{ p: 'Écris l’opposé de $4x + 9$, puis celui de $6x - 1$.' }],
          solution: ['$-(4x + 9) = -4x - 9$.', '$-(6x - 1) = -6x + 1$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 2',
          level: 'Facile',
          body: [{ p: 'Supprime la parenthèse et réduis : $5x - (2x + 6)$.' }],
          solution: ['$5x - (2x + 6) = 5x - 2x - 6 = 3x - 6$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 3',
          level: 'Moyen',
          body: [{ p: 'Supprime la parenthèse et réduis : $3x + 10 - (7x - 4)$.' }],
          solution: ['$3x + 10 - (7x - 4) = 3x + 10 - 7x + 4 = -4x + 14$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 4',
          level: 'Moyen',
          body: [{ p: 'Développe : $-6(3x - 2)$.' }],
          solution: ['$-6 \\times 3x = -18x$ et $-6 \\times (-2) = 12$.', '$-6(3x - 2) = -18x + 12$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 5',
          level: 'Moyen',
          body: [{ p: 'Développe et réduis : $11x - 3(2x + 5)$.' }],
          solution: ['$11x - 3(2x + 5) = 11x - 6x - 15 = 5x - 15$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 6',
          level: 'Vers le brevet',
          body: [
            { p: 'On donne $A = 14x - (5x + 9) - 2(3x - 8)$.' },
            { list: ['Développe et réduis $A$.', 'Calcule $A$ pour $x = 4$.'] },
          ],
          solution: ['$A = 14x - 5x - 9 - 6x + 16 = 3x + 7$.', 'Pour $x = 4$ : $3 \\times 4 + 7 = 19$.'],
        },
      ],
    },
    {
      id: 'summary',
      short: 'Résumé',
      title: 'Les règles en un tableau',
      blocks: [
        {
          kind: 'table',
          head: ['La règle', 'En symboles', 'Exemple', 'Attention'],
          rows: [
            [
              'L’opposé d’une somme : chaque terme change de signe',
              '$-(a + b) = -a - b$',
              '$-(5x + 4) = -5x - 4$',
              'Les deux signes changent, pas seulement le premier',
            ],
            [
              'L’opposé d’une différence',
              '$-(a - b) = -a + b$',
              '$-(2x - 9) = -2x + 9$',
              'Le moins de la parenthèse devient un plus',
            ],
            [
              'Un moins devant une parenthèse',
              '$a - (b + c) = a - b - c$',
              '$8x - (5x + 2) = 3x - 2$',
              'Supprimer la parenthèse avant de réduire',
            ],
            [
              'Un facteur négatif multiplie chaque terme',
              '$-k(a - b) = -ka + kb$',
              '$-5(2x - 3) = -10x + 15$',
              'Moins par moins donne plus',
            ],
          ],
        },
        {
          kind: 'note',
          text: 'Au brevet : écris une ligne par étape, d’abord la parenthèse supprimée, ensuite l’expression réduite. Pour te contrôler, remplace $x$ par un nombre dans l’expression de départ et dans ta réponse : les deux résultats doivent être égaux.',
        },
      ],
    },
    {
      id: 'quiz',
      short: 'Quiz',
      title: 'Quiz',
      blocks: [{ kind: 'text', text: 'Choisis la bonne réponse : le résultat s’affiche tout de suite.' }],
    },
  ],
  quiz: [
    {
      q: 'L’opposé de $3x + 7$ est :',
      options: ['$-3x + 7$', '$-3x - 7$', '$3x - 7$'],
      correct: 1,
      why: 'Chaque terme change de signe : $3x$ devient $-3x$ et $7$ devient $-7$.',
    },
    {
      q: '$-(x - 4)$ est égal à :',
      options: ['$-x + 4$', '$-x - 4$', '$x + 4$'],
      correct: 0,
      why: 'L’opposé de $x$ est $-x$, l’opposé de $-4$ est $+4$.',
    },
    {
      q: '$6x - (2x + 3)$ est égal à :',
      options: ['$4x + 3$', '$8x - 3$', '$4x - 3$'],
      correct: 2,
      why: '$6x - 2x - 3 = 4x - 3$ : le $+3$ de la parenthèse devient $-3$.',
    },
    {
      q: '$5x - (x - 8)$ est égal à :',
      options: ['$4x - 8$', '$4x + 8$', '$6x + 8$'],
      correct: 1,
      why: '$5x - x + 8 = 4x + 8$ : le $-8$ de la parenthèse devient $+8$.',
    },
    {
      q: '$-2(3x - 5)$ est égal à :',
      options: ['$-6x + 10$', '$-6x - 10$', '$-6x - 5$'],
      correct: 0,
      why: '$-2 \\times 3x = -6x$ et $-2 \\times (-5) = 10$.',
    },
    {
      q: 'Pour $x = 2$, l’expression $7x - (3x + 1)$ vaut :',
      options: ['$9$', '$5$', '$7$'],
      correct: 2,
      why: '$7x - (3x + 1) = 4x - 1$, et $4 \\times 2 - 1 = 7$.',
    },
  ],
  next: 'La leçon suivante : « Développer un produit de deux sommes », où chaque terme d’une parenthèse multiplie chaque terme de l’autre.',
};
