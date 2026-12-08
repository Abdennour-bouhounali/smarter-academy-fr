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

const { atelier: A, image: I, programme: PR, ecran: EC, prixConnu: PC } = BOARD;

/** The openings' own numbers. */
export const OPEN = {
  /** an electric scooter: 1 € to unlock, then 0,25 € a minute; 20 minutes */
  trottinette: { unlock: 1, perMin: 0.25, min: 20 },
  /** a programme: choose 5, multiply by 3, then subtract 4 */
  programme: { start: 5, times: 3, minus: 4 },
};
const T = OPEN.trottinette;
const P2 = OPEN.programme;
const scooter = T.perMin * T.min + T.unlock;
const prog2 = P2.start * P2.times - P2.minus;

const OPENINGS = [
  // the board's opening: its `situation` step, the student's own meal kiosk (`script.js › OPENING`) — the ticket unknown
  {
    id: 'borne',
    kind: 'tape',
    board: true,
    title: OPEN_STEP.title,
    figure: {
      kind: 'tape',
      parts: [
        { label: `${OPENING.perMenu} × ${OPENING.menus}`, value: OPENING.perMenu * OPENING.menus },
        { label: String(OPENING.delivery), value: OPENING.delivery },
      ],
      whole: { label: '?', unknown: true },
      ariaLabel: `Schéma en barre du ticket : ${OPENING.perMenu} euros par menu pour ${OPENING.menus} menus, puis ${OPENING.delivery} euros de livraison.`,
    },
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle de la galerie de l’élève : un nombre de menus entre dans la borne, un prix en sort.',
    expect: `La plupart trouvent $${OPENING.ticket}$ € ; certains ajoutent d’abord la livraison et calculent $${OPENING.perMenu} \\times (${OPENING.menus} + ${OPENING.delivery}) = ${OPENING.perMenu * (OPENING.menus + OPENING.delivery)}$.`,
  },
  {
    id: 'atelier',
    kind: 'tape',
    board: false,
    title: 'Le ticket de l’atelier',
    figure: {
      kind: 'tape',
      parts: [
        { label: `${A.a} × ${I.x}`, value: A.a * I.x },
        { label: String(A.b), value: A.b },
      ],
      whole: { label: '?', unknown: true },
      ariaLabel: `Schéma en barre du ticket : ${A.a} euros par heure pendant ${I.x} heures, puis ${A.b} euros d’argile.`,
    },
    story: `À l’atelier de poterie, la borne compte $${A.a}$ € par heure, puis $${A.b}$ € pour l’argile. Clara reste $${I.x}$ heures.`,
    ask: 'Quel ticket va sortir ? Et si on connaît le ticket, retrouve-t-on les heures ?',
    why: 'La première question du tableau, avec d’autres nombres : un nombre entre dans la borne, un prix en sort. La seconde question prépare les deux mots de la fin.',
    expect: `La plupart trouvent $${FACTS.image}$ ; certains collent le $${A.a}$ au $${I.x}$ et écrivent $${A.a}${I.x} + ${A.b}$, d’autres ajoutent d’abord : $${A.a} \\times (${I.x} + ${A.b})$.`,
  },
  {
    id: 'trottinette',
    kind: 'tape',
    board: false,
    title: 'La trottinette en libre-service',
    figure: {
      kind: 'tape',
      parts: [
        { label: '0,25 × 20', value: T.perMin * T.min },
        { label: '1', value: T.unlock },
      ],
      whole: { label: '?', unknown: true },
      ariaLabel: 'Schéma en barre du trajet : 0,25 euro par minute pendant 20 minutes, puis 1 euro pour déverrouiller.',
    },
    story:
      'Une trottinette en libre-service coûte $1$ € pour la déverrouiller, puis $0{,}25$ € par minute. Inès roule $20$ minutes.',
    ask: 'Combien paie-t-elle ? Deux trajets de $10$ minutes coûtent-ils autant ?',
    why: 'Un nombre décimal dans l’expression $0{,}25x + 1$ : le calcul d’une image reste le même. La seconde question montre que le $1$ € se paie à chaque trajet.',
    expect:
      'Ils trouvent $6$ € pour $20$ minutes ; pour deux trajets de $10$ minutes, $3{,}50$ € chacun, soit $7$ € : un euro de plus.',
  },
  {
    id: 'programme',
    kind: 'tape',
    board: false,
    title: 'Un programme de calcul',
    figure: {
      kind: 'tape',
      parts: [
        { label: '?', unknown: true },
        { label: String(P2.minus), value: P2.minus },
      ],
      whole: { label: `${P2.times} × ${P2.start}`, value: P2.times * P2.start },
      ariaLabel: `Schéma en barre : ${P2.times} fois ${P2.start}, dont on retire ${P2.minus}.`,
    },
    story: `Choisir un nombre ; le multiplier par $${P2.times}$ ; soustraire $${P2.minus}$. Léo choisit $${P2.start}$.`,
    ask: 'Quel résultat obtient-il ? Comment écrire ce programme pour un nombre $x$ ?',
    why: `Le programme est une fonction : $x \\mapsto ${P2.times}x - ${P2.minus}$. Le schéma montre ce qu’on retire du produit.`,
    expect: `Ils trouvent $${prog2}$ ; certains soustraient d’abord et écrivent $${P2.times} \\times (${P2.start} - ${P2.minus})$.`,
  },
];

export const MEMO = {
  title: 'Qu’est-ce qu’une fonction ? Image et antécédent',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève calcule l’image d’un nombre par une fonction donnée par une expression ou un programme de calcul, l’écrit avec la notation $f(x)$, et dit une égalité comme $c(8) = 62$ avec les mots image et antécédent.',
    idea: 'Une fonction associe à chaque nombre un seul nombre. On remplace $x$ par le nombre, puis on calcule : c’est son image. L’égalité $c(8) = 62$ se lit « $62$ est l’image de $8$ par $c$ » et « $8$ est un antécédent de $62$ par $c$ ».',
    trap: 'Coller le coefficient au nombre ($7x$ pour $x = 5$ lu $75$), faire les étapes d’un programme dans le désordre, échanger dans $c(3) = 27$ le nombre qui entre et celui qui sort, échanger image et antécédent.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `L’atelier compte $${A.a}$ € par heure, puis $${A.b}$ € d’argile : quel ticket pour $${I.x}$ heures ?`,
      `Dans $c(${EC.x}) = ${FACTS.screen}$, quel nombre est entré dans la borne ? Lequel en est sorti ?`,
      `Le ticket affiche $${PC.target}$ € : combien d’heures, et comment le dire avec les deux mots ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Calcule l’image d’un nombre par une fonction donnée par une expression ou par un programme de calcul.',
      see: `Il écrit $c(${I.x}) = ${A.a} \\times ${I.x} + ${A.b} = ${FACTS.image}$, et $(${PR.start} + ${PR.add}) \\times ${PR.times} = ${FACTS.programme}$ pour le programme.`,
      check: { a: A.a, b: A.b, x: I.x, image: FACTS.image, programme: FACTS.programme },
    },
    {
      can: 'Écrit avec la notation $f(x)$ le nombre qui entre et celui qui sort, et sait qu’un nombre n’a qu’une image.',
      see: `Il écrit $c(${EC.x}) = ${FACTS.screen}$, jamais $c(${FACTS.screen}) = ${EC.x}$, et $c : x \\mapsto ${FACTS.expr}$.`,
      check: { a: A.a, b: A.b, x: EC.x, image: FACTS.screen },
    },
    {
      can: 'Dit une égalité $f(a) = b$ avec les mots image et antécédent, dans les deux sens.',
      see: `« $${PC.target}$ est l’image de $${FACTS.prixConnu}$ par $c$ » et « $${FACTS.prixConnu}$ est un antécédent de $${PC.target}$ par $c$ ».`,
      check: { a: A.a, b: A.b, x: FACTS.prixConnu, image: PC.target },
    },
  ],
  stands:
    'Le calcul d’une expression pour une valeur de la lettre, avec les priorités (5e), et la formule qui exprime une grandeur en fonction d’une autre (4e). La notion de fonction, la notation $f(x)$ et les mots image et antécédent sont nouveaux.',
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
        'Les priorités et le signe $\\times$ caché dans $7x$ : si la moitié de la classe s’y trompe, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Une expression calculée pour une valeur : la multiplication avant l’addition.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe calcule les tickets de la borne, le tableau les vérifie, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez le schéma et le calcul répondre.',
      class:
        'Les élèves choisissent un ticket, un nombre ou un prix, écrivent le calcul au tableau, puis la règle prend son nom.',
      watch:
        'L’élève qui donne un prix sans écrire le calcul : demandez-lui l’égalité complète, du nom $c$ au résultat.',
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
      says: `« $c(${I.x}) = ${A.a} \\times ${I.x} + ${A.b} = ${FACTS.image}$ ».`,
      assess: 'Pourquoi la multiplication passe-t-elle avant l’addition ?',
      advance: `Et pour $${I.x}$ heures et demie ? Écris le calcul.`,
    },
    {
      kind: 'right',
      says: `« J’ai essayé $${FACTS.prixConnu}$ : $c(${FACTS.prixConnu}) = ${PC.target}$, donc il faut $${FACTS.prixConnu}$ heures ».`,
      assess: 'Comment as-tu choisi le premier nombre à essayer ?',
      advance: 'Un autre nombre d’heures peut-il donner le même ticket ?',
    },
    {
      kind: 'miss',
      says: `« $c(${I.x}) = ${A.a}${I.x} + ${A.b} = ${A.a * 10 + I.x + A.b}$ ».`,
      assess: `Que veut dire $${A.a}x$ quand $x$ vaut $${I.x}$ ?`,
      advance: 'Écris le signe caché entre le nombre et la lettre, puis calcule.',
    },
    {
      kind: 'miss',
      says: `« $${A.a} \\times (${I.x} + ${A.b}) = ${A.a * (I.x + A.b)}$ ».`,
      assess: 'L’argile se paie-t-elle à chaque heure ?',
      advance: 'Relis l’expression : quelle opération vient en premier ?',
    },
    {
      kind: 'miss',
      says: `« Le programme donne $${PR.start} + ${PR.add} \\times ${PR.times} = ${PR.start + PR.add * PR.times}$ ».`,
      assess: 'Quelle étape le programme donne-t-il en premier ?',
      advance: 'Écris chaque étape sur une ligne, dans l’ordre du programme.',
    },
    {
      kind: 'miss',
      says: `« L’écran écrit $c(${FACTS.screen}) = ${EC.x}$ ».`,
      assess: `Combien coûteraient $${FACTS.screen}$ heures d’atelier ?`,
      advance: 'Qu’est-ce qui entre dans la borne, qu’est-ce qui en sort ?',
    },
    {
      kind: 'miss',
      says: `« $${FACTS.prixConnu}$ est l’image de $${PC.target}$ ».`,
      assess: 'Lequel des deux nombres la borne a-t-elle calculé ?',
      advance: 'Dis la phrase avec « sort » et « entre », puis avec les deux mots.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis le ticket de $${I.x}$ heures : on remplace $x$ par $${I.x}$, la multiplication d’abord.`,
    `Puis le programme : ses étapes dans l’ordre, $(${PR.start} + ${PR.add}) \\times ${PR.times}$.`,
    `Puis l’écran : $c(${EC.x}) = ${FACTS.screen}$, ce qui entre entre parenthèses, et un seul prix pour un nombre d’heures.`,
    `Enfin le prix connu, $${PC.target}$ € : on essaie, on trouve $${FACTS.prixConnu}$, et on le dit avec les deux mots.`,
  ],
  connect:
    'La borne est la fonction : le nombre qui entre est un antécédent, le prix qui sort est son image. Calculer une image, c’est faire tourner la borne ; l’égalité $c(8) = 62$ dit les deux à la fois. Chercher un antécédent en résolvant une équation viendra plus tard.',
  // ── what is written, the short check, support and extension ──
  written: [
    `L’image d’un nombre : on remplace $x$ par ce nombre, puis on calcule. $c(${I.x}) = ${A.a} \\times ${I.x} + ${A.b} = ${FACTS.image}$.`,
    `Une fonction associe à chaque nombre un seul nombre. $c : x \\mapsto ${FACTS.expr}$ ; $c(${EC.x}) = ${FACTS.screen}$ : entre parenthèses ce qui entre, après le signe égal ce qui sort.`,
    `$c(${FACTS.prixConnu}) = ${PC.target}$ : $${PC.target}$ est l’image de $${FACTS.prixConnu}$ par $c$, et $${FACTS.prixConnu}$ est un antécédent de $${PC.target}$ par $c$.`,
  ],
  exit: [
    {
      q: 'Soit $f(x) = 9x - 2$. Calcule $f(3)$.',
      a: '$f(3) = 9 \\times 3 - 2 = 25$.',
      check: { a: 9, b: -2, x: 3, image: 25 },
    },
    {
      q: 'Choisir un nombre, soustraire $3$, puis multiplier par $5$. Écris ce programme avec la notation $x \\mapsto \\ldots$, puis calcule l’image de $7$.',
      a: '$x \\mapsto 5(x - 3)$, et $5 \\times (7 - 3) = 20$.',
      check: { minus: 3, times: 5, x: 7, image: 20 },
    },
    {
      q: 'On sait que $h(6) = 40$. Complète : « $40$ est … de $6$ par $h$ » et « $6$ est … de $40$ par $h$ ».',
      a: '$40$ est l’image de $6$ par $h$ ; $6$ est un antécédent de $40$ par $h$.',
      check: { x: 6, image: 40 },
    },
  ],
  support: [
    'Écrire le signe caché avant de remplacer : $7x = 7 \\times x$, puis $7 \\times 5$.',
    'Un programme de calcul : une étape par ligne, dans l’ordre, avec le résultat de chacune.',
    'Pour les deux mots, une flèche au tableau : le nombre qui entre à gauche, l’image qui sort à droite.',
  ],
  extend: [
    `À l’atelier, combien d’heures donnent un ticket de $125$ € ?`,
    'Quel nombre a la même image par $x \\mapsto 2x + 1$ et par $x \\mapsto 3x - 4$ ?',
    'Par la fonction $x \\mapsto x^{2}$, trouve deux antécédents de $49$. Un nombre peut-il avoir deux images ?',
  ],
  extendCheck: { hours125: 17, sameImage: 5, square49: [-7, 7] },
  next: 'La séance suivante : « Lire une fonction dans un tableau ou sur une courbe ».',
};

/** For the tests: the openings' numbers, computed here. */
export const MEMO_FACTS = { scooter, prog2 };
