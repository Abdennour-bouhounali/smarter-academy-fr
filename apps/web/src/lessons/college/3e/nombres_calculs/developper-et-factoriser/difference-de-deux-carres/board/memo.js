/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings, the criteria and the exit ticket have their own.
 * Each opening carries its `figure` (`script.js › pondFigure`, `terraceFigure`): the memo's drawings (`MemoFigures.jsx`)
 * know no slab, and an opening without a figure would draw nothing of its own.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, SCRIPT, lin, prod, quad, pondFigure, terraceFigure, times } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { pond: D, pair: P, sum: S, diff: E } = BOARD;

/** The numbers of the memo's own examples. */
export const MEMO_FACTS = {
  /** the second opening: 42 × 38 by heart, as (40 + 2)(40 − 2) */
  heart: { a: 40, b: 2 },
  /** the third opening: a square of side x enlarged by 7 on each side */
  grow: 7,
  /** the fourth opening: a classmate writes (x + 3)² = x² + 9 */
  slip: { side: [1, 3], claimed: [1, 0, 9] },
  /** the exit ticket: factorise x² − 169, expand (6x + 1)(6x − 1), expand (x + 11)² */
  exit: {
    factor: 169,
    pair: [
      [6, 1],
      [6, -1],
    ],
    square: [1, 11],
  },
};
const { heart: H, grow: G, slip: L, exit: X } = MEMO_FACTS;
const tex = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const X_ROOT = Math.round(Math.sqrt(X.factor));
const X_PAIR = times(...X.pair);
const X_SQUARE = times(X.square, X.square);
const L_OUT = times(L.side, L.side);

/** The opening situations a teacher may choose from, each drawn. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word — the yard's terrace and pond, in letters
    id: 'terrasse-bassin',
    kind: 'slabs',
    board: true,
    title: OPEN_STEP.title,
    figure: OPEN_STEP.figure,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle qui ouvre le monde de l’élève : on coupe ce qui reste le long du bassin, on retourne un morceau, et $a^{2} - b^{2} = (a + b)(a - b)$.',
    expect:
      'Beaucoup répondent que c’est impossible : ce qui reste a la forme d’un L. Certains proposent un carré de côté $a - b$ : il manque alors une bande.',
  },
  {
    id: 'bassin',
    kind: 'slabs',
    board: false,
    title: `Un bassin de ${D.b} mètres dans une terrasse de ${D.a}`,
    figure: pondFigure(D),
    story: `Une terrasse carrée de ${D.a} mètres de côté, avec un bassin carré de ${D.b} mètres creusé dans un coin. Les dalles qui restent arrivent sur UNE palette rectangulaire.`,
    ask: 'Peut-on faire de ce qui reste un seul rectangle ? De quelles dimensions ?',
    why: `Le premier essai de la leçon au tableau, avec des nombres : on coupe, on retourne un morceau, et $${D.a}^{2} - ${D.b}^{2} = ${FACTS.pond.long} \\times ${FACTS.pond.wide}$.`,
    expect: `Beaucoup proposent ${D.a - D.b} sur ${D.a - D.b}, un carré : il manque alors une bande. D’autres cherchent deux nombres dont le produit est ${FACTS.pond.left}, au hasard.`,
  },
  {
    id: 'calcul-mental',
    kind: 'slabs',
    board: false,
    title: 'Un produit de tête',
    figure: {
      ...pondFigure(H, true),
      ariaLabel: `Un rectangle de ${H.a + H.b} sur ${H.a - H.b}, en deux morceaux : ${H.a} sur ${H.a - H.b} et ${H.b} sur ${H.a - H.b}`,
    },
    story: `On veut calculer $${H.a + H.b} \\times ${H.a - H.b}$ sans poser l’opération.`,
    ask: `Écrivez-le $(${H.a} + ${H.b})(${H.a} - ${H.b})$ : que vaut-il ?`,
    why: `$${H.a}^{2} - ${H.b}^{2} = ${tex(H.a * H.a)} - ${H.b * H.b} = ${tex(H.a * H.a - H.b * H.b)}$ : la somme par la différence donne la différence des carrés.`,
    expect: `Certains calculent $${H.a} \\times ${H.a} = ${tex(H.a * H.a)}$ et s’arrêtent ; d’autres soustraient ${H.b} au lieu de $${H.b}^{2}$.`,
  },
  {
    id: 'agrandir',
    kind: 'slabs',
    board: false,
    title: 'Un carré agrandi',
    figure: terraceFigure(
      [
        [1, G],
        [1, G],
      ],
      `Un carré de côté x agrandi de ${G} de chaque côté`,
    ),
    story: `Un carré de côté $x$ est agrandi de ${G} sur chaque côté.`,
    ask: 'De combien son aire augmente-t-elle ?',
    why: `$(x + ${G})^{2} - x^{2} = ${quad([0, 2 * G, G * G])}$ : les deux bandes et le coin.`,
    expect: `L’erreur attendue : $${G}^{2} = ${G * G}$ seulement, le coin sans les deux bandes.`,
  },
  {
    id: 'erreur',
    kind: 'slabs',
    board: false,
    title: 'Une erreur à trouver',
    figure: terraceFigure([L.side, L.side], `Une terrasse carrée de côté ${lin(L.side)}`),
    story: `Un élève a écrit $(${lin(L.side)})^{2} = ${quad(L.claimed)}$.`,
    ask: 'Comment le convaincre avec la terrasse ? Et avec une valeur de $x$ ?',
    why: `La terrasse montre deux rangées de ${L.side[1]} bandes en plus du coin : $(${lin(L.side)})^{2} = ${quad(L_OUT)}$. Pour $x = 1$ : $${(1 + L.side[1]) ** 2}$ contre $${1 + L.claimed[2]}$.`,
    expect: 'Beaucoup « distribuent le carré » sur chaque terme, comme pour un produit.',
  },
];

export const MEMO = frAll({
  title: 'Factoriser une différence de deux carrés',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève développe $(a + b)(a - b)$, reconnaît une différence de deux carrés et la factorise, puis développe et reconnaît $(a + b)^{2}$ et $(a - b)^{2}$.',
    idea: 'La somme par la différence donne la différence des carrés : $(a + b)(a - b) = a^{2} - b^{2}$, et on la lit dans les deux sens. Le carré d’une somme a deux bandes en plus des deux carrés : $(a + b)^{2} = a^{2} + 2ab + b^{2}$.',
    trap: 'Écrire $(a + b)^{2} = a^{2} + b^{2}$, prendre $b^{2}$ pour $b$, ou vouloir factoriser une SOMME de deux carrés.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Pourquoi les bandes disparaissent-elles dans $${prod(P)}$ ?`,
      `Que reste-t-il d’une terrasse de ${D.a} mètres autour d’un bassin de ${D.b} mètres, et quel rectangle en fait-on ?`,
      `Pourquoi $(${lin(S)})^{2}$ n’est-il pas égal à $${quad([S[0] * S[0], 0, S[1] * S[1]])}$ ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Développe un produit $(a + b)(a - b)$ et reconnaît la différence des carrés.',
      see: `$${prod(P)} = ${quad(FACTS.pair.out)}$, et $${prod(BOARD.wide)} = ${quad(FACTS.wide.out)}$.`,
      check: { product: P, out: FACTS.pair.out },
    },
    {
      can: 'Reconnaît une différence de deux carrés, nomme $a$ et $b$, puis factorise.',
      see: `$${quad([BOARD.factor.a2, 0, -BOARD.factor.b2])} = (${FACTS.factor.a}x)^{2} - ${FACTS.factor.b}^{2} = (${FACTS.factor.a}x + ${FACTS.factor.b})(${FACTS.factor.a}x - ${FACTS.factor.b})$.`,
      check: {
        product: [
          [FACTS.factor.a, FACTS.factor.b],
          [FACTS.factor.a, -FACTS.factor.b],
        ],
        out: [BOARD.factor.a2, 0, -BOARD.factor.b2],
      },
    },
    {
      can: 'Développe le carré d’une somme et d’une différence, sans oublier le double produit.',
      see: `$(${lin(S)})^{2} = ${quad(FACTS.sum.out)}$ et $(${lin(E)})^{2} = ${quad(FACTS.diff.out)}$.`,
      check: { product: [E, E], out: FACTS.diff.out },
    },
  ],
  stands:
    'La double distributivité, vue à la leçon précédente ; les carrés des nombres entiers jusqu’à 15 et les racines carrées qui tombent juste. La différence de deux carrés et les carrés d’une somme ou d’une différence sont nouveaux.',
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
      watch: 'La double distributivité avec un signe moins : si elle hésite, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch:
        'Les carrés à connaître : $9^{2} = 81$, $12^{2} = 144$, et $(3x)^{2} = 9x^{2}$, que certains écrivent $3x^{2}$.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe couvre des terrasses, creuse un bassin et fait une palette, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez les dalles répondre.',
      class:
        'Les élèves annulent les bandes, coupent ce qui reste autour du bassin, comptent les bandes d’une terrasse carrée ; ensuite seulement la règle prend son nom.',
      watch:
        'L’élève qui écrit $(a + b)^{2} = a^{2} + b^{2}$ : demandez-lui de montrer les bandes sur la terrasse carrée.',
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
      says: `« Dans $${prod(P)}$, les bandes à poser et à retirer s’annulent : il reste $${quad(FACTS.pair.out)}$ ».`,
      assess: 'Est-ce vrai pour toute somme par la différence des deux mêmes termes ?',
      advance: 'Lis l’égalité de droite à gauche : que permet-elle de faire ?',
    },
    {
      kind: 'right',
      says: `« ${D.a} au carré moins ${D.b} au carré, c’est une palette de ${FACTS.pond.long} sur ${FACTS.pond.wide} ».`,
      assess: 'D’où viennent ces deux longueurs sur la figure ?',
      advance: 'Et avec un côté $x$ et un bassin de 3 ?',
    },
    {
      kind: 'miss',
      says: `« $(${lin(S)})^{2} = ${quad([S[0] * S[0], 0, S[1] * S[1]])}$ ».`,
      assess: 'Combien de bandes compte la terrasse carrée ?',
      advance: `Écris $(${lin(S)})(${lin(S)})$ et développe les quatre produits.`,
    },
    {
      kind: 'miss',
      says: `« $${quad([BOARD.factor.a2, 0, -BOARD.factor.b2])} = (${FACTS.factor.a}x + ${BOARD.factor.b2})(${FACTS.factor.a}x - ${BOARD.factor.b2})$ ».`,
      assess: 'Développe ta palette : que trouves-tu ?',
      advance: `Quel nombre a pour carré ${BOARD.factor.b2} ?`,
    },
    {
      kind: 'miss',
      says: `« $(${lin(E)})^{2} = ${quad([1, 2 * E[1], -(E[1] * E[1])])}$ ».`,
      assess: `Que vaut $(${E[1]}) \\times (${E[1]})$ ?`,
      advance: 'Contrôle avec $x = 0$.',
    },
    {
      kind: 'miss',
      says: '« $x^{2} + 36 = (x + 6)(x - 6)$ ».',
      assess: 'Développe : retrouves-tu un plus ?',
      advance: 'Une somme de deux carrés se met-elle sur une palette ?',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis $${prod(P)}$ : les bandes s’annulent, il reste $${quad(FACTS.pair.out)}$.`,
    `Puis $${prod(BOARD.wide)}$ : la même chose avec des grands carrés.`,
    `Puis le bassin : $${D.a}^{2} - ${D.b}^{2}$ devient une palette de ${FACTS.pond.long} sur ${FACTS.pond.wide}.`,
    `Puis $${quad([BOARD.factor.a2, 0, -BOARD.factor.b2])}$ mis sur une palette : trouver $a$ et $b$.`,
    'Enfin les terrasses carrées $(a + b)^{2}$ et $(a - b)^{2}$ : deux bandes et un coin.',
  ],
  connect:
    'Les trois égalités viennent de la double distributivité : $(a + b)(a - b)$ perd ses bandes, $(a + b)(a + b)$ en garde deux pareilles. Lue de droite à gauche, chacune factorise.',
  // ── what is written, the short check, support and extension ──
  written: [
    `Pour tous nombres $a$ et $b$ : $(a + b)(a - b) = a^{2} - b^{2}$. Par exemple, $${prod(P)} = ${quad(FACTS.pair.out)}$.`,
    'Pour factoriser une différence de deux carrés, on trouve $a$ et $b$ : $a^{2} - b^{2} = (a + b)(a - b)$. Une somme de deux carrés ne se factorise pas ainsi.',
    'Pour tous nombres $a$ et $b$ : $(a + b)^{2} = a^{2} + 2ab + b^{2}$ et $(a - b)^{2} = a^{2} - 2ab + b^{2}$.',
  ],
  exit: [
    {
      q: `Factorise $x^{2} - ${X.factor}$.`,
      a: `$x^{2} - ${X_ROOT}^{2} = (x + ${X_ROOT})(x - ${X_ROOT})$.`,
      check: {
        product: [
          [1, X_ROOT],
          [1, -X_ROOT],
        ],
        out: [1, 0, -X.factor],
      },
    },
    {
      q: `Développe $${prod(X.pair)}$.`,
      a: `$(${X.pair[0][0]}x)^{2} - 1^{2} = ${quad(X_PAIR)}$.`,
      check: { product: X.pair, out: X_PAIR },
    },
    {
      q: `Développe $(${lin(X.square)})^{2}$.`,
      a: `$x^{2} + 2 \\times x \\times ${X.square[1]} + ${X.square[1]}^{2} = ${quad(X_SQUARE)}$.`,
      check: { product: [X.square, X.square], out: X_SQUARE },
    },
  ],
  support: [
    'La liste des carrés de 1 à 15 au tableau, pour reconnaître $b^{2}$.',
    'Dessiner la terrasse carrée et ses bandes avant d’écrire le développement.',
    'Contrôler chaque égalité avec $x = 1$.',
  ],
  extend: [
    'Calcule de tête $102^{2} - 98^{2}$, puis $53 \\times 47$.',
    'Factorise $(x + 2)^{2} - 25$.',
    'Montre que la différence des carrés de deux entiers qui se suivent est toujours impaire.',
  ],
  extendCheck: { squares: 102 * 102 - 98 * 98, product: 53 * 47, factor: [7, -3] },
  next: 'La séance suivante : « Prouver avec des lettres » — les programmes de calcul et les propriétés des entiers.',
});
