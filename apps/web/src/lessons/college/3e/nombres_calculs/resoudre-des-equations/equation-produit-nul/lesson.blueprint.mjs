/**
 * THE SPEC of lesson `equation-produit-nul` — its rules written ONCE. `npm run lesson:build -- equation-produit-nul`
 * compiles it into the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE
 * of the flat lesson (`flat` part — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js` (the
 * lesson's content, and the island's game), `world/story.js` (« La place aux jets d’eau »: the
 * carpet of jets, the arches, the great jet — world `water-jets` on kit2d), `world/waves.js` (the questions of the runs). Own numbers, own wording.
 */
export default {
  id: 'equation-produit-nul',
  concept: {
    title: 'Quand un produit vaut zéro',
    subtitle: 'zéro, un nombre à part',
    text: 'Un produit qui vaut 6 peut venir de bien des facteurs : $2 \\times 3$, $1 \\times 6$, $12 \\times 0{,}5$… Un produit qui vaut 0, lui, a forcément un facteur égal à 0. C’est ce qui permet de résoudre des équations du second degré.',
  },
  recall: {
    title: 'Factoriser',
    subtitle: '$x^2 - 25 = (x + 5)(x - 5)$',
    formula: '4x + 12 = 4(x + 3)',
    text: 'Factoriser, c’est écrire une somme comme un produit : par un facteur commun, ou par une différence de deux carrés.',
    rule: {
      tag: 'Deux façons de factoriser',
      lines: [
        'Un facteur commun : $ka + kb = k(a + b)$.',
        'Une différence de deux carrés : $a^2 - b^2 = (a + b)(a - b)$.',
      ],
    },
    example: '$x^2 + 7x = x(x + 7)$ et $x^2 - 16 = (x + 4)(x - 4)$.',
    task: { ask: 'Factorise $x^2 - 81$.', solution: ['$x^2 - 81 = x^2 - 9^2 = (x + 9)(x - 9)$'] },
  },
  keys: [
    {
      id: 'produit-nul',
      point: 'P1',
      kind: 'relationship',
      type: 'regles',
      link: 'La règle',
      card: { title: 'Un produit nul', subtitle: 'l’un des facteurs vaut 0' },
      sheet: {
        title: 'La règle du produit nul',
        summary:
          'Un produit est nul si et seulement si l’un au moins de ses facteurs est nul. Si aucun facteur ne vaut 0, le produit ne vaut pas 0.',
        rule: 'A \\times B = 0 \\iff {{A = 0}} \\text{ ou } {{B = 0}}',
        hook: 'Un seul 0 suffit à annuler tout le produit',
        example: '(x - 4)(x + 1) = 0 \\text{ pour } x = 4 \\text{ et pour } x = -1',
        trap: 'Croire que les deux facteurs doivent valoir 0 en même temps',
        exam: 'Je cite la règle : « un produit est nul si et seulement si l’un de ses facteurs est nul »',
        chip: '{{0}} \\times B = 0',
      },
      mistake: {
        title: 'Un produit égal à 6',
        subtitle: '$A \\times B = 6$, donc $A = 6$ ?',
        wrongText: '$(x - 1)(x + 2) = 6$, donc $x - 1 = 6$ ou $x + 2 = 6$.',
        why: 'La règle ne vaut que pour 0 : un produit égal à 6 peut s’écrire $2 \\times 3$, $1 \\times 6$, $12 \\times 0{,}5$…',
        rightText: 'Seul un produit ÉGAL À 0 oblige un facteur à valoir 0.',
      },
      example: {
        title: 'Deux valeurs qui annulent',
        subtitle: '$(x - 4)(x + 1)$',
        formula: '(4 - 4)(4 + 1) = 0 \\times 5 = 0',
        text: 'Pour $x = 4$, le premier facteur vaut 0. Pour $x = -1$, c’est le second : $(-5) \\times 0 = 0$.',
      },
      quiz: [
        {
          q: 'Le produit $a \\times b$ vaut 0. Alors :',
          options: ['$a = 0$ ou $b = 0$', '$a = 0$ et $b = 0$, forcément', '$a + b = 0$'],
          why: 'Un seul facteur nul suffit ; l’autre peut valoir n’importe quel nombre.',
        },
        {
          q: 'Pour $x = 7$, le produit $(x - 7)(x + 3)$ vaut :',
          options: ['0', '10', '70'],
          why: 'Le premier facteur vaut $7 - 7 = 0$ : tout le produit vaut 0.',
        },
      ],
    },
    {
      id: 'resoudre',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Pour résoudre',
      card: { title: 'Deux équations pour une', subtitle: '$ax + b = 0$ ou $cx + d = 0$' },
      sheet: {
        title: 'Résoudre une équation produit nul',
        summary:
          'Pour résoudre $(ax + b)(cx + d) = 0$, on résout chaque facteur égal à 0 : l’équation a, en général, deux solutions.',
        rule: '(ax + b)(cx + d) = 0 \\iff {{ax + b = 0}} \\text{ ou } {{cx + d = 0}}',
        hook: 'Un produit, deux petites équations',
        example: '(2x - 8)(x + 3) = 0 \\iff x = 4 \\text{ ou } x = -3',
        trap: 'Lire la solution sur le facteur sans changer le signe : $x + 3 = 0$ donne $x = -3$, pas 3',
        exam: 'J’écris la règle, les deux équations, leurs deux solutions, puis la phrase de conclusion',
        chip: '{{2}} \\text{ solutions}',
      },
      mistake: {
        title: 'Le signe recopié',
        subtitle: '$(x - 2)(x + 5) = 0$',
        wrongText: '$(x - 2)(x + 5) = 0$ : les solutions sont $-2$ et 5.',
        why: '$x - 2 = 0$ donne $x = 2$, et $x + 5 = 0$ donne $x = -5$ : on résout chaque petite équation.',
        rightText: 'Les solutions sont 2 et $-5$.',
      },
      example: {
        title: 'Avec un coefficient',
        subtitle: '$(2x - 8)(x + 3) = 0$',
        formula: '2x - 8 = 0 \\text{ ou } x + 3 = 0',
        text: '$2x = 8$ donne $x = 4$ ; $x + 3 = 0$ donne $x = -3$. L’équation a deux solutions : 4 et $-3$.',
      },
      quiz: [
        {
          q: 'Les solutions de $(x - 9)(x + 2) = 0$ sont :',
          options: ['9 et $-2$', '$-9$ et 2', '9 seulement'],
          why: '$x - 9 = 0$ donne 9 ; $x + 2 = 0$ donne $-2$.',
        },
        {
          q: 'Les solutions de $(3x - 6)(x - 5) = 0$ sont :',
          options: ['2 et 5', '6 et 5', '$-2$ et $-5$'],
          why: '$3x = 6$ donne $x = 2$ ; $x - 5 = 0$ donne $x = 5$.',
        },
      ],
    },
    {
      id: 'factoriser',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et sinon',
      card: { title: 'Factoriser d’abord', subtitle: 'obtenir un produit égal à 0' },
      sheet: {
        title: 'Se ramener à un produit nul',
        summary:
          'Quand l’équation n’est pas un produit égal à 0, on met tout dans un membre, puis on factorise : par un facteur commun ou par $a^2 - b^2$.',
        rule: 'x^2 = kx \\iff x^2 - kx = 0 \\iff {{x(x - k)}} = 0',
        hook: 'Tout d’un côté, 0 de l’autre, puis un produit',
        example: 'x^2 - 36 = 0 \\iff (x + 6)(x - 6) = 0',
        trap: 'Diviser les deux membres par $x$ : on perd la solution 0',
        exam: 'Je factorise, je vérifie en développant, puis j’applique la règle du produit nul',
        chip: 'x({{x - k}}) = 0',
      },
      mistake: {
        title: 'Diviser par $x$',
        subtitle: '$x^2 = 8x$, donc $x = 8$ ?',
        wrongText: '$x^2 = 8x$ : on divise par $x$ et on trouve $x = 8$, la seule solution.',
        why: 'On ne divise pas par un nombre qui peut valoir 0. Pour $x = 0$, l’égalité est vraie aussi : $0 = 0$.',
        rightText: '$x^2 - 8x = 0$, soit $x(x - 8) = 0$ : les solutions sont 0 et 8.',
      },
      example: {
        title: 'Une différence de deux carrés',
        subtitle: '$x^2 - 36 = 0$',
        formula: '(x + 6)(x - 6) = 0',
        text: '$x + 6 = 0$ ou $x - 6 = 0$ : les solutions sont $-6$ et 6.',
      },
      quiz: [
        {
          q: 'Les solutions de $x^2 - 3x = 0$ sont :',
          options: ['0 et 3', '3 seulement', '0 et $-3$'],
          why: '$x^2 - 3x = x(x - 3)$ : $x = 0$ ou $x - 3 = 0$.',
        },
        {
          q: 'Pour résoudre $x^2 - 64 = 0$, on écrit :',
          options: ['$(x + 8)(x - 8) = 0$', '$(x - 8)^2 = 0$', '$x(x - 64) = 0$'],
          why: '$x^2 - 64$ est une différence de deux carrés : $x^2 - 8^2$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un produit égal à 0',
    text: 'Un produit est nul si et seulement si l’un de ses facteurs est nul : on résout chaque facteur égal à 0.',
    note: 'Pas de produit, ou pas de 0 ? On met tout dans un membre et on factorise d’abord.',
  },
  revision: {
    examples: [
      {
        tag: 'Appliquer la règle',
        lines: [
          '$(x - 5)(x + 8) = 0$',
          'Un produit est nul si et seulement si l’un de ses facteurs est nul.',
          '$x - 5 = 0$ ou $x + 8 = 0$, donc $x = 5$ ou $x = -8$.',
        ],
      },
      {
        tag: 'Avec des coefficients',
        lines: ['$(4x - 2)(3x + 9) = 0$', '$4x = 2$ ou $3x = -9$', '$x = 0{,}5$ ou $x = -3$'],
      },
      {
        tag: 'Une situation',
        lines: [
          'Une fusée à eau est à la hauteur $h = 4t(3 - t)$ mètres, $t$ secondes après son départ.',
          'Elle est au sol quand $h = 0$ : $4t = 0$ ou $3 - t = 0$.',
          '$t = 0$ (le départ) ou $t = 3$ : elle retombe au bout de 3 secondes.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Un produit',
        level: 1,
        ask: 'Calcule $(x - 6)(x + 2)$ pour $x = 6$.',
        solution: ['$(6 - 6)(6 + 2) = 0 \\times 8 = 0$'],
      },
      {
        title: 'Deux solutions',
        level: 1,
        ask: 'Résous $(x - 3)(x - 10) = 0$.',
        solution: ['$x - 3 = 0$ ou $x - 10 = 0$', '$x = 3$ ou $x = 10$'],
      },
      {
        title: 'Attention aux signes',
        level: 2,
        ask: 'Résous $(x + 7)(x - 1) = 0$.',
        solution: ['$x + 7 = 0$ ou $x - 1 = 0$', '$x = -7$ ou $x = 1$'],
      },
      {
        title: 'Avec un coefficient',
        level: 3,
        ask: 'Résous $(5x - 15)(2x + 8) = 0$.',
        solution: ['$5x = 15$ ou $2x = -8$', '$x = 3$ ou $x = -4$'],
      },
      {
        title: 'Un facteur commun',
        level: 4,
        ask: 'Résous $x^2 = 9x$.',
        solution: ['$x^2 - 9x = 0$', '$x(x - 9) = 0$', '$x = 0$ ou $x = 9$'],
      },
      {
        title: 'Type brevet',
        level: 5,
        ask: 'On donne $E = (x + 2)^2 - 25$. Factorise $E$, puis résous $E = 0$.',
        solution: [
          '$E = (x + 2)^2 - 5^2 = (x + 2 + 5)(x + 2 - 5)$',
          '$E = (x + 7)(x - 3)$',
          '$E = 0$ pour $x = -7$ ou $x = 3$.',
        ],
      },
    ],
    brevet:
      'la règle se cite en toutes lettres avant de l’appliquer, et l’on conclut par « L’équation a deux solutions : … et … ».',
    next: 'Le cas particulier $x^2 = a$ : c’est la leçon suivante.',
  },
  flat: {
    // its own flat world on kit2d since 2026-12-11: « La place aux jets d’eau » (world/story.js — the carpet of jets,
    // the arches, the great jet)
    world: 'water-jets',
    worldName: 'La place aux jets d’eau',
    emoji: '⛲',
    minutes: 55,
    description:
      'Un produit est nul si et seulement si l’un de ses facteurs est nul ; résoudre une équation de la forme (ax + b)(cx + d) = 0 ; factoriser pour se ramener à une équation produit nul.',
    exclude: ['L’équation x² = a (leçon suivante)', 'Les équations du second degré qui ne se factorisent pas ainsi'],
    modules: {
      warm: { desc: 'Six questions éclair : une équation simple, un facteur commun, une différence de deux carrés.' },
      'produit-nul': {
        slug: 'produit-nul',
        title: 'Le tapis de jets',
        desc: 'Des rangées d’eau et des colonnes d’électricité : le compteur, leur produit, vaut 0 dès qu’UN des facteurs vaut 0.',
        action: 'J’arrête les jets de plusieurs façons',
      },
      resoudre: {
        slug: 'deux-solutions',
        title: 'Les arches',
        desc: 'Une arche d’eau touche le sol là où un facteur vaut 0 : chaque facteur donne sa petite équation, deux lampes.',
        action: 'Je pose les deux lampes',
      },
      factoriser: {
        slug: 'factoriser-d-abord',
        title: 'Le grand jet',
        desc: 'Pas encore un produit égal à 0 ? On factorise, sans jamais diviser par x.',
        action: 'Je me ramène à un produit nul',
        minutes: 14,
      },
      fiche: { desc: 'La règle, la méthode, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'Deux expressions, comme au brevet : factoriser, puis résoudre.' },
    },
    practice: {
      nodes: [
        {
          key: 'produit-nul',
          levels: [
            [1, 'zero'],
            [1.1, 'zero', 'valeur'],
          ],
          names: ['Course : qui vaut 0 ?', 'Course : la bonne valeur'],
          edge: 'La règle',
        },
        {
          key: 'resoudre',
          levels: [
            [1, 'deux'],
            [1.15, 'deux', 'coef'],
          ],
          names: ['Course : deux solutions', 'Course : avec un coefficient'],
          edge: 'Résoudre',
        },
        {
          key: 'factoriser',
          levels: [
            [1.1, 'commun'],
            [1.15, 'commun', 'carres'],
          ],
          names: ['Course : facteur commun', 'Course : deux carrés'],
          edge: 'Factoriser',
        },
      ],
      summary: {
        levels: [
          [1.15, ['zero', { key: 'produit-nul' }], ['deux', { key: 'resoudre' }], ['commun', { key: 'factoriser' }]],
          [1.3, ['coef', { key: 'resoudre' }], ['carres', { key: 'factoriser' }], ['valeur', { key: 'produit-nul' }]],
        ],
        names: ['Course : toute l’enquête', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le phare',
      },
      notes: {
        'produit-nul': 'Un seul facteur nul suffit ; sans facteur nul, pas de produit nul.',
        resoudre: 'Chaque facteur égal à 0 donne une solution.',
        factoriser: 'On factorise avant d’appliquer la règle ; on ne divise jamais par x.',
      },
    },
  },
};
