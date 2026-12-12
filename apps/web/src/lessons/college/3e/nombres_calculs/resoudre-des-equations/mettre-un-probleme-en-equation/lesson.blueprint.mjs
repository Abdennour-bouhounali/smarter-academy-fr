/**
 * THE SPEC of lesson `mettre-un-probleme-en-equation` — its rules written ONCE. `npm run lesson:build --
 * mettre-un-probleme-en-equation` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js` (the
 * game, on the island), `world/waves.js` (the questions of the runs). Own numbers, own wording.
 */
export default {
  id: 'mettre-un-probleme-en-equation',
  concept: {
    title: 'Du problème à l’équation',
    subtitle: 'nommer ce que l’on cherche',
    text: 'Dans un problème, on cherche un nombre. On l’appelle $x$, on écrit ce que dit l’énoncé comme une égalité, on résout, puis on revient à la question posée.',
  },
  recall: {
    title: 'Développer et réduire',
    subtitle: '$3(x + 4) = 3x + 12$',
    formula: '5x - 2x = 3x',
    text: 'On regroupe les termes en $x$ entre eux, et les nombres entre eux.',
    rule: {
      tag: 'Tester une égalité',
      lines: [
        'Une égalité est vraie pour un nombre si les deux membres donnent le même résultat.',
        '$4x + 1 = 13$ est vraie pour $x = 3$, car $4 \\times 3 + 1 = 13$.',
      ],
    },
    example: '$2(x + 5) = 2x + 10$ et $7x - 3x = 4x$.',
    task: { ask: 'Développe et réduis $4(x + 2) - x$.', solution: ['$4(x + 2) - x = 4x + 8 - x = 3x + 8$'] },
  },
  keys: [
    {
      id: 'traduire',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Choisir l’inconnue', subtitle: 'une lettre pour ce que l’on cherche' },
      sheet: {
        title: 'Traduire un énoncé par une équation',
        summary:
          'On appelle $x$ le nombre cherché, on écrit avec $x$ les deux quantités que l’énoncé dit égales, et on met le signe = entre elles.',
        rule: '\\text{quantité 1} = \\text{quantité 2} \\quad \\text{écrites avec } {{x}}',
        hook: 'Une phrase qui dit « autant », « égal », « le même » cache un signe =',
        example: '6x = 2x + 28',
        trap: 'Oublier de dire ce que désigne $x$, ou oublier les parenthèses quand toute une somme est multipliée',
        exam: 'J’écris « Soit $x$ … » avec son unité, puis chaque quantité avec $x$, puis l’équation',
        chip: '\\text{Soit } {{x}} \\ldots',
      },
      mistake: {
        title: 'Les parenthèses oubliées',
        subtitle: 'le triple de la somme',
        wrongText: 'Le triple de la somme d’un nombre et de 4 : on écrit $3x + 4$.',
        why: 'Toute la somme est multipliée par 3. Avec 1, la somme vaut 5 et son triple 15 ; or $3 \\times 1 + 4 = 7$.',
        rightText: 'On écrit $3(x + 4)$, soit $3x + 12$.',
      },
      example: {
        title: 'Deux abonnements',
        subtitle: '6 € la séance, ou 28 € puis 2 €',
        formula: '6x = 2x + 28',
        text: 'Soit $x$ le nombre de séances. Sans carte on paie $6x$ ; avec la carte, $2x + 28$. Les deux prix sont égaux quand $6x = 2x + 28$.',
      },
      quiz: [
        {
          q: 'Le double d’un nombre $x$, augmenté de 7, s’écrit :',
          options: ['$2x + 7$', '$2(x + 7)$', '$x + 14$'],
          why: 'On double d’abord le nombre, puis on ajoute 7 : seul $x$ est multiplié.',
        },
        {
          q: 'Un ticket coûte $x$ €. Cinq tickets et un sandwich à 4 € coûtent 19 € :',
          options: ['$5x + 4 = 19$', '$5(x + 4) = 19$', '$x + 9 = 19$'],
          why: 'Cinq tickets coûtent $5x$ ; on ajoute le sandwich une seule fois.',
        },
      ],
    },
    {
      id: 'resoudre',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Résoudre',
      card: { title: 'La même opération des deux côtés', subtitle: 'l’égalité reste vraie' },
      sheet: {
        title: 'Résoudre une équation du premier degré',
        summary:
          'On garde l’égalité vraie en faisant la même opération sur les deux membres : on rassemble les $x$ d’un côté, les nombres de l’autre, puis on divise.',
        rule: 'a = b \\Rightarrow a {{+ c}} = b {{+ c}} \\quad a = b \\Rightarrow {{k}}a = {{k}}b',
        hook: 'Ce que je fais à gauche, je le fais à droite',
        example: '5x - 3 = 2x + 9 \\Rightarrow 3x = 12 \\Rightarrow x = 4',
        trap: 'Faire passer un terme de l’autre côté sans changer l’opération',
        exam: 'J’écris une ligne par opération, en notant ce que je fais aux deux membres',
        chip: '{{-2x}} \\text{ des deux côtés}',
      },
      mistake: {
        title: 'Un terme déplacé sans rien changer',
        of: '4x + 6 = 18 \\Rightarrow 4x',
        wrong: '18 + 6',
        right: '18 - 6',
        why: 'Pour faire disparaître $+ 6$ à gauche, on retire 6 aux DEUX membres : à droite il reste $18 - 6$.',
      },
      example: {
        title: 'Des parenthèses d’abord',
        subtitle: '$3(x - 2) = x + 8$',
        formula: '3x - 6 = x + 8 \\Rightarrow 2x = 14 \\Rightarrow x = 7',
        text: 'On développe, on retire $x$ aux deux membres, on ajoute 6 aux deux membres, puis on divise par 2.',
      },
      quiz: [
        {
          q: 'La solution de $7x + 2 = 3x + 22$ est :',
          options: ['$x = 5$', '$x = 6$', '$x = 2{,}4$'],
          why: 'On retire $3x$ et 2 aux deux membres : $4x = 20$, donc $x = 5$.',
        },
        {
          q: 'Pour résoudre $2x + 9 = 15$, la première opération est :',
          options: ['retirer 9 aux deux membres', 'ajouter 9 aux deux membres', 'diviser 15 par 2'],
          why: 'Retirer 9 des deux côtés laisse $2x = 6$.',
        },
      ],
    },
    {
      id: 'verifier',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Vérifier, puis répondre', subtitle: 'une phrase, dans le contexte' },
      sheet: {
        title: 'Vérifier la solution et répondre à la question',
        summary:
          'On remplace $x$ par la valeur trouvée dans les deux membres : ils doivent donner le même résultat. Puis on répond par une phrase, en regardant si la valeur a un sens dans le problème.',
        rule: '\\text{membre de gauche} = \\text{membre de droite} \\quad \\text{pour } x = {{\\text{la solution}}}',
        hook: 'Deux calculs, un seul résultat',
        example: 'x = 4 :\\ 5 \\times 4 - 3 = 17 \\quad 2 \\times 4 + 9 = 17',
        trap: 'S’arrêter à « $x = 4$ » sans phrase, ou garder une valeur qui n’a pas de sens (2,5 personnes)',
        exam: 'Je teste ma valeur dans l’équation de départ, puis je réponds avec l’unité de l’énoncé',
        chip: '{{17}} = {{17}}',
      },
      mistake: {
        title: 'Une réponse sans la question',
        subtitle: 's’arrêter à « $x = 7$ »',
        wrongText: 'On cherche le prix de deux places. On trouve $x = 7$ et on répond « 7 ».',
        why: '$x$ était le prix d’UNE place : la question demande le prix de deux places.',
        rightText: 'Une place coûte 7 € : deux places coûtent 14 €.',
      },
      example: {
        title: 'Une valeur à tester',
        subtitle: '$x = 4$ dans $5x - 3 = 2x + 9$',
        formula: '5 \\times 4 - 3 = 17 \\quad 2 \\times 4 + 9 = 17',
        text: 'Les deux membres valent 17 : 4 est bien la solution. On peut alors répondre à la question, avec une phrase.',
      },
      quiz: [
        {
          q: 'Le nombre 3 est-il solution de $4x - 5 = x + 4$ ?',
          options: ['oui : les deux membres valent 7', 'non : on trouve 7 et 4', 'on ne peut pas savoir'],
          why: '$4 \\times 3 - 5 = 7$ et $3 + 4 = 7$ : les deux membres sont égaux.',
        },
        {
          q: 'On cherche un nombre de cars et on trouve $x = 3{,}5$. La réponse est :',
          options: ['4 cars : il faut un nombre entier', '3,5 cars', '3 cars'],
          why: 'On ne peut pas louer un demi-car, et 3 cars ne suffisent pas.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'quatre temps',
    text: 'Je nomme l’inconnue, j’écris l’équation, je la résous, je vérifie et je réponds par une phrase.',
    note: 'La même opération sur les deux membres garde l’égalité vraie.',
  },
  revision: {
    examples: [
      {
        tag: 'Traduire',
        lines: [
          'Nour a $x$ €. Sami a 9 € de plus. À eux deux, ils ont 47 €.',
          'Nour : $x$ ; Sami : $x + 9$ ; ensemble : $x + (x + 9) = 47$.',
          '$2x + 9 = 47$',
        ],
      },
      {
        tag: 'Résoudre',
        lines: [
          '$2x + 9 = 47$',
          'On retire 9 aux deux membres : $2x = 38$.',
          'On divise les deux membres par 2 : $x = 19$.',
        ],
      },
      {
        tag: 'Une situation',
        lines: ['Vérification : $19 + (19 + 9) = 19 + 28 = 47$.', 'Nour a 19 € et Sami a 28 €.'],
      },
    ],
    exercises: [
      {
        title: 'Traduire une phrase',
        level: 1,
        ask: 'Écris avec $x$ : « le triple d’un nombre, diminué de 4 ».',
        solution: ['$3x - 4$'],
      },
      {
        title: 'Une étape',
        level: 1,
        ask: 'Résous $x + 12 = 30$.',
        solution: ['On retire 12 aux deux membres : $x = 18$.'],
      },
      { title: 'Deux étapes', level: 2, ask: 'Résous $4x - 7 = 21$.', solution: ['$4x = 28$', '$x = 7$'] },
      {
        title: 'L’inconnue des deux côtés',
        level: 3,
        ask: 'Résous $6x + 5 = 2x + 29$.',
        solution: ['On retire $2x$ : $4x + 5 = 29$.', 'On retire 5 : $4x = 24$.', '$x = 6$'],
      },
      {
        title: 'Avec des parenthèses',
        level: 4,
        ask: 'Résous $2(x + 5) = 5x - 8$.',
        solution: ['$2x + 10 = 5x - 8$', 'On retire $2x$ : $10 = 3x - 8$.', 'On ajoute 8 : $18 = 3x$, donc $x = 6$.'],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: 'Un club propose 9 € la séance, ou 40 € d’inscription puis 4 € la séance. Pour combien de séances paie-t-on le même prix ?',
        solution: [
          'Soit $x$ le nombre de séances : $9x = 4x + 40$.',
          '$5x = 40$, donc $x = 8$.',
          'Vérification : $9 \\times 8 = 72$ et $4 \\times 8 + 40 = 72$.',
          'Pour 8 séances, les deux formules coûtent le même prix : 72 €.',
        ],
      },
    ],
    brevet:
      'un problème se rédige en quatre temps — « Soit $x$ … », l’équation, la résolution ligne par ligne, puis une phrase de réponse avec l’unité.',
    next: 'Une équation où un produit vaut zéro : c’est la leçon suivante.',
  },
  flat: {
    // « La recyclerie du quartier » on kit2d since 2026-12-11 (its story: world/story.js — the great aisle, the shelf on
    // two supports of parpaings, the wall of bike racks).
    world: 'reuse-workshop',
    worldName: 'La recyclerie du quartier',
    emoji: '♻️',
    minutes: 60,
    description:
      'Choisir l’inconnue et traduire un énoncé par une équation ; résoudre une équation du premier degré en faisant la même opération sur les deux membres ; vérifier la solution et répondre dans le contexte.',
    exclude: ['Les équations produit nul (leçon suivante)', 'Les inéquations'],
    modules: {
      warm: { desc: 'Six questions éclair : tester une égalité, développer, réduire.' },
      traduire: {
        slug: 'traduire',
        title: 'La grande allée',
        desc: 'Des pièces posées bout à bout le long de deux murs : écrire chaque rangée avec $x$, puis l’équation quand elles finissent ensemble.',
        action: 'J’écris l’équation',
      },
      resoudre: {
        slug: 'la-balance',
        title: 'L’étagère en parpaings',
        desc: 'Une étagère sur deux supports : retirer la même hauteur des deux côtés, partager, jusqu’à la hauteur d’un parpaing.',
        action: 'Je garde l’étagère de niveau',
        minutes: 15,
      },
      verifier: {
        slug: 'verifier-et-repondre',
        title: 'Le mur à vélos',
        desc: 'Deux râteliers remplis de deux façons : tester un nombre de rangées dans les deux membres, puis répondre à la question.',
        action: 'Je vérifie ma solution',
      },
      fiche: { desc: 'Les quatre temps d’un problème, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'Deux formules de prix, comme au brevet : l’équation, sa solution, la réponse.' },
    },
    practice: {
      nodes: [
        {
          key: 'traduire',
          levels: [
            [1, 'traduire'],
            [1.15, 'traduire'],
          ],
          names: ['Course : des mots aux lettres', 'Course : avec des parenthèses'],
          edge: 'Traduire',
        },
        {
          key: 'resoudre',
          levels: [
            [1, 'resoudre'],
            [1.15, 'resoudre', 'deuxCotes'],
          ],
          names: ['Course : une inconnue', 'Course : des deux côtés'],
          edge: 'Résoudre',
        },
        { key: 'verifier', levels: [[1.1, 'verifier']], names: ['Course : le contrôle'], edge: 'Vérifier' },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['traduire', { key: 'traduire' }],
            ['resoudre', { key: 'resoudre' }],
            ['verifier', { key: 'verifier' }],
          ],
          [
            1.3,
            ['deuxCotes', { key: 'resoudre' }],
            ['verifier', { key: 'verifier' }],
            ['traduire', { key: 'traduire' }],
          ],
        ],
        names: ['Course : toute l’enquête', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le phare',
      },
      notes: {
        traduire: 'On nomme ce que l’on cherche, puis on écrit l’égalité que dit l’énoncé.',
        resoudre: 'La même opération sur les deux membres garde l’égalité vraie.',
        verifier: 'On teste la valeur dans les deux membres, puis on répond par une phrase.',
      },
    },
  },
};
