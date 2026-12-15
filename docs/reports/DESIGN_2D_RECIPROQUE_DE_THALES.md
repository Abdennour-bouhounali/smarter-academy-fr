# 2D design — `reciproque-de-thales` on its own world « La course de caisses à savon » (`soapbox-race`)

**Status:** designed on 2026-12-12 by a design agent. Not validated by the founder. The lesson is NOT built: no folder,
no bank, no class test, no pack exist. Every number below was recomputed the same day by a scratch script with its own
oracle (`/tmp/claude-1000/s/455746684049/scratchpad/design-new/reciproque-de-thales-check.mjs`). The script rebuilds
every cart from its lengths, finds where its two axle lines meet, and rolls it. It ends on « every line ok ». It also
checks 201 pairs against the chapter: the two sibling banks, the class tests, the boards, the revision pages and decks,
the two sibling stories, and the two sibling design pages.
`scripts/lesson-bank-numbers.mjs --check` was run on 99 pairs against both sibling ids: every pair is CLEAR. When the
lesson is built, `world/story.test.js` must recompute these numbers again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Models to read in code:**

- `gameworld/giantGame/` with `triangles-semblables`: same chapter, kit2d, `labs.js › benchOf`.
- `gameworld/orienteeringRace/` with `thales-configuration-papillon`: the lesson this one stands on.
- `fireCadets/` and `waterService/`: the most recent kit2d worlds.

**Page models followed:** `DESIGN_2D_TRIANGLES_SEMBLABLES.md` and `DESIGN_2D_GRANDEURS_COMPOSEES.md`, section by section.

## The brief — each skill and where it is taught

`npm run -s lesson:brief -- reciproque-de-thales`:

- Unit 3 « Thalès et triangles semblables », lesson 3 of 3.
- Item `3e.m4.r05` (Thalès and its converse in the BUTTERFLY configuration). The nested case is 4e (`4e.m4.r04`) and is
  not rebuilt here.
- Prerequisite lesson: `thales-configuration-papillon` (built).
- P4 is `beyondProgramme`: the contraposée. It returns in the 2028 programme (`net/horizon_2028.json`: « Only the
  contraposée is new. »). It is always last.

| Learning point | Key (new id) | Place |
| --- | --- | --- |
| P1 — the points are aligned in the SAME ORDER on the two secant lines | `K.ordre` `meme-ordre` | 1. Le garage (module 1) |
| P2 — compare the two ratios to prove that two lines are parallel (needs P1 and papillon P1) | `K.rapports` `rapports-egaux` | 2. Le contrôle technique (module 2) |
| P3 — write the proof that cites the converse of Thalès | `K.preuve` `demonstration` | 3. La ligne de départ (module 3) |
| P4 — different ratios, so NOT parallel, citing the contraposée (**beyond the programme**) | `K.preuve` (its window, a block marked « hors programme ») | lived in place 2 (le Requin), written in place 3 (le Hérisson) |

**Keys (new, appended in this order):**

- `world/journey.js › KEYS = ['meme-ordre', 'rapports-egaux', 'demonstration']`
- `MODULE_KEYS = { 1: [K.ordre], 2: [K.ordre, K.rapports], 3: [K.ordre, K.rapports, K.preuve] }`

Module 3 is a keyed module, not a `problem` track: the converse's proof IS a learning point (P3). This differs from the
two siblings (open question 2).

There are three places, not four (A4bis). P4 is not a stage of its own:

- It is LIVED in place 2: the Requin's two ratios differ, and the cart turns.
- It is WRITTEN in place 3: the Hérisson is refused in writing.
- It is STATED in window 3, in a block marked « Hors programme 2020 — au programme en 2028 », which comes last.

A student who never meets P4's block loses nothing official.

**New texts of `lesson.config.js`:**

- Description: « Au Grand Prix des Tilleuls, faire passer le contrôle des essieux à des caisses à savon : vérifier
  l'ordre des roues sur les deux planches, comparer deux rapports, puis rédiger la preuve qui fait signer la fiche. »
- Module 0 « Échauffement »: « Ce qu'il faut avant la leçon : l'ordre de trois points alignés, l'égalité de deux
  quotients, le produit en croix, le théorème de Thalès dans le papillon. »
- Module 1 « Le garage »: « Sur un châssis en X, une roue posée du mauvais côté du boulon fait tourner la caisse sur
  place, même avec les bonnes longueurs. » Action: « Je pose les roues ».
- Module 2 « Le contrôle technique »: « Deux rapports égaux : la caisse roule droit. Deux rapports presque égaux : elle
  finit dans les bottes de paille. » Action: « Je contrôle les caisses ».
- Module 3 « La ligne de départ »: « Une fiche de contrôle se signe sur une preuve : les points, les rapports, la
  propriété citée. » Action: « Je rédige la fiche ».
- The header comment names the world. `teachingScope.exclude` keeps out the nested configuration (4e), the computation of
  a length (the papillon's lesson), similar triangles, and the central symmetry proof.

**Definitions — where each is lived, then stated (A7):**

| Word / rule | Lived in | Stated in |
| --- | --- | --- |
| « alignés dans le même ordre » (O between M and B, and between N and C) | place 1, goal 1 (Ilan's wheel carried across the bolt) | window 1 |
| the order is read from the WORDS / letters, not from the drawing | place 1, DIRE 2 and PRÉVOIR (carts « sans respecter l'échelle ») | window 1 |
| a point off the line is not « aligné » | place 1, VARIER (la patte décalée) | window 1 |
| « les rapports $\dfrac{OM}{OB}$ et $\dfrac{ON}{OC}$ » (each length over its own plank) | place 2, goal 1 (the chalk gauge) | window 2 |
| equal ratios ⇒ parallel; compare by exact quotient or by cross product | place 2, goals 1–2 | window 2 |
| two rounded quotients that agree prove nothing | place 2, VARIER (la Tortue) | window 2 |
| « la réciproque du théorème de Thalès » (the name) | place 3, goal 1 (the proof ladder) | window 3 |
| the direct theorem cannot prove a parallel | place 3, goal 1 (the card « théorème de Thalès » refused) | window 3 |
| « la contraposée » — different ratios ⇒ not parallel (hors programme) | place 2 (le Requin), place 3, goal 2 (le Hérisson) | window 3, last block |

**Words.**

- **Before window 1:** « planche », « boulon » ($O$), « roue », « essieu », « trou », « devant / derrière », « entre »,
  « aligné » (a 6e word), « parallèle » (a 6e word), « rapport » (the papillon's word, already known).
- **Born in window 1:** « alignés dans le même ordre ».
- **Born in window 2:** « rapports égaux », « produit en croix » (a 4e word, reused).
- **Born in window 3:** « réciproque du théorème de Thalès », « contraposée » (in its marked block).

`story.test.js` keeps a word guard: « réciproque » and « contraposée » are never spoken or written before window 3.
Copies 1 and 2 are written before window 3: they say « Justifie » and never name the property. Place 3's ladder holds
the card « la réciproque du théorème de Thalès » before its window. It is a card he CHOOSES among three, unnamed by the
voice, and window 3 opens right after his first sealed proof. This is the « experience then window » order: the card
is a piece, and the rule is stated after.

**The no-copy table (A4)** — against this lesson's places and the chapter:

| Place | Unknown | Gesture | Object |
| --- | --- | --- | --- |
| 1. Le garage | the ORDER (which side of the bolt) | a wheel clamp carried onto a hole of a plank; « Pousser » | the X chassis, its holes, four clamps |
| 2. Le contrôle | the COMPARISON (equal or not) | a chalk gauge split in $n$ parts; quotients typed; a stamp carried onto the sheet; « Lâcher » on the ramp | the inspection bench, other teams' carts, the test ramp |
| 3. La ligne de départ | the WRITING (datum, property, conclusion) | cards dragged into the three rungs of a proof ladder; « Faire tamponner » | the fiche de contrôle, the cart's own pieces as cards |

**Against the chapter.**

- `triangles-semblables` (giant-game) tiles, stretches elastic bands, lays overlays at $k$, turns hot-wire angle guides,
  snips corners and swings strings. None of these is used here.
- `thales-configuration-papillon` (orienteering-race) turns a calque about a pin, drags tags onto partner segments,
  slides a start tape parallel through O, and rolls a measuring wheel. None of these is used here.
- This lesson never COMPUTES a missing length from a known parallel: that is the papillon's unknown. Its only
  « reverse » beats ask for a length that MAKES two axles parallel (Grillon, the benches), and these are reverses of
  the comparison.

## The story — its own, logical

Every June the town holds its soapbox race, **« le Grand Prix des Tilleuls »**: carts with no engine and no steering go
down the côte des Tilleuls, a straight 24 m lane each, separated by hay bales. The comité des fêtes organises it.
Nothing is sold and nothing is bet: the winners get a wooden cup and their name painted on the bandstand.

The race's one technical rule is painted at the start: **« Une caisse sans direction doit rouler tout droit : ses deux
essieux doivent être parallèles. »** This is « le parallélisme des essieux », the real garage word. A cart whose axles
are not parallel turns, leaves its lane and ends in the bales. So every cart passes « le contrôle technique » before
it may start.

**This year's carts are « caisses folles »** (free design), built by collège teams from reused wood. Most have an
**X chassis**:

- Two planks, a red one and a blue one, cross and are bolted at $O$.
- On the red plank: the front wheel $M$ on the front half, the rear wheel $B$ behind the bolt.
- On the blue plank: the front wheel $N$ and the rear wheel $C$, the same way.
- Each axle is a steel rod clamped to its two wheels' holes: the front axle is $(MN)$, the rear axle $(BC)$.

This is exactly the butterfly. $M, O, B$ are aligned, and so are $N, O, C$. The axles are parallel exactly when the
points are in the same order and $\dfrac{OM}{OB} = \dfrac{ON}{OC}$.

**The world's physics (exact, simplified, risk 6):**

- A cart with parallel axles rolls straight.
- A cart whose axle lines meet at $P$ turns about $P$. The world draws both axle lines dashed out to $P$, and the cart
  curves into the bales or the hedge.
- HIS setting stays drawn; the right setting is never shown.

**The people:**

- **Zéro** builds « La Boulonnée » with **Maëlys** and **Ilan**, the team « Les Boulons ».
- They work in the garage of **M. Lefèvre**, Maëlys's grandfather, a retired mechanic.
- **Mme Carvalho** is the commissaire technique. She checks the carts and signs the fiches.
- **Tiago**, of the team « Les Comètes », is the one whose mistakes are discussed.

None of these names is used in the chapter, the bank or the other worlds (grep).

**How Zéro is drawn.**

- Between places, the kit's ride (A20), unchanged.
- In the garage and the control tent he is on foot, at his standing size, at the near edge of the work surface. The
  chassis and the inspection bench are seen from above and fill the rest of the scene (risk 5).
- At the end of place 3 he is SEATED in La Boulonnée, at his size, for the run down the côte. The cart then carries
  him: nothing else carries him in a place.

**Used elsewhere, so not here:** deliveries, the food truck, the rocket club, the snow week, the orchard, the panoramic
tower, the party road, posters, the BD festival, the cake frame, judo, the talent show, the science stand, schoolbags,
honey, nest boxes, the mural, automata, the pyramids, the treetop park, the pool, the fair, the garden, the
orienteering race, the ludothèque's giant game, the fire cadets, the water service, the sailing base, the agility club.

No pair of the bank's or the stories' numbers is used (the script).

## The opening question

**Asked at the start, by instinct,** at the foot of the côte. The commissaire's board shows Tiago's cart « La Comète »,
seen from above, drawn exactly at 2,4 px/cm:

- Red plank: $OM = 44$ cm in front of the bolt, $OB = 64$ cm behind it.
- Blue plank: $ON = 66$ cm, $OC = 96$ cm.
- $M, O, B$ and $N, O, C$ are in the same order. The four lengths are written on the planks.
- Rear track 118 cm, front track 81 cm, wheelbase 87,8 cm (the hook card's svg, `hookBox` « 0 0 440 260 »).

Mme Carvalho: « Une caisse roule tout droit quand ses deux essieux sont parallèles. La Comète roulera-t-elle tout
droit ? »

Answers, shuffled; nothing is judged:

- « Oui, tout droit »
- « Non, elle tournera »: the bait is the differences $64 - 44 = 20$ against $96 - 66 = 30$.
- « Impossible à savoir sans la lancer »

**Proved at the end** as a brevet copy (last round, part 3): the same order (P1),
$\dfrac{44}{64} = \dfrac{66}{96} = 0{,}6875$ (P2), so by the converse of Thalès the axles are parallel (P3): yes.
`hook.proved`: « $\dfrac{44}{64} = 0{,}6875$ et $\dfrac{66}{96} = 0{,}6875$ ».

The ratio 0,6875 appears nowhere else in the lesson.

## Rules shared by the three places

**Screen and look.**

- The scene is 960 × 712 beside the 380 px console. One screen; nothing scrolls.
- The decor is pale: grey garage concrete, the canvas of the control tent, the pale asphalt of the côte, straw bales.
- Planks and axles are drawn in the brand blue. The red plank and the blue plank are told apart by a small coloured
  TAPE at each end and a red or blue letter chip; the plank itself stays blue, so shapes are never red.
- The wheels are dark grey, the one saturated mass, small.

**The formula line.**

- It sits at the top, centred, in KaTeX, and grows with what he does.
- A chain of equalities is cut into one `$…$` per « = » so it wraps in Zéro's card (≈ 218 px).
- A card is four lines at most.

**Every figure is exact.**

- A cart is built from its four lengths, with $O$ at the origin. The rear wheels are on the line $y = r$:
  $B = (\sqrt{OB^2 - r^2} ; r)$ and $C = (-\sqrt{OC^2 - r^2} ; r)$.
- $M$ and $N$ sit on the planks' lines at their distances, on the side the student chose.
- Where the axles meet, and the curve of the roll, are computed from these points (`field.js`).
- In the places, everything is drawn to scale, with a drawn ruler.
- Only DIRE 2, PRÉVOIR, the copies and the last round's sort show « figures sans respecter l'échelle », as the brevet
  does. That is where the order must be read from the words.

**The world judges by rolling.**

- « Pousser » (garage), « Lâcher » (test ramp) and « Faire tamponner » (start) make the cart HE set or chose roll.
- The axle lines are extended dashed in the kit's colour for his answers. When they meet, the meeting point $P$ is
  drawn with a small ring.
- What he set stays until his next gesture; no timer clears a try.
- The card names what is wrong in HIS setting, never the right one. Example: « Ta roue $N$ est entre $O$ et $C$ : les
  deux essieux se coupent à 70 cm derrière le boulon. »

**Input.**

- A number is typed: a caret and « ⌨ tape le nombre ». Lengths have one decimal; the quotients are typed as he computed
  them.
- A drag snaps: a clamp to a hole, a stamp to the sheet, a card to a rung. Every handle is at least 44 px; a carried
  clamp shows a loupe.
- A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, and never « faux ».
- A prediction is run, then a new case is dealt. Choices are shuffled at display.
- No line of a copy prints the answer of another hole: a test checks this for the four copies.
- A beat's final answer stays at least 2,5 s on screen when the voice is off.

**One unknown per place:** the ORDER (place 1), the COMPARISON (place 2), the WRITING (place 3).

## Place 1 — « Le garage » (`garage`, module 1, key `K.ordre`)

**The unknown:** the order — on which side of the bolt a wheel goes.

**Arrival:** the ride stops at M. Lefèvre's garage, door open. Zéro gets off and walks in, and stands bottom left at
the edge of the floor.

**Gesture library:** `h.carry` (a clamp onto a hole: targets = the holes, `reach:24`, the loupe while carried),
`h.commit` (« Pousser »), `h.tap` (a plank → its order chip), `h.orderRow` (VARIER's reverse), `h.ask` / `twin`
(typed lengths and ratios in the copy), `h.choiceRow` (DIRE, prédictions). Geometry: `geom/intersect` (axle lines → $P$),
`geom/ruler` (the hole graduation).

**The scene and its budget.**

- The formula line, y 0–56.
- The garage floor seen from above (y 56–712) at 3,2 px/cm, its ruler « 50 cm ».
- **La Boulonnée:**
  - Red plank: 55 + 88 = 143 cm → 458 px. Blue plank: 60 + 96 = 156 cm → 499 px.
  - Rear track 119 cm → 381 px; wheelbase 113,75 cm → 364 px; $r = 70$ cm.
  - The cart lies centred, its nose up.
- Each plank carries holes every centimetre, labelled every 10 cm from the bolt, in BOTH directions.
- Beside it, on the workbench (right edge, 200 px): four clamps with their wheels, two red, two blue. Ilan's clamp is
  already placed (goal 1).
- A short strip of floor ahead of the nose (the garage's open door, 2 m of driveway) is where « Pousser » rolls the
  cart.
- At 3,2 px/cm, one hole is 3,2 px: the loupe (×4) shows the hole numbers while a clamp is carried, and the clamp
  snaps to whole centimetres.

**Objects and gestures (A6).**

- **A clamp:** carried to any hole of either plank, on EITHER side of the bolt. It snaps, shows its distance to $O$
  (« 60 cm »), and its wheel turns to the axle's direction.
- **A plank:** tapped, it writes its order chip above itself (« $M, O, B$ » or « $O, M, B$ »), read from where the
  wheels are.
- **The bolt $O$:** tapped, it pulses, and both planks show their two halves (front half / rear half) in two shades of
  the plank's tape.
- **An axle rod:** it appears between two clamps of the same axle and follows them.
- **« Pousser »:** active once the four wheels are on. It rolls the cart forward 2 m along the driveway, drawn with its
  axle lines.
- **The seat bar** (goal 2): carried onto two holes, one on each plank.

**VIVRE, goal 1 — « La roue d'Ilan » (the first mission: one clear gesture).**

Played first. Ilan has clamped the three other wheels right, and the blue front wheel at the hole « 60 » — but on the
REAR half, between $O$ and $C$. Maëlys pushes. The cart, axle lines drawn, pivots about $P$, 70 cm behind the bolt, and
turns on the spot: radius 0,37 m. The front rod crosses the cart almost lengthwise (95°).

Ilan: « J'ai pris les bonnes longueurs : 60 cm, comme sur le plan ! »

The formula line already shows $\dfrac{OM}{OB} = \dfrac{55}{88}$ and $\dfrac{ON}{OC} = \dfrac{60}{96}$, « = », both
$0{,}625$. The ratios are equal and yet the cart turns.

One handle on screen: Ilan's clamp. A dotted arrow shows the drag once.

He carries it across the bolt to the hole « 60 » of the front half, then « Pousser ». The cart rolls straight down the
driveway; the axle lines stay parallel and never meet. The blue plank's chip writes « $N, O, C$ » beside the red
« $M, O, B$ ».

A wrong hole on the front half keeps his hole. « Pousser » rolls the cart and it turns; the card says, for 52 cm: « Ta
roue est devant le boulon, à 52 cm : les deux essieux se coupent à 13 m sur le côté de la caisse. » The distance and
the side come from HIS hole (52 cm: 13,1 m on the red side; 66 cm: 20,7 m on the blue side).

Two gestures: one drag, one push.

**VIVRE, goal 2 — « Le banc ».**

M. Lefèvre: « Il faut une barre pour le siège, parallèle à l'essieu arrière, avec deux trous à moins d'un mètre du
boulon. » He gives the red hole: 38,5 cm from $O$. One handle: the blue end of the bar.

- On the rear half at 42 cm: the bar lies parallel to $(BC)$ and the seat sits flat:
  $\dfrac{38{,}5}{88} = \dfrac{42}{96} = 0{,}4375$.
- The same hole on the FRONT half: the bar crosses the cart and the seat sits askew. « Ta barre va du côté arrière de
  la planche rouge au côté avant de la planche bleue. »
- Any other rear hole: the seat sits askew, and the card names his hole.

Then Maëlys tries, for fun, both front clamps on the rear halves at 55 and 60 cm. The axles stay parallel, but the
nose drags on the ground: « Parallèles, mais la caisse n'a plus de nez. »

M. Lefèvre speaks, in two cards (≤ 4 lines each, no word of window 1):

- « Le boulon doit être ENTRE les deux roues de chaque planche, sur les deux planches. »
- « Ou bien aucune roue ne passe de l'autre côté : jamais l'une oui et l'autre non. »

**DIRE**

1. « Pour que les essieux soient parallèles, sur chaque planche… »
   - Right: « le boulon est entre les deux roues, sur les deux planches (ou sur aucune). »
   - Wrong: « les roues sont à la même distance du boulon ». Reason: « Sur la Boulonnée, 55 cm et 88 cm : pas la même
     distance, et elle roule droit. »
   - Wrong: « les roues avant sont plus près du boulon que les roues arrière ». Reason: « La roue d'Ilan était à 60 cm,
     plus près que 96 cm : la caisse a tourné. »
2. A cart drawn « sans respecter l'échelle », with letters only. « Sur la planche rouge, $O$ est entre $M$ et $B$ ; sur
   la bleue, $C$ est entre $O$ et $N$. Même ordre ? »
   - Right: « non ».
   - Wrong: « oui ». Reason: « Sur la bleue, $O$ n'est pas entre $N$ et $C$ : $N$ est de l'autre côté. »
   - Then the drawing redraws itself to scale with the axle lines, and they meet.

**PRÉVOIR.** A cart is dealt as a sentence and a sketch « sans respecter l'échelle ». The four lengths always give
equal ratios; only the order changes.

- First, by eye: « Roulera-t-elle droit ? » (« oui » / « non », judged later).
- Then the world builds it to scale (3,2 px/cm doubled: these carts are small, about 50 cm) and pushes it.
- Then « Pourquoi ? », with reasons dealt anew.

Cases, one after the other:

| Order (red / blue) | Lengths | Ratio | Result |
| --- | --- | --- | --- |
| $M, O, B$ / $N, O, C$ | $\dfrac{25{,}9}{35} = \dfrac{33{,}3}{45}$ | $0{,}74$ | parallel |
| $O, M, B$ / $N, O, C$ | $\dfrac{13{,}6}{32} = \dfrac{18{,}7}{44}$ | $0{,}425$ | not parallel |
| $O, M, B$ / $O, N, C$ | $\dfrac{17{,}1}{36} = \dfrac{24{,}7}{52}$ | $0{,}475$ | parallel, the nose drags |
| $M, O, B$ / $O, N, C$ | $\dfrac{30{,}6}{36} = \dfrac{28{,}9}{34}$ | $0{,}85$ | not parallel |

**VARIER**

- **The reverse.** A cart lies on the floor, built by another team. He writes the order of each plank with `h.orderRow`:
  three letter chips $M$, $O$, $B$ dragged into a row of three seats. The world checks the row against the drawing; a
  row that does not match lights the letter out of place on the plank. Then « même ordre ? ».
- **The trap — « la patte décalée ».** Another team's red front wheel is clamped on a bent bracket, 8 cm off the
  plank's line. The written lengths are « right »: $\dfrac{41}{50} = \dfrac{61{,}5}{75} = 0{,}82$, and the order is
  right.
  - Pushed, the cart turns: the front axle is tilted by 3,3°, radius 11,9 m, 17 m sideways after 24 m.
  - He taps the bracket: the plank's line is drawn through $O$ and $B$, and $M$ sits beside it.
  - « $M$ n'est pas sur la planche : $M$, $O$ et $B$ ne sont pas alignés. »
- **Tiago's mistake — family `ordre`.** Tiago's « Mini », built from his notes: red « $OM = 39{,}6$, $OB = 48$ », blue
  « $ON = 36{,}3$, $OC = 44$ ».
  - Tiago: « $\dfrac{39{,}6}{48} = \dfrac{36{,}3}{44} = 0{,}825$. Parfait. » He clamped $M$ between $O$ and $B$.
  - Pushed, the Mini turns. « Qu'a fait Tiago ? »
  - Right: « Il a mis la roue $M$ du côté de $B$ : les points ne sont pas dans le même ordre. »
  - Wrong: « Il a mal calculé ». Reason: « $39{,}6 \div 48 = 0{,}825$ et $36{,}3 \div 44 = 0{,}825$ : ses divisions
    sont justes. »
  - Wrong: « Rien : la Mini n'est pas faite pour rouler droit ». Reason: « Sur ses plans, ses essieux sont
    parallèles. »
  - He then carries Tiago's $M$ across the bolt himself.

**ÉCRIRE — the copy.** « La Mini de Tiago : les planches $[MB]$ et $[NC]$ se croisent au boulon $O$. $OM = 39{,}6$ cm,
$OB = 48$ cm, $ON = 36{,}3$ cm, $OC = 44$ cm (figure sans respecter l'échelle). 1) Dans quel ordre doivent être les
points sur chaque planche ? 2) Calcule les rapports. 3) À quelle condition les essieux $(MN)$ et $(BC)$ sont-ils
parallèles ? »

- « Sur la planche rouge : [[$M, O, B$|$O, M, B$|$M, B, O$]] ; sur la bleue : [[$N, O, C$|$O, N, C$|$N, C, O$]]. »
- « $\dfrac{OM}{OB} =$ [[0,825]] et $\dfrac{ON}{OC} =$ [[0,825]]. »
- « Les essieux sont parallèles si les points sont [[dans le même ordre|à la même distance de $O$]]. »

The nested answer ($O, M, B$ with $O, N, C$) is ALSO parallel. The first hole accepts only the butterfly pair, because
the copy says the planks « se croisent au boulon » with the wheels on either side: its sketch shows $M$ and $B$ on
opposite sides of $O$. The second hole accepts the matching pair. A mixed pair gets: « Sur une planche le boulon est
entre les roues, sur l'autre non. »

## Place 2 — « Le contrôle technique » (`controle`, module 2, key `K.rapports`)

**The unknown:** the comparison — are the two ratios EQUAL?

**Arrival:** the ride climbs the côte. Zéro gets off at the control tent at the top, beside the start, and walks to the
inspection bench. Behind the tent, the test ramp « la piste d'essai » runs downhill, 24 m long, with a chalk centre
line and bales 1,5 m on each side.

**Gesture library:** `h.split` (the chalk gauge: a plank's rear half in $n$ equal parts, `n` on a dial 2…12, typed or
held), `h.ask` / `twin` (typed quotients and cross products), `h.carry` (the stamp onto the sheet), `h.commit`
(« Lâcher »), `h.choiceRow` (DIRE, prédictions), `hold` (the $n$ dial's − / +).

**The scene and its budget.** Two framed planes, each with its own ruler (risk 4):

- **Left, the inspection bench**, at 3,6 px/cm (ruler « 20 cm »), 560 × 640 px. One cart at a time, seen from above.
  The longest plank here is $60 + 95 = 155$ cm → 558 px (P2 prévoir 1, drawn rotated so it fits the 640 px height).
- **Right, the test ramp**, at 36 px/m (ruler « 5 m »): 24 m → 864 px.
  - It is drawn under the bench as a strip 380 × 180 px, rotated so it runs left to right along the bottom. A cart is
    1,2 m → 43 px.
  - Its sideways drift is drawn at the same scale: 1,23 m → 44 px, 1,5 m (the bales) → 54 px.
- The sheet « Fiche de contrôle » is pinned top right (280 × 150 px), with the two stamps « BON POUR LA COURSE » and
  « À RÉGLER » on the tent post beside it.

**Objects and gestures (A6).**

- **The chalk gauge:** dragged onto a plank, it marks the REAR half $[OB]$ in $n$ equal parts and continues the same
  parts across the bolt onto the front half. The front wheel then lands on a mark or between two marks.
- **The $n$ dial:** − / + (held repeat) or typed, from 2 to 12.
- **A plank's ratio field** « $\dfrac{OM}{OB} =$ ☐ »: typed. Its bar rises on a common scale for the two planks.
- **The stamp:** carried onto the sheet: « BON POUR LA COURSE » or « À RÉGLER ».
- **« Lâcher »:** releases the cart on the ramp. It rolls along its computed path, straight or curving into the bales.

**VIVRE, goal 1 — « La Banane et le Requin ».**

Mme Carvalho: « Ces deux caisses ont leurs roues dans le bon ordre. Mais roulent-elles droit ? »

- **La Banane:** red $OM = 42$, $OB = 66$; blue $ON = 49$, $OC = 77$.
  - He sets the gauge on the red plank and turns $n$. At $n = 11$ the red front wheel lands exactly on mark 7, and at
    no other $n$ from 2 to 12.
  - On the blue plank, $n = 11$ lands the wheel on mark 7 too.
  - The line writes $\dfrac{42}{66} = \dfrac{7}{11}$, $\dfrac{49}{77} = \dfrac{7}{11}$.
  - He stamps, then « Lâcher »: the Banane rolls straight down the chalk line. « BON POUR LA COURSE » stays.
- **Le Requin:** red $OM = 35$, $OB = 60$; blue $ON = 46$, $OC = 81$.
  - On the red plank the wheel lands on mark 7 of $n = 12$ (5 cm parts).
  - On the blue plank, no $n$ from 2 to 12 ever puts the wheel on a mark: at $n = 12$ it stands at 6,81 marks.
  - If he stamps « BON… » and « Lâcher »: the Requin curves (radius 59,5 m) and ends in the bales, 4,8 m off the line
    after 24 m. The axle lines meet far ahead. His stamp stays on the sheet, crossed by the drawn path.
    « Sur la planche bleue, la roue ne tombe jamais sur un trait quand celle de la rouge tombe sur le 7e des 12. »
  - « À RÉGLER »: Mme Carvalho nods, and the Requin is wheeled aside.

**VIVRE, goal 2 — « Les quotients ».**

The gauge only works when a wheel falls on a mark. Two carts' lengths are given to the millimetre. He types each
quotient (the console's calculator is allowed and is the kit's), stamps, and releases.

- **La Fusée:** $\dfrac{53{,}3}{65} = 0{,}82$ and $\dfrac{69{,}7}{85} = 0{,}82$ → BON. It rolls straight.
- **Le Hérisson:** $\dfrac{37{,}7}{65} = 0{,}58$ and $\dfrac{43{,}3}{76} \approx 0{,}5697$.
  - Stamped BON and released: radius 83 m, 3,4 m off after 24 m, into the bales.
  - « Tes deux quotients : 0,58 et 0,5697… Ils ne sont pas égaux. »
- A typed quotient that is wrong keeps his value. « $37{,}7 \div 65$ ne fait pas 0,6 : refais la division. » (The value
  shown is HIS; the right one is never shown.)

Mme Carvalho, in two cards:

- « Même ordre et mêmes rapports : la caisse roule droit. »
- « Des rapports différents, même de très peu : elle tourne. »

**DIRE**

1. « Pour savoir si les essieux sont parallèles, on compare… »
   - Right: « $\dfrac{OM}{OB}$ et $\dfrac{ON}{OC}$. »
   - Wrong: « $OB - OM$ et $OC - ON$ » (family `difference`). Reason: « La Banane : $66 - 42 = 24$ et $77 - 49 = 28$,
     différents, et elle roule droit. »
   - Wrong: « $\dfrac{OM}{OC}$ et $\dfrac{ON}{OB}$ » (family `melange`). Reason: « Chaque rapport reste sur sa planche :
     une longueur de la rouge sur une longueur de la rouge. »
2. « Deux quotients presque égaux, comme 0,58 et 0,57… »
   - Right: « ne suffisent pas : la caisse tourne. »
   - Wrong: « suffisent : c'est presque droit ». Reason: « Le Hérisson est parti dans la paille avec 0,58 et
     0,5697… »

**PRÉVOIR.** A cart is dealt (same order every time).

- First: « Roulera-t-elle droit ? » (« oui » / « non »).
- Then he types the two quotients, and the world releases the cart.
- Then « Pourquoi ? », with reasons dealt anew.

| Cart | Red ratio | Blue ratio | Result |
| --- | --- | --- | --- |
| 1 | $\dfrac{56{,}4}{60} = 0{,}94$ | $\dfrac{89{,}3}{95} = 0{,}94$ | straight |
| 2 | $\dfrac{58{,}5}{65} = 0{,}9$ | $\dfrac{63}{72} = 0{,}875$ | turns |
| 3 | $\dfrac{29{,}7}{55} = 0{,}54$ | $\dfrac{40{,}5}{75} = 0{,}54$ | straight |
| 4 | $\dfrac{66{,}3}{85} = 0{,}78$ | $\dfrac{55{,}1}{72} \approx 0{,}765$ | turns |

**VARIER**

- **The reverse — « Le Grillon ».** Its blue front clamp is loose. Red $OM = 46{,}2$, $OB = 55$; blue $OC = 95$. « À
  combien du boulon serrer la roue bleue avant ? » He types $ON$.
  - The world clamps it there, draws the axle lines, and releases.
  - Right: 79,8.
  - 26,75 (the ratio turned upside down: $46{,}2 \times 55 \div 95$): the cart turns. « Ta roue est à 26,75 cm :
    $\dfrac{26{,}75}{95}$ est bien plus petit que $\dfrac{46{,}2}{55}$. »
  - 86,2 (the same difference, $95 - 8{,}8$): it turns. Family `difference`.
- **The trap — « La Tortue ».** Red $\dfrac{47{,}6}{70} = 0{,}68$, blue $\dfrac{54{,}1}{79} = 0{,}6848…$
  - Tiago's teammate has written « 0,68 et 0,68 : BON » on its sheet. He answers « BON » or « À RÉGLER », then
    releases.
  - The Tortue drifts 1,23 m off the chalk line by the end of the 24 m (just short of the bales); its axles meet 233 m
    away.
  - The card: « 0,68 et 0,68, ce sont des arrondis. Les produits en croix : $47{,}6 \times 79 = 3\,760{,}4$ et
    $70 \times 54{,}1 = 3\,787$. »
  - Family `arrondi`. The repair: he types the two cross products himself.
- **Tiago's mistake — family `difference`.** Tiago's notes on the Banane: « $66 - 42 = 24$, $77 - 49 = 28$ : pas
  parallèles. À RÉGLER. » « Qu'a fait Tiago ? »
  - Right: « Il a comparé des différences au lieu des rapports. »
  - Wrong: « Il s'est trompé dans les soustractions ». Reason: « $66 - 42 = 24$ et $77 - 49 = 28$ : ses soustractions
    sont justes. »
  - Wrong: « Rien : la Banane tourne ». Reason: « Tu l'as lâchée : elle a roulé droit. »

**ÉCRIRE — the copy.** « La Libellule : ses planches $[MB]$ et $[NC]$ se croisent en $O$, les points $M, O, B$ et
$N, O, C$ sont alignés dans le même ordre. $OM = 40{,}6$ cm, $OB = 56$ cm, $ON = 49{,}3$ cm, $OC = 68$ cm. 1) Calcule
$\dfrac{OM}{OB}$ et $\dfrac{ON}{OC}$. 2) Les essieux $(MN)$ et $(BC)$ sont-ils parallèles ? Justifie. »

- « $\dfrac{OM}{OB} =$ [[0,725]] et $\dfrac{ON}{OC} =$ [[0,725]]. »
- « Les deux rapports sont [[égaux|différents]], et les points sont [[dans le même ordre|à la même distance de $O$]] :
  les essieux [[sont parallèles|ne sont pas parallèles]]. »

The copy does not name the property yet: place 3 does.

## Place 3 — « La ligne de départ » (`depart`, module 3, key `K.preuve`)

**The unknown:** the writing — which datum, which property, which conclusion.

**Arrival:** the ride goes down to the start, at the top of the 24 m lanes. Zéro gets off by La Boulonnée, already on
the line. Mme Carvalho's desk has the fiche « Contrôle des essieux » to sign.

**Gesture library:** `h.slots` (the proof ladder: three rungs with roles datum / property / conclusion, `allowSwap`,
`removeByDragOff`, never a silent overwrite), `h.tap` (a piece of the cart → its datum card), `h.carry` (cards from the
desk), `h.commit` (« Faire tamponner »), `h.ask` (typed quotients on the datum cards).

**The scene and its budget.**

- Left 460 px: La Boulonnée seen from above at 2,2 px/cm (blue plank 343 px, track 262 px), its four wheels, bolt
  and axles. Each piece is tappable.
- Right 500 px: the fiche (500 × 520 px) with the ladder.
  - « On sait que » — two slots: the order and the ratios.
  - « Or » — one slot: the property.
  - « Donc » — one slot: the conclusion.
- Under the fiche: the desk tray with the dealt cards, shuffled at display.
- Formula line on top.

**Objects and gestures (A6).**

- **The cart's pieces make the datum cards.**
  - A plank tapped gives its order card (« $M, O, B$ alignés dans cet ordre »), read from the cart.
  - The two planks tapped together give « $M, O, B$ et $N, O, C$ alignés dans le même ordre ».
  - A plank's length label tapped gives a ratio card, with its value typed by him (« $\dfrac{OM}{OB} = \dfrac{55}{88} =$
    ☐ »).
- **The desk's cards:**
  - Properties: « la réciproque du théorème de Thalès », « le théorème de Thalès », « la contraposée du théorème de
    Thalès » (the last one only in goal 2).
  - Conclusions: « $(MN) \parallel (BC)$ », « $(MN)$ et $(BC)$ ne sont pas parallèles », « $\dfrac{OM}{OB} =
    \dfrac{ON}{OC}$ ».
- **A rung:** takes one card of its role. A card of another role glides back with: « Cette case attend ce qu'on
  sait. » / « …la propriété. » / « …ce qu'on démontre. »
- **« Faire tamponner »:** Mme Carvalho TESTS the proof. She takes from her shed a « caisse-piège », a cart that matches
  everything HIS proof states but differs in what it left out, and releases it.
  - If his proof is complete, no such cart exists: she stamps the fiche, and the proof's text is written in full under
    the ladder.

**VIVRE, goal 1 — « La fiche de la Boulonnée ».**

He fills the ladder. Each failure is a cart that rolls; the card names what HIS proof left open.

- **No order card:** the trap cart has the same lengths, 55/88 and 60/96, but its blue front wheel is on the rear half
  (Ilan's cart). It spins on the line. « Ta fiche ne dit pas où sont les roues : cette caisse a tes longueurs et elle
  tourne. »
- **No alignment** (only ratios and order words, no « alignés »): the patte-décalée cart. « Ta fiche ne dit pas que
  $M$, $O$, $B$ sont sur une même planche. »
- **A single ratio:** the cart $55/88$ with $60/94$. It turns, 3,2 m off the line in 24 m. « Ta fiche ne donne qu'un
  rapport : celui-ci a le même, pas l'autre. »
- **« le théorème de Thalès » in the property rung** (family `sens`). No cart rolls. Mme Carvalho: « Ce théorème part de
  deux droites parallèles. Ta fiche veut arriver aux droites parallèles. » The card stays in its rung, in his colour,
  until he moves it.
- **The conclusion « $\dfrac{OM}{OB} = \dfrac{ON}{OC}$ »** (family `conclusion`): « Ta conclusion est une de tes
  données. »
- **Complete:** stamp « CONTRÔLÉ ». The text writes itself: « On sait que $M, O, B$ et $N, O, C$ sont alignés dans le
  même ordre, et que $\dfrac{OM}{OB} = \dfrac{55}{88} = 0{,}625$ et $\dfrac{ON}{OC} = \dfrac{60}{96} = 0{,}625$. Or,
  d'après la réciproque du théorème de Thalès… Donc $(MN) \parallel (BC)$. » This is cut into three cards of at most
  4 lines.

Window 3 opens right after this stamp; goal 2 follows the window.

**VIVRE, goal 2 — « Le Hérisson refusé » (P4, beyond the programme).**

Mme Carvalho: « Le Hérisson est refusé. Écris pourquoi sur sa fiche. »

- The ladder now asks: « On sait que » (order, ratios $0{,}58$ and $0{,}5697…$), « Or » (property), « Donc »
  (conclusion).
- The badge « Hors programme 2020 · au programme en 2028 » sits on the fiche's corner.
- Right: the order, the two DIFFERENT ratios, « la contraposée du théorème de Thalès », « ne sont pas parallèles ».
- « la réciproque… » in the property rung: « La réciproque part de rapports égaux : les tiens sont différents. »
- « le théorème de Thalès »: « Ce théorème part de droites parallèles : c'est ce que tu veux réfuter. »

**Then the run.** Zéro climbs into La Boulonnée, seated at his size. Ilan and Maëlys push; the whistle blows. The cart
runs straight down its 24 m lane to the finish banner. The Requin, re-adjusted, runs straight in the next lane. This is
an animation of 4 s, cut by his click.

**DIRE**

1. « Pour démontrer que deux droites sont parallèles, on cite… »
   - Right: « la réciproque du théorème de Thalès. »
   - Wrong: « le théorème de Thalès ». Reason: « Il sert quand on SAIT que les droites sont parallèles. »
   - Wrong: « le théorème de Pythagore ». Reason: « Il parle d'un triangle rectangle : il n'y en a pas sur la caisse. »
2. « Que faut-il vérifier AVANT de comparer les rapports ? »
   - Right: « Que les points sont alignés dans le même ordre. »
   - Wrong: « Que les droites sont parallèles ». Reason: « C'est ce que tu veux démontrer. »
   - Wrong: « Que $OM < OB$ ». Reason: « La Fusée a $OM = 53{,}3$ et $OB = 65$, la Libellule 40,6 et 56 : rien ne
     l'exige. »

**PRÉVOIR.** A proof is dealt, already written, with ONE rung hidden. « Que doit-on écrire ici ? » (three cards).

- Then « Faire tamponner » on the dealt cart:
  - the Fusée (property hidden);
  - the Banane (order hidden);
  - Tiago's Mini as he built it (mixed order): conclusion hidden; the right card is « on ne peut pas conclure avec la
    réciproque » (window 3 says so);
  - the Tortue (ratios hidden: he types the cross products).

**VARIER**

- **The reverse.** The conclusion is given: « $(MN) \parallel (BC)$ ». He picks the data that make it true, from six
  dealt data cards (three true of the Banane, three of the Requin).
- **The trap — « la preuve sans l'ordre ».** Tiago's fiche for the Mini cites the converse with two equal ratios
  (0,825) and no order. « Faire tamponner » releases the Mini as he built it: it turns. « Sa fiche oublie l'ordre : la
  réciproque ne s'applique pas à n'importe quelle caisse. »
- **Tiago's mistake — family `sens`.** « Les droites sont parallèles d'après le théorème de Thalès, donc
  $\dfrac{OM}{OB} = \dfrac{ON}{OC}$. » « Qu'a fait Tiago ? »
  - Right: « Il a cité le théorème à l'envers : il part de ce qu'il veut prouver. »
  - Wrong: « Il a mal calculé ». Reason: « Il n'a fait aucun calcul. »
  - Wrong: « Rien ». Reason: « Lis sa première phrase : il suppose ce qu'il doit démontrer. »

**ÉCRIRE — the copy (a brevet exercise).** « Sur une caisse, les planches $[RT]$ et $[SU]$ se croisent au boulon $O$ ;
$R, O, T$ et $S, O, U$ sont alignés dans le même ordre (figure sans respecter l'échelle). $OR = 52{,}8$ cm,
$OT = 55$ cm, $OS = 67{,}2$ cm, $OU = 70$ cm. 1) Calcule $\dfrac{OR}{OT}$ et $\dfrac{OS}{OU}$. 2) Démontre que les
essieux $(RS)$ et $(TU)$ sont parallèles. »

- « $\dfrac{OR}{OT} =$ [[0,96]] et $\dfrac{OS}{OU} =$ [[0,96]]. »
- « Les points sont alignés dans le même ordre et les rapports sont égaux ; d'après [[la réciproque du théorème de
  Thalès|le théorème de Thalès|la contraposée du théorème de Thalès]], $(RS)$ [[est parallèle à|n'est pas parallèle
  à]] $(TU)$. »
- **Part 3, marked hors programme:** « Une autre roue $V$ est posée sur la planche rouge avec $OV = 62{,}9$ cm et
  $OW = 66$ cm (même ordre). $\dfrac{OV}{OW} \approx$ [[0,953]] : $(VS)$… » Here the conclusion's choice is between
  « n'est pas parallèle à… d'après la contraposée » and the two others.

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »,
and on its larger right half the BENCH. A bench is a live manipulation of the rule's own unknown, about 770 × 620 px
(founder, 2026-12-11), with its formula line on top, centred. A bench shows; it never marks him, and it is never on the
resume tape.

| Key | Formula | Trap |
| --- | --- | --- |
| `K.ordre` | « $M, O, B$ et $N, O, C$ dans le même ordre » | the right lengths on the wrong side of $O$; a wheel off the plank's line |
| `K.rapports` | $\dfrac{42}{66} = \dfrac{7}{11}$, $\dfrac{49}{77} = \dfrac{7}{11}$ ; $42 \times 77 = 3\,234$, $66 \times 49 = 3\,234$ (one `$…$` per « = ») | differences; two quotients rounded alike |
| `K.preuve` | « On sait que… Or… Donc $(MN) \parallel (BC)$ » | citing the direct theorem; forgetting the order |

**Window 1 — 🔩 « Alignés dans le même ordre ».**

- **Idea:** « Deux droites $(MB)$ et $(NC)$ se coupent en $O$. Avant de comparer des rapports, on vérifie que $M, O, B$
  sont alignés, que $N, O, C$ sont alignés, et qu'ils le sont dans le même ordre : $O$ entre $M$ et $B$ ET entre $N$ et
  $C$ (le papillon). »
- **Method:**
  1. Lis l'ordre dans l'énoncé, pas sur le dessin.
  2. Vérifie que chaque point est sur sa droite.
  3. Même ordre : on peut comparer les rapports.
- **Trap:** « De bonnes longueurs du mauvais côté de $O$ : les droites ne sont pas parallèles. »
- **Au brevet:** the copy of place 1.
- The nested order ($O$ before $M$ and $N$, as in 4e) is named in one line: « C'est l'autre même ordre, celui de la
  4e. »

**Bench 1 — « Le châssis ».**

Top, centred, live: the two orders (« $M, O, B$ » / « $N, O, C$ »), then $\dfrac{OM}{OB}$ and $\dfrac{ON}{OC}$ with
« = » or « ≠ ».

ONE plane at 2,4 px/cm (ruler « 50 cm »): an X chassis whose four wheels he moves.

- **Four wheel handles:** `h.slideOn` on their plank's line `through` $O$. A wheel passes the bolt and the order chip
  changes. Snap 0,5 cm; typed twin.
- **The scissors:** `h.turn` on the blue plank about $O$, from 25° to 155° between the planks. Opening or closing the X
  changes the cart's shape but never whether the axles are parallel: the line stays « = » and the dashed axle lines
  stay parallel or keep meeting.
- **« Pousser »:** a 2 m roll on the bench's floor.

The axle lines are always drawn; when they meet, $P$ is marked.

Cases:

- « La Boulonnée » (55 / 88 / 60 / 96)
- « La roue d'Ilan » (blue front on the rear half)
- « Les deux roues avant à l'arrière » (nested: parallel)
- « La patte décalée » (a toggle moves $M$ 8 cm off the line)

Quests:

- « Serre la roue bleue avant pour que les essieux soient parallèles » ($OM = 55$, $OB = 88$, $OC = 96$ → $ON = 60$, on
  the FRONT half).
- « Ouvre les ciseaux : la caisse reste-t-elle bien réglée ? »

Planks are capped at 100 cm on each side of $O$: at 2,4 px/cm the widest cart is 480 px, inside 770.

**Window 2 — 📏 « Comparer les deux rapports ».**

- **Idea:** « Les points sont alignés dans le même ordre. Si $\dfrac{OM}{OB} = \dfrac{ON}{OC}$, alors $(MN)$ et $(BC)$
  sont parallèles. On compare les deux rapports exactement : en fractions, en quotients exacts, ou par les produits en
  croix $OM \times OC$ et $OB \times ON$. »
- **Method:**
  1. Vérifie l'ordre.
  2. Calcule les deux rapports, chacun sur sa droite.
  3. Égaux exactement : parallèles.
- **Trap:** « Deux quotients arrondis pareil ne sont pas forcément égaux (la Tortue : 0,68 et 0,6848…). Comparer des
  différences ne prouve rien. »
- **Au brevet:** the copy of place 2.

**Bench 2 — « La piste d'essai ».**

Top, centred, live: $\dfrac{OM}{OB}$ ☐ $\dfrac{ON}{OC}$, the exact quotients to 4 decimals, then
$OM \times OC$ ☐ $OB \times ON$, with « = » or « ≠ ».

Two planes:

- **Left, the cart** at 3 px/cm. Its four lengths are set by `h.slideOn` handles along the planks (order kept), or
  typed. The chalk gauge `h.split` is on the red plank, $n$ on a dial.
- **Right, the ramp** at 25 px/m: 24 m → 600 px. « Lâcher » rolls the cart; the path is drawn and stays as a ghost
  for the next try.

Cases:

- « La Banane » (7/11, gauge at $n = 11$)
- « Le Requin » (7/12 against 46/81)
- « La Tortue » (0,68 and 0,6848)
- « La Fusée » (0,82)

Quest: « Règle le Requin pour qu'il roule droit : déplace sa roue bleue avant » ($ON = 35 \times 81 \div 60 = 47{,}25$;
the handle snaps to 0,05 cm, and the typed twin takes two decimals).

**Window 3 — 🏁 « Rédiger la preuve ».**

- **Idea:** « La réciproque du théorème de Thalès : si $M, O, B$ et $N, O, C$ sont alignés dans le même ordre et si
  $\dfrac{OM}{OB} = \dfrac{ON}{OC}$, alors $(MN) \parallel (BC)$. »
- **Method:**
  1. On sait que : l'ordre, puis les deux rapports calculés.
  2. Or : la réciproque du théorème de Thalès.
  3. Donc : $(MN) \parallel (BC)$.
- **Trap:** « Le théorème de Thalès sert dans l'autre sens : il PART de droites parallèles. Sans le même ordre, la
  réciproque ne dit rien. »
- **Au brevet:** the copy of place 3.
- **Last block, framed and marked « Hors programme 2020 · au programme en 2028 »:** « La contraposée : si les points
  sont dans le même ordre et si $\dfrac{OM}{OB} \neq \dfrac{ON}{OC}$, alors $(MN)$ et $(BC)$ ne sont pas parallèles
  (le Hérisson). »

**Bench 3 — « La fiche vivante ».**

Left: a cart figure with letters. Its four wheels move by `h.slideOn` (order free); its lengths are shown and typable.

Right: the proof writes itself, live, from the figure:

- Same order and equal ratios → the réciproque's proof, in three lines.
- Same order and different ratios → the contraposée's proof, under the hors-programme badge.
- Mixed order → « Les points ne sont pas dans le même ordre : la réciproque ne s'applique pas. », with the axle lines
  meeting.
- A wheel off its line (the patte toggle) → « $M$, $O$, $B$ ne sont pas alignés. »

He can also drag any of the proof's cards out of the text. The text then shows the trap cart that the missing card
lets through, drawn beside it, rolling.

Cases: the Boulonnée, the Hérisson, the Mini (mixed), the patte.

**Mistake families** (named in `story.js`, one repair sentence each). The second mistake of a family since the last
repair opens a repair on HIS numbers (A8). Repairs:

- `ordre` — a wheel on the wrong side of $O$. Repair: he carries the wheel across the bolt himself, and the two order
  chips are written side by side.
- `difference` — compares $OB - OM$ with $OC - ON$. Repair: the chalk gauge on the Banane, then ONE choice between
  « $\dfrac{42}{66}$ » and « $66 - 42$ ».
- `arrondi` — compares rounded quotients. Repair: he types the two cross products.
- `sens` — cites the direct theorem to prove a parallel. Repair: two arrows « parallèles → rapports » /
  « rapports → parallèles », and he picks the one his fiche needs.

The other families keep their reason only (`Planned`):

- `aligne` — accepts a point off the line.
- `melange` — a length of one line over a length of the other.
- `inverse` — $\dfrac{OB}{OM}$ against $\dfrac{ON}{OC}$.
- `presque` — « nearly equal is equal ».
- `conclusion` — writes a datum as the conclusion.

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Sur une droite, le point $O$ est entre $M$ et $B$. Dans quel ordre sont-ils ? »
   - Right: « $M, O, B$ ».
   - Wrong: « $O, M, B$ ». Reason: « Ici $M$ serait entre $O$ et $B$. »
   - Wrong: « $M, B, O$ ». Reason: « Ici $B$ serait au milieu. »
   - Topic « Points alignés » (6e), a plain name.
2. « $19 \div 25 =$ ? »
   - Right: 0,76.
   - Wrong: 1,32 ($25 \div 19 \approx 1{,}32$: « Le quotient est retourné. »).
   - Wrong: 6 (« $25 - 19$ : on a soustrait. »).
   - Topic « La division décimale » (6e).
3. « $\dfrac{17}{20}$ et $\dfrac{25{,}5}{30}$ sont-ils égaux ? »
   - Right: « oui » ($17 \times 30 = 510$ and $20 \times 25{,}5 = 510$).
   - Wrong: « non : $20 - 17 = 3$ et $30 - 25{,}5 = 4{,}5$ ». Reason: « On compare des quotients, pas des
     différences. »
   - Topic « Égalité de deux quotients » (4e).
4. « $\dfrac{a}{b} = \dfrac{c}{d}$ revient à… »
   - Right: « $a \times d = b \times c$ ».
   - Wrong: « $a \times c = b \times d$ ». Reason: « On multiplie en croix : le haut de l'un par le bas de l'autre. »
   - Wrong: « $a + d = b + c$ ».
   - Topic « Le produit en croix » (4e).
5. « Dans le papillon, $(MN) \parallel (BC)$, $M, O, B$ et $N, O, C$ alignés : quelle égalité ? »
   - Right: « $\dfrac{OM}{OB} = \dfrac{ON}{OC}$ ».
   - Wrong: « $\dfrac{OM}{OC} = \dfrac{ON}{OB}$ ». Reason: « Chaque rapport reste sur sa droite. »
   - Wrong: « $OM + OB = ON + OC$ ».
   - Topic: a LINK to `thales-configuration-papillon` (built).

Topics 1–4 have no built lesson today: each is a plain name, never a link.

## The last round

1. **The parcel run — five questions:**
   - « Même ordre et $\dfrac{OM}{OB} = \dfrac{ON}{OC}$ : $(MN)$ et $(BC)$ sont… »
     - Right: « parallèles ».
     - Wrong: « sécantes », « on ne peut pas savoir ».
   - « $\dfrac{14{,}4}{30} = 0{,}48$ et $\dfrac{18{,}5}{37} = 0{,}5$, même ordre : »
     - Right: « pas parallèles ».
     - Wrong: « parallèles » (« 0,48 n'est pas 0,5. »), « on ne peut pas savoir ».
   - « $M, O, B$ dans cet ordre ; pour le même ordre, sur l'autre droite : »
     - Right: « $N, O, C$ ».
     - Wrong: « $O, N, C$ », « $N, C, O$ ».
   - « $OM = 30{,}4$, $OB = 38$, $ON = 46$ : $OC$ pour que $(MN) \parallel (BC)$ ? »
     - Right: 57,5.
     - Wrong: 36,8 (the ratio inverted), 53,6 (the same difference added).
   - « Pour prouver que deux droites sont parallèles, on cite… »
     - Right: « la réciproque du théorème de Thalès ».
     - Wrong: « le théorème de Thalès », « le théorème de Pythagore ».
2. **The sort — four sketches « sans respecter l'échelle »**, into two trays « parallèles » / « pas parallèles »:
   - $\dfrac{23}{40} = \dfrac{29{,}9}{52}$, same order (butterfly) → parallèles.
   - $\dfrac{36{,}1}{38} = \dfrac{39{,}9}{42}$, MIXED order → pas parallèles.
   - $\dfrac{29{,}7}{44}$ and $\dfrac{35{,}6}{52}$ ($0{,}675$ against $0{,}6846…$), same order → pas parallèles.
   - $\dfrac{22}{40} = \dfrac{20{,}9}{38}$, both wheels on the far side (the 4e order) → parallèles.

   The sketches are drawn so that they LOOK alike: the mixed one looks parallel and the nested one looks crossed.
3. **The opening problem as a brevet copy:** « La Comète : les planches $[MB]$ et $[NC]$ se croisent au boulon $O$ ;
   $M, O, B$ et $N, O, C$ sont alignés dans le même ordre (figure sans respecter l'échelle). $OM = 44$ cm,
   $OB = 64$ cm, $ON = 66$ cm, $OC = 96$ cm. 1) Calcule $\dfrac{OM}{OB}$ et $\dfrac{ON}{OC}$. 2) Les essieux $(MN)$ et
   $(BC)$ sont-ils parallèles ? Justifie. 3) La Comète roulera-t-elle tout droit ? »
   - « $\dfrac{OM}{OB} =$ [[0,6875]] et $\dfrac{ON}{OC} =$ [[0,6875]]. »
   - « Les points sont alignés dans le même ordre et les rapports sont [[égaux|différents]] ; d'après [[la réciproque du
     théorème de Thalès|le théorème de Thalès]], les essieux [[sont parallèles|ne sont pas parallèles]]. »
   - « La Comète [[roulera tout droit|tournera]]. »

**End card:** his opening answer beside the proved one, « Oui, tout droit ». The Comète then runs down its lane.

## The numbers — all recomputed

**How a cart is built.** $O$ is at the origin; the rear wheels are at $y = r$; forward is $-y$:

- $B = (\sqrt{OB^2 - r^2} ; r)$ and $C = (-\sqrt{OC^2 - r^2} ; r)$.
- $M = -OM \cdot \vec u_{OB}$ on the front half, or $+OM \cdot \vec u_{OB}$ on the rear half. $N$ is placed the same way
  on the blue plank.
- The axle lines meet at $P$; the cart turns about $P$.
- The drift after $s$ metres is $R(1 - \cos(s/R))$, where $R$ is the distance from $P$ to the middle of $[BC]$.

**Opening — La Comète.** $44/64 = 66/96 = 0{,}6875$; $44 \times 96 = 64 \times 66 = 4\,224$; bait differences 20 and 30;
$r = 52$; rear track 118,0 cm, front 81,1 cm, wheelbase 87,8 cm.

**Place 1 — La Boulonnée.**

- $55/88 = 60/96 = 0{,}625$; cross products 5 280; $r = 70$.
- Rear track 119,0 cm, front 74,4 cm, wheelbase 113,75 cm. At 3,2 px/cm: 381 × 364 px; planks 458 and 499 px.
- Seat bar: $38{,}5/88 = 42/96 = 0{,}4375$.
- Ilan's wheel: $N'$ at $(-41{,}1 ; 43{,}8)$, front axle at 95,0°, $P$ at $(-43{,}4 ; 70{,}0)$, radius 0,37 m.
- Both front wheels on the rear halves: parallel.
- Counter-cart $55/88$ with $60/94$: $R = 90$ m, 3,18 m off the line in 24 m.
- A wrong front hole on the Boulonnée: 52 cm → axle lines meet 13,1 m to the side, $R = 13{,}2$ m; 66 cm → 20,7 m on
  the other side, $R = 20{,}7$ m.
- Prévoir:

  | Order | Ratios | Parallel |
  | --- | --- | --- |
  | $M, O, B$ / $N, O, C$ | $25{,}9/35 = 33{,}3/45 = 0{,}74$ | yes |
  | $O, M, B$ / $N, O, C$ | $13{,}6/32 = 18{,}7/44 = 0{,}425$ | no |
  | $O, M, B$ / $O, N, C$ | $17{,}1/36 = 24{,}7/52 = 0{,}475$ | yes |
  | $M, O, B$ / $O, N, C$ | $30{,}6/36 = 28{,}9/34 = 0{,}85$ | no |

- Patte: $41/50 = 61{,}5/75 = 0{,}82$, hub 8 cm off; the axle tilts 3,31°, $R = 11{,}9$ m, 17,0 m off after 24 m.
- Mini: $39{,}6/48 = 36{,}3/44 = 0{,}825$; mixed order: not parallel; same order: parallel.

**Place 2.**

- Banane: $42/66 = 49/77 = 7/11$; on a mark only at $n = 11$ (mark 7) on both planks; differences 24 and 28; cross
  products 3 234.
- Requin: $35/60 = 7/12$ (mark 7 of 12 only) against $46/81 \approx 0{,}5679$ (no mark for $n = 2…12$; 6,81 marks at
  12); cross products 2 835 and 2 760; tilt 0,73°, $R = 59{,}5$ m, 4,78 m off after 24 m.
- Fusée: $53{,}3/65 = 69{,}7/85 = 0{,}82$; cross products 4 530,5.
- Hérisson: $37{,}7/65 = 0{,}58$ against $43{,}3/76 \approx 0{,}5697$; cross products 2 865,2 and 2 814,5; tilt 0,56°,
  $R = 83{,}3$ m, 3,43 m off after 24 m.
- Tortue: $47{,}6/70 = 0{,}68$ against $54{,}1/79 \approx 0{,}68481$ (both round to 0,68); cross products 3 760,4 and
  3 787; tilt 0,231°, $R = 233$ m, 1,23 m off after 24 m (the bales are at 1,5 m), 7,67 m after 60 m.
- Prévoir:

  | Ratios | Parallel | Off the line after 24 m |
  | --- | --- | --- |
  | $56{,}4/60 = 89{,}3/95 = 0{,}94$ | yes | — |
  | $58{,}5/65 = 0{,}9$ against $63/72 = 0{,}875$ | no | over 1,5 m |
  | $29{,}7/55 = 40{,}5/75 = 0{,}54$ | yes | — |
  | $66{,}3/85 = 0{,}78$ against $55{,}1/72 \approx 0{,}7653$ | no | over 1,5 m |

- Grillon: $ON = 46{,}2 \times 95 \div 55 = 79{,}8$; wrong $46{,}2 \times 55 \div 95 \approx 26{,}75$ and
  $95 - 8{,}8 = 86{,}2$.
- Libellule: $40{,}6/56 = 49{,}3/68 = 0{,}725$.

**Place 3.**

- The Boulonnée as above; the trap carts are Ilan's, the patte's, and $55/88$ with $60/94$.
- Copy: $52{,}8/55 = 67{,}2/70 = 0{,}96$; cross products 3 696.
- Part 3: $62{,}9/66 \approx 0{,}953$.

**Benches.**

- Bench 1's quest: $ON = 55 \times 96 \div 88 = 60$.
- Bench 2's quest: $ON = 35 \times 81 \div 60 = 47{,}25$.
- Bench 1's planks are capped at 100 cm each side (480 px).

**Check-up and last round.**

- $17/20 = 25{,}5/30$ (510 = 510); $19 \div 25 = 0{,}76$ (wrong $\approx 1{,}32$, 6).
- Run 2: $14{,}4/30 = 0{,}48$ and $18{,}5/37 = 0{,}5$.
- Run 4: $OC = 46 \times 38 \div 30{,}4 = 57{,}5$; wrong $30{,}4 \times 46 \div 38 = 36{,}8$ and $38 + 46 - 30{,}4 = 53{,}6$.
- Sort: $23/40 = 29{,}9/52$ (same order: parallel); $36{,}1/38 = 39{,}9/42$ (mixed: not); $29{,}7/44 = 0{,}675$ against
  $35{,}6/52 \approx 0{,}6846$ (not); $22/40 = 20{,}9/38$ (nested: parallel).
- Every order claim is checked by building the cart and testing where its axle lines meet.

**No sibling ratio as a key ratio.** The papillon's ratios (0,4; 0,6; 0,7; 0,75; 0,25; 0,3; 0,8; 0,45; 0,9; 0,5; and
the fractions 1/3, 1/8, 2/3, 2/5, 3/4, 3/5, 4/7, …) and the semblables' coefficients are never the ratio of a cart that
is proved parallel. The one 0,9 is a non-parallel prévoir cart's red ratio (against 0,875); it is never proved.

**Collisions (D12).** The script compared every pair of the 34 groups of this page (201 pairs, decimals included) with:

- both sibling banks, through `bank.js › collisions`, with the unit's stories (`storiesOf({ unitOf })`, 2 stories);
- both class tests;
- both siblings' `board/*`, `revision.js` and `deck.js`;
- both sibling design pages (their « Reserved » lists included).

Result: none. It also checks that no pair is used by two objects of this lesson. Separately,
`scripts/lesson-bank-numbers.mjs <papillon | triangles-semblables> --check` on 99 pairs: 99 CLEAR on each.

**What the check MOVED, before this page was written:**

- The first draft's Comète 52 / 80 / 39 / 60 (papillon bench I 42 ; 56 ; 39 ; 52; the semblables' « 60, 80, 90 »).
- Its Boulonnée 55 / 88 / 45 / 72 (the papillon page's « 72 m … 0,45 »).
- Its seat bar at 33 cm (the papillon deck's 33 ; 88).
- Its prévoir sets on 50 / 75 / 100.
- Its patte 32/50 = 48/75 (papillon KIOSK).
- Its Mini 21/60 = 28/80.
- Its Banane 60 / 84 / 50 / 70 (the semblables' bases 60 ; 84).
- Its Requin 40 / 90 / 35 / 75.
- Its Hérisson on 90 / 80.
- Its Tortue's first blue plank (too little drift to see).
- Its Grillon on 80, then on 85 (the semblables page's « 8,55 … 23,85 »).
- Its Libellule 46 / 50 / 69 / 75.
- Its copy 28 / 50 / 42 / 75 (papillon bench).
- Its check-up 16/20 = 28/35 and 11 ÷ 25.
- Its run 18 / 30 / 21 (papillon bench I).
- Its 12/25 against 13/26.

Integer carts collide very often, so most lengths here have one decimal. That is honest for a chassis measured with a
tape: open question 4.

**Reserved for this lesson** (the chapter's two other lessons must not use them):

- The carts: 44 ; 64 ; 66 ; 96 · 55 ; 88 ; 60 ; 96 · 38,5 ; 42 · 60 ; 94 · 25,9 ; 35 ; 33,3 ; 45 · 13,6 ; 32 ;
  18,7 ; 44 · 17,1 ; 36 ; 24,7 ; 52 · 30,6 ; 36 ; 28,9 ; 34 · 41 ; 50 ; 61,5 ; 75 · 39,6 ; 48 ; 36,3 ; 44 · 42 ; 66 ;
  49 ; 77 · 35 ; 60 ; 46 ; 81 ; 47,25 · 53,3 ; 65 ; 69,7 ; 85 · 37,7 ; 65 ; 43,3 ; 76 · 47,6 ; 70 ; 54,1 ; 79 · 56,4 ;
  60 ; 89,3 ; 95 · 58,5 ; 65 ; 63 ; 72 · 29,7 ; 55 ; 40,5 ; 75 · 66,3 ; 85 ; 55,1 ; 72 · 46,2 ; 55 ; 95 ; 79,8 ;
  26,75 ; 86,2 · 40,6 ; 56 ; 49,3 ; 68 · 52,8 ; 55 ; 67,2 ; 70 ; 62,9 ; 66.
- The check-up and last round: 17 ; 20 ; 25,5 ; 30 · 19 ; 25 · 30,4 ; 38 ; 46 ; 57,5 ; 36,8 ; 53,6 · 14,4 ; 30 ;
  18,5 ; 37 · 23 ; 40 ; 29,9 ; 52 · 36,1 ; 38 ; 39,9 ; 42 · 29,7 ; 44 ; 35,6 ; 52 · 22 ; 40 ; 20,9 ; 38.

## The voice

As in the chapter's lessons:

- Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a question's options.
- Every spoken sentence is on screen, at most 150 characters.
- A step waits for the sentence's end; only his gesture cuts it.
- « Bonne réponse ! On repart. » and the wrong reasons are voiced.

`spoken` on `kit2d/spokenMath.js`:

| Written | Said |
| --- | --- |
| « $\dfrac{OM}{OB}$ » | « O M sur O B » |
| « $(MN) \parallel (BC)$ » | « la droite M N est parallèle à la droite B C » |
| « $M, O, B$ » | « M, O, B, dans cet ordre » |
| « $\neq$ » | « n'est pas égal à » |
| « ≈ » | « environ » |
| « $[MB]$ » | « la planche M B » (in the story) / « le segment M B » (in the copies) |

Sentences built on HIS numbers (« Ta roue est à 26,75 cm… ») stay text. Run `generate-voice.mjs --count` first and
report the characters; later passes take `--missing`.

**Sounds:** real CC0 recordings in `public/sounds/soapbox-race/SOURCES.md`, through `src/sound/service.js`:

- wooden wheels on asphalt;
- a ratchet clamp tightened;
- chalk on wood;
- a rubber stamp;
- a cart thudding into hay bales;
- a starting whistle;
- a small crowd clapping at the finish.

The music is « Quiet Study Groove ».

## The walk — `apps/web/e2e/soapbox-race.mjs`, 1366×768

On the model of `giant-game.mjs` and `fire-cadets.mjs`:

- **Every gesture with the real mouse:** a clamp carried across the bolt, a plank tapped, « Pousser », the seat bar,
  the gauge set and $n$ turned, a quotient typed, a stamp carried, « Lâcher », a card into each rung, « Faire
  tamponner », the order row.
- **A wrong try first in each place:** a clamp on the wrong half; the Requin stamped BON; « le théorème de Thalès » in
  the property rung. The walk asserts that the right value is NOT on screen and that HIS value is.
- **The rest of the walk:**
  - the prediction run, then a new case dealt;
  - each copy with one wrong hole, then right;
  - no formula wider than its card;
  - `noCover` on every place;
  - the map as a teacher and as a student;
  - `E2E_RESUME=1` inside each place;
  - the run animation cut by a click;
  - the last round and the end card.

**Presses of the longest answer:**

- « 0,6875 »: six keys.
- « 79,8 »: four keys.
- Place 1's first mission: one drag and one push.
- The Boulonnée's ladder: four cards and two typed quotients.

## The files

**World:** `apps/web/src/lessons/common/gameworld/soapboxRace/`, prefix `ks` (grep: no `ks-` class, no « soapbox »
anywhere in `apps/web/src`), on `kit2d/place.js › placeKit`:

- `SoapboxRace.jsx`, `engine.js`, `art.js`.
- `field.js` — pure geometry: a cart from its lengths and sides; the axle lines and $P$; the roll's path and drift; the
  chalk marks for $n$; whether a point is on a plank's line; the order read from the points.
- `labs.js` — `benchOf`: « Le châssis », « La piste d'essai », « La fiche vivante ».
- `soapboxRace.css`, `soapboxRace.test.js`.
- `places/common.js`, `places/garage.js`, `places/controle.js`, `places/depart.js`.

The library verbs named above are used where they are wired. Until they are, `place.js › carry` and the kit's
`askNumber` and `twin` stand in (risk 8).

**Lesson:** `apps/web/src/lessons/college/3e/espace_geometrie/thales-et-triangles-semblables/reciproque-de-thales/`
(new):

- `lesson.config.js` (the texts above), `lesson.pack.js`, `routes.jsx`, `index.jsx`.
- `world/story.js` (the kit2d STORY with every number of this page) and `world/story.test.js` (its own oracle, the word
  guard, the collision check through `bank.js` with `storiesOf({ unitOf: 'reciproque-de-thales' })`).
- `world/journey.js` (KEYS above), `world/voice.js` on `kit2d/spokenMath.js`.
- `world/knowledge.js`, `revision.js`, `deck.js` and `deck.test.js` (REVISION_PAGE.md).
- `board/`, the class board, on the model of the siblings.

**Then:**

- Registration in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- `npm run generate:lesson-index`.
- The catalogue status `coming_soon` → `available` (and `catalogue.test.js:174-177`, which expects it coming soon).

**Not asked here:** the exercise bank (`content/practice/3e/reciproque-de-thales/`, with its oracle
`scripts/practice-oracle/reciproque-de-thales.mjs`), the class test, and a « Mon labo » atelier. The lesson compiler
(`npm run lesson:build`) writes the first three from a blueprint. When the bank exists, its pairs must be checked
against this page's « Reserved » list.

## The risks

1. **The order mistake is GROSS on a real X chassis.** A wheel on the wrong side of the bolt sends the front rod almost
   lengthwise (95°), and the cart spins on the spot. That is good for the first mission (visible, one gesture), but it
   does not teach the brevet's subtle case, where a sketch « sans respecter l'échelle » hides the order. The subtle
   reading is taught in DIRE 2, PRÉVOIR, the reverse, Tiago's Mini, the copies and the sort. Check by eye that it does
   not feel like a trick.
2. **Asymmetric carts look odd.** The ratios are trivial on a symmetric cart, so the Boulonnée has one replaced plank
   (red 143 cm, blue 156 cm) and the other teams' « caisses folles » are free designs. Say it in the story (M. Lefèvre:
   « la planche bleue vient d'un vieux lit »).
3. **P4 is beyond the programme.** It is lived in place 2 (the Requin, the Hérisson) because the physics shows it
   anyway. It is NAMED only in window 3's last, marked block and in place 3's goal 2. If the founder wants the official
   lesson alone, goal 2 of place 3 and copy 3's part 3 are removed, and the Hérisson in place 2 keeps its verdict
   without the word « contraposée ».
4. **Two planes in place 2** (the bench at 3,6 px/cm, the ramp at 36 px/m): each is framed, with its ruler. The drift
   is drawn at the ramp's scale and never compared to a length on the bench.
5. **A work surface seen from above, Zéro standing at its edge.** Check each place's first screenshot. In the run Zéro
   is seated in the cart: the only place where he is not on foot.
6. **The rolling physics is simplified:** rigid wheels, rolling about where the axle lines meet, no slip, no slope
   effect. That is exact enough for the verdict « straight / turns » and for the side of the turn. The drift numbers
   are the model's, never written to the student as facts about real carts.
7. **The trap-cart engine of place 3.** For each missing datum it must produce a cart that satisfies everything
   written and still turns. There are three such carts here (no order, no alignment, one ratio); a test must prove that
   each satisfies the written data. A rung combination with no designed trap cart answers in words only (`Planned`).
8. **The gesture library is being wired.** `h.slideOn`, `h.split`, `h.slots` and `h.orderRow` may not exist when this
   is built. The world then uses `place.js` and its own small handlers, as the siblings did. It must not invent a
   second version of a verb the library has.
9. **Module 3 is keyed.** The siblings end on a key-less « problem » module. Here P3 is a learning point and gets key 3.
   If the founder prefers the siblings' shape, `demonstration` becomes a problem module and P3's window moves into
   window 2 (open question 2).
10. **Showing the right answer.** A rolling cart shows his error, never the right length. The gauge shows where HIS
    wheel falls. In PRÉVOIR alone the world shows its own result, then deals a new case (A8).

## Open questions for the founder (defaults chosen)

1. **The world:** a soapbox race (« caisses à savon ») whose carts have an X chassis, the butterfly made physical.
   Default: this world.
2. **Three keys, module 3 keyed.** P4 lives inside key 3's window, in a marked block. Default: three keys, P4 inside
   `demonstration`.
3. **P4 (contraposée, hors programme 2020)** is lived and written. Default: kept, marked, last.
4. **Lengths with one decimal** in most carts (integers collided with the chapter almost everywhere). Default: one
   decimal; the hook and the team cart stay whole.
5. **The gross order mistake on a real chassis** (risk 1). Default: kept as the first mission; the subtle reading is
   taught in the beats that follow.
