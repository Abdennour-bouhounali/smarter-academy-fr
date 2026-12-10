/**
 * Les défis de Zéro pour « Grandeurs et mesures » (defis/defiKit.js). Chacun
 * lit le document de l'atelier (measureState.js) : le carnet de chaque enquête
 * (`records[<enquête>]: { observations, stage }`). L'étape « found » n'est
 * écrite que si la règle de l'élève est la bonne ET qu'il l'a mise à l'épreuve.
 */
const records = (data) => (data.records && typeof data.records === 'object' ? Object.values(data.records) : []);
const proven = (record) => record?.stage === 'found' || record?.stage === 'explained';

export default Object.freeze([
  // trois mesures notées dans une même enquête
  { id: 'trois-mesures', check: (data) => records(data).some((record) => Array.isArray(record?.observations) && record.observations.length >= 3) },
  // une règle trouvée et mise à l'épreuve
  { id: 'une-regle', check: (data) => records(data).some(proven) },
  // deux enquêtes menées jusqu'à leur règle
  { id: 'deux-enquetes', check: (data) => records(data).filter(proven).length >= 2 },
]);
