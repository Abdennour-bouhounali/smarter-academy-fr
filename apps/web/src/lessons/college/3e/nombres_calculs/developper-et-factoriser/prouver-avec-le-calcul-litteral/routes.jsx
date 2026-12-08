import { LESSON_CONFIG, LESSON_BASE_PATH } from './lesson.config';
import { buildLessonRoutes } from '../../../../../common/lessonRoutes';

// A v2 lesson (docs/architecture/LESSON_V2.md §2): its home is the student's home of the lesson, its world a story road
// of « Le monde réglable » (« Le jardin partagé »; the flat world « Le chantier des dalles » stays at `?monde=dalles`);
// it has no module page — its module addresses redirect to the home.
export default function prouverAvecLeCalculLitteralRoutes() {
  return buildLessonRoutes({
    config: LESSON_CONFIG,
    basePath: LESSON_BASE_PATH,
    loadIndex: () => import('./index.jsx'),
  });
}
