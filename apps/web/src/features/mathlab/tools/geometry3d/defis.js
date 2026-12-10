/**
 * Les défis de Zéro pour « Solides » (defis/defiKit.js). Chacun lit le
 * document de l'instrument : `{ shape, dimensions }` (geometryState.js).
 *
 * Les nombres sont choisis pour qu'un solide par défaut ne gagne rien : le
 * cube arrive avec un côté de 2 (volume 8), le pavé en 4 × 2 × 3 (volume 24).
 */
const near = (value, target) => Math.abs(value - target) < 1e-6;

export default Object.freeze([
  // un cube dont le volume vaut 27 : le côté se cherche
  { id: 'cube-27', check: (data) => data.shape === 'cube' && near(data.dimensions.side ** 3, 27) },
  // un pavé droit de volume 30 : trois arêtes à accorder
  {
    id: 'pave-30',
    check: (data) => data.shape === 'cuboid' && near(data.dimensions.length * data.dimensions.width * data.dimensions.height, 30),
  },
  // une boule de diamètre 5 : le rayon n'est pas le diamètre (la boule arrive avec un rayon de 2)
  { id: 'boule-5', check: (data) => data.shape === 'sphere' && near(2 * data.dimensions.radius, 5) },
]);
