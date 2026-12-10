import { gcd, isPrime } from './numberTheory.js';

/**
 * Les défis de Zéro pour le labo des nombres (defis/defiKit.js). Chacun lit le
 * document du labo (numberState.js) : le nombre exploré (`explorer.value`),
 * les deux nombres du PGCD (`gcdLcm: { a, b }`), les points de la droite
 * graduée (`line.points`, des fractions `{ n, d }`).
 *
 * Un labo neuf ne gagne rien : il explore 360, son PGCD est celui de 84 et 36
 * (12), sa droite porte un quart et trois quarts.
 */
export default Object.freeze([
  // un nombre premier plus grand que 100
  { id: 'premier-100', check: (data) => Number.isInteger(data.explorer?.value) && data.explorer.value > 100 && isPrime(data.explorer.value) },
  // deux nombres différents dont le PGCD vaut 15
  {
    id: 'pgcd-15',
    check: (data) => Number.isInteger(data.gcdLcm?.a) && Number.isInteger(data.gcdLcm?.b) && data.gcdLcm.a !== data.gcdLcm.b
      && data.gcdLcm.a > 0 && data.gcdLcm.b > 0 && gcd(data.gcdLcm.a, data.gcdLcm.b) === 15,
  },
  // cinq quarts posés sur la droite graduée
  {
    id: 'cinq-quarts',
    check: (data) => Array.isArray(data.line?.points) && data.line.points.some((point) => point && point.d !== 0 && point.n * 4 === point.d * 5),
  },
]);
