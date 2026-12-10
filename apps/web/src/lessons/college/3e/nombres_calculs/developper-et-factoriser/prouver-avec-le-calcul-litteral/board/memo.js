/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings, the criteria and the exit ticket have their own.
 * Each opening carries its `figure` (`script.js › slabFigure`): the memo's drawings (`MemoFigures.jsx`) know no slab,
 * and an opening without a figure would draw nothing of its own.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, OPENING, SCRIPT, recipesFigure, slabFigure } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { recipe: R, square: Q, twins: T, pair: P, claim: C, five: F } = BOARD;

/** The numbers of the memo's own examples. */
export const MEMO_FACTS = {
  /** the second opening: think of a number, add 5, double, take 4 away, halve, take the number away: always 3 */
  magic: { add: 5, times: 2, take: 4 },
  /** the third opening: four integers that follow each other — their sum is even, never a multiple of 4 */
  four: 4,
  /** the fourth opening: « n² + n + 11 is always prime » — and n = 10 */
  prime: { plus: 11, breaks: 10 },
  /** the exit ticket: run 5(x + 6) with −2; break « 4x ≥ x + 9 »; three even integers that follow each other */
  exit: { times: 5, add: 6, try: -2, claim: { times: 4, plus: 9, breaks: 0 }, evens: 3 },
};
const { magic: M, four: N4, prime: Pr, exit: X } = MEMO_FACTS;
/** The trick, run with x: ((x + 5) × 2 − 4) ÷ 2 − x. */
const M_OUT = (M.add * M.times - M.take) / M.times;
const PR_AT = Pr.breaks * Pr.breaks + Pr.breaks + Pr.plus;
const X_RUN = X.times * (X.try + X.add);

/** The opening situations a teacher may choose from, each drawn. */
const OPENINGS = [
  {
    // the board's own opening: its `situation` step, word for word — the yard's two recipes, agreeing for 2 and 5
    id: 'deux-recettes',
    kind: 'slabs',
    board: true,
    title: OPEN_STEP.title,
    figure: recipesFigure(
      OPENING,
      `Recette A : un rectangle de côtés x et x + ${OPENING.a.add} ; recette B : un carré de côté x + ${OPENING.b.add}, son coin de ${OPENING.b.add} sur ${OPENING.b.add} retiré`,
    ),
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: `C’est la situation de la leçon au tableau, celle qui ouvre le monde de l’élève : deux essais pareils (${OPENING.sides.join(' et ')}) ne prouvent rien ; la lettre, si : $x(x + ${OPENING.a.add}) = x^{2} + ${FACTS.opening.a[1]}x$ et $(x + ${OPENING.b.add})^{2} - ${OPENING.b.take} = x^{2} + ${FACTS.opening.b[1]}x$.`,
    expect: `Beaucoup concluent « oui » après les côtés ${OPENING.sides.join(' et ')} (${FACTS.opening.runs.map(([u]) => u).join(' et ')} des deux côtés) : demandez combien d’essais il faudrait pour en être sûr.`,
  },
  {
    id: 'recettes',
    kind: 'slabs',
    board: false,
    title: 'Une recette pour compter les dalles',
    figure: SCRIPT.steps.find((s) => s.id === 'recette').figure,
    story: `Une recette du chantier : choisir un nombre, lui ajouter ${R.add}, multiplier le résultat par ${R.times}, soustraire ${R.take}. Le client choisit ${R.try}.`,
    ask: 'Combien de dalles la recette donne-t-elle ? Et pour un nombre $x$ quelconque ?',
    why: `Le premier essai de la leçon au tableau : $${R.times}(x + ${R.add}) - ${R.take} = ${R.times}x + ${FACTS.recipe.out[1]}$, et $${R.times} \\times ${R.try} + ${FACTS.recipe.out[1]} = ${FACTS.recipe.run}$.`,
    expect: `Beaucoup écrivent $${R.times}x + ${R.add} - ${R.take}$ : la multiplication ne porte plus sur tout le résultat, et ils trouvent ${FACTS.recipe.slip}.`,
  },
  {
    id: 'tour-de-magie',
    kind: 'slabs',
    board: false,
    title: 'Un tour de magie',
    figure: slabFigure(
      [
        [
          ['strip', 1],
          ['unit', M.add],
        ],
        [
          ['strip', 1],
          ['unit', M.add],
        ],
        [['unit', M.take, true]],
      ],
      `Deux fois une bande et ${M.add} petites dalles, puis ${M.take} petites dalles à retirer`,
    ),
    story: `« Pense à un nombre, ajoute ${M.add}, multiplie par ${M.times}, retire ${M.take}, divise par ${M.times}, retire le nombre pensé : tu trouves ${M_OUT}. »`,
    ask: 'Le tour marche-t-il toujours ? Comment en être sûr ?',
    why: `$((x + ${M.add}) \\times ${M.times} - ${M.take}) \\div ${M.times} - x = x + ${M_OUT} - x = ${M_OUT}$ : la lettre prouve ce que dix essais ne prouvent pas.`,
    expect: 'Les élèves essaient plusieurs nombres et se disent convaincus ; peu pensent seuls à la lettre.',
  },
  {
    id: 'quatre-entiers',
    kind: 'slabs',
    board: false,
    title: 'Quatre entiers qui se suivent',
    figure: slabFigure(
      Array.from({ length: N4 }, (_, i) =>
        i
          ? [
              ['strip', 1],
              ['unit', i],
            ]
          : [['strip', 1]],
      ),
      `${N4} rangées : une bande dans chacune, puis 0, 1, 2 et 3 petites dalles`,
    ),
    story: `On additionne ${N4} entiers qui se suivent, plusieurs fois, avec des départs différents.`,
    ask: 'Que remarquez-vous sur la somme ? Est-ce toujours vrai ?',
    why: `$n + (n + 1) + (n + 2) + (n + 3) = 4n + 6 = 2(2n + 3)$ : toujours paire ; et $4n + 6$ laisse 2 dans la division par 4, jamais un multiple de 4.`,
    expect: 'Certains annoncent « un multiple de 4 » par analogie avec trois entiers et un multiple de 3.',
  },
  {
    id: 'affirmation',
    kind: 'slabs',
    board: false,
    title: 'Une phrase à faire tomber',
    figure: slabFigure(
      [
        [
          ['sq', 1],
          ['strip', 1],
          ['unit', Pr.plus],
        ],
      ],
      `Un grand carré, une bande et ${Pr.plus} petites dalles`,
    ),
    story: `Un élève affirme : « Pour tout entier $n$, $n^{2} + n + ${Pr.plus}$ est un nombre premier. » Il l’a vérifié de 0 à 5.`,
    ask: 'A-t-il prouvé sa phrase ? Cherchez un entier qui la fait tomber.',
    why: `Avec $n = ${Pr.breaks}$ : $${Pr.breaks}^{2} + ${Pr.breaks} + ${Pr.plus} = ${PR_AT} = ${Pr.plus} \\times ${Pr.plus}$ : un seul contre-exemple suffit.`,
    expect: 'Beaucoup vérifient encore quelques nombres et concluent que la phrase est vraie.',
  },
];

export const MEMO = frAll({
  title: 'Prouver avec des lettres : programmes de calcul',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève traduit un programme de calcul par une expression, prouve que deux programmes donnent toujours le même résultat, réfute une affirmation par un contre-exemple et écrit des entiers qui se suivent avec $n$.',
    idea: 'Des essais ne prouvent rien : une expression développée et réduite prouve pour tous les nombres ; un seul nombre qui ne marche pas suffit à réfuter.',
    trap: `Oublier la parenthèse ($${R.times}x + ${R.add}$ au lieu de $${R.times}(x + ${R.add})$), croire que trois essais réussis prouvent, ou qu’un contre-exemple ne suffit pas.`,
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Pourquoi écrit-on $${R.times}(x + ${R.add}) - ${R.take}$ et non $${R.times}x + ${R.add} - ${R.take}$ ?`,
      `Pourquoi deux essais pareils ne prouvent-ils pas que $x(x + ${T.add})$ et $(x + ${T.half})^{2} - ${T.half ** 2}$ sont égaux ?`,
      `Que suffit-il de montrer pour qu’une phrase « toujours vraie » tombe ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Traduit un programme de calcul par une expression, avec les parenthèses.',
      see: `« Ajouter ${R.add}, multiplier par ${R.times}, soustraire ${R.take} » : $${R.times}(x + ${R.add}) - ${R.take} = ${R.times}x + ${FACTS.recipe.out[1]}$.`,
    },
    {
      can: 'Prouve que deux programmes donnent toujours le même résultat, en développant et en réduisant.',
      see: `$${P.times}(x + ${P.add}) - ${P.twice}x = x + ${FACTS.pair.out[1]}$.`,
    },
    {
      can: 'Réfute une affirmation avec un seul contre-exemple, calculé des deux côtés.',
      see: `« $x^{2} + ${C.square}$ et $${C.times}x$ sont toujours égaux » : avec 1, $${1 + C.square} \\neq ${C.times}$.`,
    },
    {
      can: 'Écrit des entiers qui se suivent avec $n$ et prouve une propriété de leur somme.',
      see: `$n + (n + 1) + (n + 2) + (n + 3) + (n + 4) = ${F.count}n + ${FACTS.five.sum[1]} = ${F.count}(n + 2)$.`,
    },
  ],
  stands:
    'La simple et la double distributivité, la réduction d’une expression et le calcul d’une expression pour une valeur. Le programme de calcul est connu depuis la 4e ; la preuve, le contre-exemple et les entiers écrits avec $n$ sont nouveaux.',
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
      watch: 'Le calcul d’une expression pour une valeur négative : si la classe hésite, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'La distributivité et la réduction : $3(x + 4) - 2x$ doit devenir $x + 12$ sans hésiter.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe fait tourner des recettes, compare celles de deux apprentis, fait tomber des phrases et range des entiers en rangées ; puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez les dalles et les calculs répondre.',
      class:
        'Les élèves calculent avec un nombre, puis écrivent avec une lettre ; ils cherchent le nombre qui fait tomber une phrase ; ensuite seulement la règle prend son nom.',
      watch:
        'L’élève qui dit « ça marche pour 1 et 4, donc c’est vrai » : demandez-lui ce qui se passe pour 100 ou pour $-7$.',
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
      says: `« La recette, c’est $${R.times}(x + ${R.add}) - ${R.take}$, soit $${R.times}x + ${FACTS.recipe.out[1]}$ ».`,
      assess: `Avec ${R.try}, retrouves-tu ${FACTS.recipe.run} ?`,
      advance: 'Écris une recette qui donne toujours le nombre de départ.',
    },
    {
      kind: 'right',
      says: `« Avec 1, $1 + ${C.square} = ${1 + C.square}$ et $${C.times} \\times 1 = ${C.times}$ : la phrase tombe ».`,
      assess: 'Faut-il chercher un deuxième nombre ?',
      advance: 'Pour quels nombres la phrase marche-t-elle ?',
    },
    {
      kind: 'miss',
      says: `« La recette donne $${R.times}x + ${R.add} - ${R.take}$ ».`,
      assess: `Fais tourner la recette avec ${R.try} : trouves-tu ${FACTS.recipe.slip} ?`,
      advance: `Sur quoi porte « multiplier par ${R.times} » ?`,
    },
    {
      kind: 'miss',
      says: `« Avec ${T.tried[0]} et ${T.tried[1]}, Léna et Hugo trouvent pareil : c’est prouvé ».`,
      assess: 'Et pour un nombre que personne n’a essayé ?',
      advance: 'Développe les deux recettes : que trouves-tu ?',
    },
    {
      kind: 'miss',
      says: `« La phrase marche avec ${C.agree[0]} et ${C.agree[1]}, donc elle est vraie ».`,
      assess: 'As-tu essayé tous les nombres ?',
      advance: 'Essaie 1 : que donnent les deux côtés ?',
    },
    {
      kind: 'miss',
      says: '« Trois entiers qui se suivent, c’est $n$, $m$ et $p$ ».',
      assess: 'Quel lien y a-t-il entre le premier et le deuxième ?',
      advance: 'Écris le deuxième avec $n$ seulement.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis la recette avec ${R.try}, puis avec $x$ : $${R.times}(x + ${R.add}) - ${R.take}$.`,
    `Puis la recette au carré : $(x - ${Q.take})^{2}$, la parenthèse avant le carré.`,
    `Puis Léna et Hugo : deux essais pareils, puis la preuve en développant.`,
    `Puis les phrases « toujours vraies » : un nombre qui en fait tomber une suffit.`,
    `Enfin les rangées : $${F.count}$ entiers qui se suivent, puis deux impairs, écrits avec $n$.`,
  ],
  connect:
    'Une lettre remplace TOUS les nombres à la fois : c’est pourquoi une expression réduite prouve, et pourquoi un seul nombre qui ne marche pas suffit à réfuter.',
  // ── what is written, the short check, support and extension ──
  written: [
    'Un programme de calcul se traduit par une expression : chaque étape agit sur tout le résultat précédent, d’où les parenthèses.',
    'Des essais ne prouvent pas. Pour prouver que deux programmes donnent toujours le même résultat, on développe et on réduit les deux expressions : si elles sont égales, c’est vrai pour tous les nombres.',
    'Pour prouver qu’une affirmation n’est pas toujours vraie, un seul contre-exemple suffit.',
    'Des entiers qui se suivent s’écrivent $n$, $n + 1$, $n + 2$… Par exemple : $n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$, un multiple de 3.',
  ],
  exit: [
    {
      q: `Calcule $${X.times}(x + ${X.add})$ pour $x = ${X.try}$.`,
      a: `$${X.times} \\times (${X.try} + ${X.add}) = ${X.times} \\times ${X.try + X.add} = ${X_RUN}$.`,
    },
    {
      q: `Montre que la phrase « pour tout nombre $x$, $${X.claim.times}x \\geq x + ${X.claim.plus}$ » ne tient pas.`,
      a: `Avec $x = ${X.claim.breaks}$ : $${X.claim.times} \\times ${X.claim.breaks} = ${X.claim.times * X.claim.breaks}$ et $${X.claim.breaks} + ${X.claim.plus} = ${X.claim.breaks + X.claim.plus}$ : un contre-exemple.`,
    },
    {
      q: `Prouve que la somme de ${X.evens} entiers pairs qui se suivent est un multiple de 6.`,
      a: '$2n + (2n + 2) + (2n + 4) = 6n + 6 = 6(n + 1)$.',
    },
  ],
  support: [
    'Faire tourner chaque recette avec un nombre avant de l’écrire avec $x$.',
    'Écrire chaque étape sur une ligne, avec sa parenthèse.',
    'Pour une phrase « toujours vraie », essayer 0, 1, un négatif et un grand nombre.',
  ],
  extend: [
    `Invente un tour de magie qui donne toujours ${M_OUT + 4}, et prouve-le.`,
    'Prouve que la somme de deux entiers impairs qui se suivent est un multiple de 4, puis cherche ce qu’il en est de trois.',
    'Montre que le produit de deux entiers qui se suivent est toujours pair.',
  ],
  next: 'Fin du chapitre : sa révision est le « Résumé du chapitre », dont les tableaux s’impriment.',
});
