/**
 * THE PACK of the lesson — the ONE place where it says what it gives the platform beyond its modules
 * (docs/architecture/LESSON_V2.md §1). `scripts/generate-lesson-index.mjs` reads this file and writes its flags into
 * `lessons/lessonIndex.generated.json`; the content stays behind each `() => import()`.
 * A data module: no static import (Node reads it).
 */
export const LESSON_PACK = {
  id: 'prouver-avec-le-calcul-litteral',
  // PAUSED (owner, 2026-11-18): phones are not built for now
  phone: false,
  // its own flat world « La soirée des talents » on kit2d (world/story.js); the story road of « Le monde réglable »
  // (world/places.js) stays playable at `?monde=reglable`, « Le chantier des dalles » at `?monde=dalles`
  world: { id: 'talent-show', content: () => import('./world').then((m) => m.lesson) },
  // its world's content carries the kit's « Espace d’entraînement » (world/practice.js): the door is on its home
  training: true,
  // the lesson's knowledge sheets (world/knowledge.js): « Fiche de connaissances », the unit's summary, the exam coach
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  coach: { P1: 'machine', P2: 'preuve', P3: 'contre-exemple', P4: 'entiers' },
  // the lesson on one page (docs/architecture/REVISION_PAGE.md §2), written from the yard's « La fiche »
  revision: () => import('./revision.js').then((m) => m.REVISION),
  // the class session: the lesson on the board and its written memo
  board: {
    script: () => import('./board/script.js').then((m) => m.SCRIPT),
    memo: () => import('./board/memo.js').then((m) => m.MEMO),
  },
};
