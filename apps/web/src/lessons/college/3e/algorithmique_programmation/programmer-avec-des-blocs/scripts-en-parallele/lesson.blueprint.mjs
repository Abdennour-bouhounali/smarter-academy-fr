/**
 * THE SPEC of lesson `scripts-en-parallele` — its rules written ONCE.
 * `npm run lesson:build -- scripts-en-parallele` compiles it into the knowledge sheets, the revision page, the exercise
 * bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config,
 * world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it:
 * `world/yard.js`, `world/story.js` (its own flat world « La game jam », `game-jam` — the médiathèque on Friday, the
 * espace jeunes on Saturday, the salle des fêtes on Sunday's playtest), `world/waves.js` (the quick questions). Own
 * numbers; no money, no bet, no prize. Design: docs/reports/DESIGN_2D_SCRIPTS_EN_PARALLELE.md.
 * The keys follow the STORY: 🗝 scripts-en-parallele (P1), 🗝 interaction-entre-lutins (P2), 🗝 petit-jeu (P3).
 */
export default {
  id: 'scripts-en-parallele',
  concept: {
    title: 'Faire interagir des lutins',
    subtitle: 'des scripts en parallèle, un contact, des messages, un petit jeu',
    text: 'Chaque lutin a ses propres scripts. Tous ceux qui commencent par le même événement démarrent ensemble et se déroulent en même temps : on dit qu’ils s’exécutent en parallèle. Un capteur « touche le lutin ? » teste un contact à l’instant où son bloc s’exécute ; un message « envoyer à tous » fait réagir les lutins qui ont un script « quand je reçois ». Un jeu, ce sont des lutins, leurs scripts en parallèle, des touches et un score.',
  },
  recall: {
    title: 'Un événement lance un script',
    subtitle: 'un chapeau jaune, puis des blocs',
    text: 'Un script commence par un bloc « chapeau » : « quand le drapeau vert est cliqué », « quand la touche espace est pressée »… Ses blocs s’exécutent ensuite l’un après l’autre. Un lutin se repère par ses coordonnées x et y, en pas.',
    rule: {
      tag: 'À savoir',
      lines: [
        '« glisser en $2$ secondes à x : $60$ » amène le lutin en $x = 60$ en $2$ secondes, à vitesse constante.',
        '« attendre $1$ secondes » ne fait rien pendant $1$ seconde, puis le script continue.',
      ],
    },
    example:
      'aller à x : $0$ ; attendre $1$ secondes ; glisser en $2$ secondes à x : $60$ : le lutin arrive en $x = 60$ au bout de $1 + 2 = 3$ secondes.',
    task: {
      ask: 'Un lutin glisse en $4$ secondes de $x = 0$ à $x = 100$. Où est-il au bout de $1$ seconde ?',
      solution: ['En $4$ secondes il fait $100$ pas, soit $25$ pas par seconde.', 'Au bout de $1$ seconde : $x = 25$.'],
    },
  },
  keys: [
    {
      id: 'scripts-en-parallele',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Des scripts en parallèle', subtitle: 'ils démarrent ensemble' },
      sheet: {
        title: 'Écrire plusieurs scripts qui s’exécutent en parallèle',
        summary:
          'Chaque lutin a ses scripts. Ceux qui commencent par le même événement démarrent ensemble et se déroulent en même temps. Pour savoir ce qui se passe à un instant, on calcule où en est chaque script à cet instant. Des blocs placés après « répéter indéfiniment » ne sont jamais exécutés.',
        rule: '{{1{,}8}} + 1 = {{2{,}8}} \\text{ s : le gardien est en } x = -63',
        hook: 'Un script par lutin, le même drapeau vert : ils démarrent ensemble',
        example: '\\text{attendre } 1{,}8 \\text{ s, glisser } 1 \\text{ s : arrivée à } 2{,}8 \\text{ s}',
        trap: 'Mettre dans le même script ce qui doit se passer en même temps ; confondre l’instant du départ et celui de l’arrivée',
        exam: 'Je calcule l’instant de l’événement, puis la position de chaque lutin à cet instant',
        chip: '\\text{drapeau vert} \\to \\text{Gardien ET Ballon}',
      },
      mistake: {
        title: 'Tout dans un seul script',
        subtitle: 'des blocs jamais atteints',
        wrongText: 'J’écris les blocs du ballon après « répéter indéfiniment » dans le script du gardien.',
        why: 'La boucle du gardien ne finit jamais : les blocs placés après elle ne sont jamais exécutés.',
        rightText: 'Je donne au ballon son propre script, sous son propre « quand le drapeau vert est cliqué ».',
      },
      example: {
        title: 'Le gardien et le ballon',
        subtitle: 'deux scripts, un drapeau',
        formula: '1{,}8 + 1 = 2{,}8',
        text: 'Le gardien glisse de −63 à 63 en 1,4 s puis revient, sans fin. Le ballon attend 1,8 s puis glisse en 1 s : il arrive à 2,8 s, quand le gardien est revenu en x = −63.',
      },
      quiz: [
        {
          q: 'Deux lutins ont chacun un script « quand le drapeau vert est cliqué ». Au clic sur le drapeau, leurs scripts…',
          options: ['démarrent ensemble', 'démarrent l’un après l’autre', 'démarrent au hasard'],
          why: 'Le même événement lance tous les scripts qui l’attendent, en même temps.',
        },
        {
          q: 'Un bloc placé après « répéter indéfiniment » est exécuté…',
          options: ['jamais', 'à la fin de la boucle', 'une seule fois'],
          why: 'La boucle « répéter indéfiniment » ne se termine jamais.',
        },
      ],
    },
    {
      id: 'interaction-entre-lutins',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Deux lutins qui interagissent', subtitle: 'un contact, un message' },
      sheet: {
        title: 'Gérer une interaction entre deux lutins',
        summary:
          '« touche le lutin ? » est une condition vraie quand les deux costumes se chevauchent, à l’instant où le bloc est testé. Deux costumes de largeurs 46 et 18, à la même hauteur, se touchent quand leurs centres sont à moins de (46 + 18) ÷ 2 = 32 pas. Pour faire réagir un autre lutin, on envoie un message : « envoyer à tous » d’un côté, « quand je reçois » de l’autre.',
        rule: '|x_G - x_B| < \\dfrac{ {{46}} + {{18}} }{2} = 32',
        hook: 'Le test au bon moment, le bon lutin, un message pour les autres',
        example: '|23 - 44| = 21 < 32 : \\text{arrêt}',
        trap: 'Tester le contact trop tôt ; demander à un lutin s’il se touche lui-même',
        exam: 'Je calcule l’écart des centres et je le compare à la demi-somme des largeurs',
        chip: '|x_G - x_B| < 32',
      },
      mistake: {
        title: 'Le test fait trop tôt',
        subtitle: 'il répond toujours non',
        wrongText: 'Je place « si touche le Gardien ? » avant « glisser » : le ballon est encore en bas.',
        why: 'Le capteur répond à l’instant où son bloc s’exécute : avant le glissement, le ballon est 172 pas sous le gardien.',
        rightText: 'Je place le test après « glisser », quand le ballon est arrivé à la hauteur du gardien.',
      },
      example: {
        title: 'Arrêt ou but',
        subtitle: 'l’écart des centres',
        formula: '|-26 - 17| = 43 > 32',
        text: 'Le gardien est en x = −26, le ballon arrive en x = 17 : 43 pas les séparent, plus que 32. Le capteur répond non : le ballon envoie le message « but » et le tableau compte un but.',
      },
      quiz: [
        {
          q: 'Le capteur « touche le Gardien ? » répond…',
          options: ['à l’instant où son bloc s’exécute', 'pendant tout le script', 'à la fin du jeu'],
          why: 'Un capteur est une condition testée une fois, quand le bloc qui le contient s’exécute.',
        },
        {
          q: '« envoyer à tous [but] » fait réagir…',
          options: [
            'les lutins qui ont un script « quand je reçois but »',
            'le lutin qui l’envoie seulement',
            'le lutin le plus proche',
          ],
          why: 'Un message est reçu par tous les lutins ; seuls réagissent ceux qui ont un script qui l’attend.',
        },
      ],
    },
    {
      id: 'petit-jeu',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Enfin',
      card: { title: 'Un petit jeu', subtitle: 'des lutins, des touches, un score' },
      sheet: {
        title: 'Programmer un petit jeu avec au moins deux lutins',
        summary:
          'Un jeu, ce sont des lutins et leurs scripts en parallèle : un événement par touche du joueur, des lutins qui bougent seuls dans une boucle sans fin, des tests de contact, des messages vers le score. « stop tout » arrête tous les scripts de tous les lutins ; « stop ce script » n’arrête que le sien.',
        rule: '\\text{touche} \\to : x + {{17}} \\quad \\text{espace : tir}',
        hook: 'Un événement par action du joueur, le reste tourne seul',
        example: '2 \\times 17 = 34 \\text{ : le ballon vise } x = 34',
        trap: '« stop tout » qui arrête aussi les autres lutins ; deux touches inversées',
        exam: 'Je calcule où le ballon arrive et où est le gardien à cet instant, puis je conclus',
        chip: '\\text{un événement par touche}',
      },
      mistake: {
        title: 'Le « stop tout » du tableau',
        subtitle: 'tout le jeu s’arrête',
        wrongText: 'Le script du tableau finit par « stop tout » pour arrêter le tableau.',
        why: '« stop tout » arrête tous les scripts de tous les lutins : le gardien et le ballon s’arrêtent aussi.',
        rightText: '« stop ce script » arrête seulement le script du tableau, ou on enlève le bloc.',
      },
      example: {
        title: 'Un tir',
        subtitle: 'des pressions, un instant',
        formula: '|34 - 27| = 7 < 32',
        text: 'Deux pressions sur → : le ballon vise x = 34. Espace à 0,8 s : il arrive à 1,8 s, quand le gardien est en x = 27. Les centres sont à 7 pas : arrêt.',
      },
      quiz: [
        {
          q: 'Dans un jeu, pendant un tir, le script du gardien…',
          options: ['continue de s’exécuter', 's’arrête jusqu’à la fin du tir', 'attend la touche espace'],
          why: 'Les scripts des lutins s’exécutent en parallèle : le gardien ne s’arrête pas.',
        },
        {
          q: '« stop tout » arrête…',
          options: ['tous les scripts de tous les lutins', 'seulement ce script', 'seulement ce lutin'],
          why: '« stop ce script » n’arrête que le sien ; « stop tout » arrête tout le jeu.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'en parallèle, un contact, un message, un jeu',
    text: 'Les scripts qui commencent par le même événement s’exécutent en parallèle : à chaque instant, chacun en est à un bloc. Un capteur teste un contact à l’instant où il s’exécute ; un message fait réagir les autres lutins. Un jeu réunit des lutins, un événement par touche, des boucles sans fin, des contacts et un score.',
    note: 'Les blocs sont ceux de Scratch en français ; les lutins se repèrent en pas.',
  },
  revision: {
    examples: [
      {
        tag: 'Deux scripts en même temps',
        lines: [
          'Un chat glisse de $x = -40$ à $x = 40$ en $2$ s, puis revient, sans fin.',
          'Une souris attend $3$ s puis glisse en $1$ s : elle arrive à $3 + 1 = 4$ s.',
          'À $4$ s, le chat a fait un aller-retour : il est en $x = -40$.',
        ],
      },
      {
        tag: 'Un contact',
        lines: [
          'Deux costumes de $30$ et $14$ pas de large se touchent à moins de $\\dfrac{30 + 14}{2} = 22$ pas.',
          'Centres en $x = 5$ et $x = 21$ : $|21 - 5| = 16 < 22$, ils se touchent.',
        ],
      },
      {
        tag: 'Un message',
        lines: [
          'Le ballon : si touche le Gardien ? alors envoyer à tous [arrêt].',
          'Le gardien : quand je reçois [arrêt], dire « Arrêté ! ».',
        ],
      },
      {
        tag: 'Une touche',
        lines: [
          'quand la touche → est pressée : ajouter $12$ à x.',
          'Trois pressions : x augmente de $3 \\times 12 = 36$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'L’instant de l’arrivée',
        level: 1,
        ask: 'Un lutin attend $2{,}5$ s puis glisse en $1{,}5$ s. À quel instant arrive-t-il ?',
        solution: ['Les deux durées se suivent.', '$2{,}5 + 1{,}5 = 4$ : il arrive à $4$ s.'],
      },
      {
        title: 'Où est l’autre lutin ?',
        level: 2,
        ask: 'Un poisson glisse de $x = -50$ à $x = 50$ en $2$ s, puis revient, sans fin. Où est-il à $3$ s ?',
        solution: ['À $2$ s il est en $x = 50$ ; il revient à $50$ pas par seconde.', 'À $3$ s : $50 - 50 = 0$.'],
      },
      {
        title: 'Se touchent-ils ?',
        level: 2,
        ask: 'Deux costumes de $40$ et $20$ pas de large ; centres en $x = -12$ et $x = 15$. Se touchent-ils ?',
        solution: ['Ils se touchent à moins de $\\dfrac{40 + 20}{2} = 30$ pas.', '$|15 - (-12)| = 27 < 30$ : oui.'],
      },
      {
        title: 'Le bon moment pour tester',
        level: 3,
        ask: 'Un ballon glisse de $y = -80$ à $y = 80$, puis teste « touche le Gardien ? ». Pourquoi ne pas tester avant le glissement ?',
        solution: [
          'Avant le glissement, le ballon est en bas, loin du gardien.',
          'Le capteur répondrait non à chaque fois : on teste après l’arrivée.',
        ],
      },
      {
        title: 'Un tir au clavier',
        level: 4,
        ask: 'Chaque pression sur ← ajoute $-15$ à x. Le joueur appuie $3$ fois sur ←. Où vise le ballon, parti de $x = 0$ ?',
        solution: ['$3 \\times (-15) = -45$.', 'Le ballon vise $x = -45$.'],
      },
      {
        title: 'Stop tout ou stop ce script ?',
        level: 5,
        ask: 'Le script du score finit par « stop tout ». Que se passe-t-il au premier but ? Que faut-il écrire ?',
        solution: [
          'Tous les scripts s’arrêtent : le gardien et le ballon aussi, le jeu est fini.',
          'On écrit « stop ce script », ou on enlève le bloc.',
        ],
      },
    ],
    brevet:
      'on calcule l’instant où un lutin arrive en additionnant les durées de ses blocs, on trouve la position d’un autre lutin à cet instant, on compare l’écart des centres à la demi-somme des largeurs pour dire s’ils se touchent, et on dit quel lutin envoie ou reçoit un message.',
    next: 'Le chapitre est fini : « La rue du chapitre » le résume.',
  },
  flat: {
    // its own flat world « La game jam » on kit2d (world/story.js — the médiathèque, the espace jeunes, the salle des
    // fêtes), its blocks drawn with kit2d/gestures/code/
    world: 'game-jam',
    worldName: 'La game jam',
    emoji: '🎮',
    minutes: 45,
    description:
      'Un week-end de game jam à la médiathèque : faire vivre un gardien et un ballon en même temps, les faire réagir quand ils se touchent, puis finir un vrai petit jeu de tirs au but.',
    exclude: ['Les boucles « jusqu’à » et les conditions (leçon précédente)', 'Les blocs personnalisés'],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant la leçon : un lutin et ses coordonnées, un événement qui lance un script, une boucle, « si … alors ».',
      },
      'scripts-en-parallele': {
        slug: 'la-mediatheque',
        title: 'La médiathèque',
        desc: 'Deux lutins, deux scripts, un seul drapeau : où est le gardien quand le ballon arrive ?',
        action: 'Je règle l’attente',
        minutes: 14,
      },
      'interaction-entre-lutins': {
        slug: 'l-espace-jeunes',
        title: 'L’espace jeunes',
        desc: 'Le ballon doit savoir s’il a touché le gardien, et le dire aux autres lutins.',
        action: 'Je branche le capteur',
        minutes: 14,
      },
      'petit-jeu': {
        slug: 'la-salle-des-fetes',
        title: 'La salle des fêtes',
        desc: 'Le jeu de l’équipe, fini et joué : des touches pour viser et tirer, cinq tirs, un score.',
        action: 'Je branche les touches',
        minutes: 13,
      },
      fiche: {
        desc: 'Des scripts en parallèle, un contact au bon moment, un message, un petit jeu : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'Le jeu d’une autre équipe, comme au brevet : le gardien arrêtera-t-il le tir ?',
      },
    },
    practice: {
      nodes: [
        {
          key: 'scripts-en-parallele',
          levels: [
            [1, 'arrivee'],
            [1.1, 'arrivee', 'position'],
          ],
          names: ['Course : l’instant', 'Course : où est le gardien'],
          edge: 'En parallèle',
        },
        {
          key: 'interaction-entre-lutins',
          levels: [
            [1.1, 'contact'],
            [1.15, 'contact', 'seuil'],
          ],
          names: ['Course : se touchent-ils', 'Course : la demi-somme'],
          edge: 'Le contact',
        },
        {
          key: 'petit-jeu',
          levels: [[1.15, 'touches']],
          names: ['Course : les touches'],
          edge: 'Le jeu',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['arrivee', { key: 'scripts-en-parallele' }],
            ['contact', { key: 'interaction-entre-lutins' }],
            ['touches', { key: 'petit-jeu' }],
          ],
          [
            1.3,
            ['position', { key: 'scripts-en-parallele' }],
            ['seuil', { key: 'interaction-entre-lutins' }],
            ['touches', { key: 'petit-jeu' }],
          ],
        ],
        names: ['Course : toute la game jam', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La game jam',
      },
      notes: {
        'scripts-en-parallele':
          'Les scripts qui commencent par le même événement démarrent ensemble et se déroulent en même temps.',
        'interaction-entre-lutins':
          'Un capteur teste le contact à l’instant où il s’exécute ; un message fait réagir les autres lutins.',
        'petit-jeu':
          'Un jeu : un événement par touche, des boucles sans fin, des contacts, un score ; « stop tout » arrête tout.',
      },
    },
  },
};
