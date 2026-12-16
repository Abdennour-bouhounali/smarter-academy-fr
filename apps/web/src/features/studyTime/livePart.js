/**
 * L'ENDROIT DE LA LEÇON où l'élève se trouve (docs/architecture/USAGE_TRACKING.md §2) : le monde ouvert l'annonce à
 * chaque changement de scène (`kit2d/world2d.js › go`, branché par `SlabYard`), l'horloge du temps d'étude le lit.
 * Le temps écoulé appartient à l'étape QUITTÉE : ceux qui écoutent sont prévenus AVANT le changement.
 */
let part = null;
const listeners = new Set();

export const livePart = () => part;

/** @param {string|null} next l'id de l'étape ; `null` quand le monde se ferme */
export function setLivePart(next) {
  const clean = typeof next === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/.test(next) ? next : null;
  if (clean === part) return;
  for (const before of listeners) before(clean);
  part = clean;
}

/** @param {(next: string|null) => void} fn appelée juste avant chaque changement @returns {() => void} */
export function onLivePart(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
