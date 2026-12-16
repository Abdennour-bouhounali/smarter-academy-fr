/**
 * « Accès et limites » dans l'administration — la logique pure de l'éditeur.
 *
 * La page ne décide rien : elle édite une ligne, le serveur la VALIDE
 * (FeatureAccessAdminService) et la renvoie. Ce module ne fait que trois
 * choses : transformer une ligne serveur en brouillon éditable, un brouillon
 * en corps de requête, et dire si une modification RESTREINT l'accès (elle
 * demande alors une confirmation, parce qu'elle touche des élèves à la
 * requête suivante).
 */

export const TIERS = Object.freeze(['free', 'premium']);

/** Le nom d'un instrument dans le catalogue `mathlab` — convention verrouillée par le test. */
export const toolLabelKey = (toolId) => `tools.${toolId}.name`;
export const toolDescriptionKey = (toolId) => `tools.${toolId}.description`;

/** Ligne serveur → brouillon (la limite devient une chaîne pour le champ). */
export function toDraft(feature) {
  const tier = (t) => ({
    allowed: Boolean(feature[t]?.allowed),
    unlimited: feature.hasQuota ? feature[t]?.unlimited !== false : null,
    limit: feature[t]?.limit == null ? '' : String(feature[t].limit),
  });

  return { enabled: Boolean(feature.enabled), free: tier('free'), premium: tier('premium'), period: feature.period ?? 'month' };
}

/**
 * Brouillon → corps de PUT /admin/access-policies/{key}, ou une erreur
 * lisible (clé i18n) avant d'envoyer. Le serveur revérifie tout.
 *
 * @returns {{body: object|null, errorKey: string|null}}
 */
export function toPayload(feature, draft) {
  const body = { enabled: draft.enabled };
  for (const t of TIERS) {
    const tier = draft[t];
    if (!feature.hasQuota) {
      body[t] = { allowed: tier.allowed };
      continue;
    }
    if (tier.unlimited) {
      body[t] = { allowed: tier.allowed, unlimited: true };
      continue;
    }
    const raw = String(tier.limit).trim();
    if (!/^\d+$/.test(raw)) return { body: null, errorKey: 'access.errors.limitInvalid' };
    const limit = Number(raw);
    if (limit > 1_000_000) return { body: null, errorKey: 'access.errors.limitInvalid' };
    body[t] = { allowed: tier.allowed, unlimited: false, limit };
  }
  if (feature.hasQuota) body.period = draft.period;

  return { body, errorKey: null };
}

/** La valeur d'une limite comparable : illimité = +∞. */
const capacity = (tier) => (tier.unlimited ? Infinity : Number(tier.limit));

/**
 * La modification FERME-t-elle quelque chose ? Couper la fonctionnalité,
 * retirer un palier, baisser une limite, passer d'illimité à une limite,
 * ou passer au décompte « à vie ».
 */
export function isRestrictive(feature, draft) {
  const before = toDraft(feature);
  if (before.enabled && !draft.enabled) return true;
  for (const t of TIERS) {
    if (before[t].allowed && !draft[t].allowed) return true;
    if (feature.hasQuota && capacity(draft[t]) < capacity(before[t])) return true;
  }

  return Boolean(feature.hasQuota) && before.period === 'month' && draft.period === 'lifetime';
}

export function isDirty(feature, draft) {
  return JSON.stringify(toDraft(feature)) !== JSON.stringify(draft);
}

// ── Gratuit, payant, fermé ────────────────────────────────────────────────

/** Les trois états d'un contenu ; une leçon n'a que les deux premiers (la retirer, c'est la dépublier). */
export const MODES = Object.freeze(['free', 'paid', 'closed']);
export const LESSON_MODES = Object.freeze(['free', 'paid']);

/** L'état commun d'une liste, ou null quand elle est mélangée (ou vide). */
export function sharedMode(modes) {
  return modes.length > 0 && modes.every((mode) => mode === modes[0]) ? modes[0] : null;
}

/**
 * Faut-il confirmer ce passage ? « Fermé » toujours : il ferme même à qui a payé. « Payant » seulement quand il retire
 * quelque chose maintenant : paiements ouverts, et au moins un contenu gratuit dans la liste.
 *
 * @returns {'closed'|'paid'|null}
 */
export function confirmFor(modes, next, paymentsOpen) {
  if (next === 'closed') return modes.some((mode) => mode !== 'closed') ? 'closed' : null;
  return next === 'paid' && paymentsOpen && modes.includes('free') ? 'paid' : null;
}

export const modeOfTier = (tier) => (tier === 'premium' ? 'paid' : 'free');
export const tierOfMode = (mode) => (mode === 'paid' ? 'premium' : 'free');

/** Ce que portent les exercices d'une leçon : 'inherit' | 'free' | 'premium', 'mixed', ou null sans banque. */
export function exercisesState({ inherit, free, premium }) {
  const total = inherit + free + premium;
  if (total === 0) return null;
  if (inherit === total) return 'inherit';
  if (free === total) return 'free';
  return premium === total ? 'premium' : 'mixed';
}

/** « 4,90 » tapé par l'administration → 490 centimes, ou null (illisible, ou hors de 1 à 1 000 euros). */
export function centsOf(typed) {
  const raw = String(typed).replace(/\s|€/g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  const cents = Math.round(Number(raw) * 100);
  return cents >= 100 && cents <= 100_000 ? cents : null;
}

/** Les énigmes rangées comme l'élève les rencontre : les méthodes, l'échelle par niveau, le programme. */
export function puzzleGroups(features) {
  const rows = features.filter((f) => f.puzzle);
  const of = (kind) => rows.filter((f) => f.puzzle.kind === kind);
  const levels = [...new Set(of('ladder').map((f) => f.puzzle.level))].sort((a, b) => (a ?? 0) - (b ?? 0));
  return [
    { id: 'lesson', level: null, rows: of('lesson') },
    ...levels.map((level) => ({ id: `level-${level}`, level, rows: of('ladder').filter((f) => f.puzzle.level === level) })),
    { id: 'programme', level: null, rows: of('programme') },
  ].filter((group) => group.rows.length > 0);
}
