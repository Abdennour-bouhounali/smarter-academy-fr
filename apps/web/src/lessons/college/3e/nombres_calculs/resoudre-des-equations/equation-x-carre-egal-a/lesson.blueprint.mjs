/**
 * THE SPEC of lesson `equation-x-carre-egal-a` — its rules written ONCE. `npm run lesson:build -- equation-x-carre-egal-a`
 * compiles it into the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE
 * of the flat lesson (`flat` part — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js` (the game,
 * in the vault), `world/waves.js` (the questions of the runs). Own numbers, own wording.
 */
export default {
  id: 'equation-x-carre-egal-a',
  concept: {
    title: 'Les nombres qui ont le même carré',
    subtitle: 'deux, un seul, ou aucun',
    text: 'Un nombre et son opposé ont le même carré : $6^2 = 36$ et $(-6)^2 = 36$. Chercher les nombres dont le carré vaut $a$, c’est résoudre l’équation $x^2 = a$ : tout dépend du signe de $a$.',
  },
  recall: {
    title: 'Carrés et racines carrées',
    subtitle: '$\\sqrt{81} = 9$',
    formula: '(-9)^2 = 81',
    text: 'Le carré d’un nombre, positif ou négatif, est toujours positif. La racine carrée de $a$ est le nombre POSITIF dont le carré est $a$.',
    rule: {
      tag: 'Le carré et sa racine',
      lines: [
        '$(-5)^2 = (-5) \\times (-5) = 25$ : moins par moins donne plus.',
        '$\\sqrt{25} = 5$ : la racine carrée est toujours positive.',
      ],
    },
    example: '$12^2 = 144$, $(-12)^2 = 144$ et $\\sqrt{144} = 12$.',
    task: { ask: 'Calcule $(-8)^2$ et $\\sqrt{64}$.', solution: ['$(-8)^2 = 64$', '$\\sqrt{64} = 8$'] },
  },
  keys: [
    {
      id: 'combien',
      point: 'P1',
      kind: 'relationship',
      type: 'regles',
      link: 'D’abord',
      card: { title: 'Combien de solutions ?', subtitle: 'on regarde le signe de $a$' },
      sheet: {
        title: 'Le nombre de solutions de $x^2 = a$',
        summary:
          'Si $a$ est positif, deux nombres opposés ont pour carré $a$. Si $a = 0$, un seul : 0. Si $a$ est négatif, aucun, car un carré n’est jamais négatif.',
        rule: 'a > 0 : {{2}} \\text{ solutions} \\quad a = 0 : {{1}} \\quad a < 0 : {{0}}',
        hook: 'Un carré n’est jamais négatif',
        example: 'x^2 = 36 : 2 \\text{ solutions} \\quad x^2 = -36 : \\text{aucune}',
        trap: 'Répondre un nombre négatif à $x^2 = -36$ : aucun nombre n’a un carré négatif',
        exam: 'Je regarde d’abord le signe du nombre de droite, puis j’annonce le nombre de solutions',
        chip: '{{2}} \\cdot {{1}} \\cdot {{0}}',
      },
      mistake: {
        title: 'Un carré négatif',
        subtitle: '$x^2 = -36$, donc $x = -6$ ?',
        wrongText: '$x^2 = -36$ : la solution est $-6$.',
        why: '$(-6)^2 = (-6) \\times (-6) = 36$, qui est positif. Le carré d’un nombre n’est jamais négatif.',
        rightText: 'L’équation $x^2 = -36$ n’a aucune solution.',
      },
      example: {
        title: 'Trois équations',
        subtitle: 'le signe de $a$ décide',
        text: '$x^2 = 36$ : deux solutions, 6 et $-6$. $x^2 = 0$ : une seule, 0. $x^2 = -36$ : aucune.',
        note: 'On ne calcule rien avant d’avoir regardé le signe.',
      },
      quiz: [
        {
          q: 'L’équation $x^2 = -49$ a :',
          options: ['aucune solution', 'une solution : $-7$', 'deux solutions : 7 et $-7$'],
          why: 'Un carré n’est jamais négatif : aucun nombre ne convient.',
        },
        {
          q: 'L’équation $x^2 = 0$ a :',
          options: ['une seule solution : 0', 'deux solutions', 'aucune solution'],
          why: 'Le seul nombre dont le carré est 0 est 0.',
        },
      ],
    },
    {
      id: 'racines',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Deux solutions',
      card: { title: 'Deux solutions opposées', subtitle: '$\\sqrt{a}$ et $-\\sqrt{a}$' },
      sheet: {
        title: 'Résoudre $x^2 = a$ quand $a$ est positif',
        summary:
          'Pour $a$ positif, l’équation $x^2 = a$ a deux solutions : $\\sqrt{a}$ et son opposé $-\\sqrt{a}$. Quand $a$ n’est pas un carré parfait, on garde l’écriture avec la racine : c’est la valeur exacte.',
        rule: 'x^2 = a \\iff x = {{\\sqrt{a}}} \\text{ ou } x = {{-\\sqrt{a}}}',
        hook: 'Un nombre et son opposé ont le même carré',
        example: 'x^2 = 81 \\iff x = 9 \\text{ ou } x = -9',
        trap: 'Oublier la solution négative',
        exam: 'J’écris les DEUX solutions ; si l’on demande une longueur, je ne garde que la positive et je le dis',
        chip: '{{\\pm}}\\sqrt{a}',
      },
      mistake: {
        title: 'La solution négative oubliée',
        subtitle: '$x^2 = 81$, donc $x = 9$ ?',
        wrongText: '$x^2 = 81$ : la solution est 9.',
        why: '$(-9)^2 = 81$ aussi : le nombre $-9$ est une solution, tout autant que 9.',
        rightText: '$x^2 = 81$ a deux solutions : 9 et $-9$.',
      },
      example: {
        title: 'Une valeur exacte',
        subtitle: '$x^2 = 11$',
        formula: 'x = \\sqrt{11} \\text{ ou } x = -\\sqrt{11}',
        text: '11 n’est pas un carré parfait : on garde $\\sqrt{11}$. Sa valeur approchée est 3,32.',
      },
      quiz: [
        {
          q: 'Les solutions de $x^2 = 100$ sont :',
          options: ['10 et $-10$', '10 seulement', '50 et $-50$'],
          why: '$10^2 = 100$ et $(-10)^2 = 100$.',
        },
        {
          q: 'Les solutions de $x^2 = 5$ sont :',
          options: ['$\\sqrt{5}$ et $-\\sqrt{5}$', '2,5 et $-2{,}5$', '$\\sqrt{5}$ seulement'],
          why: 'Le nombre positif dont le carré est 5 s’écrit $\\sqrt{5}$ ; son opposé convient aussi.',
        },
      ],
    },
    {
      id: 'ramener',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et sinon',
      card: { title: 'Isoler $x^2$', subtitle: 'se ramener à $x^2 = a$' },
      sheet: {
        title: 'Se ramener à une équation $x^2 = a$',
        summary:
          'On isole $x^2$ dans un membre par les opérations habituelles sur les deux membres, puis on regarde le signe du nombre obtenu.',
        rule: 'kx^2 + b = c \\iff x^2 = {{\\dfrac{c - b}{k}}}',
        hook: 'D’abord $x^2$ tout seul',
        example: '3x^2 - 12 = 0 \\iff x^2 = 4 \\iff x = 2 \\text{ ou } x = -2',
        trap: 'Prendre la racine avant d’avoir isolé $x^2$',
        exam: 'J’isole $x^2$, je regarde le signe, puis j’écris les solutions',
        chip: 'x^2 = {{a}}',
      },
      mistake: {
        title: 'La racine prise trop tôt',
        subtitle: '$2x^2 = 72$, donc $x = \\sqrt{72}$ ?',
        wrongText: '$2x^2 = 72$ : les solutions sont $\\sqrt{72}$ et $-\\sqrt{72}$.',
        why: 'C’est $2x^2$ qui vaut 72, pas $x^2$ : on divise d’abord les deux membres par 2.',
        rightText: '$x^2 = 36$ : les solutions sont 6 et $-6$.',
      },
      example: {
        title: 'Deux opérations d’abord',
        subtitle: '$3x^2 - 12 = 0$',
        formula: '3x^2 = 12 \\iff x^2 = 4',
        text: 'On ajoute 12 aux deux membres, on divise par 3 : $x^2 = 4$. Les solutions sont 2 et $-2$.',
      },
      quiz: [
        {
          q: 'L’équation $x^2 + 16 = 0$ a :',
          options: ['aucune solution', 'deux solutions : 4 et $-4$', 'une solution : $-4$'],
          why: 'Elle se ramène à $x^2 = -16$ : un carré n’est jamais négatif.',
        },
        {
          q: 'Les solutions de $5x^2 = 45$ sont :',
          options: ['3 et $-3$', '9 et $-9$', '$\\sqrt{45}$ et $-\\sqrt{45}$'],
          why: 'On divise par 5 : $x^2 = 9$, donc $x = 3$ ou $x = -3$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'le signe, puis les racines',
    text: 'Pour $x^2 = a$ : deux solutions opposées si $a$ est positif, la solution 0 si $a = 0$, aucune si $a$ est négatif.',
    note: 'Dans un problème de longueur, on ne garde que la solution positive.',
  },
  revision: {
    examples: [
      { tag: 'Un carré parfait', lines: ['$x^2 = 121$', '121 est positif : deux solutions.', '$x = 11$ ou $x = -11$'] },
      {
        tag: 'Se ramener à $x^2 = a$',
        lines: ['$4x^2 - 100 = 0$', '$4x^2 = 100$, donc $x^2 = 25$.', '$x = 5$ ou $x = -5$'],
      },
      {
        tag: 'Une situation',
        lines: [
          'Un potager carré a une aire de 30 m². Quelle est la longueur de son côté ?',
          '$x^2 = 30$ : les solutions sont $\\sqrt{30}$ et $-\\sqrt{30}$.',
          'Une longueur est positive : le côté mesure $\\sqrt{30}$ m, environ 5,48 m.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le signe d’abord',
        level: 1,
        ask: 'Combien de solutions a l’équation $x^2 = -9$ ?',
        solution: ['Aucune : un carré n’est jamais négatif.'],
      },
      { title: 'Deux solutions', level: 1, ask: 'Résous $x^2 = 49$.', solution: ['$x = 7$ ou $x = -7$'] },
      {
        title: 'Une valeur exacte',
        level: 2,
        ask: 'Résous $x^2 = 13$.',
        solution: ['$x = \\sqrt{13}$ ou $x = -\\sqrt{13}$'],
      },
      {
        title: 'Isoler le carré',
        level: 3,
        ask: 'Résous $x^2 - 144 = 0$.',
        solution: ['$x^2 = 144$', '$x = 12$ ou $x = -12$'],
      },
      {
        title: 'Deux opérations',
        level: 4,
        ask: 'Résous $2x^2 + 5 = 55$.',
        solution: ['$2x^2 = 50$', '$x^2 = 25$', '$x = 5$ ou $x = -5$'],
      },
      {
        title: 'Type brevet',
        level: 5,
        ask: 'Un carré a la même aire qu’un rectangle de 18 cm sur 8 cm. Quel est le côté du carré ?',
        solution: [
          'Aire du rectangle : $18 \\times 8 = 144$ cm².',
          '$x^2 = 144$ : $x = 12$ ou $x = -12$.',
          'Un côté est positif : le carré a pour côté 12 cm.',
        ],
      },
    ],
    brevet:
      'on donne les deux solutions d’une équation, mais une seule réponse à un problème de longueur — en disant pourquoi on écarte l’autre.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // its own flat world « L’ouverture du skatepark » on kit2d since 2026-12-11 (world/story.js — the small bowl and
    // its laser level, the club's workshop of modules, the street zone's concrete floor)
    world: 'skate-park',
    worldName: 'L’ouverture du skatepark',
    emoji: '🛹',
    minutes: 50,
    description:
      'Déterminer le nombre de solutions de x² = a selon le signe de a ; résoudre x² = a pour a positif en donnant les deux solutions ; résoudre une équation qui se ramène à x² = a.',
    exclude: ['Les calculs avec des racines carrées (unité « Puissances et racine carrée »)'],
    modules: {
      warm: { desc: 'Six questions éclair : des carrés, des racines, un produit nul.' },
      combien: {
        slug: 'combien-de-solutions',
        title: 'Le petit bowl',
        desc: 'Un niveau laser sur la paroi du bowl : deux points à la même hauteur, un seul au fond, aucun sous le fond.',
        action: 'Je compte les points',
      },
      racines: {
        slug: 'deux-solutions-opposees',
        title: 'L’atelier des modules',
        desc: 'Des plaques coupées en un plateau carré : son côté exact, racine de a, et son opposé sur le plan du bowl.',
        action: 'Je trouve les deux solutions',
      },
      ramener: {
        slug: 'isoler-le-carre',
        title: 'La zone street',
        desc: 'Des modules carrés et une bande de roulage : d’abord x² tout seul, puis le signe, puis les solutions.',
        action: 'J’isole le carré',
      },
      fiche: { desc: 'Les trois cas, la méthode, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'La paroi du grand bowl : où Inès peut-elle s’arrêter ? Comme au brevet.' },
    },
    practice: {
      nodes: [
        {
          key: 'combien',
          levels: [
            [1, 'combien'],
            [1.1, 'combien', 'signe'],
          ],
          names: ['Course : combien de solutions ?', 'Course : le signe caché'],
          edge: 'Le signe',
        },
        {
          key: 'racines',
          levels: [
            [1, 'parfait'],
            [1.15, 'parfait', 'exactes'],
          ],
          names: ['Course : carrés parfaits', 'Course : valeurs exactes'],
          edge: 'Les racines',
        },
        { key: 'ramener', levels: [[1.1, 'ramener']], names: ['Course : isoler le carré'], edge: 'Isoler' },
      ],
      summary: {
        levels: [
          [1.15, ['combien', { key: 'combien' }], ['parfait', { key: 'racines' }], ['ramener', { key: 'ramener' }]],
          [1.3, ['signe', { key: 'combien' }], ['exactes', { key: 'racines' }], ['ramener', { key: 'ramener' }]],
        ],
        names: ['Course : toute l’enquête', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La rampe',
      },
      notes: {
        combien: 'Le signe de a décide : deux solutions, une, ou aucune.',
        racines: 'Un nombre et son opposé ont le même carré.',
        ramener: 'On isole $x^2$ avant de chercher les solutions.',
      },
    },
  },
};
