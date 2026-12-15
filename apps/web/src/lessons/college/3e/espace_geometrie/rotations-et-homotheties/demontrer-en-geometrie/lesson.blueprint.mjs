/**
 * THE SPEC of lesson `demontrer-en-geometrie` — its rules written ONCE.
 * `npm run lesson:build -- demontrer-en-geometrie` compiles it into the knowledge sheets, the revision page, the
 * exercise bank (with `bank.blueprint.mjs`) and, from its `flat` part, the glue of the flat lesson (index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js).
 * Written by hand beside it: `world/yard.js`, `world/story.js` (its own flat world « Le jour du déménagement »,
 * `moving-day` — the DIY store, the van's ramp, the attic room; design docs/reports/DESIGN_2D_DEMONTRER_EN_GEOMETRIE.md),
 * `world/waves.js`, `world/voice.js`, `deck.js`. Own numbers; no money. The keys follow the STORY: 🗝 données (P1),
 * 🗝 rédiger (P2), 🗝 remonter (P3).
 */
export default {
  id: 'demontrer-en-geometrie',
  concept: {
    title: 'Rédiger une démonstration',
    subtitle: 'des données à la conclusion, étape par étape',
    text: 'Démontrer, c’est passer des données d’une figure à ce qu’on cherche avec des propriétés. Chaque étape s’écrit « On sait que … ; or … ; donc … » : les données utiles, une propriété vraie pour toutes les figures, sa conclusion. La conclusion d’une étape peut servir de donnée à la suivante.',
  },
  recall: {
    title: 'Les propriétés de l’année',
    subtitle: 'rotation, homothétie, Thalès, perpendiculaires',
    formula: "OM' = OM",
    text: 'Une rotation conserve les longueurs et les angles. Une homothétie de rapport $k$ multiplie les longueurs par $|k|$. Deux droites perpendiculaires à une même droite sont parallèles. Avec deux droites parallèles, le théorème de Thalès donne des quotients égaux.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Deux droites perpendiculaires à une même droite sont parallèles.',
        'Le théorème de Thalès demande deux droites parallèles et des points alignés.',
      ],
    },
    example:
      'Si $(AB) \\perp (BC)$ et $(DC) \\perp (BC)$, alors $(AB) \\parallel (DC)$ : deux perpendiculaires à $(BC)$.',
    task: {
      ask: "Un point $A$ tourne autour de $O$ ; $OA = 6{,}4$ cm. Que vaut $OA'$ ?",
      solution: ['Une rotation conserve les longueurs.', "$OA' = OA = 6{,}4$ cm."],
    },
  },
  keys: [
    {
      id: 'donnees-et-propriete',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Des données à la propriété', subtitle: 'chaque hypothèse est une donnée' },
      sheet: {
        title: 'Repérer les données utiles et choisir la propriété',
        summary:
          'Une propriété a des hypothèses et une conclusion. On l’utilise quand chacune de ses hypothèses est une donnée de la figure, ou a déjà été prouvée ; sa conclusion doit être ce qu’on cherche. Une donnée qu’aucune hypothèse n’utilise est inutile ; ce qui a l’air vrai sur le dessin n’est pas une donnée.',
        rule: '\\text{données} \\longrightarrow {{\\text{propriété}}} \\longrightarrow \\text{conclusion}',
        hook: 'Une carte ne marche que si chaque case a sa mesure',
        example:
          "H,\\ 90^\\circ,\\ 47 \\text{ cm} \\quad\\longrightarrow\\quad \\text{rotation} \\quad\\longrightarrow\\quad HB' = 47 \\text{ cm}",
        trap: 'Prendre pour donnée ce qui a l’air vrai sur la figure',
        exam: 'Je lis ce qu’on cherche, je choisis la propriété dont la conclusion lui ressemble, je vérifie ses hypothèses',
        chip: '\\text{hypothèses} \\to {{\\text{conclusion}}}',
      },
      mistake: {
        title: 'Une carte qui suppose la question',
        subtitle: 'prouver que deux étagères sont parallèles',
        wrongText:
          'Si deux droites sont parallèles, toute perpendiculaire à l’une est perpendiculaire à l’autre : donc les étagères sont parallèles.',
        why: 'Cette propriété a besoin de deux droites parallèles : c’est justement ce qu’on veut prouver.',
        rightText: 'Les deux étagères sont perpendiculaires au même montant : elles sont parallèles.',
      },
      example: {
        title: 'Le bureau rabattable',
        subtitle: 'cinq mesures, trois utiles',
        formula: "HB' = HB = 47 \\text{ cm} < 63 \\text{ cm}",
        text: 'Le plateau de $47$ cm tourne d’un quart de tour autour de la charnière $H$. Une rotation conserve les longueurs : ouvert, il avance de $47$ cm, moins que les $63$ cm qui le séparent de l’armoire. La hauteur de la charnière et le poids n’ont pas servi.',
      },
      quiz: [
        {
          q: 'Pour prouver que $(AB) \\parallel (CD)$, quelles données faut-il ?',
          options: ['$(AB) \\perp (BD)$ et $(CD) \\perp (BD)$', '$AB = CD$', '$(AB)$ et $(CD)$ ont l’air parallèles'],
          why: 'Deux droites perpendiculaires à une même droite sont parallèles : il faut les deux angles droits.',
        },
        {
          q: 'Une donnée est…',
          options: [
            'une mesure ou une propriété donnée par l’énoncé ou codée sur la figure',
            'ce qui a l’air vrai sur le dessin',
            'ce qu’on cherche à prouver',
          ],
          why: 'Le dessin peut tromper, et ce qu’on cherche n’est pas encore connu.',
        },
      ],
    },
    {
      id: 'on-sait-que-or-donc',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'On sait que, or, donc', subtitle: 'une étape : données, propriété, conclusion' },
      sheet: {
        title: 'Rédiger une démonstration en étapes',
        summary:
          'Une démonstration est une suite d’étapes. Chaque étape : « On sait que » (les données utiles de la figure) ; « Or » (une propriété vraie pour toutes les figures) ; « Donc » (sa conclusion). La conclusion d’une étape peut devenir une donnée de l’étape suivante : on enchaîne.',
        rule: '\\text{On sait que …} \\quad\\to\\quad {{\\text{or …}}} \\quad\\to\\quad \\text{donc …}',
        hook: 'Lucien ne scie pas sa cale sans une fiche',
        example:
          '(CD) \\perp (RF),\\ (TF) \\perp (RF) \\quad\\longrightarrow\\quad (CD) \\parallel (TF) \\quad\\longrightarrow\\quad \\text{Thalès}',
        trap: 'Mettre une mesure après « Or », ou sauter une étape',
        exam: 'J’écris une étape par propriété, dans l’ordre : la conclusion de l’une sert à la suivante',
        chip: '\\text{on sait que} \\to \\text{or} \\to {{\\text{donc}}}',
      },
      mistake: {
        title: 'La règle et les mesures échangées',
        subtitle: 'la fiche de Rémi',
        wrongText:
          'On sait que deux droites perpendiculaires à une même droite sont parallèles. Or $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$.',
        why: 'Après « On sait que », on écrit les données de CETTE figure ; après « Or », la propriété.',
        rightText:
          'On sait que $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$. Or deux droites perpendiculaires à une même droite sont parallèles.',
      },
      example: {
        title: 'La cale sous la rampe',
        subtitle: 'deux étapes enchaînées',
        formula: 'CD = 74 \\times 135 \\div 185 = 54 \\text{ cm}',
        text: 'Étape 1 : la cale et l’arrière du camion sont perpendiculaires au sol, donc parallèles. Étape 2 : avec ces parallèles et les points alignés, le théorème de Thalès donne $\\dfrac{135}{185} = \\dfrac{CD}{74}$.',
      },
      quiz: [
        {
          q: 'Dans une étape, après « Or », on écrit…',
          options: ['une propriété', 'une donnée de la figure', 'ce qu’on veut prouver'],
          why: 'La propriété est vraie pour toutes les figures : elle relie les données à la conclusion.',
        },
        {
          q: 'La conclusion d’une étape peut servir…',
          options: ['de donnée à l’étape suivante', 'de propriété à l’étape suivante', 'à rien'],
          why: 'Ce qui a été prouvé devient connu : on l’écrit après « On sait que » à l’étape suivante.',
        },
      ],
    },
    {
      id: 'remonter-la-question',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Remonter la question', subtitle: 'de ce qu’on cherche jusqu’aux données' },
      sheet: {
        title: 'Calculer une longueur en enchaînant des propriétés',
        summary:
          'Pour calculer une grandeur, on part de la question : quelle propriété la donne ? De quoi a-t-elle besoin ? Chaque besoin devient une nouvelle question, jusqu’à n’avoir que des données. Puis on rédige les étapes dans l’ordre, des données vers la réponse, en vérifiant les hypothèses de chaque configuration (les points alignés de Thalès).',
        rule: '? \\quad\\leftarrow\\quad {{\\text{propriété}}} \\quad\\leftarrow\\quad \\text{ses besoins} \\quad\\leftarrow\\quad \\text{données}',
        hook: 'La trappe touchera-t-elle la pente ?',
        example:
          'HK \\quad\\leftarrow\\quad \\text{Thalès} \\quad\\leftarrow\\quad (HK) \\parallel (ME) \\quad\\leftarrow\\quad \\text{deux angles droits}',
        trap: 'Utiliser Thalès sans vérifier que les points sont alignés',
        exam: 'J’écris ce qu’on cherche, je remonte jusqu’aux données, puis je rédige en redescendant',
        chip: '? \\leftarrow {{\\text{besoins}}} \\leftarrow \\text{données}',
      },
      mistake: {
        title: 'Un quotient renversé',
        subtitle: 'la hauteur au-dessus de la charnière',
        wrongText: '$\\dfrac{HK}{95} = \\dfrac{275}{220}$, donc $HK = 118{,}75$ cm.',
        why: 'Chaque quotient met la longueur du petit triangle sur celle du grand : $\\dfrac{HK}{ME}$ et $\\dfrac{AH}{AM}$.',
        rightText: '$\\dfrac{HK}{220} = \\dfrac{95}{275}$, donc $HK = 76$ cm.',
      },
      example: {
        title: 'La trappe sous la pente',
        subtitle: 'une rotation, deux perpendiculaires, Thalès',
        formula: '77 \\text{ cm} > 76 \\text{ cm}',
        text: 'Ouverte, la trappe mesure toujours $77$ cm (une rotation conserve les longueurs). Au-dessus de sa charnière, la pente est à $76$ cm (deux perpendiculaires, puis Thalès). La trappe touche la pente.',
      },
      quiz: [
        {
          q: 'Pour calculer une longueur dans une figure, on commence par…',
          options: [
            'chercher la propriété qui donne cette longueur, puis ce dont elle a besoin',
            'calculer toutes les longueurs possibles',
            'mesurer sur le dessin',
          ],
          why: 'On remonte de la question vers les données : seules les longueurs utiles sont calculées.',
        },
        {
          q: 'Avant d’utiliser le théorème de Thalès, on vérifie…',
          options: [
            'que les droites sont parallèles et que les points sont alignés',
            'que le dessin a l’air juste',
            'que les longueurs sont entières',
          ],
          why: 'Ce sont les hypothèses du théorème : sans elles, il ne dit rien.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'démontrer, étape par étape',
    text: 'On repère ce qu’on cherche et les données utiles ; on choisit une propriété dont chaque hypothèse est une donnée ; on rédige chaque étape « On sait que … ; or … ; donc … » ; pour une longueur, on remonte de la question aux données, puis on écrit les étapes dans l’ordre.',
    note: 'Ce qui a l’air vrai sur la figure n’est pas une donnée.',
  },
  revision: {
    examples: [
      {
        tag: 'Une étape',
        lines: [
          'On sait que $(MN) \\perp (NP)$ et $(QP) \\perp (NP)$.',
          'Or deux droites perpendiculaires à une même droite sont parallèles.',
          'Donc $(MN) \\parallel (QP)$.',
        ],
      },
      {
        tag: 'Deux étapes enchaînées',
        lines: [
          'Étape 1 : $(MN) \\parallel (QP)$, comme ci-dessus.',
          'Étape 2 : on sait que $(MN) \\parallel (QP)$ et que $O, M, Q$ et $O, N, P$ sont alignés ; or, d’après le théorème de Thalès, $\\dfrac{OM}{OQ} = \\dfrac{MN}{QP}$.',
          'Donc, avec $OM = 3$, $OQ = 12$ et $QP = 8$ : $MN = 8 \\times 3 \\div 12 = 2$.',
        ],
      },
      {
        tag: 'La planche du grenier',
        lines: [
          'Une planche de $1{,}9$ m tourne autour de sa charnière : une rotation conserve les longueurs, elle mesure toujours $1{,}9$ m.',
          'Sous la pente, à la verticale de la charnière, il y a $1{,}84$ m (Thalès, après deux perpendiculaires).',
          '$1{,}9 > 1{,}84$ : la planche touchera la pente.',
        ],
      },
    ],
    traps: [
      {
        tag: 'Trois phrases vraies, pas une preuve',
        lines: [
          '« On sait que $(CD) \\perp (RF)$ et $(TF) \\perp (RF)$. Or une rotation conserve les longueurs. »',
          'Chaque phrase est vraie, mais la propriété ne parle pas des angles droits : elle ne prouve rien ici.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Une donnée utile',
        level: 1,
        ask: 'On veut prouver que $(AB) \\parallel (CD)$. On sait que $AB = 4$ cm, $(AB) \\perp (AD)$ et $(CD) \\perp (AD)$. Quelles données servent ?',
        solution: [
          'Les deux angles droits : $(AB) \\perp (AD)$ et $(CD) \\perp (AD)$.',
          'La longueur $AB$ ne sert pas.',
        ],
      },
      {
        title: 'Une longueur gardée',
        level: 1,
        ask: "$B'$ est l’image de $B$ par la rotation de centre $O$ d’angle $40^\\circ$ ; $OB = 7{,}3$ cm. Calcule $OB'$ et rédige.",
        solution: [
          "On sait que $B'$ est l’image de $B$ par une rotation de centre $O$.",
          "Or une rotation conserve les longueurs. Donc $OB' = OB = 7{,}3$ cm.",
        ],
      },
      {
        title: 'Deux droites parallèles',
        level: 2,
        ask: '$(EF) \\perp (d)$ et $(GH) \\perp (d)$. Démontre que $(EF) \\parallel (GH)$.',
        solution: [
          'On sait que $(EF) \\perp (d)$ et $(GH) \\perp (d)$.',
          'Or deux droites perpendiculaires à une même droite sont parallèles. Donc $(EF) \\parallel (GH)$.',
        ],
      },
      {
        title: 'Deux étapes',
        level: 3,
        ask: '$R, D, F$ et $R, C, T$ sont alignés ; $(CD) \\perp (RF)$, $(TF) \\perp (RF)$ ; $RD = 60$, $RF = 150$, $TF = 45$. Calcule $CD$.',
        solution: [
          'Étape 1 : $(CD) \\parallel (TF)$ (deux perpendiculaires à $(RF)$).',
          'Étape 2 : Thalès, $\\dfrac{60}{150} = \\dfrac{CD}{45}$, donc $CD = 45 \\times 60 \\div 150 = 18$.',
        ],
      },
      {
        title: 'Remonter la question',
        level: 4,
        ask: 'Un rectangle $PTCQ$ a $PT = 48$ cm et $TC = 14$ cm. Il tourne autour de $P$. Jusqu’où monte le coin $C$ au plus haut ?',
        solution: [
          'On cherche $PC$ : une rotation conserve les longueurs, $C$ reste à $PC$ de $P$.',
          'Pythagore dans $PTC$ rectangle en $T$ : $PC^2 = 48^2 + 14^2 = 2\\,500$, donc $PC = 50$ cm.',
        ],
      },
      {
        title: 'Le toit et la trappe',
        level: 5,
        ask: 'Sous une pente droite, $ME = 180$ cm, $AM = 240$ cm, $(ME) \\perp (AM)$. Une trappe de $70$ cm tourne autour de $H \\in [AM]$, $AH = 96$ cm. Touche-t-elle la pente ?',
        solution: [
          'Deux perpendiculaires à $(AM)$ : $(HK) \\parallel (ME)$. Thalès : $HK = 180 \\times 96 \\div 240 = 72$ cm.',
          'Une rotation conserve les longueurs : la trappe mesure $70$ cm $< 72$ cm. Elle ne touche pas.',
        ],
      },
    ],
    brevet:
      'on écrit chaque étape « On sait que … ; or … ; donc … » ; on cite la propriété en entier ; on vérifie les hypothèses (angles droits, points alignés) avant d’utiliser une configuration ; on conclut par une phrase.',
    next: 'Fin du chapitre : « La rue du chapitre » rassemble ses cinq leçons.',
  },
  flat: {
    // its own flat world « Le jour du déménagement » on kit2d (world/story.js — the DIY store, the van's ramp, the attic)
    world: 'moving-day',
    worldName: 'Le jour du déménagement',
    emoji: '📦',
    minutes: 45,
    description:
      'Le jour du déménagement de Margaux : choisir la bonne propriété au magasin de bricolage, écrire pour Lucien la fiche qui prouve la hauteur d’une cale, puis, sous le toit, enchaîner une rotation et Thalès avant de percer le plancher.',
    exclude: [
      'Construire l’image d’une figure par une rotation ou une homothétie (leçons précédentes)',
      'Les aires et les volumes multipliés par $k^2$ et $k^3$ (leçon « Longueurs, aires et volumes »)',
      'Les cas d’égalité des triangles (4e)',
      'La trigonométrie',
    ],
    modules: {
      warm: {
        desc: 'Ce qu’il faut avant la leçon : la rotation, l’homothétie, Thalès, Pythagore, les droites perpendiculaires à une même droite.',
      },
      'donnees-et-propriete': {
        slug: 'le-magasin-de-bricolage',
        title: 'Le magasin de bricolage',
        desc: 'Sur chaque meuble, des mesures ; certaines servent, d’autres non. Quelle carte de propriété prouve ce que Margaux veut savoir ?',
        action: 'J’allume les mesures',
        minutes: 13,
      },
      'on-sait-que-or-donc': {
        slug: 'la-rampe-du-camion',
        title: 'La rampe du camion',
        desc: 'Lucien ne scie pas sa cale sans une fiche : on sait que, or, donc — et la conclusion d’une ligne sert à la suivante.',
        action: 'Je remplis la fiche',
        minutes: 13,
      },
      'remonter-la-question': {
        slug: 'la-chambre-sous-le-toit',
        title: 'La chambre sous le toit',
        desc: 'La trappe touchera-t-elle la pente ? Partir de la question, remonter jusqu’aux mesures, puis écrire dans l’ordre.',
        action: 'Je remonte la question',
        minutes: 13,
      },
      fiche: {
        desc: 'Les données et la propriété, les étapes « on sait que, or, donc », la question remontée : un exemple, les pièges, les mots.',
      },
      problem: {
        desc: 'L’armoire de Margaux, comme au brevet : une rotation, Pythagore, et la hauteur du plafond.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'donnees-et-propriete',
          levels: [
            [1, 'propriete'],
            [1.1, 'propriete', 'rotation'],
          ],
          names: ['Course : la bonne propriété', 'Course : la longueur gardée'],
          edge: 'Le magasin',
        },
        {
          key: 'on-sait-que-or-donc',
          levels: [
            [1.1, 'role'],
            [1.15, 'role', 'cale'],
          ],
          names: ['Course : on sait que, or, donc', 'Course : la cale'],
          edge: 'La rampe',
        },
        {
          key: 'remonter-la-question',
          levels: [[1.1, 'trappe']],
          names: ['Course : la place sous la pente'],
          edge: 'Le grenier',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['propriete', { key: 'donnees-et-propriete' }],
            ['role', { key: 'on-sait-que-or-donc' }],
            ['trappe', { key: 'remonter-la-question' }],
          ],
          [
            1.3,
            ['rotation', { key: 'donnees-et-propriete' }],
            ['cale', { key: 'on-sait-que-or-donc' }],
            ['trappe', { key: 'remonter-la-question' }],
          ],
        ],
        names: ['Course : tout le déménagement', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le déménagement',
      },
      notes: {
        'donnees-et-propriete':
          'Une propriété ne s’utilise que si chacune de ses hypothèses est une donnée ; sa conclusion doit être ce qu’on cherche.',
        'on-sait-que-or-donc':
          'Une étape : on sait que (les données), or (la propriété), donc (la conclusion) ; la conclusion sert à l’étape suivante.',
        'remonter-la-question':
          'On part de la question, on remonte jusqu’aux données, puis on rédige les étapes dans l’ordre.',
      },
    },
  },
};
