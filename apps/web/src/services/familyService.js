import { call, get, send } from './teacher/teacherClient';

/**
 * Transport de « Espace parent » (docs/architecture/PARENT_SPACE.md). Même
 * convention que les services enseignant : jeton en premier argument, erreur
 * du catalogue (`common.apiErrors.family`, services/apiMessage.js) et motif clos `reason` sur l'erreur
 * (`invalid_code`, `expired_code`, `already_linked`…), traduit par la page
 * sous `family:errors.*`.
 */
const KEY = 'family';

// Côté PARENT.
export const fetchChildren = (token) => call('/parent/children', get(token), KEY);
export const linkChild = (token, code) => call('/parent/children/link', send('POST', token, { code }), KEY);
export const fetchChildReport = (token, studentId, week = 0) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/report?week=${week}`, get(token), KEY);
export const updateChild = (token, studentId, weeklyEmail) =>
  call(`/parent/children/${encodeURIComponent(studentId)}`, send('PATCH', token, { weeklyEmail }), KEY);
export const unlinkChild = (token, studentId) => call(`/parent/children/${encodeURIComponent(studentId)}`, send('DELETE', token), KEY);

export const fetchMyReport = (token, week = 0) => call(`/student/parents/report?week=${week}`, get(token), KEY);

// « La progression en détail » — la même forme pour le parent et pour l'élève.
export const fetchChildProgress = (token, studentId) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/progress`, get(token), KEY);
export const fetchMyProgress = (token) => call('/student/parents/progress', get(token), KEY);
export const fetchMyReadiness = (token) => call('/student/parents/readiness', get(token), KEY);

// La préparation au brevet, un état par chapitre (PARENT_SPACE.md §4ter) — puis un chapitre.
export const fetchChildReadiness = (token, studentId) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/readiness`, get(token), KEY);
export const fetchChildReadinessUnit = (token, studentId, unitCode) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/readiness/${encodeURIComponent(unitCode)}`, get(token), KEY);

// « lien parent » — côté ÉLÈVE : le lien sans compte (PARENT_SPACE.md §2).
export const fetchMyParentLink = (token) => call('/student/parent-link', get(token), KEY);
export const createParentLink = (token) => call('/student/parent-link', send('POST', token, { consent: true }), KEY);
export const revokeParentLink = (token) => call('/student/parent-link', send('DELETE', token), KEY);

// « lien parent » — côté PARENT, SANS compte : le jeton du lien est la porte ;
// `pass` est le laissez-passer rendu par le code à 4 chiffres, s'il en a un.
const withPass = (pass) => ({ headers: { Accept: 'application/json', ...(pass ? { 'X-Parent-Pass': pass } : {}) } });
const linkPath = (linkToken) => `/parent-link/${encodeURIComponent(linkToken)}`;
export const openParentLink = (linkToken, pass) => call(linkPath(linkToken), withPass(pass), KEY);
export const fetchLinkReport = (linkToken, pass, week = 0) => call(`${linkPath(linkToken)}/report?week=${week}`, withPass(pass), KEY);
export const fetchLinkProgress = (linkToken, pass) => call(`${linkPath(linkToken)}/progress`, withPass(pass), KEY);
// The same « Aujourd'hui », « Chapitres » and « Voir le détail » as the parent's account (PARENT_SPACE.md §2).
export const fetchLinkReadiness = (linkToken, pass) => call(`${linkPath(linkToken)}/readiness`, withPass(pass), KEY);
export const fetchLinkPlan = (linkToken, pass) => call(`${linkPath(linkToken)}/plan`, withPass(pass), KEY).then((d) => d?.plan ?? null);
export const fetchLinkCompass = (linkToken, pass) =>
  call(`${linkPath(linkToken)}/compass`, withPass(pass), KEY).then((d) => ({ checks: Array.isArray(d?.checks) ? d.checks : [] }));
const postPin = (linkToken, action, pin) => call(`${linkPath(linkToken)}/${action}`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify({ pin }),
}, KEY);
export const setLinkPin = (linkToken, pin) => postPin(linkToken, 'pin', pin);
export const unlockLink = (linkToken, pin) => postPin(linkToken, 'unlock', pin);

// ── L'accord du parent, son lien d'entrée, le compte de l'enfant (PARENT_SPACE.md §2quater) ──
const open = (method, body) => ({
  method,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  ...(body ? { body: JSON.stringify(body) } : {}),
});

// Le lien d'entrée du parent : pas de mot de passe. `code` de l'erreur : `registration_closed`, `consent_needed`.
// `parrain` : le code d'une famille qui l'a invité (/parents?parrain=…), ignoré s'il est inconnu.
export const requestSignInLink = (email, acceptLegal, parrain = null) =>
  call('/auth/sign-in-link', open('POST', { email, accept_legal: acceptLegal, ...(parrain ? { parrain } : {}) }), KEY);
export const consumeSignInLink = (linkToken) => call('/auth/sign-in-link/consume', open('POST', { token: linkToken }), KEY);

// La page qu'ouvre le courriel de demande d'accord : le jeton est la porte.
const consentPath = (requestToken) => `/parental-consent/${encodeURIComponent(requestToken)}`;
export const openConsentRequest = (requestToken) => call(consentPath(requestToken), open('GET'), KEY);
export const grantConsent = (requestToken) => call(`${consentPath(requestToken)}/grant`, open('POST'), KEY);
export const refuseConsent = (requestToken) => call(`${consentPath(requestToken)}/refuse`, open('POST'), KEY);

// Le parent crée le compte de son enfant et exerce ses droits.
export const addChild = (token, { firstName, grade, birthDate }) =>
  call('/parent/children', send('POST', token, { firstName, grade, birthDate, consent: true }), KEY);
export const reissueAccessCode = (token, studentId) => call(`/parent/children/${encodeURIComponent(studentId)}/access-code`, send('POST', token), KEY);
export const fetchChildData = (token, studentId) => call(`/parent/children/${encodeURIComponent(studentId)}/data`, get(token), KEY);
export const withdrawConsent = (token, studentId) => call(`/parent/children/${encodeURIComponent(studentId)}/withdraw-consent`, send('POST', token), KEY);
export const eraseChild = (token, studentId, confirmFirstName) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/account`, send('DELETE', token, { confirmFirstName }), KEY);

// L'élève qui attend l'accord de son parent.
export const fetchGuardianStatus = (token) => call('/student/guardian', get(token), KEY);
export const askGuardian = (token, guardianEmail) => call('/student/guardian', send('POST', token, { guardianEmail }), KEY);


// Le plan de la semaine de l'enfant et le détail de ses questions (PARENT_SPACE.md §4ter) : la même forme que l'élève lit.
export const fetchChildPlan = (token, studentId) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/plan`, get(token), KEY).then((d) => d?.plan ?? d?.data ?? d);
export const fetchChildCompass = (token, studentId) =>
  call(`/parent/children/${encodeURIComponent(studentId)}/compass`, get(token), KEY).then((d) => {
    const box = d?.checks ? d : (d?.detail ?? d?.data ?? d);
    return { checks: Array.isArray(box?.checks) ? box.checks : [] };
  });
