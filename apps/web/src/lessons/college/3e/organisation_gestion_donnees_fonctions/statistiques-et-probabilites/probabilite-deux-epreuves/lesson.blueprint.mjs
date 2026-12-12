/**
 * THE SPEC of lesson `probabilite-deux-epreuves` — its rules written ONCE. `npm run lesson:build --
 * probabilite-deux-epreuves` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/waves.js` (the quick questions) and `world/story.js` — the story of its flat world « La nouvelle sonnerie »
 * (`school-chime`, on kit2d): the music club composes the collège's new bell — a rack of bars and a frame of bells, a
 * minuet whose measures two dice choose, one wheel spun twice in the loge. Own numbers; no money, no bet; no tree —
 * double-entry tables only.
 * The keys follow the STORY: 🗝 tableau (P1), 🗝 cases (P2), 🗝 aumoins (P3).
 */
export default {
  id: 'probabilite-deux-epreuves',
  concept: {
    title: 'Deux hasards à la suite',
    subtitle: 'ne rien oublier, ne rien compter deux fois',
    text: 'Lancer deux dés, tourner deux roues, tirer deux jetons : chaque résultat est fait de deux résultats. Les imaginer de tête, c’est en oublier. Un tableau les range tous : une ligne pour le premier hasard, une colonne pour le second, une case pour chaque issue.',
  },
  recall: {
    title: 'Une probabilité en comptant',
    subtitle: 'ce que tu sais d’une seule épreuve',
    formula: 'p(A) = \\dfrac{\\text{issues favorables}}{\\text{issues possibles}}',
    text: 'Quand les issues d’une expérience ont toutes autant de chances, la probabilité d’un événement se calcule en comptant : les issues favorables, divisées par toutes les issues. Et la probabilité de l’événement contraire s’obtient en retirant ce nombre à $1$.',
    rule: {
      tag: 'Compter',
      lines: ['Issues équiprobables : favorables sur possibles.', 'Événement contraire : $1 - p(A)$.'],
    },
    example:
      'On lance un dé équilibré à six faces. La probabilité d’obtenir un multiple de $3$ est $\\dfrac{2}{6}$, soit $\\dfrac{1}{3}$ ; celle de ne pas en obtenir est $\\dfrac{4}{6}$.',
    task: {
      ask: 'Une roue a $8$ parts égales, dont $3$ vertes. Avec quelle probabilité s’arrête-t-elle sur une part qui n’est pas verte ?',
      solution: ['La probabilité du vert est $\\dfrac{3}{8}$.', '$1 - \\dfrac{3}{8} = \\dfrac{5}{8}$.'],
    },
  },
  keys: [
    {
      id: 'tableau',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Le tableau à double entrée', subtitle: 'une case pour chaque issue' },
      sheet: {
        title: 'Dresser le tableau de deux épreuves',
        summary:
          'Une expérience à deux épreuves enchaîne deux expériences aléatoires : une issue est formée des deux résultats, dans l’ordre. Pour les trouver toutes, on dresse un tableau à double entrée : une ligne par issue de la première épreuve, une colonne par issue de la seconde. Chaque case est une issue. Si les issues de chaque épreuve sont équiprobables, les cases le sont aussi.',
        rule: '\\text{issues} = {{\\text{lignes}}} \\times {{\\text{colonnes}}}',
        hook: 'Une ligne, une colonne, une case par issue',
        example: '3 \\text{ lames, } 5 \\text{ clochettes} \\qquad 3 \\times 5 = 15 \\text{ issues}',
        trap: 'Ajouter les lignes et les colonnes : le nombre de cases est leur produit',
        exam: 'Je trace le tableau, j’écris les issues de chaque épreuve en tête de ligne et de colonne, je remplis chaque case',
        chip: '{{\\text{lignes}}} \\times {{\\text{colonnes}}}',
      },
      mistake: {
        title: 'Des issues ajoutées',
        subtitle: 'une lame parmi $3$, puis une clochette parmi $5$',
        wrongText: 'Il y a $3 + 5 = 8$ sonneries possibles.',
        why: 'Chaque lame peut sonner avec chacune des $5$ clochettes : le tableau a $3$ lignes de $5$ cases.',
        rightText: 'Il y a $3 \\times 5 = 15$ sonneries possibles.',
      },
      example: {
        title: 'Le carillon',
        subtitle: 'une lame grave, puis une clochette',
        formula: '3 \\text{ lignes} \\times 5 \\text{ colonnes} = 15 \\text{ cases}',
        text: 'La première roue choisit une lame parmi $3$, la seconde une clochette parmi $5$. Le tableau a une ligne par lame et une colonne par clochette : ses $15$ cases sont les $15$ sonneries possibles, et elles ont toutes autant de chances.',
      },
      quiz: [
        {
          q: 'On lance une pièce, puis un dé à six faces. Le tableau des issues a…',
          options: ['$12$ cases', '$8$ cases', '$36$ cases'],
          why: '$2$ lignes de $6$ cases.',
        },
        {
          q: 'Dans le tableau de deux épreuves, une case représente…',
          options: ['une issue des deux épreuves', 'une issue de la première épreuve', 'un événement'],
          why: 'Elle croise un résultat de la première épreuve et un résultat de la seconde.',
        },
      ],
    },
    {
      id: 'cases',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Compter les cases', subtitle: 'favorables sur toutes les cases' },
      sheet: {
        title: 'Calculer une probabilité avec le tableau',
        summary:
          'Quand les cases du tableau sont équiprobables, la probabilité d’un événement se lit dans le tableau : on compte les cases qui réalisent l’événement, puis on divise par le nombre total de cases. Attention : ce sont les cases qui ont autant de chances, pas les résultats qu’on y lit. Avec deux dés, la somme $7$ occupe six cases et la somme $2$ une seule.',
        rule: 'p(A) = \\dfrac{ {{\\text{cases favorables}}} }{ {{\\text{toutes les cases}}} }',
        hook: 'Les cases favorables sur toutes les cases',
        example: '\\text{deux dés} \\qquad p(\\text{mesure } 7) = \\dfrac{6}{36} = \\dfrac{1}{6}',
        trap: 'Croire que toutes les sommes de deux dés ont autant de chances',
        exam: 'Je dresse le tableau, je repère les cases favorables, j’écris le quotient et je simplifie',
        chip: '\\dfrac{ {{\\text{favorables}}} }{ {{\\text{cases}}} }',
      },
      mistake: {
        title: 'Onze sommes, onze chances ?',
        subtitle: 'on lance deux dés et on ajoute leurs faces',
        wrongText: 'Les sommes vont de $2$ à $12$ : la probabilité d’obtenir $7$ est $\\dfrac{1}{11}$.',
        why: 'Les onze sommes n’ont pas autant de chances. Dans le tableau, la somme $7$ occupe $6$ des $36$ cases.',
        rightText: 'La probabilité d’obtenir $7$ est $\\dfrac{6}{36}$, soit $\\dfrac{1}{6}$.',
      },
      example: {
        title: 'Le menuet aux dés',
        subtitle: 'deux dés choisissent la mesure que joue le piano',
        formula: 'p(\\text{mesure } 7) = \\dfrac{6}{36} = \\dfrac{1}{6}',
        text: 'Le tableau des deux dés a $6$ lignes et $6$ colonnes : $36$ cases équiprobables. La mesure $7$ s’y lit six fois, sur une diagonale : $1 + 6$, $2 + 5$, $3 + 4$, $4 + 3$, $5 + 2$, $6 + 1$.',
      },
      quiz: [
        {
          q: 'On lance deux dés équilibrés à six faces. Le nombre de cases du tableau où la somme vaut $3$ est…',
          options: ['$2$', '$1$', '$3$'],
          why: '$1 + 2$ et $2 + 1$ sont deux cases différentes.',
        },
        {
          q: 'On lance deux dés équilibrés à six faces. La probabilité d’obtenir un double est…',
          options: ['$\\dfrac{6}{36}$', '$\\dfrac{1}{36}$', '$\\dfrac{6}{12}$'],
          why: 'Les six doubles occupent six cases sur $36$.',
        },
      ],
    },
    {
      id: 'aumoins',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Au moins une fois', subtitle: 'passer par « aucune fois »' },
      sheet: {
        title: '« Au moins une fois » par le contraire',
        summary:
          '« Au moins une fois » veut dire une fois ou deux fois : ses cases sont éparpillées dans le tableau. Son événement contraire, « aucune fois », est plus simple à compter. On calcule donc la probabilité de « aucune fois », puis on la retire à $1$.',
        rule: 'p(\\text{au moins une fois}) = {{1}} - p(\\text{aucune fois})',
        hook: 'Au moins une fois : le contraire d’aucune',
        example:
          'p(\\text{aucun la}) = \\dfrac{9}{16} \\qquad p(\\text{au moins un la}) = 1 - \\dfrac{9}{16} = \\dfrac{7}{16}',
        trap: 'Ne compter que les cases où l’issue sort une seule fois, en oubliant celle où elle sort deux fois',
        exam: 'Je nomme l’événement contraire, je calcule sa probabilité avec le tableau, puis je la retire à $1$',
        chip: '{{1}} - p(\\text{aucune fois})',
      },
      mistake: {
        title: 'Une case comptée deux fois',
        subtitle: 'une roue de $4$ notes, un seul la, tournée deux fois',
        wrongText:
          'Le la sort au premier tour dans $4$ cases et au second dans $4$ cases : la probabilité d’au moins un la est $\\dfrac{8}{16}$.',
        why: 'La case où le la sonne deux fois est comptée deux fois. Par le contraire : $9$ cases n’ont aucun la, il en reste $16 - 9 = 7$.',
        rightText: 'La probabilité d’entendre au moins un la est $\\dfrac{7}{16}$.',
      },
      example: {
        title: 'La loge de la sonnerie',
        subtitle: 'do, mi, sol, la : une roue tournée deux fois',
        formula: '1 - \\dfrac{9}{16} = \\dfrac{16}{16} - \\dfrac{9}{16} = \\dfrac{7}{16}',
        text: 'Le tableau des deux tours a $16$ cases. Les cases sans la forment un carré de $3$ lignes et $3$ colonnes : $9$ cases. Donc la probabilité de n’entendre aucun la est $\\dfrac{9}{16}$, et celle d’en entendre au moins un est $\\dfrac{7}{16}$.',
      },
      quiz: [
        {
          q: 'L’événement contraire de « obtenir au moins une fois pile en deux lancers » est…',
          options: ['« n’obtenir aucun pile »', '« obtenir deux fois pile »', '« obtenir une seule fois pile »'],
          why: 'Il se réalise quand pile ne sort ni au premier lancer ni au second.',
        },
        {
          q: 'Sur deux lancers, la probabilité de n’obtenir aucun $6$ est $\\dfrac{25}{36}$. Celle d’obtenir au moins un $6$ est…',
          options: ['$\\dfrac{11}{36}$', '$\\dfrac{25}{36}$', '$\\dfrac{12}{36}$'],
          why: '$\\dfrac{36}{36} - \\dfrac{25}{36}$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un tableau, puis on compte ses cases',
    text: 'Pour deux épreuves, je dresse le tableau à double entrée : une ligne par issue de la première, une colonne par issue de la seconde. Ses cases sont équiprobables : la probabilité d’un événement est le nombre de cases favorables divisé par le nombre de cases. Pour « au moins une fois », je passe par « aucune fois ».',
    note: 'Ce sont les cases qui ont autant de chances, pas les résultats qu’on y lit.',
  },
  revision: {
    examples: [
      {
        tag: 'Le tableau',
        lines: [
          'Une lame parmi $3$, puis une clochette parmi $5$.',
          'Le tableau a $3$ lignes et $5$ colonnes.',
          '$3 \\times 5 = 15$ issues équiprobables.',
        ],
      },
      {
        tag: 'Les cases',
        lines: [
          'Deux dés choisissent la mesure du menuet.',
          'La somme $7$ occupe $6$ cases sur $36$.',
          '$p(\\text{mesure } 7) = \\dfrac{6}{36}$, soit $\\dfrac{1}{6}$.',
        ],
      },
      {
        tag: 'Au moins une fois',
        lines: [
          'Une roue de $4$ notes, un seul la, tournée deux fois.',
          '$p(\\text{aucun la}) = \\dfrac{9}{16}$.',
          '$p(\\text{au moins un la}) = 1 - \\dfrac{9}{16} = \\dfrac{7}{16}$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Les cases',
        level: 1,
        ask: 'Mila tourne une roue de $5$ parts égales, puis lance une pièce. Combien de cases le tableau de ses deux épreuves a-t-il ?',
        solution: ['Le tableau a $5$ lignes et $2$ colonnes.', '$5 \\times 2 = 10$ cases.'],
      },
      {
        title: 'Deux fois la même',
        level: 1,
        ask: 'Noé lance deux fois une pièce équilibrée. Combien de cases de son tableau montrent deux résultats identiques ?',
        solution: ['Les cases « pile, pile » et « face, face ».', '$2$ cases sur $4$.'],
      },
      {
        title: 'Une somme',
        level: 2,
        ask: 'Deux roues identiques portent les nombres $1$, $2$ et $3$ sur trois parts égales. Zoé les tourne et ajoute. Avec quelle probabilité trouve-t-elle $4$ ?',
        solution: [
          'Les cases favorables : $1 + 3$, $2 + 2$, $3 + 1$.',
          'La probabilité est $\\dfrac{3}{9}$, soit $\\dfrac{1}{3}$.',
        ],
      },
      {
        title: 'Un double',
        level: 3,
        ask: 'Sami lance deux dés tétraédriques dont les faces portent $1$, $2$, $3$ et $4$. Avec quelle probabilité les deux dés montrent-ils le même nombre ?',
        solution: [
          'Le tableau a $4 \\times 4 = 16$ cases, dont $4$ doubles.',
          'La probabilité est $\\dfrac{4}{16}$, soit $\\dfrac{1}{4}$.',
        ],
      },
      {
        title: 'Aucune fois',
        level: 4,
        ask: 'Une roue a $5$ parts égales, dont $2$ rouges. Lina la lance deux fois. Avec quelle probabilité le rouge ne sort-il à aucun des deux lancers ?',
        solution: [
          'Les cases sans rouge : $3$ lignes de $3$ cases, soit $9$ cases.',
          'La probabilité est $\\dfrac{9}{25}$.',
        ],
      },
      {
        title: 'Au moins une fois',
        level: 5,
        ask: 'Avec la même roue lancée deux fois, avec quelle probabilité le rouge sort-il au moins une fois ?',
        solution: ['C’est le contraire de « aucune fois le rouge ».', '$1 - \\dfrac{9}{25} = \\dfrac{16}{25}$.'],
      },
    ],
    brevet:
      'le tableau à double entrée se trace sur la copie — on y écrit les issues de chaque épreuve, on entoure les cases favorables, on écrit le quotient et on simplifie — et l’on conclut par une phrase.',
    next: 'La leçon suivante : « Simuler le hasard : fréquences et probabilité ».',
  },
  flat: {
    // its own flat world on kit2d, « La nouvelle sonnerie »: the music club composes the collège's new bell — the music
    // room, the « salle polyvalente », the loge (the story: world/story.js). The modules' SLUGS stay (saved progress).
    world: 'school-chime',
    worldName: 'La nouvelle sonnerie',
    emoji: '🔔',
    minutes: 50,
    description:
      'Au collège, composer la nouvelle sonnerie avec le hasard : ranger toutes les sonneries dans un tableau à double entrée, compter les cases favorables au menuet aux dés, passer par « aucune fois » pour « au moins une fois ».',
    exclude: ['Les arbres de probabilités (hors programme du collège)', 'Les fréquences observées et la simulation'],
    modules: {
      warm: {
        desc: 'Six questions éclair : une probabilité en comptant, les cases d’un tableau, une fraction retirée à l’unité.',
      },
      tableau: {
        slug: 'le-photomaton',
        title: 'Le carillon',
        desc: 'Une lame grave, puis une clochette : ranger toutes les sonneries dans un tableau.',
        action: 'Je dresse le tableau',
        minutes: 12,
      },
      cases: {
        slug: 'les-des-geants',
        title: 'Le menuet aux dés',
        desc: 'Deux dés choisissent la mesure : compter les cases de chaque pupitre.',
        action: 'Je compte les cases',
        minutes: 12,
      },
      aumoins: {
        slug: 'deux-lancers-de-roue',
        title: 'La loge de la sonnerie',
        desc: 'Au moins une note aiguë : poser le feutre sur les cases qui n’en ont aucune.',
        action: 'Je passe par le contraire',
        minutes: 10,
      },
      fiche: {
        desc: 'Le tableau, les cases favorables, « au moins une fois » : un exemple pas à pas, les pièges, les mots.',
      },
      problem: {
        desc: 'Les deux sacs de jetons, comme au brevet : dresser le tableau, compter, passer par le contraire.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'tableau',
          levels: [
            [1, 'cases'],
            [1.15, 'cases', 'double'],
          ],
          names: ['Course : les cases du tableau', 'Course : cases et doubles'],
          edge: 'Dresser',
        },
        {
          key: 'cases',
          levels: [
            [1.1, 'somme'],
            [1.15, 'somme', 'double'],
          ],
          names: ['Course : une somme', 'Course : sommes et doubles'],
          edge: 'Compter',
        },
        {
          key: 'aumoins',
          levels: [
            [1.1, 'aumoins'],
            [1.15, 'aucun', 'aumoins'],
          ],
          names: ['Course : au moins une fois', 'Course : aucune, au moins une'],
          edge: 'Retirer',
        },
      ],
      summary: {
        levels: [
          [1.15, ['cases', { key: 'tableau' }], ['somme', { key: 'cases' }], ['aumoins', { key: 'aumoins' }]],
          [1.3, ['double', { key: 'tableau' }], ['somme', { key: 'cases' }], ['aucun', { key: 'aumoins' }]],
        ],
        names: ['Course : toute la sonnerie', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le tour du collège',
      },
      notes: {
        tableau: 'Deux épreuves : une ligne par issue de la première, une colonne par issue de la seconde.',
        cases: 'Les cases sont équiprobables : la probabilité est cases favorables sur toutes les cases.',
        aumoins: '« Au moins une fois » est le contraire de « aucune fois » : je retire à $1$.',
      },
    },
  },
};
