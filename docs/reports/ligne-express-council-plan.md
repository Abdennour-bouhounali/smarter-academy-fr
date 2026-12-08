<!-- 2026-12-06 — eight independent expert reviews (game design Gen Z/Alpha, maths teaching, psychology, learning science, UI, UX/a11y, engine architecture, narrative/audio) weighed by a council; scope: this lesson only (owner). NOT validated by the owner. -->

# Ligne Express — the council's plan

## Verdict (5 lines max)
The maths is correct and the places are real toys: the convoy race, the charging-station ticket and the TARE scale are the best parts. The game is weakest in three places. First, the student is handed the key discoveries. Second, the final test is a narrow three-choice quiz that records nothing. Third, the evening has no outer life: nothing is delivered, the ⚡ mean nothing, and Zéro is small and mostly gives instructions. Fix the pedagogy and the test first, then the world, and the sound last. Almost everything below fits the owner's rules.

## What the experts agree is already strong
- **Feedback about his own choice.** Wrong answers are explained with the student's own numbers ("you are 52 m ahead of Nova", "with x + 4, f(3) = 7, but the charger gave 12 %"), and the right answer is never shown (rules.js). All 8 experts praised this.
- **Calm tests.** The tests have no clock, put easy questions first, and the platform part never affects the grade (engine.js 697–813). Six experts named this.
- **The places are the maths.** Each place is a toy you work with your hands: hold to charge, drag a ruler, race your own line against Nova's, tare the scale. The crêperie bowl makes "0 gives 0" something the student lives through.
- **Good wrong options at the charging station.** The wrong formulas are x + 4, 4x + 4 and x⁴, and the student's own data rejects each one.
- **The Fiche window is the best screen.** It pauses the world and has a clean layout with a live mini-lab.
- **The route bar keeps the journey legible.** It is the same on every screen. Dusk falls a little at each place.
- **The code has a safety net.** The pure verdict functions and the 494-check e2e walk make changes safe.

## The 5 most serious problems
1. **The final test is narrow, guessable and lost.** It has 8 bare symbolic three-choice items, and three kinds repeat (express.js:246). Several wrong options are not real errors: a·x + a, x + 1, and 9 = 2 + 7. Nothing asks him to read a graph or model a situation, nothing is typed, and rushScene sends no evidence. *(Teacher, learning scientist, architect, game designer, psychologist)*
2. **The key ideas are shown, not found.** The ticket prints "12 ÷ 3 = 4" as soon as a row appears (borne.js:99). When the ruler fits, the GPS draws the line from the origin itself (gps.js:202–221). The student never draws a line from a formula and never reads a value off a line. *(Teacher, psychologist, learning scientist, UI)*
3. **The range is too narrow for the brevet.** Every coefficient is a positive whole number. He never meets points that are aligned but miss the origin, which is the exact line between linear and affine. *(Teacher, learning scientist)*
4. **Nothing helps a student who keeps failing, and the test ends on failure.** After a wrong test answer each place just deals a new number, with no help. The combo resets to zero. The rush ends without repairing any miss. Threat cues add up: the red card, the falling buzzer, "Un correcteur la compterait fausse", "Je pars quand même". *(Psychologist, learning scientist, narrative, UX)*
5. **The world is thin around the lessons.**
   - Nothing is delivered to anyone; parcels are even picked up from the road.
   - The ⚡ are earned only by luck, and nothing uses them.
   - Zéro is drawn small at a different size in each scene, has no moods, and his card holds 4–5 lines of instructions.
   - Lou and the clients are never drawn.
   - The Nunito font is never loaded.
   - The Fiche has no dialog semantics, and there is no visible focus outline.

   *(Game designer, narrative, UI, UX)*

## Conflicts and how the council decided
- **More effects vs less cognitive load.** Both, with one condition. Effects fire only on verdicts and happen on the object in the world. Each lasts 1.5 s or less, can be skipped with a click, and follows reduced motion. To pay for it, reading is cut: Zéro gets 2 lines at most, and instructions have one channel only.
- **Combo streak vs anxiety.** The psychologist wins. The score only goes up, and a "Rebond" bonus rewards a right answer after a miss. Streaks are still celebrated but never taken away. Stars come from first tries, and the end card never shows three empty stars.
- **What ⚡ should mean.** Clients' tips are paid for first-try successes (game designer). A bump on a cone no longer costs ⚡. Whether to add a shop to spend ⚡ is left to the owner.
- **Open-book Fiche vs valid evidence.** The Fiche stays available at any time (the owner's rule). An answer given with the Fiche open on that item is logged as "aided" and does not count as first-try evidence.
- **Three choices vs "numbers are typed".** The final test mixes both. 3 of the 8 parcels open a typed field. Three-choice stays only for "which form is this?" items.
- **Client voices vs exam register.** A client name may only go in front of the question as a short prefix. The maths sentence stays word for word in brevet style.
- **Adapting to the student vs the owner's rules.** The help ladder, the late-parcel round and the refreshers are accepted, because none of them reveals an answer and the journey still only moves forward.
- **More content vs the length of the evening.** The council accepts the depot ride, tracing and reading the line, and negative coefficients. The negative coefficient goes on an existing ride, not a new place. The percentage discount is dropped, because it belongs to the next lesson.
- **Platform extraction vs "just this lesson".** Only an internal split of engine.js is kept, because the Phase 2 work rewrites parcelRun, brevetCopy and endScreen.

## The plan

### Phase 1 — quick wins (S effort, high impact)
1. **GPS "depot ride".** Add a fifth ride, d = 6x + 180, whose dots are aligned. The student drags the ruler's end to the vertical axis himself. On the steady rides it lands on O. On the depot ride it lands on 180: aligned, but not through O. Remove the auto-drawn origin line. · gps.js, rules.js (support for a start value, a rulerMeetsAxis check), express.js · S · Teacher, learning scientist
2. **The ticket's quotient is his.** The "÷ x" column starts as "?". After his 2nd row he types one quotient himself. Then he predicts the next row's quotient before charging. A wrong value is told by its product. · borne.js, rules.js · S · Teacher, psychologist, learning scientist, UI (KaTeX in the column, aligned on "=")
3. **Final-test wrong options rebuilt on known errors, covering all four places.** Image: a + x and the concatenation (75). Coefficient: the inverse x ÷ f(x). Antecedent: c × a and a ÷ c. Recognise: draw from x/4, −3x, x², a constant and x + a. Add one crêperie kind ("120 g with 0 ladles: proportional?") and replace one repeated kind. · waves.js, express.js:246, rules.test.js · S · Teacher, learning scientist, game designer
4. **"Late parcels" and a score that only goes up.**
   - After question 8, each missed kind comes back once with new numbers.
   - The end card says "8/8 delivered, 2 of them late".
   - The combo no longer resets.
   - The stars come from first tries.

   · engine.js rushScene, rules.js rushStars · S · Psychologist, learning scientist
5. **Both tests send evidence, and the evidence is clean.**
   - The check-up and the rush report through onEvidence.
   - An answer given with the Fiche open is flagged "aided".
   - In the stop phase, a tap on the background no longer jumps and answers.
   - The catch zone shrinks from ±130 px to ±100 px.

   · engine.js 100–103, 836–838, 921–923, 1242–1258 · S · Learning scientist, architect
6. **A calmer error climate.**
   - On a miss, Zéro's card turns amber with a thinking face, and the sound becomes a soft rising "hmm?".
   - The shake moves to his object only.
   - The copy messages, "Le test" in the convoy and "Je pars quand même" are reworded.
   - Check-up Q1's message is fixed so it no longer names the abscissa rule.

   · ligneExpress.css:259, engine.js 139/645/657/1005/1014, convoy.js, express.js · S · Psychologist, narrative, UX, teacher
7. **The verdict sits next to what he touched.**
   - A mark appears on his parcel, his ticket row and the faulty copy line.
   - The copy lines get numbers in the red margin.
   - "Continuer" moves under the question card.
   - The Zéro slot sits under the dock, not in the bottom-right corner.

   · shell.js, engine.js brevetCopy, CSS · S · UI, UX
8. **Real font and one visual system.** Load Nunito with @font-face. Use CSS tokens for colour, type size and radius. Every "next" button gets the same role. Replace the 🛵 on the trip bar with a drawn cargo bike. · ligneExpress.css, engine.js:1051 · S · UI, game designer
9. **Accessibility floor.**
   - The Fiche becomes a real dialog: role, focus trap, focus returned on close, and Esc works even from inside an input.
   - Add a :focus-visible outline.
   - Add an aria-live region fed by the ask card and Zéro's card, and aria-labels on the icon buttons.
   - The parcels become buttons, and the strip shows "1 · 2 · 3".
   - ✕ opens a pause dialog instead of quitting at once.
   - Reduced motion is extended to the streaks, sparks, shake and parallax.

   · engine.js, fiche.js, CSS · S · UX
10. **Robustness: one line, and it makes this lesson safer to change.**
    - Timers belong to the scene and freeze while the Fiche is open. This fixes the timer at borne.js 201–205 that fires under the modal.
    - The render loop goes idle when nothing moves.
    - The charge sound is throttled.
    - The numbers 4, 6 and 40 are written once in express.js and used everywhere from there.
    - The dead three-charger code is removed.

    · engine.js, borne.js, express.js · S · Architect
11. **Tips from clients.** A first-try success pays a tip (+5 ⚡) that flies from the client to the HUD. A later success pays +1. A bump no longer costs ⚡. · engine.js (ctx.tip), places/* · S · Game designer, psychologist
12. **Feel of the platform run.** Add a jump buffer, coyote time, a higher jump when the key is held, a squash on landing, and a brief hit-stop on a stomp. The parcel drops into the cargo box. · engine.js parcelRun, art.js · S · Game designer
13. **Zéro's voice.** His card holds 2 lines at most. He reacts first and instructs second, and instructions live in the ask bar only. Name "image" and "antecedent" right after the action ("17 is the antecedent of 680 by m"). · places/*, express.js · S · Narrative, psychologist, teacher
14. **Crêperie graph.** Show negative grams, so a wrong TARE leaves the point (0 ; −120) visible. Draw dots instead of a line. · crepe.js:115–116, art.js graph() · S · Teacher

### Phase 2 — the big upgrades (M)
0. **Split engine.js inside ligneExpress/.** Move parcelRun, rideScene, brevetCopy and endScreen into their own files, with the walk green after each step. This makes the items below safer to change. · S/M · Architect
1. **GPS: trace, then read.**
   - He chooses an abscissa, types d(x), and lays the ruler through O and his point.
   - He reads an image and an antecedent off HIS line with a cursor. The reading itself is typed.
   - A shared time cursor links the road and the graph.

   · gps.js (place / trace / read phases), rules.js (readVerdict, lineVerdict) · M · Teacher, learning scientist, UI
2. **Convoy: read the coefficient off a graph.** Rival 2 is shown only as a line through a grid point. Rival 3 is a comparison of two lines. · convoy.js, express.js · S–M · Teacher
3. **Negative and decimal coefficients.**
   - On the ride after the charging station, the battery's variation reads −3x and shows as a line going down.
   - One test rival rides at 7.5 m/s, and the borne test gets a charger at 2.5 %/min.
   - The verdict checks use a tolerant equality, because exact equality fails on decimals.

   · engine.js rideScene hook, rules.js, express.js, fiche.js lab (aMin −5) · M · Teacher
4. **Final test to a blueprint.**
   - 2 items per learning point.
   - New kinds: "graph" (a coefficient read from a drawn line) and "situation" (a worded model).
   - 3 typed parcels.
   - A figure slot in the question card.

   · waves.js, engine.js · M · Learning scientist, teacher, architect
5. **The brevet copies fade.**
   - The borne copy stays a cloze, without holes for numbers already given in the statement.
   - The GPS and convoy copies become "put the lines in order", with one wrong line to throw out.
   - The crêperie copy is built from tiles, including "Soit x…".
   - Marking is per line, so a two-word pick can no longer be revealed by elimination.
   - The page looks like an exam copy.

   · engine.js brevetCopy, express.js, CSS · M · Teacher, learning scientist, UI
6. **Help ladder and two-in-a-row mastery.**
   - After 2 misses an optional nudge appears. Its steps are: his own evidence, then the Fiche at the method step, then a twin item with friendlier numbers that does not count as evidence.
   - A place ends after two right answers in a row, the second asked in the inverse direction.

   · places/*, engine.js ctx.nudge, fiche.js · M · Psychologist, learning scientist
7. **Zéro the hero.** One scale everywhere, larger on the bike. Four moods, played in the scene on each verdict and never before he answers. He never covers labels. · art.js, places/*, CSS · M · UI, narrative, game designer, psychologist
8. **The delivery spine.**
   - A manifest of 4 orders, and a short delivery at the end of each place.
   - Lou, Nova and a client are drawn, each with one short line of 8 words or fewer.
   - The convoy becomes a relay handover between teammates.
   - Parcels on the rides become ⚡ only.

   · express.js, engine.js, art.js, convoy.js · M · Narrative, game designer
9. **Night falls, and the last round lights the street.** The sky stays pale through 6 keyframes. Each right answer lights a building's windows, and a miss leaves it dark without showing the answer. · engine.js rushScene, art.js skyline · M · Game designer, narrative, UI
10. **The check-up confirms gaps and helps on the road.**
    - A topic is marked "to review" only after a sibling item is missed too.
    - A refresher of 60 s or less, on other numbers, comes just before the place that needs it.
    - The taxi item's options are fixed.

    · express.js, rules.js, engine.js, shell.js · M · Psychologist, learning scientist
11. **End card: "my evening".** One line per skill (solid / on the way / to review), his own numbers as stamps, and a 4-parcel practice run under any weak skill. · engine.js endScreen, rules.js skillStatus · M · Psychologist, learning scientist, UI, teacher
12. **Sound that means something.**
    - The GPS dots play rising notes in equal steps, and the traffic ride stutters.
    - In the convoy, a gap between the two speeds is heard as a wobble that goes when the speeds match.
    - The right-answer sound rises with the streak.

    · engine.js sfx, gps.js, convoy.js · M · Narrative

### Phase 3 — the deep upgrades of this lesson (L)
1. **One street.** Every place gets the same storefront layout on one ground line, with the skyline behind. Arrivals are 1.5 s or less: Zéro parks and walks in. · shell.js, art.js, places/* · L · UI, narrative
2. **The reminder round.** When he comes back after 2, 7 or 21 days, he gets 5 parcels weighted towards weak skills. The save gets a time per skill. · engine.js save v2, rules.js dueKeys · M–L · Learning scientist, game designer, psychologist
3. **Zéro's classic mistake.** Once per place, Zéro makes the typical error (4x + 4, t ÷ d, the bowl) and the student proves him wrong on the object. · places/*, art.js · M · Psychologist
4. **Rides with risk and reward.** Pickups are multiplied by the gear, there are written patterns and a chain counter, and a near-miss gives a bonus. · rideScene · M · Game designer
5. **Written platform stretches** with a mini-boss before question 8. · parcelRun · M · Game designer
6. **Resume inside a place.** Each place saves a snapshot (ticket rows, finished rides). · places/*, save · M · Architect

## Decisions only the owner can take
**Taken 2026-12-07** — the owner: « apply 1 to 8 with the best recommendations ». All eight recommendations are his decisions and are BUILT (decision 1 without waiting for Phase 2, on his word; decision 7 is an acceptance — its items are Phase 1 / 2). See GAME_WORLD.md « Ligne Express », « The owner's eight decisions ».

1. **A calculation or two on the rides?** You already approved this for the river boat trips. *Recommend: yes, 2 bare calculations at most per ride, after Phase 2.*
2. **A garage of cosmetic items bought with ⚡?** *Recommend: not yet. For now, one free choice of colour and helmet at the start. Revisit after the tips are in.*
3. **Music?** *Recommend: yes, generated in code. Quiet pad only in the places, its own on/off toggle, and it lowers under the Fiche and the copies.*
4. **A "no obstacles" option in the tests, for students with motor difficulties?** *Recommend: yes, in the pause menu, off by default.*
5. **Answers given with the Fiche open count as "aided"?** *Recommend: yes, logged quietly, with one kind sentence from Zéro.*
6. **Is the combo reset removed?** *Recommend: yes; the score only goes up.*
7. **Does the evening get about 6–8 minutes longer** (depot ride, tracing, a second item per place)? *Recommend: accept it; the reading cuts give some of it back.*
8. **Do the convoy riders become teammates (a relay) instead of rivals?** *Recommend: yes, and update GAME_WORLD.md.*

## What the council rejected and why
- **Journey kit, place registry, adapter for the other scene kinds, content schema, scaffolder, lab registry, moving the vault code:** these are platform work, outside "just this lesson".
- **The percentage discount (0.8x):** it belongs to the percentages lesson.
- **Confidence taps:** extra friction for small gain.
- **Separate text version / 400 % zoom route, dyslexia font toggle:** deferred. The game must first pass the Phase 1 accessibility floor.
- **A per-day "express run":** merged into the reminder round.
- **Slow-motion high-fives and similar long effects:** folded into Zéro's moods and the 1.5 s delivery moment.

