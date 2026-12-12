/**
 * « Le jeu géant » — the STORY of `triangles-semblables` in its flat world `giant-game` (kit2d): everything the engine
 * plays, nothing it draws. Design: docs/reports/DESIGN_2D_TRIANGLES_SEMBLABLES.md. Every Wednesday a group of collégiens
 * plays « Les Trois Coins » at the ludothèque: triangular tiles, all the triangle JRB of 6, 8 and 9 cm, corners painted
 * jaune (J), rouge (R), bleu (B); the game's rule: a side always lies against a side of the same length. This summer
 * Mme Aubry builds the GIANT version in foam. Zéro walks through three places, always forward:
 *   1 « La table de jeu » (P1 + P3 sides, K.cotes)   tiles laid ×2 in an outline; foam tiles banded side to side, judged
 *                        by laying the game tile enlarged by HIS number — the COEFFICIENT;
 *   2 « La découpe »     (P2 + P3 vertices, K.angles) the fablab's hot-wire table: two angle guides, the base slid; the
 *                        third corner never set, torn onto a half-disc — the ANGLE;
 *   3 « La tuile cassée » (P3 + P4, the lesson's problem, no window)  the game tile's corners laid into a broken tile's
 *                        corners, then two strings typed and swung from two pins — the LENGTH.
 * The opening question — the longest side of Ilyes's « tuile du centre » cut with the blue and yellow corners and 104 cm
 * between them — is proved at the end as a brevet copy: 104 = 13 × 8, 117 = 13 × 9. Every number is computed again by
 * `story.test.js` with its own oracle. The words of window 1 (« semblables », « proportionnelles », « homologues »,
 * « coefficient », « agrandissement », « réduction ») are said nowhere before it; « deux angles égaux » nowhere before
 * window 2. A wrong answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. French
 * typography is set by `deep()` below.
 */
import { K } from './keys';
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, '\u202f$1')
            .replace(/ :/g, '\u00a0:')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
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
/** A number as a sentence writes it (16.5 → « 16,5 »). */
const c = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
/** A number in KaTeX (16.5 → `16{,}5`). */
const t = (x) => c(x).replace(',', '{,}');
/** A side's name in KaTeX: `[RB]`. */
const seg = (s) => `[${s}]`;
const deg = (x) => `${x}^\\circ`;

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: the giant « tuile du centre », its blue and yellow corners, 104 cm between them
export const HOOK = { side: 104, between: ['B', 'J'], k: 13, longest: 117, wrong: [105, 156] };
// place 1: the tiling ×2; the foam tiles A, C, B; the predictions; the travel tile; Capucine's; the keyring copy
export const TABLE = {
  tiling: 2,
  A: [66, 88, 99],
  C: [72, 96, 99],
  B: [37.2, 49.6, 55.8],
  predict: [
    [27, 36, 40.5],
    [31.2, 41.6, 46.8],
    [15.6, 20.8, 24],
  ],
  travel: 4.5,
  capucine: [7.5, 9.5, 10.5],
  copy: [5.6, 6.3, 4.2],
};
// place 2: the model of the extension (46°, 76°, its base 12 cm); the bases cut; the chipped model; the predictions;
// the right-angled tile; the trap; Gaspard's two tiles; the copy
export const CUT = {
  model: [46, 76],
  modelBase: 12,
  bases: [60, 84],
  free: [20, 100],
  chipped: [43, 64],
  predict: [
    [
      [47, 58, 54],
      [58, 75, 38],
    ],
    [
      [36, 81, 38],
      [63, 36, 54],
    ],
    [
      [44, 69, 54],
      [44, 76, 38],
    ],
    [
      [29, 95, 54],
      [56, 95, 38],
    ],
  ],
  reverse: 34,
  trap: [
    [90, 34, 54],
    [90, 45, 40],
  ],
  gaspard: [
    [46, 76],
    [76, 58],
  ],
  copy: { A: 52, B: 67, D: 61, E: 67 },
};
// place 3: the broken tiles (the whole side, the corners at its ends, the scale of the plate), the predictions, the
// reverse, Gaspard's strings, the copy
export const BROKEN = {
  corner: { side: 32.4, ends: ['B', 'R'], s: 8 },
  border: { side: 76.5, ends: ['J', 'R'], s: 5 },
  predict: [
    { side: 57, ends: ['R', 'B'], ask: 'R', s: 4 },
    { side: 25.6, ends: ['J', 'B'], ask: 'J', s: 10 },
    { side: 94.5, ends: ['J', 'R'], ask: 'R', s: 3.5 },
  ],
  reverse: { giant: [28, 36, 44], small: 11 },
  gaspard: [35.4, 34.4],
  copy: { DF: 22.8 },
};

/** The side of the game tile from a corner to another (the corner it faces). */
const FACING = { RB: 'J', BR: 'J', JB: 'R', BJ: 'R', JR: 'B', RJ: 'B' };
const COL = { J: 'jaune', R: 'rouge', B: 'bleue' };

const STORY0 = {
  title: 'Le jeu géant',
  subtitle: 'Un été à la ludothèque',
  lead: '🔺 Le jeu géant',
  hello:
    'Tous les mercredis, des collégiens jouent aux Trois Coins à la ludothèque. Cet été, on fabrique le jeu en géant.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Ilyes a découpé la tuile du centre avec le coin bleu et le coin jaune de la tuile du jeu, et 104 cm entre ces deux coins. Combien mesure son plus grand côté ?',
    answers: [
      ['h105', '105 cm'],
      ['h117', '117 cm'],
      ['h156', '156 cm'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de l’été. En route pour la ludothèque !',
    right: 'h117',
    key: K.cotes,
    proved: '$104 = 13 \\times 8$ et $117 = 13 \\times 9$',
    closeSay: 'Dernière étape : la tuile du centre d’Ilyes, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'La tuile du jeu $JRB$ : $RB = 6$ cm, $JB = 8$ cm, $JR = 9$ cm. La tuile du centre $MNP$ (figure sans respecter l’échelle) : $\\widehat{M} = \\widehat{B}$, $\\widehat{N} = \\widehat{J}$ et $MN = 104$ cm. 1) Justifie que les deux tuiles sont semblables. 2) Quel côté de $JRB$ est homologue de $[MN]$ ? Calcule le coefficient $k$ qui transforme $JRB$ en $MNP$. 3) Calcule le plus grand côté de $MNP$.',
      lines: [
        'Elles ont [[deux angles égaux|deux côtés égaux|la même aire]] : elles sont semblables.',
        '$[MN]$ est homologue de [[$\\lbrack JB\\rbrack$|$\\lbrack RB\\rbrack$|$\\lbrack JR\\rbrack$]] et $k =$ [[13]].',
        'Le plus grand côté, homologue de $[JR]$, mesure [[117]] cm.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. No topic has a built lesson:
  //    each is a name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant la ludothèque, un tour rapide : angles, triangles, proportions.',
    topics: {
      paralleles: { name: 'Deux parallèles et une sécante' },
      somme: { name: 'La somme des angles d’un triangle' },
      agrandir: { name: 'Agrandir ou réduire une figure' },
      quatrieme: { name: 'Calculer une quatrième proportionnelle' },
    },
    questions: [
      {
        topic: 'paralleles',
        q: 'Deux parallèles coupées par une sécante : deux angles correspondants sont…',
        right: 'égaux',
        wrong: [
          ['supplémentaires', 'Deux angles qui font $180^\\circ$ ensemble sont côte à côte sur une droite.'],
          ['complémentaires', 'Ils feraient $90^\\circ$ ensemble : rien ne le dit ici.'],
        ],
      },
      {
        topic: 'somme',
        q: 'Un triangle a deux angles de $31^\\circ$ et $72^\\circ$. Son troisième angle ?',
        right: '$77^\\circ$',
        wrong: [
          ['$103^\\circ$', 'C’est la somme des deux autres.'],
          ['$149^\\circ$', '$180 - 31$ : il manque un angle.'],
        ],
      },
      {
        topic: 'agrandir',
        q: 'Un segment de 5 cm, agrandi, mesure 23 cm. Par quel nombre l’a-t-on multiplié ?',
        right: '4,6',
        wrong: [
          ['18', '$23 - 5$ : on a soustrait.'],
          ['115', '$23 \\times 5$ : ce nombre se trouve par une division.'],
        ],
      },
      {
        topic: 'agrandir',
        q: 'Sur un plan à l’échelle $\\dfrac{1}{100}$, une pièce mesure 3,7 cm. En vrai ?',
        right: '3,7 m',
        wrong: [
          ['37 cm', '$\\times 10$ seulement.'],
          ['370 m', '$\\times 10\\,000$.'],
        ],
      },
      {
        topic: 'quatrieme',
        q: '$\\dfrac{x}{20} = \\dfrac{5}{8}$ : $x =$ ?',
        right: '12,5',
        wrong: [
          ['17', '$20 - 8 = 12$ et $5 + 12 = 17$ : on a ajouté.'],
          ['32', '$20 \\times 8 \\div 5$ : le quotient est retourné.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens (place 3: none); `module`: the module it completes ──
  places: [
    {
      id: 'table',
      name: 'La table de jeu',
      icon: '🎲',
      key: K.cotes,
      module: 1,
      set: {
        ...TABLE,
        dire1: [
          r('leurs côtés rangés donnent trois quotients égaux'),
          w(
            'deux de leurs quotients sont égaux',
            'La tuile C donne 12 deux fois, et la tuile du jeu agrandie ne la couvre pas.',
            'rang',
          ),
          w(
            'chaque côté a grandi de la même longueur',
            'La tuile A a grandi de 60 cm, 80 cm et 90 cm, et elle a la forme du jeu.',
            'somme',
          ),
        ],
        dire2: [
          r('son plus petit côté, 37,2 cm'),
          w(
            'le côté du bas, 55,8 cm',
            'Le côté du bas de B est son plus long : il va avec le plus long de la tuile du jeu.',
            'rang',
          ),
          w('le côté de 49,6 cm', '49,6 cm est son côté moyen : il va avec le côté moyen.', 'rang'),
        ],
        whySame: [
          r('Ses côtés rangés donnent trois quotients égaux'),
          w(
            'Elle est posée comme la tuile du jeu',
            'Elle était tournée : la position ne dit rien de la forme.',
            'rang',
          ),
          w(
            'Ses côtés ont grandi de la même longueur',
            'Ses côtés n’ont pas grandi de la même longueur : ils ont été multipliés.',
            'somme',
          ),
        ],
        whyNone: [
          r('Deux quotients sont égaux, pas le troisième'),
          w('Elle est trop petite', 'La taille ne dit rien de la forme : une tuile plus petite peut l’avoir.', 'rang'),
          w(
            'Ses côtés ne sont pas des nombres entiers',
            'La tuile A a la forme du jeu ; une tuile de 37,2 cm, 49,6 cm et 55,8 cm aussi.',
          ),
        ],
        capucineSays: [
          r('Pas la même forme : ajouter n’est pas multiplier'),
          w(
            'Même forme : chaque côté a grandi de 1,5 cm',
            'Ajouter la même longueur à chaque côté : relie ses côtés pour voir ce que deviennent les quotients.',
            'somme',
          ),
        ],
        gaspardSays: [
          r('Il a relié les côtés par leur place sur le dessin, sans les ranger'),
          w('Il a mal divisé', '$99 \\div 6 = 16{,}5$ : sa division est juste.', 'rang'),
          w('Rien : A n’a pas la forme du jeu', 'Tu as posé la tuile du jeu sur A : elle la couvrait.', 'rang'),
        ],
        copy: {
          ask: 'Pour un porte-clés, Capucine découpe une tuile de 5,6 cm, 6,3 cm et 4,2 cm. La tuile du jeu mesure 6 cm, 8 cm et 9 cm. 1) Range les côtés de la tuile du porte-clés. 2) Calcule les quotients des côtés de même rang. 3) Les deux tuiles ont-elles la même forme ? Justifie.',
          lines: [
            'Le plus petit côté de la tuile du porte-clés mesure [[4,2]] cm, son plus grand [[6,3]] cm.',
            'Les quotients des côtés de même rang : [[0,7]] ; [[0,7]] ; [[0,7]].',
            'Quotients [[égaux|différents]] : les tuiles ont [[la même forme|des formes différentes]].',
          ],
        },
      },
    },
    {
      id: 'decoupe',
      name: 'La découpe',
      icon: '✂️',
      key: K.angles,
      module: 2,
      set: {
        ...CUT,
        dire1: [
          r('deux angles : le troisième suit'),
          w('les trois angles et la base', 'Tu as coupé trois tuiles avec deux réglages seulement.', 'troisieme'),
          w(
            'deux angles et la même base que le modèle',
            'La base de 60 cm et celle de 84 cm ont donné la même forme.',
            'angles-k',
          ),
        ],
        dire2: [
          r('ceux qui ont le même angle'),
          w(
            'ceux qui sont au même endroit sur le dessin',
            'Les tuiles coupées étaient tournées : le coin vert était tantôt en haut, tantôt à droite.',
            'sommet',
          ),
          w(
            'ceux qui ont la même lettre',
            'Les lettres sont des noms : seul l’angle dit quel coin va avec quel coin.',
            'sommet',
          ),
        ],
        whySame: [
          r('Leurs trois angles sont les mêmes'),
          w('Elles ont la même base', 'Leurs bases mesurent 60 cm et 40 cm.', 'angles-k'),
          w('Une seule paire d’angles suffit', 'Une paire seule ne fixe pas le troisième angle.', 'un-angle'),
        ],
        whyDiff: [
          r('Leurs troisièmes angles ne sont pas les mêmes'),
          w('Elles n’ont pas la même base', 'La base change la taille, jamais la forme.', 'angles-k'),
          w('Un angle est le même : cela suffit', 'Un angle commun ne fixe pas les deux autres.', 'un-angle'),
        ],
        trapSays: [
          r('Non : leurs autres angles ne sont pas les mêmes'),
          w('Oui : un angle droit chacune suffit', 'Un angle droit fixe un coin, pas les deux autres.', 'un-angle'),
        ],
        gaspardSays: [
          r('Il n’a pas calculé le troisième angle de chaque tuile'),
          w(
            'Il fallait additionner les angles',
            '$46 + 76 = 122$ et $76 + 58 = 134$ : ces sommes ne disent rien de la forme.',
            'troisieme',
          ),
          w(
            'Rien : les angles sont différents',
            'Les angles écrits ne sont pas tous les angles : il en manque un à chaque tuile.',
            'troisieme',
          ),
        ],
        copy: {
          ask: 'Les triangles $ABC$ et $DEF$ sont dessinés sans respecter l’échelle. $\\widehat{A} = 52^\\circ$, $\\widehat{B} = 67^\\circ$, $\\widehat{D} = 61^\\circ$, $\\widehat{E} = 67^\\circ$. 1) Calcule $\\widehat{C}$. 2) Les triangles sont-ils semblables ? Justifie. 3) Quel sommet de $DEF$ est homologue de $A$ ?',
          lines: [
            '$\\widehat{C} = 180^\\circ - 52^\\circ - 67^\\circ$ $=$ [[61]]°',
            'Deux angles de $ABC$ sont égaux à deux angles de $DEF$ : les triangles sont [[semblables|pas semblables]].',
            'L’angle de $DEF$ égal à $\\widehat{A}$ est en [[F|D|E]] : ce sommet est homologue de $A$.',
          ],
        },
      },
    },
    {
      id: 'cassee',
      name: 'La tuile cassée',
      icon: '🧩',
      module: 3,
      set: {
        ...BROKEN,
        // no window opens here: his lengths are evidence of the sides' key
        evidenceKey: K.cotes,
        dire1: [
          r('une longueur de la tuile géante par son homologue sur la tuile du jeu'),
          w(
            'le côté entier par le plus grand côté de la tuile du jeu',
            'Le côté entier va du coin rouge au coin bleu : son homologue est $[RB]$.',
            'rang',
          ),
          w(
            'la tuile du jeu par la tuile géante',
            '$6 \\div 32{,}4 \\approx 0{,}19$ : tes cordes mesureraient moins de 2 cm.',
            'inverse',
          ),
        ],
        dire2: [
          r('Chaque corde est homologue du côté qui part du même coin'),
          w(
            'On peut : ce sont les mêmes longueurs',
            'Échangées, la tuile sort retournée : ses deux coins entiers échangent leurs angles.',
            'cordes',
          ),
          w(
            'La plus longue va toujours à gauche',
            'La longueur d’une corde dépend de son coin, pas de son côté sur le dessin.',
            'cordes',
          ),
        ],
        mirrorSays: [
          r('Oui, mais retournée : ses coins ne sont plus à leur place'),
          w(
            'Non, elle n’a pas la forme du jeu',
            'Ses côtés mesurent 32,4, 43,2 et 48,6 cm : rangés, ils donnent trois fois 5,4.',
            'cordes',
          ),
          w(
            'Oui, et elle va dans le jeu telle quelle',
            'Face visible, ses coins ne tombent pas sur les coins restés entiers.',
            'cordes',
          ),
        ],
        gaspardSays: [
          r('Il a ajouté au lieu de multiplier par $k$'),
          w('Il a pris le mauvais côté', 'Le côté de 32,4 cm va bien avec $[RB]$.', 'somme'),
          w('Rien : ses cordes sont proches des bonnes', 'Sa tuile ne couvre pas la tuile cassée.', 'somme'),
        ],
        copy: {
          ask: 'Les triangles $JRB$ et $DEF$ sont dessinés sans respecter l’échelle. $\\widehat{E} = \\widehat{J}$ et $\\widehat{F} = \\widehat{R}$. $RB = 6$ cm, $JB = 8$ cm, $JR = 9$ cm et $DF = 22{,}8$ cm. 1) Justifie que les triangles sont semblables et donne l’homologue de $D$. 2) Quel côté de $JRB$ est homologue de $[DF]$ ? Calcule le coefficient $k$ qui transforme $JRB$ en $DEF$. 3) Calcule $EF$ et $ED$.',
          lines: [
            'Deux angles égaux : [[semblables|pas semblables]] ; homologue de $D$ : [[B|J|R]].',
            '$[DF]$ est homologue de [[$\\lbrack RB\\rbrack$|$\\lbrack JR\\rbrack$|$\\lbrack JB\\rbrack$]] et $k =$ [[3,8]].',
            '$EF =$ [[34,2]] cm et $ED =$ [[30,4]] cm.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.cotes]: {
      icon: '📏',
      title: 'Des triangles semblables : leurs côtés',
      idea: 'Deux triangles (ici, deux tuiles) sont semblables quand les longueurs de leurs côtés sont proportionnelles. Les côtés qui se correspondent sont homologues ; leur quotient est le coefficient $k$.',
      formula: '\\dfrac{66}{6} = \\dfrac{88}{8} = \\dfrac{99}{9} = 11',
      method: [
        'Je range les côtés de chaque triangle du plus petit au plus grand.',
        'Je calcule les trois quotients des côtés de même rang.',
        'Égaux : semblables, et chaque longueur vaut $k$ fois son homologue ; $k > 1$ : agrandissement, comme $\\times 11$ ; $k < 1$ : réduction, comme la tuile de voyage.',
      ],
      trap: 'Ajouter la même longueur à chaque côté ne garde pas la forme ; deux quotients égaux ne suffisent pas : il en faut trois.',
      exam: {
        ask: 'Une tuile mesure 5,6 cm, 6,3 cm et 4,2 cm. A-t-elle la forme de la tuile de 6 cm, 8 cm et 9 cm ? Justifie.',
        answer: [
          '$\\dfrac{4{,}2}{6} = \\dfrac{5{,}6}{8} = \\dfrac{6{,}3}{9} = 0{,}7$',
          'Trois quotients égaux : les tuiles sont semblables, une réduction de coefficient 0,7.',
        ],
      },
      short: 'trois quotients égaux des côtés rangés',
      lab: { kind: 'cotes', first: [16.8, 22.4, 25.2] },
    },
    [K.angles]: {
      icon: '📐',
      title: 'Des triangles semblables : leurs angles',
      idea: 'Si deux angles d’un triangle sont égaux à deux angles d’un autre triangle, ces triangles sont semblables : le troisième angle est égal aussi, car la somme des angles d’un triangle vaut $180^\\circ$. Les sommets des angles égaux sont homologues ; les côtés en face d’eux aussi.',
      formula: '180^\\circ - 46^\\circ - 76^\\circ = 58^\\circ',
      method: [
        'Je calcule le troisième angle de chaque triangle.',
        'Je cherche deux angles égaux, un dans chaque triangle.',
        'J’associe les sommets des angles égaux, puis les côtés en face.',
      ],
      trap: 'Un agrandissement garde les angles : on ne les multiplie pas par $k$. Un seul angle égal ne suffit pas.',
      exam: {
        ask: 'Dans $ABC$ et $DEF$ : $\\widehat{A} = 52^\\circ$, $\\widehat{B} = 67^\\circ$, $\\widehat{D} = 61^\\circ$, $\\widehat{E} = 67^\\circ$. Sont-ils semblables ? Quel sommet est homologue de $A$ ?',
        answer: [
          '$\\widehat{C} = 180^\\circ - 52^\\circ - 67^\\circ = 61^\\circ$',
          'Deux angles égaux : ils sont semblables, et $A$ est homologue de $F$.',
        ],
      },
      short: 'deux angles égaux suffisent',
      lab: { kind: 'angles', first: [46, 76, 20] },
    },
  },
  // ── the mistake families (A8); a repair gesture exists for `somme`, `rang`, `inverse` and `troisieme` ──
  families: {
    somme: { name: 'La même longueur ajoutée à chaque côté' },
    rang: { name: 'Des côtés reliés par leur place sur le dessin, sans les ranger' },
    inverse: { name: 'Le petit divisé par le grand' },
    troisieme: { name: 'Le troisième angle oublié' },
    'un-angle': { name: 'Un seul angle égal pris pour suffisant' },
    'angles-k': { name: 'Des angles multipliés par le coefficient' },
    sommet: { name: 'Des sommets associés par leur place ou leur lettre' },
    cordes: { name: 'Les deux cordes échangées' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre cahiers à trier, puis la tuile du centre d’Ilyes.',
    questions: [
      {
        key: K.cotes,
        q: 'Un triangle de côtés 5 ; 7 ; 8 est agrandi en 8 ; 11,2 ; 12,8. Le coefficient qui transforme le premier en le second ?',
        right: '1,6',
        wrong: [
          ['3', '$8 - 5 = 3$ : on a soustrait au lieu de diviser.'],
          ['0,625', '$5 \\div 8$ : c’est le coefficient du second vers le premier.'],
        ],
      },
      {
        key: K.angles,
        q: 'Deux angles de $37^\\circ$ et $88^\\circ$ : le troisième ?',
        right: '$55^\\circ$',
        wrong: [
          ['$125^\\circ$', 'C’est la somme des deux angles donnés.'],
          ['$51^\\circ$', '$88 - 37$ : on a soustrait un angle de l’autre.'],
        ],
      },
      {
        key: K.angles,
        q: '$ABC$ et $KLM$ semblables, $\\widehat{A} = \\widehat{L}$, $\\widehat{B} = \\widehat{M}$ : l’homologue de $C$ ?',
        right: '$K$',
        wrong: [
          ['$L$', '$L$ va avec $A$.'],
          ['$M$', '$M$ va avec $B$.'],
        ],
      },
      {
        key: K.cotes,
        q: 'Un agrandissement de coefficient $k = 1{,}2$ : un côté de 84 cm devient ?',
        right: '100,8 cm',
        wrong: [
          ['85,2 cm', '$84 + 1{,}2$ : on a ajouté au lieu de multiplier.'],
          ['70 cm', '$84 \\div 1{,}2$ : on a divisé, et un agrandissement grandit.'],
        ],
      },
      {
        key: K.cotes,
        q: 'Une réduction de coefficient 0,25 : un côté de 46 cm devient ?',
        right: '11,5 cm',
        wrong: [
          ['184 cm', '$46 \\div 0{,}25$ : une réduction rapetisse.'],
          ['45,75 cm', '$46 - 0{,}25$ : on a soustrait au lieu de multiplier.'],
        ],
      },
    ],
    // four notebooks: two triangles, sketched « sans respecter l’échelle » — each choice a reason
    sort: [
      {
        key: K.cotes,
        text: '📓 Côtés 3 ; 5 ; 6 et 10,5 ; 17,5 ; 21, dessinés sans respecter l’échelle. Semblables ?',
        choices: [
          r('Semblables : les quotients des côtés rangés sont égaux'),
          w(
            'Pas semblables : les dessins n’ont pas la même forme',
            'Sans respecter l’échelle, le dessin ne prouve rien : calcule les quotients.',
            'rang',
          ),
          w(
            'Pas semblables : les côtés n’ont pas grandi de la même longueur',
            'Grandir de la même longueur n’est pas la règle : on compare des quotients.',
            'somme',
          ),
        ],
      },
      {
        key: K.cotes,
        text: '📓 Côtés 4 ; 5 ; 7 et 6 ; 7 ; 9. Semblables ?',
        choices: [
          r('Pas semblables : on a ajouté 2 cm, les quotients diffèrent'),
          w(
            'Semblables : chaque côté a grandi de 2 cm',
            'Ajouter 2 cm à chaque côté ne garde pas les quotients.',
            'somme',
          ),
          w('Semblables : ils ont un côté de 7 cm', 'Un côté commun ne dit rien des quotients.', 'rang'),
        ],
      },
      {
        key: K.angles,
        text: '📓 Angles $54^\\circ$ et $71^\\circ$, puis $55^\\circ$ et $71^\\circ$. Semblables ?',
        choices: [
          r('Semblables : les troisièmes angles complètent les deux tuiles'),
          w(
            'Pas semblables : $54^\\circ$ n’est pas dans le second',
            'Calcule le troisième angle de chaque triangle.',
            'troisieme',
          ),
          w('Pas semblables : un seul angle est le même', 'Il manque un angle dans chaque triangle.', 'troisieme'),
        ],
      },
      {
        key: K.angles,
        text: '📓 Angles $90^\\circ$ et $33^\\circ$, puis $90^\\circ$ et $47^\\circ$. Semblables ?',
        choices: [
          r('Pas semblables : leurs troisièmes angles diffèrent'),
          w('Semblables : ils ont chacun un angle droit', 'Un seul angle égal ne suffit pas.', 'un-angle'),
          w('Semblables : $33 + 47 = 80$', 'Additionner deux angles de triangles différents ne dit rien.', 'troisieme'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    table: {
      hello: 'Voici la salle de jeux. Mme Aubry dessine le jeu géant sur du papier kraft.',
      goalTiles: 'Quatre tuiles',
      goalFoam: 'Les tuiles de mousse',
      aubry: 'Mme Aubry : « Une tuile deux fois plus grande : des tuiles du jeu la remplissent-elles ? »',
      tilesQ: 'Pose les tuiles du jeu dans le contour de Mme Aubry.',
      tilesHow: 'Glisse la tuile du dessus du paquet. Le bouton ⟳ lui fait faire un demi-tour.',
      middle: 'Au milieu, la tuile est tête en bas : fais-lui faire un demi-tour.',
      corner: 'Dans un coin, la tuile est posée comme celle du jeu.',
      filled: 'Quatre tuiles, sans trou : chaque grand côté est fait de deux petits côtés.',
      foam: 'M. Tessier a envoyé des tuiles de mousse coupées à l’œil, chaque côté mesuré sur un ruban.',
      capucine: 'Capucine : « Lesquelles ont la forme du jeu ? »',
      bandQ: (name) => `Tuile ${name} : relie chaque côté de la tuile du jeu à un côté de la mousse.`,
      bandHow: 'Glisse la poignée d’un côté de mousse sur un côté de la tuile du jeu.',
      layQ: (name) => `Tuile ${name} : par quel nombre multiplier les côtés de la tuile du jeu ?`,
      laySmall: 'tape le nombre, puis « Poser dessus », ou « aucun »',
      layBtn: 'Poser dessus',
      noneBtn: 'aucun',
      needBands: 'Relie d’abord les trois côtés de la tuile du jeu.',
      noneNotLevel: 'Tes trois jauges ne sont pas au même niveau avec ces élastiques-là.',
      noneLevel: 'Tes trois jauges sont au même niveau.',
      noSide: (x, g, p, name) => `$${t(x)} \\times ${g} = ${t(p)}$ : aucun côté de ${name} ne mesure ${c(p)} cm.`,
      rankSide: (x, g, p, rank, name, len) =>
        `$${t(x)} \\times ${g} = ${t(p)}$ : ${rank} de ${name} mesure ${c(len)} cm.`,
      linked: (x, g, p, len) => `$${t(x)} \\times ${g} = ${t(p)}$ : le côté relié à ${g} cm mesure ${c(len)} cm.`,
      okA: 'La tuile du jeu multipliée par 11 couvre exactement la tuile A : même forme !',
      tileC: 'Tuile C : 72 cm, 96 cm et 99 cm. A-t-elle la forme du jeu ?',
      okC: 'Aucun nombre ne fait couvrir la tuile C : pas la même forme.',
      aubry1: 'Mme Aubry : « Les trois élastiques au même niveau : la même forme. »',
      aubry2: 'Mme Aubry : « Le petit avec le petit, le moyen avec le moyen, le grand avec le grand. »',
      dire: 'Regarde les tuiles A et C, et leurs jauges.',
      dire1Q: 'Deux tuiles ont la même forme quand…',
      tileB: 'Voici la tuile B : 37,2 cm, 49,6 cm et 55,8 cm, posée sur son côté de 55,8 cm.',
      dire2Q: 'Quel côté de la tuile B va avec le côté de 6 cm ?',
      direB: 'Les élastiques de B, rangés : trois quotients égaux à 6,2.',
      predict: 'D’autres tuiles de mousse arrivent. Annonce le nombre AVANT que la tuile du jeu soit posée.',
      eyeQ: 'Même forme que la tuile du jeu ? Juste à l’œil.',
      eyeYes: 'oui',
      eyeNo: 'non',
      predictQ: 'Par quel nombre multiplier les côtés de la tuile du jeu ?',
      predictSmall: 'tape le nombre, ou « aucun »',
      predShort: (x) =>
        `Avec $\\times ${t(x)}$, la tuile du jeu s’arrête avant les coins : une bande reste découverte.`,
      predLong: (x) => `Avec $\\times ${t(x)}$, la tuile du jeu dépasse les deux coins.`,
      predMiss: (x) => `Avec $\\times ${t(x)}$, le coin du haut tombe à côté de celui de la tuile.`,
      predNoneLevel: 'Les trois jauges de cette tuile sont au même niveau : un nombre la fait couvrir.',
      predOk: 'La tuile du jeu couvre exactement : bien vu !',
      predOkNone: 'Les jauges ne sont pas au même niveau : aucun nombre ne marche. Bien vu !',
      nextBtn: 'Une autre tuile →',
      whyQ: 'Pourquoi ?',
      travel: 'Ilyes : « Ma tuile de voyage doit avoir la forme du jeu, et son plus grand côté mesure 4,5 cm. »',
      travelQ: 'Règle les deux autres côtés de la tuile de voyage.',
      travelSmall: 'tape deux longueurs en cm',
      travelBtn: 'Tracer',
      sideOne: 'un côté',
      sideTwo: 'l’autre côté',
      notClose: 'Ces trois côtés ne ferment pas un triangle.',
      travelMiss: 'Tes trois quotients ne sont pas égaux : la tuile du jeu ne couvre pas la tienne.',
      travelOk: 'La tuile du jeu, multipliée par 0,5, couvre la tuile de voyage : plus petite, même forme.',
      capucineTile: 'Capucine : « J’ai ajouté 1,5 cm à chaque côté : même forme, non ? »',
      capQ: 'La tuile de Capucine a-t-elle la forme du jeu ?',
      capBand: 'Relie les côtés de sa tuile à ceux de la tuile du jeu, chacun à son rang.',
      capOk:
        '$1{,}25 \\times 8 = 10$, pas 9,5 ; $1{,}25 \\times 9 = 11{,}25$, pas 10,5. Ajouter, ce n’est pas multiplier.',
      gaspard: 'Gaspard : « Tuile A : mes trois quotients ne sont pas égaux. Pas la même forme. »',
      gaspardQ: 'Qu’a fait Gaspard ?',
      gaspardFix: 'Relie maintenant chaque côté de A au côté de même rang de la tuile du jeu.',
      gaspardOk: 'Rangés, les trois quotients de A sont égaux à 11.',
      copy: 'Dernière étape de la salle de jeux : le porte-clés de Capucine, comme au brevet.',
    },
    decoupe: {
      hello: 'Voici le fablab. M. Tessier y coupe la mousse au fil chaud, sur sa table à guides.',
      goalSet: 'Deux réglages',
      goalThird: 'Le coin qu’on ne règle pas',
      aubry: 'Mme Aubry : « Des tuiles géantes de la forme de l’extension : ici, on règle des angles. »',
      modelQ: (corner) =>
        `Pose le coin ${corner} du modèle sur son guide, puis tourne le bras jusqu’au côté du modèle.`,
      modelHow: 'Glisse le modèle sur le guide ; tourne le bras par son bout, ou tape l’angle.',
      armLabel: 'angle du guide',
      armSet: (a) => `Le bras suit le côté du modèle : $${deg(a)}$.`,
      armOff: (a) => `Ton bras est à $${deg(a)}$ : il ne suit pas le côté du modèle.`,
      baseQ: 'Une base de 60 cm. Glisse le guide de droite, puis « Couper ».',
      baseHow: 'Glisse le guide de droite sur le rail, ou tape la base.',
      baseLabel: 'base',
      cutBtn: 'Couper',
      baseOff: (b) => `Ta base mesure ${b} cm : Mme Aubry a demandé 60 cm.`,
      cut60: 'Le modèle multiplié par 5 couvre la tuile coupée. Le troisième coin mesure 58°.',
      ilyes: 'Ilyes : « Et une plus grande ? Une base de 84 cm ! »',
      baseOff84: (b) => `Ta base mesure ${b} cm : Ilyes a demandé 84 cm.`,
      cut84: 'Le modèle multiplié par 7 la couvre aussi. Le troisième coin : 58° encore.',
      freeQ: 'Choisis ta base, de 20 cm à 100 cm, puis coupe.',
      freeOff: 'Le rail va de 20 cm à 100 cm : tape une base entre les deux.',
      cutFree: 'Couverte encore : les deux réglages ont gardé la forme.',
      stickers: 'Les trois tuiles reviennent, tournées. Colle les pastilles du modèle sur leurs coins.',
      stickQ: 'Glisse chaque pastille de couleur sur le coin qu’elle remplit.',
      stickHow: 'Glisse une pastille sur un coin de la tuile.',
      closed: (col) => `Le coin ${col} du modèle ne remplit pas ce coin : il est plus fermé.`,
      open: (col) => `Le coin ${col} du modèle ne remplit pas ce coin : il est plus ouvert.`,
      stuck: 'Les trois pastilles tiennent. Tuile suivante !',
      aubrySame: 'Mme Aubry : « Les coins qui ont le même angle vont ensemble. »',
      tessier: 'M. Tessier : « Le troisième coin, tu ne l’as jamais réglé. Pourquoi toujours 58° ? »',
      tearQ: 'Touche chaque coin de la tuile de 84 cm : le fil le découpe. Puis glisse les coins sur le demi-disque.',
      tearHow: 'Touche un coin, puis glisse-le sur le demi-disque.',
      filledDisc: 'Les trois coins remplissent le demi-disque exactement : ils font un demi-tour.',
      callback: 'Sur la table de jeu, les trois coins étaient déjà en ligne droite, au milieu des grands côtés.',
      chipped: 'Un ancien modèle, un coin écorné. Ses deux coins entiers mesurent 43° et 64°.',
      chippedQ: 'Combien mesurait le coin écorné ?',
      degSmall: 'tape l’angle en degrés',
      chipOver: (x) => `$43 + 64 + ${x}$ dépasse le demi-tour.`,
      chipGap: (x) => `Avec $${deg(x)}$, il reste un creux : le demi-tour n’est pas rempli.`,
      chipOk: 'La tuile coupée à 43° et 64° complète le modèle écorné.',
      dire: 'Regarde les tuiles coupées, leurs coins et le demi-disque.',
      dire1Q: 'Pour couper une tuile de la forme du modèle, il suffit de régler…',
      dire2Q: 'Deux tuiles ont des angles de 46°, 76° et 58°. Quels coins vont ensemble ?',
      predict: 'Deux tuiles à couper, chacune par deux angles. Annonce AVANT la coupe.',
      eyeQ: 'Même forme ? Juste à l’œil.',
      eyeYes: 'oui',
      eyeNo: 'non',
      thirdQ: 'Tape le troisième angle de chaque tuile.',
      thirdSmall: 'en degrés',
      thirdOne: 'tuile 1',
      thirdTwo: 'tuile 2',
      thirdNo: (a, b, x) => `$${a} + ${b} + ${x}$ ne fait pas un demi-tour.`,
      predSame: 'La petite, agrandie, couvre la grande : même forme.',
      predDiff: 'La petite, agrandie, ne couvre pas la grande : pas la même forme.',
      predEye: 'Ton œil disait autre chose : regarde les coins posés l’un sur l’autre.',
      predOk: 'Ton œil avait vu juste !',
      nextBtn: 'Deux autres tuiles →',
      whyQ: 'Pourquoi ?',
      reverse: 'Mme Aubry veut un angle droit en haut. Le guide de gauche est à 34°.',
      reverseQ: 'Règle le guide de droite pour un angle droit en haut.',
      reverseMiss: (top) => `Ton coin du haut mesure $${deg(top)}$, pas $${deg(90)}$.`,
      noMeet: 'Les deux découpes ne se rejoignent pas.',
      reverseOk: 'Un angle droit en haut : l’équerre le confirme.',
      trap: 'Ilyes : « Ces deux tuiles ont chacune un angle droit : même forme ! »',
      trapQ: 'Ont-elles la même forme ?',
      trapOk: 'Les coins droits vont ensemble, les autres non. Un seul angle égal ne suffit pas.',
      gaspard: 'Gaspard : « 46° et 76°, puis 76° et 58° : pas de 46° dans la deuxième, pas la même forme. »',
      gaspardQ: 'Qu’a fait Gaspard ?',
      gaspardThird: 'Tape le troisième angle de chacune de ses tuiles.',
      gaspardOk: 'Les deux tuiles ont 46°, 76° et 58° : même forme.',
      copy: 'Dernière étape du fablab : deux triangles, comme au brevet.',
    },
    cassee: {
      hello: 'Voici la halle du parc : le jeu géant y est posé. Mme Aubry vérifie les tuiles du bord.',
      goalCorner: 'La tuile du coin',
      goalBorder: 'La bordure',
      crack: 'Une échelle glisse : la tuile du coin se fend, et sa pointe s’effrite.',
      aubry: 'Mme Aubry : « Un côté est resté entier : 32,4 cm. Il faut retracer la tuile sur cette plaque. »',
      cornerQ: 'Porte la tuile du jeu dans un coin cassé : lequel de ses coins y entre ?',
      cornerHow: 'Glisse la tuile sur un coin cassé, ou touche un coin de la tuile puis un coin cassé.',
      wider: 'Ce coin de la tuile est plus ouvert que le coin cassé.',
      narrower: 'Ce coin de la tuile est plus fermé que le coin cassé.',
      fits: (col) => `Le coin ${col} entre exactement dans ce coin cassé.`,
      bothFound: 'Les deux coins entiers sont trouvés. Le côté entier va avec le côté de la tuile qui les relie.',
      kQ: 'Tape le nombre $k$ sur l’élastique.',
      kSmall: 'tape le nombre',
      kNo: (x, g, p, side) => `$${t(x)} \\times ${g} = ${t(p)}$, pas ${c(side)}.`,
      stringsQ: 'Tape la longueur de chaque corde, puis tends-les.',
      stringsSmall: 'en cm',
      pullBtn: 'Tendre les cordes',
      noMeet: 'Tes cordes ne se rejoignent pas au-dessus de la base.',
      swapped: 'Ta tuile est retournée : son coin rouge a pris l’angle du coin bleu.',
      swappedTwo: 'Ta tuile est retournée : ses deux coins entiers ont échangé leurs angles.',
      stringNo: (x, g, k, col) => {
        const q = x / g;
        const exact = Math.abs(Math.round(q * 100) / 100 - q) < 1e-9;
        return `$${t(x)} \\div ${g} ${exact ? '=' : '\\approx'} ${t(q)}$ : ta corde ${col} n’est pas ${c(k)} fois son homologue.`;
      },
      cutGo: 'Les cordes se rejoignent dans le prolongement des deux bouts. Mme Aubry découpe.',
      covered: 'La nouvelle tuile couvre la tuile cassée, bouts compris.',
      border: 'Une tuile de la bordure, cassée de la même façon : son côté entier mesure 76,5 cm.',
      dire: 'Regarde les deux tuiles retracées et leurs cordes.',
      dire1Q: 'Pour trouver $k$, on divise…',
      dire2Q: 'Pourquoi ne pas échanger les deux cordes ?',
      predict: 'D’autres tuiles cassées. Annonce une corde AVANT la découpe.',
      eyeQ: 'Cette corde, plus longue ou plus courte que le côté entier ?',
      eyeLonger: 'plus longue',
      eyeShorter: 'plus courte',
      predictQ: (col) => `Combien mesure la corde ${col} ?`,
      predOk: 'La tuile découpée couvre le morceau cassé : bien vu !',
      predOff: 'Avec ta corde, la tuile découpée ne couvre pas le morceau cassé.',
      predOwn: (col, x) => `La corde ${col} mesurait ${c(x)} cm.`,
      nextBtn: 'Une autre tuile cassée →',
      reverse: 'Une tuile géante de l’an dernier : 28, 36 et 44 cm. Le plus grand côté de sa petite tuile : 11 cm.',
      reverseQ: 'Règle les deux autres côtés de la petite tuile.',
      reverseBtn: 'Tracer',
      sideOne: 'un côté',
      sideTwo: 'l’autre côté',
      notClose: 'Ces trois côtés ne ferment pas un triangle.',
      reverseMiss: 'Réduite, la tuile géante ne couvre pas ta petite tuile : tes quotients ne sont pas égaux.',
      reverseOk: 'La tuile géante, réduite, couvre la petite tuile : 7 cm, 9 cm et 11 cm.',
      mirror: 'Ilyes a échangé ses cordes : 43,2 cm depuis le coin rouge, 48,6 cm depuis le bleu.',
      mirrorQ: 'Ilyes : « Ma tuile est-elle semblable à celle du jeu ? »',
      mirrorOk: 'Semblable ne regarde pas si la tuile est retournée ; les sommets homologues, si.',
      gaspard:
        'Gaspard : « Le côté entier fait 32,4 cm, c’est 26,4 cm de plus que 6. J’ajoute 26,4 : 35,4 cm et 34,4 cm. »',
      gaspardQ: 'Qu’a fait Gaspard ?',
      gaspardFix: 'Tape les deux cordes toi-même.',
      gaspardOk: 'Multipliées par 5,4, les cordes retracent la tuile.',
      done: 'La tuile du jeu géant est réparée, et la bordure aussi.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
/** The game tile's side from a corner to another, by its ends (« RB » → the side facing J). */
export const facing = (a, b) => FACING[`${a}${b}`];
/** The colour of a string by its pin (« corde rouge »). */
export const stringColour = (v) => COL[v];
/** KaTeX helpers the places share with the story. */
export const texOf = { t, c, seg, deg };
