import { useCallback, useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchLesson, saveLessonProgress } from '../../../services/thinkingLabService';
import VoicedLesson from '../../../features/thinkingLab/player/VoicedLesson';

/** « Le labo des énigmes » — une leçon de méthode. Le serveur la sert entière, avec l'étape où l'élève en est. */
export default function ThinkingLessonPage() {
  const { t } = useTranslation('thinking');
  const { lessonId } = useParams();
  const { token } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useDocumentMeta(data ? `${data.lesson.letter} · ${data.lesson.title}` : t('meta.title'), t('meta.description'));

  useEffect(() => {
    if (!token) return undefined;
    let alive = true;
    setData(null);
    setError(null);
    fetchLesson(token, lessonId)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e.status === 404 ? t('lesson.missing') : e.message));
    return () => {
      alive = false;
    };
  }, [token, lessonId, t]);

  // An étape reached, the lesson finished: said to the server, which never goes back. A failure costs him nothing here.
  const onProgress = useCallback((stage, done) => void saveLessonProgress(token, lessonId, stage, done).catch(() => {}), [token, lessonId]);

  if (error) return <p role="alert" className="mx-auto mt-16 max-w-xl rounded-2xl bg-white/80 px-4 py-3 text-center text-slate-700">{error}</p>;
  if (!data) return <p className="mx-auto mt-16 text-center text-slate-600" aria-live="polite">{t('lesson.loading')}</p>;
  return <VoicedLesson key={data.lesson.id} lesson={data.lesson} progress={data.progress} token={token} onProgress={onProgress} />;
}
