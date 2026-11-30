import { useCallback, useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import { useLearningViewer } from '../../../features/learning/learningViewer';
import { scopedStorage } from '../../../utils/storage';
import { fetchFinalTestAttempt, putFinalTestAttempt, deleteFinalTestAttempt } from './finalTestAttemptService';

/**
 * SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `lessons/common/hooks/useFinalTestAttempt`, word
 * for word but for this tree's rule « who only reads writes nothing » (`learningViewer.tracksProgress`): a teacher's or
 * an admin's boss final shows its score on screen and is neither stored nor sent (the server would refuse the PUT —
 * middleware `learner`).
 */
export function useFinalTestAttempt(lessonId) {
  const { token } = useContext(AuthContext);
  const { tracksProgress } = useLearningViewer();
  const storageKey = `smarter_final_test_${lessonId}`;

  const readLocal = () => {
    if (!tracksProgress) return null;
    try {
      const raw = scopedStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const [attempt, setAttempt] = useState(readLocal);
  const [loading, setLoading] = useState(!!token && tracksProgress);

  useEffect(() => {
    if (!token || !tracksProgress) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const serverAttempt = await fetchFinalTestAttempt(token, lessonId);
        if (cancelled) return;
        setAttempt(serverAttempt);
        if (serverAttempt) scopedStorage.setItem(storageKey, JSON.stringify(serverAttempt));
        else scopedStorage.removeItem(storageKey);
      } catch {
        // Offline or server hiccup — the local cache stands; never block the module on this.
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token, lessonId, tracksProgress]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useCallback(
    (result) => {
      const record = { ...result, submittedAt: new Date().toISOString() };
      setAttempt(record);
      if (!tracksProgress) return;
      scopedStorage.setItem(storageKey, JSON.stringify(record));
      if (token) putFinalTestAttempt(token, lessonId, record).catch(() => {});
    },
    [token, lessonId, storageKey, tracksProgress]
  );

  const redo = useCallback(() => {
    setAttempt(null);
    if (!tracksProgress) return;
    scopedStorage.removeItem(storageKey);
    if (token) deleteFinalTestAttempt(token, lessonId).catch(() => {});
  }, [token, lessonId, storageKey, tracksProgress]);

  return { attempt, loading, save, redo };
}
