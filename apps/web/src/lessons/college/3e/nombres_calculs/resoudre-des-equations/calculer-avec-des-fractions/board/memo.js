/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the other openings, the exit ticket and the extension have their own.
 * Each opening CARRIES its figure (a tape diagram, drawn by the practice space's StatementFigure — `MemoFigures.jsx`).
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { times, write } from '../../../../../../common/gameworld/kit/exact';
import { BOARD, F, FACTS, FIGURES, ISLAND, SCRIPT } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { caisse: C, rouleau: R, recette: P } = BOARD;

/** The two openings the board does not play: a cyclist's ride, a tank emptied twice — with their own numbers. */
export const MEMO_BOARD = {
  velo: { total: 36, morning: '1/3', afternoon: '1/4' },
  cuve: { volume: 600, first: '1/4', then: '2/3' },
};
const { velo: Vl, cuve: Cu } = MEMO_BOARD;

/** The board's opening, the island's own (`script.js › ISLAND`): its tape holds the box, never what is left. */
const OPEN_TRAP = write(times(ISLAND.then, ISLAND.box)); // the second fraction taken of the whole box: the slip
const OPENINGS = [
  {
    id: 'caisse-club',
    kind: 'tape',
    board: true,
    title: OPEN_STEP.title,
    figure: {
      kind: 'tape',
      parts: [{ label: 'maillots' }, { label: 'goûter' }, { label: 'reste', unknown: true }],
      whole: { label: `${ISLAND.box} €`, value: ISLAND.box },
      ariaLabel: `La caisse de ${ISLAND.box} euros : les maillots, le goûter et ce qui reste`,
    },
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle du monde de l’élève : le goûter se prend sur ce qui reste après les maillots, pas sur toute la caisse.',
    expect: `Beaucoup prennent $${F(ISLAND.then)}$ de ${ISLAND.box} € et trouvent ${OPEN_TRAP} € pour le goûter ; après les maillots il ne reste que ${FACTS.situation.rest} €, le goûter coûte ${FACTS.situation.second} €, et il reste ${FACTS.situation.left} €.`,
  },
  {
    id: 'sortie',
    kind: 'tape',
    board: false,
    title: 'Le budget d’une sortie',
    figure: FIGURES.caisse,
    story: `Une classe a ${C.total} € pour une sortie. Elle paie le car avec les $\\dfrac{2}{7}$ de cette somme, puis les entrées avec les $\\dfrac{3}{5}$ de ce qui reste.`,
    ask: 'Combien coûtent les entrées ? Quelle part de la somme représentent-elles ?',
    why: 'C’est la première station de la leçon au tableau : la seconde fraction porte sur ce qui reste, et le schéma montre que le tout a changé.',
    expect: `Beaucoup prennent les $\\dfrac{3}{5}$ de ${C.total} € et trouvent ${FACTS.caisse.trap} € ; le schéma les ramène aux ${FACTS.caisse.rest} € qui restent : ${FACTS.caisse.second} €.`,
  },
  {
    id: 'velo',
    kind: 'tape',
    board: false,
    title: 'Une sortie à vélo',
    figure: {
      kind: 'tape',
      parts: [{ label: 'matin' }, { label: 'après-midi' }, { label: 'reste', unknown: true }],
      whole: { label: `${Vl.total} km`, value: Vl.total },
      ariaLabel: `Un parcours de ${Vl.total} kilomètres : le matin, l’après-midi et ce qui reste`,
    },
    story: `Une cycliste prévoit un parcours de ${Vl.total} km. Elle en fait $\\dfrac{1}{3}$ le matin et $\\dfrac{1}{4}$ l’après-midi.`,
    ask: 'Quelle fraction du parcours a-t-elle faite ? Combien de kilomètres lui reste-t-il ?',
    why: 'Les deux fractions portent cette fois sur le MÊME tout : « en tout » appelle une somme, $\\dfrac{1}{3} + \\dfrac{1}{4} = \\dfrac{7}{12}$, et il reste $\\dfrac{5}{12}$, soit 15 km.',
    expect:
      'Certains multiplient les deux fractions parce qu’elles se suivent ; d’autres ajoutent numérateurs et dénominateurs et trouvent $\\dfrac{2}{7}$.',
  },
  {
    id: 'cuve',
    kind: 'tape',
    board: false,
    title: 'Une cuve vidée deux fois',
    figure: {
      kind: 'tape',
      parts: [{ label: 'lundi' }, { label: 'mardi' }, { label: 'reste', unknown: true }],
      whole: { label: `${Cu.volume} L`, value: Cu.volume },
      ariaLabel: `Une cuve de ${Cu.volume} litres vidée lundi, puis mardi`,
    },
    story: `Une cuve contient ${Cu.volume} L d’eau de pluie. Lundi, on en utilise $\\dfrac{1}{4}$ ; mardi, les $\\dfrac{2}{3}$ de ce qui reste.`,
    ask: 'Combien de litres reste-t-il dans la cuve mercredi ?',
    why: 'Le même schéma que la leçon, avec de plus grands nombres : lundi 150 L, il reste 450 L ; mardi $\\dfrac{2}{3} \\times 450 = 300$ L ; il reste 150 L.',
    expect:
      'Ceux qui ajoutent $\\dfrac{1}{4} + \\dfrac{2}{3}$ trouvent $\\dfrac{11}{12}$ et un reste de 50 L : demandez-leur ce que vaut « ce qui reste » lundi soir.',
  },
];

export const MEMO = frAll({
  title: 'Résoudre des problèmes avec des fractions',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève lit dans un énoncé l’opération sur les fractions qui le traduit, calcule une fraction d’une quantité puis une fraction de ce qui reste, et mène un calcul en respectant les priorités jusqu’à un résultat irréductible.',
    idea: '« De » se lit « fois » ; « en tout » appelle une somme, « il reste » une différence, « combien de fois dans » un quotient. Une fraction « de ce qui reste » se multiplie par ce reste. Dans un calcul : parenthèses, puis $\\times$ et $\\div$, puis $+$ et $-$.',
    trap: 'Ajouter deux fractions parce qu’elles sont dans le même énoncé, prendre la seconde fraction sur tout le tout, ou calculer de gauche à droite sans regarder les priorités.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      'Pourquoi les deux tiers d’une bouteille de $\\dfrac{9}{10}$ L se calculent-ils avec un produit ?',
      `Les $\\dfrac{3}{5}$ de ce qui reste de ${C.total} € : de quelle somme prend-on les $\\dfrac{3}{5}$ ?`,
      'Dans $45 + 30 \\times \\dfrac{3}{2}$, quel calcul fait-on en premier ?',
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Souligne les mots de l’énoncé qui disent l’opération et écrit le calcul avant de le faire.',
      see: 'Pour les deux tiers d’une bouteille de $\\dfrac{9}{10}$ L, il écrit $\\dfrac{2}{3} \\times \\dfrac{9}{10} = \\dfrac{3}{5}$ L.',
      check: { op: '×', a: '2/3', b: '9/10', value: FACTS.bouteille.poured },
    },
    {
      can: 'Écrit ce qui reste après chaque étape, puis prend la seconde fraction de ce reste.',
      see: `Avec ${C.total} €, il écrit : car ${FACTS.caisse.first} €, reste ${FACTS.caisse.rest} €, entrées $\\dfrac{3}{5} \\times ${FACTS.caisse.rest} = ${FACTS.caisse.second}$ €.`,
      check: { total: C.total, first: C.first, then: C.then, value: FACTS.caisse.second },
    },
    {
      can: 'Repère l’opération prioritaire à chaque ligne et donne un résultat irréductible.',
      see: 'Pour $-\\dfrac{1}{2} + \\dfrac{3}{4} \\div \\dfrac{3}{8}$, il calcule d’abord le quotient $2$, puis trouve $\\dfrac{3}{2}$.',
      check: { expr: ['-1/2', '+', '3/4', '÷', '3/8'], value: '3/2' },
    },
  ],
  stands:
    'Les quatre opérations sur les fractions, apprises en 4e, et la fraction irréductible, vue dans l’unité 1. La leçon ne les reconstruit pas : elle apprend à CHOISIR l’opération et à enchaîner les étapes d’un problème.',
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
        'Le même dénominateur pour ajouter : si la moitié de la classe ajoute numérateurs et dénominateurs, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Diviser par une fraction, c’est multiplier par son inverse : demandez-le à voix haute.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe lit l’opération dans les mots, découpe le reste sur le schéma, mène le calcul ; puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, laissez le schéma répondre.',
      class:
        'Les élèves choisissent une carte, la justifient par un mot de l’énoncé ou par une part du schéma, puis voient le calcul ; ensuite seulement la règle prend son nom.',
      watch:
        'L’élève qui prend la seconde fraction sur le tout : demandez-lui de montrer « ce qui reste » sur le schéma.',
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
      says: '« Les deux tiers DE la bouteille, c’est un produit : $\\dfrac{2}{3} \\times \\dfrac{9}{10}$ ».',
      assess: 'Le résultat doit-il être plus grand ou plus petit que la bouteille ? Pourquoi ?',
      advance: 'Invente un énoncé qui demande une somme avec ces deux fractions.',
    },
    {
      kind: 'right',
      says: `« Il reste ${FACTS.caisse.rest} €, et les $\\dfrac{3}{5}$ de ${FACTS.caisse.rest}, c’est ${FACTS.caisse.second} € ».`,
      assess: 'Quelle fraction de la somme de départ ces entrées représentent-elles ?',
      advance: 'Et si l’on payait encore la moitié de ce qui reste pour le repas ?',
    },
    {
      kind: 'miss',
      says: '« Deux fractions dans l’énoncé : je les ajoute, $\\dfrac{2}{3} + \\dfrac{9}{10}$ ».',
      assess: 'On verse une partie de la bouteille : peut-on verser plus que la bouteille ?',
      advance: 'Souligne le mot qui relie les deux fractions, puis choisis l’opération.',
    },
    {
      kind: 'miss',
      says: `« Les entrées coûtent $\\dfrac{3}{5}$ de ${C.total}, soit ${FACTS.caisse.trap} € ».`,
      assess: 'Après le car, combien reste-t-il dans la caisse ?',
      advance: 'Montre sur le schéma la somme dont on prend les trois cinquièmes.',
    },
    {
      kind: 'miss',
      says: `« Il reste $1 - \\dfrac{3}{8} - \\dfrac{1}{3}$ du rouleau, soit ${FACTS.rouleau.trap} m ».`,
      assess: 'Le second morceau est-il le tiers du rouleau, ou le tiers de ce qui restait ?',
      advance: `Écris la longueur qui reste après chaque coupe : ${R.length} m, puis ?`,
    },
    {
      kind: 'miss',
      says: `« $${P.gift} + ${P.cakes}$, ça fait ${FACTS.recette.noPrice}, fois $\\dfrac{3}{2}$ : ${FACTS.recette.leftToRight.replace(',', '{,}')} € ».`,
      assess: 'Le don est-il multiplié par le prix d’un gâteau ?',
      advance: 'Souligne l’opération prioritaire, calcule-la, puis recopie le reste de la ligne.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    'Puis les mots : « les deux tiers de » une bouteille, un produit ; « combien de verres dans » une carafe, un quotient.',
    `Puis le budget de ${C.total} € : le car, ce qui reste, et les entrées prises dans ce reste.`,
    `Puis le rouleau de ${R.length} m coupé deux fois : ce qui reste après chaque coupe.`,
    'Enfin la recette de la fête : le produit d’abord, même s’il est écrit en second.',
  ],
  connect:
    'Les trois règles se suivent dans tout problème : lire l’opération dans les mots, garder la trace de ce qui reste après chaque étape, puis mener le calcul dans l’ordre des priorités jusqu’à un résultat irréductible.',
  // ── what is written, the short check, support and extension ──
  written: [
    '« De » se lit « fois » : les $\\dfrac{2}{3}$ de $\\dfrac{9}{10}$ L, c’est $\\dfrac{2}{3} \\times \\dfrac{9}{10} = \\dfrac{3}{5}$ L. « En tout » appelle une somme, « il reste » une différence, « combien de fois dans » un quotient.',
    'Après une première fraction, il reste $1$ moins cette fraction ; une fraction de ce qui reste se multiplie par ce reste : $\\dfrac{3}{5} \\times \\dfrac{5}{7} = \\dfrac{3}{7}$ de la somme.',
    'Dans un calcul : les parenthèses, puis $\\times$ et $\\div$, puis $+$ et $-$ ; le résultat se donne sous forme irréductible : $45 + 30 \\times \\dfrac{3}{2} = 45 + 45 = 90$.',
  ],
  exit: [
    {
      q: 'Calcule les $\\dfrac{5}{6}$ de $\\dfrac{3}{10}$ de kilo.',
      a: '$\\dfrac{5}{6} \\times \\dfrac{3}{10} = \\dfrac{15}{60} = \\dfrac{1}{4}$ de kilo.',
      check: { op: '×', a: '5/6', b: '3/10', value: '1/4' },
    },
    {
      q: 'Une tirelire contient 72 €. On dépense $\\dfrac{1}{6}$ de cette somme, puis les $\\dfrac{3}{4}$ de ce qui reste. Combien reste-t-il ?',
      a: 'On dépense 12 €, il reste 60 € ; puis $\\dfrac{3}{4} \\times 60 = 45$ €, il reste 15 €.',
      check: { total: 72, first: '1/6', then: '3/4', left: 15 },
    },
    {
      q: 'Calcule $\\dfrac{1}{3} - \\dfrac{5}{6} \\times \\dfrac{2}{5}$ et donne le résultat irréductible.',
      a: 'Le produit d’abord : $\\dfrac{10}{30} = \\dfrac{1}{3}$, puis $\\dfrac{1}{3} - \\dfrac{1}{3} = 0$.',
      check: { expr: ['1/3', '-', '5/6', '×', '2/5'], value: '0' },
    },
  ],
  support: [
    'Des quantités entières d’abord (les $\\dfrac{3}{4}$ de 20 €), puis des fractions de fractions.',
    'Pour « ce qui reste », dessiner le schéma en barre et écrire sous chaque part la quantité qu’elle représente.',
    'Pour les priorités, souligner l’opération prioritaire et réécrire toute la ligne à chaque étape.',
  ],
  extend: [
    'On prend la moitié d’un ruban, puis la moitié de ce qui reste, et ainsi de suite cinq fois. Quelle fraction reste-t-il ?',
    'Un nombre est tel que ses $\\dfrac{2}{3}$ valent 18. Quel est ce nombre ?',
    'Trouve deux fractions dont la somme et le produit sont égaux.',
  ],
  extendCheck: { halvesLeft: '1/32', twoThirdsOf: 27, sumEqualsProduct: ['3', '3/2'] },
  next: 'La séance suivante : « Mettre un problème en équation » — nommer ce que l’on cherche et écrire l’égalité.',
});
