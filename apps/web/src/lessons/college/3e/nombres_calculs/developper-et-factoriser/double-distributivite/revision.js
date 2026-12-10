/**
 * « La page de révision » of the lesson (docs/architecture/REVISION_PAGE.md §2): plain data, drawn by features/revision.
 * The rules are those of the yard's keys and of its step « La fiche » (world/yard.js), in their words; the numbers are
 * the page's own — none is an expression of the yard's written answers or of its brevet. This lesson has no exercise
 * bank yet. An equality between NUMBERS is computed by features/revision/revision.test.js; an equality with a letter is
 * not read by it: each of those was computed by hand at x = 0, 1 and 2. Reached only through the lesson's pack
 * (`lesson.pack.js › revision`).
 */
export const REVISION = {
  intro:
    'Cette page reprend toute la leçon. Lis-la étape par étape, et fais chaque exercice sur ta feuille avant d’ouvrir le corrigé.',
  steps: [
    {
      id: 'recall',
      short: 'Rappel',
      title: 'Rappel : la distributivité simple',
      blocks: [
        {
          kind: 'rule',
          tag: 'La distributivité simple',
          body: [
            { p: 'Développer, c’est transformer un produit en somme : le facteur multiplie chaque terme.' },
            { formula: '$k(a + b) = ka + kb$' },
            { p: 'Et $x \\times x = x^2$, alors que $x + x = 2x$.' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ p: '$4(x + 3) = 4x + 12$ et $x(x - 7) = x^2 - 7x$.' }],
        },
        {
          kind: 'task',
          title: 'Vérifie',
          level: null,
          body: [{ p: 'Développe $2x(x + 5)$.' }],
          solution: ['$2x(x + 5) = 2x \\times x + 2x \\times 5 = 2x^2 + 10x$.'],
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
          tag: 'La double distributivité',
          body: [
            {
              p: 'Pour développer le produit de deux sommes, on multiplie CHAQUE terme de la première par CHAQUE terme de la seconde : quatre produits, puis on réduit.',
            },
            { formula: '$(a + b)(c + d) = ac + ad + bc + bd$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ formula: '$(x + 4)(x + 5) = x^2 + 5x + 4x + 20 = x^2 + 9x + 20$' }],
        },
        {
          kind: 'rule',
          tag: 'Pourquoi : la distributivité simple, deux fois',
          body: [
            {
              p: 'On garde d’abord $c + d$ en bloc et on distribue sur $a + b$. Puis on distribue chaque produit obtenu sur $c + d$.',
            },
            { formula: '$(a + b)(c + d) = a(c + d) + b(c + d) = ac + ad + bc + bd$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [{ formula: '$(x + 1)(x + 6) = x(x + 6) + 1(x + 6) = x^2 + 6x + x + 6 = x^2 + 7x + 6$' }],
        },
        {
          kind: 'rule',
          tag: 'Les signes',
          body: [
            {
              p: 'Chaque produit garde son signe : moins par plus donne moins, moins par moins donne plus. Un moins devant un produit : on développe le produit entre parenthèses, puis on change le signe de chacun de ses termes.',
            },
            { formula: '$(a - b)(c - d) = ac - ad - bc + bd$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            { formula: '$(x - 5)(x + 3) = x^2 + 3x - 5x - 15 = x^2 - 2x - 15$' },
            { formula: '$2x^2 - (x + 1)(x - 4) = 2x^2 - (x^2 - 3x - 4) = x^2 + 3x + 4$' },
          ],
        },
        {
          kind: 'rule',
          tag: 'Le contrôle par une valeur',
          body: [
            {
              p: 'On remplace $x$ par un nombre des deux côtés. Si les deux résultats diffèrent, le développement a une erreur. S’ils sont égaux, cela ne prouve rien : une valeur qui marche ne suffit pas.',
            },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple',
          body: [
            {
              p: 'Est-ce que $(x + 2)(x - 1)$ et $x^2 - 2$ sont égaux ? Pour $x = 2$ : $(2 + 2)(2 - 1) = 4$ mais $2^2 - 2 = 2$. Il y a une erreur : en fait $(x + 2)(x - 1) = x^2 + x - 2$.',
            },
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
          tag: 'Exemple 1 : $(3x + 2)(x + 4)$',
          body: [
            { steps: ['Les quatre produits : $3x \\times x$, $3x \\times 4$, $2 \\times x$, $2 \\times 4$.'] },
            { concl: '$(3x + 2)(x + 4) = 3x^2 + 12x + 2x + 8 = 3x^2 + 14x + 8$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 2 : avec deux moins',
          body: [
            {
              steps: [
                '$(2x - 3)(4x - 1) = 8x^2 - 2x - 12x + 3$',
                'Le dernier produit : $(-3) \\times (-1) = 3$, moins par moins donne plus.',
              ],
            },
            { concl: '$(2x - 3)(4x - 1) = 8x^2 - 14x + 3$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 3 : un produit et un terme isolé',
          body: [
            {
              steps: [
                '$C = (x - 6)(2x + 1) + 4x = 2x^2 + x - 12x - 6 + 4x$',
                'On regroupe les termes en $x$ : $x - 12x + 4x = -7x$.',
                'Contrôle pour $x = 1$ : $(1 - 6)(2 + 1) + 4 = -11$ et $2 - 7 - 6 = -11$.',
              ],
            },
            { concl: '$C = 2x^2 - 7x - 6$' },
          ],
        },
        {
          kind: 'example',
          tag: 'Exemple 4 : un gâteau',
          body: [
            {
              p: 'Un gâteau rectangulaire mesure $x + 4$ centimètres sur $x + 1$ centimètres. Exprime son aire en fonction de $x$, puis calcule-la pour $x = 6$.',
            },
            {
              steps: [
                'L’aire est $(x + 4)(x + 1) = x^2 + x + 4x + 4 = x^2 + 5x + 4$.',
                'Pour $x = 6$ : $6^2 + 5 \\times 6 + 4 = 70$. Contrôle : $(6 + 4)(6 + 1) = 70$.',
              ],
            },
            { concl: 'L’aire est $x^2 + 5x + 4$ centimètres carrés, soit 70 cm² pour $x = 6$.' },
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
          tag: 'Piège 1 : deux produits seulement',
          body: [
            {
              p: '$(x + 3)(x + 5) \\neq x^2 + 15$ : il manque $5x$ et $3x$. Il faut les quatre produits : $(x + 3)(x + 5) = x^2 + 8x + 15$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 2 : le signe du dernier produit',
          body: [
            {
              p: 'Dans $(x - 4)(x - 2)$, le dernier produit est $(-4) \\times (-2) = 8$, pas $-8$ : $(x - 4)(x - 2) = x^2 - 6x + 8$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 3 : un moins devant le produit',
          body: [
            {
              p: '$5 - (x + 1)(x + 2) \\neq 5 - x^2 + 3x + 2$. On développe d’abord entre parenthèses, puis le moins change le signe de CHAQUE terme : $5 - (x^2 + 3x + 2) = -x^2 - 3x + 3$.',
            },
          ],
        },
        {
          kind: 'trap',
          tag: 'Piège 4 : une valeur qui marche ne prouve rien',
          body: [
            {
              p: 'Pour $x = 0$, $(x + 1)(x + 3)$ et $x^2 + 3$ valent tous les deux 3. Pourtant pour $x = 1$ : $(1 + 1)(1 + 3) = 8$ mais $1^2 + 3 = 4$. Il manque le terme $4x$.',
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
          body: [{ p: 'Développe et réduis $(x + 2)(x + 7)$.' }],
          solution: ['$(x + 2)(x + 7) = x^2 + 7x + 2x + 14 = x^2 + 9x + 14$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 2',
          level: 'Facile',
          body: [{ p: 'Développe et réduis $(x + 5)(x - 4)$.' }],
          solution: ['$(x + 5)(x - 4) = x^2 - 4x + 5x - 20 = x^2 + x - 20$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 3',
          level: 'Moyen',
          body: [{ p: 'Développe et réduis $(2x + 1)(3x - 2)$.' }],
          solution: ['$(2x + 1)(3x - 2) = 6x^2 - 4x + 3x - 2 = 6x^2 - x - 2$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 4',
          level: 'Moyen',
          body: [
            {
              p: 'Développe $(x + 4)(x + 10)$ en appliquant deux fois la distributivité simple : écris d’abord la ligne avec $x(x + 10)$.',
            },
          ],
          solution: ['$(x + 4)(x + 10) = x(x + 10) + 4(x + 10)$', '$= x^2 + 10x + 4x + 40 = x^2 + 14x + 40$.'],
        },
        {
          kind: 'task',
          title: 'Exercice 5',
          level: 'Moyen',
          body: [
            {
              p: 'Léa a écrit $(x - 2)(x + 6) = x^2 + 4x - 8$. Contrôle avec $x = 0$, puis corrige si besoin.',
            },
          ],
          solution: [
            'Pour $x = 0$ : $(0 - 2)(0 + 6) = -12$ mais Léa trouve $-8$. Elle s’est trompée.',
            'Le dernier produit est $(-2) \\times 6 = -12$ : $(x - 2)(x + 6) = x^2 + 4x - 12$.',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 6',
          level: 'Situation',
          body: [
            {
              p: 'Une plaque de pâte rectangulaire mesure $x + 3$ centimètres sur $2x + 1$ centimètres. Exprime son aire en fonction de $x$, puis calcule-la pour $x = 4$ de deux façons.',
            },
          ],
          solution: [
            'L’aire est $(x + 3)(2x + 1) = 2x^2 + x + 6x + 3 = 2x^2 + 7x + 3$.',
            'Pour $x = 4$ : $2 \\times 16 + 28 + 3 = 63$, et $(4 + 3)(8 + 1) = 63$ : l’aire est 63 cm².',
          ],
        },
        {
          kind: 'task',
          title: 'Exercice 7',
          level: 'Comme au brevet',
          body: [
            { p: 'On donne $D = (x + 1)(x - 7) - x(x - 2)$.' },
            { p: '1) Développe $(x + 1)(x - 7)$. 2) Déduis-en que $D = -4x - 7$. 3) Calcule $D$ pour $x = -2$.' },
          ],
          solution: [
            '1) $(x + 1)(x - 7) = x^2 - 7x + x - 7 = x^2 - 6x - 7$.',
            '2) $D = x^2 - 6x - 7 - (x^2 - 2x) = x^2 - 6x - 7 - x^2 + 2x = -4x - 7$.',
            '3) $D = -4 \\times (-2) - 7 = 1$. Contrôle : $(-2 + 1)(-2 - 7) - (-2)(-2 - 2) = 1$.',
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
              'Chaque terme par chaque terme',
              '$(a + b)(c + d) = ac + ad + bc + bd$',
              '$(x + 4)(x + 5) = x^2 + 9x + 20$',
              'Quatre produits, pas deux',
            ],
            [
              'La preuve : la distributivité simple, deux fois',
              '$(a + b)(c + d) = a(c + d) + b(c + d)$',
              '$(x + 1)(x + 6) = x(x + 6) + 1(x + 6)$',
              'Garder $c + d$ en bloc d’abord',
            ],
            [
              'Les signes, puis réduire',
              '$(a - b)(c - d) = ac - ad - bc + bd$',
              '$(x - 5)(x + 3) = x^2 - 2x - 15$',
              'Moins par moins donne plus ; un moins devant le produit change chaque signe',
            ],
            [
              'Le contrôle par une valeur',
              'remplacer $x$ des deux côtés',
              '$x = 2$ : $(2 + 2)(2 - 1) = 4$, $2^2 - 2 = 2$',
              'Une valeur qui marche ne prouve rien',
            ],
          ],
        },
        {
          kind: 'note',
          text: 'Au brevet : écris les quatre produits sur une ligne avant de réduire, garde les parenthèses tant qu’un moins est devant, puis contrôle ton résultat avec une valeur simple de x (0, 1 ou 2).',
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
      q: '$(x + 2)(x + 3)$ est égal à :',
      options: ['$x^2 + 5x + 6$', '$x^2 + 6$', '$x^2 + 6x + 5$'],
      correct: 0,
      why: 'Quatre produits : $x^2 + 3x + 2x + 6$, puis on réduit.',
    },
    {
      q: 'Le nombre sans $x$ dans le développement de $(x - 3)(x - 5)$ est :',
      options: ['$-15$', '$15$', '$-8$'],
      correct: 1,
      why: '$(-3) \\times (-5) = 15$ : moins par moins donne plus.',
    },
    {
      q: '$(x + 4)(x - 1)$ est égal à :',
      options: ['$x^2 - 3x - 4$', '$x^2 + 5x - 4$', '$x^2 + 3x - 4$'],
      correct: 2,
      why: '$x^2 - x + 4x - 4$ : $-x + 4x = 3x$.',
    },
    {
      q: 'Pour prouver $(a + b)(c + d) = ac + ad + bc + bd$, on applique :',
      options: [
        'la distributivité simple, deux fois',
        'un calcul avec trois valeurs de x',
        'une seule distributivité simple',
      ],
      correct: 0,
      why: 'D’abord sur $a + b$ (avec $c + d$ en bloc), puis sur $c + d$ dans chaque produit.',
    },
    {
      q: 'Pour une valeur de $x$, un produit et son développement donnent le même nombre. Alors :',
      options: ['le développement est juste', 'on ne peut rien conclure', 'le développement a une erreur'],
      correct: 1,
      why: 'Une valeur qui marche ne prouve rien ; seule une valeur qui ne marche pas permet de conclure.',
    },
    {
      q: 'Pour $x = 1$, $(x + 2)(x - 4)$ vaut $-9$, et le développement de Paul vaut $-7$. Alors :',
      options: ['son développement a une erreur', 'son développement est juste', 'il faut essayer une autre valeur'],
      correct: 0,
      why: '$(1 + 2)(1 - 4) = -9$ : une seule valeur qui ne marche pas suffit à réfuter.',
    },
    {
      q: '$3 - (x + 2)(x + 1)$ est égal à :',
      options: ['$-x^2 + 3x + 5$', '$-x^2 - 3x + 1$', '$-x^2 - 3x + 5$'],
      correct: 1,
      why: '$3 - (x^2 + 3x + 2) = 3 - x^2 - 3x - 2 = -x^2 - 3x + 1$.',
    },
  ],
  next: 'La leçon suivante : « Factoriser une différence de deux carrés ».',
};
