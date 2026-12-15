/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * THE PACK of the lesson — the ONE place where it says what it gives the platform beyond its modules
 * (docs/architecture/LESSON_V2.md §1). A data module: no static import (Node reads it).
 */
export const LESSON_PACK = {
  id: 'effet-d-une-homothetie',
  // PAUSED (owner, 2026-11-18): phones are not built for now
  phone: false,
  // the FLAT world « La savonnerie » on kit2d (no three.js), played with this lesson's yard
  world: { id: 'soap-workshop', content: () => import('./world').then((m) => m.lesson) },
  // its world's content carries the kit's « Espace d’entraînement » (world/practice.js): the door is on its home
  training: true,
  // the lesson's knowledge sheets (world/knowledge.js): « Fiche de connaissances », the unit's summary, the exam coach
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  coach: { P1: 'aires', P2: 'aires', P3: 'volumes', P4: 'nature' },
  // the lesson's revision page (docs/architecture/REVISION_PAGE.md §2)
  revision: () => import('./revision.js').then((m) => m.REVISION),
};
