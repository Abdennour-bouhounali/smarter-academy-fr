// THE LEGACY LESSONS — the old site's collège chapters, playable on the rebuilt platform until v2 lessons replace them
// (owner, 2026-11-30: « keep the old code of the lesson, when i create a new version of the lesson as game v2 we replace
// it »). See docs/architecture/LEGACY_LESSONS.md.
//
//   fr/legacy_lessons_2026_2027.json — the legacy catalogue: every old chapter still LIVE (`lessons`, each one ported:
//                                      its code copied under apps/web/src/lessons/legacy/), the unit of the net it sits
//                                      in, the net lessons it stands for (`covers`), and the chapters already `retired`.
//
// Since 2026-11-30 all 81 old chapters are ported, so « live » and « ported » are one list: scripts/legacy/
// retire-lesson.mjs moves an entry from `lessons` to `retired` when it deletes its folder, and
// scripts/generate-lesson-index.mjs refuses a live entry without its folder (or a folder without its entry). The
// learning NET never reads this file: a legacy lesson is never a net lesson, a home lesson of a point, nor a lesson to
// generate.
import legacyCatalogue from './fr/legacy_lessons_2026_2027.json' with { type: 'json' };

export const LEGACY_CATALOGUE = legacyCatalogue;
/** The codes of every live (= ported) legacy lesson, in the catalogue's order. */
export const PORTED_LEGACY_CODES = Object.freeze(legacyCatalogue.lessons.map((l) => l.code));

/** The live (ported) legacy entries of one grade, in the catalogue's order. */
export function portedLegacyEntries(gradeId) {
  return legacyCatalogue.lessons.filter((l) => l.grade === gradeId);
}

/** The address of a legacy lesson: the OLD site's LESSON_BASE_PATH (its old theme), so old links keep working. */
export const legacyLessonPath = (entry) => `/courses/college/${entry.grade}/${entry.theme}/${entry.code}`;
