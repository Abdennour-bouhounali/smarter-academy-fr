import { isSolvedForm } from './equation.js';
import * as R from './rational.js';

/**
 * Les défis de Zéro pour l'atelier d'algèbre (defis/defiKit.js). Chacun lit le
 * document de l'atelier (algebraState.js) : le CHEMIN de l'équation
 * (`steps`, `cursor`) et la droite de « Fonctions » (`functions: { family, a, b }`).
 *
 * Une équation n'est « résolue » que si l'élève a fait au moins une opération
 * et que la ligne où il est dit `x = nombre` — taper « x = 5 » ne gagne rien.
 */
function reached(data) {
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const cursor = Number.isInteger(data.cursor) ? Math.min(steps.length - 1, Math.max(0, data.cursor)) : steps.length - 1;
  const equation = steps[cursor]?.equation;
  if (cursor < 1 || !equation || equation.relation !== '=' || !isSolvedForm(equation)) return null;
  const constant = R.isZero(equation.left.a) ? equation.left.b : equation.right.b;

  return R.toNumber(constant);
}

export default Object.freeze([
  // l'équation affichée, menée pas à pas jusqu'à « x = … »
  { id: 'isoler-x', check: (data) => reached(data) !== null },
  // SA propre équation, dont la solution est 5, résolue en deux opérations au moins
  { id: 'solution-5', check: (data) => reached(data) === 5 && data.steps.length >= 3 },
  // dans « Fonctions », une droite qui descend et coupe l'axe des ordonnées en 3
  {
    id: 'droite-qui-descend',
    check: (data) => data.section === 'functions' && data.functions?.family === 'affine' && Number(data.functions.a) < 0 && Number(data.functions.b) === 3,
  },
]);
