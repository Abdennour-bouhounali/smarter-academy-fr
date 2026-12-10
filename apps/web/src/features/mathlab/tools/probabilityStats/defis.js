import { parseDataset } from './datasetStatistics.js';

/**
 * Les défis de Zéro pour « Probabilités et statistiques » (defis/defiKit.js).
 * Chacun lit le document du labo : `{ simulation: { experimentId, total },
 * dataset }` (probabilityState.js) — une expérience se LANCE, elle n'est
 * jamais reçue toute faite, donc `simulation` dit ce que l'élève a tiré.
 */
const drawn = (data, experimentId) => (data.simulation && data.simulation.experimentId === experimentId ? data.simulation.total : 0);

export default Object.freeze([
  // la pièce, au moins mille fois : la fréquence se calme
  { id: 'mille-lancers', check: (data) => drawn(data, 'coin') >= 1000 },
  // deux dés, au moins cinq cents fois : une somme sort plus que les autres
  { id: 'deux-des', check: (data) => drawn(data, 'twoDice') >= 500 },
  // une série de cinq valeurs, pas toutes égales, de moyenne 12
  {
    id: 'moyenne-12',
    check: (data) => {
      const { values, invalid } = parseDataset(data.dataset);
      if (invalid.length > 0 || values.length !== 5 || values.every((value) => value === values[0])) return false;

      return Math.abs(values.reduce((sum, value) => sum + value, 0) - 60) < 1e-9;
    },
  },
]);
