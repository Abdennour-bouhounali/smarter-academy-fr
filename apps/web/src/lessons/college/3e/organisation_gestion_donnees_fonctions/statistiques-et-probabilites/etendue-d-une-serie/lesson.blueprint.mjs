/**
 * THE SPEC of lesson `etendue-d-une-serie` — its rules written ONCE. `npm run lesson:build -- etendue-d-une-serie`
 * compiles it into the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE
 * of the flat lesson (`flat` part → index, routes, pack, config, world/index.js, world/evidence.js,
 * world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`, `world/places.js` (the
 * road: the basket stand of the school fair — a team's scores are columns of balls), `world/waves.js` (the quick
 * questions). Own numbers; no money context.
 * The keys follow the STORY: 🗝 etendue (P1), 🗝 centre (P2: the mean and the median), 🗝 comparer (P3).
 */
export default {
  id: 'etendue-d-une-serie',
  concept: {
    title: 'Résumer une série',
    subtitle: 'trois nombres pour la décrire',
    text: 'Les scores d’une équipe, les notes d’une classe, des temps de trajet : une série de valeurs se résume par quelques nombres. La moyenne et la médiane disent où se situent les valeurs. L’étendue dit si elles sont resserrées ou dispersées.',
  },
  recall: {
    title: 'La moyenne d’une série',
    subtitle: 'un partage égal',
    formula: '\\dfrac{8 + 10 + 12}{3} = 10',
    text: 'La moyenne d’une série est la somme de ses valeurs divisée par le nombre de valeurs. C’est la valeur que chacun aurait si l’on partageait tout également.',
    rule: {
      tag: 'Calculer',
      lines: ['On additionne toutes les valeurs.', 'On divise par l’effectif total : le nombre de valeurs.'],
    },
    example: 'Trois notes : $8$, $10$ et $12$. Leur somme est $30$. La moyenne est $30 \\div 3 = 10$.',
    task: {
      ask: 'Calcule la moyenne de $4$, $9$, $6$ et $5$.',
      solution: ['$4 + 9 + 6 + 5 = 24$.', '$24 \\div 4 = 6$.'],
    },
  },
  keys: [
    {
      id: 'etendue',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'L’étendue', subtitle: 'la plus grande valeur moins la plus petite' },
      sheet: {
        title: 'L’étendue d’une série',
        summary:
          'L’étendue d’une série est la différence entre sa plus grande valeur et sa plus petite valeur. Elle mesure la dispersion : plus l’étendue est petite, plus les valeurs sont resserrées. Dans un tableau ou un diagramme, on la lit sur les valeurs, jamais sur les effectifs.',
        rule: '\\text{étendue} = {{\\text{plus grande valeur}}} - {{\\text{plus petite valeur}}}',
        hook: 'Du plus petit au plus grand : la longueur de la série',
        example: '4 \\quad 5 \\quad 6 \\quad 9 \\quad 11 \\qquad 11 - 4 = 7',
        trap: 'Donner la plus grande valeur comme étendue : il faut encore lui retirer la plus petite',
        exam: 'J’écris la plus grande valeur, la plus petite, puis leur différence : « l’étendue est $11 - 4 = 7$ »',
        chip: '{{\\max}} - {{\\min}}',
      },
      mistake: {
        title: 'L’effectif pris pour la valeur',
        subtitle: 'un tableau : valeurs $2$, $3$, $5$, $9$ et effectifs $3$, $6$, $4$, $1$',
        wrongText: 'L’étendue est $6 - 1 = 5$.',
        why: '$6$ et $1$ sont des effectifs : ils disent combien de fois chaque valeur apparaît. L’étendue se calcule avec les valeurs.',
        rightText: 'L’étendue est $9 - 2 = 7$.',
      },
      example: {
        title: 'Les scores d’une équipe',
        subtitle: 'cinq joueurs, douze lancers chacun',
        formula: '5 \\quad 9 \\quad 4 \\quad 11 \\quad 6 \\qquad 11 - 4 = 7',
        text: 'Le plus petit score est $4$, le plus grand est $11$. Un ruban tendu de l’un à l’autre mesure $11 - 4 = 7$ paniers : c’est l’étendue de la série.',
      },
      quiz: [
        {
          q: 'L’étendue de la série $3$ ; $8$ ; $5$ ; $12$ ; $7$ est…',
          options: ['$9$', '$12$', '$4$'],
          why: '$12 - 3 = 9$.',
        },
        {
          q: 'Une série a pour plus petite valeur $6$ et pour étendue $10$. Sa plus grande valeur est…',
          options: ['$16$', '$4$', '$10$'],
          why: '$6 + 10 = 16$.',
        },
      ],
    },
    {
      id: 'centre',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Moyenne et médiane', subtitle: 'un partage égal, une valeur du milieu' },
      sheet: {
        title: 'La moyenne et la médiane',
        summary:
          'La moyenne est la somme des valeurs divisée par leur nombre : la part de chacun dans un partage égal. La médiane partage la série, rangée dans l’ordre croissant, en deux moitiés : autant de valeurs avant qu’après. Si l’effectif est impair, c’est la valeur du milieu. S’il est pair, on prend le nombre à égale distance des deux valeurs du milieu.',
        rule: '\\text{moyenne} = \\dfrac{ {{\\text{somme des valeurs}}} }{ {{\\text{effectif total}}} }',
        hook: 'La moyenne partage, la médiane coupe en deux',
        example: '4 \\quad 5 \\quad {{6}} \\quad 9 \\quad 11 \\qquad \\text{médiane } 6 \\qquad \\text{moyenne } 7',
        trap: 'Chercher la médiane sans ranger la série : la valeur écrite au milieu n’est pas la médiane',
        exam: 'Pour la médiane, je recopie la série dans l’ordre croissant, puis je montre la valeur du milieu',
        chip: '\\dfrac{ {{\\text{somme}}} }{ {{\\text{effectif}}} } \\qquad {{\\text{milieu}}}',
      },
      mistake: {
        title: 'La série n’est pas rangée',
        subtitle: 'la médiane de $5$ ; $9$ ; $4$ ; $11$ ; $6$',
        wrongText: 'La valeur du milieu est $4$ : la médiane est $4$.',
        why: '$4$ est au milieu de la liste telle qu’elle est écrite, pas au milieu des valeurs. Il faut d’abord ranger la série.',
        rightText: 'Rangée : $4$ ; $5$ ; $6$ ; $9$ ; $11$. La médiane est $6$.',
      },
      example: {
        title: 'La même équipe, deux résumés',
        subtitle: 'les scores $5$ ; $9$ ; $4$ ; $11$ ; $6$',
        formula: '\\dfrac{5 + 9 + 4 + 11 + 6}{5} = 7 \\qquad 4 \\quad 5 \\quad 6 \\quad 9 \\quad 11',
        text: 'Si l’on partage les $35$ balles également, chaque joueur en a $7$ : c’est la moyenne. Rangés dans l’ordre, les scores ont pour valeur du milieu $6$ : c’est la médiane. Deux joueurs ont moins, deux ont plus.',
        note: 'La moyenne et la médiane ne sont pas toujours égales.',
      },
      quiz: [
        {
          q: 'La médiane de la série $7$ ; $2$ ; $9$ ; $4$ ; $5$ est…',
          options: ['$5$', '$9$', '$5{,}4$'],
          why: 'Rangée : $2$ ; $4$ ; $5$ ; $7$ ; $9$. La valeur du milieu est $5$.',
        },
        {
          q: 'La médiane de la série $3$ ; $4$ ; $8$ ; $10$ est…',
          options: ['$6$', '$4$', '$8$'],
          why: 'Les deux valeurs du milieu sont $4$ et $8$ : le nombre à égale distance est $6$.',
        },
      ],
    },
    {
      id: 'comparer',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Comparer deux séries', subtitle: 'la position, puis la dispersion' },
      sheet: {
        title: 'Comparer deux séries',
        summary:
          'Pour comparer deux séries, on compare d’abord un indicateur de position, la moyenne ou la médiane, puis l’étendue. Deux séries de même moyenne peuvent être très différentes : celle dont l’étendue est la plus petite a les valeurs les plus resserrées, elle est la plus régulière.',
        rule: '\\text{même moyenne} \\quad \\text{et} \\quad {{\\text{étendue plus petite}}} \\quad \\Rightarrow \\quad \\text{plus régulière}',
        hook: 'La moyenne ne dit pas tout : regarde aussi l’étendue',
        example:
          '6 \\quad 7 \\quad 7 \\quad 7 \\quad 8 \\quad (7 \\text{ et } 2) \\qquad 2 \\quad 3 \\quad 7 \\quad 11 \\quad 12 \\quad (7 \\text{ et } 10)',
        trap: 'Conclure que deux séries sont pareilles parce qu’elles ont la même moyenne',
        exam: 'Je cite deux nombres pour chaque série, un indicateur de position et l’étendue, puis je conclus par une phrase',
        chip: '\\text{position} \\quad\\text{puis}\\quad {{\\text{étendue}}}',
      },
      mistake: {
        title: 'La moyenne seule',
        subtitle: 'deux équipes ont la même moyenne, $7$ paniers',
        wrongText: 'Les deux équipes ont le même niveau : elles se valent.',
        why: 'Dans l’une, les scores vont de $6$ à $8$ ; dans l’autre, de $2$ à $12$. La moyenne ne montre pas cette différence : l’étendue la montre.',
        rightText: 'Même moyenne, mais des étendues de $2$ et de $10$ : la première équipe est bien plus régulière.',
      },
      example: {
        title: 'Deux équipes, la même moyenne',
        subtitle: 'les Rouges et les Bleus',
        formula: '8 - 6 = 2 \\qquad 12 - 2 = 10',
        text: 'Les Rouges ont marqué $6$ ; $7$ ; $8$ ; $7$ ; $7$ et les Bleus $2$ ; $12$ ; $7$ ; $11$ ; $3$. Les deux moyennes valent $7$. L’étendue des Rouges est $2$, celle des Bleus est $10$ : les Rouges sont les plus réguliers.',
      },
      quiz: [
        {
          q: 'Deux séries ont la même moyenne. La plus régulière est celle qui a…',
          options: ['la plus petite étendue', 'la plus grande étendue', 'la plus grande valeur'],
          why: 'Une petite étendue : des valeurs resserrées.',
        },
        {
          q: 'Série A : moyenne $10$, étendue $3$. Série B : moyenne $10$, étendue $9$. Alors…',
          options: [
            'les valeurs de B sont plus dispersées',
            'les deux séries sont identiques',
            'les valeurs de A sont plus dispersées',
          ],
          why: 'L’étendue de B est la plus grande.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'trois nombres',
    text: 'Je calcule l’étendue en retirant la plus petite valeur à la plus grande, la moyenne en partageant la somme, la médiane en rangeant la série et en prenant le milieu. Pour comparer deux séries, je regarde la position, puis l’étendue.',
    note: 'La moyenne et la médiane disent où sont les valeurs ; l’étendue dit si elles sont resserrées.',
  },
  revision: {
    examples: [
      {
        tag: 'L’étendue',
        lines: [
          'Les scores d’une équipe : $5$ ; $9$ ; $4$ ; $11$ ; $6$.',
          'La plus grande valeur est $11$, la plus petite est $4$.',
          'L’étendue est $11 - 4 = 7$.',
        ],
      },
      {
        tag: 'La moyenne et la médiane',
        lines: [
          'Moyenne : $\\dfrac{5 + 9 + 4 + 11 + 6}{5} = \\dfrac{35}{5} = 7$.',
          'Série rangée : $4$ ; $5$ ; $6$ ; $9$ ; $11$.',
          'Effectif impair : la médiane est la valeur du milieu, $6$.',
        ],
      },
      {
        tag: 'Un effectif pair',
        lines: [
          'Série rangée : $3$ ; $4$ ; $5$ ; $7$ ; $8$ ; $9$.',
          'Les deux valeurs du milieu sont $5$ et $7$.',
          'La médiane est $\\dfrac{5 + 7}{2} = 6$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Une étendue',
        level: 1,
        ask: 'Calcule l’étendue de la série $12$ ; $7$ ; $15$ ; $9$ ; $20$.',
        solution: ['Plus grande valeur : $20$. Plus petite valeur : $7$.', '$20 - 7 = 13$.'],
      },
      {
        title: 'Une moyenne',
        level: 1,
        ask: 'Calcule la moyenne de la série $6$ ; $10$ ; $7$ ; $13$.',
        solution: ['$6 + 10 + 7 + 13 = 36$.', '$36 \\div 4 = 9$.'],
      },
      {
        title: 'Une médiane',
        level: 2,
        ask: 'Détermine la médiane de la série $14$ ; $8$ ; $11$ ; $20$ ; $9$ ; $16$ ; $10$.',
        solution: [
          'Série rangée : $8$ ; $9$ ; $10$ ; $11$ ; $14$ ; $16$ ; $20$.',
          'Sept valeurs : la médiane est la quatrième, $11$.',
        ],
      },
      {
        title: 'Un effectif pair',
        level: 3,
        ask: 'Détermine la médiane de la série $5$ ; $12$ ; $7$ ; $9$ ; $15$ ; $6$.',
        solution: [
          'Série rangée : $5$ ; $6$ ; $7$ ; $9$ ; $12$ ; $15$.',
          'Les deux valeurs du milieu sont $7$ et $9$.',
          '$\\dfrac{7 + 9}{2} = 8$.',
        ],
      },
      {
        title: 'Dans un tableau',
        level: 4,
        ask: 'Dans une classe, $4$ élèves ont lu $1$ livre, $9$ élèves en ont lu $2$, $5$ élèves en ont lu $3$ et $2$ élèves en ont lu $6$. Quelle est l’étendue de cette série ? Quelle est sa moyenne ?',
        solution: [
          'Les valeurs vont de $1$ à $6$ : l’étendue est $6 - 1 = 5$.',
          'Somme : $4 \\times 1 + 9 \\times 2 + 5 \\times 3 + 2 \\times 6 = 49$. Effectif total : $20$.',
          'Moyenne : $49 \\div 20 = 2{,}45$ livres.',
        ],
      },
      {
        title: 'Deux séries',
        level: 5,
        ask: 'Deux coureurs ont noté leurs temps, en minutes, sur cinq séances. Lina : $24$ ; $25$ ; $26$ ; $25$ ; $25$. Tom : $20$ ; $30$ ; $22$ ; $29$ ; $24$. Compare ces deux séries.',
        solution: [
          'Les deux moyennes sont égales : $125 \\div 5 = 25$ minutes.',
          'Étendue de Lina : $26 - 24 = 2$. Étendue de Tom : $30 - 20 = 10$.',
          'En moyenne, ils courent aussi vite, mais Lina est bien plus régulière.',
        ],
      },
    ],
    brevet:
      'une comparaison de séries se rédige avec des nombres — pour chaque série un indicateur de position et l’étendue, chacun avec son calcul — puis une phrase de conclusion qui dit ce que ces nombres montrent.',
    next: 'La leçon suivante : « Lire et tracer un histogramme ».',
  },
  flat: {
    // « Le monde réglable »: ONE story for the chapter, « La fête du collège » (its road: world/places.js — the basket
    // stand: the range, the mean and the median, a duel of two teams). He WALKS from one stand to the next.
    world: 'tunable-world',
    worldName: 'La fête du collège',
    emoji: '🎪',
    minutes: 50,
    description:
      'Calculer l’étendue d’une série ; calculer sa moyenne et sa médiane et les interpréter ; comparer deux séries à l’aide d’un indicateur de position et de l’étendue.',
    exclude: ['Les histogrammes et les classes (leçon suivante)', 'Les probabilités (suite de l’unité)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : ranger des nombres, calculer une moyenne, lire un effectif.',
      },
      etendue: {
        slug: 'le-tir-au-panier',
        title: 'Le tir au panier',
        desc: 'Les scores d’une équipe sont des colonnes de balles : un ruban va de la plus petite à la plus grande.',
        action: 'Je mesure l’étendue',
        minutes: 10,
      },
      centre: {
        slug: 'le-partage-des-balles',
        title: 'Le partage des balles',
        desc: 'Mettre toutes les colonnes à la même hauteur, puis ranger les joueurs : la moyenne et la médiane.',
        action: 'Je partage, puis je range',
        minutes: 14,
      },
      comparer: {
        slug: 'le-duel-des-equipes',
        title: 'Le duel des équipes',
        desc: 'Deux équipes ont la même moyenne : laquelle est la plus régulière ?',
        action: 'Je compare deux équipes',
        minutes: 10,
      },
      fiche: { desc: 'Les trois indicateurs, un exemple pas à pas, les pièges, les mots.' },
      problem: {
        desc: 'Deux lignes de bus, comme au brevet : l’étendue, la moyenne, la médiane, puis la comparaison.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'etendue',
          levels: [
            [1, 'etendue'],
            [1.15, 'etendue', 'borne'],
          ],
          names: ['Course : l’étendue', 'Course : l’étendue et ses bornes'],
          edge: 'Mesurer',
        },
        {
          key: 'centre',
          levels: [
            [1.1, 'moyenne'],
            [1.15, 'mediane', 'moyenne'],
          ],
          names: ['Course : la moyenne', 'Course : la médiane'],
          edge: 'Partager',
        },
        { key: 'comparer', levels: [[1.15, 'regulier']], names: ['Course : la plus régulière'], edge: 'Comparer' },
      ],
      summary: {
        levels: [
          [1.15, ['etendue', { key: 'etendue' }], ['moyenne', { key: 'centre' }], ['regulier', { key: 'comparer' }]],
          [1.3, ['borne', { key: 'etendue' }], ['mediane', { key: 'centre' }], ['regulier', { key: 'comparer' }]],
        ],
        names: ['Course : tout le stand', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La remise des médailles',
      },
      notes: {
        etendue: 'L’étendue : la plus grande valeur moins la plus petite.',
        centre: 'La moyenne partage également ; la médiane coupe la série rangée en deux moitiés.',
        comparer: 'Même moyenne : la série la plus régulière a la plus petite étendue.',
      },
    },
  },
};
