/**
 * WHAT IS ON SCREEN WHILE A LESSON ARRIVES — one component for every boundary a lesson crosses (the route boundary, the
 * classroom shell, the page frame). A student about to enter a game world sees the world's loading screen from his
 * click to the title, ONE screen that never changes look (`gameworld/WorldLoading`); everyone else keeps the neutral
 * page the lesson pages had. Light: it is in the entry bundle (BUNDLE_BOUNDARIES.md).
 */
import { useLearningViewer } from '../features/learning/learningViewer';
import { lessonPackFlags } from './registry';
import WorldLoading from './common/gameworld/WorldLoading';
import { WaitingFor } from '../features/hub/StudentWaiting';
import { opensWorldNow, teacherInWorld } from './lessonEntry';

/** Will this lesson's home be its game world for whoever is looking? Same answer as `LessonIndex`, known before it loads. */
export function useOpensWorld(lessonId) {
  const viewer = useLearningViewer();
  if (!lessonPackFlags(lessonId).world) return false;
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  // a student lands on his home of the lesson first: the world is one step further (`?monde=1`, lessonEntry.js); a
  // teacher's preview (« Essayer comme un élève », or the world's address) is the world too (`teacherInWorld`)
  return viewer.freeNavigation ? teacherInWorld(true, params) : opensWorldNow(params);
}

export default function LessonWaiting({ lessonId, title }) {
  const world = useOpensWorld(lessonId);
  return world ? <WorldLoading lessonId={lessonId} title={title} /> : <WaitingFor plain={<div className="min-h-screen bg-slate-50" />} />;
}
