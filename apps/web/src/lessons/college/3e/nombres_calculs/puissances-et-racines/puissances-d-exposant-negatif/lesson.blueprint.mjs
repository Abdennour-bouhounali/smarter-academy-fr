/**
 * THE BLUEPRINT of lesson `puissances-d-exposant-negatif` (3e, unit « Puissances et racine carrée ») — compiled by
 * `npm run lesson:build -- puissances-d-exposant-negatif` into the knowledge sheets, the revision page, the bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → scripts/lib/lessonGlue.mjs). Written by hand
 * beside it: `world/yard.js` (the yard's data, and the game of the kept world « Le Grand Zoom »), `world/places.js` (the
 * road of « Le monde réglable »: the science lab), `world/waves.js` (the runs' questions).
 * Own numbers, own wording. The official text wants the DEFINITION, not the formulas (reperes_c4_col3e.txt): the first
 * three keys count factors; the rules on exponents are the fourth key, beyond the programme (owner, 2026-11-30).
 */
export default {
  id: 'puissances-d-exposant-negatif',
  concept: {
    title: 'Des exposants sous zéro',
    subtitle: 'diviser, c’est descendre',
    text: 'Multiplier par $a$ fait monter d’un cran, diviser par $a$ fait redescendre d’un cran. Quand il reste plus de divisions que de multiplications, l’exposant devient négatif : le nombre est plus petit que $1$, jamais négatif.',
  },
  recall: {
    title: 'Une puissance, des facteurs égaux',
    subtitle: '$2^{4} = 2 \\times 2 \\times 2 \\times 2$',
    formula: '10^{3} = 10 \\times 10 \\times 10 = 1\\,000',
    text: 'L’exposant compte combien de fois le même facteur est écrit.',
    rule: {
      tag: 'Simplifier une fraction',
      lines: [
        'Un même facteur en haut et en bas se simplifie : il vaut $1$.',
        '$\\dfrac{5 \\times 3}{5} = 3$, car $\\dfrac{5}{5} = 1$.',
      ],
    },
    example: '$3^{2} = 9$ et $10^{4} = 10\\,000$.',
    task: {
      ask: 'Écris $5 \\times 5 \\times 5$ avec un exposant, puis calcule.',
      solution: ['$5 \\times 5 \\times 5 = 5^{3} = 125$'],
    },
  },
  keys: [
    {
      id: 'quotient',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Simplifier par paires', subtitle: 'un facteur en haut, un en bas' },
      sheet: {
        title: 'Simplifier un quotient de facteurs égaux',
        summary:
          'Dans un quotient de produits d’un même facteur, chaque facteur du haut se simplifie avec un facteur du bas. On compte ceux qui restent, et de quel côté.',
        rule: '\\dfrac{a \\times a \\times a}{a \\times a \\times a \\times a \\times a} = \\dfrac{1}{ {{a \\times a}} }',
        hook: 'Une paire haut-bas vaut $1$ : elle disparaît',
        example:
          '\\dfrac{10 \\times 10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10} = \\dfrac{1}{10 \\times 10}',
        trap: 'Barrer tous les facteurs et écrire $0$ : quand tout se simplifie en haut, il reste $1$',
        exam: 'Je barre les facteurs par paires, puis j’écris ce qui reste, au numérateur ou au dénominateur',
        chip: '\\dfrac{a}{a} = {{1}}',
      },
      mistake: {
        title: 'Tout barrer, écrire zéro',
        subtitle: 'il reste toujours 1',
        wrongText:
          'On simplifie $\\dfrac{7 \\times 7}{7 \\times 7 \\times 7}$, on barre tout en haut et on écrit $0$ au numérateur.',
        why: 'Une paire simplifiée vaut $1$, pas $0$ : en haut il reste $1$, en bas il reste un facteur $7$.',
        rightText: 'Le quotient vaut $\\dfrac{1}{7}$.',
      },
      example: {
        title: 'Trois en haut, cinq en bas',
        subtitle: 'il en reste deux en bas',
        formula:
          '\\dfrac{10 \\times 10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10} = \\dfrac{1}{10 \\times 10} = \\dfrac{1}{100}',
        text: 'Trois paires se simplifient. Il reste deux facteurs $10$ au dénominateur : un centième.',
      },
      quiz: [
        {
          q: '$\\dfrac{3 \\times 3}{3 \\times 3 \\times 3 \\times 3}$ se simplifie en :',
          options: ['$\\dfrac{1}{3 \\times 3}$', '$3 \\times 3$', '$0$'],
          why: 'Deux paires disparaissent ; il reste deux facteurs $3$ en bas.',
        },
        {
          q: '$\\dfrac{2 \\times 2 \\times 2 \\times 2}{2}$ se simplifie en :',
          options: [
            '$2 \\times 2 \\times 2$',
            '$\\dfrac{1}{2 \\times 2 \\times 2}$',
            '$2 \\times 2 \\times 2 \\times 2$',
          ],
          why: 'Une seule paire disparaît ; il reste trois facteurs $2$ en haut.',
        },
      ],
    },
    {
      id: 'inverse',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'On appelle',
      card: { title: 'L’exposant négatif', subtitle: 'l’inverse d’une puissance' },
      sheet: {
        title: 'Ce que veut dire un exposant négatif',
        summary:
          'Quand les facteurs qui restent sont au dénominateur, on l’écrit avec un exposant négatif : $a^{-n}$ est l’inverse de $a^{n}$. C’est un nombre positif, plus petit que $1$ si $a$ est plus grand que $1$.',
        rule: 'a^{ {{-n}} } = \\dfrac{1}{a^{ {{n}} }}',
        hook: 'Le signe moins de l’exposant dit « en bas », pas « négatif »',
        example: '2^{-3} = \\dfrac{1}{2^{3}} = \\dfrac{1}{8}',
        trap: 'Croire que $2^{-3}$ vaut $-8$ ou $-6$ : c’est un nombre positif',
        exam: 'J’écris d’abord la fraction $\\dfrac{1}{a^{n}}$, puis je calcule la puissance du dénominateur',
        chip: '10^{-2} = {{0{,}01}}',
      },
      mistake: {
        title: 'Un nombre négatif ?',
        subtitle: '$2^{-3}$',
        wrongText: 'On lit $2^{-3}$ et on répond $-8$, ou $-6$.',
        why: 'L’exposant compte des divisions par $2$ : on part de $1$, on divise trois fois par $2$. On reste au-dessus de zéro.',
        rightText: '$2^{-3} = \\dfrac{1}{2^{3}} = \\dfrac{1}{8}$.',
      },
      example: {
        title: 'Un centième',
        subtitle: '$10^{-2}$',
        formula: '10^{-2} = \\dfrac{1}{10^{2}} = \\dfrac{1}{100} = 0{,}01',
        text: 'Deux crans sous $1$ : on divise deux fois par $10$.',
      },
      quiz: [
        {
          q: '$5^{-2}$ est égal à :',
          options: ['$\\dfrac{1}{25}$', '$-25$', '$-10$'],
          why: '$5^{-2}$ est l’inverse de $5^{2} = 25$.',
        },
        {
          q: '$10^{-3}$ s’écrit aussi :',
          options: ['$0{,}001$', '$-1\\,000$', '$-30$'],
          why: 'Trois divisions par $10$ en partant de $1$ : un millième.',
        },
      ],
    },
    {
      id: 'definition',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'On en déduit',
      card: { title: 'Une seule puissance', subtitle: 'en comptant les facteurs' },
      sheet: {
        title: 'Écrire un produit ou un quotient comme une seule puissance',
        summary:
          'On revient à la définition : chaque puissance est dépliée en facteurs, en haut si son exposant est positif, en bas s’il est négatif. On simplifie par paires et on compte ce qui reste.',
        rule: 'a^{2} \\times a^{-5} = \\dfrac{a \\times a}{a \\times a \\times a \\times a \\times a} = a^{ {{-3}} }',
        hook: 'Je déplie, je simplifie, je compte',
        example: '10^{2} \\times 10^{-4} = \\dfrac{10 \\times 10}{10 \\times 10 \\times 10 \\times 10} = 10^{-2}',
        trap: 'Multiplier les exposants entre eux au lieu de compter les facteurs',
        exam: 'J’écris les facteurs, je simplifie, puis je donne la puissance : la définition suffit toujours',
        chip: '10^{2} \\times 10^{-4} = 10^{ {{-2}} }',
      },
      mistake: {
        title: 'Les exposants multipliés',
        subtitle: '$10^{2} \\times 10^{-4}$',
        wrongText: 'Pour $10^{2} \\times 10^{-4}$, on multiplie les exposants et on écrit $10^{-8}$.',
        why: 'Deux facteurs $10$ en haut, quatre en bas : deux paires se simplifient, il en reste deux en bas.',
        rightText: '$10^{2} \\times 10^{-4} = 10^{-2}$.',
      },
      example: {
        title: 'Un quotient de puissances',
        subtitle: '$\\dfrac{2^{3}}{2^{5}}$',
        formula:
          '\\dfrac{2^{3}}{2^{5}} = \\dfrac{2 \\times 2 \\times 2}{2 \\times 2 \\times 2 \\times 2 \\times 2} = \\dfrac{1}{2^{2}} = 2^{-2}',
        text: 'Trois facteurs en haut, cinq en bas : il en reste deux au dénominateur.',
      },
      quiz: [
        {
          q: '$3^{4} \\times 3^{-1}$ s’écrit :',
          options: ['$3^{3}$', '$3^{-4}$', '$3^{5}$'],
          why: 'Quatre facteurs en haut, un en bas : il en reste trois en haut.',
        },
        {
          q: '$\\dfrac{10^{2}}{10^{6}}$ s’écrit :',
          options: ['$10^{-4}$', '$10^{4}$', '$10^{-3}$'],
          why: 'Deux facteurs en haut, six en bas : il en reste quatre en bas.',
        },
      ],
    },
    {
      id: 'regles',
      point: 'P4',
      kind: 'relationship',
      type: 'proprietes',
      link: 'Plus vite',
      card: { title: 'Compter sans tout écrire', subtitle: 'les règles sur les exposants' },
      sheet: {
        title: 'Les règles de calcul sur les exposants',
        summary:
          'Quand les facteurs sont trop nombreux pour être écrits, on les compte : on ajoute les exposants d’un produit, on les soustrait pour un quotient, on les multiplie pour une puissance de puissance. Ces règles vont au-delà du programme de 3e : la définition suffit toujours.',
        rule: 'a^{m} \\times a^{n} = a^{ {{m + n}} } \\quad \\dfrac{a^{m}}{a^{n}} = a^{ {{m - n}} } \\quad (a^{m})^{n} = a^{ {{m \\times n}} }',
        hook: 'Un produit : j’ajoute. Un quotient : je soustrais. Des paquets : je multiplie',
        example: '10^{5} \\times 10^{-3} = 10^{5 + (-3)} = 10^{2}',
        trap: 'Ajouter les exposants pour $(a^{m})^{n}$ : ce sont $n$ paquets de $m$ facteurs',
        exam: 'Je nomme l’opération — produit, quotient ou puissance de puissance — avant de toucher aux exposants',
        chip: '10^{5} \\times 10^{-3} = 10^{ {{2}} }',
      },
      mistake: {
        title: 'Des paquets additionnés',
        subtitle: '$(2^{3})^{4}$',
        wrongText: 'Pour $(2^{3})^{4}$, on ajoute les exposants et on écrit $2^{7}$.',
        why: 'Ce sont $4$ paquets de $3$ facteurs $2$ : $3 \\times 4 = 12$ facteurs en tout.',
        rightText: '$(2^{3})^{4} = 2^{12}$.',
      },
      example: {
        title: 'Douze crans, puis neuf en arrière',
        subtitle: '$10^{12} \\times 10^{-9}$',
        formula: '10^{12} \\times 10^{-9} = 10^{12 - 9} = 10^{3}',
        text: 'Impossible d’écrire vingt et un facteurs : on compte douze montées et neuf descentes.',
      },
      quiz: [
        {
          q: '$10^{7} \\times 10^{-4}$ s’écrit :',
          options: ['$10^{3}$', '$10^{-28}$', '$10^{11}$'],
          why: 'Un produit : on ajoute les exposants, $7 + (-4) = 3$.',
        },
        {
          q: '$(5^{2})^{3}$ s’écrit :',
          options: ['$5^{6}$', '$5^{5}$', '$5^{8}$'],
          why: 'Trois paquets de deux facteurs : $2 \\times 3 = 6$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'sous $1$, jamais sous $0$',
    text: 'Je déplie les puissances en facteurs, je simplifie par paires, je compte ce qui reste : en bas, l’exposant est négatif.',
    note: '$a^{-n}$ est l’inverse de $a^{n}$.',
  },
  revision: {
    examples: [
      {
        tag: 'Simplifier',
        lines: [
          '$\\dfrac{10 \\times 10}{10 \\times 10 \\times 10 \\times 10 \\times 10}$',
          'Deux paires se simplifient : il reste trois facteurs $10$ en bas.',
          '$\\dfrac{1}{10 \\times 10 \\times 10} = 10^{-3}$',
        ],
      },
      {
        tag: 'Lire un exposant négatif',
        lines: ['$10^{-3} = \\dfrac{1}{10^{3}} = \\dfrac{1}{1\\,000}$', 'En écriture décimale : $0{,}001$.'],
      },
      {
        tag: 'Une seule puissance',
        lines: [
          '$2^{2} \\times 2^{-5}$ : deux facteurs en haut, cinq en bas.',
          'Il en reste trois en bas : $2^{-3} = \\dfrac{1}{8}$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Simplifier',
        level: 1,
        ask: 'Simplifie $\\dfrac{4 \\times 4 \\times 4}{4 \\times 4}$.',
        solution: ['Deux paires se simplifient : il reste $4$.'],
      },
      {
        title: 'Un exposant négatif',
        level: 2,
        ask: 'Écris $3^{-2}$ sous la forme d’une fraction.',
        solution: ['$3^{-2} = \\dfrac{1}{3^{2}} = \\dfrac{1}{9}$'],
      },
      {
        title: 'En écriture décimale',
        level: 3,
        ask: 'Donne l’écriture décimale de $10^{-4}$.',
        solution: ['$10^{-4} = \\dfrac{1}{10\\,000}$', '$10^{-4} = 0{,}000\\,1$'],
      },
      {
        title: 'Une seule puissance',
        level: 4,
        ask: 'Écris $\\dfrac{5^{2}}{5^{6}}$ sous la forme d’une seule puissance de $5$.',
        solution: [
          'Deux facteurs en haut, six en bas : il en reste quatre en bas.',
          '$\\dfrac{5^{2}}{5^{6}} = 5^{-4}$',
        ],
      },
      {
        title: 'Compter les exposants',
        level: 4,
        ask: 'Écris $10^{9} \\times 10^{-12}$ sous la forme d’une seule puissance de $10$.',
        solution: ['Un produit de puissances : on ajoute les exposants.', '$9 + (-12) = -3$, donc $10^{-3}$.'],
      },
      {
        title: 'Un calcul en plusieurs temps',
        level: 5,
        ask: 'Calcule $A = \\dfrac{10^{3} \\times 10^{-5}}{10^{-4}}$ et donne son écriture décimale.',
        solution: [
          'Au numérateur : trois facteurs en haut, cinq en bas, donc $10^{-2}$.',
          'Diviser par $10^{-4}$, c’est multiplier par $10^{4}$ : $10^{-2} \\times 10^{4} = 10^{2}$.',
          '$A = 100$',
        ],
      },
    ],
    brevet:
      'dans la partie sans calculatrice, on te demande souvent l’écriture décimale d’une puissance de $10$ d’exposant négatif, ou une seule puissance : écris les facteurs si tu hésites.',
    next: 'Très grand, très petit : la notation scientifique, c’est la leçon suivante.',
  },
  flat: {
    // its own flat world since 2026-12-12: « Le moulin à papier » (gameworld/paperMill/, the story world/story.js — the
    // folding table, the strip cutter, the formats room, the shipping hall)
    world: 'paper-mill',
    worldName: 'Le moulin à papier',
    emoji: '🗞️',
    minutes: 60,
    description:
      'Simplifier un quotient de facteurs égaux en comptant ceux qui restent ; comprendre $a^{-n}$ comme l’inverse de $a^{n}$ ; écrire un produit ou un quotient de puissances d’un même nombre sous la forme d’une seule puissance.',
    exclude: ['La notation scientifique (leçon suivante)', 'Les puissances de nombres différents'],
    modules: {
      warm: { desc: 'Quatre questions éclair : une puissance, un facteur qui se simplifie, un dixième.' },
      quotient: {
        slug: 'le-treuil',
        title: 'La table de pliage',
        desc: 'Un pli, un dépli : la feuille revient. Une paire vaut 1, on compte ce qui reste.',
        action: 'Je simplifie par paires',
      },
      inverse: {
        slug: 'sous-un',
        title: 'Le coupe-bande',
        desc: 'Une bande coupée en dix, encore et encore : l’exposant négatif, une longueur positive.',
        action: 'Je passe sous 1',
      },
      definition: {
        slug: 'une-seule-puissance',
        title: 'La salle des formats',
        desc: 'Des feuilles A4, A5, A6 posées sur la grande table : un produit de puissances déplié, puis compté.',
        action: 'Je déplie et je compte',
        minutes: 15,
      },
      regles: {
        slug: 'le-compteur',
        title: 'L’expédition',
        desc: 'Des paquets dans des paquets, une bobine de 10 km : trop de facteurs pour les poser, on les compte.',
        action: 'Je compte sans tout écrire',
      },
      fiche: { desc: 'Les quatre règles, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'Une pile de papier aussi haute que le moulin, comme au brevet : trois questions qui s’enchaînent.' },
    },
    practice: {
      nodes: [
        { key: 'quotient', levels: [[1, 'quotient']], names: ['Course : les paires'], edge: 'Simplifier' },
        {
          key: 'inverse',
          levels: [
            [1, 'inverse'],
            [1.15, 'inverse', 'decimal'],
          ],
          names: ['Course : l’inverse', 'Course : en écriture décimale'],
          edge: 'Sous 1',
        },
        { key: 'definition', levels: [[1.1, 'produit']], names: ['Course : une seule puissance'], edge: 'Déplier' },
        { key: 'regles', levels: [[1.15, 'regle']], names: ['Course : le compteur'], edge: 'Compter' },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['quotient', { key: 'quotient' }],
            ['inverse', { key: 'inverse' }],
            ['produit', { key: 'definition' }],
          ],
          [1.3, ['decimal', { key: 'inverse' }], ['produit', { key: 'definition' }], ['regle', { key: 'regles' }]],
        ],
        names: ['Course : tout le moulin', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La pile de papier',
      },
      notes: {
        quotient: 'Un facteur en haut et le même en bas se simplifient : la paire vaut 1.',
        inverse: 'Un exposant négatif désigne l’inverse : un nombre positif, sous 1.',
        definition: 'On déplie en facteurs, on simplifie, on compte ce qui reste.',
        regles: 'Produit : on ajoute les exposants ; quotient : on soustrait ; paquets : on multiplie.',
      },
    },
  },
};
