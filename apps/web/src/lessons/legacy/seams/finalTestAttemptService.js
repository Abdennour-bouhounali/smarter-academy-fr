import { apiRequest, ApiError, classifyStatus } from '../../../services/apiClient';

/**
 * SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `services/finalTestAttemptService`, absent from
 * this tree's services; the API routes it calls still exist (`LessonFinalTestAttemptController`: GET for anyone signed
 * in, PUT / DELETE for a learner). Copied from the old site (0ddfb987) onto this tree's `apiClient`.
 */
export async function fetchFinalTestAttempt(token, lessonCode) {
  const { ok, status, data } = await apiRequest(`/lessons/${encodeURIComponent(lessonCode)}/final-test-attempt`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!ok) {
    throw new ApiError(data?.message || 'Impossible de récupérer le résultat du test.', classifyStatus(status), status);
  }
  return data.attempt;
}

export async function putFinalTestAttempt(token, lessonCode, attempt) {
  const { ok, status, data } = await apiRequest(`/lessons/${encodeURIComponent(lessonCode)}/final-test-attempt`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(attempt),
  });
  if (!ok) {
    throw new ApiError(data?.message || 'Impossible d’enregistrer le résultat du test.', classifyStatus(status), status);
  }
  return data.attempt;
}

export async function deleteFinalTestAttempt(token, lessonCode) {
  const { ok, status, data } = await apiRequest(`/lessons/${encodeURIComponent(lessonCode)}/final-test-attempt`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!ok) {
    throw new ApiError(data?.message || 'Impossible de réinitialiser le test.', classifyStatus(status), status);
  }
}
