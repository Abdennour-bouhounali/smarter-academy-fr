/**
 * « La page de révision » of the lesson (docs/architecture/REVISION_PAGE.md §2): plain data, drawn by features/revision.
 * The rules are those of the yard's « La fiche » (world/yard.js › FICHE), in its words; the numbers are the page's own
 * (the lesson has no exercise bank yet). Every equality between numbers is computed by
 * features/revision/revision.test.js. Reached only through the lesson's pack (`lesson.pack.js › revision`).
 * P4 — the squares (a + b)² and (a − b)² — goes beyond the 3e programme (catalogue › beyondProgramme): the page says so.
 */
export const REVISION = {
  intro:
    'Cette page reprend toute la leçon. Lis-la étape par étape, et fais chaque exercice sur ta feuille avant d’ouvrir le corrigé.',
  steps: [
    {
      id: 'recall',
      short: 'Rappel',
      title: 'Rappel : les carrés et la double distributivité',
      blocks: [
        {
          kind: 'rule',
          tag: 'Un carré, la double distributivité',
          body: [
            { p: 'Le carré d’un nombre, c’est ce nombre multiplié par lui-même : $a^2 = a \\times a$.' },
            {
              p: 'Pour développer un produit de deux sommes, chaque terme du premier facteur multiplie chaque terme du second :',
            },
            { formula: '$(a + b)(c + d) = ac + ad + bc + bd$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { p: '$(3x)^2 = 3x \\times 3x = 9x^2$, et le côté d’un carré d’aire 64 est 8, car $8 \\times 8 = 64$.' },
            { p: '$(x + 2)(x + 5) = x^2 + 5x + 2x + 10 = x^2 + 7x + 10$.' },
          ],
        },
        {
          kind: 'task',
          title: 'Vérifie',
          level: null,
          body: [{ p: 'Développe et réduis $(x + 4)(x + 1)$.' }],
          solution: ['$(x + 4)(x + 1) = x^2 + x + 4x + 4 = x^2 + 5x + 4$.'],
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
          tag: 'Le produit d’une somme par une différence',
          body: [
            {
              p: 'Quand on développe $(a + b)(a - b)$, les deux termes $ab$ et $-ab$ s’annulent : il reste un carré moins un carré.',
            },
            { formula: '$(a + b)(a - b) = \\textcolor{#e11d48}{a^2 - b^2}$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ p: '$(x + 7)(x - 7) = x^2 - 7x + 7x - 49 = x^2 - 49$.' }],
        },
        {
          kind: 'rule',
          tag: 'Reconnaître une différence de deux carrés',
          body: [
            {
              p: 'Une expression est une différence de deux carrés quand elle s’écrit un carré, MOINS, un carré. On nomme $a$ et $b$ les CÔTÉS de ces carrés, pas leurs aires.',
            },
            { formula: '$\\textcolor{#e11d48}{a}^2 - \\textcolor{#e11d48}{b}^2$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            {
              p: '$4x^2 - 49 = (2x)^2 - 7^2$ : ici $a = 2x$ et $b = 7$. Mais $x^2 + 16$ est une somme, et $x^2 - 10$ n’en est pas une : 10 n’est le carré d’aucun entier.',
            },
          ],
        },
        {
          kind: 'rule',
          tag: 'Factoriser une différence de deux carrés',
          body: [
            { p: 'Factoriser, c’est transformer une somme en produit. On lit l’égalité précédente à l’envers :' },
            { formula: '$a^2 - b^2 = \\textcolor{#e11d48}{(a + b)(a - b)}$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ p: '$x^2 - 64 = x^2 - 8^2 = (x + 8)(x - 8)$ et $4x^2 - 49 = (2x + 7)(2x - 7)$.' }],
        },
        {
          kind: 'rule',
          tag: 'Les carrés d’une somme et d’une différence (au-delà du programme de 3e)',
          body: [
            {
              p: 'Le carré d’une somme a deux rectangles $ab$ de plus que $a^2 + b^2$ ; dans le carré d’une différence, ils sont à retirer.',
            },
            {
              formula:
                '$(a + b)^2 = a^2 + \\textcolor{#e11d48}{2ab} + b^2 \\qquad (a - b)^2 = a^2 - \\textcolor{#e11d48}{2ab} + b^2$',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            {
              p: '$(x + 3)^2 = x^2 + 6x + 9$ : développer. Et à l’envers, factoriser : $4x^2 - 12x + 9 = (2x - 3)^2$.',
            },
          ],
        },
        {
          kind: 'note',
          text: 'Développer : on part d’un produit et on arrive à une somme. Factoriser : on part d’une somme et on arrive à un produit. Une identité est une égalité vraie pour toutes les valeurs des lettres.',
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
          tag: 'Exemple 1 : factoriser $9x^2 - 25$',
          body: [
            {
              steps: [
                '$9x^2 = (3x)^2$ et $25 = 5^2$ : c’est une différence de deux carrés, avec $a = 3x$ et $b = 5$.',
                'On applique $a^2 - b^2 = (a + b)(a - b)$.',
              ],
            },
            { concl: '$9x^2 - 25 = (3x + 5)(3x - 5)$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 2 : une expression, deux formes',
          body: [
            { p: 'On donne $E = (2x + 3)^2 - 16$.' },
            {
              steps: [
                'Développer : $(2x + 3)^2 = 4x^2 + 12x + 9$, donc $E = 4x^2 + 12x + 9 - 16 = 4x^2 + 12x - 7$.',
                'Factoriser : $16 = 4^2$, donc $a = 2x + 3$ et $b = 4$.',
                '$E = (2x + 3 + 4)(2x + 3 - 4)$.',
              ],
            },
            { concl: '$E = (2x + 7)(2x - 1)$. Pour $x = 0$, les deux formes donnent $-7$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 3 : la terrasse et son bassin',
          body: [
            {
              p: 'Une terrasse carrée de 10 m de côté a, dans un coin, un bassin carré de 4 m de côté. Quelle aire reste-t-il à daller ?',
            },
            {
              steps: [
                'L’aire à daller est $10^2 - 4^2$, une différence de deux carrés.',
                '$10^2 - 4^2 = (10 + 4)(10 - 4) = 14 \\times 6$.',
              ],
            },
            { concl: 'Il reste $84\\ \\text{m}^2$ à daller : un seul rectangle de 14 m sur 6 m.' },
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
          tag: 'Piège 1 : oublier les rectangles',
          body: [
            {
              p: '$(x + 3)^2 \\neq x^2 + 9$ : il manque $2 \\times x \\times 3 = 6x$. Avec $x = 1$ : $(1 + 3)^2 = 16$, alors que $1^2 + 3^2 = 10$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 2 : confondre $a^2 - b^2$ et $(a - b)^2$',
          body: [
            {
              p: '$x^2 - 9 \\neq (x - 3)^2$, car $(x - 3)^2 = x^2 - 6x + 9$. La bonne factorisation est $x^2 - 9 = (x + 3)(x - 3)$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 3 : prendre l’aire au lieu du côté',
          body: [
            {
              p: 'Dans $4x^2 - 49$, $a$ n’est pas $4x$ et $b$ n’est pas $49$ : $a = 2x$ et $b = 7$, car $(2x)^2 = 4x^2$ et $7^2 = 49$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 4 : le dernier signe de $(a - b)^2$',
          body: [
            {
              p: '$(x - 4)^2 \\neq x^2 - 8x - 16$ : le dernier terme est $(-4)^2 = 16$, à ajouter. $(x - 4)^2 = x^2 - 8x + 16$.',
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
          kind: 'text',
          text: 'Cherche sur ta feuille, puis ouvre le corrigé et compare. Les exercices vont du plus facile au niveau du brevet.',
        },
        {
          kind: 'task',
          title: 'Exercice 1',
          level: 'Facile',
          body: [{ p: 'Développe $(x + 6)(x - 6)$.' }],
          solution: ['$(x + 6)(x - 6) = x^2 - 6^2 = x^2 - 36$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 2',
          level: 'Facile',
          body: [
            {
              p: 'Parmi $x^2 - 81$, $x^2 + 25$, $16x^2 - 1$ et $x^2 - 12$, lesquelles sont des différences de deux carrés ? Donne alors $a$ et $b$.',
            },
          ],
          solution: [
            '$x^2 - 81 = x^2 - 9^2$ : $a = x$ et $b = 9$. $16x^2 - 1 = (4x)^2 - 1^2$ : $a = 4x$ et $b = 1$.',
            '$x^2 + 25$ est une somme ; 12 n’est le carré d’aucun entier.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 3',
          level: 'Moyen',
          body: [{ p: 'Factorise $x^2 - 100$, puis $25x^2 - 64$.' }],
          solution: ['$x^2 - 100 = (x + 10)(x - 10)$.', '$25x^2 - 64 = (5x)^2 - 8^2 = (5x + 8)(5x - 8)$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 4',
          level: 'Moyen',
          body: [{ p: 'Développe $(x + 7)^2$, puis $(3x - 2)^2$.' }],
          solution: [
            '$(x + 7)^2 = x^2 + 2 \\times x \\times 7 + 7^2 = x^2 + 14x + 49$.',
            '$(3x - 2)^2 = (3x)^2 - 2 \\times 3x \\times 2 + 2^2 = 9x^2 - 12x + 4$.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 5',
          level: 'Moyen',
          body: [{ p: 'Factorise $x^2 - 10x + 25$, puis $4x^2 + 4x + 1$.' }],
          solution: [
            '$25 = 5^2$ et $10x = 2 \\times x \\times 5$ : $x^2 - 10x + 25 = (x - 5)^2$.',
            '$4x^2 = (2x)^2$, $1 = 1^2$ et $4x = 2 \\times 2x \\times 1$ : $4x^2 + 4x + 1 = (2x + 1)^2$.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 6',
          level: 'Situation',
          body: [
            { p: 'Calcule $102 \\times 98$ de tête, en écrivant ce produit comme une différence de deux carrés.' },
          ],
          solution: ['$102 \\times 98 = (100 + 2)(100 - 2) = 100^2 - 2^2 = 10000 - 4 = 9996$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 7',
          level: 'Comme au brevet',
          body: [
            { p: 'On donne $F = (x - 2)^2 - 9$.' },
            {
              p: '1) Développe et réduis $F$. 2) Factorise $F$. 3) Calcule $F$ pour $x = 5$ avec la forme de ton choix.',
            },
          ],
          solution: [
            '1) $F = x^2 - 4x + 4 - 9 = x^2 - 4x - 5$.',
            '2) $9 = 3^2$, avec $a = x - 2$ et $b = 3$ : $F = (x - 2 + 3)(x - 2 - 3) = (x + 1)(x - 5)$.',
            '3) Avec la forme factorisée : $(5 + 1)(5 - 5) = 6 \\times 0 = 0$.',
          ],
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
              'Somme × différence',
              '$(a + b)(a - b) = a^2 - b^2$',
              '$(x + 7)(x - 7) = x^2 - 49$',
              'Les termes en $x$ s’annulent',
            ],
            [
              'Reconnaître $a^2 - b^2$',
              '$a^2 - b^2$',
              '$4x^2 - 49 = (2x)^2 - 7^2$',
              '$a$ et $b$ sont les côtés, pas les aires',
            ],
            [
              'Factoriser $a^2 - b^2$',
              '$a^2 - b^2 = (a + b)(a - b)$',
              '$x^2 - 64 = (x + 8)(x - 8)$',
              '$a^2 - b^2 \\neq (a - b)^2$',
            ],
            [
              'Les carrés (au-delà du programme)',
              '$(a \\pm b)^2 = a^2 \\pm 2ab + b^2$',
              '$(x + 3)^2 = x^2 + 6x + 9$',
              '$(a + b)^2 \\neq a^2 + b^2$',
            ],
          ],
        },
        {
          kind: 'note',
          text: 'Au brevet : avant de factoriser, écris la différence de deux carrés avec ses côtés (par exemple $16 = 4^2$), puis applique la règle. Vérifie ton résultat en calculant les deux formes pour une même valeur de $x$.',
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
      q: '$(x + 9)(x - 9)$ est égal à :',
      options: ['$x^2 - 81$', '$x^2 - 18$', '$x^2 + 81$'],
      correct: 0,
      why: 'Les termes $9x$ et $-9x$ s’annulent ; il reste $x^2 - 9^2$.',
    },
    {
      q: 'Dans $25x^2 - 16$, que valent $a$ et $b$ ?',
      options: ['$a = 25x$ et $b = 16$', '$a = 5x$ et $b = 4$', '$a = 5$ et $b = 4x$'],
      correct: 1,
      why: '$(5x)^2 = 25x^2$ et $4^2 = 16$ : on prend les côtés.',
    },
    {
      q: '$49x^2 - 4$ se factorise en :',
      options: ['$(7x - 2)^2$', '$(49x + 2)(49x - 2)$', '$(7x + 2)(7x - 2)$'],
      correct: 2,
      why: '$49x^2 - 4 = (7x)^2 - 2^2$.',
    },
    {
      q: 'Laquelle est une différence de deux carrés ?',
      options: ['$x^2 + 36$', '$x^2 - 6x$', '$x^2 - 36$'],
      correct: 2,
      why: '$x^2 - 36 = x^2 - 6^2$ ; les deux autres sont une somme et un carré moins des bandes.',
    },
    {
      q: '$(x + 4)^2$ est égal à :',
      options: ['$x^2 + 16$', '$x^2 + 8x + 16$', '$x^2 + 4x + 16$'],
      correct: 1,
      why: '$2 \\times x \\times 4 = 8x$ : les deux rectangles ne disparaissent pas.',
    },
    {
      q: '$x^2 - 14x + 49$ se factorise en :',
      options: ['$(x - 7)^2$', '$(x + 7)(x - 7)$', '$(x - 49)^2$'],
      correct: 0,
      why: '$49 = 7^2$ et $14x = 2 \\times x \\times 7$, avec un moins.',
    },
    {
      q: '$31 \\times 29$ vaut :',
      options: ['$899$', '$900$', '$901$'],
      correct: 0,
      why: '$31 \\times 29 = (30 + 1)(30 - 1) = 30^2 - 1^2 = 899$.',
    },
  ],
  next: 'La leçon suivante : « Prouver avec des lettres », où le calcul littéral sert à démontrer qu’un programme de calcul donne toujours le même résultat.',
};
