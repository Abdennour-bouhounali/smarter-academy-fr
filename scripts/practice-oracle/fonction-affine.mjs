// Oracle of the bank « fonction-affine » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from the numbers read in the sheet's text, in exact rationals (`q`), never from its key:
// an image is a·x + b, a slope is a difference of images over a difference of abscissas, an antecedent undoes both.
import { R, q, oracleOf } from './helpers.mjs';

const img = (a, b, x) => q(a).mul(x).add(b);
/** the slope and the intercept of the line through (x1 ; y1) and (x2 ; y2) */
const line = (x1, y1, x2, y2) => {
  const a = q(y2).sub(y1).div(q(x2).sub(x1));
  return [a, q(y1).sub(a.mul(x1))];
};

export const ORACLE = oracleOf('fonction-affine', {
  // f(x) = ax + b ; two images
  'Calculer une image': ({ S: [a, b], Q }) => Q.map(([x]) => R(img(a, b, x))),
  // « already B, A more each … » : b, a, an image
  'Des mots à la fonction': ({ S: [b, a], Q }) => [R(b), R(a), R(img(a, b, Q[2][0]))],
  // the ordinates of two points of the line
  'Deux points de la droite': ({ S: [a, b], Q }) => Q.map(([x]) => R(img(a, b, x))),
  // f(x) = b − ax : the slope is the opposite of the number before x
  'Le coefficient directeur et son signe': ({ S: [b, a] }) => [R(q(a).neg()), R(b)],
  // the intercept, then the abscissa whose image is given
  "Un point d'ordonnée donnée": ({ S: [a, b], Q }) => [R(b), R(q(Q[1][0]).sub(b).div(a))],
  // the line through (0 ; b) and (x0 ; 0)
  'Lire $a$ et $b$ sur la droite': ({ S: [x1, y1, x2, y2] }) => {
    const [a, b] = line(x1, y1, x2, y2);
    return [R(b), R(a)];
  },
  // f(x1) = y1 and f(x2) = y2
  'Retrouver $a$ et $b$': ({ S: [x1, y1, x2, y2] }) => {
    const [a, b] = line(x1, y1, x2, y2);
    return [R(a), R(b)];
  },
  // a table x1 x2 x3 / y1 y2 ? : the slope, then the missing image
  'Compléter un tableau de valeurs': ({ S: [x1, x2, x3, y1, y2] }) => {
    const [a, b] = line(x1, y1, x2, y2);
    return [R(a), R(a.mul(x3).add(b))];
  },
  // « B at the start, A less each … » : the slope is −A ; an image ; the moment it is zero
  'Une quantité qui diminue': ({ S: [b, a], Q }) => [R(q(a).neg()), R(img(q(a).neg(), b, Q[1][0])), R(q(b).div(a))],
  // two measures (y1 after x1, y2 after x2) : a, b, the moment a value is reached
  'Un problème à deux mesures': ({ S: [y1, x1, y2, x2], Q }) => {
    const [a, b] = line(x1, y1, x2, y2);
    return [R(a), R(b), R(q(Q[2][0]).sub(b).div(a))];
  },
});
