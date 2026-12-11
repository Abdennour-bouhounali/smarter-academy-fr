/** The sentences of lesson `trouver-le-pgcd` that the kit's screens show: the names of its practice levels. */
import { frAll } from './math';

export const TEXT = frAll({
  /** The title bar and the opening card (`kit2d/world2d.js`): the LESSON's title, the story's name beside it. */
  title: 'Trouver le PGCD de deux nombres',
  subtitle: 'L’atelier des nichoirs',
  /**
   * One name per level of the practice ladder, by node — each says a place of the story « L’atelier des nichoirs » or
   * what ITS waves ask (`practice.js › PRACTICE_NODES`). The hub lists them before the node's key is forged: a name never
   * states the rule nor the key's name (no « commun », « PGCD », « lots identiques », « exposant », « Euclide » —
   * `practice.test.js`).
   */
  levels: {
    'diviseurs-communs': ['Course : la scie et ses deux tasseaux', 'Course : la plus longue sans chute'],
    'lots-identiques': ['Course : la table des sachets'],
    'pgcd-facteurs': ['Course : l’étagère des cartons', 'Course : lire deux étiquettes'],
    euclide: ['Course : la scie à panneau', 'Course : des panneaux immenses'],
    exam: ['Course : tout l’atelier', 'Course : au rythme du brevet'],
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
