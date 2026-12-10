import { useContext, useEffect, useMemo, useState } from 'react';
import { courseLevels, getAllGrades } from '@smarter-academy/core';
import { getStudentActivity } from '../../lessons/common/utils/progress/getStudentActivity';
import { getFirstModuleNumber } from '../../lessons/registry';
import { getResumeModulePath } from '../../lessons/common/utils/progress/getResumeLesson';
import { LESSON_PROGRESS_SYNCED_EVENT } from '../../hooks/useLessonProgressSync';
import { AuthContext } from '../../context/AuthContext';
import { useLearningProfile } from '../../lessons/common/hooks/useLearningProfile';
import { buildProgressionTree } from './buildProgressionTree';

/**
 * WHAT « Ma progression » KNOWS, read once for every screen that shows it — the plain page
 * (`pages/student/Progression.jsx`), its game screen and the player's card of « Moi » (`features/hub`). Nothing is
 * invented: the structure comes from the catalogue, the progress from `getStudentActivity`, the mastery from the
 * server's profile (`useLearningProfile`).
 *
 * Only the student's CURRENT class is read — the same framing as his home, which already calls `getStudentActivity`
 * with `gradeId`. This is not the restriction ARCHITECTURE.md §10 warns against (it aims at `getResumeLesson`, what is
 * PROPOSED, not what a dashboard SHOWS): progress stays keyed by lesson, changing class deletes nothing. A student
 * without a class sees everything.
 *
 * The activity is read from local storage at mount. Two moments make it stale without changing `gradeId`: the merge of
 * the server's rows (`useLessonProgressSync`, right after mount) and the return to the tab after working a lesson.
 * `tick` then forces the reading again.
 */
export function useProgressionData() {
  const { user } = useContext(AuthContext);
  const gradeId = user?.grade || null;

  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    window.addEventListener(LESSON_PROGRESS_SYNCED_EVENT, bump);
    window.addEventListener('focus', bump);
    return () => {
      window.removeEventListener(LESSON_PROGRESS_SYNCED_EVENT, bump);
      window.removeEventListener('focus', bump);
    };
  }, []);
  const activity = useMemo(
    () => getStudentActivity(courseLevels, gradeId ? { gradeId } : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [gradeId, tick],
  );
  const gradeEntry = useMemo(() => (gradeId ? getAllGrades().find((g) => g.id === gradeId) : null) ?? null, [gradeId]);
  const { profile, status, reload } = useLearningProfile();
  // The mastery comes from the API grouped by class: only his own is kept, or the count of « savoir-faire maîtrisés »
  // would count what this framing does not show.
  const currentMastery = useMemo(() => {
    const all = profile?.currentMastery || [];
    return gradeId ? all.filter((g) => g.grade === gradeId) : all;
  }, [profile, gradeId]);

  // The whole tree (structure + progress + mastery), computed once per change of data.
  const tree = useMemo(
    () =>
      buildProgressionTree(courseLevels, activity, currentMastery, {
        gradeId,
        getModulePath: getResumeModulePath,
        getFirstModuleNumber,
      }),
    [activity, currentMastery, gradeId],
  );

  return { gradeId, gradeEntry, gradeLabel: gradeEntry?.name || null, activity, status, reload, tree };
}
