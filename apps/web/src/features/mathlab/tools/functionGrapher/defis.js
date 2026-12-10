import { compileSource } from './expressionEvaluator.js';

/**
 * Les défis de Zéro pour le traceur de courbes (defis/defiKit.js). Chacun lit
 * le document du grapheur : `{ functions: [{ expression, visible }] }`
 * (grapherState.js), et JUGE les expressions avec le moteur du grapheur lui-même
 * — une droite est reconnue à ses valeurs, pas à son écriture : « 2x », « x+x »
 * et « 4x/2 » sont la même.
 */
const near = (a, b) => Math.abs(a - b) < 1e-9;

/** Les droites tracées : `{ slope, intercept, at }` pour chaque fonction visible qui est affine. */
function lines(data) {
  const out = [];
  for (const entry of Array.isArray(data.functions) ? data.functions : []) {
    if (!entry || entry.visible === false || typeof entry.expression !== 'string' || entry.expression.trim() === '') continue;
    const compiled = compileSource(entry.expression);
    if (!compiled.ok) continue;
    const at = compiled.fn;
    const intercept = at(0);
    const slope = at(1) - intercept;
    const affine = [-7, -2.5, 3, 11].every((x) => Number.isFinite(at(x)) && near(at(x), intercept + slope * x));
    if (Number.isFinite(intercept) && Number.isFinite(slope) && affine) out.push({ slope, intercept, at });
  }

  return out;
}

/** Deux droites de la liste qui remplissent la condition ? */
const somePair = (list, test) => list.some((a, i) => list.slice(i + 1).some((b) => test(a, b)));

export default Object.freeze([
  // une droite qui passe par l'origine, et qui n'est pas l'axe des abscisses
  { id: 'par-l-origine', check: (data) => lines(data).some((line) => near(line.intercept, 0) && !near(line.slope, 0)) },
  // deux droites parallèles, pas confondues
  { id: 'deux-paralleles', check: (data) => somePair(lines(data), (a, b) => near(a.slope, b.slope) && !near(a.intercept, b.intercept)) },
  // deux droites qui se coupent au point (2 ; 3)
  { id: 'croisement-2-3', check: (data) => somePair(lines(data), (a, b) => !near(a.slope, b.slope) && near(a.at(2), 3) && near(b.at(2), 3)) },
]);
