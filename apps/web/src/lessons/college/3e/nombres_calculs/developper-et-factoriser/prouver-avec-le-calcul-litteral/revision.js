/**
 * « La page de révision » of the lesson (docs/architecture/REVISION_PAGE.md §2): plain data, drawn by features/revision.
 * Written from the yard's « La fiche » (`world/yard.js › FICHE`: its four rules, its example, its traps, its words) —
 * the lesson has no knowledge sheet and no board memo yet, and no exercise bank. The numbers are the page's own. Every
 * equality between numbers is computed by features/revision/revision.test.js. Reached only through the lesson's pack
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
          tag: 'Développer',
          body: [
            {
              p: 'Le facteur multiplie chaque terme de la parenthèse ; deux sommes : chaque terme de l’une par chaque terme de l’autre.',
            },
            { formula: '$k(a + b) = ka + kb \\qquad (a + b)(c + d) = ac + ad + bc + bd$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ formula: '$(x + 2)(x + 5) = x^2 + 5x + 2x + 10 = x^2 + 7x + 10$' }],
        },
        {
          kind: 'task',
          title: 'Vérifie',
          level: null,
          body: [{ p: 'Développe et réduis $(x + 3)^2$.' }],
          solution: ['$(x + 3)^2 = (x + 3)(x + 3) = x^2 + 3x + 3x + 9 = x^2 + 6x + 9$.'],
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
          tag: 'Un programme de calcul est une expression',
          body: [
            {
              p: 'On appelle $x$ le nombre choisi et on écrit chaque étape. Chaque étape agit sur TOUT le résultat d’avant : il faut des parenthèses.',
            },
            { formula: '$\\text{ajouter } 3 \\text{, puis multiplier par } 2 \\ :\\ \\textcolor{#e11d48}{2(x + 3)}$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { p: 'Choisir $x$ ; soustraire 3 ; multiplier par 5 ; ajouter 8.' },
            { formula: '$5(x - 3) + 8 = 5x - 15 + 8 = 5x - 7$' },
          ],
        },
        {
          kind: 'rule',
          tag: 'Prouver que deux programmes donnent toujours le même résultat',
          body: [
            {
              p: 'Des essais ne prouvent rien : il y a une infinité de nombres. On écrit les deux programmes avec $x$, on développe et on réduit : la même forme réduite prouve l’égalité pour TOUS les nombres.',
            },
            {
              formula:
                '$A = B \\text{ après réduction} \\ \\Rightarrow\\ \\textcolor{#e11d48}{\\text{toujours le même résultat}}$',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { p: '$A = x(x + 6)$ et $B = (x + 3)^2 - 9$.' },
            { formula: '$A = x^2 + 6x \\qquad B = x^2 + 6x + 9 - 9 = x^2 + 6x$' },
            { p: 'Même forme réduite : A et B donnent toujours le même résultat.' },
          ],
        },
        {
          kind: 'rule',
          tag: 'Réfuter par un contre-exemple',
          body: [
            {
              p: 'Pour montrer qu’une affirmation « pour tout nombre » ne tient pas, UN seul nombre qui ne marche pas suffit : c’est un contre-exemple.',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { p: '« $2x + 1$ est toujours plus grand que $x$. » Avec $x = -3$ :' },
            { formula: '$2 \\times (-3) + 1 = -5 \\quad \\text{et} \\quad -5 < -3$' },
            { p: 'L’affirmation est réfutée, même si elle marche pour 0, 1, 2…' },
          ],
        },
        {
          kind: 'rule',
          tag: 'Les entiers écrits avec une lettre',
          body: [
            {
              p: 'Si $n$ est un entier : l’entier qui suit est $n + 1$ ; un nombre pair s’écrit $2n$, un nombre impair $2n + 1$.',
            },
            { formula: '$n + (n + 1) + (n + 2) = 3n + 3 = \\textcolor{#e11d48}{3(n + 1)}$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { p: 'La somme de trois entiers qui se suivent est $3(n + 1)$ : un multiple de 3, pour tout entier $n$.' },
            { formula: '$11 + 12 + 13 = 36 = 3 \\times 12$' },
          ],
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
          tag: 'Exemple 1 : traduire, puis réduire',
          body: [
            { p: 'Choisir un nombre ; ajouter 2 ; multiplier par 3 ; soustraire 6.' },
            { steps: ['$x \\to x + 2 \\to 3(x + 2) \\to 3(x + 2) - 6$', '$3(x + 2) - 6 = 3x + 6 - 6 = 3x$'] },
            {
              concl:
                'Le programme donne toujours le triple du nombre choisi. Avec 7 : $3 \\times 9 - 6 = 21 = 3 \\times 7$.',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 2 : deux programmes égaux',
          body: [
            { p: '$A = (x + 1)(x + 5)$ et $B = (x + 3)^2 - 4$.' },
            {
              steps: ['$A = x^2 + 5x + x + 5 = x^2 + 6x + 5$', '$B = x^2 + 6x + 9 - 4 = x^2 + 6x + 5$'],
            },
            { concl: 'Même forme réduite : A et B donnent toujours le même résultat.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 3 : un contre-exemple',
          body: [
            {
              p: '« Pour tout nombre $x$, $(x - 1)^2$ est égal à $x^2 - 1$. » Avec $x = 1$, les deux valent 0. Avec $x = 2$ :',
            },
            { steps: ['$(2 - 1)^2 = 1$', '$2^2 - 1 = 3$'] },
            { concl: '$1 \\neq 3$ : l’affirmation est réfutée.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 4 : deux impairs qui se suivent',
          body: [
            { p: 'Montre que la somme de deux nombres impairs qui se suivent est un multiple de 4.' },
            {
              steps: [
                'Deux impairs qui se suivent : $2n + 1$ et $2n + 3$, avec $n$ entier.',
                '$(2n + 1) + (2n + 3) = 4n + 4 = 4(n + 1)$',
              ],
            },
            { concl: 'C’est 4 fois l’entier $n + 1$ : un multiple de 4. Par exemple $5 + 7 = 12 = 4 \\times 3$.' },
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
          tag: 'Piège 1 : oublier les parenthèses',
          body: [
            {
              p: '« Ajouter 4, puis multiplier par 3 », c’est $3(x + 4)$, pas $3x + 4$. Avec 1 : $3 \\times (1 + 4) = 15$, mais $3 \\times 1 + 4 = 7$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 2 : croire des essais',
          body: [
            {
              p: '$x^2 + 6$ et $5x$ donnent 10 et 10 avec 2, puis 15 et 15 avec 3. Pourtant avec 4 : $4^2 + 6 = 22$ et $5 \\times 4 = 20$. Des essais ne prouvent rien.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 3 : croire qu’un contre-exemple ne suffit pas',
          body: [
            {
              p: 'Une affirmation « pour tout nombre » qui ne marche pas pour UN seul nombre ne tient pas, même si elle marche pour mille autres.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 4 : mal écrire des entiers qui se suivent',
          body: [
            {
              p: 'Deux entiers qui se suivent s’écrivent $n$ et $n + 1$, pas $n$ et $m$ : avec deux lettres, rien ne dit qu’ils se suivent.',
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
          body: [{ p: 'Écris avec $x$ : a) multiplier par 2, puis ajouter 7 ; b) ajouter 7, puis multiplier par 2.' }],
          solution: ['a) $2x + 7$.', 'b) $2(x + 7) = 2x + 14$ : ce ne sont pas les mêmes programmes.'],
        },
        {
          kind: 'task',
          title: 'Exercice 2',
          level: 'Facile',
          body: [
            {
              p: 'Programme : choisir un nombre ; ajouter 3 ; multiplier par 4 ; soustraire 12. Calcule le résultat avec 5, puis écris le programme avec $x$ et réduis.',
            },
          ],
          solution: [
            'Avec 5 : $(5 + 3) \\times 4 - 12 = 20$.',
            'Avec $x$ : $4(x + 3) - 12 = 4x + 12 - 12 = 4x$. Le programme donne toujours 4 fois le nombre choisi.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 3',
          level: 'Moyen',
          body: [{ p: 'Prouve que $A = (x + 2)(x + 4)$ et $B = (x + 3)^2 - 1$ sont égaux pour tout nombre $x$.' }],
          solution: [
            '$A = x^2 + 4x + 2x + 8 = x^2 + 6x + 8$.',
            '$B = x^2 + 6x + 9 - 1 = x^2 + 6x + 8$. Même forme réduite : $A = B$ pour tout $x$.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 4',
          level: 'Moyen',
          body: [{ p: '« Le triple d’un nombre est toujours plus grand que ce nombre. » Vrai ou pas ? Justifie.' }],
          solution: ['Avec $-1$ : $3 \\times (-1) = -3$ et $-3 < -1$. Un contre-exemple : l’affirmation est réfutée.'],
        },
        {
          kind: 'task',
          title: 'Exercice 5',
          level: 'Moyen',
          body: [{ p: 'Prouve que la somme de deux entiers qui se suivent est toujours impaire.' }],
          solution: [
            'Deux entiers qui se suivent : $n$ et $n + 1$.',
            '$n + (n + 1) = 2n + 1$ : un nombre pair plus 1, donc impair.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 6',
          level: 'Situation',
          body: [
            {
              p: 'Sur un chantier, une terrasse carrée de $n$ dalles de côté est entourée d’une bordure d’une dalle de large. Le chef dit : « la bordure compte $(n + 2)^2 - n^2$ dalles, c’est-à-dire $4n + 4$ ». Prouve-le.',
            },
          ],
          solution: [
            '$(n + 2)^2 - n^2 = n^2 + 4n + 4 - n^2 = 4n + 4$.',
            'Vérification avec $n = 3$ : $5^2 - 3^2 = 16$ et $4 \\times 3 + 4 = 16$.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 7',
          level: 'Vers le brevet',
          body: [
            {
              p: 'Programme A : choisir un nombre ; ajouter 3 ; multiplier par le nombre de départ ; ajouter 2. Programme B : choisir un nombre ; ajouter 1 ; multiplier par le nombre de départ augmenté de 2.',
            },
            {
              p: '1) Calcule A et B avec 5. 2) Prouve que A et B donnent toujours le même résultat. 3) Tom dit : « A donne toujours un nombre positif ». Teste avec $-1{,}5$.',
            },
          ],
          solution: [
            '1) A : $(5 + 3) \\times 5 + 2 = 42$. B : $(5 + 1) \\times (5 + 2) = 42$.',
            '2) $A = x(x + 3) + 2 = x^2 + 3x + 2$ et $B = (x + 1)(x + 2) = x^2 + 2x + x + 2 = x^2 + 3x + 2$ : même forme réduite.',
            '3) $(-1{,}5 + 3) \\times (-1{,}5) + 2 = -0{,}25$, un nombre négatif : Tom a tort, c’est un contre-exemple.',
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
              'Un programme de calcul est une expression',
              'chaque étape agit sur tout le résultat',
              'ajouter $3$, puis $\\times 2$ : $2(x + 3)$',
              'Les parenthèses : pas $2x + 3$',
            ],
            [
              'Même forme réduite : toujours le même résultat',
              '$A = B$ après réduction',
              '$x(x + 4) = x^2 + 4x = (x + 2)^2 - 4$',
              'Des essais ne prouvent rien',
            ],
            [
              'Un contre-exemple suffit à réfuter',
              'un nombre où les deux côtés diffèrent',
              '$(x + 1)^2$ et $x^2 + 1$ : avec 1, 4 et 2',
              'Un seul suffit',
            ],
            [
              'Les entiers avec une lettre',
              '$n$, $n + 1$, $n + 2$ ; pair $2n$ ; impair $2n + 1$',
              '$n + (n + 1) + (n + 2) = 3(n + 1)$',
              'Une seule lettre pour des entiers qui se suivent',
            ],
          ],
        },
        {
          kind: 'note',
          text: 'Au brevet : écris le programme avec $x$, développe et réduis ligne par ligne, puis conclus par une phrase (« donc A et B donnent toujours le même résultat »). Pour réfuter, donne le nombre et les deux calculs.',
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
      q: '« Ajouter 5, puis multiplier par 3 » s’écrit :',
      options: ['$3x + 5$', '$3(x + 5)$', '$x + 15$'],
      correct: 1,
      why: 'Le $\\times 3$ agit sur tout le résultat $x + 5$.',
    },
    {
      q: 'Deux programmes donnent le même résultat pour 0, 1 et 2. Alors :',
      options: ['ils sont toujours égaux', 'ils ne sont jamais égaux', 'on ne sait pas encore'],
      correct: 2,
      why: 'Des essais ne prouvent rien : il faut les écrire avec une lettre et réduire.',
    },
    {
      q: 'Pour réfuter « pour tout nombre $x$, $x^2 > x$ », il suffit de :',
      options: ['un seul nombre qui ne marche pas', 'dix nombres qui ne marchent pas', 'une preuve avec une lettre'],
      correct: 0,
      why: 'Avec $0{,}5$ : $0{,}25 < 0{,}5$. Un contre-exemple suffit.',
    },
    {
      q: 'Trois entiers qui se suivent s’écrivent :',
      options: ['$n$, $m$, $p$', '$n$, $2n$, $3n$', '$n$, $n + 1$, $n + 2$'],
      correct: 2,
      why: 'Chaque entier vaut 1 de plus que le précédent.',
    },
    {
      q: '$(x + 3)^2 - 9$ réduit vaut :',
      options: ['$x^2 + 6x$', '$x^2$', '$x^2 - 9$'],
      correct: 0,
      why: '$(x + 3)^2 = x^2 + 6x + 9$, puis $- 9$.',
    },
    {
      q: 'La somme de deux entiers qui se suivent est toujours :',
      options: ['paire', 'impaire', 'un multiple de 3'],
      correct: 1,
      why: '$n + (n + 1) = 2n + 1$.',
    },
    {
      q: '$x^2 + 6$ et $5x$ : quel nombre est un contre-exemple de leur égalité ?',
      options: ['$2$', '$4$', '$3$'],
      correct: 1,
      why: 'Avec 4 : 22 d’un côté, 20 de l’autre. Avec 2 et 3, les deux côtés sont égaux.',
    },
  ],
  next: 'La leçon suivante : « Vers le brevet », la révision de toute l’unité « Développer et factoriser ».',
};
