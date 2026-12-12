/**
 * THE SPEC of lesson `representations-des-solides` — its rules written ONCE.
 * `npm run lesson:build -- representations-des-solides` compiles it into the knowledge sheets, the revision page, the
 * exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/story.js` (its own flat world « La maquette du parc », `park-model` — the park's site
 * and its foam blocks, the technology room's cutting table, the town hall's poster), `world/waves.js` (the quick
 * questions). Design: docs/reports/DESIGN_2D_REPRESENTATIONS_DES_SOLIDES.md. Own numbers; no money.
 * The keys follow the STORY: 🗝 vues (P1), 🗝 patron (P2), 🗝 cavaliere (P3).
 */
export default {
  id: 'representations-des-solides',
  concept: {
    title: 'Vues, patrons et perspective cavalière',
    subtitle: 'trois façons de représenter un même solide sur une feuille',
    text: 'Un solide se représente de plusieurs façons. Ses vues de face, de dessus ou de gauche montrent ce qu’on voit depuis un côté ; une vue en coupe montre la face obtenue en le coupant. Son patron est la surface plane qui, pliée, le reconstruit. Sa perspective cavalière le dessine en relief : la face de devant en vraie grandeur, les arêtes qui partent vers le fond en biais et réduites, les arêtes cachées en pointillés.',
  },
  recall: {
    title: 'Faces, arêtes et sommets',
    subtitle: 'ce qu’on compte sur un solide',
    formula: '\\text{pavé droit : } 6 \\text{ faces}, \\ 12 \\text{ arêtes}, \\ 8 \\text{ sommets}',
    text: 'Un solide limité par des faces planes a des faces, des arêtes (les segments où deux faces se rejoignent) et des sommets (les points où plusieurs arêtes se rejoignent). Un prisme droit a deux bases superposables et des faces latérales rectangulaires ; une pyramide a une base et des faces latérales triangulaires qui se rejoignent en un sommet.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Un prisme droit à base triangulaire a $5$ faces : $2$ triangles et $3$ rectangles.',
        'Une pyramide à base carrée a $5$ faces : $1$ carré et $4$ triangles.',
      ],
    },
    example:
      'Un cube a $6$ faces carrées, $12$ arêtes de même longueur et $8$ sommets. Un cylindre a deux disques et une face courbe.',
    task: {
      ask: 'Combien de faces a un prisme droit dont la base est un hexagone ?',
      solution: ['Deux bases hexagonales, et une face rectangulaire par côté de l’hexagone.', '$2 + 6 = 8$ faces.'],
    },
  },
  keys: [
    {
      id: 'vues',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'Les vues d’un solide', subtitle: 'de face, de dessus, de gauche, en coupe' },
      sheet: {
        title: 'Associer un solide à ses vues de face, de dessus et en coupe',
        summary:
          'Une vue est le dessin à plat de ce qu’on voit d’un solide depuis un côté : de face, de dessus, de gauche. Dans un empilement de cubes, la vue de face montre la plus haute colonne de chaque file ; la vue de dessus montre les cases occupées, sans les hauteurs. Une vue en coupe montre la face obtenue en coupant le solide. Deux vues ne suffisent pas toujours à connaître le solide : des cubes peuvent être cachés derrière d’autres.',
        rule: '\\text{face} \\cdot \\text{dessus} \\cdot \\text{gauche} \\cdot \\text{coupe}',
        hook: 'Ce que voit l’œil d’un côté, dessiné à plat',
        example: '\\text{face : } 2,\\ 3,\\ 1 \\qquad \\text{dessus : } 5 \\text{ cases}',
        trap: 'Croire qu’une vue de dessus montre les hauteurs, ou que deux vues fixent toujours le solide',
        exam: 'Je compte, file par file, la plus haute colonne de face et les cases occupées de dessus',
        chip: '\\text{de face : la plus haute colonne de chaque file}',
      },
      mistake: {
        title: 'Le dessus pris pour la face',
        subtitle: 'un muret de deux rangées',
        wrongText: 'La vue de dessus a $3$ cases devant : la vue de face a donc des colonnes de $3$.',
        why: 'La vue de dessus ne montre aucune hauteur : une colonne de $1$ cube et une de $3$ cubes se voient pareil, un carré.',
        rightText: 'La vue de face se lit sur les hauteurs : la plus haute colonne de chaque file.',
      },
      example: {
        title: 'Le muret du parc',
        subtitle: 'deux vues, plusieurs murets possibles',
        formula: '\\text{face : } 2,\\ 3,\\ 1 \\quad \\text{dessus : } 3 + 2 \\text{ cases}',
        text: 'Avec cette vue de face et cette vue de dessus, il faut au moins $8$ blocs et au plus $11$ : des blocs peuvent se cacher derrière les colonnes de devant. Plusieurs murets ont ces deux mêmes vues.',
      },
      quiz: [
        {
          q: 'La vue de dessus d’un empilement de cubes montre…',
          options: [
            'les cases où il y a au moins un cube',
            'la hauteur de chaque colonne',
            'les cubes de devant seulement',
          ],
          why: 'De dessus, une colonne haute et une colonne basse se voient pareil : un carré.',
        },
        {
          q: 'La vue de dessus d’un cylindre posé debout est…',
          options: ['un disque', 'un rectangle', 'un triangle'],
          why: 'De dessus, on voit le disque du haut du cylindre.',
        },
      ],
    },
    {
      id: 'patron',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'Ensuite',
      card: { title: 'Le patron d’un solide', subtitle: 'une surface plane qui se plie en solide' },
      sheet: {
        title: 'Associer la perspective cavalière d’un solide et son patron',
        summary:
          'Un patron d’un solide est une surface plane d’un seul morceau qui, pliée, donne le solide sans que deux faces se recouvrent. Il a autant de faces que le solide, et deux arêtes qui se recollent ont la même longueur. Un même solide a souvent plusieurs patrons. La face courbe d’un cylindre se déroule en un rectangle dont un côté est le périmètre du disque ; celle d’un cône, en un secteur de disque dont l’arc a la longueur du périmètre de la base.',
        rule: '\\text{arêtes recollées : même longueur}',
        hook: 'Je plie en pensée : aucune face ne doit en recouvrir une autre',
        example: '\\text{cône : } \\dfrac{2}{5} \\times 360 = 144^\\circ',
        trap: 'Coller deux côtés de longueurs différentes, ou croire que la face d’un cône se déroule en triangle',
        exam: 'Je compte les faces et leurs formes, puis je place chaque face contre une arête de même longueur',
        chip: '\\text{arêtes recollées : même longueur}',
      },
      mistake: {
        title: 'Un toit trop étroit',
        subtitle: 'le patron d’un prisme à base triangulaire',
        wrongText:
          'Le pignon est un triangle de côtés $6$, $5$, $5$ et de hauteur $4$ : chaque toit mesure $4$ cm de large.',
        why: 'Le toit se recolle au côté en pente du pignon, pas à sa hauteur : plié, il s’arrête avant le faîte.',
        rightText: 'Chaque toit a la largeur du côté qu’il rejoint : $5$ cm.',
      },
      example: {
        title: 'Le tipi de la maquette',
        subtitle: 'un cône de rayon $2$ cm et de génératrice $5$ cm',
        formula: '\\dfrac{2}{5} \\times 360 = 144^\\circ',
        text: 'La face courbe du cône se déroule en un secteur de rayon $5$ cm. Son arc doit faire le tour du disque de rayon $2$ cm : l’angle du secteur est $\\dfrac{2}{5}$ du tour complet, soit $144^\\circ$.',
      },
      quiz: [
        {
          q: 'Un carton découpé est un patron d’un solide quand…',
          options: [
            'on peut le plier en ce solide sans que deux faces se recouvrent',
            'il a le bon nombre de faces',
            'toutes ses faces sont des carrés',
          ],
          why: 'Le bon nombre de faces ne suffit pas : pliées, deux faces peuvent se recouvrir.',
        },
        {
          q: 'Deux arêtes d’un patron qui se recollent ont…',
          options: ['la même longueur', 'la même direction', 'un angle droit entre elles'],
          why: 'Recollées, elles forment une seule arête du solide.',
        },
      ],
    },
    {
      id: 'cavaliere',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'La perspective cavalière', subtitle: 'fuyantes en biais, réduites, cachées en pointillés' },
      sheet: {
        title: 'Représenter un solide en perspective cavalière',
        summary:
          'En perspective cavalière, on trace la face de devant avec ses vraies mesures. Les arêtes qui partent vers le fond, les fuyantes, sont tracées en biais, souvent à $45^\\circ$, et leur longueur est multipliée par un coefficient de réduction, souvent $0{,}5$. Deux arêtes parallèles restent parallèles sur le dessin. Les arêtes cachées par le solide sont tracées en pointillés. Seule la face de devant garde ses angles et ses longueurs.',
        rule: '\\text{fuyantes : } 45^\\circ, \\ {{\\times 0{,}5}} \\quad \\text{cachées : pointillés}',
        hook: 'Devant en vrai, le fond en biais et à moitié',
        example: '4 \\text{ cm de profondeur} \\longrightarrow 4 \\times 0{,}5 = 2 \\text{ cm}',
        trap: 'Garder la vraie longueur des fuyantes, ou dessiner droits les angles d’une face qui part vers le fond',
        exam: 'Face de devant en vraie grandeur, fuyantes à $45^\\circ$ multipliées par $0{,}5$, puis les cachées en pointillés',
        chip: 'L_{\\text{dessin}} = L \\times {{0{,}5}}',
      },
      mistake: {
        title: 'Une fuyante en vraie grandeur',
        subtitle: 'un prisme de $13$ cm de long',
        wrongText: 'Les fuyantes de l’abri sont tracées à $45^\\circ$ avec leur vraie longueur, $13$ cm.',
        why: 'Sans le coefficient de réduction, le solide paraît deux fois trop profond.',
        rightText: 'Les fuyantes mesurent $13 \\times 0{,}5 = 6{,}5$ cm sur le dessin.',
      },
      example: {
        title: 'L’estrade de l’affiche',
        subtitle: 'un pavé de $6$ cm sur $2$ cm sur $4$ cm',
        formula: '4 \\times 0{,}5 = 2 \\text{ cm}',
        text: 'La face de $6$ cm sur $2$ cm est dessinée en vraie grandeur. Les fuyantes partent à $45^\\circ$ et mesurent la moitié de $4$ cm, soit $2$ cm. Les trois arêtes du coin du fond, en bas à gauche, sont cachées : en pointillés.',
      },
      quiz: [
        {
          q: 'En perspective cavalière (coefficient $0{,}5$), une arête de $7$ cm qui part vers le fond se dessine…',
          options: ['en biais, longue de $3{,}5$ cm', 'en biais, longue de $7$ cm', 'verticale, longue de $3{,}5$ cm'],
          why: 'Une fuyante est en biais et sa longueur est multipliée par $0{,}5$.',
        },
        {
          q: 'Une arête cachée par le solide se dessine…',
          options: ['en pointillés', 'en trait plein', 'pas du tout'],
          why: 'On sait qu’elle est là : on la montre en pointillés.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'les vues, le patron, la perspective cavalière',
    text: 'Une vue montre ce qu’on voit d’un côté ; deux vues ne suffisent pas toujours. Un patron se plie en solide sans recouvrement, et ses arêtes recollées ont la même longueur. En perspective cavalière, la face de devant est en vraie grandeur, les fuyantes en biais et réduites, les arêtes cachées en pointillés.',
    note: 'Le coefficient $0{,}5$ et l’angle de $45^\\circ$ sont les choix les plus courants ; un énoncé peut en donner d’autres.',
  },
  revision: {
    examples: [
      {
        tag: 'Des vues',
        lines: [
          'Un empilement : devant, des colonnes de $1$, $3$ et $2$ cubes ; au fond, $2$, $1$ et $1$.',
          'Vue de face : $2$, $3$, $2$ (la plus haute colonne de chaque file).',
          'Vue de dessus : $6$ cases.',
        ],
      },
      {
        tag: 'Un patron',
        lines: [
          'Un prisme droit à base triangulaire de côtés $3$, $4$, $5$ cm, de longueur $9$ cm.',
          'Son patron : $2$ triangles et $3$ rectangles de $9$ cm sur $3$, $4$ et $5$ cm.',
          'Chaque rectangle se recolle au côté du triangle de même longueur.',
        ],
      },
      {
        tag: 'Une perspective',
        lines: [
          'Un cube de $6$ cm en perspective cavalière ($45^\\circ$, $0{,}5$).',
          'Face de devant : un carré de $6$ cm ; fuyantes : $6 \\times 0{,}5 = 3$ cm.',
          'Les trois arêtes du coin du fond, en bas à gauche, sont en pointillés.',
        ],
      },
      {
        tag: 'Une boîte de jeu',
        lines: [
          'Une boîte en forme de pavé de $20$ cm sur $8$ cm sur $14$ cm, dessinée la face $20 \\times 8$ devant.',
          'Fuyantes : $14 \\times 0{,}5 = 7$ cm, à $45^\\circ$.',
          'Son patron en croix a $6$ rectangles, deux de chaque sorte.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Compter les cubes',
        level: 1,
        ask: 'Un empilement a, devant, des colonnes de $2$, $1$ et $1$ cubes, et au fond, $1$, $1$ et $3$ cubes. Combien de cases a sa vue de dessus ? Quelle est sa vue de face ?',
        solution: ['Vue de dessus : $6$ cases.', 'Vue de face : $2$, $1$, $3$.'],
      },
      {
        title: 'Les faces d’un prisme',
        level: 1,
        ask: 'Combien de faces a le patron d’un prisme droit à base pentagonale ? Combien sont des rectangles ?',
        solution: ['$2$ pentagones et $5$ rectangles.', '$7$ faces, dont $5$ rectangles.'],
      },
      {
        title: 'Une fuyante',
        level: 2,
        ask: 'On dessine en perspective cavalière ($45^\\circ$, coefficient $0{,}5$) un pavé de $9$ cm de profondeur. Quelle longueur pour ses fuyantes ?',
        solution: ['$9 \\times 0{,}5 = 4{,}5$.', 'Les fuyantes mesurent $4{,}5$ cm.'],
      },
      {
        title: 'Le patron d’un cône',
        level: 3,
        ask: 'Un cône a une base de rayon $4$ cm et une génératrice de $9$ cm. Quel est l’angle du secteur de son patron ?',
        solution: [
          'L’arc doit faire le tour de la base : $\\dfrac{4}{9}$ du tour complet.',
          '$\\dfrac{4}{9} \\times 360 = 160^\\circ$.',
        ],
      },
      {
        title: 'Au moins, au plus',
        level: 4,
        ask: 'La vue de face d’un empilement montre des colonnes de $3$, $1$ et $2$ ; sa vue de dessus, deux rangées pleines de $3$ cases. Combien de cubes au moins ? Au plus ?',
        solution: [
          'Au moins : une seule colonne haute par file, $1$ cube dans l’autre case : $4 + 2 + 3 = 9$.',
          'Au plus : deux colonnes hautes par file : $6 + 2 + 4 = 12$.',
        ],
      },
      {
        title: 'Une affiche à l’échelle',
        level: 5,
        ask: 'Une boîte à chaussures est un pavé de $32$ cm sur $12$ cm sur $20$ cm. On la dessine en perspective cavalière ($45^\\circ$, $0{,}5$), la face $32 \\times 12$ devant, à l’échelle $\\dfrac{1}{4}$. Quelles longueurs pour la face de devant ? pour les fuyantes ?',
        solution: [
          'À l’échelle $\\dfrac{1}{4}$ : $8$ cm sur $3$ cm, et une profondeur de $5$ cm.',
          'Fuyantes : $5 \\times 0{,}5 = 2{,}5$ cm.',
        ],
      },
    ],
    brevet:
      'on lit chaque vue depuis son côté, on vérifie qu’un patron se plie sans recouvrement avec des arêtes recollées de même longueur, et en perspective cavalière on garde la face de devant en vraie grandeur, on multiplie les fuyantes par le coefficient et on dessine les cachées en pointillés.',
    next: 'La leçon suivante : « Couper un solide : les sections planes ».',
  },
  flat: {
    // its own flat world « La maquette du parc » on kit2d since 2026-12-12 (world/story.js — the park's site and its
    // foam blocks, the technology room's cutting table, the town hall's poster)
    world: 'park-model',
    worldName: 'La maquette du parc',
    emoji: '🏗️',
    minutes: 45,
    description:
      'Pour la maquette du nouveau parc, empiler des blocs d’après les vues de l’architecte ; plier les patrons des modules en carton ; dessiner l’abri et la pyramide de cordes en perspective cavalière pour l’affiche de la mairie.',
    exclude: [
      'La perspective avec point de fuite',
      'La perspective isométrique comme règle',
      'Les volumes (autres leçons)',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant la leçon : faces, arêtes et sommets, patrons d’un pavé et d’une pyramide, échelle.',
      },
      vues: {
        slug: 'les-blocs-du-parc',
        title: 'Les blocs du parc',
        desc: 'Sur le chantier, empiler les blocs de mousse pour qu’ils collent aux vues de l’architecte.',
        action: 'J’empile',
        minutes: 14,
      },
      patron: {
        slug: 'la-table-de-decoupe',
        title: 'La table de découpe',
        desc: 'En salle de techno, plier les patrons des modules et compléter ceux qui ne se ferment pas.',
        action: 'Je plie',
        minutes: 14,
      },
      cavaliere: {
        slug: 'l-affiche-de-la-mairie',
        title: 'L’affiche de la mairie',
        desc: 'Dessiner les modules en perspective cavalière : les fuyantes et les arêtes cachées.',
        action: 'Je dessine',
        minutes: 12,
      },
      fiche: {
        desc: 'Les vues, le patron, la perspective cavalière : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La cabane du début, comme au brevet : sa nature d’après deux vues, ses faces, ses fuyantes.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'vues',
          levels: [
            [1, 'vue'],
            [1.1, 'vue', 'blocs'],
          ],
          names: ['Course : les vues', 'Course : compter les blocs'],
          edge: 'Les vues',
        },
        {
          key: 'patron',
          levels: [
            [1.1, 'faces'],
            [1.15, 'faces', 'secteur'],
          ],
          names: ['Course : les faces', 'Course : le cône'],
          edge: 'Le patron',
        },
        {
          key: 'cavaliere',
          levels: [[1.1, 'fuyante']],
          names: ['Course : les fuyantes'],
          edge: 'La perspective',
        },
      ],
      summary: {
        levels: [
          [1.15, ['vue', { key: 'vues' }], ['faces', { key: 'patron' }], ['fuyante', { key: 'cavaliere' }]],
          [1.3, ['blocs', { key: 'vues' }], ['secteur', { key: 'patron' }], ['fuyante', { key: 'cavaliere' }]],
        ],
        names: ['Course : tout le parc', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le parc',
      },
      notes: {
        vues: 'Une vue : ce qu’on voit d’un côté, dessiné à plat. Deux vues ne suffisent pas toujours.',
        patron: 'Un patron se plie sans recouvrement ; deux arêtes recollées ont la même longueur.',
        cavaliere: 'Face de devant en vraie grandeur, fuyantes à 45° et multipliées par 0,5, cachées en pointillés.',
      },
    },
  },
};
