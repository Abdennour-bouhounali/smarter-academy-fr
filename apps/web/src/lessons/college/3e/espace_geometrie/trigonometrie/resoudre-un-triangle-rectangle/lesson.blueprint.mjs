/**
 * THE SPEC of lesson `resoudre-un-triangle-rectangle` — its rules written ONCE.
 * `npm run lesson:build -- resoudre-un-triangle-rectangle` compiles it into the knowledge sheets, the revision page,
 * the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack,
 * config, world/index.js, world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside
 * it: `world/yard.js`, `world/places.js` (the road: the same treetop park raises its great mast — the rope workshop,
 * the great mast, the two guy-wires), `world/waves.js` (the quick questions). Own numbers; no money.
 * The keys follow the STORY: 🗝 outil (P1), 🗝 resoudre (P2), 🗝 accoles (P3).
 */
export default {
  id: 'resoudre-un-triangle-rectangle',
  concept: {
    title: 'Deux données, tout le triangle',
    subtitle: 'Pythagore, cosinus, sinus, tangente : choisir puis calculer',
    text: 'Dans un triangle rectangle, deux données — dont au moins une longueur — suffisent pour trouver toutes les autres mesures. Deux longueurs donnent la troisième par le théorème de Pythagore ; une longueur et un angle, ou deux longueurs et un angle cherché, appellent le cosinus, le sinus ou la tangente ; les deux angles aigus font 90° à eux deux.',
  },
  recall: {
    title: 'Le théorème de Pythagore',
    subtitle: 'les trois longueurs d’un triangle rectangle',
    formula: 'AC^2 = AB^2 + BC^2',
    text: 'Dans un triangle rectangle, le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés. Il relie trois longueurs, sans aucun angle.',
    rule: {
      tag: 'À savoir',
      lines: [
        'Pour l’hypoténuse : on ajoute les deux carrés, puis on prend la racine carrée.',
        'Pour un côté de l’angle droit : on soustrait, puis on prend la racine carrée.',
      ],
    },
    example:
      'Dans le triangle $ABC$ rectangle en $B$, on a $AB = 6$ cm et $BC = 8$ cm. Alors $AC^2 = 36 + 64 = 100$, donc $AC = 10$ cm.',
    task: {
      ask: 'Dans le triangle $RST$ rectangle en $S$, on a $RT = 13$ cm et $RS = 5$ cm. Calcule $ST$.',
      solution: ['$ST^2 = RT^2 - RS^2 = 169 - 25 = 144$.', '$ST = \\sqrt{144} = 12$ cm.'],
    },
  },
  keys: [
    {
      id: 'outil',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Choisir l’outil', subtitle: 'Pythagore, cosinus, sinus ou tangente' },
      sheet: {
        title: 'Choisir entre le théorème de Pythagore, le cosinus, le sinus et la tangente',
        summary:
          'Avant de calculer, on fait la liste de ce que l’on connaît et de ce que l’on cherche. Deux longueurs connues et la troisième cherchée : le théorème de Pythagore, sans aucun angle. Un angle aigu et une longueur connus, une autre longueur cherchée : le cosinus, le sinus ou la tangente. Deux longueurs connues et un angle cherché : là encore l’un des trois quotients. Dans les deux derniers cas, le quotient à choisir est celui qui contient les deux côtés en jeu.',
        rule: '\\text{trois longueurs} \\to {{\\text{Pythagore}}} \\qquad \\text{un angle en jeu} \\to {{\\cos, \\sin, \\tan}}',
        hook: 'Un angle en jeu ? Sinon, Pythagore',
        example:
          'AB \\text{ et } AC \\text{ connus, } BC \\text{ cherché} \\quad\\longrightarrow\\quad \\text{Pythagore}',
        trap: 'Chercher un angle avec le théorème de Pythagore : il ne relie que des longueurs',
        exam: 'J’écris ce que je connais et ce que je cherche avant de nommer le théorème ou le quotient utilisé',
        chip: '\\text{pas d’angle} \\to {{\\text{Pythagore}}}',
      },
      mistake: {
        title: 'Un outil qui manque de données',
        subtitle: '$ABC$ rectangle en $B$, $AB = 6$ m et $AC = 10$ m ; on cherche $BC$',
        wrongText:
          'J’utilise le sinus : $\\sin \\widehat{BAC} = \\dfrac{BC}{AC}$, donc $BC = 10 \\times \\sin \\widehat{BAC}$.',
        why: 'L’angle $\\widehat{BAC}$ n’est pas connu : ce calcul ne peut pas être fait tel quel.',
        rightText: 'Deux longueurs connues, la troisième cherchée : $BC^2 = 10^2 - 6^2 = 64$, donc $BC = 8$ m.',
      },
      example: {
        title: 'Une corde tendue',
        subtitle: 'une corde de $10$ m, un ancrage à $6$ m du pied',
        formula: 'BC^2 = 10^2 - 6^2 = 64 \\qquad BC = 8 \\text{ m}',
        text: 'On connaît deux longueurs et l’on cherche la troisième : aucun angle n’est en jeu, c’est le théorème de Pythagore. Si l’on cherchait l’angle que la corde fait avec le sol, ce serait le cosinus : $\\cos \\widehat{BAC} = \\dfrac{6}{10}$.',
      },
      quiz: [
        {
          q: 'On connaît deux longueurs d’un triangle rectangle et l’on cherche la troisième. On utilise…',
          options: ['le théorème de Pythagore', 'le cosinus', 'la tangente'],
          why: 'Trois longueurs, aucun angle : le théorème de Pythagore.',
        },
        {
          q: 'On connaît un angle aigu et l’hypoténuse ; on cherche le côté adjacent à cet angle. On utilise…',
          options: ['le cosinus', 'le théorème de Pythagore', 'le sinus'],
          why: 'Adjacent et hypoténuse, avec un angle : le cosinus.',
        },
      ],
    },
    {
      id: 'resoudre',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Résoudre le triangle', subtitle: 'trois longueurs, deux angles aigus' },
      sheet: {
        title: 'Calculer toutes les longueurs et tous les angles d’un triangle rectangle',
        summary:
          'Résoudre un triangle rectangle, c’est trouver ses trois longueurs et ses deux angles aigus à partir de deux données, dont au moins une longueur. On calcule une mesure à la fois, et chaque mesure trouvée peut servir pour la suivante. Le deuxième angle aigu s’obtient sans calculatrice : les deux angles aigus font $90^\\circ$ à eux deux. Pour limiter les erreurs d’arrondi, on repart des données de l’énoncé chaque fois que c’est possible.',
        rule: '\\widehat{BAC} + \\widehat{ACB} = {{90^\\circ}}',
        hook: 'Une mesure à la fois, et l’autre angle par 90° −',
        example:
          '\\widehat{BAC} = 50^\\circ \\quad\\longrightarrow\\quad \\widehat{ACB} = 90^\\circ - 50^\\circ = 40^\\circ',
        trap: 'Repartir d’une valeur déjà arrondie quand une donnée exacte de l’énoncé suffit',
        exam: 'Je présente les résultats un par un, chacun avec son calcul, son unité et le signe ≈ s’il est arrondi',
        chip: '90^\\circ - {{50^\\circ}} = 40^\\circ',
      },
      mistake: {
        title: 'Un arrondi en entraîne un autre',
        subtitle: '$AC = 20$ m et $\\widehat{BAC} = 50^\\circ$ ; on a trouvé $BC \\approx 15{,}3$ m, on cherche $AB$',
        wrongText: 'Avec Pythagore et la valeur arrondie : $AB^2 = 20^2 - 15{,}3^2$, donc $AB \\approx 12{,}88$ m.',
        why: 'Ce calcul part d’une valeur arrondie : l’erreur d’arrondi se retrouve dans le résultat.',
        rightText:
          'Avec les données de l’énoncé : $AB = 20 \\times \\cos 50^\\circ \\approx 12{,}86$ m, soit $12{,}9$ m au dixième.',
      },
      example: {
        title: 'Un mât et son hauban',
        subtitle: 'un hauban de $20$ m, à $50^\\circ$ du sol',
        formula:
          'BC = 20 \\times \\sin 50^\\circ \\approx 15{,}3 \\quad AB = 20 \\times \\cos 50^\\circ \\approx 12{,}9 \\quad \\widehat{ACB} = 40^\\circ',
        text: 'La hauteur du mât est le côté opposé à l’angle connu : le sinus. La distance au sol est le côté adjacent : le cosinus. Le dernier angle complète à $90^\\circ$. Le triangle est résolu.',
      },
      quiz: [
        {
          q: 'Dans un triangle rectangle, un angle aigu mesure $28^\\circ$. L’autre angle aigu mesure…',
          options: ['$62^\\circ$', '$152^\\circ$', '$28^\\circ$'],
          why: '$90 - 28 = 62$.',
        },
        {
          q: 'Pour résoudre un triangle rectangle, il faut connaître deux données, dont au moins…',
          options: ['une longueur', 'deux angles aigus', 'l’hypoténuse'],
          why: 'Sans aucune longueur, on ne connaît que la forme du triangle, pas sa taille.',
        },
      ],
    },
    {
      id: 'accoles',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Deux triangles accolés', subtitle: 'le côté commun fait le lien' },
      sheet: {
        title: 'Résoudre un problème avec deux triangles rectangles accolés',
        summary:
          'Quand deux triangles rectangles ont un côté commun, on cherche d’abord ce côté dans le triangle où l’on connaît deux données. Ce côté devient alors une donnée de l’autre triangle, où l’on peut calculer ce qui est demandé. C’est ainsi que l’on trouve une hauteur inaccessible : on la calcule dans un premier triangle, puis on s’en sert dans le second. À chaque étape, on écrit dans quel triangle on travaille.',
        rule: '\\text{triangle à deux données} \\to {{\\text{côté commun}}} \\to \\text{autre triangle}',
        hook: 'Le côté commun passe d’un triangle à l’autre',
        example: 'BC \\text{ trouvé dans } ABC \\quad\\longrightarrow\\quad BC \\text{ connu dans } BCD',
        trap: 'Utiliser dans un triangle un angle ou un côté qui appartient à l’autre',
        exam: 'J’écris « dans le triangle … rectangle en … » avant chaque calcul',
        chip: 'ABC \\to {{BC}} \\to BCD',
      },
      mistake: {
        title: 'Un angle de l’autre triangle',
        subtitle:
          'mât $[BC]$ ; $AB = 6$ m, $\\widehat{BAC} = 52^\\circ$ ; de l’autre côté, $\\widehat{BDC} = 35^\\circ$ ; on cherche $CD$',
        wrongText: 'Dans $ABC$ : $\\cos 35^\\circ = \\dfrac{6}{CD}$, donc $CD = 6 \\div \\cos 35^\\circ$.',
        why: 'L’angle de $35^\\circ$ et le côté $[CD]$ appartiennent au triangle $BCD$, la longueur de $6$ m au triangle $ABC$ : ils ne sont pas dans le même triangle.',
        rightText:
          'Dans $ABC$ : $BC = 6 \\times \\tan 52^\\circ \\approx 7{,}7$ m. Puis dans $BCD$ : $CD = BC \\div \\sin 35^\\circ \\approx 13{,}4$ m.',
      },
      example: {
        title: 'Un mât et deux haubans',
        subtitle: 'un mât tenu par deux haubans, de part et d’autre',
        formula: 'BC = 6 \\times \\tan 52^\\circ \\approx 7{,}7 \\qquad CD = BC \\div \\sin 35^\\circ \\approx 13{,}4',
        text: 'Le mât $[BC]$ est le côté commun des triangles $ABC$ et $BCD$. Dans $ABC$, on connaît deux données : on y calcule la hauteur du mât. Cette hauteur est ensuite une donnée du triangle $BCD$, où l’on calcule le second hauban.',
      },
      quiz: [
        {
          q: 'Deux triangles rectangles ont un côté commun. On calcule d’abord ce côté…',
          options: [
            'dans le triangle où deux données sont connues',
            'dans le plus grand des deux triangles',
            'dans le triangle où une seule donnée est connue',
          ],
          why: 'Deux données suffisent pour calculer dans un triangle rectangle ; une seule ne suffit pas.',
        },
        {
          q: 'Le côté commun, une fois calculé, sert…',
          options: [
            'de donnée dans l’autre triangle',
            'seulement à vérifier le premier calcul',
            'à remplacer l’angle droit',
          ],
          why: 'Il appartient aux deux triangles : connu dans l’un, il est connu dans l’autre.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'lister, choisir, calculer, passer d’un triangle à l’autre',
    text: 'Je liste ce que je connais et ce que je cherche. Trois longueurs en jeu : Pythagore. Un angle en jeu : cosinus, sinus ou tangente. L’autre angle aigu : 90° moins le premier. Avec deux triangles accolés, je commence par le triangle où je connais deux données, et le côté commun fait le lien.',
    note: 'Une vérification rapide : l’hypoténuse est le plus long côté, et le plus grand angle aigu fait face au plus long côté de l’angle droit.',
  },
  revision: {
    examples: [
      {
        tag: 'Choisir l’outil',
        lines: [
          'Triangle $ABC$ rectangle en $B$ : $AB = 6$ m et $AC = 10$ m.',
          'On cherche $BC$ : trois longueurs en jeu, aucun angle.',
          'Pythagore : $BC^2 = 100 - 36 = 64$, donc $BC = 8$ m.',
        ],
      },
      {
        tag: 'Résoudre',
        lines: [
          'Triangle $ABC$ rectangle en $B$ : $AC = 20$ m et $\\widehat{BAC} = 50^\\circ$.',
          '$BC = 20 \\times \\sin 50^\\circ \\approx 15{,}3$ m et $AB = 20 \\times \\cos 50^\\circ \\approx 12{,}9$ m.',
          '$\\widehat{ACB} = 90^\\circ - 50^\\circ = 40^\\circ$.',
        ],
      },
      {
        tag: 'À partir de deux longueurs',
        lines: [
          'Triangle $ABC$ rectangle en $B$ : $AB = 9$ m et $BC = 12$ m.',
          '$AC^2 = 81 + 144 = 225$, donc $AC = 15$ m.',
          '$\\tan \\widehat{BAC} = \\dfrac{12}{9}$, donc $\\widehat{BAC} \\approx 53^\\circ$ et $\\widehat{ACB} \\approx 37^\\circ$.',
        ],
      },
      {
        tag: 'Deux triangles accolés',
        lines: [
          'Un mât $[BC]$ ; $AB = 6$ m, $\\widehat{BAC} = 52^\\circ$ ; de l’autre côté $\\widehat{BDC} = 35^\\circ$.',
          'Dans $ABC$ : $BC = 6 \\times \\tan 52^\\circ \\approx 7{,}7$ m.',
          'Dans $BCD$ : $CD = BC \\div \\sin 35^\\circ \\approx 13{,}4$ m.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Le bon outil',
        level: 1,
        ask: 'Le triangle $EFG$ est rectangle en $F$. On connaît $EF$ et $FG$, et l’on cherche $EG$. Quel outil utilise-t-on ?',
        solution: ['Trois longueurs sont en jeu, et aucun angle.', 'On utilise le théorème de Pythagore.'],
      },
      {
        title: 'L’autre angle',
        level: 1,
        ask: 'Dans un triangle rectangle, un angle aigu mesure $34^\\circ$. Combien mesure l’autre angle aigu ?',
        solution: ['Les deux angles aigus font $90^\\circ$ à eux deux.', '$90^\\circ - 34^\\circ = 56^\\circ$.'],
      },
      {
        title: 'Une longueur',
        level: 2,
        ask: 'Dans le triangle $KLM$ rectangle en $L$, on a $KM = 12$ cm et $\\widehat{LKM} = 35^\\circ$. Calcule $LM$, au dixième près.',
        solution: [
          '$[LM]$ est le côté opposé, $[KM]$ l’hypoténuse : le sinus.',
          '$LM = 12 \\times \\sin 35^\\circ \\approx 6{,}9$ cm.',
        ],
      },
      {
        title: 'Tout le triangle',
        level: 3,
        ask: 'Dans le triangle $RST$ rectangle en $S$, on a $RS = 5$ cm et $ST = 12$ cm. Calcule $RT$, puis les deux angles aigus au degré près.',
        solution: [
          '$RT^2 = 25 + 144 = 169$, donc $RT = 13$ cm.',
          '$\\tan \\widehat{SRT} = \\dfrac{12}{5}$, donc $\\widehat{SRT} \\approx 67^\\circ$ ; et $\\widehat{STR} \\approx 90^\\circ - 67^\\circ = 23^\\circ$.',
        ],
      },
      {
        title: 'Le phare',
        level: 4,
        ask: 'Du haut d’un phare de $30$ m, on voit un bateau sous un angle de $20^\\circ$ avec l’horizontale. À quelle distance du pied du phare se trouve le bateau, au mètre près ?',
        solution: [
          'L’angle au bateau mesure aussi $20^\\circ$ ; le phare est le côté opposé, la distance le côté adjacent.',
          'Distance $= 30 \\div \\tan 20^\\circ \\approx 82$ m.',
        ],
      },
      {
        title: 'L’antenne',
        level: 5,
        ask: 'À $40$ m du pied d’un immeuble, on voit son toit sous un angle de $35^\\circ$ et le sommet de l’antenne posée dessus sous un angle de $42^\\circ$. Quelle est la hauteur de l’antenne, au dixième près ?',
        solution: [
          'Toit : $40 \\times \\tan 35^\\circ \\approx 28{,}0$ m. Sommet de l’antenne : $40 \\times \\tan 42^\\circ \\approx 36{,}0$ m.',
          'Antenne : $40 \\times \\tan 42^\\circ - 40 \\times \\tan 35^\\circ \\approx 8{,}0$ m.',
        ],
      },
    ],
    brevet:
      'on cite le triangle rectangle avant chaque calcul, on nomme le théorème de Pythagore ou le quotient utilisé, on écrit l’égalité avec les lettres puis avec les nombres, et l’on donne chaque résultat arrondi comme demandé, avec son unité.',
    next: 'Pour revoir tout le chapitre : le « Résumé du chapitre », sur l’écran du chapitre.',
  },
  flat: {
    // its own flat world « Le chantier du préau » on kit2d since 2026-12-12 (world/story.js — M. Garnier's jigs on a
    // frame, the cutting bench and its build sheet, the préau's truss and the school's clock). He WALKS.
    world: 'preau-site',
    worldName: 'Le chantier du préau',
    emoji: '🏗️',
    minutes: 45,
    description:
      'Choisir entre le théorème de Pythagore, le cosinus, le sinus et la tangente ; calculer toutes les longueurs et tous les angles d’un triangle rectangle à partir de deux données ; résoudre un problème avec deux triangles rectangles accolés.',
    exclude: [
      'Les triangles quelconques et la loi des sinus (lycée)',
      'Les démonstrations du théorème de Pythagore (4e)',
    ],
    modules: {
      warm: {
        desc: 'Six questions éclair : le théorème de Pythagore, choisir le quotient, trouver un angle.',
      },
      outil: {
        slug: 'l-atelier-des-cordes',
        title: 'L’atelier des gabarits',
        desc: 'Des gabarits posés sur un cadre en bois : lequel se verrouille, Pythagore, cosinus, sinus ou tangente ?',
        action: 'Je choisis l’outil',
        minutes: 10,
      },
      resoudre: {
        slug: 'le-grand-mat',
        title: 'L’établi de découpe',
        desc: 'Une fiche de coupe à deux données : toutes les pièces se coupent, une mesure à la fois.',
        action: 'Je résous le triangle',
        minutes: 12,
      },
      accoles: {
        slug: 'les-deux-haubans',
        title: 'La ferme du préau',
        desc: 'Deux triangles accolés : le montant central passe de l’un à l’autre.',
        action: 'Je passe d’un triangle à l’autre',
        minutes: 10,
      },
      fiche: {
        desc: 'Choisir l’outil, résoudre, passer d’un triangle à l’autre : un exemple pas à pas, les pièges, les mots.',
      },
      problem: {
        desc: 'Le toit du préau, comme au brevet : le montant dans un triangle, puis le petit pan dans l’autre.',
      },
    },
    practice: {
      nodes: [
        {
          key: 'outil',
          levels: [
            [1, 'choix'],
            [1.1, 'choix', 'pythagore'],
          ],
          names: ['Course : le bon outil', 'Course : avec Pythagore'],
          edge: 'Choisir',
        },
        {
          key: 'resoudre',
          levels: [
            [1.1, 'complement'],
            [1.15, 'complement', 'mesure'],
          ],
          names: ['Course : l’autre angle', 'Course : une mesure'],
          edge: 'Résoudre',
        },
        {
          key: 'accoles',
          levels: [[1.15, 'commun']],
          names: ['Course : le côté commun'],
          edge: 'Relier',
        },
      ],
      summary: {
        levels: [
          [1.15, ['choix', { key: 'outil' }], ['complement', { key: 'resoudre' }], ['commun', { key: 'accoles' }]],
          [1.3, ['pythagore', { key: 'outil' }], ['mesure', { key: 'resoudre' }], ['commun', { key: 'accoles' }]],
        ],
        names: ['Course : tout le préau', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le faîte',
      },
      notes: {
        outil: 'Trois longueurs en jeu : Pythagore. Un angle en jeu : cosinus, sinus ou tangente.',
        resoudre: 'Une mesure à la fois ; l’autre angle aigu vaut 90° moins le premier.',
        accoles: 'Je commence par le triangle où je connais deux données : le côté commun fait le lien.',
      },
    },
  },
};
