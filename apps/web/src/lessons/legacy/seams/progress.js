// SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `lessons/common/hooks/useProgress` (and through
// it the old `progressQueue`). A legacy lesson saves its progress through THIS tree's hook — same storage key
// `smarter_lesson_<id>`, same `PUT /lessons/{code}/progress`, same « a teacher writes nothing » rule (learningViewer) —
// so every page of the shell (the student's home, the unit page, the teacher's views) reads it like a v2 lesson's.
// The old hook's API is a subset of this one (completedModules, currentModule, markModuleCompleted, markModuleVisited,
// awardXP, isModuleCompleted, isExerciseCompleted, xp, addXP).
export { useProgress } from '../../common/hooks/useProgress';
