/**
 * THE PACK of the lesson — the ONE place where it says what it gives the platform beyond its modules
 * (docs/architecture/LESSON_V2.md §1). `scripts/generate-lesson-index.mjs` reads this file and writes its flags into
 * `lessons/lessonIndex.generated.json`; the content stays behind each `() => import()`.
 * A data module: no static import (Node reads it).
 */
export const LESSON_PACK = {
  id: 'multiples-et-diviseurs-communs',
  // PAUSED (owner, 2026-11-18): phones are not built for now — the lesson is for the laptop and the tablet.
  phone: false,
  // the student's game world (2026-12-03, NOT validated by the owner): the flat world « Le monde réglable », its road of
  // rhythms (`world/places.js`, kind `rhythm`); its training space's levels play in the isles world (`divisor-isles`)
  world: { id: 'tunable-world', content: () => import('./world/places.js').then((m) => m.lesson) },
  // a flat world's content carries the kit's « Espace d’entraînement »: the door stays on its home
  training: true,
  // the lesson's knowledge sheets — the board's knowledge card, the rule the exam coach reminds (LESSON_V2.md §2)
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  // the exam coach: the knowledge sheet behind each learning point (savoir-faire) of the lesson (world/evidence.js ›
  // POINTS) — P1 ← the common pillar, P2 ← the prime factors with the larger exponent, P3 ← a rendez-vous read
  coach: { P1: 'pilier-commun', P2: 'ppcm-facteurs', P3: 'traduire-rendez-vous' },
  // the revision page: the lesson on one page (docs/architecture/REVISION_PAGE.md)
  revision: () => import('./revision.js').then((m) => m.REVISION),
  // the class session: the lesson on the board and its written memo
  board: {
    script: () => import('./board/script.js').then((m) => m.SCRIPT),
    memo: () => import('./board/memo.js').then((m) => m.MEMO),
  },
};
