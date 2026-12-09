/**
 * « La journée au verger » — the STORY of `etendue-d-une-serie` in its flat world `orchard-day` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_ETENDUE_D_UNE_SERIE.md. A day of apple picking at
 * Mme Roux's orchard: Zéro and his friends fill crates; a series is a row of STACKS OF CRATES, one stack a picker. The
 * opening question — two teams picked 7 crates each on average: which one is the more regular? (the Pommes, by their
 * ranges 2 and 10) — is proved at the end as a brevet copy.
 * THREE places, one learning point each:
 *   A « La cueillette »  the RANGE (P1): Mme Roux's ribbon is stretched across the stacks by two clips he hooks on stack
 *                         tops — it must hold every stack; its length is the range; then a table read on its VALUES;
 *   B « Le partage »     the MEAN and the MEDIAN (P2): the crates are carried to the barn, each picker the same number —
 *                         he moves crates from stack to stack until all are level (the first heights stay as dashed
 *                         outlines); then the pickers line up for the photo, from the fewest crates to the most: the one
 *                         in the middle is the median;
 *   C « Le concours »    COMPARING two series (P3): two teams with the same mean and the same median; each team's
 *                         ribbon, then the trophy of regularity dragged to a team.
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
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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

const BASE = '/courses/college';

/** The numbers of the story, re-computed by `story.test.js`. */
// the morning's crates: five pickers, one stack each
export const PICKERS = [
  { name: 'Lina', n: 5 },
  { name: 'Tom', n: 9 },
  { name: 'Inès', n: 4 },
  { name: 'Noé', n: 11 },
  { name: 'Lou', n: 6 },
];
// the opening question's two teams: the same mean, 7
export const HOOK = { pommes: [6, 7, 8, 7, 7], poires: [2, 12, 7, 11, 3] };
// the contest: the same mean AND the same median, 8 — only the ranges differ
// a series written as the student reads it: « 6 ; 7 ; 8 » (frPunct makes the spaces non-breaking)
const listOf = (s) => s.join(' ; ');
export const TEAMS = {
  a: { name: 'Reinettes', series: [6, 9, 8, 7, 10] },
  b: { name: 'Golden', series: [12, 4, 8, 11, 5] },
};

const STORY0 = {
  title: 'La journée au verger',
  subtitle: 'Une journée de cueillette de pommes',
  lead: '🍎 La journée au verger',
  hello:
    'Aujourd’hui, je cueille des pommes au verger de Mme Roux avec mes amis ! On remplit des cagettes, on les porte à la grange, et le soir il y a un concours.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Deux équipes ont cueilli en moyenne 7 cagettes par cueilleur. Les Pommes : ${listOf(HOOK.pommes)}. Les Poires : ${listOf(HOOK.poires)}. Quelle équipe est la plus régulière ?`,
    answers: [
      ['pommes', 'Les Pommes'],
      ['poires', 'Les Poires'],
      ['unsure', 'Je ne sais pas encore'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour le verger !',
    right: 'pommes',
    key: 'comparer',
    closeSay: 'Dernière étape : les deux équipes du début, comme au brevet. Tu as maintenant tout pour conclure.',
    problem: {
      ask: `Les Pommes ont cueilli ${listOf(HOOK.pommes)} cagettes, les Poires ${listOf(HOOK.poires)}. 1) Calcule la moyenne de chaque équipe. 2) Calcule l’étendue de chaque équipe. 3) Quelle équipe est la plus régulière ?`,
      lines: [
        'Moyenne des Pommes : $\\frac{35}{5} =$ [[7]] ; moyenne des Poires : [[7]].',
        'Étendue des Pommes : $8 - 6 =$ [[2]] ; étendue des Poires : $12 - 2 =$ [[10]].',
        'Même moyenne : l’équipe la plus régulière est [[les Pommes|les Poires]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant la cueillette, on vérifie ce que tu sais déjà : une moyenne, un tableau d’effectifs, ranger une série. On commence doucement.',
    topics: {
      moyenne: { name: 'Calculer une moyenne', path: `${BASE}/5e/donnees_probabilites/statistiques-5e` },
      effectifs: { name: 'Lire un tableau d’effectifs', path: `${BASE}/5e/donnees_probabilites/statistiques-5e` },
      mediane: { name: 'Ranger une série, la médiane', path: `${BASE}/4e/donnees_probabilites/statistiques-4e` },
    },
    questions: [
      {
        topic: 'moyenne',
        q: 'La moyenne de $4$ et $10$ est…',
        right: '$7$',
        wrong: [
          ['$14$', '14, c’est la somme : il reste à la partager en 2.'],
          ['$6$', '6, c’est l’écart entre 10 et 4, pas la part de chacun.'],
        ],
      },
      {
        topic: 'effectifs',
        q: 'Dans un tableau, la note 12 a pour effectif 5. Cela veut dire que…',
        right: '5 élèves ont eu 12',
        wrong: [
          ['12 élèves ont eu 5', 'L’effectif compte les élèves : il y en a 5.'],
          ['la moyenne est 12', 'Une case du tableau ne donne pas la moyenne.'],
        ],
      },
      {
        topic: 'mediane',
        q: 'Rangés dans l’ordre croissant, $7$ ; $3$ ; $9$ ; $5$ donnent…',
        right: '$3$ ; $5$ ; $7$ ; $9$',
        wrong: [
          ['$9$ ; $7$ ; $5$ ; $3$', 'Ce rangement va du plus grand au plus petit : c’est l’ordre décroissant.'],
          ['$3$ ; $7$ ; $5$ ; $9$', 'Ici 7 passe avant 5, qui est plus petit.'],
        ],
      },
      {
        topic: 'moyenne',
        q: 'La moyenne de $6$ ; $8$ ; $10$ est…',
        right: '$8$',
        wrong: [
          ['$24$', '24, c’est la somme : il reste à diviser par 3.'],
          ['$12$', '12, c’est $24 \\div 2$ : il y a trois valeurs, pas deux.'],
        ],
      },
      {
        topic: 'mediane',
        q: 'La médiane de $2$ ; $5$ ; $9$ est…',
        right: '$5$',
        wrong: [
          ['$9$', '9 est la plus grande valeur, pas celle du milieu.'],
          ['$\\frac{16}{3}$', 'C’est la moyenne : la médiane est la valeur du milieu.'],
        ],
      },
      {
        topic: 'effectifs',
        q: '3 élèves ont lu 1 livre et 4 élèves en ont lu 2. L’effectif total est…',
        right: '7 élèves',
        wrong: [
          ['11 élèves', '11, c’est le nombre de livres lus : l’effectif compte les élèves.'],
          ['3 élèves', 'Il faut compter tous les élèves : $3 + 4$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'cueillette',
      name: 'La cueillette',
      icon: '🍎',
      key: 'etendue',
      module: 1,
      set: {
        pickers: PICKERS,
        // the children's afternoon, in a table: baskets filled → number of children
        table: { values: [2, 3, 6, 10], counts: [4, 7, 5, 1] },
        // tomorrow's stacks: one extreme stack under a tarp (`hide`); the other extreme is shown
        predict: [
          { series: [3, 7, 11, 6, 9], hide: 2, range: 8 },
          { series: [12, 5, 3, 8, 10], hide: 2, range: 9 },
          { series: [5, 9, 11, 6, 8], hide: 2, range: 6 },
        ],
        hugo: { says: 11 },
        dire: [
          r('L’étendue est la plus grande valeur moins la plus petite'),
          w('L’étendue est la plus grande valeur', 'Le ruban part de la plus petite pile, pas du sol.', 'max'),
          w(
            'L’étendue est le nombre de valeurs',
            'Il y a 5 piles, mais le ruban mesure l’écart entre la plus basse et la plus haute.',
            'count',
          ),
        ],
        hugoWhy: [
          r('Il a donné la plus grande valeur : il fallait encore retirer la plus petite'),
          w('Rien : 11 est la plus haute pile', 'Le ruban ne part pas du sol : il part de la pile de 4.', 'max'),
          w('Il a mal compté les cagettes', 'La pile de Noé a bien 11 cagettes : c’est le calcul qui manque.', 'max'),
        ],
        copy: {
          ask: 'Au marché, Mme Roux note le nombre de cagettes vendues chaque jour : 14 ; 8 ; 17 ; 10 ; 21. Calcule l’étendue de cette série.',
          lines: ['Plus grande valeur : [[21]] ; plus petite valeur : [[8]].', 'Étendue : $21 - 8 =$ [[13]] cagettes.'],
        },
      },
    },
    {
      id: 'partage',
      name: 'Le partage',
      icon: '🧺',
      key: 'centre',
      module: 2,
      set: {
        pickers: PICKERS,
        // PRÉVOIR 1: an afternoon team's mean, announced, then levelled by the world (a new team after a miss)
        predictMean: [
          { names: ['Paul', 'Jade', 'Sami', 'Léa'], series: [3, 8, 6, 7] },
          { names: ['Paul', 'Jade', 'Sami', 'Léa'], series: [9, 4, 8, 7] },
          { names: ['Paul', 'Jade', 'Sami', 'Léa'], series: [2, 7, 5, 6] },
        ],
        // PRÉVOIR 2: Zéro joins the photo with his own crates — six pickers, an even count
        predictMedian: [7, 8, 10],
        hugo: { says: 4 },
        direMean: [
          r('La moyenne est la part de chacun quand on partage tout également'),
          w(
            'La moyenne est la valeur du milieu',
            'Le partage n’a rien rangé : chacun a reçu la même part, 7.',
            'order',
          ),
          w('La moyenne est la somme des valeurs', '35 est le total : il a fallu le partager en 5.', 'sum'),
        ],
        direMedian: [
          r('La médiane est la valeur du milieu de la série rangée'),
          w(
            'La médiane est la valeur écrite au milieu de la liste',
            'Avant la photo, Inès était au milieu de la liste, avec 4 : ce n’est pas le milieu des valeurs.',
            'order',
          ),
          w('La médiane est la part de chacun', 'La part de chacun, c’est la moyenne, 7. Lou tient 6.', 'sum'),
        ],
        hugoWhy: [
          r('Il n’a pas rangé la série : rangée, la valeur du milieu est 6'),
          w('Rien : 4 est au milieu de la liste', 'La liste n’est pas rangée : 4 est la plus petite valeur.', 'order'),
          w('Il a pris la moyenne', 'La moyenne vaut 7, pas 4 : il a pris le milieu de la liste écrite.', 'order'),
        ],
        copy: {
          ask: 'Six cueilleurs ont rempli 8 ; 13 ; 10 ; 6 ; 12 ; 11 cagettes. 1) Calcule la moyenne. 2) Détermine la médiane.',
          lines: [
            'Moyenne : $\\frac{60}{6} =$ [[10]] cagettes.',
            'Série rangée : 6 ; 8 ; 10 ; 11 ; 12 ; 13.',
            'Les valeurs du milieu sont [[10]] et [[11]] : la médiane est [[10,5]].',
          ],
        },
      },
    },
    {
      id: 'concours',
      name: 'Le concours',
      icon: '🏆',
      key: 'comparer',
      module: 3,
      set: {
        teams: TEAMS,
        // PRÉVOIR: other pairs of teams, the same mean; the trophy to the more regular (a new pair after a miss)
        predict: [
          { a: [10, 11, 9, 10, 10], b: [6, 14, 10, 12, 8] },
          { a: [4, 12, 9, 5, 10], b: [8, 7, 9, 8, 8] },
          { a: [7, 5, 9, 3, 6], b: [6, 6, 7, 5, 6] },
        ],
        dire: [
          r('À moyenne égale, la série la plus régulière a la plus petite étendue'),
          w(
            'À moyenne égale, les deux séries se valent',
            'Les Golden vont de 4 à 12, les Reinettes de 6 à 10 : elles ne se valent pas.',
            'meanonly',
          ),
          w(
            'À moyenne égale, la plus régulière a la plus grande étendue',
            'Un grand ruban veut dire des piles très différentes : c’est le contraire de régulier.',
            'wide',
          ),
        ],
        position: [
          r('Les Cerises : leur moyenne est plus grande'),
          w('Les deux équipes : elles ont la même étendue', 'L’étendue dit l’écart, pas le niveau.', 'rangeonly'),
          w('Les Prunes : elles sont plus régulières', 'Même étendue, 3 : elles sont aussi régulières.', 'rangeonly'),
        ],
        hugoWhy: [
          r('Il faut aussi regarder l’étendue : 4 et 8, les Reinettes sont plus régulières'),
          w('Rien : même moyenne, même médiane, elles se valent', 'Regarde les rubans : 4 et 8 cagettes.', 'meanonly'),
          w(
            'Il fallait comparer les plus grandes valeurs',
            'La plus grande pile seule ne dit pas si l’équipe est régulière.',
            'max',
          ),
        ],
        copy: {
          ask: 'Deux cueilleurs ont noté leurs cagettes sur cinq jours. Paul : 8 ; 9 ; 10 ; 9 ; 9. Jade : 5 ; 13 ; 9 ; 12 ; 6. Compare ces deux séries.',
          lines: [
            'Moyenne de Paul : [[9]] ; moyenne de Jade : [[9]].',
            'Étendue de Paul : [[2]] ; étendue de Jade : [[8]].',
            'Même moyenne : le plus régulier est [[Paul|Jade]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7) ──
  windows: {
    etendue: {
      icon: '🍎',
      title: 'L’étendue d’une série',
      idea: 'L’étendue d’une série est la différence entre sa plus grande valeur et sa plus petite valeur. Elle mesure la dispersion : plus elle est petite, plus les valeurs sont resserrées.',
      formula: '\\text{étendue} = 11 - 4 = 7',
      method: [
        'Je repère la plus grande valeur et la plus petite.',
        'Dans un tableau ou un diagramme, je les lis sur les valeurs, jamais sur les effectifs.',
        'Je calcule leur différence.',
      ],
      trap: 'Donner la plus grande valeur comme étendue : il faut encore retirer la plus petite. Et prendre les effectifs d’un tableau pour des valeurs.',
      exam: {
        ask: 'Calcule l’étendue de la série 12 ; 7 ; 15 ; 9 ; 20.',
        answer: ['La plus grande valeur est 20, la plus petite est 7.', 'L’étendue est $20 - 7 = 13$.'],
      },
      short: 'la plus grande valeur moins la plus petite',
      lab: { kind: 'range' },
    },
    centre: {
      icon: '🧺',
      title: 'La moyenne et la médiane',
      idea: 'La moyenne est la somme des valeurs divisée par leur nombre : la part de chacun dans un partage égal. La médiane coupe la série rangée en deux moitiés : autant de valeurs avant qu’après.',
      formula: '\\frac{5 + 9 + 4 + 11 + 6}{5} = \\frac{35}{5} = 7',
      method: [
        'Pour la moyenne, j’additionne toutes les valeurs, puis je divise par l’effectif total.',
        'Pour la médiane, je range la série dans l’ordre croissant.',
        'Effectif impair : la valeur du milieu. Effectif pair : le nombre à égale distance des deux valeurs du milieu.',
      ],
      trap: 'Chercher la médiane sans ranger la série : la valeur écrite au milieu de la liste n’est pas la médiane. Et diviser la somme par un autre nombre que l’effectif total.',
      exam: {
        ask: 'Calcule la moyenne et la médiane de 6 ; 10 ; 7 ; 13 ; 9.',
        answer: [
          'Moyenne : $\\frac{6 + 10 + 7 + 13 + 9}{5} = \\frac{45}{5} = 9$.',
          'Rangée : 6 ; 7 ; 9 ; 10 ; 13. La médiane est 9.',
        ],
      },
      short: 'un partage égal, une valeur du milieu',
      lab: { kind: 'centre' },
    },
    comparer: {
      icon: '🏆',
      title: 'Comparer deux séries',
      idea: 'Pour comparer deux séries, on compare d’abord leur position, la moyenne ou la médiane, puis leur étendue. Deux séries de même moyenne peuvent être très différentes : celle qui a la plus petite étendue est la plus régulière.',
      formula: '10 - 6 = 4 \\qquad 12 - 4 = 8',
      method: [
        'Pour chaque série, je calcule un indicateur de position : la moyenne ou la médiane.',
        'Pour chaque série, je calcule l’étendue.',
        'Je conclus par une phrase : qui est le plus haut, qui est le plus régulier.',
      ],
      trap: 'Conclure que deux séries se valent parce qu’elles ont la même moyenne : l’étendue peut tout changer.',
      exam: {
        ask: 'Série A : 9 ; 10 ; 11. Série B : 4 ; 10 ; 16. Compare-les.',
        answer: [
          'Les deux moyennes valent 10.',
          'Étendues : $11 - 9 = 2$ et $16 - 4 = 12$. La série A est la plus régulière.',
        ],
      },
      short: 'la position, puis l’étendue',
      lab: { kind: 'compare' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    max: { name: 'La plus grande valeur donnée comme étendue' },
    count: { name: 'Les effectifs pris pour les valeurs' },
    sum: { name: 'La somme non partagée, ou partagée par un autre nombre que l’effectif' },
    order: { name: 'La médiane cherchée sans ranger la série' },
    even: { name: 'Effectif pair : une des deux valeurs du milieu prise pour la médiane' },
    meanonly: { name: 'Deux séries jugées pareilles sur leur seule moyenne' },
    wide: { name: 'Une grande étendue prise pour de la régularité' },
    rangeonly: { name: 'L’étendue prise pour un indicateur de position' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, puis le tri des carnets, puis les deux équipes du début.',
    questions: [
      {
        key: 'etendue',
        q: 'L’étendue de $3$ ; $8$ ; $5$ ; $12$ ; $7$ est…',
        right: '$9$',
        wrong: [
          ['$12$', '12 est la plus grande valeur : il reste à retirer la plus petite.'],
          ['$4$', '4, c’est $12 - 8$ : la plus petite valeur est 3.'],
        ],
      },
      {
        key: 'etendue',
        q: 'Une série a pour plus petite valeur 6 et pour étendue 10. Sa plus grande valeur est…',
        right: '$16$',
        wrong: [
          ['$4$', 'La plus grande valeur est au-dessus de la plus petite : on ajoute l’étendue.'],
          ['$10$', '10 est l’étendue : l’écart entre les deux valeurs extrêmes.'],
        ],
      },
      {
        key: 'centre',
        q: 'La médiane de $7$ ; $2$ ; $9$ ; $4$ ; $5$ est…',
        right: '$5$',
        wrong: [
          ['$9$', '9 est au milieu de la liste écrite : range d’abord la série.'],
          ['$5{,}4$', '$5{,}4$ est la moyenne, pas la valeur du milieu.'],
        ],
      },
      {
        key: 'centre',
        q: 'La moyenne de $4$ ; $9$ ; $6$ ; $5$ est…',
        right: '$6$',
        wrong: [
          ['$24$', '24 est la somme : il reste à diviser par 4.'],
          ['$5{,}5$', '$5{,}5$ est la médiane : la moyenne partage la somme.'],
        ],
      },
      {
        key: 'comparer',
        q: 'Série A : moyenne 10, étendue 3. Série B : moyenne 10, étendue 9. Alors…',
        right: 'les valeurs de B sont plus dispersées',
        wrong: [
          ['les deux séries sont pareilles', 'La même moyenne ne dit rien de la dispersion.'],
          ['les valeurs de A sont plus dispersées', 'L’étendue de A est la plus petite : ses valeurs sont resserrées.'],
        ],
      },
    ],
    // four notebooks: a calculation, its conclusion — each choice a reason
    sort: [
      {
        key: 'etendue',
        text: '🍎 Un tableau : valeurs 2 ; 4 ; 7, effectifs 5 ; 8 ; 1. L’étendue…',
        choices: [
          r('est $7 - 2 = 5$'),
          w('est $8 - 1 = 7$', '8 et 1 sont des effectifs : l’étendue se lit sur les valeurs.', 'count'),
        ],
      },
      {
        key: 'centre',
        text: '🧺 Série rangée : 3 ; 5 ; 8 ; 10. La médiane…',
        choices: [
          r('est $6{,}5$'),
          w('est 5 ou 8', 'Effectif pair : on prend le nombre à égale distance de 5 et de 8.', 'even'),
        ],
      },
      {
        key: 'comparer',
        text: '🏆 Deux séries ont la même moyenne, et des étendues 2 et 10. Donc…',
        choices: [
          r('la série d’étendue 2 est la plus régulière'),
          w('les deux séries se valent', 'La moyenne seule ne dit pas tout : regarde les étendues.', 'meanonly'),
        ],
      },
      {
        key: 'centre',
        text: '📋 Pour la moyenne de 5 ; 9 ; 4 ; 11 ; 6, Hugo calcule $35 \\div 4$. Donc…',
        choices: [
          r('Il s’est trompé : il y a 5 valeurs, on divise par 5'),
          w('C’est juste : $35 \\div 4$', 'Il y a 5 cueilleurs : la somme se partage en 5.', 'sum'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    cueillette: {
      hello:
        'Au verger, chacun remplit des cagettes de pommes. Mme Roux les empile : une pile par cueilleur. Regarde les piles monter.',
      goalRibbon: 'Tendre le ruban sur toutes les piles',
      goalTable: 'Lire l’étendue dans un tableau',
      ribbon:
        'Mme Roux veut savoir si les piles sont proches ou très différentes. Elle tend un ruban, de la plus basse à la plus haute.',
      ribbonQ: 'Accroche les deux pinces du ruban sur des piles. Le ruban doit tenir TOUTES les piles.',
      ribbonHow: 'Glisse chaque pince sur le haut d’une pile. Puis « Mesurer ».',
      measureBtn: 'Mesurer 📏',
      ribbonEmpty: 'Le ruban a deux pinces : accroche-les toutes les deux.',
      ribbonOut: (len, lo, hi, n) =>
        `Ton ruban va de ${lo} à ${hi} : ${len} cagettes. Mais ${n} pile${n > 1 ? 's sortent' : ' sort'} du ruban : il doit les tenir toutes.`,
      ribbonOk:
        'Le ruban tient toutes les piles, de 4 à 11 cagettes : il mesure $11 - 4 = 7$ cagettes. Mme Roux l’appelle l’étendue.',
      dire: 'Alors, que mesure le ruban ?',
      direQ: 'L’étendue d’une série…',
      named:
        'Oui ! L’étendue est la plus grande valeur moins la plus petite. Ici, $11 - 4 = 7$ : les piles s’étalent sur 7 cagettes.',
      table: 'L’après-midi, une colonie d’enfants cueille aussi. Mme Roux note les paniers remplis dans un tableau.',
      tableQ: 'Quelle est l’étendue du nombre de paniers remplis ?',
      tableHow: 'Touche les cases du tableau pour les marquer. Puis tape l’étendue.',
      tableNo: (v) => `${v} ? Regarde quels nombres tu as soustraits : l’étendue se lit sur les paniers remplis.`,
      tableOk: 'Oui : les paniers vont de 2 à 10, l’étendue est $10 - 2 = 8$. Les effectifs disent combien d’enfants.',
      predict: 'Demain, de nouvelles piles. Une est cachée sous une bâche : annonce sa hauteur, puis on la soulève.',
      predictMinQ: (lo, e) =>
        `La plus petite pile a ${lo} cagettes et l’étendue sera ${e}. Combien en a la plus haute ?`,
      predictMaxQ: (hi, e) =>
        `La plus haute pile a ${hi} cagettes et l’étendue sera ${e}. Combien en a la plus basse ?`,
      predictSmall: 'le ruban relie la plus basse et la plus haute',
      predOk: (v) => `La bâche se soulève : ${v} cagettes. Le ruban mesure bien l’étendue annoncée !`,
      predMiss: (v, e) =>
        `Avec ta pile de ${v} cagettes, le ruban mesurerait ${e} cagettes. Une autre rangée de piles.`,
      hugo: 'Hugo regarde les piles du matin et dit : « L’étendue, c’est 11, la pile de Noé. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. Le ruban part de la plus petite pile, pas du sol : $11 - 4 = 7$.',
      copy: 'Dernière étape de la cueillette : une étendue, comme au brevet.',
    },
    partage: {
      hello:
        'Midi : il faut porter les cagettes à la grange. Mme Roux veut que chacun en porte autant. Les hauteurs du matin restent dessinées en pointillés.',
      goalLevel: 'Mettre toutes les piles à la même hauteur',
      goalPhoto: 'Ranger les cueilleurs pour la photo',
      levelQ: 'Déplace des cagettes d’une pile à l’autre jusqu’à ce que toutes les piles aient la même hauteur.',
      levelHow: 'Glisse la cagette du haut d’une pile sur une autre pile.',
      levelOk: 'Toutes les piles ont 7 cagettes : chacun en porte 7.',
      sumQ: 'Combien de cagettes en tout ?',
      sumSmall: 'compte toutes les cagettes du matin',
      sumNo: (v) => `${v} cagettes partagées en 5 ne donnent pas 7 chacun : recompte les piles du matin.`,
      sumOk: '35 cagettes partagées en 5 : $35 \\div 5 = 7$. C’est la moyenne de la série.',
      direMean: 'Alors, que donne la moyenne ?',
      direMeanQ: 'La moyenne d’une série…',
      namedMean:
        'Oui ! La moyenne est la somme des valeurs divisée par l’effectif total : $\\frac{35}{5} = 7$. La part de chacun.',
      photo:
        'Avant de partir, la photo ! Mme Roux range les cueilleurs, de celui qui a le moins rempli à celui qui a le plus rempli.',
      photoQ: 'Glisse les cinq cueilleurs sur le banc, du plus petit nombre de cagettes au plus grand.',
      photoHow: 'Chacun tient sa pancarte. Puis « La photo ».',
      photoBtn: 'La photo 📸',
      photoEmpty: 'Le banc a cinq places : installe tout le monde.',
      photoOrder: (a, na, b, nb) =>
        `Sur ta photo, ${a} et ses ${na} cagettes est avant ${b} et ses ${nb} : la file n’est pas rangée.`,
      photoOk: 'Clic ! Rangés : 4 ; 5 ; 6 ; 9 ; 11. Lou est au milieu, avec 6 : deux ont moins, deux ont plus.',
      direMedian: 'Alors, qu’est-ce que la valeur de Lou ?',
      direMedianQ: 'La médiane d’une série…',
      namedMedian:
        'Oui ! La médiane est la valeur du milieu de la série rangée : ici 6. Autant de valeurs avant qu’après.',
      predictMean: 'Une équipe de l’après-midi arrive. Annonce combien chacun portera : le partage vérifiera.',
      predictMeanQ: 'Combien de cagettes chacun portera-t-il ?',
      predictMeanSmall: 'la somme partagée par l’effectif',
      predMeanOk: (v) => `Partagées, les piles ont toutes ${v} cagettes : pile !`,
      predMeanMiss: (v, over, under) =>
        `À ta hauteur de ${v}, il dépasse ${over} cagette${over > 1 ? 's' : ''} et il en manque ${under} : ce n’est pas un partage égal. Une autre équipe.`,
      predictMedian: 'Zéro veut être sur la photo avec ses cagettes. Six cueilleurs : annonce la nouvelle médiane.',
      predictMedianQ: (z) => `Zéro a rempli ${z} cagettes. Quelle est la médiane des six ?`,
      predictMedianSmall: 'effectif pair : deux valeurs au milieu',
      predMedOk: (v) => `Ta ligne à ${v} coupe la photo en deux : trois cueilleurs de chaque côté.`,
      predMedMiss: (v, lo, hi) =>
        `Ta ligne à ${v} laisse ${lo} cueilleur${lo > 1 ? 's' : ''} en dessous et ${hi} au-dessus : ce n’est pas le milieu. Zéro recompte ses cagettes.`,
      predMedSplit: (v) =>
        `Ta ligne à ${v} coupe bien la photo en deux, mais elle n’est pas à égale distance des deux valeurs du milieu. Zéro recompte ses cagettes.`,
      hugo: 'Hugo lit la liste du matin, 5 ; 9 ; 4 ; 11 ; 6, et dit : « La médiane est 4, elle est au milieu. »',
      hugoQ: 'Qu’a fait Hugo ?',
      hugoOk: 'Oui. On range d’abord : 4 ; 5 ; 6 ; 9 ; 11. La médiane est 6.',
      copy: 'Dernière étape du partage : une moyenne et une médiane, comme au brevet.',
    },
    concours: {
      hello:
        'Le soir, c’est le concours ! Les Reinettes et les Golden ont cueilli 40 cagettes chacune : même moyenne, 8, et même médiane, 8.',
      goalRibbons: 'Tendre le ruban de chaque équipe',
      goalTrophy: 'Remettre la coupe de la régularité',
      ribbonsQ: 'Tends le ruban de chaque équipe : touche sa pile la plus basse, puis sa pile la plus haute.',
      ribbonsHow: 'Un ruban par équipe, il doit tenir toutes ses piles.',
      ribbonsOut: (team, n) =>
        `Le ruban des ${team} laisse ${n} pile${n > 1 ? 's' : ''} dehors : touche de nouveau ses deux piles extrêmes.`,
      ribbonsOk: 'Les deux rubans sont tendus.',
      rangeAQ: 'Quelle est l’étendue des Reinettes ?',
      rangeBQ: 'Quelle est l’étendue des Golden ?',
      rangeSmall: 'la longueur de son ruban',
      rangeNo: (v) => `${v} ? Le ruban va de la pile la plus basse à la plus haute : refais la soustraction.`,
      trophyQ: 'Mme Roux remet la coupe de la régularité. Glisse la coupe sur l’équipe la plus régulière.',
      trophyHow: 'Regarde les deux rubans.',
      trophyNo: (team, e) =>
        `Les ${team} ont un ruban de ${e} cagettes : leurs piles sont les plus étalées. Regarde l’autre ruban.`,
      trophyOk: 'La coupe va aux Reinettes : un ruban de 4 cagettes, contre 8 pour les Golden.',
      dire: 'Alors, comment départager deux équipes de même moyenne ?',
      direQ: 'Deux séries ont la même moyenne…',
      named:
        'Oui ! À moyenne égale, la plus petite étendue gagne : les valeurs sont les plus resserrées, la série est la plus régulière.',
      predict:
        'D’autres équipes se présentent, chaque fois avec la même moyenne. Remets la coupe AVANT de voir les rubans.',
      predictQ: 'Glisse la coupe sur l’équipe la plus régulière.',
      predictHow: 'Les rubans se tendront après ton choix.',
      predOk: (e) => `Les rubans se tendent : ton équipe a le plus petit, ${e} cagettes. Bien vu !`,
      predMiss: (e) =>
        `Le ruban de ton équipe mesure ${e} cagettes : ce n’est pas le plus petit. Deux autres équipes arrivent.`,
      position:
        'Une dernière question pour le jury : les Cerises ont une moyenne de 9 et une étendue de 3 ; les Prunes, une moyenne de 6 et une étendue de 3.',
      positionQ: 'Quelle équipe a cueilli le plus, par cueilleur ?',
      positionOk: 'Oui : même étendue, mais la moyenne des Cerises est plus haute. La position se lit sur la moyenne.',
      hugo: 'Hugo dit : « Les Reinettes et les Golden ont la même moyenne et la même médiane : elles se valent. »',
      hugoQ: 'Qu’en penses-tu ?',
      hugoOk: 'Oui. La moyenne et la médiane disent où sont les valeurs ; l’étendue dit si elles sont resserrées.',
      copy: 'Dernière étape du concours : comparer deux séries, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
