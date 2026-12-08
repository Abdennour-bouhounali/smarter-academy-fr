/**
 * Lesson 4 of « Statistiques et probabilités » (3e) — « Deux tirages : le tableau à double entrée », played in
 * « Le monde réglable » (`tunable-world`) as ONE story, « La fête du collège » (`world/places.js`): the photo booth
 * whose two wheels choose a costume, the giant dice, the wheel of stars spun twice. This file is the lesson's YARD:
 * what the platform reads of any lesson (its keys and their rules, the warm-up questions, the written answers, the
 * brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from the experiments it
 * belongs to. No money, no bet: two wheels, two dice, two bags of tokens are experiments. No tree: the programme asks
 * for double-entry tables only.
 * Learning points: P1 drawing the double-entry table of all the outcomes (🗝 tableau); P2 a probability by counting
 * the favourable cells (🗝 cases); P3 « at least once » through the contrary event (🗝 aumoins).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { STAR } from '../../../../../../common/gameworld/tunable/chance/chance';
import { die, favOf, spinner, wheel } from '../../../../../../common/gameworld/tunable/pairs/pairs';

const K = { tableau: 'tableau', cases: 'cases', aumoins: 'aumoins' };

/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** A fraction as it is written in a sentence, and its irreducible writing. */
const fracOf = (a, n) => `$\\dfrac{${a}}{${n}}$`;
const shortOf = (a, n) => fracOf(a / gcd(a, n), n / gcd(a, n));
/** A wheel of `n` equal parts whose parts `at` carry a star (the others carry nothing). */
export const stars = (n, at) => wheel(Array.from({ length: n }, (_, i) => (at.includes(i) ? STAR : 6)));

// —— the experiments of the story: DATA only ——
/** The photo booth of the first lesson window: three hats (red, blue, green), four scarves (yellow, violet, pink, red). */
export const CHAPEAUX = wheel([0, 1, 2]);
export const ECHARPES = wheel([3, 4, 5, 0]);
/** The giant dice of the second lesson window, and the sum looked at. */
export const DE = die();
export const SEPT = { t: 'sum', v: 7 };
/** The wheel of the third lesson window: four equal parts, one star; it is spun twice. */
export const ROUE = stars(4, [0]);
export const UNE = { t: 'one', c: STAR };
const AUCUNE = { t: 'none', c: STAR };

// —— the written answers ——
/** P1: a coin, then a wheel of five numbered parts. */
export const W1 = { coin: 2, wheel: 5 };
/** P2: two bags of tokens numbered 1 to 4; the sum looked at. */
export const W2 = { tokens: 4, sum: 5 };
/** P3: a coin thrown twice. */
export const W3 = { faces: 2 };

const w2 = favOf(spinner(W2.tokens), spinner(W2.tokens), { t: 'sum', v: W2.sum });
const w2all = W2.tokens * W2.tokens;
const w3all = W3.faces * W3.faces;
const w3none = (W3.faces - 1) * (W3.faces - 1);
export const WRITTEN = typeset({
  tableau: {
    intro: 'Sans le stand, comme sur ta copie : deux épreuves sont décrites, à toi de prévoir leur tableau.',
    prompt: `On lance une pièce équilibrée (pile ou face), puis on fait tourner une roue partagée en $${W1.wheel}$ parts égales numérotées de $1$ à $${W1.wheel}$. On range toutes les issues dans un tableau : une ligne par issue de la pièce, une colonne par issue de la roue. Combien de lignes, de colonnes et d’issues ?`,
    template: [
      'lignes : ',
      { a: W1.coin },
      ' ; colonnes : ',
      { a: W1.wheel },
      ' ; issues : ',
      { a: W1.coin * W1.wheel },
    ],
    help: 'Une ligne pour chaque issue de la première épreuve, une colonne pour chaque issue de la seconde. Chaque case est une issue.',
    bravo: `$${W1.coin}$ lignes de $${W1.wheel}$ cases : $${W1.coin} \\times ${W1.wheel} = ${W1.coin * W1.wheel}$ issues équiprobables.`,
    lineText: 'la pièce et la roue',
    evidence: numbersOf(K.tableau, [W1.coin, W1.wheel, W1.coin * W1.wheel]),
  },
  cases: {
    intro: 'Deux tirages dont on ajoute les résultats : compte les cases favorables, puis toutes les cases.',
    prompt: `Deux sacs contiennent chacun $${W2.tokens}$ jetons numérotés de $1$ à $${W2.tokens}$, indiscernables au toucher. On tire un jeton dans chaque sac et on ajoute les deux nombres. Pour la probabilité d’obtenir une somme égale à $${W2.sum}$ : combien de cases favorables dans le tableau, combien de cases en tout ?`,
    template: ['cases favorables : ', { a: w2 }, ' ; cases en tout : ', { a: w2all }],
    help: 'Dresse le tableau des sommes au brouillon : une ligne par jeton du premier sac, une colonne par jeton du second.',
    bravo: `Les sommes égales à $${W2.sum}$ : $1 + 4$, $2 + 3$, $3 + 2$, $4 + 1$. Cela fait $${w2}$ cases sur $${w2all}$ : la probabilité est ${fracOf(w2, w2all)}, soit ${shortOf(w2, w2all)}.`,
    lineText: 'les deux sacs',
    evidence: numbersOf(K.cases, [w2, w2all]),
  },
  aumoins: {
    intro: '« Au moins une fois » : passe par l’événement contraire.',
    prompt: `On lance deux fois une pièce équilibrée. Le tableau des deux lancers a $${w3all}$ cases, et la probabilité de n’obtenir aucun « pile » est ${fracOf(w3none, w3all)}. Quelle est la probabilité d’obtenir au moins une fois « pile » ? Écris son numérateur et son dénominateur.`,
    template: ['numérateur : ', { a: w3all - w3none }, ' ; dénominateur : ', { a: w3all }],
    help: '« Au moins une fois pile » est le contraire de « aucun pile » : leurs probabilités ont pour somme $1$.',
    bravo: `$1 - \\dfrac{${w3none}}{${w3all}} = \\dfrac{${w3all - w3none}}{${w3all}}$ : trois cases sur quatre contiennent au moins un « pile ».`,
    lineText: 'la pièce lancée deux fois',
    evidence: numbersOf(K.aumoins, [w3all - w3none, w3all]),
  },
});

// —— the exam sheet: two bags of tokens, one token taken in each ——
export const SACS = { first: 3, second: 4, sum: 5, face: 1 };
const A = spinner(SACS.first);
const B = spinner(SACS.second);
const cells = SACS.first * SACS.second;
const fives = favOf(A, B, { t: 'sum', v: SACS.sum });
const noOne = favOf(A, B, { t: 'none', c: SACS.face });
export const BREVET = typeset({
  title: 'Les deux sacs de jetons',
  statement: `Pour le grand jeu de la fête, un premier sac contient $${SACS.first}$ jetons numérotés de $1$ à $${SACS.first}$, un second sac $${SACS.second}$ jetons numérotés de $1$ à $${SACS.second}$. Les jetons sont indiscernables au toucher. Chaque équipe tire un jeton dans le premier sac, puis un jeton dans le second.`,
  parts: [
    {
      key: K.tableau,
      q: 'On range toutes les issues dans un tableau à double entrée : une ligne par jeton du premier sac, une colonne par jeton du second. Combien de lignes, de colonnes et d’issues ?',
      template: ['lignes : ', { a: SACS.first }, ' ; colonnes : ', { a: SACS.second }, ' ; issues : ', { a: cells }],
      help: 'Chaque case du tableau est une issue : un jeton du premier sac avec un jeton du second.',
      ok: `$${SACS.first}$ lignes de $${SACS.second}$ cases : $${SACS.first} \\times ${SACS.second} = ${cells}$ issues, toutes équiprobables.`,
      evidence: numbersOf(K.tableau, [SACS.first, SACS.second, cells]),
    },
    {
      key: K.cases,
      q: `L’équipe ajoute ses deux nombres. Pour la probabilité d’obtenir une somme égale à $${SACS.sum}$ : combien de cases favorables, combien de cases en tout ?`,
      template: ['favorables : ', { a: fives }, ' ; en tout : ', { a: cells }],
      help: 'Écris la somme dans chaque case du tableau, puis compte les cases qui conviennent.',
      ok: `Les sommes égales à $${SACS.sum}$ : $1 + 4$, $2 + 3$, $3 + 2$. La probabilité est ${fracOf(fives, cells)}, soit ${shortOf(fives, cells)}.`,
      evidence: numbersOf(K.cases, [fives, cells]),
    },
    {
      key: K.aumoins,
      q: `La probabilité de ne tirer aucun jeton numéroté $${SACS.face}$ est ${fracOf(noOne, cells)}. Quelle est la probabilité de tirer au moins un jeton numéroté $${SACS.face}$ ? Écris son numérateur et son dénominateur.`,
      template: ['numérateur : ', { a: cells - noOne }, ' ; dénominateur : ', { a: cells }],
      help: '« Au moins un » est le contraire de « aucun ».',
      ok: `$1 - \\dfrac{${noOne}}{${cells}} = \\dfrac{${cells - noOne}}{${cells}}$, soit ${shortOf(cells - noOne, cells)}.`,
      evidence: numbersOf(K.aumoins, [cells - noOne, cells]),
    },
  ],
});

// —— the warm-up road ——
const PROBA4 = { title: 'Probabilités (4e)', path: '/courses/college/4e/donnees_probabilites/probabilites-4e' };
const TAB6 = { title: 'Tableaux (6e)', path: '/courses/college/6e/donnees_proportionnalite/tableaux' };
const RAT4 = { title: 'Nombres rationnels (4e)', path: '/courses/college/4e/nombres_calculs/nombres-rationnels-4e' };
export const SKILLS = typeset({
  compter: {
    name: 'Calculer une probabilité en comptant',
    recall:
      'Quand les issues sont équiprobables, la probabilité est le nombre d’issues favorables divisé par le nombre d’issues possibles.',
    ex: 'Un dé équilibré à six faces : la probabilité d’obtenir $5$ ou $6$ est $\\dfrac{2}{6}$.',
    lesson: PROBA4,
    more: [
      {
        q: 'Un sac contient $2$ jetons verts et $7$ jetons noirs. La probabilité de tirer un jeton vert',
        o: ['$\\dfrac{2}{9}$', '$\\dfrac{2}{7}$', '$\\dfrac{7}{9}$'],
        a: 0,
        why: '$2$ jetons verts sur $9$ jetons.',
      },
      {
        q: 'Une roue a $10$ parts égales, dont $4$ bleues. La probabilité de tomber sur le bleu',
        o: ['$\\dfrac{4}{10}$', '$\\dfrac{4}{6}$', '$\\dfrac{1}{4}$'],
        a: 0,
        why: '$4$ parts bleues sur $10$ parts.',
      },
    ],
  },
  tableau: {
    name: 'Lire un tableau à double entrée',
    recall: 'Dans un tableau à double entrée, une case se lit au croisement de sa ligne et de sa colonne.',
    ex: 'Un tableau de $3$ lignes et $5$ colonnes a $3 \\times 5 = 15$ cases.',
    lesson: TAB6,
    more: [
      {
        q: 'Un tableau a $4$ lignes et $6$ colonnes. Son nombre de cases',
        o: ['$24$', '$10$', '$46$'],
        a: 0,
        why: '$4 \\times 6 = 24$.',
      },
      {
        q: 'Dans une table de multiplication, la case de la ligne $3$ et de la colonne $5$ contient',
        o: ['$15$', '$8$', '$35$'],
        a: 0,
        why: '$3 \\times 5 = 15$.',
      },
    ],
  },
  reste: {
    name: 'Retirer une fraction à l’unité',
    recall: 'Pour retirer une fraction à $1$, on écrit $1$ avec le même dénominateur.',
    ex: '$1 - \\dfrac{9}{16} = \\dfrac{16}{16} - \\dfrac{9}{16} = \\dfrac{7}{16}$.',
    lesson: RAT4,
    more: [
      {
        q: '$1 - \\dfrac{4}{9}$',
        o: ['$\\dfrac{5}{9}$', '$\\dfrac{4}{9}$', '$\\dfrac{3}{9}$'],
        a: 0,
        why: '$\\dfrac{9}{9} - \\dfrac{4}{9}$.',
      },
      {
        q: '$1 - \\dfrac{25}{36}$',
        o: ['$\\dfrac{11}{36}$', '$\\dfrac{25}{36}$', '$\\dfrac{9}{36}$'],
        a: 0,
        why: '$\\dfrac{36}{36} - \\dfrac{25}{36}$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'compter',
    q: 'Une urne contient $3$ boules rouges et $5$ boules bleues, indiscernables au toucher. La probabilité de tirer une boule rouge est…',
    o: ['$\\dfrac{3}{8}$', '$\\dfrac{3}{5}$', '$\\dfrac{5}{8}$'],
    a: 0,
    why: '$3$ boules rouges sur $8$ boules.',
  },
  {
    skill: 'compter',
    q: 'On lance un dé équilibré à six faces. La probabilité d’obtenir $5$ ou $6$ est…',
    o: ['$\\dfrac{2}{6}$', '$\\dfrac{1}{6}$', '$\\dfrac{2}{4}$'],
    a: 0,
    why: 'Deux issues favorables sur six.',
  },
  {
    skill: 'tableau',
    q: 'Un tableau a $3$ lignes et $5$ colonnes. Son nombre de cases est…',
    o: ['$15$', '$8$', '$35$'],
    a: 0,
    why: '$3 \\times 5 = 15$.',
  },
  {
    skill: 'tableau',
    q: 'Dans une table d’addition, la case de la ligne $4$ et de la colonne $3$ contient…',
    o: ['$7$', '$12$', '$43$'],
    a: 0,
    why: '$4 + 3 = 7$.',
  },
  {
    skill: 'reste',
    q: 'Le calcul $1 - \\dfrac{5}{9}$ donne…',
    o: ['$\\dfrac{4}{9}$', '$\\dfrac{5}{9}$', '$\\dfrac{4}{5}$'],
    a: 0,
    why: '$\\dfrac{9}{9} - \\dfrac{5}{9}$.',
  },
  {
    skill: 'reste',
    q: 'Un événement a pour probabilité $\\dfrac{9}{16}$. Son événement contraire a pour probabilité…',
    o: ['$\\dfrac{7}{16}$', '$\\dfrac{9}{16}$', '$\\dfrac{16}{9}$'],
    a: 0,
    why: '$1 - \\dfrac{9}{16}$.',
  },
];
const NO = [
  [
    null,
    'Le dénominateur compte toutes les boules, pas seulement les bleues.',
    'Cette fraction compte les boules bleues.',
  ],
  [null, 'Deux faces conviennent, pas une seule.', 'Le dé a six faces : toutes sont des issues possibles.'],
  [
    null,
    'Les lignes et les colonnes ne s’ajoutent pas : chaque ligne a autant de cases qu’il y a de colonnes.',
    'Les deux nombres ne s’écrivent pas l’un après l’autre.',
  ],
  [null, 'C’est une table d’addition, pas de multiplication.', 'Les deux nombres s’ajoutent.'],
  [null, 'C’est la fraction qu’on retire, pas ce qui reste.', 'Le dénominateur ne change pas.'],
  [null, 'C’est la probabilité de l’événement lui-même.', 'Une probabilité ne dépasse pas $1$.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const rows = CHAPEAUX.faces.length;
const cols = ECHARPES.faces.length;
const sevens = favOf(DE, DE, SEPT);
const never = favOf(ROUE, ROUE, AUCUNE);
const turns = ROUE.faces.length * ROUE.faces.length;
export const YARD = typeset({
  title: 'Deux tirages : le tableau à double entrée',
  tagline: 'deux épreuves, un tableau',
  world: 'La fête du collège',
  hello:
    'La fête du collège continue. Au photomaton, une roue choisit ton chapeau, puis une autre ton écharpe. Combien de costumes peuvent sortir ?',
  method:
    'La méthode : je dresse le tableau à double entrée, une ligne par issue de la première épreuve, une colonne par issue de la seconde ; chaque case est une issue, et elles sont équiprobables ; la probabilité d’un événement est le nombre de cases favorables divisé par le nombre de cases ; pour « au moins une fois », je passe par « aucune fois ».',
  goals: [
    'dresser le tableau à double entrée de toutes les issues de deux épreuves',
    'calculer une probabilité en comptant les cases favorables',
    'calculer la probabilité de « au moins une fois » par l’événement contraire',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une probabilité en comptant, les cases d’un tableau, une fraction retirée à $1$.',
      bravo: 'Tout est prêt. Le photomaton est sous le préau.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le photomaton',
      icon: '🗝',
      module: 1,
      key: {
        id: K.tableau,
        name: 'la clé du tableau',
        rule: 'deux épreuves :\nune ligne, une colonne, une case par issue',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une *expérience à deux épreuves* enchaîne deux expériences aléatoires. Une issue est formée des deux résultats, dans l’ordre.',
          ],
          [
            'Méthode',
            'Pour n’oublier aucune issue, on dresse un *tableau à double entrée* : une ligne par issue de la première épreuve, une colonne par issue de la seconde. Chaque case est une issue.',
          ],
          ['Propriété', 'Si les issues de chaque épreuve sont équiprobables, les cases du tableau sont équiprobables.'],
        ],
        example: `Une roue de $${rows}$ chapeaux, puis une roue de $${cols}$ écharpes : le tableau a $${rows}$ lignes et $${cols}$ colonnes, donc $${rows} \\times ${cols} = ${rows * cols}$ cases. L’expérience a $${rows * cols}$ issues équiprobables.`,
      },
      bravo:
        'Une ligne par issue de la première épreuve, une colonne par issue de la seconde : aucune issue n’est oubliée, aucune n’est comptée deux fois.',
    },
    {
      id: 'k2',
      name: 'Les dés géants',
      icon: '🗝',
      module: 2,
      key: {
        id: K.cases,
        name: 'la clé des cases',
        rule: 'cases équiprobables :\nfavorables $\\div$ toutes les cases',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Quand les cases du tableau sont équiprobables, la probabilité d’un événement est le nombre de cases favorables divisé par le nombre total de cases.',
          ],
          [
            'Remarque',
            'Avec deux dés, les sommes ne sont pas équiprobables : la somme $7$ occupe six cases, la somme $2$ une seule.',
          ],
        ],
        example: `Deux dés équilibrés : le tableau des sommes a $6 \\times 6 = 36$ cases. La somme $${SEPT.v}$ occupe $${sevens}$ cases : $p(\\text{somme} = ${SEPT.v}) = \\dfrac{${sevens}}{36}$, soit $\\dfrac{1}{6}$.`,
      },
      bravo: `Je compte les cases favorables, puis toutes les cases : $${sevens}$ cases sur $36$ pour la somme $${SEPT.v}$.`,
    },
    {
      id: 'k3',
      name: 'Deux lancers de roue',
      icon: '🗝',
      module: 3,
      key: {
        id: K.aumoins,
        name: 'la clé du « au moins une fois »',
        rule: 'au moins une fois :\n$1 - p(\\text{aucune fois})$',
      },
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            '« Au moins une fois » veut dire une fois ou deux fois. Son événement contraire est « aucune fois ».',
          ],
          [
            'Méthode',
            'On compte les cases de « aucune fois », plus simples à repérer, puis on retire leur probabilité à $1$ : $p(\\text{au moins une fois}) = 1 - p(\\text{aucune fois})$.',
          ],
        ],
        example: `Une roue de $${ROUE.faces.length}$ parts égales, dont une porte une étoile, lancée deux fois : $${never}$ cases sur $${turns}$ n’ont aucune étoile. Donc $p(\\text{au moins une étoile}) = 1 - \\dfrac{${never}}{${turns}} = \\dfrac{${turns - never}}{${turns}}$.`,
      },
      bravo: `Pas besoin de chercher toutes les cases une à une : $1 - \\dfrac{${never}}{${turns}} = \\dfrac{${turns - never}}{${turns}}$.`,
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo:
        'À la fête ou sur ta copie : un tableau, ses cases favorables, et le contraire pour « au moins une fois ».',
      rounds: [() => written(WRITTEN.tableau), () => written(WRITTEN.cases), () => written(WRITTEN.aumoins)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Un tableau dressé, des cases comptées, un contraire utilisé : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : le tableau, les cases favorables, « au moins une fois ».',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'lignes $\\times$ colonnes $=$ issues',
                  name: 'le tableau à double entrée',
                  ex: `$${rows}$ chapeaux, $${cols}$ écharpes : $${rows} \\times ${cols} = ${rows * cols}$ issues`,
                },
                {
                  rule: '$p(A) = \\dfrac{\\text{cases favorables}}{\\text{toutes les cases}}$',
                  name: 'compter les cases',
                  ex: `$p(\\text{somme} = ${SEPT.v}) = \\dfrac{${sevens}}{36}$`,
                },
                {
                  rule: '$p(\\text{au moins une fois}) = 1 - p(\\text{aucune fois})$',
                  name: 'passer par le contraire',
                  ex: `$1 - \\dfrac{${never}}{${turns}} = \\dfrac{${turns - never}}{${turns}}$`,
                },
              ],
              example: [
                `sacs de $${SACS.first}$ et $${SACS.second}$ jetons : $${SACS.first} \\times ${SACS.second} = ${cells}$ cases équiprobables`,
                `somme $${SACS.sum}$ : $${fives}$ cases favorables, $p = \\dfrac{${fives}}{${cells}}$`,
                `au moins un $${SACS.face}$ : $1 - \\dfrac{${noOne}}{${cells}} = \\dfrac{${cells - noOne}}{${cells}}$`,
              ],
              traps: [
                'Ajouter les lignes et les colonnes : le nombre d’issues est leur produit.',
                'Croire que toutes les sommes de deux dés ont autant de chances : ce sont les cases qui sont équiprobables.',
                'Oublier que « $2$ puis $5$ » et « $5$ puis $2$ » sont deux cases différentes.',
                'Pour « au moins une fois », ne compter que les cases où l’issue sort une seule fois.',
              ],
              words: [
                ['expérience à deux épreuves', 'deux expériences aléatoires qui s’enchaînent'],
                [
                  'tableau à double entrée',
                  'une ligne par issue de la première épreuve, une colonne par issue de la seconde',
                ],
                ['au moins une fois', 'une fois ou deux fois : le contraire de « aucune fois »'],
              ],
            }),
          ),
      ],
    },
  ],
});
