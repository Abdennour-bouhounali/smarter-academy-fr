/**
 * THE EXERCISE FAMILIES of lesson `frequence-et-probabilite` — compiled into the 50 sheets of
 * `content/practice/3e/frequence-et-probabilite/` by `npm run lesson:build -- frequence-et-probabilite --only bank`.
 * Every answer is COMPUTED from the case, and is a whole number (a count, a bound, a percentage). Everyday
 * experiments with no money and no bet: a die, a spinning top, an urn, a playlist, a bus that is late — none of the
 * lesson's game (the stands of the school fair).
 */
const INT = 'Un nombre entier';
const PCT = 'Un nombre entier : le pourcentage, sans le signe %';
/** A whole number inside a formula, grouped by thousands. */
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const tex = (a, n) => `\\dfrac{${nb(a)}}{${nb(n)}}`;
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
/** A count, a bound. */
const intQ = (ask, value, more) => q({ ask, answer: value, result: String(value), ...more });
/** A frequency or a probability, in percent: `have` out of `total`. */
const pctQ = (ask, have, total, more = {}) =>
  intQ(ask, (100 * have) / total, {
    format: PCT,
    look: 'Une fréquence compare le nombre de sorties au nombre d’essais.',
    direction: 'Divise le nombre de sorties par le nombre d’essais, puis écris le résultat sur $100$.',
    right: `$${tex(have, total)} = ${tex((100 * have) / total, 100)}$, soit $${(100 * have) / total}\\,\\%$.`,
    wrong: 'Le dénominateur est le nombre d’essais, et la réponse est un pourcentage.',
    lines: [`$${tex(have, total)} = ${tex((100 * have) / total, 100)}$`, `$${(100 * have) / total}\\,\\%$`],
    seconds: 90,
    ...more,
  });

/** L1 — a numbered experiment simulated by a spreadsheet: its upper bound; one bound too many. */
const bornes = {
  title: 'Les bornes de la formule',
  tags: ['simulation', 'tableur'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Un jeu de société utilise un dé à huit faces numérotées de $1$ à $8$', 8],
    ['Une professeure tire au sort un élève parmi les $24$ élèves de sa classe, numérotés de $1$ à $24$', 24],
    ['Une application choisit au hasard un jour du mois de juin, du $1$ au $30$', 30],
    ['Un sac contient $12$ jetons numérotés de $1$ à $12$, indiscernables au toucher', 12],
    ['Une toupie a $5$ côtés égaux numérotés de $1$ à $5$', 5],
  ],
  build: ([text, n]) => ({
    statement: `${text}. Pour simuler ce tirage, un tableur tire un nombre entier au hasard entre deux bornes ; la plus petite est $1$.`,
    questions: [
      intQ('Quelle est la plus grande borne à écrire dans la formule ?', n, {
        look: 'Chaque issue doit avoir son nombre, et aucun nombre ne doit rester sans issue.',
        direction: 'Compte les issues du tirage : la formule tire autant de nombres.',
        right: `Le tirage a $${n}$ issues : la formule tire un nombre entre $1$ et $${n}$.`,
        wrong: 'La formule doit pouvoir donner chaque issue, et rien d’autre.',
        lines: [`$${n}$ issues : un nombre entre $1$ et $${n}$`],
        seconds: 30,
      }),
      intQ(
        `Par erreur, on écrit les bornes $0$ et $${n}$. Combien de nombres différents la formule peut-elle alors afficher ?`,
        n + 1,
        {
          look: 'Une formule de ce genre peut afficher ses deux bornes.',
          direction: `Compte tous les nombres entiers de $0$ à $${n}$, bornes comprises.`,
          right: `De $0$ à $${n}$, il y a $${n + 1}$ nombres : un de trop, le $0$ ne correspond à aucune issue.`,
          wrong: 'Les deux bornes comptent parmi les nombres possibles.',
          lines: [`de $0$ à $${n}$ : $${n} + 1 = ${n + 1}$ nombres`],
        },
      ),
    ],
  }),
};

/** L1 — hits out of throws: the frequency in percent, then the frequency of the contrary. */
const frequence = {
  title: 'Calculer une fréquence',
  tags: ['fréquence', 'pourcentage'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['Zoé lance $50$ fois une pièce : « pile » sort $27$ fois', 'de « pile »', 'de « face »', 27, 50],
    [
      'Un tableur simule $200$ lancers d’une pièce : « face » s’affiche $94$ fois',
      'de « face »',
      'de « pile »',
      94,
      200,
    ],
    [
      'Sur les $25$ derniers matins, le bus de Rayan a été en retard $7$ fois',
      'des matins avec retard',
      'des matins sans retard',
      7,
      25,
    ],
    [
      'Un programme tire $500$ fois une boule dans une urne, avec remise : la boule verte sort $135$ fois',
      'de la boule verte',
      'des autres boules',
      135,
      500,
    ],
    [
      'Inès lance $20$ fois une punaise : elle retombe $13$ fois la pointe en l’air',
      'de « pointe en l’air »',
      'de « pointe en bas »',
      13,
      20,
    ],
  ],
  build: ([text, one, other, hits, total]) => ({
    statement: `${text}.`,
    questions: [
      pctQ(`Quelle est la fréquence ${one}, en pourcentage ?`, hits, total),
      pctQ(`Quelle est la fréquence ${other}, en pourcentage ?`, total - hits, total, {
        look: 'Les deux fréquences se partagent tous les essais.',
        direction: 'Retire la première fréquence à $100\\,\\%$, ou compte les autres essais.',
        right: `$${total} - ${hits} = ${total - hits}$ essais : $${tex(total - hits, total)}$, soit $${(100 * (total - hits)) / total}\\,\\%$.`,
        lines: [
          `$${total} - ${hits} = ${total - hits}$`,
          `$${tex(total - hits, total)} = ${(100 * (total - hits)) / total}\\,\\%$`,
        ],
      }),
    ],
  }),
};

/** L2 — a draw with a colour simulated by a programme: the bound, the threshold. */
const couleur = {
  title: 'La borne et le seuil',
  tags: ['simulation', 'programme'],
  point: 'P1',
  points: '02',
  minutes: 4,
  cases: [
    ['Une roue est partagée en $8$ parts égales, dont $3$ bleues', 8, 3, 'bleu', 'les parts'],
    ['Une urne contient $10$ boules indiscernables au toucher, dont $4$ rouges', 10, 4, 'rouge', 'les boules'],
    ['Un sachet contient $12$ bonbons de même forme, dont $5$ à la fraise', 12, 5, 'fraise', 'les bonbons'],
    ['Une liste de lecture contient $20$ titres, dont $6$ de rap', 20, 6, 'rap', 'les titres'],
    [
      'Dans une classe de $25$ élèves, $9$ sont demi-pensionnaires ; on tire un élève au sort',
      25,
      9,
      'demi-pensionnaire',
      'les élèves',
    ],
  ],
  build: ([text, n, k, name, things]) => ({
    statement: `${text}. Pour simuler un tirage au hasard, un programme tire un nombre entier au hasard entre $1$ et une borne, puis affiche « ${name} » quand le nombre tiré est inférieur ou égal à un seuil.`,
    questions: [
      intQ('Quelle borne faut-il choisir ?', n, {
        look: `Tous ${things} ont autant de chances d’être tirés.`,
        direction: `Compte tous ${things} : le programme tire autant de nombres.`,
        right: `Un nombre pour chacun : le programme tire entre $1$ et $${n}$.`,
        wrong: `La borne compte tous ${things}, pas seulement ceux qui affichent « ${name} ».`,
        lines: [`un nombre entre $1$ et $${n}$`],
        seconds: 45,
      }),
      intQ('Quel seuil faut-il choisir ?', k, {
        look: `Le programme doit afficher « ${name} » avec les mêmes chances que le tirage.`,
        direction: `Compte ${things} qui donnent « ${name} » : il faut autant de nombres.`,
        right: `$${k}$ nombres sur $${n}$ affichent « ${name} » : ceux de $1$ à $${k}$.`,
        wrong: `Le seuil compte seulement ${things} qui donnent « ${name} ».`,
        lines: [`« ${name} » si le nombre tiré est $\\leqslant ${k}$`],
      }),
    ],
  }),
};

/** L2 — a great many simulated draws: where the frequency settles, how many times the event is expected. */
const stable = {
  title: 'Là où la fréquence se pose',
  tags: ['fréquence', 'probabilité'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['Une roue est partagée en $4$ parts égales, dont $1$ verte', 4, 1, 'du vert', 'le vert', 2000],
    [
      'Une urne contient $5$ boules indiscernables au toucher, dont $2$ noires ; chaque boule tirée est remise',
      5,
      2,
      'du noir',
      'le noir',
      1000,
    ],
    ['Une roue est partagée en $10$ parts égales, dont $3$ jaunes', 10, 3, 'du jaune', 'le jaune', 5000],
    [
      'Un sac contient $20$ jetons indiscernables au toucher, dont $7$ rouges ; chaque jeton tiré est remis',
      20,
      7,
      'du rouge',
      'le rouge',
      2000,
    ],
    ['Une roue est partagée en $25$ parts égales, dont $6$ bleues', 25, 6, 'du bleu', 'le bleu', 1000],
  ],
  build: ([text, n, k, of, it, draws]) => ({
    statement: `${text}. Un tableur simule $${nb(draws)}$ tirages.`,
    questions: [
      pctQ(`Autour de quel pourcentage la fréquence ${of} se stabilise-t-elle ?`, k, n, {
        look: 'Sur un très grand nombre d’essais, la fréquence se rapproche de la probabilité.',
        direction: 'Calcule la probabilité en comptant, puis écris-la en pourcentage.',
        wrong: 'La fréquence se stabilise autour de la probabilité : les cas favorables sur tous les cas.',
      }),
      intQ(`Environ combien de fois ${it} est-il attendu sur ces $${nb(draws)}$ tirages ?`, (draws * k) / n, {
        look: 'L’effectif attendu est la part des tirages que donne la probabilité.',
        direction: `Prends $${tex(k, n)}$ de $${nb(draws)}$.`,
        right: `$${tex(k, n)} \\times ${nb(draws)} = ${nb((draws * k) / n)}$ fois environ.`,
        wrong: 'Multiplie la probabilité par le nombre de tirages.',
        lines: [
          `$${nb(draws)} \\div ${n} = ${nb(draws / n)}$`,
          `$${k} \\times ${nb(draws / n)} = ${nb((draws * k) / n)}$`,
        ],
        seconds: 90,
      }),
    ],
  }),
};

/** L3 — a balanced experiment thrown many times: the expected count of a face, the gap of an observed count. */
const attendu = {
  title: 'L’effectif attendu',
  tags: ['modèle', 'effectif'],
  point: 'P3',
  points: '02',
  minutes: 5,
  cases: [
    ['un dé équilibré à six faces', 'chaque face est-elle attendue', 'Les faces ont toutes', 'faces', 6, 600, 4, 92],
    [
      'une toupie équilibrée à quatre côtés numérotés',
      'chaque côté est-il attendu',
      'Les côtés ont tous',
      'côtés',
      4,
      200,
      2,
      44,
    ],
    ['un dé équilibré à huit faces', 'chaque face est-elle attendue', 'Les faces ont toutes', 'faces', 8, 800, 7, 113],
    ['un dé équilibré à dix faces', 'chaque face est-elle attendue', 'Les faces ont toutes', 'faces', 10, 500, 3, 41],
    [
      'une roue équilibrée de cinq parts égales numérotées',
      'chaque part est-elle attendue',
      'Les parts ont toutes',
      'parts',
      5,
      600,
      1,
      131,
    ],
  ],
  build: ([text, askEach, share, pieces, faces, throws, face, seen]) => {
    const each = throws / faces;
    const gap = Math.abs(seen - each);
    return {
      statement: `On lance $${throws}$ fois ${text}.`,
      questions: [
        intQ(`Environ combien de fois ${askEach} ?`, each, {
          look: `${share} les mêmes chances : les lancers se partagent également.`,
          direction: `Divise le nombre de lancers par le nombre de ${pieces}.`,
          right: `$${throws} \\div ${faces} = ${each}$ fois environ.`,
          wrong: `Les lancers se partagent également entre les ${pieces}.`,
          lines: [`$${throws} \\div ${faces} = ${each}$`],
        }),
        intQ(`Le $${face}$ sort $${seen}$ fois. De combien cet effectif s’écarte-t-il de l’effectif attendu ?`, gap, {
          look: 'Un écart est une différence : il se compte en nombre de fois.',
          direction: 'Calcule la différence entre l’effectif observé et l’effectif attendu.',
          right: `L’écart est de $${gap}$ : un petit écart, que le hasard suffit à expliquer.`,
          wrong: 'Soustrais le plus petit des deux effectifs du plus grand.',
          lines: [`$${Math.max(seen, each)} - ${Math.min(seen, each)} = ${gap}$`],
        }),
      ],
    };
  },
};

/** L3 — an observed frequency against the probability: the frequency, then its gap in points. */
const ecart = {
  title: 'Fréquence observée et probabilité',
  tags: ['fréquence', 'probabilité'],
  point: 'P2',
  points: '02',
  minutes: 5,
  cases: [
    [
      'Une roue a $4$ parts égales, dont $1$ rouge. On la lance $200$ fois : le rouge sort $56$ fois',
      'du rouge',
      4,
      1,
      200,
      56,
    ],
    ['On lance $500$ fois une pièce équilibrée : « pile » sort $235$ fois', 'de « pile »', 2, 1, 500, 235],
    [
      'Une roue a $5$ parts égales, dont $2$ vertes. On la lance $50$ fois : le vert sort $24$ fois',
      'du vert',
      5,
      2,
      50,
      24,
    ],
    [
      'Une urne contient $10$ boules, dont $3$ bleues. Un programme simule $1\\,000$ tirages avec remise : le bleu sort $310$ fois',
      'du bleu',
      10,
      3,
      1000,
      310,
    ],
    [
      'Un sac contient $20$ jetons, dont $9$ noirs. Un tableur simule $200$ tirages avec remise : le noir sort $84$ fois',
      'du noir',
      20,
      9,
      200,
      84,
    ],
  ],
  build: ([text, of, n, k, throws, hits]) => {
    const f = (100 * hits) / throws;
    const p = (100 * k) / n;
    return {
      statement: `${text}.`,
      questions: [
        pctQ(`Quelle est la fréquence ${of}, en pourcentage ?`, hits, throws),
        intQ(
          `La probabilité est $${tex(k, n)}$. De combien de points de pourcentage la fréquence s’en écarte-t-elle ?`,
          Math.abs(f - p),
          {
            look: 'Pour comparer, la probabilité doit être écrite elle aussi en pourcentage.',
            direction: 'Écris la probabilité en pourcentage, puis calcule la différence avec la fréquence.',
            right: `$${tex(k, n)} = ${p}\\,\\%$ ; l’écart est de $${Math.abs(f - p)}$ ${Math.abs(f - p) > 1 ? 'points' : 'point'}.`,
            wrong: 'Soustrais le plus petit des deux pourcentages du plus grand.',
            lines: [`$${tex(k, n)} = ${p}\\,\\%$`, `$${Math.max(f, p)} - ${Math.min(f, p)} = ${Math.abs(f - p)}$`],
            seconds: 90,
          },
        ),
      ],
    };
  },
};

/** L4 — a short series and a long one of the same experiment: the long frequency, the gap of the short one. */
const deuxSeries = {
  title: 'Peu d’essais, beaucoup d’essais',
  tags: ['fréquence', 'stabilisation'],
  point: 'P2',
  points: '03',
  minutes: 6,
  cases: [
    ['Une roue a $4$ parts égales, dont $1$ verte', 'le vert', 4, 1, 20, 8, 2000, 520],
    ['On lance une pièce équilibrée', '« pile »', 2, 1, 10, 7, 1000, 490],
    ['Une roue a $5$ parts égales, dont $2$ rouges', 'le rouge', 5, 2, 25, 6, 5000, 2050],
    [
      'Une urne contient $10$ boules, dont $3$ jaunes ; chaque boule tirée est remise',
      'le jaune',
      10,
      3,
      20,
      9,
      2000,
      580,
    ],
    ['Une roue a $5$ parts égales, dont $1$ bleue', 'le bleu', 5, 1, 50, 16, 1000, 210],
  ],
  build: ([text, it, n, k, few, fewHits, many, manyHits]) => {
    const p = (100 * k) / n;
    const short = (100 * fewHits) / few;
    return {
      statement: `${text}. Un programme simule l’expérience : sur les $${few}$ premiers essais, ${it} sort $${fewHits}$ fois ; sur $${nb(many)}$ essais, ${it} sort $${nb(manyHits)}$ fois. La probabilité est $${tex(k, n)}$, soit $${p}\\,\\%$.`,
      questions: [
        pctQ(`Quelle est la fréquence observée sur les $${nb(many)}$ essais, en pourcentage ?`, manyHits, many),
        intQ(
          `Sur les $${few}$ premiers essais, de combien de points de pourcentage la fréquence s’écarte-t-elle de la probabilité ?`,
          Math.abs(short - p),
          {
            look: 'Sur peu d’essais, la fréquence peut être loin de la probabilité.',
            direction: `Calcule la fréquence sur les $${few}$ premiers essais, en pourcentage, puis sa différence avec $${p}\\,\\%$.`,
            right: `$${tex(fewHits, few)} = ${short}\\,\\%$ ; l’écart est de $${Math.abs(short - p)}$ points, bien plus que sur la longue série.`,
            wrong: 'Calcule d’abord la fréquence de la courte série, puis compare-la à la probabilité.',
            lines: [
              `$${tex(fewHits, few)} = ${short}\\,\\%$`,
              `$${Math.max(short, p)} - ${Math.min(short, p)} = ${Math.abs(short - p)}$`,
            ],
            seconds: 120,
          },
        ),
      ],
    };
  },
};

/** L4 — a die that may not be balanced: the expected count, the observed frequency of one face. */
const jugerDe = {
  title: 'Un dé à juger',
  tags: ['modèle', 'fréquence'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    ['Adam lance $1\\,200$ fois un dé à six faces', 6, 1200, 3, 324],
    ['Lou lance $200$ fois une toupie à quatre côtés numérotés', 4, 200, 1, 74],
    ['Un robot lance $500$ fois une toupie à cinq côtés numérotés', 5, 500, 5, 165],
    ['Nina lance $400$ fois un dé à huit faces', 8, 400, 2, 88],
    ['Un robot lance $2\\,000$ fois un dé à dix faces', 10, 2000, 7, 380],
  ],
  build: ([text, faces, throws, face, seen]) => {
    const each = throws / faces;
    return {
      statement: `${text}, pour savoir s’il faut croire au modèle « toutes les issues ont la même probabilité ». Le $${face}$ sort $${seen}$ fois.`,
      questions: [
        intQ(`Avec ce modèle, environ combien de fois le $${face}$ est-il attendu ?`, each, {
          look: 'Avec ce modèle, les issues se partagent également les lancers.',
          direction: 'Divise le nombre de lancers par le nombre d’issues.',
          right: `$${nb(throws)} \\div ${faces} = ${each}$ fois environ.`,
          wrong: 'Le modèle donne à chaque issue la même part des lancers.',
          lines: [`$${nb(throws)} \\div ${faces} = ${each}$`],
        }),
        pctQ(`Quelle est la fréquence observée du $${face}$, en pourcentage ?`, seen, throws, {
          right: `$${tex(seen, throws)} = ${(100 * seen) / throws}\\,\\%$, loin de la probabilité $${tex(1, faces)}$ du modèle : le modèle est mis en doute.`,
        }),
      ],
    };
  },
};

/** L5 — a model announced in real life, a sample: the expected count, the observed frequency. */
const annonce = {
  title: 'Un modèle annoncé',
  tags: ['modèle', 'fréquence'],
  point: 'P3',
  points: '04',
  minutes: 7,
  cases: [
    [
      'Le fabricant d’un jeu de cartes annonce que $20\\,\\%$ de ses paquets contiennent une carte brillante. Un club ouvre $150$ paquets : $27$ contiennent une carte brillante',
      'combien de paquets avec une carte brillante sont attendus',
      'des paquets avec une carte brillante',
      20,
      150,
      27,
    ],
    [
      'Une application annonce une lecture au hasard : chacun des $5$ albums d’une liste devrait revenir $20\\,\\%$ du temps. Sur $400$ titres joués, $132$ viennent du premier album',
      'combien de titres du premier album sont attendus',
      'des titres du premier album',
      20,
      400,
      132,
    ],
    [
      'Un générateur de codes doit tirer chaque chiffre de $0$ à $9$ avec la probabilité $10\\,\\%$. Sur $2\\,000$ chiffres tirés, le $7$ apparaît $220$ fois',
      'combien de $7$ sont attendus',
      'du $7$',
      10,
      2000,
      220,
    ],
    [
      'Dans un jeu vidéo, un coffre doit donner une potion avec la probabilité $25\\,\\%$. Sur $600$ coffres ouverts, Maël obtient $156$ potions',
      'combien de potions sont attendues',
      'des coffres avec une potion',
      25,
      600,
      156,
    ],
    [
      'Un feu est réglé pour être vert $50\\,\\%$ du temps. Sur $250$ passages à des heures prises au hasard, Lou le trouve vert $80$ fois',
      'combien de passages au vert sont attendus',
      'des passages au vert',
      50,
      250,
      80,
    ],
  ],
  build: ([text, expected, of, p, total, seen]) => ({
    statement: `${text}.`,
    questions: [
      intQ(`Avec le modèle annoncé, environ ${expected} ?`, (p * total) / 100, {
        look: 'L’effectif attendu est la part du total que donne la probabilité.',
        direction: 'Prends le pourcentage annoncé du nombre total d’essais.',
        right: `$${tex(p, 100)} \\times ${nb(total)} = ${nb((p * total) / 100)}$ environ.`,
        wrong: 'Multiplie la probabilité par le nombre d’essais.',
        lines: [`$${tex(p, 100)} \\times ${nb(total)} = ${nb((p * total) / 100)}$`],
        seconds: 90,
      }),
      pctQ(`Quelle est la fréquence observée ${of}, en pourcentage ?`, seen, total, { seconds: 120 }),
    ],
  }),
};

/** L5 — a programme that simulates an event: its probability in percent, its expected count. */
const programme = {
  title: 'Lire un programme de simulation',
  tags: ['simulation', 'programme'],
  point: 'P1',
  points: '04',
  minutes: 7,
  cases: [
    [20, 3, 400],
    [25, 4, 500],
    [50, 9, 1000],
    [8, 2, 1200],
    [40, 14, 2000],
  ],
  build: ([n, k, runs]) => ({
    statement: `Un programme répète $${nb(runs)}$ fois ces instructions : tirer un nombre aléatoire entre $1$ et $${n}$ ; si ce nombre est inférieur ou égal à $${k}$, ajouter $1$ au compteur « étoiles ».`,
    questions: [
      pctQ('À chaque répétition, quelle est la probabilité que le compteur augmente, en pourcentage ?', k, n, {
        look: 'Les nombres tirés ont tous autant de chances.',
        direction: 'Compte les nombres qui font augmenter le compteur, divise par le nombre de nombres possibles.',
        wrong: 'La probabilité compare les nombres qui conviennent à tous les nombres possibles.',
      }),
      intQ('Environ quelle valeur le compteur « étoiles » devrait-il afficher à la fin ?', (runs * k) / n, {
        look: 'Sur un grand nombre de répétitions, la fréquence est proche de la probabilité.',
        direction: `Prends $${tex(k, n)}$ de $${nb(runs)}$.`,
        right: `$${tex(k, n)} \\times ${nb(runs)} = ${nb((runs * k) / n)}$ environ.`,
        wrong: 'Multiplie la probabilité par le nombre de répétitions.',
        lines: [`$${nb(runs)} \\div ${n} = ${nb(runs / n)}$`, `$${k} \\times ${nb(runs / n)} = ${nb((runs * k) / n)}$`],
        seconds: 120,
      }),
    ],
  }),
};

export default {
  levels: {
    1: [bornes, frequence],
    2: [couleur, stable],
    3: [attendu, ecart],
    4: [deuxSeries, jugerDe],
    5: [annonce, programme],
  },
};
