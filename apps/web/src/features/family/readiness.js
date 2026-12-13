/**
 * La préparation au brevet côté écran (PARENT_SPACE.md §4ter) : l'ordre des états, leurs couleurs, la phrase du
 * jour. Pur et testé (readiness.test.js). Les états viennent du serveur (BrevetReadinessService) ; rien n'est
 * recalculé ici.
 *
 * Jamais de rouge, jamais « faible » : ce qui manque est ambre et toujours suivi de ce qui est prévu.
 */

/** L'ordre de lecture d'un parent : ce qui demande son attention d'abord. */
export const STATE_ORDER = ['to_work', 'almost', 'ready', 'not_measured', 'not_seen', 'coming'];

/** Les groupes repliés à l'arrivée : ils ne demandent rien au parent. */
export const FOLDED_STATES = ['not_seen', 'coming'];

/** La pastille d'un état (classes Tailwind écrites en entier : le compilateur les lit ici). */
export const STATE_DOT = {
  ready: 'bg-emerald-500 border-emerald-500',
  almost: 'bg-nav-accent border-nav-accent',
  to_work: 'bg-amber-400 border-amber-400',
  not_measured: 'bg-white border-slate-400 border-dashed',
  not_seen: 'bg-slate-200 border-slate-200',
  coming: 'bg-slate-100 border-slate-200',
};

/** L'étiquette d'un état sur la page d'un chapitre. */
export const STATE_CHIP = {
  ready: 'bg-emerald-50 text-emerald-800',
  almost: 'bg-indigo-50 text-indigo-800',
  to_work: 'bg-amber-50 text-amber-900',
  not_measured: 'bg-slate-100 text-slate-700',
  not_seen: 'bg-slate-100 text-slate-600',
  coming: 'bg-slate-100 text-slate-600',
};

/** Les chapitres rangés par état, dans l'ordre de lecture ; un groupe vide n'existe pas. */
export function groupUnits(units = []) {
  return STATE_ORDER.map((state) => ({ state, units: units.filter((u) => u.state === state) })).filter((g) => g.units.length > 0);
}

/**
 * LA phrase du jour : des mots avant les chiffres, et jamais un reproche.
 * @returns {{ key: string, count?: number }} la clé de `space.today.verdict` et son compte
 */
export function verdictOf(activeDays) {
  const days = Math.max(0, activeDays || 0);
  if (days === 0) return { key: 'none' };
  if (days >= 3) return { key: 'good' };
  return { key: 'some', count: days };
}

/** A-t-on mesuré quelque chose, dans au moins un chapitre ? */
export function hasMeasure(summary) {
  return Boolean(summary) && summary.ready + summary.almost + summary.to_work > 0;
}
