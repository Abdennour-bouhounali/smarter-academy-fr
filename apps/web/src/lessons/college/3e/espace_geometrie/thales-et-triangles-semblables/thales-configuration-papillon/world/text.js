/** The sentences of lesson `thales-configuration-papillon` that the kit's screens show: the names of its practice levels. */
import { frAll, K } from './math';

export const TEXT = frAll({
  /** The title bar and the opening card (`kit2d/world2d.js`): the LESSON's title, the story's name beside it. */
  title: 'Le théorème de Thalès en papillon',
  subtitle: 'La course d’orientation',
  /**
   * One name per level of the practice ladder, by node — each says a place of the park or what ITS waves ask
   * (`practice.js › PRACTICE_NODES`). The hub lists them before the node's key is forged: a name never states the rule
   * nor the key's name (no « Thalès », « papillon », « sommet », « rapport » — `text.test.js`).
   */
  levels: {
    [K.papillon]: ['Sortie : le kiosque', 'Sortie : les deux allées'],
    [K.calcul]: ['Sortie : la prairie fermée', 'Sortie : les morceaux d’allée'],
    exam: ['Sortie : tout le parc', 'Sortie : au rythme du brevet'],
  },
  /** The real-world worlds of the lesson's cases: none. */
  worlds: {},
  /** The summary node of the practice hub. */
  summary: {
    icon: '🏆',
    title: 'Défi du brevet',
    text: 'Des questions des deux clés mêlées, plus vite : la révision avant le brevet.',
  },
  busy: '',
});
