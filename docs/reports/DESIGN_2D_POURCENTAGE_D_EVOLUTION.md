# 2D design — `pourcentage-d-evolution` on its own world « Les affiches du vernissage » (`affiches-du-vernissage`)

Design page of the 3e lesson « Augmenter ou baisser d’un pourcentage » rebuilt to `GAME_WORLD.md` §0, at the level of
the prototype « Ligne Express » and in the format of `PILOT_2D_RACINE_DESIGN.md`. Status: DESIGN ONLY, written
2026-12-08 before any code; nothing built, nothing committed, not seen by the owner. To be built on `gameworld/kit2d/`
and the scaffold `npm run world2d:new -- --lesson pourcentage-d-evolution --world affiches-du-vernissage --name "Les
affiches du vernissage" --keep reglable`. Choices I am not sure of are marked « à trancher ».

> **Revised 2026-12-08 for four owner decisions of the same day** (they hold for every 2D lesson):
> 1. **The rides between places are Ligne Express's own ride game, identical** — the designed road, the jump, the
>    turbo, the obstacles, the ⚡, the arrival card — from `kit2d/ride.js` (`createRoad`, `createFx`, `rideScene`) and
>    `kit2d/tracks.js`. This world draws only Zéro's way of travelling (on foot), the road's tiles and its obstacles.
> 2. **The stage-start animation is Ligne Express's** (the arrival sign, the brake in front of the landmark, the iris),
>    at every new stage.
> 3. **The check-up and the last round's test run are Ligne Express's parcel run** (`kit2d/testRun.js`): answer parcels
>    he jumps to catch, in every lesson. The paper planes of the first version are dropped.
> 4. **Every graph is ORTHONORMAL**: one unit drawn the same length on both axes, a square grid; where two ranges differ,
>    the situation's numbers or units change. Checked below (« Graphs and rulers: the orthonormal check »).



## What the lesson must teach (`npm run lesson:brief -- pourcentage-d-evolution`)

- Programme item `3e.m2.r07`: the link between a percentage of evolution and a multiplier (« coefficient
  multiplicateur »).
- P1 — an increase of t % is a multiplication by 1 + t/100.
- P2 — a decrease of t % is a multiplication by 1 − t/100 (⇐ P1).
- P3 — the percentage of evolution read from a multiplier (⇐ P1, P2).
- It stands on 5e « Proportions et pourcentages » (core) and 4e « Quatrième proportionnelle » (support), both « bientôt »
  (not built), and on `fonction-lineaire` (built). The bank (50 sheets, 110 questions, all `rational`): multipliers
  (L1–L2), P3 from a multiplier or from two values (L3), successive evolutions and a multiplier after the fact (L4),
  problems and a linear function read as an evolution (L5).
- The owner's four traps, each lived in a place: a rise of t % is × (1 + t/100) (A); two evolutions MULTIPLY, they do
  not add (C); a rise then the same fall does not come back (C, and the hook); finding the starting value (D).
  Successive evolutions and the starting value carry no learning point of their own: they are P1/P2 used twice or
  backwards, and P3 read on the result. Their evidence is tagged to `taux` (C) and to `hausse` / `baisse` (D) —
  « à trancher »: whether D deserves an appended `beyondProgramme` point instead (the official text says « lien entre
  pourcentage d’évolution et coefficient multiplicateur », which covers going back by division; I read it as covered).

## What is kept (alive) and what is redesigned

Kept: the lesson's own story — the collège's photo club prepares the posters of its exhibition — and its strongest
idea: an enlargement of a poster is a multiplication you can SEE (the whole poster plus a strip). Kept as data: every
number of `world/yard.js` (`coef`, `after`, `countedOf`, `WRITTEN`, `BREVET`, `QUIZ`, `SKILLS`), the pools of
`world/places.js` (`HAUSSE.coef`, `BAISSE.result`, `ETIQUETTES`), the generators of `world/waves.js`, the compiled bank,
the knowledge sheets, the revision page. The road of `tunable-world` stays playable at `?monde=reglable`.

Redesigned — every place (« free means change everything »). Today the three places are ONE scene kind (`percent`): a
printing machine and its rulers in cm, answered by typing a multiplier, pulling an outline in cm, or picking
« augmente / diminue » — three readings of the same machine, the failure A4 names; and the road has no money, no
successive evolutions and no starting value lived anywhere (they appear only in the brevet challenge). The new world
leaves the single workshop: the club's day goes from the collège's copy room into town (a stationer, the print shop,
the framer) and back for the evening's opening, and each place has its own object, its own unknown, its own gesture.

## The story and the opening question (A1, A3)

The day of the opening (« le vernissage ») of the photo club's exhibition « Notre quartier », in the collège's hall,
tonight. Nour, the club's president (3e), has the photos; Sacha, its treasurer, holds the club's cash box. Zéro spends
the day getting the posters ready: the copy room of the collège in the morning, then on foot into town — the
stationer's, the print shop, the framer's next door — and back to the collège for the evening. He WALKS everywhere
(indoors and in the town's pedestrian street), carrying the club's poster tube on his back; he goes left to right
(the prototype's direction; `tunable-world` rides right to left — the owner never chose for all lessons, « à
trancher »).

**L’accroche** (`hook`): « Le club vend ses affiches 20 € pour financer le voyage de fin d’année. Le tirage coûte plus
cher cette année : le club augmente ses prix de 20 %. Le soir du vernissage, il fait −20 % sur tout. Ce soir-là, une
affiche coûte… » — « 20 €, comme avant », « moins de 20 € », « plus de 20 € », « Je ne sais pas encore ». It is
20 × 1,2 × 0,8 = 19,20 € — less (× 0,96, a fall of 4 %). Proved at the end (last round, part 3); it needs P1, P2, the
product of two multipliers and P3. (« à trancher »: the same trap told on a photo — « agrandie de 20 % puis réduite de
20 %, retrouve-t-elle ses 50 cm ? » —, more visible but less « his week »; I chose euros.)

## The road

`check` (the prerequisite run) → walk → **A « La salle de repro »** → walk → **B « La papeterie »** → walk → **C « Le
grand traceur »** → walk → **D « L’encadreur »** → walk back to the collège → `rush` (the last round in three parts, on
the way to the opening) → end.

### The design table (A4 — one unknown, one gesture, the place's own object)

| Place | Unknown | Object of THIS place | Gesture (mouse, 1366×768) | How Zéro arrives | Beside it (A9) |
|---|---|---|---|---|---|
| A La salle de repro (collège) | the MULTIPLIER of an increase, 1 + t/100 (P1) | the club's photocopier, Nour's photo on the glass, and the long cutting mat in front of it graduated in PERCENT OF THE PHOTO (the photo always spans 0 → 100 %, ten bands of 10 %, a tick every 1 %; its cm written under it) | he DRAGS the right edge of the copy as it slides out of the output tray, along the mat; the copy grows past the 100 % mark, the part beyond it tinted as « ajouté », the tag of the edge reading « 120 % · 60 cm »; it snaps to 1 % (← → by 1 %, ⇧ by 10 %, or ⌨ the percentage typed). Then the multiplier is TYPED on the copier's keypad (« × 1,2 ») | walks in from the collège's corridor, Nour at the copier | the mat IS the axis: photo above, copy below, same scale, their edges joined by vertical dashed lines; the 100 % mark is a bold line. From the DIRE beat on, « le mur des tirages »: an ORTHONORMAL graph, photo width (cm) across, copy width (cm) up, the SAME cm on both axes (0 → 80 cm, square grid of 10 cm), the diagonal « copie = photo » drawn; a pinned copy lays its photo along the x-axis and stands its copy up along the y-axis, at the graph's scale, so the links to the point are vertical and horizontal |
| B La papeterie (town) | the MULTIPLIER of a decrease, 1 − t/100: what REMAINS (P2) | the stationer's counter, the club's cash box, the price of each article laid on the counter as ten equal stacks of real coins / notes (20 € = ten 2 € coins: one coin = 10 %; a 2 € coin changes into ten 20 c coins: one coin = 1 %) | he DRAGS the coins of the discount (« −30 % pour les clubs du collège ») from the counter back into the club's cash box; a CLICK on a coin « fait la monnaie » (it splits into ten coins of the next size). What stays on the counter is what the club pays: « 7 piles sur 10 » | walks along the pedestrian street, pushes the shop's door, Sacha follows with the cash box | the ten stacks stand on a bar graduated 0 → 100 % of the price; the counter's display shows the euros of the stacks that remain, each digit above its stack |
| C Le grand traceur (the town's print shop) | the SINGLE evolution equal to TWO in a row: the product of the multipliers, and its percentage (P3) | the print shop's large-format printer, its job sheet (« bon de travail ») with two slots, a deck of zoom cards (« +10 % », « +20 % », « +25 % », « +50 % », « +100 % », « −20 % », « −25 % », « −50 % »), the long table graduated in percent of the ORIGINAL photo | he DRAGS cards into the job sheet's slots (in the order he likes; a card dragged out goes back to the deck), then clicks « Lancer » on the printer: the poster passes the two steps on the table, each step leaving a grey ghost and drawing its BAND (the +20 % band of 50 cm is 10 cm; the −20 % band, taken on 60 cm, is 12 cm). The single zoom is then TYPED in the sheet's third box « en une seule fois : × ? » | walks from the stationer's to the print shop, Bastien the printer at the back | the table is the axis of the ORIGINAL's percent: 100 % never moves, so « back to the start or not » is a vertical line met or missed |
| D L’encadreur (next door) | the STARTING value, before an evolution (division by the multiplier) | the framer's bench, frames of fixed widths, the photo to crop, and the framer's ELASTIC tape: marks 0 %, 100 % and the evolution's mark (« 125 % ») printed on an elastic band whose 0 is pinned at the frame's left edge | he DRAGS the evolution's mark (« 125 % ») of the elastic tape to the frame's right edge (60 cm): the tape stretches evenly and its 100 % mark lands on the frame's cm scale — the width the photo must be cropped to (48 cm). Then he drags the crop line onto that width, or TYPES it before stretching (prévoir) | walks out of the print shop with the rolled print, enters the framer's next door | the elastic tape lies along the frame's cm scale, same scale, each mark joined to its cm by a vertical tick |

**The no-copy test.** Inside the lesson: four unknowns, four gestures — stretch a copy along a ruler of percent of the
original; give the coins of a discount back to the cash box; deal zoom cards into a job sheet; stretch an elastic tape
until its percent mark meets a known width. Against the chapter: `fonction-lineaire` (Ligne Express: a plug into a
pack, a GPS ruler's two ends, a relay line, a ladle), `fonction-affine` (a panoramic tower's lifts, a car park, a
mystery cabin), `modeliser-avec-une-fonction` (taxis and a party) — no shared (unknown, gesture); D's elastic tape is
not the GPS ruler (that one fits a line through dots; this one finds the 100 % of a value). Against the old road: the
`percent` kind's typed multiplier on a machine, the outline pulled in cm and the label machines are gone. Against the
pilot: no frame stretched to an area, no robots, no guy-wire. Against part C: no bike, no evening of deliveries, no
station, no GPS, no convoy, no crêperie, no depot, no badges (the ride game, the stage start and the parcel run are
shared by the owner's decisions 1–3 of 2026-12-08, through kit2d — not copied from `ligneExpress/`). A copy whose edge passes a
100 % mark IS « 1 + t/100 »; the coins that stay on the counter ARE « ce qui reste »; a second band measured on the
first copy IS why percentages multiply; a tape whose 100 % lands by itself IS a division by the multiplier — none
could move to another lesson by changing numbers and nouns.

### The objects of each place and what they change (A6)

- A: the copy's edge (drag → its % and cm, the « ajouté » band); the photo on the glass (click → Nour swaps her photo,
  three widths 40 / 50 / 60 cm: the mat's cm labels change, the % ruler does not); the copier's keypad (typed
  multiplier → the copier prints at HIS multiplier); the order slip (click → read again by Zéro); each pinned copy on
  « le mur des tirages » (drag it off the wall → its point and its two strips leave the graph; click → its two widths).
- B: each coin / note (drag → back to the cash box; click → change into ten); the cash box (click → shows what the club
  has saved, « économisé »); the article's price tag (click → read again); the till's keypad (the typed multiplier).
- C: each zoom card (drag into / out of a slot); « Lancer » (the poster passes the steps); each ghost (click → its
  width and its % of the original); the third box (typed single multiplier, then the percentage).
- D: the elastic tape's evolution mark (drag → the tape stretches, the 100 % lands); the crop line (drag on the photo);
  the frame (click → another frame of the wall: 60, 72, 50 cm); the zoom card pinned on the bench (click → the
  framer says which zoom the print shop uses).
- Decor (windows, shelves, the street) answers nothing.

### Five beats per place (A7)

**A — the multiplier of an increase.** VIVRE: Nour asks for copies of three photos — 50 cm « 20 % plus grande », 40 cm
« +5 % », 60 cm « +35 % » —; he pulls each copy to its mark; a met order is a « merci » and the copy is pinned on the
wall with its two widths (60, 42, 81 cm); an unmet one is asked again. The first time: one handle (the copy's edge), a
dotted path from the tray to the 120 % mark, once (A5). DIRE: by which number the copier multiplies the width — « la
photo entière plus 20 % d’elle-même : × 1,2 » / « × 0,2 » (family `part`) / « + 20 cm » (family `points`) / « × 1,02 »
(family `rank`); then the words « coefficient multiplicateur » are given. Before choosing, Nour has three more photos
copied at the same « +20 % » — 30, 40 and 50 cm, which come out at 36, 48 and 60 cm — and he pins each on « le mur des
tirages »: the points (30 ; 36), (40 ; 48), (50 ; 60) lie on one line through the origin, ABOVE the diagonal
« copie = photo » — the line of x ↦ 1,2x in an orthonormal frame (cm on both axes), the chapter's linear function
seen as an evolution. PRÉVOIR: an order « +8 % » on the 50 cm photo
(pool `HAUSSE.coef`: +30 % / +8 % / +45 % / +5 %): estimate « la copie fera plus ou moins de 55 cm ? », then the
multiplier typed on the keypad; the copier prints at HIS multiplier — a right one ends at the order's mark; a wrong one
(1,8) comes out at 180 %, stays on the mat, and Nour says « ta copie a gagné 80 % de la photo ; la commande dit 8 % »;
a new order is dealt. VARIER: (1) reverse: « quelle commande donne une copie de 63 cm à partir de la photo de 50 cm ? »
— he pulls the edge to 63 cm and reads 126 %: +26 %; (2) trap: Nour's friend wants « 20 cm de plus » on two photos
(50 cm and 100 cm): on the % mat the two copies end at 140 % and 120 % — adding a fixed length is not one
multiplication (family `points`); (3) Jade's order slip « +5 % : × 1,5 » (family `rank`) — he names the mistake, then
corrects the slip. ÉCRIRE: `WRITTEN.hausse` (a club of 160 members, +25 %: × [[1,25]], [[200]] members). Window
« Augmenter de t % » (idea: the whole plus its part; formula × (1 + t/100); method; trap « + 5 % n’est pas × 1,5 »; Au
brevet; live lab: the mat and « le mur des tirages », orthonormal).

**B — what remains after a decrease.** VIVRE: Sacha pays three articles with the club's discount « −30 % »: a pack of
paper 20 € (three 2 € coins back to the box → 14 €), then a frame 50 € at « −15 % » (a 5 € note back, a second one
changed into ten 50 c coins, five of them back → 42,50 €), glue 10 € at « −5 % » (a 1 € coin changed, five 10 c coins
back → 9,50 €); the longest is seven gestures. The stationer thanks him; the cash box shows what was saved. DIRE: what
the club pays — « ce qui reste sur le comptoir : 0,7 × 20 » / « la remise : 0,3 × 20 » (family `part`) / « 20 − 30 »
then « 20 − 0,3 » (family `points`) / « 1,3 × 20 » (family `sign`). PRÉVOIR: a price tag with no coins laid (pool
`BAISSE.result` as euros: 80 € −25 %, 60 € −5 %, 50 € −40 %, 60 € −15 %): estimate « plus ou moins de 50 € ? », then
the multiplier typed on the till; the till prints the receipt at HIS multiplier — a wrong × 0,25 prints 20 € and stays:
Sacha: « ton ticket fait payer 20 € : c’est la part de la remise, pas ce qui reste » —; a new price is dealt. VARIER:
(1) reverse: « quelle remise fait payer 17 € le paquet de 20 € ? » — he gives coins back until 17 € remain: −15 %;
(2) trap: the poster « le 2e à −50 % » on two packs of 20 € — twenty coins, five go back: × 0,75, a discount of 25 %
on the two, not 50 % (« à trancher »: keep this trap, or a plainer one); (3) Malik's receipt « −20 % : × 0,2 » (family
`part`). ÉCRIRE: `WRITTEN.baisse` (a session of 60 minutes, −35 %: × [[0,65]], [[39]] minutes). Window « Diminuer de
t % » (idea: what remains; × (1 − t/100); trap « ce qui part pris pour ce qui reste »; live lab: the counter and the orthonormal graph of x ↦ 0,7x in euros, 0 → 60 € on both axes).

**C — two evolutions in a row.** VIVRE: Bastien has three jobs from Nour: « agrandis de 20 %, puis réduis de 20 % pour
les marges » (the poster ends at 96 %: « elle a rétréci ! »), « trouve deux cartes qui ramènent pile à 50 cm » (+25 %
then −20 %, or −50 % then +100 %), « fais-la grandir de plus de 40 % avec deux cartes de +20 % » (144 %). Each launch
draws its two bands on the table; a ghost stays at each step. DIRE: why the poster is 48 cm — « la baisse de 20 % porte
sur 60 cm, pas sur 50 cm » / « +20 − 20 = 0, le traceur s’est trompé » (family `add`) / « une baisse retire toujours
plus qu’une hausse » (family `undo`). Then the third box: the single zoom typed (× 0,96), and the percentage read
« −4 % » — the words « pourcentage d’évolution » are given here. PRÉVOIR: a job not run (+10 % then +10 %; then the
pool `ETIQUETTES` as single multipliers to read: × 1,35, × 0,7, × 1,08, × 0,92, × 1,5): estimate « plus ou moins de
120 % ? », then the single multiplier and its percentage typed; the printer runs HIS single zoom beside the chain and
shows its own result (a prediction: the machine runs, a new job is dealt). VARIER: (1) reverse: the sheet holds
« +25 % » and an empty slot: which card brings the poster back to 50 cm? — the −25 % card lands at 93,75 %, his card
stays (family `undo`), the −20 % card lands on 100 %; (2) trap: the cards swapped (−20 % then +20 %) — « dans l’autre
sens, on revient ? » — 96 % again: the order changes nothing, the product is the same; (3) Théo's sheet « +15 % puis
−10 % = +5 % » (family `add`) — he names it, then corrects: × 1,035, +3,5 %. ÉCRIRE: `BREVET` (the media library:
400 entries, +15 % then −20 %: × [[0,92]], a fall of [[8]] %, not 5 %). Windows « Deux évolutions de suite » and
« Lire le pourcentage dans un coefficient » (k > 1: a rise of (k − 1) × 100 %; k < 1: a fall of (1 − k) × 100 %).

**D — the starting value.** VIVRE: Mme Royer, the framer: « Le traceur agrandit toujours de 25 %. Ce cadre fait
60 cm : à quelle largeur faut-il recadrer la photo ? » — he stretches the tape: its 100 % lands on 48 cm; he drags the
crop line to it; the framed print fills the frame exactly (a click of the frame's corners). Then a frame of 72 cm with
the zoom « +20 % » (60 cm), then a frame of 50 cm with « +25 % » (40 cm). DIRE: the photo's width — « 60 ÷ 1,25 » /
« 60 − 25 % de 60 = 45 » (family `backpct`) / « 60 × 1,25 » (family `backmul`). PRÉVOIR: a new frame (66 cm, +10 %):
estimate « plus ou moins de 62 cm ? », then the width TYPED before any stretch; the print shop prints HIS photo at
+10 % and lays it in the frame: too short (a gap) or too wide (it overflows the frame), and it stays; a new frame is
dealt. VARIER: (1) reverse: a photo of 40 cm fills the 50 cm frame: which zoom? — he pins the 100 % mark at 40 cm and
reads the frame's edge: 125 %, +25 % (P3 from two values); (2) trap: a print REDUCED by 20 % is 48 cm — « on ajoute
20 % ? » — 57,6 cm does not come back to 48 cm after −20 %: 48 ÷ 0,8 = 60 (family `backpct`); (3) Jade's note on the
evening's receipt: « payé 14 € après −30 %, donc prix affiché 14 + 30 % = 18,20 € » (family `backpct`) — he names it,
then lays fourteen euros as seven stacks of 10 % and completes to ten: 20 €. ÉCRIRE: a new copy — « Après une
augmentation de 20 %, le tirage d’une affiche coûte 18 €. Quel était son prix ? » — 18 ÷ [[1,2]] = [[15]] €. Window
« Retrouver la valeur de départ » (idea: undo the multiplication; formula ÷ (1 + t/100); trap « on ne retire pas
t % de l’arrivée »; live lab: the tape).

### Rides between places (A14) — Ligne Express's ride game, on foot (owner decision 1, 2026-12-08)

Every ride is the prototype's ride game, identical, mounted from kit2d: `kit2d/ride.js › createRoad` (three lanes,
↑ ↓ to change lane, → ← the speed, never under the ride's own pace, the speed dial), `rideScene` (the designed roads
of `kit2d/tracks.js`: the jump, the ramps, the boost pads, the ⚡ to pick up that fill the TURBO, a bump that costs
nothing), `createFx` (sparks, dust, shake). Nothing of it is redesigned here. What THIS world draws, and only that:

- **Zéro's way of travelling: on foot.** He runs / jogs with the club's poster tube on his back; the jump is a leap, the
  turbo a sprint (his legs blur, the tube's strap flutters). Through the collège's corridor and courtyard (before A),
  then the town's pedestrian street (before B, C, D) and back to the collège (before the last round).
- **The road's tiles**: the corridor's lino, the courtyard's asphalt, the street's paving stones — pale (A2).
- **The road's things** (`K.thingArt(kind)`), one drawing per kind of the kit's formations: the cones become a puddle
  and a café's chalkboard to jump, the « grignoteurs » to stomp become pigeons that fly off, the cars become a delivery
  hand-trolley pushed across the street and a rolling recycling bin; the ⚡ stay ⚡ (the kit's).
- **The landmarks** he brakes in front of: the copy-room door, the stationer's shop-front, the print shop's sign, the
  framer's window, the collège's hall for the opening.

At most two bare calculations per ride, at the kit's red light, TYPED, from the lesson's own computations (unchanged):

- before A: « 20 % de 50 = ? », « 50 + 10 = ? »;
- before B: « 10 % de 20 = ? », « 20 − 6 = ? »;
- before C: « 50 × 1,2 = ? », « 60 × 0,8 = ? »;
- before D: « 1,2 × 0,8 = ? », « 1,1 × 1,1 = ? »;
- before the last round: « 60 ÷ 1,25 = ? », « 1 − 0,96 = ? ».

A wrong result is told by HIS number (« 1,2 × 0,8 ne fait pas 1 : 1 × 0,8 = 0,8, il reste 0,2 × 0,8 »), never the right
one. `waves.js` gives `coefficient`, `reste`, `resultat`, `taux`; the generators « two in a row » and « start » are new
(`Planned`).

### The stage start (owner decision 2, 2026-12-08)

At every new stage — the check-up, A, B, C, D, the last round — the prototype's stage-start animation, from
`kit2d/ride.js`: the arrival sign comes in from the right with « ⚡ gagnés / possibles · sans accroc ! », Zéro brakes
(here: skids to a stop on foot) in front of the stage's landmark, and the iris opens on the new stage. The world gives
only the landmark's drawing and the stage's name.

### The tests (A14) — Ligne Express's parcel run (owner decision 3, 2026-12-08)

The check-up and the last round's test run are the prototype's parcel run, `kit2d/testRun.js › createTestRun`, as it
is: for each question a short stretch of road with the kit's obstacles (drawn as this world's puddle, chalkboard,
pigeons and bin), then the three answer PARCELS on balloons that travel with him; he jumps to catch one; a wrong parcel
is marked, loses its balloon and falls behind, Zéro says why, the others stay. No clock, no speed control; « Tests sans
obstacles » in the pause. The world draws only Zéro on foot and the street. (The paper planes of the first version are
dropped.)

- **Check-up** (eight, easy first, never evidence; report links to 5e `proportions-et-pourcentages` and 4e
  `quatrieme-proportionnelle`, « bientôt » while not built, and to `fonction-lineaire`): 10 % de 70; 20 % de 50;
  8/100 s’écrit…; 50 × 1,2; 80 × 0,5; 25 % de 40; « 3 cahiers coûtent 6 €, 5 cahiers ? »; g linéaire, g(10) = 12, son
  coefficient. (Six of them are `yard.js › QUIZ` as it is; « 25 % de 40 » and the notebooks are new.)
- **Last round**, on the walk back to the collège for the opening: (1) five questions on the road — a multiplier of a
  rise, a multiplier of a fall, the single multiplier of two evolutions, the percentage of × 0,88 (`WRITTEN.taux`: 50 cm
  → 44 cm), a starting value; (2) THE SORT — six chains into « hausse », « baisse », « retour au départ » (+20 % puis
  −20 %; × 1,05; +10 % puis +10 %; −50 % puis +100 %; × 0,96; +25 % puis −20 %), then why, by reasons dealt anew;
  (3) the opening problem as a brevet copy, at the opening's sale table: 20 × [[1,2]] = [[24]] €; 24 × [[0,8]] =
  [[19,2]] €; « le prix [[a baissé|est revenu à 20 €]] de [[4]] % » — his two answers (the hook's and the copy's) side
  by side.

### Mistake families and repairs (A8)

`part` (× t/100: the part for the whole — 0,2 for +20 %, 0,3 for −30 %), `rank` (the hundredths misplaced: × 1,5 for
+5 %), `points` (t % as t units: + 20 cm, 20 − 30), `sign` (× 1,3 for −30 %), `add` (two percentages added), `undo`
(the same fall undoes a rise), `backpct` (the opposite percentage taken on the arrival), `backmul` (going back by
multiplying), `read` (× 0,96 read as −96 % or +0,96 %). Repair gestures: `part` (his × 0,2 copy comes out as a strip a
fifth of the photo; he drags the strip to the photo's edge: photo plus strip = × 1,2) and `add` (his two cards' bands
are laid one over the other on the table: the second, measured on the first copy, is longer — he drags it over the
first and sees it overshoot); the other families keep their reason only (`Planned`).

### The header and after (A16)

Brand mark and title « Augmenter ou baisser d’un pourcentage », « 🗺️ Le plan » (check-up, A, B, C, D, last round),
the ⚡ collected, « 📘 Fiche » (five windows: « Augmenter de t % », « Diminuer de t % », « Deux évolutions de
suite », « Lire le pourcentage dans un coefficient », « Retrouver la valeur de départ »), « 🧪 Labo », ⛶ 🔊 🎵 🗣 ✕. The
lesson has NO atelier of its own today (the chapter's workbench serves it, `workbench/tools.js › UNIT_8`): its atelier
is owed (checklist line 19) — « L’atelier des pourcentages », the four objects free (the mat, the counter, the job
sheet, the tape), `Planned`; until it exists « 🧪 Labo » opens the workbench. Then the revision page (exists) and the
end screen.

### Places' consoles and sounds (A11, A13)

Each place's questions sit in the material of its place: A the copier's grey panel and its green screen; B the till's
display; C Bastien's clipboard (the job sheet); D the framer's chalked board. Sounds (CC0 recordings, credited): the
copier's run and the sheet sliding out, coins on a counter and into a tin, a card snapped onto a clipboard, the large
printer's roll, a tape stretched, scissors on paper. One voice line per fixed sentence in `world/voice.js`, Cloud TTS
Puck (`scripts/voice/generate-voice.mjs`), the characters sent reported. Music: the kit's default until the owner says
otherwise. Decor pale (A2): the copy room grey-blue, the street pale stone, the shops pale wood; saturated colour only
for Zéro, the handles, the coins, the cards and the numbers.

### Presses of the longest answers (A12)

A typed multiplier « 1,035 » (5 keys); a typed price « 42,50 » (5 keys); the longest coin answer 7 gestures (B, −15 %
of 50 €) — a discount needing more than ten coins is refused by the place's data check; a copy's edge one drag (or 1 %
per ← →, ⇧ 10 %, or the percentage typed); two to three card drags; one stretch of the tape.

### Graphs and rulers: the orthonormal check (owner decision 4, 2026-12-08)

Every graduated thing of the design, re-checked:

| Where | What it is | Two axes? | Verdict |
|---|---|---|---|
| A, the cutting mat | one ruler, % of the photo | no (1-D) | nothing to change: the photo and the copy lie on the SAME ruler |
| A, « le mur des tirages » | graph photo width → copy width | yes | ORTHONORMAL by nature: cm across, cm up, the same length for 1 cm (0 → 80 cm both ways, square grid of 10 cm). Its numbers, re-derived: 30 × 1,2 = 36, 40 × 1,2 = 48, 50 × 1,2 = 60 — every point inside 0 → 80 on both axes; the diagonal y = x drawn at 45° |
| B, the bar of ten stacks | one bar, % of the price | no (1-D) | nothing to change |
| C, the long table | one ruler, % of the original | no (1-D) | nothing to change; the bands (10 cm, then 12 cm) are lengths on that one ruler |
| D, the elastic tape | one tape on the frame's cm scale | no (1-D) | nothing to change |
| the windows' live labs (« 📘 Fiche ») | the graph of x ↦ kx | yes | ORTHONORMAL, the same unit on both axes, because an evolution keeps its unit: A and C in cm (0 → 80 cm both ways: × 1,2 gives 36 / 48 / 60 from 30 / 40 / 50; × 0,96 gives 48 from 50), B in euros (0 → 60 € both ways: × 0,7 gives 7 / 14 / 35 € from 10 / 20 / 50 €), D the tape (1-D). A rise is a line ABOVE the diagonal y = x, a fall a line BELOW it, « no change » the diagonal itself — seen at once only because the frame is orthonormal |
| the rides, the tests | no graph | — | — |

No situation's numbers had to change: every graph of this lesson maps a quantity to the SAME quantity (cm → cm,
€ → €), so its two ranges are comparable by construction. A graph of the bank's level 5 (« fonction linéaire f(x) =
1,2x ») shown in a window keeps that rule: x and f(x) on the same scale.

## The kept world and the data reused

- Kept: the `tunable-world` road « L’atelier d’affiches » (kind `percent`) at `?monde=reglable`, unchanged, with its walk
  `e2e/lessons/pourcentage-d-evolution.tunable.mjs`.
- Reused as it is: `yard.js` (`coef`, `after`, `countedOf` — every multiplier counted in hundredths, no float decides),
  `WRITTEN` (the copies of A, B and part of the last round), `BREVET` (C's copy), `QUIZ` and `SKILLS` (check-up),
  `places.js` pools (`HAUSSE.coef` → A's prévoir, `BAISSE.result` → B's prévoir in euros, `ETIQUETTES` → C's reading),
  `waves.js` (rides and last round), the bank, `knowledge.js` (its error sheets « La virgule mal placée » and « Ce qui
  part pris pour ce qui reste » match `rank` and `part`), `revision.js`, the evidence keys `hausse`, `baisse`, `taux`.
- New data, each computed again by a test: B's coin layouts (price ∈ {10, 20, 50, 100} €, so that 10 % and 1 % are
  real coins or notes), C's card deck and jobs, D's frames (60 / 72 / 50 / 66 cm), the hook, the two check-up questions,
  the generators « two in a row » and « start ».

## The checklist (GAME_WORLD.md §0) — what the design answers; the rest when built

| # | Answer in the design | Still to prove |
|---|---|---|
| 1 | one day, always to the right, on foot everywhere, each arrival a door walked through | eye |
| 2 | each place a full-width scene, decor pale | walk, colour test, eye |
| 3 | the poster's price +20 % then −20 %, proved in the last round's copy | walk |
| 4 | four unknowns, four gestures, the no-copy test above | eye |
| 5 | A starts with one handle (the copy's edge) and one dotted hint | eye |
| 6 | the objects listed per place, each with its consequence; decor inert | walk |
| 7 | five beats per place; windows after their place; « coefficient multiplicateur » (A) and « pourcentage d’évolution » (C) never before | windows test, walk |
| 8 | his copy / receipt / card / print stays; nine families, two repairs | walk, tests |
| 9 | every ruler is its axis: the mat, the coin bar, the table, the tape on the frame's scale; « le mur des tirages » has the photo along x and the copy along y; every graph ORTHONORMAL (cm–cm, €–€) | test (equal unit length on both axes), eye |
| 10 | one graph in the places (A's wall: a ring on the point of now, its guides to the axes, the diagonal y = x); the steps are bands, the ghosts stay, the asked number absent until typed | walk |
| 11 | consoles in each place's material | walk (`noCover`), eye |
| 12 | longest answers counted above; every number KaTeX | walk |
| 13 | voice lines, recordings listed | walk, report |
| 14 | the kit's parcel run for the check-up and the last round, no clock; the kit's ride game between every two places, on foot, ≤ 2 bare calculations; the kit's stage start at every stage | walk |
| 15 | a copy after each place | walk |
| 16 | header complete; the atelier owed | walk, line 19 |
| 17 | 1366×768 | walk |
| 18 | skills by form (kit2d `learning`) | tests |
| 19 | NO — « L’atelier des pourcentages » owed | `status:lesson-v2` S8 |
| 20 | nothing from `ligneExpress/`: the ride, the stage start and the parcel run come from kit2d | `grep` |
