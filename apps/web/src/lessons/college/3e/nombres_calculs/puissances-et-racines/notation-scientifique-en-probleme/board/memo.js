/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings and the exit ticket have their own.
 * Each opening CARRIES its figure (`figure`: the ruler of the powers of ten of the world « Le Grand Zoom », a bank sheet's
 * plane figure drawn by StatementFigure) — `MemoFigures.jsx` has no drawing of its own for a ruler of powers.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, SCRIPT, SITUATION, ruler } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { foret: F } = BOARD;
/** The board's opening (`script.js › SITUATION`): the Moon at 3,84 × 10⁵ km — the exponent, the zeros, the digits. */
const S = SITUATION;
const S_V = Math.round(S.m * 10 ** S.e);
const S_ZEROS = String(S_V).match(/0*$/)[0].length;
const S_DIGITS = String(S_V).length;

/** The two openings the board does not play: the steps of a marathon, the photos of a key. */
export const OPENING_NUMBERS = {
  marathon: { race: { m: 4.2, e: 4 }, step: { m: 7, e: -1 }, lo: 2, hi: 6 },
  photos: { key: { m: 6.4, e: 10 }, photo: { m: 4, e: 6 }, lo: 2, hi: 6 },
};
const { marathon: MA, photos: PH } = OPENING_NUMBERS;

/** The opening situations a teacher may choose from, each with its figure. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word and number for number
    id: 'lune',
    kind: 'lune',
    board: true,
    figure: OPEN_STEP.figure,
    title: OPEN_STEP.title,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: `C’est l’ouverture de la leçon au tableau, la situation du monde de l’élève : $3{,}84 \\times 10^{${S.e}} = 384\\,000$, la virgule saute ${S.e} rangs vers la droite. L’exposant compte les rangs, pas les zéros.`,
    expect: `Beaucoup comptent les ${S_ZEROS} zéros et choisissent l’exposant $${S_ZEROS}$ ; d’autres comptent les ${S_DIGITS} chiffres et choisissent $${S_DIGITS}$.`,
  },
  {
    id: 'foret',
    kind: 'foret',
    board: false,
    figure: ruler(F, 'Les puissances de 10, de mille à cent millions'),
    title: 'Les arbres d’une région',
    story: 'Une région compte $4\\,700\\,000$ arbres. On veut écrire ce nombre avec une puissance de 10.',
    ask: 'Quelles écritures donnent ce nombre ? Laquelle a un seul chiffre avant la virgule ?',
    why: 'C’est la première question de la leçon au tableau : $4{,}7 \\times 10^{6}$ et $47 \\times 10^{5}$ valent ce nombre, une seule écriture a un chiffre de 1 à 9 devant la virgule. La question devient celle de la leçon : l’exposant compte les rangs, pas les zéros.',
    expect: 'Beaucoup comptent les cinq zéros et écrivent $4{,}7 \\times 10^{5}$, qui vaut $470\\,000$.',
  },
  {
    id: 'marathon',
    kind: 'marathon',
    board: false,
    figure: ruler(MA, 'Les puissances de 10, de cent à un million'),
    title: 'Les pas d’un marathon',
    story: 'Un marathon mesure environ $4{,}2 \\times 10^{4}$ m. Un pas d’adulte mesure environ $7 \\times 10^{-1}$ m.',
    ask: 'Environ combien de pas faut-il pour courir un marathon ?',
    why: '$\\dfrac{4{,}2 \\times 10^{4}}{7 \\times 10^{-1}} = 0{,}6 \\times 10^{5} = 6 \\times 10^{4}$ : environ $60\\,000$ pas. Diviser par $10^{-1}$, c’est multiplier par 10.',
    expect:
      'Certains trouvent $6 \\times 10^{3}$ en oubliant que diviser par $10^{-1}$ ajoute un facteur 10 ; d’autres soustraient les deux longueurs.',
  },
  {
    id: 'photos',
    kind: 'photos',
    board: false,
    figure: ruler(PH, 'Les puissances de 10, de cent à un million'),
    title: 'Les photos d’une clé',
    story: 'Une clé contient $6{,}4 \\times 10^{10}$ octets. Une photo occupe $4 \\times 10^{6}$ octets.',
    ask: 'Combien de photos peut-on ranger sur la clé ?',
    why: '$6{,}4 \\div 4 = 1{,}6$ et $\\dfrac{10^{10}}{10^{6}} = 10^{4}$ : $1{,}6 \\times 10^{4}$, soit $16\\,000$ photos.',
    expect:
      'Certains divisent les exposants et trouvent $10^{10 \\div 6}$ : demandez-leur de déplier $\\dfrac{10^{10}}{10^{6}}$.',
  },
];

export const MEMO = frAll({
  title: 'Très grand, très petit : la notation scientifique',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève écrit un nombre en notation scientifique, calcule un produit ou un quotient de tels nombres et donne l’ordre de grandeur du résultat d’un problème.',
    idea: 'Un seul chiffre non nul avant la virgule, et une puissance de 10 qui compte les rangs : l’exposant dit la taille du nombre. Pour calculer, les nombres d’un côté, les puissances de l’autre, puis on remet en forme.',
    trap: 'Compter les zéros au lieu des rangs, s’arrêter à $15 \\times 10^{0}$, ajouter les nombres devant, soustraire deux quantités pour dire « combien de fois ».',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      'Pourquoi $4\\,700\\,000$ ne s’écrit-il pas $4{,}7 \\times 10^{5}$ ?',
      'Que faire de $15 \\times 10^{0}$ pour obtenir une notation scientifique ?',
      'Environ combien de gouttes d’eau dans une baignoire, et comment le savoir sans les compter ?',
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Écrit un nombre en notation scientifique à partir de son écriture décimale ou d’un résultat de calcul.',
      see: '$4\\,700\\,000 = 4{,}7 \\times 10^{6}$ et $0{,}000\\,007 = 7 \\times 10^{-6}$.',
      check: { n: F.n, sci: FACTS.foret },
    },
    {
      can: 'Calcule un produit ou un quotient en traitant les nombres puis les puissances de 10, et remet le résultat en notation scientifique.',
      see: '$(2{,}5 \\times 10^{5}) \\times (6 \\times 10^{-5}) = 15 \\times 10^{0} = 1{,}5 \\times 10^{1}$.',
      check: { x: BOARD.pile.count, y: BOARD.pile.thick, raw: FACTS.pile.raw, sci: FACTS.pile.sci },
    },
    {
      can: 'Divise pour dire « combien de fois », et donne l’ordre de grandeur du résultat.',
      see: 'Une baignoire de $1{,}4 \\times 10^{5}$ mL, des gouttes de $5 \\times 10^{-2}$ mL : environ $10^{6}$ gouttes.',
      check: { x: BOARD.gouttes.bath, y: BOARD.gouttes.drop, order: FACTS.gouttes.order },
    },
  ],
  stands:
    'La notation scientifique et les puissances de 10, vues en 4e, et les puissances d’exposant négatif de la leçon précédente. Nouveau : s’en servir pour calculer et résoudre des problèmes, en donnant un ordre de grandeur.',
  // ── several opening situations, each drawn ──
  openings: OPENINGS,
  // ── the hour, as the class session runs it: launch → explore → summarize ──
  phases: [
    {
      moment: 'start',
      name: 'Test de début',
      min: 7,
      aim: 'Où en est la classe avant la leçon ?',
      teacher: 'Vous donnez la souris à l’élève dont c’est le tour, sans corriger encore.',
      class: 'Chacun répond sous son nom ; les équipes cumulent leurs points.',
      watch:
        'Multiplier par une puissance de 10 : si la moitié de la classe déplace la virgule du mauvais côté, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Un exposant négatif : $10^{-3} = 0{,}001$, un nombre positif.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe choisit les écritures et les résultats, le tableau place chaque quantité sur la règle des puissances de 10, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez la règle des puissances répondre.',
      class:
        'Les élèves comparent des écritures d’un même nombre, calculent les nombres puis les puissances, divisent pour comparer ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui compte les zéros : demandez-lui de combien de chiffres la virgule a sauté.',
    },
    {
      moment: 'end',
      name: 'Test de fin',
      min: 8,
      aim: 'Qu’a changé la séance ?',
      teacher: 'Vous comparez « au début » et « maintenant », et nommez ceux qui ont progressé.',
      class: 'Les élèves répondent aux questions de la nouvelle leçon.',
      watch: 'Le savoir-faire resté fragile devient le travail du lendemain.',
    },
  ],
  // ── what students will likely say or do, and the question for each ──
  anticipated: [
    {
      kind: 'right',
      says: '« $4\\,700\\,000 = 4{,}7 \\times 10^{6}$ : la virgule a sauté six chiffres ».',
      assess: 'Que vaut $47 \\times 10^{5}$ ? Pourquoi ne pas la garder ?',
      advance: 'Et pour $0{,}047$ ?',
    },
    {
      kind: 'right',
      says: '« Je calcule les nombres, puis les puissances ».',
      assess: 'Que fais-tu si le nombre devant passe sous 1 ?',
      advance: 'Et pour $\\dfrac{2 \\times 10^{3}}{8 \\times 10^{-1}}$ ?',
    },
    {
      kind: 'miss',
      says: '« $4\\,700\\,000 = 4{,}7 \\times 10^{5}$ : il y a cinq zéros ».',
      assess: 'Combien vaut $4{,}7 \\times 10^{5}$ ?',
      advance: 'Compte les chiffres que la virgule saute, pas les zéros.',
    },
    {
      kind: 'miss',
      says: '« La pile mesure $8{,}5 \\times 10^{0}$ m ».',
      assess: 'Les feuilles et leur épaisseur : on les ajoute ou on les multiplie ?',
      advance: 'Écris les nombres sur une ligne, les puissances sur une autre.',
    },
    {
      kind: 'miss',
      says: '« $15 \\times 10^{0}$, c’est fini ».',
      assess: 'Combien de chiffres avant la virgule ?',
      advance: 'Écris $15 = 1{,}5 \\times 10$, puis regroupe les puissances.',
    },
    {
      kind: 'miss',
      says: '« Pour comparer les deux masses, je les soustrais ».',
      assess: '« Combien de fois plus lourde » : quelle opération répond ?',
      advance: 'Divise, puis lis l’exposant du résultat.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    'Puis les arbres : plusieurs écritures du même nombre, une seule avec un chiffre de 1 à 9 devant la virgule.',
    'Puis le globule rouge : les zéros comptés font une erreur de dix.',
    'Puis la pile de feuilles : les nombres, les puissances, puis $15 = 1{,}5 \\times 10^{1}$.',
    'Puis l’eau de la ville : un quotient, $3 \\times 10^{4}$ litres par habitant.',
    'Enfin les gouttes et les masses : on divise, et l’exposant donne la taille du résultat.',
  ],
  connect:
    'Les trois clés lisent la même chose : l’exposant de 10 donne la taille d’un nombre. On l’écrit en comptant les rangs, on le calcule comme à la leçon précédente ($10^{5} \\times 10^{-5} = 10^{0}$), et on le lit pour comparer deux quantités sans compter les zéros.',
  // ── what is written, the short check, support and extension ──
  written: [
    'Un nombre est écrit en notation scientifique quand il s’écrit $a \\times 10^{n}$, avec un seul chiffre non nul avant la virgule de $a$ : $4\\,700\\,000 = 4{,}7 \\times 10^{6}$ et $0{,}000\\,007 = 7 \\times 10^{-6}$.',
    'Pour un produit ou un quotient, on calcule les nombres ensemble et les puissances de 10 ensemble, puis on remet en notation scientifique : $(2{,}5 \\times 10^{5}) \\times (6 \\times 10^{-5}) = 15 \\times 10^{0} = 1{,}5 \\times 10^{1}$.',
    'Pour dire « combien de fois », on divise ; l’ordre de grandeur est la puissance de 10 la plus proche du résultat : $\\dfrac{1{,}4 \\times 10^{5}}{5 \\times 10^{-2}} = 2{,}8 \\times 10^{6}$, environ $10^{6}$.',
  ],
  exit: [
    {
      q: 'Écris $0{,}000\\,52$ en notation scientifique.',
      a: '$0{,}000\\,52 = 5{,}2 \\times 10^{-4}$.',
      check: { n: 0.00052, sci: { m: 5.2, e: -4 } },
    },
    {
      q: 'Calcule $(5 \\times 10^{7}) \\times (6 \\times 10^{-3})$ et donne le résultat en notation scientifique.',
      a: '$5 \\times 6 = 30$ et $10^{7} \\times 10^{-3} = 10^{4}$ : $30 \\times 10^{4} = 3 \\times 10^{5}$.',
      check: { x: { m: 5, e: 7 }, y: { m: 6, e: -3 }, raw: { m: 30, e: 4 }, sci: { m: 3, e: 5 } },
    },
    {
      q: 'Un disque contient $8{,}1 \\times 10^{8}$ octets ; un fichier occupe $2{,}7 \\times 10^{5}$ octets. Environ combien de fichiers tiennent sur le disque ?',
      a: '$\\dfrac{8{,}1 \\times 10^{8}}{2{,}7 \\times 10^{5}} = 3 \\times 10^{3}$ : environ $10^{3}$, un millier de fichiers.',
      check: { x: { m: 8.1, e: 8 }, y: { m: 2.7, e: 5 }, sci: { m: 3, e: 3 }, order: 3 },
    },
  ],
  support: [
    'Écrire le nombre, puis marquer d’une flèche chaque saut de la virgule jusqu’après le premier chiffre non nul.',
    'Pour un calcul, deux lignes : une pour les nombres, une pour les puissances de 10.',
    'Placer chaque résultat sur la règle des puissances de 10 avant de conclure.',
  ],
  extend: [
    'Environ combien de secondes dure une année ? Donne un ordre de grandeur.',
    'Dans un produit de deux nombres en notation scientifique, de combien de rangs au plus faut-il déplacer la virgule pour remettre le résultat en forme ? Pourquoi ?',
    'Lequel est le plus grand : $9 \\times 10^{-4}$ ou $1 \\times 10^{-3}$ ?',
  ],
  extendCheck: { secondsOrder: 7, maxShift: 1, bigger: { m: 1, e: -3 } },
  next: 'La séance suivante : « Utiliser la racine carrée pour calculer une longueur » — la valeur exacte, puis la valeur approchée.',
});
