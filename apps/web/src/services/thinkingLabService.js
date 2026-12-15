import { apiBlob } from './apiClient';
import { call, get, send } from './teacher/teacherClient';

/**
 * Transport du « Le labo des énigmes » côté élève (docs/architecture/THINKING_LAB.md).
 *
 * Le client n'envoie JAMAIS une justesse, un compte ou un temps : une réponse brute et un
 * brouillon. Le serveur juge, compte, ouvre les clés et la porte ; il ne sert ni la réponse,
 * ni une clé fermée, ni la relecture avant la porte. Les refus portent un `reason` clos
 * (`locked`, `too_many_open`, `gate_closed`, `key_locked`, `closed`…) que la page traduit.
 */
const KEY = 'thinkingLab';
const id = (challengeId) => encodeURIComponent(challengeId);

export const fetchLadder = (token) => call('/thinking-lab', get(token), KEY);

export const resolveNumber = (token, number) => call(`/thinking-lab/n/${encodeURIComponent(number)}`, get(token), KEY);

export const fetchChallenge = (token, challengeId) => call(`/thinking-lab/challenges/${id(challengeId)}`, get(token), KEY);

export const submitAttempt = (token, challengeId, answer, draft) =>
  call(`/thinking-lab/challenges/${id(challengeId)}/attempts`, send('POST', token, { answer, draft }), KEY);

export const openKey = (token, challengeId, k) => call(`/thinking-lab/challenges/${id(challengeId)}/keys/${k}`, send('POST', token), KEY);

export const postponeChallenge = (token, challengeId) => call(`/thinking-lab/challenges/${id(challengeId)}/postpone`, send('POST', token), KEY);

export const fetchReplay = (token, challengeId) => call(`/thinking-lab/challenges/${id(challengeId)}/replay`, get(token), KEY);

/** « Monte la barre » (kind = 'ceiling') ou une suite de sommet (kind = 'part', index). */
export const checkExtra = (token, challengeId, kind, answer, index = 0) =>
  call(`/thinking-lab/challenges/${id(challengeId)}/extra`, send('POST', token, { kind, index, answer }), KEY);

/**
 * La VOIX d'une phrase d'un défi raconté (THINKING_LAB.md « Voiced challenges ») : un clip que le serveur ne rend que si
 * la phrase peut être entendue maintenant par cet élève (une phrase de la séance, une clé fermée : refusées). → un Blob.
 */
export const fetchVoiceClip = (token, challengeId, line) =>
  apiBlob(`/thinking-lab/challenges/${id(challengeId)}/voice/${encodeURIComponent(line)}`, get(token));

/** Une LEÇON DE MÉTHODE (THINKING_LAB.md « Lessons of method ») : servie entière, avec l'étape où l'élève en est. */
export const fetchLesson = (token, lessonId) => call(`/thinking-lab/lessons/${id(lessonId)}`, get(token), KEY);

/** Il a atteint une étape, ou fini la leçon (le serveur ne recule jamais). */
export const saveLessonProgress = (token, lessonId, stage, done = false) =>
  call(`/thinking-lab/lessons/${id(lessonId)}/progress`, send('POST', token, { stage, done }), KEY);

export const fetchLessonClip = (token, lessonId, line) => apiBlob(`/thinking-lab/lessons/${id(lessonId)}/voice/${encodeURIComponent(line)}`, get(token));

/**
 * L'APERÇU DU PROFESSEUR, nouveau format (THINKING_LAB.md §8bis, phase 5) : les leçons de méthode lues comme un
 * script, sans étape d'élève (`can:teacher`). Les défis passent par services/teacher/thinkingLabTeacherService.js.
 */
export const fetchTeacherLessons = (token) => call('/teacher/thinking-lab/lessons', get(token), KEY);

export const fetchTeacherLesson = (token, lessonId) => call(`/teacher/thinking-lab/lessons/${id(lessonId)}`, get(token), KEY);
