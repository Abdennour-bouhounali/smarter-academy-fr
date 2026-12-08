/**
 * Lesson 1 of « Statistiques et probabilités » (3e) — « Comparer des séries : moyenne, médiane, étendue », played in « Le monde réglable »
 * (`tunable-world`) as ONE story, « La fête du collège » (`world/places.js`): the basket stand, where a team's scores
 * are columns of balls. This file is the lesson's YARD: what the platform reads of any lesson (its keys and their
 * rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads
 * or must find is COMPUTED here from the series it belongs to.
 * Learning points: P1 the range of a series (🗝 etendue); P2 its mean and its median (🗝 centre); P3 two series
 * compared with an indicator of position and the range (🗝 comparer).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { meanOf, medianOf, sortedOf, spanOf, sumOf } from '../../../../../../common/gameworld/tunable/scores/scores';

const K = { etendue: 'etendue', centre: 'centre', comparer: 'comparer' };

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

// —— what a series gives: the scene kind's own functions (`tunable/scores/scores.js`), and its two ends ——
export const lowOf = (s) => Math.min(...s);
export const highOf = (s) => Math.max(...s);
/** A series as it is written in a sentence. */
export const listOf = (s) => s.map((v) => `$${v}$`).join(' ; ');

// —— the teams of the story: DATA only ——
/** The team of the lesson windows: five players, twelve throws each. */
export const EQUIPE = [5, 9, 4, 11, 6];
/** The two teams of the last lesson window: the same mean, two ranges. */
export const DUEL = [
  [6, 7, 8, 7, 7],
  [2, 12, 7, 11, 3],
];

// —— the written answers ——
/** P1: the temperatures at noon, six days. */
export const W1 = [14, 9, 17, 12, 11, 15];
/** P2: five marks. */
export const W2 = [13, 8, 15, 9, 10];
/** P3: the journeys of two students, in minutes. */
export const W3 = [
  [14, 16, 15, 15],
  [9, 21, 12, 18],
];

export const WRITTEN = typeset({
  etendue: {
    intro: 'Sans le ruban, comme sur ta copie : les deux valeurs extrêmes, puis leur différence.',
    prompt: `Les températures relevées à midi pendant six jours, en °C : ${listOf(W1)}. Quelle est la plus grande valeur ? La plus petite ? Quelle est l’étendue de cette série ?`,
    template: [
      'plus grande : ',
      { a: highOf(W1) },
      ' ; plus petite : ',
      { a: lowOf(W1) },
      ' ; étendue : ',
      { a: spanOf(W1) },
    ],
    help: 'Parcours toute la série pour trouver ses deux valeurs extrêmes, puis retire la plus petite à la plus grande.',
    bravo: `$${highOf(W1)} - ${lowOf(W1)} = ${spanOf(W1)}$ : l’étendue est de $${spanOf(W1)}$ °C.`,
    lineText: 'les températures',
    evidence: numbersOf(K.etendue, [highOf(W1), lowOf(W1), spanOf(W1)]),
  },
  centre: {
    intro: 'Une moyenne, puis une médiane : deux calculs différents.',
    prompt: `Les notes de Yanis ce trimestre : ${listOf(W2)}. Quelle est sa moyenne ? Quelle est la médiane de ses notes ?`,
    template: ['moyenne : ', { a: meanOf(W2) }, ' ; médiane : ', { a: medianOf(W2) }],
    help: `Pour la moyenne, additionne les $${W2.length}$ notes et divise par $${W2.length}$. Pour la médiane, range d’abord les notes dans l’ordre croissant.`,
    bravo: `$${sumOf(W2)} \\div ${W2.length} = ${meanOf(W2)}$. Notes rangées : ${listOf(sortedOf(W2))}. La note du milieu est $${medianOf(W2)}$.`,
    lineText: 'les notes',
    evidence: numbersOf(K.centre, [meanOf(W2), medianOf(W2)]),
  },
  comparer: {
    intro: 'Deux séries : un indicateur de position, puis les étendues.',
    prompt: `Emma et Hugo ont noté la durée de quatre trajets, en minutes. Emma : ${listOf(W3[0])}. Hugo : ${listOf(W3[1])}. Leurs deux moyennes sont égales : combien valent-elles ? Quelle est l’étendue de chaque série ?`,
    template: [
      'moyenne : ',
      { a: meanOf(W3[0]) },
      ' ; étendue d’Emma : ',
      { a: spanOf(W3[0]) },
      ' ; étendue d’Hugo : ',
      { a: spanOf(W3[1]) },
    ],
    help: 'Calcule la moyenne d’une des deux séries. Pour chaque étendue, retire la plus petite durée à la plus grande.',
    bravo: `Même moyenne, $${meanOf(W3[0])}$ minutes, mais des étendues de $${spanOf(W3[0])}$ et de $${spanOf(W3[1])}$ : les trajets d’Emma sont bien plus réguliers.`,
    lineText: 'les trajets',
    evidence: numbersOf(K.comparer, [meanOf(W3[0]), spanOf(W3[0]), spanOf(W3[1])]),
  },
});

// —— the exam sheet: the delays of two bus lines, seven days ——
export const BUS = {
  A: [4, 6, 5, 7, 3, 5, 5],
  B: [0, 12, 2, 9, 1, 10, 1],
};
export const BREVET = typeset({
  title: 'Deux lignes de bus',
  statement: `Pendant sept jours, on a relevé le retard, en minutes, du premier bus du matin sur deux lignes. Ligne A : ${listOf(BUS.A)}. Ligne B : ${listOf(BUS.B)}.`,
  parts: [
    {
      key: K.etendue,
      q: 'Calcule l’étendue des retards de chaque ligne.',
      template: ['ligne A : ', { a: spanOf(BUS.A) }, ' ; ligne B : ', { a: spanOf(BUS.B) }],
      help: 'Pour chaque ligne : le plus grand retard moins le plus petit.',
      ok: `Ligne A : $${highOf(BUS.A)} - ${lowOf(BUS.A)} = ${spanOf(BUS.A)}$. Ligne B : $${highOf(BUS.B)} - ${lowOf(BUS.B)} = ${spanOf(BUS.B)}$.`,
      evidence: numbersOf(K.etendue, [spanOf(BUS.A), spanOf(BUS.B)]),
    },
    {
      key: K.centre,
      q: 'Les deux lignes ont le même retard moyen : lequel ? Quelle est la médiane des retards de la ligne B ?',
      template: [
        'retard moyen : ',
        { a: meanOf(BUS.A) },
        ' min ; médiane de la ligne B : ',
        { a: medianOf(BUS.B) },
        ' min',
      ],
      help: `Additionne les sept retards d’une ligne et divise par $7$. Pour la médiane, range les retards de la ligne B.`,
      ok: `$${sumOf(BUS.A)} \\div 7 = ${meanOf(BUS.A)}$ pour chaque ligne. Ligne B rangée : ${listOf(sortedOf(BUS.B))}. Le retard du milieu est $${medianOf(BUS.B)}$.`,
      evidence: numbersOf(K.centre, [meanOf(BUS.A), medianOf(BUS.B)]),
    },
    {
      key: K.comparer,
      q: 'Une des deux lignes est plus régulière que l’autre. Quelle est son étendue ? Quel est son plus grand retard ?',
      template: ['étendue : ', { a: spanOf(BUS.A) }, ' ; plus grand retard : ', { a: highOf(BUS.A) }, ' min'],
      help: 'À moyenne égale, la série la plus régulière est celle dont l’étendue est la plus petite.',
      ok: `Même retard moyen, mais des étendues de $${spanOf(BUS.A)}$ et de $${spanOf(BUS.B)}$ : la ligne A est la plus régulière, son retard ne dépasse jamais $${highOf(BUS.A)}$ minutes.`,
      evidence: numbersOf(K.comparer, [spanOf(BUS.A), highOf(BUS.A)]),
    },
  ],
});

// —— the warm-up road ——
const STAT4 = { title: 'Statistiques (4e)', path: '/courses/college/4e/donnees_probabilites/statistiques-4e' };
const STAT5 = { title: 'Statistiques (5e)', path: '/courses/college/5e/donnees_probabilites/statistiques-5e' };
export const SKILLS = typeset({
  ranger: {
    name: 'Ranger des nombres',
    recall: 'Dans l’ordre croissant, les nombres vont du plus petit au plus grand.',
    ex: '$7$ ; $3$ ; $9$ ; $5$ rangés : $3$ ; $5$ ; $7$ ; $9$.',
    lesson: STAT5,
    more: [
      {
        q: 'Le plus petit des nombres $15$ ; $8$ ; $11$ ; $20$',
        o: ['$8$', '$11$', '$15$'],
        a: 0,
        why: 'Tous les autres sont plus grands que $8$.',
      },
      {
        q: 'Rangés dans l’ordre croissant : $6$ ; $2$ ; $4$',
        o: ['$2$ ; $4$ ; $6$', '$6$ ; $4$ ; $2$', '$2$ ; $6$ ; $4$'],
        a: 0,
        why: 'Du plus petit au plus grand.',
      },
      {
        q: 'Le plus grand des nombres $30$ ; $13$ ; $31$ ; $3$',
        o: ['$31$', '$30$', '$13$'],
        a: 0,
        why: '$31$ dépasse $30$ d’une unité.',
      },
    ],
  },
  moyenne: {
    name: 'Calculer une moyenne',
    recall: 'La moyenne est la somme des valeurs divisée par le nombre de valeurs.',
    ex: 'La moyenne de $6$ ; $8$ ; $10$ : $\\dfrac{6 + 8 + 10}{3} = 8$.',
    lesson: STAT4,
    more: [
      { q: 'La moyenne de $4$ et $10$', o: ['$7$', '$14$', '$6$'], a: 0, why: '$14 \\div 2$.' },
      { q: 'La moyenne de $5$ ; $5$ ; $8$', o: ['$6$', '$18$', '$5$'], a: 0, why: '$18 \\div 3$.' },
      {
        q: 'La somme de cinq valeurs est $40$. Leur moyenne :',
        o: ['$8$', '$35$', '$200$'],
        a: 0,
        why: '$40 \\div 5$.',
      },
    ],
  },
  effectif: {
    name: 'Lire un effectif',
    recall:
      'L’effectif d’une valeur est le nombre de fois où elle apparaît. L’effectif total est le nombre de valeurs.',
    ex: 'Dans $4$ ; $7$ ; $4$ ; $9$, l’effectif de $4$ est $2$ et l’effectif total est $4$.',
    lesson: STAT5,
    more: [
      {
        q: 'Dans $2$ ; $5$ ; $5$ ; $3$ ; $5$, l’effectif de $5$',
        o: ['$3$', '$5$', '$15$'],
        a: 0,
        why: 'La valeur $5$ apparaît trois fois.',
      },
      {
        q: '$6$ élèves ont $13$ ans et $9$ ont $14$ ans. L’effectif total',
        o: ['$15$', '$27$', '$2$'],
        a: 0,
        why: '$6 + 9$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'ranger',
    q: 'Dans l’ordre croissant, les nombres $7$ ; $3$ ; $9$ ; $5$ s’écrivent…',
    o: ['$3$ ; $5$ ; $7$ ; $9$', '$9$ ; $7$ ; $5$ ; $3$', '$3$ ; $7$ ; $5$ ; $9$'],
    a: 0,
    why: 'Du plus petit au plus grand.',
  },
  {
    skill: 'ranger',
    q: 'Le plus grand des nombres $12$ ; $21$ ; $9$ ; $19$ est…',
    o: ['$21$', '$19$', '$12$'],
    a: 0,
    why: 'C’est le seul qui dépasse $20$.',
  },
  {
    skill: 'moyenne',
    q: 'La moyenne de $6$ ; $8$ ; $10$ est…',
    o: ['$8$', '$24$', '$10$'],
    a: 0,
    why: '$24 \\div 3$.',
  },
  {
    skill: 'moyenne',
    q: 'La somme de quatre notes est $48$. Leur moyenne est…',
    o: ['$12$', '$44$', '$192$'],
    a: 0,
    why: '$48 \\div 4$.',
  },
  {
    skill: 'effectif',
    q: 'Dans une classe, $5$ élèves ont $13$ ans, $18$ ont $14$ ans et $2$ ont $15$ ans. L’effectif total est…',
    o: ['$25$', '$42$', '$3$'],
    a: 0,
    why: '$5 + 18 + 2$.',
  },
  {
    skill: 'effectif',
    q: 'Dans la série $4$ ; $7$ ; $4$ ; $9$ ; $4$ ; $7$, l’effectif de la valeur $4$ est…',
    o: ['$3$', '$4$', '$6$'],
    a: 0,
    why: 'La valeur $4$ apparaît trois fois.',
  },
];
const NO = [
  [
    null,
    'Cet ordre va du plus grand au plus petit : c’est l’ordre décroissant.',
    'Deux nombres ne sont pas à leur place : $7$ est plus grand que $5$.',
  ],
  [
    null,
    'Un autre nombre de la liste est encore plus grand.',
    'Compare les dizaines : un nombre de la liste en a davantage.',
  ],
  [
    null,
    'C’est la somme des trois valeurs : il reste à la partager.',
    'C’est la plus grande valeur : la moyenne partage la somme également.',
  ],
  [null, 'Tu as retiré $4$ : la moyenne est un quotient.', 'Tu as multiplié par $4$ : la moyenne partage la somme.'],
  [
    null,
    'Tu as additionné les âges : l’effectif compte les élèves.',
    'C’est le nombre d’âges différents : l’effectif compte les élèves.',
  ],
  [
    null,
    'C’est la valeur elle-même : l’effectif dit combien de fois elle apparaît.',
    'C’est l’effectif total : compte seulement les fois où la valeur apparaît.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const E = EQUIPE;
export const YARD = typeset({
  title: 'Comparer des séries : moyenne, médiane, étendue',
  tagline: 'trois nombres pour décrire une série',
  world: 'La fête du collège',
  hello:
    'Aujourd’hui, c’est la fête du collège. Au stand de tir au panier, chaque joueur lance douze balles. Les scores d’une équipe forment une série : regarde ce qu’elle raconte.',
  method:
    'La méthode : l’étendue est la plus grande valeur moins la plus petite ; la moyenne partage la somme également ; la médiane est au milieu de la série rangée ; pour comparer deux séries, je regarde la position, puis l’étendue.',
  goals: [
    'calculer l’étendue d’une série',
    'calculer la moyenne et la médiane d’une série, et dire ce qu’elles signifient',
    'comparer deux séries avec un indicateur de position et l’étendue',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : ranger des nombres, calculer une moyenne, lire un effectif.',
      bravo: 'Tout est prêt. Le stand de tir au panier est au bout de la cour.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le tir au panier',
      icon: '🗝',
      module: 1,
      key: {
        id: K.etendue,
        name: 'la clé de l’étendue',
        rule: 'étendue :\nplus grande valeur $-$ plus petite valeur',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'L’*étendue* d’une série est la différence entre sa plus grande valeur et sa plus petite valeur.',
          ],
          ['Remarque', 'L’étendue mesure la *dispersion* : plus elle est petite, plus les valeurs sont resserrées.'],
        ],
        example: `Les scores ${listOf(E)} : le plus grand est $${highOf(E)}$, le plus petit est $${lowOf(E)}$. L’étendue est $${highOf(E)} - ${lowOf(E)} = ${spanOf(E)}$.`,
      },
      bravo: `Du plus petit score au plus grand : $${highOf(E)} - ${lowOf(E)} = ${spanOf(E)}$. C’est l’étendue.`,
    },
    {
      id: 'k2',
      name: 'Le partage des balles',
      icon: '🗝',
      module: 2,
      key: {
        id: K.centre,
        name: 'la clé de la moyenne et de la médiane',
        rule: 'moyenne : somme $\\div$ effectif\nmédiane : le milieu de la série rangée',
      },
      lesson: {
        blocks: [
          ['Définition', 'La *moyenne* d’une série est la somme de ses valeurs divisée par le nombre de valeurs.'],
          [
            'Définition',
            'La *médiane* partage la série, rangée dans l’ordre croissant, en deux moitiés : autant de valeurs avant qu’après.',
          ],
          [
            'Méthode',
            'Effectif impair : la médiane est la valeur du milieu. Effectif pair : c’est le nombre à égale distance des deux valeurs du milieu.',
          ],
        ],
        example: `Les scores ${listOf(E)}. Moyenne : $${sumOf(E)} \\div ${E.length} = ${meanOf(E)}$. Série rangée : ${listOf(sortedOf(E))}. Médiane : $${medianOf(E)}$.`,
      },
      bravo: `La moyenne partage les balles également ; la médiane coupe l’équipe rangée en deux. Ici, $${meanOf(E)}$ et $${medianOf(E)}$.`,
    },
    {
      id: 'k3',
      name: 'Le duel des équipes',
      icon: '🗝',
      module: 3,
      key: {
        id: K.comparer,
        name: 'la clé de la comparaison',
        rule: 'comparer deux séries :\nla position, puis l’étendue',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour comparer deux séries, on compare un *indicateur de position* (la moyenne ou la médiane), puis l’*étendue*.',
          ],
          ['Remarque', 'À moyenne égale, la série dont l’étendue est la plus petite est la plus *régulière*.'],
        ],
        example: `Les Rouges : ${listOf(DUEL[0])}. Les Bleus : ${listOf(DUEL[1])}. Les deux moyennes valent $${meanOf(DUEL[0])}$. Étendues : $${spanOf(DUEL[0])}$ et $${spanOf(DUEL[1])}$. Les Rouges sont les plus réguliers.`,
      },
      bravo: 'La moyenne ne dit pas tout : à moyenne égale, la plus petite étendue désigne l’équipe la plus régulière.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Au stand ou sur ta copie : les valeurs extrêmes, le partage égal, le milieu de la série rangée.',
      rounds: [() => written(WRITTEN.etendue), () => written(WRITTEN.centre), () => written(WRITTEN.comparer)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Des nombres, puis une phrase : la position, l’étendue, et ce qu’elles montrent.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les trois indicateurs, un exemple, les pièges.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'plus grande valeur $-$ plus petite valeur',
                  name: 'l’étendue',
                  ex: `$${highOf(E)} - ${lowOf(E)} = ${spanOf(E)}$`,
                },
                {
                  rule: 'somme des valeurs $\\div$ effectif total',
                  name: 'la moyenne',
                  ex: `$${sumOf(E)} \\div ${E.length} = ${meanOf(E)}$`,
                },
                {
                  rule: 'le milieu de la série rangée',
                  name: 'la médiane',
                  ex: `${listOf(sortedOf(E))} : $${medianOf(E)}$`,
                },
              ],
              example: [
                `ligne A : moyenne $${meanOf(BUS.A)}$, étendue $${spanOf(BUS.A)}$`,
                `ligne B : moyenne $${meanOf(BUS.B)}$, étendue $${spanOf(BUS.B)}$`,
                'même moyenne : la ligne A est la plus régulière',
              ],
              traps: [
                'Donner la plus grande valeur comme étendue : il faut lui retirer la plus petite.',
                'Calculer l’étendue avec les effectifs d’un tableau : elle se lit sur les valeurs.',
                'Chercher la médiane sans ranger la série.',
                'Dire que deux séries sont pareilles parce qu’elles ont la même moyenne.',
              ],
              words: [
                ['étendue', 'la différence entre la plus grande et la plus petite valeur'],
                ['médiane', 'le nombre qui partage la série rangée en deux moitiés'],
                ['dispersion', 'la façon dont les valeurs s’écartent les unes des autres'],
              ],
            }),
          ),
      ],
    },
  ],
});
