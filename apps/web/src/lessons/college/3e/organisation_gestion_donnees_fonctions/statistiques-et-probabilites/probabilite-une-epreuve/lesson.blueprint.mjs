/**
 * THE SPEC of lesson `probabilite-une-epreuve` — its rules written ONCE. `npm run lesson:build --
 * probabilite-une-epreuve` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/places.js` (the road: a wheel of colours, a duck pond, a wheel of stars at the school fair),
 * `world/waves.js` (the quick questions). Own numbers; no money, no bet: a wheel, a pond, an urn are experiments.
 * The keys follow the STORY: 🗝 issues (P1), 🗝 compter (P2), 🗝 contraire (P3).
 */
export default {
  id: 'probabilite-une-epreuve',
  concept: {
    title: 'Compter pour prévoir',
    subtitle: 'quand le hasard décide',
    text: 'Lancer une roue, tirer un jeton, pêcher un canard sans regarder : on ne sait pas ce qui va sortir. Pourtant, on peut dire quelle part de chances a chaque résultat. Il suffit de compter, à une condition : que les résultats comptés aient tous autant de chances.',
  },
  recall: {
    title: 'Le vocabulaire du hasard',
    subtitle: 'expérience, issue, événement',
    formula: '0 \\leqslant p \\leqslant 1',
    text: 'Dans une expérience aléatoire, chaque résultat possible est une issue. Un événement est réalisé par certaines issues. Sa probabilité est un nombre entre $0$ et $1$ : $0$ pour un événement impossible, $1$ pour un événement certain.',
    rule: {
      tag: 'Nommer',
      lines: ['Une issue : un résultat possible.', 'Un événement : il est réalisé par une ou plusieurs issues.'],
    },
    example:
      'On lance un dé à six faces. Les issues sont $1$, $2$, $3$, $4$, $5$ et $6$. L’événement « obtenir un nombre pair » est réalisé par les issues $2$, $4$ et $6$.',
    task: {
      ask: 'On lance un dé à six faces. Quelles issues réalisent l’événement « obtenir un nombre plus grand que $4$ » ?',
      solution: ['Les nombres du dé plus grands que $4$ sont $5$ et $6$.', 'Deux issues réalisent cet événement.'],
    },
  },
  keys: [
    {
      id: 'issues',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'Des issues équiprobables', subtitle: 'lister les issues, comparer leurs chances' },
      sheet: {
        title: 'Lister les issues, repérer l’équiprobabilité',
        summary:
          'Une expérience aléatoire à une épreuve a plusieurs issues : on les liste toutes, sans en oublier. Ces issues sont équiprobables quand elles ont toutes autant de chances de se produire : les faces d’un dé équilibré, les parts égales d’une roue, des boules indiscernables au toucher. Les couleurs d’une roue ne sont équiprobables que si elles occupent le même nombre de parts égales.',
        rule: '\\text{issues équiprobables} : {{\\text{autant de chances}}} \\text{ pour chacune}',
        hook: 'Autant de chances pour chaque issue',
        example: '\\text{roue de } 6 \\text{ parts égales} \\qquad 6 \\text{ issues équiprobables}',
        trap: 'Croire que trois couleurs ont chacune une chance sur trois : cela dépend de la place de chaque couleur',
        exam: 'J’écris la liste des issues, puis je justifie l’équiprobabilité : « le dé est équilibré », « les boules sont indiscernables au toucher »',
        chip: '{{\\text{équiprobables}}} = \\text{autant de chances}',
      },
      mistake: {
        title: 'Trois couleurs, trois chances ?',
        subtitle: 'une roue de $6$ parts égales : $3$ rouges, $2$ bleues, $1$ verte',
        wrongText: 'Il y a trois couleurs, donc chaque couleur a une chance sur trois.',
        why: 'Le rouge occupe $3$ parts et le vert une seule : les couleurs n’ont pas autant de chances. Ce sont les $6$ parts égales qui sont équiprobables.',
        rightText: 'Les trois couleurs ne sont pas équiprobables ; les six parts le sont.',
      },
      example: {
        title: 'La roue des couleurs',
        subtitle: 'six parts égales, trois couleurs',
        formula: '3 \\text{ rouges} \\qquad 2 \\text{ bleues} \\qquad 1 \\text{ verte}',
        text: 'Si on note la couleur, l’expérience a $3$ issues : rouge, bleu, vert. Elles ne sont pas équiprobables, car le rouge occupe plus de place. Si on note la part où la roue s’arrête, l’expérience a $6$ issues équiprobables.',
      },
      quiz: [
        {
          q: 'On lance un dé équilibré à six faces. Ses issues sont…',
          options: ['équiprobables', 'toutes différentes, donc pas équiprobables', 'au nombre de deux : pair, impair'],
          why: 'Le dé est équilibré : chaque face a autant de chances.',
        },
        {
          q: 'Une roue a $8$ parts égales : $5$ jaunes et $3$ bleues. Les issues « jaune » et « bleu »…',
          options: ['ne sont pas équiprobables', 'sont équiprobables', 'ont chacune une chance sur deux'],
          why: 'Le jaune occupe plus de parts que le bleu.',
        },
      ],
    },
    {
      id: 'compter',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Compter les issues', subtitle: 'favorables sur possibles' },
      sheet: {
        title: 'Calculer une probabilité en comptant',
        summary:
          'Quand toutes les issues sont équiprobables, la probabilité d’un événement se calcule en comptant : on divise le nombre d’issues qui réalisent l’événement, les issues favorables, par le nombre total d’issues, les issues possibles. Le résultat est une fraction comprise entre $0$ et $1$, qu’on simplifie si on peut.',
        rule: 'p(A) = \\dfrac{ {{\\text{issues favorables}}} }{ {{\\text{issues possibles}}} }',
        hook: 'Favorables en haut, possibles en bas',
        example: '8 \\text{ canards, } 3 \\text{ jaunes} \\qquad p(\\text{jaune}) = \\dfrac{3}{8}',
        trap: 'Diviser par le nombre des autres issues : le dénominateur compte toutes les issues',
        exam: 'Je précise que les issues sont équiprobables, j’écris le quotient, puis je simplifie la fraction',
        chip: '\\dfrac{ {{\\text{favorables}}} }{ {{\\text{possibles}}} }',
      },
      mistake: {
        title: 'Le mauvais dénominateur',
        subtitle: 'un bassin de $8$ canards, dont $3$ jaunes',
        wrongText: 'La probabilité de pêcher un canard jaune est $\\dfrac{3}{5}$.',
        why: '$5$ est le nombre de canards qui ne sont pas jaunes. Les issues possibles sont tous les canards du bassin.',
        rightText: 'La probabilité de pêcher un canard jaune est $\\dfrac{3}{8}$.',
      },
      example: {
        title: 'La pêche aux canards',
        subtitle: 'huit canards : $3$ jaunes, $3$ rouges, $1$ bleu, $1$ vert',
        formula: 'p(\\text{jaune}) = \\dfrac{3}{8} \\qquad p(\\text{jaune ou rouge}) = \\dfrac{6}{8} = \\dfrac{3}{4}',
        text: 'On pêche un canard sans regarder : les $8$ canards sont $8$ issues équiprobables. Trois sont jaunes, donc la probabilité de pêcher un canard jaune est $\\dfrac{3}{8}$. Pour « jaune ou rouge », il y a $3 + 3 = 6$ issues favorables.',
      },
      quiz: [
        {
          q: 'Une urne contient $4$ boules vertes et $6$ boules blanches, indiscernables au toucher. La probabilité de tirer une boule verte est…',
          options: ['$\\dfrac{4}{10}$', '$\\dfrac{4}{6}$', '$\\dfrac{1}{2}$'],
          why: '$4$ boules vertes sur $10$ boules.',
        },
        {
          q: 'On lance un dé équilibré à six faces. La probabilité d’obtenir un multiple de $3$ est…',
          options: ['$\\dfrac{2}{6}$', '$\\dfrac{3}{6}$', '$\\dfrac{1}{6}$'],
          why: 'Les issues favorables sont $3$ et $6$.',
        },
      ],
    },
    {
      id: 'contraire',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'L’événement contraire', subtitle: 'retirer à l’unité' },
      sheet: {
        title: 'La probabilité de l’événement contraire',
        summary:
          'L’événement contraire d’un événement $A$, noté « non $A$ », se réalise exactement quand $A$ ne se réalise pas. À eux deux, ils se partagent toutes les issues : la somme de leurs probabilités vaut $1$. Quand l’un est long à compter, on calcule l’autre et on le retire à $1$.',
        rule: 'p(\\text{non } A) = {{1}} - p(A)',
        hook: 'L’un et son contraire se complètent',
        example:
          'p(\\text{étoile}) = \\dfrac{3}{12} \\qquad p(\\text{pas d’étoile}) = 1 - \\dfrac{3}{12} = \\dfrac{9}{12}',
        trap: 'Changer aussi le dénominateur : seul le numérateur change',
        exam: 'Je nomme l’événement contraire, j’écris $1 - p(A)$, je calcule avec le même dénominateur',
        chip: '{{1}} - p(A)',
      },
      mistake: {
        title: 'Un contraire mal retiré',
        subtitle: 'une roue de $12$ parts égales, dont $3$ portent une étoile',
        wrongText: 'La probabilité de ne pas tomber sur une étoile est $\\dfrac{3}{9}$.',
        why: 'Les issues possibles restent les $12$ parts de la roue. On retire $\\dfrac{3}{12}$ à $1$, c’est-à-dire à $\\dfrac{12}{12}$.',
        rightText: 'La probabilité de ne pas tomber sur une étoile est $\\dfrac{9}{12}$.',
      },
      example: {
        title: 'La roue aux étoiles',
        subtitle: 'douze parts égales, trois étoiles',
        formula: '1 - \\dfrac{3}{12} = \\dfrac{12}{12} - \\dfrac{3}{12} = \\dfrac{9}{12} = \\dfrac{3}{4}',
        text: 'La probabilité de tomber sur une étoile est $\\dfrac{3}{12}$. « Ne pas tomber sur une étoile » est l’événement contraire : sa probabilité est $1 - \\dfrac{3}{12}$, soit $\\dfrac{9}{12}$, ou encore $\\dfrac{3}{4}$.',
      },
      quiz: [
        {
          q: 'Un événement a pour probabilité $\\dfrac{2}{5}$. Son événement contraire a pour probabilité…',
          options: ['$\\dfrac{3}{5}$', '$\\dfrac{2}{5}$', '$\\dfrac{5}{2}$'],
          why: '$\\dfrac{5}{5} - \\dfrac{2}{5}$.',
        },
        {
          q: 'On lance un dé équilibré à six faces. L’événement contraire de « obtenir $6$ » est…',
          options: ['« ne pas obtenir $6$ »', '« obtenir $1$ »', '« obtenir un nombre pair »'],
          why: 'Il se réalise chaque fois que $6$ ne sort pas.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'compter, à condition d’équiprobabilité',
    text: 'Je liste les issues et je vérifie qu’elles ont toutes autant de chances. Alors la probabilité d’un événement est le nombre d’issues favorables divisé par le nombre d’issues possibles. Pour l’événement contraire, je retire cette probabilité à $1$.',
    note: 'Une probabilité est toujours comprise entre $0$ et $1$.',
  },
  revision: {
    examples: [
      {
        tag: 'Les issues',
        lines: [
          'Une roue de $6$ parts égales : $3$ rouges, $2$ bleues, $1$ verte.',
          'Les trois couleurs ne sont pas équiprobables.',
          'Les six parts sont équiprobables.',
        ],
      },
      {
        tag: 'Compter',
        lines: [
          'Un bassin de $8$ canards, dont $3$ jaunes ; on en pêche un au hasard.',
          'Issues favorables : $3$. Issues possibles : $8$.',
          '$p(\\text{jaune}) = \\dfrac{3}{8}$.',
        ],
      },
      {
        tag: 'Le contraire',
        lines: [
          'Sur une roue de $12$ parts égales, $p(\\text{étoile}) = \\dfrac{3}{12}$.',
          '$p(\\text{pas d’étoile}) = 1 - \\dfrac{3}{12}$.',
          '$p(\\text{pas d’étoile}) = \\dfrac{9}{12}$, soit $\\dfrac{3}{4}$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Lister',
        level: 1,
        ask: 'On tire une lettre au hasard dans le mot « PROBA ». Combien d’issues cette expérience a-t-elle ?',
        solution: ['Les lettres sont P, R, O, B et A.', 'L’expérience a $5$ issues.'],
      },
      {
        title: 'Équiprobables ou non',
        level: 1,
        ask: 'Une roue a $10$ parts égales : $5$ vertes, $3$ jaunes, $2$ roses. Les trois couleurs sont-elles équiprobables ?',
        solution: ['Le vert occupe $5$ parts, le rose $2$ seulement.', 'Les couleurs ne sont pas équiprobables.'],
      },
      {
        title: 'Une probabilité',
        level: 2,
        ask: 'Sept cartons portent les nombres de $1$ à $7$. Léo en prend un sans regarder. Avec quelle probabilité son carton porte-t-il un nombre pair ?',
        solution: ['Les issues favorables sont $2$, $4$ et $6$.', 'La probabilité est $\\dfrac{3}{7}$.'],
      },
      {
        title: 'Deux couleurs',
        level: 3,
        ask: 'Une urne contient $6$ boules noires, $5$ boules blanches et $4$ boules grises, indiscernables au toucher. Mila en tire une : avec quelle probabilité est-elle noire ou grise ?',
        solution: [
          'Issues favorables : $6 + 4 = 10$. Issues possibles : $6 + 5 + 4 = 15$.',
          'La probabilité est $\\dfrac{10}{15}$, soit $\\dfrac{2}{3}$.',
        ],
      },
      {
        title: 'Le contraire',
        level: 4,
        ask: 'Dans un club, la probabilité qu’un membre choisi au hasard soit gaucher est $\\dfrac{3}{20}$. Avec quelle probabilité n’est-il pas gaucher ?',
        solution: ['C’est l’événement contraire.', '$1 - \\dfrac{3}{20} = \\dfrac{17}{20}$.'],
      },
      {
        title: 'Par le contraire',
        level: 5,
        ask: 'Un dé équilibré a vingt faces, de $1$ à $20$. Avec quelle probabilité la face obtenue n’est-elle pas un multiple de $5$ ?',
        solution: [
          'Les multiples de $5$ sont $5$, $10$, $15$ et $20$ : la probabilité d’en obtenir un est $\\dfrac{4}{20}$.',
          '$1 - \\dfrac{4}{20} = \\dfrac{16}{20}$, soit $\\dfrac{4}{5}$.',
        ],
      },
    ],
    brevet:
      'une probabilité se justifie — on dit pourquoi les issues sont équiprobables, on écrit le quotient des issues favorables par les issues possibles, on simplifie la fraction — et on conclut par une phrase.',
    next: 'La leçon suivante : « Deux tirages : le tableau à double entrée ».',
  },
  flat: {
    // « Le monde réglable »: ONE story for the chapter, « La fête du collège » (its road: world/places.js — a wheel of
    // colours, a duck pond, a wheel of stars). He WALKS from one stand to the next.
    world: 'tunable-world',
    worldName: 'La fête du collège',
    emoji: '🎡',
    minutes: 50,
    description:
      'Lister les issues d’une expérience aléatoire à une épreuve et repérer si elles sont équiprobables ; calculer une probabilité en comptant les issues favorables ; calculer la probabilité d’un événement contraire.',
    exclude: ['Les expériences à deux épreuves (leçon suivante)', 'Les fréquences observées et la simulation'],
    modules: {
      warm: {
        desc: 'Six questions éclair : reconnaître une issue, écrire une part en fraction, retirer une fraction à l’unité.',
      },
      issues: {
        slug: 'la-roue-des-couleurs',
        title: 'La roue des couleurs',
        desc: 'Une roue qu’on lance une fois : ses issues ont-elles toutes autant de chances ?',
        action: 'Je compare les chances',
        minutes: 12,
      },
      compter: {
        slug: 'la-peche-aux-canards',
        title: 'La pêche aux canards',
        desc: 'Un canard pêché au hasard : compter les issues favorables, puis toutes les issues.',
        action: 'Je compte les issues',
        minutes: 12,
      },
      contraire: {
        slug: 'la-roue-aux-etoiles',
        title: 'La roue aux étoiles',
        desc: 'Tomber sur une étoile, ou pas : l’événement contraire.',
        action: 'Je calcule le contraire',
        minutes: 10,
      },
      fiche: { desc: 'Les issues, le comptage, le contraire : un exemple pas à pas, les pièges, les mots.' },
      problem: {
        desc: 'Les badges de la fête, comme au brevet : lister, compter, passer par le contraire.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'issues',
          levels: [
            [1, 'issues'],
            [1.15, 'issues', 'equi'],
          ],
          names: ['Course : le nombre d’issues', 'Course : équiprobables ou non'],
          edge: 'Lister',
        },
        {
          key: 'compter',
          levels: [
            [1.1, 'proba'],
            [1.15, 'proba', 'union'],
          ],
          names: ['Course : favorables sur possibles', 'Course : deux couleurs'],
          edge: 'Compter',
        },
        { key: 'contraire', levels: [[1.1, 'contraire']], names: ['Course : le contraire'], edge: 'Retirer' },
      ],
      summary: {
        levels: [
          [1.15, ['issues', { key: 'issues' }], ['proba', { key: 'compter' }], ['contraire', { key: 'contraire' }]],
          [1.3, ['equi', { key: 'issues' }], ['union', { key: 'compter' }], ['contraire', { key: 'contraire' }]],
        ],
        names: ['Course : toute la fête', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le tour des stands',
      },
      notes: {
        issues: 'Des issues équiprobables ont toutes autant de chances : sur une roue, je compte les parts égales.',
        compter: 'Issues équiprobables : la probabilité est favorables sur possibles.',
        contraire: 'Un événement et son contraire : leurs probabilités se complètent.',
      },
    },
  },
};
