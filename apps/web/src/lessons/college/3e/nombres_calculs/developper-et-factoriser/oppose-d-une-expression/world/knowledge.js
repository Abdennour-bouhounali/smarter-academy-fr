/**
 * What the « fiche de connaissances » shows for lesson `oppose-d-une-expression`: the lesson's mind map (its cards and
 * their labelled links), the memo sheet of each of its three keys, and where each card sits on the map. The memo items
 * carry the ids of the KEYS (`world/yard.js`), which is what `pack.coach` names; the unit's summary reads their short
 * form (`features/revision/unitSummary.js`). Own numbers, away from the yard's rounds and from the bank.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** What CHANGES in a rule of the memo sheet (red). */
const R = (x) => `\\textcolor{#e11d48}{${x}}`;

export const KNOWLEDGE_GRAPH = frAll({
  root: 'expression',
  nodes: [
    {
      id: 'expression',
      kind: 'concept',
      lane: 'center',
      requires: 'oppose',
      title: 'L’opposé d’une expression',
      subtitle: 'retourner tout le lot',
      context: {
        text: 'Annuler une commande, c’est retourner chaque dalle du lot : ce qui était à poser est à retirer, ce qui était à retirer est à poser. L’opposé de $2x + 3$ est $-2x - 3$.',
      },
      reveals: ['rappel', 'oppose'],
    },
    {
      id: 'rappel',
      kind: 'prerequisite',
      lane: 'start',
      requires: 'oppose',
      title: 'L’opposé d’un nombre',
      subtitle: 'leur somme est 0',
      context: {
        text: 'L’opposé de 5 est $-5$, l’opposé de $-7$ est 7. Un nombre et son opposé s’annulent : leur somme est 0.',
      },
      reveals: [],
    },
    {
      id: 'oppose',
      kind: 'relationship',
      lane: 'center',
      requires: 'oppose',
      notebook: true,
      title: 'L’opposé d’une somme',
      subtitle: 'le signe de CHAQUE terme change',
      reveals: ['erreur-premier', 'exemple-oppose', 'parenthese'],
    },
    {
      id: 'erreur-premier',
      kind: 'common_mistake',
      lane: 'start',
      requires: 'oppose',
      title: 'Seul le premier terme change',
      subtitle: '$-(2x + 3) = -2x + 3$ ?',
      context: {
        parts: [
          { role: 'wrong', text: '$-(2x + 3) = -2x + 3$.' },
          { role: 'why', text: 'Le signe − porte sur toute la parenthèse : $+3$ devient $-3$ lui aussi.' },
          { role: 'right', text: '$-(2x + 3) = -2x - 3$.' },
        ],
      },
      reveals: [],
    },
    {
      id: 'exemple-oppose',
      kind: 'example',
      lane: 'end',
      requires: 'oppose',
      title: 'L’opposé de $4x - 7$',
      subtitle: '$-4x + 7$',
      context: {
        formula: '$-(4x - 7) = -4x + 7$',
        text: 'Contrôle avec $x = 2$ : l’expression vaut $4 \\times 2 - 7 = 1$, son opposé vaut $-8 + 7$, soit $-1$.',
      },
      reveals: [],
    },
    {
      id: 'parenthese',
      kind: 'method',
      lane: 'center',
      requires: 'parenthese',
      notebook: true,
      title: 'Supprimer une parenthèse',
      subtitle: '− devant : tout change · + devant : rien',
      reveals: ['erreur-moins', 'exemple-parenthese', 'facteur'],
    },
    {
      id: 'erreur-moins',
      kind: 'common_mistake',
      lane: 'start',
      requires: 'parenthese',
      title: 'Le dernier signe oublié',
      subtitle: '$5x - (2x - 4) = 5x - 2x - 4$ ?',
      context: {
        parts: [
          { role: 'wrong', text: '$5x - (2x - 4) = 5x - 2x - 4$.' },
          { role: 'why', text: '$-4$ est dans la parenthèse : le − placé devant elle le change en $+4$.' },
          { role: 'right', text: '$5x - (2x - 4) = 5x - 2x + 4 = 3x + 4$.' },
        ],
      },
      reveals: [],
    },
    {
      id: 'exemple-parenthese',
      kind: 'example',
      lane: 'end',
      requires: 'parenthese',
      title: 'Un + et un − devant',
      subtitle: '$7x + (3 - 2x) - (x + 5)$',
      context: {
        formula: '$7x + (3 - 2x) - (x + 5) = 7x + 3 - 2x - x - 5$',
        text: 'Le + ne change aucun signe, le − les change tous. On réduit : $4x - 2$.',
      },
      reveals: [],
    },
    {
      id: 'facteur',
      kind: 'method',
      lane: 'center',
      requires: 'facteur-negatif',
      notebook: true,
      title: 'Un facteur négatif devant',
      subtitle: 'il multiplie chaque terme, signe compris',
      reveals: ['erreur-facteur', 'exemple-facteur', 'essentiel'],
    },
    {
      id: 'erreur-facteur',
      kind: 'common_mistake',
      lane: 'start',
      requires: 'facteur-negatif',
      title: 'Moins par moins oublié',
      subtitle: '$-3(x - 4) = -3x - 12$ ?',
      context: {
        parts: [
          { role: 'wrong', text: '$-3(x - 4) = -3x - 12$.' },
          { role: 'why', text: 'Le facteur est $-3$ : $-3 \\times (-4) = +12$, moins par moins donne plus.' },
          { role: 'right', text: '$-3(x - 4) = -3x + 12$.' },
        ],
      },
      reveals: [],
    },
    {
      id: 'exemple-facteur',
      kind: 'example',
      lane: 'end',
      requires: 'facteur-negatif',
      title: 'Développer puis réduire',
      subtitle: '$8x - 2(3x - 5)$',
      context: {
        formula: '$8x - 2(3x - 5) = 8x - 6x + 10$',
        text: 'Le facteur $-2$ multiplie $3x$ puis $-5$. On réduit : $2x + 10$.',
      },
      reveals: [],
    },
    {
      id: 'essentiel',
      kind: 'takeaway',
      lane: 'center',
      requires: 'facteur-negatif',
      title: 'L’essentiel',
      subtitle: 'un signe devant une parenthèse agit sur tout',
      context: {
        text: 'Un − devant une parenthèse change le signe de chaque terme ; un + n’en change aucun ; un facteur négatif multiplie chaque terme et change son signe.',
        note: 'Pour te contrôler, remplace la lettre par un nombre dans les deux écritures : elles doivent donner le même résultat.',
      },
      reveals: [],
    },
  ],
  edges: [
    { from: 'expression', to: 'rappel', label: 'Rappel' },
    { from: 'expression', to: 'oppose', label: 'La règle' },
    { from: 'oppose', to: 'erreur-premier' },
    { from: 'oppose', to: 'exemple-oppose', label: 'Exemple' },
    { from: 'oppose', to: 'parenthese', label: 'Dans un calcul' },
    { from: 'parenthese', to: 'erreur-moins' },
    { from: 'parenthese', to: 'exemple-parenthese', label: 'Exemple' },
    { from: 'parenthese', to: 'facteur', label: 'Avec un facteur' },
    { from: 'facteur', to: 'erreur-facteur' },
    { from: 'facteur', to: 'exemple-facteur', label: 'Exemple' },
    { from: 'facteur', to: 'essentiel', label: 'En résumé' },
  ],
});

/** The memo sheets of the three keys, by the module that teaches them (`lesson.config.js`). */
export const LESSON_KNOWLEDGE = {
  modules: frAll({
    1: [
      {
        id: 'oppose',
        type: 'regles',
        title: 'L’opposé d’une expression',
        summary: 'Prendre l’opposé d’une somme ou d’une différence, c’est changer le signe de chacun de ses termes.',
        memo: {
          rule: `-(a + b) = ${R('-a - b')} \\quad -(a - b) = ${R('-a + b')}`,
          hook: 'Retourner chaque dalle du lot',
          example: '-(4x - 7) = -4x + 7',
          trap: 'Changer seulement le signe du premier terme',
          exam: 'J’écris l’opposé terme après terme, puis je contrôle avec un nombre à la place de la lettre',
          chip: `${R('-')}(a + b)`,
          quiz: [
            { q: 'L’opposé de $3x + 5$ est :', options: ['$-3x - 5$', '$-3x + 5$', '$3x - 5$'], correct: 0 },
            { q: '$-(6 - 2x)$ est égal à :', options: ['$-6 + 2x$', '$-6 - 2x$', '$6 + 2x$'], correct: 0 },
          ],
        },
      },
    ],
    2: [
      {
        id: 'parenthese',
        type: 'methodes',
        title: 'Supprimer une parenthèse',
        summary:
          'Un − devant une parenthèse change le signe de chaque terme qu’elle contient ; un + devant elle n’en change aucun.',
        memo: {
          rule: `a - (b + c) = a ${R('- b - c')} \\quad a + (b - c) = a + b - c`,
          hook: 'Moins devant : tout change. Plus devant : rien ne change',
          example: '5x - (2x - 4) = 3x + 4',
          trap: 'Oublier de changer le signe du dernier terme de la parenthèse',
          exam: 'Je regarde le signe placé devant la parenthèse, je la supprime en une ligne, puis je réduis',
          chip: `a ${R('-')} (\\ldots)`,
          quiz: [
            { q: '$9x - (4x + 1)$ est égal à :', options: ['$5x - 1$', '$5x + 1$', '$13x - 1$'], correct: 0 },
            { q: '$2x + (5 - 3x)$ est égal à :', options: ['$-x + 5$', '$5x + 5$', '$-x - 5$'], correct: 0 },
          ],
        },
      },
    ],
    3: [
      {
        id: 'facteur-negatif',
        type: 'methodes',
        title: 'Développer avec un facteur négatif',
        summary:
          'Le facteur multiplie chaque terme de la parenthèse, signe compris : moins par plus donne moins, moins par moins donne plus.',
        memo: {
          rule: `-k(a + b) = ${R('-ka - kb')} \\quad -k(a - b) = ${R('-ka + kb')}`,
          hook: 'Le facteur emporte son signe sur chaque terme',
          example: '-3(x - 4) = -3x + 12',
          trap: 'Multiplier le deuxième terme sans changer son signe',
          exam: 'J’écris un produit par terme avec son signe, puis je réduis ce qui se ressemble',
          chip: `${R('-k')}(a + b)`,
          quiz: [
            { q: '$-2(x + 6)$ est égal à :', options: ['$-2x - 12$', '$-2x + 12$', '$-2x + 6$'], correct: 0 },
            { q: '$7x - 3(x - 2)$ est égal à :', options: ['$4x + 6$', '$4x - 6$', '$4x - 2$'], correct: 0 },
          ],
        },
      },
    ],
  }),
};

/** Where each card sits on the MAP (percent of the map box): the rows 7, 24, 41, 59, 76 and the columns 17, 50, 83. */
const POSITIONS = {
  expression: [50, 7],
  rappel: [17, 24],
  oppose: [50, 24],
  'erreur-premier': [17, 41],
  parenthese: [50, 41],
  'exemple-oppose': [83, 41],
  'erreur-moins': [17, 59],
  facteur: [50, 59],
  'exemple-parenthese': [83, 59],
  'erreur-facteur': [17, 76],
  essentiel: [50, 76],
  'exemple-facteur': [83, 76],
};

export const KNOWLEDGE = { graph: KNOWLEDGE_GRAPH, modules: LESSON_KNOWLEDGE.modules, positions: POSITIONS };

/** Which card of the map trains what a sitting missed: the card of each key (`kit/journey.js`). */
export const CARDS = {
  ofKey: { oppose: 'oppose', parenthese: 'parenthese', 'facteur-negatif': 'facteur' },
  ofExercise: {},
  fallback: 'oppose',
};
