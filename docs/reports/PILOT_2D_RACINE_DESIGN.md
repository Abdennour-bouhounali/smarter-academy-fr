# Pilot of the 2D standard — `racine-carree-en-probleme` on its own world « Le stand du club sciences » (`science-stand`)

Design page of the first lesson rebuilt to `GAME_WORLD.md` §0. Owner, 2026-12-08: « give the code for Claude agents,
try a lesson, then I will see the result and give you my notes to improve the generating lesson engine for the
future », then « build the lesson puissance carrée » — read as `racine-carree-en-probleme`, and as the pilot in place of
`etendue-d-une-serie` (his two answers to the main session's questions; the design of that one is kept in
`PILOT_2D_ETENDUE_DESIGN.md` for later). Status: DESIGN, written by the main session before any code; built by agents on
`gameworld/kit2d/` and the scaffold `npm run world2d:new`. Not played by the owner.

## What the lesson must teach (`npm run lesson:brief -- racine-carree-en-probleme`)

- P1 — the side of a square of area a: the exact value √a, then an approximate value.
- P2 — a length by Pythagoras then the square root.
- P3 — choose between the exact value and an approximate one, and round to the precision asked.
- It stands on 4e (the definition of the square root; Pythagoras) and must NOT rebuild them: what is NEW is the square
  root as a TOOL to solve a problem, exact or approximate. The bank: brackets and exact values (P1, levels 1–2), x² by
  Pythagoras (P2, levels 3–4), real problems rounded (P3, level 5).

## What is kept (alive) and what is redesigned

Kept: the chapter's story — the science club builds its stand for the open day, and every length of the workshop is
known by its SQUARE —, Inès of the club, the data of `world/yard.js` and `places.js` (computed again by their tests; every
root in whole numbers: `tunable/root/root.js › isqrt`, `roundedOf` — no float decides a rounding), the compiled bank,
knowledge sheets, revision page, board, and the atelier `rootAtelier` already tagged to the lesson. The previous worlds
stay playable: `?monde=reglable` (`tunable-world`) and `?monde=zoom` (`grand-zoom`).
Redesigned: every place. Today the three places are ONE scene kind (`root`): a plan on the wall, a ruler and a
calculator, answered by typing into the same bar — the failure A4 names.

## The story and the opening question (A1, A3)

Open day at the collège. Zéro helps the science club set up its stand in the school's workshop and courtyard; he goes ON
FOOT from the workshop to the courtyard (no vehicle indoors), left to right.

**L’accroche** (`hook`): « Pour tenir le mât de la station météo (6 m de haut), le club veut tendre un câble de son
sommet jusqu’au sol, à 3 m de son pied. Il reste une bobine de 6,5 m. Elle suffit ? » — « Oui », « Non »,
« Je ne sais pas encore ». The cable is √45 m ≈ 6,71 m: no. Proved at the end (last round, part 3) — it needs P2 and P3.

## The road

`check` (the prerequisite run) → walk → **A « Le panneau carré »** → walk → **B « Le hauban »** → walk → **C « La
découpe »** → walk → `rush` (the last round in three parts) → end.

### The design table (A4 — one unknown, one gesture, the place's own object)

| Place              | Unknown                                                            | Object of THIS place                                                                                   | Gesture                                                                                                                                                                                                                                                         | How Zéro arrives                                 | Beside it (A9)                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A Le panneau carré | the SIDE of a square of known area (√a, bracketed then approached) | a square wooden frame for the stand's poster, and the poster's fabric of known area (28 m²)            | he drags the frame's corner: its battens grow, the frame's area fills in; he stretches until the area matches the fabric — between 5² and 6², then 5,2 and 5,3; the battens' tag reads √28                                                                      | walks into the workshop, the fabric on the bench | the batten lies along the x-axis of the curve « aire = côté² », same scale: the horizontal at 28 meets the curve, the drop to the axis lands at the batten's end — vertical link |
| B Le hauban        | a LENGTH by Pythagoras                                             | the weather station's mast, its anchor on the ground, the cable; square tiles of the club's floor mats | he lays mats on the two legs (a square of 3 × 3 and one of 6 × 6 fill themselves as he drags each square out from its side), then drags the tiles of both squares into the empty square on the cable: they fill it — 45 tiles —, and its side is the cable, √45 | walks out to the courtyard, carries the mats     | the triangle drawn on a grid of 1 m: the three squares on its sides share the grid's scale                                                                                       |
| C La découpe       | the FORM: exact or approximate, and the rounding                   | the club's cable cutter, a reel of cable along a ruler that zooms, the order slip                      | he turns the cutter's precision dial (exact / unit / tenth / hundredth) to what the slip asks, then slides the blade along the zooming ruler and cuts; an exact order is engraved on the label, not cut                                                         | walks back into the workshop to the cutter       | the ruler IS the number line; the calculator's display above it, each digit over its graduation                                                                                  |

**The no-copy test.** Inside the lesson: three unknowns, three gestures (stretch a frame until its area matches, pour
mats from two squares into a third, set a dial and place a blade). Against the chapter: `puissances-d-exposant-negatif`
(an optics bench, lenses), `notation-scientifique-en-probleme` (a board and a ruler of powers of ten) — no shared
(unknown, gesture); the old `root` kind's typed bar is gone. Against the prototype: nothing of its part C (no bike, no
parcel, no balloon, no evening, no tickets, no ladle, no GPS road). A frame matched to an area IS a square root; a
hypotenuse square filled with the legs' tiles IS Pythagoras; a blade placed at a precision IS rounding — none could
move to another lesson by changing numbers and nouns.

### Five beats per place (A7)

**A — the side of a square.** VIVRE: Inès asks for a frame for two fabrics (16 m² — a whole side —, then 28 m²: two whole sides, then two tenths);
he stretches the frame; a met goal is a « merci ». DIRE: what the side is — « le nombre dont le carré est 28 » / « la
moitié de 28 » (family `half`) / « 28 ÷ 4, un côté sur quatre » (family `perimeter`); then the words « racine carrée »
and the notation √28 are given. PRÉVOIR: estimate « plus ou moins de 5 m ? » for 23 m², then the bracket typed
(« entre 4 et 5 »), then to the tenth with the calculator — the frame takes HIS side and the fabric overflows or does
not cover. VARIER: (1) reverse: a frame of side 7 — which fabric area? (49, the square); (2) trap: a RECTANGULAR panel
of 28 m² (7 × 4) — its side is not √28 (family `square`: a square root needs a square); (3) Hugo's note « côté = 14 m »
(half) — he names it, corrects it. ÉCRIRE: the copy (exact value √a, then to the tenth). Window « La racine carrée
d’une aire » (idea, √a × √a = a, method bracket then approach, trap « √28 n’est pas 14 », Au brevet, live lab).

**B — the cable.** VIVRE: the mast and two anchors; he lays the mats on the legs and pours them into the cable's
square; goals: a 3–4–5 cable (whole), a cable of √45. DIRE: what the cable's square holds — « les carreaux des deux
autres carrés ensemble » / « 3 + 6 = 9 carreaux » (family `add`: the lengths added) / « (3 + 6)² » (family `sumsq`).
PRÉVOIR: estimate « le câble fait plus ou moins de 7 m ? », then x² typed, then x to the tenth — a cable of HIS length
is unrolled from the top: too short, or a loop on the ground. VARIER: (1) reverse: a cable of 10 m from the top of an
8 m mast — how far is the anchor? he takes 64 mats OUT of the cable's 100 (family `sub`: adding instead of taking
away); (2) trap: a leaning pole (no right angle — the squares do not fill: Pythagoras does not apply); (3) Léo's copy
writes √(3²+6²) = 3 + 6. ÉCRIRE. Window « Pythagore, puis la racine ».

**C — the cut.** VIVRE: order slips come in from the club (« au centimètre », « valeur exacte pour la notice », « au
mètre près »); he sets the dial and cuts; goals: one of each form. DIRE: when the exact value is asked — « quand on
veut la longueur sans erreur, √45 » / « toujours la valeur de la calculatrice » (family `exact`). PRÉVOIR: estimate
the cut before the zoom (« plutôt 6,7 ou 6,8 ? »), then the number typed, then the blade cuts at HIS number — the
piece is compared with the slip's need. VARIER: (1) reverse: a piece cut at 6,7 m to the tenth: which lengths could
it have been ordered for? (a bracket 6,65–6,75); (2) trap: the calculator shows 6,708… — cutting at 6,7 by dropping
the digits vs rounding when the next digit is 5 or more (family `cut`: truncating); (3) Inès's slip asks the hundredth
and her cut is at the tenth. ÉCRIRE. Window « Valeur exacte ou valeur approchée ».

### Walks between places (A14) — on foot

Zéro walks / jogs to the right through the corridor and the courtyard; → faster, ← slower, never under the walk's
pace. Obstacles of a school on open day (a box of cables to jump, a rolling stool, a mop's bucket), sparks to pick up.
At most two bare calculations per walk, on the club's whiteboard: before A « 4² = ? » and « 5² = ? », before B
« 3² + 6² = ? », before C « √49 = ? », before the last round « 6,7² = ? » (44,89). A wrong result is told by HIS number
(« 5² ne fait pas 10 : 5 × 2 = 10, mais 5² = 5 × 5 »), never the right one.

### The tests (A14) — runner and carriers of THIS story

The check-up and the last round run on `kit2d/testRun`: Zéro jogs down the corridor; the club's three line-following
robots roll beside him, each with its answer on its screen; he moves beside one and jumps onto its big button. A wrong
robot beeps, turns off its screen and rolls back; he chooses another. Obstacles: cable boxes, a stool, a bucket. No
clock, no speed control.

- **Check-up** (eight, easy first, never evidence; report links to the 4e lessons `carres-parfaits-et-racine-carree`
  and `pythagore-calculer-une-longueur`, « bientôt » while not built): 6²; 9²; √36; √100; between which squares is 20;
  which side is the hypotenuse; Pythagoras's equality for a named triangle; round 3,46 to the tenth. (Reuse
  `yard.js › QUIZ` where it fits.)
- **Last round**: (1) five questions on the road (a bracket, an exact value, x² by Pythagoras, a leg by subtraction, a
  rounding); (2) THE SORT — four situations to « valeur exacte » / « valeur approchée » (a cable to cut, a proof, a
  notice, a fabric to buy), then why; (3) the opening problem as a brevet copy, his two answers side by side.

### Mistake families and repairs (A8)

`half` (√a as a ÷ 2), `perimeter` (a ÷ 4), `square` (the root of a non-square area), `add` (the lengths of the legs
added), `sumsq` ((a + b)²), `sub` (adding the squares when a leg is asked), `exact` (a decimal when the exact value is
asked), `cut` (truncating instead of rounding). Repair gestures for `half` (the frame of side a ÷ 2 drawn: its area is
far too big — 10 × 10 = 100) and `add` (the mats of 3 + 6 = 9 tiles do not fill the cable's square); the other
families keep their reason only (`Planned`).

### The header and after (A16)

Brand mark and title « Utiliser la racine carrée pour calculer une longueur », « 🗺️ Le plan » (check-up, A, B, C, last
round), sparks collected, « 📘 Fiche » (three windows), « 🧪 Labo » → the lesson's atelier (`rootAtelier`), ⛶ 🔊 🎵 🗣
✕. Then the revision page (exists) and the end screen.

### Voice (A13)

One line per fixed sentence in `world/voice.js`, generated with Cloud TTS Puck (`scripts/voice/generate-voice.mjs`,
free under 1 M characters a month); the characters sent are reported. Music: the kit's default until the owner says
otherwise.

## The checklist (GAME_WORLD.md §0) — answered 2026-12-08, after the build

Answered with the screenshots looked at (1366×768, the dev server), each place played section by section through the
walk's own steps; the whole walk was NOT run in one go, and the owner has not played it.

- A1 a journey left to right, Zéro on foot: yes (rides in the corridor, places full screen).
- A2 pale decor, shapes in brand blue: yes (`art.test.js`-style check in `scienceStand.test.js`, lightness ≥ 60 %).
- A3 the opening question by instinct, proved at the end, both shown on the end card: yes (`hook-yes` → « Non, elle est
  trop courte » beside it).
- A4 every place its own gesture on its own objects: yes (frame corner, mats poured, dial + blade).
- A5 five beats per place (vivre, dire, prévoir, varier, écrire): yes.
- A6 a wrong answer never shows the right one: checked at every wrong answer of the walk (rides, check-up robot, the
  three places, the copies).
- A7 the window after the place, words of that place only: yes (three windows, `story.test.js`).
- A8 mistake families; repairs for `half` and `add`: yes (both opened by their second mistake in the probes).
- A9 a scene beside a graph shares its axis: the frame's top batten lies on the side axis.
- A10 rides: at most two bare typed calculations, a known slip named: yes.
- A11 tests: no clock, the club's robots carry the answers: yes.
- A12 last round in 3 parts (run, sort, the brevet copy): yes.
- A13 voice: 163 lines written, clips NOT generated (the caller runs it).
- A14 the map, teacher / student: in the walk; looked at once (teacher).
- A15 the Fiche at any moment with a live lab: yes (three labs looked at).
- A16 typed numbers, never press by press: yes (every number is a field; the frame's ← → only fine-tune a drag).
- A17 choices shuffled at display: yes (kit2d `reasonsBox`, copy picks, robots).
- A18 KaTeX for every symbol, nothing under 12 px, nothing scrolls: the walk's per-screen checks passed on every shot
  taken (after fixes).

Unsure: the hauban's tilted cable square is large and empty before the pour; the toast can sit over the découpe's
calculator a moment; the console's dark card comes from kit2d (Ligne Express's look), not from this world.

> 2026-12-08: the panel's area is 28 m² (was 20 m², whose bracket 16 < 20 < 25 repeated a pair of numbers of
> `multiples-et-diviseurs-communs`; the coordinator's decision): 25 < 28 < 36, 5,2² = 27,04 < 28 < 28,09 = 5,3².

> 2026-12-08, later the same day — four decisions of the owner change this page; where a line above says otherwise,
> this note wins.
> 1. **The ride is pure play** (« remove the questions from the fun game between the stages from the kit and all
>    lessons »): the walks' calculations at the whiteboard (« 4² = ? »…, the story's `rideCalcs`) are DELETED; kit2d's
>    `storyErrors` refuses them. Line A10 above no longer holds.
> 2. **The ride, the stage start and the tests are the prototype's, exactly** (« it must be exactly like the prototype
>    only the questions differ »): Zéro rides Ligne Express's cargo bike through its evening city between the places;
>    the arrival sign and the iris open each stage; the check-up and the last round are its PARCEL RUN (answers on
>    parcels hanging from balloons). The club's robot carriers and their obstacles (« The tests », A11 above) are
>    deleted; in the places Zéro stays on foot.
> 3. **Every graph is orthonormal, and near-square** (« the student at 3em are new to graphes … they see orthogonal (same
>    unit in both axes) often or even always »; then, of a 0–3 by 0–9 strip, « but it is so ugly »). A first redesign
>    (a 3 m² poster in a 0–4 graph) was replaced the same day by **a council's verdict** (the owner wanted brackets
>    « like 25 and 36 »), built as follows: an orthonormal LATTICE 0–6,5 m on both axes at 80 px/m on the left of the
>    place, Zéro, Inès and the console on the right; Inès's fabric a hatched square from the origin, **28 m²** (its side
>    5,29 never written). Beat 1, PREDICT before any drag: two whole numbers « entre … et … m »; 14 is caught as the half
>    (family `half`), 7 as the quarter (`perimeter`); a wrong pair deals a new fabric from {28, 30, 32, 34, 41}, the
>    right pair is never said; the drag then returns to 28. Beat 2, DRAG: the corner on the diagonal by whole metres,
>    « 5 × 5 = 25 m² » and « 6 × 6 = 36 m² » big; the verdict is the overlap only (trop petit / trop grand), no live
>    decimal area, no ghost squares; then 5 < √28 < 6 typed. Beat 3, LOUPE: the band 5–6 grown by the same factor both
>    ways (≥ 500 px/m), by tenths: 5,2 < √28 < 5,3 typed, then the calculator's 5,291…. Typed answers are checked by
>    squaring HIS numbers; a frame within 1 px of the edge reads « presque ». Beat 4, REVERSE: Hugo's 5,5 m frame →
>    30,25 m² (11 = the double, family `half`; 22 = the perimeter); the trap: a rectangular 5,6 m × 5 m = 28 m² panel.
>    The curve « aire = c² » left the place for the Fiche's lab (orthonormal 0–4). « No pair » check re-run for 28, 30,
>    32, 34, 41.
> 5. **No exact value as a number to produce** (owner, playing: « the lesson also asks for the exact result of square
>    28? which is impossible »; then « even 45 is not good, simplify the stage »): Hugo's note and its exact-value fix
>    are deleted from the panneau; wherever an exact value is typed it is a WRITING — Léo's fix at the hauban is
>    « SA = √☐ m », the √ drawn in KaTeX, the box its radicand. « La découpe » has ONE unknown, rounding: one cable
>    (6,7082… m, the hauban's), three orders (au mètre, au dixième, au centième), the ruler at each order's precision,
>    the blade; no dial, no « exacte », no engraved label; the verdict is « trop court » / « trop long », a truncation
>    « trop court pour l'ancrage » (family `cut`, kept). The family `exact` is deleted; the rush's sort is four
>    roundings; the window « precision » is « Arrondir à la précision demandée » (« la calculatrice n'affiche que le
>    début de la valeur ; on arrondit à la précision demandée »). « Exacte » stays only where the brevet copy asks it,
>    with √45 shown.
> 6. **The Fiche's square lab is the place's picture** (owner, on a screenshot of the lab at 9 m²: « the graph must be
>    updated too »). The council's verdict had moved the curve « aire = c² » into this lab (0–4 by 0–4, unable to show 9,
>    its label clipped); the owner's screenshot removed it: the curve is gone from the lesson. The lab is ONE orthonormal
>    lattice 0 … ⌈√a⌉ + 1 on both axes, recomputed for each area typed (0,5 to 100), the square of side √a hatched from
>    the origin with « a m² » in it, n × n and (n + 1) × (n + 1) outlined with « n × n = n² » in the legend, and for a
>    whole square « √9 = 3 exactement ». kit2d `graph` now returns `bounds`; a unit test keeps the lab's frame inside its
>    panel for every area.
> 7. **The « Au brevet » parts follow** (owner: « in the : au brevet »): every statement that asks an exact value says
>    « Écris la valeur exacte …, avec le symbole √ » (the hook's problem, the three windows, the panneau's and the
>    hauban's copies); the découpe's copy rounds the place's own cable, 6,7082… m, au mètre, au dixième, au centième.
>    In the copies the exact value is itself a hole typed under a √ (kit2d `[[√45]]`): a printed « $\sqrt{65}$ » beside
>    the hole of $16 + 49$ gave its answer away. The lab's lattice numbers one line in two past 8 m (« 10 » and « 11 »
>    touched at 100 m²); the last round's copy keeps Zéro's card under it, never over its title.
> 8. **The hauban is built, not poured** (owner, on a screenshot of the mats and the empty tilted square: « be more
>    creative in this part: after making the 2 squares 9 and 36, the student brings the square 45 and turns it so it is
>    well placed, and inside, lines divide the square into small squares; then the other 2 squares 9 and 36 get divided
>    into draggable elements, the student builds the square 45 using them »). 45 unit squares cannot tile a square of
>    side √45, so the « lines that divide the square » are an EXACT dissection instead: four right triangles of legs 3
>    and 6 (9 m² each) and a centre square of 3 (9 m²). The 36 mat cracks into those four triangles (two 3 × 6
>    rectangles halved on their diagonals, all turned the same way: a rotation, never a flip), the 9 mat is the centre;
>    nothing is left over, 36 + 9 = 45. Beats: the two mats unrolled; the cable's square brought onto [SA]; the pieces
>    laid (a piece turns into a slot of its shape, a wrong slot springs back and flashes red, the right one is never
>    lit); « 36 + 9 = 45 m² : le carré du câble est plein »; SA² = 45 typed, then SA = √☐. The 3–4–5 trial cable is
>    gone (its mats do not cut into its square). The reverse (10 m on 8 m) keeps « on retire » — 100 − 64 = 36 — and the
>    leaning pole keeps its square left unfilled. Then, watching it live: « enhance the user experience: the student must
>    not struggle to place the green square, it must be easy to position »: the square is HINGED at A, he grabs it
>    anywhere and swings it (clamped between upright and the cable), a 20° magnet glides it onto [SA] with a click, a
>    plain click does the whole swing, the locked side lights up, a ghost arc and « Fais pivoter le carré autour de A
>    jusqu'au câble » after 6 s idle; the pieces get the same magnets (kit2d `snap.js`: `snapRotate`, `dropSnap`,
>    `glide` — « no fine motor skill is ever the obstacle », GAME_WORLD.md §0bis). Then, playing it: « i can not move
>    the pieces? also the green box must remain in its position, no need for the horizontal positioning any more ».
>    The pieces did not move under a real mouse: the hit test read four corners and a triangle has three, so every
>    grab threw — while the walk laid them through a handle, green. Fixed, the handle removed, and the walk now drags
>    every piece and both mats with the real mouse (a rule for every world: GAME_WORLD.md §0bis). The square lies on
>    [SA] from the start, its lines drawn, « ? m² » asked until it is full: the swing beat, its goal line, its words
>    and its hint are gone (`snapRotate` stays in kit2d, tested, unused here). Then: « for the green box do not divide
>    until building the 2 squares » — the square shows only its outline and « ? m² » (no running total) until the two
>    mats are built; and « the squares being moved not completely, just a copy of them, so the student sees both of
>    them at the same time » — the mats stay whole on the legs, the cut lines draw in on them, he drags a COPY of each
>    piece (its original lighter, outlined, a wrong drop springs back onto it), then the square's own lines draw in; at
>    the end the three squares are on screen, « 36 + 9 = 45 m² ». Then, on the reverse (it poured tiles out of the
>    cable's square): « use the same technique of dividing the square to build the small one ». It is PERIGAL's
>    dissection, the one that needs translations only: the 64 mat is cut by two perpendicular lines through its
>    centre, one along the cable, into four pieces of 16; their copies slide without turning into the four corners of
>    the cable's 100 (each slot fits only its piece; a wrong one springs back); the square hole left at the centre —
>    « 100 − 64 = ? » — he drags onto [PA], where it fits the dashed square exactly and its 6 × 6 grid draws in; then
>    PA = 6 is typed. The 64, the filled 100 and the 36 stay on screen together. Exactness is tested
>    (`perigalOf`: areas 4 × 16, each piece moved by one vector, the pieces and the hole tile the 100 with no overlap).
> 4. **The highlight works in every line**: the walk checks a line's words light up on the opening question and in the
>    hauban's window, that every line said had its text on screen (`voice().unread`), and that no line said carries
>    timings of another wording. Since a clip said « 45 » where the screen read 30,25, a STALE clip is never played
>    (kit2d/voice.js `clipStale`: timings.json now carries the text each clip speaks) and the walk fails while
>    `voice().stale` is not empty: the changed lines wait for their clips.

> 2026-12-08, the end of the pilot — the checklist after the last changes (the notes above win over the first list):
> - The WHOLE walk ran in one go: `apps/web/e2e/science-stand.mjs` 642 ok, 0 FAIL, 516 s at 1366×768, every gesture
>   with the real mouse; a voice cut by a step (not by his gesture) fails it, a stale clip (`report().stale`) fails it.
> - A10: the rides ask nothing (pure play, Ligne Express's ride). A11: the check-up and the last round are Ligne
>   Express's parcel run, no clock. A13: the voice is generated (Chirp 3 HD Puck, ≈ 19 400 characters over four runs,
>   free tier); 18 lines the ear could not confirm, mostly « hauban » heard as « haut banc » — their clips exist.
> - A14: a teacher opens every stop of the map without playing them (`lessonEntry.js › teacherInWorld`).
> - The « unsure » points above are fixed: the hauban's square sits on [SA] from the start and its lines appear only
>   after both mats; the toast no longer covers the découpe; the console is a light card in kit2d and Ligne Express.
> - Published locally (`available | published`), the local base backed up first. Not played by the owner.

> 2026-12-08, after the owner's play — « La découpe » is DELETED. He did not see its goal, then: « i do not think that
> this (rounding a square root to the precision you're asked for) need a full stage? → do not think that the number of
> stages must fit the number of stages in the prototype → it could be more or less ». Its story also contradicted the
> maths (a cable cut to the NEAREST value may be too short). Rounding is now a beat at the end of « Le hauban »: the
> calculator shows √45 = 6,7082…, he types SA to the tenth (6,7) then to the hundredth (6,71; 6,70 is named as
> truncation, the right number never shown); the hauban proves modules 2 and 3; its copy (« au dixième près ») and the
> window « Arrondir » follow the window of Pythagoras. The lesson has two stages.
