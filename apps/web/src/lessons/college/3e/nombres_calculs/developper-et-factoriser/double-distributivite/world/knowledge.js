/**
 * What the « fiche de connaissances » shows for lesson `double-distributivite`: the lesson's mind map, the memo sheet of
 * each of its four keys, and where each card sits on the map. The memo items carry the ids of the KEYS (`world/yard.js`),
 * which is what `pack.coach` names; the unit's summary reads their short form (`features/revision/unitSummary.js`).
 * Own numbers, away from the yard's rounds and from the bank.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** What CHANGES in a rule of the memo sheet (red). */
const R = (x) => `\\textcolor{#e11d48}{${x}}`;

export const KNOWLEDGE_GRAPH = frAll({
  root: 'produit',
  nodes: [
    {
      id: 'produit',
      kind: 'concept',
      lane: 'center',
      requires: 'quatre-produits',
      title: 'Un produit de deux sommes',
      subtitle: 'un rectangle, quatre morceaux',
      context: {
        text: 'Une terrasse de côtés $x + 3$ et $x + 2$ se découpe en quatre morceaux. Son aire, $(x + 3)(x + 2)$, est la somme des quatre aires : développer, c’est écrire ce produit comme une somme.',
      },
      reveals: ['rappel', 'quatre'],
    },
    {
      id: 'rappel',
      kind: 'prerequisite',
      lane: 'start',
      requires: 'quatre-produits',
      title: 'La distributivité simple',
      subtitle: '$k(a + b) = ka + kb$',
      context: {
        formula: '$3(x + 4) = 3x + 12$',
        text: 'Le facteur multiplie chaque terme de la parenthèse.',
      },
      reveals: [],
    },
    {
      id: 'quatre',
      kind: 'relationship',
      lane: 'center',
      requires: 'quatre-produits',
      notebook: true,
      title: 'La double distributivité',
      subtitle: 'chaque terme par chaque terme',
      reveals: ['erreur-deux', 'exemple-quatre', 'preuve'],
    },
    {
      id: 'erreur-deux',
      kind: 'common_mistake',
      lane: 'start',
      requires: 'quatre-produits',
      title: 'Deux produits au lieu de quatre',
      subtitle: '$(x + 3)(x + 2) = x^2 + 6$ ?',
      context: {
        parts: [
          { role: 'wrong', text: '$(x + 3)(x + 2) = x^2 + 6$.' },
          { role: 'why', text: 'Il manque les deux produits croisés : $x \\times 2$ et $3 \\times x$, soit $5x$.' },
          { role: 'right', text: '$(x + 3)(x + 2) = x^2 + 5x + 6$.' },
        ],
      },
      reveals: [],
    },
    {
      id: 'exemple-quatre',
      kind: 'example',
      lane: 'end',
      requires: 'quatre-produits',
      title: 'Quatre produits, puis réduire',
      subtitle: '$(x + 3)(x + 2)$',
      context: {
        formula: '$(x + 3)(x + 2) = x^2 + 2x + 3x + 6$',
        text: 'Les deux termes du milieu se ressemblent : on réduit en $x^2 + 5x + 6$.',
      },
      reveals: [],
    },
    {
      id: 'preuve',
      kind: 'method',
      lane: 'center',
      requires: 'preuve',
      notebook: true,
      title: 'Pourquoi quatre produits ?',
      subtitle: 'la distributivité simple, deux fois',
      reveals: ['exemple-preuve', 'signes'],
    },
    {
      id: 'exemple-preuve',
      kind: 'example',
      lane: 'end',
      requires: 'preuve',
      title: 'En deux temps',
      subtitle: '$x(x + 2) + 3(x + 2)$',
      context: {
        formula: '$(x + 3)(x + 2) = x(x + 2) + 3(x + 2)$',
        text: 'On distribue d’abord la parenthèse $(x + 2)$ sur $x$ et sur 3, puis chaque facteur à son tour : $x^2 + 2x + 3x + 6$.',
      },
      reveals: [],
    },
    {
      id: 'signes',
      kind: 'method',
      lane: 'center',
      requires: 'signes',
      notebook: true,
      title: 'Avec des signes −',
      subtitle: 'chaque terme garde son signe',
      reveals: ['erreur-signe', 'exemple-signes', 'controle'],
    },
    {
      id: 'erreur-signe',
      kind: 'common_mistake',
      lane: 'start',
      requires: 'signes',
      title: 'Moins par moins oublié',
      subtitle: '$(x - 4)(x - 3) = x^2 - 7x - 12$ ?',
      context: {
        parts: [
          { role: 'wrong', text: '$(x - 4)(x - 3) = x^2 - 7x - 12$.' },
          { role: 'why', text: 'Le dernier produit est $(-4) \\times (-3) = +12$ : moins par moins donne plus.' },
          { role: 'right', text: '$(x - 4)(x - 3) = x^2 - 7x + 12$.' },
        ],
      },
      reveals: [],
    },
    {
      id: 'exemple-signes',
      kind: 'example',
      lane: 'end',
      requires: 'signes',
      title: 'Un seul signe −',
      subtitle: '$(2x - 1)(x + 5)$',
      context: {
        formula: '$(2x - 1)(x + 5) = 2x^2 + 10x - x - 5$',
        text: 'Les produits de $-1$ sont négatifs. On réduit : $2x^2 + 9x - 5$.',
      },
      reveals: [],
    },
    {
      id: 'controle',
      kind: 'check',
      lane: 'center',
      requires: 'controle',
      notebook: true,
      title: 'Contrôler son développement',
      subtitle: 'remplacer la lettre par un nombre',
      reveals: ['exemple-controle', 'essentiel'],
    },
    {
      id: 'exemple-controle',
      kind: 'example',
      lane: 'end',
      requires: 'controle',
      title: 'Un contrôle avec 1',
      subtitle: 'les deux écritures donnent 12',
      context: {
        text: 'Pour $x = 1$, le produit $(x + 3)(x + 2)$ vaut $4 \\times 3 = 12$ et la forme développée $x^2 + 5x + 6$ vaut $1 + 5 + 6 = 12$.',
        note: 'Deux résultats différents : il y a une erreur. Deux résultats égaux : c’est bon signe, mais ce n’est pas une preuve.',
      },
      reveals: [],
    },
    {
      id: 'essentiel',
      kind: 'takeaway',
      lane: 'center',
      requires: 'controle',
      title: 'L’essentiel',
      subtitle: 'quatre produits, puis réduire',
      context: {
        text: 'On multiplie chaque terme de la première parenthèse par chaque terme de la seconde, avec son signe ; on réduit les termes qui se ressemblent ; on contrôle avec un nombre.',
      },
      reveals: [],
    },
  ],
  edges: [
    { from: 'produit', to: 'rappel', label: 'Rappel' },
    { from: 'produit', to: 'quatre', label: 'La règle' },
    { from: 'quatre', to: 'erreur-deux' },
    { from: 'quatre', to: 'exemple-quatre', label: 'Exemple' },
    { from: 'quatre', to: 'preuve', label: 'Pourquoi ?' },
    { from: 'preuve', to: 'exemple-preuve', label: 'Exemple' },
    { from: 'preuve', to: 'signes', label: 'Avec des moins' },
    { from: 'signes', to: 'erreur-signe' },
    { from: 'signes', to: 'exemple-signes', label: 'Exemple' },
    { from: 'signes', to: 'controle', label: 'Se contrôler' },
    { from: 'controle', to: 'exemple-controle', label: 'Exemple' },
    { from: 'controle', to: 'essentiel', label: 'En résumé' },
  ],
});

/** The memo sheets of the four keys, by the module that teaches them (`lesson.config.js`). */
export const LESSON_KNOWLEDGE = {
  modules: frAll({
    1: [
      {
        id: 'quatre-produits',
        type: 'regles',
        title: 'La double distributivité',
        summary:
          'Pour développer un produit de deux sommes, on multiplie chaque terme de la première par chaque terme de la seconde : quatre produits.',
        memo: {
          rule: `(a + b)(c + d) = ${R('ac + ad + bc + bd')}`,
          hook: 'Un rectangle découpé en quatre morceaux',
          example: '(x + 3)(x + 2) = x^2 + 5x + 6',
          trap: 'Oublier les deux produits croisés et n’écrire que deux produits',
          exam: 'J’écris les quatre produits sur une ligne, puis je réduis sur la ligne suivante',
          chip: `${R('4')} \\text{ produits}`,
          quiz: [
            {
              q: '$(x + 4)(x + 5)$ est égal à :',
              options: ['$x^2 + 9x + 20$', '$x^2 + 20$', '$x^2 + 20x + 9$'],
              correct: 0,
            },
            {
              q: 'Combien de produits écrit-on en développant $(2x + 1)(x + 7)$ ?',
              options: ['4', '2', '3'],
              correct: 0,
            },
          ],
        },
      },
    ],
    2: [
      {
        id: 'preuve',
        type: 'methodes',
        title: 'La preuve : distribuer deux fois',
        summary:
          'La double distributivité vient de la distributivité simple, utilisée deux fois : d’abord sur la seconde parenthèse entière, puis sur chacun de ses termes.',
        memo: {
          rule: `(a + b)(c + d) = ${R('a(c + d) + b(c + d)')}`,
          hook: 'La seconde parenthèse se distribue comme un seul nombre',
          example: '(x + 3)(x + 2) = x(x + 2) + 3(x + 2)',
          trap: 'Croire que la règle est à apprendre sans raison : elle se retrouve en deux lignes',
          exam: 'Si j’hésite, je développe en deux temps : une parenthèse d’abord, puis chaque facteur',
          chip: `a(c + d) ${R('+')} b(c + d)`,
          quiz: [
            {
              q: '$(x + 5)(x + 1)$ s’écrit d’abord :',
              options: ['$x(x + 1) + 5(x + 1)$', '$x(x + 1) + 5$', '$x(x + 5) + x(x + 1)$'],
              correct: 0,
            },
            {
              q: '$x(x + 1) + 5(x + 1)$ se réduit en :',
              options: ['$x^2 + 6x + 5$', '$x^2 + 5x + 6$', '$x^2 + 5$'],
              correct: 0,
            },
          ],
        },
      },
    ],
    3: [
      {
        id: 'signes',
        type: 'methodes',
        title: 'Développer avec des signes −',
        summary:
          'Chaque terme entre dans ses produits avec son signe : plus par moins donne moins, moins par moins donne plus.',
        memo: {
          rule: `(a - b)(c - d) = ac - ad - bc ${R('+ bd')}`,
          hook: 'Moins par moins donne plus',
          example: '(x - 4)(x - 3) = x^2 - 7x + 12',
          trap: 'Écrire le dernier produit avec un signe − alors que ses deux facteurs sont négatifs',
          exam: 'Je note le signe de chaque produit avant de calculer, puis je réduis',
          chip: `(-b) \\times (-d) = ${R('+bd')}`,
          quiz: [
            {
              q: '$(x - 2)(x - 6)$ est égal à :',
              options: ['$x^2 - 8x + 12$', '$x^2 - 8x - 12$', '$x^2 + 8x + 12$'],
              correct: 0,
            },
            {
              q: '$(x + 3)(x - 5)$ est égal à :',
              options: ['$x^2 - 2x - 15$', '$x^2 + 2x - 15$', '$x^2 - 2x + 15$'],
              correct: 0,
            },
          ],
        },
      },
    ],
    4: [
      {
        id: 'controle',
        type: 'methodes',
        title: 'Contrôler avec un nombre',
        summary:
          'On remplace la lettre par un nombre dans les deux écritures : des résultats différents montrent une erreur ; des résultats égaux ne prouvent rien.',
        memo: {
          rule: `\\text{deux résultats différents} \\Rightarrow ${R('\\text{une erreur}')}`,
          hook: 'Une valeur qui ne marche pas suffit à réfuter',
          example: 'x = 1 :\\ (1 + 3)(1 + 2) = 12 \\quad 1 + 5 + 6 = 12',
          trap: 'Croire qu’un contrôle réussi avec un seul nombre prouve le développement',
          exam: 'Je contrôle avec un petit nombre, par exemple 1 ou 2, jamais 0 seul',
          chip: `x = ${R('1')}`,
          quiz: [
            {
              q: 'Pour $x = 2$, $(x + 1)(x + 3)$ vaut 15 et une forme développée vaut 11. On conclut :',
              options: ['le développement a une erreur', 'le développement est prouvé', 'on ne peut rien dire'],
              correct: 0,
            },
            {
              q: 'Pour $x = 1$, les deux écritures donnent 12. On conclut :',
              options: ['c’est bon signe, sans être une preuve', 'le développement est prouvé', 'il y a une erreur'],
              correct: 0,
            },
          ],
        },
      },
    ],
  }),
};

/** Where each card sits on the MAP (percent of the map box): the rows 7, 24, 41, 59, 76, 93 and the columns 17, 50, 83. */
const POSITIONS = {
  produit: [50, 7],
  rappel: [17, 24],
  quatre: [50, 24],
  'erreur-deux': [17, 41],
  preuve: [50, 41],
  'exemple-quatre': [83, 41],
  signes: [50, 59],
  'exemple-preuve': [83, 59],
  'erreur-signe': [17, 76],
  controle: [50, 76],
  'exemple-signes': [83, 76],
  essentiel: [50, 93],
  'exemple-controle': [83, 93],
};

export const KNOWLEDGE = { graph: KNOWLEDGE_GRAPH, modules: LESSON_KNOWLEDGE.modules, positions: POSITIONS };

/** Which card of the map trains what a sitting missed: the card of each key (`kit/journey.js`). */
export const CARDS = {
  ofKey: { 'quatre-produits': 'quatre', preuve: 'preuve', signes: 'signes', controle: 'controle' },
  ofExercise: {},
  fallback: 'quatre',
};
