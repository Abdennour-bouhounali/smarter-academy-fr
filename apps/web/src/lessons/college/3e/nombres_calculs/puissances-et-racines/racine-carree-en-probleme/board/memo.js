/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings and the exit ticket have their own.
 * Each opening CARRIES its figure (`figure`: a square or a rectangle, a bank sheet's plane figure drawn by
 * StatementFigure) — `MemoFigures.jsx` has no drawing of its own for these situations.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, SCRIPT, SITUATION, between, decTex, squareFig } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { jardin: J, rampe: R, plan: P } = BOARD;
/** The board's opening (`script.js › SITUATION`): Zéro's vegetable garden of 30 m² — its side between two whole numbers. */
const S = SITUATION;
const [S_LO, S_HI] = between(S.area);
const S_UP = Math.ceil(Math.sqrt(S.area) * 10) / 10; // the tenth just above the side
const S_DOWN = Math.round((S_UP - 0.1) * 10) / 10;
const sqTex = (v) => decTex(Math.round(v * v * 100) / 100);

/** The two openings the board does not play: the diagonal of a field, a square tarpaulin. */
export const OPENING_NUMBERS = {
  terrain: { width: 11, height: 4 },
  bache: { area: 8 },
};
const { terrain: T, bache: B } = OPENING_NUMBERS;

/** A rectangle and its diagonal AC (`diag`: its label). */
const rectangleFig = ({ width, height }, diag, aria) => ({
  points: { A: [0, 0], B: [5, 0], C: [5, (5 * height) / width], D: [0, (5 * height) / width] },
  polygons: [{ points: ['A', 'B', 'C', 'D'], tone: 'sky' }],
  segments: [
    { from: 'A', to: 'B', label: `${width} m` },
    { from: 'B', to: 'C', label: `${height} m` },
    ['C', 'D'],
    ['D', 'A'],
    { from: 'A', to: 'C', label: diag, tone: 'indigo' },
  ],
  rightAngles: [['A', 'B', 'C']],
  labels: { A: 'sw', B: 'se', C: 'ne', D: 'nw' },
  ariaLabel: aria,
});

/** The opening situations a teacher may choose from, each with its figure. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word and number for number
    id: 'potager',
    kind: 'potager',
    board: true,
    figure: OPEN_STEP.figure,
    title: OPEN_STEP.title,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: `C’est l’ouverture de la leçon au tableau, la situation du monde de l’élève : $${S_LO}^{2} = ${S_LO ** 2}$ et $${S_HI}^{2} = ${S_HI ** 2}$, donc le côté est entre ${S_LO} m et ${S_HI} m ; $${decTex(S_DOWN)}^{2} = ${sqTex(S_DOWN)}$ et $${decTex(S_UP)}^{2} = ${sqTex(S_UP)}$ : un peu moins de $${decTex(S_UP)}$ m.`,
    expect: `Beaucoup divisent l’aire par 2 et proposent $${S.area / 2}$ m ; d’autres cherchent un entier qui n’existe pas.`,
  },
  {
    id: 'jardin',
    kind: 'jardin',
    board: false,
    figure: squareFig('?', `Un carré d’aire ${J.area} m², son côté inconnu`),
    title: 'Un jardin carré',
    story: `Un jardin carré a une aire de $${J.area}$ m². On veut clôturer un de ses côtés.`,
    ask: 'Combien mesure son côté ? Entre quels entiers ? Au dixième ?',
    why: 'C’est la première question de la leçon au tableau : $8^{2} = 64$ et $9^{2} = 81$, donc le côté est entre 8 m et 9 m ; $8{,}2^{2} = 67{,}24$ le donne au dixième. Aucun nombre à virgule n’a pour carré 67 : le côté s’écrit $\\sqrt{67}$ m.',
    expect: 'Beaucoup divisent l’aire par 2 et proposent $33{,}5$ m ; d’autres cherchent un entier qui n’existe pas.',
  },
  {
    id: 'terrain',
    kind: 'terrain',
    board: false,
    figure: rectangleFig(T, '?', `Un rectangle de ${T.width} m sur ${T.height} m et sa diagonale`),
    title: 'La diagonale d’un terrain',
    story: `Un terrain rectangulaire mesure $${T.width}$ m sur $${T.height}$ m. On tend une corde d’un coin au coin opposé.`,
    ask: 'Quelle longueur de corde faut-il ?',
    why: '$d^{2} = 11^{2} + 4^{2} = 137$, donc $d = \\sqrt{137}$ m : entre 11 m et 12 m, environ $11{,}7$ m au dixième.',
    expect:
      'Certains ajoutent les côtés et trouvent 15 m ; demandez-leur si la corde est plus courte que le chemin par le bord.',
  },
  {
    id: 'bache',
    kind: 'bache',
    board: false,
    figure: squareFig('?', `Une bâche carrée d’aire ${B.area} m²`),
    title: 'Une bâche carrée',
    story: `Une bâche carrée couvre $${B.area}$ m². On veut acheter une barre aussi longue qu’un de ses côtés.`,
    ask: 'Quelle longueur de barre ? Et si le magasin coupe au centimètre ?',
    why: '$2^{2} = 4$ et $3^{2} = 9$ : le côté, $\\sqrt{8}$ m, est entre 2 m et 3 m ; au centimètre, $2{,}83$ m.',
    expect: 'Certains répondent 4 m, la moitié de l’aire ; d’autres $2{,}8$ m quand on demande le centimètre.',
  },
];

export const MEMO = frAll({
  title: 'Utiliser la racine carrée pour calculer une longueur',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève calcule une longueur avec une racine carrée — le côté d’un carré, l’hypoténuse ou un côté d’un triangle rectangle — et la donne sous la forme que la question demande.',
    idea: 'Le côté d’un carré d’aire $a$ mesure $\\sqrt{a}$ ; Pythagore donne le carré d’une longueur, la racine carrée donne la longueur. La valeur exacte garde le symbole, la valeur approchée suit la précision demandée.',
    trap: 'Diviser l’aire par 2, ajouter les côtés au lieu de leurs carrés, ajouter quand il faut retrancher, couper au lieu d’arrondir, arrondir quand on demande la valeur exacte.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      'Pourquoi le côté d’un carré de $67$ m² est-il entre 8 m et 9 m ?',
      'Une rampe de 10 m au sol et 3 m de haut : pourquoi pas 13 m ?',
      'Quand écrit-on $\\sqrt{43}$ m, quand écrit-on $6{,}56$ m ?',
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Encadre la racine carrée d’un nombre entre deux entiers, puis en donne un arrondi.',
      see: '$8^{2} = 64 < 67 < 81 = 9^{2}$, donc $8 < \\sqrt{67} < 9$ et $\\sqrt{67} \\approx 8{,}2$.',
      check: { area: J.area, between: FACTS.jardin.between, tenth: FACTS.jardin.tenth },
    },
    {
      can: 'Écrit l’égalité de Pythagore, calcule le carré de la longueur cherchée, puis sa racine carrée.',
      see: '$x^{2} = 10^{2} + 3^{2} = 109$, donc $x = \\sqrt{109}$ m.',
      check: { a: R.ground, b: R.high, square: FACTS.rampe.square },
    },
    {
      can: 'Donne la valeur exacte avec le symbole $\\sqrt{\\ }$, ou la valeur approchée à la précision demandée.',
      see: 'Le côté d’un carré de $43$ m² : $\\sqrt{43}$ m exactement, $6{,}56$ m au centième.',
      check: { area: P.area, hundredth: 6.56 },
    },
  ],
  stands:
    'La racine carrée d’un nombre positif et le théorème de Pythagore, vus en 4e. Nouveau : s’en servir pour calculer une longueur dans un problème, en choisissant entre valeur exacte et valeur approchée.',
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
        'L’égalité de Pythagore : si la moitié de la classe ajoute les côtés, prolongez les règles revues avec un triangle 3, 4, 5.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Les carrés parfaits de 1 à 144 : ils servent à chaque encadrement.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe choisit un encadrement, une longueur, une écriture ; le tableau l’écrit sur la figure, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, faites calculer les carrés qui la prouvent.',
      class:
        'Les élèves comparent des carrés, écrivent l’égalité de Pythagore, choisissent l’écriture que la question demande ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui ajoute les côtés : demandez-lui le carré de son résultat.',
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
      says: '« Le côté est entre 8 et 9, parce que $8^{2} = 64$ et $9^{2} = 81$ ».',
      assess: 'Plus près de 8 ou de 9 ? Comment le savoir ?',
      advance: 'Et le côté d’un carré de $150$ m² ?',
    },
    {
      kind: 'right',
      says: '« $x^{2} = 109$, donc $x = \\sqrt{109}$ ».',
      assess: 'Pourquoi pas $-\\sqrt{109}$ ?',
      advance: 'Entre quels entiers se trouve $\\sqrt{109}$ ?',
    },
    {
      kind: 'miss',
      says: '« Le côté mesure $33{,}5$ m : la moitié de 67 ».',
      assess: 'Quelle est l’aire d’un carré de $33{,}5$ m de côté ?',
      advance: 'Cherche le nombre dont le carré est 67.',
    },
    {
      kind: 'miss',
      says: '« La rampe mesure $13$ m ».',
      assess: 'Que vaut $13^{2}$ ? Et $10^{2} + 3^{2}$ ?',
      advance: 'Écris d’abord l’égalité de Pythagore, avec les carrés.',
    },
    {
      kind: 'miss',
      says: '« Le cerf-volant vole à $\\sqrt{250}$ m ».',
      assess: 'Le cerf-volant peut-il voler plus haut que sa ficelle n’est longue ?',
      advance: 'Repère l’hypoténuse : c’est elle qui est seule de son côté.',
    },
    {
      kind: 'miss',
      says: '« Au dixième, $\\sqrt{88}$ fait $9{,}3$ m ».',
      assess: 'Que valent $9{,}3^{2}$ et $9{,}4^{2}$ ? Lequel est le plus près de 88 ?',
      advance: 'Regarde le chiffre des centièmes avant de couper.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    'Puis le jardin : les carrés de 8 et de 9 encadrent le côté.',
    'Puis le dixième : $8{,}2^{2} = 67{,}24$, et l’écriture $\\sqrt{67}$ pour le côté lui-même.',
    'Puis la rampe : le carré de sa longueur, $109$, puis $\\sqrt{109}$.',
    'Puis le cerf-volant : on retranche, $169 - 81 = 88$.',
    'Enfin le carnet de vol et le plan de l’architecte : la même racine s’écrit selon ce que demande la question.',
  ],
  connect:
    'Les trois clés se suivent dans tout problème de longueur : on obtient d’abord un carré (une aire, ou Pythagore), la racine carrée donne la longueur, et la question dit s’il faut la garder exacte ou l’arrondir.',
  // ── what is written, the short check, support and extension ──
  written: [
    'Le côté d’un carré d’aire $a$ mesure $\\sqrt{a}$. Pour $67$ m² : $8^{2} = 64 < 67 < 81 = 9^{2}$, donc $8 < \\sqrt{67} < 9$, et $\\sqrt{67} \\approx 8{,}2$ au dixième.',
    'Dans un triangle rectangle, Pythagore donne le carré de la longueur cherchée, la racine carrée donne la longueur : $x^{2} = 10^{2} + 3^{2} = 109$, donc $x = \\sqrt{109}$ m.',
    'La valeur exacte s’écrit avec le symbole $\\sqrt{\\ }$ : $\\sqrt{43}$ m. Une valeur approchée se donne à la précision demandée : $\\sqrt{43} \\approx 6{,}56$ m au centième.',
  ],
  exit: [
    {
      q: 'Encadre $\\sqrt{83}$ entre deux entiers, puis donne son arrondi au dixième.',
      a: '$9^{2} = 81 < 83 < 100 = 10^{2}$, donc $9 < \\sqrt{83} < 10$ ; $\\sqrt{83} \\approx 9{,}1$.',
      check: { area: 83, between: [9, 10], tenth: 9.1 },
    },
    {
      q: 'Un triangle est rectangle ; les côtés de l’angle droit mesurent 7 cm et 8 cm. Calcule son hypoténuse, puis son arrondi au dixième.',
      a: '$x^{2} = 7^{2} + 8^{2} = 113$, donc $x = \\sqrt{113}$ cm, environ $10{,}6$ cm.',
      check: { a: 7, b: 8, square: 113, tenth: 10.6 },
    },
    {
      q: 'Un carré a une aire de $59$ m². Donne la valeur exacte de son côté, puis sa valeur au centième.',
      a: '$\\sqrt{59}$ m exactement, environ $7{,}68$ m au centième.',
      check: { area: 59, hundredth: 7.68 },
    },
  ],
  support: [
    'Avoir sous les yeux la liste des carrés de 1 à 15.',
    'Pour Pythagore : repasser l’hypoténuse en couleur, puis écrire « $\\text{hypoténuse}^{2} = \\ldots$ ».',
    'Avant de répondre, relire la question : « exacte », « au dixième », « au centième » ?',
  ],
  extend: [
    'Entre quels entiers se trouve $\\sqrt{200}$ ? Sans calculatrice.',
    'Un carré a des côtés de 1 m. Que vaut sa diagonale, exactement ?',
    'Combien de nombres entiers de 1 à 100 ont une racine carrée entière ?',
  ],
  extendCheck: { between200: [14, 15], diagonalSquare: 2, wholeRoots: 10 },
  next: 'La séance suivante : « Vers le brevet — Puissances et racine carrée », la révision rapide du chapitre.',
});
