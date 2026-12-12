# GAME_WORLD — the lesson played as a 3D game world

> **Status (2026-11-22).** Covers the v2 lesson's student side: the kit (`apps/web/src/lessons/common/gameworld/kit/`),
> the three worlds (`divisorIsles`, `missionIsle`, `rootCourts`), the missions engine, the rule forge and its
> experiments, the practice ladder, the trainer, the exam sitting, the knowledge page, the gate run. Imported from the
> Algerian platform (DZ dev `7f4cef1c`) on 2026-11-22. True here: the engine's code and the mechanics written below.
> Not true here: **no lesson exists** — every lesson named below (`qasim-adad-tabii`, `qawasim-adad-tabii`,
> `khawass-qawasim`, `jidhr-tarbii`, `natiqa-ghayr-natiqa`, the PGCD lessons, the 1AM/2AM division road, the
> integration lesson `wadiya-idmajiya-aadad`…) is an Algerian lesson, not in this repository (see the Algerian platform,
> or `git show 049380e`); their stories, banks and walks are gone, and the examples built on them are kept only where
> they carry a rule. Since 2026-11-22 every sentence of the kit and the worlds is French and laid left to right
> (`kit/text.js`, the worlds' `strings.js`, `FRENCH_LANGUAGE_CONTRACT.md`), guarded by `kit/leftToRight.render.test.jsx`
> and `divisorIsles/direction.test.js`; a sentence quoted below is the CURRENT French one when the code holds it, and an
> English paraphrase (« in English ») when it was the words of an Algerian lesson that is gone. **Games glossary: an
> in-game level is a palier** (« Palier 1 ») — as is a difficulty step of the practice space and of the exam ladder;
> « niveau » means a grade (6e…3e). (The game hub's runs still say « Manche n », `KT.map.level`.)
> **One screen size: 1366×768**; measures below that name 1024×768 or 1840×900 are the record of what was verified in
> Algeria.
>
> **Since 2026-12-08 a 2D lesson game is measured against §0 below** — the standard drawn from the prototype
> « Ligne Express ». Where a later section of this document says otherwise about a 2D lesson, §0 wins and that section
> describes what was built before it.

## 0. The standard of a 2D lesson game (owner, 2026-12-08)

**Where it comes from.** On 2026-12-08 the owner declared the 3e lesson `fonction-lineaire` on its own flat world
`ligne-express` « Ligne Express » (§ « Ligne Express » below; commits `0371eaba` and `87cd3964` on `rebuild/dz-core`)
the finished prototype of a 2D lesson game, and asked, in this order: the documentation first; then every 2D lesson
already built brought to its level; each lesson keeping its own creativity — « we must not copy paste ». He had
already refused a lesson whose « manipulations are the same, just the subject is different » (2026-12-05) and a world
reused across a chapter (the vault, 2026-12-02). **Sameness is the failure this standard exists to prevent.** What
travels from the prototype is part A (its principles) and part B (its shared machinery); part C never travels.

**What it covers.** Every lesson played in a FLAT world (`worldKinds.js › isFlatWorld`): today `ligne-express` and
`tunable-world` (29 lessons), and any flat world built later. NOT the 3D worlds (`divisor-isles`, `nile-pyramids`),
NOT the legacy lessons. (A unit's « Vers le brevet », a revision with no world, was excluded too; that lesson kind was
deleted by the founder on 2026-12-10.)

### A. The principles every 2D lesson game obeys

Each principle: the rule, why (the owner's words and date), and the check that proves it. « Eye » means a screenshot
looked at by a person; « walk » the lesson's browser walk at 1366×768; « design » the lesson's design page.

**A1 — The lesson is a journey.** Always forward: the student's main input moves him through the world and the maths
is met on the way and opens the road; he never walks back for a missed answer; the next stop is not visible until the
current part is done and comes after real distance; transitions fade or slide, nothing appears at once. Zéro LIVES in
the world and travels the way the story says — on a boat on water, on foot ashore or indoors, seated in a taxi —; a
change of place is lived (he lands, gets off, walks on). *Why:* « always walking … the door of the next step do not
appear until all the questions are answered » (2026-12-02); « the robot will ride a ship … arrive to the ground and
start walking » (2026-12-04); « when he uses a taxi he will not use the trottinette … please be logic » (2026-12-04).
*Check:* design — each place names how Zéro arrives and what he stands on; eye — one screenshot per ride and per
arrival. (The prototype rides left to right; `tunable-world` rides right to left — the owner never confirmed either
direction for all lessons: a lesson keeps its world's direction until he decides.)

**A2 — The place is the whole screen; the decor is pale.** The frame is 768 px tall and as wide as the window, never
under 1366 (⛶ full screen in the header); a place is never a box on a stage; inside a vehicle or a cabin Zéro keeps his
standing size. Decor is soft tints and thin lines; dark outlines and saturated colour are for Zéro, the handles, the
machines and the numbers. *Why:* « the whole screen must look like a road in the city » (2026-12-04); « the robot is
too small here » (2026-12-04); « the background is so colorful which makes the numbers and the robot hard to see …
fix it globally » (2026-12-02). *Check:* walk — the frame fills the width at 1366 and at a wide size; a unit test
refuses a sky or ground colour under 60 % lightness (model: `ligneExpress/tracks.test.js`); eye.

**A3 — A real situation first, proved at the end.** The lesson opens on ONE real problem from a 14-year-old's week
(phone, food, sport, transport, shops — not industry) that he answers by instinct, nothing judged (« l’accroche »); the
same problem comes back at the end as a brevet copy he can now prove, and his two answers are shown side by side.
*Why:* « use something the kid at that age sees more often in the real world » (2026-12-02); the structure plan he
validated (« execute the plan », 2026-12-07). *Check:* design — the opening question is solvable with the lesson's
own tools only; walk — `opening` and `closing` saved.

**A4bis — The number of stages fits the lesson, never the prototype's.** A STAGE is given only to an idea that needs its own situation and gesture; a small technique (rounding, a unit, a reading) is a short BEAT at the end of the stage where its number is born, and that stage may prove several modules (`module: [2, 3]`, `kit2d/world2d.js`). *Why:* « do not think that the number of stages must fit the number of stages in the prototype → it could be more or less » (owner, 2026-12-08, after « La découpe » of `racine-carree-en-probleme`, a whole stage for rounding whose story contradicted the maths). *Check:* design — each stage's line names the idea that needs it; a skill with no situation of its own is a beat.

**A4 — One unknown per place, one gesture on the place's own objects.** Each place asks ONE thing he does not know
(the output, the machine, the writing, the input, the meaning…) through ONE clear gesture on an object of THAT place —
never a lab widget laid on a backdrop, never a − / + bar under a picture. Two places that ask the same unknown with
the same gesture are one place. **The no-copy test**: if a stage could be moved into another lesson by changing only
its numbers and nouns, it fails — find the gesture only this situation allows. *Why:* « all the manipulations are the
same, just the subject is different » (2026-12-05); « when I said you are totally free, I mean you could change
everything » (2026-12-07). *Check:* design — the table place → unknown → gesture → object, for the lesson AND against
every other lesson of its chapter: no two rows share (unknown, gesture); eye.

**A5 — The first mission is one clear gesture.** Few things on screen; the situation is played under his eyes before
anything is asked; he acts directly on the thing (one gesture, one object moves); the first time, a hint shows the
gesture (a chip, a dotted path), once. *Why:* « La serre » was unclear as a first mission — too many cards, a two-step
control (2026-12-05). *Check:* eye — the first place's first screenshot has one handle and no card but Zéro's.

**A6 — Every piece related to the lesson answers the hand, and adds to the lesson.** Each object that carries the
lesson's quantity can be grabbed, dragged, poured, plugged, stretched — and the world shows the consequence in the
maths (the number changes, the line moves, the step is written). A decor piece (a door, a window, a bench) is a
picture: it answers nothing. The lesson's letters sit ON what he handles (« x = 7 min » on the counter, « f(7) » on the
ticket) before any formula is chosen; a quotient the lesson rests on is computed by him. *Why:* « every piece in the
manipulation must be interactive, that is an absolute rule » then « every piece related to the lesson … else it is not
a real interactive piece » (2026-12-05); the council on x and f(x) he followed (2026-12-08). *Check:* design — the list
of the place's objects, each with its gesture and what it changes; walk — each gesture driven once by the pointer.

**A7 — A place in five beats; a definition is lived, then stated.** VIVRE: free play, its goals said by PEOPLE of the
story, a met goal is a thank-you, an unmet one is asked again (never a failure). DIRE: he says what he found by
choosing between reasons dealt anew. PRÉVOIR: an estimate by eye first, then his number, the world runs it, then
« pourquoi ? ». VARIER: the reverse question (the input that gives a value); a TRAP — a situation that looks like the
idea and is not —; a teammate's mistake carrying ONE mistake family, that he names then corrects. ÉCRIRE: the brevet
copy (A15). Every definition, word and notation is LIVED in a place, then stated in the standard window after it
(« J’ai compris ▶ »: the idea, the formula, the method, the trap, « Au brevet », a live lab) and kept in « 📘 Fiche »; a
window never uses a word a LATER place introduces. *Why:* « not directly as standard lesson … when he passes the stage
… we show him a big window » (2026-12-03); the structure plan (2026-12-07). *Check:* design — the inventory of the
lesson's definitions, each with its place; a unit test that no window uses a later place's word (model:
`world/places.test.js` of the function lessons); walk — each beat played, the trap answered wrong once.

**A8 — A wrong answer never reveals the right one; the score only goes up.** After a wrong answer the world shows HIS
answer and it STAYS (the cabin on his floor, the pack at his percentage, his hole red with his value) and says what is
wrong with HIS choice — never the right one; for a prediction the machine runs, shows its own result, and a new
question is dealt. A wrong choice is refused with what is wrong with IT and stays visibly wrong. Mistakes have FAMILIES
(`families` of the lesson); the second of a family since the last repair opens a short repair gesture on his own
numbers. The score never goes down: no combo reset, a « Rebond » after a miss, a bump costs nothing, at least one star
for a finished lesson. Every choice list is dealt anew at display. Only a first try is evidence, and never one given
after he opened the fiche on that question (« aidée »). *Why:* « the elevator must go to that answer and remain there »
(2026-12-02); « the correct answer is always the second choice » (2026-12-02); the eight decisions (2026-12-07).
*Check:* walk — wrong once in every place, every copy and every test, asserting the right value is NOT on screen and
HIS value is; a render test that choices are shuffled; `learning.test.js`-style tests of families and stars.

**A9 — The layout must SHOW the idea.** Before drawing a scene ask what its geometry must show. An object beside a
graph lies along the axis of ITS quantity, on that axis's scale, so the link between a point of the object and its
point on the graph is horizontal or vertical. *Why:* « make the road vertically … so that the lines that connect the
points on the road and the points on the graph will be horizontal — why did you not think of this idea? » (2026-12-08).
*Check:* design — for each object beside a graph or a table: which quantity, which axis; a unit test that the object's
coordinate function IS the axis's (model: the GPS, `RY(m) = gr.py(m)`); eye.

**A10 — A graph answers each gesture and never gives away the answer asked.** The point of now wears a ring, its
coordinates and its two guides to the axes; each new point draws its STEP (« + 1 », « + ? g » — the number written only
once he has found it); the line is carried to the axis so where it meets it is seen; the point at 0 is named; a new
set-up keeps the series before it as a grey ghost; a change of scale is redrawn with a fade. *Why:* « enhance the graph
design and how it changes in each manipulation » (2026-12-08). *Check:* walk — after a gesture the ring, the step and the
guides exist and the asked number is absent until typed; eye.

**A11 — The questions live in the place's console.** The question, its field and its buttons sit in ONE case beside
the manipulation, in the world's LIGHT colours — a cream card (`#fffdf6`), a soft border and shadow, dark ink, a white
field with a blue focus ring and a visible caret, its hint at ≥ 4.5 : 1 — never a navy case (owner, 2026-12-08, on the
hauban's console: « use light color like the world not dark one »; his rule since 2026-11-28: no navy glass; kit2d's
`k2-dock` and Ligne Express's `lx-dock`, the toast, a calculator or a loupe of the scene alike); the action button
wears the colour of the handles he drags and stands by what he just set, labelled by state; Zéro's card never covers a
control; a panel of the scene moves by its grip. *Why:* « the questions … and the button need to be enhanced and feel
more integrated on the manipulation » (2026-12-08); « the validate button is not good: position and UI/UX »
(2026-12-02); Zéro's card hid a button (2026-12-06). *Check:* walk — `noCover` on every place (model:
`e2e/ligne-express.mjs`); eye.

**A12 — Numbers are typed; every symbol is KaTeX.** A number he sets is TYPED, and the screen says so (caret, « ⌨ tape
le nombre »); every − / + repeats while held (`lessons/common/holdRepeat.js`); count the presses of the longest answer
— more than a dozen means typing. Every letter, function and symbol is KaTeX (`$x$`, `$f(x)$`); a formula never breaks
across two lines. *Why:* « clicking the plus button 150 times — this kind of user experience is a dead one »
(2026-12-05); « use math LaTeX for all math symbols » (2026-12-01). *Check:* walk — `createWalk`'s raw-formula check;
the design's count of presses; eye.

**A13 — Zéro's voice is never cut; sounds match their material.** A step that follows a spoken sentence waits for its
END, never a timer; only a gesture of the student cuts it; a question is read with what it shows; the words light up as
said; ⏸ / ▶ / 🔁 on his card, 🗣 off in the header; the music drops under the voice. Sounds are recordings matching the
material they stand for (a pour, a plug, a bell), CC0 with their credits; the music plays from start to end, lower in
the places, lower still under a window; off FADES it. Since 2026-12-10 every sound goes through ONE service with three switches of his account (`docs/architecture/SOUND.md`, the authority): the music of every lesson is « Quiet Study Groove », a world plays the shared `fx/` recordings unless it has its own, and its 🔊 / 🎵 / 🗣 keys set the account's switches. *Why:* « it starts talking then it gets interrupted … these kinds
of problems are so bad » (2026-12-07); « integrate real sound effects and a real music » (2026-12-07). *Check:* walk —
no cut recorded (`voice().cuts` empty), a line heard whole before the step after it; the voice script's ear check; the
characters sent and their cost reported for each generation. **Every sentence shown is spoken** (founder, 2026-12-10:
the check-up's reasons were shown and silent — declared on 2026-12-09, never generated): every FIXED sentence on Zéro's
card is a line, and every line has its clip made for its text — `apps/web/src/sound/lessonVoice.test.js` fails
otherwise; `generate-voice.mjs --missing` makes exactly what it lists; the walk prints the cards shown with no line
(`voice().misses`: only sentences built on his own numbers may stay text).

**A14 — The prerequisite check, the last round and the rides are PLAY.** The lesson opens with a check of what it
stands on, as a ride — easy questions first, its report linking each weak skill to the lesson that teaches it, never
evidence —, and ends with a last round in three parts (questions on the road, a sort, the opening problem written). In
both: no clock, no speed control, the road never stops, the answers travel with him and he catches one; a wrong one
drops away and he chooses again; fun obstacles between questions grade nothing. Between two study places there is
always a ride, and **the ride is pure play** (owner, 2026-12-08: « remove the questions from the fun game between the
stages from the kit and all lessons »): no question, no calculation on the road — jumps, lanes, bolts, the turbo, the
arrival sign counting his haul. *Why:* « make it as a game where the robot moves » (2026-12-03); « test KNOWLEDGE, not the speed of the
answer … like a platform game » (2026-12-06); « the correct answers must move too with him » (2026-12-07 — it replaces
his 2026-12-02 « the questions must have a fixed position »); « at least after a while of studying … a fun game »
(2026-12-03); « remove the questions from the fun game between the stages » (2026-12-08 — it replaces the rides'
« ≤ 2 bare calculations » of 2026-12-07). *Check:* walk — no speed control and no clock in a test, Space jumps, a
question waits for his answer, a wrong answer is not followed by the right one, no field on a ride; design — no two
study places in a row without a ride; `storyErrors` refuses a story's `rideCalcs`.

**A15 — The brevet copy opens by itself.** After each place, once the sentence before it is said: the situation as an
exam question, centred over the dimmed scene, and his answer with holes (a number typed, a word picked); a wrong hole
turns red and keeps HIS value; the copy's conclusion is never asked a second time. *Why:* « display it automatically
without the need to click the button … bigger and centred » (2026-12-08); « but I already answered? » (2026-12-08).
*Check:* walk — no « Rédiger » button, the copy shows after the voice, a wrong hole keeps his value.

**A16 — The header, and what comes after.** The brand mark and the lesson's title; « 🗺️ Le plan » — a teacher (or an
admin) opens EVERY stage from the start, none marked done, without passing through them, in every lesson however he
entered the world; a student the stages he reached (all of them once finished), the save unchanged. ONE flag says who:
`lessons/lessonEntry.js › teacherInWorld` (a viewer with `learningViewer.freeNavigation` who asks for the world —
`?apercu=eleve` or `?monde=…`), decided in `LessonIndex` and passed to every world as `preview`, which also keeps his
play out of the student's progress and evidence; a world never guesses the role; « 📘 Fiche » at any moment (the
game pauses); « 🧪 Labo » at any stage — the lesson's atelier laid OVER the lesson, which waits frozen and silent, its
way out « ← Retour à la leçon » returning exactly where he was, its table as he left it while the lesson is open; also
from a window —; ⛶, 🔊, 🎵, 🗣, ✕ (a pause: « Reprendre », « Recommencer l’étape », « Tests sans obstacles », « Quitter la
leçon »). He leaves the lesson and comes back EXACTLY where he was, inside the stage (owner, 2026-12-11): a place draws
and plans only through `ctx` (`rand`, `later`, `afterVoice`, `now`), never its own clock (`kit2d/resume.js`; a world's
walk with `E2E_RESUME=1` compares the two, node by node). Each test keeps its own question reached and first tries
(`S.where.runs`), the stop he is working on keeps its tape while he revisits others, a tape made on other numbers (the
lesson changed) is not played back, and neither the lab nor the bench of a window is ever on the tape. After the lesson: its revision page (REVISION_PAGE.md §2) and an end screen that
fits — stars from the skills, the windows to reopen, ONE advice. *Why:* « the teacher always could go to any stage …
the student to any stage he already did » (2026-12-07); « the teacher always has the access to all stages, without
passing through all of them … in all lessons » (2026-12-08); « inside the lesson in any stage the student could open the
lab … and return to the lesson from where he left » (2026-12-08). *Check:* walk — the map as teacher (`createWalk › teacher`:
no stop disabled, none done) and as student,
the fiche from a place, the lab opened then closed with the lesson's stage, voice and music back as they were.

**A17 — One screen: 1366×768.** Nothing scrolls, nothing below the fold, no text under 12 px, no raw formula, nothing
overflows its card. *Why:* the owner's one size (2026-11-19). *Check:* walk — `e2e/lib/walk.mjs › createWalk`'s checks
on every screen it photographs.

**A18 — What he knows is recorded, and he sees it.** Each skill's success is recorded by FORM (choose, predict,
reverse, read, decide, explain, write) with a level that only climbs (découvert, réussi, solide); three bars per skill
on the map and the end card; outings on later days (J+1, J+3, J+7, J+21) make a skill « solide ». *Why:* the structure
plan (2026-12-07). *Check:* unit tests of the learning record (model: `kit2d/learning.test.js`).

**A19 — Every graph is ORTHONORMAL, and near-square.** One unit for both axes (the same px per unit across and up),
one graduation step, so the grid is made of squares. When a situation's numbers do not fit, CHANGE THE SITUATION — its
numbers or its units (km instead of m, so 1 stands for 1 000 m; an age, a height in metres; a lattice of square
metres rather than an area against a side) —, never squash an axis. And choose the numbers so the frame is NEAR-SQUARE and fills its space: a strip 3 wide
and 9 tall is orthonormal and still refused. *Why:* « the student at 3em are new to graphes and functions, and they see
orthogonal (same unit in both axes) often or even always -> update the examples so it accept the orthogonality, ex
instead of using m use km, so it is okay to use 1 -> which represent 1000 m, or even create examples that accept small
numbers, like age or how tall is a human (do not take my examples as a limit, get the idea and be creative) »
(2026-12-08); then, on the first orthonormal panel (0–3 by 0–9), « but it is so ugly » (2026-12-08). *Check:* kit2d
`graph` THROWS on two scales or two steps (unit test « is orthonormal »); a walk measures the ticks; eye — the frame
near-square. **Waiver**: Ligne Express's graphs (seconds against metres) pass `waiver` through `rideArt.js › graph`
until their own redesign — the only one; the « Le panneau carré » of « Le stand du club sciences » is the first
orthonormal place (the council's verdict of 2026-12-08: a lattice 0–6,5 m on both axes at 80 px per metre, the
fabric a hatched square from the origin, the frame's corner on the diagonal; its loupe grows the band 5–6 by the same
factor both ways, 500 px per metre; no curve « aire = c² » anywhere: the Fiche's square lab is the same lattice,
0 … ⌈√a⌉ + 1 on both axes for the area he types, its frame's `bounds` tested inside the panel). Other flat worlds' graphs (`tunable-world`'s kinds, …) are NOT yet checked against A19.

**A20 — The ride, the stage start and the parcel run are the prototype's, exactly.** Between two stages, at the start
of a stage and in the check-up and the last round, every 2D lesson plays Ligne Express's: the evening city, the road
and its lanes, its obstacles and pickups, Zéro on the cargo bike, the arrival sign and the iris, the parcels on
balloons he jumps to catch, their sounds and music. Only the questions differ. A world passes no ride or run art;
kit2d draws it by default (part B). *Why:* « i am not seeing the road .... ect it must be exactly like the prototype
only the questions differ » (2026-12-08). *Check:* walk — the arrival sign before the check-up, parcels (`data-k2-parcel`)
and no robot carrier; eye — the ride's screenshot is Ligne Express's.

### B. The shared machinery — what a lesson may reuse as it is, and what must first be extracted

A lesson REUSES machinery; it never imports a scene, a drawing or a gesture of another lesson. Since 2026-12-08 the
prototype's machinery lives in `gameworld/kit2d/` (« kit2d — the shared machinery of the flat worlds » below), each
piece taking the world's class prefix, drawings and sound folder as parameters; Ligne Express is its first user
(prefix `lx`, so its DOM hooks and `window.__lx` did not change).

| Piece | Where today | Reusable as is? |
|---|---|---|
| the flat-world shell: save slots, runtime wiring, preview, the lab laid over the lesson (`opts.onLab(node, close)` → `LessonLab` `inline`, `backToLesson`) | `slabYard/SlabYard.jsx`, `lessonlab/LessonLab.jsx`, `workbench/Workbench.jsx` | **yes** — any engine mounted on `SlabYard` gets the lab by calling `opts.onLab` |
| a number held / typed: `holdRepeat` | `lessons/common/holdRepeat.js` | **yes** |
| KaTeX in an engine's strings | `slabYard/engine/tex.js` | **yes** |
| the learning record (forms, levels, families, stars, outings, advice) — pure, names no lesson | `kit2d/learning.js` (moved from `ligneExpress/`; `barsOf(level, prefix)`) | **yes** |
| numbers in French (`fr`, `typed`), `shuffle`, `gatesOf`, `checkReport`, `reachable` | `kit2d/num.js` (`ligneExpress/rules.js` re-exports them) | **yes** |
| the voice (`say`, `afterVoice`, the cut guard, the words that light up, `follow`) | `kit2d/voice.js › createVoice` (+ `timeline`, pure) | **yes** |
| the feedback Zéro says aloud (owner, 2026-12-09: « the feedback must be read », « no need to read the options »): the kit's fixed sentences (`KIT_SAY`: « Bonne réponse ! On repart. », the copy's verdicts…), every `why` and every wrong answer's reason of the story, a copy's wrong-holes verdict said in pieces (`copyVoice`); the opening question's clip says the question ALONE, never its answers | `kit2d/feedback.js › feedbackLines(X, spoken)`, spread first in each lesson's `world/voice.js › voiceOf` | **yes** |
| the music (levels, duck under windows, `talking`) and the recorded effects (`RECORDED`, synth fallback) | `kit2d/audio.js › createAudio({ folder })` | **yes** — the sound folder is a parameter |
| the parcel run of the check-up and the last round (questions on the road, the answers on parcels hanging from balloons, foes, first-try scoring) | `kit2d/testRun.js › createParcelRun` (+ `runFoes`, `stretchPlan`, `createAnswerBook`, pure) | **yes, exactly as it is** (A20, 2026-12-08) — Ligne Express plays it too; a world draws nothing of it |
| the ride between two stages (pure play: lanes, jumps, bolts, turbo, the arrival sign) and the stage start (the arrival sign, the iris) | `kit2d/ride.js › rideScene`, `stageStart`, `createRoad`, `createFx`; `rideCss.js`; the formations `tracks.js` | **yes, exactly as it is** (A14, A20) — Ligne Express's, moved to kit2d on 2026-12-08; its badges and scripts stay in `ligneExpress/tracks.js` |
| the city behind the ride and the run, Zéro on the cargo bike, the evening's hours | `kit2d/city2d.js › createCity`, `cityHtml`, `riderHtml`; the drawings `kit2d/rideArt.js`, `kit2d/city.js`, `kit2d/city.css` (`git mv` from `ligneExpress/art.js`, `city.js`) | **yes, every world's default** (A20) — a world passes no ride art |
| the brevet copy (holes, check, opens after the voice) | `kit2d/copy.js › createCopy`, `copyOver` | **yes** |
| the modal, the pause, Zéro's card, the toast, the frame's header and its fit | `kit2d/frame.js` (`createModal`, `pauseCard`, `createZeroCard`, `createToast`, `headerHtml`, `fitFrame`) | **yes**. Ligne Express keeps its own `holdWorld`, `closeLab` and `fit` |
| the fiche (windows with idea, formula, method, trap, brevet, and over their larger half the BENCH he moves) | `kit2d/fiche.js › openFiche`, `kit2d/bench.js › bench` | **yes** — the benches are the world's, as data (`labs.js › benchOf`, mounted by `labOf`), proved by `src/test/benchProof.js` |
| the map | `kit2d/map.js › openMap` (+ `stopStates`, `spotsFor`, pure) | **yes** — the stops' spots, title and notes are parameters |
| the console (`field`, `button`, `draggable`), `placeShell`, `reasonsBox`, `estimate` | `kit2d/console.js` | **yes** — `placeShell` paints no sky: the world gives `bg` and `art` (Ligne Express wraps it with its sky and skyline) |
| the axes helper `graph(…)` and its marks | `kit2d/graph.js` | **yes** (pure SVG) — orthonormal only (A19) |
| the whole journey (intro, opening question, stage start, check-up, rides (pure play), places, last round in three parts, end card, save, map, pause, lab) | `kit2d/world2d.js › mountWorld2d` | **yes** — what a NEW world mounts; Ligne Express does not mount it (its evening keeps its depot, repairs, outings) but plays the same kit ride, stage start and parcel run |
| the skeleton of a new flat world | `npm run world2d:new` (`scripts/world2d-new.mjs`) | **yes** |
| the voice's offline generator and its ear (Cloud TTS Puck, `GOOGLE_TTS_API_KEY`) | `scripts/voice/generate-voice.mjs`, `scripts/voice/ear.py` | **yes** — it reads a `voice.js` exporting `VOICE` or a content's `EXPRESS.voice`; its output folder is given by `--out` |
| the walk's per-screen checks | `e2e/lib/walk.mjs › createWalk` | **yes** |
| the lab ateliers, one per lesson | `lessonlab/workbench/` (LESSON_LAB.md §0) | **yes** — every lesson owes its own atelier |
| `tunable-world`'s frame: the warm-up ride, the lesson window, the rail, the scene-kind API | `gameworld/tunable/` | **yes**, for its 29 lessons — a frame, not the prototype's |

**The extraction — what is done, what is left** (2026-12-08). Done: the pieces above are in `kit2d/`, Ligne Express
imports them (prefix `lx`) — its unit tests pass; its walk `apps/web/e2e/ligne-express.mjs` was NOT run after the move.
Left (`Planned`): Ligne Express's lab host, `holdWorld` and `fit` onto kit2d. Done on 2026-12-08 (A20): its ride, its
stage start and its parcel run ARE kit2d's; its ride calculations are deleted (A14). Done on 2026-12-11: its private
engine `ligneExpress/engine.js` is DELETED — the evening is played by kit2d's runner `mountWorld2d`, through the
optional spec keys named in the head comment of `kit2d/world2d.js`; what is the evening's own is
`ligneExpress/evening.js` and `places/`; the walk ran after the move (1 315 ok, 0 FAIL).
Done since (2026-12-08, the pilot « Le stand du club sciences »): `lessonGlue.mjs` has the entry `science-stand`
(`story: true`: the lesson's `world/index.js` imports `STORY` and passes `story`), `tunableLesson` passes `story`,
`generate-voice.mjs` reads `STORY.voice` (and `--count` prints the lines and characters without making anything; `--missing` keeps to the lines the lesson cannot play, `--list` names them), and
`mountWorld2d` was mounted in a browser — see « Le stand du club sciences » in §0bis.

### C. What belongs to Ligne Express alone — never in another lesson

- **Its story**: an evening of deliveries on an electric cargo bike; the evening's hours and palettes (`city.js ›
  EVENING`), the street, the landmarks, the teammates (Nova, Kenji, Lou…), the deliveries' slips and the « LIVRÉ » stamp,
  the bike's colours and helmets.
- **Its places and their gestures**: the station (a plug dragged into a pack of 100 cells, tickets on a line, « La borne
  Turbo »); the GPS road (a vertical road in perspective, a throttle knob, pins and horizontal beams); the convoy (a
  relay of two riders, a checkpoint flag, a live strip); the crêperie (a ladle from the sack, a scale and its TARE, a
  slate graph, the notebook on the counter); the depot (a conveyor belt between two racks, the four faces of one
  function); the repair « L’atelier express » (a pack minute after minute).
- **Its drawings**: the places' scenes, its eight badges' names and pictures, the rides' SCRIPTS (`ligneExpress/
  tracks.js`). Since 2026-12-08 the city, the street, Zéro on the cargo bike, the parcels on balloons and the rides'
  formations are NOT Ligne Express's alone: they are kit2d's default for every world (part B, A20).
- Its voice lines, its sentences and its numbers.

Another lesson borrows a PRINCIPLE of these (a gesture on the real object, a ride between places, a trap that looks
like the idea), never the thing itself. Its own story decides its runner, its answer carrier, its obstacles, its
console's material and its sounds.

### The checklist — a 2D lesson is measured against it (one line each; « no » is a gap)

| # | Question | How it is answered |
|---|---|---|
| 1 | Is it one journey, always forward, Zéro travelling as the story says, every change of place lived? | design, eye |
| 2 | Does each place fill the screen, Zéro at his size, the decor pale? | walk, test, eye |
| 3 | Does it open on a real problem from his week that comes back at the end and is proved? | design, walk |
| 4 | Does each place have ONE unknown and ONE gesture on its own objects — and does every stage pass the no-copy test (it cannot be moved to another lesson by changing numbers and nouns)? | design table, against the chapter |
| 5 | Is the first mission one clear gesture, played before it is asked? | eye |
| 6 | Does every object carrying the lesson's quantity answer the hand and change the maths? No decor handle? | design, walk |
| 7 | Five beats in each place (vivre, dire, prévoir, varier with reverse + trap + teammate's mistake, écrire)? Every definition lived, then stated in its window, none before its place? | design, test, walk |
| 8 | Wrong answers: his answer stays, the reason is about HIS choice, the right one never shown; families and repair; score only up; choices shuffled; first try only, « aidée » never evidence? | walk, tests |
| 9 | Every object beside a graph along its axis, same scale, links horizontal / vertical? | design, test, eye |
| 10 | Does each graph answer each gesture (ring, step, guides, ghost) without giving the asked answer? | walk, eye |
| 11 | Questions, fields and buttons in the place's console, by the manipulation; Zéro's card covers nothing? | walk, eye |
| 12 | Numbers typed (presses of the longest answer counted); every symbol KaTeX? | walk, design |
| 13 | Voice never cut, words lit, music under it; every sentence shown spoken (a clip for every line); sounds of the right material, credited? | walk, `sound/lessonVoice.test.js`, report |
| 14 | Prerequisite check and last round as play, no clock, no speed control, answers travelling with him; a ride between study places, pure play (no question)? | walk, design |
| 15 | Brevet copy opens by itself after each place; its conclusion not asked twice? | walk |
| 16 | Header: the map (teacher / student), the Fiche, « 🧪 Labo » with « ← Retour à la leçon », ⛶ 🔊 🎵 🗣 ✕; the revision page; an end screen that fits? | walk |
| 17 | 1366×768: nothing scrolls, nothing below the fold, no text under 12 px, no raw formula? | walk |
| 18 | Skills recorded by form, three bars, outings? | tests |
| 18b | Every graph orthonormal (one unit, one step) and near-square, the situation's numbers chosen for it? | `graph` throws, walk, eye |
| 18c | The ride, the stage start and the parcel run are kit2d's, Ligne Express's exactly; no ride or run art in the world? | walk, eye, `grep` |
| 19 | Its own atelier in the lab? | `status:lesson-v2` S8 |
| 20 | Nothing imported from `ligneExpress/` (its places, its scripts, its badges)? The ride's art comes from kit2d only. | `grep` |

**Where the prototype itself still misses §0** (its walk run on 2026-12-08 at 1366×768: 1 344 ok, 0 FAIL, 780 s, and
its screens looked at): the station's counters and tickets (« x = 11 min », « f(11) = 44 % ») are plain text, not
KaTeX (A12); on the GPS trap the label « (0 ; 120) » covers the axis's tick « 120 » (A17, eye); its lab is the
chapter's shared workbench (« L’atelier des machines »), not an atelier of its own (line 19). The level is §0, not the
prototype's every pixel.

## 0bis. kit2d — the shared machinery of the flat worlds (`gameworld/kit2d/`, 2026-12-08)

What every 2D lesson game reuses, lifted out of Ligne Express. **kit2d draws nothing of a lesson's story** — its
places' scenes, people and words are the world's — **except the ride, the stage start and the parcel run**, which it
draws as Ligne Express does, for every world (A20, 2026-12-08). Every module writes its
classes and hooks with a PREFIX (`<p>-…`, `data-<p>-…`): a new world uses `k2` (styles `kit2d/kit2d.css`), Ligne
Express passes `lx`. The reference of each signature is the README comment of `kit2d/index.js`, which re-exports all.

**Every gesture is walked with the real mouse at least once** (2026-12-08: the owner could not move the hauban's pieces
— a hit test read four corners of a triangle — while the walk laid them through a handle, green). A test handle may set
a state to reach a beat; each drag, turn or pull of a place is ALSO played once with `page.mouse` (down, moved in steps,
up) on the object's on-screen position — the scaffold's walk skeleton gives `centreOf` and `mouseDrag`.

| Module | What it gives |
|---|---|
| `num.js` | `fr` (thousands with U+202F), `typed` (what he typed → a number or null), `shuffle`, `de`, `pick`, `gatesOf(question)`, `checkReport(questions, answers)`, `reachable` — pure |
| `dom.js` | `el(html)`, `createLife()` → `{ later, on, alive, dispose }` (every timer and listener dies with the world) |
| `audio.js` | `createAudio({ folder, recorded, music, levels, … })` → tones, recorded effects of `public/sounds/<folder>/` with a synth fallback, the music (`place`, `duck`, `talking`, `fade`) |
| `voice.js` | `createVoice({ lines, clipUrl, timingsUrl, audio, root, prefix, … })` → `voice`, `afterVoice` (a step waits for the sentence), `cuts` (the guard), the words that light up; `timeline` pure |
| `feedback.js` | `KIT_SAY` (the kit's fixed sentences, ONE source for the screen and the clip), `feedbackLines(X, spoken)` (every fixed feedback sentence of a story as voice lines), `feedbackTexts`, `copyVoice`, `wrongSentence` — pure |
| `frame.js` | `headerHtml`, `mapButtonHtml`, `sayHtml`, `createZeroCard` (his card docks in the place's slot, never over a control), `createModal` (world held while open), `pauseCard` (« tests sans obstacles »), `createToast`, `fitFrame` |
| `snap.js` | THE STANDARD OF EVERY DRAG (owner, 2026-12-08, of the hauban's square: « the student must not struggle to place the green square, it must be easy to position »): **no fine motor skill is ever the obstacle** — `snapRotate(angle, target, { tolerance, min, max })` (a turn clamped to one way, locked within its tolerance), `dropSnap(at, slots, { radius, fits })` (the nearest slot in a large reach: it fits and glides in, or springs back, the right slot never lit), `glide` (an ease-out into place); a click without a drag does the gesture for a mouse-only student — pure, tested |
| `console.js` | `createConsole` → `field` (typed, « ⌨ tape le nombre »; `root`: the box under a √ for an exact value), `button`, `draggable`; `placeShell` (scene + side console), `reasonsBox`, `estimate` |
| `copy.js` | `createCopy` → `brevetCopy(spec, done)` (`[[48]]` a number, `[[√45]]` a number typed under a √ — an exact value whose radicand is never printed beside the hole, `[[est|n’est pas]]` a word; a wrong hole is marked, never filled); `copyOver`; `holesOf`, `parseCopyLine` pure |
| `fiche.js`, `map.js` | `openFiche(modal, o)` (the windows; a window's bench from `o.labOf` or `w.lab(box, …)`); `openMap(modal, o)` (teacher: every stop; student: the stops reached), `stopStates` pure |
| `bench.js` | `bench(box, spec, kit)` — the live lab of a window (owner, 2026-12-11: larger, more powerful, tried while he reads or listens): a scene 720 × 370 dragged and pressed, typed numbers, ready-made cases (the trap is one), the formula on top, what it says, challenges; it never marks him; a typed number is judged when he stops (a pause, Enter), a drag counts from where his hand took the piece; `gripSvg`, `textSvg`; `fieldValue`, `fieldRule`, `fitWidth` pure |
| `resume.js` | `createTape(o)` — the tape of a stage: his gestures and the order of the planned steps, the draws seeded, a held key's repeats, the motion unrounded; played back, silent, when he comes back, the place's clock going on from the replay's; `seeded`, `pathOf`, `nodeAt` pure; browser cases `e2e/resume.mjs` |
| `graph.js` | `graph({ gx, gy, unit, xMax, yMax, step, xLabel, yLabel, id, prefix })` axes in SVG — ORTHONORMAL (A19): one `unit` and one `step`; the old form (`w`, `h`, `xStep`, `yStep`) throws when its two scales or steps differ; `waiver` (a reason) for Ligne Express only; `labelEvery` a number every k lines (a dense lattice); `bounds` the ink box, labels included, for a no-clip test; `nowPoint`, `stepMark`, `ghost`, `lineToAxis`, `originMark` |
| `testRun.js` | `createParcelRun(env, { segment, count, item, counter, onAnswer, onEnd })` — Ligne Express's parcel run: the answers on parcels hanging from balloons, he jumps to catch the right one, foes (`runFoes(P)`) grade nothing, no clock; returns `{ stats, update, key, keyUp, tap, leave, phase, right }`; `stretchPlan`, `createAnswerBook` pure |
| `ride.js` | `createRoad(o)` (lanes, speed, → / ←, `paintSpeed`), `createFx(o)` (bursts, shake, fly, iris), `rideScene(K, toId, then)` — the ride, pure play, its stats (`planned`, `worth`, no `calcs`) —, `stageStart(o, target, then)` — the arrival sign and the iris; `LANES`, `BOOSTS`, `JUMP`, `RIDE_LEN`, `speedHtml`, `streaksHtml`, `irisHtml` |
| `rideCss.js` | `rideCss(P)` / `injectRideCss(P)`: the ride's and the run's styles for a prefix (one style tag per prefix) |
| `tracks.js` | the rides' formations (`FORMATIONS`), `trackOf(script, len, stops, rand)`, `worthOf`, the turbo (`TURBO_NEED`, `fill`); a world may pass its scripts (`spec.scripts`) |
| `city2d.js` | `cityHtml(P)`, `riderHtml(P)`, `hourAt(i, n)`, `createCity({ P, root, frame, FW, look, landmarkOf })` → `{ layers, eve, eveNow, placeOrbs, land, setLand, clearLand, paintBike(cargo), draw }`; imports `city.css` |
| `rideArt.js`, `city.js`, `city.css` | the drawings of the ride (moved with `git mv` from `ligneExpress/art.js` and `city.js`, 2026-12-08): skyline, pavement, Zéro on his bike and from behind, `BIKE_COLORS`, `HELMETS`; `EVENING`, the street, `ROAD_ART`, `CAR_TINTS`, `landmark`, `firework`; classes `lx-…` in every world |
| `learning.js` | what he knows: skills by FORM, three levels, mistake families, stars, outings, advice — pure |
| `place.js` (2026-12-09) | `placeKit({ prefix, w, h })` → `beats` (a place's beats in order), `scene` (kit2d's shell + the layers `things`, `pieces`, `front`, `drag` over the decor, `plate`), `carry` (THE carry: a piece `data-<p>-piece` lifted and dropped on the nearest target, a COPY when asked, a click does it), `askNumber` (typed, judged by the place: `true`, `{ say, family }` or `{ next: true }` for a prediction), `askChoice`, `askEstimate`, `showGesture`, `clearVerdict` — lifted from the food truck, used by `food-truck` and `rocket-club` |
| `world2d.js` | `mountWorld2d(host, lesson, opts, spec)`: the whole journey on `lesson.story` — intro, the opening question (by instinct), the stage start, the check-up (the parcel run), for each place a ride (pure play) then `places[id].enter(ctx)`, the last round in three parts (the parcel run, a sort with reasons, the opening question as a brevet copy), the end card; save, map, fiche, pause, lab; dev hooks `window.__k2` (`demo`: `scene`, `jump`, `rideTo`, `ride`, `lane`, `boost`, `run`, `right`, `voice`, …). `storyErrors(story)` lists the keys a story lacks and refuses `rideCalcs` — pure |

`spec` = `{ id, prefix: 'k2', sounds, scripts?, art: { face, faceBox?, standX?, hook?, placeMode }, places: { <place
id>: { enter(ctx), update?, key?, keyUp?, leave? } } }` — no ride or run art since 2026-12-08 (A20). A place's `ctx` gives `story`, `say`,
`afterVoice`, `field`, `button`, `shell`, `reasons`, `estimate`, `copyAfterVoice`, `windowOf(key, then)`, `learn`,
`evidence(first, key, expected, value)`, `graph`, `finish()`.

**A new flat world starts with** `npm run world2d:new -- --lesson <code> --world <world-id> --name "<nom>" [--keep
<word>]`: in `gameworld/<camelCase>/` the component on `SlabYard` (a kept world still opens at `?monde=<word>`),
`engine.js` on `mountWorld2d`, `art.js` and `places/example.js` stubs marked « TO DRAW », its css; the world registered
in `worlds.js`, `worldKinds.js › FLAT_WORLDS` and `worldKinds.test.js`; the lesson's `world/story.js` (every key, values
« TODO ») and `world/voice.js`; the walk `apps/web/e2e/<world-id>.mjs` (Zéro's card covers no control, no voice cut, no
right answer after a wrong one, the map as teacher and student, the lab opened and closed). It refuses an existing file
without `--force`. Since 2026-12-08 it also registers the world in `scripts/lib/lessonGlue.mjs` and retargets the
lesson's blueprint (`world`, `keep` — the old world kept under its word, first —, `worldName`); then
`npm run lesson:build -- <code> --only glue` writes the lesson's glue with `story`.

**The kit's additions of 2026-12-08 (the pilot)**: `art.face` may be a function and `art.faceBox` its viewBox;
`art.standX` (where Zéro stands, 540 by default — no longer behind his own card); `art.hook()` draws the opening
question's situation in its card; `spec.labOf(box, lab, key)` reaches the fiche; (a ride calculation's known slips —
DELETED with the rides' questions, 2026-12-08); the end card shows the opening answer beside the proved one (A3); in a test run
Zéro's card moves to the bottom right; the run's last question leaves the top bar before the sort; the map's small
lines are 12 px; under a copy Zéro's card is not veiled.

**« Le stand du club sciences »** (`gameworld/scienceStand/`, 2026-12-08, the PILOT on kit2d,
`docs/reports/PILOT_2D_RACINE_DESIGN.md`): `racine-carree-en-probleme` opens there; « Le monde réglable » stays at
`?monde=reglable`, the climb at `?monde=zoom`. Open day at the collège, Zéro on foot, Inès of the science club. Places:
`panneau` (the council's verdict, 2026-12-08: an orthonormal lattice 0–6,5 m, Inès's 28 m² fabric hatched from the
origin; he first PREDICTS the two whole numbers around its side — a wrong pair deals a new fabric from 28, 30, 32, 34,
41 —, then drags the frame's corner along the diagonal by whole metres, « 5 × 5 = 25 m² » and « 6 × 6 = 36 m² » big,
the overlap the only verdict; then a loupe on the band 5–6 by tenths, 5,2 < √28 < 5,3 typed, the calculator's 5,291…;
then Hugo's 5,5 m frame → 30,25 m², and a rectangular 28 m² panel; no live decimal area, no exact-value question —
A19), `hauban` (rebuilt 2026-12-08 on the owner's words « the student brings the square 45 and turns it … builds the square
45 using them »: he unrolls the 3 × 3 and 6 × 6 mats; the cable's empty square lies on [SA] from the start (owner, the
same day: « the green box must remain in its position, no need for the horizontal positioning any more »; the hinged
swing he had first is gone), undivided until both mats are built (« do not divide until building the 2 squares »);
then the cut lines draw in ON the mats, which STAY whole on the legs (« just a copy of them, so the student sees both of
them at the same time »), and its own guide lines draw in, dividing it into a centre square of 3 and four right
triangles of legs 3 and 6 (an exact dissection: 45 unit squares cannot tile a square of side √45); the 36 mat cracks into
the four triangles, the 9 mat is the centre, and he lays a COPY of each piece (its original turns lighter, outlined) — it turns into its slot, a wrong slot springs back
with a magnet (`kit2d/snap.js › dropSnap`) — until « 36 + 9 = 45 m² »; then SA² = 45 and SA = √☐ typed; the reverse (a 10 m cable on an 8 m mast) is the same technique, « use the same technique of dividing the square to build the small one » (owner, 2026-12-08): PERIGAL's dissection (`perigalOf`, tested) — the 64 mat cut through its centre along and across the cable, its four pieces' copies TRANSLATED (no turn, each slot fits only its piece) into the corners of the cable's 100, the hole left at the centre (« 100 − 64 = ? ») dragged onto [PA], where its 6 × 6 grid draws in; Léo's copy is fixed by typing the exact value UNDER a √, « SA = √☐ m » — kit2d `field`'s
`root`), `decoupe` (simplified 2026-12-08, « even 45 is not good, simplify the stage »: one cable, 6,7082… m, three
orders — au mètre, au dixième, au centième —; the ruler takes each order's precision, he slides the blade and cuts; no
dial, no exact value; a truncation is « trop court pour l'ancrage »). Repairs (`repairs.js`): `half` and `add`, a square
grown by hand then two writings. Live labs (`labs.js`): `square` (the place's lattice for the area he types, 0,5 to 100: the hatched √a square, n × n
and (n + 1) × (n + 1) outlined; no curve),
`tiles`, `ruler`. Test handles on the place's view (`ssFrame`, `ssState`, `ssUnroll`, `ssRollEnd`, `ssPieces`, `ssOut`, `ssBlade`,
`ssOrder`) and on the repair card (`ssSet`). Walk:
`apps/web/e2e/science-stand.mjs` (written; run section by section, NOT run whole). Not played by the owner; voice
clips not generated (163 lines, 11 261 characters).

### « La tour panoramique » (`panoramic-tower`, `gameworld/panoramicTower/`, 2026-12-08 — NOT played by the owner)

The 3e lesson `fonction-affine` (« Fonction affine et sa droite ») as a 2D lesson game on kit2d, held to §0. It replaces
the lesson's story road of `tunable-world` (« Lesson G »), which stays at `?monde=reglable` (`lesson.keep`).

**The story.** A Saturday afternoon, Zéro and his friend Yanis visit the town's panoramic tower. Heights are counted in
LEVELS and durations in SECONDS, so every graph is orthonormal: one second across and one level up are the same length
(34 px in two places, 32 px in the façade), in a near-square frame. The opening question: Yanis has 13 s of video left;
the express lift's screen reads « 2 s : niveau 1 », « 6 s : niveau 9 »; the terrace is at level 21 — does his video
hold? It is proved in the last round's copy (h(x) = 2x − 3, a start UNDER the ground, 12 s).

**The scene every place shares** (`tower.js`, `places/common.js › towerScene`): the lift's SHAFT is the axis of
ordinates — it stands against the grid at the grid's own scale —, so the cabin's floor and its point are joined by a
horizontal guide (§0 A9). The cabin is as tall as a person (104 px; a person of the story is drawn about 100 px) and
Zéro stands in it at 0.58 of his drawing, never smaller: the frame's unit does not shrink them. The grid is the
world's own (`frameOf`, `gridSvg`): kit2d's `graph()` has no negative axis, and the car park is under the ground.

**Three places** (the stage count fits the lesson: the signs are a BEAT of the façade, `module: [2, 3]`):

| Place | The unknown | The gesture only it has | Modules |
|---|---|---|---|
| `verre` « L’ascenseur de verre » — h(x) = 2x + 3 | the FORMULA: what multiplies x, what is added once | he HOLDS a lever: the cabin climbs while he holds, its height is painted on the glass (a gold block: the footbridge, then one blue panel per second) | 1 |
| `facade` « La façade lumineuse » — trips from the car park (level −4) to the top | the LINE of a trip (two points are enough), then the SIGNS of a and b read on it | he plants two LIGHTS on the crossings of an LED façade (click or drag, snapped): the wire stretches through them to the shaft; then a board of two switches (▲ / ▼, a start above / under the ground) sets a cabin beside a line shown without its formula | 2, 3 |
| `monte` « Le monte-charge » — two readings of a logbook | the EXPRESSION BY CALCULATION | he hooks a TAPE along the shaft and a STOPWATCH along the time rail onto the readings (each end snaps onto a hook); the tape reads « fin − début » (negative for a cabin going down) | 4 |

**Build the proof with pieces** (owner, 2026-12-08; copies, the originals stay; exact):
- `verre`: the height at 4 s is rebuilt ON the graph, at abscissa 4, with COPIES of the two pieces painted on the
  glass — the gold block once, the blue panel four times: 3 + 4 × 2 = 11; the cabin then rides to 4 s and its floor
  lands on the top of his column. A second gold block is refused (« le départ ne compte qu’une fois »).
- `facade`: the wire's first STEP (+1 s across, +a levels up) is copied and laid four times along the wire: the same
  step fits everywhere, so the points are aligned.

**What the world answers on HIS number** (never the right one): the plate he types runs at 4 s beside the cabin's real
level; a predicted level stays as his mark on the shaft while the cabin rides to its own; a second he types sends the
cabin to THAT second; the pace he types sends a cabin from reading 1 — it meets reading 2 or passes beside it; the
start he types rewinds the cabin to HIS level and runs it again.

**A number with a minus sign.** kit2d's `field` and the copy's holes keep digits only. The world has its own
`signedField` (`places/common.js`, same look and hooks as kit2d's field); in a brevet copy a negative answer is a pick
(`[[−3|3|−1]]`). `Planned`: a signed field in kit2d.

**Eight mistake families** (`story.families`): swap, sum, priority, origin, slopeb, ground, linear, order. No repair
card yet (`spec.repair` is not given) — `Planned`.

**Files**: `gameworld/panoramicTower/` — `tower.js` (frames, grid, shaft, cabin, Zéro, persons, dots, lines, steps),
`art.js` (face, the opening question's drawing), `places/common.js`, `places/verre.js`, `places/facade.js`,
`places/monte.js`, `labs.js` (the fiche's live lab: a line from two typed numbers, on an orthonormal grid),
`engine.js`, `panoramicTower.css`, `panoramicTower.test.js`; the lesson's `world/story.js`, `world/voice.js`,
`world/story.test.js`; the voice `public/sounds/panoramic-tower/voice/fonction-affine/`. Walk:
`E2E_BASE=http://localhost:5173 node apps/web/e2e/panoramic-tower.mjs <outDir>` (`PT_FROM=verre|facade|monte|rush|teacher`
starts there). Design page: `docs/reports/DESIGN_2D_FONCTION_AFFINE.md`.

**Gaps against §0** (honest): the lab button opens the chapter's shared workbench, not an atelier of its own (line
19); no repair card; the sounds are kit2d's defaults (no recorded tower sounds, no CREDITS file of its own). The revision page (`revision.js`, generated from the blueprint) still
tells the tower in metres (3x + 12…), not in levels — valid maths, text only.

### « En route pour la fête » — the flat world `party-road` (`gameworld/partyRoad/`, 2026-12-08)

The 3e lesson `modeliser-avec-une-fonction` (« Choisir une fonction pour résoudre un problème ») opens since 2026-12-08
in its own flat world on kit2d (§0bis), held to §0. Its first world, a story road of `tunable-world`, stays at
`?monde=reglable`. Design page, the brief, the no-copy test and the §0 checklist answered line by line:
`docs/reports/DESIGN_2D_MODELISER_AVEC_UNE_FONCTION.md`. Walk: `apps/web/e2e/party-road.mjs`. Built, walked at
1366×768, NOT played by the owner.

The story: Saturday is Léa's birthday, Zéro helps her prepare. Four places, in the order of the day; the ride between
them, the stage start, the check-up (8 questions, easy first) and the last round's run are kit2d's (Ligne Express's).

| Place (id) | The one unknown | The one gesture | Module |
|---|---|---|---|
| « Le taxi bleu » (`taxi`) | the price of a ride as a formula, `f(x) = 2x + 5` | COPIES of the plate's two pieces (the fee, a kilometre) dragged onto a ruler of euros, laid end to end — the originals stay | — |
| « La piste de danse » (`piste`) | the area of a floor inside a 10 m garland, `A(x) = x(5 − x)` | the garland's stake pulled along the lawn (half metres, ← →) | 1 |
| « Quel taxi pour mes invités ? » (`invites`) | where red `0,5x + 4` and green `x` cost the same (8 km) | each guest dragged into a taxi; the sign « Même prix » dragged along the avenue | 2 |
| « Les bougies du jardin » (`bougies`) | the tool that answers EXACTLY, for `h(x) = 12 − 0,8x` | a row of the note brought to the ruler of hours, the graph's point dragged, or a calculation typed — then the candle burns | 3 |

Each place plays five beats (vivre, dire, prévoir, varier — reverse, trap, a teammate's mistake —, a launch, écrire),
then its window (`formule`, `grandeur`, `comparer`, `choisir`). Evidence is sent on `formule`, `comparer`, `choisir`
(first tries).

What is this world's own, and reusable as a PATTERN (never as a place):
- **A formula built from pieces** (`places/taxi.js`: `ticketOf`, `ticketVerdict`, `canLay`): the two terms of `ax + b`
  are two pieces on a plate; copies lie end to end on a ruler whose unit is the quantity's; the ticket is judged by its
  pieces, never by a number told.
- **The scene is the axis** (§0 A9): the lawn's hedge is the area graph's x-axis (`piste.stakeAt`), the avenue is the
  tariffs' x-axis (`invites.avenueX`), the candle stands along the y-axis at the graph's scale. Tested in
  `partyRoad.test.js`.
- **Numbers chosen for near-square orthonormal frames**: 6 × 7 (unit 50 px), 13 × 13 (40 px), 16 × 13 (30 px). The
  candle's line meets a grid corner only at 0, 5, 10, 15 h, so « a reading is exact on a corner only » is a fact of the
  drawing (`bougies.onCorner`, `exactBy`).
- **A prediction is run, then another is dealt**: the taxi drives the typed prediction's distance and the meter builds
  its ticket; a wrong one deals another distance (`prState().ask`).

Files: `engine.js` (the four places given to `mountWorld2d`), `art.js` (Zéro standing / seated, Léa, a guest, a taxi,
the hook's picture — no ride, no run), `partyRoad.css` (light, scoped `pr-`), `places/common.js` (`askNumbers`,
`askChoice`, `askEstimate`, `beats`), `places/{taxi,piste,invites,bougies}.js`, `partyRoad.test.js`.

**Planned (not built):** the repair scenes (`spec.repair`), outings on later
days, the lesson's own atelier in the lab (§0 line 19).

### « Les affiches du vernissage » (`affiches-du-vernissage`, 2026-12-08 — NOT played by the owner)

**« Les affiches du vernissage »** (`gameworld/affichesDuVernissage/`, 2026-12-08, on kit2d, lesson
`pourcentage-d-evolution`; NOT played by the owner). The day of the photo club's exhibition « Notre
quartier »: Zéro, on foot, the poster tube on his back, gets the posters ready in THREE places (GAME_WORLD.md §0 A4bis:
the number of stages fits the lesson — the starting value and the reading of a percentage are BEATS of the third). The
opening question — a poster of 20 € whose price rises by 20 % then falls by 20 %: 20 € again? — is proved at the end
as a brevet copy (20 × 1,2 × 0,8 = 19,20 €).

| Place | Unknown | Objects | Gesture (real mouse; a click does it too) |
|---|---|---|---|
| `repro` « La salle de repro » (module 1, window `hausse`) | the multiplier of an increase, 1 + t/100 | the photo on a cutting mat in ten bands of 10 %, the mat's ruler in percent of the photo (cm under it), the copier's tray; then « le mur des tirages », an ORTHONORMAL graph cm → cm (6 px per cm both ways, 0–80), each print's photo laid along the x-axis and its copy stood along the y-axis | a COPY of the photo dragged to the tray (the original stays), then copies of its bands at its end; « Lancer la copie » |
| `papeterie` « La papeterie » (module 2, window `baisse`) | what remains after a decrease, 1 − t/100 | a price laid as ten pieces (coins of 2 €, notes of 5 €) under a bar of percent, the club's cash box | the pieces of the discount dragged BACK into the cash box; what stays on the counter is paid; « Payer » |
| `traceur` « Le grand traceur » (module 3, windows `suite` then `taux`) | the single multiplier of two evolutions in a row, and the percentage read in it | the table's ruler in percent of the STARTING photo, three rows (photo, after card 1, after card 2), a job sheet with two slots, a deck of seven zoom cards | COPIES of cards dragged into the slots (the deck stays; a card dragged onto the other slot swaps them); « Lancer le traceur »; a COPY of the red removed band dragged onto the green added band — it sticks out |

- Each place runs its beats (`places/common.js › beats`): vivre, dire, prévoir (an estimate, then the multiplier TYPED;
  the machine runs at HIS multiplier, the wrong result stays on screen and a NEW order is dealt in the same sentence),
  varier (reverse, trap, a teammate's mistake), écrire (the brevet copy opens by itself, then the window).
- Every verdict is counted in whole numbers (`maths.js`: a multiplier in hundredths, a chain in ten-thousandths, a
  width in thousandths of a cm); a wrong answer is told by HIS value (`askNumber › wrong(v)`), the right one never
  written.
- The deck `DECK = [10, 20, 25, 50, −20, −25, −50]` holds exactly ONE pair whose product is 1 (+25 %, −20 %): tested.
- The fiche's live labs (`labs.js › labOf`): `line` (an evolution typed → its multiplier and the line x ↦ kx on an
  orthonormal 0–10 lattice beside the diagonal « rien ne change »), `chain` (two evolutions → three bars and the
  product), `read` (a multiplier typed → the evolution read against 1).
- The ride, the stage start and the parcel run are kit2d's (no ride art in the world). The former road
  (`world/places.js`, « L’atelier d’affiches » of `tunable-world`) stays at `?monde=reglable`.
- Files: `engine.js` (the spec: places, art, labOf), `art.js` (Zéro on foot, the people, the hook's picture),
  `maths.js`, `labs.js`, `places/{common,repro,papeterie,traceur}.js`, `affichesDuVernissage.css`,
  `affichesDuVernissage.test.js`; the story `<lesson>/world/story.js`, its voice script `world/voice.js`, its test
  `world/story.test.js`; the voice `apps/web/public/sounds/affiches-du-vernissage/voice/pourcentage-d-evolution/`
  (120 clips, Google Cloud TTS Chirp 3 HD Puck, `timings.json` for the word-by-word highlight).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/affiches-du-vernissage.mjs <outDir>`
  (`AV_FROM=repro|papeterie|traceur|rush|teacher` starts there; `AV_NOVOICE=1` skips the checks that need the clips).
- Gaps (Planned): no repair card (`spec.repair`) — the nine mistake families are counted, none opens a repair; no
  atelier of its own in « Mon labo » (the chapter's `percent` tool stays); 13 of the 120 clips were judged « WRONG » by
  the local ear (they read as transcription differences — « cm », « bond », « Noor » — and were NOT listened to by a
  person).

### « Le food-truck de Léa » (`food-truck`, 2026-12-09 — NOT played by the owner)

**« Le food-truck de Léa »** (`gameworld/foodTruck/`, 2026-12-09, on kit2d, lesson `notion-de-fonction`; NOT played
by the owner). A Friday evening on the square: Zéro, in Léa's apron, works INSIDE her wraps truck, standing behind the
counter at his size, in THREE places. The opening question — the football team orders 9 wraps (4 € each, 3 € of
delivery once), their kitty holds 40 €: enough? — is proved at the end as a brevet copy (g(9) = 39 €).

| Place | Unknown | Objects | Gesture (real mouse; a click does it too) |
|---|---|---|---|
| `comptoir` « Le comptoir » (module 1, window `image`) | a function gives ONE image; a programme of calculation is a function | the price board (« × 4 », « + 3 », « + 4 », « × 3 » tiles), the till (slot, two posts, the price screen), the customer's ticket | COPIES of the board's tiles dragged onto the till's posts (the board keeps them), then the ticket into the slot; the till runs HIS programme and the price stays |
| `ecran` « L’écran des commandes » (module 2, window `notation`) | the notation g(x), and g : x ↦ … | the order screen « g( ) = » with two holes, receipts as chips, a bin | a receipt's two numbers dragged into the holes (a swapped pair is told by HIS writing, then binned) |
| `ticket` « Le ticket perdu » (module 3, window `mots`) | « image » and « antécédent »; a number may have several antecedents | a lost 23 € ticket, customers on a bench holding their wraps count, the word tags, Noé's square machine k(x) = x² and four cards | the ticket carried to a customer (the till prices HIM); the two word tags laid on the equality; cards fed to the machine until all those giving 9 are found (−3 and 3) |

- Each place runs its beats (`places/common.js › beats`): vivre, dire, prévoir (an estimate, then the price TYPED; a
  wrong price stays on screen and a new customer is dealt), varier (crêpes 2x + 5, Clara's (6 + 3) × 4, the ice-cream
  cart's two prices: not a function), écrire (the brevet copy opens by itself, then the window).
- Léa, Clara and Zéro stand BEHIND the counter's ledge (feet hidden), their name above the head.
- The fiche's live labs (`labs.js › labOf`): `till`, `note`, `words` (an x typed → g's lines).
- The ride, the stage start and the parcel run are kit2d's. The former road (« Le monde réglable ») stays at
  `?monde=reglable`, the gallery at `?monde=galerie`.
- Files: `engine.js`, `truck.js` (the drawings), `art.js` (the hook's picture), `labs.js`,
  `places/{common,comptoir,ecran,ticket}.js`, `foodTruck.css`, `foodTruck.test.js`; the story
  `<lesson>/world/story.js`, `world/voice.js`, `world/story.test.js`; the voice
  `apps/web/public/sounds/food-truck/voice/notion-de-fonction/` (76 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/food-truck.mjs <outDir>`
  (`FT_FROM=comptoir|ecran|ticket|rush|teacher` starts there; `FT_NOVOICE=1` skips the checks that need the clips).
- Gaps (Planned): no repair card; no atelier of its own in « Mon labo »; 2 clips flagged by the local ear (« g » heard
  « j'ai », « wraps » heard « traps »), not listened to by a person.

### « Le club fusée » (`rocket-club`, 2026-12-09 — NOT played by the owner)

**« Le club fusée »** (`gameworld/rocketClub/`, 2026-12-09, on kit2d and its `place.js`, lesson `lire-une-fonction`;
NOT played by the owner). A Wednesday afternoon on the school's sports field: Zéro joins the rocket club. A water rocket
climbs a MAST graduated in metres — the mast IS the height axis, the field's time line (seconds) the other one, one grid
of 12 s × 9 m at 40 px a unit (orthonormal) in every place. The opening question — Inès, on the gym's balcony at 8 m,
wants a photo: how many times will the rocket pass her? — is proved at the end as a brevet copy (8 has two antecedents,
2 and 4).

| Place | Unknown | Objects | Gesture (real mouse; a click does it too) |
|---|---|---|---|
| `carnet` « Le carnet de vol » (module 1, window `tableau`) | the TABLE of values, then the points, then the curve | Maya's notebook h(t) = t(6 − t) with empty columns, the grid, the rocket on its mast | columns computed (TYPED; a forgotten parenthesis told by HIS value), then COPIES of the columns carried onto the grid as points (magnetic to the crossings; a swapped point stays, red, as HIS); the launch traces the curve through them |
| `video` « La vidéo du tir » (module 2, window `image`) | the IMAGE read on a curve, and in a table | the parachute flight's curve (no formula), the video's playhead under the time axis, the altimeter's table | the playhead slid to a time (magnetic to the seconds): the rocket takes its height on the mast, the dotted reading joins them; the height TYPED |
| `balcon` « Le balcon » (modules 3 and 4, windows `antecedents` then `sens`) | ALL the antecedents (two, one, none); a reading said with its units | Inès on the gym's balcony (8 m), the gutter (9 m), the antenna (10 m), the club's window (5 m), a bucket of flags | flags carried from the bucket onto the time axis at every moment the rocket is at the level (a flag elsewhere is told by ITS height and comes back; « done » with one flag is told) |

- Beats (`places/common.js` = kit2d `placeKit` + `fly`): vivre, dire, prévoir (a column between two, h(0,5)…; a height
  announced before the video moves — a new case dealt after a miss), varier (Hugo's h(4) = 20, Tom's « image of 2 »
  read from the mast, the gutter and the antenna), the club's report (each reading as a sentence with its units),
  écrire (the brevet copy, then the window).
- The fiche's live labs (`labs.js › labOf`): `table`, `image`, `level` (the antecedents of a height: two, one, none),
  `say`.
- The ride, the stage start and the parcel run are kit2d's. The former road (« Le monde réglable ») stays at
  `?monde=reglable`, the gallery at `?monde=galerie`.
- Files: `engine.js`, `field.js` (the drawings and `heightAt`), `art.js` (the hook's picture), `labs.js`,
  `places/{common,carnet,video,balcon}.js`, `rocketClub.css`, `rocketClub.test.js`; the story `<lesson>/world/story.js`,
  `world/voice.js`, `world/story.test.js`; the voice `apps/web/public/sounds/rocket-club/voice/lire-une-fonction/`
  (65 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/rocket-club.mjs <outDir>`
  (`RC_FROM=carnet|video|balcon|rush|teacher` starts there; `RC_NOVOICE=1` skips the checks that need the clips).
- Gaps (Planned): no repair card; no atelier of its own in « Mon labo »; 1 clip flagged by the local ear (« g » heard
  « j'ai »), not listened to by a person.

### « Une semaine à la neige » (`snow-week`, 2026-12-09 — NOT played by the owner)

**« Une semaine à la neige »** (`gameworld/snowWeek/`, 2026-12-09, on kit2d and its `place.js`, lesson
`antecedent-par-le-calcul`; NOT played by the owner). A week of winter holidays at a ski resort: the rental shop's till,
the snow park's catapult, a night of snow on the chalet's terrace. The opening question — mum paid 39 € for the skis,
7 € a day plus 4 € of insurance once: how many days? — is proved at the end as a brevet copy (7x + 4 = 39, 5 days).

| Place | Unknown | Objects | Gesture (real mouse; a click does it too) |
|---|---|---|---|
| `location` « La location » (module 1, window `remonter`) | the ANTECEDENT by an equation | Camille's till f(x) = 7x + 4 drawn as a track (days → × 7 → + 4 → €) and, under it, its RETURN track with two empty slots, each under the step it undoes; a tray of tiles − 4, ÷ 7, + 4, × 7; a receipt of 46 € | COPIES of tiles laid in the slots (magnetic), then « Remonter le ticket »: HIS days are priced by the till (« ≈ 2,57 days cost 22 € »), the right order brings 6 back; then the equation TYPED line by line |
| `catapulte` « La catapulte » (module 2, window `produit`) | the ANTECEDENTS OF 0 by a product | the catapult's throw h(x) = 0,5x(6 − x) on a grid of 9 m × 5 m at 70 px a metre (the snow is the distance axis), Noé with a bucket, two GAUGES showing the factors x and 6 − x at his feet | Noé dragged along the snow (magnetic every half metre) to every place where the ball is at 0 m — one gauge reads 0 there; a place under the ball is told by ITS height; « Tous trouvés » with one place is told |
| `chalet` « Le chalet » (module 3, window `verifier`) | a READING CHECKED by a calculation | the snow d(x) = 0,5x + 3 cm on a grid of 12 h × 9 cm at 40 px a unit, a graduated stake beside the height axis on its scale, Tom's, Lina's and Hugo's readings | none of the hand: each reading is given back to the formula, TYPED (d(8) = 7 exact; d(6,5) = 6,25, so 6,2 is only approximate and 0,5x + 3 = 6,2 is solved for 6,4 h) |

- Beats (`places/common.js` = kit2d `placeKit` + `run` + `chain`): vivre, dire, prévoir (a receipt's days; where to put
  the bucket for a catapult set otherwise; the hour of a height — a miss shows HIS case only: the throw drawn up to his
  bucket, the night up to his hour — and a new case is dealt), varier (a receipt of 30 € with no whole number of days,
  the hill's throw where −2 cancels the product though the throw never passes there; Hugo's 46 ÷ 7, his forgotten factor
  x, his reading not checked), écrire (the brevet copy, then the window).
- kit2d's number field and the copy's holes accept a leading minus since this world (the copy asks for −3).
- The fiche's live labs (`labs.js › labOf`): `rent` (a receipt sent back), `zero` (the two factors and their product),
  `check` (a time read, given back to d).
- The ride, the stage start and the parcel run are kit2d's. The former road (« Le monde réglable ») stays at
  `?monde=reglable`, the gallery at `?monde=galerie`.
- Files: `engine.js`, `field.js` (the drawings and `priceOf`, `runBack`, `ballAt`, `snowAt`), `art.js` (the hook's
  picture), `labs.js`, `places/{common,location,catapulte,chalet}.js`, `snowWeek.css`, `snowWeek.test.js`; the story
  `<lesson>/world/story.js`, `world/voice.js`, `world/story.test.js`; the voice
  `apps/web/public/sounds/snow-week/voice/antecedent-par-le-calcul/` (68 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/snow-week.mjs <outDir>`
  (`SW_FROM=location|catapulte|chalet|rush|teacher` starts there; `SW_NOVOICE=1` skips the checks that need the clips).
- Gaps (Planned): no repair card; no atelier of its own in « Mon labo »; « Le chalet » has no gesture of the hand
  (its learning point is a calculation).

### « Le festival de la BD » (`bd-festival`, 2026-12-09 — NOT played by the owner)

**« Le festival de la BD »** (`gameworld/bdFestival/`, 2026-12-09, on kit2d and its `place.js`, lesson
`oppose-d-une-expression`; NOT played by the owner). A comics festival weekend: Zéro helps Mme Garnier at her
bookshop's stand. Her stock is CARTONS (x albums each, a number nobody knows) and LOOSE ALBUMS. What comes onto the
table is BLUE, what leaves it is RED, and a blue and a red piece of the same kind leave the table together: an
expression is a pile of pieces, its opposite the pile that empties the table. The opening question: the stand had
12x + 30 albums and sold 4x + 9; Ilyès says 8x + 39 are left — is he right? It is proved at the end as a brevet copy
(8x + 21: he did not change the sign of 9).

| Place | Unknown | Objects | Gesture (real mouse; a click does it too) |
|---|---|---|---|
| `retour` « Le retour » (module 1, window `oppose`) | the OPPOSITE of an expression | a wrong delivery 3x + 5 on the table; a return note; a tray of the four kinds of piece | he drags COPIES of pieces from the tray onto the note (the tray keeps its pieces; a tap takes one off the note) and sends it. A note that does not empty the table leaves HIS leftover there (« il y resterait 10 ») and the delivery comes back; he mends his note |
| `commande` « La commande » (module 2, window `parenthese`) | a MINUS before a bracket | the stock 7x + 4; the school's bag written −(2x + 3) | he drags the bag onto the table; its pieces pour out ringed; he taps each one to turn it over (a stock piece tapped is told and stays). « Ranger la table » with pieces left unturned is told by HIS count (« 2 pièces sur 5 »). Then he types the cartons left (5) and the albums left (1) |
| `stands` « Les stands » (module 3, window `facteur-negatif`) | a NEGATIVE factor k(a + b) | three neighbour stands' baskets; the loan slip 2x + 5; then a board « ( 2x  + 5 ) » and the chip −3 | he drags a COPY of the slip into each basket (its pieces turn red: they leave), types what the stand loses (−6 x, then −15); then he carries the chip onto each term of the board, and each drop writes its product |

- Beats (`places/common.js` = kit2d `placeKit` + `chain` + `taps` + `pickOne`):
  - vivre;
  - dire;
  - écrire −A without brackets (place A only, a choice);
  - prévoir: another delivery's note picked among three before it is sent; the albums left typed before an order's bag
    is poured; a product's number typed before the chip travels. A miss plays HIS answer (his leftover, his number),
    never the right one, and a new case is dealt only after his miss is said;
  - varier: Hugo's −3x + 5, his 8x − (3x − 7) = 5x − 7, his −3(x − 2) = −3x − 6;
  - écrire: the brevet copy, then the window.
- A quick hand that ends a gesture while the sentence is still said is not lost: the place goes on when the sentence
  ends (`stands`, the baskets and the chip).
- The fiche's live labs (`labs.js › labOf`): `oppose` (A = nx + 4 and −A), `parenthese` (7x + 4 − (2x + n)),
  `facteur` (n(2x − 5)), n typed from −9 to 9.
- The ride, the stage start and the parcel run are kit2d's. The garden's road (« Le monde réglable », kind `nursery`)
  stays at `?monde=reglable`, the slab yard at `?monde=dalles`.
- The lesson has NO blueprint: its pack and `world/index.js` were wired by hand (`story: STORY`, `keep`).
- Files:
  - in `gameworld/bdFestival/`: `engine.js`; `field.js` (the drawings, plus `exprOf`, `piecesOf`, `cancelled`,
    `oppositeOf`, `timesOf`, `exprTex`); `art.js` (the hook's picture); `labs.js`;
    `places/{common,retour,commande,stands}.js`; `bdFestival.css`; `bdFestival.test.js`;
  - in the lesson: the story `<lesson>/world/story.js`, `world/voice.js` (brackets and the letter x spoken in words),
    `world/story.test.js`;
  - the voice: `apps/web/public/sounds/bd-festival/voice/oppose-d-une-expression/` (65 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/bd-festival.mjs <outDir>`. `BD_FROM=retour`, `commande`,
  `stands`, `rush` or `teacher` starts there; `BD_NOVOICE=1` skips the checks that need the clips.
- Gaps (Planned):
  - no repair card;
  - « Mon labo » keeps the lesson's earlier atelier; it is not redrawn as the festival.

### « Le cadre extensible » (`cake-frame`, 2026-12-09 — NOT played by the owner)

**« Le cadre extensible »** (`gameworld/cakeFrame/`, 2026-12-09, on kit2d and its `place.js`, lesson
`double-distributivite`; NOT played by the owner). A day at Mme Petit's pastry shop: her cakes bake in an EXTENSIBLE
FRAME whose sides are x plus a number of centimetres, x a length nobody knows. A cake's area is a product of two sums;
a cut along a joint of the frame is a simple distributivity; a strip cut off and thrown is a minus sign. The opening
question: a cake (x + 3) by (x + 2), Léo says its area is x² + 6 — is he right? It is proved at the end as a brevet copy
(x² + 5x + 6: he forgot the two strips in x). Design: `docs/reports/DESIGN_2D_DOUBLE_DISTRIBUTIVITE.md`.

| Place | Unknown | Objects | Gesture (real mouse; magnetic) |
|---|---|---|---|
| `gateau` « Le gâteau » (modules 1 and 2, windows `preuve` then `quatre-produits`) | WHY four products, then the four products | the cake (x + 3) by (x + 2) in its frame, two dashed joints, a knife, four label cards | he carries the knife onto EITHER joint: two strips, and he picks how HIS cut is written (x(x + 2) + 3(x + 2) or x(x + 3) + 2(x + 3)); the knife on the other joint: four pieces; he carries each card onto its piece (a card on a wrong piece is told by that piece's sides and glides back); he types the x (5) and the number (6) |
| `cadre` « Le cadre » (module 3, window `signes`) | a product with a MINUS | the frame (x + 4) by x, a dashed line one from the top, the knife, the scraps bin | he carries the knife onto the line: the strip of 1 lifts, its parts red, −x and −4; he carries it into the bin; he types the x (3) and the number (−4) |
| `controle` « Le contrôle » (module 4, window `controle`) | CHECKING a development by a value | Léo's development on a plate; a measuring frame of squares (x + p) by (x + q) with a corner handle | he drags the corner to the value of x of HIS choice (4 to 12); types the squares, then Léo's formula at that x: the first agrees, the second never does, and he says who is wrong |

- Beats (`places/common.js` = kit2d `placeKit`):
  - vivre;
  - dire;
  - prévoir: the x of another frame, the number of another short cake, typed before the knife passes. A miss is told
    by HIS number, and a new case is dealt only after his miss is said;
  - varier: Hugo's x² + 6 (two pieces lose their cards), his x² + 3x + 4, his test of x² + 6 at x = 0 — the measuring
    frame shows it at 0 (2 by 3), then at 10 (156 squares, the formula 106);
  - écrire: the brevet copy, then the window(s).
- The fiche's live labs (`labs.js › labOf`): `quatre-produits` ((x + n)(x + 2), its four products), `preuve` (the same
  distributed once), `signes` ((x + n)(x − 3)), `controle` ((x + 3)(x − 2) and x² + x − 6 at x = n), n typed from −9 to 9.
- The ride, the stage start and the parcel run are kit2d's. The garden's road (« Le monde réglable », kind `plot`)
  stays at `?monde=reglable`, the slab yard at `?monde=dalles`.
- The lesson has NO blueprint: its pack and `world/index.js` were wired by hand (`story: STORY`, `keep`).
- Files:
  - in `gameworld/cakeFrame/`: `engine.js`; `field.js` (the drawings, plus `productOf`, `polyAt`, `polyTex`,
    `cakeParts`, `pieceText`); `art.js` (the hook's picture); `labs.js`; `places/{common,gateau,cadre,controle}.js`;
    `cakeFrame.css`; `cakeFrame.test.js`;
  - in the lesson: the story `<lesson>/world/story.js`, `world/voice.js` (brackets, x and x² spoken in words),
    `world/story.test.js`;
  - the voice: `apps/web/public/sounds/cake-frame/voice/double-distributivite/` (67 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/cake-frame.mjs <outDir>`. `CK_FROM=gateau`, `cadre`,
  `controle`, `rush` or `teacher` starts there; `CK_NOVOICE=1` skips the checks that need the clips.
- Gaps (Planned):
  - no repair card;
  - « Mon labo » keeps the lesson's earlier atelier; it is not redrawn as the pastry shop.

### « La soirée des talents » (`talent-show`, 2026-12-10 — NOT played by the owner)

**« La soirée des talents »** (`gameworld/talentShow/`, 2026-12-10, on kit2d and its `place.js`, lesson
`prouver-avec-le-calcul-litteral`; NOT played by the owner). On a Friday evening the collège's theatre hosts a talent
show. Zéro helps Inès, a magician whose tricks are PROGRAMMES OF CALCULATION. A spectator's secret number is sealed in
an ENVELOPE (x); a CARD is worth 1; a TRAY holds what the table shows. The opening question is Inès's trick: add 4,
multiply by the number, take away its square, divide by 4. « Je trouve ton nombre » — does it always work? It is proved
at the end as a brevet copy: (x + 4)x − x² = 4x, then ÷ 4 = x. Design:
`docs/reports/DESIGN_2D_PROUVER_AVEC_LE_CALCUL_LITTERAL.md`.

| Place | Unknown | Objects | Gesture (real mouse; magnetic) |
|---|---|---|---|
| `coulisses` « Les coulisses » (module 1, window `machine`) | the expression of a programme | a tray with the envelope, the pack of cards, Inès's top hat, a free place for a second tray | <ul><li>He puts 5 cards from the pack on the tray (+ 5).</li><li>He copies the WHOLE tray onto the free place (× 2). The envelope copied alone is told as HIS table, 2x + 5, then undone.</li><li>He gives the cards back to the pack (− 10).</li><li>He drops one of the two equal trays into the hat (÷ 2), and the envelope opens.</li><li>After each step he chooses what the table shows.</li></ul> |
| `repetition` « La répétition » (module 2, window `preuve`) | a proof that two programmes always agree | two boards, A = (x + 2)(x + 3) and B = x² + 5x + 6; the terms of the two brackets; three baskets (x², x, numbers) | <ul><li>He types two numbers of his own; both boards agree, which proves nothing.</li><li>He ties a rope from each term of the first bracket to each term of the second (a rope tied twice is told). Each rope drops its product card.</li><li>He sorts the cards into the baskets (a wrong basket is told, and the card glides back).</li><li>He types the number of x: 5.</li></ul> |
| `defi` « Le défi de Léa » (module 3, window `contre-exemple`) | a counter-example | Léa's two machines, x² + 10 and 7x, their hopper, number cards 0 to 9 | <ul><li>He feeds 2, then 5: the machines agree.</li><li>Then he feeds numbers of his own until the machines differ. An agreeing number is told by its values.</li><li>Tom's 2x and x + 7: the same hunt.</li><li>Nina's 2(x + 3) and 2x + 6, which no card can separate: he chooses to develop.</li></ul> |
| `final` « Le grand final » (module 4, window `entiers`) | a property of consecutive integers | three theatre seats n, n + 1, n + 2, each with an envelope and 0, 1 or 2 cards | <ul><li>He moves cards from seat to seat until the piles are equal: 3(n + 1). He types the 3.</li><li>Seats named from the middle (n − 1, n, n + 1): he lays the +1 card on the red −1 card and they cancel: 3n.</li><li>Two neighbours: 2n + 1.</li></ul> |

- Beats (`places/common.js` = kit2d `placeKit`):
  - vivre;
  - dire;
  - prévoir:
    - in the coulisses, the expression of three other tricks, chosen;
    - in the répétition, the number of x of another version, typed before its ropes fall;
    - in the final, the sum of a real row, typed before Inès gives it.
    - A miss is told by HIS number. A new case is dealt only after his miss has been said.
  - varier:
    - Tom's programme with the number 2, typed;
    - Tom's (x + 2)(x + 3) = x² + 6;
    - Tom's and Nina's claims;
    - the seat named from the middle, then two neighbours;
  - écrire: the brevet copy, then the window.
- The formula line is a plate at the top, centred (`ts-formula`). The boards, the machines' names and results, and the
  seat numbers are plates too.
- The fiche's live labs (`labs.js › labOf`) take a number typed from −9 to 12:
  - `machine`: a programme step by step;
  - `preuve`: (x + n)(x + 3) developed;
  - `contre-exemple`: x² + 10 against 7x;
  - `entiers`: three consecutive integers.
- The ride, the stage start and the parcel run are kit2d's. The garden's road (« Le monde réglable », kind `recipe`)
  stays at `?monde=reglable`, the slab yard at `?monde=dalles`.
- The lesson's pack and `world/index.js` were wired by hand (`story: STORY`, `keep`).
- Files:
  - in `gameworld/talentShow/`:
    - `engine.js`;
    - `field.js`: the drawings, plus `traysOf`, `ropesOf`, `productOf`, `valueAt`, `polyTex`, `sumTex`, `pileOf`,
      `samePiles`, `termText`;
    - `art.js`: the hook's picture;
    - `labs.js`;
    - `places/{common,coulisses,repetition,defi,final}.js`;
    - `talentShow.css`;
    - `talentShow.test.js`.
  - in the lesson:
    - the story `<lesson>/world/story.js`, `world/voice.js`, `world/story.test.js`;
    - its own revision deck, `<lesson>/deck.js` and `deck.test.js`.
  - the voice: `apps/web/public/sounds/talent-show/voice/prouver-avec-le-calcul-litteral/` (191 clips, Chirp 3 HD
    Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/talent-show.mjs <outDir>`.
  - `TS_FROM=coulisses`, `repetition`, `defi`, `final`, `rush` or `teacher` starts there.
  - `TS_NOVOICE=1` skips the checks that need the clips.
- Gaps (Planned):
  - no repair card;
  - « Mon labo » keeps the lesson's earlier atelier; it is not redrawn as the theatre;
  - « Espace brevet » serves the lesson's earlier bank, unchanged.

### « Le tournoi de judo » (`judo-tournament`, 2026-12-10 — NOT played by the owner)

**« Le tournoi de judo »** (`gameworld/judoTournament/`, 2026-12-10, on kit2d and its `place.js`, lesson
`difference-de-deux-carres`; NOT played by the owner). Saturday, the collège's judo club hosts a tournament: Zéro helps
Mme Marchand, the coach, lay the tatamis. A tatami is made of MATS of 1 m by 1 m — an area in m² is a number of mats,
and a strip of mats is moved by hand; a side measures x metres, x a length nobody knows. The same mats laid another way
are the same area: a product on one side, a difference of two squares on the other. The opening question: the square
tatami of side x becomes a rectangle 3 m longer and 3 m narrower, Hugo says it takes as many mats — is he right? It is
proved at the end as a brevet copy (x² − 9: 9 mats fewer, whatever x). Design:
`docs/reports/DESIGN_2D_DIFFERENCE_DE_DEUX_CARRES.md`.

| Place | Unknown | Objects | Gesture (real mouse; magnetic) |
|---|---|---|---|
| `tatami` « Le tatami » (module 1, window `somme-difference`) | the product of a sum by a difference | the square tatami of side x, its strip of 3 on the right, the jury's table, a trolley | he carries the strip under the tatami (it turns as it goes down): a square of 3 by 3 sticks out; he carries that square onto the trolley; he types the mats that left (9) and chooses the rectangle's area |
| `echauffement` « L’échauffement » (module 2, window `factoriser`) | the two squares of a difference, then its product | a zone of side x with a square first-aid post in its corner, the coach's sheet (x² − 16), a round handle on the post's corner; then a lattice of squares x² | he drags the post's corner one metre at a time until the post takes 16 m² (a wrong post is told by its own area); the mats are laid again as ONE rectangle and he chooses its sides; for 4x² − 49 he drags the BIG square's corner until it holds four squares x², then types the post's side (7) |
| `finale` « La finale » (module 3, window `carres`, beyond the programme) | the square of a sum, of a difference | the square tatami in a dashed outline of side x + 3, a rack with a strip and a corner; then red films | he builds the square with COPIES from the rack — two strips and a corner — and says « C’est construit » (a hole in the corner or a side not edged is told as HIS); he types 6 and 9; then he lays a red film on each strip that leaves: they overlap on the corner |

- Beats (`places/common.js` = kit2d `placeKit`):
  - vivre;
  - dire;
  - prévoir: the mats of another strip, the side of another post, the x of another square (with its sign), typed
    before the scene shows it. A miss is told by HIS number, and a new case is dealt only after his miss is said;
  - varier: the tatami of side 2x (four squares x²), the sheet x² + 16 (a square ADDED beside the square: a sum),
    Hugo's x² − 6, his (x − 4)(x − 4), his (x + 5)² = x² + 25;
  - écrire: the brevet copy, then the window.
- The formula line is a plate at the top, centred (`jd-formula`); the coach's sheet is a plate too (`jd-sheet`).
- The fiche's live labs (`labs.js › labOf`): `somme-difference` ((x + n)(x − n) developed), `factoriser` (x² − n²
  written as two squares, then as a product), `carres` ((x + n)² and (x − n)²), n typed from 1 to 12.
- The ride, the stage start and the parcel run are kit2d's. The garden's road (« Le monde réglable », kind `plot`)
  stays at `?monde=reglable`, the slab yard at `?monde=dalles`.
- The lesson has NO `flat` part in its blueprint: its pack and `world/index.js` were wired by hand (`story: STORY`,
  `keep`).
- Files:
  - in `gameworld/judoTournament/`: `engine.js`; `field.js` (the drawings, plus `diffOf`, `squareOf`, `productOf`,
    `polyAt`, `polyTex`, `rootOf`); `art.js` (the hook's picture); `labs.js`;
    `places/{common,tatami,echauffement,finale}.js`; `judoTournament.css`; `judoTournament.test.js`;
  - in the lesson: the story `<lesson>/world/story.js`, `world/voice.js`, `world/story.test.js`; its own revision deck
    `<lesson>/deck.js` and `deck.test.js`;
  - the voice: `apps/web/public/sounds/judo-tournament/voice/difference-de-deux-carres/` (165 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/judo-tournament.mjs <outDir>`. `JD_FROM=tatami`,
  `echauffement`, `finale`, `rush` or `teacher` starts there; `JD_NOVOICE=1` skips the checks that need the clips.
- Gaps (Planned):
  - no repair card;
  - « Mon labo » keeps the lesson's earlier atelier (« L’atelier des deux carrés »); it is not redrawn as the gymnasium;
  - « Espace brevet » serves the lesson's earlier bank, unchanged.

### « La journée au verger » (`orchard-day`, 2026-12-09 — NOT played by the owner)

**« La journée au verger »** (`gameworld/orchardDay/`, 2026-12-09, on kit2d and its `place.js`, lesson
`etendue-d-une-serie`; NOT played by the owner). A day of apple picking at Mme Roux's orchard. Each picker's crates
form a STACK: a series is a row of stacks on an axis of crates, at 30 px a crate. The day has three places: the morning's
picking, the sharing at the barn and the photo, and the evening's contest of two teams. The opening question gives two
teams with the same mean, 7: the Pommes 6 ; 7 ; 8 ; 7 ; 7 and the Poires 2 ; 12 ; 7 ; 11 ; 3. Which is the more regular?
It is proved at the end as a brevet copy: the means, the ranges 2 and 10, then the Pommes.

| Place | Unknown | Objects | Gesture (real mouse; a click does it too) |
|---|---|---|---|
| `cueillette` « La cueillette » (module 1, window `etendue`) | the RANGE | five pickers' stacks 5 ; 9 ; 4 ; 11 ; 6; a ribbon with two clips; the children's table (values, counts) | he hooks the two clips on two stack tops (magnetic). A ribbon that leaves a stack outside rings that stack red and stays HIS. Then he taps the table's cells to mark them and types the range; a range taken on the counts is named as such |
| `partage` « Le partage » (module 2, window `centre`) | the MEAN and the MEDIAN | the same stacks; a bench of five seats; the pickers holding their sign | he drags the top crate of one stack onto another until every stack is level (7, the mean; he types the sum 35). He drags the pickers onto the bench in order: Lou sits in the middle, the median. With six values, the median lies between two |
| `concours` « Le concours » (module 3, window `comparer`) | COMPARING two series | the Reinettes 6 ; 9 ; 8 ; 7 ; 10 and the Golden 12 ; 4 ; 8 ; 11 ; 5, with the same mean AND the same median, 8; a trophy | he builds each team's ribbon by tapping its lowest stack, then its highest. He drags the trophy of regularity onto a team; dropped on the wrong team, it glides back |

- Beats (`places/common.js` = kit2d `placeKit` + `chain` + `taps`):
  - vivre;
  - dire;
  - prévoir: a stack hidden under a tarp, its height given by the range; a team's mean before it is levelled; the
    median once Zéro brings a sixth value. A miss shows HIS line and how many pickers lie on each side, never the right
    answer, and a new case is dealt;
  - varier: Hugo's range of counts, his median of an unsorted list, his mean alone;
  - écrire: the brevet copy, then the window.
- The fiche's live labs (`labs.js › labOf`):
  - `range`: a sixth stack;
  - `centre`: the mean (≈ when inexact) and the median of six;
  - `compare`: the Reinettes' last stack against the Golden's.
- Lists of values are plain text with non-breaking spaces (`frPunct`), because a list written in KaTeX broke across
  lines.
- The ride, the stage start and the parcel run are kit2d's. The fair's road (« Le monde réglable », kind `scores`)
  stays at `?monde=reglable`.
- Files:
  - in `gameworld/orchardDay/`: `engine.js`; `field.js` (the drawings, plus `sumOf`, `meanOf`, `rangeOf`, `medianOf`,
    `outside`); `art.js` (the hook's picture); `labs.js`; `places/{common,cueillette,partage,concours}.js`;
    `orchardDay.css`; `orchardDay.test.js`;
  - in the lesson: the story `<lesson>/world/story.js`, `world/voice.js`, `world/story.test.js`;
  - the voice: `apps/web/public/sounds/orchard-day/voice/etendue-d-une-serie/` (66 clips, Chirp 3 HD Puck).
- Walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/orchard-day.mjs <outDir>`. `OV_FROM=cueillette`, `partage`,
  `concours`, `rush` or `teacher` starts there; `OV_NOVOICE=1` skips the checks that need the clips.
- Gaps (Planned):
  - no repair card;
  - « Mon labo » keeps the lesson's atelier `series-atelier`; it is not redrawn as an orchard.

## 1. What it is

A student who opens a lesson whose pack names a world enters it: a three.js scene played in a full window with a small
hovering robot. The teacher sees his card instead (`CLASS_SESSION.md` §2).

- Switch: `world: { id, content }` in the lesson's PACK (`lesson.pack.js`, `LESSON_V2.md` §1). Worlds:
  `gameworld/worlds.js › WORLDS` — `divisor-isles` (`divisorIsles/`, the islands and their bridges), `mission-isle`
  (`missionIsle/`, Algerian heritage: no French lesson mounts it), `root-courts` (`rootCourts/`, square courts and their side). A FLAT world (no three.js):
  `slab-yard` (`slabYard/`, « Le chantier des dalles », §2ter-4).
- Mount: `lessons/common/components/LessonIndex.jsx` renders the world for a STUDENT of any lesson whose pack names a
  world, and for the teacher's preview — a teacher or an admin at `?apercu=eleve` OR at the world's own address
  (`?monde=1`, `?monde=<word>`; `lessonEntry.js › teacherInWorld`, owner 2026-12-08); his plain lesson address stays his
  card « Pour le professeur ». `gameworld/LessonGameWorld.jsx` loads the WORLD (one entry per
  world, never per lesson) and the lesson's content (its pack) together, lazily — three.js never enters the entry
  bundle. A world names no lesson. Both are usually on their way before it mounts (`lessons/worldPreload.js`, §1bis).
- A v2 lesson has no module page: its module addresses redirect to the home, which is the world
  (`lessons/common/lessonRoutes.jsx › buildLessonRoutes`, `LESSON_V2.md` §2). A device without WebGL gets a message and
  the way out (`exitTo`).

## 1bis. From the click to the title: ONE loading screen (2026-11-21)

Owner, 2026-11-21: « the user never feels: is there a problem with my laptop or my internet — always display the best
animation that gives peace ». Before: a light spinner, two or three blank light pages, nothing, then a dark screen whose
bar jumped to 70 % and stood still, then a plain line of text. Now `gameworld/WorldLoading.jsx` is the ONLY thing a
student sees between his click and the world's title, whatever is loading behind it:

| Who mounts it | While |
|---|---|
| `lessons/LessonWaiting.jsx` (the route boundary `lessonRouteBoundary.jsx`, the lesson runtime, `lessonRoutes.jsx`) — only when `useOpensWorld(lessonId)`: the pack names a world AND the viewer is a student, or a teacher at `?apercu=eleve` or `?monde=…` (`teacherInWorld`) | the lesson's routes, runtime and home arrive |
| `LessonIndex.jsx`, `classSession/LessonBoard.jsx` | the world's loader arrives |
| `LessonGameWorld.jsx` | the world's code, the lesson's content and the server's save arrive |
| `kit/LessonWorld.jsx` (`over`, then `leaving`: it fades over the title in 0.45 s and lets clicks through) | the 3D scene is built |

What makes five mounts ONE screen, and what a change to it must keep:

- **One clock per lesson, outside React** (`readWorldClock`): a new instance goes on where the last one was. The bar
  never goes back; the drawing's animations start at the phase they had (`--gw-t`, a negative `animation-delay`).
- **It covers the whole window** (a portal on the body, `z-index` of the world's root): the side bar never shows.
- **The bar never stands still and never lies.** `stage` = what really landed, weighted by its size (0 the lesson
  opens · 1 the world is asked for · 2 its light parts are here · 3 its code is here · 4 the scene is built); between
  two stages it creeps toward the next one, slower and slower, and never reaches it by itself.
- **Everything that moves is `transform` / `opacity`**, so it keeps moving while the page is busy building the scene.
- **A wait that lasts is named, calmly**: after 8 s « La connexion est un peu lente. Tout se passe bien, ne ferme pas la page. »; offline, at
  once, « La connexion à Internet est coupée. On reprendra tout seuls dès qu’elle revient. »; after 30 s, or when the load has failed, « Réessaie ».
- **A failed load is tried again by itself, once**: the page is reloaded (at once, or when the connection is back) —
  a second `import()` of a chunk that failed is NOT fetched again by the browser (measured). One reload per lesson per
  two minutes (`sessionStorage`), then the sentence and the button: never a loop.
- The lesson's name is shown without raw LaTeX (`mathToPlain`); its line and the note's line keep their height.
- **Its look is the hub's launch card going on** (owner, 2026-12-09: « the old loading lesson must be replaced by the new
  one, robot on the vélo »; before: a dark blue screen, a gem, three lights turning): the pale burst turning, the
  lesson's name in big letters, Zéro pedalling his cargo bike on a road whose marks run back, « C'est parti ! », then
  the bar and its sentence. Laid out like the card for a 1366 × 768 screen, in a unit `--u` (one design pixel), so it
  keeps its proportions in any window. A load that gave up: he stops, the road stops, « C'est parti ! » leaves. It still
  names no world and no lesson. Reading sizes ≥ 18 px.
- **The title does not change on the way**: the name a launch has just shown — the story's — is handed over by
  `features/hub/useLaunch` (`nameWorldLoading`) and stays the title; without a launch, the first title a boundary knows
  is kept by the boundaries that do not know it (`worldLoadingTitle`; forgotten a minute after it was last read).
- **Light**: React, a style sheet, and two small files of the hub — Zéro's drawing (`features/hub/zeroBike.js`, whose
  `hb-` classes are animated here under `.gw-loading__zero`) and the title's size (`titleSize.js`). Never the hub's
  scenes or its style sheet: this screen is in the entry bundle.

Checks: `gameworld/worldLoading.test.jsx` (the clock, the three states, the look, the title kept); no walk here (the Algerian
`e2e/gameworld-sync.mjs` was deleted). NOT measured: how long the scene's build blocks a weak school laptop, and real timings on a school
network.

## 2. The mathematical idea of the world `divisorIsles`

> The stage table below is the story of the Algerian pilot lesson `qasim-adad-tabii` (an Algerian lesson, not in this
> repository — see the Algerian platform). It shows how a world's mechanic carries a lesson; the rules under it bind
> every lesson.

Between two islands there is a gap of `a` cells. The student carries a mould of length `b` and fires planks of that length:
the scene lays `q` planks one by one and shows the `r` cells left — `a = b × q + r`, written live at the top of the screen.
**The bridge holds only when `r = 0`; otherwise it crumbles.** « b is a divisor of a » is seen before it is named.
The robot's chest screen shows the last remainder.

| Stage | What the student does | Savoir-faire |
|---|---|---|
| 15, then 16 | mould 3 fills 15; the same mould leaves 1 cell on 16; moulds 2, 4, 5 to try | P1 |
| 42 | moulds 4, 5, 6, 7 — 4 is even and fails, 7 is odd and holds | P1 |
| island D | **« Forge ta règle »** (since 2026-11-18, §2sexies): the student forges the rule himself in the mirror of the island — only then tablet 🔑 « Le diviseur par le reste » gives it its name | P1 |
| 48 | mould 6 lays 8 planks; a storm takes the bridge; among 5, 7, 8, 9 one fills 48 « without any division »; on the next island the SECOND forge (the plank's table) → tablet 🗝️ « Le diviseur par le produit » | P2 |
| 120 | moulds 6, 9, 20 | P1, P2 |
| the four guardians | one fact (120 = 6 × 20), four sentences to put the right way round; then the guardians' mirror, the THIRD forge (which number is written first) → tablet 🗣️ | P3 |
| gate dash | eight sentences in the four phrasings, three gates, one right | P3 |
| 7 | nothing on the pedestals fills it; the workshop makes any length 1–9; then the stone's mirror, the FOURTH forge (two planks that hold over every gap) → tablet ⭐ | P4 |
| 756 | the lesson's problem: the student CHOOSES between moulds 32 and 36, types the Euclidean division of the one chosen, sees it built (32 leaves 20 cells; 36 holds with 21 planks), then pays 21 × 1850 | P1, P2 |

**Two results, never mixed** (owner's report, 2026-11-15): after a forge the screen gives the student's PREDICTION its own verdict
first — « ✓ Ta prédiction est juste : il reste 2 cases vides » in green, with the robot cheering — and only then, in a neutral tone, what the mould does
to the gap (« Le moule 5 ne remplit pas 42 : le pont ne tient pas »). A remainder that is not 0 is a fact about the mould, not a mistake: it is amber,
never the red of an error, and there is no buzzer nor shake when the prediction was right (`state.verdict`, `Verdict` in the HUD).

**What to do next is shown IN the world** (owner's report, 2026-11-15): the prompt of the thing the robot can use floats above it
as a big bouncing bubble — « Appuie sur E — Construis le pont avec des planches de 3 » (« Touche ici » on touch), anchored by `Game.placePrompt` — and the forge
platform of the current bridge carries a beacon (light beam, halo, bouncing arrow) as soon as a mould is in hand. The bottom
button stays for thumbs; it is never the only signal.

**Never a prompt that does nothing, never a wrong answer without a next step** (owner's report, 2026-11-15, the Algerian story's island « the last harbour » (in English)):

- a thing the student cannot use yet shows NO prompt (the store of the last bridge stays silent until the island's stone is answered),
  and the beacon stands on the one thing to do now — the question stone first, the platform after;
- the objective at the top names the place and the action (« Va à la stèle de l’île (flèche jaune) et réponds à sa question »);
- a wrong answer on a multi-choice stone is judged choice by choice with the division that proves it (« ✗ 7 = 3 × 2 + 1 — il reste 1 case
  vide », « ✓ 7 remplit exactement 7 : 1 planche »), and the missing moulds are COUNTED, never named (`answerQuiz` → `marks`, `missing`);
- the store states its mission and its three steps on every screen, a mould already tried keeps what it left (« Essayé : 20 cases vides »),
  and each refused division says why in the world's words (`checkDivision`: `long` — the planks overshoot the gap, `sum`, `big`).

Rules kept from the platform's method: the student acts first and a rule is named only on a tablet that opens afterwards (and,
on island D, only after he has forged it himself — §2sexies); the
student announces the remainder before each forge (a right first prediction is a star); all wording is the platform's own.

## 2bis. After the story: « Fiche de connaissances », « Espace d’entraînement » and « La coopérative du verger » (2026-11-15)

The story is played once to UNDERSTAND. Three things let the student come back — before an exam, without replaying it. All three
open from the title screen, so no walk in the world is needed.

### « Fiche de connaissances » — the full page of what the lesson teaches (`KnowledgePage.jsx`)

> **DELETED on 2026-12-09 (owner), removed from the code on 2026-12-10**: the page `KnowledgePage.jsx`, its trainer
> `Trainer.jsx`, their doors (title screen, practice hub, lesson home), the flows `openKnow` / `markRead` / `discover` /
> `trained` / `seal`, the road's station « Cartes lues » and the address `?outil=fiche`. What follows is HISTORY, kept
> for the knowledge DATA it describes (`knowledge`: graph, modules — still read by the revision page, the chapter's
> summary and the teacher's board) — and every later mention of `KnowledgePage` in this file is history too. A student
> revises with the deck (REVISION_PAGE.md §4).

A FULL page (not a card, no scrolling): the lesson's own mind map — the nodes of its `KNOWLEDGE_GRAPH` (definitions,
examples, checks, common mistakes, warnings, the summary) with their labelled links — and, for each rule, the memo sheet
of `LESSON_KNOWLEDGE` (rule, hook, example, trap, exam tip, memory test), both from the file the pack names
(`world/knowledge.js`). **Nothing is retyped: the page imports the lesson's data**, so a
change in the lesson changes the page. Three families of cards, three colours: what to know, what helps, what to beware of.

Gamified, and saved (`know: { read, sealed }`): a card is locked until its key is owned (a rule is named only after it is
discovered), is ticked once read — a common mistake only once the student has uncovered why it is wrong — and a rule is sealed in
gold by its memory test.

**Every kind of card has its icon and its word** (`kit/text.js › TX.know.kinds`: `[icon, word, family]`; the family is one of
the legend's three). A kind with no entry was drawn « • » with no word — 39 cards of the v2 lessons (`relationship`, `method`,
`tip`) until 2026-11-19, when they got `🔑 Règle`, `🧭 Méthode` (core) and `✨ Astuce` (guide). `kit/knowledgeKinds.test.js` reads
every `world/knowledge.js` under `lessons/college` (none today: it then checks every kind of the table) and fails on a `kind` the table does not name: a new kind is added to the
table in the same change. **The map's positions** (`world/knowledge.js › POSITIONS`, percent of the map box) keep every card
inside the box and every link's label between two cards, never under one, at 1366 × 768, 1024 × 768 and 1840 × 900, the
card panel open: a card is at most 15rem wide (8.6rem below 1101 px), so three columns at 17 %, 50 %, 83 % never touch, and a
link joins two rows about 18 % apart (lesson 4's layout, 2026-11-19; its trainer walk checks it — `mapLaidOut`). **The page's
subtitle wraps, it is never cut** (`knowledgeJourney.css`: an ellipsis had eaten its end at 1840 × 900, where the counters show
their words; below 1101 px the page hides it on purpose).

**The discovery JOURNEY « Le voyage de découverte »** (owner, 2026-11-15; rebuilt the same day after « the text is very small ») — the way the
page OPENS until everything is found. It is not a small graph: it is ONE card at a time, large and comfortable to read, in the
middle of the screen (`Journey` in `KnowledgePage.jsx`):

- the card being read takes more than half of the screen, with its explanation, memo sheet, memory test and training on it;
- beside it, the MYSTERY cards of what follows (the lesson's own `reveals`, so the order of discovery is the lesson's order): a tap
  turns one over — it is found (`game.discover`, saved in `know.found`) and becomes the card being read;
- above, the trail of what was found: any card of it can be read again; when a branch ends, the cards that still hide something
  are offered; a locked card (key not owned) cannot turn anything over;
- « La carte des connaissances » shows the thirteen cards and their links at once, and « Le voyage de découverte » comes back: nothing is out of reach.

**The page is scaled to the screen** (`useFit`: designed for 1280 × 720, zoomed up to ×1.8): a big screen gets big text. Measured by
the walk at 1366 × 768 — card title ≥ 34 px, explanation ≥ 22 px, next card ≥ 20 px; at 1840 × 900: 44, 28 and 26 px.

**« Entraîne-toi » opens ON the card, inside the page** (owner, 2026-11-15; `Trainer.jsx`, logic `trainer.js`): a tab of every card, six
questions on the point of that card, in TWO FORMATS that alternate and drift toward the exam so the student adapts to it —
`SESSION = game, game, exam, game, exam, exam`:

- **game format** (dark, the looks of the games): tap the right gate, true / false in one tap — small numbers, mental arithmetic;
- **exam format** (a white ruled sheet, « Question 3 », the exam's verbs — in the Algerian lesson, in English: « carry out the Euclidean
  division of a by b, then deduce », « show that b is a divisor of a, then deduce another divisor », « complete with the
  right phrase », « Vrai ou faux ? Justifie. » (`TRAINER.tfAsk`), « without any calculation, name two divisors ») —
  paper numbers, the answer typed in its own shape (`a = b × [ ] + [ ]`, then « so b [is / is not] a divisor of a »).

**A question may carry a FIGURE** (2026-11-24, carried from the Algerian platform with commit `784f483a`): a kind of
the lesson's `trainer.js` sets `q.figure` on the question it returns — the SAME data as a bank sheet's `statement.figure`
(a plane figure: `points`, `segments` with `label` / `arrows` / `tone`, `ariaLabel`…; or `kind: 'space' | 'chart' |
'tape'`), on any of the three shapes (tap, tf, form) and either format. `Trainer.jsx › QuestionFigure` draws it with the
question by `components/StatementFigure.jsx` — never a second renderer — in a white box (`data-di-tr-figure=<kind>`).
Where: BESIDE the question when the figure is not flat (height / width > 0.45) and no line of the form writes three
fractions (`Trainer.jsx › besideIt`, the question box then says `data-di-tr-q="figure"`), else ABOVE it
(`data-di-tr-q="plain"`) — a chain of three ratios needs the panel's width, a formula never breaks. Its width
(`kit/trainerFigure.js`, the sitting's rule of `sheetFigure.js`): never narrower than `k × --di-min-font` (its smallest
label ≥ 12 px whatever the panel's `Fit` zoom), else its natural width (at most 360), no taller than 220 px
(`TRAINER_FIGURE.tall`); the box's padding (`pad`, 13 px) is outside the drawing. `trainerFigure(fig).fits` says it stays
within the room of a figure BESIDE its question (`TRAINER_FIGURE.room`, a column of 315 × 350 px at its floor: the
question keeps about 250 px of the ~570 px panel), `fitsAbove` within the room ABOVE a question whose form writes three
fractions (`TRAINER_FIGURE.above`, 560 × 260) — a lesson's trainer test asserts the one its question uses (on the
Algerian platform a landscape figure of 340 px beside its question squeezed it into 220 px, the panel zoomed and its
words fell under 12 px; a lesson turns or redraws its figure, never shrinks it below its floor). A question without
`figure` draws exactly as before (`kit/trainerFigure.render.test.jsx`: `decomposer-en-facteurs-premiers` carries none and
draws none). Not yet measured in a browser. **First user: Planned** — no French lesson's trainer sets `q.figure` yet;
the Thalès lesson of the « Les pyramides » world will (written when that world crosses).

A wrong answer gets a HINT first — what the answer gives, never the answer — then, after a second one, the written correction
« Correction » (`check` → `hint`, `fix`). Stars = questions right at the first try, kept per card (`know.trained`). The 13 cards map
to five plans (`PLAN_OF`): by remainder, by product, the four sentences, 1 and the number itself, and a mix for the idea and the summary.

### « Mode papier » — the paper mode (`Paper.jsx`, logic `kit/longDivision.js`; owner, 2026-11-15)

An exam has no music and no gates: it has a sheet, a pen and a method. **Every screen that asks for written work is in paper
mode**: the exam-format questions of the trainer, the calculation steps of the depot, and — in the story — the store of the last
bridge (the only place of the story that needs paper). The game formats stay playful: the contrast is the lesson.

- **Silence**: `game.paperMode(source, on)` stops the music (`audio.setMusic`) while a paper screen is open and brings it back when
  the last one closes; the effects stay. A sign says so — « Mode papier · Sans musique » with a clock that counts UP (`PaperChip`).
- **The pen first** (`PaperGate`): the answer boxes stay closed behind « Prends ton stylo et ta feuille »; the button « J’ai écrit sur ma feuille : je reporte ma réponse »
  wakes after a few seconds, so a reflex tap is not possible. The data of an exam statement are underlined for the student
  (« Je lis et je souligne les données »).
- **How to think, how to write** (`PaperModel`): « Comment l’écrire sur la feuille ? » opens a model sheet — the Euclidean division POSED as
  on paper, one step per tap, each step said aloud (« Dans 59, combien de fois 17 ? … Je soustrais … J’abaisse le chiffre … »), then the check and the sentence
  to write. Above it, the six gestures of an exam answer (`METHOD`): read and underline, find what is asked, choose the rule,
  compute on paper, check, write the sentence.
- **It never gives the answer**: before answering, the model shows a TWIN division (`twin`: same nature, other numbers); only
  after the written correction may the student read « Le corrigé rédigé » of his OWN question.

### « Espace d’entraînement » — the practice space (`KnowledgeMap` in `DivisorIsles.jsx`, logic `kit/ladder.js` + the lesson's `world/practice.js`)

Five nodes in the order of the mind map; 16 levels, 48 ★, easiest first. Each key: two runs of the gate dash, then a field mission
at the depot. The summary node « 🏆 the exam challenge » (the lesson's node; the hub says « le défi du brevet », `KT.map.examLocked`): one mixed run, then three full cases. « Continuer l’entraînement » always proposes the next level.

- **What opens what** (`nodeOpen / levelOpen / nextLevel`): a node opens with its key — earned in the story on this device, or proven
  by the lesson's synced progress (`keysFromModules`), so a new device can revise; a level opens after the one before; the exam node
  opens once level 1 of the four keys is passed. « Recommencer depuis le début » restarts the STORY only (`keysEver`, `practice`, `know` stay).
- **A key's name comes after him** (2026-11-19, « no rule is told … only then its name »): a node whose key he does not hold
  shows the lock and `KT.hidden` (« ? ? ? ») — never the tablet's title (`rules[key].title`), in the node or in its side panel,
  and its levels are listed by number only, without the lesson's level names (`text.levels`). Once the key is held, the name
  appears. The summary node « the exam challenge » is not a rule and keeps its name. The same guard holds on « Ma progression » (a row not
  earned), on the end card's key tooltips and in the knowledge journey's trail (a card turned over whose key is not held).
  Enforced in `kit/PracticeHub.jsx`, `kit/Spaces.jsx › ProgressPage`, `kit/End.jsx`, `kit/KnowledgePage.jsx`; tested by
  `kit/lockedNames.render.test.jsx` (the Algerian per-lesson hub walks that also asserted it were deleted). Not covered: the map's
  ROOT (`practiceMap.root`, the lesson's title) and its edge labels are lesson data shown from the first screen — they must
  name places of the story, never a rule.
- **The gate dash is MENTAL ARITHMETIC** (owner, 2026-11-15, after questions no teacher could answer in the time of a gate): every
  number to work with stays inside the multiplication tables — `MENTAL`: a ≤ 100, a divisor or a factor ≤ 10 — and the slowest
  gate leaves 5 seconds. A test enforces it on every generated wave. Bigger numbers belong to the cases of the depot and to the
  exam format of the trainer, where the student has paper.
- **A run**: 6 gates, 3 shields, stars = shields left, points with a streak bonus. Questions are GENERATED (`makeRun`, nine
  kinds; `isRight` is the one definition used to build, judge and test). A wrong gate STOPS the run on a card — the chosen number
  with the division that proves it, the right one with its own — and a question of the same kind is added.
- **A wave the lesson writes itself** (2026-11-18): the world's `strings.js` writes the sentence and the guidance of the types it
  knows (`missing`, `divides`, `multipleOf`, `remainder`…). A lesson whose rule needs another sentence gives the wave a type of
  ITS OWN (judged by its own `isRight`) and carries the words as data: `say` (the sentence, `$…$` for maths, LaTeX with two
  backslashes) and `why: { right, wrong: { [gate]: line } }` (one line per wrong gate). `waveSay` and `explain` fall back to
  them for any type they do not know. Reference: `khawass-qawasim/world/practice.js` (in English: « a number that divides $21 + 35$ », « a common
  divisor of 21 and 35 », « a number that divides the remainder of 42 divided by 12 »: the right gate is the common divisor, the wrong ones divide only one
  of the numbers).
- **The rule is never far**: « La règle » during any run or case (it pauses), « Rappelle-moi la règle » on every guidance card, and the rule
  shown by itself after two mistakes. It is always the rule the CURRENT question uses.
- **Savoir-faire**: a run of the gate dash writes no evidence; see §4 for what does.

### « La coopérative du verger » — the real-world game (`cases.js`, `Depot.js`)

The student runs the packing depot of a cooperative (boxes of apples, bottles of apple juice, eggs — a 3D island far from the archipelago). Its prices are French (2026-11-23: an empty crate 2–5 €, a tray of eggs 1–25 €, a day's rental of a small truck 150–250 € — the Algerian amounts were dinars; `cases.test.js` pins the ranges). A level is
a short day of ORDERS; an order is a real case solved in one to four STEPS. After a step **the depot packs for real what the student
decided**: crates appear one by one, the equality `n = b × q + r` follows, and what does not fit stays on a red mat — or the last
truck stays half empty. Seven kinds of order, one per idea:

| Mission | The case | Idea |
|---|---|---|
| `fit` | which crate leaves nothing on the floor? | divisor by the remainder |
| `count` | the client wants q equal full crates: what capacity? | divisor by the product |
| `orders` | one crate size in stock, three orders: which one can go? (worded in the four phrasings) | the four sentences |
| `special` | an order no usual crate fits: the two packings that always work | 1 and the number itself |
| `day` | one day, three orders: `cost` (two crate sizes, the invoice), `profit` (which tray earns more), `trip` (the remainder MEANS one more truck) | exam case |
| `share` | another world — see below | exam case |
| `tiling` | another world — see below | exam case |

**Three worlds, three real stories, each carrying a value** (owner, 2026-11-15) — the cases of the summary node are not all at
the depot (`WORLD_OF` in `cases.js`, scenes in `Depot.js` and `Worlds.js`, one contract: `setOrder / runSim / clearSim / ship`):

| Level | World | The story | The value |
|---|---|---|---|
| exam 2 | « La coopérative du verger » (`day`) | a whole day: the invoice (`cost`), the best packaging (`profit`), the export trucks (`trip`) | honest accounts |
| exam 3 | « Le goûter entre amis » (`share`) | crêpes shared between a child and his friends: what is left on the tray, then how many children share them with nothing left | fairness — nobody takes more than the others — and generosity: he invites the neighbours |
| exam 4 | « Le chantier du carreleur » (`tiling`) | a tiler lays a corridor: the tile that covers it without a cut, the whole floor, the boxes to buy | work done properly — no tile cut, no gap — and no waste: not one box too many, the spare tiles kept for repairs |

A value is part of the SITUATION (it is what makes the remainder matter: an unfair share, a tile to cut, a box wasted), never a
sentence added on top. No person is drawn: the friends are their plates and names, the tiler is his tools. A step never asks for
a number the world has just shown by packing.

**« Astuce » — a calculation shortcut after the answer** (`kit/tips.js`; owner, 2026-11-15): when a clean one exists for the numbers at
hand — lean on a round product, as in 180 ÷ 19: « 19 × 10 = 190, puis 190 − 19 = 171 ; de 171 à 180, il reste 9 : le reste est 9 »; a rule of
divisibility (digit sum for 3 and 9, last digit for 2, 5, 10); a product split in tens and units for an invoice. It is shown ONLY
after a right answer or the final correction (before, it would give the result away), and the function returns null when no
shortcut is clearly simpler: a tip that confuses is worse than none. The tests re-compute every equality a tip writes.

**Everything a step needs is on its screen** (owner, 2026-11-15 — the platform's « no back-and-forth » rule, applied to the cases):
the order card carries, under the story, the lines of what is known NOW — the data of the story and the results the student has
already found in this case (`facts(order, step)`: « Longueur du couloir : 300 cm », « 300 = 25 × 12 + 0 : 12 carreaux par rangée », « Total : 4 × 12 = 48 carreaux »).
A result appears only once it is found. The world keeps what was built too: after a mistake and « Je réessaie », the wrong
attempt is cleared and the last right construction comes back at once (`caseRun.keep`, `resumeCase`). A test checks, for every
step of every case, that each number the answer needs is in the facts, the prompt or the options.

**Going back** (owner, 2026-11-15): every answer of the day is kept, right or wrong (`caseRun.log`, published as `depot.history`).
Above the current question, the steps already done are chips — « Calcul 1 sur 2 » (`TX.depot.step`) — and a tap opens that step again, READ-ONLY: its
question, each answer the student gave as he gave it (`answerParts`: the option chosen, or the whole template with his numbers),
why a wrong one was wrong, the shortcut, and the facts as they were at THAT step. « Retour à ma question → » returns; the current step's
boxes are only hidden meanwhile (the paper gate is not asked twice). The trainer of the knowledge page does the same: its six
dots are buttons, an earlier one shows the statement, the answers given (`answerLabel`) and the correction.

`judge(order, step, value)` is the one place that says whether a step is right and, when it is not, WHY — **by what the answer
produces** (« 96 = 9 × 10 + 6 : il reste 6 boîtes par terre »), never by giving the answer. An order pays a sum, less a part per mistake;
three mistakes end the day. Money is written in euros through the web's one helper (`utils/money.js › formatEur`,
« 320 € », « 4 500 € »; `cases.js › eur`).

## 2ter-2. A second world: « L’île des missions » (`gameworld/missionIsle/`, 2026-11-20)

The world of a unit's LAST lesson on the Algerian platform (its plan, built on the integration situation of the Algerian end-of-collège exam, was deleted on
2026-11-22: `git show 049380e:docs/reports/INTEGRATION_LESSON_PLAN.md`; no French lesson mounts it: the founder deleted
the end-of-unit lessons on 2026-12-10). It extends the same runtime
(`kit/WorldRuntime.js`) and the same shell (`kit/LessonWorld.jsx`), and is registered in `worlds.js › WORLDS`
as `mission-isle`. What differs from « L’archipel des diviseurs »: one island (the oasis depot, `divisorIsles/Depot.js`, the
only file it takes from the other world), no road, no key, no title screen, the robot does not walk — the phase is
`home` (the lesson's missions, the exam door, the recap, drawn by `MissionIsle.jsx › Home`) or `mission`. The kit's
doors it has no use for lead home (`openMap`, `closeMap`, `roam`, `quitSitting`). A mission is DATA of the lesson and
is played by `gameworld/missions/MissionRunner.jsx`, ONE engine for every mission (step kinds `data`, `goal`, `tries`,
`connect`, `plan`, `work`, `review`; `resume` for a mission left half-way); the
scenes are the depot's (`runLots`, `runPairing`, `setPlot` / `runRing`). A new SCENE is added to the depot only when a
family of situations needs it. Text on this world's screens is never under 18 px.
Its home has a third door when the lesson gives `lesson.endless` (`{ title, say, levels, gates, round(level, rand) }`):
the unit's ENDLESS GAME — lesson 1's gate run design for design (rail of light, arches, board, camera, `di-dash`
screen), with no end and faster — the phase is `run`; the lesson gives
the rounds (an order, three options, one right, a fact per wrong option), the world runs them and keeps the best score.

## 2ter-3. A third world: « Le palais des dalles » (`gameworld/rootCourts/`, 2026-11-21 — BEING BUILT, not validated)

Built for the Algerian unit on square roots (why this mechanic: `docs/reports/ROOTS_WORLD_PLAN.md`); planned here for
« racine carrée » (3e, plan §8). It extends the same runtime (`kit/WorldRuntime.js`) and the same shell
(`kit/LessonWorld.jsx`) and is registered in `worlds.js › WORLDS` as `root-courts`. The examples below come from the
Algerian lessons `jidhr-tarbii` and `natiqa-ghayr-natiqa` (Algerian lessons, not in this repository — see the Algerian
platform).

**A level of the practice ladder is played on the kit's rail** (`Game.startPractice` → `kit/GateRun.js`): the lesson's
ladder (`kit/ladder.js`) makes the waves; a wave carries what the rail shows — `say` (the order), `tex?`, `gates` (three
numbers or short strings; « p/q » is drawn with a real bar), `good`, `why: { right, wrong: { [gate]: fact } }`. Three
hearts; the stars of a level are the hearts left; the result is the kit's `result` overlay (`endPractice`),
« Rappelle-moi la règle » the kit's `rule` overlay (`showRule` / `closeRule`).

**The lesson's final mission** (`story.mission = { prompt, title, lead, lines(), check(values) → 'ok' | a FACT }`) waits in
the pavilion of the last terrace, under the column of light: one written problem on a wide card (`RootCourts › Mission`,
the kit's `UseLines`, its lines one under the other, each box named by the words beside it). « Vérifie » answers with a
fact of the world about the first line that does not hold yet; solved, it is kept (`flags.mission`) and the story ends.

**The mechanic** (`rootCourts/logic.js` is its law, pure and exact — fractions of BigInt; a number is TEXT everywhere
else: « 30 », « 5,47 », « 49/64 »; since 2026-11-24 its exact numbers are the kit's `kit/exact.js`, which
`rootCourts/logic.js` imports and re-exports — `read`, `write`, `tex`, `compare`, `equal`, `square`, `times`, `minus`,
`magnitude`, `approx`, `isDecimal` — so its readers keep importing them from the world):

- a TERRACE of the ksar holds square COURTS; a court's area is written on its gate, in tiles;
- at a court's corner post the student takes the ROD (`E`) and walks along the wall with ← →: **his walk is the
  length** — mark by mark of the rod's dial (« 1 », then « 0,1 », « 0,01 » when the story opens them; the longer he
  holds a key, the faster the marks go by). The world builds a square PLATFORM on the rod, hovering over the court;
- `E` lowers it. A rod of whole tiles first asks how many tiles the platform will cover (typed; a right first
  prediction is a star). Then the world answers: the platform **RIDES** (it covers the court exactly) and flies him to
  the terrace the court leads to; or it leaves a **BAND** (amber, its area written); or it **JAMS** on the rim (violet,
  what sticks out written). A band and a jam are FACTS, never « wrong »: no red, no buzzer;
- when the story allows it (`story.canClamp`), the rod is **CLAMPED on the wall**, corner to corner: `wall(a)`, a
  length that may have no number — the platform built on it rides.

**A rod** is `{ q: '5,47' }` or `{ root: '30' }` (a wall); `outcome(rod, area)` → `{ kind: 'ride' | 'band' | 'jam',
covers, diff }`. The ten digits a calculator shows for the side of the court of 30 leave a band of
0,000000000565919375 tile: nothing is ever compared by a float.

**The ground of the runtime is flat** (the robot stands at y = 0): the terraces float at one height, like the islands,
and a platform that rides FLIES. A ridden platform stays as a shuttle between its court and its pad on the terrace it
reached (`E` on it): this is how he walks back (§2ter-1).

**The story is the lesson's** (`lesson.story`, played by `rootCourts/Game.js`; its header lists every field):
`terraces: [{ id, name, at: [x, z], courts: [{ id, a, to, steps?, unit?, predict? }], feature?, decor? }]`, `end`,
`complete`, `text`, and the hooks `objective(game)` (the WHOLE instruction), `recall(game, terraceId)`,
`onArrive(game, terraceId, first)`, `onVerdict(game, court, row)`, `afterKey[key]`, `pendingForge`, `featureOpen`,
`courtOpen`, `canClamp`, `stepsOf`, `release` (after a band or a jam, the story may take the rod back to its post — the first court does it once a band AND a jam are seen, so that the student is never left holding a rod on a court that has nothing more to give). The student himself puts the rod down WHENEVER he wants, at any length and without lowering anything: the key X or the button « Pose la toise » beside the rod's length (`Game.putDown`) — owner, 2026-11-21. A `feature` is a thing of the terrace that opens the forge of a key: the `mirror`,
a `calculator` (its ten digits on its screen), the two `stations`. `complete: false` — the story is not the whole
lesson yet: its end does NOT mark the lesson's modules done.

**The terraces stand in ONE line, on the axis that goes into the screen** (owner, 2026-11-21: « like the first world »):
`at: [0, -46 × k]` in the order he meets them; a long flight (back to the first terrace, or over three of them) rises
higher so that it passes over the terraces between.

**A view that follows him in every direction — the kit's `freeLook()`** (owner, 2026-11-21): a world that returns
`true` gets clock controls instead of « forward / turn round »: the arrows are the hours of a clock laid on the ground,
twelve being the world's `heading()` (up 12, right 3, down 6, left 9, two keys together the hour between). The robot
walks that way and the lens swings to look along it; the clock does not turn with the lens, so a key held keeps one
direction. `steers()` says when the keys walk him (false while the world reads them for a gesture of its own — here,
while he holds the rod); `lookTo(angle)` turns him at once (on arriving, after a fall). ON in « Le palais des dalles » only: the
worlds of the islands keep « forward / turn round » until the owner asks, because every walk of their lessons steers
with it and would have to be re-run.

**The other way to read the keys of a free view — `turnKeys()`** (2026-11-24, carried from the Algerian platform with
commit `784f483a`; there the owner said of the clock « when I press right he goes left » and « one click turns him by
5° »). A world whose `turnKeys()` returns `{ step, rate, delay }` (degrees, degrees a second, seconds) gets HIS OWN
facing instead of the world's clock: ← → TURN him — one press (a key, or the touch stick pushed aside) turns him by
exactly `step` degrees at once, a key held keeps turning at `rate` after `delay` seconds and, let go, he rests on the
nearest step (a tap never overshoots) —, ↑ walks him forward along where he faces, ↓ back (at 0,6 of the pace). The
lens stands behind him and turns with him, so right on screen is always his right. Pure part: `kit/steer.js` —
`steerAngle(twelve, ax)` (the clock, the default), `onStep(a, step)`, `turnStep(t, x, dt, turn)` — tested in
`kit/steer.test.js`. The default `null` keeps the clock of « Le palais des dalles » unchanged. Why the clock can betray
him: its twelve is the WORLD's heading — once the lens has swung round behind him (he walked back, or a framing turned
it), → still means the world's three o'clock, which is then his left. No French world returns a `turnKeys()` yet: its
first user, the « Les pyramides » world (5° a press), is **Planned**.

**The building yard — the root's own gesture** (`terrace.yard = { crates: ['9', '25'] }`, owner 2026-11-21 after a
brainstorm): on a court he picks a LENGTH and the world answers an area (that is squaring); the yard goes the other way.
A crate holds loose tiles; he takes the rod at the yard's post and walks, and the tiles are laid as a square, row by row,
while the crate's label counts what is left. « Fixe le carré — côté s »: the crate is empty and no cell is open (the kerb rises,
the plaque is written) — or tiles remain — or cells stay open, shown as violet holes. A yard is driven by the rod as a
court is (`hold.court` is the yard) but it is not a court: nothing rides it, it joins no evidence, no star and no
travel (`game.yards`, `flags['yard:<terrace>']` = crates built). The story decides what waits for it (`story.yardOpen`,
`story.onYard`): in `jidhr-tarbii` the court of 30 opens after the crates of 9 and 25.

**A feature that calls him stands under a column of light** (owner, 2026-11-21): while a terrace's feature is open and
not done, a column of light from above and a ring on the ground mark it; `feature.beside: '<court id>'` places it beside
the court it speaks about instead of the terrace's front right. In `jidhr-tarbii`, back on the court of 30 with the fine
marks, the longest rod of two decimals that still leaves a band (5,47) is the stage's goal: the robot says so, the rod
returns to its post (`story.release`), the court's lamp goes out and the calculator lights up (`flags.near`).

**The count, the two sides, the key** (owner, 2026-11-21: « the gate shows the result then asks the student for it — a
stupid activity »): the world never asks a number it is about to show — the typed prediction of a platform's tiles is
GONE. When he lowers a platform set on a WHOLE mark (up to 20), the lens rises over the court and looks straight down,
the tiles of the platform light one by one from the corner post while a counter runs at the top of the screen
(`state.count`, `[data-rc-count]`; slow at first, then faster — `Game.countCells`), the last number stays written on the
platform, and only then is the product written. While he pulls the rod its length is written on BOTH sides of the
square (the bar and its label along the side wall too). A platform that rides gives THE KEY OF THE COURT: a golden key
turns in front of him, « Prends la clé de la salle » (E, `Game.takeKey`), and only then does the platform carry him on. After a
reload the key is not shown again: the platform waits and E boards it.
Each counted tile carries its NUMBER inside it (one canvas laid over the platform, `Game.cellNums`) and sounds a note that
climbs with the count. A court declared `hide: true` shows « ? » on its gate and in the HUD until the count of a platform
that rides has ended — then the gate writes its area (`Game.reveal`); a band or a jam on such a court is said without a
number. Lesson 1 hides its three discovery courts (16, 36, 100); a court he must ride FROM its area (30, 49, 196) shows it.
The count is cleared when the verdict is written (the instruction comes back); the ride is SAVED before the key is taken
(a reload with the key floating keeps the ride); the robot's answer to a guess is never covered by « C’est parti ! »; a fact of
the rail (`why`) and a tap answer of « Entraîne-toi » are drawn through MathText / a stacked fraction — never « p/q » as text.
Known: on a terrace of five courts not every gate is in view on arrival; the E bubble over the key hides the gate that
has just written its area.

**A terrace of several courts** (added for lesson 2, 2026-11-21 — a court's data: `{ id, a, to?, steps?, ask?, seal? }`):
- a court WITHOUT `to` flies nowhere: its platform rides and stays; the ONE court of a terrace that has `to` is its way
  out, and its platform waits on its court until every other open court of the terrace is done (then E boards it);
- `seal: true` — the court may be CLOSED: once a band and a jam are seen on two NEIGHBOURING marks of the terrace's
  finest dial (`steps.at(-1)`), no mark of that dial rides it; the world says so, takes the rod back, writes
  « Aucune graduation ne monte » over the court (`game.sealed`, `story.onSeal`). A court is DONE when it rides or is closed
  (`Game.courtDone`): that is what opens travel and puts its lamp out;
- `ask: 'rides'` — before his first try the court asks « will a mark of this terrace ride it? » (`overlay: 'guess'`,
  `[data-rc-guess="yes|no"]`, `game.guess`); when the court is done his word is compared with the fact (three stars
  when they agree);
- a court smaller than three tiles a side is drawn with bigger tiles (areas like 0,49 or 2,25 stay readable). The 3D
  world shows DECIMAL areas and marks only: a fraction is drawn with a real bar in the 2D screens (forges, trainer, board).

**The game holds the order** (owner, 2026-11-21): a platform that waits flies him to another terrace only when the
terrace he stands on is FINISHED — the story asks nothing more there and none of its courts waits to be ridden
(`Game.mayTravel`). On the last terrace everything is finished: he roams freely.

**A course of gates on a terrace** (`feature: { kind: 'run' }`, owner 2026-11-21): a gate of light that opens the lesson's
`run` on the kit's rail (below). The story decides what waits for it (`game.flags.run`, set when the course is passed
whole): in `jidhr-tarbii` the court of 100 opens after « the race of the squares » (in English) (fourteen gates: 1 × 1 … 10 × 10, then
2 × 2 × 2 … 5 × 5 × 5; `world/run.js`).

#### The kit's « Mes règles » — a rule stays within reach, in EVERY world (owner, 2026-11-21)

The top bar of every world shows the button « Mes règles » (`[data-di-rules]`) as soon as the student owns one rule. It opens
`RulesSheet` (`kit/Tablet.jsx`): every rule he owns, one tab each, his own forged sentence above its name
(`game.openRules()` / `closeRules()`, overlay `{ type: 'rules' }`; it opens while he plays or from the title screen).
When he closes a tablet he has JUST received, the card shrinks and flies to that button, which then beats
(`Tablet › flyToRules`): he sees where his rule went. No motion for `prefers-reduced-motion`.
The older keys pill of the top bar still opens the practice hub.

#### The kit's gate run — `kit/GateRun.js` + `kit/GateRunHud.jsx`

The rail of light (the robot on its board seen from behind, three arches, ← → for the lane, Space pauses, three hearts)
is a kit part since 2026-11-21: it names no world and no lesson. A world owns one `GateRun`, passes it its runtime hooks
(`stepWorld`, `lanesLive`, `robotPose`, `cameraShot`, `dispose` — listed at the top of the file) and draws
`<GateRunHud run={s.run} game={game} content={…} />` over everything while `state.run` is set. The lesson gives the
content: `{ levels, gates, round(level, random, n) → { ask, tex?, options × 3, right, why × 3, seconds?, figure? }, total?, text }`.
**Where the messages stand while he walks** (owner, 2026-11-27: « they hide the way of the robot », « it must not hide
the robot itself »). The middle of the screen stays free. The instruction keeps the top. With a mouse and keys the « E »
prompt is written at the bottom centre (`.di-act`) and steps to Zero's side when he stands there
(`WorldRuntime.dodgeHero`, `--dodge`); over the thing to use only a small « E » key floats; Zero's sentence rises above
his head (`--lift`). A world gives what it has just answered in its `Fact` slot (`LessonWorld.jsx`): it stands on the
left edge. On a touch screen the bubble over the thing and the thumb's button are unchanged.

**A round that names points carries `figure`** (2026-11-25, owner: « the questions in the river need a schema that show
A B C »): a GeoFigure spec, published as `state.run.figure` (null without it — a world without figures is unchanged) and
drawn by the HUD with the practice space's `components/StatementFigure.jsx` in its own light panel `data-gr-figure`, while
the order is up (`go`, `paused`) and beside the fact (`hit`): on the inline-start side (the right in Arabic, the left in
French), 16 px from the edge, its top at 16 rem — under the order's card, away from the buoys and the arrows —, at most
306 × 360 px (`kit/trainerFigure.js › RUN_FIGURE`, `runFigure`: never under its 12 px label floor); the fact card is held
to 44 rem beside it. On the Nile the lessons build it with `nilePyramids/figure.js › buoyFigure` (the order's letters, the
lengths given, « ? » on the asked one, the chevrons; turned, or its free angle narrowed, until it fits), in their
`run.js`; a buoy of k only (no point) has none.
Without `total` the run ends with the last heart; with `total` it is a COURSE that ends after that many gates
(`won`). A gate that was not the right one shows a FACT (`why`), never « wrong ».

**Two options of the run** (2026-11-24, carried from the Algerian platform with commit `784f483a`; `kit/GateRun.js`
lists them at its top). A world that passes neither keeps the rail of light and its rules unchanged
(`kit/gateRun.test.js` pins the scene and two scripted runs by fingerprints taken before the options; `rootCourts`
passes none, `divisorIsles` has its own rail):

- `skin: { name, track(), rider(), gate(lane), lanes?, labelY?, bob?, lead?, camera?: { back, up, ahead, look } }` — the
  WORLD's meshes in place of the rail, the hoverboard and the arches. `track().userData.flow(step, dt)` scrolls what
  passes by and `userData.tick(dt, t)` animates; `rider()` is built along +z, its origin where the hero stands,
  `userData.deck` the height of his feet; `gate(lane).userData.dress(state)` gets `'idle' | 'taken' | 'picked' | 'right'
  | 'other'`. `lanes` is the spacing (2.5 on the rail), `labelY` the height of the numbers (4.3), `bob` the swell of the
  rider, `lead` how far ahead a gate and an obstacle are DRAWN when they reach him (a prow meets its buoy; 0 on the rail;
  the judging does not move). The HUD gets `gr-run--<name>` and `data-gr-skin` (`GateRunHud.jsx`).
- `hazards: { mesh(), every?: 1, cost?: 1, react?: 0.9 }` — one obstacle in one lane, HALFWAY between two gates
  (`hazardPlan`): any lane, the right one included (where it sits says nothing of the answer), never closer than `react`
  seconds to a gate, none if the speed forbids it. In his lane it costs `cost` hearts and shakes the rider
  (`game.shake`); the gate and its question never change; the last heart ends the run as lost, and « again » restarts
  the leg. `state.run` carries `hazard` (its lane, null once passed) and `bumps`; the HUD shows them as
  `data-gr-hazard` / `data-gr-bumps`, shakes the hearts and shows `text.bump` if the lesson gives it.
- `railSpeed(level, score)` is exported: the rail's own pace, for a world that sets its own pace for one kind of run
  only.
- For a walk, in development: `window.__gateRun` → `{ skin, lane, hearts, bumps, speed, gate: { n, dx, s }, hazard:
  { lane, dx, s } }` (metres and seconds ahead of him — never the right gate). The walk library plays it in
  `e2e/lib/lessonWalk/gateRun.mjs` (§5).

No French world passes `skin` or `hazards` yet. Their first user — the felucca of « Les pyramides » on its river, with
crocodiles (`riverRun()`) — is **Planned**: it crosses with that world.
**Not yet migrated:** the endless run of `missionIsle/Game.js` (« the number race » of the Algerian lesson) still carries its own copy of this engine (the kit's was
extracted from it, line for line); it moves to the kit when the owner says so. `divisorIsles/Game.js` has the first run.

**The files** (`rootCourts/`): `logic.js` (the law), `Game.js` (the mechanic), `scenery.js` (what is drawn in 3D: a
terrace with its parapet, towers and palms, a tiled court with its ruler and gate, the platform, the pad, the mirror,
the calculator, the stations, the pavilion), `strings.js` (the world's sentences; `tiles` agrees « dalle » with its
number), `RootCourts.jsx` + `rootCourts.css` (the HUD: the instruction, the rod in his hand with the dial's marks, what
the platform did; the prediction card), `courtParts.jsx` + `court.css` (THE 2D drawing of a court, `Court`, used by the
mirror and the experiments: to scale, cut tiles, blocks above 150 tiles, a sub-divided tile under one tile, a
MAGNIFIER when the band is too thin to see — the exact difference is always written), `ruleForge.js` (what a case is:
`caseOf`, `caseId`, `evidenceOf`, `courtPool`, `COURT_TEXT`), `forgeParts.jsx` (`Mirror`, `Line`, `beats`),
`Inquiry.jsx` and its three kinds:

| Kind | The rule it finds | What the student does |
|---|---|---|
| `calc` | the exact length of a side against what a calculator shows (a comparison of candidates, none of which is the length) | rods lie ready on a rack — a whole number, a decimal, the calculator's ten digits (a drawn calculator); for each he says BEFORE whether it rides; the platform comes down on the court and the band or the overhang is written exactly; when it is too thin to see HE presses « Agrandis » (×10 a press) until he sees it; the rows stay in a table. Last, he clamps the rod on the wall: it rides, and its cell is « ? » — a length with no number |
| `roundtrip` | two operations that undo each other | two stations, « build a court » (a rod in, a court out) and « take the side » (in English; the lesson's words) (a court in, a rod out); for each journey of the spec (a wall, a number, a walk to the LEFT of the post, a chain of three) he TYPES what will come out before the station runs — a plaque, or a rod (a number, or « the side of the court whose area is [ ] »); the station runs and shows the fact; the journeys stay as strips |
| `chase` | a pursuit that never closes: the side of a court whose area is not the square of a fraction is written by NO fraction (added 2026-11-21 for lesson 2; no lesson uses it yet) | a court of `a` tiles and a list of fractions p/q, better and better (the spec gives them). For each, the rod p/q over its real bar beside the court; he PREDICTS « Une bande » / « Elle coince » / « Elle monte »; the platform comes down (drawn to scale, a magnifier on the far corner when the gap is too thin: its power of ten written) and the card writes the fact on ONE common denominator — p × p small tiles of side 1/q against a × q × q (7/5 on 2: 49 against 50) and the sign between them; every fraction stays in a table. Last, ONE question to observe: in how many did it ride? (0 / 1 / all) |

**Spec shape of `chase`** (`rootCourts/chase.js` + `InquiryChase.jsx`, styles in `inquiry.css` « chase »; the conventions
of the spec blocks of §2sexies: `T` = `spec.text`, the lesson's words; a `T.x(…)` returns a string that MAY hold `$…$`
(MathText) unless marked « plain »; the kind itself writes no word — `inquiryChase.render.test.jsx` renders every stage
with Latin tags and fails on one Arabic letter, and reads the two source files):

```js
// chase — logic: chase.js › chaseFact(a, 'p/q') → { p, q, a, kind: 'band'|'jam'|'ride', platform: p×p, court: a×q×q,
//         gap: |court − platform| (small tiles of side 1/q), covers, diff (the same in whole tiles) } — BigInt, as text
{ kind: 'chase',
  a: '2',                                    // a whole number, 1 … 400 (a square is allowed: then a fraction may ride)
  fracs: ['3/2', '7/5', '17/12', '41/29', '99/70'],   // 1 … 6 fractions « p/q », p ≥ 1, q ≥ 2, kept as given (6/4
                                             //   counts small tiles of 1/4); refused: a number of more than 8 digits
                                             //   (p, q, p×p, a×q×q, the gap), or a card formula wider than 10.8 em
                                             //   (chase.js › lineEm: digits of « a × q × q = C » ≤ 14)
  text: {
    // every function below receives ARGS = { a, i, n, p, q, rodTex: '\\dfrac{p}{q}', perTile: q×q } — the fraction on
    // screen (at the closing question: the last one)
    lead: (ARGS) => …, goal: (ARGS) => …,    // the question; the goal (in the 🎯 frame) — both MathText
    ask: (ARGS) => …,                        // before each platform comes down — never the fact
    sayBand, sayJam, sayRide,                // plain — the three predictions (« Une bande » / « Elle coince » / « Elle monte »)
    rodName, platformName, courtName,        // plain — the card's labels (≤ 8 characters)
    smallTile: (ARGS) => …,                  // beside the drawn small tile: « a small tile of side $\\dfrac{1}{5}$ … » (in English)
    unit: (n) => …,                          // plain — the noun after a whole number of small tiles, agreed (≤ 12 chars)
    unknown,                                 // plain — in place of the numbers before his prediction (« ? »)
    fact: ({ ...ARGS, ...row }) => …,        // after the platform: row = the result row below (kind, platform, court,
                                             //   gap, predicted, right…) — a miss is answered by the fact, never « faux »
    colRod, colPlatform, colCourt, colFact,  // plain — the table's headers (two lines at most in 6.2 / 10.4 rem)
    band, jam, rides,                        // plain — the chip's word (≤ 5 characters), followed by the gap
    next,                                    // plain — after each fraction (the last one leads to the question)
    countAsk: (ARGS) => …,                   // the closing question: in how many did the platform ride?
    countNone, countOne, countAll,           // plain — its three taps
    countFact: ({ ...ARGS, said, tapped, rides, n, right }) => …,   // after his tap: what the world counted
    done,                                    // plain — the last button
  } }
// result: { rows: [{ i, frac: 'p/q', a, s: { q: 'p/q' reduced }, kind, p, q, platform, court, gap, covers, diff,
//                    predicted: 'band'|'jam'|'ride', right }],
//           count: { said: 0|1|n, tapped: '0'|'1'|'all', rides, n, right } }
//           (a row is a case of this world: `ruleForge.js › caseOf(row.a, row.s)` reads it; `s` keeps the fraction)
// stages: say → build → seen → (next fraction: say …) → count → counted → done
// hooks:  data-iq="chase", data-iq-stage, data-iq-area, data-iq-i, data-iq-p, data-iq-q, data-iq-progress="tried:n",
//         data-iq-say="band|jam|ride", data-iq-next, data-iq-count="0|1|all", data-iq-fact, data-iq-ask, data-iq-goal,
//         data-iq-court=<a> (+ -rod, -stage say|build|done, -kind), data-iq-band / data-iq-over=<gap>,
//         data-iq-lens=<k> (the magnifier ×10^k), data-iq-frac="p/q" (every fraction drawn over its bar),
//         data-iq-smalltile=<q>, data-iq-platform / data-iq-courtline=<whole number> ('' before the fact),
//         data-iq-relation="band|jam|ride", data-iq-table=<rows>, data-iq-row=<i> data-iq-row-kind,
//         data-iq-cell-platform, data-iq-cell-court, data-iq-cell="band|jam|ride"
//         window.__inquiry = { kind: 'chase', a, i, n, stage, frac, rows }
```

Its screen at 1366 × 768 (`chase.js › CHASE_LAYOUT`, a budget checked by the render test — never yet measured in a
browser): the court 14 rem high with the card of numbers beside it, then the question, the buttons and the fact; the table
(27.2 rem) on the left, six rows at most. Where he is in the list is a row of dots (never « 2 / 5 », which would read as a
fraction there). Sounds: `pick` (his prediction), `sweep` (the platform comes down), `gate` / `plank` / `hit` (it rides /
leaves a band / jams), then `key` or `fail` (his prediction against the fact, heard); the count: `pick`, then `key` /
`fail`; `ui` on « next ». Tests: `chase.test.js` (the two whole numbers and the fact for √2's five convergents; every a
from 2 to 20 that is not a square, five fractions each, against `logic.js › outcome`; no fraction p/q with q ≤ 400 rides
such a court, while on a square court the right one does; the magnifier; the refused specs; the reducer played through
with predictions that do not match, every road), `inquiryChase.render.test.jsx` (every stage, the fact never before the
prediction, no « p/q » as text, no word of the rule, the layout budget, ≥ 18 px). The walk's player:
`e2e/lib/lessonWalk/worlds/rootCourtsExperiments.mjs › chaseExperiment` (to register in `experiments.mjs › EXPERIMENTS`
as `chase`).

**Two things this world asked of the kit** (both generic): `lesson.notYet` — a lesson being built names the doors it
has not got yet (`map`, `know`, `progress`, `lab`, `launch`, `sitting`, `test`): `kit/Title.jsx` and `kit/End.jsx` do
not show them (a door never opens on nothing) and the world's `openHub` ignores them; and `data-di-clear` — anything a
world's HUD shows in the middle and marks so is never covered by the « E » bubble (`WorldRuntime › placePrompt`).
`kit/Instruction.jsx › Recall` takes the world's own `title` (« De la salle précédente »).

**Known, not done**: no unit test plays `Game.js` (the 3D mechanic is played by a browser only: the walk player
`e2e/lib/lessonWalk/worlds/rootCourts.mjs` stays; the Algerian lesson walk that used it was deleted, so no walk runs it
today); the typed radical sign the last steps need does not exist in the kit (the forges spell
« the side of the court [ ] » (in English)); no test renders `RootCourts.jsx` (a wrong import path in it reached the browser on 2026-11-21 — see `.claude/skills/lesson-v2/defects.md`).

## 2ter-4. A FLAT world: « Le chantier des dalles » (`gameworld/slabYard/`, world `slab-yard`, 2026-12-01 — NOT validated)

The unit « Développer et factoriser » (3e) is played on a FLAT board: slabs of x², x and 1 the hand lays, flips, cuts,
stamps — SVG and DOM, **no three.js anywhere in the folder**. It came from the standalone prototype
`docs/reports/mockups/chantier/` (its README is the design); lesson 1 (`oppose-d-une-expression`) is the first lesson
on it. The light look is the default (owner), the dark one a switch remembered in the browser (`smarter_slab_theme`).

**What a flat world is.** A world of `worlds.js` like the others — `LessonGameWorld` loads it and the lesson's content
and mounts its default export with the same props — but it does NOT use the 3D shell (`kit/LessonWorld.jsx`) nor the
kit's screens: it has its own map, steps, reward card and fiche. `gameworld/worldKinds.js` names the flat worlds; for a
lesson on one, the student's home (`LessonHome.jsx`) shows no « Espace d'entraînement » and no « Fiche de
connaissances » door, and `?outil=entrainement|fiche` lands on the home (`LessonIndex.jsx`) — those tools run
`kit/LessonTools` on a ladder, a trainer and sittings a flat world's content does not have. « Mon labo » stays.

| File | What |
|---|---|
| `SlabYard.jsx` | the world's default export: a full-window portal (`.sy-shell`, `data-gameworld="slab-yard"`, the body's overflow hidden), the plugs of `kit/runtimeWiring.js › runtimeCallbacks` + `useRuntimeFlush`, mount and dispose of the engine. In a teacher's PREVIEW the yard starts from nothing and nothing is written or sent; « Démo ▸ » shows in development and in a preview only |
| `engine/core.js` | the imperative engine: the screen, Zéro, the sound (the worlds' `smarter_world_sound`), stars / keys / gems, the map, the flow step → rounds → reward, the drawing helpers. `mountYard(host, lesson, opts)` / `mountRound(host, round, opts)` fill the module's state; `dispose()` stops every timer, listener, animation and the audio, and empties it — ONE engine is live at a time. Nothing touches `document.body`, `localStorage` or the router. `window.__chantier` (development only) is the walk's handle |
| `engine/gestures.js`, `engine/panels.js` | the rounds: `cover` `order` `stretch` `cutter` `flipper` `subtract` `multiply` `canceller` `corner` `namer` `cheater` (+ the forge drawings `cancelTest`, `terraceTest`, `holesMsg`); `story` `quiz` `sprint` `forge` `written` `brevet` `fiche` |
| `engine/resources.js` | the bookkeeping `dispose` relies on (timers, intervals, window listeners, clean-ups) — pure, tested |
| `engine/rules.js` | pure: the save (`toSave`, `fromSave`), the evidence rule (`roundEvidence`), the lesson object (`slabLesson`) |
| `engine/holes.js`, `engine/poly.js` | pure: a written answer as values (`holeValues`, `acceptHoles`, `signedTerm`); the written mathematics (`sum`, `poly`, `exprOf`, `reduce`, `expand`) |
| `index.js` | **what a lesson imports** — from here only, never from `engine/` |
| `slabYard.css` | the look; every rule under `.sy-root` (no `html`, `body`, `:root`) |

**The warm-up and the lesson window, at the model's level (2026-12-04).** `quiz({ items, skills })` is a run
(`arcade`): under a wrong pallet the sign says what is wrong with HIS choice (`item.no[choice]`, else « Rappel : » and
the skill's `recall`) — never the right answer, never the right answer's `why`; after a miss the run asks ONE other
question on the same idea next (`skills[id].more`; `arcade({ extra })` lengthens the run, and an answer whose
`onAnswer` returns `false` is not counted in the score), and the report counts a miss it saves as « rattrapée », not
« à revoir ». All four lessons of « Développer et factoriser » now name the idea behind each question (`SKILLS`), so all
four show the report with its three doors. After a key's reward card, « Voir la leçon ▶ » opens THE LESSON WINDOW
(`step.lesson: { blocks, example }`, `[data-sy-lesson]`): the same shape as the island's and the tunable world's. The
walk plays one wrong pallet through the pilot (`window.__chantier.G.pilot.missOnce()`), and reads every window.

**The lesson-side contract.** The lesson's `world/index.js` exports `lesson = slabLesson({ yard, evidence, text })`;
`slabLesson` derives what the platform reads of any world content: `keys` (the key ids, in step order), `rules`
(`{ [key]: { icon, title, lines } }`), `keysFromModules(done)`, plus `evidence` (the lesson's `createEvidence(…)`) and
`text`. The YARD:

```js
{ title, tagline, world: 'Le chantier des dalles', hello, goals: ['…', …],
  next: { title, path },                       // the next lesson's base path (« Leçon suivante »); omit on the last
  steps: [ { id, name, icon, text, gesture: 'glisser · couper',
             rounds: [() => flipper(…), () => written(WRITTEN.x), …],
             key: { id: 'oppose', name: 'la clé du retour', rule: 'line 1\nline 2' },   // a key step
             module: 1,                        // a module of lesson.config.js: marked (onModule) when the star is earned
             bet: { q, o: ['…', '…', '…'], a: 1 }, bravo: '…', auto: true } ] }
```

A round is a function with no argument that draws on the board and calls `done()`; it MUST register `setSolver(fn)`
(the « Démo » and the walk). A `written({ intro, prompt, template, help, bravo, evidence })` round and each part of a
`brevet({ title, statement, parts: [{ q, template, help, ok, evidence }] })` round may declare
`evidence: (values) => ({ key, claim })` — `values` are the template's holes in order (a number or null; a sign
« + », « − » or ''). On the FIRST check of that question (since the world opened, on a step that had no star yet), never
after the solver played it, never in a preview, the engine applies `counts` and `guardEvidence` (`kit/evidence.js`) and
calls `onEvidence('trainer' | 'case', ev)` — `written` sends `trainer`, a brevet part `case`. While such a round is on
screen the trousseau shows the keys' names, not their rules (no rule reminder before an answer that counts). The claim
must be TRUE exactly when the round accepts the answer (`acceptHoles`); a number written after a chosen sign is read with
`signedTerm` (« + [−5] » claims nothing true). Lesson 1's claims are of the kind `poly` (`kit/claims.js`).

**The save** (`readSave(config.id)`, written through `onSave`, so `kit/storyEnd.js` and `kit/saveSync.js` apply):
`{ v: 1, stage: <steps with a star>, keys: [<key ids earned>], keysEver: [<every key ever earned>], finished: <every step has a star>, yard: { stars: { <step id>: 1–3 }, gems: { <step id>: 1 } } }`.
`finished` marks every module of the config (the story end). `keysEver` (`rules.js › keysEverOf`) keeps a key through
« Recommencer »: the unit's recap (`missionIsle › Recap`) reads it.

**Checks.** The engine's pure parts: `engine/*.test.js` (save shape and round trip, evidence rule, resources dispose,
polynomials); the lesson's: `world/yard.test.js` (every number computed) and `world/evidence.test.js` (claim ⇔ accepted,
enumerated). The walk: `E2E_BASE=http://localhost:<port> node apps/web/e2e/slab-yard.mjs <outDir> --lesson=<id>`
(home → world → every round by its solver except the written answers its DESCRIPTOR types by hand, whose evidence must
be sent → stars, save, modules → « Quitter » leaves nothing → reopened from the save → `?outil=` lands on the home).
The descriptor is `apps/web/e2e/lessons/<lesson id>.yard.mjs`: `export default { byHand: [{ step, round, type, expect }], shoot? }`
— `type` is what goes in each hole in order (a number; `'+'` / `'−'` for a sign chip), `expect` is
`{ point: 'P2', kind: 'poly', context: 'trainer' }`; for a `brevet` round `type` is one list per question and `expect`
one entry per question (`context: 'case'`; `null` for a question with no evidence). The values are worked out by hand
from the statements. Without a descriptor every round is played by its solver and no evidence is expected. A lesson's
EVERY learning point needs a written answer that proves it (lesson 1: one `written` round at the end of each key step),
and its revision page (`revision.js`, REVISION_PAGE.md §2). NOT tested
in vitest: the DOM engine itself (no DOM library in this tree) — the walk is its test.

## 2quater. « Brevet blanc » — the exam sitting (PROTOTYPE, 2026-11-16)

**Status: a prototype of the SITTING, to judge the feel, not validated. Since 2026-11-18 its sheets are the lesson's EXERCISE
BANK, served as it is** (owner: « you will use the exercises bank as it is »; `kit/bankSitting.js`). No bank exists here
(`content/practice/` holds only its index and schema); the French bank's contract is plan §5, 2G.
Opened from a level of the exam ladder (§2quinquies; until 2026-11-16 a button of the title screen opened it directly). `ExamSitting.jsx`, logic `sitting.js` + `bankSitting.js`, style
`examSitting.css` (prefix `xs-`). It is the opposite of the game on purpose: one sheet of paper, three colours — black for the
subject, blue for what the student writes, RED for the corrector and never before the copy comes back — silence, no stars.

| Phase | What the student has | What he does NOT have |
|---|---|---|
| `read` — reading time | the whole subject (the bank's sheets, each with its statement, formulas, table, FIGURE and numbered steps « 2) b) »); a tap underlines a word or a number in pencil | any answer box |
| `sit` — the sitting | the subject on one side, the answer sheet on the other (one sheet per page, never a screen back; every page stays mounted, hidden when not on screen, so a box keeps what he typed); each step answered in the practice space's OWN widget for its `answerType` — `choice` → `ChoiceInput`, `rational` → `TemplateInput` (the answer templates, `templateFor`), `integerSet` → `IntegerSetInput`, `factorization` → `FactorizationInput` (the practice space's own field, exponents raised; it sends `{ value: <LaTeX>, latex }` and the copy handed back writes it as a formula — until 2026-11-23 it drew `TemplateInput`; `kit/examSittingField.render.test.jsx`); a `selfCheck` step (« Montrer que ») has no box: « À rédiger sur ta copie seulement »; a flag « J’y reviendrai »; a quiet pace line; one notice at the last minute; « Je rends ma copie » asks once; **« Quitter »** in the header (reading time and sitting; owner, 2026-11-17) leaves after ONE confirmation (« Quitter le brevet blanc ? » — « Je continue » / « Oui, je quitte »): nothing is marked, no evidence is sent, the ladder does not move, and the same level opens again on a new sheet (`Game.js › quitSitting`); **a forgotten exercise is shown first** (owner, 2026-11-16): if an exercise that is not on screen has NO box filled at all, the first « Je rends ma copie » turns the answer sheet to it and names it (`EXAM.forgotOne`: « Attention : rien n’est écrit pour “Exercice 2”. Le voici. » + « Je continue ») — once per sitting; the next « Je rends ma copie » is accepted, exercises empty or not (`sitting.js › forgotten`, `answered`). It says only « empty », never right or wrong; the time-out hand-in is not delayed by it | any verdict: no tick, no mark, no red, no hint, no sound |
| `back` — the copy handed back | the total in a red circle and an appreciation; a red mark per question (✓ ½ ✗, « Pas de réponse », ✎ for a step written on paper); for a question: the scheme to tick against his own paper, then « Guide-moi » (the bank's HINTS — never the answer — and back to the paper) or « Explique-moi » (the bank's model solution, its lines and its boxed result); « Mon carnet de révision »: one line to write by hand per rule that lost points | — |

- **The subject is the lesson's BANK, as it is** (`kit/bankSitting.js › createBankSittings({ lesson })`; a lesson's
  `world/sitting.js` is that one call): level N of the ladder serves `sheets` exam sheets drawn from
  `content/practice/<grade>/<lesson>/level-N/` (`BANK_LEVELS`: 1, 2, 2, 2, 1 sheets — level 5 was the Algerian bank's
  integration situation of 8 points; the French levels are not decided, plan §5, 2G), loaded when the exam space or a
  sitting opens through the practice space's own loader (`features/practice/practiceContent.js`, lazily: it never enters a
  world's chunk). Nothing is generated, copied or rewritten: statement, formulas, table, steps, answer types, points
  (`metadata.exam.points`), minutes (`metadata.estimatedMinutes`), hints and model solution are the bank's, and nothing of
  `metadata.source` is shown. ONE display rule runs on every string the sitting and its widgets show (`shown` =
  `namesAsMath(text)`; the mark and the copy sent read the bank's own step): `namesAsMath` draws a « PGCD(a ; b) »
  written in the words as a formula. Money is the bank's own, in euros, as the bank writes it (the Algerian `cashDj`,
  which rewrote « DA », was removed with the dinar on 2026-11-22). `kit/bankDisplay.test.js` draws every sheet of every v2 bank
  (`college/**/world/sitting.js` — none today). A sheet with a step of a type the sitting does not draw (`multiChoice`,
  `affine`, `interval`, `point`: `SITTING_TYPES`) is left out of the sittings and stays in « /espace/pratique ».
- **An empty level is never sat** (2026-11-19): `makeSubject` returns `null` when the level has nothing to mark — no sheet
  in its pool (an empty bank level, a lesson missing from the exercise index), or only sheets written on paper (total 0).
  The sitting then says « Pas encore de sujet pour ce palier. » with a way out (`data-xs="empty"`): nothing is marked, sent or
  promoted. And a subject whose total is 0 is never passed (`sitting.js › sittingPassed`: no star, no appreciation, no
  promotion in `journey.applySitting`). `sittings.available(n)` says whether a level can be sat: once the bank is loaded,
  the ladder (`Spaces.jsx`) shows such a rung locked, with its reason « Pas encore de sujet pour ce palier » (`TX.spaces.noSheet`)
  (`data-di-exam-empty`), and it cannot be opened; the « empty » screen stays as the fallback.
- **Every copy is evidence, whatever happens** (owner, 2026-11-19: « we do not care if the student leave or not, we must
  count evidence whatever happen »): a sheet sat again — after a blank copy, after reading its model solution — is drawn and
  sent like the first time (the draw only leaves out the sheets of the last miss while the level has others, as before);
  opening a sitting and quitting costs nothing (nothing is recorded, marked or sent). `kit/sittingSat.test.js` checks both.
- **A sheet's figure is drawn** (2026-11-24, carried from the Algerian platform with commit `784f483a`):
  `statement.figure` (`bankSitting.js › fromBank` keeps it as `figure`, its letters and lengths never rewritten) is drawn
  by the practice space's own renderer, `components/StatementFigure.jsx` (the switch on `kind` that `ExerciseStatement`
  and `ExamSheet` use — never a second drawing), on the paper of `read` and `sit` (`ExamSitting.jsx › SheetFigure`,
  `data-xs-figure=<kind>`): floated at the paper's inline end (the right) with the statement and its steps beside it — at
  reading time too; ONE sheet with a figure at reading time takes the whole paper (`examSitting.css`). Its width is its
  practice width (`maxWidth`, GeoFigure's 360, 540 on squared paper), never less than the width at which its smallest
  label reads 12 px however far the paper is zoomed to fit (`kit/sheetFigure.js`: a plane figure's viewBox width ÷ its
  smallest label size — 13 for a length, 12 for an angle, 10 for an axis tick — × the 12 px floor `--di-min-font`; the
  other kinds keep their natural width). Tests: `kit/examSitting.render.test.jsx` (a figure drawn, its floor; no box
  without one) and `kit/bankDisplay.test.js`, which draws every figure of every v2 lesson's bank and checks each against
  `validateStatementFigure` and the 12 px floor (a bank without figures passes with nothing to check — today's French
  banks).
- **An answer sheet too long for its box is shown in LEAVES, never cut, never scrolled** (2026-11-20; `kit/ExamSittingLeaves.jsx`,
  logic `kit/sheetLeaves.js`). The answer sheet is a `Fit` with the 12 px floor; when it reaches Fit's smallest scale
  (`min`) and is STILL taller than its box, Fit says so (`onShort`) and the answers are measured and split into leaves at a
  boundary between two answers — as few leaves as the room allows, the most even split among those, an answer taller than
  the room alone on its leaf. Every answer stays mounted (the others `hidden`): what he typed is kept when he turns. Under
  the sheet, always on screen, the pager: « Précédente », the count « 1 / 2 » (with « La suite des réponses est à la page suivante » while
  a leaf follows), « Suivante ». The exercise tabs' count (« 0/8 ») counts every leaf; « Je rends ma copie » is unchanged. A sheet
  that fits is ONE leaf, exactly as before, no control. Hooks: `data-xs-leaves` (how many) and `data-xs-leaf-on` (the one on
  screen) on the column, `data-xs-leaf` on each answer, `data-xs-leaf-prev` / `data-xs-leaf-next` / `data-xs-leaf-count`.
  Cheaper remedies first: the line a fraction box writes under itself is said once per leaf (`data-xs-quiet` on the
  others). The corrected copy is not in leaves (one line per answer: it fits); the walk library checks it
  (`e2e/lib/sittingWalk.mjs › everyLeaf`: each leaf a screen of its own, every answer typed on its leaf, kept, counted,
  then the copy handed back whole).
- **The clock hands in once**: the countdown updater is pure (`sitting.js › tick`), and the time-out hand-in is an effect on
  `left === 0` (`timeUp`) behind a once-only guard — a StrictMode double call cannot send two copies.
- **Marked by the practice evaluator** (`mark` = `@smarter-academy/core/practice › evaluateAnswer`): a sheet's points are
  shared between its typed steps in quarter points (`shareQuarters`); correct or equivalent → the step's points, partially
  correct (e.g. a strict subset of a set) → half, anything else → 0; a blank earns 0 and is shown as a blank; a `selfCheck` step
  carries no points here (written on paper, its model copy comes back with the copy).
- **Savoir-faire** (`sheetOf`, `kit/bankEvidence.js`): at the hand-in — and only then — the copy goes to the PRACTICE ENGINE, the
  path of the exam sheets of « /espace/pratique »: one session at the level (`POST /lessons/{code}/practice/sessions`), one
  question attempt per ANSWERED step (`…/questions`, `…/answers` with the raw answer; the browser's outcome travels only as a
  prediction), the exercises completed, the session closed. The SERVER reads each question in the content and re-computes the
  verdict with its own evaluator; a `selfCheck` or `counted: false` step is judged but never evidence. A step left BLANK is
  not sent: the server would read a missing answer as `abandoned`, which is INERT (recorded, but it moves no mastery and is
  out of every rate — `Outcome.php`), so sending it would cost nothing either. What follows is a fact of the MASTERY ENGINE, not a rule of the
  sitting: it classifies a question answered again in a later session by its `item_key` — after a failure
  `retry_after_failure` (weight ×0.6), after a success `repeat_after_success` (×0.1); an `abandoned` row is not a try, so a
  question left blank then answered later arrives as a `first`. Ids are chosen once, so a retry is a duplicate; a copy that
  could not be sent waits (per student, 30 days) and goes when the world opens or the connection returns — one flush at a
  time, and a copy queued while a flush waits on the network stays queued (the flush re-reads the queue before writing it).
  A copy or a step the server REFUSES (4xx) is dropped with a trace: a warning in development and a counter
  (`refusedSittings()`, storage key `smarter_world_sitting_refused`) that no screen reads. No game claim is sent by a sitting. A teacher's preview sends nothing. Each answered step with a key
  also adds to the key's tally of « Ma progression » (`Game.handInSitting`, `tallyOf`).
- **The ladder** shows a level's minutes and points once its bank is loaded (`levelMinutes`, `levelPoints`: a range when
  the sheets of a level differ, e.g. « 2–2,5 points »).
- Check: no sitting walk exists here; the library `e2e/lib/sittingWalk.mjs` (parts `levelFive`, `copies`, `everySheet`,
  `everyLeaf`; `E2E_PARTS=five|copies|sheets`; the key and the points always read from the bank on disk,
  `e2e/lib/bankSheet.mjs › fromDisk`) stays for the first French lesson. Unit: `kit.test.js` (a toy bank: money-only
  `cashDj`, the empty level, the DEV hook in and out of production, the clock), `examSitting.render.test.jsx`,
  `examSittingLeaves.render.test.jsx`, `sittingSat.test.js` (every copy is evidence), `bankEvidence.test.js` (sent,
  queued, refused, the flush race), `bankDisplay.test.js`, `sheetLeaves.test.js`; per lesson `world/sitting.test.js`
  against its REAL bank. Status script: S4bis.
- **A walk chooses its sheet (DEV only)**: when `import.meta.env.DEV` and `localStorage['di.dev.sheet']` holds the id of a
  bank exercise of the level being opened, `makeSubject` puts that sheet first (`DEV_SHEET_KEY`); `sittings.sheetIds(n)`
  lists a level's sittable sheets so a walk can loop over all of them. A production build reads nothing (the branch is
  dropped; `kit.test.js` checks it with `DEV` stubbed false). See §5.
- **12 px on the screen, however far a sheet is zoomed** (2026-11-19, after the first walks measured choice labels at
  10.5 px and the sheet's tip at 8.5 px at 1366×768 and 1024×768): every `Fit` of the sitting is given `floor={12}`
  (`Fit.jsx › floor`): the box sets `--di-min-font` on its content to 12 px divided by its own zoom × the zoom of the frames
  above it (`.xs-fit`, zoomed to the window), and every size of `examSitting.css` is written `max(var(--di-min-font, 12px),
  <its size>)` — the practice widgets too (`.xs-field` and its Tailwind `text-xs … text-2xl`). Floored text no longer shrinks
  with the box: only the paddings, the gaps and the widgets do; if that is not enough the box reaches its `min` (0.5) and is
  cut, which the walks report. To keep the sheet's zoom high, a `choice` step lays its choices side by side at the width of
  their words (`.xs-field[data-xs-type='choice'] .grid`: « Oui / Non » on one line, seven weekdays on two) instead of
  ChoiceInput's two columns of 48 px rows. `Fit` now also shrinks a box that is too tall by more than ONE pixel (its 0.5 %
  dead band alone let a 685 px sheet stand cut in a 682 px box at 1840×900) — this applies to every `Fit` of the kit.
- Not built yet (the rest of the proposal): a full exam-length paper, spaced returns, the resume of an interrupted sitting, the
  photo of the paper, the student's own self-mark of a `selfCheck` step inside the sitting, the parent's line.

## 2quinquies. Two practice spaces, the exam ladder, « Ma progression » and « Mon labo » (2026-11-16, NOT validated)

Owner request: the student practises in the GAME first, then in the REAL format; the exercises follow his level; the game is
felt BETWEEN two levels of the exam, never inside a sitting.

- **The pyramids world, France only (2026-11-27, `triangles-semblables`)**: two experiment kinds, `pair` (two triangles
  APART, sides linked — the world lays one on the other; quotients never evaluated) and `angles` (a protractor; the third
  angle « 180° − a° − b° = c° »; a triangle that cannot close), registered in `nilePyramids/Inquiry.jsx`; a case may carry
  its own `scene` (`forgeParts.jsx`); the story options `plateau` (the sun, a date palm, no slide), `mission.lines(vals)`
  (lines opened one by one), `mission.heightSay`, and a story with no `box` ENDS with its mission; `evidence.answerKeys`
  ties a savoir-faire proved by answers to the key whose last step teaches it (`kit/bankSitting.js › keysOfPoints`).
- **« Espace jeu » / « Espace brevet »** — a switch at the top of the practice hub (`KnowledgeMap`, `data-di-space`). The game
  space is the 16 levels of §2bis. **« Espace brevet » is the FIRST of the two, the one the hub opens on, and it is OPEN FROM THE START, even for a
  student who never played** (owner, 2026-11-26 — it used to wait for the four keys and the first run of each;
  `journey.js › examOpen`). Its levels still open one after the other; « Ensuite » still advises the game first.
  The game's nodes are open from the start too (`ladder.js › nodeOpen`, same day): a rule's games no longer wait for its
  key, and « Fiche de connaissances » shows every card named. The lesson's tools also run with NO world (LESSON_V2.md §2bis). The title screen no longer opens a sitting directly.
- **The ladder** (`Spaces.jsx › ExamLadder`, `bankSitting.js › BANK_LEVELS`): five rising steps — the five levels of the
  lesson's bank, with the names the practice space gives them.

  | Level | Sheets drawn from the bank's level | Minutes, points |
  |---|---|---|
  | Palier 1 « Je reprends les bases » | 1 | the sheet's own (`estimatedMinutes`, `exam.points`) |
  | Palier 2 « J’applique » | 2 | their sum |
  | Palier 3 « Je m’exerce » | 2 | their sum |
  | Palier 4 « J’approfondis » | 2 | their sum |
  | Palier 5 « Défi » | 1 (8 points in the Algerian banks) | the sheet's own |

  (The names are `kit/text.js › BANK.levels`; the ladder writes « Palier n », `TX.spaces.level`.)

  A level is passed at **80 %** of its points (`PASS`); stars: 1 from 80 %, 2 from 90 %, 3 for a full paper. A passed level
  opens the next. Each sitting draws its sheets at random from the bank's level (ten sheets each).
- **Adapted to the student** (`applySitting`, `weakKinds`): after a sheet under 80 %, what lost points is remembered for that
  level — the rule KEYS of the lost steps (a step's savoir-faire → the key, `keysOfPoints`; when several keys prove one
  savoir-faire it names the FIRST in the story's order, the key that forges it — since 2026-11-24, before which the last
  one won) and the sheets themselves (`ex:<id>`);
  the next sheet of the level leaves out the sheets already missed while the level has others, and puts the sheets that ask
  the missed keys FIRST (`focus`). After two fails in a row the student is sent to train on the rule first (« Entraîne-toi d’abord »
  opens the card of the first missed key: `cards.ofExercise[w] ?? cards.ofKey[w]`).
- **The moment between two levels** (`Spaces.jsx › Promotion`, `Game.js › finishSitting`): when the copy is closed the game
  comes back — the finale sound, the stars one by one, confetti, « Tu passes au palier n ! » — or, under 80 %, a calm card:
  « Pas encore… Un autre sujet, et tu y arrives. ». Nothing of this exists inside the sitting.
- **« Ma progression »** (`Spaces.jsx › ProgressPage`, button on the title screen, `data-di-progress-open`): one page for THIS lesson —
  the road in five stations (story, keys, game stars, exam levels, knowledge cards); per key: the game stars, the sealed memo
  sheet, the answers given as in an exam (right / all), and the platform's own status when the page received it; an exam
  readiness; and ONE next thing to do (`journey.js › nextStep`), one tap away.
  **The readiness is honest**: half the ladder (levels passed / 5), half the first tries done as in an exam (counted from the
  same claims that go to the savoir-faire, at least four of them). The game's stars never enter it.
- **« Mon labo »** (button on the title screen, `data-di-lab-open`): the lab of the lesson, the same for every lesson —
  contract `LESSON_LAB.md`. Here it is rendered inside the game's root, with the game's sound.


### « L’échauffement » before the world (phase 1, 2026-11-17)

The FIRST « start » of a student plays the launch of the lesson (`lessons/common/launchkit/`, contract
`LAUNCH_KIT.md`): overlay `{ type: 'launch', then: 'start' }` (`kit/LessonWorld.jsx › onBegin`); when it ends,
`launched` closes it and starts the world. The launch's walk is part of a lesson's walk
(`e2e/lib/lessonWalk/launch.mjs`): the lesson's descriptor MUST name `launch: { scenario: 'one', tool }` or
`launch: { scenario: 'pair', tools }` (`walkLaunchOne` / `walkLaunchPair` of `e2e/lib/launchKitTwoTools.mjs`; the
Algerian scenarios `walkLaunch` « two » and `walkLaunchLists` « lists » are gone) — `LAUNCH_KIT.md` §7.
Afterwards « Continuer l’aventure » goes straight in (`launchkit/store.js › launchDone`) and « 🎒 L’échauffement » on the title screen opens the kit again
(`data-di-launch-open`). The 3D world is neither simulated nor drawn behind it (as behind « Mon labo » and the exam sheet). The
walks of the game world seed the launch as already played.

## 2ter-0. Three rules a world's screens never break (owner, 2026-11-17 — each one was a defect he found on lesson 2)

1. **A formula is DRAWN, never read.** Every sentence a lesson gives a world, a forge or the kit goes through `MathText`:
   a lesson's string may carry `$…$` anywhere, and a screen that prints it as plain text shows « `$5 \times 5 = 25$` ».
   The defect was the sentence under a prediction (`RuleForge.jsx`, `T.fact`). **Checked**: `noScroll` of the four world
   walks fails on any dollar sign or backslash command readable on screen (« raw formula on screen »), and the walk of
   lesson 2 reads the sentence under EVERY prediction.
2. **A world's screen writes no number and no word of a story.** The store of the last bridge printed the pilot's gap
   (756), its two moulds (32, 36) and its price (1850) inside lesson 2: the equation showed a wrong number, the mould 32
   was offered, and the price to pay could never be right — a dead end. `Boss` now reads `game.bossSeg`
   (`{ a, boss: { options, price } }`) and the lesson's `text.boss` (`steps`, `change`, `unit`, `err.*` — a lesson that
   speaks of shelves overrides every sentence that says planks or moulds). A lesson keeps the numbers of its last bridge
   in ONE constant that its segment and its sentences both read. **A gap announced by its LABEL** (2026-11-23, French
   `decomposer-en-facteurs-premiers`: the last gap is given ONLY as « 2³ × 3² × 7 cases », the student must decompose the
   planks 36 and 48, not divide 504): the story writes `boss: { options, price, label: { text, tex, sign? } }` — `text`
   the plain writing (« 2³ × 3² × 7 »), `tex` its LaTeX (`2^{3} \times 3^{2} \times 7`), `sign` the sign over the gap
   (default `text` + « cases »: `logic.js › gapSign`, read by `Game.js › buildBridge`). With it, the store's compute step
   is « 2³ × 3² × 7 = 36 × [ ] » (`data-di-boss-count`, `data-di-boss-label`, ONE box `data-di-q`, no `data-di-r`, no
   long-division model): `Game.bossCount(b, q)` (`logic.js › checkCount`) builds when b × q is the gap, refuses
   `long` / `short` / `nan` with the story's `err.long`, `err.short(b, q)`, `err.count` (a wrong try of the store), and
   BUILDS a plank that does not fill the gap whatever count he typed (`open`: no count is right — the world shows the
   cells left, `say.bossFail` — said by the robot AND written in the store that reopens, `o.said` /
   `data-di-boss-said`: under the store's veil the bubble cannot be read, 2026-11-23). The world's equation writes the label in place of a and hides the remainder while the
   planks are laid (r + b × q would give a; `data-di-eq-label`), the verdict names the label (`aText`); the cost step is
   unchanged (the planks × the price). A story without `label` plays exactly as before (`a = b × [ ] + [ ]`,
   `bossDivision`). Tests: `divisorIsles/boss.render.test.jsx`, `logic.test.js`. NOT yet: the shared story walk
   (`e2e/lib/lessonWalk/story.mjs`) expects the mission to print `a` and fills `data-di-r` — it must read the label.
   **Checked**: the lesson's `journey.test.js` (its store
   says its own numbers, in its own words; the world's screen contains none of the pilot's) and its walk, which PLAYS the
   store through the screen and compares each number shown with the story's. A walk that drives the game by its commands
   proves nothing about what the student reads: lesson 2's first walk stopped at the store's door and saw none of this.
3. **The student can always leave.** The veil of a dialog covers the top bar and its ✕. `kit/parts.jsx › Card` draws the
   same ✕ again over the veil, at the same corner (`ExitTo` context given by `LessonWorld`; `data-di-exit`), and every
   step of the store has « Fermer » (the payment step had no way out; the store opens again where it was).
   **A full screen that covers the top bar draws its two buttons again** (owner, 2026-11-17: « add also the quit button
   and the sound on off in these kind of views »): the rule forge shows, at the end of its header and in every phase,
   the sound button and the ✕ — `kit/parts.jsx › SoundToggle` and `ExitLink`, the SAME components the top bar and the
   dialogs use (one button, one stored choice `smarter_world_sound`). A new full screen of a world does the same. The knowledge page and « Ma progression » carry it too (2026-11-18). ONE exception: the exam sitting (`kit/ExamSitting.jsx`) is silent by design (« Sans musique » in its header), so it has no sound button.
   **Checked** in lesson 2's walk: the ✕ is over the dialog and a click reaches it; the payment step closes and reopens;
   in the forge (while he writes his rule, and on the chart) the ✕ and the sound button are on screen, uncovered, beside
   the steps, and the sound is turned off and on from there.

## 2ter-1. Three more rules for EVERY game world (owner, 2026-11-19 — « a very important update for all the games »)

1. **The instruction of the moment is BIG and stays on screen until it is done.** He may fold it and open it again; a new
   instruction always opens. `kit/Instruction.jsx › Instruction` (the world's `Hud` renders it from `state.objective`,
   keyed by its text): 1.4 rem, the fold button « Mission » (`data-di-instruction="open|folded"`,
   `data-di-instruction-fold`). While a bridge is being built (`state.equation`) it is `compact` — one line — so the
   equation and its verdict keep their place above the world; it is never removed. **So the instruction must be whole:**
   what the robot SAYS disappears after a few seconds (`game.say`), the instruction does not — a story gives the full
   sentence through its hook `objective(game, seg, i)` (the world's default is one short line per kind of segment).
2. **What matters from the island before is shown on the RIGHT of the game**, so that he connects one island to the
   next: `kit/Instruction.jsx › Recall` — the card « De l’île précédente » (`data-di-recall`, three lines at most, `$…$`
   allowed), rendered by the world's `Under` from `state.recall`. The world fills it on arrival (`Game.js › recallOf`):
   the story's hook `recall(game, k)`, or by default the gap he has just crossed (`198 = 11 × 18`). The middle column
   narrows to leave the card its room (`.di-center:has(~ .di-recall)`).
3. **He can turn ROUND and walk back.** Before, the camera always looked along the road ahead: « back » walked him
   towards the lens, blind. The control is the owner's (2026-11-19): **each PRESS of « back »** (ArrowDown / S / the
   stick pulled down) **turns him round** — `game.facing` flips between 1 and -1 (`kit/WorldRuntime.js › updateHero`),
   the world's `heading()` points back along the road (`Game.js › place()` — the bridge under him, or the island he is
   on — and `heading()`) and the camera swings behind him (a quicker damping for a turn round than for the bend from
   one island to the next), and **the ROBOT turns round on the spot with the view** (`turning`: its yaw follows
   `heading()` while it stands still); **« forward » then walks him the way he faces**, towards the island before; « back » again
   turns the camera to the road ahead. « back » never walks him. His keys are read in a frame blended from the lens's
   direction and the direction it is turning TO, so he never walks an arc towards the gap while it swings. `facing`
   goes back to 1 on arrival at a new island and after a fall.

### A situation lived on the islands may REPLACE the experiment screen of a forge (owner, 2026-11-19)

The need for a rule may come from the world itself — a constraint he carries from one island to the next — instead of
the mirror's « Explore ». The forge then has no `inquiry`: its evidence is the world's log of bridges
(`forge.evidence(log)`, every bridge fired, held or not), and the mirror keeps the tiles, the test on what he did, the
attacks, the seal, the last step and the tablet. Two mechanics of the world « L’archipel des diviseurs » serve it:

- **A CONVOY — two (or more) bridges built with the planks of ONE island.** Consecutive bridge segments that carry the
  same `convoy: '<id>'` (the story's `segments`): the first holds the `moulds`; the later ones have `moulds: []`, their
  islands hold no planks, and he keeps the plank he carries on arriving there. A later bridge takes only the planks
  that hold the bridge before it (`T.say.convoyOnly`). When a later gap refuses them: `flags.convoyStuck`, and the
  instruction sends him back to the first island (`T.objective.convoyBack(name)`, `T.say.convoyBack(name, r)`). Taking
  OTHER planks there sends every standing bridge of the convoy back to its pedestal (`convoyChoice`,
  `T.say.convoyReset(b)`): the road starts again from that island (`state.stage` goes back to it, so `onArrive` of the
  islands after it runs again — a story's `onArrive` must bear being run twice). `seg.builtWith` is the plank that
  holds a bridge (saved as `built` in the world's save; `restore` lays it again).
- **A PURSE** — `story.convoys = { <id>: { purse: n } }`: a coin per plank laid, WHATEVER ITS LENGTH. `purseOf(seg)`
  = `{ of, left }`, derived from the convoy's standing bridges (never stored); the chip `data-di-purse=<left>` shows it
  while a bridge of the convoy is still to build. When the coins run out the bridge stops where they did: the equation
  shows what is laid and what is still open, the verdict says so (`T.verdict.purse`), everything goes back
  (`T.say.purseOut(laid, need)`) — on a later bridge of the convoy he is sent back, as above.
- **A WORKSHOP — he MAKES the plank** (every island with `feature: 'anvil'` has its own). The segment leaving that island
  declares `workshop: { min, max, open?, typed?, bench? }`: `open` — it works from the start (else after two refusals,
  `flags.anvil`); `Game.actAnvil(i)` opens the overlay `{ type: 'workshop', a, seg, gaps, … }` (`gaps`: every gap of the
  convoy still to build) and `craft(b)` gives him the plank. Its screen is `divisorIsles/Workshop.jsx` (words
  `T.workshop`): without `typed`, the pilot's stepper (`data-di-minus`, `data-di-plus`, `data-di-craft`); with `typed`,
  he TYPES the length in one box with the printed unit « cases » (`data-di-workshop="typed"`, `data-di-in="plank"`; Enter
  or `data-di-craft` makes it), the card names the gaps (`data-di-gaps`, « Le moule pour les fossés 32 et 44 »), and an empty box
  or a length outside `min` … `max` is answered by a sentence (`data-di-workshop-error`; `Workshop.jsx › plankRefusal`:
  `min` at least 1, `max` at most the longest gap — below a `min` of more than 1 `T.workshop.tooShortOf(min)`, past a
  `max` shorter than the gap `tooLong(b, max, n, true)`, the workshop's own limit; until 2026-11-23 the typed form
  ignored both and made any length 1 … the longest gap, so a workshop « up to 90 » made the plank of 91). **The BENCH** (`bench`:
  an inquiry spec, e.g. `{ kind: 'lists', rounds: [{ a: 32, b: 44 }], text }`): the button `data-di-bench-open`
  (`new` | `kept`) → `Game.openBench()` plays the experiment with the world's `Inquiry` in the forge's frame
  (`data-di-bench=<kind>`); `data-di-bench-back`, or finishing it, → `Game.closeBench(state)` back to the workshop. It
  covers the top bar, so its header draws the sound button and the ✕ again; leaving the lesson by that ✕ keeps the
  bench as it stands (`closeBench` first; 2026-11-19, lesson 5's walk). What
  he did STAYS: the experiment's state per segment id in `flags.benches` (saved with the world; `Game.benchKept(i)`),
  given back to the screen as `spec.from` — reopened, it shows his lists, not an empty bench (`lists`, `ladder` in the
  modes `subtract`, `divide` and `both`, and `sheet` read `spec.from` / `spec.onState`; a `ladder` bench is `plain`: its rows only;
  a `sheet` reads it back through `sheet.js › sheetFrom` — a state of other numbers or another kind is ignored and the
  sheet starts fresh, a sheet the world was still filling is filled, a finished game shows its last round with every
  round found). **What it kept, where he types** (2026-11-23): when the bench kept a state and the lesson declares
  `bench.text.kept(state)` — a function in the bench spec's own `text` (the lesson's `world/inquiries.js` or wherever its
  bench spec is written), returning lines (strings, `$…$` allowed) — the TYPED form draws those lines in a card under
  the length box (`data-di-bench-kept=<lines>`, at most 4 lines, 1.15 rem; the kit writes no word of it); no `kept`, no
  state, a state the kind refuses, a `kept` that throws or returns no line: no card. The bench gives facts; it never says which plank to make. Test:
  `divisorIsles/workshop.render.test.jsx`, `divisorIsles/inquirySheet.render.test.jsx`.
- **A WALKWAY — he places the PILLAR, two crews lay** (segment `kind: 'walkway'`, 2026-11-26, for 3e
  `multiples-et-diviseurs-communs`; no lesson plays it yet — **never seen in a browser**). Story shape: `{ id, kind:
  'walkway', len, crews: [16, 20], ruler: 400, scale: 'fixed' | 'fit', ticks?: { minor, label }, convoy?, bench? }` and
  `story.convoys[id].purse` as for bridges. On the island it leaves, a post « le pilier » (a beacon while it is to build,
  the prompt `T.walkway.prompt`) and the crews (the world's robot, a ring of `mouldColor(b)`, b on its chest); E opens
  the overlay `{ type: 'walkway', seg, bench? }` — `divisorIsles/Chantier.jsx`. He types the pillar's distance (0 …
  `ruler` for `fixed`, 0 … 999 999 for `fit`; ←/→ ±1, Shift ±10; Enter or `data-di-plant` plants it, drawn AT ONCE),
  then `data-di-lay`: lane A then lane B, plank by plank, ≤ 40 beats in ≤ 2 s (`plank` per beat); `data-di-take` takes it
  back (not while laying); ✕ / Escape close. Logic `walkway.js › lay(crews, d, purse)`: per lane `planks = ⌊d ÷ b⌋`,
  `short = d − b × planks`; `holds = d > 0 && every lane ends`; `cost = Σ planks`; `paid = holds && cost ⩽ purse left`;
  verdict `shore` (d = 0) · `short` · `ruins` (holds, the purse cannot pay) · `paid`. **The purse is read after the
  WHOLE walkway is laid, and a refused walkway costs no coin** — unlike a bridge's purse, which spends as it lays
  (`walkwayGame.js › walkwayPurse`: `{ of, left }`, left = of − the paid try's cost). Every try is kept
  (`flags.walkways[id].tries`, read back by `walkway.js › triesFrom`) and LOGGED (`game.log` gets `{ kind: 'walkway',
  seg, d, lanes, holds, cost, paid }`, the last 24 entries — the forge's `evidence(log)`); a paid try stands the walkway
  (two lanes in the crews' colours across the segment, `seg.a = d`, `seg.cell = len ÷ d`, the island beyond does NOT
  move) and calls `story.onHold(game, seg, try)`. **Draw at 1366 × 768** (`crewLanes.jsx › PlankLanes`, 1 160 px at 1 : 1,
  the water 1 100 px): `fixed` = 1 100 ÷ `ruler` px a case (400 → 2,75: 16 = 44 px, 80 at 220 px), labels about every
  eighth of the ruler (50 for 400, 100 for 700), small ticks five times as dense; `fit` = per try, 1 100 px = 1,15 ×
  max(d, the longest plank), relabelled with the largest round step (1, 2, 2,5, 5 × 10^k) that leaves at least four
  labels after 0 — four to seven (13 248: 2 500 a label, 414 = 30 px, 192 = 14 px); a lane whose planks are under 6 px or
  more than 120 is ONE band with `W.band(planks, b)`; a shortfall amber with `W.short(n)`, the label under the lane with a
  leader when the shortfall is narrower than 64 px (all of K1's); the pillar a brand-blue post with `W.pillar(d)`. The
  panel is a card of 1 220 px (`chantier.css`): the instruction, the box and its buttons, the facts on the right (one per
  lane `W.lane(lane, i, try)`, then `W.verdict(try, purse)`; `W.shore` alone at 0), the lanes under them. **Words**: the
  story's `text.walkway` = { title, instruction, prompt, objective, before, after, boxLabel?, plant, lay, take, bench,
  benchSub, benchBack, error: { empty, nan, range(max) }, crew(i, b), pillar(d), short(n), band(n, b), lane(l, i, t),
  shore, verdict(t, purse), purse(left, of) } — the kit has NO default (a walkway without it throws at build).
  `bench`: « Le tableur » over the panel, the workshop's bench frame and `flags.benches` (`Game.openBench` / `closeBench`
  accept the walkway's overlay), its kept card under the box (`Workshop.jsx › benchKeptLines`). Hooks:
  `data-di-walkway=<id>`, `data-di-in="pillar"`, `data-di-plant`, `data-di-lay`, `data-di-take`, `data-di-lane="A|B"`
  (+ `data-di-planks`, `data-di-short`), `data-di-post=<d>`, `data-di-walkway-verdict="paid|ruins|short|shore"`,
  `data-di-purse`, `data-di-walkway-fact`, `data-di-walkway-error`, `data-di-bench-open`; `window.__walkway` (dev).
  Tests: `walkway.test.js`, `chantier.render.test.jsx`, `walkwayGame.test.js`. The walk library has no handler for it yet.
  **Built as** (differs from the lesson-4 design, accepted 2026-11-26): the panel is a card of about 500 px tall (the
  design said 430); the claim of its forges is `ppcm` `{ a, b, more?, m }` (`LESSON_V2.md` §1bis), not `{ ns, m }`.
  **A walkway in a convoy is a PURSE only** (2026-11-26, lesson 4's forges agent): `Game.purseOf` counts a finished
  walkway as its planks (`planksOf`: Σ a ÷ crew — 80 on 16 / 20 spends 9 of 14), not a ÷ `builtWith` as a bridge; and
  the story suite's `kit/authoring/test/suites.js › convoysOf` skips walkways (a convoy of planks is bridges only —
  test `kit/authoring/suites.test.js`, `divisorIsles/purse.test.js`).
- **A TRY THAT DID NOT HOLD is heard by the story** (`story.onMiss(game, seg, b)`, optional — `Game.js › missed`,
  2026-11-26 for lesson 3 `fraction-irreductible`): cells left open, the post off a joint, the purse empty — the try is
  logged as before, and the story may look at it again (e.g. a mirror that stays shut until named planks were all
  fired). The kit's end card says « 0 chute » for a run with no failed try (owner, agreed 2026-11-26).
- **A guided retry never pushes a wave past the last gate** (2026-11-26, `kit/ladder.js › waveBack`): the crash « arches »
  of a retry on the last wave of a ladder came from there. **The hub map's labels wrap at 17rem** and
  `kit/mapNudge.js` moves a card by hand where two would still touch (far islands: lesson 3's labels still overlap by
  under 12 px — a debt). `Ladder` station of the class board: an optional `step.words` replaces its sentence.
- **THE FINAL MISSION — `story.mission`, ported from `rootCourts`** (2026-11-26; no lesson of this world gives one yet).
  `{ prompt, objective?, title, lead: [...], lines(), check(values) → 'ok' | a FACT, posters?, window?, text: { check,
  later, posters(left, of), spent }, onSolved?(game), onSpent?(game) }`. A board on the LAST island (a post with a
  beacon; `walkwayGame.js › missionOpen` — the story has one, not solved, he stands on the last island); E →
  `openMission()` → the overlay `{ type: 'mission' }`, `divisorIsles/Mission.jsx` (the lead, the kit's `UseLines`, the
  fact). `posters: n` — each wrong answer spends a poster of the RUN (`flags.missionRun`); the last one ends the run
  (`text.spent`, the boxes close, `onSpent`, `flags.missionRuns`), the next opening starts a new run; without `posters` a
  wrong try costs nothing but its fact (rootCourts). `window: { cycles, day(values), labels: { team(i), since(n),
  before(from) } }` — under the answer, the teams' rows on 31 days of 34 px around the typed day (`crews.js › windowOf`;
  the kit writes the day heads grouped by thousands, « 2 116 », and `since` / `before` must too — `mission.render.test.jsx`),
  run from the window's first day to it in ≈ 1,5 s; the fact shows when the run reaches it. A fact is written by the
  story from `crews.js › daysFact(cycles, day)` = { kind: 'start' | 'first' | 'again' | 'some' | 'none', working, idle }
  — from who works that day, never the answer. `solveMission()` keeps `flags.mission`, calls `onSolved`, and
  `arrive(last)` plays the finale only once the mission is solved. Hooks: `data-di-mission="open|over"`,
  `data-di-mission-lines` (its boxes `data-rf-use=<slot>`), `data-di-mission-check`, `data-di-mission-later`,
  `data-di-mission-fact`, `data-di-posters`, `data-di-mission-over`, `data-di-window`; `window.__mission` (dev). Tests:
  `walkwayGame.test.js`, `mission.render.test.jsx`. **Built as** (differs from the lesson-4 design, accepted 2026-11-26):
  the posters refill at the next OPENING of the board (no walk), and the day box is the story's `UseLines` box
  (`data-rf-use=<slot>`, not `data-di-in="day"`).
  **The plaque — the same mission with a FRACTION answer** (2026-11-26, for 3e `fraction-irreductible`, its design's
  « Kit work » 1; built as a variant of `story.mission`, not the design's `bossOverlay('write')`): `{ …, at: <island
  index>, opens: <segment id>, plaques: 2, refill: { at: <island index> }, write: { calc: { x, y, op, z, w }, p, q },
  jetty?: { lanterns, lit, red }, objective?: string | (game) => string, check(values, writing) }`.
  `at` — the board stands on that island (default the last); `opens` — the road out of it, a STANDING bridge, stays
  shut (deck hidden, not walkable) until the mission is solved (`walkwayGame.js › shutMissionRoad`, called by
  `restore`), then stands; the finale plays only when he reaches the last island. `plaques` is `posters` by its
  design's name (`text.plaques(left, of)` = `text.posters`). `refill.at` — after the last plaque of a run the board is
  shut (`missionWalkBack()`) until he stands on that island again; a ridden dash rail is then WALKABLE
  (`walkableSeg`: only when the story's mission has `refill` — every other lesson keeps the rail as it was). `write` —
  without `lines`, ONE fraction box (`plaque.js › plaqueLines`: slots `p` over `q`); the world judges what the typed
  fraction IS (`plaque.js › writingOf` → `{ kind: 'empty' | 'nan' | 'other' | 'notReduced' | 'ok', P, Q }`) and passes it
  to the story's `check(values, writing)`, which writes the refusal (no number); an empty or unreadable box spends no
  plaque; `p/q` must be the calculation's irreducible result (`checkWrite`, else the board throws at build). `jetty` —
  `lanterns` dark spheres along both sides of the road, `lit` of them lit on the solve, `red` of the lit ones red; no
  count is ever written. Evidence: the story sends the claim `fraction` with `op` (`kit/claims.js`). Tests:
  `plaque.test.js` (every writing P/Q ≤ 300 of 3/34 × 85/87 against a count; the server claim agrees),
  `walkwayGame.test.js` (the shut road, two plaques, the walk back, the rail, the lanterns, no finale before the last
  island), `mission.render.test.jsx`. **Never seen in a browser**: whether the rail reads as a road when walked, and the
  lanterns' look.

First used by lesson 4 `qasim-mushtarak-akbar` (keys 1 and 2: one choice of planks for two gaps; then planks that all
fill both, and a purse that only the longest pays). NOT yet unit-tested: the mechanic lives in the 3D runtime
(`Game.js`), which only the walks play.

## 2ter. No scrolling anywhere (owner rule; restated 2026-11-15: « the student must never scroll »)

Nothing in the game world scrolls — not the page, not a card, not a panel — and nothing is cut.

1. **Show less first.** A panel that risks being tall shows less: while training, the card's head steps back; once an exam
   answer is final, the input form is replaced by ONE line (the question and what was answered) so the correction and the
   shortcut have the room; an earlier step is read in place of the current one, not under it.
2. **`Fit` guarantees the rest** (`Fit.jsx`; it remembers the scale that overflowed and never grows back past it — a text in
   columns re-wraps when scaled and would otherwise loop for ever): every panel puts its content in this box — the pop-up cards, the practice hub, the
   model sheet, the body of a knowledge card, the bottom panel of a case. It never scrolls; when the content is taller than its
   room it is scaled down just enough, and grows back when there is room. It is the LAST resort: a panel whose content is scaled
   below ×0.8 is a panel to redesign (the walks print those places).
3. **Checked at every screenshot of a world's walk** (`noScroll`, `e2e/lib/walk.mjs`): nothing can scroll, no fitted box cuts
   its content, no panel leaves the screen, the page is not taller than the window.

## 2sexies. « Forge ta règle » — the rule forge (NOT validated)

> **THE ARCHITECTURE SINCE 2026-11-27 (owner: the navy mirror « gives the feeling of leaving the game world… a lot of
> questions, especially the last one »; study by four specialists and a played prototype,
> `docs/reports/mockups/forge-new-version.html`). What this section says of the screens below is read with these changes
> (`kit/RuleForge.jsx` header, `kit/ruleForge.css` « THE SHEET »):**
>
> - **A sheet on the world's table.** The forge is a sheet laid over the world, which stays in sight, blurred. Its colours
>   are tokens; a world gives its values with `parts.skin` (`'nile'`: papyrus and sandstone, `'isles'`: wood and sky,
>   `'courts'`: stone). The MIRROR (and an experiment a world frames, `.iq` / `.rq-iq`) is a LIGHT pane of the same world
>   in the sheet's frame (owner, 2026-11-28: « the blue colour does not fit the world's UI » — never a night glass):
>   sky on the islands, the river's haze on the Nile, pale stone in the courts (`--rf-glass-1/2`).
> - **The palette `--w-*`.** What a world draws in the forge (its experiments' style files, the court's drawing) and
>   the whole start test write NO fixed night colour: they use triplets — `rgb(var(--w-ink) / 0.3)` — of the families
>   `ink`, `soft`, `paper`, `ground`, and `cyan`, `gold`, `green`, `violet`, `orange` each with its `-ink` twin. Rule: an
>   INK (text, border, stroke, a tint under 50 %) is dark on a light ground; a SHAPE (an opaque fill) stays bright, and
>   dark text on a bright shape stays dark. Night values: `.di-root` (kit/styles/world.css); light values: `.rf-root`
>   and its skins (kit/ruleForge.css « THE SHEET »), `.lk-root--inline` (launchKit.css), `.ll-root` (the lesson lab, ONE
>   light set for every world — lessonLab.css), `.di-mapcard` and `.di-page` (the training space and the knowledge page,
>   sheets of the world too since 2026-11-28 — `kit/styles/sheets.css`, keyed by the shell's `data-gameworld`, which the
>   tools opened with no world carry as well). A number coloured inside a
>   formula (`\textcolor{#fbbf24}{…}`) is re-inked by `.rf-root .katex [style*=…]`. A new experiment uses the palette;
>   the brand blue of shapes (`#2f7df6`, `#3b5bdb`) is written as it is. A world part drawn on the sheet (its `Line`)
>   uses ink colours. The islands' workshop notebook (`Workshop.jsx`, a `.rf-root`) carries `data-rf-skin="isles"`.
> - **Three beats, shown as the key being made:** « Essaie » (the experiment or the predictions), « Grave ta règle »
>   (tiles, the mirror on his own lines, then its attacks), « Scelle ta clé » (the last step). A forge with no experiment
>   and no prediction shows two.
> - **Fewer presses.** A rule that agrees with all his lines is attacked at once (no « Chiche ! »). He says what his rule
>   announces and the mirror computes at once (no second button). The rule that holds meets at most `ATTACKS_MAX` (2)
>   attacks; a rule that does not hold still meets them all. The screen « say it in your words / Je scelle ma clé » is
>   gone: a rule that held is his key and the last step opens (`data-rf-sealed` on the rule's ribbon).
> - **The last step is written ONE LINE AT A TIME** (`UseLines step`): the line being written is whole; the lines after it
>   wait, dimmed, their choices folded to « … »; a written line folds each choice to what he picked (a click opens it
>   again). After a first « Vérifier » every line is open. It takes the whole sheet: the evidence column leaves.
> - **Not done yet (content, lesson by lesson):** the rule's CONDITION as a tile (« Si … alors … »), the last step
>   filled by pointing at the figure, the trap « ta clé ouvre-t-elle ici ? ». The prototype shows them on one key.
> - Walk hooks removed: `data-rf-dare`, `data-rf-fire`, `data-rf-seal`, `data-rf-words`; added: `data-rf-skin`,
>   `data-rf-beat`, `data-rf-step`.


> The forges and experiments below are the kit's and the worlds' (all kept); the lessons that carry the examples —
> the pilot, lessons 2–8 of the Algerian 4AM unit 1, the 1AM/2AM division road, the square-root lessons — are Algerian
> lessons, not in this repository (see the Algerian platform). A spec block, a hook or a test named here is real code;
> the numbers of a lesson are its example.

Owner, 2026-11-18: the method says the student discovers, touches, observes « until concluding the maths rule » — « how are we
giving him the chance to do that? »; the earlier answer (a space where he writes the rule after the manipulation) cannot tell
him whether his rule is right, and « it must be integrated in the game of the lesson, inside, not as a separate lab or game ».

On island D the game used to ask one multiple-choice question, then a tablet TOLD the rule. Now **the student defends his rule,
and the island's mirror judges it with bridges** (screen `kit/RuleForge.jsx`, frame `kit/forge.js`, overlay
`{ type: 'forge', key }`). The table below is the FIRST forge; the three others follow the same six steps (« The four forges »).
A forge with no `inquiry` whose `predictCases` returns no case — its evidence came from the WORLD, which held the
predictions (§2ter-1 « A situation lived on the islands ») — opens directly on ② its tiles, and its steps shown are
« Écris ta règle → Le miroir la teste → Scelle ta clé » (`kit/RuleForge.jsx`, since 2026-11-19):

| Step | What happens | Never |
|---|---|---|
| The evidence | the log of his crossings (its title is the forge's `T.log`, the lesson's word): every bridge he fired on the way (`Game.logBridge`, saved) — the last five of his own, then those the mirror builds in front of him (marked 🪞), eight lines, each a small drawn bridge | a line he did not see |
| ① « Prédis » | bridges he has NOT built: « will it hold? ». The mirror builds it plank by plank and writes its division. **Three right in a row = the rule is in his head** (at most six are asked; a trap of two even numbers that crumbles comes second) | « wrong »: a missed prediction is « Ta prédiction n’a pas vu juste cette fois. », and what the bridge did is a fact, in amber |
| ② « Écris ta règle » | in English, the Algerian lesson's frame: « the bridge holds when: [what do I read?] [how must it be?] » — two tiles among four and four: sixteen rules can be written, ONE holds | an empty box to write in |
| ③ « Le miroir la teste » | his rule is run on his OWN evidence, line by line; the first bridge that contradicts it stops it: (in English) « your rule says the bridge of 15 with plank 3 falls — but you saw it hold », with his rule applied to that bridge in words | the platform's opinion: the verdict is a bridge |
| The attack | a NEW gap. A false rule that survived the evidence: the smallest gap where it fails, which he SEES fall. The right rule: two hard gaps (two even numbers that crumble, an odd plank that holds). He first says what HIS rule predicts | a rule sealed without having been attacked |
| ④ « Scelle ta clé » | the rule that survives is his key; he may say it in his own words (optional); then one gap too long to count (about 100 cells): the division typed, and the rule decides | counting cells |
| The name | the tablet opens with « Une clé que tu as forgée »: HIS rule and his words first, then « Et voici son nom en mathématiques : » — the official wording and the word « diviseur » | the name before the idea |

- **A rule is two tiles `{ q, c }`** — a quantity read on the gap and the plank (`QUANTITIES`: the remainder, the quotient, the
  plank, the gap) and a condition on it (`CONDITIONS`: equals 0, is even, is smaller than the plank, is greater than 1) — so it can
  be EVALUATED on any bridge: that is what lets the game test it and look for the case that breaks it (`runOnEvidence`,
  `attacks`). The false rules are the ones students really hold: « the plank is even », « the remainder is smaller than the
  plank » (true of every division, so it says every bridge holds).
- **The robot helps without giving the rule** (« Aide-moi, Zéro », three nudges, `nudge`): two of his own bridges over the same
  gap to compare; two bridges built in the mirror, the same plank on a gap and on the next one; a choice of two rules that he
  must still test.
- **How the rule was found is kept** (`Game.sealRule` → `rules[<key>]` in the save): the tiles, his words, how many rules he
  tested, the nudges and the level they give (`alone` / `nudged` / `guided`), his predictions. Browser only for now: a teacher
  does not see it yet.
- **It cannot be skipped**: a forge left unfinished opens again at the next « Continuer l’aventure » (`Game.start`). The 3D world is not drawn
  behind it.
- Check: `divisorIsles/ruleForge.test.js` (the law of the world: exactly one of the sixteen rules agrees with every bridge;
  the evidence, the predictions, the nudges) and the lesson's `world/forges.test.js` (29 tests — for EACH of the four
  forges: sixteen rules can be written and one holds; every false rule is contradicted by the evidence or by an attack; the
  right rule survives two attacks; the predictions alternate; every sentence is worded; the last step refuses any wrong
  box). The story walk `gameworld-divisor-isles.mjs` (104 checks) crosses the four forges: in each a false rule is refuted
  in front of him, the right one is attacked, the last step is typed wrong then right, and the tablet shows HIS rule.

### The four forges of the pilot — no rule of the lesson is told

| Key | Where | The tiles (a rule = one per slot) | A false rule students hold | Its evidence | The last step, typed in its own shape |
|---|---|---|---|---|---|
| 🔑 `qasim-baqi` | island « L’île des miroirs » | what I read × how it must be (4 × 4) | « the plank is even » | his own crossing | the Euclidean division of a gap of about 100 cells, then « holds / crumbles » |
| 🗝️ `qasim-jidaa` | island E, after the storm | what I read × how it must be (4 × 4): « the gap = the plank × a natural number » | « the gap = the plank + a number » (true of every bridge) | his own crossing; the mirror writes a PRODUCT, never a remainder | `b × [k] = [p]`: the biggest product of the plank's table that does not pass the gap, then the verdict |
| 🗣️ `siyagh-mutakafia` | the guardians, once the four sentences are right | one slot per phrasing (4 × 2): is the number written first the plank or the gap? | « the plank is always written first » | the guardians' four sentences; a case is a SENTENCE — asked alone, then the mirror builds the bridge it means | one fact (`96 = 8 × 12`) written in the four sentences, eight boxes |
| ⭐ `wahid-wa-nafsuh` | the stone of island H, once the gap of 7 is understood | the shortest plank that always holds × the longest (4 × 4) | « a plank of 2 always holds », « twice the gap » (a multiple, not a divisor) | the mirror builds the two planks of HIS rule over the gaps he crossed | a gap never seen (143, 187…): the two planks that surely hold, no calculation |

**How a forge is made** (binding for the next lessons):

- **The kit runs it, the lesson describes it.** `kit/forge.js` documents the description: `key`, `slots` (the tiles),
  `says(rule, case)`, `isTheRule`, `ruleText`, `explain`, `caseId`, `evidence(rows)`, optional `tests(rule, rows)` (a rule
  that builds its own cases — the fourth forge), `predictCases`, `attacks`, `nudge`, `use` (`make`, `lines` of tokens with
  `slot()`, optional `verdict`, `check` → `'ok'` or a key of `text.use`), `logs`, `text`. A case always carries `held`:
  what the world really does with it. The lesson's forges are `world/forges.js` → `lesson.forges[key]`.
- **The world says what a case is and draws it.** Here a case is a bridge: `divisorIsles/ruleForge.js` (`outcome`,
  `holds`, `evidence`, the pool `SMALL`, `attackOn`, `casesOfKinds`, `nudgeWith`, the shared wording `BRIDGE_TEXT`, and
  the law of the world as a forge, `remainderForge(key)`) and `divisorIsles/forgeParts.jsx` (`FORGE_PARTS`: the bridge in
  the mirror, the line of evidence, the beats of a build). The class board still reads the remainder tiles from there.
- **The story opens it and goes on after it.** `Game.openForge(key)`; `sealRule(key, record)` opens the tablet, then
  `afterKey[key]` runs what the story does next; `pendingForge()` reopens a forge left unfinished. A forge cannot be
  closed.
- **Exactly ONE rule holds, and every other rule is refuted in front of the student.** Write the test first
  (`forges.test.js` is the model): every rule the tiles allow is run on the story's crossing and attacked.
- **A sentence is never shown with its answer.** A case that is a sentence is asked alone; its bridge is built after the
  answer (`forgeParts › Mirror`).
- **Formulas go through `MathText`.** An equality inside a sentence of a forge is written `$…$`; the screen renders the
  question, the attack, the last step and the rule applied to a case with it.
- **On a phone** the forge does not zoom itself (one scale): it has a compact layout in `kit/ruleForge.css`, and its list
  and its panel slide inside themselves.
- **12 px floor at every size** (2026-11-18 — not a phone-only rule): no visible text of the kit, the forge or the class
  board is under 12 px ON THE SCREEN (computed size × every CSS zoom). A small label is written
  `max(var(--di-min-font, 12px), <its size>)`; a frame that zooms itself below 1 sets `--di-min-font` to 12 px in its
  own units (the forge: `RuleForge › rf-fit`, 15 px at the 0.8 of 1024×768); a `<small>` with no size of its own is
  floored by `:where(.di-root) small` / `:where(.cs-root) small`. The knowledge map is NOT exempt (2026-11-19 — its labels
  were drawn at 10–11.5 px below 1101 px and under « Entraîne-toi »): `KnowledgePage` sets `--di-page-floor` (12 px ÷ the page's
  zoom) on its zoomed box, the map divides it again by its own ×0.84 while « Entraîne-toi » is open, and every text of the map
  (edge labels, a card's kind and title, the legend, the stars) is floored in `kit/styles/knowledge.css`; below 1101 px a
  card gives back the room with a smaller icon and padding. A `Fit` given a `floor` keeps 12 px while it shrinks: the exam sitting
  (§2quater) and, since 2026-11-19, every pop-up card of the world (`parts › Card` — a tablet with the student's own rule
  above a long list was shrunk to ×0.87 and its labels drawn at 11.4 px, lesson `qisma-iqlidiya-hasr`), the card panel of
  the knowledge page (`KnowledgePage › di-kpanel__body`, 2026-11-19 — a common mistake once uncovered, four parts, shrank
  to ×0.975 and its labels « L’erreur … Exemple » were drawn at 11.7 px) and, in the sitting, a TABLE of the bank: drawn by
  `problems/ProblemTable` in a fixed `text-sm`, it is floored on the paper and its long headers wrap inside their column
  (`examSitting.css`): it never slides sideways in a frame of its own. The walks check it
  at every screenshot (`e2e/lib/walk.mjs`): `fontFloor` is ON by default since 2026-11-19 (it was opt-in, at 11.5 px), the
  threshold is 12 px less only the rounding a zoom leaves (`FLOOR_PX = 11.95`), the knowledge map is no longer exempt, and a
  walk that switches it off (`fontFloor: false`) must say why in a comment; walks with their own `shot` call `tinyText(page)`, which does not measure a text hidden
  UNDER a layer that fills the window (a lab or a world opened over a page: the point at its middle belongs to that layer).
- **The panel fits under the mirror** (2026-11-19: the « Teste ma règle » button ran below the window at 720 units of height —
  1366×768, 1840×900 — in builds with three slots or with long two-line tiles plus the robot's experiment). The mirror row
  is `minmax(min-content, 15.5rem)`: it gives way, down to what it holds, when the panel needs the room (never cut,
  never pushing the panel out). Three slots are laid side by side (`.rf-tiles[data-rf-slots='3']`, like four and five);
  a tile wraps on a compact line (1.45) and the build panel keeps tighter gaps; while he builds, `RuleForge` passes
  `tight` to the world's `Mirror` (`parts.Mirror({ c, stage, fast, tight })`) — the bridge world then leaves out the empty
  band above a built bridge (same scale, less height: `divisorIsles/forgeParts.jsx`, `.rf-bridge.is-tight`).
- **A case that is a PAIR of gaps is drawn as two bridges** (2026-11-19, lesson 4's keys 1 and 2: the question named
  two gaps and one plank, the mirror drew one bridge). A case may carry `c.pair = { a, b, d, need? }`
  (`divisorIsles/forgeParts.jsx › PairMirror`): gap a above gap b at one scale, the plank laid on both at once, each
  bridge with its own held / fell look and what is left in amber (`data-rf-pair="A:B:d"`, `data-rf-pair-row`,
  `data-rf-fills`); its log line names both gaps and the plank on ONE line, with a mini of two bars and the lesson's
  tag (or `need` planks). A case that is neither a pair nor a sharing is a single bridge, as before.
- **A case that is a SHARING is drawn as a sharing, never as a bridge** (2026-11-19: the vases' forge of
  `qasim-mushtarak-akbar` drew « 36 roses and 60 lilies in 12 vases » as « plank 12 » over « 60 cells », and its log read
  « 56 plank 5 » — in English). A case of this world may carry `deal` (`divisorIsles/forgeParts.jsx`):
  `c.deal = { a: { n, item }, b: { n, item }, k, lot, claim? }` — the two collections (how many, and the kind of item: a
  glyph of `dealParts.jsx › GLYPHS`, rose / lily / apple / pear — the dates and figs of the Algerian world were replaced on 2026-11-23), the number of identical lots `k` and their kind `lot`
  (`vase`, `basket`: `dealParts.jsx › LOTS`), and `claim: [x, y]` when the case asks « does each lot hold x and y? ».
  Whether everything is shared is `fits` (or `held`), as for a bridge. The `Mirror` then draws it with the SAME pieces as
  the experiment `deal` (`dealParts.jsx`: `GlyphDefs`, `Pile`, `Lot`, `LotShape` — `InquiryDeal.jsx` draws with them too):
  a 1000 × 230 scene in the bridge's box (`.rf-deal`, 46rem × 10.6rem, also `tight`), the table on top with its two piles
  and their counts and, between them, the kind of lot and its number; the k lots under it. `ask`: the collections and
  the EMPTY lots (a claim drawn faint in them — or once over them, numbers and drawings only, when its items would be too
  small); `build`: the world deals, one round per beat (`beats` = the rounds of the deal); `done`: what is left stays on
  the table, set apart in amber and blinking, or the lots glow when nothing is left. Up to two collections of 60 and 12
  lots stay legible (a pile of 60 is three rows of twenty; the numbers are drawn at 17 px or more at 1024 × 768). Its
  `Line` names no plank: the two counts with their item glyphs, the case's `tag`, and a mini of k small lots plus an amber
  block when something is left. Hooks: `data-rf-deal="nA:nB:k"`, `data-rf-stage`, `data-iq-lot` / `data-iq-holds`,
  `data-iq-pile` / `data-iq-count`, `data-rf-claim`. A case with no `deal` is a bridge, drawn as before. Tested:
  `divisorIsles/forgeParts.render.test.jsx`. A case drawn as a bridge that is NOT about a plank (lesson 6's ⏱️: a pair of
  numbers and their two notebooks) carries `head` (« 1003 et 34 »): its log line names it so, never « a planche b » (A10).
- **A list is a French sentence** (`kit/authoring/numbers.js › listFr`: « 1, 2, 4 et 8 » — commas, « et » before the last
  item, no space before a comma, so a line can break only after a comma and never starts with one; the Algerian rule — a
  no-break space before each Arabic comma — left with the Arabic). Used by `divisorIsles/strings.js` (the divisors
  listed after a mistake), the kit's `text.js` and the launch kit's list cards (`LAUNCH_KIT.md` §4).
- **A fact under a verdict** (`.rf-fb > span`, the child only): a formula inside it keeps KaTeX's inline boxes (a block on
  every span had broken « 72 = 3 × 24 » into a column of atoms).
- **A typed remainder box holds the slip it exists to catch**: `slot('r', …, w)` takes as many digits as the remainder
  written one plank too few (`r + b`) — a box of 2 digits read « 126 » as « 12 » and answered « the sum is wrong » instead
  of « too big » (`qisma-iqlidiya-baqi`, 2750 ÷ 64). Tested in that lesson's `forges.test.js`.
- **The evidence fits its column** (2026-11-19: at 1840×900, in the last step and the sealed step of the forges whose cases
  are SENTENCES — lessons `qisma-iqlidiya-baqi`, `qisma-iqlidiya-hasr` — eight long sentences ran below the window). The log
  never scrolls and is never cut: (1) a sentence row holds two lines at most (`.rf-line--sentence > span`, line clamp; its
  verdict stays beside it; the whole sentence is the row's `title`); (2) the list takes only the room its column has left
  (`.rf-log ul { flex: 1 1 0; overflow: hidden }`) and `RuleForge` measures it before paint: while it is taller than that
  room, the OLDEST row leaves, until the rest fit (per layout: phase, number of rows, window size, zoom — a new layout starts
  from all rows again). The row that matters always stays: the newest — or, while the mirror marks the rows, the row it is
  marking or the one that refuted his rule — while the mirror tests, EVERY row he made is offered to that window, not only
  the last `EVIDENCE_MAX` (2026-11-19: a summit search of 15 planks was refuted by its first plank, which had left). Only fewer rows are shown, never another student's or invented evidence; the
  rows that left are still in the forge's evidence (the test runs on all of them). A phone held sideways is unchanged (its
  list slides inside itself).
- **A forge whose experiment WRITES the rule (`inquiry.writes`) holds no false tile** (2026-11-19, `khawass-qawasim`):
  `RuleForge` skips the tiles there (`phases` = « Explore → Le miroir la teste → Scelle ta clé ») and the world's screen hands over only
  an ACCEPTED claim or a complete proof, so a false tile, a help on tiles or a test of a false rule on his rows could never
  be shown. Such a forge keeps ONE option per slot (the rule — its sentence for the tablet), the two attacks, the seal and
  the last step; its false rules are refuted where he writes them (the `peel` table refuses a claim that takes in an
  intruder, a false `letters` card is answered by numbers), and the lesson's `inquiries.test.js` enumerates them.
- **After an experiment no prediction is asked**: the experiment held them. `RuleForge` still calls `forge.predictCases`
  for every forge (`kit/RuleForge.jsx`, at mount), so a forge that opens on an experiment returns `[]`
  (`khawass-qawasim › noPredictions`, its four forges) and leaves the words of that step (`text.ask`, `fact`, `next`)
  unwritten. (Other v2 lessons still return cases there; on a forge that opens on an experiment the kit has no
  « Prédis » phase, so they are computed and never shown.)
- **The last step (`use`) asks ONE verdict** besides its lines: `use.verdict` is a single yes / no
  (`data-rf-use-verdict`, `RuleForge.jsx`), and `check(case, values, verdict)` receives one boolean. Since 2026-11-24
  (carried from the Algerian platform with commit `784f483a`) any other judgement is a CHOICE token of a line (below),
  as many as the step needs.
- **The last step may draw its figure** (2026-11-24, optional): a world whose `parts` carry `UseFigure({ c })` gets it
  drawn beside the step (`.rf-usewith`: one column — the question, the lines, the buttons, the feedback — and the figure,
  `data-rf-use-figure`); `c` is `forge.use.figure(case)` when the lesson gives it, else the case `use.make()` gave. A
  world without that part draws the step as before. No French world gives `UseFigure` yet (**Planned**, with « Les
  pyramides »).
- **The tokens of a `use` line** (2026-11-24; built by `authoring/forgeBlocks.js`, drawn by `RuleForge.jsx › UseLines`;
  `check` receives `{ [name]: text }`):

  | Token | Built with | Drawn | Hooks |
  |---|---|---|---|
  | a printed string | `'='`, `'AB'` | `<b>` | — |
  | a box, digits only | `slot(name, label, w)` | `<input inputMode="numeric">`, w digits | `data-rf-use=<name>` |
  | a DECIMAL box | `decimalBox(name, label, w = 5)` = `slot(name, label, w, { decimal: true })` | `<input inputMode="decimal">`: digits and ONE comma, a point typed becomes a comma, w characters with the comma (`forge.js › typedDecimal`) | `data-rf-use=<name>` + `data-rf-decimal` |
  | a CHOICE | `choiceBox(name, label, options, { dir })` — options strings or `{ id, text }`, `dir` `'ltr'` by default | `kit/ChoiceToken.jsx`: a radio group of buttons all visible, click or arrows in reading order (→ forward on a left-to-right line), Home / End, Tab enters on the picked one; never inside a `<label>`; its value is the id picked | `data-kit-choice=<name>` (+ `data-kit-chosen=<id>`, '' while none), `data-kit-option=<id>`, `aria-checked` |
  | a fraction | `fractionBox`, `givenFraction`, `ratioChoice(n, d, options, { dOptions })` (a ratio of segment names: a choice over a real bar over a choice, labelled « le numérateur » / « le dénominateur ») | stacked, `di-frac` | `data-rf-frac="n/d"` and its parts' hooks |

  A decimal value is TEXT (« 57,5 »): the lesson reads it with `exact.js › read` / `tryRead`, never `Number` (NaN). A
  box is answered under its `slot`, a choice under its `choice` (`forge.js › boxName`); `boxesOf(tokens)` lists both, a
  fraction's parts in order. The look of a choice is `kit-choice` (`styles/trainer.css` — the one place; `ruleForge.css`
  sizes it in cyan; ≥ 12 px). `describeForges` reads them: a choice's right value is one of its option ids and EVERY
  other option must be refused with a sentence of `text.use`; a decimal answer is written `\d+(,\d+)?` and is made
  wrong by + 100 exactly (« 157,5 »). Tests: `kit/choiceDecimal.render.test.jsx`. Walked by no walk yet; no French
  lesson uses a decimal box or a choice yet.
- **A fraction in the last step is typed in its own shape** (2026-11-20, lesson 8 `ikhtizal-kasr` first): a token
  `{ frac: { n, d } }` of a `use` line, each part a box `slot(…)` or a printed number — built with
  `authoring/forgeBlocks.js › fractionBox(n, d, { w, nw, dw })` (typed) and `givenFraction(n, d)` (printed; never
  `'66/78'` as a string token). `kit/RuleForge.jsx › UseLines` draws it stacked with the trainer's classes
  (`span.di-frac.rf-frac`, `dir="ltr"`, `data-rf-frac="n/d"` — the box names or the numbers —, `di-frac--typed` when it
  holds boxes; `span.di-frac__bar`); its boxes keep `data-rf-use=<name>` and `aria-label` (the lesson's words for numerator / denominator),
  numerator first, no label under them. `kit/ruleForge.css` only sizes them (2.6rem one-line step, 2.1rem on a step of
  several lines) and centres a line that holds one. The boxes of a line are `forgeBlocks.js › boxesOf(tokens)` (a
  fraction gives its numerator's box, then its denominator's) — the frame reads them so. Tests:
  `kit/ruleForgeFrac.render.test.jsx`. `authoring/test/suites.js › describeForges` reads a line's boxes with `boxesOf`
  (and the typography of each part with `forgeBlocks.js › partsOf`); `describeLimits` counts a fraction as ONE object of
  its line.
- **A power in the last step is typed in its own shape** (2026-11-23, for the French lesson `decomposer-en-facteurs-premiers`,
  key 2: « 1 400 = 2³ × 5² × 7 »): a token `{ pow: { base, exp } }` of a `use` line, each part a box `slot(…)` or a printed
  number — built with `authoring/forgeBlocks.js › powerBox(base, expName, { w = 1 })` (the exponent typed, its box named
  « exposant »; `base` a printed number, or a `slot(…)` when the base is typed too) and `givenPower(base, exp)` (printed;
  never `'2^3'` as a string token). `kit/RuleForge.jsx › UseLines` draws it as ONE block `span.rf-pow` (`dir="ltr"`,
  `data-rf-pow="base^exp"` — the box names or the numbers —, `rf-pow--typed` when it holds a box): the base
  (`span.rf-pow__base`), then the exponent RAISED in a `sup.rf-pow__exp` — live DOM text; a typed exponent is a small box
  (2rem, 1.6rem on a step of several lines: `kit/ruleForge.css`) with `data-rf-use=<name>` and `aria-label` « exposant »,
  no label under it. The DOM order is the keyboard's: base, then exponent. `boxesOf` gives a power's base box (if any),
  then its exponent's; `describeForges` and `describeLimits` read it like a fraction (ONE unit of its line). Example:
  `line(['1 400', '=', powerBox(2, 'e2'), '×', powerBox(5, 'e5'), '×', '7'])`. Tests: `kit/ruleForgePow.render.test.jsx`,
  `kit/authoring/forgeBlocks.test.js`. **The trainer's sheet draws it too** (2026-11-23): `kit/Trainer.jsx › FormLines`
  reads the token `{ pow: { base, exp } }` of an exam form, each part a box `{ num, label, w? }` or a printed number —
  e.g. `{ pow: { base: '2', exp: { num: 'e2', label: 'exposant de 2', w: 2 } } }` — as `span.di-pow >
  span.di-pow__base + sup.di-pow__exp` (`dir="ltr"`, `data-di-pow="2^e2"`, `di-pow--typed`; the forge's DOM with the
  trainer's own classes, `styles/trainer.css`), the box keeping `data-di-tr=<num>`; ONE answer of its line
  (`suites.js › answersOnLine`); `describeTrainer` refuses a power with a part missing and an exponent box typed flat
  after its printed base. A box of a form may carry `w` (digits; 3 by default). The exam SITTING does not draw forms (it
  draws the bank's steps with the practice widgets: a `factorization` step is `FactorizationInput`). Test:
  `kit/trainerPow.render.test.jsx`.
- **A case that is a FRACTION** (lesson 8): drawn as a `pair` — `{ a: the whole, b: its lit stretch, d: the plank laid
  on both }` — with its own `head` (an isolated LTR run, « 66/78 → 33/39 »): `forgeParts.jsx › Line` then names the
  pair by that head, never « 78 et 66 planche 6 ».
- **A case that is a FACTOR LADDER** (2026-11-23, for `decomposer-en-facteurs-premiers`; design page « name what each
  surface draws »): `c.factor = { n, planks, fell? }` — the number, the planks laid on it in his order (each must hold on
  what the ones before left: `factorLadder.js › factorRungs` refuses otherwise), and `fell`, a plank tried on what is left
  that did NOT hold (refused when it holds). `forgeParts.jsx › FactorMirror` draws it in the bridge's box (720 × 150, also
  `tight`): the number on the left, the planks in a row as PLANKS with their lengths written on them (26 units) and nothing
  between them — no product, no power, no name —, then where they took it (a green « 1 », or what is left in amber) and
  the plank that fell there, dashed amber, falling. `ask`: the number alone; `build`: the planks, one per beat (`beats` =
  the planks, + 1 for `fell`); `done`: the end box. A factor case that does not hold keeps its planks laid (only `fell`
  falls). Its `Line` names the number and its planks as small planks (`rf-factorhead`, `data-rf-factor-head="n:2.2.3"`) and,
  unless the case has a `tag`, where they took it (`FORGE_TEXT.factorEnd` « arrive à 1 » / « s’arrête sur 12 », with
  `factorFell` « la planche de 5 tombe »); a mini of its planks plus an amber block when it did not reach 1. Hooks:
  `data-rf-factor="n:2.2.3[:fell]"`, `data-rf-factor-plank`, `data-rf-factor-fell`, `data-rf-factor-left`. Tested:
  `divisorIsles/forgeParts.render.test.jsx`.
- NOT done: the class board (`LessonBoard`) forges only the first rule with the class; the three others are still asked
  and proved there. How a rule was found is kept in the browser only.

### « Explore » — a rule found by an experiment of ITS OWN nature (owner, 2026-11-17)

> « it is stacked to the same analogy used on the lesson 1 but each rule has its own nature and way of discovery, the
> student get lost at some point and he suddenly get told the rule » — then: « by experiencing, touching, step by step:
> the student is never told the rule, he gets the rule himself ».

The mirror with its tiles (predict → write → test) fits a rule that is ONE condition on a case the student has built
(the remainder, the product). It does not fit every rule: asked in the same mirror, « where does the search stop? » and
« what to read instead of dividing? » were abstract questions, and their help ended on a choice between two written
rules — the rule was told. **A rule whose nature is a search, a pattern or a procedure is FOUND FIRST, by an experiment
made for it.** The forge then opens on that experiment:

- **`forge.inquiry`** (the lesson's data: its numbers and its words) and **`parts.Inquiry`** (the world's screen) make
  the first phase of `RuleForge` — « Explore ». No prediction is asked and no tile is offered before it is over.
- **`forge.fromInquiry(result)`** says what the experiment gives the mirror: `rows` — the evidence is what HE did in it —
  and, when the experiment itself wrote the rule (`inquiry.writes`), `rule`: what he claimed and the world accepted IS his
  rule, the tiles are skipped and the mirror ATTACKS it at once. The steps shown are then « Explore → Le miroir la teste →
  Scelle ta clé »; otherwise « Explore → Écris ta règle → Le miroir la teste → Scelle ta clé ». The predictions are not asked again: the experiment
  held them.
- **A finished investigation is KEPT** (2026-11-23, first French lesson): `RuleForge` saves its result in the world's
  flags (`flags.inquiries[key]`, then `game.save()`); a forge opened again on that save (its ✕, a closed page) starts on
  the tiles with the evidence read from it. An investigation that writes the rule (`inquiry.writes`) is played again.
  Test: `kit/ruleForgeKept.render.test.jsx`.
- **`use.column: true`**: the last step's four lines stay in ONE column (a ladder of divisions read top to bottom: 126 | 2,
  63 | 3…) instead of the two columns four lines get by default (`RuleForge.jsx › UseLines`, `data-rf-column`).
- **The help of such a forge never narrows to a choice of two rules**: its third help is one more pair of cases to look at.
- **An experiment says facts, never the rule**: every sentence tells what the strip or the chart has just done (a test
  of the lesson forbids the words of the rule in them); a miss is answered by a fact (« its partner 4 was tried before
  it »), never by « wrong »; the student predicts before the world shows; what he found stays on screen in his words.
- **It starts from what he has just done**: the gap of the island he crossed, the question the stone asked. A question
  the student cannot answer yet OPENS the search — it is never asked as a quiz before the rule exists — and comes back as
  the last step of the forge (`use`).

**Every key of `qawasim-adad-tabii` opens on an experiment — four keys, four kinds** (owner, the same day: « not only
this one … all the steps of rule discovery »); a test of the lesson fails if two of its keys share a kind.

The twenty-four kinds of `divisorIsles/` (`crews`, the twenty-fourth, 2026-11-26: its own files `crews.js`, `InquiryCrews.jsx`, `inquiryCrews.css`) (logic `inquiry.js`; screens `Inquiry.jsx` — strip and chart —, `InquiryMoves.jsx`
— wall and saw —, `InquiryCombine.jsx` — join and stack —, `InquiryProof.jsx` — peel and letters —,
`InquiryDivision.jsx` — groups, rebuild, estimate, bracket —, `InquiryGcd.jsx` — common, ladder, nest —,
`InquiryCycle.jsx` — cycle, with its own logic `cycle.js` and styles `inquiryCycle.css`, added on 2026-11-19 for the
second key of `qisma-iqlidiya-baqi` —, and `InquirySummit.jsx` — summit — and `InquiryDeal.jsx` — deal —, each with its
own logic (`summit.js`, `deal.js`) and styles (`inquirySummit.css`, `inquiryDeal.css`), added on 2026-11-19 for 4AM
unit 1, batch 2, and `InquiryLists.jsx` — lists — with `lists.js` and
`inquiryLists.css`, added the same day for lesson 5 `tayin-pgcd`, and `InquirySort.jsx` — sort — with `sort.js` and
`inquirySort.css`, added the same day for lessons 7 and 8, and `InquiryMeasure.jsx` — measure — and `InquiryPart.jsx`
— part — with `measure.js`, `part.js`, `inquiryMeasure.css`, `inquiryPart.css`, added the same day for lesson 8
`ikhtizal-kasr`, and `InquirySheet.jsx` — sheet — with `sheet.js` and `inquirySheet.css`, added on 2026-11-23 for the French
lesson `decomposer-en-facteurs-premiers` (with the ladder's mode `factor`: `InquiryFactor.jsx`, `factorLadder.js`,
`inquiryFactor.css`); what every screen shares — the walks' dev hooks `FAST` / `expose`, the scene's frame
`X0` / `SPAN`, the timers `useLater`, the « yes / no » of a prediction — is ONE copy in `inquiryParts.jsx` (2026-11-19);
styles `inquiry.css`; join … letters were added on 2026-11-18 for `khawass-qawasim`, groups … bracket the same day for the
Euclidean division of 1AM `qisma-iqlidiya-baqi` and 2AM `qisma-iqlidiya-hasr`, common … nest the same day for the
greatest common divisor of 4AM unit 1 (PGCD, Euclid's algorithms, coprime numbers, reducing fractions). 1AM
`qawaid-qabiliyat-qisma` (2026-11-19) plays keys 1 and 2 on `chart` — key 1 with the link `equals` (planks 5 then 2),
key 2 with `divides` (planks 9 then 3) — and key 3 on `join`, mode `sum`: plank 4 on a gap of whole hundreds GLUED to a
short gap (100 + 28, 100 + 26, 300 + 28, 200 + 26, 200 + 12, 300 + 22; hundreds stop at 300, the scale of the `join`
drawing); its `inquiries.test.js` fails if two keys share a (kind, mode) — see the note under the `chart` row):

| Kind | The rule it finds | What the student does |
|---|---|---|
| `turn` | a bridge that holds gives a second one (a = d × e, read both ways) | lifts the planks of HIS first bridge one by one into a WALL (one row per plank), then takes the wall down column by column: the same cells are the second bridge. Then he says what the columns will give BEFORE the wall is turned: a bridge that held, a bridge that fell (its wall is ragged — unequal columns, no plank), a square wall (the plank itself), and a bridge that is not drawn. Then he writes his rule with the tiles. |
| `cut` | the plank fills the gap when the count of planks is a natural number | on the gap no mould filled, his hand SLIDES the length of the plank: the planks are laid again at once, with the piece that would have to be sawn, and the count written as the quotient; the lengths he tried make a table. He says how many lengths need no cut (answered with the ones HE found). Then he judges planks from the quotient ALONE, before the saw lays them. Then he writes his rule with the tiles. |
| `pairs` | where the search for all the planks of a gap stops | tries the planks of ONE gap in order; a plank and its partner (gap ÷ plank, whole or not) walk toward each other on a strip and CROSS; past the crossing every partner is a plank already tried. First gap: after the crossing, « can a new plank still appear? » — on « maybe » the world tries every plank up to the gap in front of him. A LONG gap (under 22 px a plank: 91, 97, 221 cases) is drawn in two parts — the tried planks and the crossing at full size, a visible break, the rest squeezed (`Inquiry.jsx › stripScale`, 2026-11-23); the planks that fell are named all together or not at all. Next gaps: he says the last plank BEFORE trying; the squares join the table from the second gap; on the last gap only the planks and their squares are shown before any trial. Then he writes his rule with the tiles. |
| `chart` | what to read in a number instead of dividing | tests ONE plank on the gaps of a chart (a row per tens digit, a column per units digit), one after the other, then lets the world finish; chooses a LENS (units digit, tens digit, sum of the digits) and what he claims of it (its values, or the number it is divisible by): the chart shows the cells that are not green his claim takes in and counts the green cells it leaves out; a claim that holds is tried on the next hundred — he tests its first gaps HIMSELF, one after the other with their divisions written (`spec.nextManual`, default 3; the lead is `text.confirmTest(b, from, n)`, or the world's own sentence when the lesson gives none), his claim outlined on every gap tested, then the world finishes the hundred (`text.confirming`) — the hundred is never only watched. Plank 4, which no single digit and no sum separates, is offered a fourth lens: the number the tens and the units write (`last2`) — on the first chart it is the gap itself, and the next hundred is where it is tried. Today only `qawasim-adad-tabii` (4AM) offers that lens; `qawaid-qabiliyat-qisma` (1AM) finds plank 4's reading on `join` instead (note below the table). |
| `join` | a common divisor of a and b divides a + b and a − b | sees two bridges with plank d (filled, or a piece left: a FACT, with `a = d × q + r` written under each); says BEFORE whether d will still fill the gap made by GLUING them (`sum`) or by cutting the shorter off the longer (`diff`); the world slides the second strip after the first (or over its end, and the cut part falls), lays the planks again and writes `a ± b = v` and `v = d × q + r`. A round where neither gap is filled and the glued one holds anyway (22 + 20 with 7) is shown, never hidden. What he found stays in a list. |
| `stack` | a divisor of a number divides every multiple of it | sees the gap `base` with plank d; for each k says BEFORE whether d fills k copies glued end to end; the copies travel from the gap into a row (2 and 3 drawn, up to 12 packed, more only as a number line with « k × base »), the planks are laid and the calculation written (`k × base = total`, `total = d × q + r`, and `k × (base ÷ d)` planks when d fills the gap). An optional second round has a gap the plank does NOT fill where some copies are filled anyway (14 on 21: two copies) — a fact, never a verdict. |
| `peel` | a common divisor of a and b divides the remainder of a ÷ b | presses once: the world lays planks of b on the gap a again and again (`a − b = …` written at each step, a sound per plank) down to the piece r < b, and writes `a = b × q + r`. For each plank of the round the table says whether it fills a and whether it fills b (with both divisions written); he says whether it fills the PIECE before the world lays it there. The table of every round stays. Then he BUILDS his claim from the table's columns — « if the plank [fills a] [and / or] [fills b], it fills the piece »: the table outlines the rows his claim takes in, in orange those whose plank does not fill the piece; the claim that takes in no such row (and at least one row) is his rule (`writes: true`). |
| `letters` | how to prove an « if … then … » for every number (a procedure) | checks the statement on numbers he is given (`a + b = d × □`, he presses □); the world changes the numbers and puts his last line against them (it does not carry over), then hides a number (nothing to compute). Then he assembles the proof from CARDS into numbered slots: a false card is answered by a sample where its numbers do not match (« with d = 3, a = 12, b = 6 this line gives 24, but a + b is 18 »), a card placed too early by what it uses that no line above has written (« this line needs k′ »). The proof he built is the rule (`writes: true`). |
| `groups` | lay as many full planks as fit; the quotient counts them; stop when what is left is shorter than a plank (a SEARCH) | lays planks of b on a gap of a ONE AT A TIME and says BEFORE each one « will one more plank fit? » (yes / no); the world lays it (`plank` sound, `a − b × k = left` written, the cells left labelled on the strip) or shows it hanging past the dashed end of the gap (`hit`, `b > left` written). A round may have b > a (no plank fits), an exact fit (the plank that does not fit hangs over 0 cells), or a big gap (a ≥ 10 b: after `manual` predictions « finish » (the lesson's button) lets the world lay the rest quickly, `sweep` per plank). Then he types how many planks and how many cells are left (two boxes); a miss is answered by a fact and the planks get their numbers; his answers stay in the list. |
| `rebuild` | a = b × q + r — the gap is rebuilt from its planks and its piece (a PATTERN read backwards) | sees q planks of b and a piece of r cells lying on a gap hidden under a CLOTH; types the gap's length in its template « b × q + r = □ » (a round may be `bare`: the box alone); the cloth is lifted (`sweep`), the gap and `b × q + r = a` are shown. A round with r ≥ b: after the lift the world lays the planks that fit in the piece (`plank` each, drawn green) and writes `a = b × q′ + r′` — a fact: that piece was not left over. |
| `estimate` | the technique for a big gap and a long plank: estimate the tens of planks, then the units (hundreds first when there are that many) (a PROCEDURE) | the whole gap is a bar; under it a RULER of the current step from 0 to 10 marks of b × 10^place (×10, ×20 … ×90, then ×1 … ×9), with what is left as a gold flag; he presses the biggest mark that does not pass the flag (chips 0 … 9 × 10^place). A mark past the flag, or one with room for the next mark, is answered by the fact (`fail`); the right one lays that block of planks (`sweep`, `plank`) and writes `from − b × count = left`. The steps are the kit's long division (`kit/longDivision.js`), so a 0 in the quotient is a step too. At the end `a = b × q + r` (`gate`). **Blind** (`blind: true` on the spec or on one round — 2026-11-19, for a three-digit plank whose multiples he does not know): the marks show their count only (« ×10 » … « ×1 » …), never the product, and the gold flag stands APART at the ruler's right end (placed on the ruler it would show which mark passes it); he presses a mark, THEN the world writes `b × count = value` against what is left (`value > left` — past the flag; `value + unit = next ≤ left` — room for one more), and every product he revealed stays under its mark until the step is laid (`data-iq-shown`). Every mark he pressed, refused ones included, is in the result's `guesses`. Without `blind` the ruler prints every product, as before. **Used by** 1AM `qisma-iqlidiya-baqi` (two-digit planks, sighted) and 2AM `qisma-iqlidiya-hasr` key 1 (`ESTIMATE_INQUIRY`: `blind: true`, THREE-digit planks 208, 248, 365 on the gap 4576 he has just crossed, then 2241 ÷ 365 and 22152 ÷ 208; the first round — the plank that filled his gap — is sighted, `blind: false`). The mirror of that forge draws what is left cell by cell up to `DRAW_MAX = 2600` cells (`world/forges.js`): its speed with that many cells has NOT been measured. |
| `bracket` | a ÷ b lies between two consecutive natural numbers — the planks that are full and the planks that are needed; it IS a natural number exactly when nothing is left (a BRACKETING) | a number line of the multiples of b (eight steps around the flag, « … » and 0 at the left when the window does not start at 0; the mark below the flag stands 1 to 5 steps from the window's start, from (a + b) mod 5, so the flag's place changes with the round) with the gap a as a gold flag; he types the two numbers in the template « b × □ ≤ a < b × □ »; a miss is answered by the two products he made; the right pair lights the two marks (`b×lo`, `b×hi`) and the step between them, then he says whether the flag stands BETWEEN two marks or ON one; the world writes `a ÷ b` (`quotientTex`, computed on integers: a natural number, an exact decimal written exactly — 23 ÷ 5 = 4,6 —, or two places and « … » when it goes on) and `a = b × q + r`. Rounds include flags ON a mark (a multiple of b): the template still accepts exactly one pair (the mark the flag stands on, and the next), and once he has answered, that mark takes the flag's gold (`data-iq-onmark`) beside `a = b × q + 0`. |
| `common` | the planks that hold BOTH gaps; the longest of them (the greatest common divisor) (a SEARCH over two gaps) | two strips, gap a above gap b; he TAKES each candidate plank from the tray and says BEFORE, twice, whether it holds a and whether it holds b (yes / no each, then « place », the lesson's word); the world lays it on both strips (`plank`), writes both divisions (`a = d × q + r`, rest green when 0) and the plank goes to its shelf: « a only », « b only », « both » (a fourth shelf « neither » appears only when a candidate holds neither). When the tray is empty he marks the longest plank of « both » and types how many planks « both » holds; a miss is answered by the fact (`sayMiss`) and he tries again. Rounds may have only the plank 1 in common, b a multiple of a, a = b. **`crown: false`** (spec or round, 2026-11-19): the experiment ends when the tray is empty and he has typed how many planks « both » holds — the longest is NOT asked, no chip of a shelf can be marked and nothing names or outlines the longest (the longest is its own search, `summit`; used where a lesson keeps the shelves and the next lesson searches the longest). Absent = the behaviour above. **Mode `witness`** (spec `mode: 'witness'`, 2026-11-19 — « ONE witness is enough »): the tray is the planks the lesson passes (the divisibility rules' 2, 3, 5, 9, 10); he takes and predicts as above, but the round ENDS as soon as ONE plank stands on the shelf « both »: the planks left stay in the tray (disabled) and the world asks « is one enough? » (yes / no — his answer is kept; the fact shown either way is that the round is over with one plank, no rule sentence). A tray where no plank fills both (85 and 119: their common plank 17 is not among the rules' planks) ends when the tray is empty, on the fact « no plank of this tray fills both » only — the kit never says the gaps share no plank, never names 17. The longest is never asked. **A gap of 0 cells** (lesson 5, « direct results »: `{ a: 27, b: 0 }`) is allowed in `common` (one gap only, never both): it is drawn as an empty dashed mark with its « 0 », no plank lies on it, every plank « fills » it and the calculation reads `0 = d × 0 + 0`; twins (27 ; 27) and (27 ; 1) play as any pair. |
| `ladder` | a pair of gaps can be replaced by a simpler pair that keeps the same common planks, until one gap is gone; the last value that is not 0 is the longest common plank (Euclid — a PROCEDURE, `mode: 'subtract'` or `'divide'`) | a ladder of rows (left to right: its number, a bar of the gap a with the plank(s) b laid and the piece left in amber, the pair `(a ; b)` and its calculation `a − b = …` or `a = b × q + r`, then the planks that hold both gaps of that row with a ✓ — the same list on every row, a FACT). He types the NEXT pair `( □ ; □ )` (either order) for the first `manual` rows; the world writes the row anyway and answers by the fact. Then he types how many rows the ladder will have; the world finishes it (`sweep` per row, `gate` at the end) and the last value that is not 0 is lit gold. More than six rows: the first, one folded line « … », the last four. The result keeps the number of rows, so a lesson can compare the two modes on the same pair. **Mode `fold`** (2026-11-19 — « the remainder keeps the common planks »): the world writes the subtraction rows that take away the SAME gap (962 − 296 = 666, 666 − 296 = 370, 370 − 296 = 74), then he folds them into one line in its template `962 = 296 × □ + □`; a wrong fold is answered by the rows themselves (each row of the run counted 1×, 2×, 3×, what is left amber) and he folds again; the run becomes one folded line (its rows named « 1–3 », its bar, `a = b × q + r`, the ✓ list); after his `folds` runs the world finishes the ladder in folded lines and the last value that is not 0 is lit gold. **Mode `both`** (« which algorithm is faster »): the two ladders of the SAME pair side by side, subtractions and divisions; BEFORE they run he says which will be shorter — or « the same » — and by how many rows; the world runs both in step (a row of each per beat) and the counts stand under them. The drawing is bars only, all rows of both ladders sharing one height that shrinks with the longer ladder (1003 and 34: 31 rows against 2 on one screen, never scrolled); under each ladder its newest row as a formula. The same length happens only for twin gaps (a = b: one row each) — the logic's test sweeps it. **Mode `factor`** (2026-11-23, French `decomposer-en-facteurs-premiers` key 1 — a decomposition, not a gcd: its own files `InquiryFactor.jsx`, `factorLadder.js`, `inquiryFactor.css`): ONE gap n and a RACK of planks (the lesson's: 2, 3, 4, 5, 6, 7, 9, 11…). He takes the plank of his choice; the world lays it on the gap, drawn at ONE scale for the round. A plank that divides is laid edge to edge, the gap SHRINKS to the quotient and a notebook line is written in the layout of the `divide` ladder (its number, its bar, « 72 ÷ 2 = 36 »); one that does not divide FALLS from the end of the gap (what is left amber), the gap stays and its chip is marked (dashed amber) on that gap only. The rack never empties: a plank that held may — must — be taken again; a composite plank that divides is laid like any other. More than five lines: the first, « … », the last three. At 1 the planks that held stand in a row as PLANKS (no product, no power, no name). Every attempt, held or fell, is in the result in order with the gap before and after it. No prediction is asked: the plank he takes is his bet. |
| `nest` | the common planks of two gaps are exactly the planks (divisors) of their longest common plank (a SET EQUALITY) | the world gives a, b, g (`given`, a formula line of the lesson) and the chips of the planks of g, and draws three strips a, b, g; for each probe (common ones, ones holding a single gap, longer than g, dividing g) he says, looking at g only, whether it holds BOTH gaps; the world lays it on the three strips (`plank`) and writes the three divisions; at the end the two lists — the planks of both gaps / the planks of g — stand side by side. **Mode `pair`** (2026-11-19 — « the difference keeps the common planks »): the third strip is replaced by a SECOND PAIR of gaps given by the spec ((b ; a − b) or (b ; r)): four strips on two pale bands; for each probe he says (yes / no, twice) whether it fills both gaps of the first pair and both of the second, then « place »; the world lays it on the four strips and writes the four divisions; at the end the planks of both gaps of each pair stand side by side (equal — a fact he sees; no sentence states it). |
| `cycle` | what a plank of b can leave on a gap: 0, 1, …, b − 1 — never b cells or more — and the most is b − 1 (a PATTERN) | ONE plank b and a gap that GROWS one cell at a time (a, a + 1, a + 2 …). The first gap of a round is shown as a fact (its planks, the cells left, `a = b × q + r`); before each new cell he says how many cells will be left (chips 0 … b + 1: « b » can be said); the world adds the cell and lays every plank that fits (`sweep`, pitched by the cells left — or `plank` where one more plank goes in) and writes the division. Under the strip a STAIRCASE keeps one column per gap he has seen — as many small cells as were left: it climbs to b − 1 and falls to 0 where a plank went in (a mark of the plank; what he had said stays beside it, struck through, when the strip did otherwise). Then PROBES — planks he has not laid: he types the most cells the plank will leave and says whether b cells will be left once, BOTH before the world moves; the world then grows the gap alone from a gap the plank fills, through the whole climb, the fall and one more cell, and the staircase answers. What he found stays in a list. |
| `summit` | the longest plank that fills both gaps is among the planks of the SHORTER gap: tried from the longest down, the first that fills the other gap is it, and the shorter ones need not be tried (a search for a MAXIMUM, with the reason to STOP) | two strips, gap a and gap b; when the round has a `start` (a plank he has just used that fills both) it lies on both strips with both divisions written. FREE TRIES (`free`, default 2): he TYPES any plank length (a box, 1 … the longer gap; any length is laid and answered); the world lays it on both strips and writes both divisions (rest green when 0); every plank laid stays as a mark on a LINE OF LENGTHS (1 … the shorter gap, a dashed tail up to the longer gap) coloured by what it did — both, a only, b only, neither; a try that fills both and is longer than the best so far becomes the best (ringed — a fact, no praise). Then ONE prediction (yes / no): can a plank that does NOT fill the shorter gap fill both? — answered by one of HIS tries when one fits, else by a plank the world lays (one that fills the longer gap only). THE DESCENT: the planks of the shorter gap appear as chips from the longest (its own length) down — laid right to left, the longest beside their label and on the same side as on the line of lengths; a mark standing on an end of the line (1, the shorter gap, the longer gap) carries no label of its own, the end writes its number — ; before each he says whether it fills the OTHER gap; the world lays it on both strips; the first that holds is crowned (gold chip, gold mark). Then « must the shorter planks still be tried? » (yes / no): on yes the world lays them all (`sweep`) — each shorter than the crown, a fact; on no, nothing more (not asked when the crown is 1). **Mode `first`** (per round): before the descent he types how many planks will be TRIED until one holds; he predicts the first plank only, the world finishes, and the count is shown against what he typed (one try exactly when the shorter gap's own length fills the longer). |
| `deal` | sharing two collections into identical lots with nothing left: the numbers of lots that work fill both numbers; the most lots is the longest of them (a SHARING read with common divisors) | two collections DRAWN on a table (roses and lilies, dates and figs — SVG glyphs of the kit, one per item, up to 60 a kind) and drawn lots (vases, baskets). He chooses the number of lots k (chips, default 2 … 12), says BEFORE (yes / no) whether everything will be shared with nothing left; the world DEALS both collections round by round (one item of each kind per lot and per round, a sound per round); what cannot be dealt stays on the table, set apart in amber; `nA = k × q + r` and `nB = k × q′ + r′` are written (rest green when 0). A TABLE keeps every try, one column per k: lots · of the first kind per lot · of the second per lot · left. A k already tried is not dealt twice (its column is lit, the scene shows its deal). After `minTries` tries (default 4) he may answer: THE MOST lots and what ONE lot then holds (three boxes, the item names printed as units). A miss is a FACT: the world deals what he typed and shows what is left (or lights its column when he tried it), or lights the column of a bigger k of HIS table that worked, or — when a bigger one exists that he never tried — says only that a number he has not tried is still open; never the answer. |
| `lists` | to find the longest plank of two small gaps: list the planks of each gap, cross the two lists, take the longest plank they share (a PROCEDURE on two lists) | two strips, gap a and gap b, and under them two LISTS, one above the other, one column per plank of either list (shortest at the left), so that equal planks stand one under the other. He BUILDS the list of gap a by pairs: he types a plank (a box); the world lays it on the gap — when it fills, `n = d × q` is written with the partner q in gold and both join the list, sorted; when it does not, `n = d × q + r` with the piece in amber, nothing added (lesson 2's method, not re-taught: no word about where to stop). The world CLOSES the list when every plank is in it; « the list is complete » said earlier is answered by ONE missing plank laid on the gap (the shortest missing; the list is not given — he types it). The same for gap b. Then he LINKS: he taps a plank of either list (« it is in both »); the world lays it on both strips and writes both divisions — a green line joins the two equal planks, or the plank is outlined amber with the division that leaves a piece. « All linked » said too early: ONE missing link is shown (dashed). LAST he taps the longest linked plank; a shorter pick is answered by a longer linked plank, shown on both strips; the right one is crowned gold. |
| `sort` | a pair whose only common plank is 1 / a pair that shares a longer plank — for lesson 8, a fraction that can / cannot be counted again in a longer unit (a CLASSIFICATION) | a HAND of 5–8 cards, one pair of gaps `(a ; b)` each, or one fraction `a/b` with a real bar (the numerator is gap a); the card on the table lies between two BASKETS named by the lesson (never the mathematical name before the key is forged) and its two gaps are drawn as strips on one scale (up to 700 cells: a gap is one bar, a plank too thin to draw is one bar); the cards left in his hand are small cards he may tap to play another first. For each card he MAY open ONE instrument he already owns, among those the spec lists — `lists` (the planks of each gap, shortest first from the right, the planks of both outlined green), `summit` (the planks of the shorter gap from the longest down, each laid on both strips with its rest on the longer gap written under it, stopping on the first that fills), `ladder` (Euclid's rows `a = b × q + r` down to the rest 0, rest amber, 0 green); the world runs it fact by fact — numbers, divisions, planks laid, never a conclusion. Then he DRAGS the card into a basket (touch and mouse) or taps the basket. A card in its own basket stays there. A card in the OTHER basket is answered by what the world does: said « only 1 » for a pair that shares a longer plank → the longest shared plank is laid on both strips, both divisions written (rest 0); said « a longer plank » for a pair that shares none → the planks of the shorter gap are laid on both strips from the longest down, each rest written: none but 1 leaves no rest. Then « next » takes the card to the basket it belongs to (outlined amber there: the world moved it). Never the word « wrong ». At the end both baskets stay on screen with their cards — the evidence his rule is written from. |
| `measure` | two gaps one above the other are ONE fraction; a plank that fills both is a UNIT in which both are counted again, and the fraction it writes is the same fraction; by any road the counts end on the same fraction, and one stage is enough with the longest common plank (a CHANGE OF UNIT) | two strips, the numerator above the denominator, a fraction bar drawn between them; the chain of equal fractions is written with real bars (KaTeX, one formula, never broken). He picks a plank — a chip of the lesson's candidates and/or a typed length, counted in the CURRENT unit (2 … the longer strip). One that does not fill both is laid: what is left shows in amber, both divisions are written, nothing changes (the chip is struck while that fraction stands). One that fills both: the world counts both strips again — they are re-drawn as that many planks — and the new fraction joins the chain with « = » (66/78 = 22/26 = 11/13). **Mode `stages`**: he goes on by the road HE chooses and ends a run by claiming « no plank but 1 fills both »; the world answers by trying the planks of the upper strip (shortest first) on the lower one — one that fills is laid and the run goes on, none: the run ends. Before a SECOND run (`runs`, default 2, never more than the planks that can open a road) he types where it will end (a fraction template); the second road must open with another plank (while one exists); it ends on the same fraction — a fact, his prediction beside it. **Mode `direct`**: one stage only; a plank that fills both is counted honestly (66/99 = 22/33), then the world tries the planks of the upper strip on the lower: when one still fills both, one stage was not enough and he starts again from the fraction given. |
| `sheet` | for a large number, let a tool compute the remainders by the primes; read a line whose remainder is 0, divide, start again on the quotient; when no line shows 0, the number is prime (a SEARCH WITH A TOOL — 2026-11-23, French `decomposer-en-facteurs-premiers` key 4) | a SPREADSHEET drawn in DOM (`InquirySheet.jsx`): column letters A, B, row numbers, A1 the lesson's word, B1 the formula a French spreadsheet holds — « =MOD(2431;A2) » (LibreOffice Calc and Excel in French name it MOD and separate with « ; ») — and plain numbers under it. Column A holds the primes 2, 3, 5, 7, 11… as far as the spec's stop says (default: every prime p with p² ⩽ the number now on the sheet, so the sheet SHORTENS when the number becomes a quotient); the world fills column B one cell at a time. He clicks the line he reads as dividing: remainder 0 → the number becomes the quotient, a notebook line « 2431 ÷ 11 = 221 » is written beside the sheet and the sheet is filled again; a remainder that is not 0 → that line is marked amber, its remainder is what happened. A button lets him SAY the number is prime: accepted when no line shows 0 (the number joins the factors, the round ends), refused when one does — by the lesson's sentence alone (`text.notPrime({ n, zeros })`): the lines with 0 are NOT
outlined (main session, 2026-11-23: the world does not do the reading for him — until then they were outlined green,
`data-iq-zero`); the line he then clicks plays as any line. More than ten lines stand in two blocks side by side, rows numbered on (3 127 needs the primes up to 53: 16 lines, two blocks of 8; 4 641: 19, 10 + 9); at most 24 lines. A quotient of 1 (a fixed stop) also ends the round. |
| `part` | a part of a whole, re-cut in a longer unit: the painted length does not move, its writing does (13/39 = 1/3) — a fraction that comes out of a calculation is written again in the longest unit (a RE-CUT) | ONE strip, the whole (up to ~130 cells), and a painted part the world paints in strokes one after the other (5 cells, then 8), each stroke's length printed over it. He writes the fraction painted in its template (two boxes over a real bar — exactly the cells: painted over whole; a miss is answered by which count differs). Then he picks a plank (chips and/or typed, 2 … the whole) that fills the painted part AND the whole: one that does not is laid along the strip, outlined so the paint stays visible, what is left amber, both divisions written; one that does RE-CUTS the strip — the new cuts are drawn over the paint, which does not move, and the two writings stand side by side with « = ». He may instead claim « no plank but 1 fills both »: the world tries the planks of the painted part on the whole (a round whose part and whole share only 1 ends there, the writing unchanged; otherwise the plank it finds is laid and he picks again). One re-cut ends the round. |
| `crews` | two (or more) rhythms that start together meet again after a common multiple — read back into the story (mode `story`, a MODELLING) / teams that work one day then rest meet again on day 1 + a common multiple of their cycles (mode `days`, a PATTERN IN TIME) — 2026-11-26, for 3e `multiples-et-diviseurs-communs` keys 3 and 4; no lesson mounts it yet | `story`: he reads a story card (words only), translates it with chips (« une case, c’est » · the planks of crew A · of crew B — a wrong chip gets the story's fact and goes back), places the pillar and lets the crews lay on the story's OWN ruler (the walkway's panel), then types what the story asked (integers, or « □ h □ min »; a wrong value: its fact, again). `days`: one row per team on a day axis (0 days since the start at the left), the asked rows outlined; before each run he types the day; « Jour suivant » lights the next column team after team, « Avance » runs four days a second (« Pause »); the run stops on the day the asked teams all work and writes the fact beside his prediction — and, with `stopOn: 'all-but-one'`, on each day where every team but one works, naming it. A first stage may ask how many days have passed on day 1 (chips). Nothing is drawn as a gear. |

**Key 3 of `qawaid-qabiliyat-qisma` (« the last two digits », plank 4; an Algerian lesson) — what the code does.** The
experiment is `join` / `sum` (`world/inquiries.js › HUNDREDS_INQUIRY`): it starts from the gate dash he has just ridden
(28 is the number divisible by 4, 26 its even neighbour), a gap of hundreds is always filled (a fact, `300 = 4 × 75 + 0`),
and he says BEFORE each gluing whether plank 4 fills the new gap. He then writes his rule with tiles (no `writes`): the
reading `last2` of the forge's tiles is worded « the number formed by its tens and units digits »; the rule that holds is
`last2` × « is divisible by 4 » (4 readings × 3 conditions = 12 rules, one holds; the lesson's forges allow 60 rules in all,
`forges.test.js`). The owner's open choice between two Arabic wordings of that reading left with the lesson
(`git show 049380e:docs/architecture/GAME_WORLD.md`).

**Spec shapes of `join`, `stack`, `peel`, `letters`** (the contract a lesson's `world/inquiries.js` writes against;
`T` = `spec.text`, the lesson's words; a `T.x(…)` is a function returning a string, which MAY hold `$…$` formulas
(MathText) unless marked « plain » — plain strings go into SVG text. No sentence may state the rule; a question never says
the fact it asks about — the screen passes it only what is already on screen). Every screen exposes its state on
`window.__inquiry` (dev) and carries `data-iq="<kind>"`, `data-iq-stage`, `data-iq-goal`, `data-iq-fact`, `data-iq-calc`,
`data-iq-next`, `data-iq-found`; the extra hooks are listed per kind.

```js
// join — logic: inquiry.js › joinOf(d, a, b, op) → { value, planksA, planksB, fillsA, fillsB, planks, rest, holds }
{ kind: 'join', d: 7,
  rounds: [{ op: 'sum' | 'diff', a, b, d? }],          // diff needs a ≥ b; `d` overrides spec.d for one round
  text: {
    lead: (d) => …,                                     // THE QUESTION, on screen all along
    goal: (d) => …,                                     // the goal, plain, in the 🎯 frame
    label: (n, d, { planks, rest }) => …,               // plain — under a strip: « 21 — 3 planches » / « … et il reste 1 »
    ask: ({ op, a, b, d, fillsA, fillsB, planksA, planksB }) => …,   // the prediction (yes / no)
    seen: (f, guess) => …,                              // f = { op, a, b, d, ...joinOf }, after the planks are laid
    foundLine: (f) => …,                                // kept in the list (f has `guess`)
    yes, no, next, done,                                // button labels
  } }
// result: { rounds: [{ op, a, b, d, guess, holds }] }      hooks: data-iq-say="yes|no", data-iq-step, data-iq-op

// stack — logic: inquiry.js › stackOf(d, base, k) → { total, planks, rest, holds, fillsBase }
{ kind: 'stack', d: 7, base: 21, times: [2, 3, 10, 100],   // k ≤ 3 drawn, ≤ 12 packed, more: a number line only
  free?: { d: 14, base: 21, times: [2, 3] } | [ … ],       // more rounds after the first (a gap d does NOT fill)
  text: {
    lead: (d, base) => …, goal: (d) => …,                // question; goal (plain)
    label: (n, d, { planks, rest }) => …,               // plain, as in join
    ask: ({ d, base, k, fillsBase }) => …,
    seen: (f, guess) => …,                              // f = { d, base, k, ...stackOf }
    foundLine: (f) => …,
    yes, no, next, done,
  } }
// result: { rounds: [{ d, base, k, guess, holds }] }   (one entry per k of every round)
//                                                          hooks: data-iq-say, data-iq-k, data-iq-mode, data-iq-copy, data-iq-numline

// peel — logic: inquiry.js › peelOf(a, b) → { q, r, steps }, fitsRow(a, b, d) → { a, b, r } (booleans),
//        judgePeelClaim(rounds, claim) → { taken, intruders, orphans, ok }
{ kind: 'peel', writes: true,
  rounds: [{ a: 50, b: 20, candidates: [2, 4, 5, 25] }], // a > b, r = a % b > 0 — r = 10: 25 fills a alone, 4 fills b
                                                         // alone (neither fills 10), 2 and 5 fill both: exactly ONE claim
                                                         // holds (54, 21, [2, 3, 6, 7] alone would hold two: every plank of
                                                         // 54 there fills 12 — inquiry2.test.js checks both)
  text: {
    lead: (a, b, ri) => …,                              // before the peel: the question of the round
    goal: …,                                            // plain STRING
    peelBtn: (b) => …, peeling: (a, b) => …,            // the button that starts the world's peel; the lead while it runs
    piece: (r) => …,                                    // plain — over the piece left
    ask: ({ a, b, d, q, r, fitsA, fitsB }) => …,        // « does plank d fill the piece r? » (yes / no)
    shown: (row, guess) => …,                           // row = the same + fitsR
    cols: { plank, a, b, r },                           // the table's row labels (plain)
    yes, no, next, nextRound, toClaim,
    claimLead, claimIf, claimThen,                      // plain: the claim is « claimIf [colLabel.a] [link] [colLabel.b] claimThen »
    colLabel: { a, b }, link: { and, or },
    claimAsk,                                           // no column chosen yet
    claimFact: (judge) => …, claimOk: (judge) => …,     // judge = judgePeelClaim(spec.rounds, claim)
    seal,
  } }
// claim = { cols: [] | ['a'] | ['b'] | ['a', 'b'], link: 'and' | 'or' } — `link` counts only with two columns.
// A claim is REFUTED only by an intruder (a row it takes in whose plank does not fill the piece); `orphans` (rows that
// fill the piece without being taken) are facts, not refutations. Accepted: exactly { cols: ['a', 'b'], link: 'and' } —
// PROVIDED the rounds hold a plank of a alone, a plank of b alone (each not filling the piece) and a plank of both:
// the lesson's test must enumerate the five claims and find exactly one ok (see divisorIsles/inquiry2.test.js).
// result: { rounds: [{ a, b, q, r, rows: [{ d, fitsA, fitsB, fitsR, guess }] }], claim }
//         hooks: data-iq-peel, data-iq-say, data-iq-ptable, data-iq-row="a:b:d", data-iq-r, data-iq-claim,
//                data-iq-col="a|b", data-iq-link="and|or", data-iq-seal, data-iq-ok

// letters — logic: inquiry.js › checkProofOrder(cards, ids, given) → { ok, at, missing },
//           refuteCard(card, samples) → the first sample where card.holdsOn(sample) is false, or null
{ kind: 'letters', writes: true,
  statement: { given: ['$d \\mid a$', …], goal: '$d \\mid a + b$', gives: ['d|a', 'd|b'] },  // MathText strings; `gives` = tokens
  numbers: { value: (v) => v.a + v.b, by: (v) => v.d, max?: 20 },   // stage 1: he presses □ with by(v) × □ = value(v)
  samples: [{ d: 7, a: 21, b: 35 }, { d: 3, a: 12, b: 6 }, { d: 5, a: 40, b: 15, hide: 'b' }],   // stage 1 in order;
                                                      // `hide` = the letter shown as « ? » (no □ asked)
  show?: ['d', 'a', 'b'],                             // the letters printed (default: the keys of samples[0])
  cards: [{ id, tex,                                  // tex: a MathText string (French words and $…$)
            ok: boolean,
            needs?: [tokens], gives?: [tokens],       // what the line uses / introduces (« k », « k′ », « d(k+k′) »)
            holdsOn: (sample) => boolean,             // is the line TRUE for these numbers?
            why?: (sample) => …,                      // REQUIRED when ok: false — the numeric fact for the sample the world picked
          }],
  order: [ids],                                       // ONE valid order of exactly the ok cards (any order whose `needs` are met is accepted)
  text: {
    lead, goal,                                       // strings (goal plain)
    numbersAsk: (v) => …, numbersOk: (v, q) => …, numbersMiss: (v, q) => …,
    carry: (v, before, q) => …,                       // his last line (on `before`) put against the new numbers v
    hidden: (v, before, q) => …,                      // the sample with a letter hidden (before/q null if no line yet)
    line: (v, q) => …,                                // his calculation, kept in the list
    nextSample, toCards,
    cardsLead, cardsAsk, givenLabel, goalLabel,       // stage 2 (givenLabel / goalLabel plain)
    needs: (card, missing) => …,                      // a card placed too early: what it uses that no line above wrote
    placed?: (card) => …, proved, done,
    unrefuted?: (card) => …,                          // a false card NO sample refutes (data that should not exist —
                                                      //   the lesson's test forbids it): where it stands, never a crash
    noWhole?: (v, value, by) => …,                    // a sample with no natural □ (value not a multiple of by): shown,
                                                      //   then « next » — defaults for both in strings.js › INQUIRY_TEXT
  } }
// the chips of □ run from 1 to max(numbers.max, the sample's quotient): a quotient past `max` still has its chip
// result: { order: [ids as placed], tries: number of refused placements, refuted: [ids of false cards he tried] }
//         hooks: data-iq-sample, data-iq-values, data-iq-q=<n>, data-iq-sheet, data-iq-slot=<i>, data-iq-card-in,
//                data-iq-deck, data-iq-card=<id>, data-iq-said="false|early|ok", data-iq-done
```

**Spec shapes of `groups`, `rebuild`, `estimate`, `bracket`** (the Euclidean division: a gap of a cells, planks of b,
a = b × q + r with 0 ≤ r < b; the same conventions as above — `T` = `spec.text`, `$…$` allowed unless « plain », no
sentence states the rule; every screen carries `data-iq`, `data-iq-stage`, `data-iq-goal`, `data-iq-calc`,
`data-iq-fact`, `data-iq-next`, `data-iq-found`, and exposes its state on `window.__inquiry`). The typed boxes are the
kit's `Num` (`kit/parts.jsx`), laid inside the line they complete (`.iq-tpl`, never two lines); Enter checks.

```js
// groups — logic: inquiry.js › groupsOf(a, b) → { q, r, steps: [{ k, fits, left }] }
//          (steps[k − 1] = the k-th plank tried; the last step is always the plank that does NOT fit; `left` = cells left)
{ kind: 'groups', manual?: 3,                          // predictions before « finish » is offered (only when a ≥ 10 b)
  rounds: [{ a, b }],                                  // b > a (0 planks), an exact fit, a big gap (a ≥ 10 b) are all allowed
  text: {
    lead: (a, b) => …, goal: (a, b) => …,              // the question; the goal (plain)
    ask: ({ a, b, k, left }) => …,                     // « will plank k fit? » — left = the cells left NOW
    yes, no, finish,                                   // button labels (finish: the lesson's word)
    laid: (f) => …, over: (f) => …,                    // f = { a, b, q, r, k, fits, left, guess } — the plank just tried
                                                       //   (guess is null for the plank tried after « finish »)
    left: (n) => …,                                    // plain — over the cells left on the strip
    sayLead: ({ a, b }) => …,                          // how many planks, how many cells left?
    sayPlanks, sayLeft, check,                         // plain labels of the two boxes; the button
    sayMiss: (f) => …,                                 // f + said: { q, r } — what he typed, answered by the strip
    sayOk: (f) => …,
    foundLine: ({ a, b, q, r, said }) => …,            // kept in the list
    next, done,
  } }
// result: { rounds: [{ a, b, q, r, guesses: [{ k, guess, fits }], said: { q, r } }] }   (said = his FIRST answer)
//         hooks: data-iq-say="yes|no", data-iq-k, data-iq-finish, data-iq-in="q|r", data-iq-check

// rebuild — logic: inquiry.js › rebuildOf(b, q, r) → { a, valid: r < b, more, q2, r2 }   (q2, r2 = the division of a)
{ kind: 'rebuild',
  rounds: [{ b, q, r, bare? }],                        // r ≥ b allowed: the world lays `more` planks in the piece;
                                                       // bare: the box alone, without « b × q + r = »
  text: {
    lead: (round) => …, goal: (round) => …,            // goal plain
    label: (round) => …,                               // plain — under the strip (and the scene's aria-label)
    ask: (round) => …,                                 // how long is the gap under the cloth?
    lift,                                              // the button that says the length and lifts the cloth
    seen: (f) => …, more: (f) => …,                    // f = { b, q, r, said, a, valid, more, q2, r2 }; `more` when r ≥ b
    foundLine: (f) => …,                               // shown dim when said ≠ a
    next, done,
  } }
// result: { rounds: [{ b, q, r, said, a }] }           hooks: data-iq-in="a", data-iq-lift, data-iq-cloth="down|up"

// estimate — logic: inquiry.js › estimateSteps(a, b) → [{ place, unit, q, from, left }]
//            (the steps of kit/longDivision.js: unit = b × 10^place, q = 0…9 the biggest that does not pass `from`,
//             from < 10 × unit, left = from − q × unit < unit)
{ kind: 'estimate',
  blind?: true,                                        // the marks hide their products until pressed (also per round)
  rounds: [{ a, b, blind? }],                          // 1AM: a ≤ 4 digits, b = 11…99; 2AM: any b
  text: {
    lead: (a, b) => …, goal: (a, b) => …,              // goal plain
    ask: ({ a, b, place, unit, from }) => …,           // which mark? (10^place planks a mark)
    left: (n) => …,                                    // plain — over what is left of the gap
    passes: (m) => …, short: (m) => …,                 // m = { a, b, place, unit, from, k, count, value, left }:
                                                       //   k marks = count planks = value cells; short also has `next`
    laid: (m) => …,                                    // the step just laid (same m, for that step)
    sum: ({ a, b, q, r, steps }) => …,                 // the end of the round
    foundLine: ({ a, b, q, r, tens, units }) => …,
    next, done,
  } }
// result: { rounds: [{ a, b, q, r, tens, units, guesses: [{ place, count, ok }] }] }   (tens = ⌊q / 10⌋, units = q mod 10)
//         hooks: data-iq-place, data-iq-ruler=<unit>, data-iq-flag=<from>, data-iq-mark=<count>,
//                data-iq-blind="1|0", data-iq-shown=<count> (blind: a mark whose product he revealed)
//         logic of one press: inquiry.js › estimateMark(step, k) → { k, value, kind: 'passes'|'short'|'ok', next }

// bracket — logic: inquiry.js › bracketOf(a, b) → { lo, hi, exact, r }   (hi = lo + 1; exact ⇔ r = 0)
//           bracketSays(a, b, lo, hi) → { loFits, hiPasses, consecutive, ok }
{ kind: 'bracket',
  rounds: [{ a, b }],                                  // include flags ON a mark (exact) and between two marks
  text: {
    lead: (a, b) => …, goal: (a, b) => …,              // goal plain; « full crates / crates needed » wording goes here
    ask: ({ a, b }) => …, check,                       // above the template « b × □ ≤ a < b × □ »
    miss: (m) => …,                                    // m = { a, b, lo, hi, loValue, hiValue, ...bracketSays }
    ok: (f) => …,                                      // f = { a, b, lo, hi, exact, r, said } — the pair holds
    where: (f) => …, between, onMark,                  // between two marks, or ON one? (two buttons)
    seen: (f) => …,                                    // after he said where (f.said = 'between' | 'on')
    foundLine: (f) => …,                               // shown dim when said is not what the line shows
    next, done,
  } }
// result: { rounds: [{ a, b, lo, hi, exact, said, guesses: [{ lo, hi, ok }] }] }
//         hooks: data-iq-in="lo|hi", data-iq-check, data-iq-where="between|on", data-iq-flag=<a>
```

**Spec shapes of `common`, `ladder`, `nest`** (the greatest common divisor: a gap of a cells is held by planks of d when
d divides a; the same conventions as above — `T` = `spec.text`, `$…$` allowed unless « plain », no sentence states the
rule, `data-iq`, `data-iq-stage`, `data-iq-goal`, `data-iq-calc`, `data-iq-fact`, `data-iq-next`, `data-iq-found`,
`window.__inquiry`; the typed boxes are the kit's `Num` inside `.iq-tpl`). None writes the rule (`writes` is not set).

```js
// common — logic: inquiry.js › commonOf(a, b, candidates) → { rows: [{ d, holdsA, holdsB, both }], common, longest }
//          (common = the candidates that hold both, shortest first; longest = the last of them, null when none);
//          gcd(a, b) → the longest plank of both gaps (a, b > 0)
{ kind: 'common',
  crown?: false,                                       // the longest is not asked (also per round); absent = asked
  rounds: [{ a, b, candidates: [planks…], crown? }],  // include gcd(a, b) among the candidates so `longest` IS the gcd
                                                       // (the lesson's test checks commonOf(...).longest === gcd(a, b))
  text: {
    lead: (a, b) => …, goal: (a, b) => …,              // the question; the goal (plain)
    take: ({ a, b }) => …,                             // no plank in hand: « take a plank from the pile »
    ask: ({ a, b, d }) => …,                           // the prediction for plank d (two yes / no below it)
    onA: (a) => …, onB: (b) => …,                      // plain — the label before each pair of yes / no
    yes, no, lay,                                      // button labels (lay = the world lays the plank)
    seen: (f, guess) => …,                             // f = { a, b, d, holdsA, holdsB, both, guessA, guessB },
                                                       //   guess = { a, b } — after the plank is laid on both strips
    shelf: { a: (a, b) => …, b: (a, b) => …, both: (a, b) => …, none: (a, b) => … },   // plain shelf labels
    sayLead: ({ a, b, crown }) => …,                   // mark the longest of « both », type how many it holds
                                                       //   (crown false: type how many it holds — no longest)
    sayCount, check,                                   // plain label of the box; the button
    sayMiss: (f) => …, sayOk: (f) => …,                // f = { a, b, crown, common, longest, said: { longest, count } }
                                                       //   (crown false: said.longest is null — do not name `longest`)
    sayFirst?: ({ a, b, crown, needLong, needCount }) => …,   // « Vérifier » with no plank marked and/or the box empty: what is
                                                       //   missing (default: the world's sentence, strings.js › INQUIRY_TEXT)
    foundLine: (f) => …,                               // f = { a, b, crown, rows, common, longest, said } — kept in the list
    next, done,
  } }
// result: { rounds: [{ a, b, rows: [{ d, guessA, guessB, both }], common, longest, said: { longest, count } }] }
//         (said = his FIRST answer; longest null with crown false)
//         logic of « Vérifier »: inquiry.js › commonSays(c, said, crown) → { needLong, needCount, ok }
//         hooks: data-iq-crown="1|0", data-iq-tray, data-iq-plank=<d>, data-iq-say-a="yes|no", data-iq-say-b="yes|no",
//                data-iq-lay, data-iq-shelf="a|b|both|none", data-iq-long=<d> (the chips of « both »; absent with
//                crown false), data-iq-in="count", data-iq-check, data-iq-strip="a|b"
//         a gap of 0: rounds: [{ a: 27, b: 0, … }] (one gap only; commonOf throws on (0 ; 0) and on a plank 0) — the strip
//                is an empty mark, data-iq-zero; the lesson's `seen` must word 0 = d × 0 itself (q = 0 is not « too long »)

// common · witness — screen InquiryGcdModes.jsx › Witness (a reducer: gcdModes.js › witnessReducer, a pure WitnessView)
{ kind: 'common', mode: 'witness',                   // the whole spec (a round cannot switch mode)
  rounds: [{ a, b, candidates: [2, 3, 5, 9, 10] }],  // the tray, in the order shown; no 1 in it (1 fills every pair)
  text: {
    lead, goal, take, ask, onA, onB, yes, no, lay, seen, shelf, next, done,   // as `common` above
    enoughAsk: ({ a, b, d }) => …,                     // the first plank on « both » ended the round: is one enough?
    enoughSeen: ({ a, b, d, said, tried, left }) => …, // after his yes / no: the round is over with one plank (a FACT;
                                                       //   said = his answer, tried = planks laid, left = still in the tray)
    empty?: ({ a, b, tried }) => …,                    // the tray is empty and none filled both — default: the world's
                                                       //   sentence (strings.js › INQUIRY_TEXT.witnessEmpty); never « they
                                                       //   share no plank », never the hidden common plank
    foundLine: (r) => …,                               // r = the round of the result
  } }
// result: { rounds: [{ a, b, tried: [{ d, guessA, guessB, holdsA, holdsB, both }], witness: d | null,
//           enough: true | false | null }] }        (enough null when no plank filled both)
//         hooks: data-iq="common", data-iq-mode="witness", data-iq-crown="0", data-iq-witness=<d> (once found),
//                data-iq-tray, data-iq-plank=<d>, data-iq-say-a|b="yes|no", data-iq-lay, data-iq-shelf, data-iq-enough="yes|no"
//         window.__inquiry = { kind: 'common', mode: 'witness', ri, a, b, stage, hand, placed, tray, witness, enough, rounds }
//         stages: take → guess → lay → take … → enough → seen (or → seen on the empty tray)

// ladder — logic: inquiry.js › ladderOf(a, b, mode) → { rows: [{ a, b, q, value, next }], gcd, steps }
//          (the first row is (max, min); subtract: value = a − b, q = 1, next = (max(b, value), min(b, value));
//           divide: a = b × q + value, next = (b, value); the last row is the one where value = 0 (next = null);
//           gcd = the b of the last row; steps = the number of rows);
//          commonPlanks(a, b) → the planks of both gaps, shortest first (the ✓ list of each row)
{ kind: 'ladder', mode: 'subtract' | 'divide',
  manual?: 2,                                          // rows whose next pair he predicts before the count (default 2;
                                                       //   capped at steps − 1: a ladder of one row asks the count at once)
  plain?: true,                                        // (also per round) a workshop's BENCH (2026-11-19, lesson 6): the
                                                       //   rows and their calculations only — no ✓ column of the planks
                                                       //   common to each row's pair and no last value lit gold (on a
                                                       //   bench they show which plank to make); `T.planks` is not shown;
                                                       //   hook data-iq-plain. Without it the screen is exactly as before
  from?, onState?,                                     // set by the bench (Workshop.jsx › Bench): it starts where he left
                                                       //   it (inquiry.js › ladderStart: a row being written is written, a
                                                       //   ladder being finished is finished) and hears every move.
                                                       //   Mode `both` keeps its state the same way (gcdModes.js › bothStart)
  rounds: [{ a, b, mode? }],                           // a, b > 0; `mode` overrides spec.mode for one round — the same
                                                       //   pair in both modes lets the lesson compare the rows. Keep a
                                                       //   subtract ladder short (≤ 10 rows): past six rows the screen folds
  text: {
    lead: (a, b, mode) => …, goal: (a, b, mode) => …,  // goal plain
    ask: ({ a, b, mode, row }) => …,                   // « what pair comes after (a ; b)? » — above the template ( □ ; □ )
    write,                                             // the button that writes the row
    seen: (f) => …,                                    // f = { a, b, mode, value, q, next, said: [x, y], hit } — the row
                                                       //   just written (hit: his pair, in either order, is `next`)
    planks,                                            // plain — the head of the ✓ column
    folded: (k) => …,                                  // plain — the folded line (k rows hidden)
    countAsk: ({ a, b, mode, written }) => …,          // how many rows will the ladder have (all of them)?
    countLabel, finish,                                // plain label of the box; the button (the world finishes)
    end: (f) => …,                                     // f = { a, b, mode, steps, guessed, gcd } — the ladder is done
    foundLine: (f) => …,                               // same f (+ guesses); shown dim when guessed ≠ steps
    next, done,
  } }
// result: { rounds: [{ a, b, mode, steps, guessed, gcd, guesses: [{ row, said: [x, y], hit }] }] }
//         hooks: data-iq-mode, data-iq-ladder, data-iq-row=<n>, data-iq-ticks="1,2,…", data-iq-fold=<k>,
//                data-iq-in="x|y|count", data-iq-write, data-iq-count

// ladder · fold — logic gcdModes.js › foldRuns(a, b) → { rows (the subtraction ladder), runs: [{ from, to, a, b, q, r }],
//          gcd, steps } (a run = the consecutive rows that take away the same gap; it IS the row a = b × q + r of the
//          division ladder); screen InquiryGcdModes.jsx › Fold (foldReducer, a pure FoldView)
{ kind: 'ladder', mode: 'fold',
  folds?: 1,                                           // runs he folds himself (also per round); the world folds the rest
  rounds: [{ a, b, folds? }],                          // pick a pair whose first run has ≥ 2 rows (962 ; 296: 3 rows, 74)
  text: {
    lead: (a, b, 'fold') => …, goal: (a, b, 'fold') => …, planks, folded: (k) => …,   // as `ladder`
    foldAsk: ({ a, b, rows }) => …,                    // above the template a = b × □ + □ (a, b = the run's)
    fold,                                              // the button
    foldMiss: ({ a, b, q, r, said: { q, r } }) => …,   // a wrong fold: the rows are counted on screen, r lit amber
    foldSeen: (f) => …,                                // f = the fold of the result — after it, while the ladder goes on
    end: ({ a, b, gcd, steps, lines, folds }) => …,    // the ladder is done (lines = the folded lines)
    foundLine: (r) => …, next, done,                   // r = the round of the result; dim when a first fold was wrong
  } }
// result: { rounds: [{ a, b, gcd, steps, lines, folds: [{ rows: [from, to] (1-based), a, b, said: { q, r }, q, r }] }] }
//         (said = what he typed first)
//         hooks: data-iq-mode="fold", data-iq-ladder, data-iq-lines=<n>, data-iq-row=<n> (a subtraction row),
//                data-iq-counted=<k> (after a miss), data-iq-line=<k> + data-iq-rows="1-3" (a folded line), data-iq-fold=<k>
//                (rows hidden behind « … »), data-iq-ticks, data-iq-in="q|r", data-iq-fold-go
//         window.__inquiry = { kind: 'ladder', mode: 'fold', ri, a, b, stage, run, runs: [{ q, r }], written, lines, gcd, rounds }
//         stages: write (the world writes the run) → fold → write … → finish (the world's folded lines) → seen

// ladder · both — logic gcdModes.js › bothOf(a, b) → { subtract, divide (two ladderOf), steps: { subtract, divide },
//          shorter: 'divide'|'subtract'|'same', by, gcd } — the same length only when a = b; screen › Both (bothReducer)
{ kind: 'ladder', mode: 'both',
  rounds: [{ a, b }],                                  // 1003 ; 34 (31 rows against 2); twins for « the same »
  text: {
    lead: (a, b, 'both') => …, goal: (a, b, 'both') => …,
    ladderLabel: (mode) => …,                          // plain — over each ladder ('subtract' | 'divide')
    countLine: (mode, n) => …,                         // plain — the rows of a ladder so far, under it (« 31 rangées »)
    ask: ({ a, b }) => …,                              // which will be shorter, by how many rows?
    shorter: { subtract, divide, same },               // the three choice buttons
    byLabel, byUnit,                                   // plain — around the box « by □ rows » (hidden for « same »)
    run,                                               // the button that runs both ladders (enabled once he has said)
    end: ({ a, b, steps, shorter, by, gcd, said }) => …,   // the counts stand under the ladders
    foundLine: (r) => …, next, done,                   // dim when his prediction was not the fact
  } }
// result: { rounds: [{ a, b, said: { shorter, by }, steps: { subtract, divide }, shorter, by, gcd }] }   (by 0 with same)
//         hooks: data-iq-mode="both", data-iq-shorter="subtract|divide|same", data-iq-in="by", data-iq-run,
//                data-iq-col="subtract|divide" + data-iq-rows=<shown> (+ data-iq-steps=<n> once done), data-iq-bar=<n>,
//                data-iq-count-of=<mode>
//         window.__inquiry = { kind: 'ladder', mode: 'both', ri, a, b, stage, shown, steps, said, rounds }
//         stages: say → run → seen

// ladder · factor — logic factorLadder.js › layPlank(gap, d) → { plank, held, before, after } (after = gap ÷ d when it
//          held, else gap); primeFactors(n), isPrime(p); factorRungs(n, planks) (a forge's `c.factor`);
//          screen InquiryFactor.jsx › Factor (factorReducer, a pure FactorView). A spec without mode 'factor' never
//          reaches these files.
{ kind: 'ladder', mode: 'factor',
  rack: [2, 3, 4, 5, 6, 7, 9, 11],                     // the planks he chooses from: each an integer ≥ 2, distinct; a
                                                       //   round whose prime factors are not ALL on its rack is refused
                                                       //   (RangeError — it could never reach 1)
  rounds: [{ n: 60 }, { n: 72 }, { n: 495 }],          // n ≥ 2; a round may carry its own `rack`
  text: {
    lead: (n) => …, goal: (n) => …,                    // goal plain
    ask: ({ n, gap, laid }) => …,                      // above the rack (gap = the gap now; laid = the planks that held)
    rackLabel?,                                        // plain — before the chips of the rack
    held: (a) => …, fell: (a) => …,                    // a = the attempt just made { plank, held, before, after }
    folded: (k) => …,                                  // plain — the folded notebook line (k lines hidden)
    laidLabel?,                                        // plain — before the row of planks laid, at the end
    end: ({ n, planks, attempts }) => …,               // the gap is 1
    foundLine: (r) => …,                               // r = the round of the result; dim when a plank fell
    next, done,
  } }
// result: { rounds: [{ n, planks: [2, 2, 2, 3, 3] (the planks that held, in his order),
//                      attempts: [{ plank, held, before, after }] (EVERY plank laid, in order, held or fell),
//                      fell: <how many fell> }] }
//         hooks: data-iq-mode="factor", data-iq-stage, data-iq-gap=<the gap now>, data-iq-rack="2,3,…",
//                data-iq-plank=<d> (a chip; + data-iq-fell when it fell on the gap now), data-iq-strip="gap",
//                data-iq-falls=<d> (the plank falling), data-iq-ladder + data-iq-lines=<n>, data-iq-row=<k> +
//                data-iq-line="before:plank:after", data-iq-fold=<k>, data-iq-laid="2,2,3" + data-iq-laid-plank, data-iq-next
//         window.__inquiry = { kind: 'ladder', mode: 'factor', ri, n, gap, stage, hand, laid, attempts, rounds }
//         stages: pick → lay → pick … → seen (the gap is 1)
// example (the words are the lesson's — French typography: U+00A0 before « : », U+202F before « ? »):
//   { kind: 'ladder', mode: 'factor', rack: [2, 3, 4, 5, 6, 7, 9, 11], rounds: [{ n: 60 }, { n: 72 }, { n: 495 }],
//     text: { lead: (n) => …, goal: (n) => …, ask: ({ gap }) => …, held: (a) => …, fell: (a) => …,
//       folded: (k) => …, end: ({ n, planks }) => …, foundLine: (r) => …, next: 'Fossé suivant', done: 'Terminer' } }
```

World sounds: common — `pick` (he takes a plank), `sweep` + `plank` (the world lays it on both strips), `success` /
`crumble` (his two predictions against the strips), `key` / `fail` on his longest and count; ladder — `pick` (his pair,
his count), `plank` per row written, `sweep` per row the world finishes, `gate` at the end; nest — `pick`, `sweep` +
`plank` (laid on the three strips), `success` / `crumble`. The logic is swept by `divisorIsles/inquiryGcd.test.js` (every
experiment true for every a, b ≤ 120–160); the screens by `inquiryGcd.render.test.jsx`.
The four modes (2026-11-19) live in `gcdModes.js` (logic and reducers), `InquiryGcdModes.jsx` (pure views) and
`inquiryGcdModes.css`; `InquiryGcd.jsx › Common | Ladder | Nest` mount them on `spec.mode` and any other spec plays as
before. Sounds: witness — `pick`, `sweep` + `plank`, `success` / `crumble`, `spark` when a plank fills both, `gate` at
the end of a round; pair — `pick` per yes / no, `sweep` + `plank`, `success` / `crumble` (both predictions), `gate` on the
lists; fold — `plank` per row the world writes, `key` / `fail` on his fold, `sweep` per line the world folds, `gate`;
both — `pick`, `sweep` per row of the two ladders, `gate`. Tests: `gcdModes.test.js` (witness: every pair ≤ 150 and every
order of the tray 2, 3, 5, 9, 10 played through the reducer — the round stops on the first plank that fills both, or on
the empty tray; pair: (a ; b), (b ; a − b), (b ; r) have the same common planks for every pair ≤ 200; fold: every run is
the Euclidean division and the runs are the rows of the division ladder, pairs ≤ 150; both: the counts are Σq and the
number of divisions, equal only for twins, pairs ≤ 150; each state machine played with wrong and out-of-stage moves; the
gap of 0 in `commonOf`) and `inquiryGcdModes.render.test.jsx` (each mode mounted by `Inquiry` and played stage by stage;
1003 ; 34 folded behind « … » in `fold` and drawn as 31 + 2 bars in `both`; a gap of 0 drawn as its mark).
Mode `factor`: sounds `pick` (a plank taken), `plank` (it held) or `hit` (it fell), `gate` at 1. Tests:
`factorLadder.test.js` (isPrime against a sieve and primeFactors to 5 000; every n ≤ 600 played with the smallest plank
that holds ends on its prime factors; 72 and 495 with the design's rack: 4, 6, 9 fall once the 2s and 3s are laid, 2 is
taken again; wrong and out-of-stage moves) and `inquiryFactor.render.test.jsx` (mounted by `Inquiry`; a line « 72 ÷ 2 =
36 »; a fall; the row of planks with no product; the fold past five lines; no French written by the kit).

```js
// sheet — logic sheet.js › sheetOf(n, stop) → [{ p, r }] (column A the primes up to stopOf(n, stop), column B n mod p;
//         at most MAX_LINES = 24), zerosOf(lines); screen InquirySheet.jsx › Sheet (sheetReducer, a pure SheetView)
{ kind: 'sheet',
  stop?: 'square',                                     // also per round: 'square' (default — every prime p with p² ⩽ the
                                                       //   number NOW on the sheet: it shortens with the quotient), a
                                                       //   number (every prime up to it, fixed), or a function n → max
  rounds: [{ n: 2431 }, { n: 4641 }, { n: 3127 }],     // n ≥ 2
  text: {
    lead: (n) => …, goal: (n) => …,                    // n = the round's first number; goal plain
    primeHead,                                         // plain — cell A1 (the lesson's word for column A)
    formula?: (n, cell) => …,                          // plain — cell B1; default « =MOD(n;A2) » (French LibreOffice / Excel)
    ask: ({ n, lines }) => …,                          // the question of the moment, beside the « prime » button
    prime,                                             // the button: he says the number is prime
    held: (a) => …,                                    // a = { type: 'line', before, p, r: 0, held: true, after, lines, zeros }
    miss: (a) => …,                                    // a = the same with r > 0, held: false — the remainder is the fact
    notPrime: ({ n, zeros }) => …,                     // « prime » said while lines show 0 (zeros = their primes)
    notebook?,                                         // plain — over the notebook lines
    end: ({ n, factors, attempts }) => …,              // the round is over (factors = the primes found, in his order)
    foundLine: (r) => …, next, done,                   // r = the round of the result; dim when a move was refused
  } }
// result: { rounds: [{ n, factors: [11, 13, 17],
//                      attempts: [ { type: 'line', before, p, r, held, after, lines, zeros }
//                                | { type: 'prime', before, held, lines, zeros } ] (every move, in order) }] }
//         (lines = how many lines the sheet held then; zeros = its primes whose remainder was 0 then)
//         hooks: data-iq="sheet", data-iq-stage, data-iq-n=<the number now>, data-iq-lines=<n>, data-iq-sheet +
//                data-iq-blocks=<1|2>, data-iq-block, data-iq-formula, data-iq-line=<p> (+ data-iq-rest=<r> once filled,
//                data-iq-said="held|miss", data-iq-zero), data-iq-prime, data-iq-notes=<n> + data-iq-note="before:p:after",
//                data-iq-next
//         window.__inquiry = { kind: 'sheet', ri, n, stage, lines: [p…], filled, factors, attempts, rounds }
//         stages: fill (the world fills column B) → pick → fill … → seen
// example (the words are the lesson's):
//   { kind: 'sheet', rounds: [{ n: 2431 }, { n: 4641 }, { n: 3127 }],
//     text: { lead: (n) => …, goal: (n) => …, primeHead: …, ask: ({ n, lines }) => …, prime: …, held: (a) => …,
//       miss: (a) => …, notPrime: ({ n, zeros }) => …, notebook: …, end: ({ n, factors }) => …, foundLine: (r) => …,
//       next: …, done: … } }
```

Sheet: sounds `sweep` per cell the world fills, `plank` (a line that divides) or `hit`, `key` (« prime » accepted) or
`fail` (refused), `gate` at the end. Tests: `sheet.test.js` (the design's sheets: 15, 19 and 16 lines; every n from 2 to
3 200 read by its first 0 ends on its prime factors and every « prime » said is true; a refused « prime »; a quotient of 1;
out-of-stage moves) and `inquirySheet.render.test.jsx` (mounted by `Inquiry`; the formula cell; two blocks; a miss and a
division; the refusal; 3 127 and 4 641 laid out; no French written by the kit).

World sounds: groups — `pick` (his prediction), `plank` per plank laid, `hit` for the plank that does not fit, `sweep`
per plank of « finish », `key` / `fail` on his count; rebuild — `pick`, `sweep` (the cloth), `plank` per extra plank,
`success` / `crumble`; estimate — `fail` on a mark that passes or leaves room, `sweep` + `plank` when a block is laid,
`gate` at the end; bracket — `key` / `fail` on his pair, `success` / `crumble` on « between / on ». None of the four
writes the rule (`writes` is not set): the forge's tiles come after them.

**Spec shape of `cycle`** (2026-11-19; one plank on gaps that grow cell by cell — the same conventions: `T` =
`spec.text`, `$…$` allowed unless « plain », no sentence states the rule, `data-iq`, `data-iq-stage`, `data-iq-goal`,
`data-iq-calc`, `data-iq-fact`, `data-iq-next`, `data-iq-found`, `window.__inquiry`; `writes` is not set):

```js
// cycle — logic: cycle.js › cycleOf(b, from, count) → { b, from, steps: [{ a, q, r, wraps }] }
//         (steps[0] = the gap `from`, shown; wraps: the cell just added was the b-th cell left — one more plank went in);
//         probeOf(b, from) → the same from the gap the plank fills at or under `from` (`start`), b + 2 gaps: the whole
//         climb 0 … b − 1, the fall, one more; largestLeft(b) = b − 1
{ kind: 'cycle',
  rounds: [{ b, from, count }],                        // b ≥ 2, from ≥ b, count ≥ 2 — choose `from` and `count` so that
                                                       //   the round SHOWS b − 1 cells left, then the fall, then one gap
                                                       //   more (the lesson's test checks it); keep a round short (≤ 8
                                                       //   gaps: every one is predicted) and b ≤ 9 (chips 0 … b + 1)
  probes?: [{ b, from }],                              // planks he has not laid cell by cell (b up to 12: one column a gap)
  text: {
    lead: (b, from, count) => …, goal: (b) => …,       // the question of a round; the goal (plain)
    start: (f) => …,                                   // f = { a, b, q, r } — the first gap, a FACT
    ask: ({ a, b, from, left }) => …,                  // a = the gap once the cell is added; from, left = the gap now
    grew: (f) => …,                                    // f = { a, b, q, r, wraps, said } — said: his number, or null
                                                       //   while the world grows a probe
    left: (n) => …,                                    // plain — over the cells left on the strip
    foundLine: ({ b, from, steps }) => …,              // a round kept in the list (steps: [{ a, r, said }])
    next, toProbe, done,                               // next round · the first probe · the end (button labels)
    probeLead: (b, start) => …,                        // the question of a probe
    maxAsk: ({ b }) => …, maxUnit,                     // « the most cells it will leave? »; plain label of its box
    sameAsk: ({ b }) => …, yes, no,                    // « will b cells be left once? »
    grow,                                              // the button that lets the world grow the gap
    probeSeen: (p) => …, probeLine: (p) => …,          // p = { b, from, max, said: { max, same } } — after the run; kept
  } }
// result: { rounds: [{ b, from, steps: [{ a, r, said }] }], probes: [{ b, from, max, said: { max, same } }] }
//         hooks: data-iq-part="round|probe", data-iq-plank, data-iq-gap, data-iq-strip=<a>, data-iq-left=<r>,
//                data-iq-stairs="4,5,6,7,0", data-iq-col="<a>:<r>", data-iq-col-next=<a>, data-iq-chips,
//                data-iq-say=<n>, data-iq-in="max", data-iq-same="yes|no", data-iq-grow
```

World sounds: cycle — `pick` (his number, his « yes / no »), then what the world does with the new cell: `sweep`
(pitched by the cells left: the count climbs) or `plank` where one more plank goes in; a probe plays the same per
cell, then `key` / `fail` on the two things he had said. **A kind may live in its own files** — `cycle.js`,
`InquiryCycle.jsx`, `inquiryCycle.css` (imported by its screen), one line of the `Kind` map of `Inquiry.jsx` — and
**its screen is a pure VIEW of a reducer** (`cycleReducer(spec, state, action)`, `CycleView({ spec, state, act })`):
the tests have no DOM, so a stage is reached by playing actions through the reducer and rendered with
`renderToString` — `cycle.test.js` (every step is the Euclidean division of its gap, the cells left climb by one and
fall exactly where they would be b, for every plank up to 40; the state machine: a prediction, the world, the last gap,
both answers before a probe runs) and `inquiryCycle.render.test.jsx` (it opens on its question, its goal and the first
gap as a fact; a round and a probe PLAYED stage by stage). A new screen should be written the same way.

**Spec shapes of `summit` and `deal`** (2026-11-19, 4AM unit 1 batch 2 — the same conventions: `T` = `spec.text`, `$…$`
allowed unless « plain », no sentence states the rule, `data-iq`, `data-iq-stage`, `data-iq-goal`, `data-iq-calc`,
`data-iq-fact`, `data-iq-next`, `data-iq-found` (deal: on its table), `window.__inquiry`; `writes` is not set; each a
reducer and a pure view like `cycle`):

```js
// summit — logic: summit.js › divisorsDown(n) → the planks of n, longest first;
//          plankOn(a, b, d) → { d, qa, ra, qb, rb, fillsA, fillsB, both, kind: 'both'|'a'|'b'|'none' };
//          descentOf(a, b) → { short, long, all, planks, crown, tries, rest } (planks = tried until the first that fills
//            the longer gap, crown last — crown = gcd(a, b); tries = planks.length; rest = the shorter planks of `all`);
//          outsideWitness(a, b, tries) → { d, mine } | null; state machine summitReducer / initSummit / summitResult
{ kind: 'summit',
  rounds: [{ a, b,
             start?,                                   // a plank he has just used that fills both: on the strips at once
             free?: 2,                                 // free tries (0 allowed)
             mode?: 'search' | 'first',                // 'first': he types the number of tries before the descent
             outside?: boolean }],                     // ask the outside prediction (default: true, false in mode 'first')
                                                       // gaps up to ~400 cells (one scale for both strips)
  text: {
    lead: (a, b, mode) => …, goal: (a, b) => …,        // the question of the round; the goal (plain)
    start: (f) => …,                                   // f = { a, b, ...plankOn(start) } — the plank already laid, a FACT
    freeAsk: ({ a, b, best, left }) => …,              // best: the best so far (or null); left: free tries left
    unit, lay,                                         // plain unit of the box (« cases »); the button
    freeBound: ({ a, b, max }) => …,                   // a length out of 1 … max (or an empty box): what can be laid
    tried: (f) => …,                                   // f = { a, b, ...plankOn(d), best, isBest } — the try just laid
    line,                                              // plain — the label of the line of lengths (SVG)
    outsideAsk: ({ a, b, short, long }) => …,          // « can a plank that does not fill the shorter gap fill both? »
    outsideSeen: (f) => …,                             // f = { a, b, short, long, ...plankOn(d), mine, guess }
    go,                                                // the button after it (on to the count or the descent)
    countAsk: ({ a, b, short, long }) => …, countUnit, countGo,   // mode 'first': how many planks will be tried
    chipsLabel: (short) => …,                          // plain — over the chips of the planks of the shorter gap
    descentAsk: ({ a, b, short, long, d }) => …,       // « does d fill the other gap? »
    descentSeen: (f) => …,                             // f = { a, b, short, long, ...plankOn(d), guess } (guess null:
                                                       //   the world's own plank in mode 'first')
    crowned: (f) => …,                                 // f = { a, b, short, long, crown, tries, guessCount }
    restAsk: ({ a, b, short, long, crown, rest }) => …,   // rest = how many planks are shorter than the crown
    restSeen: (f) => …,                                // f = crowned's + { rest: [d…], checked } — the end of the round
    countSeen: (f) => …,                               // mode 'first': f = crowned's + { said } — the end of the round
    foundLine: (r) => …,                               // r = the round of the result — kept in the list
    yes, no, next, done,
  } }
// result: { rounds: [{ a, b, mode, tries: [{ d, fillsA, fillsB }], outside: { d, guess, mine } | null,
//                      descent: [{ d, guess, holds }], crown, checkedRest: true|false|null, guessCount? }] }
//         (guessCount only in mode 'first'; checkedRest null when it was not asked)
//         hooks: data-iq-mode, data-iq-pair="a:b", data-iq-crown=<d>, data-iq-strip="a|b", data-iq-in="free|count",
//                data-iq-lay, data-iq-lengths="d:kind,…", data-iq-mark=<d> + data-iq-kind, data-iq-best=<d>,
//                data-iq-say="yes|no" (outside, descent), data-iq-go, data-iq-count, data-iq-planks="266,133,…",
//                data-iq-chip=<d> + data-iq-chip-state="now|no|crown|shorter|", data-iq-rest="yes|no"

// deal — logic: deal.js › dealOf(nA, nB, k) → { k, qA, rA, qB, rB, ok, rounds }; dealsThatWork(nA, nB) → the ks with
//        nothing left (the common divisors, fewest first); mostLots(nA, nB) → { k, x, y } (k = gcd);
//        answerOf(nA, nB, tries, said) → { kind: 'ok'|'deal'|'bigger'|'open', k? }; dealReducer / initDeal / dealResult
{ kind: 'deal',
  a: { n: 40, item: 'rose' }, b: { n: 56, item: 'lily' },   // item: 'rose' | 'lily' | 'date' | 'fig' (drawn in SVG by
                                                       //   InquiryDeal.jsx › GLYPHS); n ≤ 60 each
  lot: 'vase' | 'basket',                              // the drawn lot
  choices?: [2, …, 12],                                // the chips of k (≤ 12 lots drawn); MUST include gcd(nA, nB):
                                                       //   the most he may type is max(choices)
  minTries?: 4,                                        // tries before the answer is offered
  text: {
    lead: (a, b) => …, goal: (a, b) => …,              // a, b = spec.a, spec.b; goal plain
    choose: ({ a, b, tried }) => …,                    // « how many lots? » (tried = tries so far)
    ask: ({ a, b, k }) => …,                           // BEFORE the deal: will everything be shared? (yes / no)
    dealt: (f) => …, again: (f) => …,                  // f = { a, b, k, qA, qB, restA, restB, ok, guess } — after the
                                                       //   deal; a k already tried, shown again
    cols: { lots, a, b, left },                        // plain — the labels of the table's rows
    toAnswer, back, check,                             // buttons
    answerLead: ({ a, b }) => …,                       // the most lots, and what one lot holds
    lotsUnit, unitA, unitB,                            // plain — the units printed after the three boxes
    miss: (f) => …,                                    // f = { a, b, kind: 'deal'|'bigger'|'open', said: { k, x, y },
                                                       //   row } — row = the column shown (null for 'open': say only
                                                       //   that a number he has not tried is still open)
    ok: ({ a, b, said }) => …,
    bound: ({ a, b, max }) => …,                       // a box left empty, or k outside 1 … max
    yes, no, done,
  } }
// result: { tries: [{ k, guess, restA, restB, ok }], most, perLot: [x, y], answers: [{ k, x, y, kind }] }
//         (guess null for a deal the world made of his answer)
//         hooks: data-iq-k, data-iq-dealt=<rounds shown>, data-iq-choice=<k>, data-iq-say="yes|no",
//                data-iq-pile="a|b" + data-iq-count=<on the table>, data-iq-lot=<i> + data-iq-holds="x,y",
//                data-iq-table, data-iq-try=<k> + data-iq-ok="1|0", data-iq-to-answer, data-iq-in="k|x|y",
//                data-iq-check, data-iq-back
```

World sounds: summit — `sweep` + `plank` (a try laid), `spark` (a new best), `pick` + `plank` + `success` / `crumble`
(the outside prediction, each plank of the descent), `gate` (the crown), `sweep` per plank the world lays alone, `key` /
`fail` on the count of mode `first`; deal — `pick` (a chip, his « yes / no »), `sweep` per round dealt, `success` /
`crumble` against his prediction, `key` / `fail` on his answer. Tests: `summit.test.js` (the descent's crown IS the gcd
and every plank before it fails the longer gap, for every pair up to 200; one try exactly when the shorter gap fills the
longer; the outside answer never fills both; the state machine played through both modes), `deal.test.js` (every deal
is a Euclidean division; the ks that work are the common planks and the most is the gcd, for every pair up to 80; an
answer is never met by the most; the state machine), `inquirySummit.render.test.jsx`, `inquiryDeal.render.test.jsx`
(stages rendered from the reducer; every item a drawn symbol, 60 + 60 in 12 baskets).

**Spec shape of `lists`** (2026-11-19, for lesson 5 `tayin-pgcd` — the same conventions: `T` = `spec.text`, `$…$`
allowed unless « plain », no sentence states the rule nor names the longest common plank, `data-iq`, `data-iq-stage`,
`data-iq-goal`, `data-iq-calc`, `data-iq-fact`, `data-iq-next`, `data-iq-found`, `window.__inquiry`; `writes` is not set;
a reducer and a pure view like `cycle`):

```js
// lists — logic: lists.js › divisorsUp(n) → the planks of n, shortest first; plankFill(n, d) → { n, d, q, r, fills, partner };
//         addPair(list, n, d) → the list with d and n ÷ d, sorted; isComplete(n, list); missingPlank(n, list) → the
//         shortest plank missing (its partner is missing too) | null; columnsOf(listA, listB) → the aligned columns;
//         commonPlanks(a, b); longerLinked(links, d) → the shortest linked plank longer than d;
//         state machine listsReducer / initLists / listsNow / listsResult
{ kind: 'lists',
  crown?: false,                                       // false: no round asks the longest — it ends on the links
  rounds: [{ a, b, crown? }],                          // a, b ≥ 1, up to ~120 (≤ 16 planks a list, ≤ 22 columns: 84 and 120);
                                                       //   a round's `crown` overrides the spec's. `crown: false` makes a
                                                       //   bench that gives facts and stops (lesson 5's workshop): « all
                                                       //   linked » → `seen` (linksDone is its last fact), no longAsk /
                                                       //   longer / crowned, picks [] and no data-iq-crown
  text: {
    lead: (a, b) => …, goal: (a, b) => …,              // the question of the round; the goal (plain)
    listLabel: (n) => …,                               // plain — the label of a list (SVG: above the first, under the second)
    buildAsk: ({ n, list }) => …,                      // while the list of the gap n is built (list = the planks so far)
    unit, lay, claim,                                  // plain unit of the box; the button; « the list is complete »
    bound: ({ n }) => …,                               // a length out of 1 … n (or an empty box)
    fills: ({ n, d, q }) => …,                         // d fills: its partner q is written, both join the list
    again: ({ n, d, q }) => …,                         // d fills but is already in the list (nothing added)
    misses: ({ n, d, q, r }) => …,                     // d leaves a piece: nothing added
    missing: ({ n, d, q }) => …,                       // « complete » said early: the plank d is laid, a fact
    closed: ({ n, d, q, list }) => …,                  // the world closes the list (d, q: the pair that completed it)
    go,                                                // the button after a closed list (the second gap, then the links)
    linkAsk: ({ a, b }) => …, allLinked,               // « tap the planks of both lists »; « I linked them all »
    linked: ({ a, b, d, from, qa, qb }) => …,          // from = 'a' | 'b', the list he tapped
    unlinked: ({ a, b, d, from, n, q, r }) => …,       // n = the OTHER gap, n = d × q + r with r > 0
    linkMissing: ({ a, b, d, qa, qb }) => …,           // « all linked » said early: the link d shown
    linksDone: ({ a, b, links }) => …,                 // every link made
    longAsk: ({ a, b }) => …,                          // « which linked plank is the longest? » (he taps it)
    longer: ({ a, b, d, longer }) => …,                // a shorter pick: the longer linked plank shown
    crowned: ({ a, b, d, picks }) => …,                // the end of the round (picks: every pick, in order)
    foundLine: (r) => …,                               // r = the round of the result — kept in the list
    next, done,
  } }
// result: { rounds: [{ a, b,
//             typed: { a: [{ d, fills, known }], b: […] },   // every plank he typed (known: already in the list)
//             lists: { a: [...], b: [...] },                 // the two lists (complete: the world closes them)
//             early: { a: [d…], b: [d…], links: [d…] },      // the plank shown each time he said « complete » / « all
//                                                            //   linked » too early
//             taps: [{ d, from, holds }],                    // every link he made, right and wrong
//             links: [...], common: [...],                   // his links at the end (= common) and the truth
//             picks: [d…], firstPick, longest }] }           // his picks of the longest; longest = gcd(a, b)
//         hooks: data-iq-side="a|b", data-iq-pair="a:b", data-iq-crown=<d>, data-iq-strip="a|b", data-iq-in="plank",
//                data-iq-lay, data-iq-complete, data-iq-go, data-iq-all-linked,
//                data-iq-list="a|b" + data-iq-items="1,2,4,…", data-iq-chip=<d> + data-iq-chip-state=
//                "new|partner|now|linked|wrong|hint|picked|longer|crown|" (a plank to tap carries role="button":
//                `[data-iq-list="a"] [data-iq-chip="4"]`), data-iq-links="1,2,4"
```

World sounds: lists — `sweep` (a plank typed), then `plank` (it fills) + `spark` (its partner joins the list) or `hit`
(a piece left), `gate` when the world closes a list, `pick` for a refused length or an empty box; `fail` + `plank` on
« complete » or « all linked » said early, `key` when every link is made; `pick` + `plank` + `success` / `crumble` on a
link; `pick` + `plank` + `gate` / `fail` on the longest. Tests: `lists.test.js` (every list built by pairs from the planks
up to √n is complete, every missing plank shown is a real plank with its partner missing too; for every pair up to 120
the planks that link from either list are exactly the common planks and the longest is the gcd, a shorter pick always
has a longer linked plank; the widest pair, 84 and 120, gives 22 columns ≥ 40 units; the state machine played through
pairs up to 120 and through every wrong move; `crown: false` on the spec or a round), `inquiryLists.render.test.jsx` (a
round PLAYED through the view: partner in gold, a piece, « complete » early, the closed list, the aligned columns, a wrong
link, a missing link, a shorter pick, the crown; a round with `crown: false` ending on its links; the widest pair drawn
with SVG text ≥ 18 units).

**Spec shape of `sort`** (2026-11-19, for lesson 7 `awwaliyan-fima-baynahuma` key 1 and lesson 8 `ikhtizal-kasr` key 2 —
the same conventions: `T` = `spec.text`, `$…$` allowed unless « plain », no sentence states the rule, and the baskets are
NOT named by the mathematical name before the key is forged — the kit writes no word of its own (its render test fails
on one Arabic letter of its own); `data-iq`, `data-iq-stage`, `data-iq-goal`, `data-iq-calc`, `data-iq-fact`,
`data-iq-next`, `window.__inquiry`; `writes` is not set; a reducer and a pure view like `cycle`):

```js
// sort — logic: sort.js › truthOf(a, b) → 'one' | 'more' (gcd = 1 or not); listsOf(a, b) → { a, b, common } (shortest
//        first); summitFactsOf(a, b) → { short, long, all, tried: [{ d, q, r }], stop } (stop = gcd); ladderFactsOf(a, b)
//        → [{ a, b, q, r }] (Euclid, down to r = 0); toolSteps(tool, a, b); witnessOf(a, b, said) → null (his basket is
//        the card's) | { kind: 'common', d, qa, qb, both } | { kind: 'none', short, long, planks: [{ d, q, r }] };
//        answerSteps(w); sortProblems(spec) → [] when the spec can be played (the lesson's test asserts it);
//        state machine sortReducer / initSort / sortResult / basketsOf
{ kind: 'sort',
  as: 'pair' | 'fraction',                             // a card is (a ; b), or a/b drawn with a real bar (a = numerator)
  cards: [{ a, b }],                                   // 5 … 8 cards, 1 ≤ a, b ≤ 700; both baskets must get a card
  instruments: ['lists', 'summit', 'ladder'],          // the instruments he OWNS, any of them (none allowed)
  text: {
    lead: ({ as, n }) => …, goal: ({ as }) => …,       // the question; the goal (plain)
    baskets: { one, more },                            // plain — the names of the two baskets (the lesson's words)
    ask: ({ a, b, as, tool }) => …,                    // the line over the buttons (tool null: none opened yet)
    tools: { lists, summit, ladder },                  // plain — the buttons that open an instrument
    panel: { lists: (now) => …, summit: (now) => …, ladder: (now) => … },  // plain — the label over each panel of
                                                       //   facts (SVG); now = { i, a, b, as, truth, short, long };
                                                       //   `summit`'s also labels the world's answer « none but 1 »
    seen?: (f) => …,                                   // optional, the fact line under a finished instrument: f = { tool,
                                                       //   a, b, as, short, long } + lists { common } | summit { tried,
                                                       //   stop } | ladder { rows, last } — numbers only: never the basket
    placed?: (card) => …,                              // optional, the fact line when the next card comes (card = the
                                                       //   result entry of the card just placed)
    answer: (f) => …,                                  // a card in the other basket, after the world's answer: f = { a, b,
                                                       //   as, said, truth, ...witnessOf(a, b, said) }
    end: ({ one, more }) => …,                         // the hand is sorted: how many cards in each basket
    next, done,
  } }
// result: { cards: [{ a, b, as, said: 'one'|'more', truth: 'one'|'more', instrument: 'lists'|'summit'|'ladder'|null,
//                     firstTry }] } — in the order he played them (firstTry = said === truth: one drop per card)
//         hooks: data-iq-as, data-iq-pair="a:b", data-iq-tool=<opened|''>, data-iq-card=<i> (the card he drags),
//                data-iq-basket="one|more" + data-iq-count, data-iq-placed="a:b" + data-iq-moved="0|1" (a card in a
//                basket), data-iq-hand=<i> + data-iq-left=<cards left>, data-iq-open="lists|summit|ladder",
//                data-iq-strip="a|b", data-iq-panel="lists|summit|ladder|none|common", data-iq-common="1,17",
//                data-iq-list="a|b", data-iq-plank=<d> + data-iq-both="1|0" (lists) or data-iq-rest=<r> (a plank laid),
//                data-iq-laid="85,17", data-iq-rows, data-iq-row=<k>, data-iq-witness=<d>
//         window.__inquiry = { kind, stage, ci, a, b, truth, tool, shown, said, hand, placed }
//         stages: card → [tool → card] → (its basket) the next card … → end
//                                      → (the other basket) answer → answered → next → the next card … → end
//         a walk drags with the pointer (data-iq-card onto data-iq-basket) or clicks the basket; « next » = data-iq-next
```

World sounds: sort — `pick` (an instrument opened), then `sweep` per fact of the lists and the ladder, `plank` per plank
of the summit and `gate` when it stops; `ui` (a card picked from his hand); `success` (a card in its basket) and `key`
when the hand is sorted; `crumble` (a card in the other basket), then `plank` per plank the world lays and `gate`; `pick`
on « next ». Tests: `sort.test.js` (the basket of a card is `one` exactly when 1 is its only common plank, for every
pair up to 200; the lists' marked planks are exactly the common planks; every rest of the summit is a Euclidean
division and it stops on the gcd; every row of the ladder is a division, chained, ending on the gcd; the world's answer
is a witness — a plank longer than 1 that fills both gaps, or every plank of the shorter gap with only 1 leaving no
rest — for every pair up to 200; the state machine played through right and wrong drops, a card picked from the hand,
fraction cards), `inquirySort.render.test.jsx` (mounted by `Inquiry`; the three panels; a 650-cell gap drawn as bars; a
hand PLAYED through the view's own buttons — found by their `data-iq-*` hook in the element tree and pressed —, both
answers of the world, the end with both baskets; fraction cards with KaTeX's bar).

**Spec shapes of `measure` and `part`** (2026-11-19, for lesson 8 `ikhtizal-kasr` keys 1, 3 and 4 — the same
conventions: `T` = `spec.text`, `$…$` allowed unless « plain », no sentence states the rule or names it (« simplifier »,
« irréductible », « PGCD » are the lesson's to say after the forge), the kit writes no word of its own (both render
tests fail on one Arabic letter of the kit's); `data-iq`, `data-iq-stage`, `data-iq-goal`, `data-iq-calc`,
`data-iq-fact`, `data-iq-next`, `data-iq-found`, `window.__inquiry`; `writes` is not set; each a reducer and a pure view
like `cycle`). A fraction on screen is always KaTeX `\dfrac{p}{q}` (`InquiryMeasure.jsx › fracTex`, `chainTex`); a typed
fraction is `FracTpl` (two boxes over a bar, `data-iq-in="num"` / `"den"`), shared by both screens:

```js
// measure — logic: measure.js › planksUp(n) → the planks of n longer than 1, shortest first; bothPlanks(p, q);
//          checkOf(p, q) → { tried: [{ d, r, fills }], found } (the planks of p tried on q, stopping on the first that
//            fills; found null ⇔ gcd(p, q) = 1); countAgain(p, q, d) → [p/d, q/d] | null; roadEnd(a, b, road);
//          lastOf(a, b) → [a/g, b/g]; firstsUsed(state); state machine measureReducer / initMeasure / measureNow / measureResult
{ kind: 'measure',
  chips?: [2, 3, …],                                   // candidate planks for every round (a round's own `chips` wins);
                                                       //   none: the typed box only (always on screen)
  typed?: true,                                        // false (spec or round): NO typed box and no « lay » — chips only
                                                       //   (needs chips, else it throws) — 2026-11-26, off by default
  long?: false,                                        // true: a strip of more than ~130 cells — the strips are one bar
                                                       //   each (as always under 6 px a cell), and a plank laid under
                                                       //   3 px is ONE band with its count (`data-iq-band=<count>`, a
                                                       //   number only); planks ⩾ 3 px are drawn one by one — 2026-11-26
                                                       //   (722/1 786: 38 and 19 drawn, 2 one band). Off by default
  rounds: [{ a, b,                                     // a above (numerator), b below; up to ~130 cells (one scale)
             mode?: 'stages' | 'direct',               // default 'stages'
             runs?: 2,                                 // stages: the roads asked (clamped to the planks that open one)
             chips? }],
  text: {
    lead: (a, b, mode) => …, goal: (a, b, mode) => …,  // the question; the goal (plain)
    pickAsk: ({ a, b, p, q, mode, stage, run }) => …,  // the line over the controls (p/q = the fraction now)
    unit, lay, end,                                    // plain — the unit of the box; the buttons (end: « no plank but
                                                       //   1 fills both », stages only)
    bound: ({ a, b, p, q, max }) => …,                 // a length out of 2 … max, or an empty box
    sameRoad: ({ a, b, d, used }) => …,                // a second road opened with a plank already used
    refused: (f) => …,                                 // f = { a, b, p, q, ...plankOn(p, q, d), at } — laid, nothing changes
    counted: ({ a, b, d, from, to, stage }) => …,      // the strips counted again: from = [p, q], to = [p/d, q/d]
    checkLabel: ({ p, q }) => …,                       // plain — over the planks the world tries
    checkSeen: ({ a, b, p, q, tried, found }) => …,    // his end claim answered by a plank that still fills both
    runEnd: (f) => …,                                  // a run (or the direct round) ended: f = { a, b, mode, run, end,
                                                       //   chain, predicted, same (every run so far ended on the same
                                                       //   fraction), p, q, tried, found }
    notEnough: ({ a, b, d, end, p, q, tried, found }) => …,   // direct: one stage was not enough
    predictAsk: ({ a, b, run, ends }) => …, predictGo, // before a second road: where will it end?
    again,                                             // direct: the button back to the fraction given
    runLine: ({ run, chain, end }) => …,               // a run of this round kept in the list (chain = TeX of its chain)
    foundLine: (r) => …,                               // r = the round of the result — kept in the list
    next, done,
  } }
// result: { rounds: [{ a, b, mode, runs: [{ stages: [{ d, from: [p, q], to: [p, q] }], end: [p, q], predicted: [p, q] | null,
//                      checks: [{ at: [p, q], found }] }], refused: [{ d, at: [p, q] }], final: [p, q] }] }
//         (direct: each attempt is a run of one stage; an attempt whose check found a plank is « not enough »)
//         hooks: data-iq-mode, data-iq-pair="a:b", data-iq-frac="p:q", data-iq-run=<runs ended>,
//                data-iq-strip="a|b" + data-iq-count, data-iq-chain="66/78,22/26", data-iq-chip=<d> + data-iq-chip-state="no|",
//                data-iq-in="plank|num|den", data-iq-lay, data-iq-end, data-iq-check="2:0,11:1" (+ data-iq-tried=<d>),
//                data-iq-predict, data-iq-again
//         window.__inquiry = { kind, ri, stage, mode, a, b, cur, chain, last, runs, check, rounds }
//         stages: pick → lay → pick … ; pick →(end) checkRun → pick | predict → pick … | seen
//                 direct: pick → lay → checkRun → again → pick … | seen

// part — logic: part.js › partOf(round) → { whole, strokes, painted } (throws on a round that cannot be drawn);
//        recutOf(painted, whole, d) → { to, cuts, paintedEnd } | null; reuses measure.js › checkOf, countAgain;
//        state machine partReducer / initPart / partNow / partResult
{ kind: 'part',
  chips?: [2, 3, 13],                                  // as in measure (a round's own `chips` wins)
  rounds: [{ whole: 39, strokes: [5, 8], chips? }],    // whole up to ~130 cells; the strokes sum to less than the whole;
                                                       //   a round whose part and whole share only 1 is allowed
  text: {
    lead: (whole, strokes) => …, goal: (whole, strokes) => …,
    painted: ({ k, stroke, so, whole }) => …,          // a stroke painted (k = how many; so = the strokes painted)
    writeAsk: ({ whole, strokes }) => …, write,        // the template « □ over □ » and its button
    writeMiss: ({ said: { p, q }, painted, whole, okP, okQ }) => …,   // which count differs — never « wrong »
    written: ({ p, q }) => …,                          // the writing accepted (cells over cells)
    pickAsk: ({ painted, whole }) => …, unit, lay, none,   // none: « no plank but 1 fills both » (plain)
    bound: ({ whole, painted, max }) => …,
    refused: (f) => …,                                 // f = { painted, whole, ...plankOn(painted, whole, d) }
    checkLabel: ({ painted, whole }) => …, checkSeen: ({ p, q, tried, found }) => …,
    recut: ({ d, from, to }) => …,                     // the strip re-cut: from = [painted, whole], to = the new writing
    unchanged: ({ painted, whole, laid, tried, found }) => …,   // his claim held: no re-cut changes the writing
    foundLine: (r) => …, next, done,
  } }
// result: { rounds: [{ whole, strokes, writes: [{ p, q, ok }], tried: [d…], claims: [{ found }], cut, final: [p, q] }] }
//         (cut = the unit of the re-cut, 1 when none; one re-cut ends the round)
//         hooks: data-iq-whole, data-iq-painted=<cells painted so far>, data-iq-cut, data-iq-writing="13/39,1/3",
//                data-iq-strip="whole", data-iq-stroke=<len>, data-iq-laid=<d>, data-iq-in="num|den|plank",
//                data-iq-write, data-iq-chip, data-iq-lay, data-iq-none, data-iq-check, data-iq-chain
//         window.__inquiry = { kind, ri, stage, whole, strokes, painted, cut, writing, check, rounds }
//         stages: paint (the world, a tick per stroke) → write → pick → lay → seen | pick ; pick →(none) checkRun → pick | seen
```

World sounds: measure — `pick` (a chip refused before laying, his claim, his prediction), `sweep` + `plank` (a plank
that fills both) or `hit` (one that leaves a piece), `spark` (the strips counted again), then per plank the world tries
`sweep` (it leaves a piece) or `plank` (it fills); after his claim `success` / `crumble`, `gate` when a run ends, `key` /
`fail` on his prediction of the second road; direct: `gate` (one stage was enough) / `crumble` (not enough). part —
`sweep` per stroke painted, `key` / `fail` on his writing, `sweep` + `plank` / `hit` on a plank, `spark` on the re-cut, the
check as in measure. Tests: `measure.test.js` (for every fraction with terms up to 130: every road ends on a/g over b/g —
all roads enumerated —, one stage ends it exactly with the gcd, a refused plank fills one strip at most, the check finds
a plank exactly when gcd > 1, the chain's fractions are equal; the state machine played through both modes, wrong moves
included — out of range, a refused plank, a wrong claim, the same first plank twice —, and 600 random roads through the
reducer), `part.test.js` (for every whole up to 130 and every painted part: a re-cut exists exactly when the plank fills
both, the painted end never moves and is a cut; the state machine through a wrong writing, a refused plank, a wrong
« none », the round with only 1 in common; every part up to 60 played to its final writing),
`inquiryMeasure.render.test.jsx`, `inquiryPart.render.test.jsx` (mounted by `Inquiry`; each mode PLAYED stage by stage
from the reducer — chain, divisions, the world's check, the prediction template, « again »; 130 + 117 cells drawn; the
paint drawn at the same place before and after the re-cut).

**Spec shape of `crews`** (2026-11-26, `divisorIsles/crews.js` + `InquiryCrews.jsx` + `crewLanes.jsx`, styles
`inquiryCrews.css`, `crewLanes.css`; the same conventions: `T` = `spec.text`, plain strings go into SVG text; the kit writes
no French — its render test fails on any word that is not the lesson's):

```js
{ kind: 'crews', mode: 'story', ruler: 700, ticks?: { minor, label },
  rounds: [{ text: '…' | ['…', …],                       // the story card, words only (≤ 5 lines, 18 px)
             unit: { options: ['une dent', …], right },   // « une case, c’est » — its chips
             numbers: [32, 20, 52, 12, 2],                // the crews' chips: translation errors only, never a result
             crews: [32, 20],                             // the planks of the story (either crew may take either)
             ask: [{ id, label, value, after? } | { id, label, value: [10, 0], clock: true }] }],
  text: { lead(round, ri), goal(round, ri), translate, unitAsk, crewAsk(i),
          mapFact({ slot, value, right, round, ri }),     // a wrong chip: the story's fact
          pillar: { before, after, plant, lay, take, error: { empty, nan, range(max) }, crew(i, b), pillar(d),
                    short(n), band(n, b), lane(l, i, t), shore, verdict(t) },   // the walkway's words (no purse)
          toStory, hour, minute, check,
          backFact({ id, said, ask, round }),             // a value read back wrong: its fact, never the answer
          end(roundResult, round), foundLine(roundResult, round), next, done } }
// stages per round: read → map → pillar (until a pillar holds, « toStory ») → back → seen
//   built as (accepted 2026-11-26): ANY pillar that holds opens « toStory » (640 too); the read-back refutes it
// at 1366 × 768 (walk 2026-11-26, fixed the same day): once the translation is set its three slots are ONE row
//   (`.iq-crews__map.is-set`), « toStory » sits among the panel's buttons (`PillarPanel › aside`), the facts take a
//   44 rem column — `pillar.lane` must hold ONE line there (≤ 64 characters, the lesson's test) — and the lanes are drawn
//   with `crewLanes.jsx › STORY_LANES` (224 px for two lanes, the panel's 254)
// result: { rounds: [{ mapping: { unit, A, B }, mapTries: [{ slot, value, right }], pillars: [{ d, holds, verdict }],
//           d (the last pillar that held), said: [{ id, said, right }] }] }
// hooks: data-iq="crews", data-iq-mode, data-iq-stage, data-iq-read, data-iq-slot=<unit|A|B>, data-iq-chip="A:32",
//        data-iq-placed, data-iq-chosen, the walkway's data-di-*/data-iq-in="pillar", data-iq-plant, data-iq-lay,
//        data-iq-take, data-iq-back, data-iq-ask=<id>, data-iq-in=<id> | "<id>:h" | "<id>:min", data-iq-check,
//        data-iq-fact, data-iq-next, data-iq-found
//        window.__inquiry = { kind, mode, ri, stage, map, pillar: { stage, d, tries }, backOk, rounds }

{ kind: 'crews', mode: 'days', teams: [{ sleep: 1, work?: 1 }, …], days: 62,   // a team works on day d when d − 1 is a
  stages: [{ ask: 'zero', options?: [0, 1] },                                  //   multiple of its cycle (work + sleep)
           { teams: [1, 2], run: 'step' }, { teams: [1, 2, 3], run: 'fast' },
           { teams: [1, 2, 3, 4], run: 'fast', stopOn: 'all-but-one' }, …],    // the day met must be ≤ `days` (else throws)
  text: { lead(stage, si), goal(stage, si), rows: { team(i), since(n) },
          zeroAsk, zeroFact({ said, right }), sayAsk(stage), dayBefore, say, saidLine(day),
          step, fast, pause, stopFact({ day, team }), met({ day, said, teams, sleepers }),
          foundLine(stageResult), next, done } }
// result: { zero, zeroTries, stages: [{ teams, said, day, sleepers: [{ day, team }] }] }
// hooks: data-iq-mode="days", data-iq-stage="zero|say|run|stop|met", data-iq-day, data-iq-si, data-iq-zero=<v>,
//        data-iq-in="day", data-iq-say, data-iq-said, data-iq-step, data-iq-fast, data-iq-pause, data-iq-next,
//        data-iq-row=<team> + data-iq-asked, data-iq-cell="<team>:<day>" + data-iq-on, data-cl-day, data-cl-cols, data-cl-col
//        window.__inquiry = { kind, mode, si, phase, day, said, meet, stops, stages }
```

Drawn at 1366 × 768: `days` — 62 columns of 17 px + a team column of 110 px = 1 164 px (`crewLanes.jsx › dayCol`, narrower
when there are more days, never under 12); a row 60 px, its upper half lit brand blue with a hammer (rest: grey, a moon —
SVG `<symbol>`s used per cell), under each lit cell the days since the start (18 px). `story` — the walkway's panel at the
spec's `ruler` (700 → 1,571 px a case: 160 at 251 px, 640 at 1 006 px). World sounds: `pick` / `fail` on a chip, `plank`
per laying beat, `fail` / `gate` on a read-back; days — `sweep` per day run, `hit` on a stop, `gate` on the day met, `key` /
`fail` on day 1. Tests: `crews.test.js` (every first meeting of every triple of cycles ≤ 12 against a count, every day of
the design's K4 and of its mission table through the reducer and `daysFact`, the two stories played with wrong chips, a
pillar too far, wrong read-backs), `inquiryCrews.render.test.jsx` (mounted by `Inquiry`; each mode drawn stage by stage;
no gear; no word of the kit). **Never seen in a browser; the walk library has no handler for `crews:story` /
`crews:days`.**

**A forge's case about CREWS** (2026-11-26, lesson 4's mirrors — `divisorIsles/forgeCrews.jsx`, dispatched by
`forgeParts.jsx` before every other case shape; a case with none of these fields draws exactly as before):
`c.walk = { crews: [A, B], d }` — a pillar on a two-crew walkway (keys 1 and 2): the walkway's lanes
(`crewLanes.jsx › PlankLanes`, geometry `CASE`: 720 units wide, two lanes 2 × 68 + 58 = 194 units, drawn in the mirror's
box of 10,6 rem — 18 px text at about 15 px), its scale fitted to the case (`scaleOf`, `fit`), the pillar, the shortfall
in amber, the crews named `FORGE_TEXT.plank(b)`; hooks `data-rf-lane="A|B"` + `data-di-planks`, `data-di-short`,
`data-di-post`. A STORY claim `{ story, a, b, kind: 'meet' | 'turns', v, who? }` (key 3) is drawn the same way, the crews
named by their numbers only, the pillar at `v` (meet) or `v × who` (turns); a `clock` claim needs its own `walk` (the
kit does not know the story's start) — without it, its sentence alone, never an empty bridge. `c.days = { cycles, day,
teams? }` (key 4): `DayRows` `compact` (rows of 32, a team column of 60 named by its number, no « days since », a glyph
only in columns ⩾ 14 px), 31 … 62 days from day 1, or 31 days around a later day (`forgeCrews.jsx › daysWindow`), the
day outlined. Asked, a case is its sentence alone (no « De quel pont… » hint); held, its planks / its day green; its line
keeps its sentence and tag, with a small drawing (`CrewsMini`); its beats are its planks (≤ 40), 1 for days. Test:
`forgeCrews.render.test.jsx`.
`c.sub` (2026-11-26, lesson 3's forge of decompositions): a line in WORDS shown in the forge log instead of two bars —
the decompositions of the pair (« 34 = 2 × 17 »); a log line that names « décompositions » must show them
(`walk › checks.mjs › pairChecks` accepts a `c.sub` line instead of two bars).

The lesson's own test must check that every `ok` card `holdsOn` every sample, that every false card is refuted by one
(`refuteCard(...) !== null`), that `checkProofOrder(cards, order, statement.gives).ok`, and that `order` holds exactly
the ok cards. World sounds: join — `sweep` (the strips move), `plank` / `hit` (laid again / cut), `success` / `crumble`;
stack — `plank` per copy (`sweep` when packed), then `success` / `crumble`; peel — `plank` per plank laid, `gate` when the
piece is left; letters — `key`, `fail`, `crumble`, `paper`, `success` on the student's own moves.

**An experiment opens on its QUESTION and its GOAL, and each try shows its calculation** (owner, 2026-11-17: « the
student must be given the goal … each one we see the rest of the division: x = c × 2 + d, and if d = 0 the cell becomes
green »). On the chart, while he tests, three lines in the owner's words: the question (`text.lead(b)` — in English, « which gaps
can a bridge be built on with a plank of length 5? »), the goal in its own frame (`text.goal(b)` — « the goal: know those
gaps from their look alone, without dividing each length by 5 ») and what to do now (`text.how`). They say WHAT is looked for, never what the
reading is (a test of the lesson forbids the words of the readings in them). Every gap he tries writes ITS division
`n = q × b + r` (the last four stay, the newest large; the newest only on a phone) with the remainder r beside it; the cell turns
**green** exactly when r = 0 — green means « rest 0 » everywhere on the chart, and a cell his lens takes in is outlined
in cyan. A new kind opens the same way: the question, then the goal, in one sentence each, on screen while he acts.
His CLAIM is laid as a sentence, read LEFT TO RIGHT (`Inquiry.jsx › .iq-claim`): the three lenses in a column on the left,
the plank's LINK in the middle, then the numbers he presses on the right, in columns read downwards (five to a column,
three on a phone). (The Algerian screen, at the owner's request of 2026-11-17, laid it right to left.) A plank says its claim in
one of two ways (`link` on the plank; words `text.link`; logic `inquiry.js › claimValues`): **`equals`** — « le chiffre des unités ·
est égal à · 0 ou 5 », he gathers the VALUES of the lens (planks 5 and 2); **`divides`** — « la somme des chiffres · est divisible par ·
9 », he presses ONE number among `divisors` (2…9) and the claim takes every gap whose lens shows a number divisible by it
(planks 9, 3 and 4 — owner: « use “is equal to” for 5 and 2, for the others “is divisible by” »; `inquiry.js` lines 96–97). Said that way a reading holds on
every hundred, where a list of values would not: the sum lens offers every sum a hundred shows (`LENSES.sum.values(from)`
= 1 … the hundreds' own digit sum + 18 — 18 on the first chart, 19 on 100–199, 27 on 900–999, so a sum of 27 is taken
too; `inquiry.test.js` checks 3 and 9 on every hundred up to 1999). In `qawasim-adad-tabii` (the lesson these owner's
words were given for, 2026-11-17) a test of the lesson requires that exactly
one lens with one number holds for each of them: the sum of the digits for 9 and for 3, and for 4 the lens the owner
named — « the number formed by the tens and units digits » (`last2`, in English), offered to plank 4 only. Plank 4's former side road (« no lens
separates this chart », the same cells in every hundred, long gaps placed on the one chart) was removed with it: with
that lens the sentence « no lens separates » would be false. (1AM `qawaid-qabiliyat-qisma` charts only planks 5, 2, 9
and 3; its plank 4 is played on `join` — the OPEN note under the table of kinds.)

**What the world does alone is HEARD** (owner, 2026-11-17: « add sound effect when completing the numbers here »): while
the chart is filled by the world (« complete the chart », the lesson's button, then the next hundreds) each step plays `sweep` (a count that climbs),
`spark` when a cell lights in that step (`inquiry.js › lightsIn` — a plank's own rhythm, a fact, never a verdict) and
`gate` when the chart is full. The sounds are synthesised in `engine/audio.js` (`play(name, p)`). An
animation of a new kind that the student only watches gets its sound the same way.

**Recorded effects** (owner, 2026-12-07: « integrate sound effects in the lessons »): the sounds of MATERIALS — `jump`, `wind`,
`hit`, `crumble`, `paper`, `pick`, and `plank` — are real recordings, CC0 from Openverse / Freesound, in
`apps/web/public/sounds/world/` (sources and authors in its `CREDITS.md`; mono mp3, 43 KB in all). `GameAudio.unlock()` fetches and
decodes them in the background (each file fetched once per page); `play(name)` plays the recording with a small random change
of speed, and falls back to the synthesised sound while it is not loaded or if it fails. `plank` LAYERS its knock under its
synthesised note: the climbing pitch that counts is kept. The musical signals (`success`, `fail`, `gate`, `key`, `star`,
`finale`, `fall`, `sweep`, `spark`…) and the lab's instrument (`lessonlab/sound.js`: a number has a note) stay synthesised.
A new recording: a CC0 file, trimmed and normalised with ffmpeg, a line in `RECORDED` and in `CREDITS.md`.
The crêperie's flour is NOT a recording (owner, 2026-12-08: the recording was poured liquid — « a water sound that does not look like farine »): `sfx.pour` is a dry puff made in code (`engine.js › powder`: a muffled burst of noise that falls off fast, over a soft low thud); `pour.mp3` and its credit line are removed.

**To add a kind**: its pure logic in the world's `inquiry.js` (tested apart: the experiment is true for every number it
may show), its screen in `Inquiry.jsx`, its words in the lesson. **To use one**: the lesson's `world/inquiries.js` and
`inquiry` + `fromInquiry` on its forge (`qawasim-adad-tabii` is the reference). Before writing a forge, ask what the
NATURE of its rule is: one condition on a case → the mirror alone; anything else → an experiment first.

**Lesson 3 (`khawass-qawasim`) uses the four new kinds, one per key** — `jam-wal-farq` on `join`, `madaaf` on `stack`,
`baqi-qisma` on `peel` (`writes`), `burhan` on `letters` (`writes`); its `world/inquiries.test.js` fails if two keys share a
kind. Two things the walk of that lesson taught, now rules of the kit: (1) a judged row of `judgePeelClaim` keeps its
columns as booleans (`a`, `b`, `r`) and names its round by `gap` and `bridge` — a screen matches a row by those, never by
`a`/`b`; (2) the statement block of `letters` puts every piece of `MathText` in its own `<span>`, or a grid lays one token
per row. The exam sheet of « Entraîne-toi » (`kit/Trainer.jsx › Marked`) prints a prompt as plain text with its numbers
underlined; a prompt that contains `$…$` is rendered through `MathText` instead, so a formula in a prompt is allowed.
`rf-says` and the labels of `RuleForge` stay plain text: no `$` in them. A rule's `notes` are rendered through `MathText` on every screen that shows them (the tablet, the exam sitting's notebook and help, the practice hub's map, the class board — 2026-12-03), so a note marks its formulas with `$…$`.

**Lesson 4 (`qasim-mushtarak-akbar`, 2026-11-19) — two keys found on the islands, two on experiments** (an Algerian lesson, not in this repository): `qawasim-mushtaraka` on the CONVOY « twins » (the planks of island A — 7, 11,
13, 9 — build 198 then 234, island B has none; the instruction names both gaps before he picks, the card on B recalls the
first bridge, the card on C what each plank he fired did) and `al-akbar` on the convoy « crown » with a PURSE of 42 coins
(the planks 2, 7, 14 of island C all fill 266 and 322; only 14 pays for both bridges, 19 + 23). Their forges have NO
`inquiry`: `evidence(log)` turns the world's log of bridges into one line per plank fired on the pair, the kit opens them
on predictions of new pairs (`predictCases`, five each), then the tiles (12 and 9 rules); every wrong rule falls on his
lines or by an attack, whatever road he took (one plank at once, or every plank) — `world/forges.test.js`.
`baqat-mutamathila` on `deal` (40 roses and 56 lilies into identical vases: the numbers of
vases that work, the most, what one vase holds); `qawasim-al-pgcd` on `nest` (228 and 276 against 12: the planks of both
gaps are the planks of their longest). Its `world/inquiries.test.js` fails if the two experiments share a (kind, mode) or
an island's sentence names a rule before its tablet. What its walks taught, now in the kit: the forge's log offers EVERY
row while the mirror tests (a refuting row older than the last
`EVIDENCE_MAX` had left the screen); the summit's chips run in the reading order of the line above them (left to right since 2026-11-22); a « PGCD(a ; b) »
written in the words of a bank line is drawn as a formula at display (`kit/bankSitting.js › namesAsMath`); the mirror of
`baqat-mutamathila` draws every case as a SHARING (`c.deal`, §2sexies « A case that is a SHARING »), never a bridge — its
walk asserts it and that no text of that screen says « planche ». The last bridge needs the lesson: the market's walkway is
TWO stretches, 364 (roses) then 286 (lilies), and one kind of plank must fill each, the longest there is — the store offers
28 (it fills the roses' stretch alone, 286 = 28 × 10 + 6) and 26 = PGCD(364 ; 286); the store still divides the whole
walkway (650 = 28 × 23 + 6: the same 6 cells), and its failure sentence names the stretch left unfilled. Known limit:
`nest` has no claim-building step.

**Checked**: `divisorIsles/inquiry.test.js` (pairs, chart, turn, cut; `quotientTex` against an integer long division for
every a ≤ 2000, b ≤ 100) and `inquiry2.test.js` (join, stack, peel, letters: every fact true over the ranges written in
its header — the numbers the lessons give today with room above: join gaps ≤ 160 and planks ≤ 40, stack ≤ 1000 copies,
peel gaps ≤ 1000 and bridges ≤ 300 —, a lesson that gives more widens them; exactly one peel claim holds),
`inquiryDivision.test.js` (groups, rebuild, estimate, bracket:
a = b × q + r with 0 ≤ r < b over every gap up to 400 and plank up to 40, every two-digit plank on every gap up to 9999,
planks up to 1000; only the right bracket accepted), `inquiryScreens.render.test.jsx`,
`inquiryDivision.render.test.jsx` and `inquiryGcd.render.test.jsx` (the screens open on their question, goal and first
act), `inquiryStages.render.test.jsx` (groups, rebuild, estimate, bracket, common, ladder, nest and chart PLAYED past their
first screen — a prediction answered, the world's fact, the next stage —, plus the guards of join and letters: the
screen is called as a function with a three-hook store and fake timers, no DOM), the lesson's `world/inquiries.test.js`, and the lesson's walk, which plays
both experiments through their screens (a wrong pick, a wrong lens, the right claim, the next hundred) and, at each
screenshot, that nothing leaves the frame, no button is covered, nothing scrolls and no text is under 12 px.

## 3. Files

The code is in THREE places:

1. **the kit** `apps/web/src/lessons/common/gameworld/kit/` — lesson-independent; it names no lesson and imports none
   (`kit.test.js` drives it with a toy lesson and reads its files for the boundary);
2. **the lesson's content** `<lesson folder>/world/` — at
   `lessons/college/<grade>/<theme>/<unit>/<lesson>/world/` (none today);
3. **the world** `gameworld/divisorIsles/` — the three.js scene and its mechanic, and, until the next sub-steps move
   them, the React screens.

**The kit** (`gameworld/kit/`)

| File | What it is | What the lesson gives it |
|---|---|---|
| `random.js` | `rng(seed)`, `int`, `pick`, `shuffle`: everything generated takes a `rand`, so the tests replay it | — |
| `ladder.js` | the practice ladder: fair waves, runs, what is open, the next level, the stars; `buildWave` for generators | `createLadder({ nodes, generators, isRight })` |
| `trainer.js` | « Entraîne-toi »: six questions, game, game, exam, game, exam, exam; the stars of a session | `createTrainer({ kinds, plans, planOf, fallback })` |
| `sitting.js` | « Brevet blanc »: the frame — `answered`, `forgotten`, `pace`, the stars, `PASS` | — |
| `bankSitting.js` | the sittings served from the lesson's BANK as it is: the levels, a subject drawn from a level, the marking by the practice evaluator, `namesAsMath` at display, the model copy and hints, what the hand-in sends; tests `bankDisplay.test.js` (every sheet of the v2 banks drawn) and `sittingSat.test.js` (every copy is evidence; quitting costs nothing) | `createBankSittings({ lesson })` |
| `bankEvidence.js` (+ `bankEvidence.test.js`) | sends a handed-in copy to the practice engine (session, attempts, raw answers) and keeps what could not be sent (sent, queued, refused, the flush race) | — |
| `storyEnd.js` (+ test) | the END of the story completes the lesson: `storyFinished(save)`, every module of the config marked done (a finished save repairs an older student's progress); mastery untouched (`LESSON_V2.md` §1ter) | its `lesson.config.js` modules |
| `journey.js` | the road: when the exam space opens, a promotion, « Ma progression », the ONE next step | `createJourney({ keys, ladder, levels, stages, cards })` |
| `evidence.js` | which answers count (first try, no help), the id of the savoir-faire, the payload sent; `guardEvidence` drops a TRUE claim made on an answer the lesson's `check` refused (`LESSON_V2.md` §1bis) | `createEvidence({ grade, points })` |
| `evidenceSend.js` | the POST to `/lessons/{code}/game-evidence` and the retry queue (§4) | — |
| `tips.js` (+ test) | « Astuce »: the calculation shortcuts, given only when one clearly helps | — |
| `longDivision.js` (+ test) | the long division as it is written and said on paper, its twin (used by `Paper.jsx` and by « Mon labo ») | — |
| `LessonContext.jsx` | `<LessonProvider lesson={…}>` and `useLesson()`: the ONE way a screen of the kit reaches the lesson | the pack (below) |
| `text.js` | `TX` (spaces, « Ma progression », a case, the knowledge page) and `KT` (the shell: title screen, HUD, hub, a run, a tablet, the end): the kit's chrome. No sentence of a lesson or of a world | — |
| `Fit.jsx` | the box of every panel: it never scrolls, it fits (§2ter) | — |
| `Paper.jsx` | the paper mode: the gate, the sign, the long-division model sheet | — |
| `Spaces.jsx` | `ExamLadder`, `Promotion`, `ProgressPage` (« Ma progression ») | `journey`, `sittings`, `rules`, `cards`, `evidence` |
| `ExamSitting.jsx`, `examSitting.css` | the screen of « Brevet blanc » (§2quater): the bank's sheets, the practice widgets | `sittings` (from `createBankSittings`), `rules`, `keys`, `evidence` |
| `Trainer.jsx` | the screen of « Entraîne-toi »: it draws a tap, a true / false, or a FORM the lesson describes — and a question's `figure` beside or above it (`QuestionFigure`) | `trainer` |
| `trainerFigure.js` (+ `trainerFigure.render.test.jsx`) | the width of a trainer question's figure: its 12 px floor, its natural width, the room at 1366 × 768 (`fits`, `fitsAbove`) | `q.figure` |
| `sheetFigure.js` | the width of a bank sheet's figure on the sitting's paper (`natural`, `k`): the 12 px rule the trainer and the class board reuse | `statement.figure` |
| `KnowledgePage.jsx` | the full-page « Fiche de connaissances » | `knowledge`: `{ graph, modules, positions }` |
| `LessonWorld.jsx` | **the shell**: the canvas, the top bar, the controls, the overlay switch; it mounts `<LessonProvider>` and creates the world's game | `world` (below) and the pack |
| `Title.jsx`, `PracticeHub.jsx`, `Tablet.jsx`, `Result.jsx`, `End.jsx` | the title screen, the practice hub (the lesson's mind map as a level select), a rule tablet, the result of a level, the end | `ladder`, `journey`, `rules`, `keys`, `text`, `practiceMap` |
| `claims.js` (+ test) | the kinds of claim a game answer can make and `verifyClaim` — the browser's copy of the server's `ClaimVerifier` (one fixture; the kinds are listed in `LESSON_V2.md` §1bis, the last one `poly`); `scaleClaim` builds a `scale` claim from decimal lengths | — |
| `ChoiceToken.jsx` | a CHOICE inside a written answer: a radio group of buttons (the forge's last step, the trainer's form); `choiceStep` its keys | — |
| `exact.js` (+ test) | THE KIT'S EXACT NUMBERS (2026-11-24): `{ n, d }` of BigInt, reduced — `of`, `read` (« 77,5 », « 77.5 », `7{,}5`, « 5/6 », `\dfrac{5}{6}`, « −9 »; throws otherwise), `tryRead` (null), `compare`, `equal`, `plus`, `minus`, `times`, `over`, `square`, `magnitude`, `isInteger`, `isDecimal`, `write` (« 77,5 », or « 5/6 » when no finite decimal), `tex` (`77{,}5`, `\dfrac{5}{6}`), `fourth(a, b, c)` (the x of a/b = c/x); `approx` for DRAWING only. Nothing compares floats. A world never imports another world: what was `rootCourts/logic.js`'s own lives here | — |
| `steer.js` (+ test) | the keys of a free view, pure: `steerAngle` (the world's clock), `onStep`, `turnStep` (his own facing, `turnKeys()`) | — |
| `forge.js`, `RuleForge.jsx`, `ruleForge.css` | « Forge ta règle »: the frame of a rule forge (pure) and its screen — predict, write the rule with tiles, the mirror tests and attacks it, seal, use (§2sexies) | `forges` (one description per key) and the world's `parts` |
| `parts.jsx` | a formula, the toast, the robot's bubble, the touch stick, a card over the world, three stars, a box for a number | — |
| `styles/` | eleven style sheets, one per screen (`world`, `practice`, `knowledge`, `cases`, `trainer`, `paper`, `steps`, `knowledgeJourney`, `fit`, `spaces`, `phone`), imported by `styles/index.js` **in the order of the cascade** — `fit.css` and `phone.css` override the others, so a new sheet takes its place in that list and is never imported from a screen. Classes `di-…` | — |
| `saveSync.js` (+ test) | the browser's copy of the save (`readSave`, `writeSave`) and its copy on the server: `pullSave` before the world mounts, `schedulePush` after a save (`LESSON_V2.md` §1ter) | — |
| `../LessonGameWorld.jsx` | the LOADER of a lesson's world: the world chunk, the lesson's content and the server's save arrive together behind the loading screen; one automatic reload when the load fails | the pack's `world` |
| `../worlds.js` | `WORLDS`: the worlds that exist, one `() => import()` per world (read by the entry bundle: only chunk names) | — |
| `../WorldLoading.jsx`, `../worldLoading.css` | the ONE loading screen from the click to the title (§1bis) | `lessonId`, `title`, `stage` |
| `WorldRuntime.js` | **the world runtime**: the three.js scene, the loop, the robot and its movement, the camera, the sky, the things to use, the gems, the state React reads, the hub, the knowledge page's state, the exam ladder, the paper mode, the evidence tally, the save | the pack as `lesson`; a WORLD extends it (below) |

**The pilot's content** (`…/qasim-adad-tabii/world/`, each with its test)

| File | What it holds |
|---|---|
| `practice.js` | the kinds of wave of the lesson, `isRight`, the five nodes and sixteen levels; exports the bound `ladder` and `PRACTICE_MAP` (where each node sits on the hub, its links) |
| `trainer.js` | the kinds of question, the plan of each card, `check` (hint, then correction), `solution`, `answerLabel`, `PHRASES` |
| `sitting.js` | ONE call: `createBankSittings({ lesson: '<id>' })` — the exam sittings serve the lesson's bank as it is |
| `forges.js` | the four forges of the lesson, one per key (§2sexies) |
| `journey.js` | the four keys, bound to the ladder and the levels |
| `evidence.js` | the savoir-faire of each key and the CLAIM each kind of answer makes (their verdict is the kit's `claims.js`) |
| `knowledge.js` | the lesson's graph and memo sheets (imported from the lesson, never retyped) and where each card sits on the map |
| `text.js` | the names of its levels and of its real-world worlds |
| `index.js` | **the pack**: `lesson = { keys, keysFromModules, rules, ladder, practiceMap, sittings, trainer, journey, evidence, cards, knowledge, text }` |

**The world** (`gameworld/divisorIsles/`)

| File | Role |
|---|---|
| `logic.js` (+ test) | PURE: Euclidean division, prediction options, stars, the islands and segments data, dash waves, world layout |
| `Game.js` | **the mechanic** — `DivisorIslesGame extends WorldRuntime`: islands, gaps, moulds, forge, storm, statues, last bridge, the gate dash and the real-world cases; it reads the lesson as `this.lesson` and imports no lesson |
| `DivisorIsles.jsx` | what THIS world adds to the shell: the equation and the verdict of a forge, the HUD of a run and of a case, its own overlays (prediction, stone, statues, workshop, last bridge, guidance); it defines `WORLD` and renders `<LessonWorld world={WORLD} lesson={…}>` — the ONE place of the world that names the lesson |
| `cases.js` (+ test) | PURE: the orders of « La coopérative du verger », their steps, `judge` and its explanations |
| `Depot.js`, `Worlds.js` | the 3D worlds of the cases: the depot, the friends' table, the tiler's site; `runSim` shows what was decided |
| `ruleForge.js` (+ test), `forgeParts.jsx` (+ `forgeParts.render.test.jsx`), `dealParts.jsx` | the rule forge IN THIS WORLD: a bridge as a case, the evidence of a crossing, the law of the world as a forge (`remainderForge`), and how a case is drawn — a bridge, or a SHARING (`c.deal`) drawn with the pieces of the experiment `deal` (`dealParts.jsx`, shared with `InquiryDeal.jsx`) (§2sexies) |
| `strings.js` | every sentence of the world (French), the sentence of a practice wave (`waveSay`) and the guidance after a mistake (`explain`) |
| `inquiry.js` (+ `inquiry.test.js`, `inquiry2.test.js`, `inquiryDivision.test.js`, `inquiryGcd.test.js`), `Inquiry.jsx`, `InquiryMoves.jsx`, `InquiryCombine.jsx`, `InquiryProof.jsx`, `InquiryDivision.jsx`, `InquiryGcd.jsx`, `inquiry.css` | « Explore »: the pure logic and the screens of the experiments (§2sexies, twenty-four kinds — nine in their own files, below) |
| `cycle.js` (+ test), `InquiryCycle.jsx`, `inquiryCycle.css` (+ `inquiryCycle.render.test.jsx`) | the `cycle` kind in its own files: a reducer and a pure view (2026-11-19) |
| `summit.js` (+ test), `InquirySummit.jsx`, `inquirySummit.css` (+ `inquirySummit.render.test.jsx`) | the `summit` kind: the longest plank of two gaps and the reason to stop (2026-11-19) |
| `deal.js` (+ test), `InquiryDeal.jsx`, `inquiryDeal.css` (+ `inquiryDeal.render.test.jsx`) | the `deal` kind: two collections dealt into identical lots; its items and lots drawn in SVG (2026-11-19) |
| `lists.js` (+ test), `InquiryLists.jsx`, `inquiryLists.css` (+ `inquiryLists.render.test.jsx`) | the `lists` kind: the planks of two gaps listed by pairs, the lists crossed, the longest shared plank (2026-11-19) |
| `sort.js` (+ test), `InquirySort.jsx`, `inquirySort.css` (+ `inquirySort.render.test.jsx`) | the `sort` kind: a hand of pair or fraction cards sorted into two baskets, one instrument he owns per card, the world's witness for a card in the other basket (2026-11-19) |
| `measure.js` (+ test), `InquiryMeasure.jsx`, `inquiryMeasure.css` (+ `inquiryMeasure.render.test.jsx`) | the `measure` kind: two strips are one fraction, counted again in a plank that fills both; the chain of equal fractions; `FracTpl` (a typed fraction: two boxes over a bar) and `fracTex` / `chainTex`, shared with `part` (2026-11-19) |
| `part.js` (+ test), `InquiryPart.jsx`, `inquiryPart.css` (+ `inquiryPart.render.test.jsx`) | the `part` kind: a part of a whole painted in strokes, written, then re-cut in a plank that fills the part and the whole (2026-11-19) |
| `sheet.js` (+ test), `InquirySheet.jsx`, `inquirySheet.css` (+ `inquirySheet.render.test.jsx`) | the `sheet` kind: a spreadsheet of the remainders of a large number by the primes, a line read as dividing, « prime » said and refused or accepted (2026-11-23) |
| `plaque.js` (+ test) | the plaque variant of the final mission: a calculation's result, and what a typed fraction IS against it (`writingOf`); the fraction box line (2026-11-26) |
| `forgeCrews.jsx` (+ `forgeCrews.render.test.jsx`) | a forge's case about crews: a walkway pillar, a story claim, teams on their days (drawn by `crewLanes.jsx`) |
| `inquiryMeasureOptions.render.test.jsx` | the `measure` options `typed: false` and `long: true`, off by default |
| `crews.js` (+ test), `InquiryCrews.jsx`, `inquiryCrews.css` (+ `inquiryCrews.render.test.jsx`) | the `crews` kind: modes `story` (a story translated into crews, a pillar on its own ruler, read back) and `days` (teams that work and rest, run day by day); `daysFact` and `windowOf` for the final mission (2026-11-26) |
| `crewLanes.jsx`, `crewLanes.css` | the one drawing of crews: `PlankLanes` (lanes from one start, planks, the shortfall, the pillar) and `DayRows` (a row per team on a day axis) |
| `walkway.js` (+ test), `Chantier.jsx`, `chantier.css` (+ `chantier.render.test.jsx`) | the segment `walkway`: the logic, the scale rule, the panel's state machine; the panel (`PillarPanel`, also mounted by `crews` mode `story`) |
| `walkwayGame.js` (+ test) | the world's side of the walkway (post, crews, 3D lanes, purse, log) and of the final mission (`story.mission`, posters), installed on `DivisorIslesGame` |
| `Mission.jsx`, `mission.css` (+ `mission.render.test.jsx`) | the final mission's card: the lead, the boxes, the posters, the 31-day window |
| `factorLadder.js` (+ test), `InquiryFactor.jsx`, `inquiryFactor.css` (+ `inquiryFactor.render.test.jsx`) | the `ladder` mode `factor` (mounted by `InquiryGcd.jsx › Ladder`): one gap, a rack of planks, a notebook of the divisions that held, the planks laid in a row; `factorRungs` for a forge's `c.factor` (2026-11-23) |
| `inquiryParts.jsx` | what every experiment screen shares: `FAST`, `expose`, `X0` / `SPAN`, `useLater`, `YesNo` |
| `inquiryScreens`, `inquiryDivision`, `inquiryGcd`, `inquiryStages` `.render.test.jsx` | the screens rendered without a DOM: their first screen, and (`inquiryStages`) eight kinds played past it |
| `../engine/builders.js`, `robot.js`, `audio.js`, `input.js` | reusable: low-poly builders, the robot, synthesised sound, keyboard + touch input |
| `../../lessonlab/` | « Mon labo », the lab of every lesson — its own contract: `LESSON_LAB.md` |

**A world is a class that extends the runtime.** `kit/WorldRuntime.js` reaches a world ONLY through these hooks; a
new world implements them and nothing else of the runtime:

| Hook | What the world answers |
|---|---|
| `initWorld(save)`, `worldState(save)`, `worldSave()` | its own fields, its keys of the state React reads, its part of the save |
| `worldCentre()`, `buildWorld(rand)`, `spawnPoint()`, `restore()` | where the sea of clouds is centred, the scene, where the robot starts, the world as the save left it |
| `walkable(x, z)`, `onGround()`, `respawnPoint()`, `onFall()` | is there ground here, what standing there triggers (an arrival), where a fall brings back and what it says |
| `onStart()` | the story begins or resumes |
| `stepPhase(phase, dt)`, `lanesLive(phase)`, `stepWorld(dt, phase)`, `robotPose(phase)` | a phase of its own (a run on a rail), its animations, how the robot holds itself |
| `heading()`, `cameraShot(phase)`, `followsHero(phase)`, `fov()`, `skyTarget()` | the camera when it does not follow the robot, and the sky |
| `freeLook()`, `steers()`, `turnKeys()` | a view that follows him in every direction; when his keys walk him; how they read — `null` (default) the world's clock, or `{ step, rate, delay }` his own facing (`kit/steer.js`, §2ter-3) |
| `sunDir()`, `shadowBox()`, `fogRange()` | the LIGHT (2026-11-24): the unit vector towards the sun (default: the fixed sun of every world before, at +22, 38, +16 from the robot); `{ half, near, far, distance, at? }` the box of the sun's shadow map, how far the sun stands from its target and that target (default ±26 around the robot); `[near, far]` of the fog (default `[70, 300]`) — the camera sees twice as far, never under 1200. Read every frame (`applyLight`); a changed box re-fits the shadow camera. A slow machine drops the shadow MAP only (`adaptQuality`): a shadow that carries mathematics is drawn by the world as a mesh of its own. No French world overrides them yet (`kit/worldLight.test.js`) |
| `busy()`, `pausesWorld(page)` | may the hub open now; does this full-screen page hide the world |

The runtime gives a world: `this.scene`, `this.hero`, `this.robot`, `this.input`, `this.audio`, `this.particles`,
`tween` / `wait`, `addInteract`, `addGem`, `set` / `say` / `toast`, `this.cine` (a cinematic shot), `this.shake`,
`this.flags`, `save()`, and the lesson's data as `this.lesson`.

**What a world gives the shell** (`kit/LessonWorld.jsx` lists every field): `id`, `Game`, `stages`, `maxStars`, `text`
(its title, its story, its end), `Hud` (the middle of the screen while playing), `Under` / `Over` (its layers below
and above the kit's overlays), `overlay(o, s, game)` and `guide(o, s, game)` (its own overlays by `o.type`), and five
small answers about the state: `playing`, `busy`, `quiet`, `paperOn`, `held`.

**State of the extraction (2026-11-17).** Done: the pure logic (the six frames), the world runtime, the shell and
eleven screens. What is NOT extracted, and why:
- **the gate dash and the real-world cases** are generic ideas still written INSIDE the pilot's world — `Game.js` (they
  use its rail and its three case scenes) and, on screen, `DashHud`, `DepotHud`, `Guide`, `CaseGuide` in
  `DivisorIsles.jsx`: another world would have to write them again;
- **`cases.js` and `strings.js`** still mix kit and lesson; the lesson's content still reads `logic.js`, `strings.js`
  and `ruleForge.js` of the world (the forge itself is in the kit since 2026-11-17: §2sexies);
- **the CSS** is split by SCREEN (`kit/styles/`, 2026-11-17), not yet by OWNER: `styles/cases.css` and parts of
  `styles/world.css` (the dash, the question stone, the store of the last bridge) are the pilot's world, and every
  class is still named `di-…`. Moving them to the world would change the cascade (the later sheets override them):
  it is done when a second world exists to prove what is shared;
- **the story is the lesson's since 2026-11-17** (`lesson.story`, the pilot's `world/story.js`): its islands and gaps
  (an island may `keepMould` and hold a `feature`: `guardians`, `anvil`, `stone`; a segment may be the `boss`, have a
  `workshop` or a `storm`, and names the plank it `holdsWith`), the guardians' fact, the waves of the dash, its own
  words (`text`, laid over the world's) and what happens on the way — `onArrive`, `afterKey`, `pendingForge`, `onHold`,
  `objective`, `onStatues`, `onStone`, `onQuiz`, `onBossPaid`: functions that receive the game and use its commands.
  A story's `game.onModule(n)` marks only the modules it teaches on the way; the END of the story marks every module of
  the config (the kit, `kit/storyEnd.js` — LESSON_V2.md §1ter): a story never marks the rest itself.
  `Game.js` names no island by its number and no key any more, nor a segment by its id: the crossing a forge tests a
  rule on, from a save made before any log (`Game.js › crossing`), is the story's standing bridges with the plank he
  laid (or its `holdsWith`) — until 2026-11-23 it read the pilot's ids `s15`, `s16`, `s42` (`divisorIsles/crossing.test.js`).
  The statues' sentences are named by the ids of the claim `phrase` (`kit/claims.js`): `diviseur` « est un diviseur
  de », `divise`, `divisible` « est divisible par », `multiple` « est un multiple de » — `STATUES.sentences[].id` and
  the keys of `T.statues.hint` (the Arabic ids `qasim`, `yaqsim`, `yaqbal`, `mudaaf` until 2026-11-23; `logic.test.js`).
  Every count the world prints goes through `kit/authoring/numbers.js › counted`, which writes a whole number with the
  French thousands separator (the core's `formatFr`, U+202F: « 1 400 cases », « 2 431 »; « 756 cases » as before).
  STILL the pilot's inside the world: its story DATA
  (`logic.js › ISLANDS, SEGMENTS, DASH_WAVES, STATUES`) and its story WORDS (`strings.js`: the robot's sentences, the
  stone's question, the store, the tablets) — a second lesson gives its own and overrides them;
A lesson declares its content in ONE `lesson.pack.js` (`LESSON_V2.md` §1, 2026-11-17); what its world is played with is
`world/index.js`, named there (`world.content`). The world receives it as the `lesson` prop.

**The shape of an exam answer is DATA.** The kit draws what the lesson describes, and never knows its mathematics:
- a sitting question is a STEP of a bank sheet (`kit/bankSitting.js › fromBank`): its `answerType`, its bank question in
  `bank`, its points, its key; its answer is what the practice widget writes (`{ choiceId }`, `{ value }`);
- a trainer question is a `tap` (`options`), a true / false (`statement`, `truth`, `reasons?`), or a `form` — lines of
  tokens: a string, `{ strong }`, `{ text }` (a legacy `rtl` flag is ignored), `{ num, label }`, `{ choice, options }`, `{ frac: { n, d } }` —
  `kit/trainer.js`, drawn by `kit/Trainer.jsx › FormLines`.
  **A decimal box and a choice as buttons** (2026-11-24, carried from the Algerian platform with commit `784f483a`):
  `{ num, label, decimal: true, w? }` takes digits and ONE comma (« 77,5 »; a point typed becomes a comma; w characters,
  default 5; hooks `data-di-tr=<num>` + `data-di-tr-decimal`) — every box without `decimal` is unchanged (digits only,
  `Num` w = 3). `{ choice, options, buttons: true }` draws the choice with `kit/ChoiceToken.jsx` (buttons all visible,
  keyboard and click, left to right; hooks `data-kit-choice=<choice>`, `data-kit-option=<id or value>`) and sets the
  option's `value` as the list does; without `buttons` the choice stays the `<select data-di-tr>` it always was (the
  walks drive it with `selectOption`). Both may stand inside a `{ frac }`.
  **The fraction template** (2026-11-20, lesson 8 `ikhtizal-kasr` first): ONE token `{ frac: { n, d } }`, `n` and `d`
  each a box `{ num, label }` (typed) or a printed number / string (a fraction GIVEN by the statement — never `'66/78'`
  as text). It is drawn stacked: `span.di-frac` (`dir="ltr"`, `data-di-frac`, `di-frac--typed` when it holds boxes)
  around the numerator, `span.di-frac__bar` (a real bar), the denominator — so it reads the same inside a sentence
  and on a formula line. Its boxes keep every box's hooks
  (`data-di-tr=<num>`, `aria-label`), the numerator comes first in the keyboard order, a box holds three digits
  (`Num` w = 3), sheet boxes 2.15rem high at 1.2rem (≥ 12 px at 1366×768). A fraction is typed whole or printed whole,
  and a typed one is ONE answer in its shape: the B17 rule « ≤ 3 answers a line » (`describeTrainer`,
  `authoring/test/suites.js › answersOnLine`) counts it once. The CSS lives in ONE place, `kit/styles/trainer.css`
  (`.di-frac`, `.di-frac__bar`, colours from `currentColor`); any other screen of the kit that writes a fraction by hand
  (the forge's last step) uses these classes and only sizes its boxes. Tests: `kit/trainerFrac.render.test.jsx`.
The lesson keeps how an answer is judged (`check`, `mark`), its model copy and its claims.

**Rules of the kit.** A frame is a `create…(lesson data)` function, or a pure helper; a screen reads the lesson with
`useLesson()`; neither ever imports a lesson, a world or a string table of one (`kit.test.js` reads every file of the
kit for it). What is mathematics — when a gate is right, how an answer is marked, what a claim
proves — stays with the lesson. New generated content takes `rand` and is tested with `rng(seed)`.

Everything is drawn in code (no model, no image, no sound file); the text in the scene is canvas text (French). No
person is drawn.

## 4. State, progress and « savoir-faire »

- The game saves in the browser (`scopedStorage`, key `smarter_world_<lessonId>`, never waiting for the network): stage, stars, gems, keys, flags, the
  practice (`practice`, `keysEver`), the knowledge page (`know: { read, sealed, trained, found }`), the exam ladder
  (`exam: { best, fails, weak, sittings }`), per key the first tries done as in an exam (`tally: { ok, n }`), the bridges fired
  (`log`, the evidence of the rule forge) and the rules the student forged (`rules`, §2sexies).
- **The journey follows the student from one device to the next** (2026-11-17, `kit/saveSync.js`; `LESSON_V2.md` §1ter): a
  copy of the save is kept on the server in his private answers store; the newest whole save wins. The world opens on
  a loading screen (`LessonGameWorld.jsx`) that brings the server's copy when it is newer, then mounts.
- It marks lesson modules complete through `useProgress.markModuleCompleted` when the story reaches what a module taught
  (`onModule`; which module after which tablet is the lesson's `story.js`), and every module when the story ends
  (`kit/storyEnd.js`, `LESSON_V2.md` §1ter).

### Which game answers count toward « savoir-faire » (owner decision, 2026-11-15)

Until that day the game wrote no learning evidence; it now does, on strict terms (`evidence.js`, `evidenceSend.js`):

- **What counts**: an answer that looks like an exam answer — WRITTEN format, FIRST try, in paper mode, with no help opened before
  it (no rule reminder, no model sheet). That is: the exam-format questions of « Entraîne-toi » (`division`, `show`, `complete`, `two`) and
  the division steps of the real cases (`STEP_KEY`) — those kinds are the pilot's; each lesson names its own. The first
  try is sent right OR wrong.
- **What never counts**: the gate dash, the story, a game-format question, a second try, an invoice or a sum, and « Vrai ou faux ? Justifie. »
  (its verdict cannot be re-computed from numbers).
- **The server is the judge**: the browser sends a CLAIM — the numbers of the question and what the student wrote — to
  `POST /lessons/{code}/game-evidence` (`GameEvidenceController`); `ClaimVerifier` re-computes the verdict and ignores any flag
  from the browser. The JS `verifyClaim()` (`kit/claims.js`) and the PHP verifier share ONE fixture (`apps/api/tests/Fixtures/game-claims.json`);
  a claim kind belongs to no lesson, and adding one is the same three edits on both sides (`LESSON_V2.md` §1bis).
- **The learning point**: each question carries its key; the keys map onto the lesson's learning points (`learningPointOf`).
- **The weight**: a practice evidence judged by the server, difficulty 2 (trainer) or 3 (case). The same division asked twice is
  the same item (`ClaimVerifier::itemId`). A game alone never declares a point mastered: `config/mastery.php › require_assessment` asks for
  a success in assessment conditions OR on an item of difficulty ≥ 4 (`assessment_equivalent_difficulty`,
  `Domain/Progress/Engine/EngineV2.php`); game evidence is difficulty 2 or 3.
- **Offline**: what could not be sent is kept per student and retried when the game opens or the connection returns (idempotent
  by `attemptId`); a refused payload is dropped.

## 5. Check

Unit tests: `npx vitest run src/lessons/common/gameworld` in `apps/web` (the kit on a toy lesson, `kit.test.js`; every
world's pure logic and its render tests; every generated wave has exactly one right gate; every wrong gate has its
guidance). Walks: none — the Algerian game walks (`gameworld-divisor-isles.mjs`, `gameworld-field.mjs`,
`gameworld-practice.mjs`, `gameworld-sync.mjs`, the sitting and hub walks) were deleted with their lessons; the walk
library stays (`e2e/lib/walk.mjs`, `e2e/lib/lessonWalk/`, `sittingWalk.mjs`, `launchKitTwoTools.mjs`). Since
2026-11-24 (commit `784f483a`): the kit's rail is played for EVERY world by `e2e/lib/lessonWalk/gateRun.mjs`
(`playRail` — each gate judged by the descriptor's arithmetic from what the rail shows, one taken wrong on purpose, an
obstacle `window.__gateRun.hazard` in the gate's lane left before it is met and the lane taken back after it — and
`railPractice`, the hub's practice level; moved out of `worlds/rootCourts.mjs`; its `README.md` lists what else the
library learned there), and `walk.mjs › tinyText` / `fontFloor` measure an SVG text ON SCREEN — its font size × its
drawing's scale (its box in user units against its box in pixels: the viewBox stretched, every transform), not the
CSS zooms alone (a figure drawn wider than its viewBox read 6.9 px for a label of 12; a thumbnail passed at 3 px). The
walk players of « Les pyramides » (`worlds/nilePyramids.mjs`, its experiments) are **Planned**. A lesson's walk
plays its whole world as a simulated student at 1366×768, checks that a reload offers the save, that a module address
lands on the world, and that a TEACHER never gets the world.

**Choosing the sheet of a sitting (DEV only, 2026-11-19).** A sitting draws its sheet at random; a walk that must see a given
sheet sets, before opening the sitting, `localStorage.setItem('di.dev.sheet', '<bank exercise id>')` — `bankSitting.js › makeSubject` then puts that sheet first when it belongs to the level
being opened (otherwise the key is ignored). To loop over a whole level, read its ids from `window.__world.lesson.sittings
.sheetIds(n)` (or the bank folder on disk) and set the key before each sitting. It works only under `import.meta.env.DEV`;
a production build never reads it. Remove the key after the walk (`localStorage.removeItem('di.dev.sheet')`). The sitting
walks do exactly this for every sheet of the bank (`e2e/lib/sittingWalk.mjs › everySheet`, about 3 s a sheet, ~2.5–3 min
for the 50 sheets of a lesson at one size, plus `levelFive` and `copies` — §2quater); `E2E_PARTS=sheets` runs that part
alone and says it is not a full run.

Two behaviours a change must keep: a slow machine drops the retina resolution, then the shadows (`adaptQuality`); a tree standing
between the camera and the robot ducks down, and a sign too close to the lens hides (`occluders`, `signs`).

## 6. Known limits

- Verified in Algeria in headless Chromium (software rendering, then GPU). **Not yet played by a real student, nor on a
  real tablet**: speed, the touch stick and the sound were not judged by a human ear or hand.
- Strings live, in French, in each world's `strings.js` and in `kit/text.js`, not in the i18n namespaces.
- Two devices played at the same time do not merge: the newest whole save wins (the device's clock).

## On a phone (PAUSED — every pack says `phone: false`; nothing is built or walked for phones until the owner resumes it)

**What opens.** Lessons are closed on phones (`RequireLargeScreen`). For a lesson listed in
`components/auth/phoneLessons.js › PHONE_LESSONS` a phone opens exactly (owner: « allow only the pages that are designed
for mobile; for the others display the message »):

- the lesson's HOME — the student's game world, the teacher's card;
- for the teacher, **« La fiche du professeur » and « Dossier de la leçon »** (to read and to note, anywhere) and « Essayer la leçon comme un élève ».

Everything else keeps the message « Les leçons s’affichent sur un écran d’ordinateur »: « Séance en classe », the bank, the tracking, the knowledge card. **On the teacher's card and in the common
header those tools are shown closed — a dashed line and the badge « Sur ordinateur » — never a link that leads to the
message** (`Door › closed`, `PHONE_TOOL_IDS`). A lesson enters the list when these pages have been looked at on a phone.

**The teacher's pages on a phone.**

- **The card** (upright): the lesson's name, the tools on one line that slides, the open doors first.
- **The memo** (`memo.css`, print untouched): one column, no zoom, its parts on ONE line that slides — the part in use is
  brought into sight — and every grid a list. Upright the step bar « Précédent / Suivant » stays at the thumb; sideways it is
  not pinned and the header is one line without the closed tools.
- **The lesson file is opened SIDEWAYS** (owner): a whiteboard needs the width. Upright, a touch phone shows « Tourne ton téléphone »
  under the header; sideways the whiteboard is the whole screen — over the teacher space's bars (`data-workspace-bar`),
  without the common header; its own arrow goes back to the lesson. A laptop always opens the file, however narrow its
  window: the turn screen asks for a touch screen.
- **« Tourne ton téléphone » is ONE component**, `components/common/TurnPhone.jsx` (`cover`: the whole screen for the game, the
  place of the page for the lesson file). Never write a second one.
- **Checking a phone with Playwright**: never judge a sideways phone on a full-page screenshot — the capture makes the
  page taller than 500 px and switches the phone rules off. Capture the visible screen.

**The rules of a phone held sideways** (`gameworld/engine/phoneScreen.js`; `SHORT_SCREEN` = at most 500 px high):

1. **One scale.** Every size of the game is in `rem`; the root font size becomes `COMPACT_ROOT_PX` (13) while the game
   is mounted. 11 was tried first and was too small on the owner's phone: « font size must be always readable ».
2. **Never two scales.** A page that zooms itself to the window (launch kit, « Mon labo ») does NOT zoom on a short screen
   (`isShortScreen()`): the two scales together gave 6 px text.
3. **Readable beats unscrolled.** `Fit` never scales below `PHONE_FLOOR` (0.9); the box scrolls inside itself
   (`data-di-fit-scroll`), like the forge's list and panel (which no longer zooms itself on a phone), the launch kit's stage and the lab's panels. The page itself and
   the sideways direction never scroll. This is the ONE exception to « nothing scrolls »; tablets and laptops are unchanged.
4. **The middle of the screen is the world.** The equation and the verdict go to the corner under the island's name, the
   robot's sentence to the bottom between the stick and the buttons: in the middle they covered the bridge the student
   had just built. The teacher's preview notice is a small pill under the corner buttons.
5. **The instrument gets the room** in « Mon labo »: its quests are one line that slides.
6. The page's background is the game's night colour: a phone shows it beside its camera cut-out.

**Upright**: « Tourne ton téléphone » (`TurnPhone`) covers the game until the phone is turned. The teacher's card is responsive
upright: the lesson's name, then the tools on one line that slides.

**What each screen does on a phone held sideways** (2026-11-17; `kit/styles/phone.css`, the phone blocks of
`launchKit.css` and `lessonLab.css`):

- **the practice hub**: two columns — the map, compact, beside the levels;
- **a card over the world** (a case's step, a result, a tablet): it uses the width; when it is still too tall at the
  smallest readable scale, the box INSIDE the card slides (`Fit › data-di-fit-scroll`) — the card never cuts a line;
- **« Fiche de connaissances »**: the trail of the journey is ONE line that slides sideways (`data-di-slides`, the only box that
  does), the card being read is brought into sight;
  on the full map, the steps of « Entraîne-toi » stand aside;
- **« Ma progression »**: the road is a thin strip, the gauge is small, one line per row;
- **« Brevet blanc »**: the statement is 14 px at least (17 on a laptop); the sheet slides inside its box;
- **« L’échauffement »**: the bag is compact (no sub-lines), a capsule's body slides inside itself; « Toute la leçon » of an
  earlier lesson is a link ONLY when that lesson opens on a phone — otherwise the line « Toute la leçon : sur ordinateur »
  (`data-lk-lesson-computer`), never a link to the closed message;
- **« Mon labo »**: 12 px is the floor of a label, the quests are one line that slides, the instrument's drawing
  (`.ll-draw`) slides inside itself; the lab of a lesson that does not open on a phone is closed with it.

**Walks.** A walk takes `E2E_TOUCH=1 E2E_SIZE=800x370` for a phone held sideways; it knows it is on a phone (`PHONE` =
touch and at most 500 px high) and then checks the phone rules: the floors above, the boxes that may slide inside, and the
closed message where a phone closes the page. `E2E_SOFT=1` prints a failed check and goes on. No phone walk runs here.

## The island — the flat world `riddle-isle`, « L'île aux énigmes » (2026-12-02)

The world of 3e unit 4 « Résoudre des équations », chosen by the OWNER on 2026-12-02 after he refused the vault below
as a game design (« you used simply the same game design … every chapter has his own game design, but the beauty of
games are the same »). He chose a MIX of three propositions (`docs/reports/mockups/resoudre-des-equations-form.html`),
played first as a page (`docs/reports/mockups/resoudre-des-equations-jeu.html`): « the ground and sea …, the detective
that extracts the equation from the data …, the balance for solving the equation ». Lesson
`mettre-un-probleme-en-equation` was the first on it; on the owner's word the same day (« use the same image of the game not
another one, and for all the other lessons of the chapter ») `calculer-avec-des-fractions`, `equation-produit-nul` and
`equation-x-carre-egal-a` moved onto it too (since 2026-12-05 all three open a story road of `tunable-world` instead — « Lesson I », « Lesson J », « Lesson K » below —; the island is their kept world): their warm-up is played on the island, their story panel and their run of
Zéro are gone (Coco's volleys take the run's questions, `yard.volley`), and their key steps are ARCHES whose rounds are
the vault's locks laid over the island (`RiddleIsle.jsx` loads `vault/vault.css` for them). Their own island machines
(he asked for a different play in each lesson) are still to design with him. The walk plays any of them:
`e2e/riddle-isle.mjs <outDir> --lesson=<id>`, with `e2e/lessons/<id>.isle.mjs`.

- **Its own engine**, `gameworld/riddleIsle/engine.js` (`mountIsle`, imperative SVG and DOM, all state in a closure), on
  the slab yard's SHELL: `riddleIsle/RiddleIsle.jsx` renders `slabYard/SlabYard.jsx` with `mount={mountIsle}` — the save,
  the modules, the evidence, a game level of the training space asked by its address are the shell's. The save is the
  yard's (`toSave` / `fromSave`: stars per step id, keys, `finished`).
- **No road of steps, no bet, no forge, no story panel.** Zéro walks an island with ← → ↑ (gems hang in the air). The
  lesson is still `yard.steps`, and a step is ONE of two things (`riddleIsle/index.js`):
  - a **station** (`step.station`): an arm of sea and a villager's statement pinned on screen. He clicks the unknown in
    the statement; drags each useful datum onto a pan of the BRIDGE, as crates (it multiplies $x$) or weights (one datum
    of every statement is useless); the hanging sign writes the equation; he empties the pans — one object dropped in
    the sea tilts the bridge until the same object leaves the other pan; shares into equal parts; checks by replacing $x$
    in the statement; the bridge is then solid. `rules.js › stationOf` reads a statement as an equation and REFUSES one
    the balance cannot play (no whole positive solution, more than 12 weights or 6 crates a pan, not exactly one
    unknown). The problem IS the level.
  - **the warm-up is a ROAD** (`step.quiz: { intro, items, skills }`; owner, 2026-12-02: « the user must always click the
    right arrow, always walking and choosing the right answer; the door of the next step does not appear until all the
    questions are answered, after a long distance of walking »). One stretch of road per question (`rules.js › QSEG`):
    its three boards hang ahead with the answers (dealt anew), he walks under one and JUMPS to hit it; a barrier closes
    the stretch until the right board is hit. He NEVER walks back and NOTHING IS MOVED: if he reaches the barrier
    without the right answer, the question counts as missed and the barrier opens on the next question. The warm-up
    has no door of its own; the next step comes only after the last barrier. A board is as wide as its answer (a
    formula never leaves its box), and the boards of the question before FADE away while the new ones drop in — never
    a sudden change.
    **At the model's level since 2026-12-04** (the tunable world's warm-up rules, kept in the island's own game):
    THE RIGHT ANSWER IS NEVER SHOWN — a wrong board says what is wrong with HIS choice (`item.no[choice]`, one
    sentence per answer, `null` for the right one; else « Rappel : » and the skill's `recall`), a question walked past
    lights no board and names no answer; after a miss, ONE OTHER QUESTION ON THE SAME IDEA (`skills[id].more`, never
    the question just asked) is dealt at the SAME place before the barrier opens — right at the first try, the miss is
    « rattrapée »; the card at the end is THE REPORT: the score, the misses saved, and per idea still to revise its
    name, its reminder, its example and a button to the lesson it comes from (`skills[id].lesson: { title, path }`,
    `data-il-revise`).
  - **THE LESSON WINDOW** (`step.lesson: { blocks: [[label, text], …], example }`, 2026-12-04; owner, 2026-12-03:
    experience, then the word, then the window): after a key's card, « Voir la leçon ▸ » opens a big window « Ce que
    tu viens de vivre : <the step> » — one block per `Propriété` / `Méthode` / `Vocabulaire` / `Attention` / `À
    retenir` (three at most), then « Exemple » in the step's own numbers; `*stressed*` words and `$…$` are drawn.
    Every key of the four equation lessons has one (`unit.test.js`). The great zoom shows the same window
    (`riddleIsle.css › .il-lesson`).
  - **French spacing is set at display** (`rules.js › spaced`, 2026-12-04): whatever the island or the great zoom
    writes gets a no-break space before « : » and inside « », a narrow one before « ; ? ! »; formulas and tags are
    left alone.
  - an **arch** (`step.rounds`, `place?: 'lighthouse' | 'chest'`): the slab yard's own rounds (`written`, `brevet`,
    `fiche`, a vault lock…) mounted by `mountRound` as a SHEET laid over the island (the yard's board is clear, its
    panel centred), Zéro's words on the island's bar.
- **NOTHING MOVES BUT ZÉRO** (owner, 2026-12-02: « the questions along the way must always have a fixed position and
  the robot is the one who moves … the birds must be fixed … the door must be at the end of the journey »). Every board,
  barrier, answer, perch and door has its place in `rules.js › layout`, computed once; the engine never moves one. A
  question appears (it fades or drops in) where it stands; the camera follows Zéro. A new thing met on the road must
  follow this: give it a place in `layout`, never a speed.
- **Between two steps, Coco the parrot's ROAD** (owner, 2026-12-02: « between the steps … add some creativity to keep
  the level of fun, practice math … something incredible »): after his perch (`layout`, `after` of every step but the
  last), on a fresh path, Coco has laid three quick questions of the lesson (`yard.volley.gen`, the runs' own waves) on
  the road, one stretch each (`layout`, `volley`): the three answers of a question STAND 300 apart — a coconut on the
  sand or a seagull hovering, in a new order and a random kind each time. Zéro walks on and touches the right one (he
  walks into a coconut, he jumps into a seagull), avoiding the others (he jumps over a coconut, he walks under a
  seagull). Past the last answer the question is closed. A gem per answer caught, two more for three out of three. The
  next step stands after Coco's last answer. Game format: never evidence, never a star.
- **The island is the picture from the start to the end, on the whole window** (owner, 2026-12-02: « the image of the
  game must cover all the screen … must be used from the start to the end »): the stage is as tall as the window and as
  WIDE as it (never under 1366; `engine.js › fit`), so a wide screen shows more of the island, never a band beside it;
  no step replaces the island by another scenery or a blank screen.
- **What counts as evidence**: only the written answers of an arch (paper format) — never a gesture of a station.
  `mountRound` takes `onEvidence`, `evidenceKey`, `tried`, `replay`, `preview` for that, and `onDone` gives `stars`.
- **Known limits**: the balance shows no subtraction, no bracket and no negative solution (they are written in « Le carnet
  du détective »); no music on the island.
- **Checks**: `riddleIsle/rules.test.js`; the walk `apps/web/e2e/riddle-isle.mjs <outDir>` (real keyboard and mouse on
  station 1 with five deliberate mistakes, one hand-typed written answer per savoir-faire and its evidence, the rest by
  « Démo ▸ »). A new lesson on the island: blueprint `flat.world: 'riddle-isle'`, then `npm run lesson:build`.

## The great zoom — the flat world `grand-zoom`, « Le Grand Zoom » (2026-12-02)

The world of 3e unit « Puissances et racine carrée », built after the owner played its page
(`docs/reports/mockups/puissances-et-racines-jeu.html`) and said « now build the lessons of the chapter » — with his two
notes: Zéro must be ON TOP, the first to touch an answer (a jetpack, not a balloon), and the square-root machine had to be
better. Lessons on it: `puissances-d-exposant-negatif` and `notation-scientifique-en-probleme` (built, walked, NOT yet
played by him); `racine-carree-en-probleme` is NOT built (the unit's « Vers le brevet » was deleted on 2026-12-10). SINCE 2026-12-05 the chapter's three
world lessons play in « Le monde réglable » (« Le labo de sciences », below); this climb stays at `?monde=zoom`.

- **Its own engine**, `gameworld/grandZoom/engine.js` (`mountZoom`), on the slab yard's SHELL like the island
  (`grandZoom/GrandZoom.jsx`). The chrome (sign, HUD, bubble, pad, cards, the round overlay) is the island's own look:
  the root carries both classes (`il-root gz-root`) and `riddleIsle.css` styles it; what is this world's is
  `grandZoom.css` (`gz-…`).
- **The road is the ALTITUDE.** A tall column; the ruler on the left is graduated in powers of ten (600 px = × 10, from
  10⁻⁴ m). Zéro climbs with ↑ and steers with ← →; his head leads (`rules.js › HEAD`). NOTHING MOVES BUT ZÉRO: every
  place comes from `rules.js › layout`, computed once.
- **A step of `yard.steps` is one of three things** (`grandZoom/index.js`):
  - the warm-up ROAD (`step.quiz`, the island's own data): per question three portals side by side at a fixed altitude;
    he flies under one. A wrong or missed portal is counted; he never goes back; no door of its own. Since
    2026-12-04, at the model's level: the right portal is NEVER shown — the world says what is wrong with HIS portal
    (`item.no[choice]`) — and ONE other question on the same idea hangs HIGHER on his way (`layout › quiz.second`,
    half a stretch above the question’s portals, half a stretch below the next ones — the stretch grew from 760 to 1120 for it); the card is the island's report (misses saved, ideas to
    revise with their lesson). A lantern flown past names no answer either. After a key's card, the island's LESSON
    WINDOW (`step.lesson`);
  - a MACHINE (`step.machine: { kind, … }`, `machines.js`), laid in the world between the sign and his bubble:
    `winch` (wheels « × a » / « ÷ a », a pair is 1, a flag on the floor where the cabin will stop — the cabin runs the
    wheels that remain), `counter` (the rules on exponents, when there are too many factors to draw), `beam` (a beam of
    a × 10ⁿ on a track of powers of ten), `sci` (a product or a quotient in scientific notation: the number in front,
    the exponent, then ONE digit in front), `cable` (the two squares to add — the length sticks are refused — then a
    ruler that ZOOMS, numbers above and their squares below; `{ area }` instead of `{ dx, dy }`: the side of a square;
    several situations in a row with `items: [...]`, each with its title `cap`, its sentence `intro` and the length it
    asks for, `ask`: 'exact' | 'unit' | 'tenth' (default) | 'hundredth', worded by `askText` when the situation says it
    its own way — « au centimètre près » — ; the three lengths offered and what is wrong with each are
    `rules.js › cutOf`'s).
    The mathematics is `rules.js`'s (pure, tested): `winchOf`, `ruleOf`, `beamOf`, `sciOf`, `cableOf`, `cutOf` refuse
    data they cannot play. A machine's gestures are never evidence. WHAT HE SETS IS WHAT THE WORLD SHOWS, AND IT STAYS (owner, 2026-12-02: « when i chose a
    wrong answer the elevator must go to that respond and remain there and give the wrong feedback, then when the user
    chose another one it goes there too »): the winch's cabin travels to the floor HE chose and stays on it, the beam
    keeps the length HE sent, the cable the length HE cut — a wrong one is never replaced by the right one, and the
    words never give the answer;
  - an ARCH of rounds (`step.rounds`): the slab yard's own rounds (`written`, `brevet`, `fiche`) over the world.
- **After a machine, the LANTERNS** (`yard.volley.gen`, the runs' waves): three hung at fixed heights, left and right;
  touch the right one, pass beside the others. A gem each; game format, never evidence.
- **Checks**: `grandZoom/rules.test.js`; each lesson's `world/yard.test.js`; the walk
  `apps/web/e2e/grand-zoom.mjs <outDir> --lesson=<id>` (real keys through the warm-up with a wrong portal, real drags
  and a flag on the wrong side of 1 when the first machine is a winch, the first square of
  `racine-carree-en-probleme` caught on the ruler with real clicks and two wrong lengths, the rest by « Démo ▸ »). A new lesson: blueprint
  `flat.world: 'grand-zoom'`, then `npm run lesson:build`.
- **Known limits**: no lab tool of its own yet (« Mon labo »), no music of its own (the worlds' shared audio), the
  cable's two platforms are the same drawing for every situation (a zip line, a slide, a ramp), the sky above 10⁹ m
  has few landmarks. Two defects the first lesson on the cable showed, both fixed: the ruler's own line took the click
  meant for an interval, and a tick's style reached INSIDE its formulas (`.gz-tk span`), which broke every decimal
  into stacked digits — a style of a box that holds a formula names its DIRECT child (`>`).

## The gallery — the flat world `number-gallery`, « La galerie des nombres » (2026-12-02)

The world of 3e unit « La notion de fonction », built from the page the owner judged
(`docs/reports/mockups/la-notion-de-fonction-jeu.html`): a shopping mall of three floors, Zéro on a scooter, and the
number on his chest screen is the number in play. Lessons on it: `notion-de-fonction`, `lire-une-fonction`,
`antecedent-par-le-calcul` (built, walked, NOT yet played by him); the unit's « Vers le brevet » (no world) was deleted
by the founder on 2026-12-10.

- **Its own engine**, `gameworld/numberGallery/engine.js` (`mountGallery`), on the slab yard's SHELL like the island
  and the great zoom (`numberGallery/NumberGallery.jsx`). The chrome is the island's (`il-…`, `riddleIsle.css`); what
  is this world's is `numberGallery.css` (the mall) and `machines.css` (the machines), classes `ng-…`.
- **The road is x; the three floors are the choice.** `→` rolls (held), `↑` `↓` change floor (one floor per press);
  there is no `←`: he never goes back. NOTHING MOVES BUT ZÉRO: every portal, gate, door, barrier and banner has its
  place in `rules.js › layout`, computed once.
- **A step of `yard.steps` is one of three things** (`numberGallery/index.js`):
  - the warm-up ROAD (`step.quiz`): the question hangs on the sign, its three answers stand one per floor (dealt anew)
    and he rolls through one. Each question has TWO stretches: a wrong floor is told with what is wrong with THAT
    answer (`item.no[choice]`) and the same question hangs again on the second stretch; missed twice, it is counted
    and named « À revoir » on the card. The right answer is never shown;
  - a MACHINE (`step.machine: { kind, levels: [{ mode, … }] }`, `machines.js`), laid in the world between the sign and
    his bubble (the mall steps back). Three machines, eleven modes:
    `kiosk` « La borne de commande » — `ticket` (choose the ticket, validate: the kiosk RUNS first whatever he chose,
    and the ticket it prints judges his — a wrong one is stamped « pas sorti », the words say what is wrong with it,
    and the button deals « Nouvelle commande »: another x near the level's, three new tickets, until one is right at
    the first try; owner, 2026-12-02; the two wrong tickets are computed from known mistakes), `write` (`g(□) = □` then `g : x ↦ □`, tokens dragged), `order` (the price is
    known: set x, the kiosk runs HIS x, the history keeps every try), `words` (« l’image », « un antécédent »);
    `battery` « La batterie », a wall that draws a curve — `trace` (hour by hour; at the hours of `ask` HE sets the
    height of the point), `image` (raise the level line to the curve), `antecedents` (a flag at EVERY hour where the
    line meets the curve; the door opens half with one of two), `meaning` (the reading said with its units);
    `reverse` « Le ticket à l’envers » — `pipe` (two undoing modules dragged on the return pipe, then the result fed
    FORWARD as the check), `product` (two factors, a « × » module: every antecedent of 0), `check` (a value read on a
    small curve is fed to the kiosk: exact, or only approximate).
    A function is DATA: `{ name, ops: [['times', 4], ['plus', 3]], labels?, unit? }` (two operations); a curve is
    `{ name, tex, f, xMax, yMax, yStep, snap, … }`. The mathematics is pure and tested: `rules.js` (`layout`,
    `gateOf`, `applyOp`, `opTex`) and `functions.js` (`fnOf`, `ticketOf`, `orderOf`, `curveOf`, `productOf`,
    `checkOf`, and one sentence builder per kind of wrong answer); they THROW on data they cannot play.
    WHAT HE SETS IS WHAT THE WORLD SHOWS, AND IT STAYS: a wrong ticket keeps its stamp, a wrong token stays in its
    gap, a wrong point or flag stays where he put it, the return pipe keeps HIS values — and the words say what is
    wrong with his choice, never the answer (the one exception is `ticket`, a PREDICTION: the machine computes, he
    sees its result, and a new order trains him). The level's one action button (`.ng-cta`) sits by what he just set:
    under the tickets, beside the stepper. THE DECOR IS PALE in every flat world (owner, 2026-12-02: « the background
    image is so colorful which make the numbers and the robot hard to see »): shops, grass, sky are soft tints with
    thin grey lines; dark outlines and saturated colour belong to Zéro, the gates, the machines and the numbers.
    A machine's gestures are never evidence;
  - an ARCH of rounds (`step.rounds`): the slab yard's own rounds (`written`, `brevet`, `fiche`) over the world.
- **A stop can open a MISSION** (2026-12-03, PROTOTYPE, awaiting the owner's play): a machine step that carries
  `machine.mission = { stops, id }` is opened by `engine.js › openMission` instead of its plain machine — the mode stays
  `machine` for walks and « Démo ▸ », the host's phase reads `mission`. It mounts `numberGallery/missionHost.jsx`
  (loaded on demand), which puts « L’atelier des machines » of the lab (`MachineAtelier.jsx`, prop `mission`;
  LESSON_LAB.md §0) on the stage with the run's memory (`G.memory`, never saved), the lab's sound layer, `solve()` for
  « Démo ▸ » and `onDone(miss)` when the key is sealed. OPT-IN from the lesson's content: today only
  `notion-de-fonction/world/yard.js` (its three kiosk steps, `MISSIONS`, checked by `world/mission.test.js`); every
  other machine step plays as before. The atelier is fetched when the gallery mounts; at the stop it is opened by
  `numberGallery/missionGuard.js › openGuarded` (2026-12-03, the owner's « the robot does not move » at k3: mode
  `machine` with the atelier not yet loaded): if it does not load within 10 s, cannot mount, or throws once mounted
  (`missionHost.jsx › MissionBoundary`), the stop plays its OWN machine — never mode `machine` before an empty mall.
  A stop opened on a return to the lesson has no memory of the stops before it and plays whole.
- **After a machine, « Les portiques »** (`yard.gates: [{ start, target, banks: [[op, op, op], [op, op, op]] }]`):
  two rows of three gates, one per floor; each gate he rolls through changes the number on his chest; the exit door
  wants `target`. `gateOf` refuses a puzzle that does not have exactly ONE path. A wrong exit is told with HIS
  number, never the path; the door lets him through with no gem. Game format, never evidence. OPT-IN (2026-12-03, owner:
  « a fun game … after a while of studying »): a step of rounds with `gatesAfter: true` gets gates after it too (the
  n-th gap with gates plays the n-th puzzle of `yard.gates`); `yard.gatesOnReturn: true` starts a returning student
  BEFORE the gates of the gap he is in, so his next stop is reached through its game. Today only `notion-de-fonction`
  (`carnet` → its 4th puzzle, h(3) = 20); every other lesson's road is unchanged.
- **« Le plan de la galerie »** (« ☰ Carte », 2026-12-03, all three gallery lessons): an ADVENTURE MAP, not a list
  (`numberGallery/map.js`, `map.test.js`): the road as one path through a pale mall, left to right, each step a place
  (done: lit with its stars; the next: glowing, pulsing unless `prefers-reduced-motion`; the others pale and shut),
  the gate games as arches where the layout has them, Zéro's scooter where he stands. A place opens when it is done,
  the next one, or in a preview (the list's rule). « Recommencer la leçon » asks once in the card, then `restart()`:
  the world's save written empty through `store()` (stars, gems, best, diamonds, slips; the atelier's memory and the
  gates passed are cleared; `keysEver` stays; evidence and modules already sent are never touched); not offered in
  a teacher's preview. GOING BACK REPLAYS THE ROAD (`rules.js › holds`, `gatesOpen`): after `goTo(k)` every stop from
  k on opens again as he reaches it — machine or mission, rounds, the gates between them — until the first stop he
  never did; stars only improve, a key held is not won again.
- **Checks**: `numberGallery/rules.test.js`, `functions.test.js`, `machines.test.js` (every level played by « Démo »,
  by the keys and by clicks on a small DOM of its own); each lesson's `world/yard.test.js`; the walk
  `apps/web/e2e/number-gallery.mjs <outDir> --lesson=<id>`: the warm-up with real keys and a wrong floor first, the
  first gates, then EVERY machine level by hand through the lesson's descriptor
  `apps/web/e2e/lessons/<id>.gallery.mjs` (real clicks and drags, a wrong answer first, a check that nothing shows the
  right one) — a machine step with no descriptor is played by « Démo ▸ » and the walk SAYS so; then a RETURN to the
  lesson on a new page (a save with every step before the last machine done: → rolls, that stop is played whole). A
  written line that is a sentence (`holes.js › isProseTemplate`) is laid as running text that wraps inside its card,
  its spaces kept; every walk's `w.shot` checks « a written line stays inside its card » and « no word glued to a
  formula » (`e2e/lib/walk.mjs`). A new lesson:
  blueprint `flat.world: 'number-gallery'`, then `npm run lesson:build`.
- **Known limits**: no lab tool (« Mon labo », the page's own machine `x ↦ ax + b`, is not built); no music of its own
  (the worlds' shared audio); a function has exactly two operations; a curve is read at whole abscissas only; the
  `battery` machine has no « read in the TABLE » mode (the table is filled, then readings are made on the curve).

## Le monde réglable — the flat world `tunable-world` (2026-12-03, NOT played by the owner, NOT committed)

`gameworld/tunable/`, on the slab yard's shell (`Tunable.jsx` → `SlabYard` with `mount={mountTunable}`; no three.js). A
lesson's ROAD of PLACES (its own `world/places.js › ROAD`, written by hand; the compiler's `world/index.js` passes it to
`tunableLesson`). Zéro rides a scooter from place to place, RIGHT TO LEFT (owner, 2026-12-03): he stands on the right of every scene, so he keeps his place on the screen and faces left while the street scrolls, and is handed to the scene's own Zéro (`[data-tw-zero="post"]`) without disappearing; `←` held, or the lever « Plus vite ▸ » held, rushes the ride; always forward. The formula line is empty during a ride. A place is either a
full-stage SCENE of a registered KIND, or the kit's rounds (written answers, brevet, fiche — the yard's, unchanged),
always the LAST places.

- **The frame** (`World.jsx`, `parts.jsx`, `rules.js` — pure, tested): the HUD (« Quitter », the road map, keys, stars,
  gems, sound, theme, full screen, « Démo ▸ » in demo mode); the FORMULA LINE on top, centred, live; the INSTRUMENTS
  earned place after place and kept in sight on the left (`roll` the receipt roll = the table of the runs, `neon` = the
  points, `tag` = the function's formula tag on the formula line, `strip` = the sentence strip in words), filled by
  every launch; Zéro's bubble; the « Lancer ▸ » lever (Entrée) and its BATTERY (a few launches per goal; empty → Zéro
  recharges, it costs a star, it never blocks); the stars of a place from its misses; the ROAD MAP (an adventure map:
  places done lit with their stars, the next one glowing, Zéro's scooter where he is; in a teacher's preview every place
  open and drawn open — state `open`, none done — with the note « Aperçu enseignant : toutes les étapes sont ouvertes »
  (`rules.js › mapOf`, owner 2026-12-08); « Recommencer la leçon » with an
  in-card confirmation resets this lesson's road only — never the evidence, never `keysEver`). Going back to a place
  REPLAYS THE ROAD from there, in order. A replay or a demo never posts evidence (`rules.js › countsHere`).
- **Full screen** (the gallery's rule, `rules.js › fitOf`): the stage is scaled by the window's HEIGHT and is as wide as
  the window, never under 1366 logical px (narrower windows scale by the width); the scene's room widens with it
  (`.tw-scene.is-wide`, a kind registered `{ wide: true }`), the rest (HUD, dock, cards) keeps its 1366 layout centred.
- **One book per function** (`rules.js › booksBefore`): the instruments keep a book of runs per function name (« Le
  rouleau de g »), a function met again keeps its rows, a place replayed from the map tears off the rows from that
  place on. THE RAIL (`World.jsx › Dock`) shows only the book of the function played in THIS place (the place whose
  scene last called `ctx.machine` / `ctx.record`); with none, every instrument is folded to a one-line chip (its title).
  It never clips nor scrolls: when it is taller than the rail, the oldest instrument folds, then the next. A place
  that writes NOTHING in the instruments has no rail at all (2026-12-04): its kind says so (`registerScene(kind, mount,
  { bookless: (spec) => … })` — a `ride` with a molette), and its scene stands in the middle of the stage
  (`.tw-scene.is-alone`).
- **The formula line never runs out of its frame** (2026-12-04): a line too long for the stage (a long warm-up
  question) is written smaller (`World.jsx`, a layout effect on the line).
- **Save** (v1): `{ v: 1, stage, keys, keysEver, finished, road: { v: 1, stars, wallet } }`, in the road's OWN SAVE
  SLOT (`kit/saveSync.js`, 2026-12-03: one slot per world of a lesson) — the browser key `smarter_world_<id>@tunable-world`
  and the answers store's entries `world@tunable-world:*` (the server merges key by key: its contract is unchanged).
  The lesson's FIRST save (`smarter_world_<id>`, `world:*`) is the kept world's, exactly as before, and holds what
  belongs to the lesson (the practice's stars, the tools' parts): the road never reads nor writes it, the kept world
  never touches the road's slot (`saveSync.test.js` round trip; the walk seeds a kept-world save, checks it byte for
  byte after the road, then its stars in the kept world). `anySave` / `keysEverOf` read every slot (the lesson home's
  « started », the lab missions' keys). `SlabYard` takes `slot`; `runtimeCallbacks({ slot })` writes and pushes it.
- **A lesson may keep its previous world** at `?monde=<word>` (`flat.keep` of the blueprint, `lesson.keep`;
  `lessonEntry.js › worldVersion`): `notion-de-fonction` keeps `number-gallery` at `?monde=galerie`.
- **Walk**: `apps/web/e2e/tunable-world.mjs` + the lesson's `e2e/lessons/<id>.tunable.mjs`; `window.__tunable`
  (`state`, `places`, `demo`, `goTo`) in demo mode only.

### The scene-kind interface (`tunable/scenes.js` — its README comment is the reference)

`registerScene(kind, mount)` once (a kind's `index.jsx`, imported by `tunable/kinds.js`); the frame calls
`mountScene(place.scene.kind)(el, spec, ctx) → { dispose(), solve(), onKey(key, { shift, digit }), state?() }`.
- **No number is reached press by press (owner, 2026-12-05).** A number handle is TYPED: every director reads
  `onKey('digit')` / `'back'` on the handle in focus, and the frame makes it visible — the number in focus carries a
  blinking caret and its bar says « ⌨ tape le nombre » (`.mt-num` and `.mt-bar` in `meter/meter.css`; `.sc-num`,
  `.sc-bar`, `.lk-num` in `tunable.css`). Every − / + of a scene REPEATS while it is held, faster and faster
  (`World.jsx` attaches `lessons/common/holdRepeat.js` once, on `HELD`: `.mt-num`, `.ns-move`, `.sc-num`, `.lk-num`,
  `.fl-stepper`); the click of the release adds nothing. A new kind wears one of these classes, or adds its own to
  `HELD`, and reads the digits. A handle that is moved object by object (the greenhouse's « sortir / entrer ») is
  not typed: its longest answer must stay within a few held seconds.
- `el` the scene's area: 1080 × 478 (centred in the scene's room); a kind registered `registerScene(kind, mount,
  { wide: true })` gets the whole room (1080 + the extra width of a wide window, still 478 high) and spreads its
  decor over it, its play kept 1080 wide in the middle. `spec` = `place.scene` (the lesson's data); `ctx.place.art`
  the place's picture (`flow` draws the matching real place: `menus`, `borne`, `bowling`, `parking`).
- `ctx.say(text, mood?)` Zéro's bubble (MathText); `ctx.formula(tex)` the formula line; `ctx.sound(name, …)` the lab's
  palette; `ctx.later / wait / frame` timers that die with the world; `ctx.motion` (prefers-reduced-motion);
  `ctx.battery.set(cells) / spend()`; `ctx.lever.set({ ready, label, onPull })`; `ctx.ghost(ghost, real)` (rules'
  `ghostOutcome`: where his announcement and the run part — the scene pauses a beat there, neutral words only);
  `ctx.record({ name, x, y, words? })` feeds the instruments (`words`: TeX lines the strip shows for that run);
  `ctx.lived(value)` what he last lived in a place whose scene prints no row (a ride's « autre jour »): the place's
  lesson window gives it to `lesson.example`;
  `ctx.words(lines)` the strip writes these lines now (an equation writing itself as a walker goes); `ctx.machine(name, mods, units)` the machine in play;
  `ctx.instruments` the ones he holds; `ctx.onServed({ gem })`; `ctx.evidence({ id, build, values, ok, first })` (a
  claim builder of `vault/rules.js` — no new claim kind); `ctx.onDone({ miss })` the place is won; `ctx.solving()`.
- Keys: ←/→ change the handle, ↑/↓ change its value, Entrée launches (the frame), digits and ⌫ type, `,` and `.`
  send `onKey('comma')` (a decimal comma; only `solve` takes it, the other kinds ignore it); every drag has
  buttons; a held key is dropped on keyup/blur.
- Kinds today (since 2026-12-06 also `stakes`, `level`, `units` and `solve`, and the names `gate` and `reading` over
  `blackbox`'s own scenes, their own sections below): `flow` (`tunable/flow/`: people carrying a number walk through ARCHES that are the machine's modules
  — the atelier's `machineAtelier.js` — and reach the till; goals `serve`, `build`, `fill`, `twins`, `reverse`, `once`;
  `flow.js › checkFlow` throws on data the scene cannot play); `ride`, `rhythm` and `blackbox` (below). The people
  of `flow` and `blackbox` are shared: `flow/crowd.js` (plain JS: walk, `pass` — the badge changes as the walker comes
  OUT of an arch, with a pop —, `leave`, a GHOST walker carrying his announcement that `part`s from the real one where
  the numbers differ or `melt`s into it) and `flow/Figures.jsx` (the walker, its badge); `flow/Shops.jsx` the real
  places drawn pale in code (and `Pavement`: the floor band is the pavement, a bench and a bike on a wide window); the
  tickets are clipped on the till's top edge, under the menu board; Zéro's card says what happened as soon as a run
  ends (the beat after a wrong announcement comes after his words). The formula line before a launch never shows the calculation (`flow.js › preLine`:
  « 2 menus → 15 € ? », then « g(2) = 15 ? » once the tag is held); the run writes it arch after arch (`growLine`).
- **The hand in `flow`** (owner, 2026-12-05: « every piece related to the lesson… the interactive element must add a
  value to the lesson, else it is not a real interactive piece » — a door or a window that answers a tap is NOT one;
  the model is the lab's « atelier des machines », its look and its gestures). Built for `notion-de-fonction`, the only
  lesson on this kind — NOT played by the owner; the other kinds NOT done. A gesture goes through the director's own
  doors, so no rule changed:
  - **the customer LED through the machine** (`director.js › lead`, `carryTo`, `release`): the head of the queue,
    taken and pulled to the right, walks at his hand's pace — never backwards, never past the run's next stop. Brought
    out of an arch, its number changes, the formula line writes the step, and the arch's dark STRIP (`[data-fl-out]`,
    the lab's module strip) keeps the result: ×4 → 32, then +3 → 35. Leading a customer in IS the launch (one launch
    of the battery, the same run as « Lancer ▸ »); let go, it finishes alone. It needs what « Lancer » needs
    (`canLead`: a price announced, a module posed) — otherwise the customer comes back and the till says why. The
    floor shows the way (`.fl-pipe`) and offers the gesture (`[data-fl-lead]`).
  - the QUEUE: a waiting customer carried to another rank is served there (`reorder`): he chooses the number that
    goes in.
  - the ARCHES: a tap says what the module does (never a price); in a `build` goal a module is dragged from the tray,
    SWAPPED between two arches (the order counts) or pulled off; a `fill` line tapped sends its x to the entry.
  - the decor (`flow/Shops.jsx`) is a picture: nothing of it is a handle. No purse, no turning disc (tried and
    removed the same day: they taught nothing of the lesson).
  - **the roll and the neon are ONE reading** (`parts.jsx › Roll`, `Plot`, `Neon`; every kind's rail): a row under the
    pointer lights its point; the pointer slid over the graph picks the nearest point and draws its two dashed
    readings, its numbers written on the axes; « ⤢ » opens the graph large under the top bar (`[data-tw-neon-big]`)
    with the sentence of the point read. The neon is drawn light, in the lab's look (named axes, blue points).
  - the walk `e2e/lessons/notion-de-fonction.tunable.mjs` leads customers by hand (checking the number between the
    two arches), carries one to the head, pulls one with no price announced, reads the graph small and large.

### The kind `warmup` — « L’échauffement », the prerequisite test as a ride (`tunable/warmup/`, owner 2026-12-03)

The FIRST place of a road. Three lanes (top, middle, bottom); the question on the formula line; three answers come to
Zéro, one per lane, dealt anew each time; ↑ ↓ or a click choose his lane, « Foncer ▸ » or ← held brings them faster.
`spec = { kind: 'warmup', items: [{ skill, q, o: [3], a, why, no? }], skills: { id: { name, recall, ex?, more: [item],
lesson?: { title, path } } } }` (`warmup.js › checkWarmup` throws on data it cannot play). A lane that is not the right
one: the world says what is wrong with HIS choice (`no[i]`, else the skill's reminder) — never the right answer —, the
skill is marked « à revoir » and ONE other question of the same skill comes. It is NEVER evidence. Its end card is a
REPORT (`ctx.onDone({ miss, report })`): one line per skill, « ✓ Acquis » or « À revoir » with its reminder, its example
and the button « Revoir la leçon : … ▸ » to the lesson that teaches it. Pure rules `warmup.js` (`warmup.test.js`), view
`WarmupScene.jsx`. With no instrument held yet the scene takes the rail's room (`.tw-scene.is-wide.is-full`). An
answer may be a sentence with numbers (« $4$ est un antécédent de $10$ »): it is ONE item of its gate (the spaces
between a formula and its words are kept), and the gates start far enough from the left edge for the widest one.
Zéro's bubble FOLLOWS the question on top (2026-12-04): what the world said about a lane stays the time to read it
(`readMs`, longer for a longer sentence), then the bubble announces the next question — the answer to the question
before never stays under a new one.
The three lessons of « La notion de fonction » open with it (2026-12-04); lessons B and D ask what the EARLIER
lessons of the chapter taught and link to them. The walk plays it by hand with `e2e/lib/tunableWarmup.mjs ›
warmupWalk` (a wrong lane first, the other question, the report and its link).

### The lesson window — what he has just lived, stated as a lesson (owner 2026-12-03)

His rule: every definition, word and notation of a lesson is LIVED in a place, then stated in a big window when he
passes that place. A place may carry `lesson: { blocks: [[label, text], …] (three at most), example(x), x }`; after its
card the frame shows the window (`World.jsx › LessonWindow`, `data-tw-card="lesson"`): the blocks (« Définition »,
« Vocabulaire », « Notation », « Méthode », « À retenir », « À éviter »), then « Ton exemple » computed from HIS last
launch in the place (`example(x, run)`; `x` when he launched nothing). « His last launch in the place » is the row
launched LAST there — a row remembers the place and the moment of its last launch (`seen`, `t`), so a function met
again in a later place (the path's `h` after the posts) gives that place its own example; a scene with no row gives
`ctx.lived(value)`. The walk checks it (`examples: { <placeId>: RegExp }` in the lesson's descriptor). The road map shows a chip « La leçon » under each place
passed that has one: it opens the window again. A window never uses a word or a notation a LATER place introduces
(lesson A: no « g(6) » and no « x » before the borne; lesson B: no table, abscissa or antecedent in the bike's window,
no curve in the posts'; lesson D: no equation in the arcade's, no « valeur approchée » before the bikes — each tested
in its `world/places.test.js`).

### Small rules of the frame added on 2026-12-04

- `machine.unitX1` is the unit's singular: French writes it under 2 (« 1 partie », « 1,5 heure ») — on the badges, the
  board, the formula line and Zéro's words (`flow/director.js › uX`; `blackbox/blackbox.js › unitXOf`, with the verb:
  « 1 partie entre », « 3 parties entrent »).
- A till that only shows (he announces nothing in this goal) says what its screen is for; it is never an empty card.
- When a place is finished the formula line keeps the last run's calculation (never a question left asked) — in
  `flow`, `ride` and `blackbox` (their `refresh()` writes no line once the place is won).
- An instrument card of the rail never shrinks (`flex: 0 0 auto`): a rail too full folds its oldest instrument.
- A round's panel is centred by `.tw-round > .tw-roundwrap` (stronger than the yard's `.sy-root`, whose sheet may load
  later) with no page colour of its own; the rail is hidden during a round; a last exam part alone on its row takes
  the sheet's whole width.
- `lessonPack.test.js`: a lesson of `tunable-world` owes its `road` (the frame reads no `yard`, `rules`,
  `keysFromModules`).

### Lesson A: `notion-de-fonction` (« Jouer » opens it since 2026-12-03; ONE UNKNOWN PER PLACE since 2026-12-06)

The owner, after playing it (2026-12-05): « all the manipulations are the same, just the subject is different ». A
council (2026-12-06) gave the rule the lesson is now built on, NOT yet confirmed by him and NOT played: **two places
that ask for the same unknown are the same place** — each place has its own unknown, its own gesture, on the place's
own objects, and its own scene kind (`world/places.test.js` refuses two places of the same kind).

« L’échauffement » first (kind `warmup`: priorities, a value of x, the hidden ×, a calculation programme — links to the
5e and 4e lessons), then four places, each followed by its lesson window:

| Place | The unknown | Kind | What his hand does |
|---|---|---|---|
| « Chez Léa » (g = 4x + 3) | the OUTPUT | `flow` | he announces the price in HIS till, then leads the customer by hand through the arches; three customers, the third asks for the first one's number AGAIN — the receipt printed « tout à l’heure » comes out again beside his, and Zéro says « le même nombre entre, le même prix sort »; a one-launch big order → 🗝 l'image; earns the roll |
| « Le bowling » (h = 6x + 2, hidden) | the MACHINE | `mystery` | he rolls numbered balls into the hidden ball return and reads the prices on the lane's screen, builds HIS machine on two cards, then CHOOSES the test balls that roll through both — three at least: one ball that agrees proves nothing; earns the neon |
| « La borne » (g) | the WRITING | `notate` | he carries a receipt's two numbers into the holes of g(☐) = ☐ then g : ☐ ⟼ ☐; of two receipts for the same number he throws away the one that cannot exist; customers speak « g(6) ? » and he types what follows the sign; one launch → 🗝 la notation; earns the tag |
| « Le parking » (p = 2x + 1) | the INPUT | `park` | a lost ticket (a price) carried to the parked car that paid it; the two word tags « image » / « antécédent » laid on a receipt; drivers who ask with the words, the answer typed; one launch → 🗝 les mots; earns the strip |

Then the carnet, the brevet challenge, the fiche. A one-launch goal is never guessable (`rules.js › unguessable`:
above a floor, not a multiple of 5; tested in `world/places.test.js`). The goals `build`, `fill`, `twins` and `reverse`
of the kind `flow` are no longer used by this lesson (they stay in the kind, tested by `flow.test.js`). Not built: an
antecedent that is not unique — p = 2x + 1 has exactly one; it needs a non-affine tariff, whose place in the official
scope is to check first. The walk `e2e/lessons/notion-de-fonction.tunable.mjs` plays every place by the hand AND by
the keys, each with a wrong try first (1297 checks, 0 FAIL on 2026-12-06).

### The kinds `mystery`, `park` and `notate` (`tunable/mystery/`, `tunable/park/`, `tunable/notate/`, 2026-12-06, NOT played by the owner)

Three kinds made for Lesson A, each one React scene (`<Kind>Scene.jsx`) over a pure rules module tested alone
(`mystery.js`, `park.js`, `notate.js`, each with a `check<Kind>(spec)` that THROWS on data the scene cannot play); they
wear the shell classes of `flow` (`.fl-root`, `.fl-inner`) and take the machine as the atelier's line of modules
(`machine: { name, mods, unitX, unitX1?, unitY }`). Shared rules: the thing in his hand carries `data-fl-held`; every
gesture has a sound and a keyboard way; a number he sets is typed (« ⌨ tape le nombre »); a miss says what HIS choice
gave, never the answer; nothing of the decor answers the hand.

- **`mystery`** — a hidden two-module machine. One goal `find { balls, tests, need?, battery, intro }`: `balls` are
  the numbers he may send in (a rack; each run writes a row on the lane's screen), then he builds his machine on two
  cards (kind × / + / −, a value typed or stepped). `tests` is the tray of TEST balls (digits, none on the rack): HE
  chooses which ones roll through both machines (a tap, or the ball's digit on the keyboard) and « Tester » waits for
  one at least. The lamp says « = pareil » or « ≠ différent » and shows HIS price only. Balls that all agree but are
  fewer than `need` (3 by default) leave the machine shut WITHOUT a miss — « une autre machine peut tomber juste sur
  une boule » (× 5 then + 6 agrees with × 6 then + 2 on the ball 4); `need` balls that agree open it. An equivalent
  build is accepted (`found`).
- **`park`** — the input is the unknown. Goals: `match { cars, tickets, battery }` (a ticket's price carried to a
  parked car; a wrong car pays its own price, which then stays written on it), `words { xs, battery }` (the tags
  « image » and « antécédent » laid on the two numbers of a receipt; his sentence is run), `ask { items, battery,
  ask(item) }` (a driver asks an image or an antecedent; he types it on the terminal) and `once { pool, ask, evidence }`.
  « Les mots » never says « image » / « antécédent » before the `words` goal.
- **`notate`** — the writing is the unknown. Goals: `write { xs, battery }` (the receipt's two numbers carried into the
  two holes; the kiosk READS his line — it counts what he put in and compares with what he put out, so a line written
  the wrong way round gives « pour 19 menus, la borne compte 79 €, pas 4 € »; the second line takes the arrow),
  `single { pairs: [{ x, wrong }], battery }` (two receipts for the same x; the one he throws in the bin; the kiosk
  prints the receipt of x beside the one kept), `say { xs, spare, need, battery, ask(x, i) }` and `once { pool, ask,
  evidence }` (a spoken line, the number after the sign typed). The lines written right stay on the screen. The place
  is Léa's take-away (`ShopBack decor="lea"`, pale, not interactive): the kiosk stands in her shop, every receipt
  comes out of the kiosk's printer, the bin sits on her counter.

In `flow`, a `serve` goal may now write a number twice in `xs`: the queue is dealt in the list's order and the second
customer is asked through `ask(x, { again: true })`; spare customers still never repeat a number (`checkFlow`). When
he announces that customer's price right, the till shows the machine's receipt and the earlier one side by side
(`[data-fl-ticket="again"]`) and Zéro adds `flow.js › againWords`.

### Lesson B: `lire-une-fonction` (ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

Before 2026-12-06 its four places were four goals of ONE kind (`ride`): the image was a mark on the pole at « À vélo »
AND at « Les poteaux », the antecedents were flags at « Les poteaux » AND at « Le sentier ». Rebuilt on lesson A's
rule — four places, four unknowns, four gestures on the place's own objects, four kinds (`places.test.js › one unknown
per place` refuses two places that share a kind, an unknown or a gesture):

| Place | The unknown | Kind | What his hand does |
|---|---|---|---|
| « À vélo » (v, Hugo's speed) | the IMAGE, read on a curve | `ride` | unchanged: HIS mark slid on the pole, Zéro rides the strip; two asks in Hugo's words, two in the function's; one launch → 🗝 l'image; earns the roll |
| « Les poteaux » (h(x) = 10x(10 − x)) | the POINT a column of the table is | `stakes` | he TYPES the image in an empty column of the board (the formula line shows the calculation, never its value), then CARRIES each column he filled into the meadow, to its point (x ; h(x)) — it stands where he lets it go; one launch (a column computed) → 🗝 le tableau; the world finishes the table; then he POINTS at the column that answers a reading; earns the neon |
| « Le sentier » (the same h) | the ANTECEDENTS: how many, and where | `level` | he stretches a ROPE at the height asked (its ring slid on the pole, or the height typed) and hangs a pennant wherever it meets a stake of the table, then the path itself — as many as he thinks; one launch → 🗝 les antécédents; earns the strip |
| « Le thermographe » (t, a day in May; id `jour`) | the MEANING of a reading | `units` | he lays the two UNIT tags (h, °C) on the numbers of « t(10) = 15 »; carries the two numbers of a spoken sentence into « t(☐) = ☐ »; then types a reading and chooses its unit; one launch → 🗝 le sens; no instrument |

Keys, lesson windows and one-launch evidence are the ones the lesson had (`numbersOf('tableau' | 'antecedents' |
'sens' | 'image')`). The goals `post`, `flags` and `tune` of the kind `ride`, and its molette, are no longer used by
this lesson (they stay in the kind, tested by `ride.test.js`). Known repetition: 240 is asked in the table, then on
the path (the pole has few heights with two meetings). The walk `e2e/lessons/lire-une-fonction.tunable.mjs` plays
every place by the hand AND by the keys, each with a wrong try first (1483 checks, 0 FAIL on 2026-12-06).

### The kinds `stakes`, `level` and `units` (`tunable/stakes/`, `tunable/level/`, `tunable/units/`, 2026-12-06, NOT played by the owner)

Built the way `mystery`, `park` and `notate` are: a pure rules module with its tests (`stakes.js`, `level.js`,
`units.js`, each with a `check<Kind>(spec)` that THROWS on data the scene cannot play), one React scene, registered
in `tunable/kinds.js` (all three `wide`; `units` writes nothing in the instruments). They share the FIELD
`stakes/Field.jsx` (the pole, the plates along the ground, a pale mountain — a picture, nothing of it answers the
hand) and the pointer helper `tunable/hand.js › handOf` (a thing taken follows the pointer; the scene draws it with
`data-fl-held`). A miss always says what HIS choice gave, never the answer.

- **`stakes`** — a column of a table of values is a POINT. Spec `{ fn: { name, tex, f, calc }, x, y, xs, known,
  goals }`. Goals: `fill { xs, battery, ask }` (an empty column, its image TYPED — « ⌨ tape le nombre »; a wrong
  number leaves the column empty), `plant { battery }` (each column he filled lies under it as a chip: carried into
  the meadow, or walked with the four arrows, ⇧ ↑ for five marks; `judgePlant` reads where HIS stake stands — « à 2 km
  du départ : cette colonne est celle de x = 1 » — and the stake stays where he put it), `once { pool, ask, evidence }`
  (a column in one launch; then the world writes the rest of the table and plants its stakes), `read { xs, spare,
  need, battery, ask }` (the finished table: a column of the board or its stake tapped, ← →).
- **`level`** — the horizontal line of the method is HIS gesture. Spec `{ fn: { name, f }, x, y, posts, goals }`.
  Goals: `find { ground: 'posts' | 'path', items, spare, need, battery, ask }` and `once { ground, pool, ask,
  evidence }`. `posts`: only the table's stakes exist; `path`: the curve is drawn and a pennant hangs on any mark of
  the ground's grid. The rope: its ring dragged on the pole, the height typed (« ⌨ tape la hauteur »), ↑ ↓ (⇧: five
  marks), « Corde − + ». A pennant: a press on the rope, « + fanion » / ↑ on the handle « add », slid along the rope
  (mouse, ◂ ▸, ↑ ↓), taken off by carrying it away, ⌫ or « retirer »; four at most. The launch reads the ground's
  height under each pennant; a missing meeting is told as a count (« plus d’une fois »), never located; a rope at
  another height is told first. `checkLevel` refuses a height that is no mark of the pole, a path that crosses the
  rope between two marks, a one launch with a single meeting.
- **`units`** — which number is read on which ruler, with which unit. Spec `{ curve (a ride's curve, with `xUnit`
  and `yUnit`), sentence: 'À {x} h, il faisait {y} °C.', rulers: { x: { what, where }, y }, goals }`. Goals: `tag
  { xs, battery }` (the two unit tags laid on the numbers of the recorder's line), `write { xs, battery }` (the two
  numbers of a spoken sentence carried into the line's holes; a chip can be taken out of a hole), `tell { items:
  [{ x } | { y }], spare, need, battery, ask }` and `once { pool, ask, evidence }` (the number typed AND its unit
  chosen; `checkUnits` wants both an image and an antecedent among the items, else the unit is no choice). The
  sentence HIS slots make is written on the card and the NEEDLE goes to its hour: « À 15 h, l’aiguille n’est pas à
  10 °C ». ← → lay the two tags (or numbers) one way, then the other; in `tell`, ← → choose the unit. The frame
  gives a wide place without instruments the rail's room too (`tunable.css › .tw-scene.is-wide.is-alone`).

### Lesson C: `antecedent-par-le-calcul` (ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

Before 2026-12-06 its four places were four scenes of ONE kind (`blackbox`), and the undo pieces laid on the way back
came three times: at the arcade, at the climbing wall, and in the bike's third goal. Rebuilt on lesson A's rule — four
places, four unknowns, four gestures, four kinds (`places.test.js › one unknown per place` refuses two places that
share a kind, an unknown, a gesture or a goal kind; the undo pieces are the arcade's alone):

| Place | The unknown | Kind | What his hand does |
|---|---|---|---|
| « La salle d’arcade » (p = 6x − 4, `whole`) | the WAY BACK: which steps undo the machine, in which order | `blackbox` | unchanged: he probes the shuttered machine and twins it, lays undo pieces on the return lane, meets a ticket with no antecedent (27 €), then STAMPS « un / aucun antécédent »; earns the roll and the strip |
| « Le mur d’escalade » (m = 6x + 5; f(x) = 3x − 5 by its formula) | THE EQUATION: looking for an antecedent of b is solving f(x) = b | `solve` | he carries two of the place's three chips — the sign's 6x + 5, the ticket's 41, the stopwatch's x — into « ☐ = ☐ » on HIS sheet, then TYPES each line undone (6x = …, x = …, a decimal comma for 2,5); ONE launch reads his whole sheet; one launch → 🗝 remonter |
| « Les deux arrêts » (h, q, then the one-launch products) | the antecedents of 0 of a product | `gate` | unchanged: he sets the number of the pair until the gate opens (product 0); one launch → 🗝 produit |
| « Le vélo » (v, j) | is a result EXACT (its image computed) | `reading` | he sets HIS till to the image of the number read on the curve, then of a result other pupils SOLVED (6x + 1 = b: 2,5 for 16; spares 3,4 for 22 — approchée — and 4,5 for 28), and stamps « exacte » / « approchée » (a solved result: « exact » / « approché »); one launch → 🗝 verifier; earns the neon |

The bike's third goal was j's exact antecedent of 16 laid with undo pieces; it is now a judged `read` goal on j —
`BIKE.solved` / `BIKE.solvedSpare`, one exact and one approximate among the spares, so the stamp is a choice. A result
solved carries `solved: true` (see the stamp below): its card says « Trouvé par le calcul : pour 16 €, 2,5 litres »
with no curve, the stamp asks « Le résultat est… » (« exact » / « approché »), and the words after a launch name the
machine only, never a curve or a reading. The wall's bravo
says the new gesture (« Tu as écrit l’équation f(x) = b, puis tu l’as résolue ligne après ligne… »). Keys, lesson
windows and one-launch evidence are unchanged. The walk
`e2e/lessons/antecedent-par-le-calcul.tunable.mjs` plays the wall by the hand AND by the keys, three wrong tries first
(the equation x = 41, then x = 7, then a line his x contradicts), the comma typed for 2,5, and the bike's solved
results with the other stamp first (1400 checks, 0 FAIL on 2026-12-06).

### The kind `solve` — the equation written by HIS hand (`tunable/solve/`, 2026-12-06, NOT played by the owner)

Built like `units`: `solve.js` (pure, `solve.test.js`; `checkSolve(spec)` THROWS on data the scene cannot play),
`SolveScene.jsx`, `solve.css`, registered `wide` in `tunable/kinds.js`. Spec `{ kind: 'solve', machine: { name, mods:
'times:6|plus:5', unitX, unitX1?, unitY }, goals }` (a goal may carry its own `machine`; `formula: true` on a goal: a
function given by its formula only, no units). Goals, in order: `solve { targets, battery, intro, ask(b) }` (after a
miss the SAME ticket stays and his sheet keeps what he wrote) and `once { pool, intro, ask(b), evidence?(b) }` (one
launch; after a miss another ticket and a blank sheet; evidence values `[his x, or −1 when it is not whole]`).
- THE PLACE: a climbing gym, pale (panels, holds, two ropes, the crash mats — a picture, nothing of it answers the
  hand). Its own objects carry the three chips: the tariff SIGN the expression, the customer's TICKET the number b, a
  STOPWATCH x (labelled with the unit, « heures »; `x` alone for a formula). The machine is its gates in a row
  (« × 6 », « + 5 »).
- HIS SHEET (« TA FEUILLE »): line 0 « ☐ = ☐ » takes two chips (carried with `hand.js › handOf`; a chip can be taken
  out of a hole or moved to the other, `notate.js › dropIn`; a chip tapped goes to the first empty hole); then one
  TYPED line per step undone, its left side given — for 6x + 5: `6x = ⌨`, then `x = ⌨` (`solve.js › leftsOf`). A
  typed line keeps its text (digits, ONE comma, ⌫; six characters at most); the field in focus shows a caret and
  « ⌨ tape le nombre ». The lever waits for the two chips and a number on every line.
- Keys: ← → walk the fields (the equation, then each typed line); on the equation ↑ ↓ cycle through the six ordered
  ways of laying two of the three chips (`PAIRS`); on a line digits, `,` or `.` (the comma), ⌫, ↑ ↓ (± 1, ⇧ ± 10).
- THE LAUNCH reads HIS sheet (`solve.js › verdictOf`), the number sent written after each gate: an equation « x = 41 »
  sends 41 through the gates (« Ton équation dit x = 41. Avec 41 heures, la machine imprime 251 €, pas 41 €. »); one
  without the ticket: « Ton équation ne parle pas du ticket de 41 €. »; otherwise his x goes through — the ticket it
  prints is not b (« Tu trouves x = 7. Avec 7 heures, la machine imprime 47 €, pas 41 €. »), or a middle line his own x
  contradicts (« Avec x = 6, 6x vaut 36 : ta ligne dit 6x = 35. »), or served: the chain of his lines (« 6x + 5 = 41,
  donc 6x = 36, donc x = 6 : l’antécédent de 41 par m est 6. »), `ctx.record`. The right number is never shown after a
  miss. Before the launch the formula line asks « m( … ) = 41 ? ».
- `checkSolve` refuses a machine without mods, a target whose antecedent or any value on its way is negative or has
  more than two decimals, a target equal to its own antecedent, an empty goal, a battery outside 1–8.

**The kinds `gate` and `reading`** (2026-12-06): two names registered by `tunable/blackbox/index.jsx` over the
blackbox's own scenes, with NO new drawing — `gate` plays only `zero` goals (two machines whose tickets multiply),
`reading` only `read` goals (a reading checked on a till); `blackbox.js › checkGate` / `checkReading` throw on a goal of
another family, then call `checkBlackbox`. Nothing in the frame keys on the kind's name (CSS, bleed and options are
the same). « Les deux arrêts » is `gate`, « Le vélo » is `reading`.

### The kind `blackbox` — « La boîte noire » (`tunable/blackbox/`, 2026-12-03, NOT played by the owner)

Proposition D of `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`, made of the atelier « Le ticket à
l’envers » (`reverseAtelier.js`: exact numbers, the undo pieces, the tray, the product — imported, never copied). TWO
LANES of arches with `flow`'s people: the top lane is the real machine, the bottom lane is HIS. Goals:
- `box` — the SHUTTERED machine: he sends numbers (« Envoyer un nombre »; each walker vanishes behind the shutters, its
  badge « ? », the ticket prints on the roll), builds HIS twin on the bottom lane (drag or click a chip, the plates'
  buttons, ← → ↑ ↓), « La foule » sends 3–4 pairs through both lanes; pairs that agree leave together, a pair that
  differs stops with its two tickets; all the same → the shutters lift.
- `back` — the lane BACKWARDS: a person brings a ticket; he lays undo pieces right to left (the tray holds the
  opposites AND the modules — the wrong order and the wrong opposite are possible); the ticket walks back through HIS
  pieces, then the number found goes up and FORWARD through the real machine, beside a ghost of the ticket brought
  (melts or parts). The strip writes the equation from HIS pieces (`blackbox.js › hisLines`: a piece that undoes the
  last module still on the left takes it away, any other wraps the left side). `formula: true`: the function is given
  only by its formula, written on a closed shutter. **A machine `whole: true`** (2026-12-04) counts whole things only
  (parties) and says so at its entrance (« Entrée : nombres entiers »): a number found that is not 0, 1, 2… walks up
  to the entrance and is STOPPED there — no run, no ticket; with the right pieces the ticket is served and Zéro names
  it (« ici, 27 n’a pas d’antécédent »). The check uses exact numbers (31/6 is still the antecedent of 27).
- **THE STAMP** (`judge: true`, 2026-12-04, built at the owner's word; NOT played by him) — his opinion, set BEFORE
  the launch on two buttons dealt anew for each ticket or reading, none chosen at first (the lever waits for it; ← →
  reach it, ↑ ↓ choose; digits typed in a reading still go to his till). On `back` (a `whole` machine): « un
  antécédent » / « aucun antécédent » — `targets` one of each sort, `spare`, `need`; served when his pieces AND his
  stamp are what the world shows, ANOTHER ticket after a miss, done after `need` served with one of each sort. On
  `read`: « exacte » / « approchée » — the world then says the word only once he has it right himself. A stamp that
  is not the world's: Zéro says what is wrong with HIS choice (`blackbox.js › stampWords`), never the other button's
  words. `checkBlackbox` throws on a stamp that would always be the same. A stamped goal comes AFTER a goal where the
  world itself showed and named the thing (experience, then the word, then his choice). The claim of a stamped
  one-launch reading stays the price he announced.
  `solved: true` (2026-12-06, `read` goals only, `checkBlackbox` refuses it elsewhere): the number was FOUND BY A
  CALCULATION, not read on a curve. Its card says « Trouvé par le calcul : pour b, x » (no « environ », no curve drawn,
  the ghost ticket says « cherché »), the stamp asks « Le résultat est… » with `STAMP.solved` (« exact » / « approché »,
  the same ids), and Zéro's words are `blackbox.js › solvedWords` — his till and the machine's ticket, never « la
  courbe » nor « la lecture »; after a wrong till they name no verdict. Without the flag nothing changes.
- `zero` — two machines whose tickets MULTIPLY at a gate; every x that gives 0 is pinned; `once`: two pairs, two numbers,
  one launch, both must give 0 (claim `rootsOf`).
- `read` — a reading on a curve (« pour 19 €, environ 5 h ») checked by a calculation: he sets HIS till (to the cent),
  the run prints the machine's ticket beside his and the price read; exact or only approached.
- Any goal with `once: true` is one launch on a pool dealt anew; `checkBlackbox` throws on a guessable one
  (`rules.js › unguessable`), on equal zeros, on a ticket that is the image of no number. The gate of a product keeps
  its last product once the place is won (never « … × … » behind its card).
- THE PLACE is drawn (`Places.jsx`, pale, from `place.art`): the arcade (cabinets, the prize counter where the tickets
  are pinned, a mezzanine railing between the lanes, the carpet), the climbing wall (holds, ropes, crash mats), the bus
  stops (houses, pole, shelter, the road between the two pavements), the bike rental (trees, hut, rack, lawn, gravel).
  The band between the lanes and the floor are the place, never a void. The machine is a CABINET (marquee, lights, a
  roller shutter with its handle, the printer whose paper comes out while a ticket is there). ZÉRO IS IN THE SCENE by
  his lever (it tilts while a launch runs); he rides up to the shutter while it lifts and to the printer while a
  ticket is out. A ticket a walker carries is a notched paper ticket. A parted ghost steps FORWARD (back would stand it
  in the last arch). In a reading the three tickets (« annoncé / machine / sur la courbe ») are clipped on HIS till.
- `blackbox.js` (pure, `blackbox.test.js`), director `director.js`, view `BlackboxScene.jsx`, `Places.jsx`,
  `blackbox.css`.
- Lesson C: `antecedent-par-le-calcul` (« Jouer » opens it; the gallery stays at `?monde=galerie`; brought to lesson
  A's level on 2026-12-04, one unknown per place since 2026-12-06 — « Lesson C » above; NOT played by the
  owner): « L’échauffement » first (kind `warmup`: an antecedent in « g(7) = 31 » → lesson A, an antecedent read from
  a point of a curve → lesson B, a first-degree equation → the 4e lesson, the zero product → `equation-produit-nul`),
  then four places, each followed by its lesson window. One is of this kind: « La salle d’arcade » (p = 6x − 4, a
  `whole` machine: `box`, then two tickets `back`, then a ticket of 27 € that no number of parties gives, then
  tickets he STAMPS « un antécédent » / « aucun antécédent »; earns the roll and the strip; window: undo the last step
  first, and « ici x est un entier : 27 n’a pas d’antécédent » — its example is his last launch, a refused ticket
  included, `ctx.lived({ none: y })`). « Le mur d’escalade » is the kind `solve`, « Les deux arrêts » the kind `gate`
  (this kind's `zero` scene under its own name) and « Le vélo » the kind `reading` (this kind's `read` scene: v `read`,
  where the world says « exacte » / « approchée »; then j `read`, results other pupils solved and the one launch, which
  he STAMPS himself; one launch → 🗝 verifier — the claim on the tenths; earns the neon; window: exact / valeur
  approchée). Then carnet, brevet, fiche. Walk: `e2e/lessons/antecedent-par-le-calcul.tunable.mjs`.

### The kind `ride` — « Zéro dans la figure » (`tunable/ride/`, 2026-12-03, NOT played by the owner)

The GROUND of the scene is the curve of a real situation (the atelier « Le studio des courbes »:
`curveStudio.js › situationById / curveOf / levelHits / levelVocab`, imported, never copied), drawn as the PLACE it is
(`landscapes.jsx`, `spec.land`, pale, in code): `mountain` (a height a body stands on — sky, far ridges in parallax,
pines, rocks, the refuge at the top; the path is the curve), `strip` / `thermo` (a speed, a temperature: a RECORDING —
the paper strip of a bike computer in a street, of a thermograph in a park whose sun follows the hour Zéro is at).
No grid: the rulers are OBJECTS — the POLE on the left (heights, its unit, a sign with both axes' names) and the PLATES
planted along the ground (the numbers with their unit). Zéro is the hero (≈ 115 px, his height live on his chest,
leaning on slopes, wheels turning, dust, the tone rising with height). ONE camera (`director.js › camera`, `ZOOM`): the
whole ground while he sets his handles, it dives in and follows Zéro at the launch, pulls back for the next ask — it
zooms and travels, never cuts; a map of the whole ground (his flags, Zéro, the window) stays on top. Only what is in
the window is drawn. The scene uses `el`'s size (never 1080 assumed). Loop « régler, annoncer, lancer, regarder »:
at the launch HIS announcement waits at the asked place as a PALE DOUBLE of Zéro at HIS height (his number on its
chest; no label on the curve), the real Zéro arrives under or over it, a beat; a wrong one never shows the right
value, and a NEW ask replaces the verdict in Zéro's bubble. A won goal ends with a LAP (arcade, → pushes him): Zéro
rides the whole ground and collects coins at the heights he read (never before: nothing is told).
- `ride.js` (pure, `ride.test.js`): `groundOf` (curve, or `ground: 'posts'` = a table: stakes only, nothing between),
  `hitsOf`, `judgeFlags` (only HIS flags are judged; a missing crossing is told as a count, « plus d’une fois », never
  located), the words, `checkRide` (throws: inexact readings, unstandable antecedents, a guessable one-launch goal —
  counted in marks of the pole).
- Goals: `image` (HIS MARK slides on the pole — drag, its ±1/±5-mark helpers at the foot of the pole, ↑/↓, digits —
  Zéro rides to x; on a table ground, after its one-launch `post` goal, it READS the finished table: the image is the
  number on the post, Zéro hops along the posts to it — `checkRide` refuses it before the posts are built), `post`
  (an empty stake, computed from the expression; it rises, Zéro hops onto it), `flags` (he draws as many flags as he
  thinks from Zéro's basket onto the ground, or presses the ground; ◂ ▸ helpers on the chosen flag; Zéro rides the
  whole ground), `tune` (THE MOLETTE, a crank `spec.molette`: it shifts the whole ground under Zéro's wheels in the
  same frame; a person says what she measured, he sets her day); `once: true` = a one-launch goal (`evidence(item)`
  → a claim). Handles (←/→): the mark; the basket then each flag; the molette.
- Director `director.js` (model + `state()` with the camera's `view` for the walk), view `RideScene.jsx`,
  `landscapes.jsx`, `ride.css` (light and dark).
- Layout rules (2026-12-04): the ground starts 230 px from the left, so Zéro at its start never stands under the
  mark's chip; the mark's helpers sit two by two at the foot of the pole, under the ground; on a table the person
  who asks stands past the last post, under her own words (never in front of a post or its number); the number
  plate of the post Zéro stands on is hidden (his chest says it); a `tune` run tells the frame what he lived
  (`ctx.lived({ x, y })`).
- Lesson B, `lire-une-fonction`, used this kind for its four places until 2026-12-06; it now keeps it for « À vélo »
  alone (« Lesson B » above). The goals `post`, `flags`, `tune` and the molette stay in the kind, with their tests.

### The kind `rhythm` — « Le fantôme » (`tunable/rhythm/`, 2026-12-03, NOT played by the owner)

« L’atelier des rendez-vous » made a game (its `multipleAtelier.js › lcm, gcd, clockOf, durationOf, tx` and its drawings
`multiplePictures.jsx › Glyph`, imported, never copied). Two or three RHYTHMS run across the scene as LANES on ONE clock
line (a vehicle waits at each stop, then drives to the next, arriving exactly on the next multiple). He plants HIS FLAG
on the clock line (drag, ◂ ▸, ↑/↓ with ⇧ for tens, digits); « Lancer » runs time, every passage ticks and is written in
the lists; at his flag time HOLDS: the scene dims, a column of light stands on the flag and the PALE GHOSTS of his
announcement (every vehicle at a stop) stand beside the real vehicles, a dotted thread from each ghost to where its
vehicle really is (`ctx.ghost`), a sound. Together and first → a star. Otherwise a neutral sentence says what each lane
was doing at HIS flag (its last stop, never its next one; « ce n’est pas leur premier » without saying when), and NEW
numbers are dealt — the real meeting is never shown after a wrong flag.
- `rhythm.js` (pure, `rhythm.test.js`): `posOf`, `answerOf`, `outcomeAt`, `shareAt`, the clock's words (`labelOf` —
  `clock` « 8 h 24 », `count` « 264 s », `day` « jour 13 », a day axis being day 1 + t), the formula line (`askTex`
  « 6 × □ = 10 × □ ≟ 24 », `atTex`), the neutral sentences, `checkRhythm` (throws: 2–3 lanes, no period dividing
  another, a meeting on the clock, a reachable `set` target, a guessable one-launch value).
- Goals: `meet` (the first meeting), `all` (`count` flags, ← → between them), `set` (he sets the FIRST lane's period —
  ◂ ▸ on its sign or the grip of its first stop — so both meet first at the world's gold flag), `once` (one launch, the
  clock JUMPS to his flag; `evidence(nums)` → the `ppcm` claim), `share` (two ribbons, scissors every d: his flag is the
  length of a piece — the greatest common divisor, the same loop).
- Instruments (`spec.instruments`: `lists` of multiples with the common ones gold, `bricks` = the prime factors
  `primeAtelier.js › powersOf`, `words` = the sentence of the lesson written from his run) are drawn by the KIND in the
  frame's dock through a React portal into `.tw-dock` (the frame's own instruments are those of functions).
- Director `director.js` (model + `state()`), view `RhythmScene.jsx`, `rhythm.css` (light and dark, reduced motion).
- Second pass (2026-12-03): each place is its REAL place, drawn pale in code (`Settings.jsx`; `spec.setting`: `street`
  roads with kerbs and a shelter, `coast` at dusk with lighthouses and a boat, `station` platform and tracks,
  `workshop` table and rolls, `park` gate and paths), the lane's actor `lane.look` (`bus` with doors and a passenger,
  `tram`, `beam`, `keeper`), the place's own clock (a face on a pole, a calendar, a tape). Zéro rides the clock line
  under HIS flag and pulls at each launch; the person asks in a bubble from where she stands. Each line ticks on its
  own note (C, E, G): lines landing together sound a chord. The ghosts are full violet doubles at the kerb by the
  flag, above the real vehicles. A day axis writes « 1 + p × □ ≟ day »; flags start on the slower line's first
  passages. The canvas is 478 units high and as wide as the scene's element (never 1080 assumed).
- Lesson C: `multiples-et-diviseurs-communs` (« Jouer » opens it; `divisor-isles` stays at `?monde=iles`, and opens the
  training space's levels, `lesson.levelsIn` — its ladder is the isles'). The lesson object is the isles' content
  (`world/index.js`, untouched) plus `world/places.js › ROAD`: « L’arrêt de bus » (`meet`, `all`, `once` → 🗝
  pilier-commun; earns the lists), « Les deux phares » (seconds, numbers too big to watch, `once` → 🗝 ppcm-facteurs;
  earns the bricks), « La station » (`meet`, `set`, `once` → 🗝 traduire-rendez-vous; earns the words), « L’atelier des
  rubans » (`share`), « Les trois gardiens » (three lanes in days, `once` → 🗝 cinq-equipes), then the carnet, the
  brevet challenge, the fiche. Walk: `e2e/lessons/multiples-et-diviseurs-communs.tunable.mjs`. The road plays from its
  own save slot (`tunable-world`); the isles keep the lesson's first save, untouched (one slot per world).

### A STORY world: Zéro travels, lands, goes on (owner, 2026-12-04 — NOT played by him, NOT committed)

**Since 2026-12-12 the four lessons of « Résoudre des équations » open in their own flat worlds on kit2d (`reuse-workshop` « La recyclerie du quartier » for `mettre-un-probleme-en-equation`, `water-jets`, `skate-park`, `island-day`); their story roads below are no longer reachable.**

The owner's rule for chapters 2, 4, 8 and 9 of 3e: « imagine the robot is inside a world and faces different
manipulations inside the game » — ONE real-life story per lesson, the places chained by HOW he travels: on water he is
on a boat, he lands, he rides on to the next place. Each manipulation is the real thing of the place, the closest to a
student's life. What the frame gives for it:

- **`place.travel`** (`parts.jsx › Ride`): `'boat'` — the ride to that place is a CANAL (far bank, poplars, towpath,
  water and wavelets) and Zéro stands on his barge (`parts.jsx › Barge`), smaller, the waterline under its deck; the
  barge is a sprite of its own under him, drawn at the very size a water scene draws it (`BARGE_ZERO`: Zéro at 0.52 on
  a barge at 1), so the hand-over to the scene's post is still one Zéro, never a cut; it fades as the scene's own barge
  takes over. No `travel`: the street ride, unchanged. New place pictures (`ART`): `ecluse`, `marche`, `balance`.
- The kinds below are `bookless` (they write nothing in the instruments of functions): no rail. The walk's layout
  checks (`e2e/tunable-world.mjs › fits`) also read `.lk-root`, `.sc-root` and `.mt-root`.
- **Zéro is drawn the way he travels — « be logical »** (owner, 2026-12-04: « when the robot uses a taxi he will not
  use the scooter, when he enters the kitchen he also leaves it »). `ZeroRider` takes `mount` (`parts.jsx › MOUNT`):
  `scooter` (the street, the default), `foot` (two legs; `spin` swings them: a barge's deck, a market, a kitchen, a
  pavement), `seat` (his body only, inside a vehicle the place draws). A post says its own (`data-tw-mount`).
  `place.travel` chooses the ride: none — the street on his scooter; `'boat'` — on his barge, ON FOOT; `'walk'` — the
  street on foot; `'taxi'` with `place.car` (a tint) — seated in a taxi (`parts.jsx › Taxi`, the very car the `meter`
  scenes draw). Where the post stands another way he changes at the hand-over: out of a vehicle FIRST (the taxi stays
  at the kerb and leaves with the land, he walks to his post), into one LAST. `Ride` computes everything on his
  origin (x, the line of his feet, scale), which no way of standing moves. In a story lesson every place after the
  first vehicle says its `travel`: he never gets his scooter back by default.
- **The place is the whole screen** (owner, 2026-12-04: « the whole screen must look like a road in the city », not a
  box in the middle; « use this logic wherever possible »): `registerScene(kind, mount, { bleed: true })` — the
  scene's element is the stage's whole width (still 478 high) and the frame's backdrop takes the kind's sky above it
  and its ground under it (`data-tw-bleed="<kind>"` on `.tw-app`; the kind's CSS sets `--tw-wall` and `--tw-floor`
  there, light and dark). `lock`, `scale` and `meter` bleed; a kind that bleeds draws its background across its whole
  measured width. `bleed` may be a function of the spec that names the backdrop (`meter`: `'meter'` for a street or
  a kitchen, `'meter-green'` for a trail or a park). `place.land: 'meadow'` makes the ride a path through a meadow
  (`tw-ride__path`) instead of a street: a hike. The function chapter's kinds (`blackbox`, `flow`, `ride`, `rhythm`) keep their rail and their box.

### The kind `lock` — « L’écluse » (`tunable/lock/`, 2026-12-04)

- A canal lock seen from the side: two basins and the gate between them; each basin's level is `a·x + b` after x
  minutes (a tap fills it, a sluice empties it); Zéro is ON HIS BARGE in the left basin, on foot, it floats on the water; the
  keeper stands on the quay and says each basin in words. Under the basins, ONE clock line in minutes.
- `spec = { kind: 'lock', unit?, keeper?, goals: [{ kind: 'try' | 'meet' | 'write', pool: [[a1, b1, a2, b2], …], need?,
  battery?, once?, span?, step?, until?, intro?, again?, ask?(nums), evidence?(nums), values?(his) }] }`.
  - `try` (2026-12-06): FREE EXPLORATION — nothing asked, nothing wrong. The plates are written; he plants his flag on
    ANY minute (dragged, ◂ ▸, ↑ ↓, digits) and launches, `need` DIFFERENT minutes (default 3): time runs to his flag and
    holds, the two levels become a row of HIS TABLE on the quay, under the keeper's words (minute, à gauche, à droite;
    `lock.js › addTry`). No miss, the same lock stays (its water back at the start, his flag where he left it); a minute
    run twice is not run again, no launch spent (`triedWords`). If his minute happens to be the meeting the gate opens
    and the barge sails through — never required, nothing says which minute it is. `checkLock` lets it only OPEN a
    place (goal 0), on ONE lock, with no `once` and no `evidence`, on a clock line with at least `need` minutes.
  - `meet`: the plates are written (the two expressions). He plants HIS FLAG on the minute he announces (dragged,
    ◂ ▸, ↑ ↓, digits); the formula line asks « 3x + 2 = x + 10 pour x = 5 ? ». Launch: time runs, the water moves; at
    his flag time HOLDS: equal levels → a gold line, the gate sinks, the barge sails through; else each level keeps its
    violet line, the gap is measured on the gate, which stays shut — never the minute that was right — and OTHER basins
    are dealt.
  - `write`: the plates are HIS (two numbers each: « dm par minute », « dm au départ »; ↓ under zero for a basin that
    empties). The launch runs `until` minutes; a violet mark follows what his plates announce and parts from the water
    where they do not say it (`lock.js › writeOutcome`: the first basin and minute).
  - `once`: one launch. A `meet` meeting must be `unguessable(m, { min: 10 })`; `values` maps his four plates to what
    the claim builder reads (`numbersOf` carries three numbers).
- `meet` is no longer on any road (2026-12-06: the lock of lesson D asked the solution the market asks); the kind keeps
  it, with its tests.
- `lock.js` (pure, `lock.test.js`: `levelOf`, `meetOf`, `exprTex`, `calcTex`, `outcomeAt`, `runWords`,
  `writeOutcome`, `writeWords`, `addTry`, `triedWords`, `checkLock`), director `director.js`, view `LockScene.jsx`, `lock.css`.

### The kind `scale` — « La balance du marché » (`tunable/scale/`, 2026-12-04)

- A market stall and its two-pan balance: SACKS that all weigh x (marked x) and one brass weight per pan; the balance
  in equilibrium IS the equation `a·x + b = c·x + d`. Zéro stands at the stall ON FOOT (he has landed and walked there); what is
  taken off a pan lies on the table under it; his handles are on the front of the table.
- `spec = { kind: 'scale', unit?, seller?, goals: [{ kind: 'even' | 'solve' | 'check', pool, need?, battery?, once?,
  intro?, again?, ask?(nums), evidence?(nums) }] }`.
  - `even` (`[a, b, c, d, ds, dk]`): the seller has taken ds sacks and dk kg off the LEFT pan and holds the beam; he
    takes what he chooses off the RIGHT pan; « Lâcher ▸ » lets the beam go: level, or it tips (any gesture of the same
    weight keeps it level — the world decides, `scale.js › outcomeOf`).
  - `solve` (`[a, b, c, d]`): he takes the same sacks and the same kilograms off BOTH pans (the formula line shows the
    equation that remains, asked at HIS weight), announces what one sack weighs; « Peser ▸ » clears the pans and weighs
    ONE sack against his kilograms.
  - `check` (`[a, b, c, d, n]`): a customer says a sack weighs n kg; he announces what EACH pan then carries; the
    launch marks every sack with n and each pan shows its kilograms — a solution or not is what the beam does.
  - A wrong announcement is run, Zéro says HIS numbers only (`runWords`), other numbers are dealt.
- `scale.js` (pure, `scale.test.js`), director `director.js`, view `ScaleScene.jsx`, `scale.css`.

### Lesson D: `mettre-un-probleme-en-equation` (« Jouer » opens it since 2026-12-04, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

« Du canal au marché »: the warm-up, then « L’écluse » (`travel: 'boat'`; `try` ×3 minutes, `write` ×2, one-launch `write` →
🗝 traduire), « Le marché » (`travel: 'walk'` from here on; `even` ×2, `solve` ×2, one-launch `solve` → 🗝 resoudre), « La pesée de contrôle »
(`check` ×2, one-launch `check` → 🗝 verifier), each followed by its lesson window (the yard's statements, an example
from the place), then the carnet, the brevet challenge, the fiche. `world/places.js › ROAD`; the island stays at
`?monde=ile` (its own save slot). Walk: `e2e/lessons/mettre-un-probleme-en-equation.tunable.mjs` — the walk reads the
keeper's words and counts what is on the pans, never the lesson's answers.

Until 2026-12-06 the lock opened on `meet` ×2 — plant the flag on the minute the two levels are equal, i.e. the SOLUTION
of `a1·x + b1 = a2·x + b2`, the very unknown the market's `solve` asks. Rebuilt on lesson A's rule **one unknown per
place** (the owner's remark: « all the manipulations are the same, just the subject is different »):
`places.test.js › one unknown per place` compares the goal FAMILIES (`['write']`, `['even', 'solve']`, `['check']`); a
`try` is free exploration, no family, allowed only as goal 0.

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « L’écluse » | THE EQUATION: each basin written with x, equal levels (P1) | before: `meet` ×2, `write` ×2, one-launch `write`; now: `try` ×3 (free), `write` ×2, one-launch `write` → 🗝 traduire | he runs three minutes of his choice on a written lock (flag dragged, keys, digits), his table keeps the two levels; then he writes the plates from the keeper's words |
| « Le marché » | THE SOLUTION, the same taken off both pans (P2) | unchanged: `even` ×2, `solve` ×2, one-launch `solve` → 🗝 resoudre | he takes off the pans, then announces the weight of a sack |
| « La pesée de contrôle » | THE CHECK of a value, each member computed (P3) | unchanged: `check` ×2, one-launch `check` → 🗝 verifier | he announces what each pan carries for the customer's value |

Removed: `ECLUSE.meet` (four locks). Added: `ECLUSE.try` — ONE lock, the lesson window's example `3x + 2 = x + 10`, so
the lock he has just explored is the one stated. The lock's bravo now ends « La porte s’ouvre quand les deux niveaux
sont égaux : c’est l’équation »; its key, lesson window and the market and control places are unchanged.

### The kind `meter` — « Le compteur » (`tunable/meter/`, 2026-12-04, NOT played by the owner)

- A thing that COUNTS as he goes: a taxi's meter (kilometres → euros) or a kitchen scale under a bowl (ladles → grams).
  Each line is `a·x + b` (b = 0: a linear one). `setting: 'taxi'`: a street, a ruler in kilometres, sign A and flag B,
  one car per line — Zéro SITS in the car when there is ONE line (`mount="seat"`, no scooter); two lines are two cars on two lanes and he watches from the pavement, on foot. `setting:
  'kitchen'`: a counter, the scale and its screen, the bowl, the flour and the ladle, Léa beside it, Zéro at his post on foot.
  On the right, what he gathers: a TABLE (one row per x he tried, the last seven) and a GRAPH (one line per tariff; once
  he has seen the two lines cross, the two zones where each is the lower are tinted).
- `spec = { kind: 'meter', setting: 'taxi' | 'kitchen', span, host?, lines: [{ name, label, tint, a, b }] (one or
  two), goals: [{ kind, line?, pool?, need?, battery?, once?, secret?, until?, intro?, again?, ask?(nums, T),
  evidence?(nums, T) }] }`. The goals:
  - `try`: he sets x and launches; the meter runs; a row is written. `need` DIFFERENT x.
  - `write` (pool `[[a, b]]` optional): he writes the tariff's two numbers; the launch runs `until`: a violet mark
    follows what HIS numbers announce and parts from the meter where they do not say it.
  - `price` (`[[x]]`): he announces what the meter will read at x; `reverse` (`[[y]]`): he announces the x that gives y.
  - `meet` (pool `[[a1, b1, a2, b2]]` optional): he announces the x where the two lines read the same; `best`
    (`[[x]]`): he picks the lower line at x.
  - `ratio` (2026-12-06, pool `[[a, 0]]` as `write` deals them, `at(nums) → x`): a person SAYS one pair — the
    duration x and what the meter shows then, y = a·x (`saidOf`). The unknown is the CALCULATION « a = ☐ ÷ ☐ »:
    the two numbers said are CHIPS in the person's bubble (`ask` carries `{x}` and `{y}` where they sit); he carries
    each into a hole of his line on the bar (`hand.js › handOf`; a chip can be taken out or moved to the other hole,
    `notate.js › dropIn`, holes `in` ÷ `out`; a chip tapped goes to the first empty hole); keys: ← → lay the two
    numbers one way, then the other, ⌫ empties the line. As soon as both holes are full the line shows the quotient
    HIS holes give (`ratioTex`: « 480 ÷ 6 = 80 », « 4 ÷ 280 ≈ 0,0143 » — four decimals at most, « ≈ » when rounded)
    and the lever is ready. The launch walks at HIS pace (his quotient) for the duration said; the pedometer shows
    what that pace gives (decimals on a widened screen); right → the row is written in the table; wrong → « À ce
    pas, en 6 min, tu parcours 0,075 m, pas 480 m. » (never the right quotient), and another person comes. Evidence
    values `[his quotient, or −1 when it is not whole]`. `checkMeter` THROWS on an empty pool, a missing `at`, a meter
    that does not start from 0 (one pair), a pair whose quotient is not exact, a pair x = y (inverted, it would give
    the same), a bubble without its two chips, a setting without `words.ratio` (today: `trail`). `state()` exposes
    `said`, `holes`, `quotient`.
  - `ratio` with `pairs: 2` (2026-12-06, « La cabine mystère » of `fonction-affine`; pool `[[a, b]]`, any whole
    a ≠ 0 and a start b from 0 to 999, `at(nums) → [x1, x2]`): a person SAYS TWO readings — four chips `x1` `y1` `x2`
    `y2` in the bubble (`ask` carries `{x1}` `{y1}` `{x2}` `{y2}`); `M.said` is `[x1, y1, x2, y2]`. The goal has
    STAGES (`stageOf`, `M.stage`): **`a`** — he carries the four chips into « a = (☐ − ☐) ÷ (☐ − ☐) » (holes `n1`
    `n2` `d1` `d2`, `layIn`: a chip laid where another sits makes the two holes swap; dragged out, a hole empties; a
    chip tapped goes to the first empty hole); keys: ← → go from hole to hole, ↑ ↓ lay the next / previous FREE chip
    into the hole in focus (gold), ⌫ empties it. The launch puts the cabin at the first reading and runs it at HIS
    quotient to the second (`outcomeOf` → `{ from: x1, base: y1 − q·x1, q, ys }`); right → « À ce rythme, de 2 s à
    5 s, l’altimètre passe de 14 m à 23 m : exactement la seconde mesure ! » and the goal goes to **`b`** on the same
    readings (`G.then` is said); wrong → « … passe de 14 m à 15 m, pas 23 m. » (never the right a), another pair of
    readings. **`b`**: his line stays, the bar reads « h(x) = 3x + [b] »; b is TYPED (digits, ONE decimal comma —
    the frame's `onKey('comma')` —, two decimals at most, ⌫; − + beside the field, held they repeat; ↑ ↓ ±1). The
    cabin starts from HIS b at the pace found; right → both readings are written in the table with the start (0 ;
    b), a gem; wrong → « En partant de 10 m, au bout de 2 s, l’altimètre affiche 16 m, pas 14 m. », another pair.
    A `once` goal is stage **`both`**: the four holes and b, one launch; a miss says what his numbers gave at both
    readings. No minus key: the lesson's starts are all above the ground (`checkMeter` refuses b < 0 here). The
    cabin is hidden and Zéro watches from the pavement until it runs (as in `signs`); the tower's meter screen widens
    for decimals. Evidence `[his quotient or −1, his b or −1]`. `checkMeter` THROWS on an empty pool, a missing
    `at`, readings that are not 0 < x1 < x2 ≤ span (a reading at 0 would say b), four numbers said that are not all
    different, a coefficient no right arrangement gives, ANY other arrangement of the four chips that gives the
    coefficient (only the two right ones: the same differences, both turned round — e.g. from 11 m, 2 m a second,
    read at 1 s and 4 s is refused), a bubble without its four chips, a setting without `words.ratio.start` (today:
    `lift`). `state()` exposes `stage`, `holes` (the four), `quotient`, `his.b`.
  - `tool` (2026-12-06, « La cuisine de Léa » of `modeliser-avec-une-fonction`; ONE line; `table: [x, …]` the rows of a
    table GIVEN, `grid` the graph's graduation of values; pool `[[y, case]]`): the formula is SAID (the formula line
    shows it, never `secret`); the table is filled from the start (its points draw the line) and the graph carries FINE
    gridlines — one per unit of x (`[data-mt-xgrid]`), one per `grid` of values (`[data-mt-graph]` carries
    `data-mt-grid`). The person asks for the x that makes the meter display y. The unknown is THE TOOL, and the choice
    is the gesture (`his = { tool, row, pt, calc }`, tool 1 the table, 2 the graph, 3 the calculation, 0 none yet): **the table** — he taps a row (`[data-mt-row]`), or ← →
    walk the rows; **the graph** — he drags the READING POINT along the line (`[data-mt-pt-hit]`, `hand.js`, whole
    units), or ← → move it by one graduation; a dashed guide goes to both axes; it is exact only where the line
    crosses a gridline (`onGrid`: a whole x whose value is a multiple of `grid`), elsewhere the bar and the formula line
    say « x ≈ 7 »; **the calculation** — he TYPES x on the bar's field (digits, one decimal comma, ⌫; a digit takes the
    calculation in hand; « ⌨ tape le nombre »). ↑ ↓ change the tool (buttons `[data-mt-tool]`); the tool in hand
    lights its object (gold border). Judgement (`outcomeOf`): right AND exact — a table without a row for y (« Ton
    tableau n’a pas de ligne pour 550 g. ») and a point between two graduations (« … ton point est entre deux
    graduations : tu lis environ 7 louches, pas une valeur exacte. ») pour NOTHING (`still`: the scale shows « – – »,
    whatever x he chose, so a miss never tells whether his x was right); a wrong row, a wrong point on a graduation, a
    wrong number typed are poured (« Avec 5 louches, la balance affiche 400 g, pas 460 g. »). Never the right x, never
    which tool was right; a right answer by a slower tool is accepted. A right answer calls `ctx.lived({ x, y, tool })`
    for the lesson window; evidence values `[his x, or −1 when his tool gave none]`. `caseOf` gives the quickest exact
    tool (1 a row, 2 a graduation not in the table, 3 the calculation alone); « Démo ▸ » (`winOf`) answers with it.
    `checkMeter` THROWS on two lines, a table of fewer than 2 or more than 7 rows, rows not whole or off the span, a
    `grid` that does not divide the value axis or draws more than 20 gridlines, a graph exact at EVERY whole x, a
    question that is not `[y, 1 | 2 | 3]`, an x that is not whole or off the span, a `case` that is not the one the
    table and the graph give (a « table » question absent from the table, …), a pool that lacks one of the three
    cases, a one-launch question the table or the graph holds or whose x is guessable. `state()` exposes `his`, `grid`,
    `run.still`, `run.tool`.
  - A wrong announcement is RUN and the host says HIS numbers only (`runWords`); a goal with a pool deals other
    numbers, a goal without one keeps the same meter. `once`: one launch. A `reverse` whose formula is not `secret`
    (a tariff SAID) shows the formula on the formula line, then the equation it gives.
- `meter.js` (pure, `meter.test.js`: `priceOf`, `limitsOf`, `setHandle`, `tariffsOf`, `bestOf`, `outcomeOf`, `winOf`,
  `askTex`, `holdTex`, `runWords`, `topOf` — the graph's top is 1, 2, 4, 6, 8 or 10 times a power of ten —, `addRow`,
  `nextIndex`, `askedX`, `onGrid`, `caseOf`, `toolReady`, `checkMeter`), director `director.js`, view `MeterScene.jsx`, `meter.css`. Bookless. New place pictures
  (`ART`): `taxi`, `taxis`, `cuisine`. The walk's layout checks also read `.mt-root`; a number of four digits or more
  is grouped by thousands (`MeterScene.jsx › plain`).
- Two more settings (2026-12-04, `meter.js › SETTINGS`: layout, units, the reader's name, the launch word):
  `'trail'` — a hike: no car, Zéro WALKS (`mount="foot"`), his pedometer over his head (minutes → metres), the ruler in
  minutes, and the person who speaks (`host`) walks WITH him, one step behind (`[data-mt-host]`); `'fountain'` — a
  park's tap over his can on a gauge (seconds → centilitres), the kitchen's bench layout.
- Three options of a goal for LINEAR functions: `linear: true` on a `write` — ONE number, the one in front of x
  (`handlesOf`; `checkMeter` refuses it on a meter that does not start from 0 or on a test shorter than 2 units); a
  wrong linear formula is compared with the meter at the END of the test (`outcomeOf(…, { linear })`), never after one
  unit, where the meter would show the coefficient itself. `draw: true` on a `price` — the number he announces is a
  POINT he places on the graph (`[data-mt-his]`), with the dashed line from the origin through it. In a scene that
  has `draw` goals the meter's own line is NOT given by his first tries: it is drawn once he has placed, rightly, a
  point other than the origin (`M.traced`). The test of a formula writes its row in his table: choose `until` so that
  it is never an x a later goal asks about.
- The walk's helpers of this kind are shared: `e2e/lib/tunableMeter.mjs` (`setHis`, `rowsSeen`, `tariffOf`, `announce`,
  `once`, …).

### Lesson E: `modeliser-avec-une-fonction` (chapter « Fonctions linéaires et affines », built 2026-12-04, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

« En route pour la fête » — the owner's own story: the warm-up, the four places below, each key place followed by its
lesson window, then the carnet, the brevet challenge, the fiche. Until 2026-12-06 three places opened with the same
routine and shared their goals: the blue taxi, the green taxi and the kitchen all WROTE a formula (`write`), the blue
taxi and the kitchen both announced a value (`price`), the green taxi and the kitchen both found an x for a value
(`reverse`) — and the kitchen's key, « la clé du bon outil » (P3), was never chosen by the hand. Rebuilt on lesson A's
rule; `places.test.js › one unknown per place` compares the goal FAMILIES (a `try` is free exploration, allowed only as
goal 0 — as in `pourcentage-d-evolution`): `['write']`, `['reverse']`, `['meet', 'best']`, `['tool']`.

| Place | The unknown | Before → after | What his hand does |
|---|---|---|---|
| « Le taxi bleu » (`2x + 5`) | THE FORMULA (P1) | `try` ×3, `write`, `price` ×2, one-launch `write` → `try` ×3, `write`, one-launch `write` → 🗝 formule | he rides distances he chooses (his table fills), then types the two numbers of f(x); the night tariff from the driver's words in one launch |
| « Le taxi vert » (`3x`) | THE DISTANCE a sum pays for, the tariff SAID | `try` ×3, `write`, `reverse` ×2 → `reverse` ×2 (no key) | the driver says « 3 € par kilomètre, sans prise en charge », the formula line shows g(x) = 3x; he types the distance, the taxi rides it |
| « Quel taxi choisir ? » | THE COMPARISON (P2) | unchanged: `try` ×4, `meet`, `best` ×3, one-launch `meet` → 🗝 comparer | he types where the two meters agree, clicks the cheaper taxi |
| « La cuisine de Léa » (`30x + 250`) | THE TOOL (P3) | `try` ×3, `write`, `price`, `reverse` ×2, one-launch `reverse` → `tool` ×3, one-launch `tool` → 🗝 choisir | Léa says her formula; her table (0, 2, 4, 6, 8 ladles) and her graph (gridlines 1 ladle × 50 g) are given; he answers through a row, the reading point, or the calculation typed |

The kitchen's data (`CUISINE`): questions `[550, 2]`, `[460, 3]`, `[370, 1]`, `[700, 2]`, `[520, 3]`, `[430, 1]` (the
graph is exact at 0, 5, 10, 15 ladles only) and the one launch `[610, 3]`, `[640, 3]`, `[670, 3]` (12, 13, 14 ladles:
only the calculation). Its lesson window still states P3 (the yard's `k3`); « Ton exemple » says the tool of his last
right answer (`ctx.lived`), e.g. « … tu as choisi le calcul : 30x + 250 = 640, donc 30x = 390 et x = 13. ». Removed:
`TAXI.price`, `CUISINE.price`, `CUISINE.reverse`, the green taxi's `try` and `write`, the kitchen's `try`, `write`,
`price` and `reverse`. Keys, ids, the other lesson windows, warm-up, carnet, brevet, fiche are unchanged. Built by the
lesson compiler (`lesson.blueprint.mjs`, `bank.blueprint.mjs`: 50 sheets) plus `world/yard.js`, `world/places.js`,
`world/waves.js`. The taxis' prices are the ONE money context of the lessons: the owner asked for it himself. NOT
written: the class board (`board/script.js`, `board/memo.js`) — the pack has no `board`. Walk:
`e2e/lessons/modeliser-avec-une-fonction.tunable.mjs` (`--chapter=organisation_gestion_donnees_fonctions`): it reads the
table's rows, the host's words and the graduations of Léa's graph, never the lesson's answers. At the green taxi it
checks the place opens on its question (empty table, g(x) on the formula line). In the kitchen: a wrong tool first (a
row of the table, which has no row for that display: nothing poured), the reading point dragged BETWEEN two
graduations (« environ »: nothing poured), then each tool right once — the table by ↑ ↓ ← →, the graph by the keys on
a graduation, the calculation clicked and typed —, a dark picture, the one launch typed (a digit takes the
calculation in hand), and « Ton exemple » says « tu as choisi le calcul ». 1395 checks, 0 FAIL at 1366×768 on 2026-12-06 (one run of three had 1 FAIL on the ride to « fiche », a frame without Zéro — a place this change does not touch). He travels as the story says: on foot to the rank (`walk`), by the blue taxi to B (`taxi`, `car:
'blue'`), by the green one to C, then on foot to the kitchen and to the last places.

### Lesson F: `fonction-lineaire` (chapter « Fonctions linéaires et affines », built 2026-12-04, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

**Since 2026-12-06 the lesson OPENS in « Ligne Express » (`ligne-express`, the section of that name); this road is kept at
`?monde=randonnee`.**

« La randonnée au lac » — ONE story, on foot from the first place to the last (`travel: 'walk'`, `land: 'meadow'`),
every meter starting from 0. Until 2026-12-06 every place opened with the same routine (`try` → `write` the
coefficient → `price`): the owner's remark on lesson A (« all the manipulations are the same, just the subject is
different ») applies here too. Rebuilt on lesson A's rule — four places, four unknowns, four gestures. The four
places stay scenes of the kind `meter` (ONE story, ONE director), so `places.test.js › one unknown per place` compares
the goal FAMILIES they play (`price` with `draw` is the family `price:draw`), not the scene kinds:

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « La fontaine » (`fountain`, `15x`) | THE FORMULA: the one number that multiplies x | `try` ×3, `write` linear, one-launch `write` on another tap → 🗝 lineaire | he fills his can for durations he chooses (his table fills), then types the coefficient of f(x) = ax; the fountain compares it with the gauge |
| « Le sentier » (`trail`, `52x`) | THE LINE: the point he places, the line from the origin through it | `price` + `draw` ×3: the start (the origin), two points, a one-launch point → 🗝 droite | Lina SAYS his pace (« Tu avances de 52 m chaque minute », the formula line shows d(x) = 52x); he places a point by typing its ordinate, the line from the origin through it is drawn, the walk says whether the pedometer falls on it |
| « Les marcheurs » (`trail`, `WALKERS`) | THE QUOTIENT that gives the coefficient: which number is divided by which | `ratio` ×2 (another walker after a miss), one-launch `ratio` → 🗝 coefficient | he carries the two numbers a walker says (chips in the bubble) into « a = ☐ ÷ ☐ », or lays them by ← →; he walks at HIS pace for the walker's duration |
| « Le refuge » (`kitchen`, `40x`) | THE INPUT: how many ladles for a mass, the situation modelled in his head | `reverse` ×2, one-launch `reverse` → 🗝 modeliser — all `secret` | Inès SAYS the situation (« Chaque louche pèse 40 g, et la balance part de zéro »), never its formula; he types the number of ladles, the flour is poured |

Removed: the fountain's `price` (`SOURCE.price`), the trail's `try` and `write`, the walkers' `write` ×2, the hut's
`try`, `write` and `price` (`CREPES.price`). Keys, lesson windows, bravos, numbers and one-launch evidence are
unchanged (the walkers' evidence is his quotient when it is whole, else −1). The trail, the walkers and the hut open
on an EMPTY table (no try before): it fills with the points he places, the walkers' distances he matches, the
ladles he pours. Then the carnet, the brevet challenge (a pump and its basin), the fiche. Four keys in the order of
the story (P1, P2, P4, P3). Built by the lesson compiler (`lesson.blueprint.mjs`, `bank.blueprint.mjs`: 50 sheets)
plus `world/yard.js`, `world/places.js`, `world/waves.js`; `world/places.test.js` recomputes every number unit after
unit. No money context. NOT written: the class board. Walk: `e2e/lessons/fonction-lineaire.tunable.mjs` — in each
place a wrong try first; at the walkers the two numbers inverted by the mouse first, then right by the mouse (a chip
moved from one hole to the other, one carried out) and by the keys — 1395 checks, 0 FAIL at 1366×768 on 2026-12-06.

### Lesson G: `fonction-affine` (chapter « Fonctions linéaires et affines », built 2026-12-05, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

« La tour panoramique » — ONE story, on foot from one lift of a tower to the next (`travel: 'walk'`). It brought to the
kind `meter` (all in `tunable/meter/`):
- **the setting `lift`** (layout `tower`, drawn by `Tower.jsx`; bleed backdrop `meter-tower`): a tower seen from the
  side, its glass shaft, a vertical ruler of heights in metres, the ground and what is UNDER it, the keeper on the
  pavement. The cabin's floor is at the height its altimeter displays. The cabin is as tall as a person: Zéro rides in
  it on foot, at the size he has on the pavement (owner, 2026-12-04: « the robot is too small here »).
- **a value axis that goes under 0**: `rangeOf(T, span) → { lo, top, ticks }` (round steps, 0 among them; the graph's
  x axis is drawn at the value 0, `data-mt-zero`), and `towerOf(range) → { lo, top, marks }` (the tower keeps the street
  on screen: above the ground, half as much again as what is under it). Negative numbers are written with a real minus.
- **the goal `signs`** (`pool: [[a, b], …]`, a and b not 0, of any sign; `until`): the LINE of that cabin is given on
  the graph and nothing else; he announces two things with two words each — where it starts (« au-dessus du sol » /
  « sous le sol »: the sign of b) and which way it goes (« monte » / « descend »: the sign of a) — buttons
  `[data-mt-sign]`, or ↑ ↓ to choose and ← → to change announcement. Nothing runs before both are chosen. He watches
  from the pavement; the cabin shows only once it runs. A wrong announcement is run, and another cabin is dealt.
- `draw` is now allowed on an affine meter: the dashed line goes from the point of the start (0 ; b) through HIS point.

Its road since 2026-12-06 — rebuilt on lesson A's rule **one unknown per place** (until then the glass lift and the
panoramic one both opened with the routine `try` → `write` → `price`, and the mystery cabin wrote a formula too).
All four places stay scenes of the kind `meter` (ONE story, ONE director), so `places.test.js › one unknown per place`
compares the goal FAMILIES they play (`price` with `draw` is the family `price:draw`):

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « L’ascenseur de verre » (`3x + 12`) | THE FORMULA h(x) = ax + b (P1) | `try` ×3, `write` with two numbers, one-launch `write` from the keeper's words on another lift → 🗝 affine | he rides for durations he chooses (his table fills), then types the two numbers; the tower compares his formula with the altimeter |
| « Le panoramique » (`4x + 6`) | THE LINE from two points (P2) | `price` + `draw` ×3: the start — on the axis of ordinates, NOT the origin —, two points, a one-launch point → 🗝 droite | the keeper SAYS its formula (« Celui-ci part d’un palier à 6 m et monte de 4 m chaque seconde », the formula line shows h(x) = 4x + 6); he places a point by typing its ordinate, the line from the start through it is drawn |
| « Le parking » | THE SIGNS of a and b from the line's look (P3) | `signs` ×3 then one launch; each pool holds the four cases → 🗝 signes | he picks two words: where the cabin starts, which way it goes |
| « La cabine mystère » (`MYSTERE`, `TIMES`) | THE EXPRESSION BY CALCULATION from two readings (P4) | two-pair `ratio` ×2 (stage a, then stage b), one-launch two-pair `ratio` (both) → 🗝 calcul | the keeper says two readings, never at 0 s (four chips); he carries them into « a = (☐ − ☐) ÷ (☐ − ☐) » (or ← → ↑ ↓), the cabin runs at HIS pace from the first reading to the second; then he TYPES b, the cabin starts from HIS b |

Removed: the glass lift's `price` ×2 (`VERRE.price`), the panoramic lift's `try` ×3 and `write`, the mystery cabin's
`write` ×2; with them the test « the test of a formula never writes in his table a row he is asked about next » (no
place both tests a formula and asks a value any more). The readings of the cabin `[2, 11]` moved from 1 s / 4 s to
1 s / 5 s: at 1 s and 4 s another arrangement of the four chips also gives 2. Keys, lesson windows, bravos and
evidence are unchanged. Each key place is followed by its lesson window, then the carnet, the brevet challenge (a
tank and its pump), the fiche. Built by the lesson compiler (`lesson.blueprint.mjs`, `bank.blueprint.mjs`: 50 sheets)
plus `world/yard.js`, `world/places.js`, `world/waves.js`; `world/places.test.js` recomputes every number second after
second. No money context. NOT written: the class board. Walk: `e2e/lessons/fonction-affine.tunable.mjs` (it reads the
keeper's words for the panoramic formula, the line on the graph to announce the signs, and the keeper's two readings
to find a and b): at the mystery cabin a wrong pace first (the seconds over the metres, by the mouse), then right by
the mouse (a chip moved between holes, one carried out), a wrong start typed, then right by the keys with a decimal
comma tried and taken back, and the one launch. The walk helper `tries` lives in `e2e/lib/tunableMeter.mjs`, shared
with « Lesson F ».

### The kind `percent` — « La machine à pourcentage » (`tunable/percent/`, 2026-12-05, NOT played by the owner)

A PRINTING MACHINE that enlarges or reduces a poster by a percentage: a poster of x cm goes in, the machine prints it
t % wider (t > 0) or narrower (t < 0) — which is multiplying its width by 1 + t/100. Everything is counted in
HUNDREDTHS (`c = 100 + t` is the multiplier), so no number is rounded. Files, as for `meter`: `percent.js` (pure,
tested), `director.js` (the state and what happens), `PercentScene.jsx` (the drawing), `percent.css`, `index.jsx`
(`registerScene('percent', …, { bookless, bleed })`). It reuses the `meter` shell classes (`.mt-root`, `.mt-table`,
`.mt-bar`, `.mt-num`, `.mt-choice`, `.mt-ask`).

`place.scene = { kind: 'percent', machine: { t }, host?, goals: [GOAL, …] }` — `checkPercent(spec)` throws on data the
scene cannot play (a print wider than the wall, `WALL` = 180 cm; a width fed over 150 cm; a `result` that is not a
whole number of cm; a one-launch goal with one question).
- `{ kind: 'try', need }` — he chooses the width he feeds (steps of 10 cm) and prints; each print is a row of his
  table (« départ », « imprimée »). The same width twice counts once.
- `{ kind: 'coef', at }` — « this machine multiplies the width by … »: he sets HIS multiplier; the test prints a poster
  of `at` cm and lays HIS multiplication over the print (a dashed frame, `[data-pc-his]`). The same machine after a
  miss. With `pool: [[t, at], …]`: another machine each time, its label on its screen; another machine after a miss.
- `{ kind: 'result', pool: [[t, x], …] }` — he announces the width that comes out, before the print, ON THE POSTER
  (2026-12-06): right of the machine hangs HIS OUTLINE of the poster that will come out (dashed, `[data-pc-mine]`),
  starting as wide as the poster fed, under THE WALL'S RULER (0 to 180 cm, a tick every 10 cm `[data-pc-tick]`); he
  pulls its right edge (the knob `[data-pc-edge]`, `data-fl-held` while held; `tunable/hand.js › handOf`, `percent.js
  › widthAt`) or presses on the ruler; ← → move it by 1 cm (⇧ by 10), repeated while held; the number can be typed
  (« ⌨ tape le nombre »); the bottom bar's − / + stay as a second way on the same number. Entrée prints. A right
  announcement: the machine prints the real poster over his outline, the formula line shows HIS multiplication
  (« − 35 % : 80 × 0,65 = 52 »). A WRONG announcement shows NO real poster (it would read the right width on the
  ruler): the machine tries to print at HIS width — the poster that comes out is exactly as wide as his outline
  (`percent.js › drawnOf`, `[data-pc-print]`) — and refuses it (its lamp turns rose, a short shake
  `[data-pc-refused]`, the sound « miss »); no number of the real print is written anywhere (no row in the table,
  nothing under the poster, the formula line keeps his question); Zéro says what HIS width means (`hisCoefOf`, exact or « environ » with four decimals): « Tu annonces 60 cm :
  ce serait multiplier 80 cm par 0,75. La machine « − 35 % » ne multiplie pas par ce nombre. » — never the width that
  comes out, never the machine's multiplier. Every launch gives `ctx.lived({ t, x, y })` (the machine's own print),
  so a lesson window may take « Ton exemple » from it.
- `{ kind: 'label', pool: [[c], …] }` — A MACHINE THAT LOST ITS LABEL: its screen only shows its multiplier
  (« × 1,35 »); he announces whether the width « augmente » or « diminue » (`[data-pc-dir]`, or ↑ ↓) and by which
  percentage; nothing runs before both are set; the test prints a poster of 100 cm.
- `once: true` — ONE launch; `evidence(nums)` builds the claim from HIS values: `coef` → `[c in hundredths]`, `result`
  → `[y]`, `label` → `[dir (1 up, 2 down), t]`.
A MULTIPLIER IS TYPED THE WAY IT IS WRITTEN (the keyboard has no comma, `typeCoef`): « 1 », « 0 », « 8 » is 1,08;
« 0 », « 8 » is 0,8; a fourth digit, or a launch, starts another number. The buttons move it by 0,01 and by 0,1.
A wrong answer is RUN and never names the multiplier or the percentage he missed (`runWords`). The scene fills the
screen (bleed `percent`): the poster fed left of the machine, the print right of it, their rulers in cm, the table
top right, Zéro on foot by the machine at a person's size, the printer (a person) under the table. Handles for a
walk: `[data-pc-label="percent"|"coef"]`, `[data-pc-row]`/`[data-pc-y]`, `[data-pc-num="x|c|y|t"]`, `[data-pc-dir]`,
`[data-pc-out]`, `[data-pc-his]`, `[data-pc-mine]`, `[data-pc-edge]`, `[data-pc-tick]`, `[data-pc-ask]`,
`[data-pc-host]`; helpers in `e2e/lib/tunablePercent.mjs` (`edgeTo` pulls the edge by the mouse, the keys or the
digits).

### Lesson H: `pourcentage-d-evolution` (chapter « Fonctions linéaires et affines », built 2026-12-05, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

« L’atelier d’affiches » — ONE story, the print workshop of the school's exhibition, on foot from one machine to the
next (`travel: 'walk'`), no money anywhere. Its road: the warm-up (a percentage of a number, a product by a decimal, a
linear function), the three machines below, each key place followed by its lesson window, then the carnet, the brevet
challenge (the entries of a media library: + 15 % then − 20 % is × 0,92, 8 % less, not 5 %), the fiche.

Until 2026-12-06 the enlarger and the reducer played the SAME five goals (`try`, `coef`, `coef` pooled, `result`,
one-launch `coef`) with another label — the owner's remark on lesson A (« all the manipulations are the same, just the
subject is different ») applies. Rebuilt on lesson A's rule — three places, three unknowns, three gestures. The three
stay scenes of the kind `percent` (ONE story, ONE director), so `places.test.js › one unknown per place` compares the
goal FAMILIES they ask. A `try` is free exploration (no answer to be right or wrong: `checkPercent` refuses it a pool
or a one launch), so it is no family of the rule; the test lets it only OPEN a labelled machine (goal 0, at the
enlarger and the reducer):

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « L’agrandisseur » (« + 20 % ») | THE MULTIPLIER of an increase, 1 + t/100 (P1) | `try` ×3, `coef` (the same machine waits after a miss), `coef` pooled ×2, one-launch `coef` → 🗝 hausse | he feeds posters of the widths he chooses (his table fills), then sets the number the machine multiplies by, typed the way it is written; the test prints over HIS multiplication |
| « Le réducteur » (« − 20 % ») | THE WIDTH THAT COMES OUT of a reducing machine, x × (1 − t/100) (P2 applied) | `try` ×3, `result` pooled ×2, one-launch `result` → 🗝 baisse | after three free prints, he ANNOUNCES each print on the poster itself: he pulls the right edge of the outgoing poster's outline along the wall's ruler (← →, or the digits); a right width is printed over HIS outline; a wrong one comes out at HIS width and the machine refuses it — the real print is never shown |
| « Les machines sans étiquette » | THE PERCENTAGE read in a multiplier (P3) | `label` ×3, one-launch `label` → 🗝 taux | he picks « augmente » or « diminue » and types the percentage; a poster of 100 cm runs |

Removed: the enlarger's `result` (`HAUSSE.result`), the reducer's `coef` ×3 (`BAISSE.at`, `BAISSE.coef`). The
reducer's pool `BAISSE.result` changed (− 25 % of 80, − 5 % of 60, − 40 % of 50, − 15 % of 60: a percentage under 10
among them, as every pool of the road); its one launch keeps `BAISSE.once`, now announced as widths (52, 46, 42,
96 cm), its evidence is the width he announces (`numbersOf('baisse', [y])`). The reducer's key, its lesson window's
blocks (« Diminuer un nombre de t %, c’est le multiplier par 1 − t/100 ») and its numbers policy are unchanged; its
bravo and intros now tell « announce what comes out », and « Ton exemple » is HIS last print there (`ctx.lived`):
« Diminuer de 35 %, c’est multiplier par 1 − 35/100 = 0,65. Ton affiche de 80 cm est sortie à 80 × 0,65 = 52 ». Built by the lesson compiler
(`lesson.blueprint.mjs`, `bank.blueprint.mjs`: 50 sheets, decimal answers typed with a comma) plus `world/yard.js`,
`world/places.js`, `world/waves.js`; `world/places.test.js` recomputes every number one percent at a time. A written
answer that holds a multiplier makes its claim with `yard.js › countedOf` (the multiplier counted in hundredths:
`numbersOf` only takes whole numbers). NOT written: the class board. Walk:
`e2e/lessons/pourcentage-d-evolution.tunable.mjs` (it reads the machine's screen and his table, computes each
multiplier itself): 1425 checks green at 1366×768.

### The kind `screen` — « La salle de projection » (`tunable/screen/`, 2026-12-05, NOT played by the owner)

The projection room of a film club, across the whole screen (`bleed`, bookless). On the wall THE SCREEN in its frame
(8 m by 5 m): two curtains close it from the sides, the white canvas rolls down from the top; the IMAGE is what both
leave, and its area is width × height — a product he can SEE become zero when ONE of its two factors is zero. Right of
the frame the CONSOLE (what each motor reads, the area or the product), far right the table of his tries; Zéro stands
by the screen ON FOOT (he is indoors), the projectionist under the table. In a wide window (`ScreenScene.jsx › ROOM.wide`,
the usual 1366×768) the screen is drawn at 62 units a metre and Zéro one and a half times his size: nobody is tiny.

| File | What it holds |
|---|---|
| `screen/screen.js` | PURE: the handles of each goal (`HANDLES`, `RANGE`), the film cards (`CARD.common` « x² − kx », `CARD.squares` « x² − k² », `platesOf`), `factorsOf`, `zerosOf`, `outcomeOf`, `winOf`, the formula line (`askTex`, `holdTex`), Zéro's words (`runWords`), `checkScreen(spec)` — `screen.test.js` |
| `screen/director.js` | the goals played one after the other, the launch, the keys (← → between his handles, ↑ ↓, digits, ⌫), `state()` for the walks |
| `screen/ScreenScene.jsx`, `screen.css` | the room; handles for a walk: `[data-sn-num]`, `[data-sn-dims]`, `[data-sn-image="on|turned|out|idle"]`, `[data-sn-motor]` › `[data-sn-plate]`, `[data-sn-card]`, `[data-sn-row]`, `[data-sn-found]`; a `plates` goal: `[data-sn-shape]` (the rack), `[data-sn-holder]` › `[data-sn-holds]` (« x », « minus:7 »), `[data-sn-num="k1|k2"]`, `[data-sn-mine]` |

Six goals: `try` (he sets width and height, `need` DIFFERENT images), `dark` (put the image out in TWO different ways:
curtains shut, then canvas rolled up — shutting both is told and does not count), `area` (pool `[[w, h]]`: he announces
the area), `zero` (pool `[[a, b, c, d]]`: the motors read the plates « ax + b » and « cx + d » of ONE remote x; he
searches both values that put the image out — a search costs no miss, a negative size turns the image over), `solve`
(he announces both solutions; `card: true` hides the plates behind a film card, pool `[[type, k]]` — no lesson uses it
since 2026-12-06, the kind keeps it with its tests), `plates` (pool `[[type, k]]`, k 2 … 9; since 2026-12-06: the two
motors' plate HOLDERS on the console are empty, a RACK of three plate shapes — `x`, `x − ☐`, `x + ☐`, `screen.js ›
SHAPES`, each taken as often as needed — is on the bar; he carries a shape onto each motor with the hand (`hand.js`; a
plate carried onto the other motor swaps them, dropped elsewhere it leaves) or with the keys (← → the motor, ↑ ↓ its
shape, ⌫ erases a digit then empties the motor) and TYPES the number of each ☐ (digits, « ⌨ tape le nombre », no − / +);
his plates are `his.m1`, `his.m2`, `his.k1`, `his.k2`. With an empty motor « Tester » plays nothing and costs no cell.
The room multiplies HIS plates, writes HIS product developed beside the card (`[data-sn-mine]`, `developed`,
`polyTex`) and on the formula line (« x(x − 49) = x² − 49x ≠ x² − 49 »), compares card and plates for x = 1, 2, 3 and
marks the row where they part; a miss says « Tes plaques x et x − 49 donnent x² − 49x, pas x² − 49. » — never the right
plates nor the number missed; either order of the motors is right; after right plates the remote turns by itself and
the image goes out at the two values (the consequence, not asked). A one-launch `plates` pool must hold both cards
(`checkScreen`). Its claim counts each plate as one whole number — x → 0, x − n → 100 + n, x + n → 200 + n, the two in
increasing order (`platesCodes`, `cardCodes`) — for `numbersOf`). `once` + `evidence(nums)` seal a key in one launch. After a miss the room plays HIS numbers,
Zéro says what they did — never the value he missed — and another question is dealt. A battery has 1 to 8 cells
(`checkScreen` refuses more).

### Lesson I: `equation-produit-nul` (chapter « Résoudre des équations », built 2026-12-05, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `water-jets` on kit2d (walk `apps/web/e2e/water-jets.mjs`); the road described here is no longer reachable.**

« Le ciné-club » — ONE story, on foot through the club's projection room (`travel: 'walk'`), no money. It replaces the
lesson's island road (the island stays reachable at `?monde=ile`, `keep: { ile: 'riddle-isle' }`; `world/yard.js` is
unchanged). Its road: the warm-up; « L’écran » (`try` ×3, `dark`, areas announced ×3, one launch → 🗝 produit nul, P1:
a product is zero when one of its factors is zero, and only then); « La télécommande » (`zero` ×2, `solve` ×2, `solve`
with a coefficient « 2x − 8 » ×2, one launch → 🗝 résoudre, P2); « La carte du film » (`plates` ×3, one-launch
`plates` → 🗝 factoriser, P3: x² − kx = x(x − k), x² − k² = (x − k)(x + k)); each key place followed
by its lesson window, then the carnet (the five written answers of the yard), the brevet challenge, the fiche.
`world/places.js` holds the pools (`ECRAN`, `TELECOMMANDE`, `CARTE`), `world/places.test.js` recomputes every solution.
Claims with no new kind: `numbersOf` for the area, `rootsOf` for the two solutions. NOT written: the class board.
Walk: `e2e/lessons/equation-produit-nul.tunable.mjs` (it reads the console's plates and the card, finds the solutions
by trying every value of the remote; a wrong announcement first in each place: an area by a sum, a sign copied from
the plate; at the card, x and x − k² laid on two squares): 1351 checks green at 1366×768 (2026-12-06).

Until 2026-12-06 the card ended on `solve` (`card: true`) ×2 and a one-launch `solve`: he announced the two solutions
of the card — the very unknown, goal kind and gesture of the remote's `solve`. Rebuilt on lesson A's rule **one unknown
per place** (« all the manipulations are the same, just the subject is different »); `places.test.js › one unknown per
place` compares the goal FAMILIES (`['dark', 'area']`, `['solve']`, `['plates']`); `try` and `zero` are free
exploration (no answer wrong), no family, allowed only as goal 0 (`ecran`, `telecommande`).

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « L’écran » | THE PRODUCT w × h, zero with one factor zero (P1) | unchanged: `try` ×3 (free), `dark`, `area` ×3, one-launch `area` → 🗝 produit-nul | the curtains and the canvas (steppers, digits) |
| « La télécommande » | THE SOLUTIONS of (ax + b)(cx + d) = 0 (P2) | unchanged: `zero` ×2 (free search), `solve` ×2, `solve` with a coefficient ×2, one-launch `solve` → 🗝 resoudre | the remote's x, then the two values announced |
| « La carte du film » | THE FACTORISED FORM of x² − kx or x² − k² (P3) | before: `plates` ×3 (one stepper k, the form of the plates given), `solve` card ×2, one-launch `solve` card; now: `plates` ×3, one-launch `plates` → 🗝 factoriser | he carries plate SHAPES from the rack onto the two motors and types each number; the room multiplies HIS plates; right plates, and the remote puts the image out by itself |

Removed: `CARTE.solve`. `CARTE.plates` now six cards, two squares first (so that x and x − k² can be tried), never two
of a type in a row; `CARTE.once` unchanged, its evidence is now HIS plates (`numbersOf('factoriser', cardCodes(card))`,
before `rootsOf` of the two solutions). The card's key and lesson blocks are unchanged; its bravo and intros tell
« lay the plates »; « Ton exemple » is HIS last right plates there (`ctx.lived`: the card, his plates, then the two
values that put the image out). The walk lays the plates by hand and by the keys, x and x − k² on two squares first.

### The kind `screen`, SQUARE screen (2026-12-05, NOT played by the owner)

The same room with a frame of 9 m by 9 m (`checkScreen` sets `spec.square`; a place is square or is not): the remote
sets the SIDE, both motors read « x », the photo measures x × x — a negative setting turns it over and keeps its size,
so x and −x visibly give the SAME area. The console shows the area asked (`[data-sn-target]`) or the wall's equation
(`[data-sn-card]`); the table keeps « x, aire ». Goals: `zero` with `square: true` (pool `[[a]]`: he searches every
setting that gives a m²), `solve` with `square: true` (he announces both), `count` (pool `[[a]]`, a negative, 0 or a
perfect square: how many settings — the room tries every setting from −9 to 9; after a miss it shows no setting and
says only that the count is not his), `frame` (a is no perfect square: the positive solution between two settings in a
row; the room plays HIS two settings; the root sign is said by Zéro and the formula line, never inside the room's box —
KaTeX draws it with a very wide clipped picture the fit check refuses), `isolate` (pool `[[k, b, c]]`, k 1 … 5,
b ≥ 0, never k = 1 with b = 0, c ≤ 99 — `checkScreen`: k square photos and a strip of b m² cover c m², kx² + b = c;
since 2026-12-06 ONE unknown, what x² is worth, handle `['a']`, `his.a` null until he types). For `isolate` THE WALL
OF PHOTOS stands where the console was (`.sn-photos`, `[data-sn-wall="k,b,c"]`, `[data-sn-card]` its equation,
`[data-sn-photo]` each photo with `data-sn-shows` = his area, `[data-sn-strip]`, `[data-sn-cover]` what his photos
cover): he taps a photo (`director › photo(i)`, a sound) or keeps the one in focus and TYPES the area on it (digits,
⌫ back to empty, ↑ ↓; no − / +; the bar says « ⌨ tape le nombre »); every photo shows HIS area. With no number
« Couvrir » plays nothing and costs no cell. The launch covers the wall with HIS photos, then the strip, and writes
`k × a + b` (`coverTex`); a miss says « Avec des photos de 20 m², ton mur couvre 3 × 20 + 5 = 65 m², pas 53 m². »
(`wallWords` — never the right area, no setting played, the formula line keeps his number) and another wall is
dealt; a right area: the room sets the remote by itself on the two opposite settings (rows of the table) and Zéro
states them — the consequence, not asked. `ctx.lived({ wall })` after a right wall. `screen.js › targetOf`,
`solutionsOf`, `eqTex`, `coverTex`. The walks of both lessons share `e2e/lib/tunableScreen.mjs`.

### Lesson J: `equation-x-carre-egal-a` (chapter « Résoudre des équations », built 2026-12-05, ONE UNKNOWN PER PLACE since 2026-12-06, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `skate-park` on kit2d (walk `apps/web/e2e/skate-park.mjs`); the road described here is no longer reachable.**

« La soirée photo » — the film club shows the year's square photos on its square screen; on foot, no money. It
replaces the lesson's island road (kept at `?monde=ile`; `world/yard.js` unchanged). Its road: the warm-up; « L’écran
carré » (`zero` square ×2, `count` ×3, one launch → 🗝 combien, P1); « Deux réglages opposés » (`solve` square ×2,
`frame` ×2, one launch → 🗝 racines, P2); « Le mur de photos » (`isolate` ×3 — the area of ONE photo typed on the
wall —, one launch → 🗝 ramener, P3); each key
place followed by its lesson window (the first one's « Attention » is rewritten without the island's word « clé »),
then the carnet (five written answers), the brevet challenge, the fiche. Claims with no new kind: `numbersOf` (the
count; since 2026-12-06 also the wall: HIS typed area of one photo, `numbersOf('ramener', [(c − b) / k])`),
`squareRootsOf` (both solutions, at « Deux réglages opposés »). NOT written: the class board; a wall with NO
solution (x² + 9 = 0) is only in the lesson window and the written answers. Walk:
`e2e/lessons/equation-x-carre-egal-a.tunable.mjs` (a wrong announcement first: a wrong count, the positive solution
said twice, a frame one step too high, at the wall the strip removed but not shared — typed on a tapped photo):
1232 checks green at 1366×768 (2026-12-06).

Until 2026-12-06 the wall's `isolate` asked x² AND the two solutions on the steppers s1 / s2 — the very unknown and
gesture of « Deux réglages opposés » (`solve`). Rebuilt on lesson A's rule **one unknown per place**;
`places.test.js › one unknown per place` compares the goal FAMILIES (`['count']`, `['solve', 'frame']`,
`['isolate']`); `zero` is free exploration (no answer wrong), no family, goal 0 only (`carre`).

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « L’écran carré » | HOW MANY solutions x² = a has, by the sign of a (P1) | unchanged: `zero` square ×2 (free search), `count` ×3, one-launch `count` → 🗝 combien | the remote's x, then the count |
| « Deux réglages opposés » | THE TWO SOLUTIONS ±√a; √a framed between two whole numbers (P2) | unchanged: `solve` square ×2, `frame` ×2, one-launch `solve` → 🗝 racines | the two settings announced; the lower setting of the frame |
| « Le mur de photos » | WHAT x² IS WORTH: kx² + b = c brought down to x² = a (P3) | before: `isolate` ×3 and one launch, handles a, s1, s2 (x², then both solutions); now: `isolate` ×3, one-launch `isolate` → 🗝 ramener, handle a only | he taps a photo of the wall and types its area; the room covers the wall with HIS photos; right, the remote is set on the two opposite settings by itself and Zéro states them |

The wall's key, lesson blocks and pools are unchanged; its intros / again / ask say « Combien vaut x² ? » (no more
« puis x »), its bravo « on ramène l’équation à x² = a »; « Ton exemple » is HIS last right wall (`ctx.lived`), the
pool's wall `[2, 6, 56]` before any: the strip removed, the division, x² = a, then the two solutions and the side.

### The kind `jug` — « Le bar à jus » (`tunable/jug/`, 2026-12-05, NOT played by the owner)

The juice bar of a school fête, across the whole screen (`bleed`, bookless) — nothing is sold. On the counter a BIG
graduated tank: a quantity is a LEVEL he sees, an operation on fractions is something done to the juice. Left of it
Zéro ON FOOT (one and a half times his size), the order ticket beside it (the fractions of the question), the glasses
a division fills, far right the table of his tries and the host (« Inès, au bar »). Exact fractions come from
`vault/math.js` (`F`, `compute`, `legal`, `exprT`).

| File | What it holds |
|---|---|
| `jug/jug.js` | PURE: `HANDLES`, `RANGE`, `TYPES` (which operation tells each kind of order), `leftOf` (what is left after a/b, then c/d OF THE REST), `tokensOf` / `firstOf` / `recipeBy` / `lineBy` (a recipe, which operation comes first, its value by either order, HIS next line by either order), `outcomeOf`, `winOf`, `askTex`, `holdTex`, `runWords`, `mustChoose`, `checkJug(spec)` — `jug.test.js` |
| `jug/director.js` | the goals one after the other, the pours, the keys, `chooseSign` (a recipe's sign chosen); `state()` for the walks (`level`, `glasses`, `step`, `cursor`) |
| `jug/JugScene.jsx`, `jug.css` | the stand; handles for a walk: `[data-jg-num]` (and `[data-jg-pick]` on the pitcher's sign buttons), `[data-jg-sign="1|2"]` (a recipe's two signs), `[data-jg-line]` (HIS next line, « 1/4 + 1/4 »), `[data-jg-ticket] b` (`data-jg-a`, `data-jg-b`, `data-jg-q`), `[data-jg-expr]`, `[data-jg-tank]` (`data-jg-level`: the value written on the juice, empty when it is not said), `[data-jg-flag]`, `[data-jg-mark]`, `.jg-cut` |

Five goals. `op` (pool `[[type, a, b, c, d]]`, `type` `sum` / `left` / `of` / `times`): the host reads an order, he
chooses the OPERATION that tells it (four sign buttons — nothing is chosen at first, a launch then asks for a choice
and costs nothing); the bar plays HIS calculation, a division fills glasses. `serve` (pool `[[a, b, c, d]]`): the tank
is full, he CUTS what is in it in equal parts and takes some — the second serving is cut in what is left; a wrong
part is poured, told, poured back: an experience, no miss. `rest`: the same two servings announced as the fraction of
the tank that is left (irreducible; his flag is set on the tank, the bar serves; after a miss the level is shown but
its value is neither written nor said, and the tank carries no half graduation). `litres` (pool adds the tank's
litres): what is left, in litres. `calc` (pool `[[a, b, o1, c, d, o2, e, f, brackets?]]`): a recipe with two
operations, its written line on the ticket — since 2026-12-06 its two SIGNS are the handles: he taps the sign he does
first (keys: ← → from one sign to the other and on to the result, Entrée or ↑ chooses — Entrée on a sign not yet
chosen chooses it and launches nothing; the ticket shows the keys), and the bar does that operation at once and writes
HIS next line under the recipe (`lineBy`: the two fractions it joins replaced by their result, irreducible, the other
term untouched; the second sign of « (a o b) o c », which `vault/math.js › legal` refuses as a first step, stays
choosable — it is HIS choice, its line drops the bracket it cuts, « a o r », and it is judged a wrong order). He can
change his mind until the launch (the line is rewritten), then gives the result, irreducible; the pitcher is filled to
HIS result, and the recipe's mark appears beside it. A wrong order is told by what it made: « Tu commences par
l’addition : la recette devient 1 × 1/3, soit 1/3 L. Le pichet ne s’arrête pas au repère de la recette. » (or « …, pas
les 1/2 L que tu annonces. » when his announcement was on the mark) — never the right sign nor the rule of the
priorities (until 2026-12-06 it ended « Mais la multiplication et la division passent avant… »), never the value. `checkJug` refuses an order the pitcher cannot show, a recipe whose order does
not change the result, litres that are not whole at each serving.

### Lesson K: `calculer-avec-des-fractions` (chapter « Résoudre des équations », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `island-day` on kit2d (walk `apps/web/e2e/island-day.mjs`); the road described here is no longer reachable.**

« Le bar à jus » — the school fête, on foot, no money (the island's club cash box of 180 € is gone from this road; the
island itself stays at `?monde=ile`, `world/yard.js` unchanged). Its road: the warm-up; « Le pichet » (`op` ×4 — the
four kinds of order —, one launch → 🗝 operation, P1); « La cuve » (`serve` ×2, `rest` ×2, `litres` ×2, one launch
→ 🗝 reste, P2); « La recette » (`calc` ×3, one launch → 🗝 priorites, P3); each key place followed by its lesson
window (the yard's blocks; examples with the bar's own numbers), then the carnet (four written answers), the brevet
challenge, the fiche. Claims with no new kind: `numbersOf` (the operation's rank), `fractionOf` (irreducible).
NOT written: the class board; recipes with a NEGATIVE number are only in the written answers. Limits: the yard's
written answers and brevet sheet still speak of a flour bag, a tank and an outing's budget — the budget is a money
context the owner's rule forbids, left as it was (it belongs to the yard, shared with the island). Walk:
`e2e/lessons/calculer-avec-des-fractions.tunable.mjs` (it reads the order's words and the ticket; a wrong
announcement first: another operation, the two fractions added, a reducible fraction, litres counted in the whole
tank, the other operation first): 1252 checks green at 1366×768 (before 2026-12-06).

Since 2026-12-06 rebuilt on lesson A's rule **one unknown per place**. The three unknowns already differed; the
pitcher and the recipe shared a GESTURE — both chose an operation on a row of sign buttons of the bottom bar. Only the
recipe changed: its order is now chosen ON the recipe (the kind `jug` above). `places.test.js › one unknown per place`
compares the goal FAMILIES (`['op']`, `['serve', 'rest', 'litres']`, `['calc']`; no free exploration here), a
`GESTURE` map of the goal kinds (no two places share one) and the handles (`op` is the pitcher's only, `first` the
recipe's only); the walk checks that a recipe's bar holds no sign button (`[data-jg-pick]`) and two `[data-jg-sign]`.

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « Le pichet » | WHICH OPERATION (+ − × ÷) tells an order (P1) | unchanged: `op` ×4, one-launch `op` → 🗝 operation | one of four sign buttons on the bar |
| « La cuve » | WHAT IS LEFT after a/b, then c/d of the rest (P2) | unchanged: `serve` ×2, `rest` ×2, `litres` ×2, one-launch `rest` → 🗝 reste | cuts the tank and takes parts; then a fraction or litres typed, his flag on the tank |
| « La recette » | WHICH OPERATION COMES FIRST, then the result, irreducible (P3) | unchanged: `calc` ×3, one-launch `calc` → 🗝 priorites | before: one of two sign buttons « Je fais d’abord » on the bar; now: he taps the sign IN the recipe's written line, the bar writes his next line under it, then the result typed |

The recipe's handles stay `['first', 'p', 'q']`, its pools, key, lesson window, evidence unchanged; its intros / again /
ask say « Touche le signe… ». The walk taps the wrong sign, the right one, the wrong one again (the line rewritten each
time), then chooses by the keys (Entrée, ↑) and by the hand; screenshots of his line in light and in dark: 1264
checks green at 1366×768 (2026-12-06). NOT played by the owner.

### The kind `nursery` — « La serre » (`tunable/nursery/`, 2026-12-05, NOT played by the owner)

The greenhouse of a shared garden, across the whole screen (`bleed`, bookless). An expression is what stands on THE
BENCH: a tray holds x seedlings (the same number in each, never said), a pot holds one — both drawn big and counted
under them. A SLIP (« fiche de mouvement ») says what comes in (+) and what goes out (−): « + 2 barquettes, − 3 pots »
is 2x − 3. Cancelling a slip is doing its OPPOSITE. Left, Zéro ON FOOT (one and a half times his size); above the
bench the slip — and, for an announce only (`after`), the card of the bench AT THE START; far right the table of his
answers (each kept as an equality, or with ≠) and the host (« Malo, au jardin »).

**A movement is made ON the bench (owner, 2026-12-05: the first mission held too many things — the card of the start,
« entrent / sortent » — and its gesture was not clear).** A question of `undo` or `times` opens with THE MISTAKE,
played under his eyes: the bench of before, then the slip done on it (`M.busy`; a note says « la fiche est faite, par
erreur »). Then two gestures for each sort, « − sortir » and « + entrer » (or ↑ ↓): each press moves ONE tray or one
pot, at once, and the bar shows his movement so far, signed (the formula line writes it: −(2x + 3) = −2x − 3 ?). The
bench never gives what it does not hold. A launch only CHECKS that the bench is as before the mistake. A goal with
`marks: true` (the greenhouse's first questions) draws what the mistake did on the bench itself — a place left empty
is a dashed outline (`.ns-missing`), a thing that came in is ringed (`.ns-extra`), a small legend by the slip says
so — and the marks go as he repairs; without it (the one-launch question) he reads the slip.

**Since 2026-12-06 a `times` goal is WRITTEN, not moved** (lesson A's rule **one unknown per place**: the greenhouse's
`undo` and the slips' `times` asked the same kind of unknown — a cancelling movement — with the same « − sortir / +
entrer » on the same trays and pots). Its question still opens with the mistake played (the k slips, one after the
other). Beside the pinned slip lies a BLANK SLIP (`[data-ns-write]`) headed « ta fiche, qui annule les k fiches » and
−k × (ax + b); two lines, « barquettes » and « pots », each a SIGN he chooses (`[data-ns-sign]`, a tap: « signe ? » →
« + entrer » → « − sortir » → « + entrer »; keys: ↑ is +, ↓ or the key − is −, ⌫ erases it) and a NUMBER he types
(`[data-ns-num]`, `.mt-num` with its caret; digits, ⌫, ↑ ↓; a digit typed on a sign goes to the number of its line, so
« − 6 » is typed as it is read; the key − or + on a number sets its line's sign); ← → go through the four parts; the
slip says « ⌨ tape le nombre ». No mover, no bar; NOTHING moves on the bench while he writes. With a part missing,
« Annuler ▸ » plays nothing and costs no cell (« Écris d’abord ta fiche : le signe et le nombre de chaque ligne. »).
The launch: « ta fiche est faite sur l’établi » — trays and pots come in or go out as HIS slip says, animated as the
mistake was — then the check « l’établi est-il comme avant l’erreur ? » (as for `undo`: the slips are NOT done again).
A miss says what HIS slip did and the bench it leaves (« Ta fiche fait sortir 1 barquette et fait entrer 2 pots :
l’établi n’est pas comme avant l’erreur. Regarde les barquettes et les pots. »; more than the bench holds: « …
impossible, il manquerait 3 barquettes sur l’établi. »), the formula line and the row keep HIS slip with ≠ — never the
right slip; another question is dealt. His slip is the same two signed numbers the movers gave (`moveOf`: sign ×
number), so the judgement, the claim and the evidence are unchanged. A right slip calls `ctx.lived({ slip })` for the
place's « Ton exemple ». The frame now forwards the keys − and + to a kind (`onKey('minus' | 'plus')`, `scenes.js`);
the other kinds ignore them.

| File | What it holds |
|---|---|
| `nursery/nursery.js` | PURE: `HANDLES` (a movement: `mx`, `m1`, signed; a written slip: `sx`, `nx`, `s1`, `n1`; an announce: `cx`, `c1`), `isWritten`, `PARTNER`, `slipReady`, `flipSign`, `writeSlip`, `slipWords`, `unfinishedWords`, `RANGE`, `MOST`, `linT`, `targetOf`, `beforeOf` and `mistakeOf` (the bench before the mistake, and the mistake slip after slip), `termsOf` (the question as a claim `poly`), `setHandle` (a movement stays within what the bench holds and can show), `moveOf`, `outcomeOf` (HIS bench `mine`, the check `back`, the bench of the question `stock`), `winOf`, `askTex`, `rowTex`, `holdTex`, `runWords`, `checkNursery(spec)` — `nursery.test.js` |
| `nursery/director.js` | the goals one after the other, the mistake played first (`busy`), his movement laid on the bench at once (`undo`), his slip written then carried out at the launch (`times`: `write`, `flip`, `slipKey`), the launches, the keys; `state()` for the walks (`bench`, `before`, `note`, `his`, `handle`, `tries`) |
| `nursery/NurseryScene.jsx`, `nursery.css` | the greenhouse; handles for a walk: `[data-ns-num]` (a movement: `data-ns-moved`, its two buttons « moins » / « plus »; a written slip: `data-ns-typed`), `[data-ns-write]` and `[data-ns-sign]` (`data-ns-value`: 1, −1 or empty), `[data-ns-slip]` (`data-ns-a`, `data-ns-b`, `data-ns-m`), `[data-ns-stock]` (`data-ns-p`, `data-ns-q`; an announce only), `[data-ns-bench]` (`data-ns-trays`, `data-ns-pots`, `data-ns-marks`), `[data-ns-legend]`, `[data-ns-row]` (`ok` / `off`), `.ns-missing`, `.ns-extra` |

A question is `[p, q, a, b, m]`: the bench holds px + q, the slip is ax + b, applied m times more. Three goals.
`undo` (m = −1): the slip was made by mistake — he makes the MOVEMENT that puts the bench back as before, −(ax + b).
`times` (m = −2 … −5): the same slip was made several times, one after the other under his eyes — he WRITES the slip
that cancels them all, −k(ax + b) term by term (`checkNursery` refuses `marks` on it — they would tell the answer — and
a slip whose numbers pass what the bench can show). For these two the bench of the question (px + q) is the bench AFTER the mistake, and
the one to find again is `beforeOf` = px + q + m(ax + b); a miss says which of the trays and the pots to look at,
never how many, and the formula line only says that HIS movement is not the one. `after` (m = ±1): he announces what
the bench WILL hold, px + q − (ax + b) reduced — or + (ax + b), the contrast; a launch lays the bench he announced,
then THE CHECK: the slip is done again (or cancelled when m = 1) — he is right exactly when the bench is then as at
the start; a miss shows what the check found (a number under 0 is drawn as dashed outlines, « il manque … »). After
any miss another question is dealt.

### Lesson L: `oppose-d-une-expression` (chapter « Développer et factoriser », built 2026-12-05, NOT played by the owner)

« Le jardin partagé » — the neighbourhood's garden, on foot. The chapter's FIRST lesson on a story road; « Le chantier
des dalles » stays at `?monde=dalles` (`world/yard.js` unchanged; `keep: { dalles: 'slab-yard' }`). This lesson has
NO blueprint: its `world/index.js`, `lesson.pack.js` and `lesson.config.js` are written by hand. Its road: the
warm-up; « La serre » (`undo` ×3, one launch → 🗝 oppose, P1); « L’établi » (`after` ×4 — one of them after a plus —,
one launch → 🗝 parenthese, P2); « Les fiches en double » (`times` ×3 — the cancelling slip WRITTEN since 2026-12-06 —,
one launch → 🗝 facteur-negatif, P3); each key
place followed by its lesson window (the yard's blocks; examples with the place's own numbers), then the carnet (the
yard's four written answers, their « Sans dalles » intro reworded), the brevet challenge, the fiche. Claims: the
lesson's own `linearPlus` on `termsOf`. NOT written: the class board for this road (the lesson's board is the slab
yard's). The slab yard's own walk (`e2e/slab-yard.mjs`) opens the lesson's default address, which is now the garden:
it was NOT run again for this lesson. Walk: `e2e/lessons/oppose-d-une-expression.tunable.mjs` (it reads the slip, the
bench and — in « L’établi » — the card of the start; in the greenhouse: the mistake played first, its marks, no card
and no « entrent / sortent », a bench that cannot give what it does not hold; a wrong answer first: only the first
sign changed, the bracket's pots forgotten, the second term not multiplied): 1188 checks green at 1366×768
(`--chapter=nombres_calculs`), after the greenhouse's gesture was remade on 2026-12-05.

Since 2026-12-06 rebuilt on lesson A's rule **one unknown per place** (« all the manipulations are the same, just the
subject is different »). « La serre » and « Les fiches en double » asked the same kind of unknown — a cancelling signed
movement — with the same gesture, « − sortir / + entrer » on the same trays and pots. « La serre » (remade on the
owner's word on 2026-12-05) and « L’établi » are left exactly as they were; only the slips changed: their `times` goal
is now WRITTEN (the kind `nursery` above). `places.test.js › one unknown per place` compares the goal FAMILIES
(`['undo']`, `['after']`, `['times']`; no free exploration here), a `GESTURE` map of the goal kinds (no two places
share one) and the handles (`mx`/`m1` the greenhouse's only, `cx`/`c1` the bench's, `sx`/`nx`/`s1`/`n1` the slips').

| Place | The unknown | Goals | What his hand does |
|---|---|---|---|
| « La serre » | THE MOVEMENT that cancels one slip, −(ax + b) (P1) | unchanged: `undo` ×3 (`marks`), one-launch `undo` → 🗝 oppose | trays and pots come in / go out ON the bench, one at a time (« − sortir / + entrer », ↑ ↓) |
| « L’établi » | WHAT THE BENCH HOLDS after px + q ∓ (ax + b), reduced (P2) | unchanged: `after` ×4, one-launch `after` → 🗝 parenthese | two numbers typed on the bar |
| « Les fiches en double » | THE DEVELOPED SLIP −k × (ax + b), written term by term (P3) | unchanged kinds: `times` ×3, one-launch `times` → 🗝 facteur-negatif | before: THE SAME movers on the bench as `undo`; now: a blank slip « −k × (la fiche) », each line a sign tapped (or keyed) and a number typed; the gardener carries HIS slip out on the bench at the launch |

The slips' pools, key, lesson blocks, judgement and evidence (`linearPlus`, key `facteur-negatif`, the same signed
values) are unchanged; their intros / again / ask say « Écris la fiche qui les annule toutes »; « Ton exemple » is HIS
last right slips (`ctx.lived({ slip })`), else the pool's first. The walk tries an empty slip first (no launch, no cell),
then writes a WRONG slip by hand (the signs of ONE slip, not multiplied by k), checks the bench did not move while he
wrote, then that it shows what HIS slip leaves, that the words name his slip and never the right one; then the right
slips by hand and by the keys (the key −, ↑ ↓, digits typed on a sign), screenshots of the written slip and of the bench
after it in light and in dark: 1254 checks green at 1366×768 (`--chapter=nombres_calculs`, 2026-12-06). NOT played by
the owner.

### The kind `plot` — « Le plan du jardin » (`tunable/plot/`, 2026-12-05, NOT played by the owner)

The plan of a plot on the big board of a shared garden, across the whole screen; Zéro on foot, the host (Malo) under
the table. The old plot is a square of side x that NOBODY has measured; the new one is (x + a) wide and (cx + d)
deep. A question is `[a, c, d, X]` (X = what the tape will say); a signboard question is `[a, d, w1, w0]` = the
claim « (x + a)(x + d) = x² + w1·x + w0 », always wrong. Five goal kinds, registered in `kinds.js`:

| Goal | What he sets | What the launch does |
|---|---|---|
| `parts` | the area of the three new beds: `b`·x, `c`·x, `k` | the tape gives x, the plan is drawn to scale with its squares of one metre, each bed shows its count beside HIS number |
| `sum` | the whole area, reduced: `c1`, `c0` | the whole plot is counted against his expression at that x |
| `bands` | a string cuts the plot in two bands: `l1`, then `r1`, `r0` | each band is counted |
| `signs` | a path takes width or depth away (hatched; the old plot dashed): a sign and a number for each term | no launch until both signs are chosen; the plot is counted |
| `check` | a value of x and both sides computed by him: `x`, `l`, `r` | the plot is drawn for HIS x; a value for which both sides agree is `open` — said « ne prouve rien », the question stays, no miss |

Rules it keeps: a miss says what the tape counted against HIS number and never writes an expansion; another plot is
dealt after a miss; the launch word is « Mesurer ▸ » (« Tester ▸ » at the signboard); the claim of a signboard is
drawn ON a signboard in the garden (`[data-pl-sign]`), not in the question card; formula line on top with his
numbers. Pure part `plot.js` (`checkPlot` refuses a pool outside the handles' range, a signboard that is right, a
`signs` plot without a minus), `director.js`, `PlotScene.jsx`, `plot.css`; DOM handles `[data-pl-num]`,
`[data-pl-pick]`, `[data-pl-plot]` (`data-pl-a/c/d/w1/w0/x`), `[data-pl-bed]` (`data-pl-count`), `[data-pl-tape]`,
`[data-pl-row]`, `[data-pl-table]`, `[data-pl-ask]`, `[data-pl-bar]`. Tests: `plot.test.js` (12).

### Lesson M: `double-distributivite` (chapter « Développer et factoriser », built 2026-12-05, NOT played by the owner)

« Le jardin partagé », the same garden as lesson L, on foot. « Le chantier des dalles » stays at `?monde=dalles`
(`keep: { dalles: 'slab-yard' }`). NO blueprint: `world/index.js`, `lesson.pack.js`, `lesson.config.js` are written
by hand. Its road: the warm-up; « Le plan » (`parts` ×2, `sum` ×2, one launch → 🗝 quatre-produits); « Le cordeau »
(`bands` ×3 with a depth 2x + d among them, one launch → 🗝 preuve); « L’allée » (`signs` ×3 — a minus on one side,
on the other, on both —, one launch → 🗝 signes, whose rule is reworded « plus par moins donne moins / moins par
moins donne plus »); « Le panneau » (`check` ×3, one launch → 🗝 controle); each key place followed by its lesson
window (the yard's blocks; examples with the place's own numbers), then the carnet (five written answers), the brevet
challenge, the fiche. No product of the road is a written answer of the carnet or the brevet (tested). NOT written:
the class board for this road. The slab yard's own walk was NOT run again for this lesson. Walk:
`e2e/lessons/double-distributivite.tunable.mjs` (it reads the lengths on the plan and the signboard, computes every
answer itself; a wrong answer first in each place: the corner as a sum, a band's second term not multiplied, the last
sign reversed, a value that works then a slip in the computation): 1373 checks green at 1366×768.

### The kind `plot`, a SQUARE plot of side cx (2026-12-05, NOT played by the owner)

Three more goal kinds, whose question is `[b, c, X]` (`plot.js › isSide`):

| Goal | What he sets | What the launch does |
|---|---|---|
| `swap` (c = 1) | a path takes b metres of width, b metres of depth are given back — (x − b)(x + b): how many squares the plot loses, `k` in « x² − k » | the tape gives x, the new plot is counted against his expression; once it holds, the corner b × b that the band given back does not cover is drawn (`[data-pl-corner]`) |
| `swapx` (c = 2, 3) | the same on a side cx: `m`·x² − `k` | the same; the top side shows its c lengths x |
| `pond` | a square pond in the corner, of which the plan writes the AREA b² (`data-pl-pond`): he orders ONE rectangle, (cx + `p`) wide and (cx − `q`) deep, drawn dashed beside the plot (`[data-pl-order]`) | both figures get their squares; the two counts and « = » or « ≠ » are written under them (`data-pl-bed="all"` / `"his"`); a rectangle with no depth left is said so |

Also since that day: a goal with `square: true` writes a product of two equal factors as a square, (x + 3)²; `signs`
accepts lengths up to 7; `nominalOf` gives the side the plan draws before the tape, long enough for what a path or a
pond takes away (a path of 4 m no longer left a sliver); a hatched part stays inside the OLD plot. Tests:
`plot.test.js` (16).

### Lesson N: `difference-de-deux-carres` (chapter « Développer et factoriser », built 2026-12-05, NOT played by the owner)

« Le jardin partagé », the garden of lessons L and M, on foot. « Le chantier des dalles » stays at `?monde=dalles`
(`keep: { dalles: 'slab-yard' }`). Its blueprint compiles the knowledge sheets and the bank only
(`npm run lesson:build -- difference-de-deux-carres --only knowledge,bank`): `world/index.js`, `lesson.pack.js`,
`lesson.config.js` are written by hand. Its road: the warm-up; « L’échange » (`swap` ×3 — the same b on two
different x, never twice in a row —, `swapx` ×2, one launch → 🗝 somme-difference, P1); « Le bassin » (`pond` ×3 with a
side 2x among them, one launch → 🗝 factoriser, P3); « Le carré » (`sum` square ×2, `signs` square ×2, one launch →
🗝 carres, P4 beyond the programme); each key place followed by its lesson window (the yard's blocks; examples with
the place's own numbers), then the carnet (six of the yard's written answers — « nommer » proves P2), the brevet
challenge, the fiche. The rules keep the yard's worked examples and BOTH its notes (`world/index.js`; the class board
reads them). No question of the road is a written answer of the carnet or the brevet (tested). NOT written: the
class board for this road. The slab yard's own walk was NOT run again. Walk:
`e2e/lessons/difference-de-deux-carres.tunable.mjs` (it reads the lengths and the pond's area, finds the side by a
square root; a wrong answer first in each place: « the same area », a side that is not the pond's, the double
product forgotten): 1253 checks green at 1366×768. The shared warm-up walk (`e2e/lib/tunableWarmup.mjs`) now accepts
a question of two characters (« 7² »): it asked for four.

### The kind `recipe` — the planting slips of the greenhouse (2026-12-05, NOT played by the owner)

`tunable/recipe/` (`recipe.js` pure, `director.js`, `RecipeScene.jsx`, `recipe.css`, `index.jsx`; registered in
`kinds.js`; bookless, the place is the whole screen). The greenhouse is the kind `nursery`'s (its walls, bench, trays
and pots: `.ns-*`). A SLIP is a programme of calculation played on the bench: it starts from ONE closed tray — x
seedlings, nobody has counted them — and each step acts on everything the bench holds (`['plus' | 'minus' | 'times',
n]`: « Ajoute 3 pots. », « Double tout. »). What the bench holds at the end is a·x + b: a trays, b pots.

| Goal | Question | What he sets | What the launch plays |
|---|---|---|---|
| `hold` | `[STEPS, X]` | [ ] trays and [ ] pots | the slip, step after step (`playOf`: the step lit on the slip, the bench after it) |
| `twin` | `[A, B, X]` | what each of two slips leaves, and his word « toujours pareil » / « pas toujours » (a strip above the bar; a launch without his word plays nothing) | both slips; each shows what it left (`[data-rc-chip]`) |
| `counter` | `[A, B]`, which agree for exactly ONE tray from 0 to 9 | a tray x and what each slip gives for it | both slips on that tray. A tray for which they agree proves nothing: the launch is spent, the question STAYS (`run.open`) |
| `rows` | `[k, X]` | the sum of k rows n, n + 1, …: [ ]n + [ ] | the rows come one after the other, then are gathered on the bench |
| `equal` | `[k, X]`, k odd | k equal rows of n + [ ] | the rows, then the same plants in k equal rows |

Whatever he announces is played. When it holds, the trays stay CLOSED (the bench shows why, for any tray). When it does
not, a tray is OPENED (x = X), the slip is played on the plants and the count is set against what HIS announcement
gives; the right expression is never said; another question is dealt. Two people own the slips (`WHO`: Inès, Malik —
the people of the lesson's carnet and brevet); the host is a third. `termsOf(steps, at?)` gives a slip as the terms
of a claim `poly`. On the formula line five rows are written « n + (n + 1) + … + (n + 4) »; the table keeps the
reduced sum only. DOM hooks: `[data-rc-card="A"|"B"]` (`data-rc-steps="plus:3|times:2"`), `[data-rc-bench]`
(`data-rc-trays`, `data-rc-pots`, `data-rc-opened`), `[data-rc-line]`, `[data-rc-num]`, `[data-rc-pick]`,
`[data-rc-row]`, `[data-rc-ask]`. Tests: `recipe.test.js` (10).

### Lesson O: `prouver-avec-le-calcul-litteral` (chapter « Développer et factoriser », built 2026-12-05, NOT played by the owner)

« Le jardin partagé », the garden of lessons L, M and N, on foot: its greenhouse. « Le chantier des dalles » stays at
`?monde=dalles` (`keep: { dalles: 'slab-yard' }`). Its blueprint compiles the knowledge sheets and the bank only
(`npm run lesson:build -- prouver-avec-le-calcul-litteral --only knowledge,bank`): `world/index.js`,
`lesson.pack.js`, `lesson.config.js` are written by hand. Its road: the warm-up; « La fiche de plantation » (`hold`
×3 — the same two steps in both orders are the first two questions —, one launch → 🗝 machine, P1); « Les deux
fiches » (`twin` ×3, pairs that always agree and pairs that do not, one launch → 🗝 preuve, P2); « Le
contre-exemple » (`counter` ×3: Malik tried the one tray for which the slips agree, one launch → 🗝 contre-exemple,
P3); « Les rangées » (`rows` ×2, `equal` ×2, one launch → 🗝 entiers, P4); each key place followed by its lesson
window (the yard's blocks; examples with the place's own numbers), then the carnet (the yard's four written answers),
the brevet challenge, the fiche. The slips of the road are LINEAR (a·x + b): the squares of the yard's recipes —
x(x + 4) against (x + 2)² − 4 — are met in the carnet and the brevet only. The sum of rows never asks the carnet's
three rows; the equal rows meet three rows once, beside five (the carnet asks it again on paper). The module titles
changed with the story (« La fiche de plantation », « Les deux fiches », « Les rangées »); their ids, slugs and
numbers did not. NOT written: the class board for this road. The slab yard's own walk was NOT run again. Walk:
`e2e/lessons/prouver-avec-le-calcul-litteral.tunable.mjs` (it reads the steps on each slip and PLAYS them on numbers;
a wrong answer first in each place: the pots not multiplied, two right forms with the wrong word, a tray that proves
nothing then a slip miscounted, one pot per row): 1520 checks green at 1366×768.

### The kind `scores` — the basket stand of the school fair (2026-12-05, NOT played by the owner)

`tunable/scores/` (`scores.js` pure, `director.js`, `ScoresScene.jsx`, `scores.css`, `index.jsx`; registered in
`kinds.js`; bookless, the place is the whole screen: a counter under a striped awning, a garland, the stand's hoop and
a crate of balls beside the host). Each player threw twelve balls; the balls that went in stand in the player's
COLUMN and the score is written under it. A team is a series — and its columns are already a diagram.

| Goal | Question | What he sets | What the launch plays |
|---|---|---|---|
| `range` | `[SCORES]` | the range | a ribbon of HIS length rises from the top of the shortest column: it stops under the tallest, reaches it, or passes it. `plain: true`: the bar, the formula line and his table say « ruban » — the word « étendue » is written when he has found one |
| `mean` | `[SCORES]`, a whole mean | the mean | every column is levelled at HIS height: the balls above the line go to the columns under it — balls are left over, places stay empty, or the columns are level |
| `median` | `[SCORES]`, not given in order | the median | the columns line up from the shortest to the tallest, HIS line is drawn, the columns on each side are counted; when it holds they leave two by two from both ends and the middle stays |
| `both` | `[SCORES]`, mean ≠ median | both | the mean's film, then the median's |
| `duel` | `[A, B]`: the same whole mean, ranges that differ by 2 or more | the range of each team and his word, the more regular team (two buttons; a launch without his word plays nothing) | both ribbons |

Whatever he announces is played on the columns; a miss says what the columns do with HIS number (« il manque 5
balles », « aucune colonne sous ta ligne, 4 au-dessus »), never the right one, and another team is dealt.
`checkScores` refuses what the scene cannot play (4 to 9 players, 7 at most for a mean, 4 or 5 in a duel; scores from
0 to 12; a whole mean; a whole median whose two middle scores are 0 or 2 apart; a team written in order). The series
functions (`sumOf`, `spanOf`, `meanOf`, `sortedOf`, `medianOf`) are the ones the lesson's yard uses. DOM hooks:
`[data-sc-team]`, `[data-sc-col]` (`data-sc-score`, `data-sc-now`, `data-sc-rank`), `[data-sc-line="mean"|"median"]`
(`data-sc-at`), `[data-sc-ribbon]` (`data-sc-from`, `data-sc-to`), `[data-sc-spare]`, `[data-sc-num]`,
`[data-sc-pick]`, `[data-sc-row]`, `[data-sc-ask]`, `[data-sc-bar]`, `[data-sc-host]`. Tests: `scores.test.js` (13).

### Lesson P: `etendue-d-une-serie` (chapter « Statistiques et probabilités », built 2026-12-05, NOT played by the owner)

The first lesson of chapter 9 and of its story, « La fête du collège »: Zéro walks from one stand of the school fair to
the next (no money, no bet: a stand is an experiment). Compiled whole by `npm run lesson:build -- etendue-d-une-serie`
(blueprint → knowledge sheets, revision page, 50 exercises, glue); by hand: `world/yard.js`, `world/places.js`,
`world/waves.js`. Its road: the warm-up (ranging numbers, a mean, a count — links to the 5e and 4e statistics
lessons); « Le tir au panier » (`range` plain ×2: the length of a ribbon; `range` ×2: that length is called
« étendue »; one launch → 🗝 etendue, P1); « Le partage des balles » (`mean` ×2, `median` ×2 with an odd and an even
team, one launch for both → 🗝 centre, P2); « Le duel des équipes » (`duel` ×2, the more regular team is not always
on the same side, one launch → 🗝 comparer, P3); each key place followed by its lesson window, then the carnet (three
written answers: temperatures, marks, two students' journeys), the brevet challenge (the delays of two bus lines),
the fiche. P1 also asks the range « in a table or a diagram »: the columns ARE a diagram; the table of counts is met
in the exercise bank (level 4) and in the sheet's mistake, not on the road. The bank's numbers avoid the pairs that
the figures of « Triangles semblables » and its launch kit keep for themselves (their tests refuse them). NOT
written: the class board for this road. Walk: `e2e/lessons/etendue-d-une-serie.tunable.mjs` (it reads the score under
each column and computes every answer; a wrong answer first in each place: the greatest score as the length, a
height one ball too high, the score written in the middle, two right ranges with the wrong team): 1286 checks green
at 1366×768.

### The kind `bands` — a lawn cut in bands, whose piles are a histogram (2026-12-05, NOT played by the owner)

`tunable/bands/` (`bands.js` pure, `director.js`, `BandsScene.jsx`, `bands.css`, `index.jsx`; registered in
`kinds.js`; bookless, the place is the whole screen: a stand under an awning whose ground is cut in BANDS of the same
width, `axis: { start, step, count, unit }` — a throwing lawn marked every 5 m, a race timed in slices of 5 s). Every
value falls in its band and adds one CELL to the pile above it: the piles are a histogram — classes of the same
width, bars that touch, the scale « effectif » on the left, the bounds written under the lawn. A value is written in
tenths of the unit; a class holds its left bound, never its right one.

| Goal | Question | What he sets | What the launch plays |
|---|---|---|---|
| `sort` | `[V]`: one throw | its band (←/→ or a button; a launch without a band plays nothing) | the ball flies to where it lands and adds its cell to that pile |
| `read` | `[COUNTS, k]` | the count of ONE class | HIS number of cells is ticked on that bar: cells are left, or the bar is ticked before his number is reached |
| `group` | `[COUNTS, lo, hi]` | the count of a GROUP of classes (« au moins », « moins de », « entre », or all of them) | the same film on the bars of the group, the others dimmed |
| `share` | `[COUNTS, lo, hi]`, a frequency that is a whole number of percent | the count of the group and its frequency in percent | the count's film, then his percentage against the group over the total |
| `build` | `[VALUES]`: 6 to 16 raw values on a pinned sheet, not in order, four classes at most | one bar per class | the values fall under his bars class by class; the count STOPS at his first bar that is not its pile — that bar is flagged « ta barre » with the cell that is missing (a dashed hole) or left over, the classes after it stay empty |

Whatever he announces is played; a miss says what the bars do with HIS number, never the right one — a missed
`build` never shows the heights of the classes it did not reach — and other numbers are dealt. `checkBands` refuses
what the scene cannot play (3 to 6 classes; a bar of 0 to 9 cells; a series of four values or more; a group of two
classes or more; a frequency that is neither 0 nor 100). DOM hooks: `[data-bd-pile]` (`data-bd-height`,
`data-bd-lo`, `data-bd-hi`), `[data-bd-cell]`, `[data-bd-band]`, `[data-bd-his]` (`is-flag`), `[data-bd-gap]`,
`[data-bd-sheet]` / `[data-bd-value]`, `[data-bd-ball]`, `[data-bd-num]`, `[data-bd-pick]`, `[data-bd-row]`,
`[data-bd-bar]`, `[data-bd-ask]`, `[data-bd-host]`. Tests: `bands.test.js` (13).

### Lesson Q: `histogramme` (chapter « Statistiques et probabilités », built 2026-12-05, NOT played by the owner)

« Lire et tracer un histogramme », the second lesson of « La fête du collège ». Compiled whole by
`npm run lesson:build -- histogramme`; by hand: `world/yard.js`, `world/places.js`, `world/waves.js`. Its road: the
warm-up (framing a number, a count, a frequency); « Le lancer de balle » (`sort` ×4: each throw goes in its band —
a throw that lands on a bound belongs to the class on its right; `read` ×2: the piles are named « histogramme »,
« classe », « effectif »; `group`: the total; one launch → 🗝 classes, P1); « La course en sac » (`build` ×2: from a
sheet of times he raises the four bars himself; one launch → 🗝 tracer, P2); « Le tableau des résultats » (`group`
×3: « au moins », « moins de », « entre »; `share` ×2: the count and its frequency in percent; one launch → 🗝
groupe, P3); each key place followed by its lesson window, then the carnet, the brevet challenge, the fiche. In the
bank and the written answers a histogram is given as the table of its bars — no drawn figure there. The y axis is
called « effectif » from the first throw (a word of the earlier grades). NOT written: the class board for this road.
Walk: `e2e/lessons/histogramme.tunable.mjs` (it reads heights, bounds and values on the screen and computes every
answer; a wrong answer first in each place — for the race, the bounds counted in the class on their left): 1386
checks green at 1366×768.

### The kind `chance` — a wheel or a pond whose equal parts are counted (2026-12-05, NOT played by the owner)

`tunable/chance/` (`chance.js` pure, `director.js`, `ChanceScene.jsx`, `chance.css`, `index.jsx`; registered in
`kinds.js`; bookless, the place is the whole screen). An experiment is DATA: the list of the colours of its equal
parts — a wheel (`skin: 'wheel'`, 3 to 24 parts, drawn as SECTORS that merge the neighbouring parts of one colour,
small ticks on the rim marking the equal parts, a board on an easel beside it) or a duck pond (`skin: 'pond'`, 3 to
20 ducks under an awning). Colour 7 is a star. Nothing is won, nothing is paid: a wheel that is spun and a duck that
is fished are experiments.

| Goal | Question | What he sets | What the launch plays |
|---|---|---|---|
| `list` | `[PARTS]` | the number of outcomes | the colours of the wheel are flagged one by one, up to HIS number |
| `fair` (+ `named`) | `[PARTS]` | the number of outcomes and one of two words (« autant de chances » / « pas autant de chances »; « équiprobables » once `named`; a launch without a word plays nothing) | the flags, then the wheel is CUT in its equal parts and the board writes the parts of each colour |
| `chance` (+ `merged`: a wheel of sectors) | `[PARTS, EVENT]`, an event of one or two colours | favourable outcomes and possible outcomes | a merged wheel is cut; HIS favourable parts (or ducks) are ticked, then the parts are numbered up to his total |
| `contrary` | `[PARTS, EVENT]`, the event's probability given | the numerator and the denominator of the CONTRARY event | one turn of the wheel laid on the board: the event's parts, then HIS parts — room is left, or they overflow |

Whatever he announces is played; a miss says what the stand does with HIS numbers, never the right ones, and another
question is dealt. A probability is entered as two counts (favourable, possible): the exact counts are asked, the
simplified fraction is written by the stand after a right launch. `checkChance` refuses what the scene cannot play
(a pond plays `chance` only; 2 to 6 colours; an event that is neither impossible nor certain; a merged wheel whose
colours are not each in one piece). The table of his answers keeps six rows, tall enough for a fraction. DOM hooks:
`[data-ch-piece]` (`data-ch-colour`, `data-ch-parts`, `data-ch-tick`), `[data-ch-stand]` (`data-ch-total`),
`[data-ch-wheel="cut|whole"]`, `[data-ch-mark]`, `[data-ch-count]`, `[data-ch-tally]`, `[data-ch-turn]`,
`[data-ch-cell="event|his|empty|over"]`, `[data-ch-num]`, `[data-ch-pick]`, `[data-ch-row]`, `[data-ch-bar]`,
`[data-ch-ask]`, `[data-ch-host]`. Tests: `chance.test.js` (13).

### Lesson R: `probabilite-une-epreuve` (chapter « Statistiques et probabilités », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `games-saturday` on kit2d (walk `apps/web/e2e/games-saturday.mjs`); the road described here is no longer reachable.**

« Calculer une probabilité en comptant les issues », the third lesson of « La fête du collège ». Compiled whole by
`npm run lesson:build -- probabilite-une-epreuve`; by hand: `world/yard.js`, `world/places.js`, `world/waves.js`.
Its road: the warm-up (an outcome, a part of a whole, what is left of a whole); « La roue des couleurs » (`list` ×2:
the outcomes of a wheel are its colours, not its parts; `fair` ×3: do they have the same chances — the wheel is cut
and each colour's parts are counted; the word « équiprobables » comes only with the last wheel; one launch → 🗝
issues, P1); « La pêche aux canards » (`chance` ×2 for one colour, ×2 for two colours: favourable outcomes over
possible ones; one launch → 🗝 compter, P2); « La roue aux étoiles » (`chance` ×2 on a wheel of sectors: the equal
parts are counted, not the colours; `contrary` ×2: the probability of NOT landing on a star; one launch → 🗝
contraire, P3); each key place followed by its lesson window, then the carnet, the brevet challenge, the fiche. The
bank's answers are numbers only (irreducible fractions). NOT written: the class board for this road. Walk:
`e2e/lessons/probabilite-une-epreuve.tunable.mjs` (it reads the colour and the parts of every sector or duck and the
event named on the formula line, and computes every answer; a wrong answer first in each place — the parts counted
as outcomes, the other word on the chances, the other ducks as the denominator, one colour of two, the colours
counted on a wheel of sectors, the event announced for its contrary): 1464 checks green at 1366×768.

### The kind `pairs` — two experiments and their double-entry table (2026-12-05, NOT played by the owner)

`tunable/pairs/` (`pairs.js` pure, `director.js`, `PairsScene.jsx`, `pairs.css`, `index.jsx`; registered in
`kinds.js`; bookless, the place is the whole screen; it takes the colour names and the star of the kind `chance`).
An experiment is DATA: the list of its equal parts — `wheel(parts)` (colours; colour 7 is a star), `spinner(n)`
(numbers 1 … n), `die()`. A question is `[A, B]` or `[A, B, EVENT]`; an event is `{t:'sum'|'min'|'max', v}`,
`{t:'same'}`, `{t:'pair', a, b}`, `{t:'both'|'none'|'one', c}`. The two experiments stand on the left, one above the
other (ringed violet and teal, as the rows and the columns of the table); THE TABLE stands on an easel: his own
dashed grid while he draws it, the host's table once it is drawn (`skin: 'costume'` writes a hat and a scarf in each
cell, a goal's `show: 'sum'` writes the sum). No tree anywhere: the programme asks for double-entry tables only.

| Goal | Question | What he sets | What the launch plays |
|---|---|---|---|
| `lines` | `[A, B]` | lines and columns (1 to 6) | the parts of the first experiment come on HIS lines, those of the second on his columns; a table that holds is filled, cell by cell |
| `cells` | `[A, B]` | the number of outcomes | the cells are numbered, up to HIS number |
| `table` | `[A, B]` | lines, columns and outcomes | both of the above |
| `chance` | `[A, B, EVENT]` | favourable cells and all the cells | HIS favourable cells are ticked in order, then the cells are numbered up to his total |
| `least` | `[A, B, {t:'one', c}]`, the probability of « never c » given on the formula line | the cells of « at least once » and all the cells | the cells of « never » are greyed, then HIS cells are ticked in what is left — room is left, or they overflow |

Whatever he announces is played; a miss says what the table does with HIS numbers, never the right ones, and another
question is dealt. A probability is two counts (favourable cells, cells); the simplified fraction is written by the
stand after a right launch. `checkPairs` refuses what the scene cannot play. The table of his answers keeps six
rows. DOM hooks: `[data-pa-exp]` (`data-pa-faces`), `[data-pa-face]` (`data-pa-v`), `[data-pa-grid]`
(`data-pa-rows`, `data-pa-cols`), `[data-pa-head="row|col"]`, `[data-pa-cell]` (`data-pa-filled`, `data-pa-x`,
`data-pa-y`, `data-pa-state="ticked|shade|his"`), `[data-pa-count]`, `[data-pa-over]`, `[data-pa-num]`,
`[data-pa-row]`, `[data-pa-bar]`, `[data-pa-ask]`, `[data-pa-host]`, `.pa-root` (`data-pa-skin`). Tests:
`pairs.test.js` (13).

### Lesson S: `probabilite-deux-epreuves` (chapter « Statistiques et probabilités », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `school-chime` « La nouvelle sonnerie » on kit2d (walk `apps/web/e2e/school-chime.mjs`); the road described here is no longer reachable, and no lesson opens the kind `pairs` any more.**

« Deux tirages : le tableau à double entrée », the fourth lesson of « La fête du collège ». Compiled whole by
`npm run lesson:build -- probabilite-deux-epreuves`; by hand: `world/yard.js`, `world/places.js`, `world/waves.js`.
Its road: the warm-up (a probability by counting, the cells of a table, a fraction taken from 1); « Le photomaton »
(a wheel chooses the hat, another the scarf: `lines` ×2 — the lines and columns of the table of all the costumes;
`cells` ×2 — its outcomes; the name « tableau à double entrée » comes only with the last, one-launch `table` → 🗝
tableau, P1); « Les dés géants » (two dice, their sum in each of the 36 cells: `chance` ×2 for one sum, ×2 for an
event of several sums; one launch → 🗝 cases, P2); « Deux lancers de roue » (the wheel of stars spun twice: `chance`
×2 — two stars, no star; `least` ×2 — at least one star through « no star »; one launch → 🗝 aumoins, P3); each key
place followed by its lesson window, then the carnet, the brevet challenge (two bags of tokens), the fiche. The
bank's answers are numbers only (irreducible fractions); its contexts are everyday ones, none of the fair. NOT
written: the class board for this road. Walk: `e2e/lessons/probabilite-deux-epreuves.tunable.mjs` (it reads the
equal parts of the two experiments and the event named on the formula line, and computes every answer; a wrong
answer first in each place — lines and columns swapped, lines and columns added, one sum among eleven, the cells
counted by adding, one cell too many, the cell of two stars forgotten): 1461 checks green at 1366×768.

### The kind `trials` — an experiment repeated a great many times (2026-12-05, NOT played by the owner)

`tunable/trials/` (`trials.js` pure, `director.js`, `TrialsScene.jsx`, `trials.css`, `index.jsx`; registered in
`kinds.js`; bookless, the place is the whole screen; it stands on the canvas of the kind `meter`). An experiment is
DATA: `die()`, `spinner(n)` (numbers 1 … n), `wheel(n, k, c)` (n equal parts, k of colour c), `coin()`. Every series
is SEEDED (`hitsOf`, `countsOf`, `curveOf` replay it with the kit's `rng`), so a test and the walk compute what the
scene will show. The experiment stands on the left over a machine (the spreadsheet, the launcher, the counter of
throws); the board on the easel is a sheet of cells, the curve of the frequency over `STEPS` (10 … 1,000 throws), or
the bars of the counts.

| Goal | Question | What he sets | What the launch plays |
|---|---|---|---|
| `bounds` | `[X]` | the upper bound of the random whole number | ten cells are drawn with HIS bound: a part that never comes, or a number that stands for no part, shows |
| `code` | `[X]` (option `tool: 'block'` writes a block programme instead of a formula) | the bound and « colour up to k » | ten cells are drawn and coloured by HIS rule, beside the wheel's own parts |
| `point` | `[X, seed, n]` | the frequency after n throws, in percent | HIS point is put on the chart, then the series is thrown up to n |
| `settle` | `[X, seed]` | the percent the frequency settles around | HIS dashed line is drawn, then the curve runs to 1,000 throws |
| `expect` | `[X, seed, N]` | the expected count of each outcome | HIS line is drawn across the bars, then the N throws pile up |
| `judge` | `[X, counts]` | the expected count and « le modèle tient / ne tient pas » | the band around his count is drawn: the bars stay in it or one leaves it |

Whatever he announces is played; a miss says what the stand does with HIS numbers, never the right ones, and another
question is dealt. « The model holds » is a band of ±20 % around the expected count (`NEAR`; a dealt biased count is
beyond ±40 %, `FAR`) — a choice of presentation: collège has no fluctuation interval. The lever reads « Tirer » on the
`bounds` and `code` goals, so the word « simuler » is not said before the experience. `checkTrials` refuses what the
scene cannot play. DOM hooks: `[data-tr-exp]`, `[data-tr-sheet]`, `[data-tr-draw]`, `[data-tr-chart]`,
`[data-tr-curve]`, `[data-tr-dot]`, `[data-tr-his]`, `[data-tr-band]`, `[data-tr-bar]` (`data-tr-count`,
`data-tr-state`), `[data-tr-counter]` (`data-tr-total`, `data-tr-hits`), `[data-tr-handles]`, `[data-tr-num]`,
`[data-tr-pick]`, `[data-tr-row]`, `[data-tr-formula]`, `[data-tr-ask]`, `[data-tr-host]`, `.tr-root`. Tests:
`trials.test.js` (28).

### Lesson T: `frequence-et-probabilite` (chapter « Statistiques et probabilités », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `school-fablab` on kit2d (walk `apps/web/e2e/school-fablab.mjs`); the road described here is no longer reachable.**

« Simuler le hasard : fréquences et probabilité », the fifth lesson of « La fête du collège ». Compiled whole by
`npm run lesson:build -- frequence-et-probabilite`; by hand: `world/yard.js`, `world/places.js`, `world/waves.js`.
Its road: the warm-up (a frequency, a probability by counting, a share of a whole); « Le tableur du club » (the
maths club replaces a wheel by a spreadsheet: `bounds` ×2, `code` ×2, one launch with a block programme → 🗝 simuler,
P1 — the word « simuler » comes only there); « Le lanceur automatique » (a machine throws a coin then wheels a
thousand times: `point` over the seven steps, `settle` ×2, one launch → 🗝 stabiliser, P2); « Le dé mystère »
(`expect` ×2 — the count each face is expected to take; `judge` ×2 — a die whose bars stay near, a die whose face
leaves the band; one launch → 🗝 juger, P3); each key place followed by its lesson window, then the carnet, the
brevet challenge (« La roue du club »), the fiche. The bank's answers are numbers only. NOT written: the class board
for this road. Walk: `e2e/lessons/frequence-et-probabilite.tunable.mjs` (it reads the experiment, the counter and the
bars from the page and computes every answer; a wrong answer first at each goal; nothing is played without his
word): 1462 checks green at 1366×768.

### The kind `slope` — a right triangle that leans (2026-12-05)

`tunable/slope/` (`slope.js` PURE rules, `director.js`, `SlopeScene.jsx`, `slope.css`, `slope.test.js`), registered in
`tunable/kinds.js`. The scene kind of the chapter « Trigonométrie »: ONE right triangle drawn in a real place — B the
foot (the right angle), A the anchor on the ground, C the top. Items: `d` = AB, `h` = BC, `L` = AC, `a` = the angle BAC,
`c` = the angle ACB. `tri(data, shown?)` builds a triangle from two data (what the figure WRITES is `shown`, the two
data by default); `beside(T0, data, shown?)` a second triangle B, C, D that shares [BC]. Skins: `zip` (a zip-line
between a tree and the ground), `ladder`, `mast`, `slide`. A scene is
`{ kind: 'slope', skin, host, look, goals: [{ kind, pool, need, battery, once, intro, again, ask(n), evidence(n) }] }`.

| Goal | What he does | His answer |
|---|---|---|
| `sides` | names the three sides for the angle marked in gold | `{ d, h, L }` = 0 hypoténuse, 1 adjacent, 2 opposé |
| `same` | a second cable k times as long: sets its height (or its ground) so that it keeps the slope | `{ n }` |
| `ratio` | builds cos, sin or tan as a quotient of two sides | `{ top, bottom }` |
| `step` | chooses the tool (cos, sin, tan, Pythagore, « 90° − ») and the operation; `ops: false` asks the tool alone; `ride: true` sends Zéro down the cable on success | `{ tri?, tool, op }` |
| `seek` | turns his ray until the quotient of the two written lengths is the line of his angle | `{ deg }` |
| `round` | rounds what the calculator shows to the unit or to the tenth | `{ u, t }` |

A wrong launch says what is wrong with HIS choice (`unlinked`, `missing`, `noangle`, `kind`, `key`, `elsewhere`,
`value`), never the right one. `checkSlope(scene)` refuses an angle outside 12°–78°, a length of 100 or more, a
one-launch pool of fewer than two questions, a question dealt twice, a `step` whose wanted item is already written.
Place pictures of the park: `tunable/parts.jsx › ART` (`tyrolienne`, `deuxcables`, `echellecorde`, `descente`,
`toboggan`, `filet`, `fichesecurite`). A `step` on an angle offers the direct key or the arc key (op 0 / op 1); the
arc of a tangent above 1 is not clamped (fixed 2026-12-05 — only a cosine or a sine is held to 1). A display is CUT
after six decimals (`cut(v, n)`), on the calculator, on the formula line and in his table: the screen and the host's
sentence show the same digits. A question may say `follows: true` (2026-12-05): it WRITES on the figure what the
question before it asked — a measure found, carried to the next step — and is dealt only after a hit; after a miss
`nextIndex(pool, i, false)` skips it, so a measure he missed is never told (`checkSlope` refuses a pool whose first
question follows, or that has fewer than two questions that follow nothing). More place pictures: `cordes`,
`grandmat`, `haubans`.

### Lesson U: `cosinus-sinus-tangente` (chapter « Trigonométrie », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `agility-club` on kit2d (walk `apps/web/e2e/agility-club.mjs`); the road described here is no longer reachable.**

« Cosinus, sinus et tangente d’un angle », the first lesson of the story « Le parc dans les arbres » — a treetop
adventure park, on foot. Compiled whole by `npm run lesson:build -- cosinus-sinus-tangente`; by hand: `world/yard.js`,
`world/places.js`, `world/waves.js`, `world/places.test.js`. Its road: the warm-up (the hypotenuse, a quotient, a cross
product); « La première tyrolienne » (`sides` ×2 then one launch, the angle in A then in C → 🗝 cotes, P1); « Les deux
câbles » (`same` ×2 — the long cable keeps the quotient —, `ratio` ×3, one launch → 🗝 rapports, P2; the words
cosinus, sinus, tangente come only after the two cables); « L’échelle de corde » (`step` without operation ×3, one
launch → 🗝 choisir, P3); « La grande descente » (`step` with `ride`: the asked length on top ×2, below ×2, one launch
→ 🗝 longueur, P4); each key place followed by its lesson window, then the carnet, the brevet challenge, the fiche. In
a written answer and in the bank, « which quotient » is typed as a code: 1 cosinus, 2 sinus, 3 tangente. The bank
refuses a case whose rounding to the tenth is doubtful. Oracle: `scripts/practice-oracle/cosinus-sinus-tangente.mjs`
(105 answers recomputed from the sheets' text). Lab: `trig-atelier` (LESSON_LAB.md). NOT written: the class board.
Walk: `e2e/lessons/cosinus-sinus-tangente.tunable.mjs` (it reads the figure and computes every answer with its own
trigonometry; a wrong answer first at each goal): 1550 checks green at 1366×768.

### Lesson V: `calculer-un-angle` (chapter « Trigonométrie », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `sailing-base` on kit2d (walk `apps/web/e2e/sailing-base.mjs`); the road described here is no longer reachable, and no lesson opens the kind `slope` any more.**

« Calculer un angle », the second lesson of the story « Le parc dans les arbres »: the park builds its children's
corner, on foot. Compiled whole by `npm run lesson:build -- calculer-un-angle`; by hand: `world/yard.js`,
`world/places.js`, `world/waves.js`, `world/places.test.js`. Its road: the warm-up (writing a quotient, naming the
sides — both linked to lesson 1 —, rounding a decimal); « Le toboggan des petits » (skin `slide`: `seek` ×2 — two
lengths are measured, he looks for the angle by trials, the formula line compares the quotient with the line of HIS
angle —, then `step` on the angle ×2 — the direct key or the arc key, the word « arc » comes only there —, one launch
→ 🗝 mesure, P1); « Le filet d’escalade » (skin `ladder`: `step` without operation ×3, the angle asked at the foot or
at the top, one launch → 🗝 ligne, P2); « La fiche de sécurité » (`round` to the degree ×2, to the tenth of a degree
×2, one launch → 🗝 arrondir, P3); each key place followed by its lesson window, then the carnet, the brevet
challenge (the children's slide and its rule « 25° at most »), the fiche. The bank refuses a case whose rounding to
the degree or to the tenth is doubtful; a level-1 family reads a table of values backwards, without a calculator.
Oracle: `scripts/practice-oracle/calculer-un-angle.mjs` (100 answers recomputed from the sheets' text). Lab: the
chapter's `trig-atelier` (its view « angle »). NOT written: the class board. Walk:
`e2e/lessons/calculer-un-angle.tunable.mjs` (it reads the two lengths written on the figure, the calculator's screen,
and computes every answer with its own trigonometry; a wrong answer first at each goal): 1352 checks green at
1366×768. The gestures shared by the chapter's walks live in `e2e/lib/tunableSlope.mjs`.

### Lesson W: `resoudre-un-triangle-rectangle` (chapter « Trigonométrie », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `preau-site` on kit2d (walk `apps/web/e2e/preau-site.mjs`); the road described here is no longer reachable.**

« Résoudre un triangle rectangle », the third lesson of the story « Le parc dans les arbres »: the park raises its
great mast, on foot. Compiled whole by `npm run lesson:build -- resoudre-un-triangle-rectangle`; by hand:
`world/yard.js`, `world/places.js`, `world/waves.js`, `world/places.test.js`. Its road: the warm-up (Pythagoras —
linked to the legacy 4e lesson —, choosing a quotient, finding an angle — linked to lessons 1 and 2); « L’atelier des
cordes » (skin `zip`: `step` without operation, FOUR tools — the three lines and Pythagoras — ×4, one launch → 🗝
outil, P1); « Le grand mât » (skin `mast`, one triangle, five tools with « 90° − »: a wire and its angle, then two
lengths — the whole triangle one measure at a time, each measure found written on the figure for the next step
(`follows`), ×3 and ×3, one launch → 🗝 resoudre, P2); « Les deux haubans » (skin `mast`, two triangles: he says in
which triangle he works; the mast's height found in ABC is then written in both and an item of BCD is asked
(`follows`), ×4, one launch → 🗝 accoles, P3); each key place followed by its lesson window, then the carnet, the
brevet challenge (the great mast: a wire of 25 m at 62°, the other anchor 15 m away), the fiche. In a written answer
and in the bank, « which tool » is typed as a code: 1 cosinus, 2 sinus, 3 tangente, 4 Pythagore. The bank refuses a
case whose rounding is doubtful AND a two-step case whose second answer would change if the first result were rounded
(`steady`). Oracle: `scripts/practice-oracle/resoudre-un-triangle-rectangle.mjs` (100 answers recomputed from the
sheets' text). Lab: the chapter's `trig-atelier`. NOT written: the class board. Walk:
`e2e/lessons/resoudre-un-triangle-rectangle.tunable.mjs` (it reads the items written on each triangle and the item
named on the formula line, and computes every answer with its own trigonometry; a wrong answer first in each place —
and it checks that no height is written after a miss): 1302 checks green at 1366×768. The walk's fit check
(`e2e/tunable-world.mjs`) skips the SVG KaTeX draws for a root sign: it is 400 em wide and clipped by its own span.

**[Deleted 2026-12-10 by the founder, with every end-of-unit lesson: the paragraph below is history.]** The unit's last lesson, `vers-le-brevet-trigonometrie` (built 2026-12-05, NOT played by the owner), had NO world: it is
the rapid revision of the unit on `features/versLeBrevet` (the chapter on one screen, three lessons' cards, two solved
exercises — a footbridge, a chairlift and its ski run, two right triangles on one height —, a quiz of nine). Its three
boards are its own (`manips.jsx`, classes `tg-`): the two sides a line compares, touched on the triangle (the angle
looked at changes from one round to the next); an angle turned by 5° until its line takes the quotient of two lengths;
the calculation of a length assembled from a line and an operation (a wrong operation is refused by the SIZE of what it
gives: a leg longer than the hypotenuse). Walk: `e2e/vers-le-brevet.mjs --lesson=vers-le-brevet-trigonometrie
--chapter=espace_geometrie` (for this unit it also refuses a card whose text overflows). The chapter is whole.

### The kind `solid` — a volume measured by the water it pushes out (2026-12-05)

`tunable/solid/` (`solid.js` PURE rules, `director.js`, `SolidScene.jsx`, `solid.css`, `solid.test.js`), registered in
`tunable/kinds.js`. The scene kind of the lesson « Volume d’une boule et de solides assemblés »: the equipment room of a
swimming pool, where a thing is lowered on a rope into a basin full to the brim and the water it pushes out runs into a
graduated jar. Lengths are in DECIMETRES, so a volume in dm³ is read in litres. A piece is
`{ s, r?, h?, a?, b?, flip?, hole? }` (`s`: `ball`, `half`, `cyl`, `cone`, `box`, `pyr`); a solid is one to three pieces
stacked from the bottom up, a `hole` being carved out of the first. A scene is
`{ kind: 'solid', skin, host, look, goals: [{ kind, pool, need, once, intro, again, ask(n), evidence(n) }] }`.

| Goal | What he does | His answer |
|---|---|---|
| `dip` | chooses the radius of a ball and lowers it: the jar reads its volume, a row r, V, V ÷ r³ is kept (`need` DIFFERENT radii) | `{ r }` |
| `law` | writes the ball's formula: the number in front of π (`COEFS`) and the power of the radius (`EXPS`); `diam`: the figure gives the diameter and he also chooses the number he raises | `{ coef, base?, exp }` |
| `exact` | one round solid: the number k of its exact volume kπ | `{ k }` |
| `approx` | the calculator shows kπ: he rounds it to the unit or to the tenth | `{ u, t? }` |
| `parts` | a solid of two or three pieces: he names each | `{ p0, p1, p2? }` |
| `total` | two pieces: added or taken away, then the volume (k of kπ, or the plain number) | `{ op, k }` |

Whatever he announces is PLAYED: his volume is a mark on the jar, then the solid goes down and the water says the
volume. After a miss the scene says only « plus » or « moins » than his mark and the jar's graduation numbers are NOT
drawn — the right volume is never readable (`.so-grad__text`, `[data-so-read]`; the lesson's walk checks both).
`checkSolid(spec)` throws on data the scene cannot play. Place pictures: `tunable/parts.jsx › ART` (`ballons`,
`flotteurs`, `bouees`, `balises`). A claim of the lesson holds at most three naturals under 1000 (`numbersOf`): a longer
answer is packed (`lawOf` in the lesson's `places.js`).

### Lesson X: `volume-boule-et-assemblages` (chapter « Grandeurs composées et volumes », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `chocolate-workshop` on kit2d (walk `apps/web/e2e/chocolate-workshop.mjs`); the road described here is no longer reachable.**

« Volume d’une boule et de solides assemblés », the first lesson of the story « Le centre aquatique » — a swimming pool
gets ready for its opening day, on foot. Compiled whole by `npm run lesson:build -- volume-boule-et-assemblages`; by
hand: `world/yard.js`, `world/places.js`, `world/waves.js`, `world/places.test.js`. Its road: the warm-up (a cube of a
number — linked to the legacy 4e lesson —, a solid named, the volume of a block or a cylinder — NO lesson link); « Le bac
à ballons » (`dip` ×3 — three radii, the quotient V ÷ r³ stays —, `law` ×2, one launch with a diameter → 🗝 boule, P1);
« La réserve des flotteurs » (`exact` ×3, `approx` ×3, one launch → 🗝 exacte, P2); « L’atelier des bouées » (`parts`
×3, one launch → 🗝 décomposer, P3); « Le quai des balises » (`total` ×4 — a dome on a tube, a cone carved out of a
cylinder, straight pieces —, one launch → 🗝 assemblage, P4); each key place followed by its lesson window, then the
carnet, the brevet challenge (« La grande bouée du bassin », to the litre), the fiche. Oracle:
`scripts/practice-oracle/volume-boule-et-assemblages.mjs` (ten families, every answer recomputed from the sheets'
text). Lab: `volume-atelier` (LESSON_LAB.md). NOT written: the class board. Walk:
`e2e/lessons/volume-boule-et-assemblages.tunable.mjs` (it reads the measures written on the figure and computes every
volume itself; a wrong answer first in each place, after which it checks that no volume can be read): 1556 checks green
at 1366×768.

### The kind `rate` — a compound quantity measured, used, checked by its units (2026-12-05)

`tunable/rate/` (`rate.js` PURE rules, `director.js`, `RateScene.jsx`, `rate.css`, `rate.test.js`), registered in
`tunable/kinds.js`; it wears the shell classes of `meter` (`mt-*`) and of `solid` (`so-*`). The scene kind of the lesson
« Vitesse, débit, masse volumique »: a room of the same swimming pool where a buoy drifts down the river channel
(`speed`), a pump fills a tank (`flow`), a block hangs over a scale (`dens`). A unit is `[tops, bottoms]`
(`[['L'], ['min']]` is L/min); `workOf` multiplies or divides two units and strikes what stands on both sides. A scene
is `{ kind: 'rate', host, look, goals: [{ kind, pool, need, once, intro, again, ask(n), evidence(n) }] }`.

| Goal | A question | What he does | His answer |
|---|---|---|---|
| `find` | `{ q, uA, uB, a, b }` — two measures | writes their quotient and chooses its unit among three (`uA/uB`, `uB/uA`, `uA·uB`) | `{ v, unit }` |
| `use` | `{ q, uA, uB, r, known: 'A' \| 'B', val }` — the quantity and one measure | chooses × or ÷, writes the result | `{ op, v }` |
| `check` | `{ x: { v, u }, op, y: { v, u }, opts }` — a calculation with its units | chooses the unit of its result among three or four | `{ unit }` |

Whatever he announces is PLAYED. `find`: the measure runs, then a ghost shows where HIS quantity would have led —
« plus » or « moins » than the measure. `use`: a distance, a volume or a mass he announces is planted as a mark, then
the measure runs past it or stops short, and the measure's number is NOT written (`[data-rt-read]` absent); a duration
he announces is played for HIS duration. An operation that does not fit is refused by its units and nothing is played.
`check`: a hit works the units on the board as fractions (written, turned over for a division, struck out —
`[data-rt-board]` 0 → 2); after a miss the board stays unworked. A miss never tells the right answer and deals another
question. The words of a choice (`unit`, `op`) are dealt anew at each question (`M.order`). `checkRate(spec)` throws on
data the scene cannot play (a quotient or an answer that is not whole, a unit offered twice, no unit or two units that
are the result's). Place pictures: `tunable/parts.jsx › ART` (`mesures`, `ouverture`, `unites`).

### Lesson Y: `grandeurs-composees` (chapter « Grandeurs composées et volumes », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `fire-cadets` on kit2d (walk `apps/web/e2e/fire-cadets.mjs`); the road described here is no longer reachable.**

« Vitesse, débit, masse volumique », the second lesson of the story « Le centre aquatique » — the day before the pool
opens, on foot. Compiled whole by `npm run lesson:build -- grandeurs-composees`; by hand: `world/yard.js`,
`world/places.js`, `world/waves.js`, `world/places.test.js`. Its road: the warm-up (a coefficient of proportionality and
a compound quantity read — linked to the two legacy 4e lessons —, a duration converted — NO lesson link); « La tournée
des mesures » (`find` ×4 — the river's current, a pump, a block of foam —, one launch → 🗝 composee, P1); « Le jour
d’ouverture » (`use` ×2 with a duration known, `use` ×3 with a distance, a volume or a mass known, one launch →
🗝 mesure, P2); « Le tableau des unités » (`check` ×4, one launch → 🗝 unites, P3); each key place followed by its lesson
window, then the carnet, the brevet challenge (« Le remplissage du grand bassin »: a flow from a meter, the volume of a
box and its filling time, a calculation refused by its units, a mass), the fiche. Every answer is a whole number (the
units g/L, kg/L, m³/h, m/min are chosen for it). Oracle: `scripts/practice-oracle/grandeurs-composees.mjs` (ten
families; it reads every measure WITH its unit and works the units of a calculation with its own algebra). Lab:
`rate-atelier` (LESSON_LAB.md). NOT written: the class board. Walk: `e2e/lessons/grandeurs-composees.tunable.mjs` (it
reads the question's measures and the words on the buttons and computes every answer itself; in each place wrong
answers first — a wrong number, a unit turned over, the other operation —, after which it checks that the right answer
is nowhere on the screen): 1376 checks green at 1366×768.

### The kind `convert` — a quantity said in another unit (2026-12-05)

`tunable/convert/` (`convert.js` PURE rules, `ConvertScene.jsx`, `convert.css`, `convert.test.js`), registered in
`tunable/kinds.js`; its director is `rate`'s (`rate/director.js`, which now takes the kind's rules module as its last
argument — `director(S, ctx, bump, R)`). The scene kind of the lesson « Convertir des vitesses, des débits et des
volumes »: a room of the same swimming pool with a board and, for a rate, two lanes (what passes during the old
duration, what passes during the new one), for an area or a volume a square or a cube cut in the small unit. A scene is
`{ kind: 'convert', host, look, goals: [{ kind, pool, need, once, intro, again, ask(n), evidence(n) }] }`.

| Goal | A question | What he does | His answer |
|---|---|---|---|
| `chain` | `{ q: 'speed' \| 'flow', v, from: [uA, uB], to: [uA2, uB2] }` | says what the upper measure becomes (× k, ÷ k, a decoy), counts the old duration in the new one (60, 100 or 3 600), writes the result | `{ size, time, v }` |
| `power` | `{ dim, big, small, v, dir: 'down' \| 'up', litre? }` | chooses × or ÷, writes the exponent of 10 | `{ op, n }` |

Whatever he sets is PLAYED on the lanes or on the shape, and the board writes HIS calculation. When his steps hold but
his result does not, the board is written BARE (`linesOf(G, n, his, true)`): the calculations are written, not worked,
and closed by « ≠ » — a miss never puts the right number on the screen. A miss says only more or less and deals another
question; the words of a choice are dealt anew at each question (`ordersOf`). `checkConvert(spec)` throws on data the
scene cannot play (a result that is not a whole number from 1 to 999, a unit it does not know). The gem stands 300 px
past the room's centre, so that Zéro walks on after the last question.

### Lesson Z: `conversions-grandeurs-composees` (chapter « Grandeurs composées et volumes », built 2026-12-05, NOT played by the owner)

**Since 2026-12-12 this lesson OPENS in its own flat world `water-service` on kit2d (walk `apps/web/e2e/water-service.mjs`); the road described here is no longer reachable.**

« Convertir des vitesses, des débits et des volumes », the third lesson of the story « Le centre aquatique » — the
opening day, on foot. Compiled whole by `npm run lesson:build -- conversions-grandeurs-composees`; by hand:
`world/yard.js`, `world/places.js`, `world/waves.js`, `world/places.test.js`. Its road: the warm-up (the powers of ten —
linked to the legacy 4e lesson `puissances-4e`, asked FIRST because the warm-up's walk wants a link on its first
question —, a duration and a length converted — NO lesson link); « Le radar du toboggan » (`chain` on speeds: km/h to
m/s, m/s to km/h, one launch → 🗝 vitesse, P1); « La salle des pompes » (`chain` on flows: the duration alone, then the
volume and the duration, one launch → 🗝 debit, P2); « Le carrelage et la cuve » (`power`: an area, a volume, the litre,
one launch → 🗝 puissance, P3); each key place followed by its lesson window, then the carnet, the brevet challenge
(« Le jour d’ouverture »: the slide's speed from a length and a time, then in km/h; a tank's flow in L/min and in L/s;
two exponents; the number of tiles of a floor), the fiche. Every answer is a whole number under 1 000 (the evidence
claims hold three naturals at most). Oracle: `scripts/practice-oracle/conversions-grandeurs-composees.mjs` (ten
families; it reads every measure WITH its unit and the unit a question asks for, and converts with its own tables).
Lab: `convert-atelier` (LESSON_LAB.md). NOT written: the class board; the three rooms share one decor. Walk:
`e2e/lessons/conversions-grandeurs-composees.tunable.mjs` (it computes every answer itself; wrong answers first in
each place, after which it checks « ≠ » on the board and that the right answer is nowhere on the screen): 1583 checks
green at 1366×768.

**[Deleted 2026-12-10 by the founder, with every end-of-unit lesson: the paragraph below is history.]** The unit's last lesson, `vers-le-brevet-grandeurs-et-volumes` (built 2026-12-05, NOT played by the owner), had NO
world: it is the rapid revision of the unit on `features/versLeBrevet` (the chapter on one screen, three lessons' cards,
two solved exercises — a rain tank made of a cylinder under a half-ball, emptied by a tap; a train, its speed in km/h
and in m/s, a tunnel —, a quiz of nine). Its three boards are its own (`manips.jsx`, classes `gv-`): the volume of a
ball assembled from HIS radius and HIS power (his radius is drawn: it sticks out of the ball or stops short of its
edge; a square is refused as an area); a calculation with two measures, × or ÷ and their order, judged by the unit it
gives (`unitOf` works the units as fractions; the result stays « ? » until the unit is the one asked); a rate said in
another unit, the upper measure and the duration each set among three values (a kilometre of 100 m, an hour of 60 s
are refused as such). Thousands in its plain texts are set apart by U+00A0: the revision's display font draws no
U+202F. Walk: `e2e/vers-le-brevet.mjs --lesson=vers-le-brevet-grandeurs-et-volumes --chapter=grandeurs_mesures` (as
for « Trigonométrie », it refuses a card whose text overflows). The chapter is whole.

### « Le labo de sciences » — the chapter « Puissances et racine carrée » rebuilt as a story (2026-12-05, NOT played by the owner, NOT committed)

**Since 2026-12-12 the three lessons OPEN in their own flat worlds on kit2d: `puissances-d-exposant-negatif` in `paper-mill`, `notation-scientifique-en-probleme` in `aquarium-backstage`, `racine-carree-en-probleme` in `science-stand` (walks `apps/web/e2e/<world>.mjs`); this road is no longer reachable.**

The owner asked to rebuild the chapter « like the notion de fonction, horizontally, with the world of experiments ».
Its three world lessons left the vertical climb of « Le Grand Zoom » for this frame; the climb stays playable at
`?monde=zoom` (`flat.keep: { zoom: 'grand-zoom' }`). One story, on foot (`travel: 'walk'`): the collège's science
club prepares its open day; the host is « Inès, du club sciences ». The three kinds below share the lab's backdrop
(bleed `lab`, `.tw-app[data-tw-bleed='lab']` in `lens.css`, classes `ln-…`) and the director of `rate`
(`rate/director.js`, their rules passed as `R`). (« Vers le brevet » of the chapter was untouched; it was deleted with
every end-of-unit lesson on 2026-12-10.)

#### The kind `lens` — the optics bench (`tunable/lens/`)

Lenses « × a » and « ÷ a » between a lamp and a screen; a pair leaves the bench without changing anything. Goals:
`pairs` `{ a, m, n }` (handles `k`, `side`: how many lenses remain and which sort — never a negative exponent here, the
next place names it), `under` `{ a, m, n }` (`k`, `d`: a⁻ᵏ = 1/d), `unfold` `{ a, m, n, quot? }` (`up`, `down`, `k`,
`side`: the lenses of a written order, then what remains), `count` `{ a, m, n, op: prod | quot | pow }` (boxes; the
exponents counted). Judged in the order `up, down, side, k, d`. `checkLens` refuses bad data and a denominator over 999
on a goal with `evidence` (a claim holds naturals under 1 000). Data attributes `data-ln-*`.

#### The kind `sci` — the lab's board and a ruler of powers of ten (`tunable/sci/`)

A measure or a calculation on the board; he chooses the number in front among three (the same digits, the comma at
three places — held in THOUSANDTHS so that a tenth stays whole), the sign of the exponent and its value; HIS writing is
unfolded line after line and a pin lands on the ruler where HIS number is. Goals: `write` `{ a, e, unit, name, text }`,
`calc` `{ a, m, b, n, op }`, `times` `{ a, m, b, n, text }` (first the operation, `op`: 0 a quotient, 1 a difference,
2 a product). `why`: `op`, `value`, `form` (the same number, not ONE digit in front). After a miss the formula line
never holds a false equality: HIS operation alone, or HIS number « ≠ » the board's. `checkSci` sets `S.rail`, the
ruler's range. Data attributes `data-sn-*`.

#### The kind `root` — the club's workshop: a length known by its square (`tunable/root/`)

On the wall the plan (a square panel of known area, or a mast and its guy-wire, with the right angle) and the lines of
the calculation, written with HIS numbers; on the table a ruler of whole numbers that ZOOMS on a launch (tenths or
hundredths around the root) and a calculator. Goals: `frame` `{ area }` (`lo`: the side between `lo` and `lo + 1`; his
two squares are drawn around the panel), `side` `{ area }` (`u`, `d`: to the tenth, the calculator shows √area),
`hyp` `{ dx, dy }` (`q` the square of the length, then `u`, `d`; the calculator shows the root of HIS square), `order`
`{ area | dx, dy, ask, want }` (`mode`: 0 exact, 1 unit, 2 tenth, 3 hundredth — the decimals follow the form —, then
the number). Every root is computed in whole numbers (`isqrt`, `flooredOf`, `roundedOf`): no float decides a rounding.
`why`: `frame`, `square` (the lengths added, or their sum squared, are named), `mode` (the order's own words are
quoted), `value` (with `cut` when he cut the display instead of rounding). The − and + buttons repeat while held.
`checkRoot` refuses a root ≥ 12, a perfect square to frame or to approach, an order without its words. Data attributes
`data-rc-*`.

#### The three lessons

- `puissances-d-exposant-negatif` — the warm-up, « Le banc d’optique » (`pairs`), « L’image plus petite » (`under`),
  « La commande » (`unfold`), « Les boîtes de lentilles » (`count`), each followed by its lesson window, then the
  carnet, the brevet, the fiche. Walk: `e2e/lessons/puissances-d-exposant-negatif.tunable.mjs`, 1272 checks green at
  1366×768.
- `notation-scientifique-en-probleme` — the warm-up (with one skill more: the rules on powers of ten, linked to lesson
  1), « Le mur des mesures » (`write`), « Le tableau de calcul » (`calc`), « Combien de fois ? » (`times`), then the
  carnet, the brevet, the fiche. Walk: `e2e/lessons/notation-scientifique-en-probleme.tunable.mjs`, 1152 checks green.
- `racine-carree-en-probleme` — the warm-up (with one skill more: Pythagoras, linked to the 4e lesson
  `pythagore-4e`), « Le panneau carré » (`frame`, then `side`), « Le hauban » (`hyp`), « La commande » (`order`), then
  the carnet, the brevet, the fiche. Walk: `e2e/lessons/racine-carree-en-probleme.tunable.mjs`, 1191 checks green.

Each lesson's `world/places.js` is written by hand and `world/places.test.js` recomputes every answer by hand and
checks that every first-try one launch is a claim the server can verify. NOT done: a lab atelier for these kinds, the
class boards, the DZ port.

## Ligne Express — the flat world `ligne-express` (2026-12-06, rounds 2 and 3 the same day; the owner's eight decisions 2026-12-07; the map, the voice's guard and the game feel of round 6 the same day; NOT played by the owner since, NOT committed)

The owner's brief (2026-12-06): « without limiting yourself with the documentation or the game it is built on, build the
ultimate best real-world GAME in 2D to live, practise, see and manipulate numbers, for generation Z and alpha … the
student must be tested on what he needs to know before starting the lesson … you are totally free ». His lesson:
`fonction-lineaire`. Its own engine, plugged into the slab yard's shell like every flat world (`SlabYard` with
`mount = mountExpress`, save slot `ligne-express`). The hike it played before (« Lesson F ») stays at `?monde=randonnee`
(`keep: { randonnee: 'tunable-world' }` — `Tunable.jsx` never re-opens itself), and the training space's levels open there.

**One evening of deliveries on an electric cargo bike, always riding to the right** (`rules.js › SEGMENTS`). Round 2
(owner, 2026-12-06, after looking at round 1): Zéro's card hid a button; the game must fill the screen's width, with a
full-screen mode; the runs faster on → when he knows, slower on ← down to their own pace, more attractive; the lesson's
title in the top bar; the windows that structure the lesson richer and open at any moment from the top right; more
freedom to try cases and move the cards aside; « a game to teach real students who have exams too ». Round 3 (owner,
2026-12-06): the end card's content overflowed; the check-up and the final test must test KNOWLEDGE, not the speed of
the answer — unlimited time, no speed control; the check-up starts with easy questions, to motivate; fun « like a
platform game »: obstacles to jump, enemies to stomp.

| Segment | Free play first | Then the test (the verdict on a miss never gives the right answer) | Brevet copy |
|---|---|---|---|
| `check` — the check-up | — | a TEST RUN (below) of eight questions, the easy ones first (an abscissa read, one notebook's price, f(5) for f(x) = 2x), then a step up, the hardest last (a coefficient, a taxi that is not proportional); the report links each missed topic to its lesson | — |
| `borne` (🗝 lineaire, module 1) | a PIT STOP (rebuilt 2026-12-07, « The station » below): ONE charger, A, 4 %/min (owner, 2026-12-06: three chargers beside the battery were « a bad idea, keep only one »); teammates ride in for a charged pack and say what they need; he drags the plug into a pack of 100 cells — a column of four lights up each minute — and pulls it out when he likes; each charge prints a ticket (minutes, % gained, « gagné ÷ x ») on a line; goals: three durations, one of 10 min or more, the full pack as a bonus | the formula of the charger's screen tested on HIS tickets (f(x) = 4x + 4 refused by his own tickets); a typed prediction — the pack charges to HIS % | f(x) = 4x is linear, f(x) computed |
| `gps` (🗝 droite, 2) | speeds 4, 6, 8 m/s and a ride in traffic (`rideDots`), a dot every 15 s in the ride's colour; a ruler whose two ends he drags — on a steady ride it fits every dot and, stretched, meets the origin; never in traffic; goals: the ruler on two steady rides, one ride in traffic | the typed ordinate of the point of abscissa x on d(x) = 6x: HIS point and the line from the origin through it | the line passes through the origin, the point (x ; 6x) |
| `convoi` (🗝 coefficient, 3) | a RELAY with the team (owner, 2026-12-07, decision 8: teammates, not rivals; the race mechanic stays) — the first teammate: he drags the round end of his own line (or types a) and rides as often as he likes | two relays, a typed, no line to drag; the first typed try counts; where he is at her checkpoint, « le colis ne passe pas » | a = d ÷ t, d(x) = ax, the check |
| `crepe` (🗝 modeliser, 4) | the scale is his: ± a ladle, empty the bowl, take it off or put it back, TARE at any moment (`scaleShows`); a notebook and a live graph follow, a new set-up starts a new series | proportional? (no: the bowl); then HE sets the scale so 0 ladle shows 0 g (`scaleIsProportional` — a TARE with flour inside shows 0 and is still not, he is told why); m(x) = 40x typed; HIS number of ladles for Lou's order, poured | « Soit x… », 40x = need, the sentence |
| `depot` — « Le dépôt » 🏭, the crossroads (the plan of 2026-12-07) | one function under four faces: he sets his line or types his coefficient | six parcels sorted, linear or not, each with its sign; a teammate's copy corrected | — (nothing new is taught) |
| `rush` — « La dernière tournée » 🏁, the final test | — | THREE PARTS since the plan of 2026-12-07 (« The lesson's structure », below): a TEST RUN of five of the lesson's questions at the brevet's format (`world/waves.js`; eight before), then the sort, then the opening problem written; a multiplier ×1–×4 that grows one step every two right answers and NEVER comes down, a « Rebond » +50 for a right answer just after a miss (`rushGain`, decision 6); never on speed | — |

**The frame** is 768 px tall and as wide as the window's shape, never under 1366 (`fit()`): it fills the width; the
⛶ button puts it in full screen. A place is a 960 × 768 scene centred left of a 380 px side column (`places/shell.js`):
the goals of the free play, the controls (`dock`), then Zéro's card docked under them (`data-lx-say-slot`) — it never
covers a control (the walk checks it on every place). The scene's panels (ticket, GPS phone, rival's board, notebook,
brevet copy) move by their grip ⠿. The top bar: the Smarter Academy mark (`/brand/mark-color.svg`, owner 2026-12-06) and the
lesson's title, the route (icons, the step here named), ⚡, « 📘 Fiche », ⛶, 🔊, 🎵, ✕ (a pause, below).

**The speed** (owner, 2026-12-06): on a ride between two places → / D or ▶ goes one step up (×1 ×1,5 ×2 ×2,5 ×3),
← / Q or ◀ one step down, never under the ride's own pace; a dial, streaks and sparks show it; a cone takes it down; it
shortens the trip (a progress bar). A ride is 7 000 px long — about 23 s at its own pace (owner, 2026-12-06: « double
and a bit » the first rides' 3 000). NEVER in a test: the dial is hidden and → / ← move Zéro instead (round 3).

**A test run** (`engine.js › parcelRun`, round 3 — the check-up and the last round): Zéro rides on the ground; for each
question, first a short stretch of road — one obstacle for the first questions, up to three later (`stretchOf`): cones
to jump, « grignoteurs » (little battery-eating bots, our own) to jump over or stomp (+1 ⚡), a ⚡ in the air; a bump costs
NOTHING (decision 6, 2026-12-07; it cost one ⚡ before) — the fun never grades. « Tests sans obstacles » in the pause:
the ⚡ in the air only. Then three answer parcels on balloons, A B C (shuffled, `[data-lx-parcel]`), fly in from the
right and TRAVEL WITH HIM (owner, 2026-12-07: « the robot must be walking and the correct answers must move too with
him until he chose the correct answer »): the road never stops (phase `choose`, the road at `CRUISE` = 170 px/s), each
parcel eases to its place then sways beside him (`carry`: the CSS `translate`, set each frame) for as long as he needs;
he rides under one (← →) and jumps (Space, ↑, a tap) to catch it, or clicks it (Zéro rides there and jumps), or presses
1 2 3; a parcel still flying in cannot be caught. No clock anywhere. A right parcel turns green and the run goes on; a
wrong one turns red — HIS parcel only, the right one is never shown —, loses its balloon and falls behind on the road
(`is-dropped`), Zéro's card says why, and the two others keep travelling: he chooses again until he catches the right
one (no « Continuer »). `onAnswer(i, ok, gate, tries)`: only `tries === 1` is scored — the check-up's report, the
« Rebond », the last round's points and multiplier; a later try only says why, or « Trouvé ! ». During a test Zéro's
card sits top left, clear of the parcels.

**The brevet copy** (`engine.js › brevetCopy`, content `brevet(…)` with fresh numbers): the place's situation as an exam
question and its model answer with holes — a number typed (`[[v]]`), a word picked (`[[right|wrong|…]]`, shuffled).
« Vérifier ma copie » marks each hole; a wrong one turns red and keeps HIS value; all right, the window opens.

**The fiche — the lesson's windows** (`fiche.js`): a window opens after its place (« J’ai compris ▶ »), then lives in
« 📘 Fiche » (top right, any moment; the game pauses), the others locked until lived. Each: the idea, the formula, the
method in steps, the trap, « Au brevet » — a question whose model copy shows only when he asks — and a live lab where he
changes the numbers (`lab.kind`: `machine` — a, « + 4 » or not, x, the table and its quotient; `line` — a and x on a
graph; `ratio` — f(x) ÷ x against the wrong ways; `situations` — four situations, proportional or not). The end card (960
px, round 3) shows the stars, the score, the four windows as four equal cards — icon, title, the window's `short`
formula — that reopen them, then « Refaire la tournée », the lesson's brevet training (`X.training`) and « Terminer ».

**The owner's eight decisions** (2026-12-07: « apply 1 to 8 with the best recommendations » — the council's
recommendations of `docs/reports/ligne-express-council-plan.md`, all taken):
1. *Calculations on the rides* — **DELETED on 2026-12-08** (owner: « remove the questions from the fun game between the
   stages from the kit and all lessons »; A14): `express.rideCalcs`, `calcOf`, `calcVerdict` and their test are gone, the
   ride is pure play. What it was: each ride stopped at a red light at a third and two thirds of the way, two at most
   (`express.rideCalcs[place]`, `[op, a, list]` → a × n or n ÷ a, `rules.js › calcOf`): one bare calculation, typed,
   from the lesson's own computations (4x before the station, 6x and a quotient before the GPS, d ÷ t before the convoy,
   40x and need ÷ 40 before the crêperie and the last round). A wrong result is told by HIS number (`calcVerdict`); after
   two misses another calculation of the same kind comes — never the right result. The ride's clock stops meanwhile.
2. *His bike.* No shop: on the title card, one free choice of colour (five) and helmet (three — `art.js › BIKE_COLORS`,
   `HELMETS`), repainted live on the bike behind the card and in the GPS and the convoy; kept in the save (`look`).
3. *Music.* Since 2026-12-07 (owner: « the music default would be running from the beginning to the end with the
   ability to turn it off; when the student is in a mission stage like La borne, the music sound level goes down »): on
   by default, the WHOLE evening — title card, check-up, rides, places, last round, end —; its own 🎵 (`music` in the
   save); three levels (`music.level`): full on the road and in the tests, DOWN in the four mission places
   (`music.place`), lower still under the fiche and the brevet copies (`music.duck`). It starts at his first gesture
   (the browser's rule; a click that opened the lesson counts). It was in the places only before. 🎵 (or 🔊) off FADES
   the loop, never stops it, so 🎵 on brings the same loop back up (owner, 2026-12-07: « when i turn the music off …
   if then i turn it on it does not work » — `music.start()` returned early while the loop existed). Under Zéro's
   voice it is held lower still (`music.talking`, see « Voice »). Since 2026-12-07 (owner: « integrate real sounds effect into the lesson and a real
   music ») it is a RECORDED lo-fi loop, no longer a pad made in code — see « Sounds » below.

**Sounds** (2026-12-07). Real recordings, all CC0 1.0, found through Openverse on Freesound, each licence checked on its
Freesound page: `apps/web/public/sounds/ligne-express/` and its `CREDITS.md` (file, use, original, author, source). Twelve
effects — a button, a ⚡, a right answer, a success, a wrong answer, a bump, a whoosh, a jump, a stomp, the bike's bell
when a ride starts, the crêpe batter poured, the fiche's page — trimmed, faded, peak-normalised, mono 64 kb/s. The right
answer (`good`) and the success (`great`) are a KALIMBA since 2026-12-07 (owner, on the gameshow ping: « so bad … use
more beautiful one »): one real CC0 kalimba note, re-pitched and laid out as a rising major chord (sol → do; do mi sol
do, then the chord), three soft echoes — a real instrument whose harmony is certain; a perfect copy plays the short one,
so the window that follows never repeats the big one. Not heard by him yet. The music is the
OWNER'S OWN track « Quiet Study Groove » (BeaconLaurel53; his « use this music background : Quiet Study Groove.wav »,
2026-12-07 — it replaced a CC0 lo-fi loop the same day): 2 min 44 s, its end silence cut, faded in and out so the loop
never clicks, 96 kb/s, 1.97 MB, looped by WebAudio; the music's gains (`music.level`) are set for its −16.6 LUFS. `engine.js › RECORDED` holds each
effect's gain and speed jitter; the files are fetched once per page when the first sound plays (never in the entry
bundle) and decoded; until a file is ready, or if it never loads, its old synthesised tone answers. The meters (`tick`,
`charge`) and the lane / speed cues stay synthesised: they follow a number.

**Voice** (2026-12-07; owner: « use [my Google AI Studio key] to generate speech for the lesson … stop, repeat speech,
when it runs automatically … the music background becomes very low when the speech starts »). The voice: Google Cloud
Text-to-Speech, `fr-FR-Chirp3-HD-Puck` (`model: 'cloud-tts'`, owner, 2026-12-07: « use Puck from google text to
speech », chosen by ear on a page of samples beside Piper siwis, Kokoro and four other Chirp 3 HD voices), with a Cloud
key of its own, `GOOGLE_TTS_API_KEY` in `~/.env`, restricted to that API; Chirp 3 HD is free for the first million
characters a month (the lesson is 15 588). Before it the same day: Gemini's Puck (stopped by its daily quota at 47
lines), then Piper's `fr_FR-siwis-medium` (owner: « the speech sounds a robot »). Zéro SPEAKS. The lines are the lesson's: `world/voice.js › voiceOf(X)` → `{ model, voice,
style, dir, lines: { id: { say, screen? } } }`, attached as `EXPRESS.voice` — `say` is what is spoken (the maths as it is
read aloud, no « … », no symbol), `screen` the EXACT text Zéro's card shows. 500 lines — 350 of them the last round's (below) —: every fixed sentence of the
check-up, the rides, the four places, the copies, the last round and the end; the check-up's eight questions and the
sixteen reasons of its wrong parcels; one line per number the lesson DRAWS (`borne-test-<x>`, `gps-line-<speed>`,
`convoy-first-<name>`, `crepe-test-<need>` …); the four windows' idea, method, trap and brevet answer (`win-<key>-<part>`).
A sentence built from HIS answers has no line and stays text (`voice.misses` in `__lx`). The mp3 are made OFFLINE by
`node scripts/voice/generate-voice.mjs --script <lesson>/world/express.js --out
apps/web/public/sounds/ligne-express/voice/<dir> [--jobs 4] [--only id,…]` — `model: 'piper'`: Piper installed in
`~/.local/share/piper` (`speakPiper` says how), no key, no quota; `model: 'cloud-tts'`: Google Cloud
(`speakCloud`), made then heard like Piper's; any other model is a Gemini speech model, its key read
from `GEMINI_API_KEY` in the environment or `~/.env` (never written, logged or shipped), 100 requests a day: mono 48 kb/s, silences
trimmed, peak −3 dB; « the ear » transcribes each clip and compares it with `say` (`judge`: numbers set aside, € and %
spelled out; recall ≥ 0.9, length ≤ ×1.25) — with Piper it is LOCAL, Whisper through faster-whisper
(`scripts/voice/ear.py`, run once over the whole batch, no key; Google's prepaid credits on the owner's key ran out on
2026-12-07): a quick ear (`small`) first, then a finer one (`large-v3`, `--ear2`) over what the quick one refused only;
the comparison folds French homophone endings (`fold`: trouvé / trouvez, « fois » / « x », « km »…), splits glued
digits and letters (« 4x ») and allows one word of slack in the length; what the voice says wrong is respelled for it
alone in the script's `pronounce` list, the ear still comparing with `say` (empty for Cloud Puck; Piper needed « deux
ix », « Kènndji », « borne ha », « Essaye »). With Cloud Puck on 2026-12-07, 149 of 150 lines were heard right;
`gps-play` is refused because the ear hears « deux bouts ronds » as « deux bourrons ». With a Gemini model it is `gemini-3.8-flash` and a refused clip is made again, three tries; `manifest.json` keeps a hash per line,
so only a changed line is made again (its `ENCODER` version too). NO style direction: every one tried was read aloud by
the voice. The model answers with a whole WAV whose `data` chunk is followed by a 7.7 KB `C2PA` chunk (the provenance
label of AI-made media); read as bare samples it played as a 0.16 s burst at the end of every clip (owner, 2026-12-07:
« at the end of each speech there is a noise »): a WAV is now read as a WAV (encoder 2, every clip made again), and
`tailNoise` refuses a clip that ends on a short loud burst after a true silence. The SynthID watermark stays in the
sound; the C2PA label is not carried into the mp3 — `CREDITS.md` says the voice is AI-made. In the engine
(`engine.js › voice`): a card whose text is a line's `screen` plays it by itself (`say(text, mood, { voice, queue, mute
})`), a text with no line stops the voice, the same sentence again while he says it does not restart it; the check-up
reads « hello » then its introduction; each question is read when its three parcels fly in — NOT when its bar appears
over the obstacles (owner, 2026-12-07: « speech starts talking before the question appears ») —, after « Bonne réponse ! »
if he is still saying it (`queue`), the first time followed by how to catch a parcel; an automatic reading starts 0.45 s
after its card (`LEAD`: cards and the question bar fade in over 0.3 s), ▶ and 🔁 at once; a line whose clip is missing
is forgotten (no ⏸ / 🔁 for it); the last round's card is read; a window reads its idea when it shows and has a ▶ on its idea, method and trap —
the brevet ▶ waits INSIDE the hidden model copy (its reading says the answer: he tries first) —; closing the window stops
its reading and gives his card its own line back (`cardSeq`: 🔁 never replays a closed window). A window's ▶ is ⏸
while its block is read (▶ again goes on where it paused, `press`), and when a block's reading ends by itself the NEXT
visible ▶ glows (`is-next`; owner, 2026-12-07: « highlight the second button … so the student will know it is
playable »). THE WORDS LIGHT UP one by one as he says them, everywhere in the lesson (owner, same day): the element
that shows a line carries `data-lx-read="<id>"` (his card for the lines whose `screen` is its text, the question on top,
each window block); its words are wrapped once in `.lx-w` (a formula is one piece, its `.katex`); `timings.json`, made
offline by the generator's local ear (`EAR_WORDS=1`, Whisper word times matched to `say`, `timesOf`), gives each word
of `say` its [start, end]; the shown words are matched in order to the said ones and a piece shown otherwise (a
formula, « 15 » said « quinze ») takes the time of the words said between its matched neighbours (`follow`);
`.lx-w.is-now` is the word being said, it stays where he paused. Zéro's card carries ⏸ / ▶ (pause, resume where he stopped) and 🔁 (from the start), mouse only (they never
take the keyboard's focus: Space jumps); 🗣 in the top bar turns the voice off (`voice` in the save, on by default), 🔊
off silences it too. While he speaks the music drops to 0.05 (`music.talking`), and comes back 0.6 s after he stops.
Clips are fetched when first said (never in the entry bundle), before his first gesture a line waits (`blocked`) and plays
at it. **The last round is read** (owner, 2026-12-07: « the questions of la dernière tournée are not being read »): its
questions are dealt with fresh numbers, so `world/voice.js › rushLines` records a line for EVERY text the round can show
— each question, each reason of a wrong parcel (350 lines: `rush-<kind>-<numbers>`, `rush-<kind>-why<k>-<numbers>`, one
per distinct screen text). `world/waves.js` is their single source: `RANGES` (the numbers each kind draws), `TEXTS`,
`allNumbers(kind)`, `shownOf(kind, numbers)`; the generators are built from the same table (`waveOf`), so a question
dealt and its line can never differ. The round passes the question's line to the test run (`voice: BY_SCREEN.get(w.q)`).
A lesson whose final test draws numbers must do the same. Not voiced: the brevet copies' statements (owner's choice: later).
4. *The pause.* ✕ opens it (it quit at once before): « Reprendre », « Tests sans obstacles » (off by default, kept in the
   save as `noFoes`), « Quitter la leçon ».
5. *The fiche and the evidence.* The fiche stays open at any moment; an answer given after he opened it on that question
   (`fresh()` marks a new question) is « aidée »: kept in the save (`aided`), never sent as evidence, and one kind word
   in a toast, once in the evening.
6. *The score only goes up.* No combo reset (the multiplier above), « Rebond » after a miss (also in the check-up,
   +2 ⚡), a bump costs nothing, at least one star for a finished evening (`rushStars`).
7. *A longer evening* (the depot ride, tracing, a second item per place, about 6–8 minutes) — accepted; those items are
   Phase 1 / 2 of the plan, not built yet.
8. *The relay* (the convoy row above).

**The station** (`places/borne.js`, rebuilt 2026-12-07; owner, on a screenshot of the first station — a schematic
battery, Zéro standing idle, a « Maintiens pour charger » button in the side column: « i did not like this one … when i
said you are totally free i mean you could change everything »; NOT played by him since). Under the station's canopy, at
sunset: the charger, a bench with a PACK OF 100 CELLS (25 columns of 4, one cell a percent, a ruler of minutes under
it), Zéro beside the charger, a line where the tickets hang. ONE gesture, on the object: he drags the plug into the
pack's socket (a click on the plug or Space do the same; a chip and a dotted path show it the first time) — one minute
is 0,4 s of play and lights ONE COLUMN of four cells, a « +4 % » rises from it: x minutes are x columns of 4, the pack
IS 4 × x — and pulls it out when he wants (at 100 % it comes out by itself). The charger prints a ticket (« 7 min ·
+28 % · 28 ÷ 7 = 4 ») that flies to the line (six at most, a duration once). The free play's goals are said by PEOPLE
(`rules.js › stationWish`, `wishMet`, tested): the convoy's teammates ride in one after the other with an empty pack —
a first charge, then 10 minutes or more, then a duration not tried yet until he has three, then the full pack, then for
as long as he likes an EXACT percentage flagged on the pack (he stops the charge on the flag). A wish that is met is a
« merci » and +2 ⚡; one that is not met is never a failure: its ticket is printed all the same and the next client asks
again. The client leaves with the pack, the next one lays his own on the bench (no pack, no charge). The side column
keeps the three goals and « J’ai fini mes essais ▶ », shown once he has three durations and a long one. The formula
step shows on each ticket what the chosen formula says for it (« f(7) = 11 ✗ »), on the charger's screen the formula;
the prediction's client is « une livreuse » who rides in, and the pack charges to HIS percentage while the clock says
when. `__lx.station()` gives the walk the minutes, the wish, whether a pack is on the bench. Five of the station's voice
lines were re-worded for it (`borne-play`, `borne-short`, `borne-more`, `borne-formula`, `borne-formula-ok`) and made
again with the same voice (514 characters sent, free).

**The lesson's structure — the plan of 2026-12-07** (`docs/reports/ligne-express-lesson-structure-plan.html`; owner:
« execute the plan and push yourself to the limit » — taken as his go on its six recommendations, which he did not name
one by one). Built step by step; what is NOT in this paragraph is `Planned`.
- **What he knows** (`learning.js`, pure, `learning.test.js`; saved under `learn`): for each key of the lesson the FORMS
  he succeeded in at his first try (`choose`, `predict`, `reverse`, `read`, `decide`, `explain`, `write`) and a level that only
  climbs — à découvrir, découvert (he lived the place), réussi (two different forms), solide (an outing on a later day);
  the MISTAKE FAMILIES of the lesson (`express.js › families`: additive, count, inverse, undo, grows, swap, origin),
  each with how often it was met and repaired; the evening's day and its outings (J+1, J+3, J+7, J+21); his two
  answers to the opening question (`opening`, `closing`). A place talks to it through `ctx.learn`: `seen(key)`, `ok(key, form)`,
  `miss(family, numbers)`.
- **The diagnosis: a mistake becomes a repair.** A wrong typed answer is given a family by `rules.js › familyOf` (the
  ways one goes wrong: a + x, a·x ± a, an inverted quotient, a product not undone); a wrong CHOICE names its own
  (`family` on the choice). The first of a family gets its reason, as before. The SECOND since the last repair opens
  « L’atelier express » (`repairs.js`, over the evening like a window, once Zéro has finished his sentence): he slides
  over a small pack minute after minute — a column of `a` cells each, the sum « 4 + 4 + 4 + 4 = 16 » and the product
  « 4 minutes : 4 × 4 = 16 » write themselves —, then ONE question on HIS numbers between two WRITINGS (« 4 × 18 » or
  « 4 + 18 »), never between two results. A wrong writing is refused and stays wrong; the right one closes the card, the
  family's count starts again, the badge « Réparation ». Built for `additive` and `count`; the five other families keep
  their reason only (`Planned`: their gestures).
- **The places' kit** (`places/shell.js`): `P.reasons(list, id, onRight, nums)` — a choice between reasons dealt anew,
  a wrong one refused with what is wrong with IT (`why`), kept wrong on the screen, its `family` counted — and
  `P.estimate(text, [[id, label], [id, label]], data, pick)` — two answers by eye, judged later by the world. The four
  places use them; each place gives the walk `__lx.station()` (its phase and the numbers it drew).
- **The GPS in five beats** (`places/gps.js`): VIVRE the rides and the ruler · DIRE what his steady rides have in
  common (« alignés ET par l’origine »; « ils montent » is refused by his own ride in traffic) · PRÉVOIR an estimate
  against a dotted line at 480 m, the ordinate typed, « pourquoi cette ordonnée ? » · VARIER (1) the reverse question:
  a client's distance drawn across the board, he types the ABSCISSA, his point is placed on the line (too high, too
  low, or delivered — « antécédent »); (2) the trap: a teammate at the same speed with 120 m of head start — the world
  drops his eight dots, HE lays the ruler on them, the line meets the axis at (0 ; 120), then « linéaire ou pas ? »;
  (3) a teammate's point with abscissa and ordinate swapped — he says it, then DRAGS the point to its place (it snaps
  to 5 s and 30 m; the arrows move it too) · ÉCRIRE the copy.
- **The convoy in five beats** (`places/convoy.js`; ONE test relay now, not two): VIVRE the practice relay · DIRE how
  he found his speed (d ÷ t; t ÷ d and d − t refused with where they would have left him) · PRÉVOIR the typed relay,
  then « que veut dire ce nombre ? » — the distance of ONE second · VARIER (1) the point of abscissa 1 on her whole
  line, under a loupe: its ordinate is the coefficient (the form `read`); (2) the trap: a teammate with two checkpoints
  (20 ; 160) and (40 ; 280) — he drags his line through the first, then through the second, never both — « linéaire ou
  pas ? »; (3) a teammate's quotient written upside down, that he names then corrects · ÉCRIRE the copy.
- **The crêperie in five beats** (`places/crepe.js`): VIVRE Lou's bowl, then the scale he sets (its question
  « proportionnelle ? » IS this place's non-example: a right answer at the first try is the form `decide` and the badge
  « Œil de lynx ») · DIRE m(x) · PRÉVOIR an estimate (fewer than 14 ladles, or 14 and more), his ladles poured, « pourquoi ? »
  (an equation, not an image) · VARIER (1) the other way round: Lou pours a number of ladles at once, he predicts the
  MASS, the ladles are poured (« l’image »); (2) Lou's note « 9 louches → 610 g », the bowl weighed with the flour: he
  names it, then weighs again HIMSELF — empty, TARE, pour — until the scale shows the flour alone · ÉCRIRE the copy.
- **x and f(x) before the coefficient** (a council of 2026-12-08, on the owner's question « is it better or not to
  explain what represent x and what represent f(x) before talking about the coefficient a = 4 »; he said « do the
  recommendations »; NOT played by him). The letters are never explained: they sit on what he handles. (1) While he
  charges, the two counters read « x = 7 min » and « f(7) = 28 % », and a ticket of the charger A is printed « x = 19 min
  / f(19) = 76 % »; its last line is left open, « 76 ÷ 19 = ? ». (2) After the free play (`quotientPhase`) the quotient
  is HIS: the two shortest tickets are asked one after the other (`[data-lx-row].is-ask`, field `borne-quot`), a wrong
  number is multiplied back against the ticket (« 5 × 6 = 30 : le ticket dit 24. ») and never replaced; two written,
  every ticket shows the same one and Zéro names the proportionality. (3) ONE prediction before any formula
  (`guessPhase`): « f(10) = ? » on the first duration of `borne.guesses` he has no ticket for, typed (`borne-guess`),
  run on the pack as every prediction; right, « le 10 devient x ». (4) Only then the formula screen — « x minutes
  branchées, f(x) % gagnés : quelle formule ? » —, whose test writes each tile's SUBSTITUTION on each ticket
  (`tile.sub(x)`: « 4 × 19 + 4 » then « = 80 ✗ »); the tile x⁴ left for a real mistake, x ÷ 4. (5) The right formula
  names the coefficient (« ce que donne chaque minute »), and the window « Fonction linéaire » opens its method on
  « f(19) se lit f de 19 : c’est l’image de 19, pas un produit ». The rule for every later lesson: a letter appears on
  the object it names, in his hand, before any formula is chosen; a quotient the lesson rests on is computed by him.
- **The four other stops rebuilt as places** (owner, 2026-12-08, on the plan's cards of the GPS, the convoy, the
  crêperie and the depot: « very weak in term of user interface and even user experience … make them more
  interesting »; NOT played by him). The phases, the learning evidence and the sentences are unchanged; the scene and
  the gesture are new. **The GPS** (`places/gps.js`) is a LIVE ROAD beside the GPS's own screen. THE ROAD IS THE AXIS
  OF DISTANCES (owner, the same day: « make the road vertically … so that the lines that connect the points on the
  road and the points on the graph will be horizontal »): it stands at the left of the graph, on the same scale
  (`RY(m) = gr.py(m)`), the bike rides it from the bottom to the top, and a pin on its edge and its dot on the graph
  are at the same height — the beam between them is horizontal. A 3D ILLUSION (owner, the same day: « create a 3d
  illusion, the vélo-robot must look like they are really going forward »): the road is drawn in perspective — wide
  at the bottom, narrow and hazy at the top, dashes shorter as they go (`HW(y)`) — and Zéro is seen FROM BEHIND
  (`art.js › zeroBikeBack`), pedalling while a ride or a glide runs, drawn smaller as he goes (`SCALE(y)`); the cars
  of the rush hour and the teammate are seen from behind too. Only the HEIGHT of a distance is exact; the width and
  the size are the illusion. The rule for every place: an object shown beside a
  graph lies along the axis of its quantity, on the axis's scale. A throttle whose knob he pulls up to a notch — or clicks a notch — (`[data-lx-knob]`,
  `[data-lx-speed="s4|s6|s8"]`), a traffic light for the rush-hour ride (`[data-lx-speed="jam"]`, cars on the road);
  no « hold » button: a ride starts by itself, the bike really rides the 120 s in about four seconds, and every 15 s a
  pin drops on the road's edge while a horizontal beam carries the same point onto the screen. Later the street runs HIS numbers
  (`rideTo`): the bike rides to the distance he typed for a time, stops before, at or past the client's house for the
  seconds he typed, and the teammate of the trap starts at the 120 m post. `station()` adds `riding`, `bike`.
  **The convoy** (`places/convoy.js`): the same rule as the GPS — the road stands at the left of the graph on the
  scale of its axis of distances, in perspective, the two riders seen from behind (`art.js › riderBack`,
  `zeroBikeBack`), each at the height of the metres ridden (so two equal speeds are literally side by side), her
  checkpoint's flag joined to her point by a horizontal line; the teammate's card stands BESIDE the graph, at its
  right (never over it, never dragged); under it a live strip (`[data-lx-live]`) runs the relay — the stopwatch, her metres, his metres, the gap that grows
  with time (« 98 m derrière », « côte à côte »); she carries the parcel and it passes onto his bike at the relay.
  **The crêperie** (`places/crepe.js`): the counter fills the screen; the LADLE is dragged from the sack and let go
  over the bowl (a click on it or on the sack pours too; the dock's buttons stay); the graph is a slate on the wall;
  the notebook lies on the counter's front as a table of proportionality — ladles over grams, the last nine columns.
  **The depot's sorting** (`places/depot.js › sortJob`): the six parcels come ONE AT A TIME on a conveyor belt, big
  enough to read (`.lx-crate.is-current`), between two racks (`[data-lx-shelf]`); the others wait closed
  (`.is-waiting`) and the next one opens only when the sign of the one before is said. An order of the first job is
  drawn as a parcel's label.
- **The dock is the place's console** (owner, 2026-12-08: « the ui ux of the questions that appear in all stages and
  the button need to be enhanced and feel more integrated on the manipulation, design color are not good »): in every
  place the question, its field and its buttons sit in ONE case (`.lx-dock`); since the same day's « use light color
  like the world not dark one » (A11) the case is LIGHT — cream, a soft border, dark ink, a white field edged in blue —
  where it was navy; the action button (`.lx-dock .lx-btn--go`) is the yellow of the handles he drags in the scenes,
  the other buttons are pale keys; the choices and the estimate live in the same case. Styles only
  (`ligneExpress.css`, the last block) — no markup, no handle, no layout changed. NOT seen by him.
- **The crêperie's graph answers each gesture** (owner, 2026-12-08: « enhance the graph design and how it changes in
  each manipulation »; `places/crepe.js › log`): (1) TWO SCALES of the same slope — `NEAR` (8 ladles, 400 g, a tick
  per ladle) on the first ladles, `FAR` (16 ladles, 800 g) as soon as a point of the series or of the ghost leaves
  the frame; the axes are redrawn (`[data-lx-axes]`) with a short fade; (2) each ladle draws its STEP (`.lx-step`:
  one ladle to the right, so many grams up), the last one labelled « + 1 » and « + ? g » — the grams are written
  (« + 40 g ») only once he has typed the coefficient (`perKnown`), the graph never gives the answer of « m(x) = ?x »;
  (3) the point of now wears a ring that lands on it (`.lx-gring`), its coordinates « (3 ; 370) » and two dashed
  guides to the axes; (4) the line of the points is carried, dashed, across the frame (`.lx-series-ext`), so one sees
  where it meets the axis; (5) the point of 0 ladle is named — « 0 louche → 250 g » in pink off the origin,
  « 0 louche → 0 g » in green under it; (6) a new set-up (TARE, the bowl) keeps the series before it as a grey ghost
  (`ghost`, `.is-ghost`), so the two set-ups are compared. On the wide scale only the last step is drawn. NOT seen
  by him.
- **The depot's graph is the fourth face** (owner, 2026-12-08: « enhance the graph also here and move it a bit to the
  left top to be aligned with the table, above the gray horizontal line »; `places/depot.js`): the graph stands in a
  white card of its own (`.lx-fcard`, « Ton graphique »), level with the three other faces and wholly above the
  floor's line (`GX 124, GY 540, GW 340, GH 340`); from his one coefficient `a` the line is drawn full, the table's
  five columns are five points ON it (`[data-lx-fdot]`, they pop at each setting), a step says the sentence
  (« + 1 s → + 5 m »), and the round end reads « (8 ; 40) » with two guides to the axes. A column of the table and
  its point light up together under the pointer. NOT seen by him.
- **« 🧪 Labo » in the header** (owner, 2026-12-08: « inside the lesson in any stage the student could open the lab:
  put a button on the header, so the student could open it and close it and return to the lesson from where he left
  »): `engine.js` shows the button when the shell gives `opts.onLab`, and hands it a node INSIDE its own root
  (`[data-lx-labhost]`, so the lab shows in full screen too) with its way back. `slabYard/SlabYard.jsx` mounts
  `LessonLab` there (lazy, `inline`) — the lesson is never unmounted. While the lab is open (`labOn`) the bike and the
  run are held, the voice is paused, the music is silent, keys do not reach the road and `afterVoice` waits; closing
  gives everything back (the voice resumes its sentence). The lab's way out, opened so, is a labelled teal button
  « ← Retour à la leçon » (`LessonLab` / `Workbench` prop `backToLesson`; owner: « the student must be able inside the
  labo to close the lab and return to the lesson exactly where he was »), not a bare ✕; it leaves the lab's own full
  screen only, a lesson played in full screen stays so. Any flat world on the `SlabYard` shell gets the lab by
  calling `opts.onLab(node, close)`; only Ligne Express does today. `fonction-lineaire` has no atelier of its own
  yet: the three function ateliers now serve the chapter « Fonctions linéaires et affines »
  (`lessonlab/workbench/tools.js › FUNCTIONS`), so its lab is the workbench. NOT seen by him.
- **The brevet copy opens by itself** (owner, 2026-12-08: « display the image automaticlly without the need to click
  the button and it must be bigger and centered in the middle and more orgnized »): no « Rédiger ma copie » button in
  any place — the copy comes once the sentence before it is said (`afterVoice(copyPhase, 1200)`), centred over the
  dimmed scene (`.lx-copy--scene`, `.lx-place.is-copying`), its statement in a box (the given, then each numbered
  question), « Ta réponse », and numbered lines that may wrap.
- **A place in five beats — the station** (`places/borne.js`): VIVRE the free play above · DIRE the quotient he
  writes, one prediction, then the formula tested on his tickets (the paragraph above) · PRÉVOIR an ESTIMATE first (« à moins / à plus de la moitié », judged by the pack once
  it is charged, +1 ⚡), his number, the pack charged to HIS percentage, then « pourquoi ? » — three reasons dealt anew
  (`reasons()`: a wrong one is refused with what is wrong with IT and stays wrong; the right one at the first try is
  the form `explain` and the badge « Parce que ») · VARIER (1) the REVERSE question: a teammate wants a percentage
  exactly, flagged on the pack — he types the MINUTES, the pack charges that long, and the word « antécédent » is given
  to what he found; (2) the TRAP: « La borne Turbo », whose pack arrives at 20 % (`chargeOf` with a `start`; orange base
  cells, the minutes ruler hidden) — he charges two packs, its two tickets show what the pack DISPLAYS and two different
  quotients, then « linéaire ? » (badge « Œil de lynx » at the first try); (3) a TEAMMATE'S MISTAKE: Kenji rides in with
  a ticket filled by hand (a + x) — he says what Kenji did, then types the right percentage and the ticket is corrected
  · ÉCRIRE the brevet copy (a copy right at the first check is the form `write`), then the window. Three new badges
  (`tracks.js`): « Réparation », « Parce que », « Œil de lynx », and « Correcteur » at the depot — twelve in all.
- **A repair holds the place.** From the instant a second mistake of a family is made, the place is `inert` until the
  repair opens (after Zéro's sentence): he cannot answer again and move on with the repair still to come.
- **Mastery he can see** (`learning.js › barsOf`): three bars — découvert, réussi, solide — under each place of
  « 🗺️ Le plan » (`map.js`, `o.levels`) and in each of the four windows of the end card; a level that climbs to
  « réussi » or « solide » is said once in a toast. The third bar fills only in an outing.
- **L’accroche** (`engine.js › hookScene`, `express.js › hook`): before the check-up of a first evening, the depot
  radios one real problem (« Lou attend sa farine dans 150 secondes, à 720 m… Tu y seras à temps ? »). He answers by
  instinct — oui, non, je ne sais pas encore; nothing is judged; `learn.opening` keeps it (the first time only).
- **The depot** (`places/depot.js`, `express.js › depot`; the seventh stop, `rules.js › SEGMENTS`, between the crêperie
  and the last round, with its own ride script and its own hour of the evening): the crossroads — nobody says which
  idea to use. Three jobs: (1) ONE FUNCTION, FOUR FACES — an order shows one face (a table, a sentence, a point); he
  sets HIS function (the round end of his line, ↑ ↓ on it, or the coefficient typed) and his formula, table, line and
  sentence move together from one state; the order is checked when he asks, on its own face (a first-try order is the
  form `read`); (2) LINEAR OR NOT — six parcels (two sentences, two lines, two tables) dragged onto two shelves, or
  picked then placed by clicks; a parcel on its shelf asks for the SIGN that told him (`reasons`; shelf and sign right
  at the first try is the form `decide`); (3) A TEAMMATE'S COPY — a brevet answer with one wrong line, taken from the
  mistake family he met most that evening (else at random): he clicks the wrong line, then types the right result
  (form `explain`, badge « Correcteur »). No window: the depot teaches nothing new.
- **The last round in three parts** (`engine.js › rushScene`): (1) five orders on the road (`rush.kinds`; a first-try
  parcel is the form `choose` of `rush.keys[kind]`); (2) THE SORT — four situations, « Linéaire » / « Pas linéaire »,
  then why (`rush.sort`, `reasonsBox`; form `decide`); (3) THE PROBLEM OF THE EVENING — the opening question as a
  brevet copy (`hook.problem`: the function, an image, an antecedent, the sentence; form `write`), then he answers it
  again (`learn.closing`). The stars come from the four skills (`starsOf`: a skill counts with two different forms),
  not from a count of right parcels. The end card adds his two answers side by side, the families he repaired as
  wins, and ONE advice (`adviceOf`: the weakest place again, else tomorrow's outing, else the exam training).
- **The outings** (`engine.js › outingScene`): 1, 3, 7 and 21 days after the evening, the title card shows « Une
  tournée t’attend » and its button first; five questions on the road — one per skill, one more of the weakest —, no
  clock. A skill whose questions are all right at the first try becomes « solide » (`outingDone`); a missed day costs
  nothing. `__lx.day(n)` moves the day for a test. `Planned`: the same notice on the lesson's HOME page (outside the
  world), questions that lean on the families he met, outings that mix several lessons.

**The template — what a lesson DECLARES for this structure** (the plan's step 10; one content module, here
`fonction-lineaire/world/express.js`, plus its `voice.js`). The engine (`gameworld/ligneExpress/`) names no lesson; a
lesson generated on this structure writes these keys, and nothing else is needed for the moves above:

| Key | What it holds | Read by |
|---|---|---|
| `windows` | the lesson's skills: one key per window (here four), with its title, idea, formula, method, trap, exam | the fiche, `learning.js` (the skills' keys), the end card |
| `families` | the mistake families of the lesson: `{ id: { name, icon } }` | `learn.miss`, the end card; a family is REPAIRED only if `repairs.js` has its gesture |
| `hook` | the opening question: `ask`, `answers`, `labels`, `right`, and `problem` — the same question as a brevet copy (`ask`, `lines` with `[[holes]]`) —, `closeRight` (what Zéro says once the copy is right — since 2026-12-08 the copy's own conclusion is his answer of the evening, it is NOT asked a second time: owner, « but I already answered ? ») | `hookScene`, the last round's part 3, the end card |
| `check` | the prerequisites' questions, easy first | the check-up |
| each place (`borne`, `gps`, `rivals`, `crepe`) | its skill `key`, its numbers, and its five beats: the choices of « dire » / « parce que » (`{ text, right? , why?, family? }`), the reverse question's targets, the trap and its choices, the teammate's mistake, the brevet copy | the place's module in `places/` |
| `depot` | `faces` (orders: the face shown, the hidden coefficient, the skill fed), `sort` (six parcels: a sentence, a `graph` or a `table`, `linear`, its `signs`), `copies` (a teammate's copy per family: `lines`, `wrong`, `fix`, `said`) | `places/depot.js` |
| `rush` | `kinds` and `generators` (part 1), `keys` (kind → skill), `sort` (part 2: `text`, `linear`, `key`, `reasons`), `sortHint` | `rushScene`, the outings |
| `orders` | the slip of each place's delivery | the delivered card |
| `voice.js` | one line per FIXED sentence (`say` as it is read aloud, `screen` the exact text shown); a sentence built from his answer has none | the engine's voice, `scripts/voice/generate-voice.mjs` |

Rules a generated lesson keeps: every `why` says what is wrong with THAT choice and never the right one; a trap is a
situation that looks like the lesson's idea and is not (here: not linear); the reverse question asks for the input that
gives a value; a teammate's mistake carries ONE family; the opening question must be provable with the lesson's own
tools at the end. `Planned`: a second lesson on this structure — the four places' modules (`places/borne.js`, `gps.js`,
`convoy.js`, `crepe.js`) are still this lesson's own scenes, so a new lesson today brings its places' code with its
content; only the depot, the opening, the last round, the outings, the map and the learning engine are content-only.

**The map** (owner, 2026-12-07: « the teacher always could go to any stage he wants by navigating from the map … the
student also could go to any stage he already did, not the one he did not do yet »). « 🗺️ Le plan » in the top bar
(`[data-lx-map]`, it names the stop he is at) replaces the row of route icons: `map.js › openMap` shows the evening's seven (the depot since the plan of 2026-12-07; six before)
stops; a student opens any stop he has reached (`stage`), all of them once the evening is finished, the others are
locked; a teacher's preview opens every stop (none done) — a teacher in the world is ALWAYS in preview
(`lessonEntry.js › teacherInWorld`, A16). The world waits while it is open; a stop takes him there at once and the
save is unchanged.

**Zéro is never cut by the lesson** (owner, 2026-12-07, at the station: « it starts talking then it gets interrupted …
these kinds of problems are so bad »). A step that follows a sentence waits for its END, never for a fixed timer:
`afterVoice(fn, min)` runs `fn` once he is silent (25 s at most). A question of a test is read WITH its parcels. The
guard: `voice.cut(by)` records a line stopped by another line or by silence when the student made no gesture since that
line was asked (`askedAt`; a key, a click, a typed character count as his choice to move on) — `__lx.voice().cuts`, and
the walk fails on one. A cut is a SOUND stopped, whatever the state says (`this.src`). The words that light up are an
extra that can never break the speech (owner, 2026-12-07, the station: « he just says: ta formule then it stops » — his
page held word timings older than a clip made again meanwhile; the highlight threw, the line was taken for a missing
clip and the next step came over a sentence still playing): `follow.begin` runs in its own guard and uses timings only
when they have as many words as the sentence. `__lx.voice().heard` lists the lines said to their end: the walk checks
the prediction comes after « Ta formule colle… » was heard whole.

**The game feel — round 6** (owner, 2026-12-07: « the game lesson is likeable in general but i feel that it could be
far more better … push yourself to the limit and enhance the lesson to be the best enjoyable game lesson ever (in 2D):
you have the absolute freedom to update everything »; NOT played by him, NOT committed). The lesson's content — places,
tests, copies, windows, voice lines, evidence — is unchanged; what changed is how the evening plays and looks.
- *The evening passes.* One hour per stop (`city.js › EVENING`, six palettes in the order of `SEGMENTS`: late
  afternoon, sunset, dusk, blue hour, early night, night): the sky's three colours, the two skylines, the road, the
  kerb, the clouds' tint, the sun going down, the moon coming up, the stars coming out. `engine.js › eve(i, secs)`
  slides from one hour to the next during the ride to that stop (18 s); the windows of the town light up level by
  level (`.lx-win--1…5` under the frame's `eve-<i>`). PALE at every hour (owner, 2026-12-02): the night is lavender,
  never navy — `tracks.test.js` refuses a sky colour under 60 % lightness. The places show the same hour behind their
  scene (`places/shell.js › skyOf`, `townOf`).
- *A living street.* Drawn in code (`city.js`, pure SVG strings): a row of shops with awnings between the skylines and
  the road (`street`), walkers, trees, lamps and a letterbox on the pavement (`life`), clouds, birds, and ONE LANDMARK
  per stop (`landmark(id)`: the depot, the charging station, the GPS gantry, the relay tent, the crêperie, the last
  round's arch) — the place he leaves stays behind him when a ride starts, the one he rides to comes at its end.
- *The rides are designed* (`tracks.js`, pure, `tracks.test.js`). A ride is a string of FORMATIONS, one every 600 px:
  `row`, `zig`, `wave` (bolts), `gate` (two cones, one lane open), `hop` (a cone under an arc of bolts: Space jumps),
  `ramp` (he flies, flips, an arc in the air, +3 ⚡ on landing), `car` (a car or a van to overtake), `bots` (two
  grignoteurs, a stomp is +2 ⚡), `pad` (one speed step up), `jackpot` (three parcels, 3 ⚡ each). Each ride has its own
  script (`SCRIPTS`): jumps to the station, ramps to the GPS, traffic to the convoy, grignoteurs at night to the
  crêperie, everything on the last sprint. No formation lies across a red light (`trackOf(toId, len, stops)`); the two
  typed calculations of decision 1 are unchanged. A bump costs nothing (decision 6): it takes one speed step.
- *The turbo.* Every pickup fills a meter under the dial (`fill`, `TURBO_NEED` = 14); a bump leaves it as it is. Full:
  5 s of turbo — half as fast again, the bolts fly to him, cones are knocked away. A streak of pickups plays a rising
  scale (`sfx.bolt(step)`).
- *Arriving.* 1 000 px before the end a sign names the stop and counts his haul (« ⚡ got / worth », « sans accroc ! »
  with no bump); he brakes in front of the landmark; an iris closes on it and opens on the place (`iris`).
- *Deliveries.* A place done (after its window) shows an order slip (`delivered`, content `express.js › orders[place]`:
  title, note): the round's book with a stamp « LIVRÉ » per order, a tip of +5 ⚡ the first time, and « En route : … ▶ »
  — HE starts the next ride. Kept in the save (`orders`).
- *Badges* (`tracks.js › BADGES`, eight; `badges` in the save; a pop at the bottom when won, the row on the last
  card): feats of the road and of the lesson — never a grade, never taken back. `pret` (check-up with no miss), `as` (a
  ride with no bump), `turbo`, `figure` (a ramp's flip), `plein` (the battery at 100 % at the station), `rebond`,
  `livreur` (four orders), `sansfaute` (the last round with no miss).
- *Zéro reacts.* A happy and a sorry face (`cheer`), a squash on a jump and on landing, dust, a wheelie when he pulls
  away, a shadow; what he picks flies to the ⚡ counter (`fly`); in a test each parcel caught right is stacked on his
  cargo box (`cargoArt`); confetti on a delivery, fireworks over the night town on the last card.

**Evidence.** A place's first typed answer of the test is sent as `numbersOf(key, [expected])([his])` (`rules.js ›
evidenceOf`, context `trainer`) — numbers under 1 000, so the GPS and convoy speeds are in metres per SECOND. Never in a
preview, never in a place already behind him (`reached`), never when it is « aidée » (decision 5); the convoy's practice
teammate never counts. The save keeps the windows lived (`keys`), the bike (`look`), `music`, `voice`, `noFoes`, `aided`.

**Files.** `gameworld/ligneExpress/`: `LigneExpress.jsx` (the shell, `?monde=`), `engine.js` (frame, runs, rides,
check-up, rush, the copy, the modal), `places/shell.js` (a place's layout, the hold button, the grip), `places/borne.js`,
`places/gps.js`, `places/convoy.js`, `places/crepe.js`, `fiche.js`, `rules.js` (pure: verdicts, formatting, evidence —
`rules.test.js`), `map.js` (« Le plan »), `city.js` (the evening's hours and the street's art, pure), `tracks.js` (the rides' formations and scripts, the turbo meter, the badges — pure, `tracks.test.js`), `art.js`, `ligneExpress.css`. The lesson's content: `world/express.js › EXPRESS`, passed by the
generated `world/index.js` (`scripts/lib/lessonGlue.mjs`). In development `window.__lx` gives the walk the scene, a jump,
the lane, the speed, the right answer of a test, the test run's state (`run()`: phase, jumps, obstacles met), the
copy's right fill, the result of the ride's calculation (`calc()`), the music's state (`state().musicOn`, `ducked`,
`talking`, `musicGain`), the recordings decoded (`state().recorded`) and Zéro's voice (`voice()`: state, the lines of
what he says, `misses`, `cuts`), and since round 6 the ride's content and what he did with it (`ride()`: planned, worth, got, bumps, meter, jumpY), the hour (`eve()`), the landmark's place (`land()`), and three shortcuts no student has (`rideTo(id)`, `deliver(id)`, `end()`).

**Walk.** `E2E_BASE=http://localhost:5173 node apps/web/e2e/ligne-express.mjs <outDir>` (and `E2E_SIZE=1920x900` for a
window wider than 16:9) — the whole evening with each free play, wrong once in each place and in each copy on purpose:
773 ok, 0 FAIL at 1366×768 (2026-12-07, after round 6 and the rebuilt station — NOT run at 1920×900 since: each ride's
designed road, Space jumps, the turbo meter, the sign and the landmark at the arrival, the hour of each stop, each
delivery's slip, stamp and tip, the badges on the last card and in the save, a parcel stacked on the cargo box; at the
station a client who rides in and asks, the hint of the first gesture, no ticket under a minute, the plug dragged into
the socket, a column of four cells a minute, the ticket's three numbers, a wish met (+2 ⚡) and a wish not met asked
again, the plug out by itself at 100 %, an exact charge flagged, ✗ on each ticket of a wrong formula; « Ta formule
colle… » heard whole before the prediction, no sentence cut by the lesson; the check « the ticket moves by its grip »
went with the ticket panel); before that 605 ok at 1366×768 (2026-12-07, with Zéro's voice: the place's first line said by itself, the music under 0.08
while he speaks and back above 0.15 after, ⏸ / ▶ / 🔁, 🗣 off and saved, a check-up question NOT read during the
obstacles and read with its parcels, each window's idea read and its brevet ▶ only inside the opened copy; it prints the
card texts with no line — all built from his answers — and the lines whose clip is not made yet); before that 565 ok at
1366×768 and at 1920×900 (after the parcels that travel with him and the real sounds: the
road moving while he chooses, two swaying parcels never touching, a wrong parcel falling away and a second try with no
« Continuer », the 13 recordings decoded; before that, 559 with the eight decisions: each ride's calculations — the first one wrong on purpose —, the bike's colour, the pause and its tests without obstacles for the last round, the music in the places only and lower under the fiche and the copies, an « aidée » answer with its kind word, a « Rebond », the relay, at least one star) — it also checks a test has no speed control, Space jumps, obstacles are met, the question waits for his answer (no clock), a wrong parcel never shows the right one, and nothing overflows the end card.

**Not done.** Not played by the owner since round 6 (he played the rebuilt station once, 2026-12-07, and reported the cut sentence fixed above); the GPS, the convoy and the crêperie still have the first layout (a scene and its controls in the side column) — he named only the station; Nova does not ride on the convoy's road; the deliveries have no voice line; the walk was not run at 1920×900 after round 6; sounds not heard by a person; a phone (paused); the Algerian platform has no copy.

## The vault — the flat world `vault`, « La chambre forte » (2026-12-01, REFUSED by the owner as a game design on 2026-12-02; no lesson plays on it any more — its locks live on as the island's rounds and the lab's tools)

The world of 3e unit 4 « Résoudre des équations » (form sheet: `docs/curriculum/forms/resoudre-des-equations.md`). It is
NOT a second engine: `gameworld/vault/Vault.jsx` mounts the slab yard's shell (`slabYard/SlabYard.jsx`: the road, the
map, the bet, the forge, the written answers, the run of Zéro, the exam sheet, the save, the evidence) and the lesson's
`yard.skin` dresses it. A SKIN is `{ id, scene, build, words }` (`slabYard/engine/core.js`): the scenery drawn once
behind everything, the progress drawn in it (`build({ floors, total, done })` → SVG put in `#sy-build`), and the six
sentences that name the place. `vault/skin.js` is the strong room: a wall of deposit boxes, two lamps, the great round
door whose bolts slide one per key; colours under `.sy-root[data-skin='vault']` (`vault/vault.css`).

| File | What it holds |
|---|---|
| `vault/locks.js` | the six hand rounds (same contract as `slabYard/engine/gestures.js`: one call draws one round, ends with `done()`, registers its solver): `sorter` (cards into bins), `gauge` (the gold bar: a fraction, then a fraction OF WHAT IS LEFT — choosing the whole bar shows the cut running over what is gone), `priority` (a calculation one operation at a time, refused with its reason), `balance` (crates x and weights: one gesture on ONE pan tips the beam; sealed lots k(x + b) open with a click; « Partager »), `dials` (a rectangle whose signed sides are the two factors: flat when ONE is zero; one bolt per zero), `mirror` (a key on the number line and its square: two keys, one, or « Aucune clé ») |
| `vault/math.js` | exact fractions, the legal next operation of an expression, first-degree solutions, zeros of a product, x² = a — PURE, `math.test.js` |
| `vault/rules.js` | the CLAIMS of unit 4 with NO new kind (`fractionOf` → `fraction`; `solutionOf`, `rootsOf`, `squareRootsOf`, `numbersOf` → `poly` on constants built from what he typed), `vaultLesson` (the lesson object), `makeWave` / `runOf` (the runs' questions) — `rules.test.js` |
| `vault/index.js` | what a vault lesson imports: everything of `slabYard`, plus the above |

A vault lesson is walked by the slab yard's walk: `node apps/web/e2e/slab-yard.mjs <outDir> --lesson=<id>` (green for the
four lessons, 2026-12-01). `worldKinds.js` lists `vault` as a FLAT world. Limits: the balance shows no negative term
and no negative solution (the written rounds carry them); the run of Zéro keeps the yard's canvas look; the forge panel
still says « Ce que le plateau t’a montré ». NOT verified: that the server's evidence route accepts these `poly` claims
for these learning points (the walks double the server in the browser).
