/**
 * « Les carreaux de ciment » — the STORY of `frises-pavages-rosaces` in its flat world `tile-workshop` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_FRISES_PAVAGES_ROSACES.md.
 * Romy, a pupil of 3e, spends her « stage d’observation » at Mme Achour’s cement-tile workshop; Léon is the apprentice,
 * Malik a visiting pupil, Enzo the friend whose mistakes are discussed. Zéro is on foot, indoors. One key a place:
 *   1 « Le mur d’échantillons » (P1, reconnaitre) a tracing laid on motif 1 is slid, flipped over a line he draws,
 *                               turned or enlarged about a pin he plants; the world lays it: it covers motif 2 or not;
 *   2 « La rosace »             (P2, rosace) a tracing pinned at the centre of a rosace panel, turned by hand: it
 *                               clicks back only where it lies on the petals; folded along a line: an axis or not;
 *   3 « Le sol de l’entrée »    (P3, construire) Léon’s stamp: its pin on the floor’s cross, an angle typed, a stamp,
 *                               a turn, a stamp … it closes, or overlaps the first petal.
 * The opening question — how far to turn the stamp between two of 9 petals — is proved at the end as a brevet copy
 * (360 ÷ 9 = 40°). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is
 * told by HIS value, never followed by the right one; no clock; choices dealt anew. The word « rosace » is not said
 * before place 2 (place 1 calls its sample « le carreau fleur »), « pavage » not before window 1.
 */
import { voiceOf } from './voice';

/** The three keys, their ids and their order (the pack's coach: P1, P2, P3). */
export const K = { voir: 'reconnaitre', rosace: 'rosace', faire: 'construire' };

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
/** HIS number as a sentence writes it (a comma). */
const his = (v) => {
  const t = Math.round(v * 100) / 100;
  return `${t < 0 ? '−' : ''}${String(Math.abs(t)).replace('.', ',')}`;
};
const s = (n) => (Math.abs(n) >= 2 ? 's' : '');

/** The five names of a move, as the wall's name row shows them. */
const NAMES = {
  translation: 'translation',
  axiale: 'symétrie axiale',
  centrale: 'symétrie centrale',
  rotation: 'rotation',
  homothetie: 'homothétie',
};

// ── the numbers of the story, re-computed by `story.test.js` ──
// the opening question: the entrance floor's flower, 9 identical petals about the cross
export const HOOK = { n: 9, alpha: 40 };
// place 1: the samples (centimetres; tiles of 20 cm; `from`: the tile of motif 1, column and row from the bottom left;
// `move`: what sends motif 1 onto motif 2; `names`: the names accepted — a half-turn is also a rotation)
export const MUR = {
  tile: 20,
  frise: { w: 80, h: 20, n: 4, from: [0, 0], move: { kind: 'slide', v: [20, 0] }, names: ['translation'] },
  sol: {
    w: 60,
    h: 40,
    from: [0, 1],
    moves: [
      { kind: 'slide', v: [20, 0] },
      { kind: 'slide', v: [0, -20] },
    ],
  },
  samples: [
    { id: 'miroir', w: 40, h: 20, from: [0, 0], move: { kind: 'reflect', a: [20, 0], b: [20, 20] }, names: ['axiale'] },
    {
      id: 'demi',
      w: 40,
      h: 40,
      from: [0, 1],
      move: { kind: 'rotate', c: [20, 20], deg: 180 },
      names: ['centrale', 'rotation'],
    },
    { id: 'quart', w: 40, h: 40, from: [0, 0], move: { kind: 'rotate', c: [20, 20], deg: 90 }, names: ['rotation'] },
    {
      id: 'gigogne',
      w: 20,
      h: 20,
      motif: 'square',
      side: 5.5,
      move: { kind: 'scale', c: [10, 10], k: 2 },
      names: ['homothetie'],
    },
  ],
  predict: [
    {
      id: 'p-miroir',
      w: 20,
      h: 40,
      from: [0, 1],
      move: { kind: 'reflect', a: [0, 20], b: [20, 20] },
      names: ['axiale'],
    },
    { id: 'p-quart', w: 40, h: 40, from: [0, 1], move: { kind: 'rotate', c: [20, 20], deg: -90 }, names: ['rotation'] },
    {
      id: 'p-demi',
      w: 40,
      h: 20,
      from: [0, 0],
      move: { kind: 'rotate', c: [20, 10], deg: 180 },
      names: ['centrale', 'rotation'],
    },
  ],
  // the reverse: the move given, the image hidden — a quarter turn ↻ about the tiles' corner O
  reverse: {
    id: 'reverse',
    w: 40,
    h: 40,
    from: [0, 0],
    move: { kind: 'rotate', c: [20, 20], deg: -90 },
    names: ['rotation'],
  },
  // the trap: motif 2 is a flag with a shorter pennant, mirrored — no move sends motif 1 onto it
  trap: { id: 'trap', w: 40, h: 20, from: [0, 0], short: true, move: { kind: 'reflect', a: [20, 0], b: [20, 20] } },
  // Enzo slid the tracing onto the mirrored flag
  enzo: { slide: [20, 0] },
  copy: { tile: 20, n: 4 },
};
// place 2: the rosace panels (n petals), the predictions, the reverse, the pinwheel, the copy
export const ROSACE = {
  first: 8,
  axesFound: 3,
  typed: [6, 5],
  predict: [12, 18],
  reverse: { every: 18 },
  moulin: 4,
  copy: { n: 18 },
};
// place 3: the floor (16 petals), Enzo's 65°, the 9 petals, the pin off the cross (one node of 10 cm), the predictions,
// the reverse (20 petals), two stamps of 40°, Enzo's 9°, the copy
export const SOL = {
  petals: 16,
  enzo: 65,
  nine: 9,
  off: [1, 0],
  predict: [{ a: 45 }, { a: 70 }, { a: 36 }],
  reverse: { n: 20 },
  chain: { a: 40, k: 2 },
  enzoN: 9,
  copy: { n: 9 },
};

const STORY0 = {
  title: 'Les carreaux de ciment',
  subtitle: 'Un stage dans un atelier de carreaux',
  lead: '🧩 Les carreaux de ciment',
  hello:
    'Romy fait son stage d’observation de 3e dans l’atelier de carreaux de ciment de Mme Achour. Zéro l’accompagne toute la semaine.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Léon, l’apprenti, pose le sol d’une entrée : une fleur de $9$ pétales identiques autour d’une croix. Il a un tampon en forme de pétale. De combien de degrés doit-il tourner son tampon entre deux pétales ?',
    answers: [
      ['quarante', '$40^\\circ$'],
      ['quarantecinq', '$45^\\circ$'],
      ['neuf', '$9^\\circ$'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin du stage. En route pour le showroom !',
    right: 'quarante',
    key: K.faire,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: `$360^\\circ \\div ${HOOK.n} = ${HOOK.alpha}^\\circ$`,
    closeSay: 'Dernière étape : la fleur du sol de l’entrée, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La fleur du sol a $9$ pétales identiques, régulièrement répartis autour du point $O$. On numérote les pétales de $1$ à $9$ en tournant dans le sens inverse des aiguilles d’une montre. 1) Par quelle transformation passe-t-on d’un pétale au suivant ? 2) Quel est son angle ? 3) Quel est l’angle de la rotation de centre $O$ qui envoie le pétale $1$ sur le pétale $3$ ?',
      lines: [
        'On passe d’un pétale au suivant par [[la rotation de centre O|la translation|la symétrie d’axe (d)]].',
        'Les $9$ pétales font un tour complet : l’angle est $360^\\circ \\div 9 =$ [[40]]°.',
        'Du pétale $1$ au pétale $3$, deux pas : la rotation de centre $O$ d’angle [[80]]°.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant l’atelier, un check-up : glisser, retourner, tourner.',
    topics: {
      translation: { name: 'La translation' },
      centrale: { name: 'La symétrie centrale' },
      axiale: { name: 'La symétrie axiale' },
      rotation: {
        name: 'Faire tourner une figure : la rotation',
        path: '/courses/college/3e/espace_geometrie/rotation',
      },
    },
    questions: [
      {
        topic: 'translation',
        q: 'Une translation fait…',
        right: 'glisser une figure, sans la tourner',
        wrong: [
          ['tourner une figure autour d’un point', 'Une figure qui tourne autour d’un point, c’est une rotation.'],
          ['retourner une figure', 'Une figure retournée comme dans un miroir, c’est une symétrie axiale.'],
        ],
      },
      {
        topic: 'centrale',
        q: "$A'$ est le symétrique de $A$ par rapport au point $O$. Alors…",
        right: "$O$ est le milieu de $[AA']$",
        wrong: [
          ["$A$ est le milieu de $[OA']$", "Le point $O$ est entre $A$ et $A'$, pas à un bout."],
          ["$OA' = 2 \\times OA$", 'Le symétrique est de l’autre côté de $O$, à la même distance.'],
        ],
      },
      {
        topic: 'axiale',
        q: 'Par une symétrie axiale, une figure est…',
        right: 'retournée, comme dans un miroir',
        wrong: [
          ['agrandie', 'Une symétrie ne change pas les longueurs.'],
          ['tournée d’un quart de tour', 'Une figure qui tourne autour d’un point, c’est une rotation.'],
        ],
      },
      {
        topic: 'rotation',
        q: 'Une figure tourne de $90^\\circ$ autour d’un point. L’image d’un segment de $3$ cm mesure…',
        right: '$3$ cm',
        wrong: [
          ['$6$ cm', 'En tournant, un segment ne s’allonge pas.'],
          ['$1{,}5$ cm', 'En tournant, un segment ne raccourcit pas.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'mur',
      name: 'Le mur d’échantillons',
      icon: '🧱',
      key: K.voir,
      module: 1,
      set: {
        ...MUR,
        names: NAMES,
        dire1: [
          r('comment le calque doit bouger : glisser, se retourner, tourner autour d’un point, s’agrandir'),
          w(
            'la couleur des motifs',
            'Tous les motifs du mur sont bleus : la couleur ne dit pas comment le calque a bougé.',
          ),
          w(
            'la distance entre les deux motifs',
            'Le motif glissé et le motif retourné étaient à la même distance du premier.',
            'glisse-retourne',
          ),
        ],
        whyList: [
          r('Le calque, posé sur le motif $1$, devait bouger exactement comme je l’ai annoncé'),
          w(
            'Les deux motifs se ressemblent',
            'Le drapeau au fanion court ressemblait aussi au premier, et aucun geste ne l’amenait dessus.',
          ),
          w(
            'Les motifs sont dans des carreaux voisins',
            'Le motif retourné et le motif glissé étaient tous deux dans le carreau voisin.',
            'glisse-retourne',
          ),
        ],
        trapList: [
          r('Aucune : le fanion du motif $2$ est plus court'),
          w('Une symétrie axiale', 'Retourné, ton calque dépasse le fanion du motif $2$ : sa pointe va plus loin.'),
          w('Une translation', 'Glissé, ton calque pointe d’un côté, le motif $2$ de l’autre.', 'glisse-retourne'),
        ],
        enzoList: [
          r('Il a fait glisser le calque, mais le motif $2$ est retourné'),
          w('Il a tourné le calque dans le mauvais sens', 'Le calque d’Enzo n’a pas tourné : il a seulement glissé.'),
          w(
            'Il a raison',
            'Son calque glissé pointe vers la droite ; le motif $2$ pointe vers la gauche.',
            'glisse-retourne',
          ),
        ],
        copy: {
          ask: 'Une frise est faite de carreaux de $20$ cm de côté, posés côte à côte. Le motif $F_1$ est répété dans chaque carreau : $F_1$, $F_2$, $F_3$, $F_4$, dans le même sens. $A$ est un coin de $F_1$, $B$ le coin correspondant de $F_2$. 1) Par quelle transformation passe-t-on de $F_1$ à $F_2$ ? 2) Et de $F_1$ à $F_3$ ? 3) Et de $F_1$ à $F_4$ ?',
          lines: [
            '$F_2$ est l’image de $F_1$ par [[la translation qui envoie A sur B|la symétrie d’axe (d)|la rotation de centre O]].',
            '$F_3$ est l’image de $F_1$ par la translation de [[40]] cm vers la droite.',
            '$F_4$ est l’image de $F_1$ par la translation de [[60]] cm vers la droite.',
          ],
        },
      },
    },
    {
      id: 'rosace',
      name: 'La rosace',
      icon: '🌸',
      key: K.rosace,
      module: 2,
      set: {
        ...ROSACE,
        dire1: [
          r('$360^\\circ \\div n$, et ses multiples'),
          w('$n$ degrés', 'Ton calque tourné de $8^\\circ$ ne retombait pas sur les $8$ pétales.', 'angle-n'),
          w('$180^\\circ \\div n$', 'Tourné de $22{,}5^\\circ$, le calque tombait entre deux pétales.'),
        ],
        dire2: [
          r('autant d’axes que de pétales, si le pétale est symétrique'),
          w('toujours aucun axe', 'Plié sur l’axe d’un pétale, le calque retombait sur la rosace.'),
          w(
            'un axe par paire de pétales',
            'Les axes passent par chaque pétale, et entre deux pétales voisins.',
            'axes',
          ),
        ],
        whyList: [
          r('Les pétales font un tour complet : l’angle est $360^\\circ \\div n$'),
          w(
            'Plus il y a de pétales, plus l’angle est grand',
            'Avec $18$ pétales, ton calque cliquait plus tôt qu’avec $12$.',
          ),
          w(
            'L’angle est le nombre de pétales',
            'Un calque tourné de $12^\\circ$ ne retombe pas sur $12$ pétales.',
            'angle-n',
          ),
        ],
        moulinList: [
          r('Aucun : plié, le calque ne retombe jamais sur les bras'),
          w('$4$, un par bras', 'Plié sur un bras, le calque met la lame de l’autre côté.', 'axes'),
          w('$2$', 'Aucun de tes pliages n’a fait retomber le calque sur le moulin.', 'axes'),
        ],
        copy: {
          ask: 'Sur une affiche de l’atelier, une rosace a $18$ pétales identiques, régulièrement répartis autour du point $O$ ; chaque pétale a un axe de symétrie qui passe par $O$. 1) Quel est le plus petit angle dont on la tourne autour de $O$ pour qu’elle retombe sur elle-même ? 2) Comment obtient-on tous les pétales à partir d’un seul ? 3) Combien a-t-elle d’axes de symétrie ?',
          lines: [
            'Les pétales font un tour complet : le plus petit angle est [[20]]°.',
            'Chaque pétale est l’image du premier par une rotation de centre [[$O$|le bout d’un pétale|le milieu de l’affiche, sans $O$]].',
            'Les pétales sont symétriques : la rosace a [[18]] axes de symétrie.',
          ],
        },
      },
    },
    {
      id: 'sol',
      name: 'Le sol de l’entrée',
      icon: '🏠',
      key: K.faire,
      module: 3,
      set: {
        ...SOL,
        dire1: [
          r('fais tourner le motif de $360^\\circ \\div n$ autour du centre, $n - 1$ fois'),
          w(
            'fais glisser le motif autour du centre',
            'Un glissement fait une frise, pas une fleur autour de la croix.',
          ),
          w(
            'fais tourner le motif de $n$ degrés',
            'Pour $16$ pétales, un tampon tourné de $16^\\circ$ chevauche le suivant.',
            'angle-n',
          ),
        ],
        whyList: [
          r('L’angle tient un nombre entier de fois dans $360^\\circ$, ou non'),
          w(
            'Un petit angle ferme toujours',
            'Un petit angle peut aussi dépasser le tour sans retomber sur le premier pétale.',
          ),
          w('Un angle pair ferme toujours', 'Un angle pair peut aussi déborder le tour.'),
        ],
        enzoList: [
          r('Il a pris le nombre de pétales pour l’angle'),
          w('Il a mal placé la punaise', 'Sa punaise est bien sur la croix.', 'centre-rosace'),
          w('Il a raison', 'Ses tampons de $9^\\circ$ chevauchent le premier pétale.', 'angle-n'),
        ],
        copy: {
          ask: 'Pour tracer une rosace de $9$ pétales identiques autour d’un point $O$, on dessine un pétale, le pétale $1$, puis on utilise des rotations de centre $O$, dans le sens inverse des aiguilles d’une montre. 1) De quel angle tourne-t-on le pétale à chaque fois ? 2) Combien de fois tourne-t-on pour avoir les $9$ pétales ? 3) Sur quel pétale la rotation de centre $O$ et d’angle $80^\\circ$ envoie-t-elle le pétale $1$ ?',
          lines: [
            'Je tourne le pétale de [[40]]° autour de $O$, car les $9$ pétales font un tour complet.',
            'Le premier pétale est déjà tracé : je tourne [[8]] fois.',
            'L’angle de $80^\\circ$ fait deux pas : il envoie le pétale $1$ sur le pétale [[3]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.voir]: {
      icon: '🧱',
      title: 'Quelle transformation ?',
      idea: 'Pour reconnaître la transformation qui amène un motif sur un autre, on regarde comment un calque doit bouger : glisser (translation), se retourner autour d’une droite (symétrie axiale), faire un demi-tour autour d’un point (symétrie centrale), tourner autour d’un point (rotation), s’agrandir depuis un point (homothétie). Une frise répète un motif par une translation ; un pavage le répète dans deux directions.',
      formula: '\\text{glisser} \\cdot \\text{retourner} \\cdot \\text{tourner} \\cdot \\text{agrandir}',
      method: [
        'Repère le même point sur les deux motifs.',
        'Regarde le sens du motif : le même, retourné, tourné, agrandi ?',
        'Nomme la transformation, puis donne ses éléments : vecteur, axe, centre, angle, rapport.',
      ],
      trap: 'Un motif glissé et un motif retourné peuvent être côte à côte : regarde de quel côté il pointe.',
      exam: {
        ask: 'Dans une frise, le motif $F_2$ est le motif $F_1$ décalé de $20$ cm vers la droite, dans le même sens. Quelle transformation ?',
        answer: ['Même sens, décalé : le motif a glissé.', 'C’est la translation de $20$ cm vers la droite.'],
      },
      short: 'glisser, retourner, tourner, agrandir',
      lab: { kind: 'calque' },
    },
    [K.rosace]: {
      icon: '🌸',
      title: 'Décrire une rosace',
      idea: 'Une rosace de $n$ motifs identiques autour d’un point $O$ est formée d’un motif et de ses images par les rotations de centre $O$ et d’angle $360^\\circ \\div n$ et ses multiples. Si le motif est symétrique, la rosace a $n$ axes de symétrie ; sinon, elle n’en a aucun.',
      formula: '\\alpha = 360^\\circ \\div n',
      method: [
        'Compte les motifs identiques : $n$.',
        'Le centre $O$ est le point autour duquel ils tournent.',
        'L’angle est $360^\\circ \\div n$ ; les axes : $n$ si le motif est symétrique, aucun sinon.',
      ],
      trap: 'Un moulin à $4$ bras retombe sur lui-même tous les $90^\\circ$, mais il n’a aucun axe : ses bras ne sont pas symétriques.',
      exam: {
        ask: 'Une rosace a $12$ pétales identiques et symétriques autour de $O$. Son angle ? Ses axes ?',
        answer: ['$360^\\circ \\div 12 = 30^\\circ$.', 'Les pétales sont symétriques : $12$ axes de symétrie.'],
      },
      short: 'le centre, l’angle 360° ÷ n, les axes',
      lab: { kind: 'rosace' },
    },
    [K.faire]: {
      icon: '🏠',
      title: 'Construire par rotations',
      idea: 'Pour construire une rosace de $n$ motifs, on fait tourner le motif de $360^\\circ \\div n$ autour du centre, $n - 1$ fois. Elle ne se ferme que si l’angle tient un nombre entier de fois dans un tour : $n \\times \\alpha = 360^\\circ$. Deux rotations de même centre s’enchaînent : leurs angles s’ajoutent.',
      formula: 'n \\times \\alpha = 360^\\circ',
      method: [
        'Place le centre $O$.',
        'Calcule l’angle : $360^\\circ \\div n$.',
        'Tourne le motif de cet angle, encore et encore : $n - 1$ fois.',
      ],
      trap: 'Un angle qui ne divise pas $360^\\circ$ ne ferme pas : avec $65^\\circ$, le septième pétale chevauche le premier.',
      exam: {
        ask: 'Pour une rosace de $9$ pétales autour de $O$ : l’angle de rotation, et l’image du pétale $1$ par la rotation de $80^\\circ$ ?',
        answer: ['$360^\\circ \\div 9 = 40^\\circ$.', '$80^\\circ = 2 \\times 40^\\circ$ : le pétale $3$.'],
      },
      short: 'tourner de 360° ÷ n, n − 1 fois',
      lab: { kind: 'tampon' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'glisse-retourne': { name: 'Prendre un motif retourné pour un motif glissé' },
    axes: { name: 'Compter un axe par motif, même quand le motif n’est pas symétrique' },
    'angle-n': { name: 'Prendre le nombre de motifs pour l’angle' },
    'centre-rosace': { name: 'Tourner autour d’un autre point que le centre de la rosace' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre dessins à trier, puis la fleur du sol de l’entrée.',
    questions: [
      {
        key: K.rosace,
        q: 'Une rosace a $12$ pétales identiques. Son angle…',
        right: '$30^\\circ$',
        wrong: [
          ['$12^\\circ$', 'Douze calques tournés de $12^\\circ$ ne font pas un tour.'],
          ['$15^\\circ$', 'C’est la moitié de l’écart entre deux pétales.'],
        ],
      },
      {
        key: K.voir,
        q: 'Une frise répète son motif par…',
        right: 'une translation',
        wrong: [
          ['une rotation', 'Une frise avance en ligne droite, elle ne tourne pas autour d’un point.'],
          ['une homothétie', 'Les motifs d’une frise ont tous la même taille.'],
        ],
      },
      {
        key: K.rosace,
        q: 'Une rosace retombe sur elle-même tous les $72^\\circ$. Elle a…',
        right: '$5$ pétales',
        wrong: [
          ['$72$ pétales', 'C’est l’angle, pas le nombre de pétales.'],
          ['$4$ pétales', 'Quatre pas de $72^\\circ$ ne font pas un tour.'],
        ],
      },
      {
        key: K.rosace,
        q: 'Un moulin a $4$ bras identiques, non symétriques. Ses axes de symétrie…',
        right: 'aucun',
        wrong: [
          ['$4$', 'Plié sur un bras, le moulin met la lame de l’autre côté.'],
          ['$2$', 'Aucun pliage ne fait retomber les bras les uns sur les autres.'],
        ],
      },
      {
        key: K.faire,
        q: 'Un tampon tourné de $75^\\circ$ à chaque fois ferme-t-il une rosace ?',
        right: 'non : le sixième pétale dépasse le tour',
        wrong: [
          ['oui, avec $5$ pétales', 'Cinq pas de $75^\\circ$ dépassent le tour complet.'],
          ['oui, avec $4$ pétales', 'Quatre pas de $75^\\circ$ n’arrivent pas au tour complet.'],
        ],
      },
    ],
    // four drawings, two trays: « une rosace », « pas une rosace »
    sort: [
      {
        key: K.rosace,
        text: '📐 Six pétales identiques autour d’un point, tous les $60^\\circ$ : …',
        choices: [
          r('une rosace'),
          w('pas une rosace', 'Tourné de $60^\\circ$ autour du point, le dessin retombe sur lui-même.'),
        ],
      },
      {
        key: K.rosace,
        text: '📐 Six pétales autour d’un point, dont un plus grand : …',
        choices: [
          r('pas une rosace'),
          w('une rosace', 'Tourné, le grand pétale tombe sur un petit : le dessin ne retombe pas sur lui-même.'),
        ],
      },
      {
        key: K.voir,
        text: '📐 Un même motif, répété en ligne tous les $20$ cm : …',
        choices: [
          r('pas une rosace'),
          w('une rosace', 'Les motifs glissent en ligne droite : c’est une frise.', 'glisse-retourne'),
        ],
      },
      {
        key: K.rosace,
        text: '📐 Huit bras identiques autour d’un point, tous les $45^\\circ$ : …',
        choices: [
          r('une rosace'),
          w('pas une rosace', 'Tourné de $45^\\circ$ autour du point, le dessin retombe sur lui-même.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    mur: {
      hello: 'Voici le showroom de l’atelier : un mur d’échantillons de carreaux de ciment.',
      words: 'Un carreau a $20$ cm de côté ; son dessin est le motif. Le calque le copie, puis on le déplace.',
      goalFrise: 'La frise',
      goalSol: 'L’échantillon de sol',
      goalFour: 'Les quatre échantillons',
      romy: 'Romy : « Mme Achour veut savoir comment chaque motif se répète. Le calque va nous le dire. »',
      friseQ: 'Fais glisser le calque du motif $1$ jusqu’au motif $2$.',
      friseHow: 'Prends le calque à la main, puis pose-le.',
      layBtn: 'Poser le calque ▶',
      backBtn: 'Reprendre ↺',
      slideBtn: '✋ Glisser',
      flipBtn: '⤒ Retourner',
      turnBtn: '⟳ Tourner',
      growBtn: '⤢ Agrandir',
      slideHow: 'Prends le calque à la main et fais-le glisser.',
      flipHow: 'Touche deux points du mur : le calque se retourne autour de la droite qui les joint.',
      turnHow: 'Touche un point : la punaise s’y plante. Puis tourne la poignée.',
      growHow: 'Touche un point : la punaise s’y plante. Puis tire la poignée.',
      friseOk: 'Le calque couvre le motif $2$ : il a glissé de $20$ cm, sans tourner.',
      sol: 'Un échantillon de sol : le même motif dans tous les carreaux.',
      solQ1: 'Fais glisser le calque sur le motif voisin, à droite.',
      solQ2: 'Puis sur le motif du dessous.',
      solOk: 'Deux glissements, vers la droite et vers le bas : le motif couvre tout le sol.',
      four: 'Mme Achour : « Ici, quatre échantillons. Le motif $2$ n’est pas toujours le motif $1$ glissé. »',
      sampleQ: 'Amène le calque sur le motif $2$.',
      sampleHow: 'Choisis un geste, puis pose le calque.',
      laid: 'Le calque couvre le motif $2$.',
      nameQ: 'Comment s’appelle ce mouvement du calque ?',
      nameTranslation: 'Le calque a glissé : une translation.',
      nameAxiale: 'Le calque s’est retourné autour d’une droite : une symétrie axiale.',
      nameCentrale: 'Un demi-tour autour d’un point : une symétrie centrale.',
      nameRotation: 'Le calque a tourné autour d’un point : une rotation.',
      nameHomothetie: 'Le calque s’est agrandi depuis un point : une homothétie.',
      halfTurn: 'Un demi-tour : on dit aussi symétrie centrale.',
      noTranslation: 'Une translation fait seulement glisser le calque ; le tien a bougé autrement.',
      noAxiale: 'Une symétrie axiale retourne le calque autour d’une droite ; le tien a bougé autrement.',
      noCentrale: 'Une symétrie centrale fait faire un demi-tour au calque ; le tien a bougé autrement.',
      noRotation: 'Une rotation fait tourner le calque autour d’un point ; le tien a bougé autrement.',
      noHomothetie: 'Une homothétie agrandit ou réduit le calque ; le tien a gardé sa taille.',
      noSize: (h, want) => `Ton calque mesure ${his(h)} cm de haut ; le motif $2$, ${his(want)} cm.`,
      noFar: (d) => `Ton calque tombe à ${his(d)} cm du motif $2$.`,
      noPoints: (h, want) => `Ton calque pointe ${h} ; sur le mur, le motif $2$ pointe ${want}.`,
      noSits: (h, want) => `Sur ton calque, le fanion est ${h} de la tige ; sur le mur, il est ${want}.`,
      noTilt: 'Ton calque est penché autrement que le motif $2$.',
      noMove: 'Ton calque est encore sur le motif $1$.',
      dire1Q: 'Pour savoir quelle transformation amène un motif sur un autre, je regarde…',
      named1: 'Exact : le mouvement du calque donne le nom de la transformation.',
      predict: 'D’autres échantillons arrivent. Annonce le mouvement AVANT de poser le calque.',
      estimateQ: 'À l’œil : quel mouvement amène le motif $1$ sur le motif $2$ ?',
      predOk: 'Bien vu : le calque a bougé comme tu l’avais annoncé.',
      predNo: (est) => `Tu avais annoncé : ${est}. Ton calque, lui, a dû bouger autrement.`,
      next: 'Un autre échantillon arrive.',
      whyQ: 'Pourquoi ton annonce était-elle juste ?',
      whyOk: 'Exact : le mouvement du calque, vu avant de le faire.',
      reverse: 'Malik : « Sous le papier, le motif $2$ : le motif $1$ tourné d’un quart de tour ↻ autour de $O$. »',
      reverseQ: 'Place le calque là où est caché le motif $2$.',
      reverseOk: 'Le papier se lève : ton calque couvre le motif $2$.',
      reverseNo: 'Le papier se lève : ton calque ne couvre pas le motif $2$.',
      trap: 'Malik montre un vieux carreau, abîmé, avec deux drapeaux presque pareils.',
      trapQ: 'Quelle transformation amène le motif $1$ sur le motif $2$ ?',
      trapOk: 'Exact : retourné, le calque dépasse. Aucune transformation ne change la longueur du fanion ici.',
      enzo: 'Enzo : « Le motif $2$ est à $20$ cm du motif $1$. C’est une translation. » Voici son calque.',
      enzoQ: 'Qu’a fait Enzo ?',
      enzoOk: 'Exact : glissé, le calque pointe du mauvais côté. Il fallait le retourner.',
      copy: 'Dernière étape du mur : une frise, comme au brevet.',
    },
    rosace: {
      hello: 'Voici l’atelier : sur la grande table, Mme Achour a dessiné le carreau fleur en grand.',
      words: 'Huit pétales identiques autour d’un point, le centre. On appelle ce dessin une rosace.',
      goalTurn: 'Tourner le calque',
      goalFold: 'Plier le calque',
      goalType: 'Annoncer l’angle',
      leon: 'Léon : « Le calque est punaisé au centre. De combien tourner pour qu’il retombe sur les pétales ? »',
      turnQ: 'Tourne le calque par sa poignée, puis lâche-le.',
      turnHow: 'Il ne s’arrête qu’où il retombe sur les pétales.',
      noBack: (a) => `Ton calque tourné de ${his(a)}° ne retombe pas sur les pétales.`,
      bigger: (a) => `Ton calque retombe à ${his(a)}° : il retombe déjà avant. Cherche plus petit.`,
      turnOk: 'Le calque retombe sur les pétales : $45^\\circ$, le plus petit tour.',
      fold: 'Romy : « Et si on plie le calque, sur quelles lignes retombe-t-il sur lui-même ? »',
      foldQ: 'Tourne la règle autour du centre, puis plie le calque le long d’elle.',
      foldHow: 'Trouve trois lignes de pliage.',
      foldBtn: 'Plier ▶',
      foldNo: (a) => `Plié le long de ta règle à ${his(a)}°, le calque ne retombe pas sur la rosace.`,
      foldOk: 'Le calque plié retombe sur la rosace : un axe de symétrie.',
      foldAgain: 'Cette ligne est déjà trouvée.',
      countQ: 'Combien d’axes de symétrie a cette rosace ?',
      countSmall: 'tape le nombre d’axes',
      countNo: (v) => `${his(v)} axe${s(v)} : tourne une de tes lignes de $45^\\circ$, elle en donne une autre.`,
      countOk: 'Huit axes : un par pétale, et un entre deux pétales voisins.',
      type: 'Mme Achour dessine deux autres rosaces. Annonce l’angle, le calque tourne de l’angle que tu tapes.',
      typeQ: (n) => `Une rosace de ${n} pétales : de combien tourner le calque pour qu’il retombe la première fois ?`,
      typeSmall: 'tape l’angle en degrés',
      typeNo: (a) => `Ton calque tourné de ${his(a)}° ne retombe pas sur les pétales.`,
      typeBig: (a) => `Ton calque retombe à ${his(a)}°, mais il retombait déjà avant.`,
      typeOk: 'Le calque retombe sur les pétales, du premier coup.',
      dire1Q: 'Une rosace de $n$ pétales retombe sur elle-même quand on la tourne de…',
      named1: 'Exact : les pétales font un tour complet.',
      dire2Q: 'Une rosace de $n$ pétales symétriques a…',
      named2: 'Exact : un axe par pétale et entre deux pétales.',
      predict: 'Les rosaces du catalogue. Annonce leur angle AVANT que le calque tourne.',
      predOk: 'Bien vu : le calque retombe sur les pétales.',
      next: 'Une autre rosace arrive.',
      whyQ: 'Pourquoi ton angle était-il juste ?',
      whyOk: 'Exact : $n$ angles égaux font un tour complet.',
      reverse: 'Malik : « Sur cette rosace, le calque retombe tous les $18^\\circ$. »',
      reverseQ: 'Combien a-t-elle de pétales ?',
      reverseSmall: 'tape le nombre de pétales',
      reverseNo: (v) => `Avec ${his(v)} pétale${s(v)}, le calque ne retomberait pas tous les $18^\\circ$.`,
      reverseOk: 'Vingt pétales : vingt pas de $18^\\circ$ font un tour.',
      trap: 'Enzo : « Le moulin a $4$ bras, donc $4$ axes de symétrie. »',
      trapTurn: 'Le moulin retombe sur lui-même tous les $90^\\circ$. Plie-le pour vérifier ses axes.',
      trapQ: 'Combien d’axes de symétrie a le moulin ?',
      trapOk: 'Exact : ses bras ne sont pas symétriques, aucun pliage ne marche.',
      copy: 'Dernière étape de la rosace : une affiche, comme au brevet.',
    },
    sol: {
      hello: 'Voici l’entrée d’une maison : Léon y pose le sol, carreau après carreau.',
      words: 'Au centre du sol, une croix. Léon a un tampon en forme de pétale, tenu par une punaise.',
      goalSixteen: 'La fleur de seize pétales',
      goalNine: 'La fleur de neuf pétales',
      goalCentre: 'La punaise',
      leon: 'Léon : « La fleur aura $16$ pétales identiques autour de la croix. »',
      pinQ: 'Porte la punaise du tampon sur la croix.',
      pinHow: 'Elle s’accroche aux coins des carreaux.',
      angleQ: 'De combien tourner le tampon entre deux pétales ?',
      angleSmall: 'tape l’angle, puis tamponne',
      stampBtn: 'Tamponner ▶',
      allBtn: 'Jusqu’au bout ⏩',
      againBtn: 'Effacer ↺',
      needAngle: 'Tape d’abord l’angle du tampon.',
      closes: (n) => `Le tampon retombe sur le premier pétale : ta fleur se ferme avec ${n} pétale${s(n)}.`,
      wantN: (n, want) => `Ta fleur se ferme avec ${n} pétale${s(n)} ; le sol en veut ${want}.`,
      overlaps: (k, a) => `Ton pétale ${k} chevauche le premier : ${k - 1} pas de ${his(a)}°, c’est plus qu’un tour.`,
      offCross: (d) => `Ta fleur tourne autour de ta punaise, à ${his(d)} cm de la croix.`,
      sixteenOk: 'Seize pétales : la fleur se ferme pile sur la croix.',
      enzo: 'Enzo essaie un autre tampon, tourné de $65^\\circ$ à chaque fois.',
      enzoSee: 'Le septième pétale chevauche le premier : son angle ne tombe pas juste sur un tour.',
      nineQ: 'Le client veut une fleur de $9$ pétales. Trouve l’angle du tampon.',
      nineOk: 'Neuf pétales : la fleur se ferme.',
      off: 'Enzo a bougé la punaise d’un carreau à l’autre pendant la pause.',
      offQ: 'Regarde la fleur, puis replace la punaise.',
      offOk: 'La punaise est sur la croix : la fleur tourne autour du centre du sol.',
      dire1Q: 'Pour construire une rosace de $n$ pétales, je…',
      named1: 'Exact : le même pas, $n - 1$ fois, autour du centre.',
      predict: 'Léon essaie d’autres tampons. Annonce AVANT de tamponner.',
      estimateQ: (a) => `Un tampon tourné de ${his(a)}° à chaque fois : la fleur se ferme-t-elle ?`,
      estYes: 'elle se ferme',
      estNo: 'elle ne se ferme pas',
      countQ: (a) => `Avec ${his(a)}°, combien de pétales aura la fleur ?`,
      countSmall: 'tape le nombre de pétales',
      predOk: 'Bien vu : la fleur est comme tu l’avais annoncée.',
      predNo: 'Ta fleur n’est pas comme tu l’avais annoncée.',
      next: 'Un autre tampon arrive.',
      whyQ: 'Pourquoi ton annonce était-elle juste ?',
      whyOk: 'Exact : l’angle tient un nombre entier de fois dans un tour, ou non.',
      reverse: 'Le client de la maison voisine veut une fleur de $20$ pétales.',
      reverseQ: 'De combien tourner le tampon ?',
      reverseNo: (a, n) => `Avec ${his(a)}°, ta fleur ${n ? `se ferme avec ${n} pétale${s(n)}` : 'ne se ferme pas'}.`,
      reverseOk: 'Vingt pétales de $18^\\circ$ : la fleur se ferme.',
      chain: 'Léon tamponne deux fois de $40^\\circ$, sans tamponner entre les deux.',
      chainQ: 'La rotation de $80^\\circ$ envoie le pétale $1$ sur le pétale numéro…',
      chainSmall: 'tape le numéro du pétale',
      chainNo: (v) => `Le pétale ${his(v)} est à plus ou moins de deux pas de $40^\\circ$ du pétale $1$.`,
      chainOk: 'Deux pas de $40^\\circ$ : le pétale $3$. Les angles s’ajoutent.',
      enzoN: 'Enzo : « Pour $9$ pétales, je tourne le tampon de $9^\\circ$. »',
      enzoNQ: 'Qu’a fait Enzo ?',
      enzoNOk: 'Exact : l’angle n’est pas le nombre de pétales, c’est $360^\\circ$ partagé.',
      copy: 'Dernière étape du sol : tracer une rosace, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
