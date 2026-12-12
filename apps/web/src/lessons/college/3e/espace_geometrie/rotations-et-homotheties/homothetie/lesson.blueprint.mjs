/**
 * THE SPEC of lesson `homothetie` — its rules written ONCE.
 * `npm run lesson:build -- homothetie` compiles it into the knowledge sheets, the revision page, the exercise bank
 * (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/story.js` (its own flat world « Ombres et lumière », `shadow-light` — the light table, the darkroom, the shadow
 * theatre; design docs/reports/DESIGN_2D_HOMOTHETIE.md), `world/waves.js` (the quick questions). Own numbers; no money.
 * The keys follow the STORY: 🗝 rapport-positif (P1), 🗝 rapport-negatif (P2), 🗝 rapport-longueurs (P3).
 */
export default {
  id: 'homothetie',
  concept: {
    title: 'L’homothétie',
    subtitle: 'agrandir ou réduire une figure depuis un point',
    text: "Une homothétie de centre $O$ et de rapport $k$ envoie chaque point $M$ sur un point $M'$ de la droite $(OM)$, $|k|$ fois plus loin de $O$ que $M$. Si $k$ est positif, $M'$ est du même côté que $M$ ; si $k$ est négatif, il est de l’autre côté de $O$. L’image d’une figure a la même forme, ses longueurs sont multipliées par $|k|$. Le rapport se retrouve en divisant deux longueurs correspondantes, comme dans la configuration de Thalès.",
  },
  recall: {
    title: 'Le demi-tour',
    subtitle: 'la symétrie de centre $O$',
    formula: "OM' = OM",
    text: "Dans la symétrie de centre $O$, l’image d’un point $M$ est le point $M'$ tel que $O$ soit le milieu de $[MM']$ : $M'$ est de l’autre côté de $O$, à la même distance.",
    rule: {
      tag: 'À savoir',
      lines: [
        'Deux grandeurs proportionnelles : on passe de l’une à l’autre en multipliant par le même nombre.',
        'Dans la configuration de Thalès, les longueurs des deux triangles sont proportionnelles.',
      ],
    },
    example: 'Un plan à l’échelle : chaque longueur réelle est multipliée par le même nombre sur le plan.',
    task: {
      ask: "Le point $O$ est le milieu de $[MM']$ et $OM = 4{,}5$ cm. Combien mesure $MM'$ ?",
      solution: ["$OM' = OM = 4{,}5$ cm.", "$MM' = 2 \\times 4{,}5 = 9$ cm."],
    },
  },
  keys: [
    {
      id: 'rapport-positif',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'Un rapport positif', subtitle: 'l’image sur la demi-droite, $k$ fois plus loin' },
      sheet: {
        title: 'Construire l’image d’un point par une homothétie de rapport positif',
        summary:
          "L’homothétie de centre $O$ et de rapport $k$ positif envoie un point $M$ sur le point $M'$ de la demi-droite $[OM)$ tel que $OM' = k \\times OM$. Si $k > 1$, c’est un agrandissement ; si $0 < k < 1$, une réduction ; si $k = 1$, rien ne bouge. L’image d’une figure s’obtient point par point : elle a la même forme, et chacune de ses longueurs est multipliée par $k$.",
        rule: "M' \\in [OM) \\qquad OM' = {{k \\times OM}}",
        hook: 'Sur la demi-droite qui part du centre, $k$ fois plus loin',
        example: "k = 2{,}5,\\ OM = 4 \\text{ cm} \\quad\\longrightarrow\\quad OM' = 2{,}5 \\times 4 = 10 \\text{ cm}",
        trap: 'Ajouter la même longueur à chaque point au lieu de multiplier sa distance au centre par $k$',
        exam: "Je place $M'$ sur la demi-droite $[OM)$ et je calcule $OM' = k \\times OM$",
        chip: "OM' = {{k \\times OM}}",
      },
      mistake: {
        title: 'Une longueur ajoutée',
        subtitle: 'centre $O$, rapport $2$, $OA = 3$ cm et $OB = 7$ cm',
        wrongText: "$OA' = 6$ cm, donc on ajoute $3$ cm : $OB' = 7 + 3 = 10$ cm.",
        why: 'Une homothétie multiplie chaque distance au centre par le même nombre : elle n’ajoute pas la même longueur.',
        rightText: "$OB' = 2 \\times 7 = 14$ cm.",
      },
      example: {
        title: 'La lampe et le pochoir',
        subtitle: 'une ombre trois fois plus loin du pied de la lampe',
        formula: "OM' = 3 \\times 12 = 36 \\text{ cm}",
        text: 'Un point du pochoir est à $12$ cm du pied de la lampe. Son ombre est sur la même demi-droite, trois fois plus loin : à $36$ cm.',
      },
      quiz: [
        {
          q: "Homothétie de centre $O$, de rapport $4$ : $OM = 2{,}5$ cm. Alors $OM'$ vaut…",
          options: ['$10$ cm', '$6{,}5$ cm', '$1{,}6$ cm'],
          why: 'L’image est sur la demi-droite $[OM)$, quatre fois plus loin : $4 \\times 2{,}5 = 10$.',
        },
        {
          q: 'Une homothétie de rapport $0{,}6$ est…',
          options: ['une réduction', 'un agrandissement', 'une symétrie'],
          why: 'Le rapport est entre $0$ et $1$ : les distances au centre diminuent.',
        },
      ],
    },
    {
      id: 'rapport-negatif',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'Ensuite',
      card: { title: 'Un rapport négatif', subtitle: 'l’image passe de l’autre côté du centre' },
      sheet: {
        title: 'Construire l’image d’une figure par une homothétie de rapport négatif',
        summary:
          "Si le rapport $k$ est négatif, l’image $M'$ de $M$ est sur la droite $(OM)$, de l’autre côté de $O$, et $OM' = |k| \\times OM$ (on multiplie par le nombre sans son signe). La figure image est retournée par un demi-tour, ses longueurs sont multipliées par $|k|$. L’homothétie de rapport $-1$ est la symétrie de centre $O$. Une homothétie garde la forme et le sens des figures : elle ne les retourne jamais comme un miroir.",
        rule: "M' \\text{ de l’autre côté de } O \\qquad OM' = {{|k| \\times OM}}",
        hook: 'Rapport négatif : de l’autre côté du centre',
        example:
          "k = -3,\\ OM = 2 \\text{ cm} \\quad\\longrightarrow\\quad OM' = 3 \\times 2 = 6 \\text{ cm, de l’autre côté}",
        trap: 'Placer l’image du même côté que le point, comme si le rapport était positif',
        exam: 'Je trace la droite $(OM)$, je me place de l’autre côté de $O$ et je reporte $|k| \\times OM$',
        chip: "k < 0 : M' {{\\text{ de l’autre côté de } O}}",
      },
      mistake: {
        title: 'Du mauvais côté',
        subtitle: 'centre $O$, rapport $-2$, $OA = 5$ cm',
        wrongText: "$A'$ est sur la demi-droite $[OA)$, à $10$ cm de $O$.",
        why: 'Avec un rapport négatif, l’image passe de l’autre côté du centre.',
        rightText: "$A'$ est sur la droite $(OA)$, de l’autre côté de $O$, à $2 \\times 5 = 10$ cm.",
      },
      example: {
        title: 'L’agrandisseur photo',
        subtitle: 'la lumière traverse la lentille',
        formula: "OM' = 4 \\times 9 = 36 \\text{ mm}",
        text: 'Un point du négatif est à $9$ mm de l’axe de la lentille. Sur le papier, son image est de l’autre côté, quatre fois plus loin : le rapport est $-4$.',
      },
      quiz: [
        {
          q: "Homothétie de centre $O$, de rapport $-2{,}5$ : $OM = 4$ cm. Alors $M'$ est…",
          options: [
            'à $10$ cm de $O$, de l’autre côté',
            'à $10$ cm de $O$, du même côté',
            'à $4$ cm de $O$, de l’autre côté',
          ],
          why: 'Rapport négatif : de l’autre côté de $O$, à $2{,}5 \\times 4 = 10$ cm.',
        },
        {
          q: 'L’homothétie de centre $O$ et de rapport $-1$ est…',
          options: ['la symétrie de centre $O$', 'une translation', 'la symétrie d’axe une droite'],
          why: "L’image est de l’autre côté de $O$, à la même distance : $O$ est le milieu de $[MM']$.",
        },
      ],
    },
    {
      id: 'rapport-longueurs',
      point: 'P3',
      kind: 'relationship',
      type: 'formules',
      link: 'Et pour finir',
      card: { title: 'Le rapport par les longueurs', subtitle: 'deux longueurs qui se correspondent' },
      sheet: {
        title: 'Retrouver le rapport d’une homothétie à partir de longueurs',
        summary:
          "Si $A'$ et $B'$ sont les images de $A$ et $B$, les triangles $OAB$ et $OA'B'$ forment une configuration de Thalès : $(AB)$ et $(A'B')$ sont parallèles. Le rapport se lit sur deux longueurs qui se correspondent : $|k| = \\dfrac{OA'}{OA} = \\dfrac{A'B'}{AB}$. Son signe se lit sur la figure : positif si $A'$ est du même côté que $A$, négatif sinon. On mesure toujours depuis le centre.",
        rule: "|k| = {{\\dfrac{OA'}{OA}}} = {{\\dfrac{A'B'}{AB}}}",
        hook: 'Une longueur de l’image divisée par la longueur qui lui correspond',
        example: "OA = 2 \\text{ cm},\\ OA' = 7 \\text{ cm} \\quad\\longrightarrow\\quad |k| = \\dfrac{7}{2} = 3{,}5",
        trap: 'Mesurer depuis le mauvais point, ou diviser dans le mauvais sens',
        exam: 'J’écris le quotient d’une longueur de l’image par la longueur correspondante, puis je donne le signe',
        chip: "k = {{\\dfrac{OA'}{OA}}}",
      },
      mistake: {
        title: 'Mesuré depuis le mauvais point',
        subtitle: "centre $O$, $OA = 2$ cm, $OA' = 8$ cm",
        wrongText: "$AA' = 6$ cm, donc $k = 6 \\div 2 = 3$.",
        why: "Le rapport compare deux distances au CENTRE : $AA'$ ne part pas de $O$.",
        rightText: "$k = \\dfrac{OA'}{OA} = \\dfrac{8}{2} = 4$.",
      },
      example: {
        title: 'Le théâtre d’ombres',
        subtitle: 'la marionnette et son ombre sur le drap',
        formula: 'k = \\dfrac{300}{75} = 4',
        text: 'La lampe est à $300$ cm du drap, la marionnette à $75$ cm de la lampe. L’ombre est l’image de la marionnette par l’homothétie de centre la lampe et de rapport $4$.',
      },
      quiz: [
        {
          q: "$AB = 5$ cm et son image $A'B' = 12$ cm, du même côté du centre. Le rapport est…",
          options: ['$2{,}4$', '$7$', '$\\dfrac{5}{12}$'],
          why: 'Le rapport est la longueur de l’image divisée par la longueur de départ : $12 \\div 5$.',
        },
        {
          q: "$OA = 3$ cm, $OA' = 6$ cm, et $A'$ est de l’autre côté de $O$. Le rapport est…",
          options: ['$-2$', '$2$', '$-3$'],
          why: '$6 \\div 3 = 2$, et l’image est de l’autre côté du centre : le rapport est négatif.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'un centre, un rapport, des longueurs multipliées',
    text: 'L’image d’un point par l’homothétie de centre $O$ et de rapport $k$ est sur la droite qui passe par $O$ et ce point : du même côté si $k > 0$, de l’autre côté si $k < 0$, et $|k|$ fois plus loin de $O$. Les longueurs de la figure sont multipliées par $|k|$. Le rapport se retrouve en divisant une longueur de l’image par la longueur correspondante, comme dans la configuration de Thalès.',
    note: 'Les aires et les volumes ne sont pas multipliés par $k$ : c’est la leçon suivante.',
  },
  revision: {
    examples: [
      {
        tag: 'Un rapport positif',
        lines: [
          'Centre $O$, rapport $1{,}5$, $OA = 8$ cm.',
          "$A'$ est sur la demi-droite $[OA)$ et $OA' = 1{,}5 \\times 8 = 12$ cm.",
          'Un segment de $5$ cm a pour image un segment de $7{,}5$ cm.',
        ],
      },
      {
        tag: 'Un rapport négatif',
        lines: [
          'Centre $O$, rapport $-2$, $OB = 3{,}5$ cm.',
          "$B'$ est sur la droite $(OB)$, de l’autre côté de $O$.",
          "$OB' = 2 \\times 3{,}5 = 7$ cm.",
        ],
      },
      {
        tag: 'Le rapport par les longueurs',
        lines: [
          'Une diapositive de $3{,}6$ cm de haut donne une image de $1{,}8$ m sur l’écran.',
          '$k = 180 \\div 3{,}6 = 50$.',
          'L’objectif est à $8$ cm de la diapositive : l’écran est à $50 \\times 8 = 400$ cm de l’objectif.',
        ],
      },
    ],
    traps: [
      {
        tag: 'Le soleil',
        lines: [
          'Les rayons du soleil sont parallèles : l’ombre au soleil n’est pas une homothétie.',
          'Une homothétie a un centre : tous les rayons passent par lui.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Agrandir',
        level: 1,
        ask: "Homothétie de centre $O$ et de rapport $3$. $OA = 2{,}4$ cm. Calcule $OA'$.",
        solution: ["$OA' = 3 \\times 2{,}4$.", "$OA' = 7{,}2$ cm."],
      },
      {
        title: 'Réduire',
        level: 1,
        ask: 'Homothétie de centre $O$ et de rapport $0{,}25$. Un segment mesure $14$ cm. Combien mesure son image ?',
        solution: ['$0{,}25 \\times 14 = 3{,}5$.', 'L’image mesure $3{,}5$ cm : c’est une réduction.'],
      },
      {
        title: 'De l’autre côté',
        level: 2,
        ask: "Homothétie de centre $O$ et de rapport $-1{,}5$. $OM = 6$ cm. Où est $M'$ ? Calcule $OM'$.",
        solution: ["$M'$ est sur la droite $(OM)$, de l’autre côté de $O$.", "$OM' = 1{,}5 \\times 6 = 9$ cm."],
      },
      {
        title: 'Retrouver le rapport',
        level: 3,
        ask: "$OA = 4$ cm, $OA' = 10$ cm, $A'$ du même côté que $A$. Quel est le rapport ?",
        solution: ['$k = 10 \\div 4 = 2{,}5$.', 'Le rapport est positif : $k = 2{,}5$.'],
      },
      {
        title: 'Le papillon',
        level: 4,
        ask: "Les droites $(AA')$ et $(BB')$ se coupent en $O$, $(AB) \\parallel (A'B')$. $OA = 3$ cm, $OA' = 4{,}5$ cm, $AB = 5$ cm. $A'$ est l’image de $A$ par une homothétie de centre $O$. Donne son rapport, puis calcule $A'B'$.",
        solution: [
          "$A'$ est de l’autre côté de $O$ : $k = -\\dfrac{4{,}5}{3} = -1{,}5$.",
          "$A'B' = 1{,}5 \\times 5 = 7{,}5$ cm.",
        ],
      },
      {
        title: 'La photo de Lina',
        level: 5,
        ask: 'Lina agrandit une photo de $10$ cm sur $15$ cm par une homothétie de rapport $1{,}4$. Elle affirme : « la nouvelle photo mesure $14$ cm sur $19$ cm ». Montre qu’elle se trompe, puis corrige.',
        solution: [
          '$1{,}4 \\times 15 = 21$ : la longueur de $15$ cm devient $21$ cm, pas $19$ cm.',
          'Lina a ajouté $4$ cm à chaque côté. La photo mesure $14$ cm sur $21$ cm.',
        ],
      },
    ],
    brevet:
      'on nomme le centre et le rapport ; on écrit que l’image est sur la droite qui passe par le centre, du même côté ou de l’autre côté selon le signe ; on calcule une distance en multipliant par la valeur du rapport sans son signe, ou le rapport en divisant deux longueurs correspondantes.',
    next: 'La leçon suivante : « Longueurs, aires et volumes après une homothétie ».',
  },
  flat: {
    // its own flat world « Ombres et lumière » on kit2d (world/story.js — the MJC's light table, the photo club's
    // darkroom, the small hall's shadow theatre)
    world: 'shadow-light',
    worldName: 'Ombres et lumière',
    emoji: '🔦',
    minutes: 45,
    description:
      'Les vacances de printemps à la MJC : un atelier d’ombres. Une lampe agrandit un oiseau de verre sur la table, un agrandisseur retourne une photo, un spectacle d’ombres projette un dragon sur un drap.',
    exclude: [
      'La composition de deux homothéties',
      'Retrouver le centre d’une homothétie au-delà de « là où les rayons se croisent »',
      'Les aires et les volumes après une homothétie (leçon suivante)',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant : la quatrième proportionnelle, le coefficient de proportionnalité, le demi-tour.',
      },
      'rapport-positif': {
        slug: 'la-table-d-ombres',
        title: 'La table d’ombres',
        desc: 'L’ombre part de la lampe et s’éloigne : de combien de fois ?',
        action: 'J’allume',
        minutes: 12,
      },
      'rapport-negatif': {
        slug: 'le-labo-photo',
        title: 'Le labo photo',
        desc: 'Dans l’agrandisseur, l’image passe de l’autre côté de la lentille.',
        action: 'J’expose',
        minutes: 12,
      },
      'rapport-longueurs': {
        slug: 'le-spectacle',
        title: 'Le spectacle',
        desc: 'Sur le drap, l’ombre du dragon : son rapport se lit sur les longueurs.',
        action: 'Je règle la lampe',
        minutes: 12,
      },
      fiche: {
        desc: 'Le centre et le rapport, le côté de l’image, le rapport lu sur les longueurs : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'La lampe, la marionnette et son ombre du début, comme au brevet : un rapport, puis une longueur.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'rapport-positif',
          levels: [
            [1, 'image'],
            [1.1, 'image', 'nature'],
          ],
          names: ['Course : l’image', 'Course : agrandir ou réduire'],
          edge: 'Le rapport positif',
        },
        {
          key: 'rapport-negatif',
          levels: [
            [1.1, 'cote'],
            [1.15, 'cote', 'distance'],
          ],
          names: ['Course : le côté', 'Course : la distance'],
          edge: 'Le rapport négatif',
        },
        {
          key: 'rapport-longueurs',
          levels: [[1.1, 'rapport']],
          names: ['Course : le rapport'],
          edge: 'Les longueurs',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['image', { key: 'rapport-positif' }],
            ['cote', { key: 'rapport-negatif' }],
            ['rapport', { key: 'rapport-longueurs' }],
          ],
          [
            1.3,
            ['nature', { key: 'rapport-positif' }],
            ['distance', { key: 'rapport-negatif' }],
            ['rapport', { key: 'rapport-longueurs' }],
          ],
        ],
        names: ['Course : tout l’atelier', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le spectacle',
      },
      notes: {
        'rapport-positif': "Rapport positif : l’image est sur la demi-droite $[OM)$, et $OM' = k \\times OM$.",
        'rapport-negatif': 'Rapport négatif : l’image passe de l’autre côté de $O$, à $|k| \\times OM$.',
        'rapport-longueurs': 'Le rapport : une longueur de l’image divisée par la longueur correspondante.',
      },
    },
  },
};
