/**
 * THE SPEC of lesson `calculer-un-angle` — its rules written ONCE. `npm run lesson:build -- calculer-un-angle`
 * compiles it into the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE
 * of the flat lesson (`flat` part → index, routes, pack, config, world/index.js, world/evidence.js,
 * world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`, `world/places.js` (the
 * road: the same treetop park builds its children's corner — a slide whose angle is looked for, a climbing net, the
 * safety sheet), `world/waves.js` (the quick questions). Own numbers; no money.
 * The keys follow the STORY: 🗝 mesure (P1), 🗝 ligne (P2), 🗝 arrondir (P3).
 */
export default {
  id: 'calculer-un-angle',
  concept: {
    title: 'Du quotient à l’angle',
    subtitle: 'le chemin inverse du cosinus, du sinus, de la tangente',
    text: 'Dans un triangle rectangle, deux longueurs suffisent pour connaître un angle aigu : leur quotient est le cosinus, le sinus ou la tangente de cet angle, et à chaque quotient correspond un seul angle aigu. La calculatrice fait le chemin inverse avec les touches arccos, arcsin et arctan.',
  },
  recall: {
    title: 'Les trois quotients',
    subtitle: 'cosinus, sinus, tangente d’un angle aigu',
    formula: '\\sin \\widehat{BAC} = \\dfrac{BC}{AC}',
    text: 'Dans un triangle rectangle, pour un angle aigu : le cosinus est le quotient du côté adjacent par l’hypoténuse, le sinus celui du côté opposé par l’hypoténuse, la tangente celui du côté opposé par le côté adjacent.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Le côté adjacent touche l’angle ; le côté opposé lui fait face.',
        'L’hypoténuse est toujours en bas du cosinus et du sinus.',
      ],
    },
    example:
      'Le triangle $ABC$ est rectangle en $B$, avec $BC = 3$ cm et $AC = 6$ cm. Alors $\\sin \\widehat{BAC} = \\dfrac{3}{6} = 0{,}5$.',
    task: {
      ask: 'Le triangle $RST$ est rectangle en $S$, avec $RS = 4$ cm et $ST = 4$ cm. Combien vaut $\\tan \\widehat{SRT}$ ?',
      solution: [
        'Pour l’angle $\\widehat{SRT}$, le côté opposé est $[ST]$ et le côté adjacent $[RS]$.',
        '$\\tan \\widehat{SRT} = \\dfrac{ST}{RS} = \\dfrac{4}{4} = 1$.',
      ],
    },
  },
  keys: [
    {
      id: 'mesure',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Remonter à l’angle', subtitle: 'les touches arccos, arcsin, arctan' },
      sheet: {
        title: 'Calculer un angle à partir de son cosinus, de son sinus ou de sa tangente',
        summary:
          'Quand on connaît le cosinus, le sinus ou la tangente d’un angle aigu, la calculatrice donne la mesure de cet angle. La touche arccos part d’un cosinus et donne l’angle ; arcsin part d’un sinus ; arctan part d’une tangente. Sur beaucoup de calculatrices, ces touches sont notées $\\cos^{-1}$, $\\sin^{-1}$ et $\\tan^{-1}$. La calculatrice doit être réglée en degrés.',
        rule: '\\sin \\widehat{A} = {{0{,}5}} \\quad\\longrightarrow\\quad \\widehat{A} = \\arcsin({{0{,}5}}) = 30^\\circ',
        hook: 'La touche arc remonte du quotient à l’angle',
        example:
          '\\cos \\widehat{A} = 0{,}8 \\quad\\longrightarrow\\quad \\widehat{A} = \\arccos(0{,}8) \\approx 37^\\circ',
        trap: 'Taper la touche cos sur un quotient : elle part d’un angle, pas d’un quotient',
        exam: 'J’écris l’égalité du quotient, puis « la calculatrice donne », et la mesure avec le signe ≈',
        chip: '\\text{quotient} \\xrightarrow{\\ {{\\text{arc}}}\\ } \\text{angle}',
      },
      mistake: {
        title: 'La mauvaise touche',
        subtitle: 'on sait que $\\sin \\widehat{BAC} = 0{,}5$',
        wrongText:
          'Je tape $\\sin(0{,}5)$ : la calculatrice affiche environ $0{,}0087$, donc l’angle mesure $0{,}0087^\\circ$.',
        why: 'La touche $\\sin$ part d’un angle et donne un quotient. Ici, $0{,}5$ est déjà le quotient : il faut le chemin inverse.',
        rightText:
          'Je tape $\\arcsin(0{,}5)$ : la calculatrice affiche $30$. L’angle $\\widehat{BAC}$ mesure $30^\\circ$.',
      },
      example: {
        title: 'Le toboggan des petits',
        subtitle: 'une glissière de $10$ m, une tour de $5$ m',
        formula: '\\sin \\widehat{BAC} = \\dfrac{5}{10} = 0{,}5 \\qquad \\widehat{BAC} = \\arcsin(0{,}5) = 30^\\circ',
        text: 'La glissière $[AC]$ est l’hypoténuse, la tour $[BC]$ est le côté opposé à l’angle que la glissière fait avec le sol. Leur quotient est le sinus de cet angle : $0{,}5$. La touche arcsin remonte de ce quotient à l’angle : $30^\\circ$.',
      },
      quiz: [
        {
          q: 'On sait que $\\cos \\widehat{A} = 0{,}8$. Pour trouver la mesure de l’angle, on tape…',
          options: ['$\\arccos(0{,}8)$', '$\\cos(0{,}8)$', '$0{,}8 \\div \\cos$'],
          why: 'La touche arccos part du cosinus et donne l’angle.',
        },
        {
          q: 'On donne $\\tan 45^\\circ = 1$. Un angle aigu a pour tangente $1$. Il mesure…',
          options: ['$45^\\circ$', '$1^\\circ$', '$90^\\circ$'],
          why: 'Une seule mesure d’angle aigu a cette tangente : $45^\\circ$.',
        },
      ],
    },
    {
      id: 'ligne',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Choisir le quotient', subtitle: 'selon les deux longueurs connues' },
      sheet: {
        title: 'Choisir entre cosinus, sinus et tangente pour calculer un angle',
        summary:
          'Pour calculer un angle aigu d’un triangle rectangle, on nomme pour cet angle les deux côtés dont on connaît la longueur. Côté adjacent et hypoténuse : on écrit le cosinus. Côté opposé et hypoténuse : le sinus. Côté opposé et côté adjacent : la tangente. Quand les trois longueurs sont connues, les trois quotients donnent le même angle.',
        rule: '\\text{les deux côtés } {{\\text{connus}}} \\quad\\longrightarrow\\quad \\text{le quotient qui les contient}',
        hook: 'Je nomme les deux côtés connus, ils désignent le quotient',
        example: '\\text{côté opposé et côté adjacent connus} \\quad\\longrightarrow\\quad \\tan',
        trap: 'Nommer les côtés pour l’autre angle aigu : adjacent et opposé échangent leurs rôles',
        exam: 'J’écris « dans le triangle … rectangle en … », puis le quotient avec les lettres et les longueurs',
        chip: '{{\\text{deux côtés connus}}} \\to \\text{le quotient}',
      },
      mistake: {
        title: 'Les rôles de l’autre angle',
        subtitle: '$ABC$ rectangle en $B$, $AB = 3$ m et $AC = 5$ m ; on cherche l’angle $\\widehat{ACB}$',
        wrongText: '$\\cos \\widehat{ACB} = \\dfrac{AB}{AC} = \\dfrac{3}{5}$.',
        why: 'Le côté $[AB]$ ne touche pas le sommet $C$ : pour l’angle $\\widehat{ACB}$, il est le côté opposé.',
        rightText: 'Côté opposé et hypoténuse : $\\sin \\widehat{ACB} = \\dfrac{AB}{AC} = \\dfrac{3}{5}$.',
      },
      example: {
        title: 'Le filet d’escalade',
        subtitle: 'un filet dont le pied est à $3$ m du poteau, accroché à $4$ m de haut',
        formula: '\\tan \\widehat{BAC} = \\dfrac{BC}{AB} = \\dfrac{4}{3}',
        text: 'Pour l’angle que le filet fait avec le sol, la hauteur $[BC]$ est le côté opposé et la distance au sol $[AB]$ le côté adjacent. Le quotient qui contient ces deux côtés est la tangente.',
      },
      quiz: [
        {
          q: 'Pour un angle aigu, on connaît le côté adjacent et l’hypoténuse. On écrit…',
          options: ['son cosinus', 'son sinus', 'sa tangente'],
          why: 'Adjacent et hypoténuse : c’est le cosinus.',
        },
        {
          q: 'Le triangle $EFG$ est rectangle en $F$ ; on connaît $EF$ et $FG$. Pour l’angle $\\widehat{FEG}$, on écrit…',
          options: ['sa tangente', 'son sinus', 'son cosinus'],
          why: '$[FG]$ est le côté opposé, $[EF]$ le côté adjacent : la tangente.',
        },
      ],
    },
    {
      id: 'arrondir',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Arrondir la mesure', subtitle: 'au degré, au dixième de degré' },
      sheet: {
        title: 'Arrondir une mesure d’angle',
        summary:
          'La calculatrice affiche beaucoup de chiffres : on donne une valeur approchée, à la précision demandée. Pour arrondir au degré, on regarde le chiffre des dixièmes : de $0$ à $4$ on garde le nombre de degrés, de $5$ à $9$ on passe au degré suivant. Pour arrondir au dixième de degré, on regarde le chiffre des centièmes. On écrit le signe ≈ devant une valeur arrondie, et l’on n’arrondit qu’à la fin du calcul.',
        rule: '36{,}{{8}}69\\ldots \\approx {{37}}^\\circ \\qquad 36{,}8{{6}}9\\ldots \\approx 36{,}{{9}}^\\circ',
        hook: 'Je regarde le chiffre juste après celui que je garde',
        example: '\\arcsin\\left(\\dfrac{5}{13}\\right) = 22{,}619\\ldots \\approx 23^\\circ \\text{ au degré près}',
        trap: 'Couper les chiffres sans regarder le suivant : $36{,}86$ ne s’arrondit pas à $36{,}8$',
        exam: 'Je garde le quotient exact dans la calculatrice et j’arrondis seulement le résultat final',
        chip: '36{,}869\\ldots \\approx {{37}}^\\circ',
      },
      mistake: {
        title: 'Couper au lieu d’arrondir',
        subtitle: 'la calculatrice affiche $36{,}869897\\ldots$',
        wrongText: 'Au degré près, l’angle mesure $36^\\circ$.',
        why: 'Le chiffre des dixièmes est $8$ : la valeur affichée est plus proche de $37$ que de $36$.',
        rightText: 'Au degré près : $37^\\circ$. Au dixième de degré près : $36{,}9^\\circ$.',
      },
      example: {
        title: 'La fiche de sécurité',
        subtitle: 'la calculatrice affiche $22{,}619864\\ldots$',
        formula: '22{,}619\\ldots \\approx 23^\\circ \\qquad 22{,}619\\ldots \\approx 22{,}6^\\circ',
        text: 'Au degré près, on regarde le chiffre des dixièmes, $6$ : on passe à $23^\\circ$. Au dixième de degré près, on regarde le chiffre des centièmes, $1$ : on garde $22{,}6^\\circ$.',
      },
      quiz: [
        {
          q: 'La calculatrice affiche $53{,}130102\\ldots$ Au degré près, l’angle mesure…',
          options: ['$53^\\circ$', '$54^\\circ$', '$53{,}1^\\circ$'],
          why: 'Le chiffre des dixièmes est $1$ : on garde $53$.',
        },
        {
          q: 'La calculatrice affiche $41{,}409622\\ldots$ Au dixième de degré près, l’angle mesure…',
          options: ['$41{,}4^\\circ$', '$41{,}5^\\circ$', '$41^\\circ$'],
          why: 'Le chiffre des centièmes est $0$ : on garde $41{,}4$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'nommer, écrire le quotient, remonter, arrondir',
    text: 'Pour calculer un angle aigu d’un triangle rectangle, je nomme pour cet angle les deux côtés connus ; j’écris le quotient qui les contient ; la touche arccos, arcsin ou arctan remonte du quotient à l’angle ; j’arrondis à la précision demandée.',
    note: 'Une vérification rapide : les deux angles aigus d’un triangle rectangle font $90^\\circ$ à eux deux.',
  },
  revision: {
    examples: [
      {
        tag: 'Remonter à l’angle',
        lines: [
          'On sait que $\\sin \\widehat{BAC} = 0{,}5$.',
          'La touche arcsin part du sinus et donne l’angle.',
          '$\\widehat{BAC} = \\arcsin(0{,}5) = 30^\\circ$.',
        ],
      },
      {
        tag: 'Choisir le quotient',
        lines: [
          'Le triangle $ABC$ est rectangle en $B$, avec $AB = 3$ m et $BC = 4$ m.',
          'Pour l’angle $\\widehat{BAC}$ : $[BC]$ est opposé, $[AB]$ est adjacent.',
          '$\\tan \\widehat{BAC} = \\dfrac{4}{3}$.',
        ],
      },
      {
        tag: 'Calculer',
        lines: [
          'Une glissière de $13$ m descend d’une tour de $5$ m.',
          '$\\sin \\widehat{BAC} = \\dfrac{5}{13}$, donc $\\widehat{BAC} = \\arcsin\\left(\\dfrac{5}{13}\\right)$.',
          'La calculatrice affiche $22{,}619\\ldots$',
        ],
      },
      {
        tag: 'Arrondir',
        lines: [
          'La calculatrice affiche $22{,}619\\ldots$',
          'Au degré près : $23^\\circ$, car le chiffre des dixièmes est $6$.',
          'Au dixième de degré près : $22{,}6^\\circ$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'La bonne touche',
        level: 1,
        ask: 'On sait que $\\cos \\widehat{A} = 0{,}5$ et que $\\cos 60^\\circ = 0{,}5$. Quelle est la mesure de l’angle aigu $\\widehat{A}$ ? Quelle touche de la calculatrice la donne ?',
        solution: [
          'Un seul angle aigu a ce cosinus : $\\widehat{A} = 60^\\circ$.',
          'La calculatrice le donne avec la touche arccos : $\\arccos(0{,}5) = 60$.',
        ],
      },
      {
        title: 'Quel quotient ?',
        level: 1,
        ask: 'Le triangle $KLM$ est rectangle en $L$. On connaît $KL$ et $KM$. Quel quotient permet de calculer l’angle $\\widehat{LKM}$ ?',
        solution: [
          'Pour l’angle $\\widehat{LKM}$ : $[KL]$ est le côté adjacent, $[KM]$ l’hypoténuse.',
          'Adjacent et hypoténuse : le cosinus.',
        ],
      },
      {
        title: 'Un angle',
        level: 2,
        ask: 'Le triangle $ABC$ est rectangle en $B$, avec $AB = 7$ cm et $AC = 9$ cm. Calcule l’angle $\\widehat{BAC}$, au degré près.',
        solution: [
          '$\\cos \\widehat{BAC} = \\dfrac{AB}{AC} = \\dfrac{7}{9}$.',
          '$\\arccos\\left(\\dfrac{7}{9}\\right) = 38{,}9\\ldots$, soit environ $39^\\circ$.',
        ],
      },
      {
        title: 'Au dixième',
        level: 3,
        ask: 'La calculatrice affiche $58{,}411864\\ldots$ pour un angle. Donne sa mesure au degré près, puis au dixième de degré près.',
        solution: [
          'Au degré près : le chiffre des dixièmes est $4$, donc $58^\\circ$.',
          'Au dixième de degré près : le chiffre des centièmes est $1$, donc $58{,}4^\\circ$.',
        ],
      },
      {
        title: 'Une échelle',
        level: 4,
        ask: 'Une échelle de $4$ m est posée contre un mur ; son pied est à $1{,}2$ m du mur. Quel angle fait-elle avec le sol, au degré près ?',
        solution: [
          'L’échelle est l’hypoténuse, la distance au mur est le côté adjacent : $\\cos = \\dfrac{1{,}2}{4} = 0{,}3$.',
          '$\\arccos(0{,}3) = 72{,}5\\ldots$, soit environ $73^\\circ$.',
        ],
      },
      {
        title: 'Une pente',
        level: 5,
        ask: 'Une route monte de $12$ m pour $150$ m parcourus à l’horizontale. Quel angle fait-elle avec l’horizontale, au dixième de degré près ?',
        solution: [
          'La montée est le côté opposé, la distance horizontale le côté adjacent : $\\tan = \\dfrac{12}{150} = 0{,}08$.',
          '$\\arctan(0{,}08) = 4{,}57\\ldots$, soit environ $4{,}6^\\circ$.',
        ],
      },
    ],
    brevet:
      'on cite le triangle rectangle, on écrit le quotient avec les lettres puis avec les longueurs, on écrit « la calculatrice donne » et la mesure arrondie comme l’énoncé le demande, avec le signe ≈ et le symbole du degré.',
    next: 'La leçon suivante : trouver toutes les mesures d’un triangle rectangle à partir de deux données.',
  },
  flat: {
    // its own flat world « La base nautique » on kit2d since 2026-12-12 (world/story.js — the kite club's beach and its
    // calculator, the harbour's gangway on its tide, the sea chart and the heading at the tiller)
    world: 'sailing-base',
    worldName: 'La base nautique',
    emoji: '⛵',
    minutes: 45,
    description:
      'Calculer la mesure d’un angle aigu à la calculatrice à partir de son cosinus, de son sinus ou de sa tangente ; choisir le quotient selon les deux longueurs connues ; arrondir la mesure à la précision demandée.',
    exclude: ['Le calcul d’une longueur (leçon précédente)', 'Les angles obtus et le cercle trigonométrique (lycée)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : écrire un quotient, choisir le quotient, arrondir un nombre.',
      },
      mesure: {
        slug: 'le-toboggan-des-petits',
        title: 'Le cerf-volant',
        desc: 'Un cerf-volant tourne autour de son piquet : d’abord par essais, puis avec la touche qui remonte du quotient à l’angle.',
        action: 'Je remonte à l’angle',
        minutes: 12,
      },
      ligne: {
        slug: 'le-filet-d-escalade',
        title: 'La passerelle du port',
        desc: 'La passerelle sur la marée : l’angle cherché décide du rôle des côtés, donc du quotient.',
        action: 'Je choisis le quotient',
        minutes: 10,
      },
      arrondir: {
        slug: 'la-fiche-de-securite',
        title: 'Le cap',
        desc: 'L’équerre construit le triangle sur la carte ; le cap au degré pour le compas, au dixième pour le pilote.',
        action: 'J’arrondis la mesure',
        minutes: 8,
      },
      fiche: {
        desc: 'Remonter à l’angle, choisir le quotient, arrondir : un exemple pas à pas, les pièges, les mots.',
      },
      problem: {
        desc: 'La passerelle des visiteurs, comme au brevet : choisir, calculer l’angle, arrondir, conclure.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'mesure',
          levels: [
            [1, 'touche'],
            [1.1, 'touche', 'connu'],
          ],
          names: ['Course : la bonne touche', 'Course : un angle connu'],
          edge: 'Remonter',
        },
        {
          key: 'ligne',
          levels: [[1.1, 'deux']],
          names: ['Course : le bon quotient'],
          edge: 'Choisir',
        },
        {
          key: 'arrondir',
          levels: [
            [1.1, 'degre'],
            [1.15, 'degre', 'dixieme'],
          ],
          names: ['Course : au degré près', 'Course : au dixième près'],
          edge: 'Arrondir',
        },
      ],
      summary: {
        levels: [
          [1.15, ['touche', { key: 'mesure' }], ['deux', { key: 'ligne' }], ['degre', { key: 'arrondir' }]],
          [1.3, ['connu', { key: 'mesure' }], ['deux', { key: 'ligne' }], ['dixieme', { key: 'arrondir' }]],
        ],
        names: ['Course : tout le chantier', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le large',
      },
      notes: {
        mesure:
          'La touche arccos, arcsin ou arctan remonte du quotient à l’angle. La touche cos, sin ou tan fait le chemin inverse.',
        ligne: 'Je nomme, pour l’angle cherché, les deux côtés connus : ils désignent le quotient.',
        arrondir:
          'Je regarde le chiffre juste après celui que je garde : de 0 à 4 je garde, de 5 à 9 je passe au suivant.',
      },
    },
  },
};
