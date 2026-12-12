/**
 * « L’ouverture du skatepark » — the STORY of `equation-x-carre-egal-a` in its flat world `skate-park` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_EQUATION_X_CARRE_EGAL_A.md.
 * The town opens its new skatepark on Saturday; the skate club of the collège helps the architect, Mme Ferrand, finish
 * it. Zéro walks through the park with Inès and Hugo (Malik's mistakes are discussed), always forward, one key a place
 * (`yard.js › K`):
 *   1 « Le petit bowl »          (P1, combien) a laser level on the post, plots on the floor: two points of the wall at
 *                                 a positive height, one at the bottom, none under the floor; the quarter-pipe keeps one;
 *   2 « L’atelier des modules »  (P2, racines) a plate sawn into a square deck (x² = 16), two plates of 1 m² cut along
 *                                 their diagonals into a square of 2 m² (its side √2), that side swung about O on the plan
 *                                 of the bowl to √2 and −√2;
 *   3 « La zone street »         (P3, ramener) k module frames and a strip: the strip to the skip, the pallet dealt into
 *                                 the frames, x² read, then its sign, then x; the strip bigger than the floor; (x − 5)².
 * The opening question — where on the big bowl's wall (0,2x² m high) Inès stops at 1,8 m — is proved at the end as a
 * brevet copy (x² = 9: 3 m from the centre, on each side). Every number is computed again by `story.test.js` with its
 * own oracle. Rules: a wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew.
 * French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the yard's, `yard.js`: the save, the sheets, the coach read them). */
export const K = { combien: 'combien', racines: 'racines', ramener: 'ramener' };

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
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
/** HIS number as a sentence writes it back (a comma, a minus sign « − »). */
const his = (v) => {
  const t = Math.round(v * 10000) / 10000;
  return `${t < 0 ? '−' : ''}${String(Math.abs(t)).replace('.', ',')}`;
};
/** A number in KaTeX (`0{,}81`, `-1{,}3`). */
const tx = (v) => String(Math.round(v * 10000) / 10000).replace('.', '{,}');
/** v² in KaTeX, a negative in brackets. */
const sqTex = (v) => (v < 0 ? `(${tx(v)})^2` : `${tx(v)}^2`);
const sq = (v) => Math.round(v * v * 1e6) / 1e6;
const s = (n) => (Math.abs(n) >= 2 ? 's' : '');

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the big bowl's wall is 0,2x² m high, Inès stops at 1,8 m; the big bowl is 7 m wide
export const BIG = { k: 0.2, h: 1.8, half: 3.5 };
/** A number of the story in a sentence (`0,2`); `tx` writes it in KaTeX. */
const sx = (v) => String(v).replace('.', ',');
// place 1: the heights of the marks, the bottom, the grid; the predictions; the reverse; the quarter-pipe; Malik; the copy
export const BOWL_SET = {
  marks: [1, 1.69],
  floor: 0,
  grid: -0.3,
  predict: [0.81, -0.2, 0, 2.56],
  reverse: -0.7,
  quarter: 1.21,
  malik: -0.25,
  copy: { h: 0.64, low: -0.1 },
};
// place 2: the plate, the two small plates, the predictions (areas), the reverse (a side), the doubled side, Malik's 16
export const ATELIER_SET = {
  plate: { len: 8, wid: 2 },
  two: 2,
  predict: [7, 19, 30, 0.5],
  reverse: 2.5,
  double: 2,
  malik: 16,
  copy: 6,
};
// place 3: the floors (k frames, a strip b, a pallet c; the strip's sides in metres), the predictions, the reverse,
// the trap, the shifted bowl, Malik, the copy
export const STREET_SET = {
  six: { k: 6, b: 10, c: 64, strip: [5, 2] },
  four: { k: 4, b: 7, c: 23, strip: [3.5, 2] },
  predict: [
    { k: 5, b: 6, c: 86, strip: [3, 2] },
    { k: 7, b: 2, c: 30, strip: [2, 1] },
    { k: 8, b: 4, c: 76, strip: [4, 1] },
    { k: 3, b: 11, c: 14, strip: [5.5, 2] },
  ],
  reverse: { k: 7, side: 3, b: 4 },
  trap: { k: 4, b: 30, c: 26, strip: [6, 5] },
  shift: { c: 5, h: 0.81 },
  malik: { k: 3, c: 27, wrong: 24 },
  copy: { k: 2, b: 3, c: 15.5 },
};

/** The exact solutions of x² = a, chosen: √a and −√a among a ÷ 2 and its opposite, and √a alone. */
const exactList = (a) => [
  r(`$\\sqrt{${tx(a)}}$ et $-\\sqrt{${tx(a)}}$`),
  w(`$${tx(a / 2)}$ et $${tx(-a / 2)}$`, `$${sqTex(a / 2)} = ${tx(sq(a / 2))}$ : ce n’est pas ${his(a)}.`, 'moitie'),
  w(
    `$\\sqrt{${tx(a)}}$ seulement`,
    `$(-\\sqrt{${tx(a)}})^2$ vaut aussi ${his(a)} : il y a aussi une solution négative.`,
    'oubli-negatif',
  ),
];

const STORY0 = {
  title: 'L’ouverture du skatepark',
  subtitle: 'Une journée avec le club de skate du collège',
  lead: '🛹 L’ouverture du skatepark',
  hello: 'Samedi, la ville ouvre son skatepark ! Aujourd’hui, le club du collège aide l’architecte à le finir.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Sur le plan, la paroi du grand bowl a une hauteur de $${tx(BIG.k)} \\times x^2$ mètres, à $x$ mètres du centre. Inès veut s’arrêter sur la paroi à ${sx(BIG.h)} m de haut. Où peut-elle être ?`,
    answers: [
      ['deux', 'À 3 m du centre, d’un côté ou de l’autre'],
      ['un', 'À 3 m du centre, d’un seul côté'],
      ['neuf', 'À 9 m du centre'],
      ['coef', 'À environ 1,34 m du centre'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de la journée. En route pour le skatepark !',
    right: 'deux',
    key: K.ramener,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: `$${tx(BIG.k)}x^2 = ${tx(BIG.h)}$, donc $x = 3$ ou $x = -3$`,
    closeSay: 'Dernière étape : le grand bowl et l’arrêt d’Inès, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `La paroi du grand bowl a une hauteur de $${tx(BIG.k)}x^2$ mètres à $x$ mètres du centre. Inès veut s’arrêter à ${sx(BIG.h)} m de haut. 1) Montrer que $x$ vérifie $x^2 = a$, avec $a$ à préciser. 2) Résoudre. 3) Où Inès peut-elle s’arrêter ?`,
      lines: [
        `$${tx(BIG.k)}x^2 = ${tx(BIG.h)}$, donc $x^2 =$ [[9]]`,
        '[[9]] est positif : $x =$ [[3]] ou $x =$ [[−3]]',
        'Inès peut s’arrêter à [[3]] m du centre, [[de chaque côté|d’un seul côté|au fond]].',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. « La racine carrée d’un
  //    nombre » (4e) is not built: its name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant le skatepark, un check-up : des carrés, des racines, deux équations déjà vues.',
    topics: {
      carres: { name: 'La racine carrée d’un nombre' },
      probleme: {
        name: 'Mettre un problème en équation',
        path: '/courses/college/3e/nombres_calculs/mettre-un-probleme-en-equation',
      },
      produit: {
        name: 'Résoudre une équation produit nul',
        path: '/courses/college/3e/nombres_calculs/equation-produit-nul',
      },
    },
    questions: [
      {
        topic: 'carres',
        q: '$5^2$ vaut…',
        right: '$25$',
        wrong: [
          ['$10$', '$10$, c’est $5 \\times 2$.'],
          ['$7$', '$7$, c’est $5 + 2$.'],
        ],
      },
      {
        topic: 'carres',
        q: '$(-3)^2$ vaut…',
        right: '$9$',
        wrong: [
          ['$-9$', '$(-3) \\times (-3)$ : moins par moins donne plus.'],
          ['$-6$', '$-6$, c’est $(-3) \\times 2$.'],
        ],
      },
      {
        topic: 'carres',
        q: '$0{,}7^2$ vaut…',
        right: '$0{,}49$',
        wrong: [
          ['$1{,}4$', '$1{,}4$, c’est $0{,}7 \\times 2$.'],
          ['$4{,}9$', 'Le carré d’un nombre plus petit que 1 est plus petit que lui.'],
        ],
      },
      {
        topic: 'carres',
        q: '$\\sqrt{64}$ vaut…',
        right: '$8$',
        wrong: [
          ['$32$', '$32$, c’est la moitié de 64.'],
          ['$-8$', 'La racine carrée d’un nombre est toujours positive.'],
        ],
      },
      {
        topic: 'probleme',
        q: '$3x + 4 = 19$ donne $x =$…',
        right: '$5$',
        wrong: [
          ['$15$', '$15$, c’est $3x$ : il reste à diviser par 3.'],
          ['$7{,}67$', 'On retire 4 d’abord, puis on divise par 3.'],
        ],
      },
      {
        topic: 'produit',
        q: 'Les solutions de $(x - 2)(x + 5) = 0$ sont…',
        right: '$2$ et $-5$',
        wrong: [
          ['$-2$ et $5$', 'Avec $x = -2$ : $(-4) \\times 3$ ne fait pas 0.'],
          ['$2$ et $5$', 'Avec $x = 5$ : $3 \\times 10$ ne fait pas 0.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'bowl',
      name: 'Le petit bowl',
      icon: '🛹',
      key: K.combien,
      module: 1,
      set: {
        ...BOWL_SET,
        dire1: [
          r('Deux, à la même distance du centre, de chaque côté'),
          w('Un seul, du côté droit', 'Ton plot à $-1$ : $(-1)^2 = 1$, Inès s’y est arrêtée.', 'oubli-negatif'),
          w('Autant que la hauteur l’indique', 'À 1 m et à 1,69 m, tu as posé deux plots chaque fois.'),
        ],
        dire2: [
          r('Aucun : un carré n’est jamais négatif'),
          w('Un seul, au fond', 'Le fond est à 0 m, pas sous 0.', 'carre-negatif'),
          w(
            'Deux, des nombres négatifs',
            '$(-0{,}5)^2 = 0{,}25$ : le carré d’un négatif est positif.',
            'carre-negatif',
          ),
        ],
        why: [
          r('Le laser croise la paroi de chaque côté, ou au fond, ou pas du tout'),
          w('Le laser touche toujours deux points', 'Sous le fond, le laser ne touche rien.', 'carre-negatif'),
          w('Cela dépend de la largeur du bowl', 'Tous ces points sont sur la paroi du même petit bowl.'),
        ],
        malikList: [
          r('$(-0{,}5)^2 = 0{,}25$, pas $-0{,}25$ : aucune solution'),
          w('Il fallait $x = 0{,}5$', '$0{,}5^2$ vaut aussi $0{,}25$.', 'carre-negatif'),
          w('C’est juste', 'Pose le laser à $-0{,}25$ : il ne touche rien.', 'carre-negatif'),
        ],
        copy: {
          ask: 'Sur le plan, la paroi du petit bowl a une hauteur de $x^2$ mètres à $x$ mètres du centre. Le club fixe des réflecteurs sur la paroi à 0,64 m de haut, et voudrait un témoin à 0,1 m sous le fond. 1) Combien de solutions a l’équation $x^2 = 0{,}64$ ? Justifier. 2) Résoudre. 3) Le témoin peut-il être sur la paroi ?',
          lines: [
            '$0{,}64$ est [[positif|négatif|nul]], donc $x^2 = 0{,}64$ a [[2]] solutions.',
            '$x =$ [[0,8]] ou $x =$ [[−0,8]]',
            'Les réflecteurs sont de chaque côté, à [[0,8]] m du centre.',
            '$x^2 = -0{,}1$ a [[0]] solution : le témoin [[ne peut pas|peut]] être sur la paroi.',
          ],
        },
      },
    },
    {
      id: 'atelier',
      name: 'L’atelier',
      icon: '🪚',
      key: K.racines,
      module: 2,
      set: {
        ...ATELIER_SET,
        exactList,
        dire1: [
          r('$\\sqrt{2}$ et $-\\sqrt{2}$'),
          w('$1$ et $-1$, car $2 \\div 2 = 1$', '$1^2 = 1$ : le carré de 1 m² ne remplit pas le contour.', 'moitie'),
          w('$\\sqrt{2}$ seulement', 'Ton bâton a aussi touché la paroi à gauche, en $-\\sqrt{2}$.', 'oubli-negatif'),
          w('$1{,}41$ et $-1{,}41$', '$1{,}41^2 = 1{,}9881$ : ce n’est pas 2. C’est une valeur approchée.', 'approche'),
        ],
        dire2: [
          r('$\\sqrt{2}$ est la valeur exacte ; 1,41 n’en est qu’une valeur approchée'),
          w('C’est la même chose', 'Le mètre s’est arrêté entre 1,41 et 1,42.', 'approche'),
          w('$\\sqrt{2}$ est plus court', 'Les deux mesurent presque pareil : la question est d’être exact.'),
        ],
        doubleList: [
          r('Côté doublé, aire multipliée par 4 : il fallait $\\sqrt{2}$'),
          w('Hugo a raison', 'Quatre plaques de 1 m² dans son carré : 4 m².', 'double-cote'),
          w('Il fallait un côté de 1,5 m', '$1{,}5^2 = 2{,}25$ : un peu plus que 2 m².', 'approche'),
        ],
        malikList: [
          r('Il a divisé par 2 au lieu de chercher un nombre dont le carré fait 16'),
          w('Il a oublié $-8$', '$8^2 = 64$, pas 16.', 'moitie'),
          w('C’est juste', '$8 \\times 8$ dépasse 16 : le carré de 8 m ne tient pas dans le contour.', 'moitie'),
        ],
        copy: {
          ask: 'Le club veut un plateau carré de 6 m². On appelle $x$ son côté, en mètres. 1) Écrire l’équation. 2) Donner ses solutions exactes. 3) Donner le côté du plateau au centimètre près.',
          lines: [
            '$x^2 =$ [[6]]',
            'Les solutions sont [[$\\sqrt{6}$ et $-\\sqrt{6}$|$3$ et $-3$|$\\sqrt{6}$ seulement]].',
            'Une longueur est positive : le côté mesure environ [[2,45]] m.',
          ],
        },
      },
    },
    {
      id: 'street',
      name: 'La zone street',
      icon: '🧱',
      key: K.ramener,
      module: 3,
      set: {
        ...STREET_SET,
        dire1: [
          r('On retire la bande : $6x^2 = 54$'),
          w('On divise par 6 : $x^2 + 10 = 64$', 'La bande n’est pas partagée entre les modules.', 'coef'),
          w('On retire 6 : $x^2 + 10 = 58$', 'Six modules ne font pas 6 m² : 6 multiplie $x^2$.', 'coef'),
        ],
        dire2: [
          r('Son signe : il dit combien de solutions'),
          w('Rien, on prend la racine', 'Et si le nombre était négatif ?', 'carre-negatif'),
          w('Le coefficient', 'Il n’y en a plus : il a été divisé.', 'coef'),
        ],
        why: [
          r('On retire la bande, puis on partage le reste entre les modules'),
          w(
            'On partage toute la palette entre les modules',
            'La bande n’est pas un module : elle ne se partage pas.',
            'coef',
          ),
          w('On retire le nombre de modules', 'Le nombre de modules multiplie $x^2$ : on divise par lui.', 'coef'),
        ],
        malikList: [
          r('Il a retiré 3 au lieu de diviser par 3'),
          w('Il fallait diviser 27 par 9', 'Trois modules, pas neuf.', 'coef'),
          w('C’est juste', 'Trois modules de 24 m² font 72 m², pas 27.', 'coef'),
        ],
        copy: {
          ask: 'Dans le coin des débutants, deux modules carrés identiques et une bande de 3 m² couvrent 15,5 m². On appelle $x$ le côté d’un module, en mètres. 1) Montrer que $2x^2 + 3 = 15{,}5$ se ramène à $x^2 = a$, avec $a$ à préciser. 2) Résoudre l’équation. 3) Quelle est la longueur du côté d’un module ?',
          lines: [
            'On retire la bande : $2x^2 =$ [[12,5]]',
            'On divise par [[2|3|12,5]] : $x^2 =$ [[6,25]]',
            '[[6,25]] est positif : $x =$ [[2,5]] ou $x =$ [[−2,5]]',
            'Une longueur est positive : un module mesure [[2,5]] m de côté.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.combien]: {
      icon: '🔦',
      title: 'Combien de solutions ?',
      idea: 'L’équation $x^2 = a$ cherche les nombres dont le carré vaut $a$. Leur nombre dépend du signe de $a$ : un carré n’est jamais négatif.',
      formula: 'a > 0 : 2 \\text{ solutions} \\quad a = 0 : 1 \\quad a < 0 : 0',
      method: [
        'Je regarde le signe de $a$.',
        'Positif : deux solutions opposées. Nul : une seule, 0.',
        'Négatif : aucune solution.',
      ],
      trap: 'Écrire « $x^2 = -0{,}25$, donc $x = -0{,}5$ » : $(-0{,}5)^2 = 0{,}25$, et aucun carré ne vaut $-0{,}25$.',
      exam: {
        ask: 'Combien de solutions ont $x^2 = 49$, $x^2 = 0$ et $x^2 = -4$ ?',
        answer: ['$49 > 0$ : deux solutions. $x^2 = 0$ : une seule, 0.', '$-4 < 0$ : aucune solution.'],
      },
      short: 'le signe de $a$ dit combien',
      lab: { kind: 'combien', first: 1 },
    },
    [K.racines]: {
      icon: '📏',
      title: 'Les deux solutions',
      idea: 'Si $a$ est positif, $x^2 = a$ a deux solutions opposées : $\\sqrt{a}$, le nombre positif dont le carré vaut $a$, et $-\\sqrt{a}$.',
      formula: 'x^2 = a \\; (a > 0) : \\; x = \\sqrt{a} \\text{ ou } x = -\\sqrt{a}',
      method: [
        'Je vérifie que $a$ est positif.',
        'J’écris $x = \\sqrt{a}$ ou $x = -\\sqrt{a}$.',
        'Je simplifie si $a$ est un carré : $\\sqrt{16} = 4$.',
      ],
      trap: 'Écrire $\\sqrt{2} = 1{,}41$ : $1{,}41^2 = 1{,}9881$. 1,41 est une valeur approchée, la valeur exacte est $\\sqrt{2}$.',
      exam: {
        ask: 'Résoudre $x^2 = 5$, puis $x^2 = 36$.',
        answer: ['$5 > 0$ : $x = \\sqrt{5}$ ou $x = -\\sqrt{5}$.', '$36 > 0$ : $x = 6$ ou $x = -6$.'],
      },
      short: '$\\sqrt{a}$ et $-\\sqrt{a}$',
      lab: { kind: 'racines', first: 2 },
    },
    [K.ramener]: {
      icon: '🧱',
      title: 'Se ramener à $x^2 = a$',
      idea: 'Pour résoudre $kx^2 + b = c$, on isole $x^2$ : on retire $b$, on divise par $k$. Puis on regarde le signe du nombre obtenu.',
      formula: 'kx^2 + b = c \\;\\Rightarrow\\; x^2 = \\dfrac{c - b}{k}',
      method: [
        'Je retire $b$ des deux côtés.',
        'Je divise par $k$ : $x^2$ est seul.',
        'Je regarde le signe, puis je résous.',
      ],
      trap: 'Diviser d’abord, ou retirer $k$ : $3x^2 = 27$ ne donne pas $x^2 = 24$, mais $x^2 = 9$.',
      exam: {
        ask: 'Résoudre $4x^2 - 9 = 91$.',
        answer: ['$4x^2 = 100$, donc $x^2 = 25$.', '$25 > 0$ : $x = 5$ ou $x = -5$.'],
      },
      short: 'isoler $x^2$, puis le signe',
      lab: { kind: 'ramener', first: [6, 10, 64] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'oubli-negatif': { name: 'La solution négative oubliée : $-\\sqrt{a}$' },
    'carre-negatif': { name: 'Une solution donnée à $x^2 =$ un nombre négatif' },
    moitie: { name: 'La moitié de $a$ prise pour sa racine' },
    approche: { name: 'Une valeur approchée écrite comme exacte' },
    coef: { name: 'Diviser d’abord, ou retirer le coefficient' },
    'racine-oubliee': { name: 'S’arrêter à $x^2$ sans chercher $x$' },
    situation: { name: 'Une solution gardée que la situation refuse' },
    'double-cote': { name: 'Doubler le côté pour doubler l’aire' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le grand bowl.',
    questions: [
      {
        key: K.combien,
        q: 'Les solutions de $x^2 = -12$ sont…',
        right: 'aucune',
        wrong: [
          ['deux', 'Un carré n’est jamais négatif.'],
          ['une', 'Une seule solution, c’est pour $x^2 = 0$.'],
        ],
      },
      {
        key: K.racines,
        q: 'Les solutions de $x^2 = 0{,}09$ sont…',
        right: '$0{,}3$ et $-0{,}3$',
        wrong: [
          ['$0{,}045$', '$0{,}045$, c’est la moitié de $0{,}09$.'],
          ['$0{,}03$ et $-0{,}03$', '$0{,}03^2 = 0{,}0009$.'],
        ],
      },
      {
        key: K.racines,
        q: 'Les solutions de $x^2 = 13$ sont…',
        right: '$\\sqrt{13}$ et $-\\sqrt{13}$',
        wrong: [
          ['$\\sqrt{13}$', 'Le carré de $-\\sqrt{13}$ vaut aussi 13.'],
          ['$6{,}5$ et $-6{,}5$', '$6{,}5^2 = 42{,}25$.'],
        ],
      },
      {
        key: K.ramener,
        q: '$2x^2 - 7 = 43$ donne $x^2 =$…',
        right: '$25$',
        wrong: [
          ['$18$', 'On ajoute 7 avant de diviser par 2.'],
          ['$48$', 'Après $2x^2 = 50$, il reste à diviser par 2.'],
        ],
      },
      {
        key: K.ramener,
        q: 'Les solutions de $(x - 1)^2 = 9$ sont…',
        right: '$4$ et $-2$',
        wrong: [
          ['$4$ et $2$', 'Avec $x = 2$ : $(2 - 1)^2 = 1$.'],
          ['$3$ et $-3$', 'Ce sont les valeurs de $x - 1$, pas de $x$.'],
        ],
      },
    ],
    // four notebooks, three trays: two solutions, one, none — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.combien,
        text: '📓 $x^2 = 0{,}25$ a…',
        choices: [
          r('deux solutions'),
          w('une seule', 'Une seule solution, c’est pour $x^2 = 0$.', 'oubli-negatif'),
          w('aucune', '$0{,}25$ est positif.', 'carre-negatif'),
        ],
      },
      {
        key: K.ramener,
        text: '📓 $x^2 + 5 = 5$ a…',
        choices: [
          r('une seule'),
          w('deux solutions', 'Retire 5 d’abord : que vaut $x^2$ ?', 'coef'),
          w('aucune', 'Retire 5 d’abord : que vaut $x^2$ ?', 'coef'),
        ],
      },
      {
        key: K.ramener,
        text: '📓 $3x^2 = -12$ a…',
        choices: [
          r('aucune'),
          w('deux solutions', 'Divise par 3 : regarde le signe.', 'carre-negatif'),
          w('une seule', 'Divise par 3 : regarde le signe.', 'carre-negatif'),
        ],
      },
      {
        key: K.ramener,
        text: '📓 $10 - x^2 = 1$ a…',
        choices: [
          r('deux solutions'),
          w('aucune', 'Isole $x^2$ : $x^2 = 10 - 1$.', 'coef'),
          w('une seule', 'Isole $x^2$ : $x^2 = 10 - 1$.', 'coef'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    bowl: {
      hello: 'Le petit bowl coupé en deux sur le plan : depuis le centre, à gauche négatif, à droite positif.',
      plan: 'Sur le plan, la paroi est à $x^2$ mètres de haut, à $x$ mètres du centre.',
      goalMarks: 'Les repères',
      goalFloor: 'Le fond',
      goalGrid: 'La grille',
      marks: 'Mme Ferrand : « Inès veut des repères là où la paroi est à 1 m de haut. »',
      laserQ: (h) => `Monte le laser à ${his(h)} m.`,
      laserDownQ: (h) => `Descends le laser à ${his(h)} m.`,
      laserHow: 'Glisse le niveau le long du poteau, ou tape sa hauteur.',
      laserField: 'hauteur',
      plotQ: 'Pose un plot sous un point de la paroi que le laser touche.',
      plotHow: 'Glisse un plot sur le sol, ou clique sur l’axe.',
      plotNo: (x, y, h) => `À ${his(Math.abs(x))} m du centre, la paroi est à ${his(y)} m de haut, pas à ${his(h)} m.`,
      plotOk: (x, h) => `$${sqTex(x)} = ${tx(h)}$ : Inès s’arrête à ton plot.`,
      plotTaken: 'Un plot est déjà là.',
      hugo: 'Hugo, de l’autre côté : « Et de mon côté ? »',
      second: 'Une deuxième hauteur : 1,69 m.',
      floor: 'Mme Ferrand : « Un repère au fond, à 0 m. »',
      floorOk: '$0^2 = 0$ : Inès s’arrête au fond.',
      floorAgainQ: 'Essaie de poser un deuxième plot au fond.',
      floorNo: (y) => `Ici la paroi est à ${his(y)} m : un seul point du bowl est à 0 m.`,
      grid: 'Hugo : « Et à la grille, 30 cm sous le fond ? »',
      gridQ: 'Le laser passe sous le bowl. Essaie un plot où tu veux.',
      gridTry: (x, y) => `À ${his(x)} m, la paroi est à ${his(y)} m de haut.`,
      gridOk: 'La paroi ne descend jamais sous le fond : un carré n’est jamais négatif.',
      dire1Q: 'Pour une hauteur positive, combien de points de la paroi ?',
      named1: 'Oui : deux points, à la même distance du centre, de chaque côté.',
      dire2Q: 'Et pour une hauteur négative ?',
      named2: 'Oui : aucun. Un carré n’est jamais négatif.',
      predict: 'Le laser va changer de hauteur. Annonce combien de points il touchera AVANT qu’il bouge.',
      estimateQ: (h) => `Le laser va à ${his(h)} m. À vue d’œil ?`,
      estimate: [
        ['plusieurs', 'plusieurs points'],
        ['peu', 'aucun ou un'],
      ],
      predictQ: (h) => `Le laser va à ${his(h)} m. Combien de points de la paroi va-t-il toucher ?`,
      predictSmall: 'tape le nombre',
      predNo: (v, h) => `Tu as annoncé ${his(v)}. Regarde le laser à ${his(h)} m, puis une autre hauteur arrive.`,
      predOk: 'Bien vu : le laser touche autant de points que tu l’as annoncé.',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui. La hauteur décide : de chaque côté, au fond, ou rien.',
      reverse: 'Un plot est déjà posé à $-0{,}7$ m.',
      reverseQ: 'À quelle hauteur la paroi est-elle au-dessus de ce plot ?',
      reverseSmall: 'tape la hauteur, en m',
      reverseNo: (v) => `Le laser à ${his(v)} m ne touche pas la paroi au-dessus du plot.`,
      reverseOk: '$(-0{,}7)^2 = 0{,}49$ : le laser touche la paroi juste au-dessus du plot.',
      quarter: 'Au bord du parc, une rampe n’a qu’une seule paroi : la même courbe, pour $x$ de 0 à 1,6.',
      quarterQ: 'Inès s’arrête à 1,21 m de haut sur la rampe. À combien d’endroits ?',
      quarterSmall: 'tape le nombre',
      quarterTwo: 'Ton deuxième endroit, à $-1{,}1$ : il n’y a pas de paroi, Inès roulerait dans le vide.',
      quarterNo: (v) => `${his(v)} endroit${s(v)} ? Regarde où le laser à 1,21 m croise la rampe.`,
      quarterOk: 'Oui : un seul endroit, à 1,1 m. $x^2 = 1{,}21$ a deux solutions ; la rampe n’en garde qu’une.',
      malik: 'Malik écrit : « $x^2 = -0{,}25$, donc $x = -0{,}5$. »',
      malikQ: 'Qu’en dis-tu ?',
      malikOk: 'Oui. Le laser à $-0{,}25$ m passe sous la paroi : aucun point.',
      malikCountQ: 'Combien de solutions a $x^2 = -0{,}25$ ?',
      malikCountSmall: 'tape le nombre',
      malikCountNo: (v) => `${his(v)} solution${s(v)} ? Le laser à $-0{,}25$ m ne croise pas la paroi.`,
      copy: 'Dernière étape du bowl : les réflecteurs du club, comme au brevet.',
    },
    atelier: {
      hello: 'Voici l’atelier du club. Les plaques sont trop grandes pour un établi : on les pose au sol.',
      goalDeck: 'Le plateau du départ',
      goalTwo: 'Deux plaques, un carré',
      goalPlan: 'Sur le plan du bowl',
      deck: 'Mme Ferrand : « Le plateau du départ doit être CARRÉ, avec la plaque de 8 m sur 2 m. »',
      sawQ: 'Scie la plaque : glisse la scie le long de son rail.',
      sawHow: 'Glisse la scie, ou clique sur un mètre du rail.',
      carryQ: 'Porte le morceau de droite dans le contour.',
      carryHow: 'Glisse le morceau, ou clique dessus.',
      notSquare: (a, b) => `${b} m sur 2 m et ${a} m sur 2 m : pas un carré.`,
      endToEnd: '8 m sur 2 m : tu as refait la plaque, pas un carré.',
      newPlate: 'Mme Ferrand apporte une autre plaque de 8 m sur 2 m.',
      squareOk: 'Un carré de 4 m sur 4 m : il remplit le contour !',
      tapeQ: 'Tire le mètre le long du côté du plateau.',
      tapeHow: 'Glisse le bout du mètre jusqu’au coin, ou clique sur le coin.',
      deckLine: '$x^2 = 16$ : le côté mesure 4 m.',
      two: 'Hugo : « Avec ces deux plaques de 1 m sur 1 m, un carré de 2 m², sans rien perdre. »',
      sideBySide: 'Côte à côte, elles font 2 m sur 1 m : la bonne aire, mais pas un carré.',
      cutQ: 'Scie chaque plaque le long d’une diagonale.',
      cutHow: 'Glisse d’un coin au coin opposé, ou clique sur la plaque.',
      cutNo: 'La scie doit aller d’un coin au coin opposé.',
      fitQ: 'Place les quatre triangles dans le contour.',
      fitHow: 'Glisse un triangle ; un clic le tourne d’un quart de tour.',
      fitNo: 'Ce triangle ne tient pas là : son angle droit doit être au centre du contour.',
      fitOk: 'Quatre triangles, un carré de 2 m² ! Son côté est la diagonale d’une plaque.',
      tape2Q: 'Mesure le côté du nouveau carré avec le mètre.',
      named:
        '$1{,}41^2 = 1{,}9881$ et $1{,}42^2 = 2{,}0164$ : aucun des deux ne fait 2. Ce côté a un nom : $\\sqrt{2}$.',
      loupe: 'Sous la loupe, le mètre s’arrête entre 1,41 et 1,42.',
      plan: 'Inès, devant le plan du petit bowl : « Où la paroi est-elle à 2 m de haut ? »',
      stickQ: 'Plante le côté du carré en O, puis fais-le pivoter jusqu’au sol, d’un côté puis de l’autre.',
      stickHow: 'Glisse le bout du bâton.',
      stickRight: 'À droite : $\\sqrt{2}$. La verticale touche la paroi à 2 m.',
      stickLeft: 'À gauche : $-\\sqrt{2}$. Même hauteur, de l’autre côté.',
      stickAgain: 'Ce côté est déjà marqué : pivote de l’autre côté.',
      stickBoth: '$x^2 = 2$ : $x = \\sqrt{2}$ ou $x = -\\sqrt{2}$.',
      dire1Q: '$x^2 = 2$ : quelles sont les solutions ?',
      named1: 'Oui : $\\sqrt{2}$ et $-\\sqrt{2}$.',
      dire2Q: 'Pourquoi écrire $\\sqrt{2}$ plutôt que 1,41 ?',
      named2: 'Oui : $\\sqrt{2}$ est exact, 1,41 n’est qu’une valeur approchée.',
      predict: 'D’autres plateaux carrés. Annonce entre quels entiers tombe leur côté AVANT de mesurer.',
      estimateQ: (a) => `Un plateau carré de ${his(a)} m². À vue d’œil, son côté…`,
      estimate: [
        ['court', 'moins de 3 m'],
        ['long', 'plus de 3 m'],
      ],
      predictQ: (a) => `Un plateau carré de ${his(a)} m² : entre quels nombres entiers tombe son côté ?`,
      predictSmall: 'tape deux entiers qui se suivent',
      predLow: (l, a) =>
        `$${tx(l)}^2 = ${tx(l * l)}$ : c’est déjà plus que ${his(a)}. Regarde le mètre, puis un autre plateau arrive.`,
      predHigh: (u, a) =>
        `$${tx(u)}^2 = ${tx(u * u)}$ : c’est moins que ${his(a)}. Regarde le mètre, puis un autre plateau arrive.`,
      predWide: (l, u) =>
        `${his(l)} et ${his(u)} ne se suivent pas : il faut deux entiers qui se suivent. Regarde le mètre, puis un autre plateau arrive.`,
      predOk: 'Le mètre tombe entre tes deux marques : bien vu !',
      exactQ: (a) => `Les solutions exactes de $x^2 = ${tx(a)}$ ?`,
      exactOk: 'Oui : la valeur exacte et son opposé.',
      reverse: 'Une plaque carrée : le mètre lit 2,5 m sur son côté.',
      reverseQ: 'Quelle est son aire ?',
      reverseSmall: 'tape l’aire, en m²',
      reverseNo: (v) => `Un carré de 2,5 m de côté ne fait pas ${his(v)} m² : compte les morceaux du quadrillage.`,
      reverseOk: '$2{,}5^2 = 6{,}25$ : 4 m² entiers, deux bandes de 1 m², et un coin de 0,25 m².',
      double: 'Hugo : « Pour doubler l’aire du plateau de 1 m², je double le côté : 2 m. »',
      layQ: 'Pose des plaques de 1 m² dans le carré de Hugo.',
      layHow: 'Glisse une plaque dans le carré, ou clique dessus.',
      laid: 'Quatre plaques de 1 m² remplissent son carré.',
      doubleQ: 'Et toi, qu’en dis-tu ?',
      doubleOk: 'Oui : côté doublé, aire multipliée par 4. Pour 2 m², il fallait un côté de $\\sqrt{2}$.',
      malik: 'Malik, devant le plateau du départ, écrit : « $x^2 = 16$, donc $x = 8$. »',
      malikQ: 'Qu’a fait Malik ?',
      malikOk: 'Oui : il a pris la moitié de 16, pas un nombre dont le carré fait 16.',
      bothQ: 'Écris les deux solutions de $x^2 = 16$.',
      bothSmall: 'tape deux nombres',
      bothNo: (v) => `$${sqTex(v)} = ${tx(sq(v))}$ : ce n’est pas 16.`,
      bothSame: 'Tu as écrit deux fois le même nombre.',
      bothOk: '$4^2 = 16$ et $(-4)^2 = 16$ : $x = 4$ ou $x = -4$.',
      copy: 'Dernière étape de l’atelier : le plateau de 6 m², comme au brevet.',
    },
    street: {
      hello: 'Voici la zone street, son béton encore frais. Le sol se pose en carreaux de béton de 1 m².',
      goalSix: 'Six modules',
      goalFour: 'Quatre modules',
      six: 'Mme Ferrand : « Six modules carrés et une bande de 10 m² : 64 m² en tout. Leur côté ? »',
      stripQ: 'Sors la bande de roulage : glisse-la dans la benne.',
      stripHow: 'Glisse la bande, ou clique dessus.',
      stripOut: (n) => `La bande part dans la benne, avec ses ${his(n)} carreaux.`,
      dealQ: 'Pose la palette sur les modules.',
      dealHow: 'Glisse la palette, ou clique dessus.',
      dealStrip: (b, k) => `Tu as partagé aussi la bande : chaque module recevrait $${tx(b)} \\div ${k}$ m² de bande.`,
      roundQ: 'Donne le premier carreau de chaque module.',
      roundHow: 'Clique sur chaque module.',
      roundTwice: 'Ce module a déjà son carreau de ce tour.',
      dealt: 'La palette se distribue : chaque module reçoit autant de carreaux.',
      areaQ: 'Que vaut $x^2$, l’aire d’un module ?',
      areaSmall: 'tape le nombre, en m²',
      areaNo: (v, k, b, c) =>
        `Avec $x^2 = ${tx(v)}$ : $${k} \\times ${tx(v)} + ${tx(b)} = ${tx(k * v + b)}$ m², le sol fait ${his(c)} m².`,
      sixOk: 'Chaque module a ses carreaux en carré : $x = 3$ ou $x = -3$. Un côté est positif : 3 m.',
      four: 'Dans le coin suivant : quatre modules et une bande de 7 m² couvrent 23 m².',
      fourOk: '$x = 2$ ou $x = -2$ : les modules mesurent 2 m.',
      dire1Q: 'Devant $6x^2 + 10 = 64$, que fait-on d’abord ?',
      named1: 'Oui : on retire d’abord la bande.',
      dire2Q: 'Une fois $x^2$ seul, que regarde-t-on ?',
      named2: 'Oui : son signe dit combien de solutions.',
      predict: 'D’autres coins du parc. Annonce $x^2$ AVANT de poser le sol.',
      estimateQ: (k, b, c) => `$${k}x^2 + ${tx(b)} = ${tx(c)}$. À vue d’œil, $x^2$…`,
      estimate: [
        ['petit', 'moins de 10 m²'],
        ['grand', 'plus de 10 m²'],
      ],
      predictQ: (k, b, c) => `$${k}x^2 + ${tx(b)} = ${tx(c)}$ : que vaut $x^2$ ?`,
      predictSmall: 'tape le nombre, en m²',
      predNo: (v, need, c) =>
        `Avec $x^2 = ${tx(v)}$, il faut ${his(need)} carreaux, et la palette en a ${his(c)}. Regarde, puis un autre coin arrive.`,
      predOk: 'La palette tombe juste : bien vu !',
      whyQ: 'Pourquoi ?',
      whyOk: 'Oui : la bande d’abord, puis le partage.',
      reverse: 'Sept modules de 3 m de côté et une bande de 4 m².',
      reverseQ: 'Combien de m² de béton faut-il ?',
      reverseSmall: 'tape le nombre, en m²',
      reverseShort: (v) => `Avec ${his(v)} carreaux, il en manque pour couvrir les sept modules et la bande.`,
      reverseOver: (v) => `Avec ${his(v)} carreaux, il en reste après les sept modules et la bande.`,
      reverseOk: '$7 \\times 9 + 4 = 67$ : la palette est pleine, juste ce qu’il faut.',
      trap: 'Le plan d’un coin : « Quatre modules et une bande de 30 m² couvrent 26 m². »',
      trapOut: 'La palette passe sous zéro : il manque 4 carreaux. $4x^2 = -4$, donc $x^2 = -1$.',
      trapQ: 'Combien de solutions a $x^2 = -1$ ?',
      trapSmall: 'tape le nombre',
      trapNo: 'Aucun module ne peut avoir une aire de −1 m² : un carré n’est jamais négatif.',
      trapOk: 'Mme Ferrand : « Le plan est à refaire. »',
      shift: 'Sur le plan du parc, l’entrée est à 0 et le centre du petit bowl à 5 m : sa paroi est $y = (x - 5)^2$.',
      shiftLaserQ: 'Monte le laser à 0,81 m.',
      shiftQ: 'Où la paroi est-elle à 0,81 m de haut ? Pose deux plots.',
      shiftHow: 'Glisse un plot sur le plan, ou tape sa position.',
      shiftField: 'plot à',
      shiftCentre: 'Tu as compté depuis le centre du bowl ; le plan compte depuis l’entrée.',
      shiftNo: (x, y) => `À ${his(x)} m de l’entrée, la paroi est à ${his(y)} m de haut.`,
      shiftOk: '$x - 5 = 0{,}9$ ou $x - 5 = -0{,}9$ : $x = 5{,}9$ ou $x = 4{,}1$.',
      malik: 'Malik écrit : « $3x^2 = 27$, donc $x^2 = 24$. »',
      malikQ: 'Qu’a fait Malik ?',
      malikOk: 'Oui : il a retiré 3 au lieu de diviser par 3.',
      malikAQ: 'Que vaut $x^2$ dans $3x^2 = 27$ ?',
      malikASmall: 'tape le nombre',
      malikANo: (v) => `Trois modules de ${his(v)} m² font ${his(3 * v)} m², pas 27.`,
      bothQ: 'Écris les deux solutions de $x^2 = 9$.',
      bothSmall: 'tape deux nombres',
      bothNo: (v) => `$${sqTex(v)} = ${tx(sq(v))}$ : ce n’est pas 9.`,
      bothSame: 'Tu as écrit deux fois le même nombre.',
      bothOk: '$x = 3$ ou $x = -3$.',
      copy: 'Dernière étape de la zone street : le coin des débutants, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
