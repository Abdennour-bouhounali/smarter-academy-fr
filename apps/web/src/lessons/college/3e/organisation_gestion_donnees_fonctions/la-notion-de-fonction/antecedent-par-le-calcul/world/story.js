/**
 * « Une semaine à la neige » — the STORY of `antecedent-par-le-calcul` in its flat world `snow-week` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_ANTECEDENT_PAR_LE_CALCUL.md. A week of
 * winter holidays at a ski resort: Zéro and his friends rent skis, throw snowballs with the snow park's catapult and
 * watch the snow pile up at night on the chalet's terrace. The opening question — mum paid 39 € for the skis (7 € a day,
 * 4 € of insurance once): how many days? (5, by 7x + 4 = 39) — is proved at the end as a brevet copy.
 * THREE places, one learning point each:
 *   A « La location »    the ANTECEDENT BY AN EQUATION (P1): the till prices f(x) = 7x + 4; a receipt's amount is sent
 *                         BACK through it — he lays copies of the inverse steps on the return track (the last step undone
 *                         first), then writes the equation line by line;
 *   B « La catapulte »   the ANTECEDENTS OF 0 BY A PRODUCT (P2): the snowball's height h(x) = 0,5x(6 − x); Noé walks
 *                         his bucket along the snow, the two factors shown as gauges: the ball is at 0 m where ONE
 *                         factor is 0;
 *   C « Le chalet »      a READING CHECKED BY A CALCULATION (P3): the snow on the terrace d(x) = 0,5x + 3 (cm, x hours);
 *                         a time read on the graph is given back to the formula: exact or not.
 * Every number is computed again by `story.test.js`. Rules: a wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas. PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/(\d) (cm|m|h|€)(?![\wÀ-ÿ])/g, '$1 $2')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

/** The numbers of the story, re-computed by `story.test.js`. */
// the rental: 7 € a day, 4 € of insurance once — f(x) = 7x + 4 for x days
export const RENT = { a: 7, b: 4 };
// the catapult's snowball: h(x) = k·x(r − x) metres high, x metres from the catapult (it leaves the snow, lands at r)
export const BALL = { k: 0.5, r: 6 };
// the snow on the terrace: d(x) = 0,5x + 3 centimetres, x hours after the snow starts (3 cm already there)
export const SNOW = { a: 0.5, b: 3 };

const STORY0 = {
  title: 'Une semaine à la neige',
  subtitle: 'Des vacances d’hiver à la station',
  lead: '🎿 Une semaine à la neige',
  hello:
    'Cette semaine, je pars à la montagne avec mes amis ! Location des skis, bataille de boules de neige, et une nuit au chalet.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Maman a payé 39 € pour louer tes skis : 7 € par jour, plus 4 € d’assurance une seule fois. Combien de jours dure la location ?',
    answers: [
      ['five', '5 jours'],
      ['six', '6 jours'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour la station !',
    right: 'five',
    key: 'remonter',
    closeSay: 'Dernière étape : le ticket de maman, comme au brevet. Tu as maintenant tout pour le prouver.',
    problem: {
      ask: 'La location des skis coûte $f(x) = 7x + 4$ euros pour $x$ jours. Maman a payé 39 €. 1) Écris l’équation qui donne le nombre de jours. 2) Résous-la. 3) Conclus.',
      lines: [
        '$7x + 4 =$ [[39]].',
        '$7x =$ [[35]], donc $x =$ [[5]].',
        'La location dure [[5 jours|6 jours|5,6 jours]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant de partir, on vérifie ce que tu sais déjà : résoudre une équation, les mots image et antécédent, un produit nul. On commence doucement.',
    topics: {
      equation: {
        name: 'Résoudre une équation du premier degré',
        path: '/courses/college/3e/nombres_calculs/mettre-un-probleme-en-equation',
      },
      mots: {
        name: 'Image et antécédent',
        path: '/courses/college/3e/organisation_gestion_donnees_fonctions/notion-de-fonction',
      },
      produit: {
        name: 'Un produit nul',
        path: '/courses/college/3e/nombres_calculs/equation-produit-nul',
      },
    },
    questions: [
      {
        topic: 'equation',
        q: '$x + 5 = 12$ donne…',
        right: '$x = 7$',
        wrong: [
          ['$x = 17$', '17, c’est $12 + 5$ : on enlève 5 des deux côtés.'],
          ['$x = 60$', '60, c’est $12 \\times 5$ : le 5 est ajouté, pas multiplié.'],
        ],
      },
      {
        topic: 'mots',
        q: '$f(3) = 10$. Dans cette égalité, l’antécédent est…',
        right: '$3$',
        wrong: [
          ['$10$', '10 est ce que donne la fonction : c’est l’image.'],
          ['$30$', '$f(3)$ n’est pas un produit : $f$ est le nom de la fonction.'],
        ],
      },
      {
        topic: 'produit',
        q: '$a \\times b = 0$ et $a = 4$. Alors…',
        right: '$b = 0$',
        wrong: [
          ['$b = 4$', 'Avec $b = 4$, le produit vaut $4 \\times 4 = 16$.'],
          ['$b = -4$', 'Avec $b = -4$, le produit vaut $4 \\times (-4) = -16$.'],
        ],
      },
      {
        topic: 'equation',
        q: '$3x = 21$ donne…',
        right: '$x = 7$',
        wrong: [
          ['$x = 63$', '63, c’est $21 \\times 3$ : on divise par 3, on ne multiplie pas.'],
          ['$x = 18$', '18, c’est $21 - 3$ : $3x$ veut dire $3 \\times x$.'],
        ],
      },
      {
        topic: 'equation',
        q: '$2x - 1 = 9$ donne…',
        right: '$x = 5$',
        wrong: [
          ['$x = 4$', '4, c’est $(9 - 1) \\div 2$ : le 1 est enlevé, il faut l’ajouter des deux côtés.'],
          ['$x = 10$', '10, c’est $2x$ : il reste à diviser par 2.'],
        ],
      },
      {
        topic: 'mots',
        q: 'Avec $f(x) = x + 2$, l’antécédent de 12 est…',
        right: '$10$',
        wrong: [
          ['$14$', '14, c’est $f(12)$ : l’image de 12, pas son antécédent.'],
          ['$12$', '$f(12) = 14$, pas 12 : cherche le nombre qui DONNE 12.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'location',
      name: 'La location',
      icon: '🎿',
      key: 'remonter',
      module: 1,
      set: {
        fn: RENT,
        demo: 3, // the till run forwards once, for a customer who says his days
        receipt: 46, // the receipt sent back through the till: 6 days
        // the tiles of the return track: the inverse steps and their look-alikes
        tiles: [
          { id: 'm4', op: 'minus', n: 4 },
          { id: 'd7', op: 'div', n: 7 },
          { id: 'p4', op: 'plus', n: 4 },
          { id: 't7', op: 'times', n: 7 },
        ],
        predict: [60, 25, 74],
        fake: 30, // 7x + 4 = 30: x = 26/7, not a whole number of days
        hugo: { price: 46, says: 7 }, // 46 ÷ 7 ≈ 6,6 → « 7 days »: the insurance forgotten
        dire: [
          r('Trouver l’antécédent de 46, c’est résoudre $7x + 4 = 46$'),
          w(
            'Trouver l’antécédent de 46, c’est calculer $7 \\times 46 + 4$',
            'Ce calcul donne l’image de 46 : le prix de 46 jours de location.',
            'image',
          ),
          w(
            'Trouver l’antécédent de 46, c’est résoudre $7x = 46$',
            'Le ticket compte aussi les 4 € d’assurance : ils sont dans les 46 €.',
            'fee',
          ),
        ],
        fakeWhy: [
          r('Ce ticket ne vient pas de cette caisse : aucun nombre entier de jours ne donne 30 €'),
          w('4 jours : on arrondit', 'Quatre jours coûtent $7 \\times 4 + 4 = 32$ €, pas 30 €.', 'whole'),
          w('26 jours', '26 jours coûteraient bien plus : il reste à diviser par 7.', 'order'),
        ],
        hugoWhy: [
          r('Il a oublié l’assurance : il fallait d’abord enlever 4'),
          w('Il a mal arrondi', 'Même sans arrondir, $46 \\div 7$ compte l’assurance comme des jours.', 'fee'),
          w('Rien : 7 jours, c’est juste', 'Sept jours coûtent $7 \\times 7 + 4 = 53$ €, pas 46 €.', 'fee'),
        ],
        copy: {
          ask: 'Au parc de luge, $g(x) = 6x - 5$ est le prix en euros de $x$ heures de luge, avec un bon de réduction de 5 €. 1) Écris l’équation qui donne l’antécédent de 43. 2) Résous-la.',
          lines: ['$6x - 5 = 43$, donc $6x =$ [[48]].', '$x =$ [[8]].', 'L’antécédent de 43 par $g$ est [[8]].'],
        },
      },
    },
    {
      id: 'catapulte',
      name: 'La catapulte',
      icon: '❄️',
      key: 'produit',
      module: 2,
      set: {
        ball: BALL,
        // the catapult tightened, then loosened: where to put the bucket? (the landing, announced before the throw)
        predict: [
          { k: 0.25, r: 8 },
          { k: 0.5, r: 5 },
        ],
        // thrown from the top of the snow hill (4 m): h(x) = 0,5(x + 2)(4 − x)
        hill: { k: 0.5, p: 2, r: 4 },
        hugo: { says: 6 },
        dire: [
          r('Un produit est nul quand l’un de ses facteurs est nul'),
          w(
            'Un produit est nul quand tous ses facteurs sont nuls',
            'À 6 m, seul le facteur $6 - x$ vaut 0, et la boule est bien dans la neige.',
            'onezero',
          ),
          w(
            'Un produit est nul seulement quand $x = 0$',
            'Le seau à 6 m l’a montré : la boule y est aussi à 0 m.',
            'onezero',
          ),
        ],
        hillWhy: [
          r('Les antécédents de 0 sont $-2$ et $4$ : la boule tombe à 4 m, et $-2$ est derrière la butte'),
          w('Le seul antécédent de 0 est 4', 'Le facteur $x + 2$ s’annule aussi : pour $x = -2$.', 'onezero'),
          w('Les antécédents de 0 sont 2 et 4', 'Avec $x = 2$, $x + 2$ vaut 4, pas 0.', 'sign'),
        ],
        hugoWhy: [
          r('Il a oublié le facteur $x$ : $x = 0$ annule aussi le produit'),
          w('Il s’est trompé : c’est $x = -6$', 'Avec $x = -6$, le facteur $6 - x$ vaut 12, pas 0.', 'sign'),
          w('Rien : 6 est le seul antécédent de 0', 'Regarde le facteur $x$ : il vaut 0 quand $x = 0$.', 'onezero'),
        ],
        copy: {
          ask: 'On considère la fonction $h$ définie par $h(x) = (x - 4)(2x + 6)$. Détermine les antécédents de 0 par $h$.',
          lines: [
            '$h(x) = 0$ quand $x - 4 = 0$ ou $2x + 6 = 0$.',
            '$x =$ [[4]] ou $x =$ [[-3]].',
            'Les antécédents de 0 par $h$ sont 4 et [[-3]].',
          ],
        },
      },
    },
    {
      id: 'chalet',
      name: 'Le chalet',
      icon: '🏠',
      key: 'verifier',
      module: 3,
      set: {
        snow: SNOW,
        tom: { y: 7, read: 8 }, // exact: d(8) = 7
        lina: { y: 6.2, read: 6.5 }, // approximate: d(6,5) = 6,25
        predict: [8, 5], // the hour of 8 cm, then of 5 cm, announced by a calculation, then the night runs
        hugo: { y: 7, read: 9 }, // d(9) = 7,5: a reading not checked
        dire: [
          r('Pour vérifier un antécédent lu, on calcule l’image du nombre lu'),
          w(
            'Pour vérifier un antécédent lu, on relit la courbe de plus près',
            'Une courbe se lit toujours à peu près : seul le calcul dit si c’est exact.',
            'trust',
          ),
          w(
            'Pour vérifier un antécédent lu, on calcule l’image de 7',
            '$d(7)$ est la hauteur de neige au bout de 7 h : ce n’est pas la lecture de Tom.',
            'image',
          ),
        ],
        linaWhy: [
          r('Approchée : $d(6{,}5) = 6{,}25$, pas $6{,}2$'),
          w(
            'Exacte : elle l’a lu sur la courbe',
            'La courbe se lit à peu près : regarde ton calcul de $d(6{,}5)$.',
            'trust',
          ),
          w(
            'Exacte : $6{,}25$ et $6{,}2$, c’est pareil',
            'La moindre différence suffit : $6{,}2$ n’est pas $6{,}25$.',
            'trust',
          ),
        ],
        hugoWhy: [
          r('Il n’a pas vérifié : $d(9) = 7{,}5$, pas 7'),
          w('Rien : la courbe ne ment pas', 'Calcule $d(9)$ : la neige est alors à $7{,}5$ cm.', 'trust'),
          w(
            'Il aurait dû calculer $d(7)$',
            '$d(7)$ donne la neige au bout de 7 h : on calcule l’image du nombre LU, ici 9.',
            'image',
          ),
        ],
        copy: {
          ask: 'On considère $f(x) = 2x + 7$. Sur sa courbe, Léna lit que l’antécédent de 19 est 6, et que celui de 15 est $3{,}5$. Vérifie ses deux lectures par le calcul.',
          lines: [
            '$f(6) = 2 \\times 6 + 7 =$ [[19]] : la lecture est [[exacte|approchée]].',
            '$f(3{,}5) =$ [[14]] : 3,5 [[n’est qu’une valeur approchée|est la valeur exacte]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7) ──
  windows: {
    remonter: {
      icon: '🎿',
      title: 'L’antécédent par une équation',
      idea: 'Pour trouver l’antécédent d’un nombre $b$ par une fonction $f$, on résout l’équation $f(x) = b$. Avec une fonction affine, on défait les calculs dans l’ordre inverse : la dernière étape d’abord.',
      formula: '7x + 4 = 46 \\iff 7x = 42 \\iff x = 6',
      method: [
        'J’écris l’équation $f(x) = b$.',
        'Je la résous ligne par ligne : j’enlève le nombre ajouté, puis je divise.',
        'Je vérifie : l’image de la solution doit redonner $b$.',
      ],
      trap: 'Calculer $f(46)$ au lieu de résoudre $f(x) = 46$ : on trouve une image, pas un antécédent. Et défaire dans le mauvais ordre : $46 \\div 7 - 4$ n’est pas 6.',
      exam: {
        ask: 'Avec $f(x) = 3x + 8$, trouve l’antécédent de 29.',
        answer: ['$3x + 8 = 29$, donc $3x = 21$, donc $x = 7$.', 'Vérification : $f(7) = 29$.'],
      },
      short: '$f(x) = b$, résolue ligne par ligne',
      lab: { kind: 'rent' },
    },
    produit: {
      icon: '❄️',
      title: 'Les antécédents de 0 par un produit',
      idea: 'Quand une fonction est donnée sous forme de produit, ses antécédents de 0 sont les nombres qui annulent UN des facteurs : un produit est nul quand l’un de ses facteurs est nul.',
      formula: '0{,}5x(6 - x) = 0 \\iff x = 0 \\ \\text{ou}\\ 6 - x = 0',
      method: [
        'J’écris que le produit est nul : $h(x) = 0$.',
        'J’écris : un facteur égale 0, ou l’autre facteur égale 0.',
        'Je résous chaque petite équation : chaque solution est un antécédent de 0.',
      ],
      trap: 'Oublier un facteur : $x(6 - x) = 0$ a DEUX solutions, 0 et 6. Et le signe : $6 - x = 0$ donne $x = 6$, pas $-6$.',
      exam: {
        ask: 'Trouve les antécédents de 0 par $h(x) = (x - 5)(x + 3)$.',
        answer: ['$x - 5 = 0$ ou $x + 3 = 0$.', 'Les antécédents de 0 sont 5 et $-3$.'],
      },
      short: 'un facteur nul suffit',
      lab: { kind: 'zero' },
    },
    verifier: {
      icon: '🏠',
      title: 'Vérifier une lecture par le calcul',
      idea: 'Un antécédent lu sur une courbe n’est qu’une lecture. Pour savoir s’il est exact, on calcule l’image du nombre lu : si elle redonne le nombre de départ, la lecture est exacte ; sinon, elle n’est qu’approchée, et l’équation donne la valeur exacte.',
      formula: 'd(8) = 0{,}5 \\times 8 + 3 = 7 \\ \\checkmark',
      method: [
        'Je prends le nombre lu sur l’axe horizontal.',
        'Je calcule son image avec l’expression.',
        'Même nombre : la lecture est exacte. Sinon : je résous l’équation.',
      ],
      trap: 'Croire la courbe sur parole : on lit 9 pour 7 cm, mais $d(9) = 7{,}5$. Et calculer l’image du mauvais nombre : c’est le nombre LU qu’on donne à la fonction.',
      exam: {
        ask: 'Avec $f(x) = 2x + 7$, on lit que l’antécédent de 19 est 6. Vérifie.',
        answer: ['$f(6) = 2 \\times 6 + 7 = 19$ : la lecture est exacte.'],
      },
      short: 'on calcule l’image du nombre lu',
      lab: { kind: 'check' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    image: { name: 'L’image calculée à la place de l’antécédent' },
    fee: { name: 'Le nombre ajouté oublié avant de diviser' },
    order: { name: 'Les calculs défaits dans le mauvais ordre' },
    whole: { name: 'Une solution non entière arrondie dans une situation qui compte' },
    onezero: { name: 'Un seul facteur annulé, alors que chacun donne un antécédent' },
    sign: { name: 'Le signe d’une solution changé' },
    trust: { name: 'Une lecture de courbe crue sans être vérifiée' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des carnets, puis le ticket de maman.',
    questions: [
      {
        key: 'remonter',
        q: '$f(x) = 4x$. L’antécédent de 28 est…',
        right: '$7$',
        wrong: [
          ['$112$', '112, c’est $f(28)$ : l’image de 28.'],
          ['$24$', '24, c’est $28 - 4$ : $4x$ veut dire $4 \\times x$.'],
        ],
      },
      {
        key: 'remonter',
        q: '$g(x) = 3x + 8$. L’antécédent de 29 est…',
        right: '$7$',
        wrong: [
          ['$95$', '95, c’est $g(29)$ : l’image de 29.'],
          ['$\\frac{37}{3}$', 'C’est $(29 + 8) \\div 3$ : le 8 est ajouté, on l’enlève.'],
        ],
      },
      {
        key: 'produit',
        q: '$(x - 5)(x + 3) = 0$ donne…',
        right: '$x = 5$ ou $x = -3$',
        wrong: [
          ['$x = -5$ ou $x = 3$', 'Avec $x = -5$, $x - 5$ vaut $-10$, pas 0.'],
          ['$x = 5$ seulement', 'Le facteur $x + 3$ s’annule aussi.'],
        ],
      },
      {
        key: 'produit',
        q: '$h(x) = x(x - 9)$. Les antécédents de 0 sont…',
        right: '$0$ et $9$',
        wrong: [
          ['$9$ seulement', 'Le facteur $x$ vaut 0 quand $x = 0$.'],
          ['$0$ et $-9$', 'Avec $x = -9$, $x - 9$ vaut $-18$.'],
        ],
      },
      {
        key: 'verifier',
        q: 'On lit que l’antécédent de 13 par $f(x) = 2x + 5$ est 4.',
        right: 'C’est exact : $f(4) = 13$',
        wrong: [
          ['C’est approché : une courbe n’est jamais exacte', 'Le calcul peut le dire : calcule $f(4)$.'],
          ['On ne peut pas savoir', 'On peut : on calcule l’image du nombre lu.'],
        ],
      },
    ],
    // four notebooks: a calculation, its conclusion — each choice a reason
    sort: [
      {
        key: 'remonter',
        text: '🎿 Pour l’antécédent de 32 par $f(x) = 7x + 4$, Inès écrit $7x = 28$. Donc…',
        choices: [
          r('$x = 4$ : quatre jours de location'),
          w('$x = 196$', 'On divise par 7, on ne multiplie pas.', 'order'),
        ],
      },
      {
        key: 'produit',
        text: '❄️ $(x - 1)(x + 7) = 0$. Donc…',
        choices: [r('$x = 1$ ou $x = -7$'), w('$x = 1$ seulement', 'Le facteur $x + 7$ s’annule aussi.', 'onezero')],
      },
      {
        key: 'verifier',
        text: '🏠 On lit 4,5 h pour 5 cm, et $d(4{,}5) = 5{,}25$. Donc…',
        choices: [
          r('La lecture n’est qu’approchée'),
          w('La lecture est exacte', '$5{,}25$ n’est pas 5 : la lecture est approchée.', 'trust'),
        ],
      },
      {
        key: 'remonter',
        text: '🧾 $7x + 4 = 30$ donne $x = \\frac{26}{7}$. Pour un ticket de location…',
        choices: [
          r('Aucun nombre entier de jours : ce ticket ne vient pas de la caisse'),
          w('Quatre jours, en arrondissant', 'Quatre jours coûtent 32 €, pas 30 €.', 'whole'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    location: {
      hello:
        'Au magasin de location, Camille tient la caisse : 7 € par jour de ski, plus 4 € d’assurance, une seule fois. La caisse fait $f(x) = 7x + 4$.',
      goalDemo: 'Regarder la caisse calculer un prix',
      goalBack: 'Remonter le ticket de 46 €',
      goalSolve: 'Écrire l’équation',
      demo: 'Un client loue pour 3 jours : la caisse multiplie par 7, puis ajoute 4. Il paie 25 €.',
      receipt:
        'Un client revient avec un ticket de 46 €, sans le nombre de jours. Pour le retrouver, on fait passer le ticket à l’envers dans la caisse.',
      backQ: 'Pose sur le retour les deux étapes qui défont la caisse, dans le bon ordre.',
      backHow: 'Le tableau garde ses étiquettes : tu poses une copie. Puis « Remonter le ticket ».',
      back: 'Remonter le ticket ↩',
      backEmpty: 'Le retour a deux cases : pose une étiquette dans chacune.',
      backRun: (out, f) =>
        `Ton retour donne ${out} jours. Dans la caisse, ${out} jours coûtent ${f} €, pas 46 € : change une étiquette.`,
      backOk: 'Le ticket remonte : $46 - 4 = 42$, puis $42 \\div 7 = 6$. Et la caisse confirme : 6 jours coûtent 46 €.',
      dire: 'Alors, que veut dire retrouver le nombre de jours ?',
      direQ: 'Le nombre de jours du ticket de 46 €…',
      named: 'Oui ! 6 est l’antécédent de 46 par $f$ : c’est la solution de l’équation $7x + 4 = 46$.',
      solve1Q: '$7x + 4 = 46$. Que vaut $7x$ ?',
      solve2Q: '$7x = 42$. Que vaut $x$ ?',
      solveSmall: 'une ligne à la fois',
      solveNo: (v) => `Avec ${v}, la ligne ne redonne pas la précédente : refais le calcul de cette ligne.`,
      solveOk: 'L’équation est résolue, ligne par ligne, comme la caisse à l’envers.',
      predict: 'D’autres tickets arrivent. Trouve le nombre de jours : la caisse vérifiera.',
      predictQ: (p) => `Un ticket de ${p} €. Combien de jours ?`,
      predictSmall: 'résous $7x + 4 =$ le prix du ticket',
      predOk: (x, p) => `La caisse calcule : ${x} jours coûtent bien ${p} €.`,
      predMiss: (x, f) => `La caisse calcule : ${x} jours coûtent ${f} €. Camille sort un autre ticket.`,
      fake: 'Camille fronce les sourcils : un ticket de 30 €. $7x + 4 = 30$ donne $7x = 26$…',
      fakeQ: 'Que dire de ce ticket ?',
      fakeOk: 'Oui : $x = \\frac{26}{7}$ n’est pas un nombre entier de jours. Ce ticket ne vient pas de cette caisse.',
      hugo: 'Hugo a retrouvé un ticket de 46 €. Il calcule $46 \\div 7$, environ $6{,}6$, et dit : « 7 jours ».',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. Les 4 € d’assurance s’enlèvent d’abord : la dernière étape de la caisse se défait la première.',
      copy: 'Dernière étape du magasin : un antécédent par le calcul, comme au brevet.',
    },
    catapulte: {
      hello:
        'Au parc à neige, la catapulte lance des boules de neige. Leur hauteur, en mètres, est $h(x) = 0{,}5x(6 - x)$, à $x$ mètres de la catapulte.',
      thrown: 'Regarde : la boule part de la neige, monte, et retombe plus loin.',
      goalBucket: 'Trouver où la boule est à 0 m',
      goalSolve: 'Écrire les antécédents de 0',
      bucketQ:
        'Noé tient un seau. Glisse-le là où la boule est dans la neige, à 0 m de haut. Trouve TOUS ces endroits.',
      bucketHow: 'Les deux jauges montrent les deux facteurs, $x$ et $6 - x$. Puis « Tous trouvés ».',
      bucketHigh: (x, y) => `À ${x} m, la boule passe à ${y} m au-dessus du seau : aucun des deux facteurs n’y vaut 0.`,
      bucketFar: (x, a, b) =>
        `À ${x} m, la boule ne vient pas : elle est retombée avant. Les deux facteurs y valent ${a} et ${b}, aucun n’est nul.`,
      bucketOk: (x, which) => `À ${x} m, le facteur ${which} vaut 0 : le produit aussi. La boule est dans la neige.`,
      done: 'Tous trouvés ❄️',
      doneMissing: 'Un seul endroit ? Regarde l’autre jauge : peut-elle aussi valoir 0 ?',
      doneNone: 'Aucun endroit trouvé : glisse le seau le long de la neige.',
      bucketAll: 'Deux endroits : la catapulte, où $x = 0$, et l’arrivée, où $6 - x = 0$.',
      dire: 'Alors, quand la hauteur vaut-elle 0 ?',
      direQ: 'Le produit $0{,}5x(6 - x)$ est nul…',
      named: 'Oui ! Un produit est nul quand l’un de ses facteurs est nul : 0 et 6 sont les antécédents de 0 par $h$.',
      predict: 'Le moniteur règle la catapulte autrement. Annonce où poser le seau AVANT le lancer.',
      predictQ: (f) => `Nouvelle catapulte : $h(x) = ${f}$. Où la boule retombe-t-elle ?`,
      predictSmall: 'cherche le facteur qui s’annule loin de la catapulte',
      predOk: (x) => `Le seau est à ${x} m : la boule tombe pile dedans !`,
      predMiss: (x, y) => `Le seau est à ${x} m : la boule passe à ${y} m au-dessus. On règle autrement.`,
      predFar: (x) => `Le seau est à ${x} m : la boule est retombée avant, sans l’atteindre. On règle autrement.`,
      predStart: 'Le seau est contre la catapulte : la boule en part, mais elle retombe plus loin. On règle autrement.',
      hill: 'Lou lance maintenant du haut de la butte de neige, à 4 m de haut : $h(x) = 0{,}5(x + 2)(4 - x)$.',
      hillQ: 'Que dire des antécédents de 0 ?',
      hillOk:
        'Oui : $-2$ annule aussi le produit. C’est un antécédent de 0 par $h$, même si le lancer ne passe pas par là.',
      hugo: 'Hugo écrit : « $0{,}5x(6 - x) = 0$, donc $x = 6$. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. Chaque facteur donne une équation : $x = 0$ ou $6 - x = 0$.',
      copy: 'Dernière étape du parc à neige : des antécédents de 0, comme au brevet.',
    },
    chalet: {
      hello:
        'Le soir, au chalet, il neige. Sur la terrasse, un piquet gradué mesure la neige : $d(x) = 0{,}5x + 3$ centimètres, $x$ heures après le début de la chute.',
      goalTom: 'Vérifier la lecture de Tom',
      goalLina: 'Vérifier la lecture de Lina',
      tom: 'Tom lit sur la courbe : « 7 cm au bout de 8 h. »',
      tomQ: 'Calcule $d(8)$.',
      tomSmall: 'remplace $x$ par 8',
      calcNo: (v) => `${v} ? Refais le calcul : multiplie par $0{,}5$, puis ajoute 3.`,
      tomOk: '$d(8) = 0{,}5 \\times 8 + 3 = 7$ : la lecture de Tom est exacte. 8 est l’antécédent de 7.',
      lina: 'Lina lit : « $6{,}2$ cm au bout de $6{,}5$ h. »',
      linaCalcQ: 'Calcule $d(6{,}5)$.',
      linaCalcSmall: 'un nombre décimal : la virgule s’écrit au clavier',
      linaQ: 'Alors, la lecture de Lina est…',
      linaOk: 'Oui. La valeur exacte se trouve par l’équation $0{,}5x + 3 = 6{,}2$.',
      solve1Q: '$0{,}5x + 3 = 6{,}2$. Que vaut $0{,}5x$ ?',
      solve2Q: '$0{,}5x = 3{,}2$. Que vaut $x$ ?',
      solveSmall: 'une ligne à la fois',
      solveNo: (v) => `Avec ${v}, la ligne ne redonne pas la précédente : refais ce calcul.`,
      solveOk: 'La neige atteint $6{,}2$ cm au bout de $6{,}4$ h exactement. La courbe donnait à peu près.',
      dire: 'Alors, comment savoir si une lecture est exacte ?',
      direQ: 'Pour vérifier un antécédent lu sur la courbe…',
      named: 'Oui ! On calcule l’image du nombre lu : si elle redonne le nombre de départ, la lecture est exacte.',
      predict: 'Annonce l’heure par le calcul : la nuit avance et le piquet vérifiera.',
      predictQ: (y) => `Au bout de combien d’heures la neige atteindra-t-elle ${y} cm ?`,
      predictSmall: 'résous $0{,}5x + 3 =$ la hauteur',
      predOk: (x, y) => `Au bout de ${x} h, le piquet affiche ${y} cm : pile !`,
      predMiss: (x, y) => `Au bout de ${x} h, le piquet affiche ${y} cm. Une autre hauteur.`,
      hugo: 'Hugo lit sur la courbe : « 7 cm au bout de 9 h. » Il l’écrit sans calculer.',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui : il fallait calculer $d(9)$. La courbe ne fait que suggérer.',
      copy: 'Dernière étape du chalet : vérifier des lectures, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
