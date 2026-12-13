/**
 * LA CARTE DE RÉSULTAT que le parent peut envoyer (carte de décision d'achat, ligne « Platform ») — sa partie pure.
 *
 * Elle ne dit que ce qui donne envie : des chapitres prêts ou presque prêts, et un « Avant → Aujourd'hui » seulement
 * quand il y a eu du progrès. Jamais une carte qui fait honte à un enfant : sans rien de prêt ni de presque prêt, et
 * sans progrès depuis le début, il n'y a pas de carte. Les états viennent du serveur (BrevetReadinessService) ; rien
 * n'est recalculé ici.
 */

const reached = (counts) => (counts?.ready ?? 0) + (counts?.almost ?? 0);

/**
 * @param {object|null} readiness la réponse `readiness` de GET /parent/children/{id}/readiness
 * @returns {{ show: boolean, mode?: 'progress'|'today', metric?: 'ready'|'reached'|null, before?: number, after?: number, now?: number, ready?: number, almost?: number,
 *   total?: number, since?: string|null, stations?: string[] }}
 */
export function cardFacts(readiness) {
  if (!readiness?.summary) return { show: false };
  const { summary } = readiness;
  const units = Array.isArray(readiness.units) ? readiness.units : [];
  const total = summary.total ?? units.length;
  const ready = summary.ready ?? 0;
  const almost = summary.almost ?? 0;
  const progress = readiness.progress ?? null;
  const now = ready + almost;
  if (now === 0) return { show: false };
  // « Avant → Aujourd'hui » seulement s'il y a un vrai progrès : jamais un chiffre qui baisse sur une carte envoyée.
  // Les chapitres PRÊTS d'abord (le même chiffre que le bloc « Depuis le point de départ » de « Chapitres ») ; sinon
  // les prêts ou presque prêts.
  const first = progress?.first ?? null;
  const metric = first && ready > (first.ready ?? 0) ? 'ready' : first && now > reached(first) ? 'reached' : null;
  const progressed = metric !== null;
  // Les stations de la ligne : ce qui est atteint, le reste neutre (jamais l'ambre d'un chapitre à travailler).
  const stations = units.map((u) => (u.state === 'ready' || u.state === 'almost' ? u.state : 'other'));
  return {
    show: true,
    mode: progressed ? 'progress' : 'today',
    metric,
    before: metric === 'ready' ? (first.ready ?? 0) : metric === 'reached' ? reached(first) : null,
    after: metric === 'ready' ? ready : now,
    now,
    ready,
    almost,
    total,
    since: progressed ? (first.date ?? null) : null,
    stations,
  };
}

/** Le lien sans « https:// » : ce qui s'écrit sur la carte. */
export function displayUrl(url) {
  return String(url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/** La taille du prénom : il tient toujours sur une ligne de la carte (1080 de large). */
export function nameSize(name) {
  const len = Math.max(1, String(name || '').length);
  return Math.max(64, Math.min(140, Math.floor(1500 / len)));
}
