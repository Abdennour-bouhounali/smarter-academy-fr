/**
 * THE STATE OF A LESSON FOR THE HUB — read where the catalogue pages read it (`useLessonTileState`): the catalogue says a
 * lesson is written, the SERVER says it is published and not hidden by the teacher, the student's own storage says how
 * far he is. One reader for the map, a chapter and the home, so a place never shows what a level denies.
 */
import { useCallback } from 'react';
import { useContentAvailability } from '../../context/ContentAvailabilityContext';
import { getLessonProgress } from '../../lessons/common/utils/progress/getLessonProgress';
import { getTotalModules } from '../../lessons/registry';

/**
 * @returns {(lesson: object) => { kind: 'soon'|'todo'|'now'|'done', percent: number, done: number, total: number,
 *   last: number, hidden: boolean }}  `soon`: nothing to play (not written, not published, hidden by the teacher)
 */
export function useLessonState() {
  const { isLessonClosed, isLessonHiddenByClass } = useContentAvailability();
  return useCallback(
    (lesson) => {
      const hidden = lesson.status === 'available' && !isLessonClosed(lesson.id) && isLessonHiddenByClass(lesson.id);
      const open = lesson.status === 'available' && !isLessonClosed(lesson.id) && !hidden;
      if (!open) return { kind: 'soon', percent: 0, done: 0, total: 0, last: 0, hidden };
      const total = getTotalModules(lesson.id) ?? 0;
      const progress = getLessonProgress(lesson.id, total);
      const percent = progress.progressPercent;
      const kind = percent >= 100 ? 'done' : percent > 0 || progress.lastVisitedAt > 0 ? 'now' : 'todo';
      return { kind, percent, done: progress.uniqueModules.size, total, last: progress.lastVisitedAt, hidden };
    },
    [isLessonClosed, isLessonHiddenByClass],
  );
}
