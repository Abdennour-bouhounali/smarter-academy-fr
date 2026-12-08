/**
 * THE BLUEPRINT of lesson `notation-scientifique-en-probleme` (3e, unit « Puissances et racine carrée ») — compiled by
 * `npm run lesson:build -- notation-scientifique-en-probleme` (knowledge sheets, revision page, bank, glue). Written by
 * hand beside it: `world/yard.js` (the game, in « Le Grand Zoom ») and `world/waves.js`. Own numbers, own wording.
 */
export default {
  id: 'notation-scientifique-en-probleme',
  concept: {
    title: 'Un seul chiffre, une puissance de dix',
    subtitle: 'lire la taille d’un nombre d’un coup d’œil',
    text: 'Un nombre très grand ou très petit s’écrit avec un nombre entre $1$ et $10$ et une puissance de dix. L’exposant dit sa taille : on compare et on calcule sans compter les zéros.',
  },
  recall: {
    title: 'Multiplier par une puissance de dix',
    subtitle: 'la virgule se déplace',
    formula: '4{,}5 \\times 10^{3} = 4\\,500',
    text: 'Multiplier par $10^{n}$ déplace la virgule de $n$ rangs vers la droite ; par $10^{-n}$, de $n$ rangs vers la gauche.',
    rule: {
      tag: 'Les puissances de dix',
      lines: [
        '$10^{3} = 1\\,000$ et $10^{-3} = 0{,}001$.',
        '$10^{5} \\times 10^{-2} = 10^{3}$ : on compte les facteurs.',
      ],
    },
    example: '$2{,}7 \\times 10^{2} = 270$ et $2{,}7 \\times 10^{-2} = 0{,}027$.',
    task: { ask: 'Calcule $3{,}2 \\times 10^{4}$.', solution: ['La virgule avance de quatre rangs : $32\\,000$.'] },
  },
  keys: [
    {
      id: 'ecrire',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'On appelle',
      card: { title: 'La notation scientifique', subtitle: 'un seul chiffre avant la virgule' },
      sheet: {
        title: 'Écrire un nombre en notation scientifique',
        summary:
          'La notation scientifique d’un nombre est $a \\times 10^{n}$, où $a$ a un seul chiffre non nul avant la virgule. On place la virgule après le premier chiffre non nul, puis on compte de combien de rangs elle a bougé.',
        rule: 'a \\times 10^{ {{n}} } \\quad \\text{avec } 1 \\leqslant a < 10',
        hook: 'L’exposant compte les rangs, pas les zéros',
        example: '384\\,000 = 3{,}84 \\times 10^{5}',
        trap: 'Compter les zéros : $384\\,000$ a trois zéros, mais la virgule a bougé de cinq rangs',
        exam: 'Je place la virgule après le premier chiffre non nul, puis je compte les rangs',
        chip: '0{,}000\\,02 = 2 \\times 10^{ {{-5}} }',
      },
      mistake: {
        title: 'Les zéros comptés',
        subtitle: '$384\\,000$',
        wrongText: 'On compte trois zéros dans $384\\,000$ et on écrit $3{,}84 \\times 10^{3}$.',
        why: '$3{,}84 \\times 10^{3}$ vaut $3\\,840$ : cent fois trop petit. La virgule doit avancer de cinq rangs.',
        rightText: '$384\\,000 = 3{,}84 \\times 10^{5}$.',
      },
      example: {
        title: 'Un nombre très petit',
        subtitle: '$0{,}000\\,02$',
        formula: '0{,}000\\,02 = 2 \\times 10^{-5}',
        text: 'Pour amener la virgule après le $2$, on la déplace de cinq rangs vers la droite : l’exposant est $-5$.',
      },
      quiz: [
        {
          q: 'La notation scientifique de $52\\,000$ est :',
          options: ['$5{,}2 \\times 10^{4}$', '$52 \\times 10^{3}$', '$5{,}2 \\times 10^{3}$'],
          why: 'Un seul chiffre avant la virgule, et quatre rangs.',
        },
        {
          q: 'La notation scientifique de $0{,}007$ est :',
          options: ['$7 \\times 10^{-3}$', '$7 \\times 10^{3}$', '$0{,}7 \\times 10^{-2}$'],
          why: 'La virgule avance de trois rangs pour arriver après le $7$ : l’exposant vaut $-3$.',
        },
      ],
    },
    {
      id: 'calculer',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Pour calculer',
      card: { title: 'Produit et quotient', subtitle: 'les nombres, puis les puissances' },
      sheet: {
        title: 'Calculer un produit ou un quotient en notation scientifique',
        summary:
          'On calcule d’un côté les nombres placés devant, de l’autre les puissances de dix. Si le nombre obtenu n’est plus entre $1$ et $10$, on déplace la virgule d’un rang et on corrige l’exposant.',
        rule: '(a \\times 10^{m}) \\times (b \\times 10^{n}) = (a \\times b) \\times 10^{ {{m + n}} }',
        hook: 'Les nombres ensemble, les puissances ensemble, puis je vérifie le premier chiffre',
        example: '(5 \\times 10^{3}) \\times (4 \\times 10^{2}) = 20 \\times 10^{5} = 2 \\times 10^{6}',
        trap: 'S’arrêter à $20 \\times 10^{5}$ : ce n’est pas une notation scientifique',
        exam: 'J’écris une ligne pour les nombres, une pour les puissances, puis la notation scientifique',
        chip: '20 \\times 10^{5} = 2 \\times 10^{ {{6}} }',
      },
      mistake: {
        title: 'Arrêté trop tôt',
        subtitle: '$20 \\times 10^{5}$',
        wrongText: 'On trouve $20 \\times 10^{5}$ et on répond que c’est la notation scientifique.',
        why: '$20$ a deux chiffres avant la virgule. On écrit $20 = 2 \\times 10$ : un facteur $10$ de plus.',
        rightText: '$20 \\times 10^{5} = 2 \\times 10^{6}$.',
      },
      example: {
        title: 'Un quotient',
        subtitle: '$\\dfrac{8 \\times 10^{7}}{2 \\times 10^{3}}$',
        formula: '\\dfrac{8 \\times 10^{7}}{2 \\times 10^{3}} = 4 \\times 10^{4}',
        text: '$8 \\div 2 = 4$ pour les nombres ; sept facteurs en haut, trois en bas : il en reste quatre.',
      },
      quiz: [
        {
          q: '$(3 \\times 10^{4}) \\times (2 \\times 10^{3})$ est égal à :',
          options: ['$6 \\times 10^{7}$', '$6 \\times 10^{12}$', '$5 \\times 10^{7}$'],
          why: '$3 \\times 2 = 6$, et $10^{4} \\times 10^{3} = 10^{7}$.',
        },
        {
          q: 'La notation scientifique de $45 \\times 10^{2}$ est :',
          options: ['$4{,}5 \\times 10^{3}$', '$4{,}5 \\times 10^{2}$', '$45 \\times 10^{2}$'],
          why: '$45 = 4{,}5 \\times 10$ : un facteur $10$ de plus.',
        },
      ],
    },
    {
      id: 'ordre',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Dans un problème',
      card: { title: 'L’ordre de grandeur', subtitle: 'comparer par les exposants' },
      sheet: {
        title: 'Donner un ordre de grandeur dans un problème',
        summary:
          'Pour comparer deux quantités très grandes ou très petites, on les écrit en notation scientifique et on divise. L’ordre de grandeur du résultat est la puissance de dix la plus proche.',
        rule: '\\dfrac{a \\times 10^{m}}{b \\times 10^{n}} \\approx 10^{ {{m - n}} } \\text{ quand } a \\text{ et } b \\text{ sont proches}',
        hook: 'Je compare d’abord les exposants',
        example: '\\dfrac{1{,}4 \\times 10^{9}}{1{,}3 \\times 10^{7}} \\approx 10^{2}',
        trap: 'Soustraire les deux nombres au lieu de les diviser pour dire « combien de fois »',
        exam: 'J’écris le quotient, je calcule, puis je conclus par une phrase avec « environ »',
        chip: '\\approx 10^{ {{2}} }',
      },
      mistake: {
        title: 'Soustraire au lieu de diviser',
        subtitle: 'comparer deux tailles',
        wrongText: 'Pour dire combien de fois le Soleil est plus large que la Terre, on soustrait les deux diamètres.',
        why: '« Combien de fois » demande un quotient : on divise la grande longueur par la petite.',
        rightText:
          'On calcule $\\dfrac{1{,}4 \\times 10^{9}}{1{,}3 \\times 10^{7}}$, soit environ $10^{2}$ : cent fois.',
      },
      example: {
        title: 'Des cheveux bout à bout',
        subtitle: 'combien dans un mètre ?',
        formula: '\\dfrac{1}{8 \\times 10^{-5}} = 1{,}25 \\times 10^{4}',
        text: 'Un cheveu a une épaisseur de $8 \\times 10^{-5}$ m. Il en faut environ $10^{4}$, dix mille, côte à côte pour faire un mètre.',
      },
      quiz: [
        {
          q: 'L’ordre de grandeur de $\\dfrac{6 \\times 10^{8}}{3 \\times 10^{5}}$ est :',
          options: ['$10^{3}$', '$10^{13}$', '$10^{40}$'],
          why: '$6 \\div 3 = 2$ et $10^{8} \\div 10^{5} = 10^{3}$ : environ mille.',
        },
        {
          q: 'Lequel est le plus grand ?',
          options: ['$2 \\times 10^{6}$', '$9 \\times 10^{5}$', '$7 \\times 10^{-8}$'],
          why: 'On compare d’abord les exposants : $6$ est le plus grand.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un chiffre, une puissance',
    text: 'Je place la virgule après le premier chiffre non nul, je compte les rangs, et je calcule les nombres et les puissances chacun de leur côté.',
    note: 'L’exposant donne l’ordre de grandeur.',
  },
  revision: {
    examples: [
      {
        tag: 'Écrire',
        lines: ['$7\\,300\\,000$ : la virgule après le $7$, six rangs.', '$7\\,300\\,000 = 7{,}3 \\times 10^{6}$'],
      },
      {
        tag: 'Calculer',
        lines: [
          '$(4 \\times 10^{5}) \\times (3 \\times 10^{-2})$',
          'Les nombres : $4 \\times 3 = 12$. Les puissances : $10^{5} \\times 10^{-2} = 10^{3}$.',
          '$12 \\times 10^{3} = 1{,}2 \\times 10^{4}$',
        ],
      },
      {
        tag: 'Une situation',
        lines: [
          'La lumière parcourt $3 \\times 10^{5}$ km par seconde. En $5 \\times 10^{2}$ secondes :',
          '$(3 \\times 10^{5}) \\times (5 \\times 10^{2}) = 15 \\times 10^{7} = 1{,}5 \\times 10^{8}$ km.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Un grand nombre',
        level: 1,
        ask: 'Écris $45\\,000$ en notation scientifique.',
        solution: ['$45\\,000 = 4{,}5 \\times 10^{4}$'],
      },
      {
        title: 'Un petit nombre',
        level: 2,
        ask: 'Écris $0{,}000\\,6$ en notation scientifique.',
        solution: ['$0{,}000\\,6 = 6 \\times 10^{-4}$'],
      },
      {
        title: 'Un produit',
        level: 3,
        ask: 'Calcule $(2 \\times 10^{3}) \\times (4 \\times 10^{5})$.',
        solution: ['$2 \\times 4 = 8$ et $10^{3} \\times 10^{5} = 10^{8}$.', '$8 \\times 10^{8}$'],
      },
      {
        title: 'Remettre en forme',
        level: 3,
        ask: 'Donne la notation scientifique de $36 \\times 10^{4}$.',
        solution: ['$36 = 3{,}6 \\times 10$', '$36 \\times 10^{4} = 3{,}6 \\times 10^{5}$'],
      },
      {
        title: 'Un quotient',
        level: 4,
        ask: 'Calcule $\\dfrac{9 \\times 10^{6}}{3 \\times 10^{-2}}$.',
        solution: [
          '$9 \\div 3 = 3$.',
          'Six facteurs en haut, et diviser par $10^{-2}$ en ajoute deux : $10^{8}$.',
          '$3 \\times 10^{8}$',
        ],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: 'Une goutte d’eau contient environ $1{,}5 \\times 10^{21}$ molécules. Combien de molécules dans $2 \\times 10^{4}$ gouttes ?',
        solution: [
          '$(1{,}5 \\times 10^{21}) \\times (2 \\times 10^{4})$',
          '$1{,}5 \\times 2 = 3$ et $10^{21} \\times 10^{4} = 10^{25}$.',
          'Il y a environ $3 \\times 10^{25}$ molécules.',
        ],
      },
    ],
    brevet:
      'on te donne des distances ou des masses en notation scientifique et on te demande un produit, un quotient ou « combien de fois » : écris le calcul, puis conclus par une phrase.',
    next: 'La racine carrée pour calculer une longueur : c’est la leçon suivante.',
  },
  flat: {
    // « Le monde réglable » since 2026-12-05 (its road: world/places.js — the science lab's wall of measures, its
    // calculation board, « combien de fois ? »); the climb stays playable at `?monde=zoom`
    world: 'tunable-world',
    keep: { zoom: 'grand-zoom' },
    worldName: 'Le labo de sciences',
    emoji: '🔭',
    minutes: 60,
    description:
      'Écrire un nombre en notation scientifique ; calculer un produit ou un quotient de nombres en notation scientifique ; donner un ordre de grandeur dans un problème sur de très grandes ou de très petites quantités.',
    exclude: ['Les sommes de nombres en notation scientifique', 'Les préfixes (kilo, méga, micro…)'],
    modules: {
      warm: { desc: 'Quatre questions éclair : une puissance de dix, une virgule qui se déplace.' },
      ecrire: {
        slug: 'le-phare',
        title: 'Le mur des mesures',
        desc: 'Du microscope au télescope : un seul chiffre devant, et l’exposant compte les rangs.',
        action: 'J’écris la mesure',
      },
      calculer: {
        slug: 'le-calculateur',
        title: 'Le tableau de calcul',
        desc: 'Les nombres ensemble, les puissances ensemble, puis un seul chiffre devant.',
        action: 'Je calcule en deux temps',
        minutes: 15,
      },
      ordre: {
        slug: 'combien-de-fois',
        title: 'Combien de fois ?',
        desc: 'Comparer deux tailles du ciel ou du microscope par un quotient.',
        action: 'Je compare les tailles',
      },
      fiche: { desc: 'La définition, les deux calculs, les pièges, les mots.' },
      problem: { desc: 'La lumière du Soleil, comme au brevet : trois questions qui s’enchaînent.' },
    },
    practice: {
      nodes: [
        {
          key: 'ecrire',
          levels: [
            [1, 'ecrire'],
            [1.15, 'ecrire', 'lire'],
          ],
          names: ['Course : les rangs', 'Course : dans les deux sens'],
          edge: 'Écrire',
        },
        { key: 'calculer', levels: [[1.1, 'produit']], names: ['Course : le calculateur'], edge: 'Calculer' },
        { key: 'ordre', levels: [[1.15, 'comparer']], names: ['Course : le plus grand'], edge: 'Comparer' },
      ],
      summary: {
        levels: [
          [1.15, ['ecrire', { key: 'ecrire' }], ['produit', { key: 'calculer' }], ['comparer', { key: 'ordre' }]],
          [1.3, ['lire', { key: 'ecrire' }], ['produit', { key: 'calculer' }], ['comparer', { key: 'ordre' }]],
        ],
        names: ['Course : toute la montée', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le sommet',
      },
      notes: {
        ecrire: 'Un seul chiffre non nul avant la virgule ; l’exposant compte les rangs.',
        calculer: 'Les nombres entre eux, les puissances entre elles, puis on remet en forme.',
        ordre: '« Combien de fois » se calcule par un quotient ; l’exposant donne l’ordre de grandeur.',
      },
    },
  },
};
