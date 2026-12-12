/**
 * THE SPEC of lesson `probabilite-une-epreuve` — its rules written ONCE. `npm run lesson:build --
 * probabilite-une-epreuve` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/story.js` — the story of its flat world « Le samedi des jeux » (`games-saturday`, on kit2d): a die's stickers
 * in a woodwork workshop, letter tiles on a rack at the médiathèque, a 20-faced die's ring in a role-play room —,
 * `world/waves.js` (the quick questions). Own numbers; no money, no bet: a die, a bag of tiles are experiments.
 * The keys follow the STORY: 🗝 issues (P1), 🗝 compter (P2), 🗝 contraire (P3).
 */
export default {
  id: 'probabilite-une-epreuve',
  concept: {
    title: 'Compter pour prévoir',
    subtitle: 'quand le hasard décide',
    text: 'Lancer un dé, tirer une tuile, piocher une gemme sans regarder : on ne sait pas ce qui va sortir. Pourtant, on peut dire quelle part de chances a chaque résultat. Il suffit de compter, à une condition : que les résultats comptés aient tous autant de chances.',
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
          'Une expérience aléatoire à une épreuve a plusieurs issues : on les liste toutes, sans en oublier. Ces issues sont équiprobables quand elles ont toutes autant de chances de se produire : les faces d’un dé équilibré, des tuiles ou des boules indiscernables au toucher. Les dessins d’un dé ne sont équiprobables que s’ils sont sur le même nombre de faces.',
        rule: '\\text{issues équiprobables} : {{\\text{autant de chances}}} \\text{ pour chacune}',
        hook: 'Autant de chances pour chaque issue',
        example: '\\text{dé équilibré à } 6 \\text{ faces} \\qquad 6 \\text{ issues équiprobables}',
        trap: 'Croire que trois animaux ont chacun une chance sur trois : cela dépend du nombre de faces de chacun',
        exam: 'J’écris la liste des issues, puis je justifie l’équiprobabilité : « le dé est équilibré », « les boules sont indiscernables au toucher »',
        chip: '{{\\text{équiprobables}}} = \\text{autant de chances}',
      },
      mistake: {
        title: 'Trois animaux, trois chances ?',
        subtitle: 'un dé équilibré à $6$ faces : $3$ lapins, $2$ tortues, $1$ renard',
        wrongText: 'Il y a trois animaux, donc chaque animal a une chance sur trois.',
        why: 'Le lapin est sur $3$ faces et le renard sur une seule : les animaux n’ont pas autant de chances. Ce sont les $6$ faces qui sont équiprobables.',
        rightText: 'Les trois animaux ne sont pas équiprobables ; les six faces le sont.',
      },
      example: {
        title: 'L’atelier des dés',
        subtitle: 'un dé équilibré à six faces, trois animaux',
        formula: '2 \\text{ lapins} \\qquad 2 \\text{ tortues} \\qquad 2 \\text{ renards}',
        text: 'Si on note l’animal, l’expérience a $3$ issues : lapin, tortue, renard. Chaque animal est sur $2$ faces des $6$ : elles sont équiprobables. Avec $3$ lapins, $2$ tortues et $1$ renard, elles ne le seraient plus ; les $6$ faces, elles, le restent.',
      },
      quiz: [
        {
          q: 'On lance un dé équilibré à six faces. Ses issues sont…',
          options: ['équiprobables', 'toutes différentes, donc pas équiprobables', 'au nombre de deux : pair, impair'],
          why: 'Le dé est équilibré : chaque face a autant de chances.',
        },
        {
          q: 'Un dé équilibré à $8$ faces porte $5$ étoiles et $3$ lunes. Les issues « étoile » et « lune »…',
          options: ['ne sont pas équiprobables', 'sont équiprobables', 'ont chacune une chance sur deux'],
          why: 'L’étoile est sur plus de faces que la lune.',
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
        example: '11 \\text{ tuiles, } 5 \\text{ consonnes} \\qquad p(\\text{consonne}) = \\dfrac{5}{11}',
        trap: 'Diviser par le nombre des autres issues : le dénominateur compte toutes les issues',
        exam: 'Je précise que les issues sont équiprobables, j’écris le quotient, puis je simplifie la fraction',
        chip: '\\dfrac{ {{\\text{favorables}}} }{ {{\\text{possibles}}} }',
      },
      mistake: {
        title: 'Le mauvais dénominateur',
        subtitle: 'les $11$ tuiles de MEDIATHEQUE, dont $5$ consonnes',
        wrongText: 'La probabilité de tirer une consonne est $\\dfrac{5}{6}$.',
        why: '$6$ est le nombre de voyelles. Les issues possibles sont toutes les tuiles du sac.',
        rightText: 'La probabilité de tirer une consonne est $\\dfrac{5}{11}$.',
      },
      example: {
        title: 'La table des mots',
        subtitle: 'les treize tuiles de JEUX DE SOCIETE',
        formula: 'p(\\text{E}) = \\dfrac{4}{13} \\qquad p(\\text{E ou S}) = \\dfrac{5}{13}',
        text: 'On tire une tuile sans regarder : les $13$ tuiles sont $13$ issues équiprobables. Quatre portent un E, donc la probabilité de tirer un E est $\\dfrac{4}{13}$. Pour « E ou S », il y a $4 + 1 = 5$ issues favorables.',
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
          'p(\\text{tomber}) = \\dfrac{6}{20} \\qquad p(\\text{franchir}) = 1 - \\dfrac{6}{20} = \\dfrac{14}{20}',
        trap: 'Changer aussi le dénominateur : seul le numérateur change',
        exam: 'Je nomme l’événement contraire, j’écris $1 - p(A)$, je calcule avec le même dénominateur',
        chip: '{{1}} - p(A)',
      },
      mistake: {
        title: 'Un contraire mal retiré',
        subtitle: 'un sac de $29$ gemmes, dont $10$ rubis',
        wrongText: 'La probabilité de ne pas tirer un rubis est $\\dfrac{10}{19}$.',
        why: 'Les issues possibles restent les $29$ gemmes du sac. On retire $\\dfrac{10}{29}$ à $1$, c’est-à-dire à $\\dfrac{29}{29}$.',
        rightText: 'La probabilité de ne pas tirer un rubis est $\\dfrac{19}{29}$.',
      },
      example: {
        title: 'La salle des aventuriers',
        subtitle: 'un dé à vingt faces, un pont à franchir avec au moins $8$',
        formula: '1 - \\dfrac{6}{20} = \\dfrac{20}{20} - \\dfrac{6}{20} = \\dfrac{14}{20}',
        text: 'Les faces de $1$ à $6$ font tomber : la probabilité de tomber est $\\dfrac{6}{20}$. « Franchir le pont » est l’événement contraire : sa probabilité est $1 - \\dfrac{6}{20}$, soit $\\dfrac{14}{20}$.',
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
          'Un dé équilibré à $6$ faces : $3$ lapins, $2$ tortues, $1$ renard.',
          'Les trois animaux ne sont pas équiprobables.',
          'Les six faces sont équiprobables.',
        ],
      },
      {
        tag: 'Compter',
        lines: [
          'Les $11$ tuiles de MEDIATHEQUE, dont $5$ consonnes ; on en tire une au hasard.',
          'Issues favorables : $5$. Issues possibles : $11$.',
          '$p(\\text{consonne}) = \\dfrac{5}{11}$.',
        ],
      },
      {
        tag: 'Le contraire',
        lines: [
          'Avec un dé à $20$ faces, $p(\\text{tomber}) = \\dfrac{6}{20}$.',
          '$p(\\text{franchir}) = 1 - \\dfrac{6}{20}$.',
          '$p(\\text{franchir}) = \\dfrac{14}{20}$.',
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
        ask: 'Un dé équilibré à $10$ faces porte $5$ soleils, $3$ lunes et $2$ étoiles. Les trois dessins sont-ils équiprobables ?',
        solution: [
          'Le soleil est sur $5$ faces, l’étoile sur $2$ seulement.',
          'Les dessins ne sont pas équiprobables.',
        ],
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
    // its own flat world on kit2d, « Le samedi des jeux »: a Saturday of games in town — the woodwork workshop, the
    // médiathèque's word table, the role-play room (the story: world/story.js). The modules' SLUGS stay (saved progress).
    world: 'games-saturday',
    worldName: 'Le samedi des jeux',
    emoji: '🎲',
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
        title: 'L’atelier des dés',
        desc: 'Des autocollants sur le patron d’un dé, plié puis lancé : ses issues ont-elles toutes autant de chances ?',
        action: 'Je compare les chances',
        minutes: 12,
      },
      compter: {
        slug: 'la-peche-aux-canards',
        title: 'La table des mots',
        desc: 'Un sac de tuiles versé, les bonnes tuiles posées sur un chevalet : favorables sur possibles.',
        action: 'Je compte les issues',
        minutes: 12,
      },
      contraire: {
        slug: 'la-roue-aux-etoiles',
        title: 'La salle des aventuriers',
        desc: 'Un dé à vingt faces en anneau : un événement et son contraire ferment le tour.',
        action: 'Je calcule le contraire',
        minutes: 10,
      },
      fiche: { desc: 'Les issues, le comptage, le contraire : un exemple pas à pas, les pièges, les mots.' },
      problem: {
        desc: 'Le défi de Clara et Ewen, comme au brevet : lister, compter, passer par le contraire.',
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
        names: ['Course : tout le samedi', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La tournée des tables',
      },
      notes: {
        issues: 'Des issues équiprobables ont toutes autant de chances : sur un dé, je compte les faces.',
        compter: 'Issues équiprobables : la probabilité est favorables sur possibles.',
        contraire: 'Un événement et son contraire : leurs probabilités se complètent.',
      },
    },
  },
};
