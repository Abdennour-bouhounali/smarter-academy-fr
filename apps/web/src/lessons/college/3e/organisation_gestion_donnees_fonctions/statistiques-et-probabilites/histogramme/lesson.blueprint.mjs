/**
 * THE SPEC of lesson `histogramme` — its rules written ONCE. `npm run lesson:build -- histogramme` compiles it into
 * the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat
 * lesson (`flat` part → index, routes, pack, config, world/index.js, world/evidence.js, world/practice.js —
 * scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js` (the keys and the training
 * space's levels) and `world/story.js` — the story of its flat world « La pesée des cartables » (`schoolbag-day`, on
 * kit2d): the bags of 3e weighed in a collège's hall, a strip of masses cut into bars in a library, a frame set on a
 * board at the Département. Own numbers; no money context.
 * The keys follow the STORY: 🗝 classes (P1), 🗝 tracer (P2), 🗝 groupe (P3).
 */
export default {
  id: 'histogramme',
  concept: {
    title: 'Regrouper en classes',
    subtitle: 'quand les valeurs sont trop nombreuses',
    text: 'Des masses, des durées, des tailles : ces valeurs sont presque toutes différentes. Pour voir la série d’un coup d’œil, on les regroupe en classes de même amplitude et on dessine une barre par classe. Ce diagramme est un histogramme.',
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
        example: '6 \\leqslant 6{,}3 < 7 \\qquad 6{,}3 \\text{ est dans la classe de } 6 \\text{ à } 7',
        trap: 'Ranger la valeur $7$ dans la classe qui va de $6$ à $7$ : elle ouvre la classe suivante',
        exam: 'Je lis la classe sur l’axe horizontal et son effectif sur l’axe vertical : « $4$ cartables pèsent au moins $6$ kg et moins de $7$ kg »',
        chip: '{{\\text{hauteur}}} = \\text{effectif}',
      },
      mistake: {
        title: 'La borne de droite',
        subtitle: 'un cartable de $6$ kg pile, des classes de $1$ kg',
        wrongText: 'Le cartable de $6$ kg est dans la classe qui va de $5$ kg à $6$ kg.',
        why: 'Une classe contient sa borne de gauche, pas sa borne de droite. Sinon, $6$ serait compté dans deux classes.',
        rightText: 'Le cartable de $6$ kg est dans la classe qui va de $6$ kg à $7$ kg.',
      },
      example: {
        title: 'Les cartables de la 3e B',
        subtitle: 'vingt cartables, des classes de $1$ kg',
        formula: '1 \\quad 2 \\quad 3 \\quad 7 \\quad 4 \\quad 2 \\quad 1 \\qquad 1 + 2 + 3 + 7 + 4 + 2 + 1 = 20',
        text: 'Les sept barres ont pour hauteurs $1$, $2$, $3$, $7$, $4$, $2$ et $1$. La classe qui va de $6$ kg à $7$ kg a pour effectif $4$ : $4$ cartables pèsent au moins $6$ kg et moins de $7$ kg. En tout, on a pesé $20$ cartables.',
      },
      quiz: [
        {
          q: 'Avec des classes de $1$ kg, un cartable de $5$ kg pile est dans la classe qui va…',
          options: ['de $5$ kg à $6$ kg', 'de $4$ kg à $5$ kg', 'de $3$ kg à $4$ kg'],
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
          '5{,}3 \\quad 6 \\quad 4{,}6 \\quad 5 \\qquad \\text{de } 4 \\text{ à } 5 : 1 \\qquad \\text{de } 5 \\text{ à } 6 : 2',
        trap: 'Oublier une valeur ou la compter deux fois : la somme des hauteurs doit être l’effectif total',
        exam: 'Je dresse d’abord le tableau des classes et des effectifs, je vérifie leur somme, puis je trace les barres collées',
        chip: '\\text{somme des hauteurs} = {{\\text{effectif total}}}',
      },
      mistake: {
        title: 'Une valeur comptée deux fois',
        subtitle: 'onze cartables, dont trois masses « pile »',
        wrongText: 'Les hauteurs sont $2$, $3$, $5$, $3$ et $1$ : cela fait $14$ cartables.',
        why: 'Il n’y a que $11$ cartables. Les masses de $4$ kg, $5$ kg et $6$ kg pile ont été comptées dans deux classes : chacune n’appartient qu’à celle qu’elle ouvre.',
        rightText: 'Les hauteurs sont $1$, $2$, $4$, $3$ et $1$ : la somme est bien $11$.',
      },
      example: {
        title: 'Onze cartables en vrac',
        subtitle: 'en kg, des classes de $1$ kg',
        formula: '1 \\quad 2 \\quad 4 \\quad 3 \\quad 1 \\qquad 1 + 2 + 4 + 3 + 1 = 11',
        text: 'Les masses $5{,}3$ ; $6$ ; $4{,}6$ ; $7{,}4$ ; $5$ ; $6{,}7$ ; $3{,}7$ ; $5{,}8$ ; $4$ ; $6{,}2$ ; $5{,}5$ se rangent en cinq classes de $1$ kg, de $3$ kg à $8$ kg. Les effectifs sont $1$, $2$, $4$, $3$ et $1$ : ce sont les hauteurs des barres.',
        note: 'La masse de $6$ kg pile est dans la quatrième classe, celle qui commence à $6$ kg.',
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
        example: '7 + 2 + 1 + 1 = 11 \\qquad \\dfrac{11}{25} = 0{,}44 \\qquad 44\\,\\%',
        trap: 'Pour « au moins $10$ », oublier la classe qui commence à $10$',
        exam: 'J’écris l’addition des effectifs, puis la division par l’effectif total, et je conclus par une phrase',
        chip: '\\dfrac{ {{\\text{groupe}}} }{ {{\\text{total}}} }',
      },
      mistake: {
        title: 'L’effectif pris pour la fréquence',
        subtitle: '$11$ cartables sur $25$ pèsent au moins $5$ kg',
        wrongText: 'La fréquence est $11\\,\\%$.',
        why: '$11$ est un effectif : il compte des cartables. La fréquence le compare au total, $25$ cartables.',
        rightText: '$\\dfrac{11}{25} = 0{,}44$ : la fréquence est $44\\,\\%$.',
      },
      example: {
        title: 'Les cartables d’au moins $5$ kg',
        subtitle: 'vingt-cinq cartables, des barres de hauteurs $1$, $5$, $8$, $7$, $2$, $1$ et $1$',
        formula: '7 + 2 + 1 + 1 = 11 \\qquad \\dfrac{11}{25} = 0{,}44 \\qquad 44\\,\\%',
        text: 'Les cartables d’au moins $5$ kg sont dans les quatre dernières classes : $7 + 2 + 1 + 1 = 11$ cartables. Sur $25$ cartables, cela fait $\\dfrac{11}{25} = 0{,}44$, soit $44\\,\\%$.',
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
          'Des classes de $1$ kg, de $2$ kg à $9$ kg ; des barres de hauteurs $1$, $2$, $3$, $7$, $4$, $2$ et $1$.',
          'La classe qui va de $6$ kg à $7$ kg a pour effectif $4$.',
          'Effectif total : $1 + 2 + 3 + 7 + 4 + 2 + 1 = 20$.',
        ],
      },
      {
        tag: 'Tracer',
        lines: [
          'Les masses $5{,}3$ ; $6$ ; $4{,}6$ ; $7{,}4$ ; $5$ ; $6{,}7$ ; $3{,}7$ ; $5{,}8$ ; $4$ ; $6{,}2$ ; $5{,}5$, en kg.',
          'Classes de $1$ kg à partir de $3$ kg : les effectifs sont $1$, $2$, $4$, $3$ et $1$.',
          'Vérification : $1 + 2 + 4 + 3 + 1 = 11$ masses.',
        ],
      },
      {
        tag: 'Un groupe',
        lines: [
          'Des barres de hauteurs $1$, $5$, $8$, $7$, $2$, $1$ et $1$, de $2$ kg à $9$ kg. Cartables d’au moins $5$ kg : $7 + 2 + 1 + 1 = 11$.',
          'Fréquence : $\\dfrac{11}{25} = 0{,}44$.',
          '$44\\,\\%$ des cartables pèsent au moins $5$ kg.',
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
    // its own flat world on kit2d, « La pesée des cartables »: a weighing day of the 3e delegates — a collège's hall, a
    // library, an office of the Département (the story: world/story.js). The modules' SLUGS stay (saved progress).
    world: 'schoolbag-day',
    worldName: 'La pesée des cartables',
    emoji: '🎒',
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
        title: 'La pesée',
        desc: 'Chaque cartable pesé donne un jeton : il tombe dans la colonne de sa tranche de 1 kg.',
        action: 'Je range les jetons',
        minutes: 12,
      },
      tracer: {
        slug: 'la-course-en-sac',
        title: 'Les Tilleuls',
        desc: 'Une bande de masses à couper, puis une feuille en vrac : chaque morceau devient une barre.',
        action: 'Je trace l’histogramme',
        minutes: 12,
      },
      groupe: {
        slug: 'le-tableau-des-resultats',
        title: 'Le Département',
        desc: 'Un cadre prend un groupe de barres : compter ses cartables, puis leur part sur 100.',
        action: 'Je compte un groupe',
        minutes: 10,
      },
      fiche: { desc: 'Lire, tracer, compter un groupe : un exemple pas à pas, les pièges, les mots.' },
      problem: {
        desc: 'Les casiers du Département, comme au brevet : compter un groupe dans deux collèges, comparer leurs fréquences.',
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
        names: ['Course : toute la pesée', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La remise des casiers',
      },
      notes: {
        classes: 'Une barre par classe : sa hauteur est l’effectif. La borne de gauche est dans la classe.',
        tracer: 'Chaque valeur dans une seule classe : la somme des hauteurs est l’effectif total.',
        groupe: 'Un groupe de valeurs : j’additionne ses barres, puis je divise par le total.',
      },
    },
  },
};
