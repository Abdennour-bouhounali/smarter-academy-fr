# Legacy lessons — the old site's chapters, playable until v2 replaces them

> **Status (2026-11-30).** ALL 81 old chapters of the legacy catalogue are ported — 6e 24, 5e 16, 4e 19, 3e 22 (the 82nd,
> 3e `multiples-diviseurs`, was retired before porting: its lessons were already available). The two pilots (6e
> `fractions`, 3e `thales-3e`) were played in a browser; all 81 were opened page by page by `apps/web/e2e/legacy-smoke.mjs`
> (§6bis). No seam had to be added and no old file was edited by hand (§8). Nothing here is validated by the owner.
>
> **Update (2026-12-05).** 66 legacy lessons are LIVE — 6e 24, 5e 16, 4e 19, 3e 7. Sixteen 3e chapters are in `retired`
> (their folders deleted, their server rows archived): the eleven retired on 2026-12-05, asked by the owner, are
> `fonctions-3e`, `representation-graphique-3e`, `lecture-graphique-3e`, `puissances-3e`, `racines-carrees-3e`,
> `pythagore-3e`, `fonctions-lineaires-3e`, `fonctions-affines-3e`, `modelisation-3e`, `statistiques-3e`,
> `probabilites-3e` — every point they covered is taught by a built lesson. « 81 » below is the count of 2026-11-30.
> **Update (2026-12-09).** 64 LIVE — 3e 5. Two more 3e chapters retired, asked by the owner (« no need for these ones you
> can delete them, or similar one if already the new version exist »): `proportionnalite-3e` (its unit « Fonctions
> linéaires et affines » is rebuilt whole; `effet-d-une-homothetie` is not built yet) and `thales-3e`
> (`triangles-semblables`, `thales-configuration-papillon` available; `reciproque-de-thales` not built yet). Their rows
> are archived in the local base; production still owes the archive step (`retire-lesson.mjs` prints it).
> In the content registry a legacy lesson's FIRST learning point is exported as `primary`, the others as `secondary`
> (`packages/core/curriculum/exportContentRegistry.mjs`).

## 1. The decision

Owner, 2026-11-30: « keep the old code of the lesson, when i create a new version of the lesson as game v2 we replace
it ». So:

1. the old collège lessons of the old French site (`smarter-academy-fr`, commit `0ddfb987`) are **playable** on the
   rebuilt platform;
2. each old chapter appears **inside the unit of the net that covers it**, FIRST on the unit's page, above the unit's
   « Bientôt » lessons, tagged « Leçon complète »; it is **removed** when the v2 lessons that cover it are published;
3. it runs **as it was** — its own module pages, XP, boss final, knowledge map (« 🧠 Ma carte ») — inside this tree's
   shell and lesson frame, its progress saved on this tree's server. No restyling.

A legacy lesson is an AVAILABLE lesson for every page that lists or opens lessons (catalogue, unit page, cards, the
student's home and resume, `getLessonPath`, `getAllGrades().lessonCount`). It is **never** a lesson of the learning
net: the net (`fr/net/learningNet.js`), the lesson files `lessons_<g>`, the learning-point lock, the generation queue,
the net's map and the compass read only the net's files and never see it.

## 2. Layout

| Where | What |
|---|---|
| `packages/core/curriculum/fr/legacy_lessons_2026_2027.json` | the legacy catalogue (written by its own task): every LIVE old chapter in `lessons` — `code` (old `LESSON_CONFIG.id`), `grade`, `theme` / `folder` (old path), `unitId`, `title`, `description`, `pointsToLearn`, `moduleCount`, `covers` (net lessons it stands for), `coverNote`, `match` — and `retired`. Since all are ported, a live entry IS a ported one: `generate-lesson-index` refuses a live entry without its folder and a folder without its entry (the former `legacy_ported.json` was deleted on 2026-11-30: it had become the same list) |
| `packages/core/curriculum/legacyLessons.js` | reads it; `coursesData.js` builds each ported entry (`kind: 'legacy'`, `legacy: true`, `status: 'available'`, points `<grade>_<code>_P<n>`, `path` = the OLD address `/courses/college/<grade>/<old theme>/<code>`, `legacyTheme`, `covers`) and puts it first in its unit and its chapter |
| `apps/web/src/lessons/legacy/college/<grade>/<old theme>/<code>/` | the old lesson folder, VERBATIM (its folder named by its code; old `*.test.*` files not copied) |
| `apps/web/src/lessons/legacy/common/` | the old `lessons/common/`, VERBATIM — the 88 files the 82 old collège lessons reach (≈ 300,000 lines with the 81 lessons, 2026-11-30) (no `analysis/`, nothing only the lycée used). Same tree shape as the old site, so every relative import between old lessons and old common resolves unchanged |
| `apps/web/src/lessons/legacy/seams/` | one file per outside concern the old code imported (§3) |
| `apps/web/src/lessons/legacy/legacyRoutes.jsx` | `buildLegacyLessonRoutes` — the home and one REAL route per module, each in this tree's `LessonPageFrame` (tier gate, notebook anchor, return button), Suspense fallback `LessonWaiting` |
| `apps/web/src/lessons/legacy/LegacyLessonPage.jsx` | the page shell (the old `withSuspense`): the old `LazyLessonKnowledgeProvider`, `legacy.css`, who is looking |
| `apps/web/src/lessons/legacy/legacy.css` | the old CSS this tree lacks — almost nothing: this tree's `index.css` and `tailwind.config.js` are supersets of the old ones (checked 2026-11-30); only the notebook trigger is moved beside the old map trigger |

Index, loaders, routes: `scripts/generate-lesson-index.mjs` indexes `lessons/legacy/college/<active grade>/**` with
`"legacy": true` and checks each against the legacy catalogue (ported, id = folder, grade, old theme, base path, module
count, module paths); `lessons/lessonLoaders.js` has the literal lazy globs `./legacy/college/<grade>/**/lesson.config.js`
and `…/routes.jsx` (BUNDLE_BOUNDARIES rules 3–4: nothing eager, no `./**`); each legacy `routes.jsx` is GENERATED by the
port script and returns `buildLegacyLessonRoutes({ config, basePath, loadIndex, loadModule, loadKnowledge, printTitle,
printSubject })`; its `index.jsx` (old, verbatim) renders the LEGACY `LessonIndex`. Lesson routes stay under
`RequireLargeScreen` (phones are paused).

## 3. The seams

`scripts/legacy/port-lesson.mjs › SEAMS` re-points every import that leaves `lessons/`; three old common files are
replaced by a one-line re-export (`REPLACED`).

| Seam | Stands for (old) | How |
|---|---|---|
| `auth.js` | `context/AuthContext` | re-export |
| `storage.js` | `utils/storage` | re-export (same keys, per student) |
| `contentAvailability.js` | `context/ContentAvailabilityContext` | re-export (`isModuleClosed`, `isLessonLocked`) |
| `reports.js` | `features/reports/ReportButton` | re-export (same props) |
| `practice.jsx` | `features/practice/practiceCapability`, `PracticeEntryCard` | absent here: no practice card on a legacy home |
| `workspaceLayout.js` | `context/WorkspaceLayoutContext` | adapter: the old map read `setPriorWidth` / `priorWidthBounds` (a draggable column) that this shell no longer has — fixed bounds, no-op setter |
| `progress.js` ← old `hooks/useProgress` (and through it `progressQueue`) | | **this tree's** `useProgress`: key `smarter_lesson_<id>`, `PUT /lessons/{code}/progress`, nothing written for a teacher/admin (`learningViewer.tracksProgress`) |
| `evidence.js` + `evidenceService.js` ← old `hooks/useEvidenceSubmission`, `services/learningEvidenceService` | | the old hook word for word + the `tracksProgress` guard; the old service on this tree's `apiClient` |
| `finalTestAttempt.js` + `finalTestAttemptService.js` ← old `hooks/useFinalTestAttempt`, `services/finalTestAttemptService` | | same, with the guard (a teacher's score shows, is neither stored nor sent) |
| `core.js` | `@smarter-academy/core` — only for imports naming `parseFr`, `isModuleUnlocked`, `getModuleStatus`, `lockedReason` (deleted from this core) | re-exports the core + those functions copied from the old core; a teacher/admin (`freeNavigation`) opens every module |

## 4. Server: progress, evidence, mastery

- `exportCurriculum.mjs` exports a legacy lesson like any other (from `coursesData.js`): its grade, chapter, unit,
  `kind: 'legacy'`, `available`, its learning points. `smarter:import-curriculum` creates it `published` (column
  `lessons.kind` is a string(16) — `tests/Feature/LegacyLessonImportTest.php`).
- **A row of the same code in another chapter of the grade is MOVED, not duplicated** (`CurriculumImporter`, 2026-11-30).
  A database that once ran the old site keeps the old chapters' rows (`angles` under 6e `grandeurs_mesures`, while the
  export files it under `espace_geometrie`); the importer used to look a lesson up by chapter + code and would have
  created a SECOND row of the same code, while every endpoint finds a lesson by its code alone (`Lesson::where('code')`,
  the oldest row first). It now takes that row and moves it (same id: progress, evidence and attempts follow). 32 legacy
  lessons were in that case on the local database. A row of another GRADE is never taken.
- The importer never changes an admin's `hidden` / `archived` (`publicationOnUpdate`): on the local database 14 old rows
  of legacy lessons were `hidden` by the old site (`quatre-operations`, `contenances`, `durees`, `aires`, `angles`,
  `droites-segments`, `constructions-geometriques`, `algorithmique-programmation`, `calcul-litteral-5e`, `angles-5e`,
  `algorithmique-programmation-5e`, `calcul-litteral-4e`, `algorithmique-programmation-4e`, `calcul-litteral-algebrique`);
  they were published locally through the admin's own service (2026-11-30). **Production may hold the same hidden rows —
  the owner publishes them from the admin, or they stay closed.**
- `exportContentRegistry.mjs` already walks every `lesson.config.js` under `lessons/`: it exports a legacy lesson's
  modules and its boss-final questions with their answer key (`final_test:<code>:final:<id>`, `evaluation: server`).
- Progress: `PUT /lessons/{code}/progress` with the old module ids — works once the curriculum is imported.
- Boss final: the old payload `{questionCode, attemptId, isCorrect, learningPointCodes, answer: {picked}}` is JUDGED by
  the server against the registry's key (`evaluated_by = client_verified`), and feeds mastery like any final test.
  `PUT /lessons/{code}/final-test-attempt` stores the attempt. A question with SEVERAL role-less points
  (`learningPointIds: [a, b]`) is refused by the registry: its evidence answers 422 and the old queue drops it —
  **109 questions in 45 lessons** (`docs/curriculum/legacy/EVIDENCE_GAPS.md`; `validate:lessons` warns on each). One
  more, 6e `graphiques` `gr-e7`, has a computed `correct`: exported `evaluation: client`, its old payload is refused the
  same way (422 « Charge utile de preuve obsolète », `MASTERY_ACCEPT_LEGACY_EVIDENCE` off) — 110 in all.

## 5. The replacement rule and the two scripts

`packages/core/curriculum/fr/legacy.test.js`: every `unitId` is a unit of its grade, every `covers` code a `kind: 'lesson'`
of its grade, no code collides (net, legacy, retired), and **an old chapter whose `covers` is non-empty and ALL
`available` must not exist any more** — the test fails naming it and the command to run. Publishing the last v2 lesson
an old chapter stands for therefore forces its removal. An empty `covers` never triggers it.

```
node scripts/legacy/port-lesson.mjs <code>          # port one more old chapter (then re-import curriculum + registry)
node scripts/legacy/port-lesson.mjs --common        # re-copy the old common files the 82 lessons reach
node scripts/legacy/retire-lesson.mjs <code> [--reason "<text>"]
```

`port-lesson` reads the old tree from git (`0ddfb987`), copies the folder, copies any missing old common file, rewrites
the imports to the seams and the `routes.jsx`, and regenerates the index (it re-ports a live entry; the 81 are done). It
refuses, writing nothing, an import of another old lesson not ported yet (6e `constructions-geometriques` imports
`parallelisme-perpendicularite` — the only cross-lesson import of the 81; the catalogue's order ports it first) or a
file outside `lessons/` without a seam. `retire-lesson` deletes the folder, moves the entry to `retired` (date +
reason; the reason is written from `covers` when they are all available, required otherwise), regenerates the index,
and PRINTS what the server needs (`serverSteps`). Verified on the importers (2026-11-30): a lesson that left the export
is NOT touched by `smarter:import-curriculum` (its row stays `published`, its points live) nor by
`smarter:import-content-registry` (it retires only inside the lessons its export names), so the row must be ARCHIVED —
the admin's « Contenu » (`PATCH /api/admin/content/lesson/{id}/status` `archived`) or `smarter:curriculum-sql
--retire-lesson=<code>` — never deleted (no `prune … --with-history` / `--delete-lesson`): the students' progress,
evidence and attempts stay readable. `legacy/common` goes as a whole with the last legacy lesson.

## 6. Checks

| Check | Legacy |
|---|---|
| ESLint | ignores `lessons/legacy/college/**` and `lessons/legacy/common/**` (frozen); the seams and the builders ARE linted |
| `check:unreached`, `check:unused` | the root `lessons/legacy/` is FROZEN (not judged; still read as a consumer by `check:unused`) |
| `check:format` | lists its paths explicitly; the legacy root is not among them |
| `check:katex` | scans legacy lessons — nothing flagged for the two pilots |
| `validate:lessons` | applies to a legacy lesson everything but, by kind: the progressive-knowledge-map rules (KNOWLEDGE_MAP A.9/A.13), the config's `kind`/`unit` fields; a boss question with several role-less points is a WARNING (109), and so is a computed `correct` (1, `graphiques` `gr-e7`: exported `evaluation: client`, its evidence refused too) |
| `check:lesson-index`, `check:routes` (Control 1: `buildLegacyLessonRoutes(` only under `lessons/legacy/`, `"legacy": true`, its own glob), `registry.test.js` (indexed = available, legacy included; home + every module a real page in the frame, no redirect), `noArabic`, the entry graph / `check:entry-budget` | apply unchanged |
| `lessonPack.test.js` | a legacy lesson has no pack (the generator refuses one) |
| `unbreakableCounters.test.js` | skips `lessons/legacy/college/**` and `lessons/legacy/common/**` (frozen: ≈ 100 old « a / b » counters with ordinary spaces, an old fault kept, §7, since `95e027be`); the seams are judged |

## 6bis. The smoke walk

`apps/web/e2e/legacy-smoke.mjs` (on a running `npm run dev:all`; header = how to sign in) opens, as a student of the
lesson's grade, the home and EVERY module page of the legacy lessons asked (`all`, a grade, or codes): the home fully
loaded, the modules inside the app (`GET /billing/status` is limited to 60 a minute), each page « rendered » once its
own `h1` is there. It records page errors, console errors, failed requests (≥ 400), the error boundary, a blank page,
a redirect, and a module shown locked; `LEGACY_SMOKE_UNLOCK=1` first saves « every module but the last done » for a
throw-away student, so each module's own code renders instead of the old lock screen. **Run 2026-11-30 over the 81
lessons: 774 pages (6e 244, 5e 150, 4e 170, 3e 210), 0 failed**, 0 React warning; 4 « locked » hits are words of the
modules themselves (`angles-5e` 3, `probabilites-4e` 2, `translations-vecteurs-3e` 4, `triangles-3e` 4), not the lock
screen. A first run met `429` on `/billing/status` (one full load per page): the walk now opens modules inside the app.
Played through (diagnostic → module 1 → boss final, as a 4e / 5e student): `equations-4e` (algebra4e),
`algorithmique-programmation-4e` (turtle), `triangles-5e` (geo5e), `probabilites-5e` (stats) — module 1 saved completed
for each, every boss saved its attempt; `probabilites-5e` sent 10 evidence, 5 answered 422 (exactly its 5 refused items,
EVIDENCE_GAPS.md), the three others 10 × 201.

## 7. Known limits

- Old behaviour is kept, faults included: module 0 (diagnostic) is never marked completed by the old `ModuleLayout`
  (`moduleNumber && …`), so a legacy lesson tops out below 100 % unless every other module is done; old module ids are
  stored as the module NUMBER (« 10 »), as the old site did.
- The legacy catalogue JSON (all 81 old chapters, 103 KB as built) travels with the catalogue chunk (`coursesData-*.js`,
  lazy, never in the entry): 515.9 KB raw / 105.7 KB gzip on 2026-11-30 (517.8 / 106.3 with the deleted
  `legacy_ported.json`). The entry stays at 199.7 KB gzip (≤ 212) with no legacy module; the legacy code builds into 1,348
  lazy chunks (≈ 8 MB raw). The JSON could shrink further by moving `coverNote` / `match` (read by no page) to the docs.
- Old XP, prerequisite diagnostic results and final-test caches use the old storage keys (`smarter_global_xp`,
  `smarter_final_test_<id>`…) — per student, through this tree's `scopedStorage`.
- Not ported: the old practice entry, the old site's teacher-less assumptions beyond free navigation, the old lessons'
  own tests.

## 8. Hand edits

Old lesson code is frozen: an edit by hand is allowed only for what cannot work here, and is listed below (file, why).

| File | Why |
|---|---|
| — | none (2026-11-30): the 81 lessons were copied by `port-lesson.mjs` alone; no seam had to be added for the 79 after the pilots (the only outside imports are the nine of `SEAMS`), and the smoke walk found no old file to change |

