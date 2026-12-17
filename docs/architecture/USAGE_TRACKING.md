# « Usage » — where the students' time goes

> **Status: built 2026-12-16, not deployed, not seen by the owner.** His request: « which part of which lesson has most
> used, how much time they use the platform, and where that time is used: which game, which lesson … and how much for
> each, which theme is the most preferred ». This document is the authority for what is recorded, how, and what each
> screen says. The clock it extends is `PARENT_SPACE.md` §3; the panel around it, `ADMIN_PANEL_ARCHITECTURE.md` §4.

## 1. The rules

- **Active seconds only**: the page is visible and the student touched something recently. Idle and away time never
  enter a figure of this space.
- **Students only.** No visitor, parent, teacher or school is measured. No external tool, no cookie, no browser agent.
- **Counters, never a log.** A row says « this student, that day, this place: n seconds, n entries ». It keeps neither
  the hour, nor the order, nor an answer. A session keeps a start, a last beat, its active seconds and a kind of screen.
- **Never an invented zero.** Places and sessions exist since the first beat after the deployment: before it, the
  screens say « measured since <date> ». Time per day is older (`study_time_days`, the parent space's clock).
- Teachers, schools and parents do not see this space. A parent's data download holds it (`usage.places`,
  `usage.sessions`).

## 2. Places

A place is `{space, item, part}` (`features/studyTime/usagePlace.js › placeFor`, pure). `space` is a closed list on the
server (`UsagePlaceDay::SPACES`).

| space | item | part |
|---|---|---|
| `lesson` | the lesson's code | `accueil` (its home), a stage's id, `ride` and the other common scenes, `labo`, `niveau`, or the tool asked by the address |
| `practice`, `revision` | the lesson's code | — |
| `game`, `riddle`, `lab` | the game, the challenge (`methode-<code>` for a method), the tool | — |
| `exam` | `brevet-blanc`, `controle` | — |
| `home`, `catalogue`, `compass`, `notebook`, `me`, `other` | — | — |

**The stage** comes from the world itself: `kit2d/world2d.js › go` calls `opts.onScene(id)` on every change of scene,
`SlabYard.jsx` hands it to `livePart.js › setLivePart`, and the clock closes the stage being LEFT before the new one
starts. Every lesson on kit2d is measured with nothing to write in it. **A world with its own engine must call
`setLivePart` itself**, else its time goes under `monde`.

## 3. The path of a beat

`POST /student/study-time {segments, places: [{space, item, part, active, visits}], device}` — the same beat as the
parent's study time, once a minute and when the page hides or closes. `StudyTimeService` bounds it by the time really
elapsed; `UsageRecorder` applies the SAME ratio to the places, so their sum never exceeds the accepted active time. A
malformed place is dropped, never refused: a detail must not cost the parent's figure.

| Table | A row |
|---|---|
| `usage_place_days` | student × day × place: `active_seconds`, `visits` |
| `usage_sessions` | `started_at`, `last_at`, `active_seconds`, `device` (`computer`, `tablet`, `phone`, by the window's width) |

A session ends after 30 minutes without an active beat (`config/usage.php › session_gap_minutes`).

## 4. The screens (`/admin/usage`, `pages/admin/usage/`)

| Screen | The question it answers | API (`admin` only) |
|---|---|---|
| Vue d'ensemble | how many students, how much time, where it goes | `GET /admin/usage/overview` |
| Leçons, then one lesson | which lesson, then which STAGE: students who reached it, median time of one student, the longest stage, the biggest loss of students | `/usage/lessons`, `/usage/lessons/{code}` |
| Jeux et activités | which game, challenge, tool; who comes back | `/usage/activities` |
| Rythme et fidélité | which day and hour, how long a session, which screen, who still works after 1 to 4 weeks | `/usage/rhythm` |
| Allures | which of the five looks of 2026-12-15 was preferred (withdrawn on 2026-12-17: a record, no new data) | `/admin/analytics/hub-themes` (`STUDENT_HUB.md`) |
| a student's page | his time and his places | `/usage/students/{id}` |

- `?days=` is 7, 28 or 90. « Revenus » = students who came on at least two different days.
- The server returns a stage's CODE; its name and order are read from the lesson's content (`lessonStages.js`).
- **The preferred look** is the one KEPT most (the first look is drawn at random, so this comparison is fair). No look
  is named while one has fewer than `usage.min_students_to_compare` (20) students.

## 5. How long

`smarter:usage:purge` deletes every night (04:20) the rows older than `usage.retention_months` (25). Deleting an
account deletes its rows (foreign keys). The public page is `pages/legal/Confidentialite.jsx`, articles 2, 4, 6 and 9:
**a change of what is recorded changes that page and `config/legal.php › privacy_version` in the same task**.

The 25 months, the 30 minutes and the 20 students are defaults the owner has not confirmed. No lawyer has read the page.

## 6. What is NOT measured

- Page speed, API response times and errors: nothing records them. The « Technique » space holds only the registry's
  coherence and the activity log.
- Visitors' pages. Skipped questions and abandonment (`ADMIN_PANEL_ARCHITECTURE.md` A5).

Tests: `tests/Feature/UsageTrackingTest.php`, `features/studyTime/{usagePlace,studyClock}.test.js`,
`pages/admin/usage/usage.test.js`.
