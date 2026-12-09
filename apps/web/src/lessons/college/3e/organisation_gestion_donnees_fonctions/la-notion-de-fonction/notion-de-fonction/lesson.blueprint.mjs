/**
 * THE BLUEPRINT of lesson `notion-de-fonction` (3e, unit « La notion de fonction », lesson 1 of 4) — compiled by
 * `npm run lesson:build -- notion-de-fonction` (knowledge sheets, revision page, bank, glue). Written by hand beside it:
 * `world/yard.js` (the game, in « La galerie des nombres »), `world/places.js` (the road of « Le monde réglable », the world
 * « Jouer » opens since 2026-12-03) and `world/waves.js`. Own contexts, own numbers, own wording.
 * Keys in the order of the game: P2 `image` (the kiosk's tickets), P1 `notation` (its screen), P3 `mots` (the price known).
 */
export default {
  id: 'notion-de-fonction',
  concept: {
    title: 'Une machine à nombres',
    subtitle: 'un nombre entre, un seul nombre sort',
    text: 'Une fonction associe à chaque nombre un seul nombre. On calcule ce nombre avec une expression ou un programme de calcul ; les mots image et antécédent disent ce qui sort et ce qui entre.',
  },
  recall: {
    title: 'Calculer la valeur d’une expression',
    subtitle: 'remplacer la lettre, une notion de 5e',
    formula: '3 \\times 5 + 1 = 16',
    text: 'Pour calculer une expression pour une valeur de $x$, on remplace $x$ par cette valeur, puis on calcule en commençant par les multiplications.',
    rule: {
      tag: 'Ce que tu sais déjà',
      lines: ['$3x$ veut dire $3 \\times x$.', 'Pour $x = 5$ : $3x + 1 = 3 \\times 5 + 1 = 16$.'],
    },
    example: 'Pour $x = 4$ : $2x - 3 = 2 \\times 4 - 3 = 5$.',
    task: { ask: 'Calcule $5x + 2$ pour $x = 3$.', solution: ['$5 \\times 3 + 2 = 15 + 2 = 17$.'] },
  },
  keys: [
    {
      id: 'image',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Pour calculer',
      card: { title: 'Calculer une image', subtitle: 'le nombre à la place de $x$' },
      sheet: {
        title: 'Calculer l’image d’un nombre',
        summary:
          'Pour calculer l’image d’un nombre par une fonction donnée par son expression, on remplace $x$ par ce nombre, puis on calcule en respectant les priorités. Avec un programme de calcul, on fait ses étapes dans l’ordre.',
        rule: 'g(x) = 4x + 3 \\quad \\Rightarrow \\quad g(5) = 4 \\times {{5}} + 3 = {{23}}',
        hook: 'Je remplace $x$ par le nombre, puis je calcule',
        example: 'h(x) = 6x + 2 \\text{ donc } h(4) = 6 \\times 4 + 2 = 26',
        trap: '$4x$ veut dire $4 \\times x$ : pour $x = 5$, on ne colle pas le $4$ devant le $5$',
        exam: 'J’écris l’égalité complète, du nom de la fonction jusqu’au résultat',
        chip: 'g(5) = {{23}}',
      },
      mistake: {
        title: 'Le 4 collé au nombre',
        subtitle: '$g(x) = 4x + 3$ pour $x = 5$',
        wrongText: 'Pour calculer $g(5)$ avec $g(x) = 4x + 3$, on écrit $45 + 3$, soit $48$.',
        why: '$4x$ est un produit : $4 \\times x$. Remplacer $x$ par $5$ donne $4 \\times 5$, soit $20$.',
        rightText: '$g(5) = 4 \\times 5 + 3 = 23$.',
      },
      example: {
        title: 'Un programme de calcul',
        subtitle: 'on choisit $7$',
        formula: '7 \\times 2 - 5 = 9',
        text: 'Choisir un nombre, le multiplier par $2$, puis soustraire $5$. Avec $7$ : $7 \\times 2 = 14$, puis $14 - 5 = 9$. L’image de $7$ par ce programme est $9$.',
      },
      quiz: [
        {
          q: 'Si $f(x) = 3x - 1$, alors $f(4)$ vaut :',
          options: ['$11$', '$33$', '$9$'],
          why: '$f(4) = 3 \\times 4 - 1 = 12 - 1 = 11$.',
        },
        {
          q: 'Choisir un nombre, ajouter $3$, puis multiplier par $2$. Avec $5$, on obtient :',
          options: ['$16$', '$13$', '$11$'],
          why: 'On ajoute d’abord : $5 + 3 = 8$, puis $8 \\times 2 = 16$.',
        },
      ],
    },
    {
      id: 'notation',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'Pour écrire',
      card: { title: '$f(x)$ et $x \\mapsto f(x)$', subtitle: 'un nombre entre, un seul sort' },
      sheet: {
        title: 'Écrire avec la notation des fonctions',
        summary:
          'Une fonction associe à chaque nombre $x$ un seul nombre, noté $f(x)$. On écrit $f : x \\mapsto 4x + 3$ et on lit « $f$ associe à $x$ le nombre $4x + 3$ ». L’égalité $f(3) = 15$ dit que $f$ associe $15$ au nombre $3$.',
        rule: 'g : x \\mapsto {{4x + 3}} \\quad \\text{et} \\quad g({{3}}) = {{15}}',
        hook: 'Entre les parenthèses, ce qui entre ; après le signe égal, ce qui sort',
        example: 'h : x \\mapsto 6x + 2 \\text{ et } h(3) = 20',
        trap: 'Lire $g(3)$ comme « $g$ fois $3$ » : c’est le nombre que $g$ associe à $3$',
        exam: 'J’écris $g(3) = 15$ avec le nombre qui entre entre parenthèses',
        chip: 'g({{3}}) = {{15}}',
      },
      mistake: {
        title: 'Les deux nombres échangés',
        subtitle: 'la borne reçoit $3$, affiche $15$',
        wrongText:
          'La borne reçoit $3$ et affiche $15$ ; on met $15$ entre les parenthèses et $3$ après le signe égal.',
        why: 'Entre les parenthèses, on écrit le nombre qui entre dans la fonction ; après le signe égal, celui qui en sort.',
        rightText: 'On écrit $g(3) = 15$.',
      },
      example: {
        title: 'Le bowling',
        subtitle: '$6$ € la partie, $2$ € de chaussures',
        formula: 'h : x \\mapsto 6x + 2',
        text: 'Pour $x$ parties, on paie $6x + 2$ euros. Pour $3$ parties : $h(3) = 6 \\times 3 + 2 = 20$. À chaque nombre de parties, un seul prix.',
      },
      quiz: [
        {
          q: 'La fonction $f$ associe $8$ au nombre $2$. On écrit :',
          options: ['$f(2) = 8$', '$f(8) = 2$', '$f = 8$'],
          why: 'Entre les parenthèses, le nombre qui entre : $2$.',
        },
        {
          q: 'Le programme « multiplier par $5$, puis soustraire $1$ » s’écrit :',
          options: ['$x \\mapsto 5x - 1$', '$x \\mapsto 5(x - 1)$', '$x \\mapsto x - 51$'],
          why: 'On multiplie d’abord $x$ par $5$, puis on soustrait $1$.',
        },
      ],
    },
    {
      id: 'mots',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Pour dire',
      card: { title: 'Image et antécédent', subtitle: 'ce qui sort, ce qui entre' },
      sheet: {
        title: 'Dire une égalité avec image et antécédent',
        summary:
          'Quand $g(7) = 31$, on dit que $31$ est l’image de $7$ par $g$, et que $7$ est un antécédent de $31$ par $g$. L’image est ce qui sort de la fonction ; l’antécédent, ce qui y entre.',
        rule: 'g(\\underbrace{ {{7}} }_{\\text{antécédent}}) = \\underbrace{ {{31}} }_{\\text{image}}',
        hook: 'L’image sort de la fonction ; l’antécédent y entre',
        example: 'h(6) = 38 \\text{ : } 38 \\text{ est l’image de } 6',
        trap: 'Échanger les deux mots : $7$ n’est pas l’image de $31$',
        exam: 'Je fais une phrase complète, avec le nom de la fonction : « $31$ est l’image de $7$ par $g$ »',
        chip: '7 \\mapsto {{31}}',
      },
      mistake: {
        title: 'Les deux mots échangés',
        subtitle: '$g(7) = 31$',
        wrongText: 'Avec $g(7) = 31$, on dit que $7$ est l’image de $31$.',
        why: 'L’image est le nombre que la fonction donne : ce qui sort. Ce qui sort de $g$ ici, c’est $31$.',
        rightText: '$31$ est l’image de $7$ par $g$ ; $7$ est un antécédent de $31$ par $g$.',
      },
      example: {
        title: 'Le bowling, à l’envers',
        subtitle: '$38$ € dépensés',
        formula: 'h(6) = 38',
        text: 'Léa a payé $38$ € au bowling pour $6$ parties : $h(6) = 38$. Donc $38$ est l’image de $6$ par $h$, et $6$ est un antécédent de $38$ par $h$.',
      },
      quiz: [
        {
          q: 'On sait que $f(4) = 10$. Alors :',
          options: ['$10$ est l’image de $4$', '$4$ est l’image de $10$', '$10$ est un antécédent de $4$'],
          why: 'Ce que la fonction donne, ici $10$, est l’image.',
        },
        {
          q: 'Si $g(x) = 2x + 1$, un antécédent de $9$ par $g$ est :',
          options: ['$4$', '$19$', '$9$'],
          why: '$g(4) = 2 \\times 4 + 1 = 9$ : $4$ entre, $9$ sort.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'entrer, calculer, dire',
    text: 'Une fonction associe à chaque nombre $x$ un seul nombre $f(x)$. Pour l’image d’un nombre, je le mets à la place de $x$ et je calcule. Si $f(a) = b$, alors $b$ est l’image de $a$ et $a$ est un antécédent de $b$.',
    note: '$f : x \\mapsto 4x + 3$ se lit « $f$ associe à $x$ le nombre $4x + 3$ ».',
  },
  revision: {
    examples: [
      {
        tag: 'Une image par le calcul',
        lines: ['$f(x) = 5x - 2$', '$f(3) = 5 \\times 3 - 2 = 13$', 'L’image de $3$ par $f$ est $13$.'],
      },
      {
        tag: 'Un programme de calcul',
        lines: [
          'Choisir un nombre ; ajouter $4$ ; multiplier par $3$.',
          'Avec $2$ : $2 + 4 = 6$, puis $6 \\times 3 = 18$.',
          'Ce programme est la fonction $p : x \\mapsto 3(x + 4)$, et $p(2) = 18$.',
        ],
      },
      {
        tag: 'Une situation',
        lines: [
          'Un club de tennis de table demande $15$ € d’inscription, puis $2$ € par séance.',
          'Le prix pour $x$ séances : $t(x) = 2x + 15$.',
          '$t(10) = 2 \\times 10 + 15 = 35$ : $35$ est l’image de $10$ par $t$, et $10$ est un antécédent de $35$.',
        ],
      },
    ],
    traps: [
      {
        tag: 'L’ordre du programme',
        lines: [
          '« Ajouter $4$, puis multiplier par $3$ » : l’addition se fait d’abord.',
          'Avec $2$, on calcule $(2 + 4) \\times 3$, et non $2 + 4 \\times 3$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Une image',
        level: 1,
        ask: 'Soit $f(x) = 7x + 1$. Calcule $f(2)$.',
        solution: ['$f(2) = 7 \\times 2 + 1 = 15$'],
      },
      {
        title: 'La notation',
        level: 2,
        ask: 'La fonction $k$ associe $30$ au nombre $6$. Écris-le avec la notation des fonctions, puis avec le mot image.',
        solution: ['$k(6) = 30$', '$30$ est l’image de $6$ par $k$.'],
      },
      {
        title: 'Avec un nombre négatif',
        level: 2,
        ask: 'Soit $g(x) = 3x + 10$. Calcule $g(-4)$.',
        solution: ['$g(-4) = 3 \\times (-4) + 10 = -12 + 10 = -2$'],
      },
      {
        title: 'Un programme de calcul',
        level: 3,
        ask: 'Programme : choisir un nombre, soustraire $2$, puis multiplier par $5$. Calcule le résultat avec $9$, puis écris la fonction de ce programme.',
        solution: ['$9 - 2 = 7$, puis $7 \\times 5 = 35$.', 'La fonction : $x \\mapsto 5(x - 2)$.'],
      },
      {
        title: 'Image et antécédent',
        level: 4,
        ask: 'On sait que $h(8) = 3$. Complète : « $3$ est … de $8$ par $h$ » et « $8$ est … de $3$ par $h$ ».',
        solution: ['$3$ est l’image de $8$ par $h$.', '$8$ est un antécédent de $3$ par $h$.'],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: 'Une salle d’escalade fait payer $12$ € l’abonnement du mois, puis $4$ € par séance. On note $e(x)$ le prix du mois pour $x$ séances. Écris $e(x)$, calcule $e(5)$, puis dis ce que sont $5$ et $e(5)$ l’un pour l’autre.',
        solution: [
          '$e(x) = 4x + 12$',
          '$e(5) = 4 \\times 5 + 12 = 32$ : $5$ séances coûtent $32$ €.',
          '$32$ est l’image de $5$ par $e$ ; $5$ est un antécédent de $32$ par $e$.',
        ],
      },
    ],
    brevet:
      'on te donne une fonction comme $f(x) = 3x - 5$ ou un programme de calcul : calcule l’image demandée en écrivant l’égalité complète, et emploie les mots image et antécédent dans une phrase qui nomme la fonction.',
    next: 'La leçon suivante : lire une fonction dans un tableau ou sur une courbe.',
  },
  flat: {
    // « Le food-truck de Léa » on kit2d since 2026-12-09 (its story: world/story.js — the counter, the order screen, the
    // lost ticket); « Le monde réglable » stays at `?monde=reglable` (world/places.js), the gallery at `?monde=galerie`.
    world: 'food-truck',
    keep: { reglable: 'tunable-world', galerie: 'number-gallery' },
    worldName: 'Le food-truck de Léa',
    emoji: '🛒',
    minutes: 55,
    description:
      'Utiliser les notations f(x) et x ↦ f(x) ; calculer l’image d’un nombre à partir d’une expression ou d’un programme de calcul ; traduire une égalité comme g(3) = 15 avec les mots image et antécédent.',
    exclude: [
      'Lire une image ou des antécédents dans un tableau ou sur une courbe (leçon suivante)',
      'Chercher un antécédent en résolvant une équation',
    ],
    modules: {
      warm: { desc: 'Quatre questions éclair : les priorités, une expression, un programme de calcul.' },
      image: {
        slug: 'la-borne',
        title: 'Le comptoir',
        desc: 'La caisse a perdu son programme : le refaire avec le tableau, servir les clients, annoncer les prix.',
        action: 'Je calcule une image',
      },
      notation: {
        slug: 'l-ecran',
        title: 'L’écran des commandes',
        desc: 'Les deux nombres d’un ticket posés dans $g(\\ldots) = \\ldots$ et $g : \\ldots \\longmapsto \\ldots$.',
        action: 'J’écris $g(x)$',
      },
      mots: {
        slug: 'le-prix-connu',
        title: 'Le ticket perdu',
        desc: 'Un ticket perdu rendu à son client, puis les mots image et antécédent posés sur l’égalité.',
        action: 'Je retrouve un antécédent',
      },
      fiche: { desc: 'Les trois méthodes, les pièges, les mots.' },
      problem: { desc: 'La commande de l’équipe de foot, comme au brevet : une image, un mot, une décision.' },
    },
    practice: {
      nodes: [
        {
          key: 'image',
          levels: [
            [1, 'image'],
            [1.15, 'image', 'programme'],
          ],
          names: ['Course : les images', 'Course : les programmes de calcul'],
          edge: 'Calculer',
        },
        { key: 'notation', levels: [[1.1, 'notation']], names: ['Course : la notation f(x)'], edge: 'Écrire' },
        { key: 'mots', levels: [[1.15, 'mots']], names: ['Course : image ou antécédent'], edge: 'Dire' },
      ],
      summary: {
        levels: [
          [1.15, ['programme', { key: 'image' }], ['notation', { key: 'notation' }], ['mots', { key: 'mots' }]],
          [1.3, ['image', { key: 'image' }], ['notation', { key: 'notation' }], ['mots', { key: 'mots' }]],
        ],
        names: ['Course : toute la galerie', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La sortie',
      },
      notes: {
        image: 'Pour l’image d’un nombre, on le met à la place de $x$, puis on calcule.',
        notation: '$f(3) = 15$ : entre parenthèses ce qui entre, après le signe égal ce qui sort.',
        mots: 'Si $f(a) = b$ : $b$ est l’image de $a$, et $a$ est un antécédent de $b$.',
      },
    },
  },
};
