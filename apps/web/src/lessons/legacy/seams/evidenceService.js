import { apiRequest, ApiError, classifyStatus } from '../../../services/apiClient';

/**
 * SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `services/learningEvidenceService`
 * › `submitLearningEvidence`, which this tree's service no longer has (its lessons send game claims). Copied from the
 * old site (0ddfb987) onto this tree's `apiClient`. The payload is the old one — `{questionCode, attemptId, isCorrect,
 * learningPointCodes, answer: {picked}}` — and the server JUDGES it against the boss question's answer key when the
 * content registry was imported (`LearningEvidenceController`: `evaluated_by = client_verified`); without the item in
 * the registry it answers 422 and the old queue drops it.
 */
export async function submitLearningEvidence(token, lessonCode, evidence) {
  const { ok, status, data } = await apiRequest(`/lessons/${encodeURIComponent(lessonCode)}/evidence`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(evidence),
  });

  if (!ok) {
    throw new ApiError(data?.message || 'Impossible d’enregistrer la preuve d’apprentissage.', classifyStatus(status), status);
  }

  return data;
}
