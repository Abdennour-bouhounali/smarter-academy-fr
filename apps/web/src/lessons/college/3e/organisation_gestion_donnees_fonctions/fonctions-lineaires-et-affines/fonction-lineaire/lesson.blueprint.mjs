/**
 * THE SPEC of lesson `fonction-lineaire` — its rules written ONCE. `npm run lesson:build -- fonction-lineaire` compiles
 * it into the knowledge sheets, the revision page, the exercise bank (with `bank.blueprint.mjs`) and the GLUE of the
 * flat lesson (`flat` part → index, routes, pack, config, world/index.js, world/evidence.js, world/practice.js —
 * scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`, `world/places.js` (the road: a hike — the
 * fountain, the trail, the walkers, the hut's kitchen), `world/waves.js` (the quick questions). Own numbers.
 * The keys follow the STORY: 🗝 lineaire (P1), 🗝 droite (P2), 🗝 coefficient (P4), 🗝 modeliser (P3).
 */
export default {
  id: 'fonction-lineaire',
  concept: {
    title: 'La fonction linéaire',
    subtitle: 'on multiplie toujours par le même nombre',
    text: 'Un bidon qui se remplit, un marcheur qui avance d’un pas régulier : ce qu’on mesure est proportionnel à ce qui passe. La fonction qui multiplie $x$ par un nombre fixe $a$ s’appelle une fonction linéaire : $f(x) = ax$.',
  },
  recall: {
    title: 'La proportionnalité',
    subtitle: 'un tableau, un coefficient',
    formula: 'y = 4 \\times x',
    text: 'Deux grandeurs sont proportionnelles quand on passe de l’une à l’autre en multipliant toujours par le même nombre : le coefficient de proportionnalité.',
    rule: {
      tag: 'Reconnaître',
      lines: ['Tous les quotients $y \\div x$ sont égaux.', 'Quand $x$ vaut 0, $y$ vaut 0.'],
    },
    example: '3 cahiers pèsent 240 g, 5 cahiers pèsent 400 g : $240 \\div 3 = 400 \\div 5 = 80$.',
    task: {
      ask: '6 stylos pèsent 90 g. La masse est proportionnelle au nombre de stylos. Combien pèsent 10 stylos ?',
      solution: ['Un stylo pèse $90 \\div 6 = 15$ g.', '10 stylos pèsent $15 \\times 10 = 150$ g.'],
    },
  },
  keys: [
    {
      id: 'lineaire',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Reconnaître $f(x) = ax$', subtitle: 'un seul nombre, qui multiplie $x$' },
      sheet: {
        title: 'Reconnaître une fonction linéaire',
        summary:
          'Une fonction linéaire multiplie $x$ par un nombre fixe $a$, et rien d’autre : $f(x) = ax$. Le nombre $a$ est son coefficient. L’image de 0 est toujours 0.',
        rule: 'f(x) = {{a}} \\times x \\qquad f(0) = 0',
        hook: 'Un seul nombre, et il multiplie $x$',
        example: 'f(x) = 15x \\quad \\text{donc} \\quad f(4) = 15 \\times 4 = 60',
        trap: 'Prendre $x + 15$ ou $15x + 2$ pour une fonction linéaire',
        exam: 'Je cite l’expression : « $f(x) = ax$ avec $a = …$, donc $f$ est linéaire »',
        chip: 'f(x) = {{a}}x',
      },
      mistake: {
        title: 'Ajouter au lieu de multiplier',
        subtitle: 'un robinet verse 15 cL par seconde',
        wrongText: 'En $x$ secondes, le bidon contient $x + 15$ cL.',
        why: 'Les 15 cL arrivent à chaque seconde : en 2 secondes il y a 30 cL, pas 17. On multiplie le nombre de secondes par 15.',
        rightText: 'En $x$ secondes, le bidon contient $15x$ cL.',
      },
      example: {
        title: 'Trois fonctions',
        subtitle: 'laquelle est linéaire ?',
        formula: 'f(x) = 7x \\qquad g(x) = 7x + 2 \\qquad h(x) = x^2',
        text: 'Seule $f$ est linéaire : elle multiplie $x$ par 7 et rien d’autre. $g$ ajoute 2, $h$ multiplie $x$ par lui-même.',
      },
      quiz: [
        {
          q: 'Laquelle de ces fonctions est linéaire ?',
          options: ['$f(x) = 9x$', '$g(x) = x + 9$', '$h(x) = 9x + 1$'],
          why: 'Une fonction linéaire s’écrit $ax$ : un nombre qui multiplie $x$, sans rien ajouter.',
        },
        {
          q: 'Avec $f(x) = 12x$, l’image de $5$ est…',
          options: ['$60$', '$17$', '$125$'],
          why: '$f(5) = 12 \\times 5$.',
        },
      ],
    },
    {
      id: 'droite',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Tracer sa droite', subtitle: 'l’origine et un autre point' },
      sheet: {
        title: 'Représenter une fonction linéaire',
        summary:
          'Dans un repère, les points d’une fonction linéaire sont alignés avec l’origine : sa représentation graphique est une droite qui passe par l’origine. Pour la tracer, il suffit d’un autre point : on choisit $x$, on calcule $f(x)$.',
        rule: '\\text{la droite passe par } {{\\text{l’origine}}} \\text{ et par le point d’abscisse } x \\text{, d’ordonnée } ax',
        hook: 'L’origine est déjà un point : il n’en manque qu’un',
        example: 'd(0) = 0 \\qquad d(5) = 52 \\times 5 = 260',
        trap: 'Relier deux points sans passer par l’origine',
        exam: 'Je calcule l’image d’un nombre, je place ce point, puis je trace la droite depuis l’origine à la règle',
        chip: '\\text{l’origine, puis un point de } {{a}}x',
      },
      mistake: {
        title: 'Une droite qui manque l’origine',
        subtitle: '$f(x) = 3x$',
        wrongText: 'On place les points $(1\\,;4)$ et $(2\\,;7)$ et on trace la droite.',
        why: 'Ces points ne sont pas ceux de $f$ : $f(1) = 3$ et $f(2) = 6$. Et la droite d’une fonction linéaire passe toujours par l’origine.',
        rightText: 'On place $(0\\,;0)$ et $(2\\,;6)$, puis on trace.',
      },
      example: {
        title: 'Un marcheur régulier',
        subtitle: '$d(x) = 52x$',
        formula: 'd(5) = 52 \\times 5 = 260',
        text: 'Au départ, 0 minute et 0 mètre : l’origine. Au bout de 5 minutes, 260 mètres : le point $(5\\,;260)$. La droite qui passe par ces deux points donne toutes les autres distances.',
      },
      quiz: [
        {
          q: 'La représentation graphique d’une fonction linéaire est…',
          options: [
            'une droite qui passe par l’origine',
            'une droite qui ne passe jamais par l’origine',
            'une courbe qui monte de plus en plus vite',
          ],
          why: 'Tous ses points sont alignés avec le point $(0\\,;0)$.',
        },
        {
          q: 'Pour tracer la droite de $f(x) = 4x$, on peut relier l’origine au point…',
          options: ['$(3\\,;12)$', '$(3\\,;7)$', '$(12\\,;3)$'],
          why: '$f(3) = 4 \\times 3 = 12$ : l’abscisse est 3, l’ordonnée est 12.',
        },
      ],
    },
    {
      id: 'coefficient',
      point: 'P4',
      kind: 'method',
      type: 'methodes',
      link: 'Puis',
      card: { title: 'Trouver le coefficient', subtitle: 'un nombre et son image suffisent' },
      sheet: {
        title: 'Déterminer le coefficient d’une fonction linéaire',
        summary:
          'Si l’on connaît un nombre non nul et son image, on retrouve le coefficient en divisant l’image par le nombre : comme $f(x) = ax$, on a $a = f(x) \\div x$.',
        rule: 'a = {{f(x)}} \\div x \\qquad (x \\neq 0)',
        hook: 'L’image divisée par le nombre',
        example: 'f(4) = 280 \\quad \\text{donc} \\quad a = 280 \\div 4 = 70',
        trap: 'Diviser le nombre par son image, ou soustraire au lieu de diviser',
        exam: 'J’écris $a \\times 4 = 280$, je divise, puis je vérifie en recalculant l’image',
        chip: 'a = {{f(x)}} \\div x',
      },
      mistake: {
        title: 'La division à l’envers',
        subtitle: '$f(4) = 280$',
        wrongText: 'On calcule $4 \\div 280$ pour trouver le coefficient.',
        why: 'Le coefficient multiplie 4 pour donner 280 : c’est 280 qu’on divise par 4. On vérifie : $70 \\times 4 = 280$.',
        rightText: '$a = 280 \\div 4 = 70$, donc $f(x) = 70x$.',
      },
      example: {
        title: 'Une marcheuse',
        subtitle: 'en 6 minutes, 390 mètres',
        formula: 'a = 390 \\div 6 = 65',
        text: 'Elle avance d’un pas régulier : la distance est une fonction linéaire de la durée. Le coefficient est $390 \\div 6 = 65$ : $d(x) = 65x$.',
      },
      quiz: [
        {
          q: '$f$ est linéaire et $f(5) = 40$. Son coefficient est…',
          options: ['$8$', '$35$', '$200$'],
          why: '$a = 40 \\div 5$.',
        },
        {
          q: '$g$ est linéaire et $g(3) = 21$. Alors $g(x) =$…',
          options: ['$7x$', '$18x$', '$x + 18$'],
          why: '$a = 21 \\div 3 = 7$, et une fonction linéaire s’écrit $ax$.',
        },
      ],
    },
    {
      id: 'modeliser',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Modéliser la proportionnalité', subtitle: 'une situation, une fonction $x \\mapsto ax$' },
      sheet: {
        title: 'Modéliser une situation de proportionnalité',
        summary:
          'Quand deux grandeurs sont proportionnelles, on passe de l’une à l’autre par une fonction linéaire. Son coefficient est le coefficient de proportionnalité : ce qui correspond à une unité.',
        rule: '\\text{pour 1 unité : } {{a}} \\qquad \\text{pour } x \\text{ unités : } f(x) = {{a}}x',
        hook: 'Ce qui correspond à 1, c’est le coefficient',
        example: 'f(x) = 40x \\qquad 40x = 520 \\Rightarrow x = 13',
        trap: 'Utiliser une fonction linéaire quand la grandeur ne part pas de 0',
        exam: 'J’écris « Soit $x$ … », la fonction, puis je réponds par une phrase avec l’unité',
        chip: 'f(x) = {{a}}x',
      },
      mistake: {
        title: 'Pas proportionnel',
        subtitle: 'un bol de 250 g, puis 30 g par louche',
        wrongText: 'La masse affichée est proportionnelle au nombre de louches : $p(x) = 30x$.',
        why: 'Avec 0 louche, la balance affiche déjà 250 g : la masse ne part pas de 0. Ce n’est pas une situation de proportionnalité.',
        rightText: 'Sans le bol (balance remise à zéro), la masse de farine est $30x$ : là, c’est proportionnel.',
      },
      example: {
        title: 'La pâte à crêpes',
        subtitle: '40 g de farine par louche',
        formula: 'm(x) = 40x \\qquad 40x = 520 \\Rightarrow x = 13',
        text: 'La masse de farine est proportionnelle au nombre de louches : $m(x) = 40x$. Pour 520 g, on résout $40x = 520$ : il faut 13 louches.',
      },
      quiz: [
        {
          q: 'Une imprimante sort 18 pages par minute. Le nombre de pages en $x$ minutes est…',
          options: ['$18x$', '$x + 18$', '$18 \\div x$'],
          why: 'Le nombre de pages est proportionnel à la durée : 18 pages pour chaque minute.',
        },
        {
          q: 'Laquelle de ces situations est une situation de proportionnalité ?',
          options: [
            'la masse de farine et le nombre de louches',
            'l’âge d’une personne et sa taille',
            'la masse affichée, bol compris, et le nombre de louches',
          ],
          why: 'Chaque louche ajoute la même masse, et sans louche il n’y a pas de farine.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'quatre gestes',
    text: 'Je reconnais $f(x) = ax$, je trace sa droite depuis l’origine, je retrouve $a$ en divisant une image par son nombre, je modélise une situation de proportionnalité.',
    note: 'L’image de 0 est toujours 0.',
  },
  revision: {
    examples: [
      {
        tag: 'Reconnaître',
        lines: [
          'Un robinet verse 15 cL chaque seconde.',
          'En $x$ secondes : $f(x) = 15x$. C’est une fonction linéaire de coefficient 15.',
          '$f(8) = 15 \\times 8 = 120$ : 120 cL en 8 secondes.',
        ],
      },
      {
        tag: 'Tracer',
        lines: [
          'Un marcheur avance de 52 m par minute : $d(x) = 52x$.',
          '$d(0) = 0$ et $d(5) = 260$.',
          'Sa droite passe par l’origine et par le point $(5\\,;260)$.',
        ],
      },
      {
        tag: 'Le coefficient',
        lines: [
          '$g$ est linéaire et $g(4) = 280$.',
          '$a = 280 \\div 4 = 70$, donc $g(x) = 70x$.',
          'Vérification : $70 \\times 4 = 280$.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Linéaire ou non ?',
        level: 1,
        ask: 'Parmi $f(x) = 6x$, $g(x) = 6x - 1$ et $h(x) = x + 6$, laquelle est linéaire ? Donne son coefficient.',
        solution: ['Seule $f$ s’écrit $ax$ : elle est linéaire, de coefficient 6.'],
      },
      {
        title: 'Une image',
        level: 1,
        ask: 'Avec $f(x) = 25x$, calcule $f(6)$ et $f(0)$.',
        solution: ['$f(6) = 25 \\times 6 = 150$', '$f(0) = 0$'],
      },
      {
        title: 'Un point de la droite',
        level: 2,
        ask: 'On trace la droite de $f(x) = 8x$. Donne les coordonnées de son point d’abscisse 5.',
        solution: ['$f(5) = 8 \\times 5 = 40$ : le point $(5\\,;40)$.', 'La droite passe aussi par l’origine.'],
      },
      {
        title: 'Le coefficient',
        level: 3,
        ask: '$g$ est une fonction linéaire et $g(6) = 390$. Écris $g(x)$.',
        solution: ['$a = 390 \\div 6 = 65$', '$g(x) = 65x$'],
      },
      {
        title: 'Un antécédent',
        level: 4,
        ask: 'Avec $m(x) = 40x$, pour quel nombre $x$ a-t-on $m(x) = 520$ ?',
        solution: ['$40x = 520$', '$x = 520 \\div 40 = 13$'],
      },
      {
        title: 'Une situation',
        level: 5,
        ask: 'Une pompe remplit un bassin : 45 L en 3 minutes, à débit régulier. Écris le volume $v(x)$ au bout de $x$ minutes, puis trouve la durée pour 240 L.',
        solution: [
          'Le volume est proportionnel à la durée : $a = 45 \\div 3 = 15$.',
          '$v(x) = 15x$',
          '$15x = 240$ donne $x = 16$ : au bout de 16 minutes.',
        ],
      },
    ],
    brevet:
      'une situation de proportionnalité se rédige en trois temps — « Soit $x$ … » avec son unité, la fonction linéaire $f(x) = ax$ et son coefficient justifié, puis le calcul d’une image ou d’un antécédent, conclu par une phrase.',
    next: 'La leçon suivante : « Fonction affine et sa droite » — quand la grandeur ne part plus de 0.',
  },
  flat: {
    // « Ligne Express » (2026-12-06, owner: « totally free … the game of the year »): an evening of deliveries on an
    // electric cargo bike — its check-up, four stations, the rush (world/express.js). The hike it played before,
    // « La randonnée au lac » on « Le monde réglable » (world/places.js), stays at `?monde=randonnee`.
    world: 'ligne-express',
    worldName: 'Ligne Express',
    keep: { randonnee: 'tunable-world' },
    emoji: '⚡',
    minutes: 60,
    description:
      'Reconnaître une fonction linéaire à son expression $f(x) = ax$ ; la représenter par une droite qui passe par l’origine ; déterminer son coefficient à partir d’un nombre et de son image ; modéliser une situation de proportionnalité.',
    exclude: ['Les fonctions affines $x \\mapsto ax + b$ (leçon suivante)', 'Les pourcentages d’évolution'],
    modules: {
      warm: { desc: 'Six questions éclair : une image, un tableau de proportionnalité, un point dans un repère.' },
      lineaire: {
        slug: 'la-fontaine',
        title: 'La fontaine',
        desc: 'Un robinet, un bidon et sa jauge : remplir, lire, puis écrire le volume avec $x$.',
        action: 'J’écris $f(x) = ax$',
        minutes: 12,
      },
      droite: {
        slug: 'le-sentier',
        title: 'Le sentier',
        desc: 'Un podomètre et un graphique : placer un point, et voir la droite partir de l’origine.',
        action: 'Je trace la droite',
        minutes: 12,
      },
      coefficient: {
        slug: 'les-marcheurs',
        title: 'Les marcheurs',
        desc: 'Une durée, une distance : retrouver le coefficient de chaque marcheur.',
        action: 'Je trouve le coefficient',
        minutes: 12,
      },
      modeliser: {
        slug: 'le-refuge',
        title: 'Le refuge',
        desc: 'La pâte à crêpes du refuge : une situation de proportionnalité, une fonction linéaire.',
        action: 'Je modélise',
      },
      fiche: { desc: 'Les quatre méthodes, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'Une pompe et un bassin, comme au brevet : la fonction, un point, une durée.' },
    },
    practice: {
      nodes: [
        {
          key: 'lineaire',
          levels: [
            [1, 'image'],
            [1.15, 'image', 'reconnaitre'],
          ],
          names: ['Course : une image', 'Course : linéaire ou non ?'],
          edge: 'Reconnaître',
        },
        { key: 'droite', levels: [[1.1, 'point']], names: ['Course : un point de la droite'], edge: 'Tracer' },
        {
          key: 'coefficient',
          levels: [[1.1, 'coefficient']],
          names: ['Course : le coefficient'],
          edge: 'Diviser',
        },
        { key: 'modeliser', levels: [[1.15, 'antecedent']], names: ['Course : la bonne quantité'], edge: 'Modéliser' },
      ],
      summary: {
        levels: [
          [
            1.15,
            ['image', { key: 'lineaire' }],
            ['point', { key: 'droite' }],
            ['coefficient', { key: 'coefficient' }],
            ['antecedent', { key: 'modeliser' }],
          ],
          [
            1.3,
            ['reconnaitre', { key: 'lineaire' }],
            ['point', { key: 'droite' }],
            ['coefficient', { key: 'coefficient' }],
            ['antecedent', { key: 'modeliser' }],
          ],
        ],
        names: ['Course : toute la randonnée', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'Le lac',
      },
      notes: {
        lineaire: 'Une fonction linéaire s’écrit $f(x) = ax$ : un nombre qui multiplie $x$, et rien d’autre.',
        droite: 'Sa droite passe par l’origine : un autre point suffit pour la tracer.',
        coefficient: 'Le coefficient est l’image divisée par le nombre : $a = f(x) \\div x$.',
        modeliser: 'Une situation de proportionnalité se modélise par une fonction linéaire.',
      },
    },
  },
};
