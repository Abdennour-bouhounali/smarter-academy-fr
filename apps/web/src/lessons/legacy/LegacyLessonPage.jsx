import { useEffect } from 'react';
import { useMusic } from '../../sound/useSound';
import { useLearningViewer } from '../../features/learning/learningViewer';
import { setLegacyFreeNavigation } from './seams/core';
import { LazyLessonKnowledgeProvider } from './common/knowledge/LazyKnowledgeProvider';
import './legacy.css';

/**
 * The shell of every page of a legacy lesson (docs/architecture/LEGACY_LESSONS.md), as the old `withSuspense` of each
 * old routes.jsx made it: the old knowledge-map provider (its 🧠 drawer, fed by the lesson's knowledge.jsx and its
 * progress) around the old page. It also tells the core seam who is looking — a teacher or an admin opens every module
 * (`learningViewer.freeNavigation`) — and brings the old site's CSS (legacy.css), loaded only with a legacy lesson.
 * The `<Suspense>` the knowledge provider needs is the frame's (lessonRuntime.jsx › LessonPageFrame).
 * Since 2026-12-10 the lessons' music plays under every legacy lesson too (founder: « music in all lessons »;
 * docs/architecture/SOUND.md) — the old page is not touched, its effects keep reading the mirrored effects key.
 */
export default function LegacyLessonPage({ config, loadKnowledge, printTitle, printSubject, children }) {
  setLegacyFreeNavigation(useLearningViewer().freeNavigation);
  useMusic('legacy-lesson', { track: 'lesson', level: 0.5 });
  // legacy.css places what this tree adds around a lesson page (the notebook's trigger) for the old page's layout
  useEffect(() => {
    document.body.dataset.legacyLesson = config.id;
    return () => delete document.body.dataset.legacyLesson;
  }, [config.id]);
  if (!loadKnowledge) return children;
  return (
    <LazyLessonKnowledgeProvider
      load={loadKnowledge}
      lessonId={config.id}
      printTitle={printTitle ?? undefined}
      printSubject={printSubject ?? undefined}
    >
      {children}
    </LazyLessonKnowledgeProvider>
  );
}
