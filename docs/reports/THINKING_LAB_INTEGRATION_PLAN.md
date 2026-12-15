# « Le labo des énigmes » — plan to bring the thinking space into the platform

Written 2026-12-14. Status: **validated by the owner the same day** — he took every recommendation of §6; « J’observe » stays as a sixth lesson; free or paid is decided later; France only for now. **Phase 1 is built** (2026-12-14, not played by him, not committed): `docs/architecture/THINKING_LAB.md` §8ter. Phases 2–6 are not started.
It replaces phases 2–7 of `docs/architecture/THINKING_LAB.md` §9 as the order of work, if he validates it.

## 1. The goal

A student opens one place, « Le labo des énigmes », and finds three things:

| Place | What it holds | Mockup he accepted |
|---|---|---|
| **Les leçons de méthode** | one voiced, interactive lesson per step of his SMART protocol | `labo-lecon-scan.html` |
| **L'échelle des énigmes** | numbered puzzles outside the programme, from here and from other countries | `labo-defi-escargot.html` |
| **Les défis du programme** | brevet-type problems tied to his chapters | `labo-defi-escalade.html` |

A challenge always has the same three moments: Zéro tells the problem in a living scene, the student searches
alone, then a mathematician thinks aloud while the student takes part.

The whole space is in `labo-des-enigmes-espace.html`. All four files are in `docs/reports/mockups/`.

## 2. What already exists in the code

The French platform already has the first version of this space, switched off (`thinkingLab: false` in
`apps/web/src/config/features.js`) because it has no French content.

| Piece | State | What the plan does with it |
|---|---|---|
| Server: answers checked on the server, attempts, the gate (3 honest tries + 1 day), keys, per-student numbers | built and tested (`apps/api/app/Domain/ThinkingLab/`) | **kept as it is** |
| Content pipeline: schema, validator, oracle that re-computes answers, generated index | built (`scripts/validate-thinking-lab.mjs`, `content/thinking-lab/`) | **kept, extended** with the new fields |
| Student screens: ladder, challenge page, text replay with a SMART letter per step | built (`apps/web/src/features/thinkingLab/`) | **replaced** by the new screens |
| 15 static figures | built | **replaced** by living scenes |
| Teacher's read-only preview | built | kept, adapted later |
| French challenges | **none** | to write |
| Lessons of method | **nothing** | new |
| Programme problems | **nothing** (was « phase 6 ») | new |
| Voice in the lab | **nothing** | new, on the existing voice tool |

The Algerian platform has 46 published challenges in the old text format. They are raw material: statement,
answer, declared mistakes, keys.

## 3. The four ideas that make this plan work

**1. One player, many challenges.** The three mockups run on the same small engine: a sentence with its voice
that no step cuts, a notebook, choices, a typed number, a « next » button. In the app this becomes one shared
player. A challenge is then *content*: a script of beats, plus a scene. Nobody hand-codes a page per challenge.

**2. Scenes by families.** A world per problem is the promise, but 150 unique worlds is not affordable. A
family is a reusable scene that a challenge configures: the well (climb and slide), the two price columns
(compare two tariffs), the exercise sheet (flaps, scanner, arrows). About ten families cover most classic
puzzles and brevet problems. A challenge that needs a new family pays for it once, and the next ones reuse it.

**3. The server keeps the secrets.** Today the answer never reaches the browser before the gate opens. The
guided session contains the answer, in text and in voice. So the session's script and its voice clips are
served only after the gate, the same way the replay is today.

**4. The method comes from his book.** The lessons follow the five steps of « Protocole SMART » (Scan, Math
translate, Aim, Relate, Test). The book is at BAC level, so each lesson gets new examples at collège level.
Pólya and others feed the tool cards, never a second method.

## 4. The phases

Each phase ends on something he can play. Sizes are relative: S is a few working sessions, L is the largest.

### Phase 0 — His decisions (before any code)
The seven decisions of §6. Without them, phase 1 would be built on my defaults.

### Phase 1 — The player and one challenge in the app (size M)
- Extract the mockups' engine into `features/thinkingLab/player/`, on the platform's sound service and voice
  switches (`docs/architecture/SOUND.md`).
- Extend the challenge schema: a `scene` (family + settings), a `presentation` script, a `session` script,
  the tool card. The validator and the oracle learn the new fields.
- Serve the session script and its clips only after the gate.
- Build the first family, the well, and bring « L'escargot » into the app end to end.
- A walk at 1366×768 that plays it to the card.

**He plays:** the snail challenge inside the real app, with a real account, the gate working.

### Phase 2 — The space around it (size M)
- The hall, the ladder with its stones and country seals, the lessons screen, the programme screen, in the
  look of the student hub.
- The lesson player (the sheet family: flaps, scanner, tappable words, arrows) and « S · Scan » in the app.
- The programme problem format: several questions, tries and keys on the last one. « La salle d'escalade »
  in the app, with the price-columns family.
- Resume where he left, full-screen key, the game bar.

**He plays:** the three mockups, now real, reached from the student hub. Still hidden from students.

### Phase 3 — The five lessons (size M)
- M, A, R, T built on the model of S. I design and code M; then one agent per lesson, reviewed.
- Each lesson: a real opening situation, three examples at 3e level, the book's rule in a window after the
  experience, a card.

**He plays:** the whole method, S to T.

### Phase 4 — The first content, then the switch (size L)
- A tool that ports the 46 Algerian challenges to French drafts (statement, answer, mistakes, keys).
- From those drafts and new writing: **12 ladder challenges** (3 of them world puzzles) and **6 programme
  problems** for 3e, each with its scene, its voice and its walk. New families are built as challenges need them.
- Then `thinkingLab: true` for 3e.

**He plays:** the space as a student will find it on opening day.

### Phase 5 — Links to the rest of the platform (size S)
- A chapter's programme problem is offered at the end of « La rue du chapitre ».
- « Moi » shows the collected cards.
- The parent's Sunday report gains one line on thinking (time spent searching, cards won, challenges solved),
  never the student's answers.
- The teacher's preview shows the new format; a challenge can be projected in class.

### Phase 6 — Growth (ongoing)
- One new stone a week, so the ladder is alive.
- Programme problems for 4e, 5e, 6e.
- The Algerian platform receives the same space (by its own session; this repository never writes there).
- Later, and only if he wants them: the weekly league, ratings, the class challenge.

## 5. What is deliberately left out for now
- The whiteboard and photos of handwritten work (old phase 3).
- The league and points economy beyond the cards (old phase 4). The mockup draws them as examples only.
- The request-to-the-teacher flow (old phase 2).

They are not refused. They wait until students use the space.

## 6. Decisions he must take

| # | Question | My recommendation |
|---|---|---|
| 1 | Who thinks aloud in a guided session? | Sophie, a mathematician with her own voice; Zéro narrates and questions |
| 2 | Does the session show SMART letters? | Thought labels (« Je lis tout », « Je doute »), SMART letters only in the lessons |
| 3 | Per-student numbers with a recorded voice? | Three variants per challenge, each voiced. Voice cost stays inside the free allowance |
| 4 | Does the gate stay (3 honest tries + 1 day)? | Yes for the ladder and the programme problems; lessons have no gate |
| 5 | Which platform first? | France, then Algeria by port |
| 6 | Which grade opens first? | 3e, where the lessons and brevet problems are |
| 7 | How much content before opening? | 5 lessons + 12 ladder challenges + 6 programme problems |

Two smaller ones: does « J'observe » stay as a sixth lesson (it is not one of the book's five steps), and is
the lab free or part of the paid offer.

## 7. Risks

| Risk | What the plan does about it |
|---|---|
| A scene per challenge costs too much | Families. The cost of content is watched from the first 12 challenges |
| The voice gives the answer away | Session clips served only after the gate (phase 1) |
| Mixed quality between voiced and text challenges | No text-only challenge is shown to students; a ported draft stays hidden until it has its scene and voice |
| A world puzzle copied from an exam | The existing licence rule stays: public domain, folklore or rewritten type only, never a copied statement |
| The lab distracts from lessons | It never changes a lesson's mastery; its progress is its own |
| A wrong answer in a script | The oracle re-computes every answer; each challenge has a walk |

## 8. How we will know it works
- A student comes back to an unsolved challenge the next day (the gate's day is used, not skipped).
- Challenges are solved on the second or third try, not abandoned after the first.
- Lessons are finished, not left at the first example.
- Later, the real test: students who use the lab do better on brevet-type problems than those who do not.

## 9. Documents this plan will touch when work starts
`docs/architecture/THINKING_LAB.md` (the contract, at each phase), `SOUND.md` (the lab's voices),
`STUDENT_HUB.md` (the entry), `REVISION_PAGE.md` (the chapter street's link), `FRANCE_REBUILD_PLAN.md` §9
(one line per phase finished).
