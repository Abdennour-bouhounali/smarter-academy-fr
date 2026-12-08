/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings, the criteria and the exit ticket have their own.
 * Each opening carries its `figure` (the slabs of its expression, `script.js › slabFigure`): the memo's drawings
 * (`MemoFigures.jsx`) know no slab, and an opening without a figure would draw nothing of its own.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, OPENING, SCRIPT, groupsOf, lin, slabFigure } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { cancel: C } = BOARD;

/** The numbers of the memo's own examples: a·x + b is [a, b]. */
export const MEMO_FACTS = {
  /** the second opening: the mason lays 3x − 2, the apprentice the opposite */
  pair: [3, -2],
  /** the third opening: with numbers only, 10 − (4 + 3) and 10 − (4 − 3) */
  numbers: { table: 10, b: 4, c: 3 },
  /** the fourth opening: −2(x + 5) */
  lots: { k: -2, of: [1, 5] },
  /** the criteria's examples */
  criteria: { opposite: [7, -3], bracket: { table: [9, 2], back: [5, -6] }, factor: { k: -4, of: [3, -2] } },
  /** the exit ticket */
  exit: { opposite: [8, -5], bracket: { table: [11, 0], back: [4, -6] }, factor: { k: -5, of: [1, -2] } },
};
const { pair: A, numbers: N, lots: L, criteria: K, exit: X } = MEMO_FACTS;

/** The opening situations a teacher may choose from, each drawn with its slabs. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word — the yard's order, cancelled
    id: 'commande',
    kind: 'slabs',
    board: true,
    title: OPEN_STEP.title,
    figure: OPEN_STEP.figure,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle qui ouvre le monde de l’élève : annuler, c’est ajouter ce qui laisse 0. La classe voit que TOUTES les dalles repartent, pas seulement les bandes.',
    expect: `Beaucoup écrivent $${lin([-OPENING[0], OPENING[1]])}$ : seules les bandes sont reprises. Les dalles montrent que les ${OPENING[1]} petites restent alors sur la table ; le bon juste est $${lin(FACTS.opening.slip)}$.`,
  },
  {
    id: 'annulation',
    kind: 'slabs',
    board: false,
    title: 'Une commande annulée',
    figure: slabFigure([groupsOf(C)], `La commande : ${C[0]} bandes et ${C[1]} petites dalles à poser`),
    story: `Une cliente a commandé $${lin(C)}$ dalles pour sa terrasse : ${C[0]} bandes de longueur $x$ et ${C[1]} petites dalles. Elle annule tout.`,
    ask: 'Combien de dalles le bon d’annulation doit-il reprendre, et de quelle sorte ?',
    why: 'Le premier essai de la leçon au tableau, avec d’autres nombres : annuler, c’est ajouter ce qui laisse 0.',
    expect: `Beaucoup écrivent $${lin([-C[0], C[1]])}$ : seules les bandes sont reprises. Les dalles montrent que les ${C[1]} petites restent alors sur la table.`,
  },
  {
    id: 'apprenti',
    kind: 'slabs',
    board: false,
    title: 'Le maçon et son apprenti',
    figure: slabFigure(
      [groupsOf(A), groupsOf([-A[0], -A[1]])],
      `En haut, ce que pose le maçon : ${A[0]} bandes à poser et ${-A[1]} petites dalles à retirer ; en bas, ce que fait l’apprenti`,
    ),
    story: `Le maçon fait $${lin(A)}$ sur la terrasse. Son apprenti, derrière lui, fait $${lin([-A[0], -A[1]])}$.`,
    ask: 'Que reste-t-il sur la terrasse quand les deux ont fini ?',
    why: `Rien : $(${lin(A)}) + (${lin([-A[0], -A[1]])}) = 0$. L’apprenti a fait l’opposé : chaque dalle du maçon a sa contraire.`,
    expect: 'Certains pensent qu’il reste les petites dalles, parce que « moins et moins, ça fait moins ».',
  },
  {
    id: 'nombres',
    kind: 'slabs',
    board: false,
    title: 'D’abord avec des nombres',
    figure: slabFigure(
      [
        [['unit', N.table, false]],
        [
          ['unit', N.b, false],
          ['unit', N.c, true],
        ],
      ],
      `En haut, ${N.table} petites dalles sur la table ; en bas, un lot rendu de ${N.b} dalles à poser et ${N.c} à retirer`,
    ),
    story: `Sur la table, ${N.table} petites dalles. On calcule $${N.table} - (${N.b} + ${N.c})$, puis $${N.table} - (${N.b} - ${N.c})$.`,
    ask: `Peut-on écrire $${N.table} - (${N.b} - ${N.c}) = ${N.table} - ${N.b} - ${N.c}$ ? Calculez les deux côtés.`,
    why: `$${N.table} - (${N.b} - ${N.c}) = ${N.table - (N.b - N.c)}$ alors que $${N.table} - ${N.b} - ${N.c} = ${N.table - N.b - N.c}$ : le $-${N.c}$ rendu revient en $+${N.c}$. Le calcul sur des nombres prépare la règle avec des lettres.`,
    expect: `Ils trouvent vite ${N.table - (N.b + N.c)} pour la première, puis hésitent sur la seconde.`,
  },
  {
    id: 'lots',
    kind: 'slabs',
    board: false,
    title: 'Deux lots rendus',
    figure: slabFigure(
      [groupsOf(L.of), groupsOf(L.of)],
      `Deux fois le même lot : une bande et ${L.of[1]} petites dalles`,
    ),
    story: `Deux clients rendent chacun le lot $${lin(L.of)}$. Ce qui part de la table s’écrit $${L.k}(${lin(L.of)})$.`,
    ask: `Que vaut $${L.k}(${lin(L.of)})$ une fois développé ?`,
    why: `$${L.k}(${lin(L.of)}) = ${lin([L.k * L.of[0], L.k * L.of[1]])}$ : le facteur multiplie chaque terme, et son signe va avec lui.`,
    expect: `L’erreur attendue : $${lin([L.k * L.of[0], L.of[1]])}$, où le facteur ne touche que la bande.`,
  },
];

export const MEMO = frAll({
  title: 'L’opposé d’une expression et les parenthèses',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève écrit l’opposé d’une expression, supprime une parenthèse précédée d’un signe moins puis réduit, et développe un produit dont le facteur est négatif.',
    idea: 'L’opposé d’une expression est ce qui, ajouté à elle, donne 0 : on change le signe de CHAQUE terme. Soustraire une parenthèse, c’est ajouter son opposé ; un facteur négatif multiplie chaque terme, signe compris.',
    trap: 'Ne changer que le signe du premier terme, oublier le dernier terme de la parenthèse, ou laisser le signe du facteur de côté.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Pour annuler $${lin(C)}$, combien de dalles faut-il reprendre, et de quelle sorte ?`,
      'Que devient un terme à retirer d’une parenthèse précédée d’un signe moins ?',
      `Pourquoi $${lin([-2, 0])}(${lin([1, -3])})$ n’est-il pas égal à $${lin([-2, -6])}$ ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Écrit l’opposé d’une expression en changeant le signe de chacun de ses termes, et le contrôle par une somme nulle.',
      see: `Pour $${lin(K.opposite)}$, il écrit $${lin([-K.opposite[0], -K.opposite[1]])}$ et vérifie que la somme des deux vaut 0.`,
      check: { expr: K.opposite, opposite: [-K.opposite[0], -K.opposite[1]] },
    },
    {
      can: 'Supprime une parenthèse précédée d’un signe moins en changeant le signe de chacun de ses termes, puis réduit.',
      see: `$${lin(K.bracket.table)} - (${lin(K.bracket.back)}) = ${lin([K.bracket.table[0] - K.bracket.back[0], K.bracket.table[1] - K.bracket.back[1]])}$.`,
      check: {
        table: K.bracket.table,
        back: K.bracket.back,
        left: [K.bracket.table[0] - K.bracket.back[0], K.bracket.table[1] - K.bracket.back[1]],
      },
    },
    {
      can: 'Développe un produit dont le facteur est négatif : le facteur multiplie chaque terme, signe compris.',
      see: `$${K.factor.k}(${lin(K.factor.of)}) = ${lin([K.factor.k * K.factor.of[0], K.factor.k * K.factor.of[1]])}$.`,
      check: {
        k: K.factor.k,
        of: K.factor.of,
        out: [K.factor.k * K.factor.of[0], K.factor.k * K.factor.of[1]],
      },
    },
  ],
  stands:
    'La distributivité simple, $k(a + b) = ka + kb$, et la réduction d’une expression, vues en 4e ; l’opposé d’un nombre et la règle des signes d’un produit. L’opposé d’une EXPRESSION et le moins devant une parenthèse sont nouveaux.',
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
        'La distributivité simple avec un nombre négatif : si la moitié de la classe hésite, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Réduire : les termes en $x$ ensemble, les nombres ensemble, jamais l’un avec l’autre.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe annule et rend des dalles, le tableau dit ce qui reste, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez les dalles répondre.',
      class:
        'Les élèves choisissent un nombre, voient s’il reste des dalles sur la table, puis écrivent le calcul ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui ne change que le premier signe : demandez-lui ce que devient la dernière dalle du lot.',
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
      says: `« Pour annuler $${lin(C)}$, je reprends les ${FACTS.cancel.count} dalles : $${lin(FACTS.cancel.slip)}$ ».`,
      assess: 'Comment le vérifies-tu sans les dalles ?',
      advance: 'Et pour annuler une commande qui contient déjà des dalles à retirer ?',
    },
    {
      kind: 'right',
      says: '« Un moins devant la parenthèse : chaque dalle rendue change de sorte ».',
      assess: 'Et avec un plus devant la parenthèse ?',
      advance: 'Écris la règle avec $a$, $b$ et $c$.',
    },
    {
      kind: 'miss',
      says: `« L’opposé de $${lin(BOARD.mixed)}$, c’est $${lin([-BOARD.mixed[0], BOARD.mixed[1]])}$ ».`,
      assess: 'Ajoute les deux : obtiens-tu 0 ?',
      advance: 'Que devient une dalle à retirer quand on l’annule ?',
    },
    {
      kind: 'miss',
      says: `« $${lin(BOARD.partMixed.table)} - (${lin(BOARD.partMixed.back)}) = ${lin(FACTS.partMixed.firstOnly)}$ ».`,
      assess: `Avec $x = 0$, combien vaut chaque côté ?`,
      advance: 'Le lot rendu contient des dalles à retirer : que deviennent-elles sur la table ?',
    },
    {
      kind: 'miss',
      says: `« $${BOARD.twice.k}(${lin(BOARD.twice.of)}) = ${lin([BOARD.twice.k * BOARD.twice.of[0], BOARD.twice.of[1]])}$ ».`,
      assess: 'Combien de fois le lot est-il rendu ? Et ses petites dalles ?',
      advance: 'Écris les deux produits, le signe avec le facteur.',
    },
    {
      kind: 'miss',
      says: `« $${lin(BOARD.thrice.table)} - 3(${lin(BOARD.thrice.of)}) = ${lin([BOARD.thrice.table[0] - 3 * BOARD.thrice.of[0], BOARD.thrice.of[1]])}$ ».`,
      assess: 'Trois lots rendus : combien de petites dalles en tout ?',
      advance: 'Le facteur $-3$ multiplie-t-il seulement la bande ?',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis une commande annulée, $${lin(C)}$ : TOUTES les dalles repartent.`,
    `Puis une commande avec des dalles à retirer, $${lin(BOARD.mixed)}$ : elles reviennent à poser.`,
    'Puis un lot rendu en partie, sans puis avec des dalles à retirer : le moins devant la parenthèse.',
    'Enfin le même lot rendu plusieurs fois : le facteur négatif, terme par terme.',
  ],
  connect:
    'Les trois règles disent la même chose : soustraire, c’est ajouter l’opposé. $a - (b + c) = a + (-b - c)$, et $-k(a + b)$ est l’opposé de $k(a + b)$.',
  // ── what is written, the short check, support and extension ──
  written: [
    `L’opposé d’une expression s’obtient en changeant le signe de chacun de ses termes : $-(${lin(K.opposite)}) = ${lin([-K.opposite[0], -K.opposite[1]])}$.`,
    'Pour supprimer une parenthèse précédée d’un signe moins, on change le signe de chacun de ses termes : $a - (b + c) = a - b - c$ et $a - (b - c) = a - b + c$. Précédée d’un signe plus, rien ne change.',
    `Un facteur négatif multiplie chaque terme, signe compris : $${K.factor.k}(${lin(K.factor.of)}) = ${lin([K.factor.k * K.factor.of[0], K.factor.k * K.factor.of[1]])}$.`,
  ],
  exit: [
    {
      q: `Écris l’opposé de $${lin(X.opposite)}$.`,
      a: `$${lin([-X.opposite[0], -X.opposite[1]])}$, car $(${lin(X.opposite)}) + (${lin([-X.opposite[0], -X.opposite[1]])}) = 0$.`,
      check: { expr: X.opposite, opposite: [-X.opposite[0], -X.opposite[1]] },
    },
    {
      q: `Supprime la parenthèse, puis réduis : $${lin(X.bracket.table)} - (${lin(X.bracket.back)})$.`,
      a: `$${lin(X.bracket.table)} - ${lin([X.bracket.back[0], 0])} + ${-X.bracket.back[1]} = ${lin([X.bracket.table[0] - X.bracket.back[0], X.bracket.table[1] - X.bracket.back[1]])}$.`,
      check: {
        table: X.bracket.table,
        back: X.bracket.back,
        left: [X.bracket.table[0] - X.bracket.back[0], X.bracket.table[1] - X.bracket.back[1]],
      },
    },
    {
      q: `Développe $${X.factor.k}(${lin(X.factor.of)})$.`,
      a: `$${lin([X.factor.k * X.factor.of[0], X.factor.k * X.factor.of[1]])}$ : $${X.factor.k} \\times x$ et $${X.factor.k} \\times (${X.factor.of[1]})$.`,
      check: { k: X.factor.k, of: X.factor.of, out: [X.factor.k * X.factor.of[0], X.factor.k * X.factor.of[1]] },
    },
  ],
  support: [
    'Des nombres d’abord : $10 - (4 - 3)$ calculé de deux façons, avant toute lettre.',
    'Dessiner les dalles du lot rendu, puis barrer chacune en écrivant son contraire.',
    'Contrôler en remplaçant $x$ par 0 ou par 1 dans les deux expressions.',
  ],
  extend: [
    'Que vaut l’opposé de l’opposé d’une expression ? Pourquoi ?',
    'Supprime les parenthèses et réduis : $12 - (5 - (3 - 1))$.',
    'Pour quelle valeur de $x$ l’expression $5x - 3(x + 4)$ vaut-elle 0 ?',
  ],
  extendCheck: { twice: [7, -3], nested: 12 - (5 - (3 - 1)), zeroAt: 6 },
  next: 'La séance suivante : « Développer un produit de deux sommes » — la distributivité appliquée deux fois.',
});
