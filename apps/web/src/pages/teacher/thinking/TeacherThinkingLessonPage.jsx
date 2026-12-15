import { useCallback, useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchTeacherLesson } from '../../../services/thinkingLabService';
import TeacherLessonScript from '../../../features/thinkingLab/teacher/TeacherLessonScript';
import { Loading, ErrorBox } from '../teacherUi';

/** « Le labo des énigmes » — une leçon de méthode lue par l'enseignant, comme un script (THINKING_LAB.md §8bis, phase 5). */
export default function TeacherThinkingLessonPage() {
  const { t } = useTranslation('thinking');
  const { lessonId } = useParams();
  const { token } = useContext(AuthContext);
  const [lesson, setLesson] = useState(null);
  const [error, setError] = useState(null);
  useDocumentMeta(lesson ? `${lesson.title} · ${t('teacher.title')}` : t('teacher.title'));

  const load = useCallback(() => {
    setError(null);
    fetchTeacherLesson(token, lessonId).then((d) => setLesson(d.lesson), (e) => setError(e.status === 404 ? t('teacherScript.lessonNotFound') : e.message));
  }, [token, lessonId, t]);
  useEffect(() => { setLesson(null); if (token) load(); }, [token, lessonId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="sa-page py-6 sm:py-8">
      {error && (
        <div className="space-y-3">
          <ErrorBox message={error} onRetry={load} />
          <Link to="/enseignant/enigmes" className="font-inter text-sm font-bold text-nav-accent hover:underline">{t('teacher.back')}</Link>
        </div>
      )}
      {!lesson && !error && <Loading />}
      {lesson && <TeacherLessonScript key={lesson.id} lesson={lesson} />}
    </div>
  );
}
