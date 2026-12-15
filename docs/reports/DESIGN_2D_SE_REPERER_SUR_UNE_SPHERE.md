# 2D design — `se-reperer-sur-une-sphere` on its own world « Le globe des correspondants » (`pen-pal-globe`)

**Status:** designed on 2026-12-12 by a design agent, with the two other lessons of the unit « Représenter l'espace »
(`representations-des-solides`, `sections-planes`). Not validated by the founder. Nothing is built: no lesson folder, no
bank, no class test. Every number below was recomputed by a script with its own oracle
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/se-reperer-sur-une-sphere-check.mjs`, a scratch file: each length
twice — the spherical cosine law and the chord of the 3-D vectors —, every real place checked as the ROUNDING of its
reference coordinates, every pin's screen position and visibility; it ends on « every line ok »); the unit's collisions by
`design-new/espace-collisions.mjs` (below). `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** a world built
from a design page, `giantGame/` (`triangles-semblables`), `fireCadets/` (`grandeurs-composees`), `waterService/`. The
lesson is NEW: `npm run world2d:new` makes the world's skeleton, the lesson compiler (`npm run lesson:build`) its folder
`college/3e/espace_geometrie/representer-l-espace/se-reperer-sur-une-sphere/` from a blueprint.

**What the Algerian platform has.** `4am/handasa/handasa-fada/kura-julla` (DZ, 3D) states the great and small circles of a
sphere (« الدوائر الكبرى والصغرى »); nothing there on latitude and longitude. Ported as CONTENT only: the definition « a
great circle has the sphere's centre and radius » and the trap of a small circle drawn big. Its story (a shot put, a
handball) is not taken.

## The brief — each skill and where it is taught

| Learning point                                                   | Key (new id)                    | Place                                    |
| ---------------------------------------------------------------- | ------------------------------- | ---------------------------------------- |
| P1 — recognise a great circle of a sphere                        | `K.grand` `grand-cercle`        | 1. Le fil tendu (module 1)               |
| P2 — read the latitude and the longitude of a point of a sphere  | `K.coord` `latitude-longitude`  | 2. Le méridien de laiton (module 2)      |
| P3 — place a point of given latitude and longitude               | — (no key: the lesson's problem) | 3. L'expo (module 3, problem)            |

`world/journey.js › KEYS = ['grand-cercle', 'latitude-longitude']`, `MODULE_KEYS = { 1: [K.grand], 2: [K.grand, K.coord],
3: [K.grand, K.coord] }` (append-only from now on). Modules of `lesson.config.js`: 0 « Échauffement », 1–2 the places, 3
« Problème de la leçon » (track `problem`: it counts in completion, not in mastery), then the fiche and the evaluation the
compiler adds. Three places: P3 is the reverse of P2 but asks a different unknown (a POINT, not two numbers) on a different
object and gesture, so it is a stage, not a beat (A4bis); it opens no window: its method (« the parallel, then the
meridian, they cross at the point ») is stated in window 2's « Au brevet » line and lived again in the last round.

**Texts of `lesson.config.js` (through the blueprint):**

- description: « Pour l'expo des correspondants, tendre un fil sur un globe et reconnaître les grands cercles ; lire la
  latitude et la longitude d'une ville sous le méridien de laiton ; épingler sur le grand globe les villes dont on ne
  connaît que les coordonnées. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : l'angle droit, le rayon et le diamètre, se repérer dans
  le plan et dans un pavé droit. »
- module 1 « Le fil tendu » — « Au CDI, un fil tendu entre deux punaises et deux cerceaux : quels cercles du globe sont
  aussi grands que lui ? » — action « Je tends le fil ».
- module 2 « Le méridien de laiton » — « À la médiathèque, tourner le vieux globe sous son méridien gradué et lire deux
  angles pour chaque ville. » — action « Je tourne le globe ».
- module 3 « Problème de la leçon » — « Au grand globe de l'expo, épingler chaque correspondant à partir de sa latitude
  et de sa longitude. » — action « J'épingle ».
- `teachingScope.exclude`: time zones, distances in km on the Earth, the map projections (planisphère), the date line
  as a rule (it is only drawn as the meridian 180°).

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                       | Lived in                                              | Stated in |
| ----------------------------------------------------------------- | ----------------------------------------------------- | --------- |
| « grand cercle » (centre and radius of the sphere)                | place 1, goals 1–2 (the taut string, the big hoop)    | window 1  |
| « petit cercle » (any other circle of the sphere)                 | place 1, goal 2 (the 60° parallel takes the small hoop) | window 1  |
| the equator and the meridian circles are great; the parallels are not (but the equator) | place 1, goal 2 (the hoops on the drawn circles) | window 1 |
| the shortest way on a sphere follows a great circle               | place 1, goal 1 (17,9 cm against 20,9 cm)             | window 1  |
| « latitude » (N or S, 0° to 90°, from the equator along a meridian) | place 2, goals 1–2 (read on the brass ring)         | window 2  |
| « longitude » (E or O, 0° to 180°, from the meridian of Greenwich along the equator) | place 2, goals 1–2 (read on the equator) | window 2 |
| « méridien origine » (Greenwich) and the 180° meridian            | place 2, the equator's 0 mark; place 3, Nouméa / Papeete | window 2 |
| a point = (latitude ; longitude), written « $(21^\circ\,\text{S} ; 55^\circ\,\text{E})$ » | place 2 (his two fields) | window 2 |

**Words.** Before window 1, the geography words a 6e already has, each drawn and named on screen before a sentence uses
it: « globe », « pôle Nord », « pôle Sud », « équateur », « parallèle », « méridien », « hémisphère », « cerceau », « fil
tendu ». Born in window 1: « grand cercle », « petit cercle ». Born in window 2: « latitude », « longitude », « méridien
origine (de Greenwich) », « coordonnées géographiques ». Before window 2 a reading is said « le nombre lu sur l'anneau » and
« le nombre lu sur l'équateur ». The guard of `story.test.js` (« no rule before its key ») bans « grand cercle » before
window 1 and « latitude », « longitude » before window 2 from every spoken and shown sentence.

**The no-copy table (A4), inside the lesson and against the unit:**

| Place                    | Unknown                         | Gesture (library verb)                                                                 | Object                              |
| ------------------------ | ------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------- |
| 1. Le fil tendu          | the GREAT CIRCLE (is it one?)   | stretch a string pin to pin (`h.carry` of its end onto a pin, the string drawn taut); lay a hoop on a drawn circle (`h.carry` with `region` targets) | the CDI's « globe muet », two pins, two hoops |
| 2. Le méridien de laiton | the COORDINATES (two angles)    | turn the globe on its axis under a fixed ring (`h.globe`, mode `turn`: one `h.slideOn` on the equator), read with the loupe (`h.loupe`), type (`twin`), N/S and E/O chips (`h.choiceRow`) | the médiathèque's desk globe in its graduated brass meridian |
| 3. L'expo                | the POINT                       | swing a meridian arch round the axis and slide a parallel ring along it (`h.globe`, mode `two-sliders`: two `h.slideOn`), then press the pin (`h.commit`) | the expo's inflatable globe, its arch and ring, the pins |

No two rows share an unknown or a gesture. Against the unit: `representations-des-solides` (« La maquette du parc »)
stacks cubes, folds nets and pulls receding edges; `sections-planes` (« Le totem au trempé ») dips solids into paint,
builds a right triangle in a cut ball, tiles a base with copies, slides points along drawn edges. No hoop, no string, no
globe there; the « grand cercle » met again in `sections-planes` place 2 (the ball dipped to its middle) is a callback,
not a new lesson of it.

The `h.globe` verb is in the library's catalogue (GESTURE_LIBRARY_DESIGN.md §6.6, `space/`) but NOT built yet
(`kit2d/gestures/` has `core/`, `geom/`, `tracks/` only): it is a two-`slideOn` preset, to build before this world. Every
other verb named here is in §6.1–6.5.

## The story — its own, logical

The 3e class of a collège in a French town runs « la semaine des correspondants »: each pupil writes to a pupil of a French
collège far away — in La Réunion, Mayotte, Guyane, Saint-Pierre-et-Miquelon, Nouvelle-Calédonie, Polynésie — or of a
French school abroad (Dakar, Québec, Pondichéry). On Friday the médiathèque opens their exhibition « Nos correspondants
autour du globe »: a big inflatable globe, a pin and a photo for each correspondent. Before that, everything must be
placed exactly.

- **Zéro** helps the class. He rides the kit's ride (A20) across town between three places and gets off at each door:
  the collège's CDI (place 1), the médiathèque's map room with its old globe (place 2), the médiathèque's exhibition hall
  (place 3, downstairs: the ride goes round the block to its other door, the hall's own entrance). Indoors he is on foot,
  at his standing size, on the floor at the near edge of the globe's stand, drawn from the front; the globe is drawn
  big, the stand fills the screen's height (risk 5).
- **People:** Mme Kervella (the CDI's documentaliste), M. Dufresne (the médiathécaire, who keeps the old globe), Anouk
  and Sohan (two 3e pupils of the class), Basile (the one whose mistakes are discussed). None is in a built story, a bank
  or a design page of the platform (grep, 2026-12-12).
- **The real places** are real: each is its city's rounded coordinates (the script checks the rounding of reference
  values). The correspondents are pupils; no school is named; no flag, no religion, no brand, no money.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural, automata
museum, pyramids and the Nile, treetop park, school fair, shared garden, ludothèque and giant game, fire cadets, water
service, chocolate workshop, sailing base and beach, orienteering race, aquarium, paper mill, skate park, agility club,
reuse workshop, préau site, school chime, games Saturday, school fablab, island day, water jets. In the unit:
the park's model (`representations-des-solides`), the art class's dip-dye totem (`sections-planes`). No bank exists for
this lesson; the compiler's exercises, when generated, must not tell this story.

## The opening question

**Asked at the start, by instinct, nothing judged** (at the CDI's door, Anouk's letter in her hand): a globe drawn small in
the hook card (`hookBox` « 0 0 440 200 », the globe r = 90 px, seen from longitude 40° E, 10° above the equator, its
equator and its meridian 0° drawn, no number on it), three pins A, B, C. « Ma correspondante m'écrit : "Mon collège est à
21° S et 55° E." Laquelle des trois punaises est chez elle ? » Answers (shuffled): « A » (21° S ; 55° E — right), « B »
(21° N ; 55° E: north and south swapped), « C » (55° S ; 21° E: the two numbers swapped). The three pins are on the
visible side (the script).

**Proved at the end** as a brevet copy (the last round, part 3): the parallel 21° south of the equator, the meridian 55°
east of Greenwich, they cross at A — Saint-Denis, La Réunion. `hook.proved`: « $(21^\circ\,\text{S} ; 55^\circ\,\text{E})$ :
le parallèle 21° S et le méridien 55° E se croisent en A ». La Réunion appears nowhere else in the lesson.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (cream walls, pale wood, the globe's
  seas a pale blue, its lands a pale sand), lines and handles in the brand blue; saturated colour only for Zéro, the
  pins, the string, the hoops, the brass ring's handle and the numbers.
- The formula line is at the top, centred, in KaTeX; it writes what his hands did (« fil : 17,9 cm · le long du
  parallèle : 20,9 cm », « $(5^\circ\,\text{N} ; 52^\circ\,\text{O})$ »). A card is four lines at most.
- **Every globe is EXACT.** A globe is an orthographic drawing computed from the sphere: a point of latitude $\varphi$
  and longitude $\lambda$, seen from longitude $\lambda_0$ and elevation $e$, is drawn at
  $x = R\cos\varphi\sin(\lambda-\lambda_0)$, $y = R\sin\varphi\cos e - R\cos\varphi\cos(\lambda-\lambda_0)\sin e$, and is
  seen when $R\cos\varphi\cos(\lambda-\lambda_0)\cos e + R\sin\varphi\sin e > 0$ (`field.js`, pure; the script uses the
  same formula and checks it against the 3-D vectors). Parallels and meridians are these points joined, never hand-drawn
  ellipses; the hidden half of a circle is dotted. The continents (places 2 and 3, the hook) are the public-domain Natural
  Earth « 110 m land » outlines, simplified, projected the same way (risk 2).
- « O » is the French « Ouest »: every longitude is written « E » or « O », never « W ».
- A number is typed (a caret and « ⌨ tape le nombre »); a drag snaps (a pin end to a pin, a hoop onto a drawn circle, the
  globe to whole degrees, the arch and the ring to whole degrees); every handle ≥ 44 px; a loupe on the brass ring
  (one degree is 4,7 px at the front, 18,8 px under the loupe ×4). A wrong answer keeps his value, says what is wrong
  with HIS answer, never the right one, never « faux ». A prediction is run, then a new case is dealt. Choices are
  shuffled at display; N/S and E/O chips too.
- **No line of a copy prints the answer of another hole**; a test checks it for the four copies. A beat's final answer
  stays at least 2,5 s on screen when the voice is off.
- One unknown per place: the GREAT CIRCLE (place 1), the COORDINATES (place 2), the POINT (place 3).

## Place 1 — « Le fil tendu » (`fil`, module 1, key `K.grand`)

**The unknown:** which circles of a sphere are « as big as the sphere » — and why the shortest way between two points
follows one of them.

**Arrival:** the ride's arrival sign at the collège; Zéro walks into the CDI; he stands on the floor at the left of the
globe's stand, bottom left.

**The scene and its budget.** The formula line y 0–56. The CDI's « globe muet » (a white erasable globe, no land, on a
wooden stand) fills the middle: diameter 40 cm drawn at 14 px/cm, radius 280 px, centre (560 ; 372), so the globe spans
y 92–652. Seen from longitude 60°, elevation 25° (the north pole visible). Drawn on it in thin blue marker: the equator,
the two parallels at 60° N and 60° S, the meridian circle through the poles that Mme Kervella calls « le méridien du
tableau » (0° and 180°, no number written). On a hook at the right, two hoops of embroidery: the big one (diameter 40 cm,
written on its tag) and the small one (diameter 20 cm). On the table, a tape measure. Two pins on the 60° N parallel,
red and blue, 120° apart (never written as numbers before window 2): both face Zéro, 121 px left and right of the axis
(the script).

**Objects and gestures (A6):** the string's free end — dragged from the red pin; dropped on the blue pin it snaps and the
string pulls TAUT (`h.carry`, the pin's region a 44 px pad); the string — a tap lays the tape measure along it and reads
its length; « le long du parallèle » — Anouk's ribbon, laid along the 60° parallel between the same pins, a tap measures
it; a hoop — carried off its hook onto the globe; dropped on a drawn circle (or on the taut string), the world lays it:
it hugs the globe along that circle (fits) or it stands off (a ring of air between hoop and globe, drawn); the globe —
dragged horizontally it turns on its axis (to see the back), never needed to answer.

**VIVRE, goal 1 — « Le plus court chemin » (the first mission: one clear gesture).** Played first: Mme Kervella pins the
red and the blue pin, ties a string to the red one and holds the other end out: « Le colis de lettres partira en avion.
Le plus court chemin entre les deux punaises, c'est par où ? » One handle on screen: the string's end (a dotted arrow shows
the drag, once).

- He drops the end on the blue pin: the string pulls taut and does NOT follow the drawn parallel: it climbs towards the
  pole, 50 px above the parallel at its middle. The tape: « 17,9 cm ». Anouk lays her ribbon along the parallel: « 20,9
  cm ». The line: « fil tendu : 17,9 cm · le long du parallèle : 20,9 cm ».
- A pulled-taut string cannot be made shorter: if he drags the string's middle (a grip there), it bends off its way and
  the tape grows (18,4… cm); released, it snaps back taut. Nothing is judged.
- 1 drag (2 taps to measure).

**VIVRE, goal 2 — « Les deux cerceaux ».** Sohan: « Le fil fait un cercle autour du globe si on le prolonge. Quels cercles
du globe sont aussi grands que lui ? »

- He carries the big hoop onto the taut string: it fits, all round the globe — the string's whole circle appears, dotted
  on the hidden side, and the hoop's centre lands on the globe's centre (drawn as a dot O, the globe seen through, a
  cut-away halo of 2 s).
- The big hoop on the equator: fits. On « le méridien du tableau »: fits. On the 60° N parallel: it stands off the globe
  (« Le grand cerceau ne touche pas le globe sur ce cercle : il est plus grand que lui. »). The small hoop on the 60° N
  parallel: fits; on the 60° S: fits; on the equator: « Le petit cerceau ne passe pas : l'équateur est plus grand que
  lui. »; on the string: same.
- Every drawn circle gets the colour of the hoop that fits it. Mme Kervella, in two cards: « Le grand cerceau a le même
  centre que le globe : il colle à l'équateur, aux méridiens et au fil tendu. » then « Les parallèles, eux, rétrécissent
  vers les pôles. »
- 6 drops at least (each circle tried once, any hoop).

**DIRE**

1. « Le grand cerceau colle à un cercle du globe quand… » Right: « ce cercle a le même centre que le globe. » Wrong: « ce
   cercle passe par un pôle » (« Le cercle à 60° N tourne autour du pôle Nord, et seul le petit cerceau y colle. »), « ce
   cercle est horizontal » (« Le parallèle à 60° N est horizontal aussi, et le grand cerceau n'y colle pas. »).
2. « Pourquoi le fil tendu ne suit-il pas le parallèle ? » Right: « Un fil tendu suit le plus court chemin : un cercle qui
   a le centre du globe. » Wrong: « Il glisse vers le pôle à cause de son poids. » (« Tenu à plat sur une table, le globe
   couché, le fil prend le même chemin. »), « Le parallèle est plus court, le fil se trompe. » (« Le ruban d'Anouk mesure
   20,9 cm, le fil 17,9 cm. »).

**PRÉVOIR.** A circle is drawn on the globe in another colour; first by eye: « Le grand cerceau y collera-t-il ? »
(« oui » / « non »). Then he lays the hoop he chooses; the world lays it (fits or stands off), then « Pourquoi ? »
(reasons dealt anew). Cases, one after the other: the 30° S parallel (no: the small circles' radius is never written) ·
the meridian circle 45° E / 135° O, drawn tilted by the view (yes) · a string stretched between two new pins far apart
on different parallels (yes — every taut string) · a circle drawn round a pin with the CDI's compass-string (an angular
radius of 50°; no).

**VARIER**

- **The reverse.** « Mme Kervella veut tracer un cercle sur lequel le grand cerceau collera, et qui passe par la punaise
  rouge. » He drags the big hoop by its rim round the red pin (the hoop turns about the globe's centre, the pin stays on
  it: `h.turn` on the hoop's tilt, its centre fixed at O); every position he leaves is a great circle through the pin;
  he marks two of them. The world: « Une infinité de grands cercles passent par une punaise. » Then the blue pin too:
  only one position keeps both — the string's.
- **The trap — « même parallèle, même chemin ».** Sohan: « Ces deux punaises sont sur le même parallèle : le chemin le plus
  court suit le parallèle. » He answers « oui » or « non », then the string is stretched (the 60° N case again, now in his
  hands): it leaves the parallel. « Le parallèle n'a pas le centre du globe : ce n'est pas le plus court chemin. »
- **Basile's mistake — family `petit-cercle`.** « Tous les cercles qui font le tour du globe sont des cercles aussi grands
  que lui : le parallèle à 60° N aussi. » « Où Basile se trompe-t-il ? » Right: « Le parallèle à 60° N n'a pas le centre
  du globe : il est plus petit. » Wrong: « Il a raison : ce parallèle fait le tour du globe. » (« Le grand cerceau ne colle
  pas sur ce parallèle. »), « Seul l'équateur est aussi grand que le globe. » (« Le grand cerceau colle aussi sur le
  méridien du tableau et sur le fil. »). He then lays the small hoop on Basile's parallel.

**ÉCRIRE — the copy.** « Sur un globe de centre O et de rayon 20 cm, on a tracé l'équateur, le parallèle à 60° N et un
méridien. Anouk tend un fil entre deux punaises du parallèle. 1) Quels cercles tracés ont pour centre O ? 2) Le fil
tendu est-il sur l'un d'eux ? 3) Quel chemin est le plus court ? »

- « L'équateur et le méridien ont pour centre [[O|le pôle Nord]] : ce sont des cercles [[aussi grands que le globe|plus
  petits que le globe]]. »
- « Le parallèle à 60° N a pour rayon [[10]] cm : il est plus petit. »
- « Le fil tendu mesure 17,9 cm, le chemin le long du parallèle [[20,9]] cm : le plus court est [[le fil tendu|le
  parallèle]]. »

(The parallel's radius 10 cm is lived: the small hoop of diameter 20 cm fits it.) No word of window 1 is used.

## Place 2 — « Le méridien de laiton » (`laiton`, module 2, key `K.coord`)

**The unknown:** the two numbers that say where a point is — the angle from the equator up or down, the angle from the
origin meridian east or west.

**Arrival:** the ride's arrival sign at the médiathèque; on foot, Zéro walks into the map room and stands at the left of
the old globe's stand.

**The scene and its budget.** The desk globe (diameter 30 cm, at 18 px/cm: radius 270 px) in its BRASS MERIDIAN: a fixed
half-ring round the globe from pole to pole, at the front, graduated from 0 at the equator to 90 at each pole (a mark
every degree, a number every 10°). The globe's equator is graduated too, from the 0 of the meridian painted through
Greenwich (« 0 ») to 180 east and west. Seen from 15° above the equator; the ring always faces Zéro, the globe turns
inside it. Lands and seas drawn; the correspondents' towns as small dots with their names. On the right, the class's
« fiches correspondants » (one card per town, its two empty boxes).

**Objects and gestures (A6):** the globe — dragged horizontally it turns on its axis (`h.globe` mode `turn`, snapping to
whole degrees; ← → keys; a typed « tourner jusqu'à … » is NOT offered: the reading is his job); the loupe — dragged
along the brass ring, it shows the 1° marks big; the equator's loupe — the same, on the equator where the ring crosses
it; the card's two fields — typed; its two chips — N / S and E / O (`h.choiceRow`, dealt in a shuffled order).

**VIVRE, goal 1 — « Cayenne sous le laiton ».** M. Dufresne: « Pour l'expo, il faut deux nombres pour chaque ville.
Amène Cayenne sous le méridien de laiton. » One handle: the globe (a dotted arrow shows the turn, once).

- He turns until Cayenne's dot lies on the ring (the globe snaps when the dot is within 1° of it). The ring's numbers
  light from the equator up to the dot: « 5 ». The ring crosses the equator at the graduation « 52 », on the side marked
  « O » of the « 0 ». The card: « nombre lu sur l'anneau : [5] ; nombre lu sur l'équateur : [52] », and the chips.
- He types 5 and picks N, types 52 and picks O. The line: « Cayenne : $(5^\circ\,\text{N} ; 52^\circ\,\text{O})$ ».
- 1 turn, 2 typed numbers, 2 chips.

**VIVRE, goal 2 — « Trois fiches ».** Anouk: « Et Mamoudzou, Saint-Pierre, Pondichéry ? » One after the other, he turns,
reads and fills: Mamoudzou $(13^\circ\,\text{S} ; 45^\circ\,\text{E})$ (its dot 127 px BELOW the globe's centre on the
ring), Saint-Pierre $(47^\circ\,\text{N} ; 56^\circ\,\text{O})$ (143 px above), Pondichéry
$(12^\circ\,\text{N} ; 80^\circ\,\text{E})$.

- **His mistakes, played.** A number read from the pole (Saint-Pierre « 43 »): the card keeps his 43 and the world slides a
  bead from the equator up the ring to 43: it stops short of the dot — « 43 sur l'anneau, en partant de l'équateur,
  s'arrête sous Saint-Pierre. » (family `pole`). The wrong chip: « N : le point serait au-dessus de l'équateur ; Mamoudzou
  est en dessous. » (family `hemisphere`). Two numbers swapped: the bead climbs to HIS first number, the globe turns to his
  second: they meet elsewhere, drawn in his colour — « En $(45^\circ\,\text{S} ; 13^\circ\,\text{E})$, il n'y a que la
  mer. » (family `inverse`).
- At the end, M. Dufresne in two cards (no word of window 2): « Le nombre de l'anneau part toujours de l'équateur : 0
  à l'équateur, 90 au pôle. » then « Le nombre de l'équateur part du méridien 0 de Greenwich, vers l'est ou vers
  l'ouest, jusqu'à 180. »

**DIRE**

1. « Le nombre lu sur l'anneau dit… » Right: « de combien de degrés la ville est au nord ou au sud de l'équateur. » Wrong:
   « de combien de degrés elle est du pôle Nord » (« Mamoudzou est au sud : compté du pôle Nord, ce serait plus de 90. »),
   « à combien de kilomètres elle est de l'équateur » (« L'anneau est gradué en degrés, de 0 à 90. »).
2. « Pourquoi faut-il écrire N ou S, et E ou O ? » Right: « Le même nombre sert de chaque côté de l'équateur et de chaque
   côté du méridien 0. » Wrong: « Pour savoir si la ville est sur terre ou sur mer. » (« 13° S et 13° N sont tous deux
   sur terre ici, à deux endroits différents. »), « Ce n'est pas obligé. » (« Sans S, Mamoudzou serait dans l'autre
   hémisphère. »).

**PRÉVOIR.** A town is dealt as a dot only (its name hidden under a tab). First by eye: « Au nord ou au sud de
l'équateur ? À l'est ou à l'ouest de Greenwich ? » (two chips, judged later). Then he turns the globe and fills its card;
the world slides the bead and turns the globe to HIS numbers and shows where they meet: on the dot (the tab lifts: the
town's name) or elsewhere (his point drawn in his colour, the dot's name stays hidden); then « Pourquoi ? » and the next
town. Cases: Fort-de-France $(15^\circ\,\text{N} ; 61^\circ\,\text{O})$ · Antananarivo $(19^\circ\,\text{S} ;
48^\circ\,\text{E})$ · Lima $(12^\circ\,\text{S} ; 77^\circ\,\text{O})$ · Le Caire $(30^\circ\,\text{N} ;
31^\circ\,\text{E})$.

**VARIER**

- **The reverse.** « Tourne le globe pour que le laiton coupe l'équateur à 45° E. Quelle ville de nos fiches est sous
  le laiton ? » He turns (the equator's loupe shows his number); Mamoudzou lies under it. A wrong turn: « Le laiton coupe
  l'équateur à 54° E : aucune ville de nos fiches n'est dessous. » (his number written).
- **The trap — « (0° ; 0°), c'est Greenwich ».** Sohan: « Le point $(0^\circ ; 0^\circ)$, c'est Greenwich, l'origine ! »
  He answers « oui » or « non », then turns the globe to 0 and slides the bead to 0: the point lies on the equator, in the
  sea off Africa; Greenwich's dot is 51 graduations up the ring. « Greenwich est sur le méridien 0, pas sur l'équateur. »
- **Basile's mistake — family `inverse`.** « Mamoudzou : $(45^\circ\,\text{S} ; 13^\circ\,\text{E})$. » « Qu'a fait
  Basile ? » Right: « Il a échangé les deux nombres : 45 se lit sur l'équateur, 13 sur l'anneau. » Wrong: « Il s'est
  trompé d'hémisphère. » (« S est juste : Mamoudzou est au sud de l'équateur. »), « Rien : les deux nombres sont les bons. »
  (« Basile met Mamoudzou en pleine mer, loin au sud. »). He corrects the card.

**ÉCRIRE — the copy.** « Sur le globe ci-dessous (figure : le méridien 20° E et le parallèle 35° S tracés, le point M où
ils se coupent, à la pointe sud de l'Afrique), 1) M est-il au nord ou au sud de l'équateur ? De combien de degrés ? 2) À
l'est ou à l'ouest du méridien de Greenwich ? De combien de degrés ? 3) Écris les coordonnées de M. »

- « M est à [[35]]° au [[sud|nord]] de l'équateur. »
- « M est à [[20]]° à l'[[est|ouest]] du méridien de Greenwich. »
- « M a pour coordonnées $($ [[35° S|20° E|35° N]] $;$ [[20° E|35° S|20° O]] $)$. »

(The last line's picks repeat the first two answers: allowed only because the line asks their ORDER — latitude first —
and its picks are dealt; if the test « no line prints another's answer » refuses it, the third line becomes « La latitude
s'écrit [[en premier|en second]]. ») Window 2 opens right after.

## Place 3 — « L'expo » (`expo`, module 3, the lesson's problem)

**The unknown:** the point — where the pin goes when only its two numbers are known.

**Arrival:** the ride's arrival sign at the médiathèque's hall door; Zéro walks in among the photo panels to the big
globe; he stands at the left of its frame, bottom left.

**The scene and its budget.** The inflatable globe (diameter 1 m, at 5,4 px/cm: radius 270 px), hung in a frame the
technician built for the pins: a MERIDIAN ARCH (a half-hoop from pole to pole, a little bigger than the globe) that swings
round the globe's axis, its foot running on a floor ring graduated in degrees E and O from the « 0 » of Greenwich; on the
arch, a sliding PARALLEL RING graduated from the equator (0) to the poles (90) N and S. Where the arch and the ring cross,
the pin-pusher. The view follows the arch (the globe and its frame turn so the arch is always seen from the front at
15° above the equator). Lands drawn, no town names. On the left, the letters, one at a time: the correspondent's
photo (a drawn silhouette) and her line « Je suis à … ».

**Objects and gestures (A6):** the arch's foot — dragged along the floor ring (`slideOn` on the ring, whole degrees,
the E / O side shown by the drag's direction from 0); the parallel ring — dragged up or down the arch (`slideOn`, whole
degrees, N / S by the side of the equator); both have typed twins (« ⌨ » 2 digits and a chip), so no drag is the
obstacle; « Épingler » — the pusher pins the globe at the crossing; a pin — tapped, it shows its card.

**VIVRE, goal 1 — « Nouméa ».** The first letter: « Je suis à 22° S et 166° E. » M. Dufresne: « Le méridien d'abord, ou
le parallèle d'abord : ça ne change rien. »

- He swings the arch east to 166 (or types it); the floor ring's numbers light from 0 to his foot; he slides the ring
  south to 22. « Épingler »: the pin goes in. The world zooms the globe ×3 around the pin (its loupe): Nouméa's coast
  under it; the photo flies onto the pin. The line: « $(22^\circ\,\text{S} ; 166^\circ\,\text{E})$ : méridien 166° E,
  parallèle 22° S ».
- **His mistakes, played.** A pin pushed at HIS crossing stays there in his colour: N for S — « Ton épingle est au nord
  de l'équateur ; la lettre dit S. »; E for O — « Ton arche est à l'est du méridien 0 ; la lettre dit O. »; the two
  numbers swapped — « Ton parallèle est à 166 : un parallèle va de 0 à 90. » (the ring cannot pass 90: the drag stops and
  the typed twin refuses 166 with its rule).

**VIVRE, goal 2 — « Trois lettres ».** Papeete « 18° S et 150° O » (the arch swings WEST; the view turns past the 180°
meridian, drawn and labelled « 180 »), Dakar « 15° N et 17° O », Québec « 47° N et 71° O ». Each pinned, each photo on
its pin. Anouk, after Papeete: « Nouméa et Papeete sont voisines sur le globe, et pourtant l'une est E et l'autre O. »
— the floor ring shows both numbers meeting at 180.

**DIRE**

1. « Pour épingler un point dont on connaît les coordonnées… » Right: « on prend le parallèle de sa latitude et le
   méridien de sa longitude : le point est où ils se croisent. » Wrong: « on compte la latitude le long de l'équateur »
   (« Le long de l'équateur, on compte la longitude ; la latitude se compte le long d'un méridien. »), « on part du pôle
   Nord » (« Une latitude de 0°, c'est l'équateur, pas le pôle. »).
2. « Saint-Pierre et Québec ont la même latitude, 47° N. Que partagent-elles ? » Right: « le même parallèle. » Wrong: « le
   même méridien » (« 56° O et 71° O : deux méridiens différents. »), « le même point » (« Leurs longitudes sont
   différentes : deux points du même parallèle. »).

**PRÉVOIR.** A letter is dealt. First by eye: « Dans quel quart du globe ? » (four tiles, the globe's quarters N-E, N-O,
S-E, S-O drawn round the hook picture; judged later). Then he pins; the world zooms on HIS pin: the letter's town under
it (its photo flies) or not (his pin stays, the town's name stays hidden), and a new letter is dealt. Cases: Ushuaïa
$(55^\circ\,\text{S} ; 68^\circ\,\text{O})$ · Reykjavik $(64^\circ\,\text{N} ; 22^\circ\,\text{O})$ · Nairobi
$(1^\circ\,\text{S} ; 37^\circ\,\text{E})$ (the ring stops one mark under the equator).

**VARIER**

- **The reverse.** « Le bateau-école d'une correspondante est sur le même parallèle que Québec et sur le même méridien que
  Dakar. Épingle-le. » He sets the ring by Québec's pin (a tap on Québec's pin brings its card: 47° N) and the arch by
  Dakar's (17° O) and pins $(47^\circ\,\text{N} ; 17^\circ\,\text{O})$: in the Atlantic; the photo is a sail.
- **The trap — « 166° E et 166° O, c'est le bout du monde ».** Sohan: « Un point à 166° E et un autre à 166° O, même
  parallèle : ils sont aux deux bouts du globe. » He answers, then pins both on 22° S: they are 28 degrees apart, across
  the 180° meridian. « Les longitudes E et O se rejoignent à 180°. »
- **Basile's mistake — family `est-ouest`.** « Nouméa est à 166° et Papeete à 150° : il n'y a que $166 - 150 = 16$
  degrés de longitude entre elles. » « Qu'a fait Basile ? » Right: « Il a oublié que l'une est E et l'autre O. » Wrong: « Il
  a soustrait au lieu d'additionner. » (« $166 + 150 = 316$ : plus que la moitié du tour : l'anneau du sol le montre. »),
  « Rien. » (« Sur le globe, entre les deux punaises, l'arche passe 180. »). He swings the arch from one to the other: the
  floor ring counts 14 to 180, then 30 back to 150 — 44 in all (written by the world after HIS answer).

**ÉCRIRE — the copy.** « Une balise météo flotte à 30° N et 40° O. 1) Sur quel parallèle se trouve-t-elle ? 2) Sur quel
méridien ? 3) Dans quel hémisphère est-elle, et de quel côté du méridien de Greenwich ? »

- « Le parallèle à [[30]]° [[N|S]]. »
- « Le méridien [[40]]° [[O|E]]. »
- « Elle est dans l'hémisphère [[nord|sud]], à l'[[ouest|est]] de Greenwich. »

Place 3 opens no window; after its copy, the ride to the last round.

## The windows — the two keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »,
and on its larger right half the BENCH (about 770 × 620 px, `kit2d/bench.js`, the world's `labs.js › benchOf`, proved by
`src/test/benchProof.js`), its formula line on top, centred. A bench shows, it never marks him; it is never on the resume
tape.

| Key        | Formula                                                                                        | Trap                                                        |
| ---------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `K.grand`  | « grand cercle : centre $O$, rayon $R$ » · « fil tendu : 17,9 cm $<$ 20,9 cm »                 | a parallel (but the equator) is a small circle; a circle « all round » is not always great |
| `K.coord`  | $(21^\circ\,\text{S} ; 55^\circ\,\text{E})$ = (latitude ; longitude)                           | swapping the two numbers; forgetting N/S or E/O; counting from the pole |

**Window 1 — 🌐 « Les grands cercles d'une sphère ».** Idea: « Un grand cercle d'une sphère a le même centre et le même
rayon qu'elle. L'équateur et les méridiens (prolongés en cercles) sont des grands cercles ; les autres parallèles sont des
petits cercles. Le plus court chemin entre deux points d'une sphère suit un grand cercle. » Method: 1. Cherche le centre
du cercle. 2. C'est le centre de la sphère : grand cercle. 3. Sinon : petit cercle, plus petit que la sphère. Au brevet:
the copy of place 1, in its words.

**Bench 1 — « Le globe et le cerceau ».** Top, centred: « $r = R$ : grand cercle » or « $r < R$ : petit cercle », live.
ONE globe (R = 20 cm drawn at 13 px/cm), turnable by a horizontal drag, its centre O shown. His hand: **two pins** —
dragged anywhere on the visible side (`h.point` on the sphere's lattice of whole degrees); the great circle through them
is drawn with its plane (a pale disc through O), and its two arcs measured (the short one is the string); **a height
handle** on the axis — dragged, it draws the parallel at that height and its radius beside it; **« 🪢 le fil »** —
stretches the string between the pins; **the hoop** — its size typed (diameter 5 to 40 cm), carried onto any circle: fits
or stands off. Cases: « Le fil des deux punaises » (60° N, 120° apart: 17,9 against 20,9) · « L'équateur » · « Le
parallèle à 60° » (r = 10) · « Deux punaises opposées » (30° N 10° E and 30° S 170° O: every great circle through one
passes through the other — the bench draws three of them). Quests: « Trouve un parallèle qui est un grand cercle » (the
equator) · « Place deux punaises dont le fil passe par le pôle Nord » (two pins of longitudes 180° apart).

**Window 2 — 🧭 « Latitude et longitude ».** Idea: « Sur la Terre, un point est repéré par deux angles : sa latitude,
de 0° à 90° au nord (N) ou au sud (S) de l'équateur, lue le long de son méridien ; sa longitude, de 0° à 180° à l'est (E)
ou à l'ouest (O) du méridien de Greenwich, lue le long de l'équateur. On écrit (latitude ; longitude). » Method: 1. Le
méridien du point coupe l'équateur : ce nombre et E ou O, c'est la longitude. 2. Le long du méridien, depuis l'équateur
jusqu'au point : ce nombre et N ou S, c'est la latitude. 3. Pour placer un point, on fait l'inverse : son méridien, son
parallèle, ils se croisent au point. Au brevet: the copy of place 2, then « pour placer $(30^\circ\,\text{N} ;
40^\circ\,\text{O})$ : le parallèle 30° N, le méridien 40° O ».

**Bench 2 — « Le globe gradué ».** Top, centred: « $M\,(\varphi ; \lambda)$ » with his values, live. LEFT two thirds: the
globe (R = 15 cm at 15 px/cm), turnable, its equator and the Greenwich meridian bold; his point M dragged on it (`h.point`,
whole degrees); M's meridian and parallel drawn through it. RIGHT third, the same moment cut open: **the meridian's
half-disc** (the globe cut along M's meridian), the equator's radius and the radius to M, the angle between them — the
latitude — as an arc at the centre O; under it **the equator seen from above**, the radius to Greenwich and the radius
to M's meridian, the angle between them — the longitude. Two typed fields with their chips move M. Cases: « Cayenne »,
« Mamoudzou », « Greenwich » (51° N ; 0°), « Le point $(0^\circ ; 0^\circ)$ », « Le pôle Sud » (90° S, every longitude:
the field says « toutes »). Quests: « Place un point de l'hémisphère sud à l'est de Greenwich » · « Trouve deux points de
même latitude et de longitudes opposées » (e.g. 22° S 166° E and 22° S 166° O: 28° apart).

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens a
repair on HIS numbers, A8): `petit-cercle` (a parallel taken for a great circle — repair: he lays the big hoop on it),
`parallele-court` (the shortest way along a parallel — repair: the string and the ribbon measured side by side),
`inverse` (latitude and longitude swapped — repair: the two numbers dragged onto « anneau » and « équateur »), `pole`
(latitude counted from the pole — repair: the bead slid from the equator), `hemisphere` (N/S or E/O wrong — repair: the
globe split in four, he taps the quarter), `est-ouest` (E and O mixed across 180° — repair: the floor ring walked through
180), `latitude-90` (a latitude above 90 — reason only). Repair gestures are designed for the first five; the last two
keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Un angle droit mesure… » 90° ; wrong 180° (« C'est un angle plat. »), 45° (« C'est la moitié d'un angle droit. »).
   Topic « Les angles » (6e).
2. « Un cercle a un rayon de 7 cm. Son diamètre ? » 14 cm ; wrong 3,5 cm (« On a divisé : le diamètre est le double du
   rayon. »), 21 cm (« Trois rayons, c'est trop. »). Topic « Le cercle » (6e).
3. « Dans le plan, le point d'abscisse $-4$ et d'ordonnée $3$ s'écrit… » $(-4 ; 3)$ ; wrong $(3 ; -4)$ (« L'abscisse
   s'écrit en premier. »), $(4 ; 3)$ (« Le signe de l'abscisse compte. »). Topic « Se repérer dans le plan » (5e).
4. « Dans le pavé droit $ABCDEFGH$, $A(0 ; 0 ; 0)$, $B(5 ; 0 ; 0)$, $D(0 ; 3 ; 0)$, $E(0 ; 0 ; 2)$. Les coordonnées de
   $G$ ? » $(5 ; 3 ; 2)$ ; wrong $(5 ; 0 ; 2)$ (« Ce sont celles de F. »), $(3 ; 5 ; 2)$ (« L'abscisse et l'ordonnée sont
   échangées. »). Topic « Se repérer dans un pavé droit » (4e, the core prerequisite).
5. « Tous les points d'une sphère de centre $O$ sont… » à la même distance de $O$ ; wrong « sur un même cercle » (« Une
   sphère porte une infinité de cercles. »), « à l'intérieur » (« L'intérieur, c'est la boule. »). Topic « Sphère et
   boule » (`volume-boule-et-assemblages`, a link only if it is published when this lesson ships).

The prerequisite lessons are not built (`se-reperer-dans-un-pave`, 4e): each topic is a plain name, never a link, until
its lesson exists.

## The last round

1. **The parcel run — five questions:** « L'équateur est-il un grand cercle ? » (oui ; wrong « non, c'est un parallèle »,
   « seulement sur la Terre ») · « La latitude du pôle Nord ? » (90° N ; wrong 0°, 180° N) · « Le point $(0^\circ ;
   0^\circ)$ est sur… » (l'équateur et le méridien de Greenwich ; wrong « Greenwich », « le pôle Nord ») · « Deux villes
   de même longitude sont sur le même… » (méridien ; wrong « parallèle », « grand cercle de l'équateur ») · « Un point à
   35° S est à combien de degrés du pôle Sud ? » (55° ; wrong 35°, 125°).
2. **The sort — four notebooks**, two trays « grand cercle » / « petit cercle »: the equator · the 45° N parallel · the
   meridian 0° prolonged into a circle · the circle where the taut string between two pins lies (grand). Drawn on a globe
   each, no number.
3. **The opening problem as a brevet copy:** « Anouk reçoit une lettre : "Mon collège est à 21° S et 55° E." Sur le
   globe (figure : l'équateur, le méridien de Greenwich, trois points A, B, C). 1) Dans quel hémisphère est le collège ?
   2) De quel côté du méridien de Greenwich ? 3) Quel point est le collège ? Justifie. »

   - « 21° S : l'hémisphère [[sud|nord]]. »
   - « 55° E : à l'[[est|ouest]] de Greenwich. »
   - « Le parallèle 21° S et le méridien 55° E se croisent en [[A|B|C]]. »

**End card:** his opening answer beside the proved one, « A — Saint-Denis, La Réunion $(21^\circ\,\text{S} ;
55^\circ\,\text{E})$ ».

## The numbers — all recomputed

Real places (rounded to the degree; reference values in the script): Saint-Denis 21° S 55° E · Cayenne 5° N 52° O ·
Mamoudzou 13° S 45° E · Saint-Pierre 47° N 56° O · Pondichéry 12° N 80° E · Nouméa 22° S 166° E · Papeete 18° S 150° O ·
Dakar 15° N 17° O · Québec 47° N 71° O · Fort-de-France 15° N 61° O · Antananarivo 19° S 48° E · Lima 12° S 77° O · Le
Caire 30° N 31° E · Ushuaïa 55° S 68° O · Reykjavik 64° N 22° O · Nairobi 1° S 37° E · cap des Aiguilles 35° S 20° E
(the copy) · Greenwich 51° N 0°.

Place 1: globe R = 20 cm (14 px/cm, 280 px, y 92–652) · pins at 60° N, 120° apart, seen from 60° / 25°: x = ±121 px ·
taut string $20 \arccos(0{,}625) = 17{,}913$ → 17,9 cm (the chord method gives the same) · along the parallel
$10 \times \tfrac{2\pi}{3} = 20{,}944$ → 20,9 cm · the string's top at 73,9° N, 50,4 px above the parallel (never written) ·
the 60° parallels' radius $20 \cos 60^\circ = 10$ → the small hoop of 20 cm · the 60° parallel's plane 17,32 cm from O
(never written) · PRÉVOIR radii 17,32 (30° S) and 15,32 (angular radius 50°), never written · two opposite points
(30° N 10° E, 30° S 170° O): infinitely many great circles.

Place 2: globe R = 15 cm (18 px/cm, 270 px), seen 15° above the equator · under the ring: Cayenne −47 px, Mamoudzou
−127 px, Saint-Pierre +143 px, Pondichéry −14 px (y up from the centre) · 1° of the ring = 4,7 px, 18,8 px under the
loupe ×4 · Saint-Pierre from the pole $90 - 47 = 43$ · the swapped Mamoudzou point (45° S ; 13° E) is about 4 700 km
from the real one on the Earth (never written) · Greenwich 51 marks up the ring.

Place 3: globe R = 50 cm (5,4 px/cm, 270 px) · Nouméa ↔ Papeete $360 - 166 - 150 = 44$° across 180 (Basile's 16, his
sum 316) · 166° E and 166° O: $360 - 2 \times 166 = 28$° · the reverse (47° N ; 17° O).

Hook: three pins (21° S 55° E, 21° N 55° E, 55° S 21° E) all visible from 40° E / 10°. Check-up: 7 → 14, G(5 ; 3 ; 2).
Last round: $90 - 35 = 55$.

**Collisions (D12).** `node scripts/lesson-bank-numbers.mjs` cannot run on this lesson: it has no bank (`readBank`
throws). The script `design-new/espace-collisions.mjs` checked the 129 pairs of the unit's three pages (this page: 34
groups) on 2026-12-12 against the 35 banks of 3e, the 34 built stories, the 20 class tests, the 33 other design pages
and each other: **no pair is shared inside the unit** (the rule D12 compares the stories of one unit). Platform-wide,
pairs of two numbers ≥ 10 of this page stand on a line of other units' stories (10 ; 20 — seven stories, 35 ; 20, 15 ;
30, 10 ; 70, 15 ; 17, 12 ; 77, 20 ; 40, 30 ; 31) and banks — common pairs, outside the unit; listed, not moved. The
official script run with the unit's nearest bank (`volume-boule-et-assemblages --check …`) gives CLEAR for every pair of
this page but « 18 ; 150 » and « 60 ; 120 », for its rule « every number ≥ 100 found in the bank » (150 is Papeete's
real longitude, 120 the two pins' gap: kept). Before it, the unit moved its own numbers (the two other pages list it).
When the compiler generates this lesson's bank, `world/story.test.js` reads it (`storiesOf({ unitOf:
'se-reperer-sur-une-sphere' })`); a pair that collides is replaced, and the replacement written here.

**Reserved for this lesson** (the unit's two other lessons must not use them): the coordinates above; R = 20 with 17,9 /
20,9; R = 15; R = 50; 44 and 28 degrees; (0° ; 0°).

**Presses:** the longest typed answer is 3 keys (166, 150); a turn of the globe is one drag (snapping to whole degrees, ←
→ keys step 1°, Shift 10°); the arch and the ring the same, or typed.

## The voice

As in the unit's lessons: Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a question's
options; every spoken sentence is on screen, at most 150 characters; a step waits for the sentence's end, only his gesture
cuts it. **New readings for `kit2d/spokenMath.js` (with tests):** « $21^\circ\,\text{S}$ » « 21 degrés sud »,
« $55^\circ\,\text{E}$ » « 55 degrés est », « $52^\circ\,\text{O}$ » « 52 degrés ouest », « $(21^\circ\,\text{S} ;
55^\circ\,\text{E})$ » « 21 degrés sud, 55 degrés est »; « N » « nord ». Sentences built on HIS numbers stay text. Run
`generate-voice.mjs --count` first and report the characters; later passes `--missing`. Sounds (CC0 recordings,
`public/sounds/pen-pal-globe/SOURCES.md`): a string pulled taut, a wooden hoop set on a globe, a globe turning on its
pivot (a soft creak), a brass click at each 10°, a pin pushed into vinyl, paper of a letter; the rest from the shared
`fx/`; the music « Quiet Study Groove ».

## The walk — `apps/web/e2e/pen-pal-globe.mjs`, 1366×768

On the model of `giant-game.mjs`: every gesture with the real mouse (the string's end dropped on the pin, the string's
middle dragged and released, both hoops on each circle, the globe turned until a dot is under the ring, the loupe, the
arch swung and the ring slid, « Épingler »); a wrong try first in each place (the big hoop on the parallel, Saint-Pierre
read « 43 », a pin at N instead of S), asserting the right value is NOT on screen and HIS is; each prediction run, then a
new case dealt; each copy with one wrong hole, then right; no formula wider than its card; `noCover` on every place; the
three globes' first screenshots looked at (risk 5); the map as a teacher and as a student; `E2E_RESUME=1` inside place 2
(the globe's angle) and place 3 (the arch and the ring); the last round and the end card. Count the presses of the
longest answer (166: three keys).

## The files

- World: `apps/web/src/lessons/common/gameworld/penPalGlobe/` (`PenPalGlobe.jsx`, `engine.js`, `art.js`, `field.js` —
  pure: the orthographic projection and its visibility, parallels, meridians and great circles as polylines, the great
  circle through two points, the arc lengths, a hoop's fit, the land outlines projected —, `land110.js` (the simplified
  public-domain outlines, a data file), `labs.js` (`benchOf`: « Le globe et le cerceau », « Le globe gradué »),
  `penPalGlobe.css`, `penPalGlobe.test.js`, `places/common.js`, `places/fil.js`, `places/laiton.js`, `places/expo.js`),
  prefix `gb` (free: no `.gb-` in any world, the kit or the lab, 2026-12-12), on `kit2d/place.js › placeKit`.
- The gesture library: `h.globe` (`kit2d/gestures/space/globe.js`, modes `turn` and `two-sliders`, on `slideOn` and
  `tracks/angle.js`) must be built first, with its unit tests (GESTURE_LIBRARY_DESIGN.md §10.1).
- Lesson: `college/3e/espace_geometrie/representer-l-espace/se-reperer-sur-une-sphere/` made by the compiler from its
  blueprint (`lesson.blueprint.mjs`, its `flat` part naming the world `pen-pal-globe`, the keys and the module texts
  above); `world/story.js` (the kit2d STORY), `world/story.test.js` (its own oracle, the words guard), `world/voice.js` on
  `kit2d/spokenMath.js`, `world/journey.js`, `world/keys.js`, `deck.js`; `lesson.pack.js` on `pen-pal-globe`;
  `npm run generate:lesson-index`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- « Mon labo »: a new atelier is owed (LESSON_LAB.md §0): « L'atelier du globe » — the bench 2 globe with a wall of
  situations (a flight, a weather buoy, the antipodes).

## The risks

1. **A globe in 2D must stay a sphere.** Every curve is computed and projected (never an ellipse by eye); the hidden halves
   dotted; a test projects ten points of each circle and checks they lie on the drawn polyline, and that a pin on the
   hidden side is never drawn solid.
2. **The land outlines.** Natural Earth 110 m is public domain (no credit required, credit given in `SOURCES.md`); the
   file is simplified to ≤ 40 kB and checked: each town of the story lies on land (or on its island's outline) at its
   rounded coordinates — small islands (Saint-Pierre, Mayotte, La Réunion) may be missing at 110 m: they are drawn as dots
   from their coordinates, never guessed.
3. **Rounded real coordinates.** A pupil who checks on his phone finds 20,9° S for Saint-Denis: the world says once,
   in place 2, « Pour l'expo, on arrondit au degré. »
4. **`h.globe` is not built.** The two places that need it wait for it; it is a preset of `slideOn` (built), so its cost is
   small, but its tape (resume) must be proved like every verb.
5. **Zéro beside a big globe.** He stands on the floor at the stand's foot, at his standing size, never on the globe; check
   each place's first screenshot by eye.
6. **The arch view turns.** In place 3 the globe and its frame turn so the arch faces Zéro: the turn is a fade-slide of
   0,5 s, never a jump, and the floor ring's numbers stay readable during it.
7. **The 180° meridian.** It is drawn and labelled, crossed by the view, never taught as « la ligne de changement de
   date » (excluded).
8. **Two meanings of « parallèle ».** The geometry word (two parallel lines) and the geography word: window 1 says once
   « un parallèle (de la Terre) : un cercle de la sphère parallèle à l'équateur ».

## Open questions for the founder (defaults chosen)

- **Real towns or invented places?** Default: real towns of French collèges overseas and of French schools abroad, rounded
  to the degree — it teaches geography with the maths. If he prefers no real place, the same numbers become « l'île
  de la correspondante » on a blank globe (places 2 and 3 lose their lands).
- **Two windows, not three.** Default: placing a point (P3) is the lesson's problem without a key, like
  `triangles-semblables`' broken tile. A third key « placer un point » can be APPENDED to `KEYS` if he wants its window.
