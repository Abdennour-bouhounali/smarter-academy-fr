import { useCallback, useContext, useEffect } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { useLearningViewer } from '../../../features/learning/learningViewer';
import { submitLearningEvidence } from './evidenceService';
import { enqueueEvidence, flushEvidenceQueue } from '../common/evidenceQueue';

/**
 * SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `lessons/common/hooks/useEvidenceSubmission`,
 * word for word but for ONE rule of this tree: who only reads writes nothing (`learningViewer.tracksProgress` — a
 * teacher or an admin opening the lesson). The server refuses them anyway (middleware `learner`); without this guard
 * their refused submissions would sit in the offline queue forever.
 */
export function useEvidenceSubmission(lessonCode) {
  const { token, user } = useContext(AuthContext);
  const { tracksProgress } = useLearningViewer();

  useEffect(() => {
    if (!token || !user || !tracksProgress) return undefined;

    flushEvidenceQueue(token);
    const onOnline = () => flushEvidenceQueue(token);
    window.addEventListener('online', onOnline);

    return () => window.removeEventListener('online', onOnline);
  }, [token, user, tracksProgress]);

  const submitEvidence = useCallback(
    (question, isCorrect, answer = null) => {
      const meta = question?.assessment;
      if (!token || !tracksProgress || !meta?.enabled || meta.type !== 'assessment' || !meta.learningPointIds?.length) {
        return;
      }

      const evidence = {
        questionCode: question.id,
        attemptId: crypto.randomUUID(),
        isCorrect,
        learningPointCodes: meta.learningPointIds,
        answer,
      };

      submitLearningEvidence(token, lessonCode, evidence).catch(() => {
        enqueueEvidence({ lessonCode, evidence });
      });
    },
    [token, lessonCode, tracksProgress]
  );

  return { submitEvidence };
}
