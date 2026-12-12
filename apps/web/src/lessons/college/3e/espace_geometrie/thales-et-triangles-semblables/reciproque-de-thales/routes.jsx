// WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs).
import { LESSON_CONFIG, LESSON_BASE_PATH } from './lesson.config';
import { buildLessonRoutes } from '../../../../../common/lessonRoutes';

// A v2 lesson (docs/architecture/LESSON_V2.md §2): its home is the student's home of the lesson, its world the flat
// world « La course de caisses à savon »; it has no module page — its module addresses redirect to the home.
export default function reciproqueDeThalesRoutes() {
  return buildLessonRoutes({
    config: LESSON_CONFIG,
    basePath: LESSON_BASE_PATH,
    loadIndex: () => import('./index.jsx'),
  });
}
