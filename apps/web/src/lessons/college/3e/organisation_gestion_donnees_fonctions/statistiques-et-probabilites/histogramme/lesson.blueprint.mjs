/**
 * THE SPEC of lesson `histogramme` — its rules written ONCE. `npm run lesson:build -- histogramme` compiles it into
 * the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat
 * lesson (`flat` part → index, routes, pack, config, world/index.js, world/evidence.js, world/practice.js —
 * scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`, `world/places.js` (the road: the throwing
 * lawn of the school fair, cut in bands — every throw adds a cell to the pile of its band), `world/waves.js` (the
 * quick questions). Own numbers; no money context.
 * The keys follow the STORY: 🗝 classes (P1), 🗝 tracer (P2), 🗝 groupe (P3).
 */
export default {
  id: 'histogramme',
  concept: {
    title: 'Regrouper en classes',
    subtitle: 'quand les valeurs sont trop nombreuses',
    text: 'Des longueurs de lancer, des temps de course, des tailles : ces valeurs sont presque toutes différentes. Pour voir la série d’un coup d’œil, on les regroupe en classes de même amplitude et on dessine une barre par classe. Ce diagramme est un histogramme.',
  },
  recall: {
    title: 'Effectif et fréquence',
    subtitle: 'compter, puis comparer au total',
    formula: '\\text{fréquence} = \\dfrac{\\text{effectif}}{\\text{effectif total}}',
    text: 'L’effectif d’une valeur est le nombre de fois où elle apparaît. Sa fréquence compare cet effectif à l’effectif total : on l’écrit comme une fraction, un nombre décimal ou un pourcentage.',
    rule: {
      tag: 'Calculer',
      lines: ['On divise l’effectif par l’effectif total.', 'Pour un pourcentage, on multiplie le quotient par $100$.'],
    },
    example: 'Sur $20$ élèves, $5$ viennent à vélo. La fréquence est $\\dfrac{5}{20} = 0{,}25$, soit $25\\,\\%$.',
    task: {
      ask: 'Sur $25$ élèves, $8$ portent des lunettes. Calcule la fréquence en pourcentage.',
      solution: ['$\\dfrac{8}{25} = 0{,}32$.', 'La fréquence est $32\\,\\%$.'],
    },
  },
  keys: [
    {
      id: 'classes',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'Lire un histogramme', subtitle: 'une barre par classe, sa hauteur est l’effectif' },
      sheet: {
        title: 'Lire un histogramme',
        summary:
          'Dans un histogramme, les valeurs sont regroupées en classes de même amplitude, écrites sur l’axe horizontal. Chaque classe contient sa borne de gauche et ne contient pas sa borne de droite. La hauteur d’une barre est l’effectif de sa classe. Les barres se touchent, car les classes se suivent sans trou.',
        rule: '\\text{hauteur de la barre} = {{\\text{effectif de la classe}}}',
        hook: 'Une barre par classe : sa hauteur compte les valeurs',
        example: '10 \\leqslant 12{,}4 < 15 \\qquad 12{,}4 \\text{ est dans la classe de } 10 \\text{ à } 15',
        trap: 'Ranger la valeur $15$ dans la classe qui va de $10$ à $15$ : elle ouvre la classe suivante',
        exam: 'Je lis la classe sur l’axe horizontal et son effectif sur l’axe vertical : « $7$ lancers mesurent au moins $10$ m et moins de $15$ m »',
        chip: '{{\\text{hauteur}}} = \\text{effectif}',
      },
      mistake: {
        title: 'La borne de droite',
        subtitle: 'un lancer de $15$ m, des classes de $5$ m',
        wrongText: 'Le lancer de $15$ m est dans la classe qui va de $10$ m à $15$ m.',
        why: 'Une classe contient sa borne de gauche, pas sa borne de droite. Sinon, $15$ serait compté dans deux classes.',
        rightText: 'Le lancer de $15$ m est dans la classe qui va de $15$ m à $20$ m.',
      },
      example: {
        title: 'Les lancers d’une matinée',
        subtitle: 'vingt lancers, des classes de $5$ m',
        formula: '2 \\quad 5 \\quad 7 \\quad 4 \\quad 2 \\qquad 2 + 5 + 7 + 4 + 2 = 20',
        text: 'Les cinq barres ont pour hauteurs $2$, $5$, $7$, $4$ et $2$. La plus haute est celle de la classe qui va de $10$ m à $15$ m : $7$ lancers y sont tombés. En tout, il y a eu $20$ lancers.',
      },
      quiz: [
        {
          q: 'Avec des classes de $5$ m à partir de $0$, un lancer de $10$ m est dans la classe qui va…',
          options: ['de $10$ m à $15$ m', 'de $5$ m à $10$ m', 'de $0$ m à $5$ m'],
          why: 'Une classe contient sa borne de gauche.',
        },
        {
          q: 'Dans un histogramme, la hauteur d’une barre est…',
          options: ['l’effectif de la classe', 'la plus grande valeur de la classe', 'l’amplitude de la classe'],
          why: 'La barre compte les valeurs de sa classe.',
        },
      ],
    },
    {
      id: 'tracer',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Tracer un histogramme', subtitle: 'ranger chaque valeur dans sa classe, puis compter' },
      sheet: {
        title: 'Tracer un histogramme',
        summary:
          'Pour tracer un histogramme, on choisit des classes de même amplitude qui couvrent toutes les valeurs. On range chaque valeur dans sa classe, on compte l’effectif de chaque classe, puis on trace une barre par classe, de hauteur égale à son effectif. La somme des hauteurs est l’effectif total.',
        rule: '\\text{valeurs} \\rightarrow {{\\text{classes}}} \\rightarrow {{\\text{effectifs}}} \\rightarrow \\text{barres}',
        hook: 'Chaque valeur dans une classe, et une seule',
        example:
          '12 \\quad 15 \\quad 18{,}5 \\quad 22{,}5 \\qquad \\text{de } 10 \\text{ à } 15 : 1 \\qquad \\text{de } 15 \\text{ à } 20 : 2',
        trap: 'Oublier une valeur ou la compter deux fois : la somme des hauteurs doit être l’effectif total',
        exam: 'Je dresse d’abord le tableau des classes et des effectifs, je vérifie leur somme, puis je trace les barres collées',
        chip: '\\text{somme des hauteurs} = {{\\text{effectif total}}}',
      },
      mistake: {
        title: 'Une valeur comptée deux fois',
        subtitle: 'dix temps de course, dont $15$ s exactement',
        wrongText: 'Les hauteurs sont $3$, $4$, $2$ et $2$ : cela fait $11$ coureurs.',
        why: 'Il n’y a que $10$ coureurs. Le temps de $15$ s a été compté dans deux classes : il n’appartient qu’à celle qu’il ouvre.',
        rightText: 'Les hauteurs sont $2$, $4$, $2$ et $2$ : la somme est bien $10$.',
      },
      example: {
        title: 'Dix temps de course',
        subtitle: 'en secondes, des classes de $5$ s',
        formula: '2 \\quad 4 \\quad 2 \\quad 2 \\qquad 2 + 4 + 2 + 2 = 10',
        text: 'Les temps $12$ ; $15$ ; $18{,}5$ ; $22{,}5$ ; $15$ ; $20{,}5$ ; $26$ ; $17{,}5$ ; $29{,}5$ ; $10$ se rangent en quatre classes de $5$ s, de $10$ s à $30$ s. Les effectifs sont $2$, $4$, $2$ et $2$ : ce sont les hauteurs des barres.',
        note: 'Les deux temps de $15$ s sont dans la deuxième classe, celle qui commence à $15$ s.',
      },
      quiz: [
        {
          q: 'Les valeurs $3$ ; $12$ ; $7$ ; $10$ ; $18$ sont rangées en classes de $10$ à partir de $0$. L’effectif de la première classe est…',
          options: ['$2$', '$3$', '$5$'],
          why: 'Seules $3$ et $7$ sont plus petites que $10$.',
        },
        {
          q: 'Un histogramme représente $24$ valeurs. La somme des hauteurs de ses barres est…',
          options: ['$24$', 'le nombre de classes', 'la plus grande valeur'],
          why: 'Chaque valeur est comptée une fois.',
        },
      ],
    },
    {
      id: 'groupe',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Un groupe de valeurs', subtitle: 'additionner des barres, puis comparer au total' },
      sheet: {
        title: 'L’effectif et la fréquence d’un groupe',
        summary:
          'Pour compter les valeurs d’un groupe (au moins une valeur, moins d’une valeur, entre deux valeurs), on additionne les effectifs des classes du groupe. La fréquence du groupe est son effectif divisé par l’effectif total. « Au moins $10$ » commence à la classe qui s’ouvre à $10$ ; « moins de $10$ » s’arrête juste avant.',
        rule: '\\text{fréquence du groupe} = \\dfrac{ {{\\text{effectif du groupe}}} }{ {{\\text{effectif total}}} }',
        hook: 'Au moins, moins de, entre : j’additionne les bonnes barres',
        example: '7 + 4 + 2 = 13 \\qquad \\dfrac{13}{20} = 0{,}65 \\qquad 65\\,\\%',
        trap: 'Pour « au moins $10$ », oublier la classe qui commence à $10$',
        exam: 'J’écris l’addition des effectifs, puis la division par l’effectif total, et je conclus par une phrase',
        chip: '\\dfrac{ {{\\text{groupe}}} }{ {{\\text{total}}} }',
      },
      mistake: {
        title: 'L’effectif pris pour la fréquence',
        subtitle: '$13$ lancers sur $20$ mesurent au moins $10$ m',
        wrongText: 'La fréquence est $13\\,\\%$.',
        why: '$13$ est un effectif : il compte des lancers. La fréquence le compare au total, $20$ lancers.',
        rightText: '$\\dfrac{13}{20} = 0{,}65$ : la fréquence est $65\\,\\%$.',
      },
      example: {
        title: 'Les lancers d’au moins $10$ m',
        subtitle: 'vingt lancers, des barres de hauteurs $2$, $5$, $7$, $4$ et $2$',
        formula: '7 + 4 + 2 = 13 \\qquad \\dfrac{13}{20} = 0{,}65 \\qquad 65\\,\\%',
        text: 'Les lancers d’au moins $10$ m sont dans les trois dernières classes : $7 + 4 + 2 = 13$ lancers. Sur $20$ lancers, cela fait $\\dfrac{13}{20} = 0{,}65$, soit $65\\,\\%$.',
      },
      quiz: [
        {
          q: 'Les barres d’un histogramme ont pour hauteurs $3$, $6$, $8$ et $3$, pour des classes de $10$ à partir de $0$. Le nombre de valeurs d’au moins $20$ est…',
          options: ['$11$', '$3$', '$17$'],
          why: '$8 + 3 = 11$.',
        },
        {
          q: 'Dans une série de $25$ valeurs, $10$ sont plus petites que $5$. La fréquence de ce groupe est…',
          options: ['$40\\,\\%$', '$10\\,\\%$', '$25\\,\\%$'],
          why: '$\\dfrac{10}{25} = 0{,}4$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'des classes, des barres',
    text: 'Je lis un histogramme : une barre par classe, sa hauteur est l’effectif. Je le trace en rangeant chaque valeur dans sa classe, la borne de gauche comprise. Pour un groupe de valeurs, j’additionne les effectifs, puis je divise par l’effectif total pour avoir la fréquence.',
    note: 'La somme des hauteurs des barres est toujours l’effectif total.',
  },
  revision: {
    examples: [
      {
        tag: 'Lire',
        lines: [
          'Des classes de $5$ m, de $0$ m à $25$ m ; des barres de hauteurs $2$, $5$, $7$, $4$ et $2$.',
          'La classe qui va de $10$ m à $15$ m a pour effectif $7$.',
          'Effectif total : $2 + 5 + 7 + 4 + 2 = 20$.',
        ],
      },
      {
        tag: 'Tracer',
        lines: [
          'Les temps $12$ ; $15$ ; $18{,}5$ ; $22{,}5$ ; $15$ ; $20{,}5$ ; $26$ ; $17{,}5$ ; $29{,}5$ ; $10$, en secondes.',
          'Classes de $5$ s à partir de $10$ s : les effectifs sont $2$, $4$, $2$ et $2$.',
          'Vérification : $2 + 4 + 2 + 2 = 10$ temps.',
        ],
      },
      {
        tag: 'Un groupe',
        lines: [
          'Lancers d’au moins $10$ m : $7 + 4 + 2 = 13$.',
          'Fréquence : $\\dfrac{13}{20} = 0{,}65$.',
          '$65\\,\\%$ des lancers mesurent au moins $10$ m.',
        ],
      },
    ],
    exercises: [
      {
        title: 'La bonne classe',
        level: 1,
        ask: 'Des tailles sont rangées en classes de $10$ cm à partir de $140$ cm. Dans quelle classe se trouve la taille $150$ cm ?',
        solution: [
          'Une classe contient sa borne de gauche.',
          '$150$ cm est dans la classe qui va de $150$ cm à $160$ cm.',
        ],
      },
      {
        title: 'Un effectif total',
        level: 1,
        ask: 'Les barres d’un histogramme ont pour hauteurs $4$, $9$, $8$ et $3$. Combien de valeurs la série compte-t-elle ?',
        solution: ['$4 + 9 + 8 + 3 = 24$.', 'La série compte $24$ valeurs.'],
      },
      {
        title: 'Des effectifs',
        level: 2,
        ask: 'Range les valeurs $8$ ; $21$ ; $14$ ; $20$ ; $5$ ; $17$ ; $29$ ; $10$ en classes de $10$ à partir de $0$, et donne l’effectif de chaque classe.',
        solution: [
          'De $0$ à $10$ : $8$ et $5$, effectif $2$.',
          'De $10$ à $20$ : $14$ ; $17$ ; $10$, effectif $3$.',
          'De $20$ à $30$ : $21$ ; $20$ ; $29$, effectif $3$.',
        ],
      },
      {
        title: 'Au moins',
        level: 3,
        ask: 'Les barres d’un histogramme ont pour hauteurs $3$, $6$, $8$ et $3$, pour des classes de $10$ min à partir de $0$ min. Combien de valeurs sont d’au moins $10$ min ?',
        solution: ['Ce sont les trois dernières classes.', '$6 + 8 + 3 = 17$.'],
      },
      {
        title: 'Une fréquence',
        level: 4,
        ask: 'Avec le même histogramme : les valeurs de moins de $10$ min représentent quel pourcentage de la série ?',
        solution: [
          'Effectif du groupe : $3$. Effectif total : $3 + 6 + 8 + 3 = 20$.',
          '$\\dfrac{3}{20} = 0{,}15$, soit $15\\,\\%$.',
        ],
      },
      {
        title: 'Entre deux valeurs',
        level: 5,
        ask: 'Les temps d’un cross sont rangés en classes de $2$ min, de $10$ min à $20$ min ; les effectifs sont $4$, $10$, $14$, $8$ et $4$. Quelle est la fréquence des temps d’au moins $12$ min et de moins de $16$ min ?',
        solution: [
          'Ce sont la deuxième et la troisième classe : $10 + 14 = 24$.',
          'Effectif total : $4 + 10 + 14 + 8 + 4 = 40$.',
          '$\\dfrac{24}{40} = 0{,}6$, soit $60\\,\\%$.',
        ],
      },
    ],
    brevet:
      'une lecture d’histogramme se rédige avec ses calculs — l’addition des effectifs lus sur les barres, puis la division par l’effectif total pour une fréquence — et une phrase qui dit de quelles valeurs on parle.',
    next: 'La leçon suivante : « Calculer une probabilité en comptant les issues ».',
  },
  flat: {
    // « Le monde réglable »: ONE story for the chapter, « La fête du collège » (its road: world/places.js — the
    // throwing lawn cut in bands, the sack race, the board of results). He WALKS from one stand to the next.
    world: 'tunable-world',
    worldName: 'La fête du collège',
    emoji: '🎪',
    minutes: 50,
    description:
      'Lire et interpréter un histogramme dont les classes ont la même amplitude ; représenter une série par un histogramme ; calculer l’effectif ou la fréquence d’un groupe de valeurs.',
    exclude: ['Les classes d’amplitudes différentes', 'Les probabilités (suite de l’unité)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : encadrer un nombre, lire un effectif, calculer une fréquence.',
      },
      classes: {
        slug: 'le-lancer-de-balle',
        title: 'Le lancer de balle',
        desc: 'La pelouse est découpée en bandes : chaque lancer ajoute une case sur la pile de sa bande.',
        action: 'Je range les lancers',
        minutes: 12,
      },
      tracer: {
        slug: 'la-course-en-sac',
        title: 'La course en sac',
        desc: 'Un relevé de temps à regrouper en classes : à toi de monter les barres.',
        action: 'Je trace l’histogramme',
        minutes: 12,
      },
      groupe: {
        slug: 'le-tableau-des-resultats',
        title: 'Le tableau des résultats',
        desc: 'Au moins, moins de, entre : compter un groupe de lancers, puis sa fréquence.',
        action: 'Je compte un groupe',
        minutes: 10,
      },
      fiche: { desc: 'Lire, tracer, compter un groupe : un exemple pas à pas, les pièges, les mots.' },
      problem: {
        desc: 'Le cross du collège, comme au brevet : lire les barres, ajouter des coureurs, calculer une fréquence.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'classes',
          levels: [
            [1, 'classe'],
            [1.15, 'classe', 'total'],
          ],
          names: ['Course : la bonne classe', 'Course : la classe et le total'],
          edge: 'Ranger',
        },
        { key: 'tracer', levels: [[1.1, 'compter']], names: ['Course : l’effectif d’une classe'], edge: 'Tracer' },
        {
          key: 'groupe',
          levels: [
            [1.1, 'groupe'],
            [1.15, 'frequence', 'groupe'],
          ],
          names: ['Course : un groupe de valeurs', 'Course : la fréquence'],
          edge: 'Compter',
        },
      ],
      summary: {
        levels: [
          [1.15, ['classe', { key: 'classes' }], ['compter', { key: 'tracer' }], ['groupe', { key: 'groupe' }]],
          [1.3, ['total', { key: 'classes' }], ['compter', { key: 'tracer' }], ['frequence', { key: 'groupe' }]],
        ],
        names: ['Course : toute la pelouse', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La remise des médailles',
      },
      notes: {
        classes: 'Une barre par classe : sa hauteur est l’effectif. La borne de gauche est dans la classe.',
        tracer: 'Chaque valeur dans une seule classe : la somme des hauteurs est l’effectif total.',
        groupe: 'Un groupe de valeurs : j’additionne ses barres, puis je divise par le total.',
      },
    },
  },
};
