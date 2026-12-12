/**
 * THE SPEC of lesson `reciproque-de-thales` — its rules written ONCE.
 * `npm run lesson:build -- reciproque-de-thales --only knowledge,revision,bank` compiles it into the knowledge sheets,
 * the revision page and the exercise bank (with `bank.blueprint.mjs`). It has NO `flat` part: the glue of the flat lesson
 * (index, routes, pack, config, world/index.js, world/evidence.js, world/practice.js) is written by hand, because the
 * lesson has THREE keys for FOUR learning points — P4 (the contraposée, beyond the 2020 programme) is proved by answers
 * of the key « demonstration » (`world/evidence.js › ANSWER_POINTS`), which the glue's one-point-per-key rule refuses.
 * Written by hand beside it: `world/yard.js`, `world/story.js` (its own flat world « La course de caisses à savon »,
 * `soapbox-race` — the garage, the control tent, the start line), `world/waves.js`. Design:
 * docs/reports/DESIGN_2D_RECIPROQUE_DE_THALES.md. The keys follow the STORY: 🗝 meme-ordre (P1), 🗝 rapports-egaux
 * (P2), 🗝 demonstration (P3, and P4 by its answers).
 */
export default {
  id: 'reciproque-de-thales',
  concept: {
    title: 'Prouver que deux droites sont parallèles',
    subtitle: 'la réciproque du théorème de Thalès dans le papillon',
    text: 'Deux droites $(MB)$ et $(NC)$ se coupent en $O$. Si les points $M, O, B$ et $N, O, C$ sont alignés dans le même ordre et si les rapports $\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$ sont égaux, alors les droites $(MN)$ et $(BC)$ sont parallèles : c’est la réciproque du théorème de Thalès. Si les rapports sont différents, les droites ne sont pas parallèles.',
  },
  recall: {
    title: 'Le théorème de Thalès dans le papillon',
    subtitle: 'quand on SAIT que deux droites sont parallèles',
    formula: '\\dfrac{OM}{OB} = \\dfrac{ON}{OC} = \\dfrac{MN}{BC}',
    text: 'Les droites $(MB)$ et $(NC)$ se coupent en $O$ et $(MN) \\parallel (BC)$. Alors les longueurs sont proportionnelles : chaque longueur va avec celle de la même droite, de l’autre côté de $O$.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Le théorème de Thalès part de deux droites parallèles et donne des rapports égaux.',
        'Sa réciproque fait le chemin inverse : des rapports égaux donnent des droites parallèles.',
      ],
    },
    example:
      'Avec $(MN) \\parallel (BC)$, $OM = 55$, $OB = 88$ et $OC = 96$ : $\\dfrac{55}{88} = \\dfrac{ON}{96}$, donc $ON = 60$.',
    task: {
      ask: 'Les droites $(MB)$ et $(NC)$ se coupent en $O$, et $(MN) \\parallel (BC)$. Écris l’égalité des rapports qui part de $O$.',
      solution: ['Chaque rapport reste sur sa droite.', '$\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$.'],
    },
  },
  keys: [
    {
      id: 'meme-ordre',
      point: 'P1',
      kind: 'definition',
      type: 'definitions',
      link: 'D’abord',
      card: { title: 'Alignés dans le même ordre', subtitle: 'le point $O$ entre les deux points, sur chaque droite' },
      sheet: {
        title: 'Vérifier que les points sont alignés dans le même ordre',
        summary:
          'Avant de comparer des rapports, on vérifie que $M$, $O$, $B$ sont alignés, que $N$, $O$, $C$ sont alignés, et qu’ils le sont dans le même ordre : dans le papillon, $O$ est entre $M$ et $B$ ET entre $N$ et $C$. L’ordre se lit dans l’énoncé, jamais sur un dessin fait sans respecter l’échelle. De bonnes longueurs posées du mauvais côté de $O$ ne donnent pas des droites parallèles.',
        rule: 'M, O, B \\text{ et } N, O, C \\text{ alignés {{dans le même ordre}}}',
        hook: 'Le point $O$ entre les deux points, sur les deux droites',
        example: 'O \\in [MB] \\text{ et } O \\in [NC]',
        trap: 'Une roue posée du bon nombre de centimètres, mais de l’autre côté du boulon',
        exam: 'J’écris : « les points $M, O, B$ et $N, O, C$ sont alignés dans le même ordre »',
        chip: 'M, O, B \\quad \\text{et} \\quad N, O, C',
      },
      mistake: {
        title: 'La bonne longueur, le mauvais côté',
        subtitle: 'une roue à $60$ cm du boulon',
        wrongText:
          '$\\dfrac{55}{88} = \\dfrac{60}{96}$ : les essieux sont parallèles, la roue $N$ peut être n’importe où à $60$ cm de $O$.',
        why: 'Si $N$ est entre $O$ et $C$, les points ne sont pas dans le même ordre : les deux essieux se coupent.',
        rightText: 'Il faut aussi que $O$ soit entre $N$ et $C$, comme il est entre $M$ et $B$.',
      },
      example: {
        title: 'La roue d’Ilan',
        subtitle: 'une caisse à savon au châssis en X',
        formula: 'M, O, B \\quad N, O, C',
        text: 'Ilan avait serré la roue $N$ à $60$ cm du boulon, mais entre $O$ et $C$ : la caisse tournait sur place. Portée de l’autre côté du boulon, la roue donne le même ordre sur les deux planches, et la caisse roule droit.',
      },
      quiz: [
        {
          q: 'Sur une droite, $O$ est entre $M$ et $B$. L’ordre des points est…',
          options: ['$M, O, B$', '$O, M, B$', '$M, B, O$'],
          why: 'Le point du milieu s’écrit au milieu.',
        },
        {
          q: 'Pour savoir dans quel ordre sont les points d’une figure faite sans respecter l’échelle, on…',
          options: ['lit l’énoncé', 'regarde le dessin', 'mesure à la règle'],
          why: 'Un dessin fait sans respecter l’échelle ne prouve rien : l’ordre est dans le texte.',
        },
      ],
    },
    {
      id: 'rapports-egaux',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Comparer les deux rapports', subtitle: 'exactement, chacun sur sa droite' },
      sheet: {
        title: 'Comparer deux rapports pour démontrer que deux droites sont parallèles',
        summary:
          'Les points sont alignés dans le même ordre. On calcule $\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$, chaque rapport sur sa droite, et on les compare EXACTEMENT : en quotients exacts, en fractions, ou par les produits en croix $OM \\times OC$ et $OB \\times ON$. S’ils sont égaux, les droites $(MN)$ et $(BC)$ sont parallèles. Deux quotients arrondis pareil ne prouvent rien, et des différences ne se comparent pas.',
        rule: '\\dfrac{OM}{OB} {{=}} \\dfrac{ON}{OC} \\iff OM \\times OC {{=}} OB \\times ON',
        hook: 'Chaque rapport sur sa droite, comparés exactement',
        example: '\\dfrac{42}{66} = \\dfrac{7}{11} \\quad \\dfrac{49}{77} = \\dfrac{7}{11}',
        trap: 'Comparer des arrondis ($0{,}68$ et $0{,}68$) ou des différences ($66 - 42$ et $77 - 49$)',
        exam: 'Je calcule les deux rapports séparément, puis j’écris s’ils sont égaux ou non',
        chip: '\\dfrac{OM}{OB} {{=}} \\dfrac{ON}{OC}',
      },
      mistake: {
        title: 'Deux arrondis pareils',
        subtitle: '$\\dfrac{47{,}6}{70}$ et $\\dfrac{54{,}1}{79}$',
        wrongText:
          '$\\dfrac{47{,}6}{70} \\approx 0{,}68$ et $\\dfrac{54{,}1}{79} \\approx 0{,}68$ : les droites sont parallèles.',
        why: 'Les produits en croix diffèrent : $47{,}6 \\times 79 = 3\\,760{,}4$ et $70 \\times 54{,}1 = 3\\,787$.',
        rightText: 'Les rapports ne sont pas égaux : les droites ne sont pas parallèles.',
      },
      example: {
        title: 'Le contrôle technique',
        subtitle: 'la Banane : $42$ et $66$ sur la rouge, $49$ et $77$ sur la bleue',
        formula: '\\dfrac{42}{66} = \\dfrac{7}{11} = \\dfrac{49}{77}',
        text: 'Les points sont dans le même ordre et les deux rapports valent $\\dfrac{7}{11}$ : les produits en croix font tous deux $3\\,234$. Les deux essieux sont parallèles, la Banane roule droit.',
      },
      quiz: [
        {
          q: 'Pour savoir si $(MN) \\parallel (BC)$, on compare…',
          options: [
            '$\\dfrac{OM}{OB}$ et $\\dfrac{ON}{OC}$',
            '$OB - OM$ et $OC - ON$',
            '$\\dfrac{OM}{OC}$ et $\\dfrac{ON}{OB}$',
          ],
          why: 'Chaque rapport reste sur sa droite, et on compare des quotients, pas des différences.',
        },
        {
          q: '$\\dfrac{OM}{OB} \\approx 0{,}58$ et $\\dfrac{ON}{OC} \\approx 0{,}57$ : les droites $(MN)$ et $(BC)$…',
          options: ['ne sont pas parallèles', 'sont parallèles', 'sont presque parallèles, donc parallèles'],
          why: 'Deux rapports différents, même de très peu : les droites ne sont pas parallèles.',
        },
      ],
    },
    {
      id: 'demonstration',
      point: 'P3',
      points: ['P3', 'P4'],
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Rédiger la preuve', subtitle: 'on sait que, or, donc' },
      sheet: {
        title: 'Rédiger une démonstration qui cite la réciproque du théorème de Thalès',
        summary:
          'On écrit d’abord ce qu’on sait : les points alignés dans le même ordre, puis les deux rapports calculés et égaux. Puis on cite la propriété : « d’après la réciproque du théorème de Thalès ». Enfin on conclut : $(MN) \\parallel (BC)$. Le théorème de Thalès lui-même ne sert pas ici : il part de droites parallèles. Hors programme en 2020 (au programme en 2028) : si les rapports sont différents, la contraposée du théorème de Thalès dit que les droites ne sont pas parallèles.',
        rule: '\\text{On sait que… {{Or}} la réciproque… Donc } (MN) \\parallel (BC)',
        hook: 'L’ordre, les rapports, la réciproque, la conclusion',
        example: '\\dfrac{55}{88} = \\dfrac{60}{96} = 0{,}625 \\Rightarrow (MN) \\parallel (BC)',
        trap: 'Citer le théorème de Thalès pour prouver un parallélisme, ou oublier l’ordre des points',
        exam: 'Je rédige en trois temps : on sait que… ; or, d’après la réciproque du théorème de Thalès… ; donc…',
        chip: '\\text{réciproque} \\Rightarrow (MN) \\parallel (BC)',
      },
      mistake: {
        title: 'Le théorème à l’envers',
        subtitle: 'une preuve de parallélisme',
        wrongText:
          'Les droites sont parallèles d’après le théorème de Thalès, donc $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$.',
        why: 'Cette phrase suppose ce qu’il faut démontrer : le théorème part de droites parallèles.',
        rightText:
          'Les rapports sont égaux et les points dans le même ordre : d’après la réciproque, les droites sont parallèles.',
      },
      example: {
        title: 'La fiche de la Boulonnée',
        subtitle: '$OM = 55$, $OB = 88$, $ON = 60$, $OC = 96$',
        formula: '\\dfrac{55}{88} = 0{,}625 \\quad \\dfrac{60}{96} = 0{,}625',
        text: 'On sait que $M, O, B$ et $N, O, C$ sont alignés dans le même ordre, et que les deux rapports valent $0{,}625$. Or, d’après la réciproque du théorème de Thalès, les droites sont alors parallèles. Donc $(MN) \\parallel (BC)$.',
      },
      quiz: [
        {
          q: 'Pour démontrer que deux droites sont parallèles, on cite…',
          options: ['la réciproque du théorème de Thalès', 'le théorème de Thalès', 'le théorème de Pythagore'],
          why: 'La réciproque part des rapports égaux et conclut au parallélisme.',
        },
        {
          q: 'Avant de comparer les rapports, on vérifie…',
          options: [
            'que les points sont alignés dans le même ordre',
            'que les droites sont parallèles',
            'que $OM < OB$',
          ],
          why: 'Sans le même ordre, la réciproque ne s’applique pas ; le parallélisme est ce qu’on veut démontrer.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'le même ordre, des rapports égaux, la réciproque citée',
    text: 'Pour prouver que deux droites sont parallèles dans un papillon, je vérifie que les points sont alignés dans le même ordre, je compare exactement les deux rapports, chacun sur sa droite, puis je cite la réciproque du théorème de Thalès. Des rapports différents prouvent que les droites ne sont pas parallèles.',
    note: 'Hors programme en 2020, au programme en 2028 : ce dernier raisonnement s’appelle la contraposée du théorème de Thalès.',
  },
  revision: {
    examples: [
      {
        tag: 'Le même ordre',
        lines: [
          '$(MB)$ et $(NC)$ se coupent en $O$.',
          '$O$ est entre $M$ et $B$, et entre $N$ et $C$.',
          'Les points $M, O, B$ et $N, O, C$ sont alignés dans le même ordre.',
        ],
      },
      {
        tag: 'Des rapports égaux',
        lines: [
          '$OM = 26$, $OB = 40$, $ON = 33{,}8$, $OC = 52$.',
          '$\\dfrac{26}{40} = 0{,}65$ et $\\dfrac{33{,}8}{52} = 0{,}65$.',
          'Même ordre et rapports égaux : $(MN) \\parallel (BC)$.',
        ],
      },
      {
        tag: 'Des rapports différents',
        lines: [
          '$\\dfrac{21}{36} \\approx 0{,}583$ et $\\dfrac{27{,}3}{46} \\approx 0{,}593$.',
          'Produits en croix : $21 \\times 46 = 966$ et $36 \\times 27{,}3 = 982{,}8$.',
          'Les rapports sont différents : les droites ne sont pas parallèles.',
        ],
      },
      {
        tag: 'Une caisse à savon',
        lines: [
          'Une caisse a deux planches qui se croisent au boulon $O$, ses roues dans le même ordre.',
          '$\\dfrac{34{,}2}{45} = 0{,}76$ et $\\dfrac{45{,}6}{60} = 0{,}76$.',
          'D’après la réciproque du théorème de Thalès, ses deux essieux sont parallèles : elle roule droit.',
        ],
      },
    ],
    traps: [
      {
        tag: 'Le dessin trompe',
        lines: [
          'Une figure faite sans respecter l’échelle peut sembler parallèle.',
          'Seuls l’ordre écrit dans l’énoncé et les rapports exacts comptent.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Lire l’ordre',
        level: 1,
        ask: 'Les droites $(RT)$ et $(SU)$ se coupent en $O$. On sait que $O$ est entre $R$ et $T$, et entre $S$ et $U$. Les points $R, O, T$ et $S, O, U$ sont-ils alignés dans le même ordre ?',
        solution: ['$O$ est au milieu sur les deux droites.', 'Oui : $R, O, T$ et $S, O, U$ sont dans le même ordre.'],
      },
      {
        title: 'Deux quotients',
        level: 1,
        ask: 'Calcule $\\dfrac{26}{40}$ et $\\dfrac{33{,}8}{52}$. Sont-ils égaux ?',
        solution: ['$26 \\div 40 = 0{,}65$ et $33{,}8 \\div 52 = 0{,}65$.', 'Oui, les deux quotients sont égaux.'],
      },
      {
        title: 'Les produits en croix',
        level: 2,
        ask: 'Les points $M, O, B$ et $N, O, C$ sont alignés dans le même ordre. $OM = 31{,}5$, $OB = 48$, $ON = 42$, $OC = 64$. Compare les produits en croix.',
        solution: [
          '$OM \\times OC = 31{,}5 \\times 64 = 2\\,016$ et $OB \\times ON = 48 \\times 42 = 2\\,016$.',
          'Les rapports sont égaux : $(MN) \\parallel (BC)$.',
        ],
      },
      {
        title: 'Pas parallèles',
        level: 3,
        ask: 'Même ordre, $OM = 21$, $OB = 36$, $ON = 27{,}3$, $OC = 46$. Les droites $(MN)$ et $(BC)$ sont-elles parallèles ?',
        solution: [
          '$21 \\times 46 = 966$ et $36 \\times 27{,}3 = 982{,}8$ : les produits en croix diffèrent.',
          'Les rapports sont différents : les droites ne sont pas parallèles.',
        ],
      },
      {
        title: 'Où serrer la roue ?',
        level: 4,
        ask: 'Même ordre, $OM = 27$, $OB = 45$, $OC = 70$. Quelle longueur $ON$ rend $(MN)$ et $(BC)$ parallèles ?',
        solution: ['Il faut $\\dfrac{27}{45} = \\dfrac{ON}{70}$.', '$ON = \\dfrac{27 \\times 70}{45} = 42$.'],
      },
      {
        title: 'La caisse du club',
        level: 5,
        ask: 'Sur une caisse, les planches $[MB]$ et $[NC]$ se croisent au boulon $O$, les points $M, O, B$ et $N, O, C$ étant alignés dans le même ordre. $OM = 34{,}2$ cm, $OB = 45$ cm, $ON = 45{,}6$ cm, $OC = 60$ cm. Démontre que les essieux $(MN)$ et $(BC)$ sont parallèles.',
        solution: [
          'On sait que les points sont alignés dans le même ordre, et que $\\dfrac{34{,}2}{45} = 0{,}76$ et $\\dfrac{45{,}6}{60} = 0{,}76$.',
          'Or, d’après la réciproque du théorème de Thalès, des rapports égaux donnent des droites parallèles.',
          'Donc $(MN) \\parallel (BC)$.',
        ],
      },
    ],
    brevet:
      'on écrit que les points sont alignés dans le même ordre, on calcule les deux rapports séparément, on constate qu’ils sont égaux (ou non), puis on cite la réciproque du théorème de Thalès et on conclut.',
    next: 'La leçon suivante du chapitre : la rue du chapitre « Thalès et triangles semblables ».',
  },
};
