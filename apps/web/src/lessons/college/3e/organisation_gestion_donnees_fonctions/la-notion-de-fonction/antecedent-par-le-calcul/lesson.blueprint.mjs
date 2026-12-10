/**
 * THE BLUEPRINT of lesson `antecedent-par-le-calcul` (3e, unit « La notion de fonction », lesson 3 of 4) — compiled by
 * `npm run lesson:build -- antecedent-par-le-calcul` (knowledge sheets, revision page, bank, glue). Written by hand
 * beside it: `world/yard.js` (the game, in « La galerie des nombres ») and `world/waves.js`. Own numbers, own wording.
 * P1 the antecedent by an affine function = a first-degree equation (🗝 remonter); P2 the antecedents of 0 by a product
 * (🗝 produit); P3 a reading on a graph checked by calculation (🗝 verifier).
 */
const E = ' €';

export default {
  id: 'antecedent-par-le-calcul',
  concept: {
    title: 'Remonter la machine',
    subtitle: 'de l’image à l’antécédent',
    text: 'Chercher un antécédent de $b$ par une fonction $f$, c’est résoudre l’équation $f(x) = b$ : on remonte la machine en défaisant ses étapes, la dernière d’abord, puis on vérifie en calculant l’image.',
  },
  recall: {
    title: 'Image, antécédent, équation',
    subtitle: 'ce que tu sais déjà',
    formula: 'g(7) = 31',
    text: 'Dans $g(7) = 31$, le nombre $31$ est l’image de $7$ par $g$, et $7$ est un antécédent de $31$ par $g$.',
    rule: {
      tag: 'Ce que tu sais déjà',
      lines: [
        'Résoudre une équation, c’est trouver le nombre qui la rend vraie.',
        'Un produit est nul quand l’un de ses facteurs est nul.',
      ],
    },
    example: '$3x - 5 = 16$ donne $3x = 21$, puis $x = 7$.',
    task: { ask: 'Résous $2x + 9 = 25$.', solution: ['$2x = 16$', '$x = 8$'] },
  },
  keys: [
    {
      id: 'remonter',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'Pour une fonction affine',
      card: { title: 'Remonter la machine', subtitle: 'la dernière étape d’abord' },
      sheet: {
        title: 'Trouver un antécédent en résolvant une équation',
        summary:
          'Chercher l’antécédent de $b$ par $f : x \\mapsto ax + c$, c’est résoudre l’équation $ax + c = b$. On défait les étapes de la machine en commençant par la dernière : on enlève ce qui a été ajouté, puis on divise par ce qui a multiplié.',
        rule: 'f(x) = b \\iff ax + c = b \\quad \\Rightarrow \\quad x = {{\\dfrac{b - c}{a}}}',
        hook: 'Je défais d’abord la dernière opération',
        example: '6x - 4 = 32 \\iff 6x = 36 \\iff x = 6',
        trap: 'Diviser d’abord : $31 \\div 4 - 3$ ne redonne pas $31$ quand on le remet dans $x \\mapsto 4x + 3$',
        exam: 'J’écris l’équation $f(x) = b$, je la résous ligne par ligne, puis je vérifie en calculant l’image',
        chip: '4x + 3 = 31 \\Rightarrow x = {{7}}',
      },
      mistake: {
        title: 'Défait dans le désordre',
        subtitle: 'un ticket de $31$ €',
        wrongText:
          'Pour trouver l’antécédent de $31$ par $g : x \\mapsto 4x + 3$, on divise d’abord par $4$, puis on enlève $3$ : $31 \\div 4 - 3 = 4{,}75$.',
        why: '$g(4{,}75) = 4 \\times 4{,}75 + 3 = 22$, pas $31$. La machine ajoute $3$ en dernier : c’est ce $+\\,3$ qu’on défait d’abord.',
        rightText: '$4x + 3 = 31$, donc $4x = 28$ et $x = 7$ : l’antécédent de $31$ est $7$.',
      },
      example: {
        title: 'Le mur d’escalade',
        subtitle: '$6$ € l’heure, $5$ € les chaussons',
        formula: '6x + 5 = 20 \\iff x = 2{,}5',
        text: `$20$${E} payés : on enlève les $5$${E} des chaussons, il reste $15$${E}, soit $15 \\div 6 = 2{,}5$ heures.`,
      },
      quiz: [
        {
          q: 'L’antécédent de $37$ par $f : x \\mapsto 5x + 2$ est :',
          options: ['$7$', '$187$', '$\\dfrac{39}{5}$'],
          why: '$5x + 2 = 37$ donne $5x = 35$, puis $x = 7$.',
        },
        {
          q: 'Pour trouver l’antécédent de $b$ par $x \\mapsto 2x - 9$, on commence par :',
          options: ['ajouter $9$ à $b$', 'diviser $b$ par $2$', 'enlever $9$ à $b$'],
          why: 'La machine soustrait $9$ en dernier : on défait d’abord cette étape, en ajoutant $9$.',
        },
      ],
    },
    {
      id: 'produit',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Pour un produit',
      card: { title: 'Un facteur à zéro', subtitle: 'les antécédents de $0$' },
      sheet: {
        title: 'Trouver les antécédents de $0$ par un produit',
        summary:
          'Chercher les antécédents de $0$ par $h : x \\mapsto (x - 3)(2x + 8)$, c’est résoudre $h(x) = 0$. Un produit est nul quand l’un de ses facteurs est nul : $x - 3 = 0$ ou $2x + 8 = 0$. Chaque facteur donne un antécédent.',
        rule: '(x - 3)(2x + 8) = 0 \\iff x - 3 = 0 \\text{ ou } 2x + 8 = 0 \\quad \\Rightarrow \\quad x = {{3}} \\text{ ou } x = {{-4}}',
        hook: 'Un facteur nul arrête toute la machine',
        example: '(x + 1)(3x - 12) = 0 \\iff x = -1 \\text{ ou } x = 4',
        trap: 'Lire les nombres dans les parenthèses : $2x + 8 = 0$ donne $-4$, pas $8$',
        exam: 'J’écris « un produit est nul si et seulement si l’un de ses facteurs est nul », puis les deux petites équations',
        chip: 'h(x) = 0 \\iff x = {{3}} \\text{ ou } x = {{-4}}',
      },
      mistake: {
        title: 'Les nombres recopiés',
        subtitle: '$h(x) = (x - 3)(2x + 8)$',
        wrongText:
          'Les antécédents de $0$ par $h : x \\mapsto (x - 3)(2x + 8)$ seraient $3$ et $8$ : on recopie les nombres des parenthèses.',
        why: '$h(8) = 5 \\times 24 = 120$ : en $8$, aucun facteur ne vaut $0$. Le second facteur vaut $0$ quand $2x = -8$.',
        rightText: 'Les antécédents de $0$ par $h$ sont $3$ et $-4$.',
      },
      example: {
        title: 'Deux arrêts',
        subtitle: '$(x + 1)(3x - 12)$',
        formula: 'x + 1 = 0 \\text{ ou } 3x - 12 = 0',
        text: '$x + 1 = 0$ donne $x = -1$ ; $3x - 12 = 0$ donne $x = 4$. Le nombre $0$ a deux antécédents : $-1$ et $4$.',
      },
      quiz: [
        {
          q: 'Les antécédents de $0$ par $x \\mapsto (x + 7)(x - 2)$ sont :',
          options: ['$-7$ et $2$', '$7$ et $-2$', '$-14$ seulement'],
          why: '$x + 7 = 0$ donne $-7$ ; $x - 2 = 0$ donne $2$.',
        },
        {
          q: '$(5x - 15)(x + 9) = 0$ quand :',
          options: ['$x = 3$ ou $x = -9$', '$x = 15$ ou $x = 9$', '$x = 5$ ou $x = 1$'],
          why: '$5x - 15 = 0$ donne $x = 3$ ; $x + 9 = 0$ donne $x = -9$.',
        },
      ],
    },
    {
      id: 'verifier',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Après une lecture',
      card: { title: 'Lu, puis calculé', subtitle: 'une lecture vérifiée' },
      sheet: {
        title: 'Vérifier par le calcul un antécédent lu sur un graphique',
        summary:
          'Sur un graphique, on lit un antécédent avec la précision du dessin. Pour savoir si la lecture est exacte, on calcule l’image du nombre lu : si elle vaut la valeur visée, la lecture est exacte ; sinon ce n’est qu’une valeur approchée, et on résout l’équation pour trouver l’antécédent exact.',
        rule: 'f(\\text{nombre lu}) = b \\quad \\Rightarrow \\quad \\text{lecture } {{\\text{exacte}}}',
        hook: 'Je redonne le nombre lu à la machine',
        example: 'f(3{,}5) = 19{,}5 \\neq 20 \\quad \\Rightarrow \\quad \\text{valeur approchée}',
        trap: 'Recopier la lecture comme si elle était exacte, sans calculer l’image du nombre lu',
        exam: 'J’écris « par le calcul », l’image du nombre lu, je la compare à la valeur visée et je conclus par une phrase',
        chip: 'f(6) = {{19}} \\Rightarrow \\text{exact}',
      },
      mistake: {
        title: 'Une lecture crue sur parole',
        subtitle: '$f(x) = 5x + 2$, on lit $3{,}5$',
        wrongText:
          'Sur la courbe de $f : x \\mapsto 5x + 2$, on lit qu’un antécédent de $20$ est $3{,}5$ : c’est donc l’antécédent de $20$.',
        why: '$f(3{,}5) = 5 \\times 3{,}5 + 2 = 19{,}5$, pas $20$ : la lecture n’est qu’approchée.',
        rightText: '$5x + 2 = 20$ donne $5x = 18$, soit $x = 3{,}6$ : l’antécédent exact est $3{,}6$.',
      },
      example: {
        title: 'Une lecture exacte',
        subtitle: '$f(x) = 2x + 7$, on lit $6$',
        formula: 'f(6) = 2 \\times 6 + 7 = 19',
        text: 'On cherchait un antécédent de $19$ : $f(6) = 19$, la lecture est exacte.',
      },
      quiz: [
        {
          q: 'Sur un graphique, on lit qu’un antécédent de $23$ par $f : x \\mapsto 3x + 5$ est $6$. Alors :',
          options: ['la lecture est exacte', 'la lecture est approchée', 'on ne peut pas savoir sans le graphique'],
          why: '$f(6) = 3 \\times 6 + 5 = 23$.',
        },
        {
          q: 'On lit qu’un antécédent de $30$ par $f : x \\mapsto 4x + 1$ est environ $7$. L’antécédent exact est :',
          options: ['$7{,}25$', '$7$', '$29$'],
          why: '$f(7) = 29$ : la lecture est approchée. $4x + 1 = 30$ donne $4x = 29$, puis $x = 7{,}25$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'résoudre, puis vérifier',
    text: 'Pour trouver un antécédent par le calcul, j’écris l’équation $f(x) = b$ et je la résous ; pour un produit et $b = 0$, chaque facteur nul donne un antécédent ; une lecture sur un graphique se vérifie en calculant l’image du nombre lu.',
    note: 'On défait d’abord la dernière étape de la machine.',
  },
  revision: {
    examples: [
      {
        tag: 'Une fonction affine',
        lines: [
          '$f : x \\mapsto 5x - 4$. On cherche l’antécédent de $26$.',
          '$5x - 4 = 26$, donc $5x = 30$, donc $x = 6$.',
          'Vérification : $f(6) = 5 \\times 6 - 4 = 26$.',
        ],
      },
      {
        tag: 'Les antécédents de $0$',
        lines: [
          '$h(x) = (x - 2)(3x + 12)$',
          '$h(x) = 0$ quand $x - 2 = 0$ ou $3x + 12 = 0$.',
          'Les antécédents de $0$ par $h$ sont $2$ et $-4$.',
        ],
      },
      {
        tag: 'Une lecture vérifiée',
        lines: [
          `À la salle de jeux, $x$ parties coûtent $f(x) = 4x + 2$ euros. Sur le graphique, on lit qu’avec $18$${E} on joue environ $4$ parties.`,
          'Par le calcul : $f(4) = 4 \\times 4 + 2 = 18$. La lecture est exacte.',
          `Avec $20$${E} : $f(4) = 18$, ce n’est pas $20$ ; $4x + 2 = 20$ donne $x = 4{,}5$, qui n’est pas un nombre entier de parties : on joue $4$ parties.`,
        ],
      },
    ],
    exercises: [
      {
        title: 'Une seule étape',
        level: 1,
        ask: 'Trouve l’antécédent de $42$ par $f : x \\mapsto 6x$.',
        solution: ['$6x = 42$', '$x = 7$'],
      },
      {
        title: 'Une fonction affine',
        level: 2,
        ask: 'Trouve l’antécédent de $11$ par $f : x \\mapsto 3x - 7$.',
        solution: ['$3x - 7 = 11$', '$3x = 18$', '$x = 6$'],
      },
      {
        title: 'Un antécédent décimal',
        level: 3,
        ask: 'Trouve l’antécédent de $9$ par $g : x \\mapsto 2x + 4$.',
        solution: ['$2x + 4 = 9$', '$2x = 5$', '$x = 2{,}5$'],
      },
      {
        title: 'Les antécédents de $0$',
        level: 3,
        ask: 'Trouve les antécédents de $0$ par $h : x \\mapsto (x + 5)(2x - 6)$.',
        solution: ['$x + 5 = 0$ ou $2x - 6 = 0$', '$x = -5$ ou $x = 3$'],
      },
      {
        title: 'Vérifier une lecture',
        level: 4,
        ask: 'Sur la courbe de $f : x \\mapsto 3x + 8$, on lit qu’un antécédent de $20$ est environ $4$. Vérifie par le calcul.',
        solution: ['$f(4) = 3 \\times 4 + 8 = 20$', 'La lecture est exacte : $4$ est l’antécédent de $20$.'],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: `Mathis loue une trottinette : $1$${E} pour la débloquer, puis $0{,}25$${E} la minute. Il a payé $8{,}50$${E}. Combien de minutes a-t-il roulé ?`,
        solution: [
          'Pour $x$ minutes, il paie $f(x) = 0{,}25x + 1$ euros.',
          '$0{,}25x + 1 = 8{,}5$, donc $0{,}25x = 7{,}5$.',
          '$x = 7{,}5 \\div 0{,}25 = 30$ : il a roulé $30$ minutes.',
        ],
      },
    ],
    brevet:
      'on te donne une fonction et on te demande « l’antécédent de … » ou « pour quelle valeur de $x$ … » : écris l’équation $f(x) = …$, résous-la ligne par ligne, et vérifie. Quand on te dit qu’on a lu une valeur sur le graphique, calcule l’image du nombre lu pour conclure.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // « Une semaine à la neige » since 2026-12-09 (kit2d, gameworld/snowWeek/); the road stays at `?monde=reglable`, the gallery at `?monde=galerie`
    world: 'snow-week',
    keep: { reglable: 'tunable-world', galerie: 'number-gallery' },
    worldName: 'Une semaine à la neige',
    emoji: '🎿',
    minutes: 60,
    description:
      'Trouver l’antécédent d’un nombre par une fonction affine en résolvant une équation du premier degré ; trouver les antécédents de 0 par une fonction donnée sous forme de produit ; vérifier par le calcul un antécédent lu sur un graphique.',
    exclude: [
      'Les antécédents par une fonction qui n’est ni affine ni donnée sous forme de produit',
      'La lecture des antécédents sur une courbe (leçon précédente)',
    ],
    modules: {
      warm: { desc: 'Quatre questions éclair : une équation, un produit nul, un antécédent.' },
      remonter: {
        slug: 'le-ticket-a-l-envers',
        title: 'La location de skis',
        desc: 'Un ticket de location sans le nombre de jours : on le fait passer à l’envers dans la caisse.',
        action: 'Je remonte le ticket',
      },
      produit: {
        slug: 'les-deux-arrets',
        title: 'La catapulte à neige',
        desc: 'Une hauteur écrite comme un produit : les endroits où la boule touche la neige.',
        action: 'Je place le seau',
        minutes: 15,
      },
      verifier: {
        slug: 'verifier-une-lecture',
        title: 'La nuit au chalet',
        desc: 'Une hauteur de neige lue sur la courbe, puis calculée : exacte ou approchée ?',
        action: 'Je vérifie la lecture',
      },
      fiche: { desc: 'Les trois méthodes, les pièges, les mots.' },
      problem: { desc: 'Le ticket de maman, comme au brevet : trois questions qui s’enchaînent.' },
    },
    practice: {
      nodes: [
        {
          key: 'remonter',
          levels: [
            [1, 'defaire'],
            [1.15, 'defaire', 'affine'],
          ],
          names: ['Course : une étape à défaire', 'Course : la machine à remonter'],
          edge: 'Remonter',
        },
        { key: 'produit', levels: [[1.1, 'zeros']], names: ['Course : les deux arrêts'], edge: 'Produit nul' },
        { key: 'verifier', levels: [[1.15, 'verif']], names: ['Course : exact ou approché'], edge: 'Vérifier' },
      ],
      summary: {
        levels: [
          [1.15, ['affine', { key: 'remonter' }], ['zeros', { key: 'produit' }], ['verif', { key: 'verifier' }]],
          [1.3, ['defaire', { key: 'remonter' }], ['zeros', { key: 'produit' }], ['verif', { key: 'verifier' }]],
        ],
        names: ['Course : toute la galerie', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La sortie',
      },
      notes: {
        remonter: 'Chercher un antécédent, c’est résoudre $f(x) = b$ : on défait la dernière étape d’abord.',
        produit: 'Un produit est nul quand l’un de ses facteurs est nul : chaque facteur donne un antécédent de $0$.',
        verifier: 'On calcule l’image du nombre lu : elle dit si la lecture est exacte ou approchée.',
      },
    },
  },
};
