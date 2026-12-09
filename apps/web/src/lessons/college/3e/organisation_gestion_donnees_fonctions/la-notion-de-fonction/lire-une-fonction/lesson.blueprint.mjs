/**
 * THE BLUEPRINT of lesson `lire-une-fonction` (3e, unit « La notion de fonction », lesson 2 of 4) — compiled by
 * `npm run lesson:build -- lire-une-fonction` (knowledge sheets, revision page, bank, glue). Written by hand beside it:
 * `world/story.js` (the game « Le club fusée », the flat world `rocket-club` on kit2d, the world « Jouer » opens since
 * 2026-12-09), `world/places.js` (the road of « Le monde réglable », kept at `?monde=reglable`), `world/yard.js` (« La
 * galerie des nombres », kept at `?monde=galerie`) and `world/waves.js`. Own numbers, own wording.
 * Lesson 1 gave him f(x), x ↦ f(x), an image computed, the words « image » and « antécédent »: they are used, not taught.
 */
export default {
  id: 'lire-une-fonction',
  concept: {
    title: 'Une fonction, trois visages',
    subtitle: 'l’expression, le tableau, la courbe',
    text: 'Une fonction peut se donner par son expression, par un tableau de valeurs ou par sa courbe. Le tableau se calcule avec l’expression, la courbe passe par ses points ; on y lit des images, des antécédents, et ce qu’ils disent de la situation.',
  },
  recall: {
    title: 'Image et antécédent',
    subtitle: 'ce que la leçon 1 t’a donné',
    formula: 'g(2) = 11',
    text: 'Une fonction associe à chaque nombre $x$ un seul nombre, son image, notée $g(x)$.',
    rule: {
      tag: 'Ce que tu sais déjà',
      lines: ['Si $g(2) = 11$ : $11$ est l’image de $2$ par $g$.', 'Et $2$ est un antécédent de $11$ par $g$.'],
    },
    example: '$g : x \\mapsto 3x + 5$ donne $g(2) = 3 \\times 2 + 5 = 11$.',
    task: { ask: 'Avec $g(x) = 3x + 5$, calcule l’image de $4$.', solution: ['$g(4) = 3 \\times 4 + 5 = 17$.'] },
  },
  keys: [
    {
      id: 'tableau',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'Pour tracer',
      card: { title: 'Le tableau de valeurs', subtitle: 'de l’expression aux points' },
      sheet: {
        title: 'Construire un tableau de valeurs, puis placer les points',
        summary:
          'Pour chaque valeur de $x$ choisie, on calcule son image avec l’expression de la fonction et on l’écrit sous $x$. Chaque colonne donne un point de coordonnées $(x\\,;\\,f(x))$ : la courbe de la fonction passe par tous ces points.',
        rule: '\\text{le point d’abscisse } x \\text{ a pour ordonnée } {{f(x)}}',
        hook: 'Une colonne du tableau, un point du graphique',
        example: 'f(3) = 5 \\times 3 \\times (8 - 3) = 75',
        trap: 'Oublier la parenthèse : $5 \\times 3 \\times 8 - 3$ n’est pas $5 \\times 3 \\times (8 - 3)$',
        exam: 'Je montre un calcul d’image, je remplis le tableau, puis je place chaque point avec ses deux coordonnées',
        chip: 'f(3) = {{75}}',
      },
      mistake: {
        title: 'La parenthèse oubliée',
        subtitle: '$f(x) = 5x(8 - x)$ pour $x = 3$',
        wrongText: 'Pour $x = 3$, on calcule $5 \\times 3 \\times 8 - 3$ et on écrit $117$ dans le tableau.',
        why: 'Dans $5x(8 - x)$, la parenthèse se calcule d’abord : $8 - 3 = 5$. Et une batterie ne dépasse jamais $100\\,\\%$.',
        rightText: '$f(3) = 5 \\times 3 \\times 5 = 75$ : on place le point $(3\\,;\\,75)$.',
      },
      example: {
        title: 'La température d’une randonnée',
        subtitle: '$T(x) = x(10 - x)$',
        formula: 'T(2) = 2 \\times 8 = 16',
        text: '$T(0) = 0$, $T(2) = 16$, $T(5) = 25$ : on place les points $(0\\,;\\,0)$, $(2\\,;\\,16)$ et $(5\\,;\\,25)$.',
      },
      quiz: [
        {
          q: 'Pour $g(x) = 3x(4 - x)$, la case sous $x = 1$ du tableau contient :',
          options: ['$9$', '$11$', '$12$'],
          why: '$g(1) = 3 \\times 1 \\times (4 - 1) = 3 \\times 3 = 9$.',
        },
        {
          q: 'Dans le tableau de $h$, on lit $h(4) = 7$. Le point à placer est :',
          options: ['$(4\\,;\\,7)$', '$(7\\,;\\,4)$', '$(4\\,;\\,0)$'],
          why: 'L’abscisse est le nombre $x$, l’ordonnée est son image.',
        },
      ],
    },
    {
      id: 'image',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Pour lire une image',
      card: { title: 'Lire une image', subtitle: 'de $x$ à la courbe, puis à l’axe' },
      sheet: {
        title: 'Lire l’image d’un nombre sur une courbe ou dans un tableau',
        summary:
          'Sur la courbe : on part de $x$ sur l’axe des abscisses, on va verticalement jusqu’à la courbe, puis horizontalement jusqu’à l’axe des ordonnées : on y lit $f(x)$. Dans un tableau : on cherche $x$ dans la première ligne, son image est juste en dessous.',
        rule: 'x \\rightarrow \\text{la courbe} \\rightarrow {{f(x)}}',
        hook: 'Je pars toujours de l’axe des abscisses',
        example: 'f(7) = 35',
        trap: 'Partir de l’axe des ordonnées : on lit alors un antécédent, pas une image',
        exam: 'J’écris l’égalité lue, par exemple $f(7) = 35$, et je laisse mes pointillés sur le graphique',
        chip: 'f(7) = {{35}}',
      },
      mistake: {
        title: 'Lue sur le mauvais axe',
        subtitle: 'l’image de $1$ par $T$',
        wrongText:
          'Pour lire l’image de $1$, on part de $1$ sur l’axe des ordonnées, on va jusqu’à la courbe et on lit l’abscisse.',
        why: 'Ce chemin donne un nombre dont l’image est $1$ : un antécédent. L’image de $1$ se lit en partant de $1$ sur l’axe des abscisses.',
        rightText: 'On part de $x = 1$, on monte jusqu’à la courbe, on lit $T(1) = 9$.',
      },
      example: {
        title: 'Dans un tableau',
        subtitle: 'les places vendues pour le concert',
        formula: 'v(3) = 120',
        text: '$x$ : $1$, $2$, $3$, $4$ jours ; $v(x)$ : $40$, $90$, $120$, $130$ places. Sous $3$, on lit $120$ : l’image de $3$ par $v$ est $120$.',
      },
      quiz: [
        {
          q: 'Sur la courbe de $f$, le point d’abscisse $5$ a pour ordonnée $12$. Alors :',
          options: ['$f(5) = 12$', '$f(12) = 5$', '$f(0) = 12$'],
          why: 'L’abscisse est le nombre, l’ordonnée est son image.',
        },
        {
          q: 'Dans le tableau de $k$, sous $x = 6$, on lit $2$. L’image de $6$ par $k$ est :',
          options: ['$2$', '$6$', '$8$'],
          why: 'L’image se lit sous le nombre, dans la seconde ligne.',
        },
      ],
    },
    {
      id: 'antecedents',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Pour les antécédents',
      card: { title: 'Tous les antécédents', subtitle: 'une ligne, un ou plusieurs points' },
      sheet: {
        title: 'Lire un ou plusieurs antécédents d’un nombre',
        summary:
          'Pour les antécédents de $y$ : on trace la droite horizontale à la hauteur $y$ ; chaque point où elle rencontre la courbe donne un antécédent, lu sur l’axe des abscisses. Il peut y en avoir un, plusieurs ou aucun. Dans un tableau : on cherche $y$ dans la seconde ligne, partout où il apparaît.',
        rule: '\\text{la ligne à la hauteur } y \\text{ touche la courbe en } {{x_1}}, {{x_2}}, \\ldots',
        hook: 'Je suis la ligne jusqu’au bout : un autre point peut attendre plus loin',
        example: 'T(3) = 21 \\text{ et } T(7) = 21 \\quad \\text{donc } 21 \\text{ a deux antécédents}',
        trap: 'S’arrêter au premier point : un nombre peut avoir plusieurs antécédents',
        exam: 'Je trace la ligne horizontale en pointillés et je donne tous les antécédents',
        chip: 'T(x) = 21 \\text{ pour } x = {{3}} \\text{ ou } x = {{7}}',
      },
      mistake: {
        title: 'Un seul antécédent donné',
        subtitle: 'les antécédents de $16$ par $T$',
        wrongText: 'La ligne à la hauteur $16$ touche la courbe en $x = 2$ : l’antécédent de $16$ est $2$.',
        why: 'La ligne continue vers la droite : elle touche la courbe une seconde fois, plus loin.',
        rightText: '$16$ a deux antécédents par $T$ : $2$ et $8$.',
      },
      example: {
        title: 'Un seul antécédent',
        subtitle: 'le sommet de la courbe',
        formula: 'T(5) = 25',
        text: 'La ligne à la hauteur $25$ ne touche la courbe qu’en son point le plus haut : $25$ a un seul antécédent, $5$. Plus haut, aucun nombre n’a d’antécédent.',
      },
      quiz: [
        {
          q: 'Tableau de $k$ — $x$ : $0$, $1$, $2$, $3$, $4$ ; $k(x)$ : $6$, $3$, $2$, $3$, $6$. Les antécédents de $3$ sont :',
          options: ['$1$ et $3$', '$1$ seulement', '$2$'],
          why: '$3$ apparaît deux fois dans la seconde ligne : sous $1$ et sous $3$.',
        },
        {
          q: 'Une droite horizontale à la hauteur $40$ touche une courbe en trois points. Le nombre $40$ a :',
          options: ['trois antécédents', 'un seul antécédent', 'trois images'],
          why: 'Chaque point de rencontre donne un antécédent.',
        },
      ],
    },
    {
      id: 'sens',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Pour répondre',
      card: { title: 'Avec les unités', subtitle: 'la lecture dite dans la situation' },
      sheet: {
        title: 'Interpréter une lecture graphique dans la situation',
        summary:
          'Une lecture comme $T(6) = 24$ se dit avec les grandeurs de l’énoncé : $x$ est une durée en heures, $T(x)$ une température en degrés. On répond par une phrase : « au bout de $6$ h de marche, il fait $24$ °C ». Chaque nombre garde l’unité de son axe.',
        rule: '\\text{abscisse : l’unité de } x \\qquad \\text{ordonnée : } {{\\text{l’unité de } f(x)}}',
        hook: 'Chaque nombre garde l’unité de son axe',
        example: 'T(6) = 24 \\quad \\text{au bout de } 6 \\text{ h, il fait } 24\\,^{\\circ}\\mathrm{C}',
        trap: 'Échanger les deux nombres : « au bout de $24$ h, il fait $6$ °C »',
        exam: 'Je réponds par une phrase de la situation, avec les deux unités',
        chip: '\\text{au bout de } {{6 \\text{ h}}}, \\ {{24\\,^{\\circ}\\mathrm{C}}}',
      },
      mistake: {
        title: 'Les deux nombres échangés',
        subtitle: '$T(6) = 24$',
        wrongText: '$T(6) = 24$ signifie : au bout de $24$ heures de marche, il fait $6$ °C.',
        why: 'Le nombre entre parenthèses est sur l’axe des heures ; son image est sur l’axe des températures.',
        rightText: 'Au bout de $6$ h de marche, il fait $24$ °C.',
      },
      example: {
        title: 'Le drone du club',
        subtitle: '$x$ en minutes, $h(x)$ en mètres',
        formula: 'h(3) = 45',
        text: 'Au bout de $3$ min de vol, le drone est à $45$ m de haut.',
      },
      quiz: [
        {
          q: 'L’eau d’une gourde : $v(30) = 45$, avec $x$ en minutes et $v(x)$ en cL. Cela signifie :',
          options: [
            'au bout de $30$ min, il reste $45$ cL',
            'au bout de $45$ min, il reste $30$ cL',
            'au bout de $30$ cL, il reste $45$ min',
          ],
          why: 'Le nombre entre parenthèses est une durée ; son image est un volume.',
        },
        {
          q: 'La courbe donne la distance $d(x)$ en km parcourue à vélo en $x$ heures. On lit $d(2) = 30$. On répond :',
          options: ['$30$ km en $2$ h', '$2$ km en $30$ h', '$30$ h en $2$ km'],
          why: 'L’image $30$ porte l’unité de $d(x)$ : des kilomètres.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'calculer, placer, lire dans les deux sens',
    text: 'Je calcule le tableau de valeurs et je place les points ; pour une image, je pars de l’axe des abscisses ; pour les antécédents, je pars de l’axe des ordonnées et je les cherche tous ; je réponds avec les unités de la situation.',
    note: 'Un nombre a une seule image, mais il peut avoir plusieurs antécédents.',
  },
  revision: {
    examples: [
      {
        tag: 'Le tableau de valeurs',
        lines: [
          '$g(x) = 2x(6 - x)$',
          '$g(1) = 2 \\times 1 \\times 5 = 10$ ; $g(3) = 2 \\times 3 \\times 3 = 18$ ; $g(5) = 2 \\times 5 \\times 1 = 10$',
          'On place les points $(1\\,;\\,10)$, $(3\\,;\\,18)$ et $(5\\,;\\,10)$.',
        ],
      },
      {
        tag: 'Image et antécédents',
        lines: [
          'Sur la courbe de $g$, la ligne à la hauteur $10$ touche la courbe en $x = 1$ et en $x = 5$.',
          '$g(1) = 10$ : l’image de $1$ par $g$ est $10$.',
          'Les antécédents de $10$ par $g$ sont $1$ et $5$.',
        ],
      },
      {
        tag: 'Dans la situation',
        lines: [
          '$g(x)$ est la hauteur en mètres d’un cerf-volant, $x$ minutes après son envol.',
          '$g(3) = 18$ : au bout de $3$ min, le cerf-volant est à $18$ m de haut.',
          'Il est à $10$ m deux fois : au bout de $1$ min, en montant, puis de $5$ min, en descendant.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Compléter un tableau',
        level: 1,
        ask: 'Avec $f(x) = x(7 - x)$, calcule $f(0)$, $f(2)$ et $f(4)$.',
        solution: ['$f(0) = 0 \\times 7 = 0$.', '$f(2) = 2 \\times 5 = 10$.', '$f(4) = 4 \\times 3 = 12$.'],
      },
      {
        title: 'Lire une image dans un tableau',
        level: 2,
        ask: 'Tableau de $h$ — $x$ : $0$, $1$, $2$, $3$ ; $h(x)$ : $4$, $1$, $0$, $1$. Donne $h(0)$ et l’image de $3$.',
        solution: ['$h(0) = 4$.', 'L’image de $3$ par $h$ est $1$.'],
      },
      {
        title: 'Des antécédents dans un tableau',
        level: 2,
        ask: 'Avec le même tableau de $h$, quels sont les antécédents de $1$ ? Et ceux de $0$ ?',
        solution: ['$1$ a deux antécédents : $1$ et $3$.', '$0$ a un seul antécédent dans ce tableau : $2$.'],
      },
      {
        title: 'Placer les points',
        level: 3,
        ask: 'Avec $k(x) = 3x(4 - x)$, dresse le tableau pour $x = 0$, $1$, $2$, $3$, $4$, puis donne les points à placer.',
        solution: [
          '$k(0) = 0$, $k(1) = 9$, $k(2) = 12$, $k(3) = 9$, $k(4) = 0$.',
          'Les points : $(0\\,;\\,0)$, $(1\\,;\\,9)$, $(2\\,;\\,12)$, $(3\\,;\\,9)$ et $(4\\,;\\,0)$.',
        ],
      },
      {
        title: 'Lire sur une courbe',
        level: 4,
        ask: 'La courbe de $T$ (température en °C, $x$ en heures de marche) passe par $(0\\,;\\,0)$, $(2\\,;\\,16)$, $(5\\,;\\,25)$ et $(8\\,;\\,16)$ ; son point le plus haut est $(5\\,;\\,25)$. Quels sont les antécédents de $16$ ? Combien $25$ en a-t-il ?',
        solution: [
          'La ligne à la hauteur $16$ touche la courbe en $x = 2$ et en $x = 8$ : deux antécédents.',
          '$25$ n’est atteint qu’au point le plus haut : un seul antécédent, $5$.',
        ],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: 'Pendant une sortie à vélo, $d(x)$ est la distance en km entre Inès et sa maison au bout de $x$ heures : $d(1) = 12$, $d(2) = 20$, $d(3) = 12$, $d(4) = 0$. Quand est-elle à $12$ km de chez elle ? Que signifie $d(4) = 0$ ?',
        solution: [
          '$12$ a deux antécédents : $1$ et $3$. Elle est à $12$ km de chez elle au bout de $1$ h, puis au bout de $3$ h.',
          '$d(4) = 0$ : au bout de $4$ h, elle est rentrée chez elle.',
        ],
      },
    ],
    brevet:
      'on te donne une courbe et sa situation, et on te demande « l’image de… », « les antécédents de… » ou « à quel moment… » : laisse tes pointillés de lecture, donne tous les antécédents et réponds par une phrase avec les unités.',
    next: 'La leçon suivante : trouver un antécédent par le calcul.',
  },
  flat: {
    // « Le club fusée » since 2026-12-09 (world/story.js); the road stays at `?monde=reglable`, the gallery at `?monde=galerie`
    world: 'rocket-club',
    keep: { reglable: 'tunable-world', galerie: 'number-gallery' },
    worldName: 'Le club fusée',
    emoji: '📈',
    minutes: 60,
    description:
      'Construire un tableau de valeurs à partir de l’expression d’une fonction et placer les points ; lire l’image d’un nombre sur une courbe ou dans un tableau ; lire un ou plusieurs antécédents ; interpréter une lecture graphique dans la situation, avec ses unités.',
    exclude: ['Trouver un antécédent par le calcul (la leçon suivante)'],
    modules: {
      warm: { desc: 'Quatre questions éclair : une image, un point, deux mots, un produit.' },
      tableau: {
        slug: 'la-batterie',
        title: 'Le carnet de vol',
        desc: 'Le vol prévu de la fusée : tu calcules le tableau, tu poses les points, le tir trace la courbe.',
        action: 'Je trace la courbe',
      },
      image: {
        slug: 'lire-une-image',
        title: 'La vidéo du tir',
        desc: 'Le curseur de la vidéo sur un temps : la fusée monte sur le mât, tu lis sa hauteur.',
        action: 'Je lis une image',
      },
      antecedents: {
        slug: 'les-drapeaux',
        title: 'Le balcon du gymnase',
        desc: 'Inès photographie la fusée à 8 m : un drapeau à chaque moment où elle passe devant elle.',
        action: 'Je plante les drapeaux',
      },
      sens: {
        slug: 'avec-les-unites',
        title: 'Le compte rendu du club',
        desc: 'Chaque lecture dite en phrase, avec ses unités : des secondes, des mètres.',
        action: 'Je dis la lecture',
      },
      fiche: { desc: 'Les quatre méthodes, les pièges, les mots.' },
      problem: { desc: 'La photo d’Inès, comme au brevet : un tableau, une image, deux antécédents.' },
    },
    practice: {
      nodes: [
        {
          key: 'tableau',
          levels: [[1, 'valeur']],
          names: ['Course : le tableau de valeurs'],
          edge: 'Calculer',
        },
        { key: 'image', levels: [[1.1, 'point']], names: ['Course : lire une image'], edge: 'Lire' },
        {
          key: 'antecedents',
          levels: [
            [1.1, 'antecedent'],
            [1.2, 'antecedent', 'combien'],
          ],
          names: ['Course : les antécédents', 'Course : combien d’antécédents ?'],
          edge: 'À l’envers',
        },
        { key: 'sens', levels: [[1.15, 'unite']], names: ['Course : avec les unités'], edge: 'Dire' },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['valeur', { key: 'tableau' }],
            ['point', { key: 'image' }],
            ['antecedent', { key: 'antecedents' }],
            ['unite', { key: 'sens' }],
          ],
          [
            1.3,
            ['valeur', { key: 'tableau' }],
            ['point', { key: 'image' }],
            ['combien', { key: 'antecedents' }],
            ['unite', { key: 'sens' }],
          ],
        ],
        names: ['Course : toute la galerie', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La sortie',
      },
      notes: {
        tableau: 'Chaque colonne $x$, $f(x)$ du tableau donne un point $(x ; f(x))$ de la courbe.',
        image: 'L’image de $x$ : on part de $x$ sur l’axe des abscisses, on va jusqu’à la courbe, on lit l’ordonnée.',
        antecedents: 'Les antécédents de $y$ : tous les points où la ligne à la hauteur $y$ touche la courbe.',
        sens: 'Une lecture se dit en phrase, chaque nombre avec l’unité de son axe.',
      },
    },
  },
};
