import { apiRequest, ApiError, classifyStatus } from './apiClient';
import { apiMessage } from './apiMessage';

/**
 * « Ton plan » — the student's study plan (owner, 2026-12-13; the mockup `docs/reports/mockups/boussole-jeu.html`, tab 7).
 * The SERVER builds the plan from his boussole, his class and his days; these calls only read it and send his choices.
 * Every call returns the whole payload again, so a page redraws from the server's answer, never from a guess.
 * The closed code of an error (`plan_point_required`) travels on the error.
 */
async function call(path, options) {
  const { ok, status, data } = await apiRequest(path, options);
  if (!ok) {
    const error = new ApiError(apiMessage('compass', data, status), classifyStatus(status), status);
    error.code = data?.code ?? null;
    throw error;
  }
  return data;
}

const headers = (token) => ({ Authorization: `Bearer ${token}`, Accept: 'application/json' });
const send = (method, token, body) => ({
  method,
  headers: { ...headers(token), 'Content-Type': 'application/json' },
  ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});

/** The payload, whether the server sends it bare, under `plan` or under `data`. */
const unwrapPlan = (d) => {
  if (d && typeof d === 'object' && 'enabled' in d) return d;
  return d?.plan ?? d?.data?.plan ?? d?.data ?? d ?? null;
};
/** `{ checks: [...] }`, whether bare, under `detail` or under `data`. */
const unwrapChecks = (d) => {
  const box = d?.checks ? d : (d?.detail ?? d?.data ?? d);
  return { checks: Array.isArray(box?.checks) ? box.checks : [] };
};

export const fetchPlan = (token) => call('/plan', { headers: headers(token) }).then(unwrapPlan);

/** @param {{minutes?: 5|15|30, weekdays?: number[], test?: {unit: string, on: string}|null}} patch */
export const savePlan = (token, patch) => call('/plan', send('PUT', token, patch)).then(unwrapPlan);

export const startSession = (token, minutes) =>
  call('/plan/sessions', send('POST', token, { minutes })).then(unwrapPlan);

/** Done when the session has no « point »; else the server answers 409 `plan_point_required`. */
export const finishSession = (token) => call('/plan/sessions/done', send('POST', token)).then(unwrapPlan);

export const deferSession = (token, to) => call('/plan/defer', send('POST', token, { to })).then(unwrapPlan);

/** Each question he was asked and its result — never what he typed. */
export const fetchCompassDetail = (token) => call('/compass/detail', { headers: headers(token) }).then(unwrapChecks);

/**
 * « Contrôle demain ? 15 minutes. » (the door `/espace/controle`): the chapter and when — `tomorrow` also starts
 * today's session on it, `soon` (2–3 days) and `next_week` only set the plan's test. The server counts the date.
 * @param {{unit: string, when: 'tomorrow'|'soon'|'next_week', minutes?: 5|15|30}} body
 */
export const declareTest = (token, body) => call('/plan/controle', send('POST', token, body)).then(unwrapPlan);

/** « Ton contrôle, ça s'est passé comment ? » — `good`, `medium` or `bad`; his own, never the parent's. */
export const sendTestFeeling = (token, feeling) =>
  call('/plan/controle/ressenti', send('POST', token, { feeling })).then(unwrapPlan);
