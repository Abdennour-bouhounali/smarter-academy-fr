/**
 * THE SPEC of lesson `frequence-et-probabilite` — its rules written ONCE. `npm run lesson:build --
 * frequence-et-probabilite` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/places.js` (the road: the maths club's spreadsheet, the automatic thrower, the mystery dice),
 * `world/waves.js` (the quick questions). Own numbers; no money, no bet.
 * The keys follow the STORY: 🗝 simuler (P1), 🗝 stabiliser (P2), 🗝 juger (P3).
 */
export default {
  id: 'frequence-et-probabilite',
  concept: {
    title: 'Faire jouer une machine',
    subtitle: 'des milliers d’essais en un instant',
    text: 'Lancer un dé mille fois à la main prendrait une heure. Un tableur ou un programme le fait en un instant : il tire des nombres au hasard, avec les mêmes chances que le dé. On peut alors regarder ce que devient la fréquence quand les essais sont très nombreux, et la comparer à la probabilité.',
  },
  recall: {
    title: 'Fréquence et probabilité',
    subtitle: 'ce qu’on observe, ce qu’on attend',
    formula: '\\text{fréquence} = \\dfrac{\\text{effectif}}{\\text{effectif total}}',
    text: 'La fréquence se calcule après coup, sur ce qui s’est passé : le nombre de fois où l’issue est sortie, divisé par le nombre d’essais. La probabilité se calcule avant, en comptant : les issues favorables divisées par les issues possibles, quand elles ont toutes autant de chances.',
    rule: {
      tag: 'Deux nombres',
      lines: ['La fréquence : ce qu’on observe.', 'La probabilité : ce qu’on attend.'],
    },
    example:
      'Une roue a $5$ parts égales, dont $2$ vertes : la probabilité du vert est $\\dfrac{2}{5}$. Sur $50$ lancers, le vert sort $23$ fois : sa fréquence est $\\dfrac{23}{50} = \\dfrac{46}{100}$, soit $46\\,\\%$.',
    task: {
      ask: 'Sur $25$ lancers d’un dé, le $6$ sort $4$ fois. Quelle est la fréquence du $6$, en pourcentage ?',
      solution: ['La fréquence est $\\dfrac{4}{25}$.', '$\\dfrac{4}{25} = \\dfrac{16}{100}$, soit $16\\,\\%$.'],
    },
  },
  keys: [
    {
      id: 'simuler',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Simuler une expérience', subtitle: 'des nombres tirés au hasard' },
      sheet: {
        title: 'Simuler avec un tableur ou un programme',
        summary:
          'Simuler une expérience aléatoire, c’est la remplacer par des nombres qu’une machine tire au hasard, avec les mêmes chances. Dans un tableur, la fonction ALEA.ENTRE.BORNES tire un nombre entier entre deux bornes ; dans un programme, c’est le bloc « nombre aléatoire entre … et … ». On tire autant de nombres que l’expérience a d’issues équiprobables, puis on décide quels nombres jouent chaque issue.',
        rule: '\\text{un nombre au hasard entre } {{1}} \\text{ et } {{\\text{le nombre d’issues}}}',
        hook: 'Autant de nombres que d’issues, les mêmes chances',
        example:
          '\\text{roue de } 10 \\text{ parts, } 3 \\text{ rouges} \\qquad \\text{rouge si nombre tiré} \\leqslant 3',
        trap: 'Tirer entre $0$ et $6$ pour un dé : le $0$ ne correspond à aucune face',
        exam: 'J’écris la formule ou le bloc avec ses deux bornes, et je dis quels nombres jouent chaque issue',
        chip: '\\text{entre } {{1}} \\text{ et } {{n}}',
      },
      mistake: {
        title: 'Une borne de trop',
        subtitle: 'simuler le lancer d’un dé à six faces',
        wrongText: 'Je tire un nombre entier au hasard entre $0$ et $6$.',
        why: 'Cela fait sept nombres possibles, et le $0$ ne correspond à aucune face : les chances ne sont plus celles du dé.',
        rightText: 'Je tire un nombre entier au hasard entre $1$ et $6$.',
      },
      example: {
        title: 'Le poste du tableur',
        subtitle: 'une roue de dix parts égales, trois rouges',
        formula: '1 \\leqslant \\text{nombre tiré} \\leqslant 10 \\qquad \\text{rouge si nombre tiré} \\leqslant 3',
        text: 'La roue a $10$ parts égales : le tableur tire un nombre entier au hasard entre $1$ et $10$. Trois parts sont rouges : on décide que les nombres $1$, $2$ et $3$ affichent « rouge ». La cellule a $3$ chances sur $10$ d’afficher « rouge », comme la roue.',
      },
      quiz: [
        {
          q: 'Pour simuler le lancer d’une pièce équilibrée, on peut tirer un nombre entier au hasard entre…',
          options: ['$1$ et $2$', '$0$ et $2$', '$1$ et $6$'],
          why: 'Deux nombres pour deux issues qui ont autant de chances.',
        },
        {
          q: 'Une roue a $5$ parts égales, dont $2$ bleues. On tire un nombre entre $1$ et $5$. Le bleu peut être joué par…',
          options: ['les nombres $1$ et $2$', 'le nombre $2$ seulement', 'les nombres de $1$ à $5$'],
          why: 'Deux nombres sur cinq, comme deux parts sur cinq.',
        },
      ],
    },
    {
      id: 'stabiliser',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'La fréquence se stabilise', subtitle: 'quand les essais sont nombreux' },
      sheet: {
        title: 'La fréquence se rapproche de la probabilité',
        summary:
          'La fréquence d’une issue est le nombre de fois où elle sort, divisé par le nombre d’essais. Sur peu d’essais, elle saute beaucoup et peut être loin de la probabilité. Quand on répète l’expérience un très grand nombre de fois, elle bouge de moins en moins : elle se stabilise autour de la probabilité de l’issue.',
        rule: '\\text{fréquence} = \\dfrac{ {{\\text{nombre de sorties}}} }{ {{\\text{nombre d’essais}}} }',
        hook: 'Beaucoup d’essais : la fréquence se pose',
        example: '\\dfrac{8}{10} = 0{,}8 \\qquad \\dfrac{490}{1\\,000} = 0{,}49 \\qquad p(\\text{pile}) = 0{,}5',
        trap: 'Prendre la fréquence observée sur quelques essais pour la probabilité',
        exam: 'Je calcule la fréquence, je précise le nombre d’essais, puis je la compare à la probabilité',
        chip: '\\dfrac{ {{\\text{sorties}}} }{ {{\\text{essais}}} }',
      },
      mistake: {
        title: 'Dix lancers suffisent ?',
        subtitle: 'une pièce lancée dix fois : huit fois « pile »',
        wrongText: 'La probabilité d’obtenir « pile » avec cette pièce est $80\\,\\%$.',
        why: 'Dix lancers sont trop peu : la fréquence saute encore beaucoup. Sur mille lancers de la même pièce, elle vaut $49\\,\\%$.',
        rightText:
          'La fréquence de « pile » est $80\\,\\%$ sur ces dix lancers ; elle se stabilise vers $50\\,\\%$ quand les lancers sont nombreux.',
      },
      example: {
        title: 'Une pièce lancée mille fois',
        subtitle: 'une pièce, mille lancers',
        formula: '\\dfrac{490}{1\\,000} = 0{,}49 \\approx 0{,}5',
        text: 'Après $10$ lancers, « pile » est sorti $8$ fois : $80\\,\\%$. Après $100$ lancers, $47$ fois : $47\\,\\%$. Après $1\\,000$ lancers, $490$ fois : $49\\,\\%$. La fréquence saute au début, puis elle se pose près de la probabilité, $50\\,\\%$.',
      },
      quiz: [
        {
          q: 'Sur $200$ lancers d’une roue, le vert sort $58$ fois. La fréquence du vert est…',
          options: ['$29\\,\\%$', '$58\\,\\%$', '$42\\,\\%$'],
          why: '$\\dfrac{58}{200} = \\dfrac{29}{100}$.',
        },
        {
          q: 'Une roue a $4$ parts égales, dont une jaune. Sur $10\\,000$ lancers, la fréquence du jaune sera proche de…',
          options: ['$25\\,\\%$', '$4\\,\\%$', '$50\\,\\%$'],
          why: 'Elle se stabilise autour de la probabilité, $\\dfrac{1}{4}$.',
        },
      ],
    },
    {
      id: 'juger',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Juger un modèle', subtitle: 'ce qu’on observe contre ce qu’on attend' },
      sheet: {
        title: 'Comparer les fréquences aux probabilités',
        summary:
          'Un modèle dit quelles chances on attend : pour un dé équilibré, chaque face a la probabilité $\\dfrac{1}{6}$. Pour le juger, on lance un grand nombre de fois et on compare les fréquences observées aux probabilités du modèle. De petits écarts sont dus au hasard. Un grand écart, sur beaucoup de lancers, met le modèle en doute.',
        rule: '\\text{effectif attendu} = {{\\text{probabilité}}} \\times {{\\text{nombre de lancers}}}',
        hook: 'Petit écart : le hasard. Grand écart : le doute',
        example: '600 \\text{ lancers d’un dé} \\qquad \\dfrac{1}{6} \\times 600 = 100 \\text{ par face}',
        trap: 'Rejeter le modèle parce que les effectifs ne sont pas exactement ceux attendus',
        exam: 'Je calcule l’effectif attendu, je le compare à l’effectif observé, puis je conclus par une phrase prudente',
        chip: '{{\\text{probabilité}}} \\times {{\\text{lancers}}}',
      },
      mistake: {
        title: 'Pas exactement cent',
        subtitle: 'un dé lancé $600$ fois : le $2$ sort $104$ fois',
        wrongText: 'Le $2$ devait sortir $100$ fois : ce dé n’est pas équilibré.',
        why: 'Un modèle n’annonce pas des effectifs exacts. Un écart de $4$ sur $100$ est un petit écart, dû au hasard.',
        rightText: 'Ces lancers sont compatibles avec un dé équilibré.',
      },
      example: {
        title: 'Le contrôle d’un dé',
        subtitle: 'six cents lancers d’un dé imprimé',
        formula: '\\dfrac{163}{600} \\approx 27\\,\\% \\qquad \\dfrac{1}{6} \\approx 17\\,\\%',
        text: 'Chaque face est attendue environ $100$ fois. Cinq faces sortent entre $84$ et $91$ fois, mais le $4$ sort $163$ fois. Sa fréquence est loin de la probabilité du modèle : ce dé n’est sans doute pas équilibré.',
      },
      quiz: [
        {
          q: 'Une roue équilibrée de $5$ parts égales est lancée $400$ fois. Chaque part est attendue environ…',
          options: ['$80$ fois', '$5$ fois', '$395$ fois'],
          why: '$400 \\div 5 = 80$.',
        },
        {
          q: 'Un dé est lancé $600$ fois ; le $5$ sort $171$ fois. On peut penser que…',
          options: ['le dé n’est pas équilibré', 'le dé est équilibré', 'le $5$ sortira moins souvent ensuite'],
          why: '$171$ est très loin des $100$ fois attendues.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'simuler, répéter, comparer',
    text: 'Je simule une expérience avec des nombres tirés au hasard, qui ont les mêmes chances. Je la répète un très grand nombre de fois : la fréquence d’une issue se stabilise autour de sa probabilité. Pour juger un modèle, je compare les fréquences observées aux probabilités attendues.',
    note: 'De petits écarts sont dus au hasard ; un grand écart sur beaucoup d’essais met le modèle en doute.',
  },
  revision: {
    examples: [
      {
        tag: 'Simuler',
        lines: [
          'Une roue de $10$ parts égales, dont $3$ rouges.',
          'On tire un nombre entier au hasard entre $1$ et $10$.',
          'La roue donne « rouge » si le nombre tiré est inférieur ou égal à $3$.',
        ],
      },
      {
        tag: 'La fréquence',
        lines: [
          'Une pièce : $8$ fois « pile » sur $10$ lancers, soit $80\\,\\%$.',
          'Puis $490$ fois sur $1\\,000$ lancers, soit $49\\,\\%$.',
          'La fréquence se stabilise autour de $p(\\text{pile}) = 50\\,\\%$.',
        ],
      },
      {
        tag: 'Le modèle',
        lines: [
          'Un dé lancé $600$ fois : chaque face est attendue environ $100$ fois.',
          'Le $4$ sort $163$ fois : $\\dfrac{163}{600} \\approx 27\\,\\%$.',
          'C’est loin de $\\dfrac{1}{6} \\approx 17\\,\\%$ : le modèle est mis en doute.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Les bornes',
        level: 1,
        ask: 'Lina veut simuler une roue de $12$ parts égales numérotées de $1$ à $12$. Entre quelles bornes son tableur doit-il tirer un nombre entier ?',
        solution: ['Une part par nombre, de $1$ à $12$.', 'Les bornes sont $1$ et $12$.'],
      },
      {
        title: 'Une fréquence',
        level: 1,
        ask: 'Sur $50$ tirages simulés, le rouge sort $17$ fois. Quelle fréquence du rouge observe-t-on, en pourcentage ?',
        solution: ['La fréquence est $\\dfrac{17}{50}$.', '$\\dfrac{17}{50} = \\dfrac{34}{100}$, soit $34\\,\\%$.'],
      },
      {
        title: 'Une couleur',
        level: 2,
        ask: 'Une roue a $8$ parts égales, dont $5$ jaunes. Noé tire un nombre entier au hasard entre $1$ et $8$. Jusqu’à quel nombre doit-il annoncer « jaune » ?',
        solution: ['Cinq parts jaunes : cinq nombres pour le jaune.', 'Il annonce « jaune » jusqu’à $5$.'],
      },
      {
        title: 'Où elle se pose',
        level: 3,
        ask: 'Un sac contient $20$ jetons, dont $9$ noirs. On simule $5\\,000$ tirages avec remise. Vers quel pourcentage la fréquence du noir finit-elle par se poser ?',
        solution: [
          'Elle se stabilise autour de la probabilité du noir, $\\dfrac{9}{20}$.',
          '$\\dfrac{9}{20} = \\dfrac{45}{100}$, soit $45\\,\\%$.',
        ],
      },
      {
        title: 'L’effectif attendu',
        level: 4,
        ask: 'Une roue équilibrée de $8$ parts égales est lancée $2\\,000$ fois. Combien de fois chaque part est-elle attendue, environ ?',
        solution: ['Les parts se partagent également les lancers.', '$2\\,000 \\div 8 = 250$ fois environ.'],
      },
      {
        title: 'Le modèle tient-il ?',
        level: 5,
        ask: 'Sami lance $300$ fois un dé à six faces : le $1$ sort $96$ fois. Combien de fois l’attendait-on avec un dé équilibré, et que peut-on en penser ?',
        solution: [
          'On attendait chaque face environ $300 \\div 6 = 50$ fois.',
          '$96$ est presque le double de $50$ : le dé n’est sans doute pas équilibré.',
        ],
      },
    ],
    brevet:
      'on écrit le calcul de la fréquence — le nombre de sorties divisé par le nombre d’essais —, on la compare à la probabilité, et l’on conclut par une phrase prudente : « sans doute », « on peut penser que ».',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // its own flat world on kit2d, « Le fablab du collège »: the 3e make the 5e's kit of games — the spreadsheet's desk,
    // the bag of golden tokens, the control of the printed dice (the story: world/story.js). The modules' SLUGS stay
    // (saved progress).
    world: 'school-fablab',
    worldName: 'Le fablab du collège',
    emoji: '📈',
    minutes: 50,
    description:
      'Simuler une expérience aléatoire avec un tableur ou un programme ; observer que la fréquence d’une issue se stabilise quand les essais sont nombreux ; comparer des fréquences observées aux probabilités pour juger un modèle.',
    exclude: ['L’intervalle de fluctuation (lycée)', 'Les arbres de probabilités (hors programme du collège)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : une fréquence, une probabilité en comptant, une fraction d’un nombre.',
      },
      simuler: {
        slug: 'le-tableur-du-club',
        title: 'Le poste du tableur',
        desc: 'Un tableur joue le dé et les roues du kit : régler les bornes, puis les nombres d’une couleur.',
        action: 'Je règle la simulation',
        minutes: 12,
      },
      stabiliser: {
        slug: 'le-lanceur-automatique',
        title: 'Le sac des jetons d’or',
        desc: 'Dix tirages à la main, puis les fiches de la classe et dix mille tirages : la fréquence saute, puis se pose.',
        action: 'Je suis la fréquence',
        minutes: 12,
      },
      juger: {
        slug: 'le-de-mystere',
        title: 'Le contrôle des dés',
        desc: 'Le secoueur lance les dés imprimés : comparer ce qu’on observe à ce qu’on attend, au kit ou à réimprimer.',
        action: 'Je juge le modèle',
        minutes: 10,
      },
      fiche: {
        desc: 'Simuler, la fréquence qui se stabilise, juger un modèle : un exemple pas à pas, les pièges, les mots.',
      },
      problem: {
        desc: 'La roue du club, comme au brevet : régler sa simulation, calculer une fréquence, juger la vraie roue.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'simuler',
          levels: [
            [1, 'bornes'],
            [1.15, 'bornes', 'code'],
          ],
          names: ['Course : les bornes', 'Course : bornes et couleurs'],
          edge: 'Simuler',
        },
        {
          key: 'stabiliser',
          levels: [
            [1.1, 'frequence'],
            [1.15, 'frequence', 'stable'],
          ],
          names: ['Course : une fréquence', 'Course : la fréquence se pose'],
          edge: 'Répéter',
        },
        {
          key: 'juger',
          levels: [
            [1.1, 'attendu'],
            [1.15, 'attendu', 'ecart'],
          ],
          names: ['Course : l’effectif attendu', 'Course : petit ou grand écart'],
          edge: 'Comparer',
        },
      ],
      summary: {
        levels: [
          [1.15, ['bornes', { key: 'simuler' }], ['frequence', { key: 'stabiliser' }], ['attendu', { key: 'juger' }]],
          [1.3, ['code', { key: 'simuler' }], ['stable', { key: 'stabiliser' }], ['ecart', { key: 'juger' }]],
        ],
        names: ['Course : tout le fablab', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le tour du fablab',
      },
      notes: {
        simuler: 'Simuler : autant de nombres tirés au hasard que d’issues, avec les mêmes chances.',
        stabiliser: 'Sur beaucoup d’essais, la fréquence se stabilise autour de la probabilité.',
        juger: 'Petit écart : le hasard. Grand écart sur beaucoup de lancers : le modèle est mis en doute.',
      },
    },
  },
};
