/**
 * THE SPEC of lesson `rotation` — its rules written ONCE.
 * `npm run lesson:build -- rotation` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/story.js` (its own flat world « La fête foraine » — the big wheel, the crane truck, the entrance arch's sun),
 * `world/waves.js` (the quick questions). Design: docs/reports/DESIGN_2D_ROTATION.md. Own numbers; no money.
 * The keys follow the STORY: 🗝 image-point (P1), 🗝 image-figure (P2), 🗝 conservation (P3).
 */
export default {
  id: 'rotation',
  concept: {
    title: 'Faire tourner une figure : la rotation',
    subtitle: 'un centre, un angle, un sens',
    text: 'Une rotation fait tourner chaque point autour d’un centre, d’un même angle, dans un même sens. Le point reste à la même distance du centre : il se déplace sur un cercle. Une figure qui tourne garde ses longueurs, ses angles et son aire : elle est seulement tournée.',
  },
  recall: {
    title: 'Le cercle et le rapporteur',
    subtitle: 'tous les points d’un cercle sont à la même distance du centre',
    formula: 'OM = r',
    text: 'Le cercle de centre $O$ et de rayon $r$ est formé de tous les points situés à la distance $r$ de $O$. Un angle se mesure au rapporteur, son centre posé sur le sommet de l’angle.',
    rule: {
      tag: 'À savoir',
      lines: ['Un tour complet mesure $360^\\circ$, un demi-tour $180^\\circ$, un quart de tour $90^\\circ$.'],
    },
    example: 'Un point $M$ du cercle de centre $O$ et de rayon $4$ cm est à $4$ cm de $O$ : $OM = 4$ cm.',
    task: {
      ask: 'Le point $P$ est sur le cercle de centre $O$ et de diamètre $14$ cm. Combien mesure $OP$ ?',
      solution: ['Le rayon est la moitié du diamètre.', '$OP = 14 \\div 2 = 7$ cm.'],
    },
  },
  keys: [
    {
      id: 'image-point',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'L’image d’un point', subtitle: 'la même distance, l’angle dans le sens donné' },
      sheet: {
        title: 'Construire l’image d’un point par une rotation de centre, d’angle et de sens donnés',
        summary:
          "La rotation de centre $O$, d’angle $\\alpha$, dans un sens donné, envoie le point $M$ sur le point $M'$ tel que $OM' = OM$ et $\\widehat{MOM'} = \\alpha$, l’angle étant mesuré dans ce sens. Pour construire $M'$ : je trace le cercle de centre $O$ qui passe par $M$, je mesure l’angle au rapporteur à partir de $[OM)$, dans le sens donné, et $M'$ est où ce côté coupe le cercle. Tourner de $\\alpha$ dans un sens revient à tourner de $360^\\circ - \\alpha$ dans l’autre.",
        rule: "OM' = OM \\qquad \\widehat{MOM'} = {{\\alpha}}",
        hook: 'Le compas pour la distance, le rapporteur pour l’angle',
        example: "OM = 3 \\text{ cm}, \\ \\alpha = 70^\\circ \\ \\longrightarrow\\ OM' = 3 \\text{ cm}",
        trap: 'Oublier le sens, ou lire l’angle sur la longueur du chemin parcouru',
        exam: 'Je trace au compas le cercle du centre qui passe par le point, je mesure l’angle au rapporteur dans le sens donné, je place l’image',
        chip: "OM' = OM",
      },
      mistake: {
        title: 'Le sens oublié',
        subtitle: 'tourner de $90^\\circ$ dans le sens inverse des aiguilles d’une montre',
        wrongText: 'Il mesure $90^\\circ$ à partir de $[OM)$ dans le sens des aiguilles d’une montre.',
        why: 'Son point est bien à $90^\\circ$ de $M$, mais de l’autre côté : le sens fait partie de la rotation.',
        rightText: 'Il mesure $90^\\circ$ dans le sens inverse des aiguilles d’une montre.',
      },
      example: {
        title: 'Un manège qui tourne',
        subtitle: 'un siège à $4$ m du centre',
        formula: "OS' = OS = 4 \\text{ m} \\qquad \\widehat{SOS'} = 120^\\circ",
        text: 'Le manège tourne d’un tiers de tour : le siège reste à $4$ m du centre et tourne de $120^\\circ$.',
      },
      quiz: [
        {
          q: "$M'$ est l’image de $M$ par une rotation de centre $O$ ; $OM = 6$ cm. Alors $OM'$ mesure…",
          options: ['$6$ cm', '$12$ cm', '$3$ cm'],
          why: 'Une rotation garde la distance au centre.',
        },
        {
          q: 'Tourner de $40^\\circ$ dans un sens, c’est tourner dans l’autre sens de…',
          options: ['$320^\\circ$', '$140^\\circ$', '$40^\\circ$'],
          why: '$360 - 40 = 320$ : le reste du tour.',
        },
      ],
    },
    {
      id: 'image-figure',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'L’image d’une figure', subtitle: 'les images des sommets, reliées' },
      sheet: {
        title: 'Construire l’image d’une figure par une rotation',
        summary:
          'Pour construire l’image d’un polygone par une rotation, je construis l’image de chacun de ses sommets, puis je relie ces images dans le même ordre. La figure image est la même figure, tournée : un segment et son image forment un angle égal à l’angle de la rotation. Faire glisser la figure jusqu’à l’image d’un seul sommet ne suffit pas : elle doit tourner aussi.',
        rule: "A \\mapsto A' \\quad B \\mapsto B' \\quad C \\mapsto C' \\qquad \\big((AB), ({A'}{B'})\\big) = {{\\alpha}}",
        hook: 'Sommet par sommet, puis je relie',
        example: '\\text{quart de tour autour de } O : (2 ; 1) \\mapsto (-1 ; 2)',
        trap: 'Faire glisser la figure sans la tourner, ou la tourner autour d’un autre point que le centre',
        exam: 'Je construis l’image de chaque sommet, je les relie dans le même ordre, je vérifie qu’un côté et son image forment l’angle de la rotation',
        chip: "A \\mapsto A'",
      },
      mistake: {
        title: 'Une figure glissée',
        subtitle: 'un triangle qui doit tourner de $90^\\circ$',
        wrongText: 'Il construit l’image d’un sommet, puis fait glisser le triangle jusqu’à elle.',
        why: 'Son triangle n’a pas tourné : ses côtés gardent leur direction, alors qu’ils devraient tourner de $90^\\circ$.',
        rightText: 'Il construit l’image des trois sommets, puis les relie.',
      },
      example: {
        title: 'Le plateau tournant',
        subtitle: 'un triangle tourné d’un quart de tour',
        formula: "A(3 ; 0) \\mapsto A'(0 ; 3)",
        text: 'Un quart de tour dans le sens inverse des aiguilles d’une montre autour de l’origine : le point $(3 ; 0)$ arrive en $(0 ; 3)$. Les trois sommets tournent, et le triangle avec eux.',
      },
      quiz: [
        {
          q: 'Pour construire l’image d’un triangle par une rotation, on…',
          options: [
            'construit les images des trois sommets',
            'construit l’image d’un seul sommet',
            'trace la figure à côté',
          ],
          why: 'Trois images de sommets, reliées dans le même ordre, donnent le triangle image.',
        },
        {
          q: 'Un segment et son image par une rotation d’angle $50^\\circ$ forment un angle de…',
          options: ['$50^\\circ$', '$0^\\circ$', '$130^\\circ$'],
          why: 'La figure entière tourne de l’angle de la rotation.',
        },
      ],
    },
    {
      id: 'conservation',
      point: 'P3',
      kind: 'relationship',
      type: 'formules',
      link: 'Et pour finir',
      card: { title: 'Ce que la rotation garde', subtitle: 'longueurs, angles et aires' },
      sheet: {
        title:
          'Utiliser la conservation des longueurs, des angles et des aires par une rotation pour calculer une grandeur',
        summary:
          'Une rotation conserve les longueurs, les angles et les aires : l’image d’un segment a la même longueur, l’image d’un angle la même mesure, l’image d’une figure la même aire. Pour calculer une mesure de l’image, je reconnais la rotation, j’associe chaque élément à son homologue et je reporte la mesure. Entre $n$ figures identiques réparties autour d’un centre, l’angle est $360^\\circ \\div n$.',
        rule: "{A'}{B'} = AB \\qquad \\widehat{ {A'}{B'}{C'} } = \\widehat{ABC} \\qquad \\mathcal{A}' = {{\\mathcal{A}}}",
        hook: 'Je reporte la mesure de l’homologue',
        example: "AB = 5 \\text{ cm} \\ \\longrightarrow\\ A'B' = 5 \\text{ cm}",
        trap: 'Ajouter l’angle de la rotation à un angle de la figure',
        exam: 'J’écris que la figure est l’image de l’autre par une rotation, qui conserve les longueurs, les angles et les aires, puis je reporte la mesure',
        chip: "\\mathcal{A}' = \\mathcal{A}",
      },
      mistake: {
        title: 'Un angle qui tourne',
        subtitle: 'un triangle tourné de $30^\\circ$ ; un de ses angles mesure $50^\\circ$',
        wrongText: 'L’angle homologue de l’image mesure $50 + 30 = 80^\\circ$.',
        why: 'La figure tourne, mais ses angles ne changent pas : l’angle de la rotation n’est pas un angle de la figure.',
        rightText: 'L’angle homologue mesure $50^\\circ$.',
      },
      example: {
        title: 'Les pales d’une éolienne',
        subtitle: 'trois pales identiques autour du moyeu',
        formula: '360^\\circ \\div 3 = 120^\\circ',
        text: 'Chaque pale est l’image de la précédente par une rotation de $120^\\circ$ autour du moyeu : elles ont la même longueur et la même aire.',
      },
      quiz: [
        {
          q: 'Une figure d’aire $9$ cm² tourne autour d’un point. L’aire de son image mesure…',
          options: ['$9$ cm²', '$18$ cm²', 'on ne peut pas savoir'],
          why: 'Une rotation conserve les aires.',
        },
        {
          q: 'Dix pièces identiques sont réparties autour d’un centre. L’angle entre deux pièces voisines mesure…',
          options: ['$36^\\circ$', '$10^\\circ$', '$350^\\circ$'],
          why: '$360 \\div 10 = 36$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un centre, un angle, un sens ; tout se garde',
    text: 'Pour construire l’image d’un point, je garde sa distance au centre et je tourne de l’angle donné, dans le sens donné. Pour une figure, je construis les images de ses sommets et je les relie. Une rotation conserve les longueurs, les angles et les aires : je reporte les mesures de l’homologue.',
    note: 'Tourner de α dans un sens, c’est tourner de 360° − α dans l’autre.',
  },
  revision: {
    examples: [
      {
        tag: 'L’image d’un point',
        lines: [
          '$O$ centre, $OM = 2{,}5$ cm, angle $60^\\circ$ dans le sens des aiguilles d’une montre.',
          'Le cercle de centre $O$ qui passe par $M$, puis le rapporteur centré en $O$.',
          "$OM' = 2{,}5$ cm et $\\widehat{MOM'} = 60^\\circ$.",
        ],
      },
      {
        tag: 'Un quart de tour sur un quadrillage',
        lines: [
          'Autour de l’origine, un quart de tour dans le sens inverse des aiguilles d’une montre.',
          'Le point $(3 ; 1)$ arrive en $(-1 ; 3)$.',
          'Dans le sens des aiguilles d’une montre, il arriverait en $(1 ; -3)$.',
        ],
      },
      {
        tag: 'Une mesure reportée',
        lines: [
          "$A'B'C'$ est l’image de $ABC$ par une rotation ; $BC = 7$ cm, $\\widehat{ABC} = 35^\\circ$.",
          'La rotation conserve les longueurs et les angles.',
          "$B'C' = 7$ cm et $\\widehat{A'B'C'} = 35^\\circ$.",
        ],
      },
    ],
    exercises: [
      {
        title: 'La distance au centre',
        level: 1,
        ask: "$P'$ est l’image de $P$ par la rotation de centre $O$ d’angle $110^\\circ$. On sait que $OP = 4{,}8$ cm. Combien mesure $OP'$ ?",
        solution: ['Une rotation garde la distance au centre.', "$OP' = OP = 4{,}8$ cm."],
      },
      {
        title: 'L’autre sens',
        level: 1,
        ask: 'Une roue tourne de $70^\\circ$ dans le sens des aiguilles d’une montre. De combien de degrés aurait-elle dû tourner dans l’autre sens pour arriver au même endroit ?',
        solution: ['Les deux rotations font ensemble un tour complet.', '$360 - 70 = 290^\\circ$.'],
      },
      {
        title: 'Un point du quadrillage',
        level: 2,
        ask: "Dans un repère d’origine $O$, on tourne le point $A(4 ; 2)$ d’un quart de tour autour de $O$, dans le sens des aiguilles d’une montre. Quelles sont les coordonnées de $A'$ ?",
        solution: ['Un quart de tour dans ce sens envoie $(x ; y)$ sur $(y ; -x)$.', "$A'(2 ; -4)$."],
      },
      {
        title: 'Un segment et son image',
        level: 3,
        ask: "Le segment $[A'B']$ est l’image de $[AB]$ par une rotation de centre $O$ et d’angle $35^\\circ$. Quel angle forment les droites $(AB)$ et $(A'B')$ ?",
        solution: [
          'La figure entière tourne de l’angle de la rotation.',
          'Les droites forment un angle de $35^\\circ$.',
        ],
      },
      {
        title: 'Une aire reportée',
        level: 4,
        ask: "Le rectangle $EFGH$ mesure $3$ cm sur $6{,}5$ cm. Son image par une rotation est $E'F'G'H'$. Calcule l’aire de $E'F'G'H'$.",
        solution: [
          'L’aire de $EFGH$ : $3 \\times 6{,}5 = 19{,}5$ cm².',
          'Une rotation conserve les aires : $19{,}5$ cm².',
        ],
      },
      {
        title: 'Une rosace de pétales',
        level: 5,
        ask: 'Une rosace a $12$ pétales identiques autour d’un centre ; chaque pétale a une aire de $0{,}75$ cm². Calcule l’angle entre deux pétales voisins, puis l’aire totale des pétales.',
        solution: [
          'Chaque pétale est l’image du précédent par une rotation : $360 \\div 12 = 30^\\circ$.',
          'Les pétales ont la même aire : $12 \\times 0{,}75 = 9$ cm².',
        ],
      },
    ],
    brevet:
      'on nomme la rotation (son centre, son angle, son sens), on écrit qu’une rotation conserve les distances au centre, les longueurs, les angles et les aires, puis on reporte la mesure de l’élément homologue avant de calculer.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // its own flat world « La fête foraine » on kit2d (world/story.js — the big wheel, the crane truck, the entrance
    // arch's sun). He WALKS.
    world: 'fun-fair',
    worldName: 'La fête foraine',
    emoji: '🎡',
    minutes: 50,
    description:
      'Le jour du montage de la fête foraine : tourner la grande roue et savoir où arrive une ampoule, poser au sol la place d’un stand avant que la grue le tourne, calculer les mesures d’un soleil lumineux sans monter le mesurer.',
    exclude: [
      'Le centre retrouvé à partir d’une figure et de son image (médiatrices)',
      'La composée de deux rotations',
      'Les rotations en coordonnées autres que le quart de tour sur un quadrillage',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant la leçon : mesurer un angle, le cercle, ce que garde une translation, le triangle équilatéral.',
      },
      'image-point': {
        slug: 'la-grande-roue',
        title: 'La grande roue',
        desc: 'La roue tourne d’un angle, dans un sens : où arrive une ampoule ? Une corde attachée au moyeu le dit.',
        action: 'Je tourne la corde',
        minutes: 15,
      },
      'image-figure': {
        slug: 'le-camion-grue',
        title: 'Le camion-grue',
        desc: 'La grue tourne un stand autour de sa tourelle : je pose son gabarit là où il arrivera.',
        action: 'Je pose le gabarit',
        minutes: 15,
      },
      conservation: {
        slug: 'l-arche-lumineuse',
        title: 'L’arche lumineuse',
        desc: 'Six rayons, un seul mesuré : la rotation garde les longueurs, les angles et les aires.',
        action: 'Je reporte les mesures',
        minutes: 12,
      },
      fiche: {
        desc: 'L’image d’un point, l’image d’une figure, ce que la rotation garde : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La petite roue et sa guirlande, comme au brevet : l’angle entre deux nacelles, un triangle équilatéral.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'image-point',
          levels: [
            [1, 'cercle'],
            [1.1, 'cercle', 'sens'],
          ],
          names: ['Course : la distance au centre', 'Course : l’angle et le sens'],
          edge: 'La grande roue',
        },
        {
          key: 'image-figure',
          levels: [
            [1.1, 'quart'],
            [1.15, 'quart', 'cote'],
          ],
          names: ['Course : un quart de tour', 'Course : la figure tournée'],
          edge: 'Le camion-grue',
        },
        {
          key: 'conservation',
          levels: [[1.1, 'garde', 'rosace']],
          names: ['Course : ce qui se garde'],
          edge: 'L’arche lumineuse',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['cercle', { key: 'image-point' }],
            ['quart', { key: 'image-figure' }],
            ['garde', { key: 'conservation' }],
          ],
          [
            1.3,
            ['sens', { key: 'image-point' }],
            ['cote', { key: 'image-figure' }],
            ['rosace', { key: 'conservation' }],
          ],
        ],
        names: ['Course : toute la fête', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'L’ouverture de la fête',
      },
      notes: {
        'image-point': 'La même distance au centre, l’angle mesuré dans le sens donné.',
        'image-figure': 'Les images des sommets, reliées dans le même ordre : la figure tourne aussi.',
        conservation: 'Une rotation conserve les longueurs, les angles et les aires ; 360° ÷ n entre n pièces.',
      },
    },
  },
};
