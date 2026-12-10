/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings and the exit ticket have their own.
 * Each opening CARRIES its figure (`figure`, a tape diagram, drawn by the practice space's StatementFigure through
 * `MemoFigures.jsx`): the memo's drawings of the divisor isles (bridge, teams, shelves, tiles) are about planks.
 */
import { BOARD, FACTS, OPENING, SCRIPT } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { squash: SQ, piscine: PI, branches: BR, kayak: KA } = BOARD;

/** The openings' own numbers. */
export const OPEN = {
  /** a cinema card: 15 € the card, then 6 € a seat; Sam spent 75 €. */
  cinema: { a: 6, b: 15, target: 75 },
  /** concert seats at 9 €, a voucher takes 8 € off the total; the ticket shows 55 €. */
  concert: { a: 9, b: -8, target: 55 },
};
const CI = OPEN.cinema;
const CO = OPEN.concert;
/** The board's squash hours (the memo's opening says them before the board does). */
const SQ_HOURS = FACTS.squash;
const dec = (n) => String(n).replace('.', '{,}');

const OPENINGS = [
  // the board's opening: its `situation` step, the student's own ticket of the meal kiosk (`script.js › OPENING`)
  {
    id: 'ticket',
    kind: 'tape',
    board: true,
    title: OPEN_STEP.title,
    figure: {
      kind: 'tape',
      parts: [
        { label: `${OPENING.perMenu}x`, unknown: true },
        { label: String(OPENING.delivery), value: OPENING.delivery },
      ],
      whole: { label: String(OPENING.target), value: OPENING.target },
      ariaLabel: `Schéma en barre du ticket de ${OPENING.target} euros : ${OPENING.perMenu} euros par menu, puis ${OPENING.delivery} euros de livraison.`,
    },
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle de la galerie de l’élève : le prix est connu, on cherche ce qui est entré dans la borne.',
    expect: `Beaucoup essaient des nombres de menus jusqu’à trouver $${OPENING.menus}$ ; d’autres retirent d’abord la livraison, $${OPENING.target} - ${OPENING.delivery} = ${OPENING.target - OPENING.delivery}$, puis divisent par $${OPENING.perMenu}$.`,
  },
  {
    id: 'squash',
    kind: 'tape',
    board: false,
    title: 'Le ticket du squash',
    figure: {
      kind: 'tape',
      parts: [
        { label: `${SQ.a}x`, unknown: true },
        { label: String(SQ.b), value: SQ.b },
      ],
      whole: { label: String(SQ.target), value: SQ.target },
      ariaLabel: `Schéma en barre du ticket de ${SQ.target} euros : ${SQ.a} euros par heure, puis ${SQ.b} euros de raquettes.`,
    },
    story: `Au squash, le terrain coûte $${SQ.a}$ € l’heure, puis $${SQ.b}$ € pour louer les raquettes. Le ticket affiche $${SQ.target}$ €.`,
    ask: 'Combien d’heures ont été jouées ? Comment le trouver sans essayer tous les nombres ?',
    why: 'La première question du tableau : le prix est connu, on cherche ce qui est entré. Le schéma montre qu’on retire d’abord ce qui est payé une fois.',
    expect: `Beaucoup essaient $${SQ_HOURS - 1}$, puis $${SQ_HOURS}$ ; certains divisent d’abord, $${SQ.target} \\div ${SQ.a}$, et ne tombent pas juste. La réponse est $${SQ_HOURS}$ heures.`,
  },
  {
    id: 'cinema',
    kind: 'tape',
    board: false,
    title: 'La carte de cinéma',
    figure: {
      kind: 'tape',
      parts: [
        { label: `${CI.a}x`, unknown: true },
        { label: String(CI.b), value: CI.b },
      ],
      whole: { label: String(CI.target), value: CI.target },
      ariaLabel: `Schéma en barre : ${CI.a} euros par place et ${CI.b} euros de carte font ${CI.target} euros.`,
    },
    story: `Un cinéma vend une carte à $${CI.b}$ €, puis la place à $${CI.a}$ €. Sam a dépensé $${CI.target}$ € dans l’année, carte comprise.`,
    ask: 'Combien de films Sam a-t-il vus ?',
    why: `Une équation à écrire soi-même : $${CI.a}x + ${CI.b} = ${CI.target}$. Le schéma la donne avant les lettres.`,
    expect: `Ils trouvent $${(CI.target - CI.b) / CI.a}$ films ; certains oublient la carte et trouvent $${dec(CI.target / CI.a)}$, qui n’est pas un nombre entier de films.`,
  },
  {
    id: 'concert',
    kind: 'tape',
    board: false,
    title: 'Le bon de réduction',
    figure: {
      kind: 'tape',
      parts: [
        { label: String(CO.target), value: CO.target },
        { label: String(-CO.b), value: -CO.b },
      ],
      whole: { label: `${CO.a}x`, unknown: true },
      ariaLabel: `Schéma en barre : le ticket de ${CO.target} euros et le bon de ${-CO.b} euros font le prix des places.`,
    },
    story: `Des places de concert coûtent $${CO.a}$ € ; un bon retire $${-CO.b}$ € au total. Le ticket affiche $${CO.target}$ €.`,
    ask: 'Combien de places ont été achetées ?',
    why: 'Une soustraction à défaire : on ajoute le bon pour retrouver le prix des places, puis on divise.',
    expect: `Ils trouvent $${(CO.target - CO.b) / CO.a}$ places ; d’autres retirent le bon une seconde fois et trouvent $${(CO.target + CO.b) / CO.a}$, qui n’est pas entier.`,
  },
];

export const MEMO = {
  title: 'Trouver un antécédent par le calcul',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève trouve l’antécédent d’un nombre par une fonction affine en résolvant une équation du premier degré, trouve les antécédents de $0$ par une fonction donnée sous forme de produit, et vérifie par le calcul un antécédent lu sur une courbe.',
    idea: 'Chercher un antécédent de $b$ par $f$, c’est résoudre $f(x) = b$ : on défait la dernière étape d’abord. Un produit est nul quand l’un de ses facteurs est nul. Une lecture sur une courbe se vérifie en calculant l’image du nombre lu.',
    trap: 'Diviser avant de retirer le terme constant, défaire une soustraction en soustrayant encore, oublier un des deux antécédents de $0$, prendre une lecture graphique pour une valeur exacte.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Le ticket du squash affiche $${SQ.target}$ € : quelle étape défaire en premier ?`,
      'Pourquoi la machine $(x + 1)(x - 2)$ sort-elle $0$ pour deux nombres ?',
      `Hugo lit « environ $3{,}5$ heures » : comment savoir si sa lecture est exacte ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Trouve l’antécédent d’un nombre par une fonction affine en résolvant une équation du premier degré.',
      see: `Il écrit $8x + 5 = 61$, puis $8x = 56$, puis $x = ${FACTS.squash}$.`,
      check: { a: SQ.a, b: SQ.b, y: SQ.target, x: FACTS.squash },
    },
    {
      can: 'Trouve les antécédents de $0$ par une fonction donnée sous forme de produit.',
      see: `Pour $(x + 1)(x - 2)$, il écrit $x + 1 = 0$ ou $x - 2 = 0$, et donne $${FACTS.zeros[0]}$ et $${FACTS.zeros[1]}$.`,
      check: { factors: BR.factors, zeros: FACTS.zeros },
    },
    {
      can: 'Vérifie par le calcul un antécédent lu sur une courbe.',
      see: `Il calcule $r(3{,}5) = ${String(FACTS.kayakRead).replace('.', '{,}')}$, conclut que la lecture est approchée, puis résout pour trouver $${String(FACTS.kayak).replace('.', '{,}')}$.`,
      check: { a: KA.a, b: KA.b, y: KA.target, read: KA.read, x: FACTS.kayak },
    },
  ],
  stands:
    'La résolution d’une équation du premier degré et l’équation produit nul (unité « Résoudre des équations »), la notation $f(x)$ et le mot antécédent (première leçon de l’unité), la lecture d’une courbe (leçon précédente).',
  // ── several opening situations, each drawn ──
  openings: OPENINGS,
  // ── the hour, as the class session runs it: launch → explore → summarize ──
  phases: [
    {
      moment: 'start',
      name: 'Test de début',
      min: 7,
      aim: 'Où en est la classe avant la leçon ?',
      teacher: 'Vous donnez la souris à l’élève dont c’est le tour, sans corriger encore.',
      class: 'Chacun répond sous son nom ; les équipes cumulent leurs points.',
      watch:
        'Les équations du premier degré : si la moitié de la classe divise avant de soustraire, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Un produit nul : les deux cas, chacun résolu.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe retrouve ce qui est entré dans chaque machine, le tableau vérifie, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; faites écrire au tableau chaque étape défaite, une par ligne.',
      class:
        'Les élèves défont les étapes du ticket, cherchent les nombres qui font sortir $0$, puis vérifient une lecture ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui garde un nombre non entier d’entrées : demandez-lui si la situation le permet.',
    },
    {
      moment: 'end',
      name: 'Test de fin',
      min: 8,
      aim: 'Qu’a changé la séance ?',
      teacher: 'Vous comparez « au début » et « maintenant », et nommez ceux qui ont progressé.',
      class: 'Les élèves répondent aux questions de la nouvelle leçon.',
      watch: 'Le savoir-faire resté fragile devient le travail du lendemain.',
    },
  ],
  // ── what students will likely say or do, and the question for each ──
  anticipated: [
    {
      kind: 'right',
      says: `« Je retire les $${SQ.b}$ €, il reste $${SQ.target - SQ.b}$, et $${SQ.target - SQ.b} \\div ${SQ.a} = ${FACTS.squash}$ ».`,
      assess: 'Pourquoi retires-tu les raquettes en premier ?',
      advance: `Vérifie : que vaut $s(${FACTS.squash})$ ?`,
    },
    {
      kind: 'right',
      says: `« $k(${FACTS.zeros[0]}) = 0$ parce que la première branche donne $0$ ».`,
      assess: 'Et la seconde branche, que donne-t-elle ?',
      advance: 'Trouve sans essayer les nombres qui font sortir $0$ de $(2x - 3)(x + 5)$.',
    },
    {
      kind: 'miss',
      says: `« $${SQ.target} \\div ${SQ.a}$, puis je retire $${SQ.b}$ ».`,
      assess: 'Dans la machine, quelle étape vient en dernier ?',
      advance: 'Écris les deux étapes de la machine, puis défais-les en partant de la fin.',
    },
    {
      kind: 'miss',
      says: `« À la piscine, $(${PI.target} - ${-PI.b}) \\div ${PI.a} = 7{,}4$ entrées ».`,
      assess: 'La carte retire-t-elle ou ajoute-t-elle de l’argent au prix des entrées ?',
      advance: 'Pour défaire « retirer $9$ », que faut-il faire ?',
    },
    {
      kind: 'miss',
      says: `« La machine sort $0$ pour $x = 0$ ».`,
      assess: `Que donne chaque branche pour $x = 0$ ?`,
      advance: 'Quel nombre faut-il dans une branche pour que le produit soit nul ?',
    },
    {
      kind: 'miss',
      says: `« Hugo a lu $3{,}5$, donc $3{,}5$ est l’antécédent de $${KA.target}$ ».`,
      assess: 'Que vaut $r(3{,}5)$ ?',
      advance: `Résous $${KA.a}x + ${KA.b} = ${KA.target}$ pour trouver la valeur exacte.`,
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis le squash : $${SQ.target}$ €, on retire $${SQ.b}$, on divise par $${SQ.a}$ : $${FACTS.squash}$ heures.`,
    `Puis la piscine : la carte retire $${-PI.b}$ €, on les ajoute, on divise : $${FACTS.piscine}$ entrées.`,
    `Puis la machine à deux branches : elle sort $0$ pour $${FACTS.zeros[0]}$ et pour $${FACTS.zeros[1]}$, une branche à $0$ chaque fois.`,
    `Enfin la lecture de Hugo : $r(3{,}5) \\neq ${KA.target}$, l’antécédent exact est $${String(FACTS.kayak).replace('.', '{,}')}$.`,
  ],
  connect:
    'Chercher un antécédent, c’est faire tourner la fonction à l’envers : pour une fonction affine, une équation du premier degré ; pour un produit et l’antécédent $0$, une équation produit nul. La courbe donne une idée de la réponse, le calcul la rend exacte.',
  // ── what is written, the short check, support and extension ──
  written: [
    `Chercher un antécédent de $b$ par $f$, c’est résoudre $f(x) = b$, en défaisant la dernière étape d’abord : $8x + 5 = 61$, $8x = 56$, $x = ${FACTS.squash}$.`,
    `Un produit est nul quand l’un de ses facteurs est nul : $(x + 1)(x - 2) = 0$ pour $x = ${FACTS.zeros[0]}$ et pour $x = ${FACTS.zeros[1]}$, les deux antécédents de $0$.`,
    `Pour vérifier un antécédent lu sur une courbe, on calcule l’image du nombre lu : $r(3{,}5) = ${String(FACTS.kayakRead).replace('.', '{,}')}$, la lecture n’est pas exacte.`,
  ],
  exit: [
    {
      q: 'Soit $f : x \\mapsto 7x - 6$. Trouve l’antécédent de $50$ par $f$.',
      a: '$7x - 6 = 50$, donc $7x = 56$, donc $x = 8$.',
      check: { a: 7, b: -6, y: 50, x: 8 },
    },
    {
      q: 'Soit $g(x) = (x - 5)(2x + 6)$. Trouve les antécédents de $0$ par $g$.',
      a: '$x - 5 = 0$ ou $2x + 6 = 0$ : les antécédents de $0$ sont $5$ et $-3$.',
      check: {
        factors: [
          [1, -5],
          [2, 6],
        ],
        zeros: [-3, 5],
      },
    },
    {
      q: 'Sur la courbe de $h : x \\mapsto 3x + 2$, Léa lit qu’un antécédent de $20$ est environ $6{,}5$. Vérifie.',
      a: '$h(6{,}5) = 21{,}5$ : la lecture n’est pas exacte. $3x + 2 = 20$ donne $x = 6$.',
      check: { a: 3, b: 2, y: 20, read: 6.5, x: 6 },
    },
  ],
  support: [
    'Écrire la machine en deux étapes, avec des flèches, puis remonter les flèches avec l’opération contraire.',
    'Un produit nul : écrire « ou » entre les deux équations, puis résoudre chacune sur sa ligne.',
    'Une lecture : la remplacer dans l’expression, puis comparer l’image au nombre visé.',
  ],
  extend: [
    'Par la fonction $x \\mapsto x^{2}$, le nombre $-4$ a-t-il un antécédent ?',
    'Trouve les antécédents de $0$ par $x \\mapsto (x - 4)(x + 4)(2x - 1)$.',
    'Par $x \\mapsto 5x + 3$, quel nombre est son propre antécédent ?',
  ],
  extendCheck: { squareMinus4: [], zeros: [-4, 0.5, 4], fixed: -0.75 },
  next: 'Fin du chapitre : sa révision est le « Résumé du chapitre », dont les tableaux s’impriment.',
};
