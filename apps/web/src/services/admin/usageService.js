import { call, get } from './adminClient';

const FAILED = 'Impossible de charger les mesures d’usage.';

/**
 * Une réponse de l'espace « Usage » (docs/architecture/USAGE_TRACKING.md §4).
 * @param {string} token
 * @param {string} report overview | lessons | lessons/<code> | activities | rhythm | students/<id>
 * @param {number} days la fenêtre, jusqu'à aujourd'hui
 */
export const fetchUsage = (token, report, days) =>
  call(`/admin/usage/${report}?days=${days}`, get(token), FAILED).then((data) => data.usage);

/** Ce qui attend une décision, par espace du panneau : { content, commerce }. */
export const fetchSignals = (token) => call('/admin/signals', get(token), FAILED).then((data) => data.signals);
