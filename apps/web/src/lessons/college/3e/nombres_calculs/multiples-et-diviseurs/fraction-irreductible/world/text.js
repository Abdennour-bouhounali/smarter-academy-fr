/** The sentences of lesson `fraction-irreductible` that the kit's screens show: the names of its practice levels. */
import { frAll } from './math';

export const TEXT = frAll({
  /** The title bar and the opening card (`kit2d/world2d.js`): the LESSON's title, the story's name beside it. */
  title: 'Rendre une fraction irréductible',
  subtitle: 'La fresque du préau',
  /**
   * One name per level of the practice ladder, by node — each says a place of the story « La fresque du préau » or what ITS waves ask
   * (`practice.js › PRACTICE_NODES`). The hub lists them before the node's key is forged: a name never states the rule
   * nor the key's name (no « facteur », « barrer », « irréductible », « PGCD », « résultat » — `practice.test.js`).
   */
  levels: {
    'simplifier-facteurs': ['Course : le mur du préau'],
    irreductible: ['Course : le mur qui tient'],
    'diviser-par-le-pgcd': ['Course : une seule pose', 'Course : la feuille de Mme Roche'],
    'resultat-irreductible': ['Course : les deux équipes', 'Course : sommes et produits'],
    exam: ['Course : tout le chemin', 'Course : au rythme du brevet'],
  },
  /** The real-world worlds of the lesson's cases: none. */
  worlds: {},
  /** The summary node of the practice hub. */
  summary: {
    icon: '🏆',
    title: 'Défi du brevet',
    text: 'Des questions des quatre clés mêlées, plus vite : la révision avant le brevet.',
  },
  busy: '',
});
