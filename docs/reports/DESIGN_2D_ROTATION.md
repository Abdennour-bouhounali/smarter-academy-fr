# 2D design — `rotation` on its own world « La fête foraine » (`fun-fair`)

**Status:** designed on 2026-12-12 by a design agent, with the chapter's three other lessons (`homothetie`,
`effet-d-une-homothetie`, `frises-pavages-rosaces`). Not validated by the founder. The lesson is NOT built: no folder,
no bank, no class test. Every number below was recomputed by a script the same day
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/rotation-check.mjs`, a scratch file, its own oracle: the
rotations are computed from cos / sin, the areas by the shoelace formula, the pixel positions from the scales; it ends on
« rotation: every line ok »), and its 48 groups of numbers were checked for collisions (« Collisions » below): 0 collide.
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Models to read in code:** the
newest kit2d worlds built from a design page — `giantGame/` (`triangles-semblables`: a geometry place whose verdict is
an overlay laid on HIS answer) and `fireCadets/` (`grandeurs-composees`: three keys, three benches). **Skeleton:**
`npm run lesson:new -- rotation --world fun-fair`, then `npm run world2d:new -- --lesson rotation --world fun-fair
--name "La fête foraine"`.

## The brief — each skill and where it is taught

| Learning point                                                                 | Key (new id)                          | Place                       | As               |
| ------------------------------------------------------------------------------ | ------------------------------------- | --------------------------- | ---------------- |
| P1 — the image of a POINT by a rotation of centre, angle and sens given        | `image-point` « L'image d'un point »  | 1. La grande roue           | STAGE (module 1) |
| the link angle ↔ rotation (reperes-2019: « le lien est fait entre angle et rotation ») | `image-point` (VARIER, the reverse)   | 1. La grande roue           | BEAT             |
| P2 — the image of a FIGURE (the images of its vertices; the same figure, turned) | `image-figure` « L'image d'une figure » | 2. Le camion-grue         | STAGE (module 2) |
| P3 — lengths, angles and areas kept: compute a measure on the image            | `conservation` « Ce que la rotation garde » | 3. L'arche lumineuse   | STAGE (module 3) |
| check-up: an angle, a circle, a translation keeps lengths, the equilateral triangle | the parcel run                    | before place 1              | kit2d `createParcelRun` |

`world/journey.js › KEYS = ['image-point', 'image-figure', 'conservation']`, `MODULE_KEYS = { 1: [image-point],
2: [image-point, image-figure], 3: [image-point, image-figure, conservation] }`. Three places, one per key (A4bis: each
learning point needs its own situation; the angle ↔ rotation link is a beat of place 1, the reverse question). The
blueprint's modules: 00 échauffement, 01–03 the places, then the compiler's standard modules (fiche, défi brevet,
évaluation). `teachingScope.exclude`: the centre found from a figure and its image (perpendicular bisectors), the
composition of two rotations, rotations on coordinates other than the quarter turn on a grid.

**New texts of `lesson.config.js`** (through `lesson.blueprint.mjs`):

- description: « Le jour du montage de la fête foraine : tourner la grande roue et savoir où arrive une ampoule, poser
  au sol la place d'un stand avant que la grue le tourne, calculer les mesures d'un soleil lumineux sans monter le
  mesurer. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : mesurer un angle, le cercle, ce que garde une
  translation, le triangle équilatéral. »
- module 1 « La grande roue » — « La roue tourne d'un angle, dans un sens : où arrive une ampoule ? Une corde attachée
  au moyeu le dit. » — action « Je tourne la corde ».
- module 2 « Le camion-grue » — « La grue tourne un stand autour de sa tourelle : je pose son gabarit là où il
  arrivera. » — action « Je pose le gabarit ».
- module 3 « L'arche lumineuse » — « Six rayons, un seul mesuré : la rotation garde les longueurs, les angles et les
  aires. » — action « Je reporte les mesures ».

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                       | Lived in                                              | Stated in |
| ----------------------------------------------------------------- | ----------------------------------------------------- | --------- |
| « rotation », « centre », « angle », « sens » (« sens des aiguilles d'une montre » / « sens inverse ») | place 1, goals 1–2 (the wheel turned, the rope swung) | window 1 |
| « image » of a point: $OM' = OM$ and $\widehat{MOM'} = \alpha$, in the sens given | place 1, goal 2 (the rope's length kept, its angle) | window 1 |
| two sens, two angles for one move ($65^\circ$ one way is $295^\circ$ the other) | place 1, VARIER (the reverse)                  | window 1  |
| the image of a figure = the figure of the images of its vertices  | place 2, goal 2 (three chalk crosses are enough)      | window 2  |
| the figure turns too (it is not slid); a segment and its image make the angle of the rotation | place 2, goals 1–2 and the trap (the nacelle hangs straight) | window 2 |
| a rotation keeps lengths, angles, areas (« conserve »)            | place 3, goals 1–2 (the tags laid on the rays)        | window 3  |
| $360^\circ \div n$ between $n$ identical pieces around a centre   | place 3, PRÉVOIR (the signs of 5 and 8 rays)          | window 3  |

**Words.** Before window 1: « moyeu », « rayon » (a spoke), « nacelle », « quai », « cran », « tourner de … degrés »,
« dans le sens des aiguilles d'une montre », « dans l'autre sens ». Born in window 1: « rotation », « centre », « image »,
« sens inverse des aiguilles d'une montre ». Born in window 2: « figure image », « sommets ». Born in window 3:
« conserve ». `story.test.js`'s word guard: « rotation » and « image » are never in a spoken sentence of place 1 before
window 1, « conserve » never before window 3.

**The no-copy table (A4)** — the lesson, then against the chapter:

| Place                | Unknown                                   | Gesture (library verb)                                                     | Object                                         |
| -------------------- | ----------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------- |
| 1. La grande roue    | the POSITION of the image of a point      | `turn` the wheel by its rim (goal 1); a rope tied at the hub, its free end a `point` laid on the lamp then swung (`turn` with the length locked) | the wheel, its lamps, the technician's rope, the lift's basket |
| 2. Le camion-grue    | the image FIGURE (where, and turned how)  | `rigid` — carry the plywood template and turn it about its own pin (no turn about O is offered); `point` chalk crosses | the crane, the stands' footprints, the template, chalk |
| 3. L'arche lumineuse | a MEASURE (length, angle, area) of an image | `link` — drag a measure tag from the measured ray onto the homologous part of another ray; `ask` the totals | the sun sign lying on the ground, its six rays, the tags |
| `homothetie` 1–3     | the image by an enlargement / the ratio   | `slideOn` a ray from the lamp, `point` on the paper, `rulerTool`           | a light table, a darkroom, a shadow show       |
| `effet-d-une-homothetie` 1–3 | an AREA ×k², a VOLUME ×k³, the NATURE of an image | `assemble` labels, `cubes` / `level`, `labelDrop`             | labels, soap moulds, a shop sign               |
| `frises-pavages-rosaces` 1–3 | WHICH transformation, the ANGLE of a rosace, the CHAIN that builds one | `fold` / `centre` + `turn` / `rigid.translate` on a tracing, `turn` of a pinned tracing until it clicks, `repeat` | a tile workshop's wall, a rosace panel, an entrance floor |

No two rows share (unknown, gesture). The two `turn`s of the chapter (place 1 here, place 2 of the rosaces) differ in
their unknown (a position; the angle at which a rosace comes back on itself) and their object.

## The story — its own, logical

On the Monday of the spring fair (« la foire de printemps »), the fair is being SET UP on the esplanade by the river.
Nothing is open, nothing is sold, no stall is a game of chance: the forains assemble, test and light their rides.
Two pupils of 3e, Maëlle and Sofiane, help the town's festival service (« le service des fêtes ») for the day; Zéro is
with them.

- **Zéro** travels between the three places by the kit's ride (A20): the grande roue stands at the far end of the
  esplanade (place 1), the crane works at the car park behind the market hall where the trucks are unloaded (place 2),
  the entrance arch is assembled at the town end of the avenue (place 3) — each ride crosses part of the town. In every
  place he is on foot, at his standing size, on the ground at the near edge of the scene, bottom left; he never rides a
  nacelle or the crane.
- **People:** Mme Roussel (who runs the grande roue), M. Ferrand (the crane operator), M. Diallo (the electrician of
  the arch), Maëlle and Sofiane, and Jules (the pupil whose mistakes are discussed). No name of the chapter's other
  stories (« Ombres et lumière », « La savonnerie », « Les carreaux de ciment »).
- **Words before the first window:** see « Words ». Each object is drawn and named on screen before a sentence uses it
  (the hub, a spoke, a nacelle, the quai, the technician's rope, the lift's basket).
- No money, no brand, no prize, no betting stall; the decor is pale (sand ground, pale sky, the wheel's steel a soft
  grey), the shapes and handles brand blue; the lamps are the only saturated dots.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural,
automata museum, pyramids, treetop park, swimming pool, school fair, shared garden, ludothèque, orienteering race,
fire cadets, agility club, aquarium, chocolate workshop, games Saturday, paper mill, préau site, reuse workshop,
sailing base, school chime, school fablab, water jets, water service, skate park, island day. A fun fair appears in no
story or bank of the tree (grep « foraine », « manège » on 2026-12-12: none in a story).

## The opening question

**Asked at the start, by instinct, nothing judged** (at the esplanade's gate, the small children's wheel already
standing): a picture of « la petite roue » — six nacelles evenly spaced, each hooked 5,2 m from the hub (written on one
spoke). « Mme Roussel tend une guirlande droite entre deux nacelles voisines de la petite roue. Combien mesure la
guirlande ? » Answers (shuffled): « 5,2 m », « 10,4 m » (the diameter), « environ 5,45 m » (the arc
$2\pi \times 5{,}2 \div 6$: what the hooks travel, not the straight line). The picture is drawn at 40 px/m (hub to hook
208 px), its spokes visible, no angle written.

**Proved at the end** as a brevet copy (last round, part 3): $N_2$ is the image of $N_1$ by the rotation of centre the
hub and angle $360^\circ \div 6 = 60^\circ$, so $ON_2 = ON_1 = 5{,}2$ m and $\widehat{N_1ON_2} = 60^\circ$: the triangle
is isosceles with a $60^\circ$ apex, so equilateral (5e), and $N_1N_2 = 5{,}2$ m. The 5,2 m appears nowhere else in the
lesson; the equilateral fact is taught in place 3 (the tips of the sun's rays, 2,9 m). `hook.proved`: « $N_1N_2 = ON_1
= 5{,}2$ m ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue; the lamps,
  the chalk and the tags are the only saturated colours.
- The formula line is at the top, centred, in KaTeX; it writes what his hands did (« $OM' = OM = 9$ m »,
  « $\widehat{MOM'} = 90^\circ$ »); a chain is cut into one `$…$` per « = » so it wraps in Zéro's card; a card is four
  lines at most.
- **Every figure is exact.** The wheel, the footprints and the rays are drawn from computed coordinates
  (`field.js`: `rot(p, angle, centre)` with cos / sin, quarter turns exact through `gestures/geom/vec`), the angles
  are the real ones, one plane and one scale per scene (place 1: 18 px/m; place 2: a 1 m grid at 40 px/m; place 3:
  100 px/m), each with its drawn ruler.
- **Angles are counted from the point's first position to its image, in the sens said.** « dans le sens des aiguilles
  d'une montre » is drawn as a curved arrow ↻ beside the words, the other sens as ↺; the hub's ring prints the angle
  of the rope with its arrow, never a negative number.
- **The world judges by turning the real thing.** A position he sets is RUN: the wheel turns, the crane turns, the
  ghost of the measured ray turns onto the ray he tagged. What he set (his basket, his template, his tag) STAYS, drawn
  in the kit's colour for HIS answers, until his next gesture; the card says what is wrong with HIS choice, never where
  the right one is, never « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at display.
- A number is typed (a caret and « ⌨ tape le nombre »); a drag snaps (the rope: whole metres and 5°; the template:
  the grid's nodes and 15°; a tag: onto any part of a ray, the part under the drop lights); ±20° magnet and a tap path
  (tap the piece, then the place) for every carry; every handle ≥ 44 px.
- **No line of a copy prints the answer of another hole**; a test checks it for the four copies. A beat's final
  answer stays at least 2,5 s on screen when the voice is off.
- One unknown per place: the POSITION (place 1), the FIGURE (place 2), the MEASURE (place 3).

## Place 1 — « La grande roue » (`roue`, module 1, key `image-point`)

**The unknown:** where a point of the wheel arrives when the wheel turns by an angle, in a sens, about its hub.

**Arrival:** the ride's arrival sign « La grande roue »; Zéro gets off and walks to the foot of the wheel, on the quai's
left end, bottom left of the scene.

**The scene and its budget.** The wheel seen from the front fills the screen: hub $O$ at scene (470, 380), 18 px/m, the
rim (the nacelles' hooks) a circle of radius 17 m (306 px: from y 74 to y 686), 12 spokes and 12 nacelles one « cran »
($30^\circ$) apart, the quai at the bottom (the ground at y 704, the hub 18 m above it — never written). Lamps hang on
spokes at several distances from the hub. Around the hub, a graduated ring (radius 60 px) that reads the angle of the
rope with its arrow ↻ / ↺. Right of the wheel, the technician's boom lift (« la nacelle élévatrice ») with its basket.
Formula line y 0–56.

**Objects and gestures (A6):** the wheel — dragged by its rim (`turn` about $O$, snapping on the crans in goal 1);
the technician's rope — tied at the hub, its free end a 56 px ring he drags anywhere (`point`, polar snap: whole metres,
5°): dropped ON a lamp it locks its length to that lamp's distance (the rope's tag « 9 m » lights), then swung
(`turn`, the length kept) — the ring reads the angle from the lamp to the rope, with its sens; the lift's basket —
drives by itself under the rope's free end when he lets go; « Tourner la roue » — runs the asked rotation; a lamp —
tapped, it lights and shows its distance to the hub.

**VIVRE, goal 1 — « La nacelle de Maëlle » (the first mission: one clear gesture).** Played first: the wheel turns two
crans under his eyes and stops. Mme Roussel: « Maëlle est dans la nacelle verte. Amène-la au quai. » One handle: the
rim (a dotted arc shows the drag, once). The green nacelle hangs at « 8 o'clock » (its hook at $210^\circ$ from the
hub's right); the wheel turns only in its motor's sens in this goal (↺). He drags the rim: every nacelle and every lamp
travels on its own circle, each leaving a pale trail; the ring writes the angle turned. Two crans: the green nacelle
docks (a click), the ring reads « $60^\circ$ ↺ ». The line: « 2 crans de $30^\circ$ : $60^\circ$ ». The trails stay:
the outer ones long, the inner ones short — the same angle (nothing is said yet; the trap comes back to it).

**VIVRE, goal 2 — « L'ampoule à changer ».** M. Diallo's colleague, on the boom lift: « Une ampoule est grillée. Mme
Roussel va faire tourner la roue de $90^\circ$ dans l'autre sens (↺). Mets mon panier là où l'ampoule va s'arrêter. »
The burnt lamp $A$ hangs 9 m from the hub on the spoke at $60^\circ$.

- He drags the rope's end onto the lamp: it locks (« 9 m »); he swings it: the ring reads his angle and sens. He lets
  go: the basket drives under the rope's end. « Tourner la roue »: the wheel turns $90^\circ$ ↺; the lamp travels on its
  circle and stops at $A'$ (scene (329,7 ; 299)).
- Right (the rope 9 m, $90^\circ$ ↺): the lamp stops in the basket; the technician changes it (a click, the lamp
  lights). The line: « $OA' = OA = 9$ m » and « $\widehat{AOA'} = 90^\circ$ ↺ ».
- **His mistakes, played** (the basket stays where HE put it, the lamp stops where the wheel takes it):
  - the rope's end never laid on the lamp (his rope 11 m): « Ton panier est à 11 m du moyeu ; l'ampoule tourne sur son
    cercle, à 9 m. »
  - his angle $60^\circ$: « Ton panier est à $60^\circ$ de l'ampoule : la roue a tourné de $90^\circ$. »
  - his sens ↻: « Ton panier est tourné dans le sens des aiguilles d'une montre ; la roue tourne dans l'autre sens. »
- Second lamp $B$, 12 m from the hub on the spoke at $150^\circ$: « Cette fois, la roue tourne de $95^\circ$ dans le
  sens des aiguilles d'une montre. » (stops between two spokes: the technician stops the wheel by hand). Right: the
  basket at $55^\circ$, scene (593,9 ; 203,1). Same verdicts.

Mme Roussel, after the two lamps (one card, ≤ 4 lines): « Pour savoir où s'arrête une ampoule, il me faut trois
choses : autour de quoi la roue tourne, de combien, et dans quel sens. »

**DIRE**

1. « Quand la roue tourne, une ampoule… » Right: « reste à la même distance du moyeu et tourne du même angle que la
   roue. » Wrong: « avance de la même longueur que les nacelles » (« L'ampoule près du moyeu a laissé une trace plus
   courte que les nacelles, pour le même angle. »), « s'éloigne du moyeu » (« Ta corde mesurait 9 m avant et après :
   l'ampoule est restée sur son cercle. »).
2. « Pour placer le panier, il faut connaître… » Right: « le centre, l'angle et le sens. » Wrong: « l'angle
   seulement » (« $90^\circ$ dans un sens ou dans l'autre : l'ampoule ne s'arrête pas au même endroit. »), « la
   longueur du chemin de l'ampoule » (« Deux ampoules du même rayon font des chemins différents pour le même
   angle. »).

**PRÉVOIR.** A lamp, an angle and a sens are dealt. First by eye: « Au-dessus ou au-dessous du moyeu ? » (judged
after). Then he lays and swings the rope; the wheel runs, the lamp stops; its own place is then shown and a new case is
dealt; « Pourquoi ? » (reasons dealt anew). Cases: 6 m, $80^\circ$ ↻ (lands below, at $330^\circ$) · 13 m, $75^\circ$ ↺
(above, at $15^\circ$) · 5 m, $55^\circ$ ↻ (above, at $45^\circ$) · 10 m, $85^\circ$ ↺ (below, at $285^\circ$).

**VARIER**

- **The reverse — the angle from a point and its image** (the link angle ↔ rotation). Sofiane photographed lamp $C$
  (11 m from the hub) before and after a test turn: both positions are drawn. « De quel angle, et dans quel sens, la
  roue a-t-elle tourné ? » He lays the rope on $C$, swings it onto $C'$ (the ring reads it), then types the angle and
  picks the sens. Right: $65^\circ$ ↻ — and also $295^\circ$ ↺: the world accepts both and writes them together,
  « $65^\circ$ ↻ ou $295^\circ$ ↺ : le même arrêt ». His other angle: the wheel turns by HIS angle from $C$, and its
  stop is drawn beside $C'$: « Avec $70^\circ$ ↻, l'ampoule s'arrête avant la photo. »
- **The trap — « la grande trace ».** Jules: « La lampe $E$ du bord a fait un grand chemin, la lampe $F$ près du moyeu
  un petit : $E$ a tourné plus que $F$. » (E 13 m and F 6,5 m from the hub, on the same spoke; the wheel turned
  $60^\circ$; their trails 13,61 m and 6,81 m are drawn, never written as numbers). « $E$ a-t-elle tourné plus que
  $F$ ? » Right: « Non : les deux ont tourné de $60^\circ$ ; $E$ est plus loin du moyeu. » Wrong: « Oui, deux fois
  plus » (« Pose la corde sur $E$ puis sur $F$ : l'anneau lit $60^\circ$ les deux fois. »), « Oui, un peu plus »
  (« L'angle se lit au moyeu, pas sur la trace. »).
- **Jules's mistake — family `sens`.** « La roue tourne de $90^\circ$ dans le sens inverse des aiguilles d'une montre.
  J'ai mis le panier à $90^\circ$ de la lampe $G$, dans le sens des aiguilles. » (G 8 m from the hub, at $180^\circ$;
  his basket above the hub, the lamp stops below it.) « Qu'a fait Jules ? » Right: « Il a tourné dans l'autre sens. »
  Wrong: « Il s'est trompé d'angle » (« Son panier est bien à $90^\circ$ de la lampe. »), « Il a pris la mauvaise
  longueur » (« Son panier est à 8 m du moyeu, comme la lampe. »). He then swings the rope himself.

**ÉCRIRE — the copy.** « Mme Roussel repère la roue dans un repère d'origine le moyeu $O$, unité : le mètre. L'accroche
de la lampe $A$ a pour coordonnées $(12{,}5 ; 4{,}5)$. La roue tourne de $90^\circ$ dans le sens inverse des aiguilles
d'une montre. 1) Construis l'image $A'$ de $A$. 2) Donne les coordonnées de $A'$. 3) Le panier doit-il monter plus haut
que pour $A$ ? Justifie. »

- « $A'$ a pour coordonnées ( [[−4,5]] ; [[12,5]] ). »
- « $OA'$ [[= OA|= 2 × OA|= OA + 90]] : $A'$ est sur le cercle de centre $O$ qui passe par $A$. »
- « $A'$ est à [[12,5]] m au-dessus du moyeu, $A$ à 4,5 m : le panier monte [[plus haut|moins haut]]. »

(« 12,5 » is a hole twice; no line prints another's answer.) The window opens after the copy.

## Place 2 — « Le camion-grue » (`grue`, module 2, key `image-figure`)

**The unknown:** the image of a whole figure — where it lands AND how it is turned.

**Arrival:** the ride's arrival sign « Le parking des camions »; Zéro walks onto the car park and stands at its near
edge, bottom left.

**The scene and its budget.** The car park seen from above fills the screen: its pale asphalt carries a chalked grid of
1 m squares (40 px/m), the crane truck's turret $O$ at scene (400, 330) (the scene spans x −9 to 13 m, y −8,9 to
6,8 m around it). The jib is a long blue arm from $O$; under its hook hangs the load, seen from above as its footprint.
Stands to be set down lie on pallets around the truck. The turret's ring (radius 50 px) reads the jib's angle with its
arrow.

**Objects and gestures (A6):** the jib — dragged by its tip (`turn` about $O$; goal 1 only); the plywood template
(« le gabarit ») of the stand that will be moved — carried anywhere (`rigid`: translate with the grid's magnet, turn
about its own pin with its ⟳ handle, 15° snaps; flip is offered too, ⤒, so the mirror mistake can be made); chalk — a
tap on a grid node drops a cross (`point`), three crosses are joined by the world in the order of the stand's corners;
« Tourner la grue » — runs the asked rotation with the real stand; the stand — tapped, its corners show their letters.

**VIVRE, goal 1 — « La caisse du carrousel ».** M. Ferrand: « La caisse doit être posée sur le contour tracé à la
craie. Tourne la grue. » The house-shaped footprint $ABCDE$ — $A(2 ; 1)$, $B(6 ; 1)$, $C(6 ; 4)$, $D(4 ; 6)$,
$E(2 ; 4)$, area 16 m² — hangs under the hook; the chalk outline waits at $A'(1 ; −2)$, $B'(1 ; −6)$, $C'(4 ; −6)$,
$D'(6 ; −4)$, $E'(4 ; −2)$. He drags the jib: the stand turns WITH the jib, each corner on its own circle, its door side
turning too; its ghost stays on the pallet. At $90^\circ$ ↻ it settles on the chalk (a click). The line:
« $90^\circ$ ↻ : chaque coin a tourné de $90^\circ$ autour de la tourelle ». Each corner's arc is left as a trace.

**VIVRE, goal 2 — « Le stand de barbe à papa » (the unknown).** M. Ferrand: « Le stand de barbe à papa va tourner de
$90^\circ$ dans le sens inverse des aiguilles d'une montre. Pose le gabarit au sol, là où il arrivera : on doit vider la
place avant. » The footprint $(−6 ; 1)$, $(−3 ; 1)$, $(−3 ; 3)$, $(−5 ; 4)$ (its counter on the side $(−6 ; 1)$–$(−3 ; 1)$,
area 6,5 m²) lies on its pallet; the template lies beside the truck. He carries and turns the template, or chalks three
corners (both are offered: the chalk is the method window 2 will name). « Tourner la grue »: the real stand lands at
$(−1 ; −6)$, $(−1 ; −3)$, $(−3 ; −3)$, $(−4 ; −5)$.

- Right: the stand covers his template exactly (`coincide`), a click; the line: « le stand a tourné de $90^\circ$ ↺ :
  ses côtés aussi ».
- **His mistakes, played** (his template stays, the stand lands where the crane takes it):
  - slid without turning (his template at $(−4 ; −3)$, $(−1 ; −3)$, $(−1 ; −1)$, $(−3 ; 0)$: its counter corner on the
    right spot, its counter facing the same way as on the pallet): « Ton gabarit est posé comme sur la palette : en
    tournant, la grue fait tourner le stand aussi. »
  - turned the other way: « Ton gabarit a tourné de $90^\circ$ dans le sens des aiguilles d'une montre ; la grue tourne
    dans l'autre sens. »
  - turned right but laid elsewhere: « Ton gabarit a bien tourné de $90^\circ$, mais son coin du comptoir est à 1,4 m de
    la tourelle : sur la palette, il en est à 3,2 m. » (the distances are of HIS template and of the stand's own
    corner, both on screen).
  - flipped (⤒): « Ton gabarit est retourné : le comptoir est passé de l'autre côté. »
- **Three crosses are enough.** Sofiane chalks the images of three corners with the rope method of place 1 (the jib's
  trolley gives each corner's distance, the ring the angle); the world joins them: the fourth corner is where the
  template's is. Maëlle: « Trois coins, et je trace le reste à la règle. »

**VIVRE, goal 3 — « La guérite »** (a turn that is not a quarter turn). The booth of the bumper cars, a rectangle 3 m ×
2 m — $(−7 ; −1)$, $(−4 ; −1)$, $(−4 ; −3)$, $(−7 ; −3)$, its door on the first side — will turn $60^\circ$ ↻. Its image
— $(−4{,}37 ; 5{,}56)$, $(−2{,}87 ; 2{,}96)$, $(−4{,}6 ; 1{,}96)$, $(−6{,}1 ; 4{,}56)$ — is off the grid's nodes: the
template is the only tool (its magnet is the 15° snap, not the nodes). Same verdicts.

**DIRE**

1. « Pour construire l'image du stand, il suffit… » Right: « de construire les images de ses sommets, puis de les
   relier. » Wrong: « de déplacer le stand jusqu'à l'image d'un coin » (« Le gabarit glissé jusqu'au bon coin était
   tourné comme sur la palette : le stand ne l'a pas couvert. »), « de construire l'image de son centre » (« Le centre
   ne dit pas comment le stand est tourné. »).
2. « Le côté du comptoir et son image font un angle de… » Right: « $90^\circ$, l'angle de la rotation. » Wrong:
   « $0^\circ$ : ils sont parallèles » (« Le comptoir regardait vers le bas, il regarde maintenant vers la droite. »),
   « $180^\circ$ » (« Un demi-tour l'aurait mis tête en bas. »).

**PRÉVOIR.** A stand, an angle and a sens are dealt. By eye first: « Le comptoir regardera vers où ? » (four arrows).
Then he lays the template; the crane runs; its own result is drawn and a new case is dealt; « Pourquoi ? ». Cases
(each a footprint of the car park, drawn from its corners): the ticket booth turned $90^\circ$ ↻ · the generator turned
$180^\circ$ (the half-turn: the same in both sens — the world says so when he asks for a sens) · a rectangular kiosk
turned $45^\circ$ ↺ · the house of goal 1, back, $90^\circ$ ↺.

**VARIER**

- **The reverse.** The stand of churros is already set down; its pallet is empty but marked. « De quel angle, dans quel
  sens la grue l'a-t-elle tourné ? » He turns the jib's ghost from the pallet to the stand (the ring reads it) and types
  the angle, picks the sens; right: $90^\circ$ ↻ (or $270^\circ$ ↺, both accepted, written together).
- **The trap — « la nacelle ne se retourne pas »** (a call-back to place 1). Maëlle's photo: the green nacelle at the
  bottom, then at the top after a half turn of the wheel. « La nacelle du haut est-elle l'image de la nacelle du bas par
  la rotation de centre le moyeu et d'angle $180^\circ$ ? » Right: « Non : son crochet a tourné, mais la nacelle pend
  toujours droite ; l'image serait tête en bas. » (the world draws the true image of the nacelle, upside down, as a
  ghost beside the real one). Wrong: « Oui, elle a fait un demi-tour autour du moyeu » (« Regarde son toit : il est
  toujours en haut. »), « Oui, puisqu'elle est en face » (« En face, oui ; mais une figure image est tournée aussi. »).
- **Jules's mistake — family `centre`.** Jules has turned the cotton-candy template by $90^\circ$ ↺ about its own counter
  corner. « Qu'a fait Jules ? » Right: « Il a tourné autour du mauvais point : la grue tourne autour de sa tourelle. »
  Wrong: « Il a tourné dans le mauvais sens » (« Son gabarit a bien tourné ↺. »), « Il a pris le mauvais angle »
  (« Son gabarit a bien tourné de $90^\circ$. »). He lays the template right.

**ÉCRIRE — the copy.** « Sur le quadrillage du parking (unité : le mètre), la tourelle est en $O(0 ; 0)$ et le triangle
$ABC$ trace le pied d'un mât : $A(1 ; 2)$, $B(4 ; 2)$, $C(4 ; 5)$. La grue le tourne de $90^\circ$ dans le sens des
aiguilles d'une montre. 1) Construis l'image $A'B'C'$. 2) Donne les coordonnées de $B'$ et $C'$. 3) Quel angle forment
les droites $(AB)$ et $(A'B')$ ? »

- « $B'$ ( [[2]] ; [[−4]] ) et $C'$ ( [[5]] ; [[−4]] ). »
- « Pour construire $A'B'C'$, je construis [[les images des trois sommets|l'image du centre seulement|l'image de A seulement]] puis je les relie. »
- « $(AB)$ et $(A'B')$ forment un angle de [[90]]° : l'angle de la rotation. »

## Place 3 — « L'arche lumineuse » (`arche`, module 3, key `conservation`)

**The unknown:** a measure of an image — a length, an angle, an area — found from the original without measuring the
image.

**Arrival:** the ride's arrival sign « L'entrée de la foire »; Zéro walks to the arch's foot and stands on the pavement
at the near edge, bottom left.

**The scene and its budget.** The arch's sign lies on a tarpaulin before it is hoisted, seen from above: a sun — a
central disc of radius 1,6 m and six identical triangular rays, each the image of the next by the rotation of centre
$O$ (the disc's centre) and angle $60^\circ$ — at 100 px/m, $O$ at scene (480, 384) (the tips 2,9 m from $O$: from
y 94 to y 674). A ray is an isosceles triangle: base 1,8 m on the disc's side (its middle 1,7 m from $O$), height
1,2 m, slanted sides 1,5 m, area 1,08 m², tip angle 73,74° (« environ $74^\circ$ » on M. Diallo's protractor), base
angles 53,13° (never written). Ray 1 lies uncovered with M. Diallo's measures written on it; the five others are under
their protective film (their outlines visible, nothing written). The gap between two rays' base corners is 0,141 m
(14 px). On the right, M. Diallo's order form (the console).

**Objects and gestures (A6):** a measure tag of ray 1 (« 1,5 m », « 1,8 m », « $74^\circ$ », « 1,08 m² ») — dragged onto a
part of another ray (`link`): the world turns a ghost of ray 1 about $O$ onto that ray (by $60^\circ$, $120^\circ$…,
the arc drawn at $O$) and the part under his drop lights; a ray's film — peeled by a tap after the verdict, it shows
the measure (the world's own check); the order form's fields — typed (`ask`).

**VIVRE, goal 1 — « Les mesures d'un rayon ».** M. Diallo: « J'ai mesuré un seul rayon. Les autres sont sous le film
et je ne veux pas l'abîmer. Où vont mes mesures sur le rayon du haut ? »

- He drags each tag onto a part of ray 3 (turned $120^\circ$ from ray 1). The ghost of ray 1 turns $120^\circ$ about
  $O$ and lies on ray 3: a tag on the homologous part sticks and lights (« 1,5 m » on a slanted side, « 1,8 m » on the
  base, « $74^\circ$ » at the tip, « 1,08 m² » inside); a tag on another part stays where HE dropped it, in his colour:
  « Le rayon 1 tourné de $120^\circ$ pose son côté de 1,8 m sur la base, pas sur ce côté-là. »
- Peeling the film of ray 3 after the four tags: the protractor and the tape find the same measures. The line:
  « $A_3B_3 = A_1B_1$, l'angle au bout aussi, l'aire aussi ».

**VIVRE, goal 2 — « La commande ».** M. Diallo: « Il me faut du ruban lumineux autour de chaque rayon, et du plexiglas
pour les six. » He types on the form: the strip around one ray $1{,}5 + 1{,}5 + 1{,}8 = 4{,}8$ m, then for the six
$6 \times 4{,}8 = 28{,}8$ m; the plexiglas $6 \times 1{,}08 = 6{,}48$ m². A wrong total is laid as a strip along the rays
(his 14,4 m covers three rays only: « Ton ruban de 14,4 m fait le tour de trois rayons. ») or as plexiglas sheets
(his 1,08 m² covers one ray).

**VIVRE, goal 3 — « La guirlande des pointes » (the proof with pieces).** Maëlle: « On tend une guirlande droite d'une
pointe à la pointe voisine. Combien ? » The tips are 2,9 m from $O$ (written on ray 1). He drags the two radii $OT_1$,
$OT_2$ (two rods of 2,9 m) from the tarp onto the sign; the angle between them is $60^\circ$ (the ring). The triangle
$OT_1T_2$ is drawn; a third rod of 2,9 m, carried from the pile, closes it exactly (a click: three equal rods, three
equal angles). He types the garland: 2,9 m; for the six tips $6 \times 2{,}9 = 17{,}4$ m. A wrong length is drawn as
HIS rod: too long, it overhangs the tips; too short, it stops before.

**DIRE**

1. « Pour connaître les mesures du rayon du haut sans le mesurer… » Right: « il est l'image du rayon 1 par une
   rotation : ses longueurs, ses angles et son aire sont les mêmes. » Wrong: « on tourne aussi les mesures : $74^\circ +
   120^\circ$ » (« Le rayon tourne, son angle au bout reste le même : le film l'a montré. »), « on ne peut pas savoir »
   (« Le rayon 1 tourné s'est posé exactement sur le rayon du haut. »).
2. « Deux pointes voisines et le centre forment un triangle… » Right: « équilatéral : deux côtés égaux et un angle de
   $60^\circ$ entre eux. » Wrong: « rectangle » (« L'angle au centre mesure $60^\circ$. »), « quelconque » (« Les deux
   tiges de 2,9 m ont la même longueur. »).

**PRÉVOIR.** Another sign is dealt (M. Diallo's catalogue), its one ray measured. By eye first: « Plus ou moins de
ruban que pour le soleil ? ». Then he types the angle between two rays, the strip and the plexiglas; the world draws the
whole sign (its rays turned one by one) with HIS totals as strips and sheets, then its own; a new sign is dealt. Cases:
5 rays (base 0,9 m, slanted sides 0,75 m, height 0,6 m, area 0,27 m²) → $72^\circ$, 12 m, 1,35 m² · 8 rays (base 0,5 m,
sides 0,65 m, height 0,6 m, area 0,15 m²) → $45^\circ$, 14,4 m, 1,2 m².

**VARIER**

- **The reverse.** « Un soleil de 9 rayons a 3,15 m² de plexiglas en tout. L'aire d'un rayon ? L'angle entre deux
  rayons ? » 0,35 m², $40^\circ$. His area is drawn as one ray's sheet laid nine times around: too big, the sheets
  overlap; too small, gaps.
- **The trap — « le soleil de la buvette ».** The snack bar's hand-made sun: six rays cut by eye, ray 4 with sides of
  1,6 m. Sofiane: « Six rayons autour d'un centre : le rayon 4 est l'image du rayon 1, donc ses côtés mesurent
  1,5 m. » Right: « Non : on ne sait pas que c'est une rotation ; le rayon 1 tourné ne se pose pas sur le rayon 4. »
  (the ghost turned $180^\circ$ shows the gap). Wrong: « Oui, six rayons, c'est une rosace » (« Le rayon 1 tourné de
  $180^\circ$ ne couvre pas le rayon 4. »), « Oui, les angles entre rayons font $60^\circ$ » (« Des angles égaux entre
  rayons ne suffisent pas : les rayons doivent être les mêmes. »).
- **Jules's mistake — family `angle-tourne`.** « Le rayon 2 a tourné de $60^\circ$ : son angle au bout mesure
  $60^\circ$. » « Qu'a fait Jules ? » Right: « Il a pris l'angle de la rotation pour l'angle du rayon. » Wrong: « Il
  a oublié d'ajouter $74^\circ$ » (« Le rayon 2 est le rayon 1 tourné : son angle au bout est celui du rayon 1. »),
  « Rien » (« Le film du rayon 2 montre environ $74^\circ$. »). He drags the « $74^\circ$ » tag to ray 2's tip.

**ÉCRIRE — the copy.** « Le triangle $ABC$ est rectangle en $B$, $AB = 2{,}4$ m, $BC = 4{,}5$ m. Le triangle $A'B'C'$
est son image par la rotation de centre $O$ et d'angle $60^\circ$. 1) Donne $A'B'$. 2) Donne la mesure de l'angle
$\widehat{A'B'C'}$. 3) Calcule l'aire de $A'B'C'$. Justifie. »

- « $A'B' =$ [[2,4]] m et $\widehat{A'B'C'} =$ [[90]]°. »
- « L'aire de $ABC$ : $2{,}4 \times 4{,}5 \div 2 =$ [[5,4]] m². »
- « Une rotation [[conserve les longueurs, les angles et les aires|conserve seulement les longueurs|multiplie les aires par 60]] : l'aire de $A'B'C'$ est aussi 5,4 m². »

(The third line prints « 5,4 »: it is the answer of the second line's hole. Replaced: « … : l'aire de $A'B'C'$ est
la même que celle de $ABC$. »)

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au
brevet », and on its larger right half the BENCH (≈ 770 × 620 px, `kit2d/bench.js`, the world's `labs.js › benchOf`,
proved by `src/test/benchProof.js`), its formula line on top, centred, live. A bench never marks him; it is never on the
resume tape.

| Key            | Formula (cut per « = »)                                                  | Trap                                                            |
| -------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `image-point`  | $OM' = OM$ · $\widehat{MOM'} = \alpha$, dans le sens donné               | the sens forgotten; the arc's length taken for the angle        |
| `image-figure` | $A \mapsto A'$, $B \mapsto B'$, $C \mapsto C'$ · $\big((AB), (A'B')\big) = \alpha$ | sliding the figure to the image of one vertex without turning it |
| `conservation` | $A'B' = AB$ · $\widehat{A'B'C'} = \widehat{ABC}$ · $\mathcal{A}' = \mathcal{A}$ · $360^\circ \div n$ | adding the rotation's angle to a figure's angle            |

**Window 1 — 🎡 « L'image d'un point par une rotation ».** Idea: « La rotation de centre $O$, d'angle $\alpha$, dans un
sens donné, envoie le point $M$ sur le point $M'$ tel que $OM' = OM$ et $\widehat{MOM'} = \alpha$, dans ce sens. $M'$ est
l'image de $M$. » Method: 1. Trace le cercle de centre $O$ qui passe par $M$ (au compas). 2. Avec le rapporteur centré
en $O$, mesure $\alpha$ à partir de $[OM)$, dans le sens donné. 3. $M'$ est où ce côté coupe le cercle. Trap: « Tourner
de $65^\circ$ dans un sens, c'est tourner de $295^\circ$ dans l'autre. » Au brevet: the copy of place 1, now in its
words.

**Bench 1 — « La roue ».** Top, centred: « $OM' = OM =$ … » and « $\widehat{MOM'} =$ … ↻/↺ », live. One plane: a wheel
of spokes (its centre $O$ draggable on the plane), a point $M$ he drags anywhere, the angle as a dial he turns (or types,
$0^\circ$ to $360^\circ$) and the sens as two chips ↻ / ↺; $M'$, the circle, the arc of the angle and the two equal radii
are drawn live. « Faire tourner » runs the wheel so $M$ travels to $M'$. Cases: « Une ampoule, $90^\circ$ ↺ », « Le même
angle, l'autre sens », « $180^\circ$ : le demi-tour » (the two sens give the same point), « $360^\circ$ ». Quests: « Trouve
un angle et un sens qui amènent $M$ en bas du moyeu », « Place $O$ pour que $M'$ soit sur $M$ » (only $O = M$).

**Window 2 — 🏗️ « L'image d'une figure ».** Idea: « L'image d'une figure par une rotation s'obtient en construisant les
images de ses sommets, puis en les reliant. La figure image est la même figure, tournée de l'angle de la rotation : un
segment et son image forment cet angle. » Method: 1. Construis l'image de chaque sommet (window 1). 2. Relie-les dans
le même ordre. 3. Vérifie : un côté et son image forment l'angle $\alpha$. Trap: « Faire glisser la figure jusqu'à
l'image d'un seul sommet ne suffit pas : elle doit tourner aussi. » Au brevet: the copy of place 2.

**Bench 2 — « La plaque tournante ».** Top, centred: « $A \mapsto A'$ » and « $\big((AB), (A'B')\big) =$ … », live. One
plane on a grid: a polygon of 3 to 5 vertices he drags (snapping to the grid or free), the centre $O$ draggable, the angle
a dial or typed, the sens two chips; the image drawn live, each vertex joined to its image by its arc; a side chosen by a
tap shows its image and the angle between them. « Faire tourner » animates. Cases: « Le stand, $90^\circ$ ↺ », « Glissé
sans tourner » (the image of one vertex and a slid copy, side by side), « Un demi-tour », « Le centre sur un sommet ».
Quests: « Fais tomber l'image sur les nœuds du quadrillage » (a multiple of $90^\circ$ with $O$ on a node), « Trouve une
rotation qui laisse le carré à sa place » (its centre, $90^\circ$).

**Window 3 — ☀️ « Ce que la rotation garde ».** Idea: « Une rotation conserve les longueurs, les angles et les aires :
l'image d'un segment a la même longueur, l'image d'un angle la même mesure, l'image d'une figure la même aire. »
Method: 1. Reconnais que la figure est l'image d'une autre par une rotation (son centre, son angle). 2. Associe chaque
élément à son homologue. 3. Reporte la mesure, puis calcule. Trap: « L'angle de la rotation n'est pas un angle de la
figure : un rayon tourné de $60^\circ$ garde son angle de $74^\circ$. » Au brevet: the copy of place 3, and « $n$
figures identiques autour d'un centre : $360^\circ \div n$ entre deux ».

**Bench 3 — « Le soleil ».** Top, centred: « $n \times$ périmètre $=$ … » and « $n \times$ aire $=$ … », « $360^\circ
\div n =$ … », live. One plane: a sun of $n$ rays ($n$ from 3 to 12, typed or ± held); ONE ray editable by its three
handles (its base, its tip): its sides, its tip angle and its area are written on it; the $n$ rays are its images by
the rotations of $360^\circ \div n$, drawn live; a tag dragged onto any ray shows the ghost turning onto it. Cases:
« Le soleil de l'arche » (6 rays), « 5 rayons », « 8 rayons », « Le soleil de la buvette » (one ray changed: the bench
draws it apart, « pas une image »). Quests: « Un soleil dont la guirlande des pointes est égale au rayon » (6 rays),
« Un soleil de 12 m de ruban ».

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair
opens a repair on HIS numbers, A8): `sens` (turns the wrong way — repair: the rope swung both ways from his lamp, the
wheel run both ways, he picks the one Mme Roussel asked), `distance` (the image not at the same distance from the
centre — repair: the rope laid on the lamp first, its length locked before he swings), `glisse` (slides the figure
without turning it — repair: he turns the jib with the template hung under it), `centre` (turns about another point —
repair: the template pinned on the turret, he turns it), `angle-tourne` (takes the rotation's angle for a figure's —
repair: the film of the ray peeled), `arc` (reads the trail's length as the angle). Repair gestures are designed for
`sens`, `distance`, `glisse` and `centre`; the two others keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Un angle droit mesure… » $90^\circ$ ; wrong $180^\circ$ (« C'est un angle plat. »), $45^\circ$ (« C'est la moitié
   d'un angle droit. »). Topic « Mesurer et construire un angle au rapporteur » (6e).
2. « $M$ est sur le cercle de centre $O$ et de rayon 5 cm. $OM$ ? » 5 cm ; wrong 10 cm (« C'est le diamètre. »),
   « on ne peut pas savoir » (« Tous les points du cercle sont à 5 cm de $O$. »). Topic « Le cercle » (6e).
3. « $A'B'$ est l'image de $[AB]$ par une translation, $AB = 4{,}7$ cm. $A'B'$ ? » 4,7 cm ; wrong « plus long »
   (« Une translation fait glisser sans déformer. »), « on ne peut pas savoir » (idem). Topic « Ce qu'une translation
   conserve » (4e).
4. « Un tour complet mesure… » $360^\circ$ ; wrong $180^\circ$ (« C'est un demi-tour. »), $100^\circ$ (« Les degrés ne
   comptent pas par cent. »). Topic « Mesurer et construire un angle au rapporteur ».
5. « Un triangle isocèle a un angle de $60^\circ$ entre ses deux côtés égaux. Il est… » équilatéral ; wrong
   « rectangle » (« Aucun angle ne mesure $90^\circ$ : $180 - 60 = 120$ pour les deux autres, égaux. »), « seulement
   isocèle » (« Ses deux autres angles mesurent $60^\circ$ chacun. »). Topic « Le triangle équilatéral » (5e).

None of the topics has a built lesson today (`mesurer-et-construire-un-angle`, `ce-que-conserve-une-translation`,
`translater-une-figure` are « coming soon »): each is a plain name, never a link.

## The last round

1. **The parcel run — five questions:** « Rotation de centre $O$ : $OM = 7{,}5$ cm. $OM'$ ? » (7,5 cm ; wrong 15 cm,
   3,75 cm) · « $A'$ est l'image de $A$ par la rotation de centre $O$ d'angle $85^\circ$. $\widehat{AOA'}$ ? » ($85^\circ$ ;
   wrong $170^\circ$, $42{,}5^\circ$) · « Tourner de $25^\circ$ dans le sens des aiguilles d'une montre, c'est tourner dans
   l'autre sens de… » ($335^\circ$ ; wrong $25^\circ$, $155^\circ$) · « Une figure d'aire 17 cm² tourne autour d'un point.
   L'aire de son image ? » (17 cm² ; wrong 34 cm², 8,5 cm²) · « Un carré tourne de $90^\circ$ autour de son centre. Son
   image… » (est le carré lui-même ; wrong « est plus grande », « est à côté »).
2. **The sort — four notebooks**, two trays « image par la rotation » / « pas une image »: a segment of 3 cm and one of
   3 cm turned $50^\circ$ about $O$ (image) · a segment of 3 cm and one of 3,5 cm (pas) · a triangle and its mirror
   (pas: the order of its vertices turns the other way) · $M$, $M'$ with $OM = OM' = 5$ cm and $\widehat{MOM'} =
   90^\circ$ (image).
3. **The opening problem as a brevet copy:** « La petite roue a six nacelles régulièrement réparties, accrochées à 5,2 m
   du moyeu $O$. $N_2$ est l'image de $N_1$ par la rotation de centre $O$ qui amène chaque nacelle à la place de la
   suivante. 1) Quel est l'angle de cette rotation ? 2) Justifie que le triangle $ON_1N_2$ est équilatéral. 3) Quelle
   longueur de guirlande entre $N_1$ et $N_2$ ? »

   - « $360^\circ \div 6 =$ [[60]]° : c'est l'angle $\widehat{N_1ON_2}$. »
   - « $ON_2 = ON_1$ car [[une rotation conserve la distance au centre|les nacelles sont voisines|le triangle est rectangle]] ; un triangle isocèle avec un angle de 60° est [[équilatéral|rectangle]]. »
   - « La guirlande mesure [[5,2]] m. »

**End card:** his opening answer beside the proved one, « 5,2 m ».

## The numbers — all recomputed

Place 1 (hub at scene (470, 380), 18 px/m): rim 17 m → y 74 to 686, ground y 704; 12 nacelles, crans of $30^\circ$;
goal 1 from $210^\circ$ to $270^\circ$: $60^\circ$ ↺, 2 crans · $A$ 9 m at $60^\circ$, $90^\circ$ ↺ → $(−7{,}794 ; 4{,}5)$ at
$150^\circ$, scene (329,7 ; 299), start (551 ; 239,7) · $B$ 12 m at $150^\circ$, $95^\circ$ ↻ → $(6{,}883 ; 9{,}83)$ at $55^\circ$,
scene (593,9 ; 203,1) · prédictions: 6 m $50^\circ$ $80^\circ$ ↻ → $330^\circ$ $(5{,}196 ; −3)$ below · 13 m $300^\circ$
$75^\circ$ ↺ → $15^\circ$ $(12{,}557 ; 3{,}365)$ above · 5 m $100^\circ$ $55^\circ$ ↻ → $45^\circ$ $(3{,}536 ; 3{,}536)$ above ·
10 m $200^\circ$ $85^\circ$ ↺ → $285^\circ$ $(2{,}588 ; −9{,}659)$ below · reverse $C$ 11 m from $20^\circ$ to $315^\circ$:
$65^\circ$ ↻ = $295^\circ$ ↺ · trap trails at $60^\circ$: 13,61 m and 6,81 m · Jules $G$ 8 m at $180^\circ$: right $(0 ; −8)$,
his $(0 ; 8)$ · copy $(12{,}5 ; 4{,}5)$ → $(−4{,}5 ; 12{,}5)$, $OA \approx 13{,}29$ m < 17 m.

Place 2 (turret at scene (400, 330), 40 px/m, scene x −9…13 m, y −8,9…6,8 m): house $ABCDE$ $90^\circ$ ↻ → $(1 ; −2)$,
$(1 ; −6)$, $(4 ; −6)$, $(6 ; −4)$, $(4 ; −2)$, area 16 m² both · cotton candy $90^\circ$ ↺ → $(−1 ; −6)$, $(−1 ; −3)$,
$(−3 ; −3)$, $(−4 ; −5)$, area 6,5 m², a simple polygon · his slid template $(−4 ; −3)$, $(−1 ; −3)$, $(−1 ; −1)$,
$(−3 ; 0)$ · the counter corner $(−3 ; 1)$ at 3,16 m from $O$ (« 3,2 m »), his misplaced one at 1,41 m (« 1,4 m ») ·
booth 3 m × 2 m $60^\circ$ ↻ → $(−4{,}37 ; 5{,}56)$, $(−2{,}87 ; 2{,}96)$, $(−4{,}6 ; 1{,}96)$, $(−6{,}1 ; 4{,}56)$, its sides
3 and 2 kept · every corner, original and image, inside the scene · copy $A(1 ; 2)$, $B(4 ; 2)$, $C(4 ; 5)$ $90^\circ$ ↻
→ $(2 ; −1)$, $(2 ; −4)$, $(5 ; −4)$, $(AB)$ and $(A'B')$ at $90^\circ$.

Place 3 (centre at scene (480, 384), 100 px/m): tips at 2,9 m → y 94 to 674 · ray base 1,8, sides 1,5, height 1,2,
area 1,08, tip angle 73,74°, base angles 53,13°, base corners 1,924 m from $O$ (outside the 1,6 m disc), half-width
$27{,}9^\circ$ (< $30^\circ$: the rays never overlap), gap 0,141 m · each of the six rays keeps 1,5 / 1,08 / 73,74 ·
strip 28,8 m, plexiglas 6,48 m², tips chord 2,9 m, all tips 17,4 m · 5 rays: $0{,}45 / 0{,}6 / 0{,}75$, 0,27 m², 12 m,
1,35 m², $72^\circ$ · 8 rays: $0{,}25 / 0{,}6 / 0{,}65$, 0,15 m², 14,4 m, 1,2 m², $45^\circ$ · reverse $3{,}15 \div 9 =
0{,}35$, $40^\circ$ · Jules: $60^\circ$ against about $74^\circ$ · copy: $AB = 2{,}4$, $BC = 4{,}5$, right at $B$, area
5,4, kept by a $60^\circ$ rotation.

Opening: chord 5,2 m (equilateral), diameter 10,4, arc 5,45, half 2,6. Last round: 7,5 → 15 / 3,75 · 85 → 170 / 42,5 ·
$360 − 25 = 335$, $180 − 25 = 155$ · 17 → 34 / 8,5. Check-up: $180 − 60 − 60 = 60$.

**Collisions (D12).** The lesson has no bank and no class test, and its unit no story yet, so
`node scripts/lesson-bank-numbers.mjs rotation --check …` cannot run (« no exercise bank for « rotation » »). The
script ran the tool's own `collisions()` (`kit/authoring/test/bank.js`) instead, on a wider scope: the banks of the two
lessons the unit declares (`triangles-semblables`, `thales-configuration-papillon`), the 20 class tests of 3e, and the
five stories of the theme `espace_geometrie` — 48 groups (every pair that sits together on this page with one number
≥ 10 or two decimals, and every number ≥ 100): **0 collide**. It MOVED, before this page was written: the rim 14 m and
15 m (14 ; 12 and 15 ; 12 in the triangles bank), goal 1's $90^\circ$ / $270^\circ$ (270 in a trigonometry story),
$105^\circ$, $120^\circ$, $135^\circ$, $150^\circ$, $160^\circ$, $200^\circ$ (headline numbers of geometry stories or class
tests), the copy's $(8 ; 3)$, $(9 ; 4)$, $(12 ; 5)$ and seven more small pairs, the opening's 4,2 m and 4,6 m, two ray
shapes (1 ; 1,2 ; 0,8 and 1,3 ; 1,2 ; 0,5), the plexiglas 3,6 m², the last round's 13 / 26 / 169 and 40 / 80. For
information, against ALL 35 banks of 3e and all 34 stories, 16 of the 48 groups meet a line somewhere (small numbers
of other chapters: not D12). The chapter's four lessons were cross-checked against each other (see the final report's
script `rh-chapter.mjs`): no group is shared. `world/story.test.js` must read the bank, the class test and the unit's
stories again at the build (`storiesOf({ unitOf: 'rotation' })`); a pair that collides then is replaced, and the
replacement written here.

**Reserved for this lesson** (the chapter's three others must not use them): the wheel 17 m and its 12 nacelles, the
lamps 9 / 12 / 6 / 13 / 5 / 10 / 11 / 8 m with their angles $90$, $95$, $80$, $75$, $55$, $85$, $65$ / $295$; the
footprints of place 2; the sun 1,8 / 1,5 / 1,2 / 1,08 / 2,9 and its totals 28,8 / 6,48 / 17,4; the signs of 5 and 8 rays;
3,15 / 0,35; 2,4 / 4,5 / 5,4; the little wheel 5,2 m.

**Presses:** the longest typed answer is « 28,8 » or « 6,48 » (four keys); the rope and the template are drags with
snaps; the reverse's « 295 » three keys.

## The voice

As in the chapter's lessons: Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a
question's options; every spoken sentence is on screen, at most 150 characters; a step waits for the sentence's end,
only his gesture cuts it. `world/voice.js › voiceOf` on `kit2d/spokenMath.js`, `feedbackLines` first. **Readings to
add to `spokenMath.js` (with tests):** « ↻ » « dans le sens des aiguilles d'une montre », « ↺ » « dans le sens inverse
des aiguilles d'une montre », « $\widehat{MOM'}$ » « l'angle M O M prime », « $M'$ » « M prime », « $A \mapsto A'$ »
« A a pour image A prime », « $\mathcal{A}'$ » « l'aire de l'image ». Sentences built on HIS numbers (« Ton panier est à
11 m… ») stay text. Run `generate-voice.mjs --count` first and report the characters; later passes `--missing`.
Sounds: real CC0 recordings in `public/sounds/fun-fair/SOURCES.md` — the wheel's motor hum and its brake click on a
cran, a rope pulled taut, the crane's slewing hum and a load set down on asphalt, chalk on asphalt, a film peeled, a
light switched on —, through `src/sound/service.js`; the music is « Quiet Study Groove ».

## The walk — `apps/web/e2e/fun-fair.mjs`, 1366×768

On the model of `giant-game.mjs` and `fire-cadets.mjs`, with `FF_FROM` (start at a place) and `FF_NOVOICE`: every
gesture with the real mouse (the rim dragged two crans, the rope laid on a lamp then swung, « Tourner la roue », the jib
dragged, the template carried, turned and flipped, three chalk crosses, a tag dropped on a ray, the rods carried); a
wrong try first in each place (the rope swung the wrong sens; the template slid without turning; a tag on a
non-homologous side), asserting the right value is NOT on screen and HIS is; the prediction run then a new case dealt;
each copy with one wrong hole, then right; no formula wider than its card; `noCover` on every place; the three benches
opened, one case and one quest each; the map as a teacher and as a student; `E2E_RESUME=1` inside place 2 (the template
half-placed); the last round and the end card. Count the presses of the longest answer (« 28,8 »: four keys; place 1:
one drag to lay the rope, one swing).

## The files

- Lesson (new): `apps/web/src/lessons/college/3e/espace_geometrie/rotations-et-homotheties/rotation/` from
  `npm run lesson:new -- rotation --world fun-fair` — `lesson.blueprint.mjs` (its `flat` part: the world, the module
  titles above), then `npm run lesson:build` for `lesson.config.js`, `knowledge.js`, the revision page and the bank's
  50 exercises (`content/practice/3e/rotation/`, with its oracle `scripts/practice-oracle/rotation.mjs`); `world/story.js`
  (the kit2d STORY), `world/story.test.js` (its own oracle, the word guard, `storiesOf({ unitOf })`), `world/voice.js`,
  `world/journey.js` (the three KEYS), `deck.js` and `deck.test.js`, `lesson.pack.js` on `fun-fair`; then
  `npm run lesson:assemble -- rotation` and `npm run generate:lesson-index`.
- World: `apps/web/src/lessons/common/gameworld/funFair/` from `npm run world2d:new` — `FunFair.jsx`, `engine.js`,
  `art.js` (the wheel, the boom lift, the crane truck from above, the stands' footprints, the sun sign), `field.js`
  (pure: rotations of points and polygons on `gestures/geom/transform.js`, the polar snap of the rope, `coincide` of
  the template and the stand, the homologous part under a drop), `labs.js` (« La roue », « La plaque tournante », « Le
  soleil »), `funFair.css`, `funFair.test.js`, `places/common.js`, `places/roue.js`, `places/grue.js`,
  `places/arche.js`, prefix `ff`, on `kit2d/place.js › placeKit` and the gesture library (`turn`, `point`, `rigid`,
  `link`, `ask`).
- Registered in `worlds.js`, `worldKinds.js` (FLAT_WORLDS), `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- « Mon labo »: the lesson owes its own atelier (`lessonlab/workbench/`, LESSON_LAB.md §0) — none exists for the
  chapter; « L'atelier des rotations » on the benches' objects is `Planned`.

## The risks

1. **A new lesson, not a port.** No 3D version, no bank, no class test exists: the compiler (`lesson:build`) writes
   the bank from the blueprint; its numbers must then be checked against this page (the reverse of the other lessons:
   here the story's numbers came first, the bank must avoid them).
2. **The sens.** French classes say « sens des aiguilles d'une montre » / « sens inverse des aiguilles d'une montre »;
   the arrows ↻ / ↺ always stand beside the words, and the ring never prints a negative angle. A `[À VÉRIFIER DANS LE
   PROGRAMME OFFICIEL]` is not needed: the repères name « angle » and « sens » only through « centre, angle et sens »
   of the catalogue's P1.
3. **The rope is not the rejected sighting step:** nothing is aligned by eye and nothing is typed without its picture;
   the rope's length, its angle and its sens are drawn and read live, and the verdict is the wheel turning.
4. **The nacelles hang straight.** Drawing them turned with the wheel would be false; only their hooks are points of
   the rotation. The trap of place 2 rests on it: keep the drawing so in every place.
5. **Two turns in one world.** Goal 1 of place 1 turns the wheel; goal 1 of place 2 turns the jib: both are the
   experience before the unknown, not the unknown (the rope, the template). Keep the first missions to one handle.
6. **The template offers flip (⤒)** only so the mirror mistake can be made and named; it is never needed.
7. **Fine snaps:** the rope's polar snap (1 m = 18 px, 5°) is coarse enough; a lamp is a 44 px target; place 2's
   template snaps to nodes and 15°.
8. **Geometry exact:** $95^\circ$, $85^\circ$, $75^\circ$, $55^\circ$ give irrational coordinates: never written; the
   verdict is the overlay (lamp in the basket, stand on the template).
