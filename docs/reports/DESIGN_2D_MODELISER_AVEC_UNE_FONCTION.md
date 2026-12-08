# 2D lesson game — `modeliser-avec-une-fonction` on its own world « En route pour la fête » (`party-road`)

Design page of the 3e lesson « Choisir une fonction pour résoudre un problème », built on `gameworld/kit2d/` to the
standard of `GAME_WORLD.md` §0, the way the pilot « Racine carrée » (`science-stand`) was. **Status (2026-12-08): BUILT
in the app, walked at 1366×768 (731 ok, 0 FAIL, 597 s, voice on — after the review's fixes: an old verdict leaves on his next gesture, durations and clock times told apart in the candles, the taxi stand), NOT played by the owner, published locally
in the local base.** The first
design of this page (four places A–D with a blue taxi 2x + 5, taxis x + 5 against 1,5x, a 12 m garland, candles
18 − 1,5x, rides holding two calculations) is REPLACED by what follows: the numbers were chosen again for near-square
orthonormal graphs, the order of the places changed, and a ride holds no question any more.

## The brief — 2026-12-08

`npm run lesson:brief -- modeliser-avec-une-fonction`: programme items `3e.m2.r18` (model a continuous phenomenon by a
function) and `3e.m2.r19` (solve a problem modelled by functions, with one or several representations). Three
learning points, ids locked. Each skill, and the stage or the beat that holds it:

| Skill (what a student must be able to do) | Learning point | Where it is lived | Where it is stated |
|---|---|---|---|
| Say which quantity depends on which, name them x and f(x) | P1 | « Le taxi bleu », beat *dire* | window `formule` |
| Write the formula of a « fixed part + so much per unit » situation | P1 | « Le taxi bleu »: the ticket BUILT from copies of the fee and the kilometre pieces, then typed (`f(x) = 2x + 5`); the night tariff (launch) | window `formule` |
| Compute an image; find an antecedent by undoing (a budget → a distance) | P1 (stands on `antecedent-par-le-calcul`) | « Le taxi bleu », beats *prévoir* (9 km) and *reverse* (15 €) — BEATS, not stages | window `formule`, method |
| Write a quantity of GEOMETRY as a function of another (the programme's own example: the area of a rectangle of fixed perimeter) | P1 | « La piste de danse »: a 10 m garland, the stake pulled, `A(x) = x(5 − x)` | window `grandeur` |
| See that a model is not always a line: two antecedents, a maximum | P1 | « La piste de danse », beats *reverse* (4 m² twice) and the third wish (the largest floor is the square) | window `grandeur`, trap |
| Compare two affine situations with a graph: which is cheaper, where they cross | P2 | « Quel taxi pour mes invités ? »: guests sent by taxi, the sign « Même prix » planted on the avenue | window `comparer` |
| Compare with an equation: `0,5x + 4 = x` | P2 | « Quel taxi… », beat *prévoir* (second half) and the launch `2x + 6 = 3x` | window `comparer`, method |
| Two tariffs with the same price per km never cross (parallel lines) | P2 | « Quel taxi… », beat *trap* (the yellow taxi) — a BEAT | window `comparer`, trap |
| Choose between a table, a graph and a calculation; know which gives an EXACT value | P3 | « Les bougies du jardin »: three questions, three tools, a reading off a grid corner is refused as approximate | window `choisir` |
| A model stops where the situation stops (the candle is out at 15 h) | P3 | « Les bougies… », beat *trap* (h(20)) — a BEAT | window `choisir`, trap |

Stage count: FOUR places, because the lesson has four situations of its own (a tariff, a geometric quantity, a
comparison, a choice of tool) — not the prototype's count. The small techniques (an image, an antecedent, parallel
tariffs, the domain) are beats inside a place. Modules: the taxi proves none alone, « La piste » completes module 1
(`ecrire-la-formule`), « Quel taxi… » module 2 (`comparer-deux-tarifs`), « Les bougies » module 3 (`choisir-son-outil`).
Evidence keys sent: `formule` (P1), `comparer` (P2), `choisir` (P3) — first tries only.

## The story — one Saturday, always forward

Saturday is Léa's birthday; Zéro helps her prepare. He rides his scooter-bike between the places (kit2d's ride, Ligne
Express's, pure play), and is drawn in each place the way he is there: SEATED in the blue taxi, STANDING on the lawn, on
the pavement of the avenue, in the garden at dusk.

| # | Place (id) | Idea — the ONE unknown | The ONE gesture, on the place's own object | Module |
|---|---|---|---|---|
| 1 | « Le taxi bleu » (`taxi`) | the PRICE of a ride as a formula | drag COPIES of the plate's two pieces (the fee 5 €, a kilometre 2 €) onto a ruler of euros, end to end: the ticket is built, its end reads the price | — |
| 2 | « La piste de danse » (`piste`) | the AREA of the floor as a function of its width | pull the stake of the 10 m garland along the lawn (half-metre snap, ← →): the rectangle changes, its point moves on the graph above it | 1 |
| 3 | « Quel taxi pour mes invités ? » (`invites`) | the DISTANCE where two tariffs are equal | drag each guest into a taxi; drag the sign « Même prix » along the avenue, which IS the graph's x-axis | 2 |
| 4 | « Les bougies du jardin » (`bougies`) | the TOOL that answers exactly | bring a row of the note to the ruler of hours, or drag the graph's point along the line, or type a calculation on the phone — then let the candle burn | 3 |

Opening problem (the hook, proved in the last round): Noé lives 12 km away; the red taxi asks 4 € then 0,50 € per km,
the green one 1 € per km — which is cheaper? (red: 10 € against 12 €; equal at 8 km).

### The five beats of each place

- **Le taxi bleu** — *vivre*: two errands (2 km → 9 €, 4 km → 13 €), each ridden, then its ticket built with copies;
  an empty ticket, a ticket without the fee, a ticket of the wrong number of kilometres are each refused with what is
  wrong with IT; a second fee springs back. *dire*: why 13 € and not 8 €; the formula typed, `f(x) = 2x + 5`.
  *prévoir*: more or less than 20 € for 9 km (by eye), then the price typed — the prediction is RUN (the taxi drives,
  the meter composes the ticket); wrong → another distance is dealt (7, 8 or 10 km). *varier*: reverse — 15 € in the
  pocket, how far (5 km); trap — a flat fare of 35 € is not `2x + 5`; teammate — Jade wrote `7x`. *launch*: the night
  tariff 7 € then 3 € per km, `g(x) = 3x + 7`. *écrire*: the brevet copy opens by itself, then the window `formule`.
- **La piste de danse** — *vivre*: three wishes said by the friends (a floor 1 m wide; at least 6 m²; the largest
  floor — 2,5 m, a square of 6,25 m²). *dire*: the length is `5 − x`, the area `x(5 − x)`. *prévoir*: by eye, then
  `A(4)` typed; the stake glides there; wrong → another width (0,5; 1,5; 3,5). *varier*: reverse — exactly 4 m²: TWO
  widths (1 m and 4 m); trap — wider is not always larger; teammate — Tom multiplied by the perimeter. *launch*: a
  20 m garland, 3 m wide → 21 m². *écrire*: copy, window `grandeur`.
- **Quel taxi pour mes invités ?** — *vivre*: Chloé (2 km), Malik (6), Inès (10), Sam (12) each sent in a taxi; the
  taxi drives along the avenue to her kilometre, its price is a point of its colour above it; in the dearer taxi she
  steps down. *dire*: what decides. *prévoir*: the sign « Même prix » planted by eye — both taxis drive to HIS
  kilometre and their prices are shown; then the equation `0,5x + 4 = x` in two typed lines (`0,5x = 4`, `x = 8`).
  *varier*: reverse — 7 € each: red goes 6 km, green 7 km; trap — the yellow taxi `0,5x + 2` never meets the red one;
  teammate — Malik compared only the fees. *launch*: `2x + 6` against `3x` → 6 km. *écrire*: copy, window `comparer`.
- **Les bougies du jardin** — *vivre*: three questions of Léa (when will 10,4 cm be left? → a row of her note, 2 h;
  4 cm → a corner of the grid, 10 h; 6,4 cm → neither: the calculation, 7 h). A reading of the graph off a corner is
  REFUSED as approximate (« ≈ »). *dire*: why the calculation always answers. *prévoir*: 8 cm, by eye then exactly
  (5 h). *varier*: reverse — `h(8) = 5,6`; trap — `h(20)` is −4 by the formula, 0 in the garden; teammate — Sam
  divided 4 by 0,8. *launch*: 2,4 cm left → 12 h. *écrire*: copy, window `choisir`.

Then the last round (kit2d): a parcel run of five questions, three sorts (which tool), the opening problem written as
on the brevet; the end card sets his first answer beside the proved one.

## The numbers — chosen for near-square, orthonormal graphs

| Graph | Model | Frame (units) | One unit | Why these numbers |
|---|---|---|---|---|
| `piste` | `A(x) = x(5 − x)`, max 6,25 at 2,5 | 6 × 7 | 50 px on both axes | a 10 m garland keeps the largest area under 7; the lawn's hedge is the x-axis |
| `invites` | red `0,5x + 4`, green `x`, yellow `0,5x + 2` | 13 × 13 | 40 px | they meet at (8 ; 8); every price up to 12 km is ≤ 12 € |
| `bougies` | `h(x) = 12 − 0,8x`, out at 15 h | 16 × 13 | 30 px | the line meets a grid corner only at 0, 5, 10, 15 h — so a reading is exact there and nowhere else |

« Le taxi bleu » (`2x + 5`) has NO graph: its picture is a ruler of euros (1 € = 32 px), on which the pieces lie.
`kit2d/graph.js` throws on two scales; `partyRoad.test.js` re-checks each frame (ratio between 3:4 and 4:3, inside the
960 × 712 scene).

## The build-the-proof manipulation (copies, the originals stay)

The blue taxi's plate shows two pieces: « prise en charge 5 € » (long 5 units) and « 1 km 2 € » (long 2 units). The
student drags (or clicks) COPIES of them onto a ruler of euros; they lie end to end and the last one's end reads the
price. The two originals never leave the plate; a laid copy is removed by a click. The formula `2x + 5` is then read ON
the ticket he built: one fee, x pieces of 2. The maths is exact: `ticketOf(pieces) = 5·[fee] + 2·(number of km)`, tested.
Magnetic (kit2d `snap.js`): a copy dropped anywhere near the ruler glides to the end of the ticket; a refused one glides
back to the plate.

## The no-copy test (GAME_WORLD.md §0, line 4)

« Can this stage be moved to another lesson by changing numbers and nouns? » — answered against the prototype, the
pilot and the chapter's two other lessons.

| Stage | Why it cannot move |
|---|---|
| Le taxi bleu | Its object is a TICKET assembled from the two terms of an affine formula — a fixed piece laid once, a unit piece laid x times. It is the modelling act itself (from a situation to `ax + b`); `fonction-lineaire` has no fixed piece, `fonction-affine` reads a formula already given (lifts). Ligne Express's places (parcels on a bike, a charging station, a GPS road, a crêperie) and the science stand's (a square panel, a hauban, a cut) have no such object and no such gesture. |
| La piste de danse | A rope of fixed length around a rectangle: the quantity is an AREA that rises then falls. It is the programme's own example for THIS lesson and the only non-affine model of the chapter; a linear or affine lesson cannot host it (two antecedents, a maximum). |
| Quel taxi pour mes invités ? | TWO functions at once and a point of equal price, found by sending people then by an equation with x on both sides. No other lesson of the chapter compares two models; the avenue-as-axis with two taxis driving to the same kilometre is this place's own. |
| Les bougies du jardin | The unknown is not a number but a TOOL: the same question is answered by a note, a graph or a calculation, and the world refuses the one that is only approximate. That is P3, which belongs to this lesson alone. |

Nothing is imported from `ligneExpress/` or `scienceStand/`; the world's files draw no ride and no run
(`partyRoad.test.js`: `art` exports no `rider`, no `thing`).

## The checklist of GAME_WORLD.md §0, answered line by line

| # | Answer | What proves it |
|---|---|---|
| 1 | Yes. One Saturday, four places in the order of the day, a ride between each, the last round on the road. | `story.js` (places in order); walk: `ride to taxi / piste / invites / bougies / rush`. |
| 2 | Yes, with one reserve: each place is a 960 × 712 scene filling the stage beside its console; colours pale. Zéro's size inside the taxi's window is small by nature of a cutaway — to be judged by eye. | walk shots `10`, `20`, `30`, `40`; « no text under 12 px » at every shot. |
| 3 | Yes. Noé at 12 km: asked before the check-up, written and proved in the last round's copy, shown on the end card. | walk: `the end: the opening answer beside the proved one`. |
| 4 | Yes — the two tables above. | this page. |
| 5 | Yes. The first errand is ridden under his eyes, then ONE gesture: drag a piece onto the ruler. | walk shot `10-taxi`, eye. |
| 6 | Yes: the pieces, the stake, the guests, the sign, the note's rows, the graph's point, the phone's field all change the maths; no decor handle. | walk: each gesture with the real mouse changes `prState()`. |
| 7 | Yes: vivre, dire, prévoir, varier (reverse + trap + teammate), écrire in each place; a launch (a new case) before the copy; each window after its place; no window uses a later place's word. | `story.test.js` « the windows »; walk. |
| 8 | Yes: a wrong number stays in its field, marked; the sentence is about HIS number; a wrong reason is struck and the right one not marked; choices dealt anew (kit2d `reasons`); first try only. **Gap: no repair scene** (`spec.repair`) — a family's second mistake is recorded (`learn.miss`) but opens nothing. Planned. | walk: `…the wrong number stays in its field, marked`, `…the right one is not said`, `…after a wrong reason, the right one is not marked`. |
| 9 | Yes: the lawn's hedge is the area graph's x-axis; the avenue is the tariffs' x-axis; the candle stands along the y-axis at the graph's scale, the ruler of hours under its x-axis. | `partyRoad.test.js` « shares the graph's x-axis », « the avenue IS the graph's x-axis ». |
| 10 | Yes: the stake's point and its vertical link; a taxi's price point above it; the candle's beam on the line. The asked value is never printed before he gives it (the prediction hides the row and the point). | walk shots, eye. |
| 11 | Yes: every question, field and button is in the place's console (`.k2-dock`); Zéro's card has its slot. | walk: `Zéro's card covers no control` at each place and copy. |
| 12 | Yes: every number is typed; the longest answer is 4 keys (« 6,25 », « 5,25 », « 10,4 »); a ticket is 5 clicks at most; formulas in KaTeX. | walk: « no raw formula on screen » at every shot. |
| 13 | See « Voice » below. | walk: `no sentence of the voice was cut`, `words light up`. |
| 14 | Yes: check-up (8 questions, easy first) and last round as kit2d's parcel run, no clock; rides are pure play. | walk: `ride to …: pure play, no calculation on the road`. |
| 15 | Yes: `copyAfterVoice` in each place; the conclusion is asked once. | walk: four copies + the last round's. |
| 16 | Yes: kit2d's header (map, Fiche, Labo, ⛶ 🔊 🎵 🗣 ✕), the revision page (`revision.js`), kit2d's end card. | walk shots `02`, `03`, `04`, `52`. |
| 17 | Yes. | walk: the screen checks at every shot. |
| 18 | Partly: skills recorded by form (`learn.ok(key, form)`: explain, write, predict, reverse, decide) and shown by kit2d's three bars. **Outings: not built.** Planned. | `kit2d` tests; this world adds none. |
| 18b | Yes — the numbers' table above. | `graph` throws; `partyRoad.test.js`; walk: `the graph is orthonormal` ×3. |
| 18c | Yes: nothing of a ride or a run is drawn in `partyRoad/`. | `grep -rln "rider\|tracks\|testRun" partyRoad/` finds only `partyRoad.test.js`, which asserts that `art` exports none. |
| 19 | **No.** The lab button opens the chapter's existing workbench; the lesson has no atelier of its own. Planned. | — |
| 20 | Yes. | `grep -rn "ligneExpress\|scienceStand" partyRoad/ <lesson>/world/` finds nothing. |

Also NOT built: the Fiche's live labs (`spec.labOf`) — the windows are text and formulas only. Planned.

## Voice (2026-12-08)

Google Cloud TTS, voice `fr-FR-Chirp3-HD-Puck` (free tier). 159 lines — every FIXED sentence of the story (title,
opening question, check-up and last-round questions, the four windows, the places' sentences); a sentence built on his
own numbers is shown, not voiced. 12 305 characters sent in all (12 152 for the first pass, 153 for two sentences
rephrased after the ear misheard them: `check-q1`, `bo-launch`). Word times by the local ear (`scripts/voice/ear.py`)
in `timings.json`. The ear refused 19 other clips, 18 of them only because it WRITES what it hears otherwise (« F2X »
for « f de x », « cm » for « centimètres ») and one on a homophone (`bo-ask2`: « Et 4 cm » heard « est 4 cm »): they
were NOT listened to by a person. `world/voice.js › spoken` reads the formulas aloud (`f(x)` → « f de x », `x(5 − x)`
→ « x fois, entre parenthèses, 5 moins x », m² → « mètres carrés », ← → → « les flèches du clavier »), tested in
`story.test.js`.

## Files

- World: `apps/web/src/lessons/common/gameworld/partyRoad/` — `engine.js`, `art.js`, `partyRoad.css`,
  `places/{common,taxi,piste,invites,bougies}.js`, `partyRoad.test.js`.
- Lesson: `…/fonctions-lineaires-et-affines/modeliser-avec-une-fonction/world/` — `story.js`, `voice.js`,
  `story.test.js`; `lesson.pack.js` names `party-road`, `world/index.js` keeps `reglable: 'tunable-world'`.
- Walk: `apps/web/e2e/party-road.mjs` (`E2E_BASE=http://localhost:5173 node apps/web/e2e/party-road.mjs <outDir>`).
- Voice: `apps/web/public/sounds/party-road/voice/modeliser-avec-une-fonction/`.
