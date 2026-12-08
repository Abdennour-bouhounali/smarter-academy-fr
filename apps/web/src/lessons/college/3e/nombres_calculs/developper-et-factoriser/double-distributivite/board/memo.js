/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings, the criteria and the exit ticket have their own.
 * Each opening carries its `figure` (a tiled rectangle, `script.js › terraceFigure`): the memo's drawings
 * (`MemoFigures.jsx`) know no slab, and an opening without a figure would draw nothing of its own.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, SCRIPT, lin, prod, quad, terraceFigure, times, valueAt } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { terrace: T, minus: M, both: B, check: K } = BOARD;

/** The numbers of the memo's own examples: a factor a·x + b is [a, b]. */
export const MEMO_FACTS = {
  /** the second opening: a vegetable garden x + 7 by x + 1 */
  garden: [
    [1, 7],
    [1, 1],
  ],
  /** the third opening: 23 × 14 by heart, as (20 + 3)(10 + 4) */
  heart: { a: 20, b: 3, c: 10, d: 4 },
  /** the fourth opening: a classmate writes (x + 2)(x + 8) = x² + 16 */
  slip: {
    product: [
      [1, 2],
      [1, 8],
    ],
    claimed: [1, 0, 16],
  },
  /** the exit ticket */
  exit: {
    plain: [
      [1, 8],
      [1, 5],
    ],
    signs: [
      [1, -5],
      [1, 9],
    ],
    check: {
      product: [
        [1, 6],
        [1, -3],
      ],
      claimed: [1, 3, 18],
    },
  },
};
const { garden: G, heart: H, slip: S, exit: X } = MEMO_FACTS;
const G_OUT = times(...G);
const S_OUT = times(...S.product);
const X_PLAIN = times(...X.plain);
const X_SIGNS = times(...X.signs);
const X_CHECK = times(...X.check.product);
/** 23 × 14 drawn to scale: the sides cut into 20 + 3 and 10 + 4 (a quarter of a unit a centimetre). */
const HEART_FIGURE = terraceFigure(
  [
    [0, 0],
    [0, 0],
  ],
  `Un rectangle de ${H.a + H.b} sur ${H.c + H.d}, coupé en ${H.a} et ${H.b} d’un côté, ${H.c} et ${H.d} de l’autre`,
  {
    cols: [H.a, H.b].map((len) => ({ len: len / 4, x: false, neg: false })),
    rows: [H.c, H.d].map((len) => ({ len: len / 4, x: false, neg: false })),
  },
);

/** The opening situations a teacher may choose from, each drawn. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word — the yard's terrace, its x not chosen
    id: 'commander',
    kind: 'slabs',
    board: true,
    title: OPEN_STEP.title,
    figure: OPEN_STEP.figure,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle qui ouvre le monde de l’élève : la terrasse n’est pas encore couverte, la classe prévoit la commande avant de voir les dalles.',
    expect: `Beaucoup commandent $x^{2}$ et ${FACTS.opening.out[2]} dalles 1 seulement : il manque les ${FACTS.opening.out[1]} bandes des deux bords. La commande juste : $${quad(FACTS.opening.out)}$.`,
  },
  {
    id: 'terrasse',
    kind: 'slabs',
    board: false,
    title: 'Une terrasse de taille inconnue',
    figure: terraceFigure(T, `La terrasse couverte : ${lin(T[0])} sur ${lin(T[1])}`),
    story: `Une cliente veut une terrasse de $${lin(T[0])}$ mètres sur $${lin(T[1])}$ mètres, et choisira $x$ plus tard. Le carreleur doit commander les dalles maintenant.`,
    ask: 'Combien de grands carrés, de bandes et de dalles 1 faut-il commander, quel que soit $x$ ?',
    why: 'Le premier essai de la leçon au tableau : la terrasse couverte montre les quatre sortes de morceaux, et la commande est le développement.',
    expect: `Beaucoup commandent $x^{2}$ et ${FACTS.terrace.out[2]} dalles 1 seulement : il manque les ${FACTS.terrace.tiles.strip} bandes des deux bords.`,
  },
  {
    id: 'potager',
    kind: 'slabs',
    board: false,
    title: 'Un potager agrandi',
    figure: terraceFigure(G, `Le potager agrandi : ${lin(G[0])} sur ${lin(G[1])}`),
    story: `Un potager carré de côté $x$ mètres est agrandi de ${G[0][1]} mètres d’un côté et de ${G[1][1]} mètre de l’autre.`,
    ask: 'Quelle est l’aire du potager agrandi ? De combien a-t-elle augmenté ?',
    why: `$${prod(G)} = ${quad(G_OUT)}$ : l’aire a augmenté de $${quad([0, G_OUT[1], G_OUT[2]])}$, les bandes des deux bords et le coin.`,
    expect: `L’oubli attendu : seulement $${G[0][1]} \\times ${G[1][1]} = ${G[0][1] * G[1][1]}$ mètres carrés de plus, le coin sans les bords.`,
  },
  {
    id: 'calcul-mental',
    kind: 'slabs',
    board: false,
    title: 'Un produit de tête',
    figure: HEART_FIGURE,
    story: `On veut calculer $${H.a + H.b} \\times ${H.c + H.d}$ de tête, en écrivant $(${H.a} + ${H.b})(${H.c} + ${H.d})$.`,
    ask: 'Combien de produits faut-il additionner ? Lesquels ?',
    why: `$${H.a} \\times ${H.c} + ${H.a} \\times ${H.d} + ${H.b} \\times ${H.c} + ${H.b} \\times ${H.d} = ${H.a * H.c + H.a * H.d + H.b * H.c + H.b * H.d}$ : la double distributivité est déjà dans le calcul posé.`,
    expect: `Certains font $${H.a} \\times ${H.c} + ${H.b} \\times ${H.d} = ${H.a * H.c + H.b * H.d}$ : le rectangle montre les deux morceaux oubliés.`,
  },
  {
    id: 'erreur',
    kind: 'slabs',
    board: false,
    title: 'Une erreur à trouver',
    figure: terraceFigure(S.product, `La terrasse ${lin(S.product[0])} sur ${lin(S.product[1])}`),
    story: `Un élève a écrit $${prod(S.product)} = ${quad(S.claimed)}$.`,
    ask: 'Comment le convaincre, sans développer, que son écriture a une erreur ?',
    why: `Pour $x = 1$ : $${valueAt(S_OUT, 1)}$ d’un côté, $${valueAt(S.claimed, 1)}$ de l’autre. Le rectangle montre les bandes oubliées : $${quad(S_OUT)}$.`,
    expect: 'Beaucoup essaient $x = 0$ : les deux côtés sont égaux, et ils concluent trop vite que tout va bien.',
  },
];

export const MEMO = frAll({
  title: 'Développer un produit de deux sommes',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève développe et réduit un produit de deux sommes, explique pourquoi il donne quatre produits, gère les signes, et contrôle son résultat avec une valeur.',
    idea: 'Chaque terme de la première somme multiplie chaque terme de la seconde : $(a + b)(c + d) = ac + ad + bc + bd$. C’est la distributivité simple appliquée deux fois. Une valeur qui donne deux nombres différents suffit à montrer une erreur.',
    trap: 'Ne garder que deux produits ($x^{2}$ et le produit des nombres), oublier un signe moins, ou croire qu’une valeur qui marche prouve le développement.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Pourquoi la terrasse $${prod(T)}$ demande-t-elle des bandes ?`,
      `Quel est le signe du coin des dalles 1 de $${prod(B)}$ ? Pourquoi ?`,
      'Pourquoi la valeur $x = 0$ ne suffit-elle pas toujours à contrôler un développement ?',
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Développe un produit de deux sommes en écrivant les quatre produits, puis réduit.',
      see: `$${prod(T)} = x^{2} + 2x + 6x + 12 = ${quad(FACTS.terrace.out)}$.`,
      check: { product: T, out: FACTS.terrace.out },
    },
    {
      can: 'Justifie les quatre produits par deux distributivités simples.',
      see: `$${prod(BOARD.cut)} = x(${lin(BOARD.cut[1])}) + ${BOARD.cut[0][1]}(${lin(BOARD.cut[1])})$, puis chaque morceau.`,
      check: { product: BOARD.cut, out: FACTS.cut.out },
    },
    {
      can: 'Donne à chaque produit le signe de ses deux facteurs, puis réduit.',
      see: `$${prod(M)} = ${quad(FACTS.minus.out)}$ et $${prod(B)} = ${quad(FACTS.both.out)}$.`,
      check: { product: B, out: FACTS.both.out },
    },
    {
      can: 'Contrôle un développement en remplaçant $x$ par une valeur, et sait qu’une valeur qui marche ne prouve rien.',
      see: `Pour $${prod(K.product)} = ${quad(K.claimed)}$, il essaie $x = 1$ et trouve $${valueAt(FACTS.check.out, 1)}$ contre $${valueAt(K.claimed, 1)}$.`,
      check: { product: K.product, claimed: K.claimed, at: 1 },
    },
  ],
  stands:
    'La distributivité simple, $k(a + b) = ka + kb$, et la réduction, vues en 4e ; la structure d’une expression (somme ou produit) ; l’opposé d’une expression et le moins devant une parenthèse, vus à la leçon précédente. La double distributivité est nouvelle.',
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
      watch: 'La distributivité simple avec un signe moins : si elle hésite, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Le produit $x \\times x = x^{2}$, que certains écrivent $2x$.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe commande les dalles d’une terrasse, le tableau montre les morceaux, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez la terrasse répondre.',
      class:
        'Les élèves comptent les morceaux, annulent les bandes de signes contraires, essaient des valeurs ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui écrit seulement deux produits : demandez-lui de montrer les bandes sur la terrasse.',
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
      says: `« $${prod(T)}$ : un grand carré, ${FACTS.terrace.tiles.strip} bandes et ${FACTS.terrace.out[2]} dalles 1 ».`,
      assess: 'Comment es-tu sûr qu’il n’y a pas d’autre sorte de morceau ?',
      advance: 'Écris la même chose sans dessiner les dalles.',
    },
    {
      kind: 'right',
      says: '« Moins par moins : le coin des dalles 1 est à poser ».',
      assess: 'Et si un seul côté a un signe moins ?',
      advance: `Développe $${prod(M)}$ en disant le signe de chaque produit.`,
    },
    {
      kind: 'miss',
      says: `« $${prod(T)} = x^{2} + ${T[0][1] * T[1][1]}$ ».`,
      assess: 'Montre-moi les bandes sur la terrasse : où sont-elles dans ton écriture ?',
      advance: 'Combien de produits faut-il écrire avant de réduire ?',
    },
    {
      kind: 'miss',
      says: `« $${prod(B)} = x^{2} - 9x - 14$ ».`,
      assess: `Que vaut $(${B[0][1]}) \\times (${B[1][1]})$ ?`,
      advance: 'Contrôle avec $x = 0$ : que donnent les deux côtés ?',
    },
    {
      kind: 'miss',
      says: `« $${prod(M)} = ${quad([1, M[0][1] - M[1][1], M[0][1] * M[1][1]])}$ ».`,
      assess: 'Les bandes à retirer et les bandes à poser : que deviennent les paires ?',
      advance: 'Contrôle avec $x = 1$.',
    },
    {
      kind: 'miss',
      says: `« Pour $x = 0$ les deux côtés de $${prod(K.product)} = ${quad(K.claimed)}$ sont égaux, donc c’est juste ».`,
      assess: 'Essaie une autre valeur : que trouves-tu ?',
      advance: 'Combien de valeurs faudrait-il essayer pour être sûr ?',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis la terrasse $${prod(T)}$ : grands carrés, bandes et dalles 1 — quatre sortes de produits.`,
    `Puis $${prod(BOARD.long)}$ : deux grands carrés, et toujours chaque terme avec chaque terme.`,
    'Puis la terrasse coupée en deux : deux distributivités simples, la preuve.',
    'Puis les côtés avec un signe moins : les morceaux hachurés, moins par moins donne plus.',
    'Enfin le contrôle : une valeur qui diffère réfute, une valeur qui marche ne prouve rien.',
  ],
  connect:
    'La terrasse, la preuve et le contrôle disent la même égalité : l’aire du rectangle est la somme des aires de ses quatre morceaux, et deux écritures égales donnent le même nombre pour TOUTE valeur de $x$.',
  // ── what is written, the short check, support and extension ──
  written: [
    `Pour développer un produit de deux sommes, on multiplie chaque terme de la première par chaque terme de la seconde : $(a + b)(c + d) = ac + ad + bc + bd$. Par exemple, $${prod(T)} = ${quad(FACTS.terrace.out)}$.`,
    'On le prouve avec la distributivité simple appliquée deux fois : $(a + b)(c + d) = a(c + d) + b(c + d)$.',
    `Chaque produit prend le signe de ses deux facteurs : $${prod(B)} = ${quad(FACTS.both.out)}$.`,
    'Pour contrôler un développement, on remplace $x$ par une valeur : si les deux côtés diffèrent, il y a une erreur ; s’ils sont égaux, cela ne prouve rien.',
  ],
  exit: [
    {
      q: `Développe et réduis $${prod(X.plain)}$.`,
      a: `$${quad(X_PLAIN)}$.`,
      check: { product: X.plain, out: X_PLAIN },
    },
    {
      q: `Développe et réduis $${prod(X.signs)}$.`,
      a: `$x^{2} + 9x - 5x - 45 = ${quad(X_SIGNS)}$.`,
      check: { product: X.signs, out: X_SIGNS },
    },
    {
      q: `Un élève écrit $${prod(X.check.product)} = ${quad(X.check.claimed)}$. Montre avec une valeur qu’il a fait une erreur.`,
      a: `Pour $x = 0$ : $${valueAt(X_CHECK, 0)}$ d’un côté, $${valueAt(X.check.claimed, 0)}$ de l’autre. Le bon développement est $${quad(X_CHECK)}$.`,
      check: { product: X.check.product, claimed: X.check.claimed, at: 0 },
    },
  ],
  support: [
    'Dessiner le rectangle, ses deux côtés coupés en morceaux, et écrire un produit dans chaque case.',
    'Écrire les quatre produits avec leurs signes AVANT de réduire.',
    'Contrôler avec deux valeurs, 0 puis 1.',
  ],
  extend: [
    'Développe $(x + 1)(x + 2)(x + 3)$.',
    'Trouve deux nombres $p$ et $q$ tels que $(x + p)(x + q) = x^{2} + 10x + 21$.',
    'Pour quelle valeur de $x$ les expressions $(x + 4)(x + 1)$ et $x^{2} + 2$ sont-elles égales ?',
  ],
  extendCheck: { triple: [1, 6, 11, 6], pq: [3, 7], equalAt: -0.4 },
  next: 'La séance suivante : « Factoriser une différence de deux carrés » — le produit $(a + b)(a - b)$ et son retour.',
});
