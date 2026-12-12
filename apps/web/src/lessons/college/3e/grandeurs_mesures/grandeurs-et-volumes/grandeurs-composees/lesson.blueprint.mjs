/**
 * THE SPEC of lesson `grandeurs-composees` — its rules written ONCE.
 * `npm run lesson:build -- grandeurs-composees` compiles it into the knowledge sheets, the revision page, the
 * exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/story.js` (its own flat world « Les jeunes sapeurs-pompiers », `fire-cadets` — the big
 * ladder, the tank, the magnet board), `world/waves.js` (the quick questions). Own numbers; no money.
 * The keys follow the STORY: 🗝 composee (P1), 🗝 mesure (P2), 🗝 unites (P3).
 */
export default {
  id: 'grandeurs-composees',
  concept: {
    title: 'Vitesse, débit, masse volumique',
    subtitle: 'des grandeurs obtenues en divisant une mesure par une autre',
    text: 'Une vitesse est une distance divisée par une durée ; un débit, un volume divisé par une durée ; une masse volumique, une masse divisée par un volume. Leur unité se lit comme le calcul : des mètres par seconde, des litres par minute, des grammes par litre. Connaître une de ces grandeurs permet de retrouver une distance, une durée ou un volume, et les unités disent si le calcul est cohérent.',
  },
  recall: {
    title: 'Deux grandeurs proportionnelles',
    subtitle: 'à vitesse constante, la distance est proportionnelle à la durée',
    formula: 'd = v \\times t',
    text: 'Quand un mouvement se fait à vitesse constante, la distance parcourue est proportionnelle à la durée : en deux fois plus de temps, on va deux fois plus loin. La vitesse est le coefficient de proportionnalité.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Une vitesse de $4$ m/s : $4$ mètres parcourus à chaque seconde.',
        'Un débit de $12$ L/min : $12$ litres qui s’écoulent à chaque minute.',
      ],
    },
    example:
      'Un cycliste roule à $5$ m/s. En $60$ s, il parcourt $5 \\times 60 = 300$ m. Pour parcourir $450$ m, il lui faut $450 \\div 5 = 90$ s.',
    task: {
      ask: 'Un robinet a un débit de $9$ L/min. Quel volume d’eau coule en $7$ min ?',
      solution: ['À chaque minute, $9$ litres s’écoulent.', 'En $7$ min : $9 \\times 7 = 63$ L.'],
    },
  },
  keys: [
    {
      id: 'composee',
      point: 'P1',
      kind: 'relationship',
      type: 'formules',
      link: 'D’abord',
      card: { title: 'Une grandeur quotient', subtitle: 'une mesure divisée par une autre, et son unité' },
      sheet: {
        title: 'Calculer une vitesse, un débit ou une masse volumique',
        summary:
          'Ces trois grandeurs sont des quotients. La vitesse moyenne est la distance divisée par la durée ; le débit, le volume écoulé divisé par la durée ; la masse volumique, la masse divisée par le volume. L’unité du résultat se construit comme le calcul : des mètres divisés par des secondes donnent des mètres par seconde, notés m/s. On choisit des unités adaptées à la situation : km/h pour une voiture, L/min pour un robinet, g/L ou kg/m³ pour un matériau.',
        rule: 'v = {{\\dfrac{d}{t}}} \\qquad D = {{\\dfrac{V}{t}}} \\qquad \\rho = {{\\dfrac{m}{V}}}',
        hook: 'Une mesure divisée par une autre : l’unité se lit « par »',
        example: '90 \\text{ m en } 3 \\text{ min} \\quad\\longrightarrow\\quad v = \\dfrac{90}{3} = 30 \\text{ m/min}',
        trap: 'Diviser dans le mauvais sens, ou donner le résultat sans son unité composée',
        exam: 'J’écris le quotient avec les unités des deux mesures, puis le résultat avec son unité composée',
        chip: '\\dfrac{90 \\text{ m}}{3 \\text{ min}} = {{30 \\text{ m/min}}}',
      },
      mistake: {
        title: 'Un quotient à l’envers',
        subtitle: 'une pompe verse $240$ L en $8$ min',
        wrongText: 'Débit : $8 \\div 240 \\approx 0{,}03$ L/min.',
        why: 'Ce quotient divise des minutes par des litres : il donne le temps nécessaire pour un litre, en min/L.',
        rightText: 'Le débit est le volume divisé par la durée : $240 \\div 8 = 30$ L/min.',
      },
      example: {
        title: 'La tournée des mesures',
        subtitle: 'une bouée portée par le courant de la rivière',
        formula: 'v = \\dfrac{90 \\text{ m}}{3 \\text{ min}} = 30 \\text{ m/min}',
        text: 'La bouée a parcouru $90$ mètres en $3$ minutes. La distance divisée par la durée donne sa vitesse : $30$ mètres à chaque minute.',
      },
      quiz: [
        {
          q: 'Un nageur parcourt $100$ m en $80$ s. Sa vitesse moyenne se calcule par…',
          options: ['$100 \\div 80$', '$80 \\div 100$', '$100 \\times 80$'],
          why: 'Une vitesse est une distance divisée par une durée.',
        },
        {
          q: 'On divise une masse en grammes par un volume en litres. Le résultat est en…',
          options: ['g/L', 'L/g', 'g·L'],
          why: 'L’unité se construit comme le calcul : des grammes divisés par des litres.',
        },
      ],
    },
    {
      id: 'mesure',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Retrouver une mesure', subtitle: 'multiplier ou diviser par la grandeur composée' },
      sheet: {
        title: 'Calculer une distance, une durée ou un volume à partir d’une grandeur composée',
        summary:
          'Une vitesse de $30$ m/min signifie $30$ mètres à chaque minute. Pour une distance, on multiplie la vitesse par la durée ; pour une durée, on divise la distance par la vitesse. Il en va de même avec un débit : le volume est le débit multiplié par la durée, la durée est le volume divisé par le débit. Avec une masse volumique, la masse est la masse volumique multipliée par le volume, et le volume est la masse divisée par la masse volumique. Les unités des données doivent s’accorder avec celle de la grandeur composée.',
        rule: 'd = v {{\\times}} t \\qquad t = d {{\\div}} v',
        hook: 'Distance ou volume : je multiplie. Durée : je divise',
        example:
          '30 \\text{ L/min} \\times 12 \\text{ min} = 360 \\text{ L} \\qquad 360 \\text{ L} \\div 30 \\text{ L/min} = 12 \\text{ min}',
        trap: 'Multiplier quand il faut diviser, ou mêler des minutes et des heures dans le même calcul',
        exam: 'J’écris la relation entre les trois grandeurs, je remplace avec les unités, puis je calcule',
        chip: 'd = v {{\\times}} t \\quad t = d {{\\div}} v',
      },
      mistake: {
        title: 'Une durée trop grande',
        subtitle: 'un bassin de $360$ L, une pompe de $30$ L/min',
        wrongText: 'Durée : $360 \\times 30 = 10\\,800$ min.',
        why: 'Ce produit multiplie des litres par des litres par minute : son unité n’est pas une durée.',
        rightText: 'La durée est le volume divisé par le débit : $360 \\div 30 = 12$ min.',
      },
      example: {
        title: 'Le jour d’ouverture',
        subtitle: 'remplir la pataugeoire avec une pompe de $30$ L/min',
        formula: 't = \\dfrac{360 \\text{ L}}{30 \\text{ L/min}} = 12 \\text{ min}',
        text: 'À chaque minute, la pompe verse $30$ litres. Pour $360$ litres, il faut autant de minutes qu’il y a de fois $30$ dans $360$ : $12$ minutes.',
      },
      quiz: [
        {
          q: 'Une bouée dérive à $2$ m/s. En $45$ s, elle parcourt…',
          options: ['$90$ m', '$22{,}5$ m', '$47$ m'],
          why: 'La distance est la vitesse multipliée par la durée : $2 \\times 45$.',
        },
        {
          q: 'Un tuyau a un débit de $15$ L/min. Pour verser $300$ L, il faut…',
          options: ['$20$ min', '$4\\,500$ min', '$285$ min'],
          why: 'La durée est le volume divisé par le débit : $300 \\div 15$.',
        },
      ],
    },
    {
      id: 'unites',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Les unités vérifient', subtitle: 'elles se calculent comme des nombres' },
      sheet: {
        title: 'Vérifier la cohérence d’un résultat en contrôlant ses unités',
        summary:
          'Les unités se multiplient, se divisent et se simplifient comme des nombres. En multipliant des m/s par des secondes, les secondes se simplifient : il reste des mètres, c’est bien une distance. En divisant des litres par des L/min, les litres se simplifient : il reste des minutes. Si l’unité obtenue n’est pas celle de la grandeur cherchée, le calcul est à revoir. Ce contrôle ne remplace pas le calcul, mais il arrête une opération mal choisie.',
        rule: '\\dfrac{\\text{m}}{\\text{s}} \\times \\text{s} = {{\\text{m}}} \\qquad \\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = {{\\text{min}}}',
        hook: 'J’écris les unités en fraction et je simplifie',
        example:
          '\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}',
        trap: 'Croire qu’un résultat est juste parce que le calcul est fait, sans regarder son unité',
        exam: 'Je contrôle l’unité du résultat : elle doit être celle de la grandeur demandée',
        chip: '\\dfrac{\\text{m}}{\\text{s}} \\times \\text{s} = {{\\text{m}}}',
      },
      mistake: {
        title: 'Une unité qui trahit le calcul',
        subtitle: 'une distance de $150$ m, une vitesse de $2$ m/s',
        wrongText: 'Durée : $150 \\times 2 = 300$ s.',
        why: 'Des mètres multipliés par des m/s donnent des m²/s : ce n’est pas une durée.',
        rightText: 'Des mètres divisés par des m/s donnent des secondes : $150 \\div 2 = 75$ s.',
      },
      example: {
        title: 'Le tableau des unités',
        subtitle: 'le calcul $240$ L $\\div$ $30$ L/min',
        formula:
          '\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}',
        text: 'Diviser par une fraction, c’est multiplier par son inverse. Les litres se simplifient : il reste des minutes. Le calcul donne bien une durée, $8$ minutes.',
      },
      quiz: [
        {
          q: 'On multiplie une vitesse en m/s par une durée en s. Le résultat est en…',
          options: ['m', 'm/s²', 's'],
          why: 'Les secondes se simplifient : il reste des mètres.',
        },
        {
          q: 'On divise une masse en g par une masse volumique en g/L. Le résultat est…',
          options: ['un volume, en L', 'une masse, en g', 'une masse volumique, en g/L'],
          why: 'Les grammes se simplifient : il reste des litres.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un quotient et son unité, une mesure retrouvée, des unités qui vérifient',
    text: 'Une vitesse, un débit, une masse volumique sont des quotients : je divise une mesure par une autre, et l’unité se lit « par ». Pour retrouver une distance ou un volume, je multiplie par la durée ; pour une durée, je divise. Les unités se calculent comme des nombres : elles me disent si mon calcul est cohérent.',
    note: 'Un repère utile : un litre d’eau a une masse d’un kilogramme, sa masse volumique est de 1 kg/L.',
  },
  revision: {
    examples: [
      {
        tag: 'Une vitesse',
        lines: [
          'Une coureuse parcourt $1\\,500$ m en $6$ min.',
          '$v = 1\\,500 \\div 6 = 250$ m/min.',
          'À chaque minute, elle avance de $250$ m.',
        ],
      },
      {
        tag: 'Un débit, une masse volumique',
        lines: [
          'Un robinet verse $36$ L en $4$ min : $D = 36 \\div 4 = 9$ L/min.',
          'Un bloc de $2$ L a une masse de $5$ kg.',
          '$\\rho = 5 \\div 2 = 2{,}5$ kg/L.',
        ],
      },
      {
        tag: 'Retrouver une mesure',
        lines: [
          'À $250$ m/min pendant $8$ min : $d = 250 \\times 8 = 2\\,000$ m.',
          'À $9$ L/min, pour $108$ L : $t = 108 \\div 9 = 12$ min.',
          'Je multiplie pour une distance, je divise pour une durée.',
        ],
      },
      {
        tag: 'Les unités',
        lines: [
          '$\\dfrac{\\text{m}}{\\text{min}} \\times \\text{min} = \\text{m}$ : une distance.',
          '$\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{min}$ : une durée.',
          'Une unité inattendue signale une opération mal choisie.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le sprinteur',
        level: 1,
        ask: 'Un sprinteur court $200$ m en $25$ s. Calcule sa vitesse moyenne, en m/s.',
        solution: ['$v = 200 \\div 25$.', '$v = 8$ m/s.'],
      },
      {
        title: 'La douche',
        level: 1,
        ask: 'Une douche laisse couler $72$ L en $6$ min. Calcule son débit, en L/min.',
        solution: ['$D = 72 \\div 6$.', '$D = 12$ L/min.'],
      },
      {
        title: 'Le train',
        level: 2,
        ask: 'Un train roule à $40$ m/s. Quelle distance parcourt-il en $15$ s ?',
        solution: ['$d = v \\times t = 40 \\times 15$.', '$d = 600$ m.'],
      },
      {
        title: 'L’arrosoir',
        level: 3,
        ask: 'Un robinet a un débit de $8$ L/min. Combien de temps faut-il pour remplir un arrosoir de $12$ L ?',
        solution: ['$t = V \\div D = 12 \\div 8$.', '$t = 1{,}5$ min, soit $1$ min $30$ s.'],
      },
      {
        title: 'Le glaçon',
        level: 4,
        ask: 'La glace a une masse volumique de $0{,}9$ kg/L. Quelle est la masse d’un bloc de glace de $20$ L ? Vérifie l’unité.',
        solution: [
          '$m = \\rho \\times V = 0{,}9 \\times 20 = 18$ kg.',
          'Unités : $\\dfrac{\\text{kg}}{\\text{L}} \\times \\text{L} = \\text{kg}$.',
        ],
      },
      {
        title: 'Le calcul de Lou',
        level: 5,
        ask: 'Pour la durée d’un trajet de $240$ km à $80$ km/h, Lou écrit $240 \\times 80 = 19\\,200$ h. Montre avec les unités que ce calcul est incohérent, puis corrige-le.',
        solution: [
          'Unités : $\\text{km} \\times \\dfrac{\\text{km}}{\\text{h}} = \\dfrac{\\text{km}^2}{\\text{h}}$, ce n’est pas une durée.',
          '$t = 240 \\div 80 = 3$ h, car $\\text{km} \\div \\dfrac{\\text{km}}{\\text{h}} = \\text{h}$.',
        ],
      },
    ],
    brevet:
      'on écrit la relation entre les grandeurs, on remplace les lettres par les nombres avec leurs unités, on calcule, puis on donne le résultat avec son unité, en vérifiant qu’elle est celle de la grandeur demandée.',
    next: 'La leçon suivante : « Convertir des vitesses, des débits et des volumes ».',
  },
  flat: {
    // its own flat world « Les jeunes sapeurs-pompiers » on kit2d since 2026-12-12 (world/story.js — the big ladder
    // and its stopwatch, the fourgon's tank and its pump, the training room's magnet board)
    world: 'fire-cadets',
    worldName: 'Les jeunes sapeurs-pompiers',
    emoji: '🚒',
    minutes: 45,
    description:
      'Calculer une vitesse, un débit ou une masse volumique et l’exprimer dans une unité composée ; calculer une distance, une durée ou un volume à partir d’une grandeur composée ; vérifier la cohérence d’un résultat avec ses unités.',
    exclude: ['Les conversions d’unités composées (leçon suivante)', 'Les grandeurs produits comme l’énergie (4e)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : une situation de proportionnalité, une durée convertie, une division.',
      },
      composee: {
        slug: 'la-tournee-des-mesures',
        title: 'La grande échelle',
        desc: 'L’échelle chronométrée, une lance, un sac de sable : deux mesures, la quantité pour UNE unité et son unité.',
        action: 'Je calcule une grandeur composée',
        minutes: 12,
      },
      mesure: {
        slug: 'le-jour-d-ouverture',
        title: 'La citerne',
        desc: 'La minuterie de la pompe, la bâche à remplir, le fourgon sur la route : retrouver un volume, une durée, une distance.',
        action: 'Je retrouve une mesure',
        minutes: 12,
      },
      unites: {
        slug: 'le-tableau-des-unites',
        title: 'Le tableau aimanté',
        desc: 'Les unités d’un calcul en aimants : on retourne, on annule, et ce qui reste dit si le résultat est cohérent.',
        action: 'Je contrôle les unités',
        minutes: 8,
      },
      fiche: {
        desc: 'Le quotient et son unité, la mesure retrouvée, les unités qui vérifient : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La citerne du camion et la lance du début, comme au brevet : un débit, une durée, des unités à contrôler.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'composee',
          levels: [
            [1, 'quotient'],
            [1.1, 'quotient', 'unite'],
          ],
          names: ['Course : le quotient', 'Course : son unité'],
          edge: 'Le quotient',
        },
        {
          key: 'mesure',
          levels: [
            [1.1, 'produit'],
            [1.15, 'produit', 'duree'],
          ],
          names: ['Course : multiplier', 'Course : diviser'],
          edge: 'La mesure',
        },
        {
          key: 'unites',
          levels: [[1.1, 'coherence']],
          names: ['Course : les unités'],
          edge: 'Les unités',
        },
      ],
      summary: {
        levels: [
          [1.15, ['quotient', { key: 'composee' }], ['produit', { key: 'mesure' }], ['coherence', { key: 'unites' }]],
          [1.3, ['unite', { key: 'composee' }], ['duree', { key: 'mesure' }], ['coherence', { key: 'unites' }]],
        ],
        names: ['Course : toute la caserne', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La caserne',
      },
      notes: {
        composee: 'Une grandeur composée : une mesure divisée par une autre. Son unité se lit « par ».',
        mesure: 'Distance ou volume : je multiplie par la durée. Durée : je divise par la vitesse ou le débit.',
        unites: 'Les unités se simplifient comme des nombres : celle du résultat doit être celle qu’on cherche.',
      },
    },
  },
};
