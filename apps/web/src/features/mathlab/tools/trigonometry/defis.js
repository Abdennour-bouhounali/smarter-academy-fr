import { solveRightTriangle } from './trigMath.js';

/**
 * Les défis de Zéro pour la trigonométrie (defis/defiKit.js). Chacun lit le
 * document du labo (trigState.js) : le triangle rectangle que l'élève règle
 * (`triangle: { given, angle, opposite, adjacent, hypotenuse }`, résolu par le
 * moteur du labo) et son entraînement (`practice.solved`).
 */
const near = (a, b, tolerance = 1e-6) => Math.abs(a - b) < tolerance;

function triangle(data) {
  if (data.mode !== 'triangle' || !data.triangle) return null;
  const solved = solveRightTriangle(data.triangle.given, data.triangle);

  return solved.ok ? solved : null;
}

export default Object.freeze([
  // un triangle rectangle dont les deux côtés de l'angle droit ont la même longueur
  { id: 'cotes-egaux', check: (data) => { const t = triangle(data); return Boolean(t) && near(t.opposite, t.adjacent, 1e-4); } },
  // le triangle de côtés 3, 4 et 5
  {
    id: 'trois-quatre-cinq',
    check: (data) => {
      const t = triangle(data);
      if (!t) return false;
      const [small, middle] = [t.opposite, t.adjacent].sort((a, b) => a - b);

      return near(small, 3, 1e-4) && near(middle, 4, 1e-4) && near(t.hypotenuse, 5, 1e-4);
    },
  },
  // trois questions réussies à l'entraînement
  { id: 'trois-reussites', check: (data) => Number(data.practice?.solved) >= 3 },
]);
