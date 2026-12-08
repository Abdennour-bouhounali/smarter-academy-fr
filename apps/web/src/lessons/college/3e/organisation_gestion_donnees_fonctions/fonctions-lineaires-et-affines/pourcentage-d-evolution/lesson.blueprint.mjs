/**
 * THE SPEC of lesson `pourcentage-d-evolution` — its rules written ONCE. `npm run lesson:build --
 * pourcentage-d-evolution` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/story.js` (since 2026-12-08 the lesson's game: « Les affiches du vernissage » on kit2d — a copy room, a
 * stationer's, a print shop), `world/places.js` (the former road, kept at `?monde=reglable`: a print workshop — the
 * enlarger, the reducer, the machines that lost their label), `world/waves.js` (the quick questions). Own numbers.
 * The keys follow the STORY: 🗝 hausse (P1), 🗝 baisse (P2), 🗝 taux (P3).
 */
export default {
  id: 'pourcentage-d-evolution',
  concept: {
    title: 'Le coefficient multiplicateur',
    subtitle: 'un pourcentage devient une multiplication',
    text: 'Agrandir une affiche de $20\\,\\%$, réduire une photo de $30\\,\\%$ : chaque évolution en pourcentage revient à multiplier par un seul nombre, le coefficient multiplicateur. Augmenter de $t\\,\\%$, c’est multiplier par $1 + \\dfrac{t}{100}$. Diminuer de $t\\,\\%$, c’est multiplier par $1 - \\dfrac{t}{100}$.',
  },
  recall: {
    title: 'Prendre un pourcentage d’un nombre',
    subtitle: 'une fraction de dénominateur 100',
    formula: '20\\,\\% \\text{ de } 50 = \\dfrac{20}{100} \\times 50 = 10',
    text: 'Prendre $t\\,\\%$ d’un nombre, c’est le multiplier par $\\dfrac{t}{100}$. Diviser par 100 décale la virgule de deux rangs : $\\dfrac{20}{100} = 0{,}2$ et $\\dfrac{8}{100} = 0{,}08$.',
    rule: {
      tag: 'Calculer',
      lines: [
        '$t\\,\\%$ d’un nombre : on le multiplie par $\\dfrac{t}{100}$.',
        '$\\dfrac{35}{100} = 0{,}35$ et $\\dfrac{5}{100} = 0{,}05$.',
      ],
    },
    example: '$20\\,\\%$ de $50$ : $0{,}2 \\times 50 = 10$. $8\\,\\%$ de $250$ : $0{,}08 \\times 250 = 20$.',
    task: {
      ask: 'Calcule $30\\,\\%$ de $80$, puis $5\\,\\%$ de $120$.',
      solution: ['$0{,}3 \\times 80 = 24$.', '$0{,}05 \\times 120 = 6$.'],
    },
  },
  keys: [
    {
      id: 'hausse',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Augmenter de $t\\,\\%$', subtitle: 'on multiplie par $1 + \\dfrac{t}{100}$' },
      sheet: {
        title: 'Augmenter d’un pourcentage',
        summary:
          'Augmenter un nombre de $t\\,\\%$, c’est le multiplier par $1 + \\dfrac{t}{100}$. Ce nombre s’appelle le coefficient multiplicateur : il est plus grand que 1. L’évolution est une fonction linéaire, $x \\mapsto \\left(1 + \\dfrac{t}{100}\\right) x$.',
        rule: '+\\,t\\,\\% \\quad \\text{revient à} \\quad \\times {{\\left(1 + \\dfrac{t}{100}\\right)}}',
        hook: 'Le nombre entier, plus sa part : une seule multiplication',
        example: '+\\,20\\,\\% \\quad \\text{donc} \\quad 50 \\times 1{,}2 = 60',
        trap: 'Écrire $1{,}8$ pour une augmentation de $8\\,\\%$ : c’est $1{,}08$',
        exam: 'J’écris le coefficient, puis une seule multiplication : « augmenter de $20\\,\\%$ revient à multiplier par $1{,}2$ »',
        chip: '+\\,t\\,\\% \\quad\\rightarrow\\quad\\times {{1 + \\dfrac{t}{100}}}',
      },
      mistake: {
        title: 'La virgule mal placée',
        subtitle: 'augmenter de $8\\,\\%$',
        wrongText: 'On multiplie par $1{,}8$.',
        why: '$8\\,\\%$, c’est $\\dfrac{8}{100} = 0{,}08$, pas $0{,}8$. Multiplier par $1{,}8$, ce serait augmenter de $80\\,\\%$.',
        rightText: 'On multiplie par $1 + 0{,}08 = 1{,}08$.',
      },
      example: {
        title: 'Une affiche agrandie',
        subtitle: 'de $20\\,\\%$',
        formula: '50 \\times 1{,}2 = 60 \\qquad 80 \\times 1{,}2 = 96',
        text: 'L’affiche garde toute sa largeur, et gagne en plus $20\\,\\%$ de cette largeur : en tout $100\\,\\% + 20\\,\\% = 120\\,\\%$, soit $1{,}2$ fois la largeur de départ. Quelle que soit l’affiche, la machine multiplie par $1{,}2$.',
      },
      quiz: [
        {
          q: 'Augmenter de $35\\,\\%$, c’est multiplier par…',
          options: ['$1{,}35$', '$0{,}35$', '$35$'],
          why: '$1 + \\dfrac{35}{100} = 1{,}35$.',
        },
        {
          q: 'Augmenter de $5\\,\\%$, c’est multiplier par…',
          options: ['$1{,}05$', '$1{,}5$', '$5$'],
          why: '$\\dfrac{5}{100} = 0{,}05$ : le coefficient est $1{,}05$.',
        },
      ],
    },
    {
      id: 'baisse',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Diminuer de $t\\,\\%$', subtitle: 'on multiplie par $1 - \\dfrac{t}{100}$' },
      sheet: {
        title: 'Diminuer d’un pourcentage',
        summary:
          'Diminuer un nombre de $t\\,\\%$, c’est le multiplier par $1 - \\dfrac{t}{100}$. Ce coefficient multiplicateur est plus petit que 1 : il dit la part qui reste.',
        rule: '-\\,t\\,\\% \\quad \\text{revient à} \\quad \\times {{\\left(1 - \\dfrac{t}{100}\\right)}}',
        hook: 'On multiplie par ce qui reste, pas par ce qui part',
        example: '-\\,20\\,\\% \\quad \\text{donc} \\quad 50 \\times 0{,}8 = 40',
        trap: 'Multiplier par $0{,}2$ pour une baisse de $20\\,\\%$ : $0{,}2$ est la part qui part',
        exam: 'J’écris le coefficient, puis une seule multiplication : « diminuer de $20\\,\\%$ revient à multiplier par $0{,}8$ »',
        chip: '-\\,t\\,\\% \\quad\\rightarrow\\quad\\times {{1 - \\dfrac{t}{100}}}',
      },
      mistake: {
        title: 'Ce qui part pris pour ce qui reste',
        subtitle: 'réduire de $30\\,\\%$ une affiche de 80 cm',
        wrongText: '$80 \\times 0{,}3 = 24$ : l’affiche mesure 24 cm.',
        why: '$24$ cm, c’est ce que l’affiche perd. Il en reste $100\\,\\% - 30\\,\\% = 70\\,\\%$ : on multiplie par $0{,}7$.',
        rightText: '$80 \\times 0{,}7 = 56$ : l’affiche mesure 56 cm.',
      },
      example: {
        title: 'Une affiche réduite',
        subtitle: 'de $20\\,\\%$',
        formula: '50 \\times 0{,}8 = 40 \\qquad 80 \\times 0{,}8 = 64',
        text: 'L’affiche perd $20\\,\\%$ de sa largeur : il lui en reste $100\\,\\% - 20\\,\\% = 80\\,\\%$, soit $0{,}8$ fois la largeur de départ. Quelle que soit l’affiche, la machine multiplie par $0{,}8$.',
      },
      quiz: [
        {
          q: 'Diminuer de $35\\,\\%$, c’est multiplier par…',
          options: ['$0{,}65$', '$0{,}35$', '$1{,}35$'],
          why: '$1 - \\dfrac{35}{100} = 0{,}65$ : il reste $65\\,\\%$.',
        },
        {
          q: 'Diminuer de $5\\,\\%$, c’est multiplier par…',
          options: ['$0{,}95$', '$0{,}5$', '$0{,}05$'],
          why: '$1 - 0{,}05 = 0{,}95$ : il reste $95\\,\\%$.',
        },
      ],
    },
    {
      id: 'taux',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Retrouver le pourcentage', subtitle: 'on compare le coefficient à 1' },
      sheet: {
        title: 'Retrouver le pourcentage d’évolution',
        summary:
          'Un coefficient multiplicateur plus grand que 1 est une augmentation, un coefficient plus petit que 1 est une diminution. L’écart avec 1 donne le pourcentage : $1{,}35$ dépasse 1 de $0{,}35$, c’est $+35\\,\\%$. $0{,}7$ est à $0{,}3$ sous 1, c’est $-30\\,\\%$.',
        rule: '\\times\\, k \\quad \\text{revient à} \\quad {{(k - 1) \\times 100}}\\,\\%',
        hook: 'Au-dessus de 1, ça monte. En dessous de 1, ça baisse',
        example: '\\times\\, 0{,}7 \\quad \\text{donc} \\quad 0{,}7 - 1 = -0{,}3 \\quad \\text{soit} \\quad -30\\,\\%',
        trap: 'Lire $-70\\,\\%$ dans le coefficient $0{,}7$ : $70\\,\\%$ est ce qui reste',
        exam: 'Je compare le coefficient à 1, puis j’écris l’écart en pourcentage, avec le mot « augmentation » ou « diminution »',
        chip: '\\times\\, k \\quad\\rightarrow\\quad{{(k - 1) \\times 100}}\\,\\%',
      },
      mistake: {
        title: 'Ce qui reste pris pour la baisse',
        subtitle: 'une machine multiplie par $0{,}7$',
        wrongText: 'C’est une diminution de $70\\,\\%$.',
        why: 'Multiplier par $0{,}7$, c’est garder $70\\,\\%$. Ce qui a disparu, c’est l’écart avec 1 : $1 - 0{,}7 = 0{,}3$.',
        rightText: 'C’est une diminution de $30\\,\\%$.',
      },
      example: {
        title: 'Deux machines sans étiquette',
        subtitle: 'l’une affiche $\\times 1{,}35$, l’autre $\\times 0{,}7$',
        formula: '1{,}35 - 1 = 0{,}35 \\qquad 1 - 0{,}7 = 0{,}3',
        text: 'La première multiplie par plus que 1 : elle agrandit, de $35\\,\\%$. La seconde multiplie par moins que 1 : elle réduit, de $30\\,\\%$. Une affiche de 100 cm le montre : elle sort à 135 cm, puis à 70 cm.',
      },
      quiz: [
        {
          q: 'Multiplier par $1{,}06$, c’est…',
          options: ['augmenter de $6\\,\\%$', 'augmenter de $60\\,\\%$', 'augmenter de $106\\,\\%$'],
          why: '$1{,}06 - 1 = 0{,}06$, soit $6$ centièmes.',
        },
        {
          q: 'Multiplier par $0{,}85$, c’est…',
          options: ['diminuer de $15\\,\\%$', 'diminuer de $85\\,\\%$', 'augmenter de $85\\,\\%$'],
          why: '$1 - 0{,}85 = 0{,}15$ : il manque $15$ centièmes pour faire 1.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'trois gestes',
    text: 'J’augmente de $t\\,\\%$ en multipliant par $1 + \\dfrac{t}{100}$, je diminue de $t\\,\\%$ en multipliant par $1 - \\dfrac{t}{100}$, je retrouve le pourcentage en comparant le coefficient à 1.',
    note: 'Une évolution en pourcentage est une fonction linéaire : $x \\mapsto kx$.',
  },
  revision: {
    examples: [
      {
        tag: 'Augmenter',
        lines: [
          'Une affiche de 50 cm est agrandie de $20\\,\\%$.',
          'Augmenter de $20\\,\\%$ revient à multiplier par $1 + \\dfrac{20}{100} = 1{,}2$.',
          '$50 \\times 1{,}2 = 60$ : elle mesure 60 cm.',
        ],
      },
      {
        tag: 'Diminuer',
        lines: [
          'Une affiche de 80 cm est réduite de $30\\,\\%$.',
          'Diminuer de $30\\,\\%$ revient à multiplier par $1 - \\dfrac{30}{100} = 0{,}7$.',
          '$80 \\times 0{,}7 = 56$ : elle mesure 56 cm.',
        ],
      },
      {
        tag: 'Retrouver le pourcentage',
        lines: [
          'Une largeur passe de 200 cm à 230 cm.',
          'Le coefficient est $230 \\div 200 = 1{,}15$.',
          '$1{,}15 - 1 = 0{,}15$ : c’est une augmentation de $15\\,\\%$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le coefficient d’une hausse',
        level: 1,
        ask: 'Par quel nombre multiplie-t-on pour augmenter de $40\\,\\%$ ? de $4\\,\\%$ ?',
        solution: ['$1 + 0{,}4 = 1{,}4$', '$1 + 0{,}04 = 1{,}04$'],
      },
      {
        title: 'Le coefficient d’une baisse',
        level: 1,
        ask: 'Par quel nombre multiplie-t-on pour diminuer de $25\\,\\%$ ? de $9\\,\\%$ ?',
        solution: ['$1 - 0{,}25 = 0{,}75$', '$1 - 0{,}09 = 0{,}91$'],
      },
      {
        title: 'Une hausse',
        level: 2,
        ask: 'Un club compte 240 adhérents. Leur nombre augmente de $15\\,\\%$. Combien sont-ils ?',
        solution: [
          'Augmenter de $15\\,\\%$ revient à multiplier par $1{,}15$.',
          '$240 \\times 1{,}15 = 276$ adhérents.',
        ],
      },
      {
        title: 'Une baisse',
        level: 3,
        ask: 'Un trajet durait 80 minutes. Une nouvelle route réduit sa durée de $15\\,\\%$. Combien dure-t-il ?',
        solution: ['Diminuer de $15\\,\\%$ revient à multiplier par $0{,}85$.', '$80 \\times 0{,}85 = 68$ minutes.'],
      },
      {
        title: 'Lire un coefficient',
        level: 4,
        ask: 'Une quantité est multipliée par $0{,}92$. Est-ce une augmentation ou une diminution ? De quel pourcentage ?',
        solution: [
          '$0{,}92$ est plus petit que 1 : c’est une diminution.',
          '$1 - 0{,}92 = 0{,}08$ : une diminution de $8\\,\\%$.',
        ],
      },
      {
        title: 'Deux évolutions',
        level: 5,
        ask: 'Une fréquentation augmente de $20\\,\\%$, puis diminue de $20\\,\\%$. Revient-elle à sa valeur de départ ?',
        solution: [
          'On multiplie par $1{,}2$, puis par $0{,}8$.',
          '$1{,}2 \\times 0{,}8 = 0{,}96$ : au total, on multiplie par $0{,}96$.',
          'Non : elle a diminué de $4\\,\\%$.',
        ],
      },
    ],
    brevet:
      'une évolution en pourcentage se rédige en deux temps — la phrase « augmenter de $t\\,\\%$ revient à multiplier par … » avec le coefficient écrit en décimal, puis une seule multiplication et sa réponse avec l’unité.',
    next: 'La leçon suivante : « Choisir une fonction pour résoudre un problème ».',
  },
  flat: {
    // « Les affiches du vernissage » since 2026-12-08 (kit2d; its story: world/story.js — the copy room, the
    // stationer's, the print shop); « Le monde réglable » (world/places.js, « L’atelier d’affiches ») stays at
    // `?monde=reglable`
    world: 'affiches-du-vernissage',
    keep: { reglable: 'tunable-world' },
    worldName: 'Les affiches du vernissage',
    emoji: '🖨️',
    minutes: 50,
    description:
      'Traduire une augmentation de $t\\,\\%$ par une multiplication par $1 + \\dfrac{t}{100}$ ; traduire une diminution de $t\\,\\%$ par une multiplication par $1 - \\dfrac{t}{100}$ ; retrouver le pourcentage d’évolution à partir d’un coefficient multiplicateur.',
    exclude: ['Les intérêts composés (hors de cette leçon)', 'Les fonctions affines (leçon précédente)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : un pourcentage d’un nombre, un produit par un décimal, une fonction linéaire.',
      },
      hausse: {
        slug: 'l-agrandisseur',
        title: 'La salle de repro',
        desc: 'Une copie $20\\,\\%$ plus large : construire son gabarit avec la photo entière et ses bandes, puis trouver par quel nombre le copieur multiplie.',
        action: 'Je multiplie par $1 + \\dfrac{t}{100}$',
        minutes: 12,
      },
      baisse: {
        slug: 'le-reducteur',
        title: 'La papeterie',
        desc: 'Une remise de $30\\,\\%$ : les pièces de la remise retournent dans la caisse du club ; ce qui reste est une multiplication.',
        action: 'Je multiplie par $1 - \\dfrac{t}{100}$',
        minutes: 12,
      },
      taux: {
        slug: 'les-machines-sans-etiquette',
        title: 'Le grand traceur',
        desc: 'Deux zooms de suite ne s’ajoutent pas : un seul coefficient, et le pourcentage d’évolution lu dans ce coefficient.',
        action: 'Je retrouve le pourcentage',
        minutes: 10,
      },
      fiche: { desc: 'Les trois méthodes, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'La fréquentation d’une médiathèque, comme au brevet : une hausse, une baisse, le bilan.' },
    },
    practice: {
      nodes: [
        {
          key: 'hausse',
          levels: [
            [1, 'coefficient'],
            [1.15, 'coefficient', 'resultat'],
          ],
          names: ['Course : le coefficient d’une hausse', 'Course : le résultat d’une hausse'],
          edge: 'Augmenter',
        },
        {
          key: 'baisse',
          levels: [[1.1, 'reste', 'resultat']],
          names: ['Course : le coefficient d’une baisse'],
          edge: 'Diminuer',
        },
        { key: 'taux', levels: [[1.15, 'taux']], names: ['Course : quel pourcentage ?'], edge: 'Retrouver' },
      ],
      summary: {
        levels: [
          [1.15, ['coefficient', { key: 'hausse' }], ['reste', { key: 'baisse' }], ['taux', { key: 'taux' }]],
          [1.3, ['resultat', { key: 'hausse' }], ['resultat', { key: 'baisse' }], ['taux', { key: 'taux' }]],
        ],
        names: ['Course : tout l’atelier', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'L’exposition',
      },
      notes: {
        hausse: 'Augmenter de $t\\,\\%$, c’est multiplier par $1 + \\dfrac{t}{100}$.',
        baisse: 'Diminuer de $t\\,\\%$, c’est multiplier par $1 - \\dfrac{t}{100}$.',
        taux: 'Le coefficient comparé à 1 donne le pourcentage : $1{,}35$ pour $+35\\,\\%$, $0{,}7$ pour $-30\\,\\%$.',
      },
    },
  },
};
