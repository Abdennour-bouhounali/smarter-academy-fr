/**
 * THE SPEC of lesson `cosinus-sinus-tangente` — its rules written ONCE. `npm run lesson:build --
 * cosinus-sinus-tangente` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/story.js`
 * (the STORY of its own flat world « Le club d’agility » on kit2d: a dog club's agility course — the wedges of the
 * workshop, the palissade, the chalet's stairs, the passerelle), `world/voice.js`, `deck.js`, `world/yard.js` and
 * `world/waves.js` (the training space's runs). Own numbers; no money.
 * The keys follow the STORY: 🗝 cotes (P1), 🗝 rapports (P2), 🗝 choisir (P3), 🗝 longueur (P4).
 */
export default {
  id: 'cosinus-sinus-tangente',
  concept: {
    title: 'Un angle, trois quotients',
    subtitle: 'ce que la pente d’une planche décide',
    text: 'Dans un triangle rectangle, un angle aigu décide de la forme du triangle : si l’angle ne change pas, les quotients de deux côtés ne changent pas non plus, que le triangle soit petit ou grand. Ces quotients portent un nom : le cosinus, le sinus et la tangente de l’angle. La calculatrice les connaît pour chaque angle.',
  },
  recall: {
    title: 'Le triangle rectangle',
    subtitle: 'l’hypoténuse, le cosinus, Pythagore',
    formula: '\\cos \\widehat{BAC} = \\dfrac{AB}{AC}',
    text: 'Dans un triangle rectangle, l’hypoténuse est le côté en face de l’angle droit : c’est le plus long. Le cosinus d’un angle aigu est le quotient du côté adjacent à cet angle par l’hypoténuse. Le théorème de Pythagore relie les trois longueurs.',
    rule: {
      tag: 'À savoir',
      lines: ['L’hypoténuse est en face de l’angle droit.', 'Le cosinus d’un angle aigu est entre $0$ et $1$.'],
    },
    example:
      'Le triangle $ABC$ est rectangle en $B$, avec $AB = 4$ cm et $AC = 5$ cm. L’hypoténuse est $[AC]$ et $\\cos \\widehat{BAC} = \\dfrac{4}{5} = 0{,}8$.',
    task: {
      ask: 'Le triangle $RST$ est rectangle en $S$, avec $RS = 6$ cm et $RT = 10$ cm. Quelle est son hypoténuse ? Combien vaut $\\cos \\widehat{SRT}$ ?',
      solution: [
        'L’hypoténuse est $[RT]$, en face de l’angle droit.',
        '$\\cos \\widehat{SRT} = \\dfrac{RS}{RT} = \\dfrac{6}{10} = 0{,}6$.',
      ],
    },
  },
  keys: [
    {
      id: 'cotes',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Nommer les trois côtés', subtitle: 'pour un angle aigu' },
      sheet: {
        title: 'Hypoténuse, côté adjacent, côté opposé',
        summary:
          'Dans un triangle rectangle, on choisit un angle aigu. L’hypoténuse est le côté en face de l’angle droit. Le côté adjacent à l’angle est le côté de l’angle droit qui touche cet angle. Le côté opposé à l’angle est celui qui est en face de lui. Si l’on change d’angle aigu, le côté adjacent et le côté opposé échangent leurs rôles ; l’hypoténuse reste la même.',
        rule: '\\text{adjacent : } {{\\text{il touche l’angle}}} \\qquad \\text{opposé : } {{\\text{il est en face}}}',
        hook: 'Adjacent : il touche l’angle. Opposé : il est en face',
        example:
          'ABC \\text{ rectangle en } B,\\ \\text{angle } \\widehat{BAC} : \\quad [AC] \\text{ hypoténuse},\\ [AB] \\text{ adjacent},\\ [BC] \\text{ opposé}',
        trap: 'Garder les mêmes noms quand on change d’angle aigu',
        exam: 'Je repère l’angle droit, puis l’angle dont on parle, et je nomme les trois côtés avant tout calcul',
        chip: '\\text{adjacent : } {{\\text{touche}}} \\quad \\text{opposé : } {{\\text{en face}}}',
      },
      mistake: {
        title: 'Changer d’angle',
        subtitle: 'le triangle $ABC$ est rectangle en $B$ ; on regarde l’angle $\\widehat{ACB}$',
        wrongText: 'Le côté adjacent à l’angle $\\widehat{ACB}$ est $[AB]$, comme pour l’angle $\\widehat{BAC}$.',
        why: 'Le côté $[AB]$ ne touche pas le sommet $C$ : il est en face de l’angle $\\widehat{ACB}$.',
        rightText: 'Pour l’angle $\\widehat{ACB}$, le côté adjacent est $[BC]$ et le côté opposé est $[AB]$.',
      },
      example: {
        title: 'La cale des chiots',
        subtitle: 'la planche, le montant et le sol forment un triangle rectangle',
        formula: '[AC] : \\text{hypoténuse} \\qquad [AB] : \\text{adjacent} \\qquad [BC] : \\text{opposé}',
        text: 'La planche de la cale part du sol en $A$ et monte jusqu’au haut du montant, en $C$ ; le montant $[BC]$ est vertical. Pour l’angle $\\widehat{BAC}$ que la planche fait avec le sol : la planche $[AC]$ est l’hypoténuse, le sol $[AB]$ touche l’angle, c’est le côté adjacent, et le montant $[BC]$ est en face, c’est le côté opposé.',
      },
      quiz: [
        {
          q: 'Dans un triangle rectangle, l’hypoténuse est le côté…',
          options: ['en face de l’angle droit', 'le plus court', 'qui touche l’angle droit'],
          why: 'C’est le seul côté qui ne touche pas l’angle droit, et c’est le plus long.',
        },
        {
          q: 'Le triangle $EFG$ est rectangle en $F$. Le côté opposé à l’angle $\\widehat{FEG}$ est…',
          options: ['$[FG]$', '$[EF]$', '$[EG]$'],
          why: '$[FG]$ est en face du sommet $E$.',
        },
      ],
    },
    {
      id: 'rapports',
      point: 'P2',
      kind: 'definition',
      type: 'definitions',
      link: 'Ensuite',
      card: { title: 'Cosinus, sinus, tangente', subtitle: 'trois quotients de longueurs' },
      sheet: {
        title: 'Les trois quotients d’un angle aigu',
        summary:
          'Dans un triangle rectangle, pour un angle aigu : le cosinus est le quotient du côté adjacent par l’hypoténuse ; le sinus est le quotient du côté opposé par l’hypoténuse ; la tangente est le quotient du côté opposé par le côté adjacent. Ces quotients ne dépendent que de l’angle, pas de la taille du triangle. Le cosinus et le sinus d’un angle aigu sont entre $0$ et $1$.',
        rule: '\\cos = \\dfrac{ {{\\text{adjacent}}} }{ {{\\text{hypoténuse}}} } \\quad \\sin = \\dfrac{ {{\\text{opposé}}} }{ {{\\text{hypoténuse}}} } \\quad \\tan = \\dfrac{ {{\\text{opposé}}} }{ {{\\text{adjacent}}} }',
        hook: 'Même angle, mêmes quotients',
        example:
          'AB = 4,\\ BC = 3,\\ AC = 5 : \\quad \\cos \\widehat{BAC} = \\dfrac{4}{5} \\quad \\sin \\widehat{BAC} = \\dfrac{3}{5} \\quad \\tan \\widehat{BAC} = \\dfrac{3}{4}',
        trap: 'Mettre l’hypoténuse dans la tangente : elle ne compare que les deux côtés de l’angle droit',
        exam: 'J’écris le quotient avec les lettres du triangle, puis je remplace par les longueurs',
        chip: '\\sin = \\dfrac{ {{\\text{opposé}}} }{ {{\\text{hypoténuse}}} }',
      },
      mistake: {
        title: 'Le quotient à l’envers',
        subtitle: '$ABC$ rectangle en $B$, $BC = 3$ cm et $AC = 5$ cm',
        wrongText: '$\\sin \\widehat{BAC} = \\dfrac{AC}{BC} = \\dfrac{5}{3}$.',
        why: 'Un sinus ne dépasse jamais $1$ : l’hypoténuse, le plus long côté, est toujours en bas du quotient.',
        rightText: '$\\sin \\widehat{BAC} = \\dfrac{BC}{AC} = \\dfrac{3}{5} = 0{,}6$.',
      },
      example: {
        title: 'Deux étais sous la palissade',
        subtitle: 'deux étais sous la même planche',
        formula: '\\dfrac{30}{50} = \\dfrac{90}{150} = 0{,}6',
        text: 'Sous la planche d’une palissade, un étai mesure $30$ cm et la planche $50$ cm de son pied jusqu’à lui. Plus loin, un étai de $90$ cm, sous la même planche, à $150$ cm de son pied. Le quotient « hauteur sur planche » est le même : $0{,}6$. C’est le sinus de l’angle que la planche fait avec le sol.',
      },
      quiz: [
        {
          q: 'Dans un triangle rectangle, la tangente d’un angle aigu est le quotient…',
          options: [
            'du côté opposé par le côté adjacent',
            'du côté adjacent par l’hypoténuse',
            'du côté opposé par l’hypoténuse',
          ],
          why: 'La tangente compare les deux côtés de l’angle droit.',
        },
        {
          q: 'Le triangle $ABC$ est rectangle en $B$, avec $AB = 8$, $BC = 6$ et $AC = 10$. Alors $\\sin \\widehat{BAC}$ vaut…',
          options: ['$0{,}6$', '$0{,}8$', '$0{,}75$'],
          why: 'Le côté opposé $BC$ divisé par l’hypoténuse $AC$ : $\\dfrac{6}{10}$.',
        },
      ],
    },
    {
      id: 'choisir',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Puis',
      card: { title: 'Choisir le bon quotient', subtitle: 'ce que je connais, ce que je cherche' },
      sheet: {
        title: 'Choisir entre cosinus, sinus et tangente',
        summary:
          'Pour calculer une longueur, on connaît un angle aigu et une longueur. On nomme, pour cet angle, le côté connu et le côté cherché. Le quotient à utiliser est celui qui contient ces deux côtés : adjacent et hypoténuse, le cosinus ; opposé et hypoténuse, le sinus ; opposé et adjacent, la tangente.',
        rule: '{{\\text{côté connu}}} \\text{ et } {{\\text{côté cherché}}} \\quad\\longrightarrow\\quad \\text{le quotient qui les contient}',
        hook: 'Je nomme les deux côtés, ils désignent le quotient',
        example: '\\text{hypoténuse connue, côté opposé cherché} \\quad\\longrightarrow\\quad \\sin',
        trap: 'Prendre un quotient qui contient un côté que l’on ne connaît pas et que l’on ne cherche pas',
        exam: 'J’écris « dans le triangle … rectangle en … », puis le quotient choisi avec les lettres',
        chip: '{{\\text{connu}}} + {{\\text{cherché}}} \\to \\text{le quotient}',
      },
      mistake: {
        title: 'Le côté de trop',
        subtitle: 'on connaît l’angle et l’hypoténuse, on cherche le côté opposé',
        wrongText: 'J’utilise la tangente : $\\tan \\widehat{BAC} = \\dfrac{BC}{AB}$.',
        why: 'La tangente contient le côté adjacent $AB$, que l’on ne connaît pas : l’égalité aurait deux inconnues.',
        rightText:
          'J’utilise le sinus : $\\sin \\widehat{BAC} = \\dfrac{BC}{AC}$, qui contient le côté cherché et le côté connu.',
      },
      example: {
        title: 'La main courante du chalet',
        subtitle: 'une main courante de $300$ cm, un angle de $30^\\circ$ avec le sol',
        formula: '\\sin 30^\\circ = \\dfrac{BC}{300}',
        text: 'On cherche la hauteur des marches. Pour l’angle de $30^\\circ$ : la main courante est l’hypoténuse, connue ; la hauteur est le côté opposé, cherchée. Le quotient qui contient ces deux côtés est le sinus.',
      },
      quiz: [
        {
          q: 'On connaît un angle aigu et son côté adjacent. On cherche le côté opposé. On utilise…',
          options: ['la tangente', 'le sinus', 'le cosinus'],
          why: 'Opposé et adjacent : c’est la tangente.',
        },
        {
          q: 'On connaît un angle aigu et l’hypoténuse. On cherche le côté adjacent. On utilise…',
          options: ['le cosinus', 'le sinus', 'la tangente'],
          why: 'Adjacent et hypoténuse : c’est le cosinus.',
        },
      ],
    },
    {
      id: 'longueur',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Calculer une longueur', subtitle: 'multiplier ou diviser' },
      sheet: {
        title: 'Calculer une longueur avec la trigonométrie',
        summary:
          'On écrit le quotient choisi avec les lettres, puis on remplace ce que l’on connaît. Si la longueur cherchée est en haut du quotient, on multiplie la longueur connue par le cosinus, le sinus ou la tangente. Si elle est en bas, on divise la longueur connue par lui. La calculatrice, réglée en degrés, donne une valeur approchée que l’on arrondit comme l’énoncé le demande.',
        rule: '\\text{cherchée en haut : } {{\\times}} \\qquad \\text{cherchée en bas : } {{\\div}}',
        hook: 'En haut du quotient, je multiplie ; en bas, je divise',
        example:
          '\\sin 35^\\circ = \\dfrac{BC}{12} \\quad\\text{donc}\\quad BC = 12 \\times \\sin 35^\\circ \\approx 6{,}9 \\text{ m}',
        trap: 'Multiplier alors que la longueur cherchée est en bas du quotient',
        exam: 'Je cite le triangle rectangle, j’écris le quotient, le calcul, puis la valeur arrondie avec son unité',
        chip: '\\text{en haut : } {{\\times}} \\quad \\text{en bas : } {{\\div}}',
      },
      mistake: {
        title: 'Un câble plus court que le sol ?',
        subtitle: '$ABC$ rectangle en $B$, $AB = 8$ m et $\\widehat{BAC} = 40^\\circ$ ; on cherche $AC$',
        wrongText: '$AC = 8 \\times \\cos 40^\\circ \\approx 6{,}1$ m.',
        why: 'L’hypoténuse est le plus long côté : elle ne peut pas mesurer moins que $AB$. Dans $\\cos 40^\\circ = \\dfrac{8}{AC}$, la longueur cherchée est en bas.',
        rightText: '$AC = 8 \\div \\cos 40^\\circ \\approx 10{,}4$ m.',
      },
      example: {
        title: 'La planche du stock',
        subtitle: 'une planche de $160$ cm qui fait un angle de $20^\\circ$ avec le sol',
        formula: 'BC = 160 \\times \\sin 20^\\circ \\approx 54{,}7 \\text{ cm}',
        text: 'Dans le triangle $ABC$ rectangle en $B$, la planche $[AC]$ est l’hypoténuse et la hauteur $[BC]$ est le côté opposé à l’angle de $20^\\circ$. $\\sin 20^\\circ = \\dfrac{BC}{160}$ : la longueur cherchée est en haut, on multiplie. L’étai mesure environ $54{,}7$ cm.',
      },
      quiz: [
        {
          q: 'On sait que $\\cos 60^\\circ = 0{,}5$ et que $\\cos 60^\\circ = \\dfrac{AB}{14}$. Alors $AB$ vaut…',
          options: ['$7$', '$28$', '$14{,}5$'],
          why: '$AB$ est en haut du quotient : $AB = 14 \\times 0{,}5$.',
        },
        {
          q: 'On sait que $\\sin 30^\\circ = 0{,}5$ et que $\\sin 30^\\circ = \\dfrac{4}{AC}$. Alors $AC$ vaut…',
          options: ['$8$', '$2$', '$4{,}5$'],
          why: '$AC$ est en bas du quotient : $AC = 4 \\div 0{,}5$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'nommer, écrire, choisir, calculer',
    text: 'Dans un triangle rectangle, je nomme pour un angle aigu l’hypoténuse, le côté adjacent et le côté opposé. Le cosinus, le sinus et la tangente de cet angle sont trois quotients de ces côtés. Pour calculer une longueur, je choisis le quotient qui contient le côté connu et le côté cherché, puis je multiplie ou je divise.',
    note: 'Un cosinus et un sinus sont toujours entre $0$ et $1$ ; l’hypoténuse est toujours le plus long côté.',
  },
  revision: {
    examples: [
      {
        tag: 'Les trois côtés',
        lines: [
          'Le triangle $ABC$ est rectangle en $B$ ; on regarde l’angle $\\widehat{BAC}$.',
          '$[AC]$ est l’hypoténuse, en face de l’angle droit.',
          '$[AB]$ touche l’angle : côté adjacent. $[BC]$ est en face : côté opposé.',
        ],
      },
      {
        tag: 'Les trois quotients',
        lines: [
          'Avec $AB = 4$, $BC = 3$ et $AC = 5$ :',
          '$\\cos \\widehat{BAC} = \\dfrac{4}{5} = 0{,}8$ et $\\sin \\widehat{BAC} = \\dfrac{3}{5} = 0{,}6$.',
          '$\\tan \\widehat{BAC} = \\dfrac{3}{4} = 0{,}75$.',
        ],
      },
      {
        tag: 'Une longueur',
        lines: [
          'Un câble de $12$ m fait un angle de $35^\\circ$ avec le sol.',
          'Hypoténuse connue, côté opposé cherché : $\\sin 35^\\circ = \\dfrac{BC}{12}$.',
          '$BC = 12 \\times \\sin 35^\\circ \\approx 6{,}9$ m.',
        ],
      },
      {
        tag: 'Diviser',
        lines: [
          'Le sol mesure $8$ m et l’angle $40^\\circ$ ; on cherche le câble $AC$.',
          'Côté adjacent connu, hypoténuse cherchée : $\\cos 40^\\circ = \\dfrac{8}{AC}$.',
          '$AC = 8 \\div \\cos 40^\\circ \\approx 10{,}4$ m.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Les noms',
        level: 1,
        ask: 'Le triangle $KLM$ est rectangle en $L$. Pour l’angle $\\widehat{LKM}$, nomme l’hypoténuse, le côté adjacent et le côté opposé.',
        solution: [
          'L’hypoténuse est $[KM]$, en face de l’angle droit.',
          'Le côté adjacent est $[KL]$ ; le côté opposé est $[LM]$.',
        ],
      },
      {
        title: 'Un quotient',
        level: 1,
        ask: 'Le triangle $ABC$ est rectangle en $B$, avec $AB = 12$ cm, $BC = 5$ cm et $AC = 13$ cm. Écris $\\tan \\widehat{BAC}$ sous forme de fraction.',
        solution: [
          'La tangente : le côté opposé divisé par le côté adjacent.',
          '$\\tan \\widehat{BAC} = \\dfrac{BC}{AB} = \\dfrac{5}{12}$.',
        ],
      },
      {
        title: 'Quel quotient ?',
        level: 2,
        ask: 'Dans un triangle $ABC$ rectangle en $B$, on connaît $\\widehat{BAC} = 28^\\circ$ et $AB = 15$ m. On cherche $BC$. Quel quotient faut-il utiliser ?',
        solution: [
          'Pour l’angle $\\widehat{BAC}$ : $AB$ est le côté adjacent, $BC$ le côté opposé.',
          'Opposé et adjacent : la tangente.',
        ],
      },
      {
        title: 'Une hauteur',
        level: 3,
        ask: 'Une échelle de $5$ m est posée contre un mur ; elle fait un angle de $65^\\circ$ avec le sol. À quelle hauteur arrive-t-elle ? Arrondis au dixième.',
        solution: [
          'L’échelle est l’hypoténuse, la hauteur est le côté opposé : le sinus.',
          '$5 \\times \\sin 65^\\circ \\approx 4{,}5$ m.',
        ],
      },
      {
        title: 'En bas du quotient',
        level: 4,
        ask: 'Un toboggan arrive au sol à $6$ m du pied de sa tour et fait un angle de $25^\\circ$ avec le sol. Quelle est la longueur de la glissière ? Arrondis au dixième.',
        solution: [
          'Le sol est le côté adjacent, la glissière est l’hypoténuse : $\\cos 25^\\circ = \\dfrac{6}{\\text{glissière}}$.',
          '$6 \\div \\cos 25^\\circ \\approx 6{,}6$ m.',
        ],
      },
      {
        title: 'La hauteur d’un arbre',
        level: 5,
        ask: 'À $20$ m du pied d’un arbre, posé au sol, un appareil vise le sommet sous un angle de $32^\\circ$ avec l’horizontale. Quelle est la hauteur de l’arbre ? Arrondis au dixième.',
        solution: [
          'La distance est le côté adjacent, la hauteur le côté opposé : la tangente.',
          '$20 \\times \\tan 32^\\circ \\approx 12{,}5$ m.',
        ],
      },
    ],
    brevet:
      'on cite le triangle rectangle et son angle droit, on écrit le quotient avec les lettres, puis le calcul, et l’on donne la valeur arrondie avec son unité. La calculatrice doit être réglée en degrés.',
    next: 'La leçon suivante : calculer un angle quand on connaît deux longueurs.',
  },
  flat: {
    // its own flat world « Le club d’agility » on kit2d since 2026-12-12 (world/story.js — the workshop's wedges, the
    // palissade and its props, the chalet's stairs and its tarp, the passerelle, the saw and the club's phone)
    world: 'agility-club',
    worldName: 'Le club d’agility',
    emoji: '📐',
    minutes: 55,
    description:
      'Nommer l’hypoténuse, le côté adjacent et le côté opposé pour un angle aigu ; écrire le cosinus, le sinus et la tangente comme des quotients de longueurs ; choisir le bon quotient et calculer une longueur.',
    exclude: ['Le calcul d’un angle (leçon suivante)', 'Les relations entre cosinus, sinus et tangente (lycée)'],
    modules: {
      warm: {
        desc: 'Six questions éclair : l’hypoténuse, un quotient égal, un produit en croix.',
      },
      cotes: {
        slug: 'l-atelier-des-cales',
        title: 'L’atelier des cales',
        desc: 'Une cale de bois et ses bandes de couleur : donner son nom à chaque côté du triangle, pour l’angle regardé.',
        action: 'Je nomme les côtés',
        minutes: 8,
      },
      rapports: {
        slug: 'la-palissade',
        title: 'La palissade',
        desc: 'Des étais sous la même planche : les quotients de leurs côtés sont les mêmes. Ils ont un nom.',
        action: 'J’écris les quotients',
        minutes: 12,
      },
      choisir: {
        slug: 'l-escalier-du-chalet',
        title: 'L’escalier du chalet',
        desc: 'Un angle, une longueur connue, une longueur cherchée : la bâche couvre le côté de trop, le quotient s’allume.',
        action: 'Je choisis le quotient',
        minutes: 10,
      },
      longueur: {
        slug: 'la-passerelle',
        title: 'La passerelle',
        desc: 'Composer le calcul sur le téléphone, scier la planche à la bonne longueur, puis courir sur la passerelle.',
        action: 'Je calcule la longueur',
        minutes: 12,
      },
      fiche: {
        desc: 'Les trois côtés, les trois quotients, le choix, le calcul : un exemple pas à pas, les pièges, les mots.',
      },
      problem: {
        desc: 'La cale de Rayan, comme au brevet : nommer, choisir le quotient, calculer la planche.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'cotes',
          levels: [[1, 'nom']],
          names: ['Course : le nom d’un côté'],
          edge: 'Nommer',
        },
        {
          key: 'rapports',
          levels: [
            [1.1, 'quotient'],
            [1.15, 'quotient', 'valeur'],
          ],
          names: ['Course : les trois quotients', 'Course : un quotient en nombres'],
          edge: 'Écrire',
        },
        {
          key: 'choisir',
          levels: [[1.1, 'ligne']],
          names: ['Course : le bon quotient'],
          edge: 'Choisir',
        },
        {
          key: 'longueur',
          levels: [
            [1.1, 'operation'],
            [1.15, 'operation', 'calcul'],
          ],
          names: ['Course : multiplier ou diviser', 'Course : une longueur'],
          edge: 'Calculer',
        },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['nom', { key: 'cotes' }],
            ['quotient', { key: 'rapports' }],
            ['ligne', { key: 'choisir' }],
            ['operation', { key: 'longueur' }],
          ],
          [
            1.3,
            ['valeur', { key: 'rapports' }],
            ['ligne', { key: 'choisir' }],
            ['operation', { key: 'longueur' }],
            ['calcul', { key: 'longueur' }],
          ],
        ],
        names: ['Course : tout le parcours', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le parcours',
      },
      notes: {
        cotes:
          'Pour un angle aigu : l’hypoténuse est en face de l’angle droit, le côté adjacent touche l’angle, le côté opposé est en face.',
        rapports: 'Cosinus : adjacent sur hypoténuse. Sinus : opposé sur hypoténuse. Tangente : opposé sur adjacent.',
        choisir: 'Je nomme le côté connu et le côté cherché : ils désignent le quotient.',
        longueur: 'Longueur cherchée en haut du quotient : je multiplie. En bas : je divise.',
      },
    },
  },
};
