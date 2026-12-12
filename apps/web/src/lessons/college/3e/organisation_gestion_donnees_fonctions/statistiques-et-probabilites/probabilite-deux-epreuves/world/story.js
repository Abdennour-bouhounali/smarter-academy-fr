/**
 * « La nouvelle sonnerie » — the STORY of `probabilite-deux-epreuves` in its flat world `school-chime` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_PROBABILITE_DEUX_EPREUVES.md.
 * The collège changes its bell: the music club composes the new « sonnerie » — TWO notes drawn by chance, one after
 * the other, by a small machine with wheels of equal parts. Zéro walks through the collège with Nora and Yasmine (Mme
 * Arnaud, the music teacher; M. Lemoine, the CPE; Théo's mistakes are discussed), one key a place (`yard.js › K`):
 *   1 « Le carillon »        (P1, tableau) a rack of low bars, a frame of high bells: every chime pinned on a cork board,
 *                             one row per bar, one column per bell; one rack used twice has its doubles and its order;
 *   2 « Le menuet aux dés »  (P2, cases) a minuet whose measures two dice choose (a musical game published in 1792): the
 *                             cells of the score that call a stand, out of all the cells; the stands are not equiprobable;
 *   3 « La loge »            (P3, aumoins) one wheel spun twice: « au moins un la » through the felt laid on the cells
 *                             with NO la; « exactement un la » is not « au moins un ».
 * The opening question — at least one la on a wheel of 7 notes spun twice — is proved at the end as a brevet copy
 * (1 − 36/49 = 13/49). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is
 * told by HIS value, never followed by the right one; no clock; choices dealt anew. RULE OF THIS FILE: the numbers 11
 * and 36 never stand on one of its lines (the bank writes their fraction): the stands and the cells are said apart.
 * French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { tableau: 'tableau', cases: 'cases', aumoins: 'aumoins' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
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

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: one wheel of 7 equal parts (do … si), spun twice; Yasmine loves the la
export const OPENING = { parts: ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], high: 1 };
// place 1: the racks (bars, then bells), the predictions, the reverse, one rack used twice, Théo, the copy
export const CARILLON_SET = {
  live1: { bars: ['do', 'sol'], bells: ['mi', 'la', 'si'], demo: [0, 0] },
  live2: { bars: ['do', 'fa', 'sol'], bells: ['ré', 'mi', 'la', 'si', 'do aigu'] },
  predict: [
    [4, 7],
    [5, 6],
    [3, 6],
    [5, 7],
  ],
  reverse: { bars: 2, want: 14 },
  twice: ['mi', 'la', 'si'],
  theo: [2, 6],
  copy: [3, 7],
};
// place 2: two dice of 6 faces; the demo throw; the predictions; the reverse; the wheel of 11 parts; Théo; the copy
export const MENUET_SET = {
  faces: 6,
  demo: [3, 4],
  first: 7,
  ends: [2, 12],
  predict: [
    { id: 'dix', label: 'la mesure 10', sums: [10] },
    { id: 'haut', label: 'une mesure de 10 à 12', sums: [10, 11, 12] },
    { id: 'cinq', label: 'la mesure 5', sums: [5] },
    { id: 'meme', label: 'une mesure où les deux dés montrent la même face', same: true },
  ],
  reverse: 5,
  wheel: { from: 2, to: 12 },
  theo: 4,
  copy: 8,
};
// place 3: the wheels (their notes, low first; `high`: how many LAST parts are high)
export const LOGE_SET = {
  four: { parts: ['do', 'mi', 'sol', 'la'], high: 1 },
  six: { parts: ['do', 'ré', 'mi', 'la', 'si', 'do aigu'], high: 3 },
  predict: [
    { parts: ['do', 'sol', 'la'], high: 1, what: 'au moins un la' },
    { parts: ['do', 'la', 'si'], high: 2, what: 'au moins une note aiguë' },
    { parts: ['do', 'ré', 'mi', 'fa', 'la', 'si', 'do aigu'], high: 3, what: 'au moins une note aiguë' },
    { parts: ['do', 'ré', 'mi', 'fa', 'la', 'si'], high: 2, what: 'au moins une note aiguë' },
  ],
  reverse: { n: 8, none: 25 },
  theo: { parts: ['do', 'la'], high: 1 },
  copy: { n: 8, high: 1 },
};

const STORY0 = {
  title: 'La nouvelle sonnerie',
  subtitle: 'Le club de musique compose la sonnerie du collège',
  lead: '🔔 La nouvelle sonnerie',
  hello:
    'Le collège change de sonnerie ! Le club de musique la compose avec le hasard : deux notes tirées l’une après l’autre.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Chaque matin, la nouvelle sonnerie tire deux notes, l’une après l’autre, sur la même roue de ${OPENING.parts.length} parts égales : ${OPENING.parts.join(', ')}. Yasmine adore le la. Quelle est la probabilité d’entendre au moins une fois la ?`,
    answers: [
      ['deux', '$\\dfrac{2}{7}$'],
      ['treize', '$\\dfrac{13}{49}$'],
      ['un', '$\\dfrac{1}{49}$'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le collège !',
    right: 'treize',
    key: K.aumoins,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$1 - \\dfrac{36}{49} = \\dfrac{13}{49}$',
    closeSay: 'Dernière étape : la sonnerie du matin et le la de Yasmine, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La sonnerie tire deux notes, l’une après l’autre, sur une roue de 7 parts égales : do, ré, mi, fa, sol, la, si. 1) Combien d’issues cette expérience a-t-elle ? 2) Combien d’issues ne comportent aucun la ? 3) Calculer la probabilité d’entendre au moins une fois la. 4) Yasmine pensait $\\frac{2}{7}$. Expliquer son erreur.',
      lines: [
        'Le tableau a 7 lignes et 7 colonnes : [[49]] issues équiprobables.',
        'Sans la : [[6]] lignes et [[6]] colonnes, soit [[36]] cases.',
        '$p(\\text{au moins un la}) = 1 - \\dfrac{\\ldots}{\\ldots}$ : [[36]] sur [[49]], donc [[13]] sur [[49]].',
        '$\\frac{2}{7}$, c’est [[14]] cases sur [[49]] : (la ; la) comptée [[deux fois|une fois|zéro fois]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le collège, un check-up : une table, des cases, une probabilité, deux fractions.',
    topics: {
      addition: { name: 'La table d’addition' },
      cases: { name: 'Compter les cases d’un tableau' },
      une: {
        name: 'Calculer une probabilité en comptant les issues',
        path: '/courses/college/3e/organisation_gestion_donnees_fonctions/probabilite-une-epreuve',
      },
      fractions: { name: 'Soustraire des fractions' },
      contraire: { name: 'L’événement contraire' },
    },
    questions: [
      {
        topic: 'addition',
        q: 'Dans une table d’addition, la case de la ligne 4 et de la colonne 5 contient…',
        right: '$9$',
        wrong: [
          ['$20$', 'C’est le produit.'],
          ['$45$', 'Tu as écrit 4 et 5 côte à côte.'],
        ],
      },
      {
        topic: 'cases',
        q: 'Un tableau a 5 lignes et 3 colonnes. Combien de cases ?',
        right: '$15$',
        wrong: [
          ['$8$', '$5 + 3$ compte les bords, pas les cases.'],
          ['$25$', 'Il n’a que 3 colonnes.'],
        ],
      },
      {
        topic: 'une',
        q: 'Une roue a 8 parts égales, dont 3 bleues. La probabilité de tomber sur le bleu ?',
        right: '$\\dfrac{3}{8}$',
        wrong: [
          ['$\\dfrac{3}{5}$', '5 compte les parts qui ne sont pas bleues.'],
          ['$\\dfrac{1}{3}$', 'Il y a 8 parts, pas 3.'],
        ],
      },
      {
        topic: 'fractions',
        q: '$1 - \\dfrac{4}{15}$ est égal à…',
        right: '$\\dfrac{11}{15}$',
        wrong: [
          ['$\\dfrac{3}{15}$', 'Tu as retiré 1 au numérateur : $1$, c’est $\\dfrac{15}{15}$.'],
          ['$\\dfrac{4}{14}$', 'Tu as retiré 1 au dénominateur.'],
        ],
      },
      {
        topic: 'contraire',
        q: 'Un événement a pour probabilité 0,55. Son événement contraire a pour probabilité…',
        right: '$0{,}45$',
        wrong: [
          ['$0{,}55$', 'C’est la probabilité de l’événement lui-même.'],
          ['$1{,}55$', 'Une probabilité ne dépasse pas 1.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'carillon',
      name: 'Le carillon',
      icon: '🎼',
      key: K.tableau,
      module: 1,
      set: {
        ...CARILLON_SET,
        dire1: [
          r('Chaque lame va avec chacune des 5 clochettes : 3 lignes de 5 cases'),
          w('On ajoute : $3 + 5$', '8 compte les notes, pas les sonneries.', 'somme'),
          w('On compte chaque note deux fois', 'Le tableau n’a pas 16 cases.'),
        ],
        dire2: [
          r('une issue : une lame, puis une clochette'),
          w('une note', 'Une case joue deux notes.'),
          w('une épreuve', 'Une épreuve, c’est tirer la lame, ou tirer la clochette : un bord du tableau.'),
        ],
        why: [
          r('Autant de lignes que de lames, autant de cases par ligne que de clochettes'),
          w('On ajoute les lames et les clochettes', 'Le compteur a dépassé leur somme.', 'somme'),
          w('Chaque note sonne une fois', 'Chaque case joue deux notes.'),
        ],
        theoList: [
          r('Il a ajouté : chaque lame va avec chacune des 6 clochettes'),
          w('Il a oublié une note', 'Il n’y a que 8 notes : il n’en a oublié aucune.'),
          w('C’est juste', 'La lame do va déjà avec 6 clochettes à elle seule.', 'somme'),
        ],
        copy: {
          ask: 'Pour la sonnerie de la récréation, la machine tire une lame parmi 3 (do, fa, sol), puis une clochette parmi 7, sur deux roues partagées en parts égales. 1) Justifier qu’on peut ranger toutes les sonneries dans un tableau à double entrée. 2) Combien y a-t-il de sonneries possibles ? 3) Quelle est la probabilité de chacune ?',
          lines: [
            'Une ligne par [[lame|clochette|sonnerie]], une colonne par clochette : chaque case est une issue.',
            'Le tableau a [[3]] lignes et [[7]] colonnes.',
            'Il y a [[21]] sonneries possibles, toutes [[équiprobables|de plus en plus rares]].',
            'Chaque sonnerie a une probabilité de $\\dfrac{1}{\\ldots}$ : [[21]].',
          ],
        },
      },
    },
    {
      id: 'menuet',
      name: 'Le menuet aux dés',
      icon: '🎲',
      key: K.cases,
      module: 2,
      set: {
        ...MENUET_SET,
        dire1: [
          r('Les cases ont toutes autant de chances ; les pupitres, non'),
          w('Parce qu’il y a plus de cases', 'Plus nombreuses ne veut pas dire équiprobables.'),
          w('Parce que le piano préfère le 7', 'Le piano joue la mesure que les dés choisissent.'),
        ],
        dire2: [
          r('deux issues différentes, de même somme'),
          w('une seule issue, comptée une fois', 'Dans l’une, le dé rouge montre 2 ; dans l’autre, 5.', 'ordre'),
          w('deux cases, mais une seule compte', 'Chaque case a autant de chances que les autres.', 'ordre'),
        ],
        why: [
          r('Ses cases favorables, comptées sur toutes les cases de la partition'),
          w('Un pupitre parmi tous les pupitres', 'Les pupitres n’ont pas tous autant de cases.', 'sommes-egales'),
          w('Sa mesure est loin du 7', 'Loin ou près du 7, on compte ses cases.'),
        ],
        theoList: [
          r('Il a oublié (3 ; 1) : le dé rouge et le dé bleu ne sont pas le même dé'),
          w('Il a oublié $4 + 0$', 'Un dé n’a pas de face 0.'),
          w('C’est juste', 'Brosse la diagonale du 4 et compte.', 'ordre'),
        ],
        copy: {
          ask: 'Au menuet aux dés, on lance un dé rouge et un dé bleu, équilibrés, numérotés de 1 à 6 ; la somme des deux faces choisit la mesure que joue le piano. 1) Combien d’issues l’expérience a-t-elle ? 2) Dans combien de cases du tableau la somme vaut-elle 8 ? 3) Calculer la probabilité que le piano joue la mesure 8 et comparer avec la mesure 7.',
          lines: [
            'Le tableau a [[6]] lignes et [[6]] colonnes : [[36]] issues équiprobables.',
            'La somme 8 occupe [[5]] cases.',
            '$p(\\text{mesure } 8) = \\dfrac{\\ldots}{\\ldots}$ : [[5]] sur [[36]].',
            'La mesure 8 est jouée [[moins souvent|plus souvent|aussi souvent]] que la mesure 7.',
          ],
        },
      },
    },
    {
      id: 'loge',
      name: 'La loge',
      icon: '🔔',
      key: K.aumoins,
      module: 3,
      set: {
        ...LOGE_SET,
        dire1: [
          r('« aucune note aiguë »'),
          w(
            '« deux notes aiguës »',
            '(la ; si) serait dans les deux : un événement et son contraire n’ont aucune case commune.',
            'contraire',
          ),
          w(
            '« une seule note aiguë »',
            '(do ; la) serait dans les deux : un événement et son contraire n’ont aucune case commune.',
            'exactement',
          ),
        ],
        dire2: [
          r('Les cases sans note aiguë forment un seul bloc : on le compte d’un coup, sans compter deux fois'),
          w('Parce que le feutre est plus grand', 'Sur la roue de 4, il couvre 9 cases, et il en reste 7.'),
          w(
            'Parce que les films se trompent',
            'Les films comptent juste, à condition de ne pas prendre la case du coin deux fois.',
            'coin',
          ),
        ],
        why: [
          r('Les cases sans note aiguë forment un carré : je le retire de tout le tableau'),
          w(
            'Une chance sur le nombre de parts, deux fois',
            'Deux fois une chance compte la case du coin deux fois.',
            'coin',
          ),
          w(
            'Je compte les cases sous le feutre',
            'Le feutre couvre « aucune fois » : il en reste à prendre.',
            'contraire',
          ),
        ],
        theoList: [
          r('Il a compté (la ; la) deux fois : la case (do ; do) n’a pas de la'),
          w('C’est vrai, c’est sûr', 'Touche la case (do ; do) : elle sonne sans aucun la.', 'coin'),
          w(
            'Il fallait 2 sur 4',
            'Ton 2 ne prend que les cases où le la sonne une fois : touche (la ; la).',
            'exactement',
          ),
        ],
        copy: {
          ask: 'La sonnerie du gymnase tire deux notes, l’une après l’autre, sur une roue de 8 parts égales : do, ré, mi, fa, sol, la, si, do aigu. Seul le do aigu s’entend de l’autre bout du terrain. On pourra s’aider d’un tableau à double entrée. 1) Combien d’issues cette expérience a-t-elle ? 2) Combien d’issues ne comportent aucun do aigu ? 3) Calculer la probabilité d’entendre au moins une fois le do aigu.',
          lines: [
            'Le tableau a [[64]] cases équiprobables.',
            'Sans do aigu : [[7]] lignes et [[7]] colonnes, soit [[49]] cases.',
            '« Au moins un do aigu » est le contraire de « [[aucun do aigu|deux do aigus|un seul do aigu]] ».',
            '$p(\\text{au moins un do aigu}) = 1 - p(\\text{aucun})$ : [[15]] sur [[64]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.tableau]: {
      icon: '🎼',
      title: 'Deux épreuves : le tableau à double entrée',
      idea: 'Une expérience à deux épreuves enchaîne deux expériences aléatoires. Une issue est formée des deux résultats, dans l’ordre : (do ; mi) n’est pas (mi ; do). Le tableau a une ligne par issue de la première épreuve, une colonne par issue de la seconde : chaque case est une issue. Si les issues de chaque épreuve sont équiprobables, les cases le sont aussi.',
      formula: '3 \\times 5 = 15',
      method: [
        'Les issues de la 1re épreuve en lignes.',
        'Celles de la 2de en colonnes.',
        'Nombre d’issues $=$ lignes $\\times$ colonnes.',
      ],
      trap: 'On n’ajoute pas : $3 + 5$ compte des notes. Quand la même roue sert deux fois, (la ; la) est une issue, et (mi ; la), (la ; mi) en sont deux.',
      exam: {
        ask: 'Une lame parmi 3, puis une clochette parmi 7 : combien de sonneries, et quelle probabilité pour chacune ?',
        answer: [
          'Le tableau a 3 lignes et 7 colonnes : $3 \\times 7 = 21$ issues.',
          'Elles sont équiprobables : chacune a pour probabilité $\\dfrac{1}{21}$.',
        ],
      },
      short: 'lignes $\\times$ colonnes',
      lab: { kind: 'tableau', first: { a: 3, b: 5 } },
    },
    [K.cases]: {
      icon: '🎲',
      title: 'Compter les cases favorables',
      idea: 'Un événement est réalisé par certaines issues : ses cases favorables. Quand les cases du tableau sont équiprobables, la probabilité de l’événement est le nombre de cases favorables divisé par le nombre de toutes les cases.',
      formula: 'p(A) = \\dfrac{\\text{cases favorables}}{\\text{toutes les cases}}',
      method: [
        'Je dresse le tableau.',
        'Je repère les cases de l’événement.',
        'Je divise leur nombre par le nombre de cases.',
      ],
      trap: 'Les sommes n’ont pas autant de chances : la somme 7 occupe 6 cases, la somme 2 une seule. (2 ; 5) et (5 ; 2) sont deux cases.',
      exam: {
        ask: 'Un dé rouge, un dé bleu : la probabilité que la somme vaille 8 ?',
        answer: [
          'La somme 8 occupe 5 cases du tableau de $6 \\times 6$ cases.',
          '$p(\\text{mesure } 8) = \\dfrac{5}{36}$',
        ],
      },
      short: 'favorables sur toutes les cases',
      lab: { kind: 'cases', first: { n: 6, m: 6, ev: 'sum', s: 7, t: 7 } },
    },
    [K.aumoins]: {
      icon: '🔔',
      title: 'Au moins une fois : par le contraire',
      idea: '« Au moins une fois » veut dire une fois ou deux fois. Son événement contraire est « aucune fois » : ses cases forment un seul bloc, facile à compter.',
      formula: 'p(\\text{au moins une fois}) = 1 - p(\\text{aucune fois})',
      method: ['Je compte les cases de « aucune fois ».', 'Je calcule sa probabilité.', 'Je la retire à $1$.'],
      trap: '$4 + 4$ prend la case (la ; la) deux fois. « Exactement une fois » n’a pas la case (la ; la) : ce n’est pas « au moins une fois ».',
      exam: {
        ask: 'Une roue de 8 parts, un seul do aigu, tournée deux fois : la probabilité d’au moins un do aigu ?',
        answer: ['Aucun do aigu : $7 \\times 7 = 49$ cases sur 64.', '$1 - \\dfrac{49}{64}$ $= \\dfrac{15}{64}$'],
      },
      short: '$1 - p(\\text{aucune fois})$',
      lab: { kind: 'aumoins', first: { n: 4, k: 1 } },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    somme: { name: 'Ajouter les issues des deux épreuves au lieu de les multiplier' },
    'sommes-egales': { name: 'Croire que les sommes de deux dés ont autant de chances' },
    coin: { name: 'Compter deux fois la case du coin' },
    ordre: { name: 'Prendre (2 ; 5) et (5 ; 2) pour une seule issue' },
    double: { name: 'Oublier les doubles, comme (la ; la)' },
    contraire: { name: 'Donner la probabilité de « aucune fois » pour « au moins une fois »' },
    exactement: { name: 'Prendre « au moins une fois » pour « exactement une fois »' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis la sonnerie du matin.',
    questions: [
      {
        key: K.tableau,
        q: 'Un dé de 4 faces, puis une roue de 5 parts : combien d’issues ?',
        right: '$20$',
        wrong: [
          ['$9$', '$4 + 5$ : on n’ajoute pas, chaque face va avec chaque part.'],
          ['$4$', 'Il n’y a pas que les faces du dé.'],
        ],
      },
      {
        key: K.cases,
        q: 'Deux dés de 6 faces : la probabilité que la somme vaille 6 ?',
        right: '$\\dfrac{5}{36}$',
        wrong: [
          ['$\\dfrac{1}{11}$', 'Les sommes n’ont pas toutes autant de cases.'],
          ['$\\dfrac{1}{6}$', 'Ce sont les cases de la somme 7.'],
        ],
      },
      {
        key: K.aumoins,
        q: 'Une pièce lancée deux fois : la probabilité d’au moins un « pile » ?',
        right: '$\\dfrac{3}{4}$',
        wrong: [
          ['$\\dfrac{1}{2}$', 'C’est pour un seul lancer.'],
          ['$\\dfrac{1}{4}$', 'C’est « aucun pile ».'],
        ],
      },
      {
        key: K.aumoins,
        q: 'Une roue de 9 parts, une seule verte, tournée deux fois : $p(\\text{aucun vert}) = \\dfrac{64}{81}$. Et au moins un vert ?',
        right: '$\\dfrac{17}{81}$',
        wrong: [
          ['$\\dfrac{64}{81}$', 'C’est « aucun vert ».'],
          ['$\\dfrac{2}{9}$', 'Deux fois une chance sur 9 compte deux fois la case du coin.'],
        ],
      },
      {
        key: K.cases,
        q: 'Deux dés de 4 faces : la probabilité que les deux montrent la même face ?',
        right: '$\\dfrac{4}{16}$',
        wrong: [
          ['$\\dfrac{1}{16}$', 'Il y a un double par face.'],
          ['$\\dfrac{4}{8}$', 'Le tableau a $4 \\times 4$ cases.'],
        ],
      },
    ],
    // four notebooks, two trays: one épreuve, two épreuves — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.cases,
        text: '📓 Une roue de 11 parts égales, numérotées de 2 à 12 : la probabilité du 7…',
        choices: [
          r('une épreuve : on compte les parts'),
          w(
            'deux épreuves : on dresse le tableau',
            'Une seule roue, tournée une fois : une seule épreuve.',
            'sommes-egales',
          ),
        ],
      },
      {
        key: K.cases,
        text: '📓 Un dé rouge et un dé bleu : la probabilité que la somme vaille 7…',
        choices: [
          r('deux épreuves : on dresse le tableau'),
          w(
            'une épreuve : on compte les parts',
            'Deux dés : deux épreuves, une case par couple de faces.',
            'sommes-egales',
          ),
        ],
      },
      {
        key: K.tableau,
        text: '📓 Un sac de 5 jetons, dont 2 rouges, un seul tirage : la probabilité du rouge…',
        choices: [
          r('une épreuve : on compte les parts'),
          w('deux épreuves : on dresse le tableau', 'Un seul jeton est tiré : une seule épreuve.'),
        ],
      },
      {
        key: K.aumoins,
        text: '📓 La roue de 4 notes tournée deux fois : la probabilité d’au moins un la…',
        choices: [
          r('deux épreuves : on dresse le tableau'),
          w('une épreuve : on compte les parts', 'La roue tourne deux fois : deux épreuves.', 'coin'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    all: {
      count: (n) => `Ton nombre, ${n}, n’est pas le nombre de cases : touche-les.`,
      denom: (q) => `Ton dénominateur, ${q}, n’est pas le nombre de cases du tableau.`,
      numer: (p) => `Ton numérateur, ${p}, ne compte pas les cases de l’événement : touche-les.`,
      fracField: 'probabilité',
      fracSmall: 'tape le numérateur, puis le dénominateur',
      numSmall: 'tape le nombre',
      twoWays: (p, q, a, b) => `$\\dfrac{${p}}{${q}} = \\dfrac{${a}}{${b}}$`,
    },
    carillon: {
      hello:
        'Voici la salle de musique et la machine à sonneries : à gauche les lames graves, à droite les clochettes.',
      goalPlay: 'Jouer toutes les sonneries',
      goalTable: 'Le tableau d’abord',
      goalCount: 'Compter les sonneries',
      nora: 'Nora : « Une sonnerie, c’est une lame grave, puis une clochette. Écoute : do, puis mi. »',
      strikeQ: 'Frappe une lame, puis une clochette.',
      strikeHow: 'Clique sur une lame grave, puis sur une clochette.',
      barLit: 'La lame sonne : c’est la 1re note. Une clochette, maintenant.',
      already: 'Celle-là est déjà au tableau.',
      bellFirst: 'Une sonnerie commence par une lame grave.',
      allSix: 'Nora : « 2 lames, 3 clochettes : 6 sonneries, et chacune a sa case. »',
      yasmine: 'Yasmine : « Trop de sonneries à jouer une à une : prépare le tableau. »',
      labelQ: 'Porte chaque étiquette sur un bord du tableau.',
      labelHow: 'Glisse une étiquette, ou clique-la, puis clique un bord.',
      leftNo: 'Le bord gauche reçoit la 1re note : une lame.',
      topNo: 'Le bord du haut reçoit la 2e note : une clochette.',
      pickEdge: 'Clique maintenant un bord du tableau.',
      tapCells: 'Toutes les étiquettes sont posées. Touche une case : elle joue sa sonnerie.',
      countQ: 'Combien de sonneries ?',
      count8: '8 compte les notes. Une sonnerie en joue deux : touche une case.',
      count16: 'Ton tableau n’a pas autant de cases.',
      countOk: 'Oui : 15 sonneries, une par case.',
      dire1Q: 'Pourquoi 3 lames et 5 clochettes donnent-elles 15 sonneries ?',
      named1: 'Oui : chaque lame va avec chacune des clochettes.',
      dire2Q: 'Une case du tableau, c’est…',
      named2: 'Oui : une case est une issue. Tirer la lame est une épreuve, tirer la clochette en est une autre.',
      predict: 'D’autres casiers arrivent. Annonce le nombre de sonneries AVANT la machine.',
      estimateQ: (a, b) => `${a} lames et ${b} clochettes. À vue d’œil ?`,
      estimate: [
        ['plus', 'plus de 20 sonneries'],
        ['moins', 'moins de 20 sonneries'],
      ],
      predictQ: (a, b) => `${a} lames et ${b} clochettes : combien de sonneries ?`,
      predNo: (v) => `Tu as annoncé ${v}. Regarde la machine remplir le tableau, puis d’autres casiers arrivent.`,
      predOk: 'Bien vu : le compteur s’arrête sur ton nombre.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : autant de lignes que de lames, autant de cases par ligne que de clochettes.',
      reverse: 'Le club veut exactement 14 sonneries, avec 2 lames.',
      reverseQ: 'Combien de clochettes faut-il ?',
      reverseNo: (v, n) => `Avec ${v} clochettes, le tableau a ${n} cases.`,
      reverseBig: 'Le cadre ne tient pas plus de 12 clochettes.',
      reverseOk: '2 lignes de 7 cases : 14 sonneries.',
      twice: 'Yasmine : « Pour la cantine : un seul cadre de 3 clochettes, tourné deux fois. »',
      twiceTap1: 'Touche la case mi, puis la.',
      twiceTap2: 'Touche la case la, puis mi.',
      twiceTap3: 'Touche la case la, puis la.',
      twiceHow: 'La case qui clignote.',
      twiceUp: 'mi, puis la : la sonnerie monte.',
      twiceDown: 'la, puis mi : elle descend. Ce n’est pas la même sonnerie.',
      twiceSame: 'la, puis la : la même note deux fois. C’est une sonnerie aussi.',
      twiceQ: 'Avec une seule roue tournée deux fois, combien de sonneries ?',
      twice6: 'Ta liste n’a pas les sonneries où la même clochette sonne deux fois.',
      twice3:
        'Ta liste n’a pas de doubles, et compte une seule fois (mi ; la) et (la ; mi) : l’une monte, l’autre descend.',
      twiceOk: 'Oui : 3 lignes de 3 cases, les doubles compris.',
      theo: 'Dans le carnet de Théo : « 2 lames et 6 clochettes : $2 + 6 = 8$ sonneries. »',
      theoQ: 'Qu’en dis-tu ?',
      theoOk: 'Oui : il a ajouté au lieu de multiplier.',
      theoCountQ: 'Combien de sonneries avec 2 lames et 6 clochettes ?',
      theoCountOk: '$2 \\times 6 = 12$ sonneries.',
      copy: 'Dernière étape du carillon : la sonnerie de la récréation, comme au brevet.',
    },
    menuet: {
      hello: 'Voici la salle polyvalente. Le club répète un menuet : deux dés choisissent la mesure que joue le piano.',
      history: 'C’est un vrai jeu de musique, publié en 1792 : la somme des deux dés appelle un pupitre.',
      goalThrow: 'Lancer les dés',
      goalPaint: 'Les cases du pupitre 7',
      goalProb: 'La mesure 7',
      arnaud: 'Mme Arnaud lance : dé rouge 3, dé bleu 4. La case s’allume, et le pupitre 7 joue sa mesure.',
      throwQ: 'Lance les dés trois fois.',
      throwHow: 'Glisse le gobelet et lâche-le, ou clique dessus.',
      thrown: (a, b, s) => `Dé rouge ${a}, dé bleu ${b} : le pupitre ${s} joue.`,
      nora: 'Nora : « 11 pupitres : chacun a une chance sur 11. »',
      yasmine: 'Yasmine : « Regardons les cases. Lesquelles appellent le pupitre 7 ? »',
      brushQ: 'Peins les cases qui appellent le pupitre 7.',
      brushHow: 'Un trait de pinceau le long des cases, ou un clic par case.',
      notOf: (s) => `Cette case appelle le pupitre ${s}.`,
      sevenDone: 'Le pupitre 7 a 6 cases.',
      twoQ: 'Et le pupitre 2 ? Peins ses cases.',
      twoDone: 'Le pupitre 2 n’a qu’une case : rouge 1, bleu 1.',
      twelveQ: 'Et le pupitre 12 ?',
      twelveDone: 'Le pupitre 12 aussi n’a qu’une case.',
      cascade: 'Regarde : chaque case descend sous son pupitre.',
      yasmine2: 'Yasmine : « Les pupitres n’ont pas tous autant de cases. »',
      probQ: 'Quelle est la probabilité que le piano joue la mesure 7 ?',
      prob11: 'Ta fraction compte les pupitres : ils n’ont pas tous autant de cases.',
      prob611: 'Les cases favorables se comptent sur toutes les cases du tableau, pas sur les pupitres.',
      probOk: 'Oui : 6 cases favorables sur toutes les cases du tableau.',
      dire1Q: 'Pourquoi compter des cases, et pas des pupitres ?',
      named1: 'Oui : ce sont les cases qui ont toutes autant de chances.',
      dire2Q: 'La case (rouge 2 ; bleu 5) et la case (rouge 5 ; bleu 2)…',
      named2: 'Oui : deux issues différentes, chacune sa case.',
      predict: 'D’autres mesures. Annonce leur probabilité AVANT que la partition se peigne.',
      estimateQ: (label) => `${label[0].toUpperCase()}${label.slice(1)} : à vue d’œil ?`,
      estimate: [
        ['plus', 'plus souvent que la 7'],
        ['autant', 'aussi souvent'],
        ['moins', 'moins souvent'],
      ],
      predictQ: (label) => `La probabilité de ${label} ?`,
      predNo: (p, q) => `Tu as annoncé $\\dfrac{${p}}{${q}}$. Regarde la partition, puis une autre mesure arrive.`,
      predOk: 'Bien vu : la partition donne ta fraction.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : ses cases, sur toutes les cases.',
      reverse: 'Le pupitre 5 a 4 cases.',
      reverseQ: 'Quel autre pupitre est appelé aussi souvent que le 5 ? Touche-le.',
      reverseHow: 'Clique un pupitre.',
      reverseNo: (s, k) => `Le pupitre ${s} a ${k} case${k > 1 ? 's' : ''} ; le 5 en a 4.`,
      reverseSelf: 'C’est le pupitre 5 lui-même : cherche un autre pupitre.',
      reverseOk: 'Oui : le pupitre 9 a 4 cases, comme le 5.',
      wheel: 'Nora remplace les dés par UNE roue de 11 parts égales, numérotées de 2 à 12.',
      wheelQ: 'Avec la roue, la probabilité de la mesure 7 ?',
      wheelNo: 'La roue n’a pas de dé rouge ni de dé bleu : chaque part est une issue.',
      wheelDenom: (q) => `Ton dénominateur, ${q}, n’est pas le nombre de parts de la roue.`,
      wheelOk: 'Ici, oui : une seule épreuve, des parts égales, pas de tableau.',
      wheelAfter: 'Mêmes nombres, deux expériences : la roue et les deux dés.',
      theo: 'Dans le carnet de Théo : « La mesure 4 : $1 + 3$ et $2 + 2$, donc 2 cases. »',
      theoQ: 'Qu’en dis-tu ?',
      theoOk: 'Oui : rouge 3, bleu 1 est une autre case.',
      theoProbQ: 'Quelle est la probabilité de la mesure 4 ?',
      theoProbOk: 'Oui : (1 ; 3), (2 ; 2), (3 ; 1).',
      copy: 'Dernière étape du menuet : la mesure 8, comme au brevet.',
    },
    loge: {
      hello: 'Voici la loge, à l’entrée du collège. Ici, M. Lemoine règle la sonnerie de la semaine.',
      high1: 'M. Lemoine : « Graves sur des lames, aiguës sur des clochettes : la, si, do aigu. »',
      high2: 'M. Lemoine : « Seule une clochette s’entend au fond de la cour. »',
      goalSpin: 'Tourner la roue',
      goalFilms: 'Les deux films',
      goalFelt: 'Le feutre',
      spinQ: 'Tourne la roue deux fois : une sonnerie.',
      spinHow: 'Clique sur la roue : elle tourne deux fois.',
      spinAgain: 'Encore une sonnerie.',
      want: 'M. Lemoine : « Je veux au moins un la : sinon, au fond de la cour, on n’entend rien. »',
      filmQ: 'Pose le film « 1re note : la » sur une ligne, le film « 2e note : la » sur une colonne.',
      filmHow: 'Glisse un film, ou clique-le, puis clique une note du bord.',
      filmRow: (n) => `La ligne du ${n} n’a pas de la en 1re note.`,
      filmCol: (n) => `La colonne du ${n} n’a pas de la en 2e note.`,
      filmAcross: 'Ce film se pose en travers : sur une ligne.',
      filmDown: 'Ce film se pose en long : sur une colonne.',
      filmsOk: 'Les deux films sont posés. La case (la ; la) est sous les deux : elle sonne deux fois.',
      countQ: 'Combien de cases ont au moins un la ?',
      count8: 'La case (la ; la) est sous les deux films : ton compte la prend deux fois.',
      countOk: 'Oui : 7 cases ont au moins un la.',
      feltIdea: 'M. Lemoine : « Plus simple : cache les cases qui n’ont AUCUN la. »',
      feltQ: 'Agrandis le feutre par son coin : il doit couvrir les cases sans la.',
      feltHow: 'Glisse le coin du feutre, ou clique la dernière case à couvrir.',
      feltBig: (c) => `Le feutre couvre ${c} : elle a un la.`,
      feltSmall: (c) => `${c[0].toUpperCase()}${c.slice(1)} n’a pas de la, et elle sonne encore.`,
      feltOk: 'Le feutre couvre les cases sans la. Celles qui restent sont celles que tu as comptées.',
      leastQ: 'Et la probabilité d’avoir au moins un la ?',
      least916: '$\\dfrac{9}{16}$, c’est la probabilité de n’avoir AUCUN la : celle des cases sous le feutre.',
      leastOk: 'Oui : tout le tableau, moins les cases sous le feutre.',
      six: 'Nouvelle roue de 6 parts égales : do, ré, mi sont graves ; la, si, do aigu sont aiguës.',
      sixFeltQ: 'Le feutre seul : couvre les cases sans note aiguë.',
      sixFeltSmall: (c) => `${c[0].toUpperCase()}${c.slice(1)} n’a pas de note aiguë, et elle sonne encore.`,
      sixFeltBig: (c) => `Le feutre couvre ${c} : elle a une note aiguë.`,
      sixQ: 'La probabilité d’entendre au moins une note aiguë ?',
      six936: '$\\dfrac{9}{36}$ : la probabilité d’AUCUNE note aiguë, les cases sous le feutre.',
      sixOk: 'Oui : toutes les cases, sauf le bloc sous le feutre.',
      dire1Q: '« Au moins une note aiguë » est le contraire de…',
      named1: 'Oui : l’un ou l’autre, jamais les deux ; à eux deux, ils prennent tout le tableau.',
      dire2Q: 'Pourquoi le feutre plutôt que les films ?',
      named2: 'Oui : un seul bloc, compté d’un coup.',
      predict: 'D’autres roues. Annonce la probabilité AVANT que le feutre se pose.',
      estimateQ: (what) => `${what[0].toUpperCase()}${what.slice(1)} : plus d’une chance sur deux, ou moins ?`,
      estimate: [
        ['plus', 'plus d’une chance sur deux'],
        ['moins', 'moins d’une chance sur deux'],
      ],
      predictQ: (what) => `La probabilité d’entendre ${what} ?`,
      predNo: (p, q) => `Tu as annoncé $\\dfrac{${p}}{${q}}$. Regarde le feutre se poser, puis une autre roue arrive.`,
      predOk: 'Bien vu : tout le tableau, moins le feutre, donne ta fraction.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : le bloc sans note aiguë, retiré de tout le tableau.',
      reverse: 'Une roue de 8 notes cachées. « Aucune note aiguë » : $\\dfrac{25}{64}$.',
      reverseFeltQ: 'Agrandis le feutre jusqu’à couvrir 25 cases.',
      feltCount: (n) => `Ton feutre couvre ${n} cases.`,
      reverseQ: 'Combien de parts graves a la roue ?',
      reverseNo: (v, n) => `Avec ${v} parts graves, le feutre couvrirait ${n} cases.`,
      reverseOk: 'Oui : 5 parts graves, un bloc de 5 lignes et 5 colonnes.',
      exact: 'Retour à la roue de 4. M. Lemoine : « Et si je veux UN SEUL la, pas deux ? »',
      liftQ: 'Soulève la case du coin : la seule où le la sonne deux fois.',
      liftHow: 'Clique la case (la ; la).',
      liftNo: 'Cette case n’a qu’un la, ou aucun.',
      lifted: 'La case (la ; la) sort : le la y sonne deux fois.',
      exactQ: 'La probabilité d’entendre exactement un la ?',
      exact716: '$\\dfrac{7}{16}$ compte aussi (la ; la), où le la sonne deux fois.',
      exactOk: 'Oui : 6 cases sur 16.',
      exactAfter: 'Au moins une fois : une fois OU deux fois.',
      theo: 'Théo : « Roue de 2 parts, do et la. Au moins un la : $2 + 2 = 4$ cases sur 4, sûr ! »',
      theoQ: 'Qu’en dis-tu ?',
      theoOk: 'Oui : il a compté la case (la ; la) deux fois.',
      theoProbQ: 'La probabilité d’au moins un la, avec la roue de 2 parts ?',
      theoProbOk: 'Oui : 3 cases sur 4. Seule (do ; do) n’a pas de la.',
      copy: 'Dernière étape de la loge : la sonnerie du gymnase, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
