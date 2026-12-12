/**
 * THE SPEC of lesson `frises-pavages-rosaces` — its rules written ONCE.
 * `npm run lesson:build -- frises-pavages-rosaces` compiles it into the knowledge sheets, the revision page, the
 * exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config,
 * world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it:
 * `world/yard.js`, `world/story.js` (its own flat world « Les carreaux de ciment » — the wall of samples, the rosace
 * panel, the entrance floor), `world/waves.js` (the quick questions). Design: docs/reports/DESIGN_2D_FRISES_PAVAGES_ROSACES.md.
 * Own numbers; no money. The keys follow the STORY: 🗝 reconnaitre (P1), 🗝 rosace (P2), 🗝 construire (P3).
 */
export default {
  id: 'frises-pavages-rosaces',
  concept: {
    title: 'Frises, pavages et rosaces',
    subtitle: 'un motif, et ce qui le répète',
    text: 'Dans une frise, un motif se répète par une translation ; dans un pavage, dans deux directions. Pour savoir quelle transformation amène un motif sur un autre, on regarde comment un calque posé sur le premier doit bouger : glisser, se retourner, tourner autour d’un point, s’agrandir. Une rosace est un motif et ses images par les rotations de même centre et d’angle $360^\\circ \\div n$.',
  },
  recall: {
    title: 'Les transformations déjà vues',
    subtitle: 'glisser, retourner, faire un demi-tour, tourner',
    formula: '360^\\circ',
    text: 'Une translation fait glisser une figure sans la tourner. Une symétrie axiale la retourne par-dessus une droite. Une symétrie centrale lui fait faire un demi-tour autour d’un point. Une rotation la fait tourner autour d’un point, d’un angle donné.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Un tour complet mesure $360^\\circ$ ; un demi-tour, $180^\\circ$ : la symétrie centrale est la rotation de $180^\\circ$.',
      ],
    },
    example: 'Un carré qui tourne de $90^\\circ$ autour de son centre retombe sur lui-même.',
    task: {
      ask: 'Une figure tourne de $120^\\circ$, puis encore de $120^\\circ$, autour du même point. De combien a-t-elle tourné en tout ?',
      solution: [
        'Les deux rotations ont le même centre : leurs angles s’ajoutent.',
        '$120 + 120 = 240$ : $240^\\circ$.',
      ],
    },
  },
  keys: [
    {
      id: 'reconnaitre',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Quelle transformation ?', subtitle: 'le calque glisse, se retourne, tourne, s’agrandit' },
      sheet: {
        title:
          'Identifier la transformation qui fait passer d’un motif à un autre dans une frise, un pavage ou une rosace',
        summary:
          'Je pose un calque sur le premier motif et je cherche comment il doit bouger pour couvrir le second. S’il glisse sans tourner : c’est une translation. S’il doit se retourner par-dessus une droite : une symétrie axiale. S’il fait un demi-tour autour d’un point : une symétrie centrale (la rotation de $180^\\circ$). S’il tourne autour d’un point d’un autre angle : une rotation. S’il s’agrandit ou rétrécit depuis un point : une homothétie. Une frise répète un motif par une translation ; un pavage, par des translations dans deux directions.',
        rule: '\\text{glisser, retourner, tourner, agrandir}',
        hook: 'Un calque sur le premier motif : comment doit-il bouger ?',
        example: '\\text{glissé de } 20 \\text{ cm} \\ \\longrightarrow\\ \\text{translation}',
        trap: 'Prendre une symétrie pour une translation : regarder de quel côté pointe le motif',
        exam: 'Je nomme la transformation avec ses éléments : le vecteur ou la longueur de la translation, l’axe de la symétrie, le centre et l’angle de la rotation, le centre et le rapport de l’homothétie',
        chip: '\\text{calque}',
      },
      mistake: {
        title: 'Un miroir pris pour un glissement',
        subtitle: 'deux motifs de part et d’autre d’un joint',
        wrongText: 'Il dit : « le second est le premier glissé : une translation ».',
        why: 'Glissé, le calque tombe bien sur le second motif, mais il pointe de l’autre côté : il faut le retourner.',
        rightText: 'Le calque doit se retourner par-dessus le joint : une symétrie axiale.',
      },
      example: {
        title: 'Une frise de carreaux',
        subtitle: 'un motif par carreau de $15$ cm',
        formula: 'F_1 \\to F_2 : 15 \\text{ cm} \\qquad F_1 \\to F_4 : 45 \\text{ cm}',
        text: 'Chaque motif est l’image du précédent par la même translation de $15$ cm : le motif $4$ est l’image du motif $1$ par la translation de $3 \\times 15 = 45$ cm.',
      },
      quiz: [
        {
          q: 'Un motif et son image sont de part et d’autre d’une droite, retournés comme dans un miroir. C’est…',
          options: ['une symétrie axiale', 'une translation', 'une homothétie'],
          why: 'Le calque doit se retourner par-dessus la droite.',
        },
        {
          q: 'Un motif fait un demi-tour autour d’un point. C’est…',
          options: ['une symétrie centrale', 'une translation', 'une symétrie axiale'],
          why: 'Un demi-tour autour d’un point est la symétrie centrale, la rotation de $180^\\circ$.',
        },
      ],
    },
    {
      id: 'rosace',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'Ensuite',
      card: { title: 'Décrire une rosace', subtitle: 'un centre, un angle de $360^\\circ \\div n$' },
      sheet: {
        title: 'Décrire les transformations qui permettent de construire une rosace',
        summary:
          'Une rosace de $n$ motifs identiques autour d’un point $O$ est un motif et ses images par les rotations de centre $O$ et d’angle $360^\\circ \\div n$, $2 \\times (360^\\circ \\div n)$, … Elle retombe sur elle-même quand on la tourne de $360^\\circ \\div n$ ou d’un multiple. Si le motif est symétrique, la rosace a $n$ axes de symétrie passant par $O$ ; si le motif ne l’est pas (un moulin), elle n’en a aucun.',
        rule: '\\alpha = 360^\\circ \\div {{n}}',
        hook: 'Elle retombe sur elle-même tous les $360^\\circ \\div n$',
        example: 'n = 8 \\ \\longrightarrow\\ \\alpha = 45^\\circ',
        trap: 'Compter un axe par pétale quand le motif n’est pas symétrique : un moulin n’a aucun axe',
        exam: 'Je donne le centre de la rosace, l’angle $360^\\circ \\div n$ de la rotation qui amène un motif sur le suivant, et ses axes',
        chip: '360^\\circ \\div n',
      },
      mistake: {
        title: 'Autant d’axes que de bras',
        subtitle: 'un moulin à $4$ bras qui ne sont pas symétriques',
        wrongText: 'Il dit : « $4$ bras, donc $4$ axes ».',
        why: 'Plié le long de n’importe quelle droite, le moulin ne retombe pas sur lui-même : ses bras ne sont pas symétriques.',
        rightText: 'Le moulin retombe sur lui-même tous les $90^\\circ$, mais il n’a aucun axe.',
      },
      example: {
        title: 'Une rosace de $10$ pétales',
        subtitle: 'des pétales symétriques',
        formula: '360^\\circ \\div 10 = 36^\\circ',
        text: 'Elle est un pétale et ses images par les rotations de centre $O$ et d’angle $36^\\circ$, $72^\\circ$, … Ses pétales sont symétriques : elle a $10$ axes.',
      },
      quiz: [
        {
          q: 'Une rosace de $12$ pétales identiques retombe sur elle-même quand on la tourne de…',
          options: ['$30^\\circ$', '$12^\\circ$', '$15^\\circ$'],
          why: '$360 \\div 12 = 30$.',
        },
        {
          q: 'Un moulin à $6$ bras non symétriques a combien d’axes de symétrie ?',
          options: ['aucun', '$6$', '$3$'],
          why: 'Ses bras ne sont pas symétriques : aucun pli ne le fait retomber sur lui-même.',
        },
      ],
    },
    {
      id: 'construire',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Construire par rotations', subtitle: 'le même angle, encore et encore' },
      sheet: {
        title: 'Construire une rosace en enchaînant des rotations à partir d’un motif',
        summary:
          'Pour construire une rosace de $n$ motifs, je fais tourner le motif de $\\alpha = 360^\\circ \\div n$ autour du centre, puis je recommence sur l’image : $n - 1$ fois. Les $n$ angles font un tour : $n \\times \\alpha = 360^\\circ$. Deux rotations de même centre s’enchaînent en une seule : leurs angles s’ajoutent. Un angle qui ne divise pas $360^\\circ$ ne ferme pas : le dernier motif chevauche le premier.',
        rule: '{{n}} \\times \\alpha = 360^\\circ',
        hook: 'Le même centre, le même angle, $n - 1$ fois',
        example: '\\alpha = 40^\\circ \\ \\longrightarrow\\ 9 \\times 40^\\circ = 360^\\circ',
        trap: 'Un angle qui ne divise pas $360^\\circ$ : la rosace ne se ferme pas',
        exam: 'Je calcule l’angle $360^\\circ \\div n$, je tourne le motif autour du centre, $n - 1$ fois, en partant chaque fois de la dernière image',
        chip: 'n \\times \\alpha = 360^\\circ',
      },
      mistake: {
        title: 'L’angle pris pour le nombre',
        subtitle: 'une rosace de $12$ pétales',
        wrongText: 'Il tourne le pétale de $12^\\circ$ à chaque fois.',
        why: 'Ses $12$ pétales ne couvrent que $12 \\times 12 = 144^\\circ$ du tour : ils sont serrés d’un côté.',
        rightText: 'Il tourne le pétale de $360 \\div 12 = 30^\\circ$ à chaque fois.',
      },
      example: {
        title: 'Une rosace de $6$ motifs',
        subtitle: 'tracée au compas et au rapporteur',
        formula: '360^\\circ \\div 6 = 60^\\circ',
        text: 'Je tourne le motif de $60^\\circ$ autour du centre, cinq fois. La rotation de $120^\\circ$ envoie le motif $1$ sur le motif $3$ : deux rotations de $60^\\circ$.',
      },
      quiz: [
        {
          q: 'Pour une rosace de $8$ motifs, je tourne le motif à chaque fois de…',
          options: ['$45^\\circ$', '$8^\\circ$', '$22{,}5^\\circ$'],
          why: '$360 \\div 8 = 45$.',
        },
        {
          q: 'Je tourne un motif de $70^\\circ$ à chaque fois, autour du même centre. La rosace se ferme-t-elle ?',
          options: ['non', 'oui, après $5$ motifs', 'oui, après $7$ motifs'],
          why: '$360 \\div 70$ ne tombe pas juste : $5 \\times 70 = 350$, le motif suivant chevauche le premier.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un calque, un centre, un angle',
    text: 'Pour reconnaître une transformation, je regarde comment un calque doit bouger : glisser (translation), se retourner (symétrie axiale), faire un demi-tour (symétrie centrale), tourner (rotation), s’agrandir (homothétie). Une rosace de $n$ motifs est un motif et ses images par les rotations de centre $O$ et d’angle $360^\\circ \\div n$ ; pour la construire, je tourne le motif de cet angle, $n - 1$ fois.',
    note: 'Une rosace de motifs symétriques a autant d’axes que de motifs ; un moulin n’en a aucun.',
  },
  revision: {
    examples: [
      {
        tag: 'Une frise',
        lines: [
          'Une frise de carreaux de $15$ cm, un motif par carreau.',
          'Le calque posé sur le motif $1$ glisse de $15$ cm et couvre le motif $2$ : une translation.',
          'Le motif $5$ est l’image du motif $1$ par la translation de $4 \\times 15 = 60$ cm.',
        ],
      },
      {
        tag: 'Une rosace décrite',
        lines: [
          'Une rosace a $10$ pétales identiques et symétriques autour de $O$.',
          '$360 \\div 10 = 36$ : elle retombe sur elle-même tous les $36^\\circ$.',
          'Elle a $10$ axes de symétrie, tous passant par $O$.',
        ],
      },
      {
        tag: 'Une rosace tracée',
        lines: [
          'Un logo de $6$ motifs autour d’un centre, sur un cahier.',
          'Je tourne le motif de $360 \\div 6 = 60^\\circ$ autour du centre, cinq fois.',
          'La rotation de $180^\\circ$ envoie le motif $1$ sur le motif $4$ : trois rotations de $60^\\circ$.',
        ],
      },
    ],
    traps: [
      {
        tag: 'Le demi-tour',
        lines: [
          'Un demi-tour autour d’un point est une symétrie centrale ET une rotation de $180^\\circ$ : les deux noms sont justes.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le motif suivant',
        level: 1,
        ask: 'Une frise répète un motif tous les $12$ cm. Par quelle translation passe-t-on du motif $1$ au motif $6$ ?',
        solution: ['Du motif $1$ au motif $6$, il y a $5$ pas.', 'La translation de $5 \\times 12 = 60$ cm.'],
      },
      {
        title: 'L’angle d’une rosace',
        level: 1,
        ask: 'Une rosace a $15$ pétales identiques autour de son centre. De quel angle tourne-t-on pour passer d’un pétale au suivant ?',
        solution: ['Les pétales se partagent un tour complet.', '$360 \\div 15 = 24^\\circ$.'],
      },
      {
        title: 'Combien de pétales ?',
        level: 2,
        ask: 'Une rosace retombe sur elle-même tous les $40^\\circ$, et pas avant. Combien a-t-elle de pétales ?',
        solution: ['$n \\times 40 = 360$.', '$n = 360 \\div 40 = 9$ pétales.'],
      },
      {
        title: 'Les axes d’une rosace',
        level: 3,
        ask: 'Une rosace a $7$ pétales identiques et symétriques. Combien a-t-elle d’axes de symétrie ? Et un moulin à $7$ bras non symétriques ?',
        solution: [
          'Chaque pétale symétrique donne un axe passant par le centre : $7$ axes.',
          'Le moulin n’en a aucun.',
        ],
      },
      {
        title: 'Deux rotations enchaînées',
        level: 4,
        ask: 'Une rosace a $12$ pétales numérotés dans l’ordre. Quelle rotation de centre $O$ envoie le pétale $1$ sur le pétale $5$ ?',
        solution: [
          'D’un pétale au suivant : $360 \\div 12 = 30^\\circ$.',
          'Du pétale $1$ au pétale $5$ : $4 \\times 30 = 120^\\circ$.',
        ],
      },
      {
        title: 'Un tampon qui ne ferme pas',
        level: 5,
        ask: 'On tamponne un motif, puis on le tourne de $80^\\circ$ autour d’un centre, et ainsi de suite. Combien de tampons tiennent avant de dépasser un tour ? La rosace se ferme-t-elle ?',
        solution: [
          '$4 \\times 80 = 320$ : $5$ tampons, de $0$ à $320^\\circ$ ; le suivant serait à $400^\\circ$, au-delà d’un tour.',
          '$360 \\div 80$ ne tombe pas juste : le sixième tampon ne retombe pas sur le premier, la rosace ne se ferme pas.',
        ],
      },
    ],
    brevet:
      'on nomme la transformation avec tous ses éléments : la translation par sa longueur et sa direction, la symétrie axiale par son axe, la rotation par son centre, son angle et son sens, l’homothétie par son centre et son rapport ; pour une rosace, on écrit l’angle $360^\\circ \\div n$.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // its own flat world « Les carreaux de ciment » on kit2d (world/story.js — the wall of samples, the rosace panel,
    // the entrance floor). He WALKS, indoors.
    world: 'tile-workshop',
    worldName: 'Les carreaux de ciment',
    emoji: '🧩',
    minutes: 50,
    description:
      'Un stage d’observation dans un atelier de carreaux de ciment : reconnaître comment un motif se répète, décrire une rosace, construire celle du sol de l’entrée.',
    exclude: [
      'Les dix-sept groupes de pavages du plan',
      'La symétrie glissée nommée comme telle',
      'Le centre d’une rotation retrouvé à partir d’une figure et de son image',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant : la translation, les symétries, l’image par une rotation.',
      },
      reconnaitre: {
        slug: 'le-mur-d-echantillons',
        title: 'Le mur d’échantillons',
        desc: 'Un calque, une punaise, un miroir : qu’est-ce qui amène ce motif sur celui-là ?',
        action: 'Je déplace le calque',
        minutes: 15,
      },
      rosace: {
        slug: 'la-rosace',
        title: 'La rosace',
        desc: 'Je tourne la rosace punaisée : quand retombe-t-elle sur elle-même ?',
        action: 'Je tourne',
        minutes: 15,
      },
      construire: {
        slug: 'le-sol-de-l-entree',
        title: 'Le sol de l’entrée',
        desc: 'Un motif, un centre, un angle : je tamponne la rosace.',
        action: 'Je tamponne',
        minutes: 12,
      },
      fiche: {
        desc: 'Reconnaître une transformation, décrire une rosace, la construire : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La rosace du sol, comme au brevet : la transformation d’un pétale au suivant, son angle, une rotation enchaînée.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'reconnaitre',
          levels: [
            [1, 'quelle'],
            [1.1, 'quelle', 'frise'],
          ],
          names: ['Course : quelle transformation ?', 'Course : les frises'],
          edge: 'Le mur d’échantillons',
        },
        {
          key: 'rosace',
          levels: [
            [1.1, 'angle'],
            [1.15, 'angle', 'axes'],
          ],
          names: ['Course : l’angle d’une rosace', 'Course : ses axes'],
          edge: 'La rosace',
        },
        {
          key: 'construire',
          levels: [[1.1, 'ferme', 'chaine']],
          names: ['Course : le tampon'],
          edge: 'Le sol de l’entrée',
        },
      ],
      summary: {
        levels: [
          [1.15, ['quelle', { key: 'reconnaitre' }], ['angle', { key: 'rosace' }], ['ferme', { key: 'construire' }]],
          [1.3, ['frise', { key: 'reconnaitre' }], ['axes', { key: 'rosace' }], ['chaine', { key: 'construire' }]],
        ],
        names: ['Course : tout l’atelier', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La pose du sol',
      },
      notes: {
        reconnaitre: 'Un calque sur le motif : glisser, retourner, tourner, agrandir.',
        rosace: 'Une rosace de n motifs retombe sur elle-même tous les 360° ÷ n ; n axes si le motif est symétrique.',
        construire: 'Tourner le motif de 360° ÷ n, n − 1 fois : n × α = 360°.',
      },
    },
  },
};
