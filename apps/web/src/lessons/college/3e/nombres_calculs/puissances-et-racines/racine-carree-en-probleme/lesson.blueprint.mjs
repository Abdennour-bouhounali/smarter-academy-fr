/**
 * THE BLUEPRINT of lesson `racine-carree-en-probleme` (3e, unit « Puissances et racine carrée ») — compiled by
 * `npm run lesson:build -- racine-carree-en-probleme` (knowledge sheets, revision page, bank, glue). Written by hand
 * beside it: `world/yard.js` (the game, in « Le Grand Zoom ») and `world/waves.js`. Own numbers, own wording.
 */
export default {
  id: 'racine-carree-en-probleme',
  concept: {
    title: 'Le nombre dont le carré est connu',
    subtitle: 'une longueur que la règle n’atteint pas',
    text: 'Quand on connaît le carré d’une longueur, la racine carrée donne cette longueur. Sa valeur exacte s’écrit avec le symbole $\\sqrt{\\ }$ ; pour mesurer, on en donne une valeur approchée.',
  },
  recall: {
    title: 'La racine carrée, le théorème de Pythagore',
    subtitle: 'deux outils de 4e',
    formula: '\\sqrt{49} = 7',
    text: 'La racine carrée d’un nombre positif $a$ est le nombre positif dont le carré est $a$.',
    rule: {
      tag: 'Ce que tu sais déjà',
      lines: [
        '$\\sqrt{49} = 7$ parce que $7^{2} = 49$.',
        'Dans un triangle rectangle, le carré de l’hypoténuse est la somme des carrés des deux autres côtés.',
      ],
    },
    example: '$\\sqrt{81} = 9$ et $\\sqrt{100} = 10$.',
    task: { ask: 'Calcule $\\sqrt{36}$.', solution: ['$6^{2} = 36$, donc $\\sqrt{36} = 6$.'] },
  },
  keys: [
    {
      id: 'cote',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'Pour trouver le côté',
      card: { title: 'Exacte, puis approchée', subtitle: 'le côté d’un carré d’aire connue' },
      sheet: {
        title: 'Donner la valeur exacte, puis une valeur approchée',
        summary:
          'Le côté d’un carré d’aire $a$ mesure $\\sqrt{a}$ : c’est la valeur exacte. Quand $a$ n’est pas un carré parfait, aucun nombre décimal n’a pour carré $a$ : on encadre $\\sqrt{a}$, puis on en donne une valeur approchée.',
        rule: '\\text{aire } a \\quad \\Rightarrow \\quad \\text{côté } {{\\sqrt{a}}}',
        hook: 'J’encadre d’abord entre deux entiers',
        example: '5^{2} < 30 < 6^{2} \\text{ donc } 5 < \\sqrt{30} < 6',
        trap: 'Diviser l’aire par $2$ ou par $4$ : le côté n’est pas la moitié de l’aire',
        exam: 'J’écris la valeur exacte avec le symbole, puis « environ » et la valeur approchée',
        chip: '\\sqrt{30} \\approx {{5{,}5}}',
      },
      mistake: {
        title: 'L’aire coupée en deux',
        subtitle: 'un carré de $30$ m²',
        wrongText: 'Pour trouver le côté d’un carré d’aire $30$ m², on divise $30$ par $2$ et on répond $15$ m.',
        why: 'Un carré de côté $15$ m a une aire de $225$ m². Le côté est le nombre dont le carré est $30$.',
        rightText: 'Le côté mesure $\\sqrt{30}$ m, soit environ $5{,}5$ m.',
      },
      example: {
        title: 'Un carré de $12$ cm²',
        subtitle: 'son côté',
        formula: '\\sqrt{12} \\approx 3{,}5',
        text: '$3^{2} = 9$ et $4^{2} = 16$ : le côté est entre $3$ cm et $4$ cm. La calculatrice affiche $\\sqrt{12} \\approx 3{,}464$ : environ $3{,}5$ cm.',
      },
      quiz: [
        {
          q: 'Un carré a pour aire $70$ cm². La valeur exacte de son côté est :',
          options: ['$\\sqrt{70}$ cm', '$35$ cm', '$8{,}4$ cm'],
          why: 'Le côté est le nombre dont le carré est $70$ ; $8{,}4$ n’en est qu’une valeur approchée.',
        },
        {
          q: '$\\sqrt{50}$ est compris entre :',
          options: ['$7$ et $8$', '$24$ et $26$', '$5$ et $6$'],
          why: '$7^{2} = 49$ et $8^{2} = 64$.',
        },
      ],
    },
    {
      id: 'pythagore',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Avec Pythagore',
      card: { title: 'Pythagore, puis la racine', subtitle: 'd’abord le carré de la longueur' },
      sheet: {
        title: 'Calculer une longueur avec Pythagore et la racine carrée',
        summary:
          'Le théorème de Pythagore donne le carré de la longueur cherchée. La racine carrée de ce carré est la longueur : on écrit sa valeur exacte, puis la valeur approchée demandée.',
        rule: 'x^{2} = 4^{2} + 2^{2} = 20 \\quad \\Rightarrow \\quad x = {{\\sqrt{20}}}',
        hook: 'D’abord le carré, ensuite la racine',
        example: 'x^{2} = 5^{2} + 3^{2} = 34 \\text{ donc } x = \\sqrt{34} \\approx 5{,}8',
        trap: 'Ajouter les longueurs au lieu de leurs carrés',
        exam: 'Je cite le triangle rectangle, j’écris l’égalité, je calcule le carré, puis la racine',
        chip: 'x = {{\\sqrt{34}}}',
      },
      mistake: {
        title: 'Les longueurs ajoutées',
        subtitle: 'côtés $4$ m et $2$ m',
        wrongText: 'L’hypoténuse d’un triangle rectangle de côtés $4$ m et $2$ m mesurerait $4 + 2$, soit $6$ m.',
        why: 'Pythagore ajoute les carrés des longueurs : $16 + 4$, soit $20$. Et $6^{2}$ vaut $36$.',
        rightText: 'L’hypoténuse mesure $\\sqrt{20}$ m, soit environ $4{,}5$ m.',
      },
      example: {
        title: 'Un côté de l’angle droit',
        subtitle: 'hypoténuse $7$, côté $3$',
        formula: 'x^{2} = 7^{2} - 3^{2} = 40',
        text: 'On cherche un côté de l’angle droit : on soustrait. $x = \\sqrt{40}$, soit environ $6{,}3$.',
      },
      quiz: [
        {
          q: 'Un triangle rectangle a des côtés de l’angle droit de $2$ cm et $5$ cm. Son hypoténuse mesure :',
          options: ['$\\sqrt{29}$ cm', '$7$ cm', '$29$ cm'],
          why: '$2^{2} + 5^{2} = 29$ : c’est le carré de l’hypoténuse.',
        },
        {
          q: 'On sait que $x^{2} = 45$ et que $x$ est une longueur. Alors :',
          options: ['$x = \\sqrt{45}$', '$x = 22{,}5$', '$x = 45^{2}$'],
          why: 'La longueur est le nombre positif dont le carré est $45$.',
        },
      ],
    },
    {
      id: 'precision',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Pour répondre',
      card: { title: 'La précision demandée', subtitle: 'exacte, à l’unité, au dixième, au centième' },
      sheet: {
        title: 'Choisir entre valeur exacte et valeur approchée',
        summary:
          'On lit ce que la question demande. « Valeur exacte » : on garde $\\sqrt{a}$. « Au dixième près » : un chiffre après la virgule ; « au centième près » : deux chiffres. On arrondit au plus proche, et seulement à la fin du calcul.',
        rule: '\\sqrt{20} \\approx 4{,}472 \\quad \\Rightarrow \\quad {{4}} \\quad {{4{,}5}} \\quad {{4{,}47}}',
        hook: 'Je regarde le chiffre suivant : à partir de 5, j’arrondis au-dessus',
        example: '\\sqrt{40} \\approx 6{,}324\\,6 \\approx 6{,}32',
        trap: 'Couper les chiffres sans regarder le suivant : $4{,}47$ au dixième, c’est $4{,}5$ et non $4{,}4$',
        exam: 'J’écris le signe $\\approx$ et l’unité ; le signe $=$ est réservé à la valeur exacte',
        chip: '\\sqrt{20} \\approx {{4{,}5}}',
      },
      mistake: {
        title: 'Coupé, pas arrondi',
        subtitle: '$\\sqrt{20} \\approx 4{,}472$',
        wrongText: 'Pour arrondir $4{,}472$ au dixième, on efface les chiffres après le $4$ et on répond $4{,}4$.',
        why: 'Le chiffre suivant est $7$ : $4{,}47$ est plus près de $4{,}5$ que de $4{,}4$.',
        rightText: 'Au dixième près, $\\sqrt{20}$ vaut environ $4{,}5$.',
      },
      example: {
        title: 'Au centimètre près',
        subtitle: 'une longueur en mètres',
        formula: '\\sqrt{40} \\approx 6{,}32',
        text: 'Un centimètre est un centième de mètre : on garde deux chiffres après la virgule. $6{,}324\\,6$ m, soit environ $6{,}32$ m.',
      },
      quiz: [
        {
          q: 'La calculatrice affiche $7{,}681$. Au dixième près, on écrit :',
          options: ['$7{,}7$', '$7{,}6$', '$7{,}68$'],
          why: 'Le chiffre suivant est $8$ : on arrondit au-dessus.',
        },
        {
          q: 'On demande la valeur exacte de la diagonale. On répond :',
          options: ['$\\sqrt{18}$ cm', '$4{,}2$ cm', '$4{,}24$ cm'],
          why: 'Seule l’écriture avec le symbole est exacte ; les deux autres sont approchées.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'le carré, la racine, la précision',
    text: 'Je calcule le carré de la longueur, j’écris sa racine carrée — la valeur exacte —, puis j’arrondis à la précision que la question demande.',
    note: 'Le signe $\\approx$ annonce une valeur approchée.',
  },
  revision: {
    examples: [
      {
        tag: 'Le côté d’un carré',
        lines: [
          'Un carré a pour aire $75$ m².',
          'Son côté mesure $\\sqrt{75}$ m : c’est la valeur exacte.',
          '$\\sqrt{75} \\approx 8{,}66$ : environ $8{,}7$ m au dixième près.',
        ],
      },
      {
        tag: 'Avec Pythagore',
        lines: [
          'Triangle rectangle, côtés de l’angle droit $6$ cm et $3$ cm.',
          '$x^{2} = 6^{2} + 3^{2} = 45$',
          '$x = \\sqrt{45}$ cm, soit environ $6{,}7$ cm.',
        ],
      },
      {
        tag: 'La précision',
        lines: ['$\\sqrt{45} \\approx 6{,}708$', 'À l’unité : $7$. Au dixième : $6{,}7$. Au centième : $6{,}71$.'],
      },
    ],
    exercises: [
      {
        title: 'Encadrer',
        level: 1,
        ask: 'Encadre $\\sqrt{60}$ entre deux entiers qui se suivent.',
        solution: ['$7^{2} = 49$ et $8^{2} = 64$.', '$7 < \\sqrt{60} < 8$'],
      },
      {
        title: 'Le côté d’un carré',
        level: 2,
        ask: 'Un carré a pour aire $21$ cm². Donne la valeur exacte de son côté, puis sa valeur approchée au dixième près ($\\sqrt{21} \\approx 4{,}583$).',
        solution: ['Valeur exacte : $\\sqrt{21}$ cm.', 'Environ $4{,}6$ cm.'],
      },
      {
        title: 'Une hypoténuse',
        level: 3,
        ask: 'Un triangle rectangle a des côtés de l’angle droit de $7$ cm et $2$ cm. Calcule la valeur exacte de son hypoténuse.',
        solution: ['$x^{2} = 7^{2} + 2^{2} = 53$', '$x = \\sqrt{53}$ cm'],
      },
      {
        title: 'Un côté de l’angle droit',
        level: 3,
        ask: 'L’hypoténuse d’un triangle rectangle mesure $9$ cm et un autre côté $5$ cm. Calcule la valeur exacte du troisième côté.',
        solution: ['$x^{2} = 9^{2} - 5^{2} = 56$', '$x = \\sqrt{56}$ cm'],
      },
      {
        title: 'Arrondir',
        level: 4,
        ask: 'La calculatrice affiche $\\sqrt{53} \\approx 7{,}280$. Donne la valeur approchée à l’unité près, puis au centième près.',
        solution: ['À l’unité près : $7$.', 'Au centième près : $7{,}28$.'],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: 'Une échelle est posée contre un mur. Son pied est à $1$ m du mur et son sommet à $4$ m du sol. Quelle est sa longueur, au centimètre près ($\\sqrt{17} \\approx 4{,}123$) ?',
        solution: [
          'Le mur et le sol forment un angle droit : $x^{2} = 1^{2} + 4^{2} = 17$.',
          '$x = \\sqrt{17}$ m.',
          'Au centimètre près : environ $4{,}12$ m.',
        ],
      },
    ],
    brevet:
      'on te donne une figure avec un triangle rectangle et on te demande une longueur « au dixième près » ou « au millimètre près » : écris l’égalité de Pythagore, la valeur exacte, puis la valeur approchée avec son unité.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // « Le stand du club sciences » since 2026-12-08 (kit2d; its story: world/story.js); « Le monde réglable »
    // (world/places.js) stays at `?monde=reglable`, the climb at `?monde=zoom`
    world: 'science-stand',
    keep: { reglable: 'tunable-world', zoom: 'grand-zoom' },
    worldName: 'Le stand du club sciences',
    emoji: '📐',
    minutes: 60,
    description:
      'Donner la valeur exacte puis une valeur approchée du côté d’un carré d’aire connue ; calculer une longueur avec le théorème de Pythagore et la racine carrée ; choisir entre valeur exacte et valeur approchée et arrondir à la précision demandée.',
    exclude: ['Les calculs avec des racines carrées (produit, simplification)', 'La réciproque de Pythagore'],
    modules: {
      warm: { desc: 'Quatre questions éclair : un carré, une racine qui tombe juste.' },
      cote: {
        slug: 'le-carre',
        title: 'Le panneau carré',
        desc: 'Une aire, un côté : deux carrés encadrent le panneau, puis la règle zoome sur sa racine.',
        action: 'J’encadre le côté',
      },
      pythagore: {
        slug: 'le-cable',
        title: 'Le hauban',
        desc: 'Deux carrés à additionner, puis la racine : la longueur du câble qui tient le mât.',
        action: 'Je calcule le hauban',
        minutes: 15,
      },
      precision: {
        slug: 'la-commande',
        title: 'La commande',
        desc: 'Exacte, à l’unité, au centimètre : la longueur que la question demande.',
        action: 'Je choisis la précision',
      },
      fiche: { desc: 'Les trois méthodes, les pièges, les mots.' },
      problem: { desc: 'L’écran d’un téléphone, comme au brevet : trois questions qui s’enchaînent.' },
    },
    practice: {
      nodes: [
        {
          key: 'cote',
          levels: [
            [1, 'carre'],
            [1.15, 'carre', 'encadrer'],
          ],
          names: ['Course : les carrés parfaits', 'Course : entre deux entiers'],
          edge: 'Encadrer',
        },
        { key: 'pythagore', levels: [[1.1, 'hypo']], names: ['Course : le carré du câble'], edge: 'Pythagore' },
        { key: 'precision', levels: [[1.15, 'arrondir']], names: ['Course : arrondir'], edge: 'Arrondir' },
      ],
      summary: {
        levels: [
          [1.15, ['encadrer', { key: 'cote' }], ['hypo', { key: 'pythagore' }], ['arrondir', { key: 'precision' }]],
          [1.3, ['carre', { key: 'cote' }], ['hypo', { key: 'pythagore' }], ['arrondir', { key: 'precision' }]],
        ],
        names: ['Course : toute la montée', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le sommet',
      },
      notes: {
        cote: 'Le côté d’un carré d’aire $a$ mesure $\\sqrt{a}$ ; on l’encadre, puis on l’approche.',
        pythagore: 'Pythagore donne le carré de la longueur ; la racine carrée donne la longueur.',
        precision:
          'Valeur exacte : avec le symbole racine. Valeur approchée : arrondie au plus proche, avec $\\approx$.',
      },
    },
  },
};
