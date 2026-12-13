/**
 * Ce que les pages du parent lisent dans la semaine (ParentReportService::week()) — pur et testé (weekFacts.test.js).
 * Les phrases viennent du serveur (`headline`, la même que le courriel du dimanche, révision d'un contrôle comprise :
 * ParentReportService::testRevision est le seul lecteur de cette forme) ; rien n'est recalculé ici.
 */

/**
 * Les séances de la semaine telles que le courriel les compte (depuis le début du plan), sinon celles du plan.
 * `null` sans plan, ou quand aucune séance n'est prévue cette semaine.
 * @returns {{ done: number, total: number } | null}
 */
export function weekSessions(report, plan) {
  const own = report?.sessions;
  if (own && Number.isFinite(own.total)) return own.total > 0 ? { done: own.done ?? 0, total: own.total } : null;
  if (plan?.week && Number.isFinite(plan.week.total) && plan.week.total > 0) return { done: plan.week.done ?? 0, total: plan.week.total };
  return null;
}

/** `3e_<leçon>_P2` → `<leçon>` (l'identifiant d'un savoir-faire porte sa leçon). */
export function lessonCodeOfPoint(code) {
  const m = /^[^_]+_(.+)_P\d+$/.exec(String(code ?? ''));
  return m ? m[1] : null;
}

/**
 * LES MOTS DU PARENT : des savoir-faire (`{ code, title }`, l'énoncé technique du réseau) regroupés par LEÇON, avec
 * un compte — « Trouver le PGCD — 2 points sur 4 ». Le titre et le total viennent de « La progression en détail »
 * (`progress.lessons[]`, ParentProgressService) ; sans eux, le point garde sa leçon inconnue (`title: null`).
 * L'ordre est celui des points reçus.
 * @returns {{ code: string, title: string | null, count: number, total: number | null, points: object[] }[]}
 */
export function lessonsOfPoints(points = [], progress = null) {
  const byCode = new Map((progress?.lessons ?? []).map((l) => [l.code, l]));
  const groups = new Map();
  for (const p of points) {
    const code = lessonCodeOfPoint(p.code) ?? p.code;
    if (!groups.has(code)) {
      const lesson = byCode.get(code);
      groups.set(code, {
        code,
        title: lesson?.title ?? null,
        count: 0,
        total: lesson?.learningPoints?.length || null,
        points: [],
      });
    }
    const g = groups.get(code);
    g.count += 1;
    g.points.push(p);
  }
  return [...groups.values()];
}

/** « 2 points sur 4 » — or the bare count when the lesson's size is unknown (`t` of the `family` namespace). */
export function lessonCount(t, group) {
  return group.total ? t('reader.lessonCount', { count: group.count, total: group.total }) : t('reader.lessonCountBare', { count: group.count });
}
