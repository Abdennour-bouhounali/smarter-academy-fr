# 2D standard: `fonction-affine` on its own world « La tour panoramique » (`panoramic-tower`)

## 2026-12-08 — AS BUILT (this section is the truth; what follows it is the design written before the code)

Status: BUILT on 2026-12-08, walked at 1366×768 (numbers at the end of this section). NOT played by the owner, not
committed by the builder. Where the earlier design below differs, this section wins: the road has THREE places, not
four; a ride asks no calculation (pure play); no repair card is built; the numbers are those listed here.

### The brief (`npm run lesson:brief -- fonction-affine`, 2026-12-08): each skill has its stage or its beat

Programme items `3e.m2.r16` (représenter graphiquement une fonction affine) and `3e.m2.r17` (interpréter ses
paramètres suivant l’allure de la courbe). It stands on `fonction-lineaire` (the check-up asks its images, its
coefficient, a point of its line; a wrong answer links to that lesson) and must NOT rebuild it: its added value is b,
the line that no longer passes through the origin.

| Learning point | Where it is taught | Why a stage / why a beat |
|---|---|---|
| `3e_fonction-affine_P1` — reconnaître f(x) = ax + b | STAGE A « L’ascenseur de verre » (module 1) | the lesson's first idea: two quantities, one repeated, one added once |
| `…_P2` — la droite, tracée à partir de deux points | STAGE B « La façade lumineuse » (module 2) | a new object (the line) and a new gesture (two lights) |
| `…_P3` — le signe de a et de b lu sur la droite | a BEAT of stage B (module 3; `module: [2, 3]`) | reading the line he has just built is a technique on the same object, not a new place (owner, 2026-12-08: a small skill is a beat) |
| `…_P4` — l’expression par le calcul, deux nombres et leurs images | STAGE C « Le monte-charge » (module 4) | a new unknown (a and b, nobody saw the start) and a new gesture (the tape and the stopwatch) |

### The no-copy test (§0 A4) — each stage, against the chapter and the two prototypes

A stage passes when it cannot be moved to another lesson by changing numbers and nouns.

- **A, the lever and the painted glass.** The height is not read: it is PAINTED while he holds the lever — a gold block
  that was there before the clock (b), then one blue panel per second (a). The proof rebuilds h(4) on the graph with
  copies of exactly those two pieces. Moved to `fonction-lineaire`, the gold block does not exist: the stage has no
  second piece and no reason to be. Near things named: Ligne Express's station (a plug dragged into cells: one
  quantity, no start) and the science stand's lattice (a square grown: an area). Neither has a piece laid ONCE and a
  piece laid x times.
- **B, the two lights and the wire.** The object is the façade's lattice itself — one column per second, one row per
  level — and the gesture is to plant two points BEFORE the trip, which the cabin then proves or refutes second by
  second. The second demand needs a light at 0 s ON THE SHAFT: the ordinate at the origin is a place of the tower.
  Moved to a linear lesson, one light would do (the other is the origin) — the stage's point, « two », disappears.
  The signs' board (▲ / ▼, above / under the ground) only means something where a start can be under the ground.
  Near thing named: Ligne Express's GPS (a road beside a graph; a point dragged along it) — there the student reads
  a point, here he builds a line from two and the world runs it.
- **C, the tape and the stopwatch.** The two tools lie ALONG the two axes at their scale and snap onto the readings'
  hooks; they start hooked the way the linear habit would (from the ground, from 0 s), so that habit is a hooking he
  can see and undo. The tape points down and reads a negative number for a cabin going down. Moved to a linear
  lesson, one reading is enough and the tools have nothing to span. Near thing named: the science stand's hauban
  (pieces cut and rebuilt): no measure between two points there.

### The road as built

Intro → the opening question (Yanis's 13 s of video; answered by instinct) → stage start → check-up (kit2d parcel
run, 8 questions on `fonction-lineaire`, easy first, no clock) → ride → A → ride → B → ride → C → ride → the last
round (parcel run of 5, four sorts, the opening problem written as on the brevet) → the end (his first answer beside
the proved one, the four windows with their live lab).

**A — « L’ascenseur de verre », h(x) = 2x + 3** (`places/verre.js`)
1. vivre: he holds the lever (mouse, or the space bar); the cabin climbs, the glass is painted; let go, it settles on
   a whole second and a point falls on the grid. Two stops asked: 1 s and 3 s. A table fills in the console.
2. build the proof: copies of the gold block and of the blue panel, dragged (or clicked) onto a dotted column at 4 s:
   3 + 2 + 2 + 2 + 2, then « 3 + 4 × 2 = 11 »; the cabin rides to 4 s and lands on the column's top.
3. the plate « h(x) = ☐ × x + ☐ »: two numbers typed; a wrong plate is run at 4 s beside the real level.
4. dire (a choice of three sentences), 5. prévoir: by eye, then h(5) typed — the cabin rides and HIS mark stays on the
   shaft; a wrong one deals another duration (6 s) —, then why (multiply first).
6. the reverse: level 7 → its second, typed; the cabin goes to HIS second. 7. the trap: an old lift at levels 1, 2, 5,
   10 — its panels are not equal. 8. Clara's plate 3x + 2. 9. the brevet copy, then the window « La fonction affine ».

**B — « La façade lumineuse »** (`places/facade.js`), trips x + 4, 2x + 1, x + 6, 2x − 3
1. vivre: two lights, the wire, « Démarrer ▸ »: the cabin rides, a dot each second, green on the wire, red off it. A
   missed trip deals another. The second demand: one light at 0 s.
2. build the proof: the step (+1 s, +a) copied four times along the wire.
3. dire (« droite », « ordonnée à l’origine »). 4. Clara's wire from the tower's foot: named, then repaired by
   dragging her light up the shaft. → the window « La droite d’une fonction affine ».
5. THE SIGNS (module 3): a line without its formula, two switches, « Démarrer ▸ »: the cabin runs from HIS settings.
   Three lines read right out of 2x − 3, −x + 10, −x − 1, x + 3 (dealt anew). 6. dire. 7. the trap: −2x + 8 ENDS under
   the ground — b is where it starts. 8. the copy, then the window « Les signes de a et de b ».

**C — « Le monte-charge »** (`places/monte.js`), readings (2 ; 5) and (6 ; 13)
1. vivre: the tape and the stopwatch hooked, their quotient typed (it must be the quotient of what the tools read);
   the cabin runs at HIS pace from reading 1. 2. dire. 3. b typed: the cabin rewinds to HIS level and runs again.
4. a cabin going down, (2 ; 10) and (6 ; 2): the tape reads −8, a = −2 (the minus sign is typed), b = 14.
5. the reverse: a = 2 known, one reading (4 ; 11): b alone. 6. Clara: « a = 3 ÷ 1 » from one reading; her cabin passes
   beside both. 7. the copy (f(1) = 5, f(3) = 11), then the window « Retrouver a et b ».

Typing: the longest answer is two characters (« −2 », « 14 », « 15 »); nothing is reached press by press.

### The checklist of GAME_WORLD.md §0, answered — and what proves each line

| # | Answer | What proves it |
|---|---|---|
| 1 | Yes. One visit of a tower, hall → outside wall → service lift; between places kit2d's ride (Ligne Express's, the owner's rule of 2026-12-08), in a place Zéro stands in the cabin | walk: the three `ride to …` lines, shots `11-verre`, `30-facade`, `50-monte` |
| 2 | Yes. kit2d's `placeShell` edge to edge; the cabin 104 px and Zéro 77 px in it, persons about 100 px; pale tower (`#f4f7fc`, `#eef2f8`) | walk: « verre: the cabin is a person's size »; eye on the shots |
| 3 | Yes. Yanis's 13 s of video (`story.hook`); the last round's copy proves it (a = 2, b = −3, 12 s, « suffit ») and the end card shows his first answer beside it | walk: « the end: the opening answer beside the proved one », shots `05-hook`, `61-rush-copy`, `62-end` |
| 4 | Yes: the table and the no-copy test above | this page |
| 5 | Yes: one lever, one hint (« maintiens appuyé ▸ »), two stops | shot `11-verre`; walk: « the lever held with the mouse » |
| 6 | Yes: lever, the glass's two pieces, lights, the step, Clara's light, the two switches, the tape's and the stopwatch's four ends — each changes the maths. No decor handle (persons, car park sign, logbook are not clickable) | walk: every gesture with `page.mouse` |
| 7 | Yes, with the beats listed above (each place: vivre, dire, prévoir or its equal — the world runs his number —, a reverse, a trap, Clara's mistake, écrire). Every word (« fonction affine », « droite », « ordonnée à l’origine », « coefficient directeur ») is lived, then stated in its window, none before its place | `story.test.js` (windows after their place), walk |
| 8 | Yes for: his answer stays, the reason is about HIS number, the right one never shown, choices dealt anew, first try only as evidence, eight families recorded. NO for the repair: no repair card is built | walk: the « … is not shown / not said / not marked » lines; `story.test.js` (every wrong choice has its own reason) |
| 9 | Yes: the shaft IS the axis of ordinates at the grid's scale; the tape lies along it, the stopwatch along the time rail; guides horizontal and vertical only | `panoramicTower.test.js` (the cabin's floor and its point share an ordinate), eye |
| 10 | Yes: the ring and its two guides at each stop, his mark on the shaft, the dots green / red on his wire, the dotted path of the cabin he sent; none gives the asked answer | shots `13`, `19`, `32`, `51` |
| 11 | Yes: every question, field and button is in the place's console (light cards); Zéro's card is docked under it | walk: `noCover` at each console, « the console and its cards are light » |
| 12 | Yes: every number typed (longest: two characters); the minus sign typed in the world's own field; formulas in KaTeX (the plate, the console, the copies). Coordinates on the grid and the tools' readings (« 📏 −8 niveaux ») are SVG text | walk: « the minus sign is typed », `rawLatex` of each shot |
| 13 | Voice: see the numbers below. Music under it: kit2d's. Sounds: kit2d's defaults, NOT recorded for the tower's materials, no CREDITS of its own — a gap | walk: `noCut`, the highlight line, `unread`, `stale` |
| 14 | Yes: check-up and last round are kit2d's parcel run, no clock, easy first; the rides ask nothing | walk: « pure play, no calculation on the road », the parcel lines |
| 15 | Yes: each place ends on its copy, opened by itself after the voice; the conclusion is written once | walk: the three « the copy has holes » lines |
| 16 | Header from kit2d: the map (teacher 5 stops, student 1 at the start), the Fiche with four windows and their lab, « 🧪 Labo », ⛶ 🔊 🎵 🗣 ✕; the revision page exists (`revision.js`, generated, in metres: unchanged); the end card fits | walk: the map lines, the teacher's session, shots `62-end`, `63-fiche-lab-*` |
| 17 | Yes | walk: the per-shot checks (nothing scrolls, nothing cut, no text under 12 px, no raw formula) |
| 18 | Forms recorded: affine — write, explain, predict, reverse, decide; droite — predict, choose, explain, decide, write; signes — read, explain, decide, write; calcul — predict, explain, decide, reverse, write. Three bars on the end card. Outings: kit2d's | shot `62-end` |
| 18b | Yes: 34 px a second and a level (verre, monte), 32 px (façade); frames 442 × 544 and 448 × 544 | `panoramicTower.test.js`; walk: « the graph is orthonormal », « the frame is near-square » |
| 18c | Yes: nothing of a ride or a run is drawn by the world | `engine.js` passes no ride or run art to kit2d; `grep -rn "parcel\|rideScene" gameworld/panoramicTower` finds comments only |
| 19 | NO: « 🧪 Labo » opens the chapter's shared workbench; an atelier of its own is owed. The fiche's windows have their own small live lab (`labs.js`) | shot `04-lab` |
| 20 | Yes | `grep -r "ligneExpress\|scienceStand" gameworld/panoramicTower` → nothing |

### What waits for the owner (decided by default, not by him)

- heights in LEVELS, 1 or 2 levels a second, so that the graphs are orthonormal;
- three places, the signs as a beat of the façade;
- the cabin at a person's size, not at the grid's scale (a level is 34 px, the cabin 104 px);
- the world keeps kit2d's cargo-bike ride between places (his rule), though the story is a visit on foot.


### The checks (2026-12-08)

- Unit tests: `npx vitest run <world>/panoramicTower.test.js <lesson>/world/story.test.js --maxWorkers=2` → 2 files, 26 tests
  passed, 0 failed.
- The walk: `E2E_BASE=http://localhost:5173 node apps/web/e2e/panoramic-tower.mjs <outDir>` → **1 000 ok, 0 FAIL, 585 s** (after the main session's review: the shaft's name moved to its base, every line clipped to the grid's frame, an old verdict cleared when a new case is dealt — each with its walk check)
  at 1366×768: every gesture once with the real mouse, one wrong answer per place, the three copies, the last round, the
  end, a TEACHER's session that opens each of the three stages from the map's own button. Until
  `npm run generate:lesson-index` is run (a shared generated file), the walk serves the lesson index with this
  lesson's world named as its pack names it (`indexAsThePackSays`).
- The voice: Google Cloud TTS, Chirp 3 HD Puck; 99 lines, 10 403 characters sent in all (9 813, then 590 for seven
  clips made again after a fix of `spoken()`); `timings.json` by the local ear. Seen in the walk: the opening
  question's words light up one by one, a window's idea lights up while read, 0 line cut, 0 unread, 0 stale, 0
  without timings. Four clips the ear « heard wrong » (`check-q1`, `win-droite-exam`, `mo-startOk`, `mo-downDone`):
  it writes « f de x » as « f2x » — NOT listened to by a person.
- `npx eslint` and `npx prettier --check` on the world, the lesson's `world/` and the walk: clean.

---

Design page for the 3e lesson « Fonction affine et sa droite », rebuilt to `GAME_WORLD.md` §0 at the level of the
prototype « Ligne Express ». It is built on `gameworld/kit2d/` and the scaffold `npm run world2d:new`, and follows the
format of `PILOT_2D_RACINE_DESIGN.md`.

## THE DESIGN WRITTEN BEFORE THE CODE (2026-12-08, kept for its reasoning; superseded by the section above where they differ)

Status then: design only, written before any code. Every choice marked « à trancher » waits for the owner's word.

> **Revised 2026-12-08 for four owner decisions:**
> 1. **The rides between places** are Ligne Express's own ride game, identical, from kit2d (`kit2d/ride.js › rideScene`,
>    `tracks.js`): the designed road, the jump, the turbo, the obstacles, the ⚡ and the arrival card. This world draws
>    only how Zéro travels, the tiles and the obstacles. Each ride keeps at most two bare calculations.
> 2. **The stage-start animation** is Ligne Express's, at every new stage.
> 3. **The check-up and the last round's test run** are Ligne Express's parcel run (`kit2d/testRun.js ›
>    createParcelRun`): the answer parcels travel with him and he jumps to catch one. The earlier window-cleaners'
>    gondolas are dropped.
> 4. **Every graph is ORTHONORMAL**: one unit is drawn the same length on both axes, on a square grid. His words:
>    « the student at 3em are new to graphes and functions, and they see orthogonal (same unit in both axes) often or
>    even always ».
>    - What changed: heights are now in **NIVEAUX (floors)** instead of metres, and every lift climbs 1 or 2 levels a
>      second.
>    - So 1 second on the time axis and 1 level on the shaft are the same length, and every graph's ranges are
>      comparable (no frame is more than 2.3 times taller than wide).
>    - Every number of the scenes, the opening question and the rides was re-derived by hand.
>    - The paper copies of `WRITTEN` draw no graph and keep their numbers.

## What the lesson must teach (`npm run lesson:brief -- fonction-affine`)

- **P1:** recognise an affine function by its expression f(x) = ax + b (a multiplies x, b is added).
- **P2:** draw its graph, a straight line, from two points.
- **P3:** read the signs of a and b from how the line looks: whether it goes up or down, and where it cuts the axis of
  ordinates.
- **P4:** find the expression by calculation from two numbers and their images. Example: f(1) = 5 and f(3) = 11 give
  f(x) = 3x + 2. `yard.js` marks this point as the owner's extra point.
- **What it stands on:** `fonction-lineaire` (f(x) = ax, whose line goes through the origin), which it must NOT rebuild.
  What is NEW is **b**: the line no longer has to pass through the origin.
- **The bank** (50 sheets, compiled, unchanged), by level:
  - level 1: images and b;
  - levels 2–3: an ordinate at the origin and a coefficient;
  - level 4: a from two images or a table;
  - level 5: real problems (a candle, a weather balloon, a tank).

## What is kept (alive) and what is redesigned

**Kept:**
- The story: a tower with a panoramic terrace, its lifts, the car park UNDER the ground (it gives b < 0 a place in the
  world), and a cabin nobody saw leave.
- The four keys and their order: 🗝 affine, droite, signes, calcul.
- The data of `world/yard.js` that draws no graph: `WRITTEN`, `QUIZ`, `SKILLS`, `BREVET`.
- The compiled bank, the knowledge sheets, the revision page and `waves.js`.
- The rule that the cabin is as tall as a person and Zéro keeps his standing size in it (owner, 2026-12-04: « the
  robot is too small here »).
- The earlier world stays playable at `?monde=reglable` (`tunable-world`), with its metres.

**Re-numbered (decision 4):** the scene data of `places.js` and `yard.js`. Today they are metres against seconds (the
glass lift 3x + 12, the panoramic 4x + 6, readings at 14 m and 23 m), so a square grid could not show them. They become
levels against seconds. The new values are below and in « The existing data reused ».

**Redesigned: every place.** Today all four are scenes of ONE kind, `meter`, setting `lift`: a tower beside a graph,
answered in the same bar with:
- duration steppers then two typed numbers;
- a typed ordinate;
- two words;
- chips carried into a formula.

That is the failure A4 names, and the « price / try / write » routine of `meter` is shared with the taxis of
`modeliser-avec-une-fonction`.

**The idea that carries the new design (A9):** the lift's shaft IS the graph's axis of ordinates.
- Height is vertical. The shaft stands at the left edge of each lesson scene, its FLOORS marked as the y-axis's ticks.
  The graph to its right shares that scale.
- Since the graph is orthonormal, one floor up the shaft is exactly as long as one second along the time axis: the
  tower's floors and the graph's squares are the same squares.
- Every point (x ; h) is joined to the cabin's floor by a HORIZONTAL guide.
- At x = 0 the point is ON the shaft: where the cabin waits before it leaves. « L’ordonnée à l’origine » is no longer a
  word to learn. It is the level the cabin starts from.

## The story and the opening question (A1, A3)

It is a Saturday afternoon. Zéro and his friend Yanis visit the panoramic tower of their town. They want to reach the
terrace at the top, at level 21, and film the view.
- Mme Lambert, the tower's operator, runs the lifts.
- Théo, the lift technician, keeps the logbook.
- Clara, a classmate met on the way, makes the mistakes that Zéro corrects.

Zéro goes ON FOOT, left to right (the pilot's direction; `tunable-world` rides right to left — the owner has not
chosen one for all lessons, « à trancher »):
1. the esplanade;
2. the lobby;
3. the footbridge;
4. the car park's ramp;
5. the service corridor;
6. the roof.

In a cabin he RIDES it, standing, at his own size. The tower's lift screens show the level, as real lifts do, with
« −2 » for the car park.

**L’accroche** (`hook`), with Yanis's phone in hand: « Il ne reste que 13 s de vidéo sur mon téléphone. Je veux filmer
toute la montée de l’ascenseur express, du parking jusqu’à la terrasse, au niveau 21. L’écran de la cabine dit : au
bout de 2 s, niveau 1 ; au bout de 6 s, niveau 9. Ça tient ? »
- The answers: « Oui, ça tient », « Non, ça ne tient pas », « Je ne sais pas encore ».
- The proof: a = (9 − 1) ÷ (6 − 2) = 2 and b = 1 − 2 × 2 = −3, so h(x) = 2x − 3. The cabin leaves from level −3, UNDER
  the ground (b < 0). It reaches 21 when 2x − 3 = 21, at x = 12 s, and 12 < 13: yes, it fits.
- Instinct says no:
  - 9 ÷ 6 = 1,5 levels a second gives 21 ÷ 1,5 = 14 s (family `linear`);
  - 1 ÷ 2 gives 42 s.
- The proof comes at the end (the last round, part 3). It needs P4 (a and b from two readings), P3 (b < 0, the car
  park) and P1 (h(x) written, then 2x − 3 = 21). Solving the equation stands on `antecedent-par-le-calcul`, already
  built.
- Its graph: x from 0 to 14 s, y from −4 to 22 levels, on one square grid.
- « à trancher »: 2 levels a second is about 6 m/s, which is right for an express lift. The glass lift of place A also
  climbs 2 levels a second, which is fast for a glass lift. A slower lift would have to climb half a level a second,
  which is a decimal coefficient.

## The road

`check` (the check-up) → ride → **A « L’ascenseur de verre »** → ride → **B « La façade lumineuse »** → ride → **C « Le
parking »** → ride → **D « Le monte-charge »** → ride → `rush` (the last round, on the roof) → the terrace (end).

Every arrival at a new stage plays Ligne Express's stage-start (decision 2, `kit2d/ride.js`):
1. the arrival sign comes in from the right with « ⚡ got / worth · sans accroc ! »;
2. Zéro brakes in front of the stop's landmark;
3. the iris closes on him and opens on the new stage.

The landmarks are the world's drawings:
- the glass lift's cage in the lobby;
- the lit façade;
- the car park's entrance « P −1 −2 »;
- the machine room's door;
- the roof's arch to the terrace.

### The design table (A4: one unknown, one gesture, the place's own object)

**The shared frame.** Every place uses kit2d's `placeShell` at 1366 × 768:
- the scene: 986 px wide, edge to edge, under the header;
- the console: 380 px on the right.

**The square grid.** The shaft takes the scene's left 170 px, and the graph about 780 × 600 px to its right.
- One level and one second are the SAME number of pixels, about 23 to 33 px depending on the place's frame.
- The cabin is drawn at Zéro's standing size (about 116 px, about four levels). Its FLOOR is a bright line at the exact
  level, and the horizontal guide leaves from that floor line.
- « à trancher »: the owner may prefer the cabin shrunk to the scale.

**The frames per place.** All are orthonormal, with 0 on the shaft.

| Place | Time axis (x) | Shaft = level axis (y) | Unit |
|---|---|---|---|
| A | 0 … 9 s | 0 … 21 | ≈ 28 px |
| B | 0 … 12 s | 0 … 18 | ≈ 33 px |
| C | 0 … 12 s | −10 … 12 | ≈ 27 px |
| D | 0 … 10 s | 0 … 20 | ≈ 30 px |
| hook, last round | 0 … 14 s | −4 … 22 | ≈ 23 px |

A change of frame between places is redrawn with a fade (A10). A unit test checks that x's pixels per unit equal y's in
every scene and every window's live lab.

| Place | Unknown | Object of THIS place | Gesture (mouse, 1366×768) | How Zéro arrives | Beside it (A9) |
|---|---|---|---|---|---|
| A L’ascenseur de verre | THE FORMULA: what multiplies x, what is added (P1) | the glass lift; its brass lever « ▲ Monter »; the HEIGHT COLUMN painted on the glass as the cabin climbs: a gold block from the ground to the footbridge (level 3, there before the clock starts), then blue panels, one per second (2 levels each, a seam between two); the formula plate on the cabin's door « h(x) = ☐ × x + ☐ » | **he HOLDS the lever** (mouse down) and the cabin climbs while the clock counts; he lets go when he likes. Then **he DRAGS pieces of the column onto the plate**: the gold block, ONE blue panel, or the whole blue part | after the ride, walks into the lobby and onto the footbridge, steps into the cabin, rides it | the column IS on the shaft, so its seams are the y-axis's ticks; at each second a dot appears on the square grid at the level of the cabin's floor, joined to it by a horizontal guide |
| B La façade lumineuse | THE LINE: two points are enough (P2) | the panoramic lift on the outside wall; the tower's LED FAÇADE beside it, a square grid (one column per second, one row per level, the SAME size), where each trip is drawn in light; two « lumières » (light pegs) and the façade's « fil lumineux » (a stiff light rod) | **he CLICKS a column of the façade** to plant a light, then TYPES its level in the console (the light rises to HIS level; it can also be dragged up or down its column, snapping to whole levels). With two lights planted, **he DRAGS the light rod's end onto them**: the rod stays straight and is carried both ways to the shaft. « Démarrer ▸ »: the cabin rides, and each second a dot of light falls on the façade, on his rod or off it | after the ride, walks out along the footbridge to the façade's lift, rides it once with Mme Lambert to see the show | the façade's columns are the x-axis, the shaft is the y-axis: a light at x = 0 sits ON the shaft, beside the waiting cabin |
| C Le parking | THE SIGNS of a and b from the line's look (P3) | the car park's lift (its shaft goes down to level −10, the parking levels painted « −1 … −10 »); its CONTROL BOARD: a lever ▲ / ▼ (« monte / descend ») and a selector « départ : au-dessus du sol / sous le sol »; the car park's screen shows a cabin's line on the square grid | **VIVRE: he drags the line itself.** Its pivot on the shaft moves b, its far end tilts it (a); the cabin follows HIS line, from his start, the way it slopes. **The unknown: he CLICKS the two physical controls of the board** to match the line he is shown; the cabin runs from HIS settings beside that line | after the ride, walks down the ramp into the car park; the lift arrives from below | the screen is drawn ON the shaft's wall at the shaft's scale; the ground (level 0) is one line across the shaft and the graph, so « sous le sol » means the same thing on both |
| D Le monte-charge | THE EXPRESSION BY CALCULATION from two readings (P4) | the service lift nobody saw leave; Théo's LOGBOOK with two readings (« 3 s : niveau 10 », « 7 s : niveau 18 »), each marked on the shaft as a hook and on the time rail as a notch; Théo's TAPE MEASURE (in levels) and his STOPWATCH; the lift's plate « h(x) = ☐x + ☐ » | **he HOOKS the tape's two ends** onto two marks of the shaft (the ground, reading 1, reading 2): the tape reads its length in levels. **He HOOKS the stopwatch's two ends** onto two notches of the time rail (0 s, 3 s, 7 s): it reads its duration. Then **he TYPES the quotient** « a = 8 ÷ 4 = ☐ ». The cabin runs at HIS pace from reading 1. Then **he TYPES b** (« remonter le temps »): the cabin rewinds to HIS b and runs again | after the ride, walks the service corridor to the machine room; Théo is waiting with the logbook | the tape lies ALONG the shaft (the y-axis's scale), the stopwatch's span along the time rail (the x-axis's scale). The grid is square, so the step they make is drawn true: 8 levels up over 4 seconds is visibly twice as tall as wide |

**The no-copy test.**

*Inside the lesson*, four unknowns and four gestures:
- hold to ride, then pull a height apart into « once » and « each second »;
- plant two lights, then lay a rod through them;
- set two switches;
- hook a tape and a stopwatch, then rewind.

*Against the chapter*, no shared (unknown, gesture):
- `fonction-lineaire` (Ligne Express): a plug in a pack, a ruler fitted to dots on a vertical road, a relay line, a
  ladle and its TARE.
- `modeliser-avec-une-fonction`: its taxis and the party.
- `pourcentage-d-evolution`: its poster workshop.

*Two near things, said honestly:*
- B's layout (a vertical object, horizontal guides to the graph) is the GPS's PRINCIPLE (A9), which the brief demands.
  Its gesture is not the GPS's: there a ruler is dragged until it fits dots already drawn, here he computes two points
  first and the dots come only after, as the verdict.
- C's free play drags a line's end, as the convoy did. There the line's end was the unknown; here it is only VIVRE, and
  the unknown is answered on the switches.

*Against part C and the pilot:* the rides and the parcel run are now shared BY THE OWNER'S DECISION (1–3 above). They
are kit2d machinery, no longer part C. Nothing else of part C is used: no bike, no evening, no station, no GPS road, no
convoy, no crêperie, no depot, no badge. Nothing of the pilot is used: no stand, no robots, no guy-wire.

*Why no place could move to another lesson:*
- a height that splits into a gold « already there » part and blue « per second » panels IS ax + b;
- a light at x = 0 on the shaft IS the ordinate at the origin;
- a lift's two controls ARE the signs of a and b;
- a tape between two readings over a stopwatch between their times IS (y₂ − y₁) ÷ (x₂ − x₁).

### Five beats per place (A7)

#### A — the formula (h(x) = 2x + 3)

**First screen (A5):** one handle. The lever pulses once with a dotted arrow (« maintiens »).

**VIVRE**
- Mme Lambert: « Les visiteurs descendent où ils veulent : arrête-toi au bout de 2 s, puis de 5 s, puis où tu veux. »
- He holds the lever and the cabin climbs from the footbridge (level 3). Each second a blue panel of 2 levels is added,
  and the screen counts the levels: 7 at 2 s, 13 at 5 s.
- When he lets go, a row goes into his table and a dot onto the square grid.
- A met goal brings a « merci » from a visitor who gets out.

**DIRE** — what the height is made of, from reasons dealt anew:
- « ce qui était là au départ, plus 2 niveaux pour chaque seconde » (right);
- « 5 niveaux chaque seconde » (family `sum`: the start added each second);
- « 3 niveaux chaque seconde, plus 2 » (family `swap`).

Then the plate: he drags pieces onto « ☐ × x + ☐ ». ONE blue panel goes in the first hole and the gold block in the
second. The whole blue part in the first hole is refused by its own numbers: « 10 × 5 = 50 : la cabine est au niveau
13 ». Only then are the words « fonction affine » and the notation h(x) = ax + b given.

**PRÉVOIR**
- By eye: « à 6 s, plus haut ou plus bas que le niveau 12 ? »
- Then he types h(6). The cabin rides to 6 s and the screen shows 15.
- HIS number stays as a tag on the shaft at HIS level, red or green.
- « pourquoi ? » with reasons dealt.

**VARIER**
1. Reverse: the screen shows level 13; how many seconds? He types 5, and the cabin goes to HIS second and stays.
2. Trap: an OLD lift that ACCELERATES. From level 1 its column's seams are 1, 3, 5, 7 levels (levels 2, 5, 10, 17, that
   is 1 + x²). He tries to fill « ☐ × x + ☐ » and no single panel fits every second: it is not affine, because the
   climb per second must stay the same.
3. Clara's plate « h(x) = 3x + 2 » (family `swap`): at 5 s her plate says 17, but the cabin is at 13. He names the
   family, drags the two numbers back into their holes, and her cabin is replayed.

Then one launch from the operator's words on another lift (`VERRE.lifts`, « un seul essai », evidence), for example
« part du niveau 8 et monte d’un niveau chaque seconde ».

**ÉCRIRE** — the copy opens by itself (`WRITTEN.affine`, paper, no graph): v(x) = [[15]]x + [[200]], v(8) = [[320]] L.

**Window « La fonction affine »**
- The idea: a multiplies x, b is added once.
- f(x) = ax + b, f(0) = b, and b = 0 gives a linear function.
- The method.
- The trap: « 3x + 2 n’est pas 2x + 3 ».
- « Au brevet ».
- The live lab: the column, with a and b to set, on a square grid.
- It uses no « ordonnée à l’origine » and no « coefficient directeur ».

#### B — the line (h(x) = x + 6)

**VIVRE**
- Mme Lambert starts the show. The panoramic lift rides from the restaurant landing (level 6), one level a second, and
  the façade lights a dot each second: at 45° on the square grid, and they line up.
- Then he plants lights wherever he likes and lays the rod.
- Goals she says: « Prépare le dessin du prochain trajet avant qu’il parte : deux lumières, le fil, puis Démarrer »
  three times, one of them with a light at 0 s.
- A trip whose dots all fall on his rod is a « bravo » from the visitors on the terrace.

**DIRE** — why two lights are enough:
- « le trajet monte toujours d’un niveau par seconde : les points sont alignés » (right);
- « le fil part toujours du pied de la tour » (family `origin`);
- « il faut une lumière par seconde ».

Then the words « droite », « deux points suffisent » and « ordonnée à l’origine »: the light at x = 0 sits ON the shaft,
beside the waiting cabin.

**PRÉVOIR**
- By eye: « à 10 s, plus haut ou plus bas que le niveau 15 ? »
- Then he types the level for 10 s (16), and the light takes HIS level.
- The cabin rides, and the dot of 10 s falls where the cabin really is: on HIS light, or apart from it with his light
  staying red.
- A new duration is dealt.

**VARIER**
1. Reverse: a light is already planted at level 11; in which column, which second? He drags it sideways to HIS column,
   and the cabin's dot at level 11 (5 s) falls on it or not.
2. Trap: the panoramic STOPS 3 s at the restaurant. It climbs from 6 to 10 in 4 s, waits at 10 until 7 s, then is at 13
   at 10 s. Two lights and the rod do not catch all the dots: the trip is not one function ax + b, so two points do not
   settle it.
3. Clara plants her first light at the foot of the tower (0 ; 0) and the second at (6 ; 12) (family `origin`). Her rod
   misses the waiting cabin by 6 levels, and he moves her light to the shaft at level 6.

**ÉCRIRE** — `WRITTEN.droite`, paper: g(0) = [[3]], g(4) = [[11]].

**Window « La droite d’une fonction affine »**
- The idea; the method (two images, two points, the line); the word « ordonnée à l’origine ».
- The trap: « elle ne passe pas forcément par l’origine ».
- « Au brevet ».
- The live lab: plant two lights on a square grid.

#### C — the signs (lines whose a and b take every sign)

**VIVRE**
- Mme Lambert: « Montre-moi une cabine qui part du parking et monte… une qui part d’en haut et finit au parking. »
- He drags the line's pivot on the shaft (b) and its far end (a). The cabin rides HIS line: up or down, from above or
  under the ground.
- Each of the four kinds he shapes is ticked on the board.

**DIRE** — what tells where the cabin starts:
- « l’endroit où la droite coupe l’axe des ordonnées, sur le puits » (right);
- « le sens de la droite » (family `slopeb`);
- « l’endroit où la droite coupe le sol » (family `ground`).

Which way it goes: « la droite monte ou descend de gauche à droite ». Then the words « coefficient directeur », a > 0,
a < 0, b > 0, b < 0.

**PRÉVOIR**
- The screen shows a line, and he clicks the lever and the selector.
- The cabin runs from HIS settings for 6 s. Its dots part from the shown line where his settings are wrong, and his
  switches stay as he set them.
- Another line is dealt.
- The pool (four cases), with the level at 6 s: 2x − 6 (6), −x + 8 (2), −x − 2 (−8), x + 3 (9).
- The one launch: −2x + 9 (−3), x − 5 (1), −x − 3 (−9), x + 4 (10). All fit the frame −10 … 12.

**VARIER**
1. Reverse: Mme Lambert gives the signs (« b < 0, a > 0 »). He drags a line that has them, and the cabin rides it.
2. Trap: k(x) = −2x + 8 over 6 s. The cabin starts at level 8 and ENDS in the car park at level −4. « Elle finit sous
   le sol, donc b < 0 ? » No: b is its START (family `ground`).
3. Clara: for 2x − 6 she sets « au-dessus du sol » because « la droite monte » (family `slopeb`). He names the family
   and resets her selector.

**ÉCRIRE** — `WRITTEN.signes`, paper: k(0) = [[18]] m, k(4) = [[10]] m, « a est [[négatif|positif]] : la cabine
[[descend|monte]] ».

**Window « Les signes de a et de b »**
- The example becomes f(x) = 2x − 6 (it starts at −6 and goes up) and g(x) = −x + 8 (it starts at 8 and goes down).

#### D — two readings

**VIVRE**
- Théo: « Il est parti sans moi. J’ai noté deux mesures dans le carnet » (3 s : niveau 10 ; 7 s : niveau 18).
- He hooks the tape and the stopwatch freely, and each pair of hooks shows its length or its duration.
- The cabin runs at the pace he typed (tape ÷ stopwatch), from reading 1. It meets reading 2 or passes beside it, and
  stays where it got to.
- The goal: the pace of two cabins.

**DIRE** — why the tape goes from reading 1 to reading 2, not from the ground:
- « de 3 s à 7 s, la cabine a monté de 18 − 10 niveaux » (right);
- « 10 niveaux en 3 s » (family `linear`): his tape is drawn half gold, half blue, because from the ground it also
  measures the part that was there at 0 s.

Then: « la différence des images divisée par la différence des nombres ».

**PRÉVOIR**
- By eye: « la cabine est partie de plus haut ou plus bas que le niveau 5 ? »
- Then he types b. The cabin rewinds to HIS b, runs at the pace found, and passes reading 1 or misses it. A miss reads
  « en partant du niveau 6, à 3 s elle est au niveau 12, pas 10 », never the right b.
- Another pair of readings is dealt.

**VARIER**
1. Reverse: the plate already shows a = 2 and one reading (4 s ; niveau 11). He types b = 3, with no tape needed.
2. Trap: a cabin going DOWN, readings (2 s ; 10) and (6 s ; 2). The tape pulled from 10 to 2 points DOWN and reads « −8 »,
   so a = −8 ÷ 4 = −2 and b = 14. Family `order` covers the two differences not taken in the same order.
3. Clara on the readings (1 s ; 3) and (4 s ; 9) writes « a = 3 ÷ 1 = 3 » (family `linear`). Her cabin, leaving the
   ground at 3 levels a second, is at 12 at 4 s, not 9 (the right answer is a = 2, b = 1).

Then the one launch: both a and b, « un seul essai », evidence.

**ÉCRIRE** — `WRITTEN.calcul`, paper: f(1) = 5, f(3) = 11, a = [[3]], b = [[2]].

**Window « Retrouver a et b »**
- The example: (3 ; 10) and (7 ; 18) give a = 8 ÷ 4 = 2, then b = 10 − 2 × 3 = 4, so h(x) = 2x + 4.

**The inventory of definitions** (a unit test checks that no window uses a later place's word):

| Word or notation | Lived in | Stated in its window |
|---|---|---|
| fonction affine; f(x) = ax + b; b = 0 gives a linear function | A | A |
| droite; « deux points suffisent »; ordonnée à l’origine | B | B |
| coefficient directeur; a > 0 / a < 0; b > 0 / b < 0 | C | C |
| a = (f(x₂) − f(x₁)) ÷ (x₂ − x₁), then b | D | D |

### The rides between places (A14; decision 1: Ligne Express's ride game, identical)

Every ride is kit2d's `rideScene`, moved whole from Ligne Express (`kit2d/ride.js`, `kit2d/tracks.js`):
- the designed road on three lanes;
- ↑ ↓ to change lane, → ← for the speed (never under the ride's own pace), the dial;
- Space to jump, ramps to flip;
- the ⚡ to pick up and the turbo meter (a bump costs nothing, it only slows him);
- the red light at a third and two thirds of the way for the typed calculations;
- the arrival card and the iris (decision 2).

**What the world gives:**
- **How Zéro travels:** ON FOOT, jogging (the ride's rider layers drawn standing, no vehicle). He stays on foot through
  the whole lesson, which matches the story.
- **The tiles:** the esplanade's paving, the lobby's pale stone, the footbridge's glass deck, the car park's grey
  concrete with its painted arrows, the roof's wooden deck. All are pale, with dark ink only for Zéro and the things.
- **The obstacles**, through `K.thingArt(kind)`:

| Kit kind | What this world draws |
|---|---|
| `cone` | a « sol glissant » sign |
| `car` / `van` | a floor-cleaning machine / a luggage trolley pushed by a visitor |
| `bot` | a little robot vacuum cleaner to stomp or jump |
| `ramp` | the car park's speed bump |
| `pad` | a moving walkway |

The ⚡ and the jackpot's parcels are the kit's, unchanged.

- **The scripts** (`spec.scripts`, one per stop, chosen from the kit's formations):
  - to A: `row`, `hop`, `zig` (the esplanade);
  - to B: `ramp`, `wave` (the footbridge);
  - to C: `gate`, `pad`, `car` (the ramp down, cleaning machines);
  - to D: `bots`, `zig` (the corridor's vacuum robots);
  - to the last round: everything.
- **The calculations:** at most two per ride, at the red light, typed, from the lesson's own computations. A wrong
  result is told by HIS number, never the right one, for example: « 2 × 5 + 3 ne fait pas 16 : tu as ajouté avant de
  multiplier ».

| Before | Calculation(s) |
|---|---|
| A | « 2 × 5 + 3 = ? » (13), « 2 × 0 + 3 = ? » (3) |
| B | « 2 × 6 + 3 = ? » (15) |
| C | « −1 × 6 + 8 = ? » (2), « 2 × 0 − 6 = ? » (−6) |
| D | « (18 − 10) ÷ (7 − 3) = ? » (2), « 10 − 2 × 3 = ? » (4) |
| the last round | « 2 × 12 − 3 = ? » (21) |

**To check before the build (« à vérifier »):** whether kit2d's `typed` and `field` accept a « − ».

### The tests (A14; decision 3: Ligne Express's parcel run)

The check-up and the last round use kit2d's `createParcelRun`, identical to Ligne Express:
- Zéro jogs along the tower's glass gallery (the roof's walkway for the last round), with short stretches of fun
  obstacles that grade nothing.
- The three answers fly in as parcels on balloons and TRAVEL WITH HIM.
- He jumps (Space, ↑), clicks, or presses 1 2 3 to catch one.
- A wrong parcel is marked, loses its balloon and falls behind, while the two others keep travelling. The right one is
  never shown.
- No clock, no speed control; « Tests sans obstacles » in the pause.
- The world draws only the gallery's tiles and its obstacles (the same `thingArt` as the rides).

**Check-up** — eight questions, easy first, never evidence. They are text only, with no graph.
- Six come from `yard.js › QUIZ`:
  - 9x at 4;
  - the linear line through the origin;
  - 3x + 5 at 4;
  - −2 × 4 + 18;
  - writing (2 ; 9);
  - the abscissa of a point on the axis of ordinates.
- Two come from `SKILLS.more`:
  - k linear with k(4) = 20, its coefficient;
  - −3 × 5 + 20.
- The report links each weak skill to `fonction-lineaire`, `notion-de-fonction` or `lire-une-fonction`, all built.
- For products of relative numbers it links to the 4e lesson that teaches them, shown « bientôt » while it is not built
  (its code « à trouver » in the 4e net).

**Last round**
1. **Five questions on the road:** the five generators of `world/waves.js` (`image`, `reconnaitre`, `point`, `signes`,
   `coefficient`). Each first try feeds its key.
2. **THE SORT:** four lift plates sorted into « affine » or « pas affine », each followed by its reason:
   - 5x + 2;
   - 4x (affine with b = 0; the trap « linéaire, donc pas affine »);
   - x² + 1 (the accelerating lift's kind);
   - 20 − 2x (a = −2, written the other way round).
3. **The opening problem as a brevet copy:**
   - « a = (9 − 1) ÷ (6 − 2) = [[2]] »
   - « b = 1 − 2 × 2 = [[−3]] : la cabine part [[sous le sol|au-dessus du sol]] »
   - « 2x − 3 = 21 donne x = [[12]] s »
   - « donc la vidéo [[tient|ne tient pas]] »

   His two answers, by instinct and proved, are shown side by side. Then the terrace: Yanis's video plays the climb, 12 s
   on its 13 s, and the line of h(x) = 2x − 3 is drawn on the square grid (0 … 14 s, −4 … 22).

### Mistake families and repairs (A8)

The families:
- `swap`: a and b exchanged.
- `sum`: (a + b)x.
- `origin`: the line drawn from the origin.
- `slopeb`: b's sign read on the slope.
- `ground`: b read where the line crosses the ground, not the shaft.
- `linear`: a = y₁ ÷ x₁.
- `order`: the two differences not taken in the same order.
- `priority`: adding before multiplying.

Three families get a repair gesture on his own numbers:
- **`linear`:** his tape from the ground is redrawn half gold, half blue. He unhooks the gold part, and what is left is
  the climb.
- **`origin`:** his rod comes from the foot of the tower. The waiting cabin's light glows on the shaft at b, and he
  drags his first light onto it.
- **`swap`:** his plate's column is built panel by panel (3 levels each second, a start of 2) and overshoots the cabin.
  He swaps the two pieces.

The other families keep their reason only (`Planned`).

### The header and after (A16)

**The header:**
- the brand mark and the title « Fonction affine et sa droite »;
- « 🗺️ Le plan » (check-up, A, B, C, D, last round);
- the ⚡ collected;
- « 📘 Fiche » (four windows);
- « 🧪 Labo »;
- ⛶ 🔊 🎵 🗣 ✕.

**« 🧪 Labo »** opens the chapter's shared workbench today (`tools.js › UNIT_8`). An atelier of the lesson's own is
owed (checklist line 19). A tower atelier is proposed — lifts whose a and b he sets, their columns and lines on one
square grid — « à trancher », not designed here.

**After the lesson:** the revision page (it exists), then the end screen.

### Voice and sound (A13)

- **Voice:** `world/voice.js`, generated with Cloud TTS Puck (`scripts/voice/generate-voice.mjs`). The characters sent
  are reported.
- **Sound effects** of this world's material: CC0 recordings to find, credited in
  `public/sounds/panoramic-tower/CREDITS.md`:
  - a lift's « ding »;
  - the cabin's hum while the lever is held;
  - a tape measure snapping back;
  - a switch's clack;
  - the façade's light « pop ».
- **The rides' and the parcel run's sounds** are the kit's.
- **The music** is the kit's default.

### Presses and typing (A12)

- **A:** he holds the lever, drags 2 pieces, and types h(6) (2 keys).
- **B:** 2 clicks of a column, 2 levels typed (2 keys each), 1 drag of the rod.
- **C:** 2 clicks.
- **D:** 4 hook drags, then a and b typed (« −2 », « 14 »: at most 2–3 keys).
- **Last round, part 3:** « −3 » (2 keys).

No number is reached press by press. Every symbol is KaTeX.

## Kept worlds

`?monde=reglable` keeps the `tunable-world` road « La tour panoramique », with its metres, its kind `meter` setting
`lift`, and its walk `e2e/lessons/fonction-affine.tunable.mjs`. That road keeps its OWN data (copied into its
`places.js` before the scene data are re-numbered), so it still plays.

The pack is generated from `lesson.blueprint.mjs` (its `flat` part). The switch to `panoramic-tower` is made there, with
`keep: { reglable: 'tunable-world' }`.

**À trancher:** the world's name. It keeps « La tour panoramique »; another name would only tell the two worlds apart.

## The existing data reused, and the new numbers

**Unchanged** (no graph):
- `yard.js`: `WRITTEN` (W1–W4, the four copies), `QUIZ`, `SKILLS`, `BREVET` (« La citerne », the « Au brevet » of the
  window « Retrouver a et b »), the four keys and their rules;
- `waves.js`, `knowledge.js`, `revision.js`, `practice.js`, `evidence.js`;
- the bank (50 sheets);
- the pack's `coach`.

**Re-numbered** (decision 4), each re-derived by hand. `places.test.js` computes every one again.

| Data | Today (metres) | New (levels) |
|---|---|---|
| `ASCENSEUR` | 3x + 12 | **2x + 3** (2 s → 7, 5 s → 13, 6 s → 15, level 13 ← 5 s) |
| `VERRE.lifts` | [4,8] [2,15] [5,6] [3,20] | **[1,8] [2,5] [3,1] [2,0]** (at 5 s: 13, 15, 16, 10; [2,0] a linear probe) |
| the accelerating lift (new) | — | **1 + x²**: 2, 5, 10, 17 |
| Clara's plate in A (new) | — | 3x + 2: 17 at 5 s against 13 |
| `PANORAMIQUE` | 4x + 6 | **x + 6** |
| `FACADE.points` | [5] [10] [8] [4] | **[4] [8] [10] [6]** → 10, 14, 16, 12 |
| `FACADE.once` | [9] [7] [2] | unchanged → 15, 13, 8 |
| the restaurant stop (new) | — | 6 → 10 in 4 s, held to 7 s, 13 at 10 s |
| Clara in B (new) | — | (0 ; 0) and (6 ; 12) |
| `PARKING.pool` | [3,−9] [−2,20] [−3,−6] [4,10] | **[2,−6] [−1,8] [−1,−2] [1,3]** |
| `PARKING.once` | [−4,30] [2,−8] [5,15] [−1,−5] | **[−2,9] [1,−5] [−1,−3] [1,4]** (each pool keeps the four sign cases) |
| C's trap (new) | — | −2x + 8 over 6 s, ends at −4 |
| `MESURES` | (2 ; 14) (5 ; 23) → 3x + 8 | **(3 ; 10) (7 ; 18) → 2x + 4** |
| `MYSTERE.pool` with `TIMES` | [3,8]@[2,5] [2,11]@[1,5] [4,5]@[1,3] | **[2,4]@[3,7] → (3;10)(7;18); [1,6]@[2,7] → (2;8)(7;13); [2,1]@[1,4] → (1;3)(4;9)** |
| `MYSTERE.once` with `TIMES` | [5,7] [3,14] [2,9] [4,13] | **[1,3]@[4,9] → (4;7)(9;12); [2,2]@[1,6] → (1;4)(6;14); [−1,12]@[3,7] → (3;9)(7;5); [2,5]@[2,6] → (2;9)(6;17)** |
| D's trap, reverse, Clara (new) | — | (2;10)(6;2) → −2x + 14; a = 2 and (4;11) → b = 3; Clara 3 ÷ 1 on (1;3)(4;9) |
| the hook | — | (2 ; 1) (6 ; 9) → **2x − 3**, level 21 at **12 s** < 13 s |

**The new test rule for D's hooks.** Each pair of readings has four different numbers, and NO wrong hooking gives the
right quotient. Every pair above was checked by hand.

The rule therefore refuses x₁ = x₂ − x₁. For example, (3 ; 7) and (6 ; 13) is refused: the tape from 7 to 13 over the
stopwatch from 0 to 3 would also give 2.

## The checklist (GAME_WORLD.md §0): what this design answers; the rest is answered when built

| # | Answer of the design |
|---|---|
| 1 | one journey left to right, on foot; in a cabin he rides it standing; every change lived; the stage-start on every arrival |
| 2 | `placeShell` edge to edge; the cabin at Zéro's size; pale tower and pale tiles |
| 3 | Yanis's 13 s of video, proved in part 3 |
| 4 | the table above; the no-copy test, with two near things named |
| 5 | A: one lever, one hint |
| 6 | lever, column pieces, plate, lights, rod, line handles, switches, tape, stopwatch, hooks; no decor handle |
| 7 | five beats per place, each with a reverse, a trap and Clara's mistake; the inventory of definitions |
| 8 | his value stays everywhere; eight families, three repairs |
| 9 | the shaft IS the y-axis; tape along it, stopwatch along the time rail; **every graph orthonormal**, tested (x px per unit = y px per unit) |
| 10 | ring, horizontal guide, step « + 2 niveaux » once found, line carried to the shaft, ghost of the last trip |
| 11 | console in the tower's material (brushed steel, an amber level display) |
| 12 | presses above; the minus sign to check in kit2d |
| 13 | voice, sounds, the kit's music |
| 14 | Ligne Express's parcel run and ride game from kit2d; ≤ 2 calculations a ride |
| 15 | four copies from `WRITTEN` |
| 16 | the header; an atelier of its own owed |
| 17 | 1366×768, checked by the walk |
| 18 | forms: A choose / predict / reverse / write; B predict / reverse / write; C read / decide / reverse; D predict / explain / write |
| 19 | no: the chapter's workbench until an atelier is designed |
| 20 | nothing from `ligneExpress/`; the ride and the run come from `kit2d/` |

**À trancher, gathered:**
- the direction of travel;
- the cabin at Zéro's size versus to scale;
- 2 levels a second for the glass lift;
- the world's name;
- the minus key in kit2d's field;
- the lesson's own atelier;
- the façade as an LED show.
