/**
 * SEAM (legacy lessons — docs/architecture/LEGACY_LESSONS.md): the old `@smarter-academy/core`.
 *
 * Every name the old lessons import from the core still exists in this tree's core (the number formats, the geometry,
 * `makeRng`, `calculateCompletionPercentage`…) EXCEPT five, deleted with the old lesson system: `parseFr` and the
 * sequential unlock of `lessonAccess.js` (`isModuleUnlocked`, `getModuleStatus`, `lockedReason`, with their helpers).
 * They are copied here word for word from the old core (0ddfb987: packages/core/numberFormat.js, lessonAccess.js).
 * `scripts/legacy/port-lesson.mjs` re-points to this file ONLY the imports that name one of them; every other import
 * of `@smarter-academy/core` is left as it was.
 *
 * One adaptation: the old site had no teacher. In this tree a teacher or an admin opens every module of a lesson
 * (`learningViewer.freeNavigation`) and writes nothing; the legacy page frame (`../LegacyLessonPage.jsx`) tells this
 * file who is looking, and the unlock functions then open every module.
 */
export * from '@smarter-academy/core';

let freeNavigation = false;

/** Called by the legacy page at each render: is the viewer one who opens every module (a teacher, an admin)? */
export function setLegacyFreeNavigation(value) {
  freeNavigation = Boolean(value);
}

/** Lit une saisie ENTIÈRE ("4 582" → 4582, "3,5" → NaN). — old numberFormat.js */
export function parseFr(str) {
  if (typeof str === 'number') return Math.trunc(str);
  if (typeof str !== 'string') return NaN;
  const cleaned = str.replace(/[\s  .]/g, '');
  if (!/^\d+$/.test(cleaned)) return NaN;
  return parseInt(cleaned, 10);
}

// ── old lessonAccess.js ──────────────────────────────────────────────────────

export const MASTERY_UNLOCK_THRESHOLD = 80;

export function getModuleMastery(isModuleCompleted, moduleNumber) {
  return isModuleCompleted(String(moduleNumber)) ? 100 : 0;
}

export function isModuleUnlocked(isModuleCompleted, moduleNumber, { stage } = {}) {
  if (freeNavigation) return true;
  if (stage === 'evaluation') return true;
  const n = Number(moduleNumber);
  if (!Number.isFinite(n) || n <= 1) return true;
  return getModuleMastery(isModuleCompleted, n - 1) >= MASTERY_UNLOCK_THRESHOLD;
}

export function isMasteryGateSatisfied(requiresLearningPointIds, masteryStatusById) {
  if (!requiresLearningPointIds?.length) return true;
  if (!masteryStatusById) return true;
  return requiresLearningPointIds.every((lpId) => {
    const status = masteryStatusById[lpId];
    return status === undefined || status !== 'gap';
  });
}

export function getModuleStatus({ isModuleCompleted, moduleNumber, currentModule, module, masteryStatusById }) {
  const unlocked =
    isModuleUnlocked(isModuleCompleted, moduleNumber, module) &&
    isMasteryGateSatisfied(module?.requiresLearningPointIds, masteryStatusById);
  if (!unlocked) return 'locked';
  if (getModuleMastery(isModuleCompleted, moduleNumber) >= MASTERY_UNLOCK_THRESHOLD) return 'mastered';
  if (currentModule != null && Number(currentModule) === Number(moduleNumber)) return 'in_progress';
  return 'unlocked';
}

export function lockedReason(moduleNumber) {
  const prev = Number(moduleNumber) - 1;
  return `Termine le module ${String(prev).padStart(2, '0')} à ${MASTERY_UNLOCK_THRESHOLD} % pour débloquer ce module.`;
}
