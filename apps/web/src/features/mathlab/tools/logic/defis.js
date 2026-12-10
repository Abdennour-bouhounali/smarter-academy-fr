import { DEFAULT_COUNTEREXAMPLE_ID } from './presets.js';

/**
 * Les défis de Zéro pour « Logique et raisonnement » (defis/defiKit.js). Chacun
 * lit le document de l'atelier (logicState.js) : le contre-exemple TROUVÉ
 * (`counterexample: { id, found }` — `found` n'est écrit que si la valeur
 * essayée contredit vraiment l'affirmation) et l'entraînement (`practice.solved`).
 */
const found = (data) => Number.isFinite(data.counterexample?.found);

export default Object.freeze([
  // un contre-exemple à une affirmation
  { id: 'un-contre-exemple', check: (data) => found(data) },
  // un contre-exemple à une AUTRE affirmation que celle d'ouverture
  { id: 'une-autre-affirmation', check: (data) => found(data) && data.counterexample.id !== DEFAULT_COUNTEREXAMPLE_ID },
  // trois questions réussies à l'entraînement
  { id: 'trois-reussites', check: (data) => Number(data.practice?.solved) >= 3 },
]);
