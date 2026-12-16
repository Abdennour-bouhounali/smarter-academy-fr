/** Les nombres de l'espace « Usage », écrits pour être lus : purs, testés. */

/** 45 s · 12 min · 3 h 05 — jamais un zéro inventé : `null` reste un tiret. */
export function duration(seconds) {
  if (seconds === null || seconds === undefined) return '—';
  const s = Math.round(seconds);
  if (s < 60) return `${s} s`;
  const minutes = Math.round(s / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60).toLocaleString('fr-FR')} h${rest ? ` ${String(rest).padStart(2, '0')}` : ''}`;
}

/** L'écart à la période d'avant, en pour cent entiers ; `null` quand il n'y a rien à comparer. */
export function change(now, before) {
  if (!before || now === null || now === undefined) return null;
  return Math.round(((now - before) / before) * 100) || 0; // jamais « -0 »
}

/** La part, en pour cent entiers ; `null` sans total. */
export const share = (part, total) => (total > 0 ? Math.round((part / total) * 100) : null);
