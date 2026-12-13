import { apiRequest, ApiError, classifyStatus } from './apiClient';
import { apiMessage } from './apiMessage';

/**
 * « Ma boussole » — la jauge de départ (docs/architecture/YEAR_COMPASS.md).
 *
 * Le serveur sert chaque question SANS clé de réponse, la corrige et ne
 * renvoie que ✓ / pas encore ; il recalcule lui-même les bandes à la fin.
 * Le code d'erreur clos (`compass_retake_too_early`…) voyage sur l'erreur.
 */
async function call(path, options) {
  const { ok, status, data } = await apiRequest(path, options);
  if (!ok) {
    const error = new ApiError(apiMessage('compass', data, status), classifyStatus(status), status);
    error.code = data?.code ?? null;
    error.nextRetakeAt = data?.nextRetakeAt ?? null;
    error.active = data?.active ?? null;
    error.status = status;
    throw error;
  }
  return data;
}

const send = (method, token, body) => ({
  method,
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});

export function fetchCompass(token) {
  return call('/compass', { headers: { Authorization: `Bearer ${token}` } }).then((d) => d.compass);
}

/**
 * « Ta classe » (France, 2026-12-13): the units he tapped as seen in class, or `null` for « Je ne sais plus ».
 * Returns the state (`state.profile.units`).
 */
export function saveCompassClass(token, units) {
  return call('/compass/class', send('PUT', token, { units })).then((d) => d.compass);
}

/**
 * Starts a check (`kind: 'check'`) or « Le point » on one unit (`kind: 'point'`, `unit`: its code; the server caps its
 * questions). Errors: `compass_point_in_progress` (409, `error.active`: finish that point
 * first), `compass_check_in_progress` (409), `compass_retake_too_early`, `compass_empty_scope`, `compass_unknown_unit`.
 * @param {{targets: string[], pointerLesson?: ?string, pointerSource: 'student'|'default', schoolYear: string,
 *   kind?: 'check'|'point', unit?: string}} scope
 */
export function startCompass(token, scope) {
  return call('/compass/sessions', send('POST', token, scope)).then((d) => d.compass);
}

export function fetchCompassQuestion(token, uuid, itemId, level) {
  return call(`/compass/sessions/${encodeURIComponent(uuid)}/questions`, send('POST', token, { itemId, level })).then((d) => d.question);
}

export function answerCompassQuestion(token, uuid, answerId, answer, unsure) {
  return call(`/compass/sessions/${encodeURIComponent(uuid)}/answers`, send('POST', token, { answerId, answer, unsure })).then((d) => d.result);
}

export function finishCompass(token, uuid) {
  return call(`/compass/sessions/${encodeURIComponent(uuid)}/finish`, send('POST', token)).then((d) => d.result);
}

/** The chapter states of his map — the same readiness his parent reads (PARENT_SPACE.md §4ter); never computed here. */
export function fetchReadiness(token) {
  return call('/student/parents/readiness', { headers: { Authorization: `Bearer ${token}` } }).then((d) => d.readiness);
}
