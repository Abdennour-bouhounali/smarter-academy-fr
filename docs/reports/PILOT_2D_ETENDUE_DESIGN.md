# Pilot of the 2D standard — `etendue-d-une-serie` on its own world « La fête du collège » (`school-fair`)

Design page of the first lesson rebuilt to `GAME_WORLD.md` §0 (owner, 2026-12-08: « give the code for Claude agents, try
a lesson, then I will see the result and give you my notes to improve the generating lesson engine for the future »).
Status: DESIGN — written by the main session before any code; built by agents on `gameworld/kit2d/` and the scaffold
`npm run world2d:new`. Not played by the owner.

## What the lesson must teach (`npm run lesson:brief -- etendue-d-une-serie`)

- P1 — the RANGE of a series given raw, in a table or a diagram.
- P2 — the MEAN and the MEDIAN, computed and interpreted (consolidated from 5e / 4e: recomputed and interpreted, not
  rebuilt — so the mean and the median are met as tools he already half owns, and what is NEW is what each one SAYS).
- P3 — comparing two series with an indicator of position AND the range.
- The bank (50 sheets, compiled, unchanged) asks mostly ranges and means, then medians, then comparisons at level 5.

## What is kept from the built lesson (alive) and what is redesigned

Kept: the story « La fête du collège » (the school fair, the chapter's one story), the basket stand, a team's scores
as COLUMNS of balls (the columns are already a bar chart), the data of `world/yard.js` (its numbers are computed again
by `world/places.test.js`), the compiled bank, knowledge sheets and revision page; the old road stays at
`?monde=reglable` (`tunable-world`).
Redesigned: every place. Today the three places are ONE scene kind (`scores`) where he types a number under the same
columns three times — the failure A4 names. Each place now has its own object and its own gesture.

## The story and the opening question (A1, A3)

Zéro spends the afternoon of the school fair helping the basketball club: it must choose which team plays the final.
He goes ON FOOT across the schoolyard from stand to stand (no vehicle: a fair in a yard), left to right.

**L’accroche** (`hook`): « La finale du tir au panier : l’entraîneuse doit choisir une équipe. Les Rouges ont marqué
4 ; 9 ; 6 ; 10 ; 6, les Bleus 7 ; 6 ; 8 ; 7 ; 7. Laquelle est la plus sûre pour la finale ? » — « Les Rouges »,
« Les Bleus », « Je ne sais pas encore ». Same mean (7); ranges 6 and 2: the Bleus are the more regular. Proved at the
end (last round, part 3) with the lesson's own tools.

## The road

`check` (the prerequisite run) → ride → **A « Le tir au panier »** → ride → **B « Les seaux de balles »** → ride →
**C « La photo d’équipe »** → ride → **D « Le tableau de l’entraîneuse »** → ride → `rush` (the last round in three
parts) → end.

### The design table (A4 — one unknown, one gesture, the place's own object)

| Place | Unknown | Object of THIS place | Gesture | How Zéro arrives | Beside it (A9) |
|---|---|---|---|---|---|
| A Le tir au panier | the RANGE | the stand's measuring tape, and the team's columns of balls | he pulls the tape from the top of the shortest column up to the top of the tallest; it unrolls ball by ball on the columns' own scale | on foot, stops at the stand's counter | the columns ARE the chart: players along x, balls along y; the tape lies along the y-axis's scale |
| B Les seaux de balles | the MEAN (a fair share) | each player's bucket of balls, at the end of the round | he drags balls one by one from fuller buckets into emptier ones; the total counter never changes; level buckets = the mean | on foot, carries the crate | buckets side by side on a shelf whose ruler is the y-axis; the mean is a horizontal line across them; the first heights stay as a grey ghost |
| C La photo d’équipe | the MEDIAN | the players themselves, each holding a sign with his score, on the photo bench | he drags the players into order along the bench; then taps them from both ends, two by two, they step down — the middle one (or two) stays | on foot, the photographer waves him over | each player stands under his own column of a small chart, the link vertical |
| D Le tableau de l’entraîneuse | COMPARING two series | the coach's magnetic board with the two teams' charts, one printed on a transparent sheet | he drags team B's transparent sheet over team A's chart: means coincide, spreads do not; then hands the final's banner to the team he chooses | on foot into the gym's doorway | the two charts on the SAME axes when overlaid |

**The no-copy test.** Inside the lesson: four unknowns, four gestures (pull a tape, move balls, order people, overlay a
sheet). Against the chapter (`histogramme`: a lawn cut in bands; `probabilite-une-epreuve`: wheels and a duck pond;
`probabilite-deux-epreuves`: two wheels and a table; `frequence-et-probabilite`: a launcher and a spreadsheet): no
shared (unknown, gesture). Against the prototype: nothing of its part C (no bike, no parcel, no balloon, no evening,
no ticket on a line, no ladle, no road-axis GPS). Each stage cannot move to another lesson by changing numbers and
nouns: a tape between the extreme columns IS the range; equal buckets ARE the mean; the middle of the bench IS the
median; the overlay IS the comparison.

### Five beats per place (A7)

**A — the range.** VIVRE: the club's host asks; he clicks a player, who throws his twelve balls (the score is the data)
— the column grows; goals said by people: « Mesure l’écart entre notre meilleur et notre moins bon », a team with a 0,
a team of six. DIRE: what the tape measured — « la plus grande valeur moins la plus petite » / « la plus grande
valeur » (family `max`) / « l’écart entre le premier et le dernier joueur » (family `order`); then the word
« étendue » is given. PRÉVOIR: a substitute is about to throw — estimate « l’étendue va changer / ne va pas changer »,
then his new range typed, then the substitute throws and the tape measures again. VARIER: (1) reverse: the shortest
column is 3 and the host's board says « étendue 8 » — he types the tallest; a ghost column rises at HIS height;
(2) trap: a MIDDLE player throws again and scores more — « l’étendue change ? » (it does not: not an extreme); (3) a
teammate's mistake: Inès wrote « étendue = 11 » (the max) — he names it, then types the right one. ÉCRIRE: the copy.
Window « L’étendue » (idea, formula « étendue = plus grande valeur − plus petite valeur », method from raw data / a
table / a chart, trap « ce n’est pas la plus grande valeur », Au brevet, live lab: a series he edits and its range).

**B — the mean.** VIVRE: at the end of the round the referee wants every bucket equal for the next round; he moves
balls; goals: two teams levelled, one where balls are left over (the mean is not whole — « on ne peut pas couper une
balle »: the mean is 7,5, a half ball drawn on each, exact on the chart). DIRE: why equal buckets give the mean —
« le total partagé en parts égales » / « la valeur du milieu » (family `meanmedian`) / « la plus fréquente ». PRÉVOIR:
estimate « chacun aura plus / moins de 8 balles », then the mean typed (sum ÷ count shown as he types the sum and the
count), then the buckets level at HIS height — balls left over or holes, never the right height. VARIER: (1) reverse:
the mean must be 7 for five players; four scored 6, 9, 5, 8 — how many must the fifth score? he fills the fifth bucket
(typed); (2) trap: a player scored 0 — his empty bucket counts (family `zero`: dividing by 4 instead of 5); (3) Hugo's
copy divides by the wrong count (family `count`). ÉCRIRE: the copy. Window « La moyenne ».

**C — the median.** VIVRE: the photographer: « du plus petit score au plus grand ! »; he orders the players on the
bench (drag); goals: an odd team, an even team, a team with two equal scores. DIRE: what the one left in the middle
holds — « autant de scores au-dessous qu’au-dessus » / « la moyenne » (family `meanmedian`) / « le joueur du milieu de
la liste écrite » (family `unsorted`). PRÉVOIR: for a team with one champion (2 ; 3 ; 3 ; 4 ; 12) estimate « la médiane
est plus petite / plus grande que la moyenne », then types the median, then the bench plays it. VARIER: (1) an extra
player arrives with 12: he places him and types the new median (even: the two middle ones, halfway — family `even`);
(2) trap: a team NOT ordered whose written middle looks like a median (family `unsorted`); (3) Léo's copy takes the
middle of the unordered list. ÉCRIRE. Window « La médiane ».

**D — comparing.** VIVRE: the coach pins two teams' charts; he slides the transparent sheet over; goals: a pair with the
same mean and different ranges, a pair with the same range and different means. DIRE: what the overlay showed —
« même moyenne, mais l’étendue dit qui est régulier » / « la meilleure équipe a le plus grand score » (family `max`).
PRÉVOIR: estimate which team is more regular by eye, then both ranges typed, then the board draws both brackets.
VARIER: (1) reverse: build team C — four scores he sets so its mean is 7 and its range 2; (2) trap: same range,
different means — the range does not decide here, the mean does; (3) the assistant compared only the best scores.
ÉCRIRE the copy (another pair than the hook's). Window « Comparer deux séries ».

### Rides (A14) — on foot across the yard

Zéro walks / runs to the right through the fair; the student speeds up (→) or slows down (←), never under the walk's
pace. Obstacles of a fair (a skipping rope to jump, a rolling ball, cones of the sack race), stars to pick up. At most
two bare calculations per ride, at the stand's chalkboard: before A « 11 − 4 », before B « 5 + 9 + 4 + 11 + 6 » and
« 35 ÷ 5 », before C « (8 + 10) ÷ 2 », before D « 12 − 3 », before the last round « 6 + 8 + 7 + 7 ». A wrong result is
told by HIS number (« 11 − 4 ne fait pas 8 : 8 + 4 = 12 »), never the right one.

### The tests (A14) — the runner and the answer carriers are THIS story's

The check-up and the last round run on `kit2d/testRun`: Zéro jogs on the yard; three teammates jog beside him, each
bouncing a basketball printed with an answer; he moves under one and jumps to catch it. A wrong ball bounces away and
rolls behind; he catches another. Obstacles: skipping ropes, a rolling ball, cones. No clock, no speed control.

- **Check-up** (eight, easy first; never evidence; its report links to the 5e / 4e lessons of `lesson:brief`, « bientôt »
  while not built): the greatest value of a list; a sum of four values; the smallest value; the mean of two numbers; a
  frequency (3 out of 12 → 25 %); read a bar of a chart given in words; the median of five ORDERED values; the mean of
  four values. (The items of `yard.js › QUIZ` are reused where they fit.)
- **Last round**: (1) five questions on the road (a range from a list, a mean, an odd median, an even median, a range
  from a table of counts); (2) THE SORT — four situations dragged to « l’étendue », « la moyenne », « la médiane » (who
  is the most regular; what each gets if shared equally; a typical score not moved by one champion; …), then why;
  (3) the opening problem as a brevet copy, his two answers side by side on the end card.

### Mistake families and repairs (A8)

`max` (the range is the greatest value), `order` (the first and last written instead of the extremes), `count` (the
wrong number of values), `zero` (a value 0 left out), `unsorted` (the middle of an unordered list), `even` (one middle
value of an even series), `meanmedian` (the two words swapped). Repair gestures for `max` (the tape pulled from the
floor vs from the shortest column, side by side) and `unsorted` (the bench reordered under his eyes, the middle moves);
the other families keep their reason only (`Planned`).

### The header and after (A16)

Brand mark and title « Comparer des séries : moyenne, médiane, étendue », « 🗺️ Le plan » (check-up, A, B, C, D, last
round), stars collected, « 📘 Fiche » (four windows), « 🧪 Labo » → the lesson's OWN atelier « L’atelier des séries »
(below), ⛶ 🔊 🎵 🗣 ✕. Then the revision page (exists, compiled) and the end screen.

### The lab — « L’atelier des séries » (checklist line 19)

A new atelier of `lessonlab/workbench/` tagged `etendue-d-une-serie`, at the level of « L’atelier des machines »: a
wall of real series (temperatures of a week, marks of a test, travel times to school, heights of tomato plants, scores
of two teams…), a free mode, linked views of ONE series — the raw values he edits (typed, dragged), the ordered line,
a bar chart, the indicators (range bracket, mean line, median mark) live —, « Comparer » two series on the same axes,
« Mystère » (find a series from its indicators). Sounds through `benchSounds`; formula line on top, centred.

### Voice (A13)

One line per fixed sentence in `world/voice.js` (`say` as read aloud, `screen` as shown), generated with Cloud TTS
Puck (`scripts/voice/generate-voice.mjs`, free under 1 M characters a month): the characters sent are reported.
Music: the owner's track only if he says so; until then the kit's default (`Planned`: his word).

## The checklist (GAME_WORLD.md §0) — to be answered when built

Every line is answered here after the build, with the screenshots looked at.
