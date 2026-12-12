/**
 * THE SPEC of lesson `programmer-des-blocs-personnalises` — its rules written ONCE.
 * `npm run lesson:build -- programmer-des-blocs-personnalises` compiles it into the knowledge sheets, the revision page,
 * the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/story.js` (its own flat world « Le robot traceur », `marking-robot` — the city-stade, the
 * school's courtyard, the bike path), `world/waves.js` (the quick questions). Own numbers; no money.
 * Design: docs/reports/DESIGN_2D_PROGRAMMER_DES_BLOCS_PERSONNALISES.md.
 * The keys follow the STORY: 🗝 decouper-en-sous-problemes (P1), 🗝 bloc-personnalise (P2), 🗝 motif-et-boucle (P3).
 */
export default {
  id: 'programmer-des-blocs-personnalises',
  concept: {
    title: 'Découper un programme en blocs',
    subtitle: 'des sous-problèmes, des blocs personnalisés, un motif répété par une boucle',
    text: 'Un long programme se découpe en sous-problèmes : chaque morceau fait un seul travail. Un sous-problème devient un bloc personnalisé, défini une fois et appelé autant de fois qu’il faut ; une entrée laisse un nombre libre, choisi à chaque appel. Une frise ou une rosace répète un motif : une boucle contient le motif et le déplacement vers le suivant.',
  },
  recall: {
    title: 'Une boucle « répéter … fois »',
    subtitle: 'un groupe de blocs exécuté plusieurs fois de suite',
    text: 'Dans un script, la boucle « répéter n fois » exécute n fois les blocs placés dans sa bouche, dans l’ordre. Après le dernier tour, le programme continue avec le bloc qui suit la boucle.',
    rule: {
      tag: 'À savoir',
      lines: [
        'répéter $4$ fois [avancer de $30$ ; tourner de $90°$] dessine un carré de côté $30$.',
        'Pour revenir à son point de départ, le lutin fait en tout un tour complet : $4 \\times 90° = 360°$.',
      ],
    },
    example:
      'répéter $3$ fois [avancer de $50$ ; tourner à gauche de $120°$] dessine un triangle équilatéral de côté $50$ : trois virages de $120°$ font $360°$.',
    task: {
      ask: 'Que dessine répéter $5$ fois [avancer de $40$ ; tourner à gauche de $72°$] ?',
      solution: [
        'Cinq côtés de $40$, cinq virages de $72°$ : $5 \\times 72° = 360°$.',
        'Le lutin revient à son départ : c’est un pentagone régulier de côté $40$.',
      ],
    },
  },
  keys: [
    {
      id: 'decouper-en-sous-problemes',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Découper en sous-problèmes', subtitle: 'un morceau, un seul travail' },
      sheet: {
        title: 'Décomposer un problème en sous-problèmes',
        summary:
          'Pour écrire ou lire un long programme, on le découpe en sous-problèmes : chaque morceau fait un seul travail (tracer une zone, aller au centre, tracer une ligne). On coupe là où un travail finit, pas tous les n blocs. Deux morceaux faits des mêmes blocs, avec les mêmes nombres, ne s’écrivent qu’une fois. Le programme principal est alors la liste des noms des morceaux, dans l’ordre.',
        rule: '\\text{programme} = {{\\text{zone}}} \\to \\text{trajet} \\to \\text{ligne} \\to \\text{trajet} \\to {{\\text{zone}}}',
        hook: 'Un morceau, un seul travail ; un morceau qui revient s’écrit une fois',
        example: '5 \\text{ appels, } 4 \\text{ morceaux différents}',
        trap: 'Couper au nombre de blocs sans regarder ce que fait chaque morceau ; prendre un même dessin pour les mêmes blocs',
        exam: 'J’écris le programme principal avec les noms des morceaux, puis je compte les morceaux différents',
        chip: '\\text{zone} \\to \\text{trajet} \\to {{\\text{zone}}}',
      },
      mistake: {
        title: 'Un découpage régulier',
        subtitle: 'un programme de 27 blocs coupé tous les 6 blocs',
        wrongText: 'Cinq morceaux de 6 blocs (le dernier de 3) : c’est découpé.',
        why: 'Un de ces morceaux finit une zone et commence un trajet : il a deux travaux, et aucun morceau ne revient.',
        rightText: 'On coupe là où un travail finit : zone, trajet, ligne, trajet, zone — 4 morceaux différents.',
      },
      example: {
        title: 'Le terrain de sport',
        subtitle: 'deux zones, une ligne centrale, deux trajets',
        text: 'Le robot peint la zone de gauche, va au centre, peint la ligne, va à droite et peint la zone de droite. Les deux zones ont les mêmes blocs : on écrit le morceau « zone » une seule fois et on l’appelle deux fois.',
      },
      quiz: [
        {
          q: 'Un bon morceau d’un programme…',
          options: [
            'fait un seul travail, en entier',
            'a le même nombre de blocs que les autres',
            'commence toujours par « stylo en position d’écriture »',
          ],
          why: 'On coupe là où un travail finit : un trajet sans peinture est aussi un morceau.',
        },
        {
          q: 'Deux morceaux tracent le même dessin, mais pas par le même coin. Ils sont…',
          options: ['deux morceaux différents', 'le même morceau', 'un seul et même travail raté'],
          why: 'Deux morceaux identiques ont les mêmes blocs, dans le même ordre, avec les mêmes nombres.',
        },
      ],
    },
    {
      id: 'bloc-personnalise',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'Ensuite',
      card: { title: 'Un bloc personnalisé', subtitle: 'défini une fois, appelé souvent' },
      sheet: {
        title: 'Créer un bloc personnalisé qui traduit un sous-problème',
        summary:
          'Un bloc personnalisé se définit une fois, sous le chapeau « définir », puis s’appelle comme un bloc ordinaire, autant de fois qu’il faut. Une entrée laisse un nombre libre : la définition écrit le nom de l’entrée, et chaque appel choisit sa valeur. Un bloc qui peint se termine comme il a commencé, le stylo relevé, sinon le trajet suivant est peint.',
        rule: '\\text{carré}({{1{,}5}}) \\quad 4 \\times {{1{,}5}} = 6 \\text{ m}',
        hook: 'Je définis une fois, j’appelle autant de fois qu’il faut',
        example: '\\text{carré}(0{,}7) \\quad \\text{carré}(1{,}3) \\quad \\text{carré}(1{,}9)',
        trap: 'Laisser le stylo baissé à la fin du bloc ; mettre l’entrée à la place d’un autre nombre (l’angle au lieu du côté)',
        exam: 'J’écris la définition avec son entrée, puis chaque appel avec sa valeur',
        chip: '\\text{définir carré}(\\text{côté})',
      },
      mistake: {
        title: 'L’entrée au mauvais endroit',
        subtitle: 'un bloc carré dont l’entrée est l’angle',
        wrongText: 'définir carré (côté) : répéter 4 fois [avancer de 0,6 ; tourner de côté degrés].',
        why: 'L’appel carré (1,6) fait tourner de 1,6° à chaque coin : le robot peint presque une ligne droite.',
        rightText: 'définir carré (côté) : répéter 4 fois [avancer de côté ; tourner de 90°].',
      },
      example: {
        title: 'La cible',
        subtitle: 'trois carrés depuis le même coin',
        formula: '4 \\times (0{,}7 + 1{,}3 + 1{,}9) = 15{,}6 \\text{ m}',
        text: 'Le bloc « carré (côté) » est défini une fois. Les trois appels carré (0,7), carré (1,3) et carré (1,9) peignent trois carrés emboîtés.',
      },
      quiz: [
        {
          q: 'Un bloc personnalisé se définit…',
          options: ['une fois', 'à chaque appel', 'deux fois'],
          why: 'La définition est écrite une fois ; les appels peuvent être aussi nombreux qu’il faut.',
        },
        {
          q: 'Dans « carré (côté) », qui choisit la valeur de « côté » ?',
          options: ['chaque appel du bloc', 'la définition du bloc', 'le robot tout seul'],
          why: 'La définition n’écrit que le mot « côté » : c’est l’appel qui donne le nombre.',
        },
      ],
    },
    {
      id: 'motif-et-boucle',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Enfin',
      card: { title: 'Un motif et une boucle', subtitle: 'une frise, une rosace' },
      sheet: {
        title: 'Construire une figure ou une frise en répétant un motif',
        summary:
          'Une frise répète un motif le long d’une ligne ; une rosace le répète en tournant autour d’un point. La boucle « répéter n fois » contient le motif ET le déplacement vers le motif suivant : une avancée pour une frise, une rotation pour une rosace. Pour une frise, n fois l’avancée donne la longueur ; pour une rosace, n fois l’angle donne un tour complet.',
        rule: 'n \\times \\text{avancée} = {{\\text{longueur}}} \\qquad n \\times \\text{angle} = {{360°}}',
        hook: 'Le motif et le déplacement, dans la boucle',
        example: '7 \\times 0{,}85 = 5{,}95 \\text{ m} \\qquad 6 \\times 60° = 360°',
        trap: 'Sortir l’avancée de la boucle (tous les motifs au même endroit) ; diviser par la taille du motif sans l’espace',
        exam: 'Je calcule n : la longueur divisée par l’avancée, ou 360° divisé par l’angle',
        chip: 'n = \\dfrac{\\text{longueur}}{\\text{avancée}}',
      },
      mistake: {
        title: 'L’avancée sortie de la boucle',
        subtitle: 'répéter 7 fois [dent], puis avancer de 0,85',
        wrongText: 'répéter 7 fois [dent (0,5)] ; avancer de 0,85.',
        why: 'Le robot peint les sept dents au même endroit, puis avance une seule fois.',
        rightText: 'répéter 7 fois [dent (0,5) ; avancer de 0,85] : chaque tour peint une dent et avance.',
      },
      example: {
        title: 'Les dents de requin',
        subtitle: 'un passage de 5,95 m',
        formula: '5{,}95 \\div 0{,}85 = 7',
        text: 'Une dent de 0,5 m et un espace de 0,35 m : le motif avance de 0,85 m. Il faut répéter 7 fois le motif pour aller d’un bord à l’autre.',
      },
      quiz: [
        {
          q: 'Pour une frise de $5{,}4$ m dont le motif avance de $0{,}6$ m, on répète…',
          options: ['$9$ fois', '$5$ fois', '$32{,}4$ fois'],
          why: 'On divise la longueur par l’avancée d’un motif : $5{,}4 \\div 0{,}6 = 9$.',
        },
        {
          q: 'Une rosace de $8$ motifs tourne, à chaque tour, de…',
          options: ['$45°$', '$8°$', '$90°$'],
          why: 'Huit rotations égales font un tour complet : $360° \\div 8 = 45°$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'des morceaux, des blocs, des boucles',
    text: 'Je découpe un programme là où un travail finit, j’écris une seule fois chaque morceau qui revient, et je fais de chaque sous-problème un bloc personnalisé, avec une entrée pour le nombre qui change. Pour une frise ou une rosace, je mets dans la boucle le motif et le déplacement vers le suivant, et je calcule le nombre de tours.',
    note: 'Le robot avance en mètres ; un lutin de Scratch avance en pas. Les règles sont les mêmes.',
  },
  revision: {
    examples: [
      {
        tag: 'Un programme découpé',
        lines: [
          'Un robot peint deux carrés reliés par un trajet sans peinture.',
          'Programme principal : carré ; trajet ; carré.',
          '$3$ appels, $2$ morceaux différents à écrire.',
        ],
      },
      {
        tag: 'Un bloc avec une entrée',
        lines: [
          'définir carré (côté) : stylo en position d’écriture ; répéter $4$ fois [avancer de côté ; tourner de $90°$] ; relever le stylo.',
          'carré ($2$) peint $4 \\times 2 = 8$ m.',
          'carré ($0{,}5$) peint $4 \\times 0{,}5 = 2$ m.',
        ],
      },
      {
        tag: 'Une frise',
        lines: [
          'Motif : une dent de $0{,}4$ m puis un espace de $0{,}2$ m : il avance de $0{,}6$ m.',
          'Sur $4{,}8$ m : $4{,}8 \\div 0{,}6 = 8$ tours.',
          'répéter $8$ fois [dent ; avancer de $0{,}6$].',
        ],
      },
      {
        tag: 'Une rosace',
        lines: [
          '$10$ motifs autour d’un point.',
          'À chaque tour : $360° \\div 10 = 36°$.',
          'répéter $10$ fois [motif ; tourner de $36°$].',
        ],
      },
    ],
    exercises: [
      {
        title: 'Les morceaux',
        level: 1,
        ask: 'Un programme peint trois triangles identiques, reliés par deux trajets identiques. Écris le programme principal et compte les morceaux différents.',
        solution: ['triangle ; trajet ; triangle ; trajet ; triangle.', '$5$ appels, $2$ morceaux différents.'],
      },
      {
        title: 'Un appel',
        level: 1,
        ask: 'Le bloc carré (côté) peint un carré. Combien de mètres peint carré ($2{,}5$) ?',
        solution: ['Un carré a quatre côtés égaux.', '$4 \\times 2{,}5 = 10$ m.'],
      },
      {
        title: 'Deux appels',
        level: 2,
        ask: 'Le robot exécute carré ($1{,}2$) puis carré ($0{,}8$). Combien de mètres de ligne peint-il ?',
        solution: ['$4 \\times 1{,}2 = 4{,}8$ m et $4 \\times 0{,}8 = 3{,}2$ m.', 'En tout : $4{,}8 + 3{,}2 = 8$ m.'],
      },
      {
        title: 'La frise de créneaux',
        level: 3,
        ask: 'Un motif avance de $0{,}9$ m. Combien de fois le répéter pour une bordure de $8{,}1$ m ?',
        solution: ['$8{,}1 \\div 0{,}9 = 9$.', 'On répète le motif $9$ fois.'],
      },
      {
        title: 'La rosace',
        level: 4,
        ask: 'Une rosace a $12$ motifs autour d’un point. De quel angle tourner après chaque motif ? Que se passe-t-il avec $25°$ ?',
        solution: ['$360° \\div 12 = 30°$.', 'Avec $25°$ : $12 \\times 25° = 300°$, la rosace ne se referme pas.'],
      },
      {
        title: 'Le bloc de Lou',
        level: 5,
        ask: 'Lou définit triangle (côté) : stylo en position d’écriture ; répéter $3$ fois [avancer de côté ; tourner de $120°$]. Elle appelle triangle ($1$), avancer de $2$, triangle ($1$). Qu’a-t-elle oublié ? Combien de mètres sont peints ?',
        solution: [
          'Elle n’a pas relevé le stylo à la fin du bloc : le trajet de $2$ m est peint.',
          '$3 + 2 + 3 = 8$ m au lieu de $6$ m.',
        ],
      },
    ],
    brevet:
      'on décrit ce que fait chaque morceau du programme, on écrit le bloc avec son entrée, puis on justifie le nombre de répétitions par un calcul : longueur divisée par l’avancée, ou 360° divisé par l’angle.',
    next: 'La leçon suivante : « Boucles « jusqu’à » et conditions ».',
  },
  flat: {
    // its own flat world « Le robot traceur » on kit2d (world/story.js — the city-stade, the school's courtyard, the
    // new bike path), its blocks drawn and carried with kit2d/gestures/code/
    world: 'marking-robot',
    worldName: 'Le robot traceur',
    emoji: '🤖',
    minutes: 45,
    description:
      'Le robot traceur de la ville peint les lignes des terrains : découper son travail en sous-problèmes, fabriquer ses propres blocs, puis répéter un motif avec une boucle pour peindre une frise.',
    exclude: [
      'La boucle « répéter jusqu’à » et les conditions (leçon suivante)',
      'Les scripts en parallèle et les messages',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant la leçon : un script de blocs, une boucle « répéter … fois », un déplacement avec des angles, le périmètre d’un carré.',
      },
      'decouper-en-sous-problemes': {
        slug: 'le-city-stade',
        title: 'Le city-stade',
        desc: 'Un ruban de 27 blocs peint tout le terrain : le couper en morceaux qui ont chacun un travail, et voir lesquels reviennent.',
        action: 'Je coupe le ruban',
        minutes: 14,
      },
      'bloc-personnalise': {
        slug: 'la-cour-de-l-ecole',
        title: 'La cour de l’école',
        desc: 'La marelle de l’école : un bloc « case » défini une fois, appelé huit fois ; puis une entrée pour changer sa taille.',
        action: 'Je fabrique le bloc',
        minutes: 14,
      },
      'motif-et-boucle': {
        slug: 'la-piste-cyclable',
        title: 'La piste cyclable',
        desc: 'Les dents de requin d’un passage : un motif, une boucle, et le nombre de tours qui remplit la largeur.',
        action: 'Je répète le motif',
        minutes: 12,
      },
      fiche: {
        desc: 'Les morceaux et le programme principal, le bloc et son entrée, le motif dans la boucle : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'Les créneaux de la bordure du boulodrome, comme au brevet : un motif, un bloc, une boucle et la longueur peinte.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'decouper-en-sous-problemes',
          levels: [[1, 'morceaux']],
          names: ['Course : les morceaux'],
          edge: 'Les morceaux',
        },
        {
          key: 'bloc-personnalise',
          levels: [
            [1.1, 'appel'],
            [1.15, 'appel', 'entree'],
          ],
          names: ['Course : un appel', 'Course : l’entrée'],
          edge: 'Le bloc',
        },
        {
          key: 'motif-et-boucle',
          levels: [
            [1.1, 'frise'],
            [1.15, 'frise', 'rosace'],
          ],
          names: ['Course : la frise', 'Course : la rosace'],
          edge: 'La boucle',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['morceaux', { key: 'decouper-en-sous-problemes' }],
            ['appel', { key: 'bloc-personnalise' }],
            ['frise', { key: 'motif-et-boucle' }],
          ],
          [
            1.3,
            ['morceaux', { key: 'decouper-en-sous-problemes' }],
            ['entree', { key: 'bloc-personnalise' }],
            ['rosace', { key: 'motif-et-boucle' }],
          ],
        ],
        names: ['Course : tout le robot', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le robot',
      },
      notes: {
        'decouper-en-sous-problemes':
          'Un morceau fait un seul travail ; un morceau qui revient s’écrit une fois, le programme principal l’appelle.',
        'bloc-personnalise':
          'Un bloc personnalisé se définit une fois et s’appelle souvent ; une entrée laisse le nombre au choix de l’appel.',
        'motif-et-boucle':
          'La boucle contient le motif et le déplacement ; n fois l’avancée donne la longueur, n fois l’angle donne 360°.',
      },
    },
  },
};
