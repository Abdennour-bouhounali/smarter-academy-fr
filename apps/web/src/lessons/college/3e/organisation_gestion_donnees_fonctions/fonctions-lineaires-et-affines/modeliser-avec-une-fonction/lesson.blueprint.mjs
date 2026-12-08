/**
 * THE SPEC of lesson `modeliser-avec-une-fonction` — its rules written ONCE. `npm run lesson:build --
 * modeliser-avec-une-fonction` compiles it into the knowledge sheets, the revision page, the exercise bank (with
 * `bank.blueprint.mjs`) and the GLUE of the flat lesson (`flat` part → index, routes, pack, config, world/index.js,
 * world/evidence.js, world/practice.js — scripts/lib/lessonGlue.mjs). Written by hand beside it: `world/yard.js`,
 * `world/places.js` (the road: two taxis, then Léa's kitchen), `world/waves.js` (the quick questions). Own numbers.
 */
export default {
  id: 'modeliser-avec-une-fonction',
  concept: {
    title: 'Une situation, une fonction',
    subtitle: 'écrire, comparer, choisir son outil',
    text: 'Un prix qui dépend d’une distance, un poids qui dépend d’un nombre de louches : on écrit la grandeur avec $x$. La formule obtenue est une fonction ; son tableau, son graphique et le calcul répondent alors aux questions.',
  },
  recall: {
    title: 'Image et antécédent',
    subtitle: '$f(4) = 13$',
    formula: 'f(x) = 2x + 5',
    text: 'L’image de 4 se calcule en remplaçant $x$ par 4. L’antécédent de 13 se trouve en résolvant $2x + 5 = 13$.',
    rule: {
      tag: 'Deux sens de lecture',
      lines: [
        'De $x$ vers $f(x)$ : on calcule une image.',
        'De $f(x)$ vers $x$ : on cherche un antécédent, en résolvant une équation.',
      ],
    },
    example: '$f(4) = 2 \\times 4 + 5 = 13$ ; et $2x + 5 = 21$ donne $x = 8$.',
    task: { ask: 'Avec $g(x) = 3x + 4$, calcule $g(6)$.', solution: ['$g(6) = 3 \\times 6 + 4 = 22$'] },
  },
  keys: [
    {
      id: 'formule',
      point: 'P1',
      kind: 'method',
      type: 'methodes',
      link: 'D’abord',
      card: { title: 'Écrire la formule', subtitle: 'ce qui est fixe, ce qui dépend de $x$' },
      sheet: {
        title: 'Exprimer une grandeur en fonction d’une autre',
        summary:
          'On choisit ce que désigne $x$, puis on sépare ce qui est fixe (compté une seule fois) de ce qui se répète à chaque unité (multiplié par $x$).',
        rule: 'f(x) = {{a}} \\times x + {{b}} \\quad \\text{à chaque unité : } {{a}} \\quad \\text{une seule fois : } {{b}}',
        hook: 'Une fois pour toutes : le nombre seul. À chaque fois : devant $x$',
        example: 'f(x) = 2x + 5',
        trap: 'Multiplier par $x$ ce qui n’est payé qu’une seule fois',
        exam: 'J’écris « Soit $x$ … » avec son unité, puis la formule, puis je la teste sur une valeur de l’énoncé',
        chip: 'f(x) = {{a}}x + {{b}}',
      },
      mistake: {
        title: 'La prise en charge multipliée',
        subtitle: '5 € au départ, puis 2 € par km',
        wrongText: 'Pour $x$ km, on écrit $f(x) = 5x + 2$.',
        why: 'Les 5 € ne sont payés qu’une fois ; ce sont les 2 € qui reviennent à chaque kilomètre. Pour 0 km, le compteur affiche déjà 5 €.',
        rightText: 'On écrit $f(x) = 2x + 5$.',
      },
      example: {
        title: 'Un rectangle de périmètre 20 cm',
        subtitle: 'son aire en fonction de sa largeur',
        formula: 'A(x) = x(10 - x)',
        text: 'Si la largeur mesure $x$ cm, la longueur mesure $10 - x$ cm, car largeur et longueur font ensemble la moitié du périmètre. L’aire est donc $A(x) = x(10 - x)$.',
      },
      quiz: [
        {
          q: 'Un plombier demande 30 € de déplacement, puis 40 € par heure. Pour $x$ heures :',
          options: ['$40x + 30$', '$30x + 40$', '$70x$'],
          why: 'Le déplacement est payé une fois ; chaque heure coûte 40 €.',
        },
        {
          q: 'Des tomates coûtent 3 € le kilo, sans rien d’autre. Pour $x$ kg :',
          options: ['$3x$', '$x + 3$', '$3x + 3$'],
          why: 'Rien n’est fixe : le prix est proportionnel à la masse.',
        },
      ],
    },
    {
      id: 'comparer',
      point: 'P2',
      kind: 'method',
      type: 'methodes',
      link: 'Ensuite',
      card: { title: 'Comparer deux tarifs', subtitle: 'un graphique ou une équation' },
      sheet: {
        title: 'Comparer deux situations affines',
        summary:
          'On écrit les deux formules avec le même $x$. Sur le graphique, la droite la plus basse est le tarif le moins cher ; le point où les droites se croisent donne le même prix. Par le calcul, ce point se trouve en résolvant $f(x) = g(x)$.',
        rule: 'f(x) = g(x) \\quad \\text{donne la valeur de } {{x}} \\text{ où les deux tarifs sont égaux}',
        hook: 'Avant le croisement, l’un ; après, l’autre',
        example: '2x + 5 = 3x \\Rightarrow x = 5',
        trap: 'Annoncer qu’un tarif est « le meilleur » sans dire pour quelles valeurs de $x$',
        exam: 'Je résous l’équation, puis je conclus en deux phrases : avant cette valeur, après cette valeur',
        chip: 'f(x) = g(x)',
      },
      mistake: {
        title: 'Un seul essai pour conclure',
        subtitle: '$f(x) = 2x + 5$ et $g(x) = 3x$',
        wrongText: 'Pour 2 km, $g$ donne 6 € et $f$ donne 9 € : le tarif $g$ est toujours le moins cher.',
        why: 'Un essai ne dit rien des autres distances. Pour 10 km, $g$ donne 30 € et $f$ donne 25 € : c’est l’inverse.',
        rightText: 'Les deux prix sont égaux pour 5 km : $g$ est moins cher avant, $f$ après.',
      },
      example: {
        title: 'Deux abonnements',
        subtitle: '9 € la partie, ou 35 € puis 4 €',
        formula: '9x = 4x + 35 \\Rightarrow 5x = 35 \\Rightarrow x = 7',
        text: 'Les deux formules coûtent le même prix pour 7 parties. Pour moins de 7 parties, sans carte ; pour plus de 7 parties, avec la carte.',
      },
      quiz: [
        {
          q: '$f(x) = 2x + 12$ et $g(x) = 5x$ sont égales pour :',
          options: ['$x = 4$', '$x = 12$', '$x = 6$'],
          why: '$2x + 12 = 5x$ donne $12 = 3x$, donc $x = 4$.',
        },
        {
          q: 'Sur un graphique, la droite de $f$ est en dessous de celle de $g$ après $x = 6$. Alors, après 6 :',
          options: ['le tarif $f$ est le moins cher', 'le tarif $g$ est le moins cher', 'les deux prix sont égaux'],
          why: 'La droite la plus basse donne les prix les plus petits.',
        },
      ],
    },
    {
      id: 'choisir',
      point: 'P3',
      kind: 'method',
      type: 'methodes',
      link: 'Et pour finir',
      card: { title: 'Choisir son outil', subtitle: 'tableau, graphique ou calcul' },
      sheet: {
        title: 'Résoudre un problème avec une fonction',
        summary:
          'Le tableau répond tout de suite si la valeur y figure. Le graphique montre l’allure et donne une valeur approchée. Le calcul donne la valeur exacte, pour n’importe quel nombre.',
        rule: '\\text{tableau : lire} \\quad \\text{graphique : estimer} \\quad \\text{calcul : } {{\\text{être sûr}}}',
        hook: 'Je regarde d’abord si la réponse est déjà écrite',
        example: '30x + 250 = 610 \\Rightarrow 30x = 360 \\Rightarrow x = 12',
        trap: 'Donner comme exacte une valeur lue sur un graphique',
        exam: 'Je dis quel outil j’utilise, et je réponds par une phrase avec l’unité',
        chip: '\\text{lire, estimer, calculer}',
      },
      mistake: {
        title: 'Une lecture prise pour exacte',
        subtitle: 'la droite passe « à peu près » à 12',
        wrongText: 'Sur le graphique, on lit environ 12 : on répond « exactement 12 » sans calculer.',
        why: 'Une lecture graphique est approchée : seule l’équation, ou un tableau qui contient la valeur, permet d’affirmer.',
        rightText: 'On lit environ 12, puis on vérifie : $30 \\times 12 + 250 = 610$.',
      },
      example: {
        title: 'La balance et son bol',
        subtitle: '$p(x) = 30x + 250$',
        formula: '30x + 250 = 610 \\Rightarrow x = 12',
        text: 'Le bol pèse 250 g, chaque louche ajoute 30 g. Pour que la balance affiche 610 g, on résout l’équation : il faut 12 louches.',
      },
      quiz: [
        {
          q: 'Le tableau de $f$ donne $f(4) = 17$. Pour connaître l’image de 4, le plus rapide est :',
          options: ['lire le tableau', 'tracer le graphique', 'résoudre une équation'],
          why: 'La valeur est déjà écrite dans le tableau.',
        },
        {
          q: 'On veut la valeur exacte de $x$ telle que $4x + 7 = 95$. On choisit :',
          options: ['le calcul', 'une lecture sur le graphique', 'un essai au hasard'],
          why: 'Le calcul donne $4x = 88$, donc $x = 22$, sans approximation.',
        },
      ],
    },
  ],
  takeaway: {
    subtitle: 'trois gestes',
    text: 'J’écris la grandeur avec $x$, je compare deux formules par leur graphique ou par une équation, je choisis l’outil qui répond à la question.',
    note: 'Ce qui est fixe ne multiplie jamais $x$.',
  },
  revision: {
    examples: [
      {
        tag: 'Écrire la formule',
        lines: [
          'Un taxi demande 5 € de prise en charge, puis 2 € par kilomètre.',
          'Soit $x$ le nombre de kilomètres : $f(x) = 2x + 5$.',
          'Pour 8 km : $f(8) = 2 \\times 8 + 5 = 21$ €.',
        ],
      },
      {
        tag: 'Comparer',
        lines: [
          'Un autre taxi demande 3 € par kilomètre : $g(x) = 3x$.',
          'Même prix : $2x + 5 = 3x$, donc $x = 5$.',
          'Avant 5 km, $g$ est le moins cher ; après 5 km, c’est $f$.',
        ],
      },
      {
        tag: 'Une situation',
        lines: [
          'Avec 29 €, jusqu’où va le premier taxi ?',
          '$2x + 5 = 29$, donc $2x = 24$ et $x = 12$.',
          'Avec 29 €, il parcourt 12 km.',
        ],
      },
    ],
    exercises: [
      {
        title: 'Une formule',
        level: 1,
        ask: 'Une salle demande 15 € d’inscription, puis 6 € par séance. Écris le prix $p(x)$ pour $x$ séances.',
        solution: ['$p(x) = 6x + 15$'],
      },
      {
        title: 'Une image',
        level: 1,
        ask: 'Avec $p(x) = 6x + 15$, combien paie-t-on pour 9 séances ?',
        solution: ['$p(9) = 6 \\times 9 + 15 = 69$ : on paie 69 €.'],
      },
      {
        title: 'Le même prix',
        level: 2,
        ask: 'Pour quelle valeur de $x$ a-t-on $4x + 18 = 7x$ ?',
        solution: ['On retire $4x$ : $18 = 3x$.', '$x = 6$'],
      },
      {
        title: 'Deux tarifs',
        level: 3,
        ask: 'Tarif A : 8 € la séance. Tarif B : 24 € puis 5 € la séance. À partir de combien de séances le tarif B est-il le moins cher ?',
        solution: [
          '$8x = 5x + 24$ donne $3x = 24$, donc $x = 8$.',
          'À partir de 9 séances, le tarif B est le moins cher.',
        ],
      },
      {
        title: 'Un antécédent',
        level: 4,
        ask: 'Un réservoir contient $v(x) = 40x + 120$ litres au bout de $x$ minutes. Quand contient-il 600 L ?',
        solution: ['$40x + 120 = 600$', '$40x = 480$, donc $x = 12$.', 'Au bout de 12 minutes.'],
      },
      {
        title: 'Un problème',
        level: 5,
        ask: 'Un rectangle a pour périmètre 24 cm et pour largeur $x$ cm. Exprime son aire $A(x)$, puis calcule-la pour $x = 4$.',
        solution: [
          'Largeur et longueur font ensemble 12 cm : la longueur mesure $12 - x$.',
          '$A(x) = x(12 - x)$',
          '$A(4) = 4 \\times 8 = 32$ : l’aire est 32 cm².',
        ],
      },
    ],
    brevet:
      'un problème de tarifs se rédige en trois temps — les deux formules avec le même $x$, l’équation ou la lecture du graphique, puis une conclusion qui dit pour quelles valeurs chaque tarif est le plus avantageux.',
    next: 'La dernière étape du chapitre : « Vers le brevet », la révision rapide des fonctions linéaires et affines.',
  },
  flat: {
    // « En route pour la fête » on kit2d since 2026-12-08 (its story: world/story.js — the blue taxi, the dance floor,
    // the guests' two taxis, the garden's candles); « Le monde réglable » stays at `?monde=reglable` (world/places.js)
    world: 'party-road',
    keep: { reglable: 'tunable-world' },
    worldName: 'En route pour la fête',
    emoji: '🚕',
    minutes: 60,
    description:
      'Exprimer une grandeur en fonction d’une autre par une formule ; comparer deux situations affines par un graphique ou une équation ; choisir entre tableau, graphique et calcul pour résoudre un problème.',
    exclude: ['Le coefficient directeur lu sur la droite (leçon « Fonction affine »)', 'Les pourcentages d’évolution'],
    modules: {
      warm: { desc: 'Six questions éclair : une image, un antécédent, un tableau de valeurs.' },
      formule: {
        slug: 'ecrire-la-formule',
        title: 'La piste de danse',
        desc: 'Une guirlande de 10 m autour de la piste : tirer le piquet, lire l’aire, puis l’écrire avec $x$.',
        action: 'J’écris la formule',
        minutes: 15,
      },
      comparer: {
        slug: 'comparer-deux-tarifs',
        title: 'Quel taxi pour mes invités ?',
        desc: 'Deux taxis sur un même graphique : chaque invité dans le moins cher, et la distance où les prix sont égaux.',
        action: 'Je compare deux tarifs',
        minutes: 15,
      },
      choisir: {
        slug: 'choisir-son-outil',
        title: 'Les bougies du jardin',
        desc: 'Une bougie qui fond : tableau, graphique ou calcul — choisir l’outil qui répond exactement.',
        action: 'Je choisis mon outil',
      },
      fiche: { desc: 'Les trois méthodes, un exemple pas à pas, les pièges, les mots.' },
      problem: { desc: 'Deux formules d’un club, comme au brevet : la formule, le même prix, le budget.' },
    },
    practice: {
      nodes: [
        {
          key: 'formule',
          levels: [
            [1, 'formule'],
            [1.15, 'formule', 'image'],
          ],
          names: ['Course : des mots à la formule', 'Course : la formule, puis le prix'],
          edge: 'Écrire',
        },
        {
          key: 'comparer',
          levels: [
            [1, 'meme'],
            [1.15, 'meme', 'image'],
          ],
          names: ['Course : le même prix', 'Course : deux tarifs'],
          edge: 'Comparer',
        },
        { key: 'choisir', levels: [[1.1, 'antecedent']], names: ['Course : la bonne valeur'], edge: 'Choisir' },
      ],
      summary: {
        levels: [
          [1.15, ['formule', { key: 'formule' }], ['meme', { key: 'comparer' }], ['antecedent', { key: 'choisir' }]],
          [1.3, ['image', { key: 'formule' }], ['meme', { key: 'comparer' }], ['antecedent', { key: 'choisir' }]],
        ],
        names: ['Course : toute la route', 'Course : au rythme du brevet'],
        title: 'Défi du brevet',
        text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
        edge: 'La fête',
      },
      notes: {
        formule: 'Ce qui est fixe reste seul ; ce qui se répète à chaque unité multiplie $x$.',
        comparer:
          'Les deux tarifs sont égaux quand $f(x) = g(x)$ ; la droite la plus basse est le tarif le moins cher.',
        choisir: 'Le tableau pour lire, le graphique pour estimer, le calcul pour être sûr.',
      },
    },
  },
};
