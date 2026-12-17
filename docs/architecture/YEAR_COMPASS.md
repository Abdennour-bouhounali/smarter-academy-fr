# « Ma boussole » — the year compass (start check, report, year and week plan)

> **Status (2026-11-22).** Covers the year compass: calendar and progressions as data, scope, engine, server, screens.
> Imported from the Algerian platform (DZ dev 7f4cef1c) on 2026-11-22. True here: the ENGINE (`schoolCalendar.js`,
> `packages/core/compass/`, `Domain/Compass`, the page `/espace/boussole`), on `curriculum/fr/calendar/`, open for 3e
> only on the server (`config/compass.php`). The screens are French and left to right since 2026-11-22 (namespace
> `compass`, `student.json › compassHome`). The feature is **OFF** in the web (`config/features.js › compass`):
> `/espace/boussole` is behind `FeatureOutlet` and the home never asks `GET /compass` (it opens in its `off` state). Not
> true here: there is no French calendar (the 2026/2027 file has `start`/`end` null and no week — Stage 2D writes it), no
> progression, no question (the index is empty), so the compass never opens. Still Arabic in the code: the two wording
> detectors of `scripts/generate-compass-index.mjs` (`DEPENDS`, `NEEDS_VISUAL`, marked `TODO(stage 1C)`). No walk has
> checked these screens in French.

**Status (DZ, 2026-11-09):** P0 and P1 implemented (the DZ screens were never reviewed in a browser). P2–P4 are **Planned**.
**Authoritative for:** what « Ma boussole » is, its owner decisions, the school calendar and progressions as data, the
scope rules (what a check covers on a given date), the two student cases (on my own / with a class), the bands, the
plan rules, privacy, and the UI rules of its screens.
**Owner plan (approved 2026-11-09):** https://claude.ai/artifact/DnEmP2dozWw5g1vMhBBBXd ·
**UI/UX canvas (13 screens):** https://claude.ai/artifact/5AELdtz41Rs7QEfenw1d6p (both private to the owner).

## 1. The problem and the answer

A student, above all a new one, does not know what to do or when. « Ma boussole » answers with three objects:

1. **the start check (« Bilan de départ »)** — an adaptive, resumable check, very easy → harder, in rounds of 10–12 questions (≈ 6 min).
   Its scope comes from the date and the class's real position (§4), going at most **2 steps back** in the learning
   net, and only after a miss.
2. **« Ma carte des savoir-faire »** — the report: counts per band per savoir-faire, ONE priority, every line linked to where to revise.
3. **the plan (« Mon plan de la semaine »)** — a year map on the real school calendar and a rolling week of 3–5 short tasks. Each mini-check
   (4-question mini-check) updates the bands, and the plan follows.

## 2. Owner decisions (2026-11-09)

| # | Decision |
|---|---|
| 1 | Names (French today): « Ma boussole » (feature), « Bilan de départ » (check), « Ma carte des savoir-faire » (report), « Mon plan de la semaine » (plan), « Vérifier » (mini-check). |
| 2 | Bands have positive names: **« Solide » / « À consolider » / « On commence par là »** (home: « Notre point de départ »), plus « Pas encore vérifié » (never « faible »). |
| 3 | **Sound is ON by default in all of Ma boussole** (check, mini-checks, plan celebrations); the sound switch (« Son activé » / « Son coupé ») stays. Labs are unchanged (off by default). |
| 4 | The school progressions (§3) are the platform default for every student; a teacher's class pointer overrides them. |
| 5 | A check or mini-check result is **never** Mastery V2 evidence (`learning_evidence`) in v1 — like the lesson warm-up (« Je me prépare »). |
| 6 | The teacher sees **counts** for their class only; the parent link shows "plan tasks done", never bands. |

**France, owner, 2026-12-13 — decisions 5 and 6 are REPLACED here** (he chose after three options each). Decision 5 is
**implemented in the API** (`CompassService::recordAsPractice`, setting `compass.counts_as_practice`, default on; locked by
`CompassFlowTest`); decision 6 and the new screens are BUILT since 2026-12-13 and the Compass is switched ON in the web (`config/features.js`):

- **5 (France).** An answer of the check counts as an **ordinary practice answer** in Mastery V2, never as a test. The
  engine's own rule (three distinct successes, one of them hard or in a test) then keeps a check from giving « maîtrisé » /
  « prêt » alone: after it a chapter reads « presque » or « à travailler ». « Pas sûr » is **not recorded** as a failure.
- **6 (France).** The parent sees the **chapter states** (prêt, presque, à travailler), the starting point and the
  before / after as counts — and, **only if she asks** (« Voir le détail », closed by default), the detail behind a
  chapter. What that detail holds (the question and its result, without what he typed) is the builder's reading, not yet
  confirmed by him. The child sees the same page; the teacher keeps class counts only.
- The screens are rebuilt in the game look (owner: « in the old style not the gaming one … upgraded very well »); mockup
  `docs/reports/mockups/boussole-jeu.html` (a playable journey: ride, shelters, parcels, the line's plan as his map),
  VALIDATED by the owner (tabs « Ta classe », « Ton plan », « Sa page Aujourd'hui », « Côté parent »).
- **The compass ENDS IN A PLAN** (2026-12-13): three study sessions a week, and the student always knows what to do
  today. Built in the API (§10, `StudyPlanTest`) and in the web (§10 « The screens »). With it: the class
  position becomes a SET of chapters (« Ta classe », §5), and a session has a kind — `check` (the compass) or `point`
  (« le point », a few questions of ONE chapter, §9.2). « Voir le détail » (decision 6) is served as
  `GET /compass/detail` and `GET /parent/children/{id}/compass` (§9.2): each question as he got it and its result
  (`ok` / `retry` / `unsure`), never what he typed nor the right answer.
| 7 | A full retake every 7 days; a mini-check any time. — France, 2026-12-13: `retake_days` is 42 (NOT confirmed by the owner; `COMPASS_RETAKE_DAYS` sets it back), because the bank holds 7–8 questions per level and item. |
| 8 | An earlier-year root with no published lesson opens a short review card first; its lesson may move up the generation queue later. |
| 9 | A teacher pointer older than **21 days** stops counting: the student falls back to their own tap. |
| 10 | At most **2 teacher tasks** per week, inside the 3–5 cap (they take a slot, never add one). |
| 11 | The teacher sees class counts only, even though the class consent allows per-student reading of lessons. |
| — | Lesson order per grade is stable from year to year (a small change never affects the student); the **calendar is renewed every year** (§3.4). |

Defaults taken while three UX questions are open (2026-11-09): masculine/neutral address as elsewhere on the platform,
the platform's usual icon style, laptop and tablet first (phones later).

## 3. The school calendar and the progressions (implemented, P0)

### 3.1 Files

`packages/core/curriculum/fr/calendar/`:

| File | Content |
|---|---|
| `school_2026_2027.json` | ONE calendar shared by the four grades: `start`, `end`, teaching `weeks` (`id` `w01`…, `from`, `to`, `term`), and `events` (`evaluation`, `break`, `holiday`, `devoir`, `exam`, `bem_sprint`). An event with `grades` concerns only those grades. **Today: `start`/`end` null, no week, no event.** The event kinds are the imported ones (`bem_sprint` is the Algerian exam run-up; the home legend labels it « Préparation du brevet »); the French ones (trimestres, zones, brevet blanc) come with Stage 2D — not yet applied in the code. |
| `progression_<g>_2026_2027.json` | One per grade (`6e`…`3e`): `weeks[]` aligned with the calendar weeks, each `{ week, school?, lessons }` (`lessons` = catalogue lesson codes in teaching order); `unscheduled[]` = catalogue lessons not scheduled, each with a `reason`; `placedByPlatform[]`. **Today all empty.** |
| `schoolCalendar.js` | Pure functions, imported **by path** (never from the core barrel). `GRADES` = `['6e','5e','4e','3e']`. |
| `schoolCalendar.test.js` | Unit tests. |

### 3.2 The functions (`schoolCalendar.js`)

| Function | Returns |
|---|---|
| `schoolYearOf(date)` | `'2026/2027'` — the year switches on 15 August. |
| `getSchoolYear(year)` / `SCHOOL_YEARS` | `{ calendar, progressions[grade] }` or `null`. |
| `defaultPointer(calendar, progression, date)` | The last lesson of the last **completed** teaching week (`null` before `w01`). The current week's lessons are "coming", not "seen". |
| `taughtLessons(progression, pointer)` | Every lesson up to the pointer, inclusive, in order (`[]` for an unknown pointer — never "everything"). |
| `upcomingLessons(progression, pointer, weeks = 3)` | The lessons of the next `weeks` class weeks after the pointer (scope rule B). |
| `nextMilestone(calendar, grade, date)` | The next `devoir` / `exam` / `bem_sprint` not yet over, with `daysLeft`. |
| `dayStatus(calendar, grade, date)` | `teaching` (with the week), `break`, `exam`, `evaluation`, `bem_sprint`, `weekend`, `before`, `after`. |
| `eventsFor(calendar, grade)`, `lessonOrder(progression)`, `addDays`, `daysBetween` | Helpers. |
| `validateSchoolYear({ calendar, progressions, catalogues })` | `{ errors, warnings }` — see §3.3. |
| `yearlyRenewal(availableYears, today)` | The yearly rule — see §3.4. |

Dates are ISO strings `YYYY-MM-DD`, compared as strings; no time zone is involved.

### 3.3 `check:year-calendar` (in `check:lessons`)

`node scripts/check-year-calendar.mjs [--today YYYY-MM-DD]` fails when:

- a date, week or event is malformed, weeks overlap or leave the year, or a grade does not have exactly one exam per term;
- a progression does not have the calendar's weeks in the same order;
- a placed lesson is not in that grade's catalogue, or is placed twice;
- a catalogue lesson is neither placed nor declared `unscheduled` with a reason;
- a `placedByPlatform` lesson is not placed.

A year NOT YET WRITTEN (no dates, no week, no event) is not validated but announced as such; the only such year allowed
is the French 2026/2027, until Stage 2D (`check-year-calendar.mjs`). `validateSchoolYear` itself refuses it.

### 3.4 The yearly renewal (owner rule)

- **Every summer** (before 15 August) a new `school_<yyyy>_<yyyy+1>.json` is written with that year's official dates, and
  each progression is copied to the new year and re-checked (the order rarely changes).
- Register the year in `SCHOOL_YEARS`.
- `check:year-calendar` **fails** when the current school year (by the date) has no calendar, and **warns** from 1 June when
  the next one is missing.

## 4. What a check covers (scope) — implemented P1 (`packages/core/compass/scope.js`)

On a date, for a grade, with a pointer (§5), `buildScope({ progression, pointer })` returns `targets` = rule B then rule A:

- **Rule A — taught so far:** the programme items of the lessons up to the pointer (`taughtLessons`), the
  **10 most recent** (`recentTaught`); older ones are left to the plan's mini-checks.
- **Rule B — coming next:** for the lessons of the next 3 class weeks (`upcomingLessons`), their **prerequisites** in the
  net (`prereqsOf`: `requires`, then `extends`, then `consolidates`), **at most 4**, never the coming lessons' own items.
- **Rule C — 2 steps, adaptive** (engine, §4.2). **Never step 3.**

`itemInfo(id)` gives what the report shows: the item's `text`, its grade and its home lesson (`homeLessonOf`).

### 4.1 The question bank — `content/compass/index.generated.json`

Generated by `scripts/generate-compass-index.mjs` (`npm run generate:compass-index`; `check:compass-index` in `check:lessons`
fails when it is stale). From the practice bank, a question enters when:

- its exercise is level 1 (→ check level 1) or level 2 (→ check level 2);
- its `answerType` is `choice` or `rational` (graded by `AnswerEvaluator`);
- it is the first question of its exercise, or a sub-question that does not point back to an earlier answer
  (`DEPENDS` — a pattern of ARABIC words such as « deduce », « the previous », « the question »; no French pattern yet);
- its lesson declares **exactly one** programme item; lessons with several items are left out (`gaps.multiItemLessons`)
  because a question cannot be attributed to one item;
- it carries its DATA: a question is refused (`gaps.missingData`) when its text points to a figure, diagram or table the
  exercise does not carry, or names a letter that no formula, text or table defines. The figure/table detector (`NEEDS_VISUAL`) reads
  ARABIC words only (« opposite », « the figure », « the diagram », « the table »); a French bank needs its own patterns
  (`TODO(stage 1C)` in the script).

The file holds references `lesson/exercise/question` only — no answer — and is read by the **server only**. Today it is
empty (no bank, no item: coverage 0 for every grade). An item without questions stays « not checked yet » and never
blocks the check.

### 4.2 The engine — `packages/core/compass/engine.js` (pure, replayable)

Per savoir-faire, levels 1 (very easy) and 2 (harder):

| Answers | Band |
|---|---|
| L1 ✓ → L2 ✓ | « Solide » (`solid`) |
| L1 ✓ → L2 ✗ | « À consolider » (`consolidate`) |
| L1 ✗ → L1' ✗ | « On commence par là » (`start`) — never decided on one answer |
| L1 ✗ → L1' ✓ → L2 (✓ or ✗) | « À consolider » |

« Pas sûr » counts as not succeeded (never shown as a fault). A finished item that is not « Solide » opens its prerequisites
(`prereqsPerItem` = 2) one step deeper, at most step 2; a shared prerequisite is measured once. The next question is the
**lowest level first** (very easy → harder across all items), then the deepest step, then class order. Rounds of 12
(`roundEnded` → continue or stop), at most 36 questions. `priorities()` puts the **deepest gap** first (« On commence par là » at the
highest step), then « À consolider »; two more under « Et aussi », the rest folded.

`replay({ targets, prereqsOf, answers, hasQuestion })` is deterministic: the server stores only answers; resuming a session is
replaying them. The band machine is ported to PHP (`ItemBand.php`) and both are held by ONE fixture,
`packages/core/compass/fixtures/bands.json`.

## 5. The two student cases

`GET /student/study-context` already returns `mode: independent | classroom` (`TEACHER_CLASSROOM_ARCHITECTURE.md` §7). ONE engine
serves both; only its inputs change, through one server resolver `resolveCompassContext(user)` →
`{ pointer, pointerSource: teacher | student | default, events, hiddenLessonCodes, assignment, teacherTasks }`.

| Input | On my own (`independent`) | With a class (`classroom`, consent given) | Fallback |
|---|---|---|---|
| Pointer | since 2026-12-13 the SET of chapters his class has seen (« Ta classe », `PUT /compass/class`, `compass_profiles.seen_units`; `null` = « Je ne sais plus », which falls back to the older tap below); before: the student's tap « Où en est ta classe ? », one-tap weekly confirm; « Je ne suis pas les cours d’une classe » follows the platform lessons they finish | the teacher's current lesson of the class *(Planned, P3)* | `defaultPointer` by date |
| Dates | the shared calendar + the student's own test date *(Planned)* | the teacher's class dates | the shared calendar |
| Linkable lessons | what `ContentAccess` opens for the student | the same, plus the teacher's / school's coverage, minus lessons hidden by the teacher | a review card |
| Extra tasks | none | ≤ 2 tasks from the teacher per week *(Planned)* | none |
| Who reads results | student; parent (tasks done) | + the teacher (class counts) | student |

A class student whose consent is pending, or whose teacher pointer is older than 21 days, is served as `independent`.
Joining keeps the student's own results; leaving returns the plan to case 1 and removes teacher tasks. *(Planned: the
teacher layer is P3; until then a class student uses the student tap.)*

## 6. UI rules (from the approved canvas)

- Until the first check is done, the student home shows **ONE card with ONE button** above everything else.
- The check plays in the full-window player: one question per screen, the card never moves, no scrolling.
- Per answer: « Bravo ! » + a short sound, or « On y reviendra » (neutral, never red, never the answer); « Pas sûr » always
  available; « Annuler » for 1 s. The **big** celebration is only for 3 in a row and for a round's end.
- After a round: continue, or stop with everything saved; the dashboard resumes it.
- Report: counts per band, never a % or a mark; ONE priority card, two more under « Et aussi », the rest folded (never deleted).
- Week: 3–5 tasks of ≤ 15 min, suggested days, no overdue badge; at the week's end only the top 3 open tasks carry over (the
  canvas said Sunday, the DZ week's end; the French week runs Monday → Sunday — « De nouvelles missions lundi »). *(Planned, P2.)*
- Return visit: the home shows ONE next step (today's task) and the next milestone countdown.

## 6bis. The student home `/espace` (implemented 2026-11-09, owner-approved mock)

`pages/student/StudentHome.jsx` IS this layout for every student (the previous home — hero `NextStepHero`, `ClassContextBanner`,
`DiagnosticInviteBanner`, `pickHomeNextStep` — was **removed on 2026-11-09**, owner). Below the greeting, the lazy
`features/home/compass/CompassHomeSections.jsx` holds the top of the page; everything else (the stats, the curriculum position,
recent lessons, the spaces, premium, other grades) sits under ONE folded « Plus » — folded, never deleted. The section reads the
SERVER state only (`GET /compass`; a network error renders `off`, never an empty page). **While the compass feature is off (today), the home
renders NOTHING of the compass** — no `GET /compass`, no lazy compass chunk, no calendar: `features/home/components/TodayLesson.jsx`
(the class chip, « Reprends ta leçon » — or the first lesson of his grade when nothing is started —, the daily challenge when it is
on) takes the place of the section (`StudentHome.jsx › isFeatureOn('compass')`; 2026-11-23: rendering `off` drew the year strip,
which crashed on the empty French calendar and blanked the whole page). The states below are those of the feature ON. On a
calendar whose dates are not written (`start`/`end` null, no week), `yearStrip` returns `[]` and `teachingWeekNumber` `null`: no
strip, no crash (`CompassHomeSections.emptyYear.render.test.jsx`). The section sits inside a `SectionErrorBoundary`
(`components/student/`), and every page of the student's space inside another (`StudentLayout`): a crash shows a calm sentence
and « Réessayer », never a blank page:

| State | What shows |
|---|---|
| `off` (check not open for the grade) | the chips, « Reprends ta leçon : … » beside the daily challenge card (itself off today), the year strip — the same page without the check. |
| `new` (never checked) | ONE card « Sache d’où tu pars » with « Commencer le tour », and a quiet link « Ou reprends ta leçon : … ». No other card. |
| `active` | « Continue ton tour de départ » (round, answered count, the round's dots), then « Reprends ta leçon » beside the daily challenge. |
| `done` | « Mission du jour » = the first unticked task of the week; « Mon plan de la semaine » (≤ 3 tasks, ticked) beside « La carte de mes savoir-faire » (the server's counts + « Commence ici »); the lesson and the daily challenge; the YEAR strip (« L’année : semaine N sur M », taught / now / coming / « Devoir » / « Évaluations » / « Vacances » / « Préparation du brevet » from the real calendar); when the next full check opens. |

Chips above: the class and its teacher (class students), « Ta classe en est à : … » (the session's pointer), the next milestone countdown.
A task is **ticked automatically** when its lesson was opened AFTER the check (`tickTasks(tasks, visits, finishedAt)`, `visits` =
last visit per lesson from local lesson activity, all grades). Helpers in `features/compass/compassModel.js`: `yearStrip`,
`teachingWeekNumber`, `tickTasks`. The calendar and the net stay out of the home chunk (shared lazy `compassModel` chunk); the
home strings are `student.compassHome`. Test: `CompassHomeSections.render.test.jsx`.

## 7. Privacy

France (2026-12-13, decision 5 replaced, §2): a GIVEN answer is an ordinary practice answer in `learning_evidence`
(`compass.counts_as_practice`); « Pas sûr » and a skipped question write nothing. The student sees everything; a session is
read only by its owner (404 otherwise). The parent (her account or the private link) reads the plan
(`StudyPlanService::forParent`) and « Voir le détail » (`CompassService::detail`: the last 5 finished sessions, each
question's public reference and its result — never the typed answer nor the key; `CompassFlowTest`,
`StudyPlanTest`). A teacher will see counts for their class only *(Planned, P3)*.

## 8. Phases

| Phase | Content | Status |
|---|---|---|
| P0 | Decisions, calendar + progressions, `schoolCalendar.js`, `check:year-calendar`, this contract | **Done 2026-11-09** |
| P1 | check + report, term-1 scope, both cases (student-tap pointer), server grading, dashboard card, week plan v0 | **Done in DZ 2026-11-09** (browser review pending); here waits for a French calendar, net and bank |
| P2 | Rolling week plan + mini-check loop | Planned |
| P3 | Year view + the teacher layer (the class compass) + parent line | Planned |
| P4 | Every grade, the exam run-up | Planned |

## 9. Implementation (P1, 2026-11-09)

### 9.1 Who does what

- The **client** computes the scope (calendar + net, `scope.js`) and replays the engine on the server's answers to choose the
  next savoir-faire and level.
- The **server** picks a FRESH question (never served to this student before when possible — a retake draws other questions),
  serves it **without its answer key** through the same boundary as the daily challenge
  (`ChallengeQuestionPresenter::publicRef`), grades it with `AnswerEvaluator`, returns only `{ correct, unsure }` (never the
  answer), and at the end **recomputes the bands itself** (`ItemBand`).

### 9.2 API (`learner`, `routes/api.php`)

| Route | Does |
|---|---|
| `GET /compass` | `{ enabled, grade, profile, active, last, nextRetakeAt, availability }` — `availability` = item → levels with questions |
| `PUT /compass/pointer` | `{ mode: lesson \| not_following, lesson? }` — the lesson must exist (422 `compass_unknown_lesson`) |
| `PUT /compass/class` | `{ units: [unitCode…] \| null }` — the chapters his class has seen, codes of his grade's units (422 `compass_unknown_unit`); `null` = « Je ne sais plus ». Returns the `GET /compass` payload; `profile` gains `units`, `unitsSetAt` (and `mode` is `null` while no pointer was ever set) |
| `GET /compass/detail` | `{ checks: [{ uuid, kind, finishedAt, answers: [{ unit{code,title}, lesson{code,title}, content, result: ok \| retry \| unsure }] }] }` — the last 5 finished sessions, newest first; `content` = the public question (`publicRef`); `unsure` = « Pas sûr » or skipped |
| `POST /compass/sessions` | `{ targets[], pointerLesson?, pointerSource?: student \| default (default student), schoolYear, kind?: check \| point, unit? }` — 403 `compass_grade_unavailable` outside `config('compass.grades')` (`['3e']`). A `check`: 409 `compass_retake_too_early` + `nextRetakeAt` within 7 days of the last CHECK, idempotent while a check is active, 409 `compass_point_in_progress` while a point is active (he finishes it first). A `point` (`unit` required, a unit of his grade, else 422 `compass_unknown_unit`): its targets are the client's items that belong to that unit's lessons in the bank (none: 422 `compass_empty_scope`), no retake rule, at most `compass.point_questions` (4) served questions, 409 `compass_check_in_progress` while a check is active, the same unit's active point resumes. `active` / `last` carry `kind` and `unit`; `last` and `nextRetakeAt` read `check` sessions only. Finishing a point updates the bands like a check and marks today's plan session done |
| `POST /compass/sessions/{uuid}/questions` | `{ itemId, level }` → the public question; while one awaits its answer, the SAME one comes back (no reroll) |
| `POST /compass/sessions/{uuid}/answers` | `{ answerId, answer, unsure }` → `{ correct, unsure }`; an answered question is 409 |
| `POST /compass/sessions/{uuid}/finish` | drops the unanswered question, writes `compass_item_states`, returns `{ bands, finishedAt }` |

Config: `config/compass.php` (`index_path`, `grades`, `retake_days` 42 (7 until 2026-12-13), `max_questions` 40, `max_targets` 24, `point_questions` 4, `counts_as_practice`).

Every compass and plan route has ITS OWN throttle counter (`throttle:N,1,<prefix>` in `routes/api.php`): a numbered
`throttle:N,1` shares one key per user across routes, and the real walk of 2026-12-13 had « le point »'s `finish`
(10/min) refused after the ride's other calls — the student saw an error at the terminus.

### 9.3 Data (`2026_11_09_000001_create_compass_tables`)

`compass_profiles` (the student's tap, one per student) · `compass_sessions` (targets, pointer and its source, status) ·
`compass_answers` (each served question, then its graded answer) · `compass_item_states` (the LAST band of each savoir-faire per student,
what the plan reads). `2026_12_13_000002_add_class_set_and_session_kind_to_compass`: `compass_profiles.seen_units` (json) +
`seen_units_set_at`, `compass_sessions.kind` (`check` default) + `unit_code`. Code: `app/Domain/Compass/{CompassBank,CompassService,ItemBand,CompassError}.php`,
`app/Http/Controllers/CompassController.php`, models `Compass{Profile,Session,Answer,ItemState}`.

### 9.4 Web

| File | Role |
|---|---|
| `pages/student/CompassPage.jsx` | lazy route `/espace/boussole` (`StudentLayout` + `RequireLargeScreen` + `FeatureOutlet feature="compass"`, closed today; from `lg` the full window stops at the sidebar's edge via `--sa-sidebar-w`, owner 2026-11-09): intro → « Où en est ta classe ? » → full-window check (one question per screen, no scroll, « Bravo ! » / « On y reviendra », « Pas sûr », 1 s « Annuler », a celebration at every 3 in a row, sound ON by default with its own switch `smarter_compass_sound`) → round end → « Ma carte des savoir-faire » + week v0 (≤ 3 tasks: revise the priority, one « Et aussi », prepare the class's next lesson) |
| `features/compass/compassModel.js` | pure glue: `yearFor`, `resolvePointer`, `pointerChoices`, `scopeFor`, `sessionView`, `reportOf`, `weekV0`, `milestone`, `todayIso` |
| `features/home/compass/CompassHomeSections.jsx` | the student home when Ma boussole is open for the grade — §6bis (lazy chunk) |
| `services/compassService.js` | the 6 calls; errors carry `code` and `nextRetakeAt` |
| `i18n/locales/fr/compass.json` | on-demand namespace `compass`; the home sections read `student.compassHome` (there is no `student.compassCard` key in the tree) |

Answer widgets are the exercise engine's (`QuestionRenderer`, `ExerciseStatement`, `canSubmit`): no second engine. A typed answer is
entered in its TEMPLATE (`answerTemplates/TemplateInput`, `EXERCISE_CONTRACT.md`, the answer-templates section; a `gap` template draws the
question's formula itself); the question card is `max-w-5xl` so a formula never wraps. In P1 a class
student is served like an independent one (student tap), with a line saying the teacher will set the class position (P3).
« Je ne suis pas les cours d’une classe » uses the date default until P2 follows the lessons finished on the platform.

### 9.5 Tests

`packages/core/curriculum/fr/calendar/schoolCalendar.test.js`, `packages/core/compass/{engine,scope}.test.js` (+ the shared
fixture), `apps/web/src/features/compass/compassModel.test.js`, `apps/api/tests/Unit/Compass/ItemBandTest.php`,
`apps/api/tests/Feature/CompassFlowTest.php` (grade gate, no key in the public question, server grading, bands, practice
evidence, 7-day retake, ownership, pointer, class set, point rules, detail without answers), `StudyPlanTest.php` (§10). Checks: `check:year-calendar`, `check:compass-index`.

## 10. The plan « Ton plan » (API built 2026-12-13; web *Planned*)

The compass ends in a plan: **three study sessions a week**, and the student always knows what to do today (mockup
`docs/reports/mockups/boussole-jeu.html`, « Ton plan » and « Sa page Aujourd'hui », validated). Code:
`app/Domain/StudyPlan/StudyPlanService.php`, `Http/Controllers/StudyPlanController.php`, models `StudyPlan`,
`StudySession`, migration `2026_12_13_000003_create_study_plan_tables`. Days and weeks are the school's
(`FamilyClock`: Europe/Paris, Monday → Sunday). The plan judges nothing: it reads `BrevetReadinessService::forStudent`.

| Route (`learner`) | Does |
|---|---|
| `GET /plan` | `{ success, plan }` — the payload below |
| `PUT /plan` | any of `{ minutes: 5\|15\|30, weekdays: [3 distinct ISO days 1..7], test: { unit, on: YYYY-MM-DD } \| null }` (422 on a bad shape, `plan_unknown_unit`, `plan_test_past`) |
| `POST /plan/sessions` | `{ minutes? }` — creates (or returns) today's `study_sessions` row, on ANY day (an extra session counts); writes the default plan row if none |
| `POST /plan/sessions/done` | marks today's row done (starting it if needed) — 409 `plan_point_required` while today's steps hold a `point` (finishing the point marks it done) |
| `POST /plan/defer` | `{ to }` — the missed session moves to a later free day of the current week (a row with `deferred_from`); 409 `plan_nothing_missed` when today is not `missed`, 422 `plan_bad_day` for a past, planned, taken or next-week day |

Payload: `enabled`, `ready` (a CHECK finished at least once), `today`, `minutes`, `weekdays`, `test` (`{ unit{code,title}, on }`,
dropped by itself once its date is past), `week` (`from`, `to`, `done` ≤ 3, `total` 3, `sessions[{ date, state:
done|today|missed|planned, unit }]`), `days` (7 rolling days from today: `date, weekday, today, planned, done, test`),
`now` (`state: session|done|missed|rest|none`, `number`, `unit{code,title,state}`, `why: gap|test|almost|class|not_measured`,
`steps[{ kind: lesson|practice|point|game, minutes, count, lesson }]`, `missedOn`, `nextOn`), `next` (≤ 3 departures after
today: `date, unit, why`), `periods[{ key: catch_up|follow|revise, from, to, count }]`, `exam{ date, weeks }`.

- **Defaults**: Monday, Wednesday, Saturday (`[1, 3, 6]`), 15 min. No `study_plans` row until he changes something or starts a session.
- **Which chapter**: a test whose date is today or later → its unit (`test`) for every session up to that date. Else, among
  chapters with a lesson (not `coming`), in class order: `to_work` (`gap`), then `not_measured` (`not_measured`), then
  `almost` (`almost`), then the first `not_seen` (`class`); all ready → every chapter in class order (`class`). Successive
  departures rotate through that list, so two in a row differ unless one chapter qualifies.
- **Steps** (`steps`, public in `StudyPlanService`): 15 min = lesson 6, practice 7 (8 questions), point 2 (2); 5 min = point 5 (4)
  — or practice 5 (4) when no point is possible; 30 min = lesson 12, practice 11 (12), point 2 (2), game 5. The lesson is the
  unit's first available lesson he has not completed (`student_lesson_progress`), else its first; no lesson step when the unit has
  none. The point step only while the compass bank has a question never served to him for the unit's items.
- **Today**: `done` (a session done today), else `session` (a planned weekday, a deferred-to day, or a session started today),
  else `missed` (an earlier planned day of this week, not before his first finished check, not done, not deferred, and
  `week.done` < 3; `missedOn` is the latest such day), else `rest`; `none` while not `ready`. `number` = done + 1 for
  session/missed, done for done, null otherwise.
- **Periods** (only with an exam date): catch up from today, 2 weeks per `to_work` + `not_measured` chapter (min 2; omitted when
  none), revise the last 6 weeks before the exam, follow the class in between (`count` = not seen chapters).
- The parent's view (`forParent`): `{ minutes, weekdays, test, week, now{ state, unit, nextOn } }` — PARENT_SPACE.md §4quater.

### The screens (web, 2026-12-13; played end to end on a real local API by a headless browser, NOT yet by the owner)

- **« Ma boussole » is a playable journey** — `/espace/boussole` (`pages/student/CompassPage.jsx` → `features/compass/journey/`:
  `Journey.jsx` the flow, `journeyModel.js` the pure part, `rideEngine.js`, `worldArt.js`, `TramLine.jsx`, `StopScreen.jsx`):
  the arrival, « Ta classe » (he taps the stops seen in class → `PUT /compass/class`), a ride in rounds of 8 stops with a
  jump (no clock, no speed control taken from him, no way to fail, no question in the ride). **Zéro STOPS at every question**
  (owner, 2026-12-13: « the robot-velo must always stops in every question »): each one is asked on the board of a KIOSK on
  the quay (since 2026-12-17, STUDENT_HUB.md §0bis) — a typed field, or for a choice large numbered keys (click, ← → then
  Entrée, or 1–4; dealt anew at each display); « Pas sûr » on every stop. **Every answer gets a feedback card** (his words: « always
  gives the feedback … specially when it is wrong, giving the rule »): the API's `result.feedback { text, rule }`
  (`CompassService::feedbackOf`: right → the bank's `feedback.correct`; wrong or « Pas sûr » → `feedback.incorrect` and the
  `direction` hint, never the expected answer) — wrong: his answer, the remark, « 💡 La règle »; right: « Ta méthode »;
  unsure: the rule. No automatic departure: only his « On repart ▶ » leaves (`feedback.js` fits the card without scrolling).
  **Fun between questions** (his words: « add fun between questions »): each stretch between two stops is one of six
  designs, never the same twice in a row (`stretches.js`: turbo pad, ramp, balloons to pop, cones and puddles, bunting to
  duck under, a parade of passers-by), with a ×N combo, hold ↑ for a higher jump, ↓ to duck, the day drifting to sunset.
  **His own switch** (his words: « the student must be able to dsable the fun game between questions if he want »): the
  gamepad key of the HUD (`data-cj-fun`, kept in `localStorage['sa:compass:fun']`); off, no stretch is laid and the next
  kiosk stands a short empty road ahead (`rideEngine.js › segment({ fun: false })`).
  **The frame's whole width** (his words: « the width must cover all »): the 1366×768 stage is scaled to the frame's
  width; on a frame wider than the stage it cuts at most 64 stage px of road at the bottom, never the top, and what sits
  low (the hint, the map's card and its line, the class screen's foot) is lifted (`Journey.jsx › useFit`, `--cut` /
  `--lift` in `journey.css`). Beyond that cut, side bands come back.
  Then « Fin de manche », the terminus and « Ta carte du brevet » — the server's readiness states on the tram line, ONE
  « Commence ici ». He resumes inside the round. A wrong answer never shows the right one; « Pas sûr » earns one star, a
  right answer three (stars are play only, never sent). The ride uses kit2d's `createRoad`, `createFx`, jump physics and
  Zéro; `createParcelRun` and `rideScene` are NOT used (they grade on the spot and need a lesson's lanes and speed dial). No voice: `journey/voice.js › sayFeedback` is a silent hook (no recording exists).
- **« Le point »** — the same page at `?point=<unit>&n=<count>`: 2 stops (4 in a five-minute session), then `/espace/plan?fait=1`.
- **Before / after (2026-12-13).** When a full check finishes, the readiness of that moment is kept
  (`compass_readiness_snapshots`, one row per session; « le point » writes none). The first is his starting point.
  `BrevetReadinessService::forStudent` returns `progress`: `null` without a snapshot, else `first` (frozen), `last`
  (today, live) and the chapters whose state changed. On « Ta carte du brevet »: a strip « Le 12 décembre 1 prêt · 2
  presque → Aujourd’hui 4 prêts · 3 presque », a coral chip « À reprendre : … » for a chapter that went down, each moved
  stop melting from its old colour (`features/compass/progress/`). The state returns `retakeOn`; while closed the map
  says « Prochaine boussole le … » in place of the button. Walk: `apps/web/e2e/compass-progress.mjs`.
- **« Contrôle demain » (2026-12-13).** `/espace/controle` (`TestEvePage.jsx`) is the plan's ONE door for a test: the
  chapter (built ones first, « Bientôt » not pickable), then demain / dans 2–3 jours / la semaine prochaine (+1 / +3 / +7
  days, `POST /plan/controle { unit, when, minutes? }`). Demain also starts today's session on that chapter; every
  session of the announced chapter up to the test date carries `study_sessions.reason = 'test'` and opens with
  `revision` (the chapter street, else the deck), then practice, then the point; done only when the point is answered.
  Without a diagnostic, an active test gives the line its stops from `test_set_on` (`ready` true, `checked` false) and
  the session's end offers « Ma boussole » in one line. The parent reads `week.sessions[].reason` and `revisedTests`.
  The first visit after the test date, within 14 days, Zéro asks how it went (`POST /plan/controle/ressenti`,
  `testAfter`); the answer is his alone: « moyen » / « pas terrible » keep the chapter at the head of the plan
  (`why = after_test`). « J'ai un contrôle bientôt » on « Ton plan » opens this door; « Aujourd'hui » has a small card to
  it. Walk: `apps/web/e2e/test-eve.mjs`.
- **« Ton plan »** — `/espace/plan` (`pages/student/PlanPage.jsx`, `features/plan/`): since 2026-12-17 the quay (today's
  session as crates under a crane, minutes, the week as buoys, a test soon; the lighthouse opens next departures and « D'ici
  le brevet »), the session one step at a time, « Séance faite ! ». On a day
  with nothing planned the board still offers « Une séance maintenant » (his first day after the compass must not be empty).
- **« Aujourd'hui »** — the hub home opens on the board (`features/plan/HomeBoard.jsx`): session, done, missed, rest, not ready.
- **The parent** — the week's line on « Aujourd'hui » and `/parent/questions` (question + result). The private-link reader
  does not show them yet *(Planned)*.
- Walks (server doubled in the browser): `apps/web/e2e/compass-journey.mjs`, `apps/web/e2e/study-plan.mjs`.
- *Planned*: the before/after of two compasses (mockup tab 9), Zéro's voice, the teacher's class compass, phones.
