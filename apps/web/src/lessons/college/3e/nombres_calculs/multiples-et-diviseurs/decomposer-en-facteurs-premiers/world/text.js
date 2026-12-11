/** The sentences of lesson `decomposer-en-facteurs-premiers` that the kit's screens show: the names of its practice levels. */
import { frAll } from './math';

export const TEXT = frAll({
  /** The title bar and the opening card (`kit2d/world2d.js`): the LESSON's title, the story's name beside it. */
  title: 'Décomposer un nombre en facteurs premiers',
  subtitle: 'La récolte du rucher',
  /**
   * One name per level of the practice ladder, by node — each says a place of the story « La récolte du rucher » or what ITS waves ask
   * (`practice.js › PRACTICE_NODES`). The hub lists them before the node's key is forged: a name never states the rule
   * nor the key's name (no « facteur premier », « puissance », « s’arrêter », « tableur » — `practice.test.js`).
   */
  levels: {
    'plus-petit-premier': ['Course : l’atelier des séparateurs', 'Course : le morceau qui manque'],
    puissances: ['Course : l’étiqueteuse', 'Course : lire un produit'],
    arret: ['Course : l’étal, 91 et 97', 'Course : un nombre qui ne se casse pas'],
    tableur: ['Course : le bureau de la coopérative'],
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
