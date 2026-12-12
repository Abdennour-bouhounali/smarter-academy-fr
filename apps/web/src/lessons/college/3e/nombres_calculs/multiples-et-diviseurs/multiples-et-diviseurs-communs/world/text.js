/** The sentences of lesson `multiples-et-diviseurs-communs` that the kit's screens show: the names of its practice levels. */
import { frAll } from './math';

export const TEXT = frAll({
  /** The title bar and the opening card (`kit2d/world2d.js`): the LESSON's title, the story's name beside it. */
  title: 'Engrenages et rendez-vous : quand deux rythmes se retrouvent',
  subtitle: 'Le musée des automates',
  /**
   * One name per level of the practice ladder, by node — each says a place of the story « Le musée des automates » or
   * what ITS waves ask
   * (`practice.js › PRACTICE_NODES`). The hub lists them before the node's key is forged: a name never states the rule
   * nor the key's name (no « commun », « multiple », « exposant », « facteurs », « rendez-vous », « cycle » —
   * `practice.test.js`).
   */
  levels: {
    'pilier-commun': ['Course : la boîte à musique', 'Course : la bande perforée'],
    'ppcm-facteurs': ['Course : la toile de fond', 'Course : les nombres décomposés'],
    'traduire-rendez-vous': ['Course : les engrenages', 'Course : les roues et les bus'],
    'cinq-equipes': ['Course : le calendrier du hall', 'Course : les jours de repos'],
    exam: ['Course : tout le musée', 'Course : au rythme du brevet'],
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
