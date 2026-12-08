/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings and the exit ticket have their own.
 * Each opening CARRIES its figure (`figure`: the ruler of floors of the world « Le Grand Zoom », a bank sheet's plane
 * figure drawn by StatementFigure) — `MemoFigures.jsx` has no drawing of its own for a winch.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, SCRIPT, SITUATION, ruler } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { treuil: T } = BOARD;
const S = SITUATION;
/** Where Zéro's cabin stops: the exponent and the floor, computed. */
const S_E = S.up - S.down;
const S_DOWN = ['', 'une', 'deux', 'trois', 'quatre'][-S_E];

/** The two openings the board does not play: a dye diluted five times, a sheet folded four times. */
export const OPENING_RULERS = {
  dilution: { a: 10, lo: -3, hi: 0 },
  pliage: { a: 2, lo: -4, hi: 0 },
};
const { dilution: DI, pliage: PL } = OPENING_RULERS;

/** The opening situations a teacher may choose from, each with its figure. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word and number for number
    id: 'jetpack',
    kind: 'jetpack',
    board: true,
    figure: ruler(S, 'decimal', `La règle des étages du treuil de ${S.a}`),
    title: OPEN_STEP.title,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: `C’est l’ouverture de la leçon au tableau, la situation du monde de l’élève : ${S.up} roues qui montent et ${S.up} qui descendent se compensent, il reste ${S_DOWN} descentes, $\\dfrac{1}{${S.a ** -S_E}} = 0{,}${'0'.repeat(-S_E - 1)}1$. La cabine passe sous l’étage 1 sans jamais atteindre 0.`,
    expect: `Beaucoup répondent 0 (« les descentes gagnent ») ou $-${S.a ** -S_E}$ ; certains comptent ${S.down - S.up} roues sans dire de quel côté de 1 elles mènent.`,
  },
  {
    id: 'treuil',
    kind: 'treuil',
    board: false,
    figure: ruler(T, 'decimal', `La règle des étages du treuil de ${T.a}`),
    title: 'Le treuil du tableau',
    story:
      'Un treuil a une roue « $\\times 10$ », qui fait monter la cabine d’un étage, et cinq roues « $\\div 10$ », qui la font descendre d’un étage. La cabine part de l’étage 1.',
    ask: 'À quel étage la cabine s’arrête-t-elle ? Peut-elle passer sous 1 ? Jusqu’à 0 ?',
    why: 'C’est la première question de la leçon au tableau : une roue qui monte et une qui descend se compensent, il reste quatre descentes, $\\dfrac{1}{10\\,000} = 0{,}000\\,1$. La question devient celle de la leçon : comment écrire un étage sous 1 ?',
    expect:
      'Beaucoup répondent 0 (« tout est barré ») ou $-10\\,000$ ; certains comptent les roues sans dire de quel côté elles restent.',
  },
  {
    id: 'dilution',
    kind: 'dilution',
    board: false,
    figure: ruler(DI, 'decimal', 'La part du colorant à chaque dilution'),
    title: 'Un colorant dilué',
    story:
      'Une laborantine dilue un colorant : à chaque étape, elle garde un dixième du mélange et complète avec de l’eau. Elle le fait trois fois en tout.',
    ask: 'Quelle part du colorant de départ reste-t-il après trois étapes ? Comment l’écrire avec une puissance de 10 ?',
    why: 'Trois divisions par 10 en partant de 1 : $\\dfrac{1}{10^{3}} = 0{,}001$, que la leçon écrira $10^{-3}$.',
    expect:
      'Certains écrivent $-1\\,000$, d’autres $0{,}000\\,1$ en comptant mal les rangs : la règle des étages tranche.',
  },
  {
    id: 'pliage',
    kind: 'pliage',
    board: false,
    figure: ruler(PL, 'decimal', 'L’aire visible de la feuille à chaque pli, en mètres carrés'),
    title: 'Une feuille pliée',
    story:
      'On plie en deux une feuille d’aire 1 m², puis encore en deux, quatre fois en tout. Chaque pli divise par 2 l’aire de la partie visible.',
    ask: 'Quelle aire reste visible après quatre plis ? Comment l’écrire avec une puissance de 2 ?',
    why: '$\\dfrac{1}{2 \\times 2 \\times 2 \\times 2} = \\dfrac{1}{16} = 0{,}062\\,5$ m², soit $2^{-4}$ m² : un nombre positif, plus petit que 1.',
    expect: 'Certains proposent $-8$ (quatre fois moins deux) ; d’autres $\\dfrac{1}{8}$, en oubliant un pli.',
  },
];

export const MEMO = frAll({
  title: 'Les puissances d’exposant négatif',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève simplifie un quotient de facteurs égaux en comptant ceux qui restent, lit $a^{-n}$ comme l’inverse de $a^{n}$ et écrit un produit ou un quotient de puissances d’un même nombre avec une seule puissance.',
    idea: 'Un facteur du haut et le même facteur du bas se simplifient : ils valent 1. Quand les facteurs qui restent sont en bas, on l’écrit avec un exposant négatif : $a^{-n} = \\dfrac{1}{a^{n}}$, un nombre positif.',
    trap: 'Écrire 0 quand tout se simplifie, lire $2^{-3}$ comme $-8$ ou $-6$, multiplier les exposants d’un produit, ajouter ceux d’une puissance de puissance.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      'Une roue « $\\times 10$ » et cinq roues « $\\div 10$ » : où s’arrête la cabine, et pourquoi pas à 0 ?',
      'Pourquoi $2^{-3}$ est-il un nombre positif ?',
      'Comment écrire $3^{3} \\times 3^{-5}$ avec une seule puissance sans connaître de règle ?',
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Simplifie un quotient de produits d’un même facteur en comptant les facteurs qui restent, en haut ou en bas.',
      see: 'Pour $\\dfrac{10}{10 \\times 10 \\times 10 \\times 10 \\times 10}$, il écrit $\\dfrac{1}{10 \\times 10 \\times 10 \\times 10} = 0{,}000\\,1$, et non 0.',
      check: { a: T.a, up: T.up, down: T.down, e: FACTS.treuil.e },
    },
    {
      can: 'Lit $a^{-n}$ comme l’inverse de $a^{n}$ et sait que c’est un nombre positif.',
      see: '$2^{-3} = \\dfrac{1}{8} = 0{,}125$ et $10^{-5} = 0{,}000\\,01$.',
      check: { a: BOARD.descente.a, e: FACTS.descente.e, value: FACTS.descente.value },
    },
    {
      can: 'Écrit un produit ou un quotient de puissances d’un même nombre avec une seule puissance, en dépliant les facteurs.',
      see: '$3^{3} \\times 3^{-5} = 3^{-2}$ : trois facteurs en haut, cinq en bas, il en reste deux en bas.',
      check: { a: BOARD.deplie.a, m: BOARD.deplie.m, n: BOARD.deplie.n, e: FACTS.deplie.e },
    },
    {
      can: 'Compte les exposants d’un produit, d’un quotient ou d’une puissance de puissance (au-delà du programme de 3e).',
      see: '$10^{9} \\times 10^{-6} = 10^{3}$ et $(3^{2})^{5} = 3^{10}$.',
      check: {
        prod: [BOARD.compteur.m, BOARD.compteur.n, FACTS.compteur.e],
        pow: [BOARD.paquets.m, BOARD.paquets.k, FACTS.paquets.e],
      },
    },
  ],
  stands:
    'Les puissances d’exposant positif et les puissances de 10 d’exposant positif ou négatif, vues en 4e, et la simplification d’une fraction. Nouveau : l’exposant négatif d’un nombre quelconque, $a^{-n}$ inverse de $a^{n}$, pour simplifier des quotients.',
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
        'Les puissances de 10 d’exposant négatif : si la moitié de la classe se trompe de rang, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Un exposant positif compte des facteurs égaux : $10^{3} = 10 \\times 10 \\times 10$.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe prévoit l’étage de chaque treuil, le tableau montre où la cabine s’arrête, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez les roues répondre.',
      class:
        'Les élèves comptent les roues qui se compensent, disent de quel côté de 1 la cabine s’arrête, puis écrivent la puissance ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui annonce un exposant sans dire où restent les facteurs : demandez-lui la fraction dépliée.',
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
      says: '« Il reste quatre roues en bas, donc $\\dfrac{1}{10\\,000}$ ».',
      assess: 'Pourquoi une roue qui monte et une roue qui descend ne changent-elles rien ?',
      advance: 'Et avec cinq roues qui montent et une qui descend ?',
    },
    {
      kind: 'right',
      says: '« $2^{-3}$, c’est $\\dfrac{1}{8}$ : trois divisions par 2 ».',
      assess: 'Ce nombre est-il plus grand ou plus petit que 1 ?',
      advance: 'Que vaut alors $2^{-3} \\times 2^{3}$ ?',
    },
    {
      kind: 'miss',
      says: '« Tout est barré en haut, il reste 0 ».',
      assess: 'Que vaut $\\dfrac{10}{10}$ ?',
      advance: 'Réécris la fraction après chaque simplification.',
    },
    {
      kind: 'miss',
      says: '« $2^{-3} = -8$ ».',
      assess: 'En divisant 1 par 2, passe-t-on un jour sous 0 ?',
      advance: 'Écris $2^{-3}$ comme une fraction de numérateur 1.',
    },
    {
      kind: 'miss',
      says: '« $3^{3} \\times 3^{-5} = 3^{-15}$ : je multiplie les exposants ».',
      assess: 'Combien de facteurs 3 écris-tu en haut, combien en bas ?',
      advance: 'Déplie les deux puissances, puis simplifie.',
    },
    {
      kind: 'miss',
      says: '« $(3^{2})^{5} = 3^{7}$ ».',
      assess: 'Combien de paquets, et combien de roues dans chacun ?',
      advance: 'Écris les cinq paquets côte à côte, puis compte les facteurs.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    'Puis le treuil de 10 : une roue monte, cinq descendent, la cabine s’arrête à 0,000 1 et non à 0.',
    'Puis autant de roues dans chaque sens : la cabine revient à 1.',
    'Puis les étages sous 1 : $2^{-3} = 0{,}125$ et $10^{-5} = 0{,}000\\,01$, des nombres positifs.',
    'Puis $3^{3} \\times 3^{-5}$ déplié : il reste deux facteurs en bas, $3^{-2}$.',
    'Enfin trop de roues pour les dessiner : on compte les exposants.',
  ],
  connect:
    'Les quatre clés disent la même chose : on compte des facteurs égaux. La simplification les compte de chaque côté, l’exposant négatif dit qu’ils restent en bas, la définition dépliée suffit toujours, et les règles ne font que compter plus vite : $10^{9} \\times 10^{-6}$, c’est neuf montées et six descentes.',
  // ── what is written, the short check, support and extension ──
  written: [
    'Dans un quotient de produits d’un même facteur, un facteur du haut et le même du bas se simplifient : $\\dfrac{10}{10 \\times 10 \\times 10 \\times 10 \\times 10} = \\dfrac{1}{10 \\times 10 \\times 10 \\times 10} = 0{,}000\\,1$.',
    'Pour $a$ non nul et un entier positif $n$, $a^{-n}$ est l’inverse de $a^{n}$ : $a^{-n} = \\dfrac{1}{a^{n}}$. Ainsi $2^{-3} = \\dfrac{1}{8} = 0{,}125$, un nombre positif.',
    'Pour écrire un produit ou un quotient de puissances d’un même nombre avec une seule puissance, on déplie les facteurs, on simplifie et on compte : $3^{3} \\times 3^{-5} = 3^{-2}$.',
    'Au-delà du programme : $a^{m} \\times a^{n} = a^{m + n}$, $\\dfrac{a^{m}}{a^{n}} = a^{m - n}$ et $(a^{m})^{n} = a^{m \\times n}$. Ainsi $10^{9} \\times 10^{-6} = 10^{3}$.',
  ],
  exit: [
    {
      q: 'Simplifie $\\dfrac{6 \\times 6 \\times 6}{6 \\times 6 \\times 6 \\times 6 \\times 6}$.',
      a: 'Trois facteurs se simplifient, il en reste deux en bas : $\\dfrac{1}{6 \\times 6} = \\dfrac{1}{36}$.',
      check: { a: 6, up: 3, down: 5, den: 36 },
    },
    {
      q: 'Écris $8^{-2}$ sous la forme d’une fraction, puis donne son écriture décimale.',
      a: '$8^{-2} = \\dfrac{1}{8^{2}} = \\dfrac{1}{64} = 0{,}015\\,625$.',
      check: { a: 8, e: -2, den: 64, value: 0.015625 },
    },
    {
      q: 'Écris $\\dfrac{7^{3}}{7^{8}}$ sous la forme d’une seule puissance de 7.',
      a: 'Trois facteurs en haut, huit en bas : il en reste cinq en bas, $7^{-5}$.',
      check: { a: 7, m: 3, n: 8, e: -5 },
    },
  ],
  support: [
    'Écrire chaque puissance en facteurs, puis barrer les facteurs deux à deux, un en haut et un en bas, en couleur.',
    'Sur la règle des étages, partir de 1 et faire un pas par facteur : vers la droite pour « $\\times$ », vers la gauche pour « $\\div$ ».',
    'Pour un exposant négatif, écrire d’abord la fraction $\\dfrac{1}{a^{n}}$, puis calculer le dénominateur.',
  ],
  extend: [
    'Que vaut $1^{-7}$ ? Pourquoi ?',
    'Lequel est le plus grand : $2^{-3}$ ou $3^{-2}$ ?',
    'Combien de zéros écrit-on après la virgule, avant le chiffre 1, dans l’écriture décimale de $10^{-6}$ ?',
  ],
  extendCheck: { oneMinus7: 1, bigger: [2, -3], zerosOf10Minus6: 5 },
  next: 'La séance suivante : « Très grand, très petit : la notation scientifique » — un nombre entre 1 et 10 et une puissance de 10.',
});
