/**
 * THE SPEC of lesson `fonction-affine` — its rules written ONCE. `npm run lesson:build -- fonction-affine` compiles it
 * into the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the flat
 * lesson (`flat` part → index, routes, pack, config, world/index.js, world/evidence.js, world/practice.js —
 * scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`, `world/places.js` (the road: a tower and
 * its lifts — the glass lift, the panoramic one, the car park's cabins, the mystery cabin), `world/waves.js` (the
 * quick questions). Own numbers.
 * The keys follow the STORY: 🗝 affine (P1), 🗝 droite (P2), 🗝 signes (P3), 🗝 calcul (P4, beyond the programme).
 */
export default {
  id: 'fonction-affine',
  concept: {
    title: 'La fonction affine',
    subtitle: 'on multiplie, puis on ajoute',
    text: 'Un ascenseur qui part d’une passerelle, une citerne déjà à moitié pleine : ce qu’on mesure ne part pas de 0. La fonction qui multiplie $x$ par un nombre $a$ puis ajoute un nombre $b$ s’appelle une fonction affine : $f(x) = ax + b$.',
  },
  recall: {
    title: 'La fonction linéaire',
    subtitle: 'un seul nombre, une droite par l’origine',
    formula: 'f(x) = 4x',
    text: 'Une fonction linéaire multiplie $x$ par un nombre fixe : $f(x) = ax$. Sa représentation graphique est une droite qui passe par l’origine.',
    rule: {
      tag: 'Reconnaître',
      lines: ['Un seul nombre, et il multiplie $x$.', 'L’image de 0 est 0.'],
    },
    example: 'Avec $f(x) = 4x$ : $f(0) = 0$ et $f(5) = 20$. Sa droite passe par l’origine et par le point $(5\\,;20)$.',
    task: {
      ask: 'Avec $g(x) = 6x$, calcule $g(7)$. Par quel point d’abscisse 0 sa droite passe-t-elle ?',
      solution: ['$g(7) = 6 \\times 7 = 42$.', '$g(0) = 0$ : la droite passe par l’origine.'],
    },
  },
  keys: [
    {
      id: 'affine',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Reconnaître $f(x) = ax + b$', subtitle: 'un nombre multiplie $x$, un autre s’ajoute' },
      sheet: {
        title: 'Reconnaître une fonction affine',
        summary:
          'Une fonction affine multiplie $x$ par un nombre $a$, puis ajoute un nombre $b$ : $f(x) = ax + b$. L’image de 0 est $b$. Quand $b = 0$, on retrouve une fonction linéaire.',
        rule: 'f(x) = {{a}} \\times x + {{b}} \\qquad f(0) = b',
        hook: 'Ce qui se répète multiplie $x$, ce qui est déjà là s’ajoute',
        example: 'h(x) = 3x + 12 \\quad \\text{donc} \\quad h(5) = 3 \\times 5 + 12 = 27',
        trap: 'Échanger les deux nombres : écrire $12x + 3$ au lieu de $3x + 12$',
        exam: 'Je cite l’expression : « $f(x) = ax + b$ avec $a = …$ et $b = …$, donc $f$ est affine »',
        chip: 'f(x) = {{a}}x + {{b}}',
      },
      mistake: {
        title: 'Oublier ce qui est déjà là',
        subtitle: 'un ascenseur part de 12 m et monte de 3 m par seconde',
        wrongText: 'Au bout de $x$ secondes, il est à $3x$ mètres.',
        why: 'Au départ, l’ascenseur est déjà à 12 m : au bout de 0 seconde, la formule doit donner 12, pas 0. Les 12 m s’ajoutent.',
        rightText: 'Au bout de $x$ secondes, il est à $3x + 12$ mètres.',
      },
      example: {
        title: 'Trois fonctions',
        subtitle: 'laquelle est affine ?',
        formula: 'f(x) = 5x + 2 \\qquad g(x) = x^2 + 2 \\qquad h(x) = 5x',
        text: '$f$ est affine : $a = 5$ et $b = 2$. $h$ aussi, avec $b = 0$ : une fonction linéaire est une fonction affine particulière. $g$ ne l’est pas : $x$ y est multiplié par lui-même.',
      },
      quiz: [
        {
          q: 'Dans $f(x) = 7x + 4$, l’image de $0$ est…',
          options: ['$4$', '$7$', '$11$'],
          why: '$f(0) = 7 \\times 0 + 4$ : il ne reste que le nombre ajouté.',
        },
        {
          q: 'Un réservoir contient 50 L, puis un robinet ajoute 8 L chaque minute. Le volume au bout de $x$ minutes est…',
          options: ['$8x + 50$', '$50x + 8$', '$58x$'],
          why: 'Les 8 L reviennent chaque minute : ils multiplient $x$. Les 50 L sont là dès le départ : ils s’ajoutent.',
        },
      ],
    },
    {
      id: 'droite',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Tracer sa droite', subtitle: 'deux points suffisent' },
      sheet: {
        title: 'Représenter une fonction affine',
        summary:
          'Dans un repère, la représentation graphique d’une fonction affine est une droite. Deux points suffisent pour la tracer : on choisit deux nombres, on calcule leurs images. Le point d’abscisse 0 a pour ordonnée $b$ : on l’appelle l’ordonnée à l’origine.',
        rule: '\\text{deux points : } {{f(0) = b}} \\text{ et l’image d’un autre nombre}',
        hook: 'Le départ donne un point, un calcul donne l’autre',
        example: 'f(x) = 4x + 6 \\qquad f(0) = 6 \\qquad f(5) = 26',
        trap: 'Faire partir la droite de l’origine alors que $b$ n’est pas 0',
        exam: 'Je calcule deux images, je place les deux points, je trace la droite à la règle',
        chip: '\\text{le point d’ordonnée } {{b}} \\text{, puis un autre}',
      },
      mistake: {
        title: 'Partir de l’origine',
        subtitle: '$f(x) = 2x + 3$',
        wrongText: 'On relie l’origine au point $(4\\,;11)$.',
        why: '$f(0) = 3$, pas 0 : l’origine n’est pas un point de cette droite. Elle coupe l’axe des ordonnées au point $(0\\,;3)$.',
        rightText: 'On relie les points $(0\\,;3)$ et $(4\\,;11)$.',
      },
      example: {
        title: 'Un ascenseur panoramique',
        subtitle: '$h(x) = 4x + 6$',
        formula: 'h(0) = 6 \\qquad h(5) = 4 \\times 5 + 6 = 26',
        text: 'Au départ, il est à 6 m : le point $(0\\,;6)$. Au bout de 5 secondes, à 26 m : le point $(5\\,;26)$. La droite qui passe par ces deux points donne toutes les autres hauteurs.',
      },
      quiz: [
        {
          q: 'La droite qui représente $f(x) = 3x + 5$ coupe l’axe des ordonnées au point…',
          options: ['$(0\\,;5)$', '$(0\\,;3)$', '$(5\\,;0)$'],
          why: 'Sur l’axe des ordonnées, l’abscisse est 0, et $f(0) = 5$.',
        },
        {
          q: 'Pour tracer la droite de $f(x) = 2x + 1$, on peut relier $(0\\,;1)$ au point…',
          options: ['$(3\\,;7)$', '$(3\\,;6)$', '$(7\\,;3)$'],
          why: '$f(3) = 2 \\times 3 + 1 = 7$ : l’abscisse est 3, l’ordonnée est 7.',
        },
      ],
    },
    {
      id: 'signes',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Puis',
      card: {
        title: 'Lire les signes sur la droite',
        subtitle: 'elle monte ou descend, elle part d’en haut ou d’en bas',
      },
      sheet: {
        title: 'Lire le signe de $a$ et de $b$ sur la droite',
        summary:
          'Dans $f(x) = ax + b$, le nombre $a$ est le coefficient directeur : la droite monte quand $a$ est positif, elle descend quand $a$ est négatif. Le nombre $b$ est l’ordonnée à l’origine : la droite coupe l’axe des ordonnées au-dessus de l’origine quand $b$ est positif, en dessous quand $b$ est négatif.',
        rule: '{{a > 0}} \\text{ : elle monte} \\qquad {{a < 0}} \\text{ : elle descend}',
        hook: '$a$ dit le sens, $b$ dit le départ',
        example: 'f(x) = -2x + 24 \\quad \\text{descend et part de } 24',
        trap: 'Confondre les deux : lire le signe de $b$ sur la pente de la droite',
        exam: 'Je regarde où la droite coupe l’axe des ordonnées, puis si elle monte ou descend de gauche à droite',
        chip: '{{a}} \\text{ : le sens} \\qquad {{b}} \\text{ : le départ}',
      },
      mistake: {
        title: 'Le départ pris pour le sens',
        subtitle: 'une droite qui part de $-6$ et qui monte',
        wrongText: 'Elle part d’un nombre négatif, donc $a$ est négatif.',
        why: 'Le départ, c’est $b$ : ici $b = -6$. Le sens, c’est $a$ : la droite monte, donc $a$ est positif.',
        rightText: '$a > 0$ et $b < 0$, par exemple $f(x) = 3x - 6$.',
      },
      example: {
        title: 'Deux cabines',
        subtitle: 'l’une monte du parking, l’autre descend du toit',
        formula: 'f(x) = 3x - 9 \\qquad g(x) = -2x + 20',
        text: 'La première part de 9 m sous le sol et monte : $b < 0$ et $a > 0$. La seconde part de 20 m au-dessus du sol et descend : $b > 0$ et $a < 0$.',
      },
      quiz: [
        {
          q: 'Une droite descend de gauche à droite et coupe l’axe des ordonnées au-dessus de l’origine. Alors…',
          options: ['$a < 0$ et $b > 0$', '$a > 0$ et $b < 0$', '$a < 0$ et $b < 0$'],
          why: 'Elle descend : $a$ est négatif. Elle coupe l’axe au-dessus de l’origine : $b$ est positif.',
        },
        {
          q: 'La droite de $f(x) = 4x - 7$…',
          options: [
            'monte et coupe l’axe des ordonnées sous l’origine',
            'descend et coupe l’axe des ordonnées sous l’origine',
            'monte et passe par l’origine',
          ],
          why: '$a = 4$ est positif : elle monte. $b = -7$ est négatif : elle coupe l’axe des ordonnées sous l’origine.',
        },
      ],
    },
    {
      id: 'calcul',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Retrouver $a$ et $b$', subtitle: 'deux nombres et leurs images' },
      sheet: {
        title: 'Déterminer une fonction affine par le calcul',
        summary:
          'Si l’on connaît deux nombres et leurs images, on retrouve la fonction affine. Le coefficient $a$ est la différence des images divisée par la différence des nombres. On trouve ensuite $b$ en retirant $a$ fois un nombre de son image.',
        rule: 'a = {{\\dfrac{f(x_2) - f(x_1)}{x_2 - x_1}}} \\qquad b = f(x_1) - a \\times x_1',
        hook: 'D’abord $a$ par les différences, ensuite $b$',
        example:
          'f(1) = 5 \\text{ et } f(3) = 11 \\quad \\text{donnent} \\quad a = \\dfrac{11 - 5}{3 - 1} = 3 \\text{ et } b = 5 - 3 = 2',
        trap: 'Diviser une image par son nombre, comme pour une fonction linéaire',
        exam: 'Je calcule $a$, puis $b$, puis je vérifie avec la seconde image',
        chip: 'a = {{\\dfrac{\\text{différence des images}}{\\text{différence des nombres}}}}',
      },
      mistake: {
        title: 'Comme si elle était linéaire',
        subtitle: '$f(2) = 14$ et $f(5) = 23$',
        wrongText: 'On calcule $a = 14 \\div 2 = 7$.',
        why: 'Diviser une image par son nombre ne marche que si la fonction est linéaire. Ici, entre 2 et 5, l’image augmente de 9 pour 3 de plus : $a = 9 \\div 3 = 3$.',
        rightText: '$a = 3$, puis $b = 14 - 3 \\times 2 = 8$ : $f(x) = 3x + 8$.',
      },
      example: {
        title: 'Deux mesures d’une cabine',
        subtitle: 'à 2 s : 14 m, à 5 s : 23 m',
        formula: 'a = \\dfrac{23 - 14}{5 - 2} = 3 \\qquad b = 14 - 3 \\times 2 = 8',
        text: 'En 3 secondes, la cabine a monté de 9 m : 3 m par seconde. Au bout de 2 secondes elle avait monté de 6 m : elle est partie de 8 m. Sa hauteur est $h(x) = 3x + 8$.',
      },
      quiz: [
        {
          q: '$f$ est affine, $f(1) = 5$ et $f(3) = 11$. Son coefficient $a$ est…',
          options: ['$3$', '$5$', '$6$'],
          why: 'L’image augmente de 6 quand le nombre augmente de 2 : $6 \\div 2$.',
        },
        {
          q: '$g$ est affine, $a = 4$ et $g(2) = 13$. Alors $b$ vaut…',
          options: ['$5$', '$9$', '$21$'],
          why: '$4 \\times 2 + b = 13$, donc $b = 13 - 8$.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'quatre gestes',
    text: 'Je reconnais $f(x) = ax + b$, je trace sa droite avec deux points, je lis le signe de $a$ et de $b$ sur la droite, je retrouve $a$ et $b$ à partir de deux images.',
    note: 'L’image de 0 est $b$ : l’ordonnée à l’origine.',
  },
  revision: {
    examples: [
      {
        tag: 'Reconnaître',
        lines: [
          'Un ascenseur part d’une passerelle à 12 m du sol et monte de 3 m chaque seconde.',
          'Au bout de $x$ secondes : $h(x) = 3x + 12$. C’est une fonction affine, avec $a = 3$ et $b = 12$.',
          '$h(7) = 3 \\times 7 + 12 = 33$ : 33 m au bout de 7 secondes.',
        ],
      },
      {
        tag: 'Tracer',
        lines: [
          'Pour $f(x) = 4x + 6$ : $f(0) = 6$ et $f(5) = 26$.',
          'On place les points $(0\\,;6)$ et $(5\\,;26)$.',
          'La droite qui passe par ces deux points représente $f$.',
        ],
      },
      {
        tag: 'Retrouver $a$ et $b$',
        lines: [
          '$g$ est affine, $g(2) = 14$ et $g(5) = 23$.',
          '$a = \\dfrac{23 - 14}{5 - 2} = 3$, puis $b = 14 - 3 \\times 2 = 8$.',
          '$g(x) = 3x + 8$. Vérification : $3 \\times 5 + 8 = 23$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Affine ou non ?',
        level: 1,
        ask: 'Parmi $f(x) = 6x + 1$, $g(x) = x^2 + 6$ et $h(x) = 6x$, lesquelles sont affines ? Donne $a$ et $b$.',
        solution: ['$f$ est affine : $a = 6$ et $b = 1$.', '$h$ est affine (et linéaire) : $a = 6$ et $b = 0$.'],
      },
      {
        title: 'Une image',
        level: 1,
        ask: 'Avec $f(x) = 5x + 8$, calcule $f(6)$ et $f(0)$.',
        solution: ['$f(6) = 5 \\times 6 + 8 = 38$', '$f(0) = 8$'],
      },
      {
        title: 'Deux points de la droite',
        level: 2,
        ask: 'On trace la droite de $f(x) = 2x + 3$. Donne les coordonnées de ses points d’abscisses 0 et 4.',
        solution: ['$f(0) = 3$ : le point $(0\\,;3)$.', '$f(4) = 2 \\times 4 + 3 = 11$ : le point $(4\\,;11)$.'],
      },
      {
        title: 'Les signes',
        level: 3,
        ask: 'Une droite descend de gauche à droite et coupe l’axe des ordonnées en $(0\\,;18)$. Que peut-on dire de $a$ et de $b$ ?',
        solution: ['Elle descend : $a$ est négatif.', '$b = 18$ : il est positif.'],
      },
      {
        title: 'Retrouver la fonction',
        level: 4,
        ask: '$f$ est une fonction affine, $f(1) = 5$ et $f(3) = 11$. Écris $f(x)$.',
        solution: ['$a = \\dfrac{11 - 5}{3 - 1} = 3$', '$b = 5 - 3 \\times 1 = 2$', '$f(x) = 3x + 2$'],
      },
      {
        title: 'Une situation',
        level: 5,
        ask: 'Une citerne contient 120 L. Une pompe y ajoute 15 L chaque minute. Écris le volume $v(x)$ au bout de $x$ minutes, puis trouve la durée pour 270 L.',
        solution: [
          'Ce qui est déjà là s’ajoute, ce qui se répète multiplie $x$ : $v(x) = 15x + 120$.',
          '$15x + 120 = 270$ donne $15x = 150$.',
          '$x = 10$ : au bout de 10 minutes.',
        ],
      },
    ],
    brevet:
      'une fonction affine se rédige en trois temps — l’expression $f(x) = ax + b$ avec ses deux nombres justifiés, le calcul des images demandées, puis la droite tracée à la règle par deux points dont les coordonnées sont écrites.',
    next: 'La leçon suivante : « Augmenter ou baisser d’un pourcentage » — une seule multiplication.',
  },
  flat: {
    // « La tour panoramique » on kit2d since 2026-12-08 (its story: world/story.js — the glass lift, the LED façade
    // whose beat is the signs, the goods lift); « Le monde réglable » stays at `?monde=reglable` (world/places.js).
    world: 'panoramic-tower',
    keep: { reglable: 'tunable-world' },
    worldName: 'La tour panoramique',
    emoji: '🗼',
    minutes: 60,
    description:
      'Reconnaître une fonction affine à son expression $f(x) = ax + b$ ; la représenter par une droite tracée à partir de deux points ; lire le signe de $a$ et de $b$ sur la droite ; retrouver $a$ et $b$ à partir de deux nombres et de leurs images.',
    exclude: [
      'Les pourcentages d’évolution (leçon suivante)',
      'La comparaison de deux fonctions affines (leçon « Modéliser »)',
    ],
    modules: {
      warm: {
        desc: 'Six questions éclair : une fonction linéaire, un calcul avec des nombres relatifs, un point dans un repère.',
      },
      affine: {
        slug: 'l-ascenseur-de-verre',
        title: 'L’ascenseur de verre',
        desc: 'Un ascenseur qui part d’une passerelle : monter, lire l’altimètre, puis écrire la hauteur avec $x$.',
        action: 'J’écris $f(x) = ax + b$',
        minutes: 12,
      },
      droite: {
        slug: 'le-panoramique',
        title: 'La façade lumineuse',
        desc: 'Une façade de lumières : planter deux lumières, tendre le fil, et voir la cabine suivre la droite.',
        action: 'Je trace la droite',
        minutes: 12,
      },
      signes: {
        slug: 'le-parking',
        title: 'Les signes de la façade',
        desc: 'Une droite sans sa formule : dire si la cabine monte ou descend, et si elle part au-dessus ou sous le sol.',
        action: 'Je lis les signes',
        minutes: 10,
      },
      calcul: {
        slug: 'la-cabine-mystere',
        title: 'Le monte-charge',
        desc: 'Deux relevés du monte-charge : tendre le mètre et le chrono, retrouver sa vitesse et son départ.',
        action: 'Je retrouve $a$ et $b$',
      },
      fiche: { desc: 'Les quatre méthodes, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'Une citerne et sa pompe, comme au brevet : la fonction, une image, la droite, une durée.' },
    },
    practice: {
      nodes: [
        {
          key: 'affine',
          levels: [
            [1, 'image'],
            [1.15, 'image', 'reconnaitre'],
          ],
          names: ['Course : une image', 'Course : des mots à la formule'],
          edge: 'Reconnaître',
        },
        { key: 'droite', levels: [[1.1, 'point']], names: ['Course : un point de la droite'], edge: 'Tracer' },
        { key: 'signes', levels: [[1.1, 'signes']], names: ['Course : monte ou descend ?'], edge: 'Lire' },
        { key: 'calcul', levels: [[1.15, 'coefficient']], names: ['Course : le coefficient'], edge: 'Calculer' },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['image', { key: 'affine' }],
            ['point', { key: 'droite' }],
            ['signes', { key: 'signes' }],
            ['coefficient', { key: 'calcul' }],
          ],
          [
            1.3,
            ['reconnaitre', { key: 'affine' }],
            ['point', { key: 'droite' }],
            ['signes', { key: 'signes' }],
            ['coefficient', { key: 'calcul' }],
          ],
        ],
        names: ['Course : toute la tour', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le sommet',
      },
      notes: {
        affine: 'Une fonction affine s’écrit $f(x) = ax + b$ : un nombre multiplie $x$, un autre s’ajoute.',
        droite: 'Sa représentation est une droite : deux points suffisent pour la tracer.',
        signes: 'Le signe de $a$ dit si la droite monte ou descend ; $b$ est l’ordonnée à l’origine.',
        calcul: 'Avec deux images : $a$ par les différences, puis $b$.',
      },
    },
  },
};
