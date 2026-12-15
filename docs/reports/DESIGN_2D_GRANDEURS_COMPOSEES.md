# 2D design — `grandeurs-composees` on its own world « Les jeunes sapeurs-pompiers » (`fire-cadets`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`grandeurs-composees-nums.mjs`, « every line ok »), then checked adversarially the
same evening by an independent script (`grandeurs-composees-check.mjs`, exact fractions, and the bank's lines read with
`kit/authoring/test/bank.js › linesWithBoth`, as `collisions()` does): ten pairs that sat on one line of the bank were
replaced, see « Collisions »; `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
tunable lesson moved onto kit2d, `etendue-d-une-serie` (`gameworld/orchardDay/`, its `world/story.js`, `voice.js`,
`labs.js`), and `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`) for a world built from a design page.
Today the lesson plays « Le centre aquatique » on `tunable-world` (`world/places.js`, kind `rate`): its learning is kept,
its world is not — the swimming pool is another lesson's story.

## The brief — each skill and where it is taught

| Learning point                                                                    | Key (id kept)                        | Place                 |
| --------------------------------------------------------------------------------- | ------------------------------------ | --------------------- |
| P1 — a speed, a flow, a mass per volume: one measure divided by another, its unit | `composee` « Une grandeur quotient » | 1. La grande échelle  |
| P2 — a distance, a duration or a volume found from a compound quantity            | `mesure` « Retrouver une mesure »    | 2. La citerne         |
| P3 — a result checked by its units                                                | `unites` « Les unités vérifient »    | 3. Le tableau aimanté |

The three keys, their order and their ids stay (`world/places.js › K`, `world/yard.js › K`, `knowledge.js ›
CARDS.ofKey`): THREE places, one per key (A4bis: multiply and divide are the two directions of ONE relation, lived with
ONE gesture in place 2; the mean speed of a trip in two parts is a trap, not a stage). The modules of
`lesson.config.js` keep their ids and numbers (00 échauffement, 01–03 the places, 04 fiche, 05 défi brevet, 06
évaluation); titles and descriptions are rewritten in `lesson.blueprint.mjs` (its `flat` part — `lesson.config.js` is
GENERATED). Out of scope, as today: conversions of compound units (the next lesson); a duration is never converted
here except « 2 h = 120 min » given ready on a magnet (place 3's trap).

**What the lesson must make him LIVE, then state** (A7 inventory — nothing stated before its place):

| Definition / word / notation                             | Lived in                                   | Stated in |
| -------------------------------------------------------- | ------------------------------------------ | --------- |
| « vitesse » = distance ÷ durée, « m/s » read « par »     | place 1, goal 1 (the ladder)               | window 1  |
| « débit » = volume ÷ durée, « L/min »                    | place 1, goal 2 (the hose)                 | window 1  |
| « masse volumique » = masse ÷ volume, « kg/L »           | place 1, goal 3 (the sandbag)              | window 1  |
| « grandeur composée » (the word)                         | said by the sergeant at the end of place 1 | window 1  |
| $V = D \times t$, $t = V \div D$ (and $d = v \times t$…) | place 2, goals 1 and 2                     | window 2  |
| « vitesse moyenne » = total distance ÷ total duration    | place 2, VARIER trap                       | window 2  |
| units that multiply, divide and cancel like numbers      | place 3, goals 1 and 2                     | window 3  |
| « cohérent » (a result whose unit is the one asked)      | place 3, DIRE 2 and trap                   | window 3  |

## The story — its own, logical

Saturday morning at the town's fire station: the section of **jeunes sapeurs-pompiers** (JSP — a real activity of
11–18 year-olds in France, every Wednesday or Saturday) trains for its yearly drill. No fire, no emergency: an exercise
in the station's yard. Everything is MEASURED before the drill: how fast the big ladder rises, how much the hose gives,
how heavy the sandbags are, how long the tank lasts.

- **Zéro** is the section's new cadet. In every place he walks (on foot, at his standing size beside the trucks; he
  never rides in a truck). The ride between two places is the kit's (A20, Ligne Express's road and bike, pure play):
  place 1 is the station's yard, place 2 the town's drill ground (« le terrain de manœuvre ») across town, place 3
  the station's training room — so each ride really crosses the town.
- **People:** Sergente Agathe Morel (the JSP's instructor, who sets the goals), Clara and Yanis (two cadets of 14),
  Théo (the cadet whose mistakes are discussed). None of these names is in this lesson's bank (Inès, Sacha, Malo,
  Zoé, Noa, Tom) or in its old story (Noé, Jade, Lina).
- **Words before the first window:** « grande échelle », « lance » (the hose's nozzle), « bâche » (the drill's open
  tank), « citerne » (the truck's tank), « dévidoir » (the hose reel), « nacelle », « sac de sable ». Each is drawn
  and named on screen before a sentence uses it.
- No money, no brand, no siren, no flame. The trucks are red, the decor pale (A2): the station's walls in soft
  sand and pale grey, the yard's ground pale; only Zéro, the handles, the water and the numbers are saturated.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural,
automata museum, pyramids and the Nile, treetop park, swimming pool, school fair, shared garden, film club, juice bar,
canal lock and market, print workshop, hike to a lake, tower's lifts. **The bank** speaks of cyclists, trains, a snail,
honey, a shower, a fountain, a garden hose, an escalator, a gutter, an aquarium, a bathtub, a trough, a sink, iron,
copper, glass, ice, aluminium and water meters before watering: none of its fifty situations is told here, and none
of its pairs of numbers is used (the script checks it, below).

## The opening question

**Asked at the start, by instinct, nothing judged:** « Au début de l'exercice, la citerne du camion contient 3 200 L.
Une lance branchée sur elle verse 1 200 L en 3 minutes. Combien de temps la lance peut-elle arroser avant que la
citerne soit vide ? » Answers (shuffled): « 8 minutes », « 5 minutes » (the 1 200 L taken away first), « environ
2,7 minutes » ($3\,200 \div 1\,200$, the time forgotten). The first wording (« a versé… La citerne contient… ») let
« contient » be read as what is LEFT after the 1 200 L, which made 11 min a right answer: rewritten.

**Proved at the end** as a brevet copy (last round, part 3): $1\,200 \div 3 = 400$ L/min, then
$3\,200 \div 400 = 8$ min, and the units $\text{L} \div \dfrac{\text{L}}{\text{min}} = \text{min}$. His opening answer
is shown beside the proved one.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue, the trucks a
  soft red with dark outlines only on their handles.
- The formula line is at the top, centred, in KaTeX; it writes what his hands did (« 16 morceaux de 1,5 m = 24 m »,
  « $300 \times 6 = 1\,800$ »).
- **The world judges.** A number he sets is RUN: the ladder climbs, the pieces stack, the pump turns, the magnets
  cancel. What he set stays on screen (his piece, his level, his magnet).
- A card's formula fits the card: a chain is cut into one `$…$` per « = ». Formulas are read through
  `kit2d/spokenMath.js` (« m/s » is « mètres par seconde », see the voice).
- A number is typed (a caret in the field, « ⌨ tape le nombre »); a drag may set it too, and both write the same
  field. A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A
  prediction is run, then a new case is dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole**: a number asked twice is a hole twice. A test checks it for
  the four copies.
- A drop is accepted anywhere on the object he sees; a refused piece glides back. Every drag is magnetic (strong snap)
  and has a typed or a click alternative: no fine motor skill is the obstacle.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place** (A4), each on its own object with its own gesture:

| Place                 | Unknown                                                          | Gesture (library name)                                                                                                                                     | Object                                                 |
| --------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 1. La grande échelle  | the amount for ONE unit (the quotient) and its unit              | **stack copies of one piece**: drag the height of ONE piece, the world stacks it n times; **drag a tile into a slot** (unit tiles onto the fraction label) | the ladder, the bâche, the sandbag on the scale        |
| 2. La citerne         | the OTHER measure: a volume / a distance / a mass, or a duration | **turn a dial** (the pump's timer, snapping to whole minutes); in PRÉVOIR **drag along a ruler** (the flag on the road)                                    | the truck's tank in minute-slices, the bâche, the road |
| 3. Le tableau aimanté | the UNIT of a calculation's result                               | **flip a card** (tap a magnet: its top and bottom swap, ÷ becomes ×), **drop a piece onto its twin** (two equal units, one up one down, cancel)            | the instructor's magnetic whiteboard                   |

No-copy test: the ladder's stacked pieces, the timed tank and the magnet board cannot be moved to another lesson by
changing numbers and nouns: each shows THIS lesson's « per one unit ». Against the chapter (`volume-boule-et-
assemblages`: a volume; `conversions-grandeurs-composees`: a unit converted) no row shares (unknown, gesture). The
two other lessons are being redesigned at the same time: their designers' tables must be compared with this one
before either is built.

## Place 1 — « La grande échelle » (`echelle`, module 1, key `composee`)

**The unknown:** how much for ONE second, ONE minute, ONE litre — and the unit that says it.

**Arrival:** Zéro walks into the yard; the ladder truck is parked along the right side of the screen, its ladder
folded. The sergeant stands at the control desk.

**The scene:** the ladder truck seen from the side, the ladder rising VERTICALLY along the right edge (0 to 30 m,
20 px per metre, a long mark every 5 m: the height is the scene's vertical axis). Positions (scene 960 × 712): the
formula line in the top 44 px; the ladder's foot at y = 690, x = 880, its 30 m top at y = 90; the stacking column
x = 770–830, the same scale, room up to 32 m (y = 50) so the over-high stack of 2 m pieces is seen; the control desk
x = 560–700 at the ground with its lever (a grip 60 × 90 px) and the stopwatch (r = 50 px). At its foot, the control desk: ONE
lever and a big stopwatch. Left of the ladder, empty: the column where pieces will be stacked. Later, the drill's
transparent bâche (graduated in litres) and a platform scale come in from the left with Clara and Yanis.

**VIVRE, goal 1 — « Chronométrer l'échelle »** (first mission, A5: one handle, no card but Zéro's). The ladder rises
under his eyes for 3 s and stops: « À toi : tiens le levier. » He HOLDS the lever (press and hold): the ladder rises
at a steady 1,5 m/s, the stopwatch runs, the height is written at the ladder's top (« 7,5 m »); he lets go, it stops;
he can rise again to 30 m (20 s), then fold it (a tap). A dotted chip shows the gesture once.

Then the sergeant: « Test officiel : 16 secondes. » The ladder rises 16 s: 24 m. « De combien monte-t-elle en UNE
seconde ? » A piece « 1 s » appears at the ladder's foot, its top a handle. He drags its top (snap 0,5 m; finer by
typing, 0,1 m): the world stacks 16 copies of HIS piece up the column, beside the ladder.

- His piece 2 m: the 16 pieces climb to 32 m, above the ladder's top: « 16 morceaux de 2 m montent à 32 m : plus haut
  que l'échelle. » The pieces stay; he adjusts.
- His piece 1 m: 16 m: « 16 morceaux de 1 m s'arrêtent à 16 m : l'échelle est montée plus haut. »
- 1,5 m: the 16 pieces fit the ladder exactly, a click, the line writes $24 \div 16 = 1{,}5$ : « 1,5 m à chaque
  seconde ».
- **The unit:** two tiles « m » and « s » lie on the desk; a fraction label hangs on the stack, « 1,5 $\frac{?}{?}$ ».
  He drags each tile into a slot. « s » on top, « m » below: « Ton étiquette dit des secondes pour un mètre : ta pièce
  n'est pas une durée, c'est une hauteur. » The tiles stay; he swaps them (a drag). « m » over « s »: « 1,5 m/s, un
  virgule cinq mètre par seconde ».

**VIVRE, goal 2 — « La lance »** (Clara). The hose fills the empty bâche (0 to 1 000 L, vertical, 0,5 px per litre);
the stopwatch runs in minutes (played fast, a minute a second): 5 min, 750 L. « Combien de litres en UNE minute ? »
The same gesture on THIS object: he drags the level of a one-minute slice (snap 10 L, typed first: 5 px a step) in a measuring cup beside the
bâche; the world stacks 5 copies of HIS slice in a ghost column beside the water. The bâche stands x = 200–420,
bottom y = 690, 1 000 L at y = 190; the cup x = 470–540, its level handle a 60 × 24 px grip.

- 100 L: the 5 slices reach 500 L: « Tes 5 tranches s'arrêtent à 500 L : la bâche en a reçu plus. »
- 200 L: 1 000 L: « Tes 5 tranches montent à 1 000 L, au-dessus de l'eau : la bâche en a reçu moins. » (1 000 L is
  exactly the bâche's brim, so « débordent » would have been false.)
- 150 L: they fit. Tiles « L » and « min »: « 150 L/min ». The word « débit » is said by Clara: « C'est le débit de la
  lance. »

**VIVRE, goal 3 — « Les sacs de sable »** (Yanis). A sandbag of 20 L on the platform scale: 32 kg. Beside it a
jerrycan of 20 L of water: 20 kg. « Combien pèse UN litre de sable ? » The same gesture again, on the scale: a one-litre scoop hangs under a spring balance on the desk (x = 140,
0 to 3 kg, 100 px per kg); he drags the scoop down, the spring stretches (snap 0,1 kg = 10 px, typed twin beside it);
« Verser 20 fois » pours 20 of HIS scoops into an empty bag on the platform scale, whose needle shows their mass. 1,5 kg: « 20 litres de ton
sable pèseraient 30 kg : la balance montre 32 kg. » 1,6: it matches; the tiles « kg » and « L »: 1,6 kg/L. The water:
1 kg/L, found by him the same way. Yanis: « Litre pour litre, le sable est plus lourd que l'eau. » The sergeant names
it: « La masse d'un litre : sa masse volumique. Une vitesse, un débit, une masse volumique : on divise une mesure par
une autre. Ce sont des grandeurs composées. »

**DIRE**

1. « Pour la vitesse de l'échelle, on a calculé… » Right: « la hauteur divisée par la durée : $24 \div 16$. » Wrong:
   « la durée divisée par la hauteur : $16 \div 24$. » (« $16 \div 24 \approx 0{,}67$ : ce sont des secondes pour un
   mètre, pas des mètres en une seconde. »), « la hauteur moins la durée : $24 - 16$. » (« Des mètres moins des
   secondes : 8 ne mesure rien de l'échelle. »).
2. « 150 L/min, cela veut dire… » Right: « 150 litres à chaque minute. » Wrong: « 150 minutes pour un litre. »
   (« 150 minutes pour un litre : la lance a pourtant versé 750 L en 5 minutes. »), « 150 litres en tout. » (« La bâche a reçu 750 L en
   tout. »).

**PRÉVOIR.** The nacelle (the ladder's basket) rises 18 m in 24 s. First, by eye: « Plus ou moins de 1 m chaque
seconde ? » (two buttons; judged after). Then he types the speed; the nacelle is run: 24 copies of HIS one-second
piece stack beside it, then the true run (0,75 m/s). « Pourquoi moins de 1 ? » — « 18 m pour 24 s : moins d'un mètre
pour chaque seconde. » Cases dealt after it, each run the same way on its own object: the motor-pump, 1 750 L in 7 min
→ 250 L/min · the hose reel unrolls 75 m of hose in 15 s → 5 m/s · a 10 L bucket of concrete weighs 24 kg → 2,4 kg/L.

**VARIER**

- **The reverse** (Clara): « Ma petite lance débite 140 L/min. Quelles mesures le prouvent ? » Three slips to carry to
  the label: « 560 L en 4 min » (right); « 140 L en 4 min » (« En 4 min, 140 L : 35 litres chaque minute. »);
  « 640 L en 4 min » (« 160 litres chaque minute. »). A wrong slip stays on the label, crossed.
- **The trap — « plus long, plus vite ? »:** Théo: « Hier l'échelle est montée de 9 m en 6 s, aujourd'hui de 27 m en
  18 s : elle va trois fois plus vite. » He runs both (6 then 18 of HIS one-second pieces). Choice: « Même vitesse : la
  hauteur et la durée ont été multipliées par 3 ensemble. » (right) ; « Plus vite : 27 est plus grand que 9. » (« 27 m,
  mais aussi trois fois plus de secondes : compare tes pièces d'une seconde. ») ; « Moins vite : elle a mis plus
  longtemps. » (« Plus longtemps, mais aussi plus haut : compare tes pièces d'une seconde. »).
- **Théo's mistake** (family `envers`): « Débit de la lance : $5 \div 750 \approx 0{,}007$ L/min. » « Qu'a-t-il
  fait ? » Right: « Il a divisé la durée par le volume. » Wrong: « Il a oublié de multiplier. » (« Un débit est un
  quotient : on divise. »), « Rien : c'est juste. » (« 0,007 L chaque minute : la bâche ne serait jamais remplie en
  5 min. »). Then he corrects it: types 150.

**ÉCRIRE — the copy.** « Au centre de secours, la motopompe remplit une bâche : en 4 minutes, son compteur avance de
1 400 L. Un seau de 25 L de gravier a une masse de 45 kg. 1) Calcule le débit de la motopompe. 2) Calcule la masse
volumique du gravier. 3) Le sable des sacs a une masse volumique de 1,6 kg/L : litre pour litre, lequel est le plus
lourd ? »

- « Débit : 1 400 ÷ 4 = [[350]] [[L/min|min/L|L·min]] »
- « Masse volumique : 45 ÷ 25 = [[1,8]] [[kg/L|L/kg|kg·L]] »
- « Un litre de gravier pèse [[1,8]] kg : le gravier est [[plus|moins]] lourd que le sable. »

## Place 2 — « La citerne » (`citerne`, module 2, key `mesure`)

**The unknown:** the other measure — what is poured in a given time (multiply), or the time a volume takes (divide).

**Arrival:** the kit's ride ends at the town's drill ground; Zéro gets off and walks to the fourgon-pompe, parked on
the left, its tank shown in section, beside the drill's bâche.

**The scene:** the fourgon's tank in section, VERTICAL on the left (3 000 L, 560 px: one minute's slice of 300 L is
56 px, ten slices drawn as faint lines); a hose from it to the drill's bâche on the right (2 100 L, the same scale, so
a slice that leaves the tank arrives as a slice of the same height). Between them, on the pump, the big TIMER dial
(0 to 10 minutes — the tank holds exactly 10 slices, so the pump can never be asked to run dry; 36° per minute) and its
handle. The pump's plate: « 300 L/min ». Positions: the tank x = 40–240, its bottom at y = 690, top at y = 130; the
bâche x = 640–920, bottom y = 690, brim y = 298 (392 px), 60 px of free yard above it for the overflow; the dial's
centre (440, 520), r = 100 px, its handle a 44 px knob on the rim; the typed field under the dial.

**VIVRE, goal 1 — « Combien après 6 minutes ? »** (Clara). He turns the timer's handle (it snaps to whole minutes; a
typed field beside it does the same); the pump runs HIS minutes: one slice leaves the tank per minute, flies along the
hose and lands in the bâche; the counter writes « 1 min : 300 L », « 2 min : 600 L »… Free play first (he can turn it
back: the slices return). Clara: « Combien de litres dans la bâche après 6 minutes ? » He types it, then the pump
runs 6 minutes.

- He types 50 or 306: the pump runs 6 min, the bâche holds 6 slices, his number is written beside the level:
  « Ton nombre est sous ce que la pompe verse en une seule minute. » / « 306 L : six minutes donneraient à peine plus
  qu'une seule. » Any other number: « Ton nombre est sous le niveau de l'eau. » / « … au-dessus du niveau de l'eau. »
  This is a prediction (the run shows the level): after a wrong one a new case is dealt, « Et après 4 minutes ? »
  (1 200 L), judged the same way.
- 1 800: « 6 tranches de 300 L : $300 \times 6 = 1\,800$. »

**VIVRE, goal 2 — « Remplir la bâche juste »** (the sergeant). The bâche is emptied: « Elle contient 2 100 L. Règle la
minuterie pour la remplir juste. » He sets the dial (or types the minutes); the pump runs HIS time.

- 6 min (or any fewer): « Après 6 minutes, la bâche n'est pas pleine. » (no amount said beyond what the level shows.)
- 8 min (or any more, up to 10): the bâche overflows, water runs on the ground: « Après 8 minutes, la bâche déborde. »
- 7 min: full to the brim. The line writes « combien de tranches de 300 L dans 2 100 L ? » $2\,100 \div 300 = 7$.

**DIRE**

1. « Pour le volume versé en 6 minutes, on… » Right: « multiplie le débit par la durée : $300 \times 6$. » Wrong:
   « divise : $300 \div 6$. » (« 50 L : moins que ce que la pompe verse en une seule minute. »), « ajoute :
   $300 + 6$. » (« Six minutes de pompe donneraient presque autant qu'une seule. »).
2. « Pour la durée qui remplit 2 100 L, on… » Right: « cherche combien de fois 300 L dans 2 100 L : $2\,100 \div 300$. »
   Wrong: « multiplie : $2\,100 \times 300$. » (« 630 000 minutes : plus d'une année de pompage pour une bâche. »),
   « divise $300 \div 2\,100$. » (« Moins d'une minute : en une minute la pompe verse déjà 300 L, pas 2 100. »).

**PRÉVOIR.** The fourgon leaves the drill ground to refill at the station. The road is drawn HORIZONTALLY across the
scene, graduated in kilometres (0 to 6 km, 150 px per km: x = 30 to 930, y = 560). « Le fourgon roule à 700 m chaque
minute (700 m/min). Où sera-t-il après 6 minutes ? » First, by eye: he drags a flag along the road (drag along a
ruler, snap 100 m = 15 px) — « plus ou moins de 4 km ? » is read from his flag. Then he types the distance; the
fourgon is run 6 minutes, one 700 m segment per minute, and stops at 4 200 m, beside his flag (both stay).
« Pourquoi ? » — « 6 fois 700 m. » Cases dealt after it, each on its own object: 3 500 m of road at 700 m/min → 5 min
(the fourgon runs HIS minutes) · a bucket of 15 L of concrete at 2,4 kg/L → 36 kg (the scale) · the ladder at
1,5 m/s to a window at 27 m → 18 s (the ladder runs HIS seconds).

**VARIER**

- **The reverse** (Clara): « Je veux remplir la bâche de 2 100 L en 5 minutes. Quel débit faut-il régler ? » The
  pump's plate becomes a knob he types or turns (snap 10 L/min); 5 minutes are run with HIS débit: under, over, or
  full at 420 L/min.
- **The trap — the mean speed** (the drive back): « Le fourgon roule 6 min à 750 m/min en ville, puis 2 min à
  1 350 m/min sur la rocade. » The road is redrawn for the trip, 0 to 9 km at 100 px per km (x = 30 to 930), the
  station at 7,2 km. He first finds each part on the road (he types 4 500 and 2 700; each segment is run), then the
  total, 7 200 m in 8 min. Théo: « Vitesse moyenne : $(750 + 1\,350) \div 2 = 1\,050$ m/min. » « Qu'en dis-tu ? »
  The world runs Théo's answer: a ghost fourgon at 1 050 m/min for 8 min reaches 8 400 m, past the station. Right:
  « La vitesse moyenne, c'est la distance totale divisée par la durée totale. » Wrong: « Théo a raison. » (« À
  1 050 m/min pendant 8 min, le fourgon dépasse la caserne. »), « Il faut ajouter : 2 100 m/min. » (« Ce serait plus
  vite que chaque partie du trajet. »). Then he types the mean speed (900).
- **Théo's mistake** (family `multiplie-divise`): « Masse d'un sac de 25 L de sable à 1,6 kg/L :
  $25 \div 1{,}6 \approx 15{,}6$ kg. » Right: « Chaque litre pèse 1,6 kg : il fallait multiplier. » Wrong: « Il fallait
  diviser 1,6 par 25. » (« Un sac de 25 L pèserait moins qu'un seul litre. »), « Rien. » (« Le sac de 20 L pesait déjà
  32 kg. »). He corrects it: 40 kg, put on the scale.

**ÉCRIRE — the copy.** « La grande bâche du terrain est un pavé droit de 30 dm sur 20 dm sur 6 dm (1 dm³ = 1 L). Une
motopompe de 400 L/min la remplit. 1) Calcule le volume de la bâche en litres. 2) Combien de minutes faut-il pour la
remplir ? 3) Après 6 minutes, la bâche est-elle pleine ? »

- « Volume : 30 × 20 × 6 = [[3600]] L »
- « Durée : [[3600]] ÷ 400 = [[9]] min »
- « En 6 min : 400 × 6 = [[2400]] L, la bâche [[n'est pas|est]] pleine. »

(This is the drill ground's GREAT bâche, not the 2 100 L one of the goals: the copy names it « la grande bâche ».)

## Place 3 — « Le tableau aimanté » (`tableau`, module 3, key `unites`)

**The unknown:** the unit of a calculation's result — and so whether the calculation can give what is asked.

**Arrival:** the kit's ride ends at the station; Zéro walks into the training room. The sergeant's whiteboard fills
the scene; she writes the cadets' calculations with MAGNETS (one per number with its unit, one per operation).

**The scene:** the whiteboard (pale, thin grid) over the whole scene, a calculation in big magnets in its middle: each
unit magnet is a small fraction card (« m » over « s » for m/s; a plain « s » sits over an invisible « 1 »). Under it,
the result tag « = … ? » and its unit slot; on the left edge, the tray of spare unit magnets (m, s, L, min, kg, h, m/s,
L/min, kg/L, m/min, L², m²/min…). Positions: the tray x = 20–130 (magnets 90 × 56 px, two columns if needed); the
calculation's row centred at y = 300 in x = 160–940, each number magnet 150 × 70 px with its unit card 90 × 110 px
under it, the operation magnet 64 × 64 px; the board's fraction of units at y = 440; the result tag at y = 600.

**VIVRE, goal 1 — « Les aimants qui s'annulent ».**

1. « $1{,}5$ m/s × $16$ s » (place 1's ladder). The board writes the units as one fraction: $\dfrac{\text{m}}{\text{s}}
   \times \text{s}$. He drops the « s » of the bottom onto the « s » of the top (drop a piece onto its twin): they
   click and both fade. What remains, « m », he carries to the result tag: « 24 m : une hauteur. » Dropping « m » onto
   « s »: refused, glides back: « m et s ne sont pas la même unité : ils ne s'annulent pas. »
2. « $2\,100$ L ÷ $300$ L/min » (place 2's bâche). A division: he must first FLIP the L/min magnet (tap it: it turns
   over, « min » over « L », and the ÷ magnet turns into ×). Trying to cancel before flipping: « Dans une division,
   retourne d'abord l'aimant qui divise. » Then « L » onto « L »: « min » remains: « 7 min : une durée. »

**VIVRE, goal 2 — « Le calcul de Théo ».** Théo wrote for the same bâche « $2\,100$ L × $300$ L/min ». He tries to
cancel: both « L » are on top: refused, « Deux L en haut ne s'annulent pas : ils se multiplient. » The board writes
what is left, $\dfrac{\text{L}^2}{\text{min}}$; the sergeant: « Des litres au carré par minute : aucune durée ne
s'écrit ainsi. Ce calcul n'est pas cohérent. »

**DIRE**

1. « Pourquoi les litres disparaissent-ils dans $2\,100$ L ÷ $300$ L/min ? » Right: « Diviser par L/min, c'est
   multiplier par min/L : un L en haut, un L en bas. » Wrong: « On enlève toujours la première unité. » (« Dans
   $1{,}5$ m/s × $16$ s, ce sont les secondes qui sont parties. »), « Les litres sont écrits deux fois. » (« Dans le
   calcul de Théo aussi, et ils restent : L². »).
2. « On cherche une durée. Le calcul est cohérent si son résultat est en… » Right: « une unité de durée : s, min,
   h. » Wrong: « n'importe quelle unité, si le nombre est juste. » (« 630 000 L²/min n'est pas une durée, même
   calculé sans erreur. »), « la même unité que le premier nombre. » (« $2\,100$ L ÷ $300$ L/min commence par des
   litres et donne des minutes. »).

**PRÉVOIR.** A calculation on the board; first, by eye: « Une durée, une masse, une distance, un volume ou une
vitesse ? » (five cards — a case below gives a speed; his pick stays). Then he places the result's unit magnet from the tray; the board runs it: flip if needed,
twins cancel by themselves, the remaining unit lights beside his. A new calculation is dealt. Cases: $48$ kg ÷
$2{,}4$ kg/L → L · $900$ m/min × $7$ min → m · $4\,200$ m ÷ $6$ min → m/min · $1{,}6$ kg/L × $30$ L → kg.

**VARIER**

- **The reverse:** « Compose un calcul qui donne des minutes, avec l'aimant $1\,500$ L et l'aimant $300$ L/min. » He
  lays the two magnets and an operation (× or ÷) in the slots; the board cancels what it can: « × » leaves L²/min
  (« pas une durée »); « $300$ L/min ÷ $1\,500$ L » leaves « 1/min » (« par minute : pas une durée »); « $1\,500$ L ÷
  $300$ L/min » gives min, and he types 5.
- **The trap — two units of time:** Théo: « La motopompe, branchée sur la rivière, tourne 2 h à 300 L/min : $300 \times 2 = 600$ L. » He tries to
  cancel « min » with « h »: refused, « min et h ne sont pas la même unité. » Choice: « Il faut d'abord écrire 2 h en
  minutes. » (right) ; « C'est juste : 600 L. » (« Les unités ne se sont pas annulées : 600 n'est pas en litres. ») ;
  « Il faut diviser. » (« Diviser ne fera pas partir les heures. »). The tray offers the ready magnet « 120 min »
  (2 h = 120 min, given); he swaps it in; min cancels; he types $300 \times 120 = 36\,000$ L.
- **Théo's mistake** (family `envers`, on a duration): « Durée pour verser 1 350 L à 150 L/min : $150 \div 1\,350$. »
  He builds it with magnets: what is left is « 1/min ». Right: « Son résultat serait "par minute", pas des minutes : il
  a divisé à l'envers. » Wrong: « Il fallait multiplier. » (« × laisserait des L²/min. »), « C'est juste. » (« Le
  résultat n'est pas en minutes. »). He corrects: $1\,350 \div 150 = 9$ min.

**ÉCRIRE — the copy.** « Le fourgon doit parcourir 4 500 m à 750 m/min. Pour calculer la durée du trajet, Théo écrit
4 500 × 750. 1) Quelle est l'unité de son résultat ? 2) Ce calcul peut-il donner une durée ? 3) Écris le bon calcul et
conclus. »

- « Unité : m × m/min = [[m²/min|min|m]] »
- « Ce n'est pas une durée : il faut [[diviser|multiplier|ajouter]]. »
- « 4 500 ÷ 750 = [[6]] : le trajet dure [[6]] min. »

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »
(a brevet example), each card four lines at most. Take today's wording (`world/knowledge.js › LESSON_KNOWLEDGE`, the
memos `rule / hook / trap / exam`), its examples rewritten on THIS story's numbers. Every window opens with its BENCH
over the larger half (A16, `rule-window-bigger-live-lab`): about 770 × 620 px, `kit2d/bench.js`, the world's
`labs.js › benchOf`, proved by `src/test/benchProof.js`. A bench never marks him; it is never on the resume tape.

| Key        | Formula (cut per « = »)                                                                                                      | Trap                                                                     |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `composee` | $v = \dfrac{d}{t}$ · $D = \dfrac{V}{t}$ · $\rho = \dfrac{m}{V}$ ; $\dfrac{24 \text{ m}}{16 \text{ s}}$ $= 1{,}5 \text{ m/s}$ | $16 \div 24$ divides the wrong way: seconds per metre, s/m               |
| `mesure`   | $V = D \times t$ · $t = V \div D$ ; $300 \times 6 = 1\,800$ · $2\,100 \div 300 = 7$                                          | multiplying for a duration; the mean of two speeds is not the mean speed |
| `unites`   | $\text{L} \div \dfrac{\text{L}}{\text{min}}$ $= \text{L} \times \dfrac{\text{min}}{\text{L}}$ $= \text{min}$                 | a calculation done without error can still be incoherent (L²/min)        |

**Bench 1 — « L'échelle et ses pièces » (`composee`).** The lesson's own object: a vertical ladder (or, by a case, the
bâche or the scale), two fields typed or dragged: the measure on top (height 1–30 m, step 0,5; volume 50–1 000 L;
mass 1–60 kg) and the measure below (duration 1–30 s / 1–10 min; volume 1–30 L). He drags the height of ONE piece;
the bench stacks it as many times as the measure below, and the formula line follows live: « $24 \div 16 = 1{,}5$ m/s ».
Two unit tiles to drop in the label: the wrong way round, the label reads « s/m » and the bench draws the reversed
piece (« 0,67 s pour chaque mètre »). Ready cases: « 24 m en 16 s » · « 750 L en 5 min » · « 32 kg pour 20 L » · the trap « 16 ÷ 24 ? » · « 9 m en 6 s » (the same speed). Challenges: « Règle une montée à 2 m/s qui dure plus de
10 s » (e.g. 24 m in 12 s) · « Fais un débit de 125 L/min » (e.g. 375 L in 3 min). The bench's ladder is drawn to fit
its 620 px (scale = 560 px ÷ the larger of the height and the stack), frozen while his hand is on a handle.

**Bench 2 — « La minuterie » (`mesure`).** The tank in minute-slices and the bâche, both vertical, the same scale; a
switch « Je connais : la durée | le volume ». Fields: the débit (50–600 L/min, step 10), and the duration (1–15 min)
or the volume (100–4 000 L); one fixed scale, 4 000 L over 560 px, and the duration's maximum follows the débit so that
$D \times t \le 4\,000$ L (the field says its rule, « un nombre entier de 1 à 13 » at 300 L/min). Known duration: the dial turns, the slices fly, the line writes $D \times t$. Known
volume: the bench lays slices of the débit into the volume and counts them — whole, or « 7 tranches et un reste ».
Ready cases: 300 L/min × 6 min · 2 100 L at 300 L/min · the trap « 2 100 × 300 ? » (the bench writes « 630 000 min :
plus d'une année ») · the trip in two parts (750 then 1 350 m/min: the bench shows 7 200 m in 8 min and the ghost at
1 050 m/min). Challenges: « Remplis 2 700 L en 9 min : règle le débit » (300) · « Trouve un débit qui remplit 2 100 L
en un nombre entier de minutes, moins de 7 » (350 or 420 L/min — 525 is not on the step of 10, 700 is above 600).

**Bench 3 — « Le tableau » (`unites`).** The magnet board itself: two magnets (a number he types and a unit from the
tray) and an operation; tap to flip, drop onto a twin to cancel, or « Simplifier ▸ » to let the board do it. Live:
the fraction of units, what cancels, the remaining unit and what it measures (« une durée », « une distance », « une
masse », « un volume », « une vitesse », « un débit », « une masse volumique », or « rien de connu »). Ready cases:
$1{,}5$ m/s × $16$ s · $2\,100$ L ÷ $300$ L/min · the trap $2\,100$ L × $300$ L/min · $300$ L/min × $2$ h.
Challenges: « Compose un calcul qui donne des kg » · « Compose un calcul qui donne une vitesse ».

**Mistake families** (named in `story.js`, one repair sentence each): `envers` (a quotient upside down: s/m, min/L,
1/min), `multiplie-divise` (multiplies for a duration or a volume from a mass, divides for a total), `plus-moins`
(adds or subtracts the two measures), `sans-unite` (a result without its compound unit, or the wrong one),
`moyenne-des-vitesses` (the mean of two speeds for the mean speed), `deux-unites` (min and h in one calculation),
`plus-long-plus-vite` (a longer run read as a faster one).

## The check-up — knowledge only, easy first, no clock, never evidence

« 1 h, c'est… » (60 min ; wrong 100 min, 30 min) · « $84 \div 7 = ?$ » (12 ; wrong 11, 91) · « À débit constant, 6 L
en 3 min. En 9 min ? » (18 L ; wrong 12 L, 54 L) · « Volume d'un pavé droit de 4 cm × 3 cm × 2 cm » (24 cm³ ; wrong
9 cm³, 24 cm²) · « 1 dm³, c'est… » (1 L ; wrong 10 L, 1 mL). Each wrong answer has its reason. Topics:
« Vitesse, débit : des grandeurs composées (4e) » (a plain name: `vitesses-et-debits` is not built),
« Proportionnalité », « Volume du pavé droit » (links only to published lessons).

## The last round

1. **The parcel run — five questions:** 140 m in 20 s, the speed (7 m/s ; wrong 0,14 m/s, 2 800 m/s) · 320 L/min for
   5 min, the volume (1 600 L ; wrong 64 L, 325 L) · 3 900 L at 650 L/min, the duration (6 min ; wrong 2 535 000 min,
   3 250 min) · the unit of $0{,}8$ kg/L × $15$ L (kg ; wrong L, kg/L) · 3 min at 600 m/min then 1 min at
   1 000 m/min, the mean speed (700 m/min ; wrong 800 m/min, 1 600 m/min).
2. **The sort — four notebooks**, two trays « Je multiplie » and « Je divise »: the distance in 9 min at 700 m/min
   (multiply, 6 300 m) · the duration of 1 050 L at 150 L/min (divide, 7 min) · the mass of 30 L at 1,2 kg/L
   (multiply, 36 kg) · the volume of 56 kg of wet sand at 2 kg/L (divide, 28 L).
3. **The opening problem as a brevet copy:** « Au début de l'exercice, la citerne du camion contient 3 200 L. Une
   lance branchée sur elle verse 1 200 L en 3 minutes. 1) Calcule le débit de la lance. 2) Combien de temps la lance
   peut-elle arroser avant que la citerne soit vide ? 3) Vérifie la cohérence avec les unités et conclus. »

   - « Débit : 1 200 ÷ 3 = [[400]] L/min »
   - « Durée : 3 200 ÷ [[400]] = [[8]] »
   - « L ÷ L/min = [[min|L|L²/min]] : la lance arrose [[8]] minutes. »

   Three one-line rows (Zéro's card sits bottom left in the last round; a taller page reaches it).

**End card:** his opening answer beside the proved one, « 8 minutes : $3\,200 \div 400 = 8$ ».

## The numbers — all recomputed

Quotients (P1): 24 ÷ 16 = 1,5 m/s (pieces of 2 m → 32 m, of 1 m → 16 m; 32 m = 640 px fits above the 30 m top) ·
30 m at 1,5 m/s → 20 s · 750 ÷ 5 = 150 L/min (slices of 100 → 500 L, of 200 → 1 000 L = the brim, above the 750 L
level) · 32 ÷ 20 = 1,6 kg/L (scoops of 1,5 → 30 kg) · 20 ÷ 20 = 1 kg/L · 16 ÷ 24 ≈ 0,67 · 24 − 16 = 8 ·
18 ÷ 24 = 0,75 m/s · 1 750 ÷ 7 = 250 L/min · 75 ÷ 15 = 5 m/s · 24 ÷ 10 = 2,4 kg/L · 560 ÷ 4 = 140, 140 ÷ 4 = 35,
640 ÷ 4 = 160 · 9 ÷ 6 = 27 ÷ 18 = 1,5 · 5 ÷ 750 ≈ 0,007 · 1 400 ÷ 4 = 350 L/min · 45 ÷ 25 = 1,8 kg/L > 1,6 ·
1 200 ÷ 3 = 400 L/min.

Products and durations (P2): 300 × 6 = 1 800 L (wrong 300 ÷ 6 = 50, 300 + 6 = 306; new case 300 × 4 = 1 200) ·
2 100 ÷ 300 = 7 min (6 min not full, 8 min → 2 400 L overflows; wrong 2 100 × 300 = 630 000 min > 525 600 min in a
year, 300 ÷ 2 100 ≈ 0,14) · 3 000 L tank = 10 slices of 300 = 10 min, the dial's end; 56 px a slice, bâche 392 px ·
road 6 km × 150 px = 900 px · 700 × 6 = 4 200 m > 4 km · 3 500 ÷ 700 = 5 min · 2,4 × 15 = 36 kg · 27 ÷ 1,5 = 18 s ·
2 100 ÷ 5 = 420 L/min · 750 × 6 = 4 500, 1 350 × 2 = 2 700, 7 200 m in 8 min → 900 m/min; Théo's
(750 + 1 350) ÷ 2 = 1 050 m/min × 8 = 8 400 m > 7 200 (road 9 km × 100 px = 900 px); 750 + 1 350 = 2 100 > 1 350 ·
25 ÷ 1,6 ≈ 15,6 (wrong), 1,6 ÷ 25 = 0,064 < 1,6, 25 × 1,6 = 40 kg · 30 × 20 × 6 = 3 600 L, 3 600 ÷ 400 = 9 min,
400 × 6 = 2 400 L < 3 600 · 3 200 ÷ 400 = 8 min, 400 × 8 = 3 200 (opening's wrong answers: (3 200 − 1 200) ÷ 400 =
5 min, 3 200 ÷ 1 200 ≈ 2,7).

Units (P3): 1,5 × 16 = 24 m · 2 100 ÷ 300 = 7 min · 48 ÷ 2,4 = 20 L · 900 × 7 = 6 300 m · 4 200 ÷ 6 = 700 m/min ·
1,6 × 30 = 48 kg · 1 500 ÷ 300 = 5 min · 2 h = 120 min, 300 × 120 = 36 000 L · 1 350 ÷ 150 = 9 min ·
4 500 ÷ 750 = 6 min (Théo's 4 500 × 750 = 3 375 000).

Windows: 24 ÷ 12 = 2 m/s · 375 ÷ 3 = 125 L/min · 2 700 ÷ 9 = 300 · 2 100 ÷ 350 = 6, ÷ 420 = 5 (÷ 525 = 4 and
÷ 700 = 3 are off the bench's débit field) · 4 000 ÷ 300 ≈ 13,3 → 13 min at most.
Check-up: 84 ÷ 7 = 12 (wrong 84 + 7 = 91) · 6 L in 3 min → 18 L in 9 min (wrong 6 + 6 = 12, 6 × 9 = 54) ·
4 × 3 × 2 = 24 (wrong 4 + 3 + 2 = 9).
Last round: 140 ÷ 20 = 7 (20 ÷ 140 ≈ 0,14 ; 140 × 20 = 2 800) · 320 × 5 = 1 600 (320 ÷ 5 = 64 ; 320 + 5 = 325) ·
3 900 ÷ 650 = 6 (3 900 × 650 = 2 535 000 ; 3 900 − 650 = 3 250; was 2 700 L at 450 L/min, the pump of
`conversions-grandeurs-composees`, changed at the chapter's cross-check of 2026-12-11) · 600 × 3 + 1 000 = 2 800 m in 4 min → 700 m/min
(wrong (600 + 1 000) ÷ 2 = 800 ; 1 600) · 700 × 9 = 6 300 · 1 050 ÷ 150 = 7 · 1,2 × 30 = 36 · 56 ÷ 2 = 28.

**Collisions (D12).** The first script compared the page's pairs with a hand-typed list of the bank's statement pairs
and found none; the check script then read the bank itself with `linesWithBoth` (what `collisions()` and so
`story.test.js` will do) and found TEN pairs of the page standing on one line of the bank: 60 m / 12 s, 360 L / 3 min
and 120 / 3 (the reverse slips), 12 m / 8 s (the trap), 900 m/min / 6 min, 800 m/min / 6 min, 360 L/min / 4 min (the
copy), 50 kg / 2 kg/L (the sort), 500 L / 4 min (bench 1), 5 L / 2 min (the check-up). All were replaced (75 m / 15 s;
140 L/min with 560, 140, 640 L in 4 min; 9 m / 6 s and 27 m / 18 s; 700 m/min, 4 200 m, 3 500 m; 750 then
1 350 m/min; 400 L/min, 9 min, 6 min, 2 400 L; 56 kg → 28 L; 375 L / 3 min; 6 L / 3 min → 18 L), and the 58 situation pairs
of the final page were checked again: none is on a line of the bank. No other story of the chapter exists yet as a
`world/story.js` (0 read). The old story's numbers (90 m in 3 min, 360 L at 30 L/min,
240 L ÷ 30 L/min — the last one is in the bank too) are dropped with it. The chapter's two other lessons are being
redesigned now: `world/story.test.js` must read the bank, the class test (none today) and their stories again at the
build (`storiesOf({ unitOf: 'grandeurs-composees' })`); a pair that collides is replaced, and the replacement written
here.

**Presses:** the longest typed answer has five digits (36 000, place 3's trap); the others have four at most
(3 600, 4 200, 7 200…); every number is typed, the drags only snap (0,5 m, 10 L, 0,1 kg, 1 min, 100 m, 10 L/min).

## The voice

As in the chapter's lessons: `world/voice.js › voiceOf` on `kit2d/spokenMath.js`, `feedbackLines` first; never a
question's options; every spoken sentence on screen, ≤ 150 characters; a step waits for the sentence's end. **New
readings to add to `spokenMath.js` (with tests):** a compound unit is read with « par » — « m/s » « mètres par
seconde », « L/min » « litres par minute », « kg/L » « kilogrammes par litre », « m/min » « mètres par minute »;
« L² » « litres au carré », « L²/min » « litres au carré par minute », « 1/min » « par minute »; « 1,5 » « un virgule
cinq »; « ÷ » « divisé par »; a fraction of units $\dfrac{\text{L}}{\text{min}}$ « litres par minute ». Sentences
built on HIS number stay text. `--count` first and report the characters; later passes `--missing`. Recorded CC0
sounds (one `SOURCES.md` in `apps/web/public/sounds/fire-cadets/`): a hydraulic hum for the ladder, a water pour for
the hose and the pump, a magnet's click, a scale's clunk; the rest from the shared `fx/`.

## The walk — `apps/web/e2e/fire-cadets.mjs`, 1366×768

On the model of `orchard-day.mjs` and `automata-museum.mjs`, with `FC_FROM` (start at a place) and `FC_NOVOICE`:
real mouse gestures — the lever held, the piece's top dragged, the unit tiles dropped (the wrong way first), the
timer's handle turned, the flag dragged along the road, a magnet flipped and dropped on its twin (and on a wrong
twin first); a wrong try first in each place (the right value NOT on screen, his value is); the prediction run, then
a new case dealt; each copy with one wrong hole, then right; no formula wider than its card (the fractions of units
included); the three benches opened, one case and one challenge each; the map as a teacher and as a student; a place
left by the map says nothing more; `E2E_RESUME=1` once inside place 2 (the timer's slices); the last round and the end
card.

## The files

- World: `apps/web/src/lessons/common/gameworld/fireCadets/` (`FireCadets.jsx`, `engine.js`, `art.js`, `field.js` —
  pure maths and drawings: the stacked pieces, the minute-slices, the unit fractions and their cancelling —,
  `labs.js` (the three benches), `fireCadets.css`, `fireCadets.test.js`, `places/common.js`, `places/echelle.js`,
  `places/citerne.js`, `places/tableau.js`), prefix `fc`, on `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` (the kit2d STORY), `world/story.test.js`, `world/voice.js`; `world/index.js` imports
  `STORY`; `lesson.blueprint.mjs`'s `flat` part names the world `fire-cadets` and the new module titles, then
  `npm run lesson:build` regenerates `lesson.config.js` and `knowledge.js` (their examples on this story's numbers);
  `lesson.pack.js` on `fire-cadets`. `yard.js` (the written answers, the brevet sheet « Le remplissage du grand
  bassin » — rewritten on the drill's bâche), `waves.js`, `practice.js`, `evidence.js`, `revision.js` stay, their texts
  corrected where they name the pool. `world/places.js` and `places.test.js` leave once nothing reads them (grep
  first).
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs` (small edits).
- The kind `rate` of `tunable/` then has no lesson if the chapter's two other lessons leave it too: list what still
  reads it before deleting anything, and report it.
- The lab: the lesson's atelier `rate-atelier` (`lessonlab/workbench/`, 2026-12-05) still shows the pool; its
  situations are moved onto this story's objects (the ladder's pieces, the timed tank, the magnet board).

## The risks

1. **Fine snaps on a 20 px-per-metre ladder:** 0,5 m is 10 px. The piece's handle is a big grip with its value read
   above it; 0,75 (PRÉVOIR) and 0,1 m are typed. Same for the bâche (10 L = 5 px): typed first.
2. **The unit tiles must not give the answer**: both tiles are always offered, in a shuffled order; the label never
   pre-fills one slot.
3. **The bâche of place 2 must not run dry or full by itself** in a way that reveals the time: the pump runs exactly
   HIS minutes, then stops; the sentence says « pas pleine » / « déborde », never how much is missing.
4. **Place 3's flip:** a student who cancels without flipping must get the reason, not a silent refusal; « Simplifier
   ▸ » exists for the bench only, never in the place's graded beats.
5. **Conversions are the next lesson:** only « 2 h = 120 min » appears, as a ready magnet; no km/h ↔ m/s anywhere.
   The fourgon's speed is given in m/min for that reason.
6. **Masse volumique in kg/L** (not kg/m³) keeps the numbers small; the window says once that « on l'exprime aussi en
   g/cm³ ou kg/m³ » without converting.
7. **Fire station, not a fire:** no flame, no emergency, no siren; the drill is a training morning. If the founder
   finds the place outside a 14-year-old's week, the JSP framing (a weekly activity of his age) is the answer to give.
8. **Two designers at once:** the chapter's two other lessons are designed today; compare the three stories' worlds,
   gestures and number pairs before any of them is built.
