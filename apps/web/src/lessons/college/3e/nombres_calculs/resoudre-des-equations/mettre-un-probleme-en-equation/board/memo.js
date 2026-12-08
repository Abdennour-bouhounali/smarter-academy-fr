/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the other openings, the exit ticket and the extension have their own.
 * Each opening CARRIES its figure (a tape diagram, drawn by the practice space's StatementFigure — `MemoFigures.jsx`).
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, FIGURES, ISLAND, SCRIPT } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { partage: S, balance: B, livres: L, patinoire: P } = BOARD;

/** The two openings the board does not play — with their own numbers. */
export const MEMO_BOARD = {
  /** a card at 30 € then 2 € a session, or 7 € a session: 7x = 2x + 30 */
  abonnement: { each: 7, card: 30, then: 2 },
  /** a rectangle 7 cm longer than wide, 50 cm around: 2(x + x + 7) = 50 */
  rectangle: { more: 7, perimeter: 50 },
};
const { abonnement: A, rectangle: Rc } = MEMO_BOARD;

/** The board's opening, the island's own (`script.js › ISLAND`): what each pan holds, never the basket's weight. */
const OPEN_SLIP = (ISLAND.d - ISLAND.b) / ISLAND.a; // 2 kg taken off both pans, the basket of the other pan forgotten
const OPENINGS = [
  {
    id: 'awa',
    kind: 'tape',
    board: true,
    title: OPEN_STEP.title,
    figure: {
      kind: 'tape',
      parts: [{ label: `${ISLAND.a} paniers` }, { label: `${ISLAND.b} kg`, value: ISLAND.b }],
      whole: { label: `${ISLAND.c} panier et ${ISLAND.d} kg` },
      ariaLabel: 'Ce que porte chaque plateau de la balance d’Awa',
    },
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle du monde de l’élève : une lettre pour le poids d’un panier, puis deux plateaux qui pèsent autant.',
    expect: `Certains retirent les ${ISLAND.b} kg mais oublient le panier du second plateau et trouvent ${OPEN_SLIP} kg ; en retirant aussi un panier de chaque côté, $${ISLAND.a - ISLAND.c}x = ${ISLAND.d - ISLAND.b}$ : un panier pèse ${FACTS.situation.x} kg.`,
  },
  {
    id: 'partage',
    kind: 'tape',
    board: false,
    title: 'Un partage entre deux frères',
    figure: FIGURES.partage,
    story: `Deux frères ont ensemble ${S.total} €. L’aîné a ${S.more} € de plus que le cadet.`,
    ask: 'Combien d’euros a chacun ? Quelle lettre choisir, et pour quoi ?',
    why: 'C’est la première station de la leçon au tableau : le schéma montre deux parts qui font le tout, et la lettre désigne la plus petite.',
    expect: `Beaucoup partagent ${S.total} en deux et trouvent ${FACTS.partage.half} € ; d’autres retirent ${S.more} et oublient de partager. Le cadet a ${FACTS.partage.x} €, l’aîné ${FACTS.partage.elder} €.`,
  },
  {
    id: 'abonnement',
    kind: 'tape',
    board: false,
    title: 'Deux tarifs à la piscine',
    figure: {
      kind: 'tape',
      parts: [{ label: `carte ${A.card} €`, value: A.card }, { label: `${A.then} € par séance` }],
      whole: { label: `${A.each} € par séance` },
      ariaLabel: 'Les deux tarifs de la piscine, qui coûtent la même somme',
    },
    story: `À la piscine, une séance coûte ${A.each} €. Avec une carte à ${A.card} €, la séance ne coûte plus que ${A.then} €.`,
    ask: 'Pour combien de séances les deux tarifs coûtent-ils la même somme ?',
    why: `Les deux membres sont des prix : $${A.each}x = ${A.then}x + ${A.card}$, donc $${A.each - A.then}x = ${A.card}$ et $x = ${A.card / (A.each - A.then)}$ séances.`,
    expect: `Certains écrivent $${A.each}x = ${A.card} + ${A.then}$ en oubliant que les ${A.then} € se paient à chaque séance.`,
  },
  {
    id: 'rectangle',
    kind: 'tape',
    board: false,
    title: 'Le tour d’un rectangle',
    figure: {
      kind: 'tape',
      parts: [{ label: 'x' }, { label: `x + ${Rc.more}` }, { label: 'x' }, { label: `x + ${Rc.more}` }],
      whole: { label: `${Rc.perimeter} cm`, value: Rc.perimeter },
      ariaLabel: `Les quatre côtés d’un rectangle mis bout à bout, qui font ${Rc.perimeter} centimètres`,
    },
    story: `La longueur d’un rectangle dépasse sa largeur de ${Rc.more} cm. Son périmètre est ${Rc.perimeter} cm.`,
    ask: 'Quelles sont les dimensions du rectangle ?',
    why: `Les quatre côtés bout à bout : $2(x + x + ${Rc.more}) = ${Rc.perimeter}$, soit $4x + ${2 * Rc.more} = ${Rc.perimeter}$ et $x = 9$ ; le rectangle mesure 9 cm sur 16 cm.`,
    expect: `Beaucoup n’ajoutent que deux côtés et trouvent $2x + ${Rc.more} = ${Rc.perimeter}$ : demandez-leur de faire le tour du rectangle avec le doigt.`,
  },
];

export const MEMO = frAll({
  title: 'Mettre un problème en équation',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève choisit une inconnue et traduit un énoncé par une équation, la résout en faisant la même opération sur les deux membres (parenthèses développées d’abord), vérifie la valeur trouvée et répond à la question posée par une phrase.',
    idea: 'L’inconnue est le nombre que l’on cherche, écrit avec une lettre ; l’équation dit que deux quantités sont égales. Ce que l’on fait à un membre, on le fait à l’autre. Une valeur trouvée se teste dans les deux membres, puis on répond à la question.',
    trap: 'Oublier les parenthèses quand toute une somme est multipliée, faire passer un terme de l’autre côté sans changer l’opération, ou s’arrêter à la valeur de $x$ sans répondre à la question.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Deux frères ont ensemble ${S.total} €, l’aîné a ${S.more} € de plus : quelle lettre choisir, et quelle égalité écrire ?`,
      `Sur la balance, que retire-t-on des deux plateaux pour trouver le poids d’un carton ?`,
      `On trouve $x = ${FACTS.patinoire.x}$ : comment être sûr, et que répondre à « combien coûtent deux entrées » ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Écrit ce que désigne sa lettre, puis l’égalité de deux quantités de l’énoncé.',
      see: `« Le cadet a $x$ € » ; $x + (x + ${S.more}) = ${S.total}$.`,
      check: { a: 2, b: S.more, c: 0, d: S.total, x: FACTS.partage.x },
    },
    {
      can: 'Résout une équation qui a l’inconnue dans les deux membres, en écrivant chaque étape.',
      see: `$${B.a}x + ${B.b} = x + ${B.d}$, puis $2x + ${B.b} = ${B.d}$, puis $2x = ${FACTS.balance.two}$, donc $x = ${FACTS.balance.x}$.`,
      check: { a: B.a, b: B.b, c: B.c, d: B.d, x: FACTS.balance.x },
    },
    {
      can: 'Teste la valeur trouvée dans les deux membres et répond à la question par une phrase.',
      see: `$${P.a} \\times ${FACTS.patinoire.x} + ${P.b} = ${FACTS.patinoire.value}$ et $${P.c} \\times ${FACTS.patinoire.x} - ${-P.d} = ${FACTS.patinoire.value}$ ; « Deux entrées coûtent ${FACTS.patinoire.asked} €. »`,
      check: { a: P.a, b: P.b, c: P.c, d: P.d, x: FACTS.patinoire.x, asked: FACTS.patinoire.asked },
    },
  ],
  stands:
    'Introduire une lettre pour une valeur inconnue et résoudre une équation du premier degré, appris en 4e ; développer une expression, vu dans l’unité « Développer et factoriser ». La leçon les réinvestit dans des problèmes plus variés.',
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
      watch: 'Une équation à une étape : si la moitié de la classe hésite, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Développer $3(x + 4)$ : chaque terme de la parenthèse est multiplié.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe nomme ce qu’elle cherche, écrit l’égalité, la résout et la vérifie ; puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez le schéma et la balance répondre.',
      class:
        'Les élèves choisissent une carte, la justifient par l’énoncé ou par un calcul, puis voient la vérification ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui « fait passer » un terme : demandez-lui ce qu’il retire des deux plateaux.',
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
      says: `« J’appelle $x$ ce qu’a le cadet ; l’aîné a $x + ${S.more}$ ».`,
      assess: 'Pourquoi la lettre désigne-t-elle le cadet plutôt que l’aîné ?',
      advance: 'Écris l’égalité si la lettre désigne l’aîné. Trouves-tu le même partage ?',
    },
    {
      kind: 'right',
      says: `« J’enlève un carton de chaque plateau, puis ${B.b} kg : $2x = ${FACTS.balance.two}$ ».`,
      assess: 'La balance reste-t-elle en équilibre après chaque geste ?',
      advance: 'Et si l’on enlevait d’abord les kilos ? Arrive-t-on au même résultat ?',
    },
    {
      kind: 'miss',
      says: `« Le cadet a ${FACTS.partage.half} €, la moitié de ${S.total} ».`,
      assess: `Alors l’aîné a-t-il ${S.more} € de plus que lui ?`,
      advance: 'Dessine les deux parts sur le schéma, puis écris l’égalité.',
    },
    {
      kind: 'miss',
      says: `« Le triple de $x$ plus ${BOARD.rubans.plus} : $3x + ${BOARD.rubans.plus} = ${BOARD.rubans.total}$ ».`,
      assess: 'Chaque ruban a-t-il les 5 cm de plus, ou un seul ?',
      advance: 'Mets des parenthèses autour de ce qui est triplé.',
    },
    {
      kind: 'miss',
      says: `« $${L.k}(x - ${L.minus})$, c’est $${L.k}x - ${L.minus}$ », et il trouve $x = ${FACTS.livres.forgot}$.`,
      assess: 'Combien de bons les quatre amis utilisent-ils ?',
      advance: 'Développe en multipliant chaque terme de la parenthèse.',
    },
    {
      kind: 'miss',
      says: `« La réponse est ${FACTS.patinoire.x} ».`,
      assess: 'Que demande la question : une entrée ou deux ?',
      advance: 'Écris une phrase qui répond à la question posée.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis le partage de ${S.total} € : une lettre pour la plus petite part, l’autre s’écrit avec elle.`,
    'Puis les trois rubans : toute la somme est triplée, les parenthèses sont nécessaires.',
    `Puis la balance : on retire la même chose des deux plateaux jusqu’à $x = ${FACTS.balance.x}$.`,
    'Puis les quatre livres : on développe, puis la même opération des deux côtés.',
    'Enfin la patinoire : on teste la valeur, puis on répond à la question posée.',
  ],
  connect:
    'Une équation est une balance : les deux membres sont deux quantités égales de l’énoncé. Résoudre, c’est garder la balance en équilibre en faisant la même opération des deux côtés ; vérifier, c’est peser à nouveau avec la valeur trouvée.',
  // ── what is written, the short check, support and extension ──
  written: [
    'On choisit l’inconnue : $x$ est le nombre que l’on cherche, et on l’écrit en phrase. L’équation dit que deux quantités de l’énoncé sont égales : $x + (x + 18) = 86$.',
    'On résout en faisant la même opération sur les deux membres, après avoir développé les parenthèses : $3x + 12 = x + 40$ donne $2x = 28$, donc $x = 14$.',
    'On teste la valeur dans les deux membres, puis on répond à la question par une phrase : $3 \\times 15 + 9 = 54$ et $5 \\times 15 - 21 = 54$ ; deux entrées coûtent 30 €.',
  ],
  exit: [
    {
      q: 'Le double d’un nombre, augmenté de 9, vaut 41. Écris l’équation, puis trouve le nombre.',
      a: '$2x + 9 = 41$, donc $2x = 32$ et $x = 16$.',
      check: { a: 2, b: 9, c: 0, d: 41, x: 16 },
    },
    {
      q: 'Résous $6x - 5 = 2x + 19$.',
      a: '$4x - 5 = 19$, puis $4x = 24$, donc $x = 6$.',
      check: { a: 6, b: -5, c: 2, d: 19, x: 6 },
    },
    {
      q: 'Trois places de concert et 12 € de parking coûtent autant que cinq places payées avec un bon de 20 €. Combien coûtent quatre places ?',
      a: '$3x + 12 = 5x - 20$, donc $x = 16$ ; on vérifie : $60 = 60$. Quatre places coûtent 64 €.',
      check: { a: 3, b: 12, c: 5, d: -20, x: 16, asked: 64 },
    },
  ],
  support: [
    'Écrire d’abord en mots ce que désigne la lettre, puis chaque quantité de l’énoncé avec cette lettre.',
    'Dessiner la balance : à chaque ligne, écrire à côté ce que l’on retire ou ajoute des deux côtés.',
    'Pour vérifier, calculer les deux membres sur deux lignes séparées, avec la valeur trouvée.',
  ],
  extend: [
    'Trouve trois nombres entiers consécutifs dont la somme vaut 141.',
    'Pour quelle valeur de $a$ l’équation $ax + 5 = 2x + 5$ est-elle vraie pour tous les nombres $x$ ?',
    'Écris un problème dont l’équation est $4x + 3 = 2x + 15$, puis résous-le.',
  ],
  extendCheck: { consecutiveFirst: 46, everyX: 2, ownEquation: 6 },
  next: 'La séance suivante : « Résoudre une équation produit nul » — quand un produit vaut zéro.',
});
