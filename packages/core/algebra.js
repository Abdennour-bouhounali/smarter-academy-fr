/**
 * algebra — fonctions affines et linéaires, côté mathématique pur.
 *
 * Une fonction affine est ici le couple `{a, b}` signifiant f(x) = a·x + b
 * (linéaire quand b = 0). Le rendu, la couleur et le repère n'existent pas à
 * ce niveau : ce fichier ne connaît que des nombres.
 */

import { roundTo } from './numberFormat.js';

/** Évalue une fonction affine f(x) = a·x + b (linéaire quand b === 0). */
export function evaluateAffineFunction(a, b, x) {
  return a * x + b;
}

/** Vrai si la fonction est linéaire : elle passe par l'origine. */
export function isLinearAffine(f) {
  return roundTo(f.b) === 0;
}
