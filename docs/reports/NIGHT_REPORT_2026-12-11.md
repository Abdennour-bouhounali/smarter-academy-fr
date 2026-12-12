# Night report — 2026-12-11

One section per task, in the order they were done. Each ends with the battery level.

## Task A — the old versions are deleted (commit `793df83b`, pushed to `dev`)

**What was deleted**

- **The way in.** `?monde=<word>` opens no world any more. Only `?monde=1` is read (`lessonEntry.js › opensWorldNow`).
  The `keep` map left the lessons, their blueprints, `scripts/lib/lessonGlue.mjs` and `scripts/world2d-new.mjs`.
- **The road of the thirteen lessons already in the new look** (ch. 2 all 4, ch. 5 all 3, ch. 6
  `racine-carree-en-probleme`, ch. 8 all 4, ch. 9 `etendue-d-une-serie`): `world/places.js` and its test, in each.
  These lessons now stand on a new small function, `kit2d/lesson.js › storyLesson`.
- **Five worlds**, after a grep showed no lesson opened them: `slab-yard`, `vault`, `riddle-isle`, `grand-zoom`,
  `number-gallery`. Their engines, components, stylesheets and their lines in `worlds.js` and `worldKinds.js` are gone.
- **Seventeen scene kinds of `tunable-world`** that no remaining lesson mounts, with their stylesheets.
- **Their walks and tests:** 32 walk files, two walk libraries, and the test cases that named deleted things.
- The commit removes 60 784 lines and adds 750, in 348 files.

**What was kept, and why**

- `tunable-world` still runs the unconverted lessons. It goes with its last one.
- `divisor-isles` and `nile-pyramids` (3D) stay until their chapters' 2D lessons are walked green.
- The folders `slabYard/`, `vault/`, `numberGallery/`, `grandZoom/` and `riddleIsle/` still exist, much smaller. They
  hold pure code that unconverted lessons, the lab and kit2d import. `slabYard/SlabYard.jsx` is the shell of every flat
  world. The head comment of each file says what is left.

**Checks**

| Check                                                                  | Result                                          |
| ---------------------------------------------------------------------- | ----------------------------------------------- |
| road walk, `tunable-world.mjs --lesson=mettre-un-probleme-en-equation` | 1227 ok, 0 FAIL                                 |
| `talent-show.mjs`, whole                                               | 962 ok, 2 FAIL (see below)                      |
| `talent-show.mjs` from its teacher section, after the fix              | 77 ok, 0 FAIL                                   |
| a training level, `?monde=1&jouer=1:1`, in the judo world              | opens and is styled (looked at in a screenshot) |
| web tests, `src/lessons` and `src/features/classSession`               | 4821 passed, 1 failed (not mine, see below)     |
| web tests, the rest                                                    | 4985 passed                                     |
| `check:lessons`                                                        | green, entry 211.3 KB gzip (budget 212)         |
| `check:unused`, `check:unreached`, `check:format`                      | green                                           |
| ESLint on my 167 files                                                 | clean                                           |
| script tests `world2d-new`, `lesson-build`                             | 14 passed                                       |

The 2 FAIL of the whole talent-show walk came from my own new check: it ran the world's 12 px text rule on the lesson's
home. I replaced it with a plain screenshot in the fourteen walks. Only the talent show's end section was walked again;
the other thirteen kit2d walks were not re-run after this edit.

**Voice:** no characters sent.

**Decisions I took alone**

1. `mission-isle` and `root-courts` are not removed. Tests of the 3D kit, the validators and the class session use
   them as fixtures. They can leave with the 3D kit.
2. The slab yard's own journey (`slabYard/engine/core.js › mountYard`) is still in the engine. No lesson opens it. It
   shares its file with the rounds that training levels play, so I did not cut it.
3. The atelier's mission mode is kept whole. Its host was the gallery world, now deleted, but
   `MachineAtelier.jsx` still carries the mode and its tests play it. Four lines in `scripts/check-unused.mjs` name
   its exports as kept. Whether missions come back or leave is yours to say.
4. Old yard data of the converted lessons (machine levels, locks, written answers) stays where the platform or the
   mission tests still read it.
5. `CLAUDE.md`, `GAME_WORLD.md` and `FRANCE_REBUILD_PLAN.md` were not updated, as the brief says. They still describe
   the deleted worlds.

**Not checked, or unsure**

- **Two tests fail that are not mine:**
  - `src/lessons/common/unbreakableCounters.test.js` names `features/madar/components/Results.jsx:75` (the other
    session's uncommitted file);
  - `scripts/legacy/legacy-scripts.test.mjs › planRetire` says « thales-3e is already retired » since commit
    `b578e601`.
- The lesson's home shows text under 12 px on the hub's signs (« RÉVISION » 8.6 px, « BREVET » 10.4 px, « LABO »
  11.2 px) and cuts the title « La soirée des tale… ». I did not touch the hub.
- The market's scale scene lost a stylesheet that used to override three of its rules by a name collision. I looked at
  it in the walk's screenshots: awning, beam and pans are drawn correctly.
- Not run: the full ESLint, a production build beyond the entry-budget one, the walks of the unconverted lessons other
  than `mettre-un-probleme-en-equation`.

**Battery:** 78 %, charging.

## Task B — `histogramme` plays in its own flat world, « La pesée des cartables » (`schoolbag-day`)

Commit `89bbb2f6`, pushed to `dev`.

**What was built**

- **The world** `gameworld/schoolbagDay/` on kit2d (about 3 100 lines with its test): the day the class delegates
  weigh the schoolbags, and a set of lockers the Département gives to one collège. Three places, one unknown each:
  - **La pesée** (the hall): the scale slides its weight under the board's own axis; he carries each bag's token to
    its column. A mass that falls ON a line is the question (which of the two columns?). Then a lid he drags reads a
    column.
  - **Les Tilleuls** (the CDI): a strip of masses he cuts with scissors, each piece stood up as a bar; then a loose
    sheet whose labels he sends to their class; a late bag; a class he opens by pulling the axis' edge; a torn poster.
  - **Le Département** (an office): a frame with two handles takes a group of bars; he copies its blocks onto a
    plate of 100 (25 → 100, so 11 → 44 %), then a calculator and a gauge for 40 bags.
  - The last round: sort four notebooks, then the brevet problem of the lockers (Les Acacias 48 %, La Rivière 45 %).
- **The lesson**: `world/story.js` (every number recomputed by `story.test.js` with its own oracle), `deck.js` and
  `deck.test.js` (three stops), `world/yard.test.js`, the pack on `schoolbag-day`.
- **The voice**: 204 lines, **10 561 characters sent** to Google Cloud TTS (voice Puck), 4.6 MB. The local ear
  doubted 13 clips; I listened to them again with the finer ear: all are homophones or notation (« kilos » written
  « kg », « l’affiche » heard « la fiche », « barres » heard « bars »). None was made again.
- **Published locally**: `available | published`, after the backup
  `backups/smart-academy-db-2026-12-11-before-histogramme-2d.sql`.

**What was deleted**

- The lesson's old road: `world/places.js`, `world/places.test.js`, the walk part
  `e2e/lessons/histogramme.tunable.mjs`.
- The scene kind `bands` of `tunable-world` (six files, its line in `tunable/kinds.js`): no other lesson mounted it.
- The tests of `places.test.js` about things that still exist (the yard's written answers, the brevet challenge, the
  training questions of `waves.js`) were moved whole into `world/yard.test.js`, not dropped.

**Small changes in the shared kit (kit2d)**

- A brevet page can show a **table** in its statement (`copy.js › copyTable`, tested).
- A check-up topic with no lesson to revise is a plain name, not a dead link.
- **A bug fixed for every world:** the brevet page was centred by a translation, and the grip that moves the page
  writes that same translation. At the first drag the page jumped by half its size. It is now centred by its
  margins. My walk drags the page in each place and checks it follows the hand. The judo walk stays green after it.
- A page with a table is centred under Zéro's card in a place, because with a table it is tall.

**Checks**

| Check                                                                                        | Result                                                                      |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `schoolbag-day.mjs`, whole, voice on, 1366×768                                               | 988 ok, 0 FAIL, 597 s; no sentence cut, no stale clip                       |
| `schoolbag-day.mjs`, whole, voice off                                                        | 972 ok, 0 FAIL (before the last two page fixes)                             |
| `judo-tournament.mjs`, whole, voice off (after the kit change)                               | 772 ok, 0 FAIL                                                              |
| unit tests of what I touched (lesson, world, kit2d, tunable, revision, sound sources, packs) | 619 passed                                                                  |
| tree-scanning tests (`src/lessons/common/*.test.js`, `src/test`)                             | 134 passed, 1 failed (not mine: `features/madar/components/Results.jsx:75`) |
| script tests `practice-answer-oracle`, `lesson-build`, `world2d-new`                         | 25 passed                                                                   |
| `check:lessons`                                                                              | green, entry 211.4 KB gzip (budget 212)                                     |
| `check:unused`, `check:unreached`, `check:format`                                            | green                                                                       |
| ESLint on my files                                                                           | clean                                                                       |

I looked at the screenshots of every place myself, at 1366×768.

**Decisions I took alone**

1. The last problem has **two questions**, not three (« calcule la fréquence… », « quel collège reçoit les
   casiers ? Justifie »). With its table and three questions the page reached Zéro's card. The answer still has three
   lines: count, divide, conclude.
2. « Mon labo » has no atelier of its own for this lesson. It opens the tools of the lessons before, as it did.
3. Two exercises of the bank spoke of schoolbags' masses, like the new story. I changed their context to sports
   bags (`l1-008`, `l4-010`); the numbers are the same. Say if you prefer another context.
4. « Au plus » is said once by Zéro but never asked: the lesson asks « au moins », « moins de » and « entre ».
5. The world records no sound of its own: it plays the shared effects and the one music.
6. The training space still uses the old fair's series (throws, sack race) in `world/yard.js`. They are exact and
   tested; I did not rewrite them into the new story.
7. `docs/reports/DESIGN_2D_HISTOGRAMME.md` is not in my commit: I built from it but did not change it, and it is
   not tracked.
8. `CLAUDE.md`, `GAME_WORLD.md` and `FRANCE_REBUILD_PLAN.md` were not updated, as the brief says.

**Not checked, or unsure**

- Nobody has played it but the walk. The gestures are walked with the real mouse; their feel is yours to judge.
- **Found in the judo world, not fixed:** on « Le tatami », when Zéro's verdict takes four lines (voice keys shown),
  the brevet page lies about 9 px over the card's bottom edge. It was so before tonight. Moving every world's page
  lower would change a layout you chose (« bigger and centered »), so I left it.
- The 13 clips the ear doubted keep the mark `WRONG` in the manifest, like the doubted clips of the other worlds.
- Not run: the whole web suite, the full ESLint, the other worlds' walks except judo.
- The charger: the level fell from 100 % to 63 % in about an hour of walks while the status said « Charging ».

**Battery:** 63 %, charging.

## Task C.1 — Ligne Express on the kit's runner (`60849ae2`)

**What moved**

- **Deleted:** Ligne Express's private engine, `ligneExpress/engine.js` (1 870 lines), and `ligneExpress/map.js`
  (31 lines).
- **Now:** the world mounts the kit's `mountWorld2d`, like every other 2D world. The frame, sound, voice, windows,
  map, pause, lab host, road, rides, test runs, save and loop are the kit's.
- **Kept as its own:** `ligneExpress/evening.js` (1 068 lines): the title card and the bike's look, the depot's
  radio, its check-up, the order slips, the last round in three parts, the end card, the badges, the outings. Its
  five places and its stylesheet are untouched. No sentence changed, no voice clip regenerated.
- **The kit's runner** (`kit2d/world2d.js`, 1 190 → 1 317 lines) gains optional spec keys, absent for every other
  world and named in its head comment: `save`, a function `recorded`, `route`, `hourOf`, `map`, `words`,
  `landmarkOf`, `moodCheers`, `holdBrakes`, `own(K)`.

An Opus agent coded it. A network cut ended the agent before its report (the machine slept from about 03:53 to
08:15), so I read its whole diff and re-ran everything myself.

**Checks**

| Check                                                              | Result                                   |
| ------------------------------------------------------------------ | ---------------------------------------- |
| `ligne-express.mjs`, whole, voice on, 1366×768 (my run)            | 1 315 ok, 0 FAIL, 790 s                  |
| `judo-tournament.mjs`, whole, voice off (another world, same kit)  | 772 ok, 0 FAIL                           |
| unit tests of kit2d, Ligne Express, `fonction-lineaire`, the sound | 191 passed                               |
| ESLint and Prettier on the changed files                           | clean                                    |
| `check:unreached`                                                  | green                                    |
| `check:unused`                                                     | green for my files (three exports fixed) |

I looked at the screenshots of the title card, a place, the map, a brevet page, a delivery, the last round and the
end card.

**What you should know**

- **The walk was already red before the refactor.** It had not run since the sound system and the unbreakable
  counters (2026-12-09 / 10). Four checks read what those changed: the no-break spaces around « / », the list of
  recordings decoded, and 🗣 kept with the student's sound switches. They are brought up to date; none is loosened.
- **Seen, not changed:** in the last round's written problem, Zéro's card (four lines with the voice keys) covers
  the left end of the page's tag « Comme au brevet ». The old engine placed it the same way.
- **Walks and the other session:** a save in the shared tree reloads the shared dev server's pages and kills a walk.
  I now run walks on my own server (port 5191, no reload), restarted after each edit.

**Battery:** 86 %, « Charging » (it fell from 100 % in 45 minutes of walks, as last night).

## Takeover — the old-lesson deletion, « Les rails de Zéro » and the welcome card (`76f16373`, `0b352515`)

The session that deleted the old lessons and rebuilt the runner stopped. You gave me its files. All of it is now on
`dev`, and CI is green there (Frontend and Backend, run 48744658513) for the first time since `histogramme`.

**What I saw on screen, at 1366×768**

A script steers the game (it sets the lane and clears the obstacles): this is not a hand playing.

| What you asked to see                            | What the screen showed                                                                  |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| The barrier on a statement's third rail          | « VRAI OU FAUX ? 5,3 × 10 = 53 »: doors « Vrai », « Faux », a barrier on the third rail |
| Gaston one step closer after a missed gate       | yes, after an ignored gate and after a wrong door                                       |
| Back only after a right gate                     | yes, one step back                                                                      |
| Caught at three steps                            | yes: « Attrapé ! Gaston t'a rattrapé », « Continuer (Gratuit) », « Terminer la partie » |
| No verdict or word for an ignored gate           | none on screen; the next sign carries no old verdict                                    |
| The end screen                                   | « Tes portes 6 / 10 », then the doors missed, each with its reason                      |
| The longer coach text                            | shown whole at the start                                                                |
| Gaston's head                                    | it did read as an empty face: I gave him hair under the cap                             |
| The welcome card on a fresh `/espace`            | « Bonjour ! ▶ Entrer », alone, focus on the button                                     |
| It closes on the first gesture, the sound starts | on « Entrer », on a click elsewhere, on a key: music, then Zéro's welcome               |
| Not shown when music and voice are both off      | not shown; shown with the voice alone                                                   |

**What failed, and what I changed**

- **The page tour hid the card.** On a new student's first visit, « Visite de la page · 1 sur 4 » opened over the card.
  The card now stays away while a tour is open: the tour's own buttons are his first gesture and start the sound. A test
  covers it (`HubWelcome.test.jsx`).
- **`check:unused`** named `needsWelcome` and `LONG_SIGNS`: both made private. The baseline shrank by two lines.
- **The look script, not the app:** the lobby stayed « fermé » because the script's fake server answered in the wrong
  shape; and a script that evaluates code in the page counts as a gesture, so the card had to be watched through the
  page's own log.

**The local database.** The 63 old lessons are archived, never deleted: 35 published, 200 draft, 138 archived, 373
rows as before. Backup: `backups/smart-academy-db_2026-12-11_before-archiving-63-legacy.sql`. The import before it
changed only the `order` of 202 lessons. `registry-health --gate`, `check:activation-drift` and `check:lessons` are green.

**Checks before the push**

| Check                                             | Result                   |
| ------------------------------------------------- | ------------------------ |
| Web suite, `--maxWorkers=2`                       | 9 796 passed (693 files) |
| `unbreakableCounters.test.js` with games and hub  | 275 passed               |
| Scripts tests                                     | 191 passed               |
| Lint, build                                       | clean                    |
| Entry budget                                      | 206.3 KB of 212          |
| `check:unused`, `check:unreached`, `check:format` | green                    |
| CI on `dev`                                       | green                    |

Also done: the worktree `.wt-legacy` is removed (its 481 links unlinked first; the main tree's packages are intact).

**What I did not check**

- No hand played the game: obstacles, jumps, the feel of the speed, touch.
- No sound was heard: Gaston's bell for an ignored gate, the music and Zéro's welcome are known from the page's state,
  not from a speaker.
- How long the coach text stays in real time.
- The core tests (1 022) and the API tests were not re-run by me; CI ran both.

**What you should know**

- **« Vrai » and « Faux » are written on the doors of a statement.** They are an answer choice, not a verdict, so the
  rule « never faux in feedback » holds; say so if you want other words.
- **« Plus longue série 0 »** on my end screen: it counts tricks in a row, and my script cleared the obstacles.
- **The 6e diagnostic's server code still names old lessons** (`SixiemeDiagnosticProvider.php`: seven codes;
  `ProfileBuilder.php`: one). That feature is switched off.
- **The welcome card is described only in its file's head comment**: the documentation cleanup being dropped, I added
  no document for it.
- **One row of the plan is now out of date and not mine:** « La rue du chapitre » (2026-12-10) still says « NOT
  committed »; its files are tracked.
- **The graph was not extended to the chapter folder.** The graph's root is `gameworld`; updating it from another
  folder would have replaced it. I read the chapter with grep.
- **Production (`main`) is not touched.** Its old lessons' rows need the same archive when you decide to deploy.
- **Task C.2 is still owed** (the four oldest kit2d worlds onto `placeKit`); your last message sent me to the lesson
  queue first.

**Battery:** 92 %, « Charging ».

## Two fixes of the morning — Zéro's card cut on the right, and brackets read aloud

**Asked by the founder** on `double-distributivite`, with two pictures: the card « Oui : le gâteau fait … » ran out of
its box on the right; and a formula with brackets must be read « a plus b, le tout multiplié par c plus d, est égal à
a multiplié par c plus d, plus b multiplié par c plus d. »

**The card.** KaTeX never wraps a formula, and the card's text column is about 218 px: a chain of equalities pushed
the sentence and the voice keys out of the card. Every fixed sentence of the thirteen kit2d lessons was measured in a
real card: ten were too wide, all in the chapter « Développer et factoriser ». Each chain is now cut into one formula
per « = », so it wraps; three of them still took five or six lines and were shortened to four.

**The voice.** A new shared reader, `kit2d/spokenMath.js` (`bracketsSpoken`, `lettersSpoken`), with its tests. The four
lessons of the chapter use it: « A, le tout multiplié par B », « k multiplié par B », « A, le tout au carré », « moins
la parenthèse B »; « = » is « est égal à », and a second « = » of one calculation takes a pause. The old « parenthèse
… fin de parenthèse » is gone. One fault found by the local ear on the way: « x = 0 : 2 × 3 » was heard « 0 sur 2 »;
a colon between two numbers is now a pause.

**A guard for every walk.** `e2e/lib/walk.mjs` now fails a screen where a formula is wider than Zéro's card, and the
walk of « Le cadre extensible » photographs the very step of the founder's picture.

**Checked**

- The four lessons' tests and the reader's: 372 passed.
- The walk `cake-frame.mjs` at 1366×768: 713 checks, 0 FAIL, before the guard was added; run again with it from the
  cake step (609 checks, 0 FAIL), where the card of the picture is seen on four lines inside its box.
- After the commit, the three other walks with the new guard: `judo-tournament` 776 checks, `talent-show` 938,
  `bd-festival` 689, 0 FAIL each. CI green on `df5cd98a`.
- 348 fixed sentences of the four lessons measured in a real card: none wider than its column.
- Voice: 80 clips made again with `--missing` (about 8 300 characters), after a first run that re-made 46 clips of
  `double-distributivite` (5 007 characters), 38 of them for nothing — a plain run re-makes every clip the local ear
  refuses. Cloud TTS, free tier.

**Not checked**

- No ear heard the clips: the local checker writes « x » where the voice says « ixe », so it marks most formula clips
  « WRONG »; I compared its transcript with the text by script, and read the doubtful ones.
- Thirty cards of the chapter are taller than four lines; they were so before, and are not cut. Not swept.
- The readers of the other chapters (function notation « f(x) », equations) keep their own rules.

## Task D, lesson 1 — `decomposer-en-facteurs-premiers` plays in its own flat world, « La récolte du rucher » (`honey-harvest`)

**Built by** one Opus agent from `docs/reports/DESIGN_2D_DECOMPOSER_EN_FACTEURS_PREMIERS.md`; reviewed, walked and
checked by the main session.

**The story.** The collège's beehive club packs its harvest for the honey fair. Four places for the four keys: the
workshop (separators of 2, 3, 5, 7, 11, 13 share a lot of pots), the labeller (the same labels piled into powers), the
stall (rows of pots, and where to stop trying), the office (a spreadsheet of remainders, then the same work as a
program). The opening question — which apiary can set a full square of pots, 3 150 or 3 136 — is proved at the end:
3 136 = 56 × 56.

**The bridge for the 3D family.** This lesson's content was written by hand for the 3D world. Its `world/index.js`
now gives the flat shell what it reads (`story`, `keys`, `rules`, `keysFromModules`, the ladder, the trainer, the
sittings, the evidence); the forges and inquiries of the 3D road are deleted with their tests. The chapter's three
other lessons still open `divisor-isles`, and follow this way when their turn comes.

**Changed outside the lesson:** one line each in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`; the glue of
`scripts/lib/lessonGlue.mjs`; `kit2d/world2d.js` — a story may give `hook.proved`, a short line printed under « Tu
l'as prouvé »; `divisorIsles/ruleForge.js` — `pickWith` is private, its only reader being deleted;
`lessons/lessonPack.test.js` — a flat-world lesson with no yard must carry `story` and `trainer` instead.

**Checked**

- My own walk `honey-harvest.mjs` at 1366×768: 939 checks, 0 FAIL (the agent's: the same). I looked at the four
  places' screens.
- The whole web suite: 695 files, 9 779 tests passed. Scripts: 191. Lint, `check:lessons` (entry 206.4 KB of 212),
  `check:unused`, `check:unreached`, `check:format`: green.
- Local publish: backup `backups/smart-academy-db_2026-12-11_before-honey-harvest.sql`; the curriculum import had
  nothing to change; the content registry updated this lesson's five modules; health gate and activation drift green.
- Voice: 192 lines, 10 522 characters in all, plus 868 for a second pass (the agent's numbers, not re-counted by me).

**Fixed at review**

- The title bar named the story twice; it now shows the lesson's title, then the story's name.
- One test was red (`lessonPack.test.js` asked for a `yard`): see above.

**Not checked, and weak points**

- No hand played it and no ear heard it. Five clips are « heard wrong » by the local checker, all homophones.
- After a wrong prediction in the office, the sheet is played and its row of remainder 0 lights up before a new lot
  is dealt: the design asks for the prediction to be run, but the right row is then visible.
- The 14 × 14 square of pots overlaps the bench's drawing; the loose pots of the stall stand in neat rows.
- The old walk `e2e/lessons/decomposer-en-facteurs-premiers.walk.mjs` still describes the 3D road; not run, not
  deleted. `CLAUDE.md` and `GAME_WORLD.md` still say this lesson plays in `divisor-isles` (the brief says not to
  extend them).

## Two fixes of the afternoon in « La récolte du rucher »

His two remarks on the workshop, with screenshots.

- **A lot always says its count** (`b5da1326`): « 11 pots », « 1 pot » above the pots, and each part of a sharing its
  own; only big lots (a carton) did before.
- **The pots stay in sight after a sharing.** One that fails (60 by 7, his screenshot) flashed for 1.7 s and vanished:
  it now stays on the table with its leftover counted (« Reste : 4 ») until his next separator, when the pots come back
  together first. One that works kept one part and the others vanished: they now slide into a reserve on the right,
  « Mises de côté » (« 4 parts de 12 pots »…), which empties when a new lot starts.
- **Found while looking**: Sacha's lot of 60 still showed the labels of the lot of 495 before it. It starts clean.

Checked: the world's unit tests, lint, format; `honey-harvest.mjs` from the workshop to the end at 1366×768, without
the voice checks: 817 checks, 0 FAIL, three of them new, for these points; the workshop's screens looked at. Zéro's
sentences did not change, so no clip was re-made. Open: the board's test of this lesson is red while the story of
`fraction-irreductible`, in progress, uses 168 (my design page's number); that story is changing it.

## A second look at the chapter's lessons, and the shared kit

A walk says that a lesson can be played; it does not say that a hint is true. Four readers (maths, game logic, the
founder's rules, wiring), each finding then challenged by another reader, found 38 faults in « L'atelier des nichoirs »
before its commit and 33 in « La récolte du rucher », already on `dev`. Both lists are being corrected.

- **Shared kit** (`8dd75ff3`): what a scene plans dies when he leaves it by the map; the old place could speak in the
  next one. Checked on two whole walks: `schoolbag-day` 988 checks, 0 FAIL (before the last small edit, the end of a test
  run); `ligne-express` 1 315 checks, 0 FAIL (final code).
- **Class board** (`8dd75ff3`): « Décomposer en facteurs premiers » had lost its plank bridges when it changed world; a
  test guards them. The board was not opened in a browser.
- **The machine** (`a3838928`, `9e5751e4`): his new rule, several heavy jobs at once when the machine allows it.
  Measured: three at once empty the battery by about 1 % a minute with the charger in; it went from 59 % to 21 %, and the
  heavy jobs were stopped until 30 %.

## Task D, lesson 2 — `trouver-le-pgcd` plays in its own flat world, « L'atelier des nichoirs » (`nest-boxes`)

A technology class makes nest boxes: a saw whose stop he sets (common divisors), identical bags of screws and hooks
(sharing), two cartons whose prime cards are paired (the PGCD by prime factors), a panel cut in the largest squares
(Euclid). The old islands road of this lesson is deleted with its forges and their tests.

**Checked**

- The agent's walk `nest-boxes.mjs` at 1366×768, voice on: 1 138 checks, 0 FAIL. I read its log and looked at 27 of its
  screens; I did not run the walk a second time, to spare the battery, and no file it plays changed after it.
- All checks on a separate copy holding `dev` and this lesson only: web suite 9 768 passed, **1 red**; scripts 190
  passed, 1 skipped; lint, `check:lessons`, `check:unused`, `check:unreached`, `check:format` green.
- The red test: the story's pair 34 ; 85 stands in the OLD story of `fraction-irreductible`, which its new story
  replaces. The test was not touched; so this commit is pushed together with that lesson's.
- 38 findings of the review corrected. Four lines of the bank hold two numbers of the story without
  pairing them; the test names them as exceptions (read by hand).
- Four questions of the lesson's class test changed, because they asked numbers of the story (e1, e2, e8, p8).
- Local publish: backup `backups/smart-academy-db_2026-12-11_before-nest-boxes.sql`; five modules updated; health gate
  and activation drift green.
- Voice: 202 lines, 10 832 characters, plus 2 144 for the corrections (the agent's numbers).

**Not checked**: nobody has played it by hand or heard its clips; the class board was not opened in a browser.

## The night of 2026-12-12 — seven lessons in their own flat worlds, pushed to `dev` (`4d7823ff..c032d4c5`)

One Opus agent per lesson, each from its design page `docs/reports/DESIGN_2D_<CODE>.md`; the main session re-ran
each lesson's tests, lint and format and checked its numbers, then committed it with only its own registration lines.
Each final walk below ran on the shared copy, at 1366×768, with voice and `E2E_RESUME=1`.

| Lesson | World | Final walk | Voice |
|---|---|---|---|
| `multiples-et-diviseurs-communs` | `automata-museum` « Le musée des automates » | 1269 ok, 0 FAIL | 12 897 characters |
| `equation-produit-nul` | `water-jets` « La place aux jets d'eau » | 1027 ok, 0 FAIL | 192 clips |
| `calculer-avec-des-fractions` | `island-day` « Une journée sur l'île » | 932 ok, 0 FAIL | ≈ 32 400 characters sent |
| `mettre-un-probleme-en-equation` | `reuse-workshop` « La recyclerie du quartier » | 857 ok, 0 FAIL | 211 clips, ≈ 24 400 characters sent |
| `equation-x-carre-egal-a` | `skate-park` « L'ouverture du skatepark » | 976 ok, 0 FAIL | 207 clips, ≈ 14 000 characters sent |
| `thales-configuration-papillon` | `orienteering-race` « La course d'orientation » | 979 ok, 0 FAIL; after the renumbering, from the oak: 518 ok, 0 FAIL | 199 clips, ≈ 31 700 characters sent |
| `triangles-semblables` | `giant-game` « Le jeu géant » | full: 1119 ok, 1 FAIL (a card over four lines, since shortened); partial walks after: 0 FAIL | 215 clips |

The old roads of these lessons are no longer reachable (one world per lesson). `nile-pyramids` and `divisor-isles`
now have no lesson; their exports that lost their last user are named in `scripts/check-unused.mjs` KEPT until those
worlds are deleted (the founder's word awaited).

**Checks on a clean checkout of `d91d1ce2`** (`c032d4c5` adds only voice clips):
- check:unused, check:unreached, check:format, lint, check:lessons (entry 206,9 KB gzip ≤ 212): all green.
- The tests of the two Thalès lessons, the launch kit, revision, every world and sound: 2 533 passed.
- One commit earlier (`0add5c0a`): the whole web suite passed (9 832 tests), and so did the core suite (1 022 tests).

**Found by the clean check and fixed**:
- The papillon story wrote the pair 48 ; 56, which is also in the 4e warm-up « La quatrième proportionnelle ».
- The guard of the papillon lesson's warm-ups still read the deleted forges' numbers. It now reads the park's maps.
  The two warm-up pools (`launchkit/families.js › TRI_AVOID`) leave out the story's pairs.
- 21 test-only exports in triangles-semblables were deleted with the tests that tested only them.

**Machine**: the gate (`scripts/wait-heavy.sh`) now counts each running walk once, and as at least 4 cores. Voice runs
take one slot at a time (`scripts/voice-slot.sh`). The shared walk copy's `push.sh` leaves out any world line whose
folder is not in the copy.

**Not done**:
- These lessons are not published in the local base (backup + publish owed).
- Nobody has played them or listened to their clips; the ear flagged clips in each, most of them transcription slips.
- Weak points named by the agents: the papillon oak's pairing view is cluttered; triangles' « coin écorné » is squeezed.

**After the push**: `conversions-grandeurs-composees` on `water-service` « Le service des eaux » was committed
(`27df62d0`; final walk 886 ok, 0 FAIL), not pushed yet. Ten more lessons are being built: the 3 of trigonometry,
`volume-boule-et-assemblages`, `grandeurs-composees`, the 2 of powers, the 3 of probability.

## The day of 2026-12-12 — ten more lessons on dev (`c032d4c5..e5791518`)

Each lesson opens in its own flat world on kit2d. Each final walk has voice and the resume tape (`E2E_RESUME=1`).

| Lesson | World | Final walk | Unit tests (re-run by the main session) |
|---|---|---|---|
| `conversions-grandeurs-composees` | `water-service` « Le service des eaux » | 886 ok, 0 FAIL | 72 |
| `grandeurs-composees` | `fire-cadets` | 943 ok, 0 FAIL | 70 |
| `volume-boule-et-assemblages` | `chocolate-workshop` « La chocolaterie » | 1 140 ok, 0 FAIL | 73 |
| `resoudre-un-triangle-rectangle` | `preau-site` « Le chantier du préau » | 865 ok, 0 FAIL | 78 |
| `cosinus-sinus-tangente` | `agility-club` « Le club d’agility » | 1 197 ok, 0 FAIL | 97 |
| `calculer-un-angle` | `sailing-base` « La base nautique » | 770 ok, 0 FAIL | 42 |
| `probabilite-une-epreuve` | `games-saturday` « Le samedi des jeux » | 1 044 ok, 0 FAIL | 54 |
| `frequence-et-probabilite` | `school-fablab` « Le fablab du collège » | 1 013 ok, 0 FAIL | 57 |
| `notation-scientifique-en-probleme` | `aquarium-backstage` « Les coulisses de l’aquarium » | 990 ok, 0 FAIL | 69 |
| `puissances-d-exposant-negatif` | `paper-mill` « Le moulin à papier » | 1 076 ok, 0 FAIL | 75 |

The range also holds the docs, the two-slot voice and the KEPT lines.
The three road kinds no lesson opens any more (`chance`, `slope`, `trials`) keep their exports in KEPT until their deletion
is decided. CLAUDE.md and GAME_WORLD.md say where each lesson now opens.

**Clean checkout of `e5791518`**: check:unused, check:unreached, check:format, lint, check:lessons (entry 207,4 KB gzip ≤ 212)
green; the web tests of every changed folder plus revision, sound, worldKinds and registry: 2 620 of 2 621 passed. The one
failure, `registry.test.js`, reads the catalogue through `node_modules` — the working tree's, where agents had marked the eight
lessons they are building as available; the catalogue of `e5791518` itself publishes exactly the 35 indexed lessons.

**Not done**: none of them played or listened to by a person; the ear flagged clips in each (most transcription slips; to hear:
`paper-mill` win-quotient-exam, pl-predict, fo-opened; `school-fablab` why-17; « copépode » in `aquarium-backstage`); not
published in the local base.

## The evening of 2026-12-12 — eight new lessons and one rebuild on dev (`e5791518..677e87da`)

Each lesson opens in its own flat world on kit2d. Each final walk has voice and the resume tape (`E2E_RESUME=1`).
The new lessons went from « Bientôt » to `available`, each with its practice levels 1–5 and an independent oracle.

| Lesson | World | Final walk |
|---|---|---|
| `representations-des-solides` (new) | `park-model` « La maquette du parc » | 916 ok, 0 FAIL |
| `homothetie` (new) | `shadow-light` « Ombres et lumière » | 939 ok, 0 FAIL |
| `sections-planes` (new) | `dip-dye` « Le totem au trempé » | 1 111 ok, 0 FAIL |
| `se-reperer-sur-une-sphere` (new) | `pen-pal-globe` « Le globe des correspondants » | 978 ok, 0 FAIL |
| `reciproque-de-thales` (new) | `soapbox-race` « La course de caisses à savon » | 874 ok, 0 FAIL |
| `programmer-des-blocs-personnalises` (new) | `marking-robot` « Le robot traceur » | 968 ok, 0 FAIL |
| `rotation` (new) | `fun-fair` « La fête foraine » | 1 043 ok, 0 FAIL |
| `frises-pavages-rosaces` (new) | `tile-workshop` « Les carreaux de ciment » | 997 ok, 0 FAIL |
| `probabilite-deux-epreuves` (rebuilt) | `school-chime` « La nouvelle sonnerie » | 943 ok, 0 FAIL |

Each new lesson was committed from a clean checkout of HEAD with only its own files, and checked there (check:lessons,
check:unused, check:unreached, check:format, eslint, prettier, the web tests of the lesson, world, registry, revision,
sound and lab, the core curriculum tests, the scripts tests).
- `programmer-des-blocs-personnalises` brings kit2d's block-programming gestures (`kit2d/gestures/code/`) and the part of
  the gesture library's base they stand on (`core` env, quant, session, sound, targets, timing; `geom` region, vec).
  The rest of the library stays uncommitted. Two library tests that scan the whole library (`s1-vec`, `s3-timing`) wait
  with it.
- `probabilite-deux-epreuves` was the last lesson on the tunable road: its entry (`tunable/index.js`, `lesson.js`) and the
  kind `pairs` are kept in check-unused / check-unreached until their deletion is decided. That commit (`9e9bbd37`) also
  put `scripts/check-unreached.mjs` through prettier (formatting only).
- CLAUDE.md counts 43 built 3e lessons of 47.

**Clean checkout of `677e87da`**: check:unused, check:unreached, check:format, lint, check:lessons (43 lessons, entry 208,2 KB
gzip ≤ 212) green; the web tests of every changed folder plus revision, sound, worldKinds and registry: 2 998 of 2 998.

**Not done**: none of them played or listened to by a person; the ear flagged clips in each, most of them transcription
slips (to hear: `dip-dye` why-26, why-30, why-64, hello; `school-chime` rush-q4 says « est égal à » where « égale » is
right). Not published in the local base. No lab atelier for these lessons. Weak points named by the agents: in
`soapbox-race` the gauge's ticks overlap two labels and the « CONTRÔLÉ » stamp is half hidden; in `fun-fair` a rod
crosses ray 1's labels at the arch.
The four lessons not yet built: `effet-d-une-homothetie`, `demontrer-en-geometrie`, `boucles-et-conditions`,
`scripts-en-parallele`.

**Deployed to production on 2026-12-12 at 21:36 (`main` `cc998e74..bd07bbdd`, the founder's « deploy »).** Before it,
the FULL suites on a clean checkout found what the per-lesson checks had missed: number pairs the new lessons wrote
together with older lessons (fixed in `c6226ae2`: reciproque-de-thales renumbered, 11 clips regenerated, walk 874 ok,
0 FAIL; bank cases of five lessons), agility-club's breakable « / », and `rotation` read as the lesson's id in the maths
lab (`bd07bbdd`, a narrow exemption chosen by the founder). Full suites then: core 1 022, web 10 707 passed. The
« Deploy to production » run succeeded; the CI run failed only on `triangles-semblables/board/board.test.js` timing out
(32,5 s > 30 s on GitHub's runner; it passes locally): that test reads every bank and story and grows with each lesson.

**The collision tests made fast (`a1cfaffa`, 2026-12-12 late).** `collisions()` of the authoring kit's `test/bank.js`
now keeps `bankPairs`, each sheet's written text and each stories list's answer per pair / per number (WeakMaps), so
a story is read once whatever the bank. Same results (13 475 old/new comparisons deep-equal, planted cases included), no
assertion, timeout or number touched. `triangles-semblables/board/board.test.js` 18,97 s → 2,40 s locally; the 58 files
that call `collisions` 827 passed + 1 skip before and after; full suites on a clean checkout core 1 022, web 10 707 + 1
skip; lint, format, unused green.
