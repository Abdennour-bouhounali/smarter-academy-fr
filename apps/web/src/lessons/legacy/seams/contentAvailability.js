// SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `context/ContentAvailabilityContext`. The legacy
// LessonIndex reads `isModuleClosed` and `isLessonLocked`, which this tree's context still gives: a plain re-export.
export { useContentAvailability } from '../../../context/ContentAvailabilityContext';
