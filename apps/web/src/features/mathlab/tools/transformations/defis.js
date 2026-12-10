import { finalFigure } from './transformModel.js';

/**
 * Les défis de Zéro pour les transformations (defis/defiKit.js). Chacun lit le
 * document de l'atelier (transformState.js) : la scène où l'élève en est
 * (`history[cursor]` : ses figures, sa pile de pas), et ses réussites
 * (`practice.solved`, `puzzle.solved`).
 */
function scene(data) {
  const history = Array.isArray(data.history) ? data.history : [];
  const cursor = Number.isInteger(data.cursor) ? Math.min(history.length - 1, Math.max(0, data.cursor)) : history.length - 1;

  return history[cursor] ?? null;
}

const activeSteps = (current) => (Array.isArray(current?.steps) ? current.steps.filter((step) => step && step.enabled !== false) : []);

/** Deux listes de sommets au même endroit ? */
const samePlace = (a, b) => a.length === b.length
  && a.every((vertex, index) => Math.abs(vertex.x - b[index].x) < 1e-6 && Math.abs(vertex.y - b[index].y) < 1e-6);

export default Object.freeze([
  // une symétrie axiale dans la pile (la symétrie centrale, d'axe « origine », n'en est pas une)
  {
    id: 'symetrie-axiale',
    check: (data) => activeSteps(scene(data)).some((step) => step.kind === 'reflection' && step.axis?.type !== 'origin'),
  },
  // deux transformations (ou plus) qui ramènent la figure exactement à sa place — et dont la première la déplace vraiment
  {
    id: 'aller-retour',
    check: (data) => {
      const current = scene(data);
      const steps = activeSteps(current);
      const vertices = current?.figures?.[0]?.vertices;
      if (!Array.isArray(vertices) || vertices.length === 0 || steps.length < 2) return false;

      return !samePlace(finalFigure(vertices, [steps[0]]), vertices) && samePlace(finalFigure(vertices, steps), vertices);
    },
  },
  // un puzzle ou une question d'entraînement réussis
  { id: 'une-reussite', check: (data) => data.puzzle?.solved === true || Number(data.practice?.solved) >= 1 },
]);
