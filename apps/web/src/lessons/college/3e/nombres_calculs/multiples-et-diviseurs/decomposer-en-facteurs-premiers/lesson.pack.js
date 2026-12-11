/**
 * THE PACK of the lesson — the ONE place where it says what it gives the platform beyond its modules
 * (docs/architecture/LESSON_V2.md §1). `scripts/generate-lesson-index.mjs` reads this file and writes its flags into
 * `lessons/lessonIndex.generated.json`; the content stays behind each `() => import()`.
 * A data module: no static import (Node reads it).
 */
export const LESSON_PACK = {
  id: 'decomposer-en-facteurs-premiers',
  // PAUSED (owner, 2026-11-18): phones are not built for now — the lesson is for the laptop and the tablet.
  phone: false,
  // the FLAT world « La récolte du rucher » on kit2d (no three.js), played with this lesson's story
  // (world/story.js); the unit's 3D world `divisor-isles` stays for the chapter's three other lessons
  world: { id: 'honey-harvest', content: () => import('./world').then((m) => m.lesson) },
  // its world's content carries the kit's « Espace d’entraînement » (world/practice.js, sitting.js, journey.js)
  training: true,
  // the lesson's knowledge sheets — the board's knowledge card, the rule the exam coach reminds. They live in the
  // world's folder and are the lesson's ONLY knowledge (the world's « carte des connaissances » too, LESSON_V2.md §2).
  knowledge: () => import('./world/knowledge.js').then((m) => m.LESSON_KNOWLEDGE),
  // the exam coach: the knowledge sheet behind each learning point (savoir-faire) of the lesson (world/evidence.js ›
  // POINTS) — P1 ← the method of key 1, P2 ← the powers, P3 ← the spreadsheet and the program
  coach: { P1: 'plus-petit-premier', P2: 'puissances', P3: 'tableur' },
  revision: () => import('./revision.js').then((m) => m.REVISION),
  // the class session: the lesson on the board and its written memo
  board: {
    script: () => import('./board/script.js').then((m) => m.SCRIPT),
    memo: () => import('./board/memo.js').then((m) => m.MEMO),
  },
};
