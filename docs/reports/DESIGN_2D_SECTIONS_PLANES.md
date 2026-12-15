# 2D design — `sections-planes` on its own world « Le totem au trempé » (`dip-dye`)

**Status:** designed on 2026-12-12 by a design agent, with the two other lessons of the unit « Représenter l'espace »
(`se-reperer-sur-une-sphere`, `representations-des-solides`). Not validated by the founder. Nothing is built: no lesson
folder, no bank, no class test. Every number below was recomputed by a script with its own oracle
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/sections-planes-check.mjs`, a scratch file: a generic clipper of
a convex polyhedron by a plane gives each section's polygon, checked against a sampling of the solid; the ball's radii by
Pythagoras and by sampling; the reductions by Thalès and by the clipper; the cavalier drawing and its hidden sides by the
visibility test; it ends on « every line ok »); the unit's collisions by `design-new/espace-collisions.mjs` (below).
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** `giantGame/`
(`triangles-semblables`, its pieces stamped and laid), `fireCadets/`. The lesson is NEW: `npm run world2d:new`, then the
lesson compiler (`npm run lesson:build`) makes `college/3e/espace_geometrie/representer-l-espace/sections-planes/` from a
blueprint. **Flat 2D only**: every solid is an exact projection drawn in SVG, no three.js.

**What the Algerian platform has.** `4am/handasa/handasa-fada/maqati-mustawiya` (DZ, 3D) cuts the same solids in a 3D
printer's story. Ported as CONTENT only: the list of sections (pavé, cylinder, sphere, pyramid, cone) and the trap « half
the height, half the area ». Its story is not taken (the 3D printer is the French school fablab's, and its 3D scene is
not flat).

## The brief — each skill and where it is taught

| Learning point                                                                 | Key (new id)              | Place                                   |
| ------------------------------------------------------------------------------ | ------------------------- | --------------------------------------- |
| P1 — section of a pavé or a cylinder by a plane parallel to a face, an edge, the axis | `K.nature` `nature-section` | 1. Le bac de peinture (module 1)       |
| P2 — section of a sphere or a ball by a plane                                  | `K.boule` `section-boule` | 2. L'émaillage (module 2)               |
| P3 — a pyramid or a cone cut parallel to its base: a reduction of the base     | `K.red` `reduction-base`  | 3. Les pointes (module 3)               |
| P4 — draw a section on a cavalier figure (with P1)                             | — (no key: the lesson's problem) | 4. L'affiche du totem (module 4, problem) |

`KEYS = ['nature-section', 'section-boule', 'reduction-base']`, `MODULE_KEYS = { 1: [K.nature], 2: [K.nature, K.boule],
3: [K.nature, K.boule, K.red], 4: [K.nature, K.red] }`. Modules: 0 « Échauffement », 1–3 the places, 4 « Problème de la
leçon » (track `problem`), then the fiche and the evaluation the compiler adds. Four places: P4 asks a new unknown (the
section DRAWN on a figure, then a length in it) on a new object (the poster) with its own gesture, so it is a stage
(A4bis); it opens no window — its method is window 1's « Au brevet » line.

**Texts of `lesson.config.js` (through the blueprint):**

- description: « Pour le totem des solides du hall, tremper des solides de bois dans la peinture et prévoir la forme de
  la trace ; tremper une boule dans l'émail et calculer le rayon du cercle ; tremper des pointes et trouver la taille de
  la trace ; dessiner une section sur l'affiche. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : Pythagore, agrandir et réduire une figure, sphère et
  boule, les faces d'un pavé, les arêtes cachées. »
- module 1 « Le bac de peinture » — « En arts plastiques, tremper un pavé et un cylindre : quelle forme a la trace ? » —
  action « Je trempe ».
- module 2 « L'émaillage » — « Chez le céramiste, tremper une boule dans l'émail : quel rayon a le cercle de la trace ? »
  — action « J'émaille ».
- module 3 « Les pointes » — « Tremper les pointes du totem : la trace est la base en plus petit. De combien ? » — action
  « Je trempe la pointe ».
- module 4 « Problème de la leçon » — « Sur l'affiche, dessiner la trace d'un plan dans un pavé en perspective, et
  calculer sa longueur. » — action « Je dessine la section ».
- `teachingScope.exclude`: sections of a cone or a cylinder by an oblique plane (ellipses, parabolas), a plane through a
  pyramid not parallel to its base, volumes of the reduced solids (the 3e lesson on enlargements keeps them).

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                                  | Lived in                                         | Stated in |
| ---------------------------------------------------------------------------- | ------------------------------------------------ | --------- |
| « section » (the figure a plane cuts in a solid)                              | place 1, goal 1 (the hole in the paint, seen from above) | window 1  |
| pavé ∥ to a face: a rectangle equal to that face                              | place 1, goal 1                                  | window 1  |
| pavé ∥ to an edge: a rectangle with a side equal to that edge                 | place 1, goal 2 (tipped about the 7 cm edge)     | window 1  |
| cylinder ⊥ axis: a disc equal to the base; ∥ axis: a rectangle                | place 1, goal 3                                  | window 1  |
| sphere and plane: a circle, centre H the foot of the perpendicular from O; $r^2 = R^2 - OH^2$ | place 2, goals 1–2               | window 2  |
| the greatest when the plane passes through O: a great circle                  | place 2, goal 2 (a callback to the sphere lesson)| window 2  |
| pyramid / cone ∥ base: a reduction of the base, $k = \dfrac{SH'}{SH}$          | place 3, goals 1–2 (copies tile the base)        | window 3  |
| areas multiplied by $k^2$                                                     | place 3, goal 1 (4 copies, then 16)              | window 3  |

**Words.** Before window 1, known words drawn and named: « pavé droit », « cylindre », « boule », « sphère », « pyramide »,
« cône », « face », « arête », « axe », « sommet », « base », « hauteur ». Born in window 1: « section », « plan parallèle
à … » (before it: « la trace », « la surface de la peinture »). Born in window 2: « cercle de section », « H, le pied de
la perpendiculaire ». Born in window 3: « réduction de la base », « coefficient de réduction $k$ ». The guard of
`story.test.js` bans each before its window.

**The no-copy table (A4), inside the lesson and against the unit:**

| Place                    | Unknown                          | Gesture (library verb)                                                                   | Object                                 |
| ------------------------ | -------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------- |
| 1. Le bac de peinture    | the NATURE of the section        | turn or tip the solid in its clamp (`h.turn`, the solid `h.rigid`), lower it on the clamp's rack (`h.slide`), dip (`h.commit`) | the paint tray, wooden pavé and cylinder, the clamp |
| 2. L'émaillage           | the RADIUS of the circle         | slide a point M on the cut ball's circle to the glaze line (`h.slideOn`): it builds the right triangle OHM; type $r$ (`twin`) | the glaze bucket, a ball on its rod      |
| 3. Les pointes           | the COEFFICIENT (the trace's size) | stamp copies of the trace and lay them on the base (`h.stamp` then `h.tile`, snapping)   | the totem's pyramid and cone tips, a stamp pad |
| 4. L'affiche du totem    | the section DRAWN                | slide M and N along the drawn edges (`h.slideOn`) to their drawn distances, tap hidden sides to dash them (`h.tap`) | the poster, the cavalier pavé      |

Against the unit: `se-reperer-sur-une-sphere` turns a globe, lays hoops on it (place 1: which circles are great) — here a
ball is CUT and the radius computed: a different unknown on a different gesture, its « grand cercle » only met again.
`representations-des-solides` stacks cubes, folds nets, and in its place 3 PULLS the edges of a cavalier drawing and dashes
hidden edges; here, place 4 gets the pavé already drawn and slides points along it, dashing the SECTION's hidden sides:
the same `h.tap`, another unknown — named in the risks. **Sibling risk:** `effet-d-une-homothetie` (another designer, the
same day) may use a pyramid's section and `h.enlarge`; this page's place 3 uses `h.stamp` / `h.tile`, never `h.enlarge`.

`h.rigid`, `h.slide`, `h.slideOn`, `h.stamp`, `h.tile`, `h.tap`, `h.commit` are in GESTURE_LIBRARY_DESIGN.md §6.1–6.5;
`h.plane` (§6.6, not built) is not needed: the plane is always the paint's horizontal surface, the solid moves.

## The story — its own, logical

The collège's hall gets a new piece: « le totem des solides », a column of plain wooden solids — a pavé, a cylinder, a
ball, a pyramid and a cone as points — painted by the 3e art class with Mme Vasseur, by DIPPING: each solid is lowered
into a tray of paint, the paint's surface flat and level. What the paint's surface cuts in the solid is drawn twice: on
the solid, a coloured line all round; on the paint, seen from above, the hole the solid makes — the section in its true
shape. The ball goes to M. Lenoir, a ceramist of the town, who glazes it in his studio.

- **Zéro** helps the class. He rides the kit's ride (A20) between the art room (place 1, indoors, on foot), the ceramic
  studio (place 2, on foot), the hall where the totem stands (place 3, on foot) and the art room's poster wall (place 4).
  He is drawn standing on the floor, bottom left, at his size; the tray and the solids are big, they fill the scene.
- **People:** Mme Vasseur (arts plastiques), M. Lenoir (céramiste), Marius and Maëlys (two 3e pupils), Victor (whose
  mistakes are discussed). None in a built story, a bank or a design page (grep, 2026-12-12).
- **Neutral:** water paint, no brand, no money asked, no religion, a totem as an art piece (a column of shapes, no figure).

**Used elsewhere, so not here:** the school fablab and its 3D printer (also the DZ sections lesson), the hot-wire cutter,
chocolate moulds and their wire, cake frame, the swimming pool and its basins (`volume-boule-et-assemblages`: a solid
lowered into water to measure a volume — here nothing is measured in the paint, it only marks the cut; risk 4), the
bakery and food, market, canteen, sailing. In the unit: the pen-pal globe, the park's model.

## The opening question

**Asked at the start, by instinct, nothing judged** (in the hall, before the totem): the totem's top piece is a pyramid,
square base of 15 cm, height 25 cm, drawn in the hook card point down above the tray. « Mme Vasseur trempe la pointe sur
10 cm. La trace sur la peinture sera un carré de quel côté ? » Answers (shuffled): « 6 cm » (right) · « 10 cm » (the
depth copied) · « 15 cm » (the base's side kept).

**Proved at the end** (the last round, part 3): $k = \dfrac{10}{25} = 0{,}4$, so $15 \times 0{,}4 = 6$ cm. `hook.proved`:
« $\tfrac{10}{25} = 0{,}4$ et $15 \times 0{,}4 = 6$ : un carré de 6 cm ».

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (the art room cream and pale wood,
  the paint a pale wash of its colour), solids in the brand blue in three tints, the section in the paint's colour
  (saturated, it is the lesson's object), Zéro and the handles saturated.
- **Two views always side by side**, as in a technical drawing: LEFT the solid above or in the tray, in cavalier (45°,
  $k = 0{,}5$, the solid's colour line drawn on it); RIGHT « Vu de dessus » — the paint's surface from above and the
  hole, in TRUE shape and size (scale written). The two are computed from one 3-D model by the clipper (`field.js`,
  pure), never drawn by eye.
- The formula line at the top, centred, KaTeX, writing what his hands did (« trace : 11 × 7 », « $r^2 = 17^2 - 15^2$ »,
  « $k = \tfrac{6}{12}$ »). A card is four lines at most.
- Numbers typed (caret and « ⌨ tape le nombre »); a lowering on the rack snaps to the millimetre, and its depth can be
  typed; handles ≥ 44 px. A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never
  « faux ». Predictions run, then a new case. Choices shuffled.
- No line of a copy prints another hole's answer. A final answer stays 2,5 s with the voice off.
- One unknown per place: the NATURE, the RADIUS, the COEFFICIENT, the DRAWN section.

## Place 1 — « Le bac de peinture » (`bac`, module 1, key `K.nature`)

**The unknown:** the shape of the trace — what a plane parallel to a face, to an edge, to an axis cuts in a pavé and a
cylinder.

**Arrival:** the ride's arrival sign at the collège; Zéro walks into the art room; the paint tray on a low table across
the scene; above it, a clamp on a vertical rack; the wooden pieces on a shelf at the right.

**The scene and its budget.** Left two thirds: the tray in cavalier (a long pale-blue rectangle of paint, 560 px wide),
the clamp and the solid above it at 24 px per cm. Right third: « Vu de dessus » at 20 px per cm, the paint's surface and
its hole. The rack's ruler beside the clamp (the depth dipped, in cm).

**Objects and gestures (A6):** the solid — carried from the shelf into the clamp; turned in it about the vertical
(`h.turn`) or TIPPED about one of its edges (`h.turn` on the clamp's hinge, snapping at every 5° and at « à plat » /
« debout »); the clamp — lowered or raised along the rack (`h.slide`, its depth typed too); « Tremper » (`h.commit`) —
the solid goes in to the set depth and comes out: its colour line stays on it, the hole stays on the « vu de dessus »;
the trace — tapped, a tape measures its sides.

**VIVRE, goal 1 — « Le pavé à plat » (the first mission: one gesture).** Maëlys has clamped the pavé 11 × 7 × 5 flat
(its 11 × 7 face down). « Trempe-le de 2 cm. Quelle forme a le trou dans la peinture ? » One handle: « Tremper » (the
depth is set). He presses: the hole is an 11 × 7 rectangle; the colour line runs round the pavé 2 cm up. Then he sets the
depth himself (1 cm, 4 cm): the hole stays 11 × 7. The line: « trace : 11 × 7 » — the same as the face it is parallel
to. Then the pavé is turned to stand on its 7 × 5 face: 7 × 5.

**VIVRE, goal 2 — « Le pavé penché ».** Marius tips the pavé about its 7 cm edge (the clamp's hinge). « Et maintenant ? »
He tips (any angle) and dips: the hole is a rectangle with a 7 cm side, its other side changing with the tilt; the
colour line on the pavé is a slanted rectangle. He tries three tilts; the formula line keeps « 7 × … » each time.
Mme Vasseur: « Le plan de la peinture reste parallèle à l'arête de 7 cm : la trace garde un côté de 7 cm. »

**VIVRE, goal 3 — « Le cylindre ».** The cylinder (diameter 4, height 10). Upright, dipped: a disc of diameter 4 (the
base). Lying, dipped to its axis (2 cm): a 10 × 4 rectangle. Lying, dipped 1 cm: a 10 × … rectangle, the tape reads
« 3,46 » (never asked). « Debout, un disque comme la base ; couché, un rectangle de la longueur du cylindre. »

**DIRE**

1. « Un pavé trempé à plat donne une trace… » Right: « égale à la face du dessous. » Wrong: « plus petite quand on trempe
   plus » (« À 1, 2 et 4 cm, la trace mesurait toujours 11 × 7. »), « toujours carrée » (« Ton trou mesurait 11 × 7. »).
2. « Le cylindre couché donne un rectangle parce que… » Right: « la peinture est parallèle à son axe. » Wrong: « il a des
   faces rectangulaires » (« Le cylindre n'a que deux faces planes, des disques. »), « on l'a trempé jusqu'à l'axe »
   (« Trempé de 1 cm, la trace était aussi un rectangle. »).

**PRÉVOIR.** A solid, a position and a depth are dealt. First by eye: « La trace sera… » (rectangle, carré, disque,
triangle — dealt) and, for a rectangle, its sides typed. Then he dips; the world shows the hole beside his guess; then
« Pourquoi ? » and the next. Cases: the pavé on its 11 × 5 face (11 × 5) · a 4 cm cube held on an edge, dipped to its
middle (a rectangle 4 × 5,66, NOT a square — the tape gives 5,66) · the cylinder upright dipped 7 (a disc of diameter 4).

**VARIER**

- **The reverse — « une trace carrée ».** « Mme Vasseur veut une trace CARRÉE avec le pavé. » He tips the pavé about its 7
  cm edge until the tape reads 7 × 7; the colour marks on the pavé's sides lie 5,6 cm and 4,2 cm from the edge (the world
  writes them; the tilt angle is never written).
- **The trap — « un pavé, c'est toujours un rectangle ».** Marius: « Avec un cube, la trace est toujours un carré ou un
  rectangle. » He answers, then the world holds a 4 cm cube by a CORNER and dips 1 cm: the hole is a triangle (equal
  sides; their length is never written). « Le plan n'est parallèle ni à une face ni à une arête : la trace change de
  forme. » (outside the programme's cases: lived once, never asked)
- **Victor's mistake — family `face-voisine`.** « Le pavé penché sur son arête de 7 cm donne une trace de 7 × 5, la face
  voisine. » « Qu'a dit Victor ? » Right: « Seul le côté de 7 cm est sûr : l'autre côté dépend de l'inclinaison. » Wrong:
  « Il a raison. » (« Penché autrement, ton trou n'avait plus 5 cm de large. »), « Il fallait 11 × 7. » (« 11 × 7, c'est à plat. »).

**ÉCRIRE — the copy.** « Un pavé droit mesure 11 cm × 7 cm × 5 cm. 1) On le coupe par un plan parallèle à sa face de 11
cm × 7 cm : nature et dimensions de la section ? 2) Par un plan parallèle à l'arête de 7 cm : que peut-on dire ? 3) Un
cylindre est coupé par un plan parallèle à son axe : nature de la section ? »

- « Un [[rectangle|carré|triangle]] de 11 cm sur [[7]] cm. »
- « Un rectangle dont un côté mesure [[7]] cm. »
- « Un [[rectangle|disque|cercle]]. »

Window 1 opens after.

## Place 2 — « L'émaillage » (`email`, module 2, key `K.boule`)

**The unknown:** the radius of the circle a plane cuts in a ball.

**Arrival:** the ride to M. Lenoir's studio; on foot, among the shelves of pots; the glaze bucket at the centre, a wooden
ball on a rod above it.

**The scene and its budget.** Left two thirds: the bucket and the ball in a CUT VIEW (M. Lenoir's drawing board: the ball
cut by a vertical plane through its centre, a disc of radius 17 cm drawn at 12 px per cm — 204 px —, its centre O, the
glaze line horizontal); the rack's ruler. Right third: « Vu de dessus », the glaze's surface and the hole, a circle.

**Objects and gestures (A6):** the rod — lowered along its rack (`h.slide`, the depth typed too); « Émailler »
(`h.commit`); a point M — slid along the cut disc's circle (`h.slideOn`, snapping where the circle meets the glaze line):
when it reaches the line, the world draws H (the glaze line's foot under O) and the triangle OHM, right at H; a radius
— his typed $r$, drawn as a circle of HIS size on the top view, beside the true hole.

**VIVRE, goal 1 — « Deux centimètres d'émail » (the first mission: one gesture).** The ball R = 17 cm, set to dip 2 cm.
« Émaille la boule. Quel rayon a le cercle de la trace ? » One handle: « Émailler ». The hole appears from above; its
radius is unknown. M. Lenoir: « Fais glisser le point sur le bord jusqu'à l'émail. » He slides M: OHM appears; the world
labels OM = 17 (a radius) and OH = 15 (« la boule plonge de 2 : $17 - 2 = 15$ »). He types $r$: 8. His circle of 8 lies
exactly on the hole. The line: « $r^2 = 17^2 - 15^2 = 64$, $r = 8$ ».

**VIVRE, goal 2 — « Jusqu'au milieu ».** Maëlys lowers the ball to 17 cm (H = O). He slides M: the triangle flattens, OH
= 0, r = 17: « Le plan passe par le centre : le cercle a le rayon de la boule. » (« un grand cercle », the sphere lesson's
word, said once). Then deeper (dipped 20, OH = 3): the world only shows the hole shrinking ($r = \sqrt{280}$, never written, never asked).

**DIRE**

1. « Pour trouver le rayon du cercle, on a besoin… » Right: « du rayon de la boule et de la distance du centre au plan. »
   Wrong: « de la profondeur seulement » (« Trempée de 2 cm, une boule de 12,5 cm et une de 17 cm n'ont pas le même cercle. »),
   « du diamètre de la boule seulement » (« Le cercle change quand tu trempes plus. »).
2. « Pourquoi OHM est-il rectangle en H ? » Right: « OH est perpendiculaire au plan de l'émail, et HM est dans ce plan. »
   Wrong: « Parce que OM est un rayon. » (« Tous les points du bord sont à 17 de O : ça ne dit rien de l'angle en H. »),
   « Parce que la boule est ronde. » (« Le triangle a un angle droit parce que OH tombe tout droit sur le plan. »).

**PRÉVOIR.** A ball and a depth are dealt. First by eye: « Le cercle sera plus grand ou plus petit que celui de tout à
l'heure ? » Then he types $r$; the world dips and lays HIS circle on the hole; then « Pourquoi ? » and the next. Cases: R
12,5 dipped 9 (OH 3,5, r 12) · R 8,5 dipped 4,5 (OH 4, r 7,5).

**VARIER**

- **The reverse.** « M. Lenoir veut un cercle de rayon 8 sur la boule de 17. À quelle profondeur la tremper ? » He lowers
  the rod; the world dips at HIS depth. There are TWO answers: 2 cm (H above O) and 32 cm (H below O) — after his first,
  Marius: « Et si on la trempe beaucoup plus ? »
- **The trap — « deux fois plus profond, deux fois plus grand ».** Marius: « Trempée de 4 cm au lieu de 2, le cercle aura
  un rayon de 16. » He answers, then dips: the tape reads 10,95 (OH = 13, $r = \sqrt{120}$). « Le rayon ne grandit pas
  comme la profondeur. »
- **Victor's mistake — family `profondeur`.** « $r^2 = 17^2 - 2^2$, $r \approx 16{,}88$. » « Qu'a fait Victor ? » Right:
  « Il a pris la profondeur, 2, au lieu de la distance du centre au plan, 15. » Wrong: « Il fallait additionner. »
  (« $17^2 + 2^2$ donnerait un cercle plus grand que la boule. »), « Il fallait 17 − 2. » (« 15, c'est OH, pas le rayon
  du cercle. »).

**ÉCRIRE — the copy.** « Une boule de centre O et de rayon 29 cm est coupée par un plan situé à 20 cm de O. On note H le
pied de la perpendiculaire à ce plan passant par O, et M un point du cercle de section. 1) Quelle est la nature du
triangle OHM ? 2) Calcule HM. 3) Conclure. »

- « OHM est rectangle en [[H|O|M]], et OM = [[29]] cm. »
- « $HM^2 = 29^2 - 20^2 = $ [[441]], donc HM = [[21]] cm. »
- « La section est un cercle de centre H et de rayon [[21]] cm. »

(The second and third lines share 21: allowed only if the test « no line prints another's answer » accepts a repeated
number in two holes; else the third line becomes « La section est un [[cercle|carré]] de centre H. ») Window 2 opens after.

## Place 3 — « Les pointes » (`pointes`, module 3, key `K.red`)

**The unknown:** the coefficient — how much smaller than the base the trace of a point is.

**Arrival:** the ride back to the collège's hall; the totem's top pieces lie on a table: a pyramid point and a cone
point, each with its paint tray; Zéro stands by the table.

**The scene and its budget.** Left: the point held upside down (point down) above its tray, in cavalier, at 18 px per cm,
its height marked on a ruler beside it. Right: « Vu de dessus », the base drawn in true size (a square 8 cm, 160 px at 20
px/cm), and on the stamp pad a stamp cut to the trace.

**Objects and gestures (A6):** the point — lowered on the rack (`h.slide`, depth typed too) and dipped (`h.commit`); the
stamp — once dipped, the trace is cut out as a stamp; he stamps copies (`h.stamp`) and lays them on the base drawn on the
right (`h.tile`: copies snap side by side, in rows); the counter of copies; a typed side.

**VIVRE, goal 1 — « La pyramide coupée à mi-hauteur » (the first mission: one gesture).** The pyramid point: base square
8 cm, height 12 cm, point down, set to dip 6 cm. One handle: « Tremper ». The trace is a square; the tape says « 4 ».
Mme Vasseur: « Combien de traces pour couvrir la base ? » He stamps and lays: 4 copies cover the 8 cm square. The line:
« côté 4 = 8 × $\tfrac{6}{12}$ ; 4 traces ». Then dipped 3: side 2, 16 copies. Then dipped 9: side 6 — the copies do not
fit (one covers, a strip remains): the world writes « $\tfrac{9}{12} = \tfrac{3}{4}$ ».

**VIVRE, goal 2 — « Le cône ».** The cone point: radius of the base 4,8 cm, height 7,2 cm, dipped 2,4 cm. The trace is a
disc; he types its radius after a cut view appears (the cone's axial section: a triangle, the glaze line, two similar
triangles — the papillon of Thalès is recognised): 1,6 (= 4,8 × $\tfrac{2{,}4}{7{,}2}$). Maëlys: « 2,4, c'est le tiers de
7,2 : le cercle a le tiers du rayon. »

**DIRE**

1. « La trace d'une pointe trempée est… » Right: « la base en plus petit, de même forme. » Wrong: « un triangle » (« De
   dessus, ta trace de pyramide était un carré. »), « la base, en même taille » (« Ta trace de 4 cm se posait 4 fois sur
   la base. »).
2. « Pourquoi le côté de la trace est-il 8 × $\tfrac{6}{12}$ ? » Right: « Les longueurs sont réduites dans le rapport de la
   profondeur à la hauteur. » Wrong: « Parce que 12 − 6 = 6. » (« Trempée de 3, la trace mesurait 2, pas $12 - 3 = 9$. »),
   « Parce que la base mesure 8. » (« La base seule ne dit pas où on coupe. »).

**PRÉVOIR.** A point and a depth are dealt. First by eye: « La trace aura environ… » (three sizes, dealt); then he types
the side or the radius; the world dips and lays HIS shape on the trace; then « Pourquoi ? » and the next. Cases: pyramid
base 7,5, height 10, dipped 4 (side 3) · cone radius 4,5, height 10,5, dipped 7 (radius 3).

**VARIER**

- **The reverse.** « Mme Vasseur veut une trace de 2 cm de côté avec la pyramide de 8 et 12. À quelle profondeur ? » He
  lowers the rack; the world dips at HIS depth (3 cm).
- **The trap — « à mi-hauteur, la moitié de la base ».** Marius: « Trempée de 6 sur 12, la trace couvre la moitié de la
  base. » He answers, then lays copies: 4 cover the base — a quarter each. « Les côtés sont divisés par 2, l'aire par 4. »
- **Victor's mistake — family `soustrait`.** « Trempée de 6, la trace a pour côté $8 - 6 = 2$. » « Qu'a fait Victor ? »
  Right: « Il a soustrait au lieu de multiplier par $\tfrac{6}{12}$. » Wrong: « Il a pris la hauteur. » (« Il a bien pris
  la profondeur, 6. »), « Rien. » (« 16 traces de 2 cm couvrent la base : c'était le cas de la pointe trempée de 3. »).

**ÉCRIRE — the copy.** « SABCD est une pyramide de sommet S, de base le carré ABCD de côté 12 cm, et de hauteur SO = 18 cm.
On la coupe par un plan parallèle à la base, à 6 cm de S. 1) Quelle est la nature de la section ? 2) Calcule le
coefficient de réduction. 3) Calcule le côté de la section. »

- « La section est un [[carré|triangle|rectangle]], réduction de la base. »
- « $k = \dfrac{6}{18} = $ [[1/3|1/2|3]]. »
- « Côté : $12 \times \tfrac13 = $ [[4]] cm. »

Window 3 opens after.

## Place 4 — « L'affiche du totem » (`totem`, module 4, the lesson's problem)

**The unknown:** the section drawn on a cavalier figure — where its corners go, which sides are hidden — and one of its
lengths.

**Arrival:** the ride back to the art room; the poster wall: a white sheet with the pavé of the totem's foot drawn in
cavalier; Zéro stands by the wall.

**The scene and its budget.** The pavé ABCDEFGH drawn at 20 px per cm: AB = 14 (280 px, horizontal), AE = 8 (160 px,
vertical), AD = 10 receding (drawn 5 cm, 71 px right and 71 px up); hidden edges dashed (those from D). On the right, a
small « vu de face » of the face ADHE (true size) where the cut is shown as the paint line.

**Objects and gestures (A6):** M — slid along [AD] as drawn (`h.slideOn`, its TRUE distance AM shown live: on the drawing
1 cm of [AD] is 2 cm true); N — slid along [AE] (true size); M' and N' — the world builds them when he taps « Parallèle à
[AB] » (the plane passes through M and N, parallel to [AB]); a side of the section — tapped to dash it (`h.tap`).

**VIVRE, goal 1 — « La trace sur l'affiche ».** Mme Vasseur: « On a trempé le pavé penché le long de [AB] : la trace
passe à 8 cm de A sur [AD] et à 6 cm de A sur [AE]. Dessine-la. » He slides M to AM = 8 (drawn 4 cm along [AD]: 56,6 px
right and up) and N to AN = 6 (drawn 6 cm up). « Parallèle à [AB] »: the world draws M' on [BC] and N' on [BF], and the
section MNN'M'. He dashes the hidden sides: [MM'] (on the bottom face) and [MN] (on the left face); [NN'] (front face) and
[M'N'] (right face) are seen.

- A wrong dash: « [NN'] est sur la face de devant, qu'on voit. » A wrong distance (M slid to 8 cm DRAWN): « Sur le
  dessin, [AD] est réduite de moitié : ton point est à 16 cm de A en vrai, plus loin que D. » (the drag stops at D).

**VIVRE, goal 2 — « La largeur de la trace ».** Maëlys: « Quelles dimensions aura la bande de peinture ? » MN is in the
face ADHE, right at A: he types MN; the world shows the triangle AMN in true size on the « vu de face »: $MN^2 = 8^2 +
6^2$, MN = 10. The section is a rectangle 14 × 10 (MM' = AB, by window 1). The line: « section : rectangle 14 × 10 ».

**DIRE**

1. « La section MNN'M' est un rectangle parce que… » Right: « le plan est parallèle à l'arête [AB] : [MM'] et [NN']
   sont parallèles à [AB] et de même longueur. » Wrong: « elle a quatre sommets » (« Un losange aussi en a quatre. »),
   « elle est dessinée avec des angles droits » (« Sur l'affiche, ses angles ne sont pas droits : c'est la perspective. »).
2. « Pourquoi [MN] est-il en pointillés ? » Right: « Il est sur la face de gauche, cachée. » Wrong: « Il est plus court. »
   (« [MN] mesure 10 cm en vrai, pas moins que d'autres côtés pleins. »), « Il est à l'intérieur du pavé. » (« [MN] est
   sur une face, au bord du pavé. »).

**PRÉVOIR.** First by eye (« rectangle ? de quelles dimensions ? », three cards dealt), then the world draws it
beside his card: N moved to E (AN = 8): the section is a rectangle 14 × MN, the tape shows MN ≈ 11,3 (never asked) · M
moved to D and N to E: the plane passes through D, E, F and C: the section is the rectangle DCFE, 14 × 12,8 (the tape;
never asked). Nothing typed.

**VARIER**

- **The reverse.** « Sur une autre affiche, la section d'un pavé parallèle à [AB] mesure 14 × 10, avec AN = 6. Où est
  M ? » He slides M until MN = 10 shows: AM = 8.
- **The trap — « la section se dessine en vraie grandeur ».** Marius: « Sur l'affiche, la bande mesure 10 cm de large,
  comme en vrai. » He answers, then the ruler laid on the drawn [MN] reads 4,2 cm (never asked: the world writes it once).
- **Victor's mistake — family `fuyante-vraie`.** Victor slid M to 8 cm DRAWN along [AD]. « Qu'a fait Victor ? » Right: « Il
  n'a pas tenu compte du coefficient 0,5 de la fuyante. » Wrong: « Il a pris la mauvaise arête. » (« Il est bien sur
  [AD]. »), « Rien. » (« Son point est au-delà de D. »).

**ÉCRIRE — the copy.** « ABCDEFGH est un pavé droit avec AB = 14 cm, AD = 10 cm, AE = 8 cm. M est sur [AD] avec AM = 8 cm,
N sur [AE] avec AN = 6 cm. On coupe le pavé par le plan passant par M et N parallèle à (AB). 1) Quelle est la nature de la
section ? 2) Calcule MN. 3) Donne les dimensions de la section. »

- « La section est un [[rectangle|carré|triangle]], car le plan est parallèle à l'arête [AB]. »
- « Le triangle AMN est rectangle en A : $MN^2 = 8^2 + 6^2 = $ [[100]], MN = [[10]] cm. »
- « La section mesure [[14]] cm sur 10 cm. »

Place 4 opens no window; after its copy, the ride to the last round.

## The windows — the three keys

Icon, title, idea, formula, method (three lines), trap, « Au brevet »; on the larger right half the BENCH (about 770 ×
620 px, `kit2d/bench.js`, `labs.js › benchOf`, proved by `src/test/benchProof.js`), formula on top, centred. It shows,
never marks; never on the resume tape.

| Key         | Formula                                                                   | Trap                                                   |
| ----------- | ------------------------------------------------------------------------- | ------------------------------------------------------ |
| `K.nature`  | « ∥ face : la face · ∥ arête : un côté = l'arête · ∥ axe : rectangle · ⊥ axe : disque » | a tilted pavé still a rectangle, but not the neighbour face |
| `K.boule`   | $r^2 = R^2 - OH^2$                                                        | the depth taken for OH; twice as deep is not twice as big |
| `K.red`     | $k = \dfrac{SH'}{SH}$, longueurs $\times k$, aires $\times k^2$          | subtracting; half the height gives a quarter of the area |

**Window 1 — 🎨 « La section d'un pavé, d'un cylindre ».** Idea: « La section d'un solide par un plan est la figure que le
plan découpe dans le solide. Pavé droit : parallèle à une face, un rectangle égal à cette face ; parallèle à une arête,
un rectangle dont un côté est cette arête. Cylindre : perpendiculaire à l'axe, un disque égal à la base ; parallèle à
l'axe, un rectangle. » Method: 1. À quoi le plan est-il parallèle ? 2. Ce qui est parallèle garde sa longueur. 3. Calcule
le côté qui manque (souvent Pythagore). Au brevet: « dessiner la section sur la figure en perspective : les côtés
parallèles à l'arête, les cachés en pointillés » (place 4).

**Bench 1 — « Le bac et la trace ».** Top: « trace : $a \times b$ », live. A pavé (sides typed) or a cylinder in a clamp,
its tilt and depth by hand; the two views (cavalier, « vu de dessus »). Cases: the pavé flat, on its edge, the square
trace (5,6 / 4,2), the cylinder upright and lying, the cube on its corner (a triangle, shown). Quests: « Trouve un
réglage où la trace est un carré » · « Trouve une trace de 7 × 10 ».

**Window 2 — ⚪ « La section d'une boule ».** Idea: « La section d'une sphère par un plan est un cercle (d'une boule, un
disque) de centre H, le pied de la perpendiculaire au plan passant par O. Si OH = d et R le rayon : $r^2 = R^2 - d^2$. Si
le plan passe par O, c'est un grand cercle, de rayon R. » Method: 1. Trouve OH (pas la profondeur). 2. OHM est rectangle
en H. 3. Pythagore. Au brevet: the copy of place 2.

**Bench 2 — « La boule et le plan ».** Top: « $r^2 = R^2 - d^2$ », live. A ball (R typed), a plane slid up and down
(`h.slide`), the cut view with OHM, the top view with the circle; a curve « $r$ en fonction de $d$ » beside it (a quarter
circle: orthonormal, the same cm on both axes, A19). Cases: R 17 at 15, at 0, at 17 (a point: r = 0), R 12,5 at 3,5.
Quests: « Trouve les deux plans qui donnent $r = 8$ sur la boule de 17 » · « Trouve $d$ pour que $r = d$ » ($R/\sqrt2$,
shown as 12,02 for R = 17).

**Window 3 — 🔺 « Pyramide et cône coupés parallèlement à la base ».** Idea: « Coupée par un plan parallèle à la base, une
pyramide (un cône) donne une section qui est une réduction de la base, de coefficient $k = \dfrac{SH'}{SH}$ (S le sommet,
H et H' les pieds de la hauteur). Les longueurs sont multipliées par $k$, les aires par $k^2$. » Method: 1. Mesure du
sommet (pas de la base). 2. $k$ = distance au sommet ÷ hauteur. 3. Multiplie les longueurs de la base par $k$. Au brevet:
the copy of place 3.

**Bench 3 — « Le tampon des pointes ».** Top: « $k = \tfrac{\dots}{\dots}$ · aire $\times k^2$ », live. A pyramid (base and
height typed) or a cone; the cutting plane slid along the height; the trace stamped and its copies tiled on the base
(when $1/k$ is a whole number) or the area ratio written (else). Cases: 8 / 12 at 6, 3, 9; the cone 4,8 / 7,2 at 2,4; the
opening 15 / 25 at 10. Quests: « Trouve une coupe dont 9 traces couvrent la base » ($k = \tfrac13$) · « Trouve la coupe
dont la trace a la moitié de l'aire de la base » (not tiled: $k \approx 0{,}71$, written).

**Mistake families** (one repair sentence each; the repair on HIS numbers the second time): `face-voisine` (a tilted
pavé's trace taken for the neighbour face — repair: the tilt pushed further, the tape), `profondeur` (the depth used for
OH — repair: OH drawn from O, his number on the wrong segment), `double` (the radius growing like the depth — repair:
two dips side by side), `soustrait` (the base minus the depth — repair: the stamp tiling), `aire-k` (the area multiplied
by $k$ — repair: the copies counted), `fuyante-vraie` (a true length laid along a receding edge — repair: the ruler with
both scales), `pointilles` (a hidden side solid — reason only, `Planned`).

## The check-up — knowledge only, easy first, no clock

1. « Un triangle rectangle a des côtés de l'angle droit de 9 cm et 12 cm. Son hypoténuse ? » 15 cm ; wrong 21 cm (« On a
   additionné les côtés. »), 225 cm (« 225, c'est le carré de l'hypoténuse. »). Topic « Le théorème de Pythagore » (4e,
   not built: a plain name).
2. « On réduit un carré de 10 cm de côté avec le coefficient 0,3. Son côté ? » 3 cm ; wrong 9,7 cm (« On a soustrait. »),
   30 cm (« Une réduction rend plus petit. »). Topic « Agrandissement et réduction » (4e, a plain name).
3. « Une boule a un diamètre de 18 cm. Son rayon ? » 9 cm ; wrong 36 (« On a doublé. »), 18 (« C'est le diamètre. »).
   Topic « Sphère et boule » (`volume-boule-et-assemblages`, a link if published).
4. « Dans un pavé droit, deux faces opposées sont… » égales et parallèles ; wrong « perpendiculaires » (« Deux faces voisines
   le sont. »), « de tailles différentes » (« Opposées, elles sont superposables. »). Topic « Les solides » (6e).
5. « En perspective cavalière, une arête cachée se dessine… » en pointillés ; wrong « en couleur », « pas du tout ». Topic
   « Représentations des solides » (`representations-des-solides`, a link if built first).

## The last round

1. **The parcel run — five questions:** « Une boule de rayon 26 cm est coupée à 10 cm du centre. Rayon du cercle ? » (24 ;
   wrong 16, 36) · « Une pyramide de base carrée de 16 cm est coupée parallèlement à la base, aux 3/4 de sa hauteur en
   partant du sommet. Côté de la section ? » (12 ; wrong 4, 13) · « Un cône de rayon 7 cm réduit avec $k = \tfrac27$ :
   rayon de la section ? » (2 ; wrong 5, 24,5) · « Un cylindre coupé parallèlement à son axe donne… » (un rectangle ; wrong
   « un disque », « un triangle ») · « Une sphère coupée par un plan passant par son centre donne… » (un grand cercle ;
   wrong « un point », « un petit cercle »).
2. **The sort — four notebooks**, three trays « rectangle », « disque », « carré réduit de la base »: a pavé ∥ to a
   face · a cylinder ∥ to its axis · a ball cut anywhere · a square-based pyramid ∥ to its base.
3. **The opening problem as a brevet copy:** « La pointe du totem est une pyramide de sommet S, de base un carré de 15 cm
   de côté et de hauteur 25 cm. On la trempe pointe en bas sur 10 cm, la surface de la peinture parallèle à la base. 1)
   Quelle est la nature de la section ? 2) Calcule le coefficient de réduction. 3) Calcule le côté de la trace. »

   - « Un [[carré|triangle|rectangle]], réduction de la base. »
   - « $k = \dfrac{10}{25} = $ [[0,4]]. »
   - « Côté : $15 \times 0{,}4 = $ [[6]] cm. »

**End card:** his opening answer beside the proved one.

## The numbers — all recomputed

Place 1: pavé 11 × 7 × 5: flat 11 × 7; on its 7 × 5 face 7 × 5; tipped about the 7 cm edge: 7 × (any) · square trace:
marks 5,6 and 4,2 ($\sqrt{5{,}6^2 + 4{,}2^2} = 7$; tilt 36,87°, never written) · cube 4 on a corner dipped 1: an
equilateral triangle (side $\sqrt6$, never written) · cylinder ⌀ 4, h 10: upright a disc ⌀ 4; lying dipped 2: 10 × 4;
dipped 1: 10 × 3,46 · PRÉVOIR 11 × 5; cube on an edge dipped to its middle: 4 × 5,66.

Place 2: R 17 dipped 2: OH 15, r 8; dipped 17: r 17 · PRÉVOIR R 12,5 dipped 9: OH 3,5, r 12; R 8,5 dipped 4,5: OH 4, r
7,5 · reverse r 8 at depths 2 and 32 · trap dipped 4: OH 13, $r = \sqrt{120} \approx 10{,}95$ · Victor $\sqrt{17^2 - 2^2}
\approx 16{,}88$ · copy R 29, d 20: r 21 · bench $17/\sqrt2 \approx 12{,}02$.

Place 3: pyramid 8 / 12: dipped 6 → 4 (4 copies), 3 → 2 (16), 9 → 6 (3/4) · cone 4,8 / 7,2 dipped 2,4 → 1,6 · PRÉVOIR
7,5 / 10 at 4 → 3; cone 4,5 / 10,5 at 7 → 3 · reverse side 2 → depth 3 · copy 12 / 18 at 6: k 1/3, side 4.

Place 4: pavé 14 × 10 × 8 at 20 px/cm: front face 280 × 160 px; receding 10 → 5 cm (71 px each way); M at AM 8 drawn 4 cm
(56,6 px each way); N at AN 6 (120 px up) · MN 10; section 14 × 10 · drawn [MN] 4,25 cm (from M drawn at (2,83 ; 2,83) and N at (0 ; 6)) · PRÉVOIR $\sqrt{128} \approx 11{,}3$, DCFE 14 × $\sqrt{164} \approx 12{,}8$ (both shown, never asked; to add to the script).

Opening 15 / 25 at 10: k 0,4, side 6 · run R 26 d 10 → 24; base 16, k 3/4 → 12; r 7, k 2/7 → 2 · check-up 9-12-15,
10 × 0,3 = 3, 18 → 9.

**Collisions (D12).** `node scripts/lesson-bank-numbers.mjs` cannot run: no bank. `design-new/espace-collisions.mjs`
checked the unit's 129 pairs (this page: 48) on 2026-12-12 against the 35 banks, 34 stories, 20 class tests, 33 other
design pages and the unit's two other pages: **no pair is shared inside the unit**. To get there: the block went from 9 ×
6 × 4 to 11 × 7 × 5, the square trace's marks from 4,8 / 3,6 to 5,6 / 4,2, a ball case (R 17 dipped 9) was removed, the
PRÉVOIR pyramid and both cones were changed. Platform-wide, common pairs of this page stand on lines of other units
(15 ; 25, 10 ; 20, 16 ; 12, 9 ; 12 …): listed in the script's output, not moved. The official script run with the
nearest bank (`volume-boule-et-assemblages --check …`) marks « 11 ; 7 » and « 8 ; 6 » as colliding with that bank's noise
lines (« 8 000 − 500π ≈ 6 429 »): kept. When the compiler generates the bank, `story.test.js` reads it (`storiesOf({
unitOf: 'sections-planes' })`); a colliding pair is replaced and written here.

**Reserved for this lesson:** the pavé 11 × 7 × 5; the ball 17 with 15 / 8; 12,5 / 12; 8,5 / 7,5; 29 / 20 / 21; the
pyramid 8 / 12; the cone 4,8 / 7,2 / 2,4; the pavé 14 × 10 × 8 with 8 / 6 / 10; the opening 15 / 25 / 10.

**Presses:** longest typed answer 3 keys (441); depths typed or dragged (snap 1 mm).

## The voice

Chirp 3 HD Puck through `kit2d/spokenMath.js`; instructions and feedback only, never options; ≤ 150 characters; never
cut. New readings (with tests): « $r^2 = R^2 - OH^2$ » « r au carré égale grand R au carré moins O H au carré »,
« $k = \tfrac{SH'}{SH}$ » « k égale S H prime sur S H », « [MN] » « le segment M N », « 11 × 7 » « 11 sur 7 ».
`generate-voice.mjs --count` first, then `--missing`. Sounds (CC0, `public/sounds/dip-dye/SOURCES.md`): a wooden piece
dipped in paint, drips, a clamp's ratchet, a stamp on paper, a glaze bucket; music « Quiet Study Groove ».

## The walk — `apps/web/e2e/dip-dye.mjs`, 1366×768

Every gesture with the real mouse: the pavé tipped and lowered, « Tremper », M slid on the ball's circle, the stamp laid
on the base, M and N slid on the poster, sides dashed; a wrong try first in each place (the neighbour face 7 × 5, Victor's
16,88 typed, 2 typed for the half pyramid, M slid 8 cm drawn), asserting the right value is not on screen and HIS is;
predictions run then a new case; each copy with a wrong hole then right; `noCover` on every place; screenshots of the
four places looked at (the two views side by side must both read); the map as teacher and student; `E2E_RESUME=1` inside
place 1 (tilt and depth) and place 4 (M and N); the last round, the end card; the presses counted.

## The files

- World `apps/web/src/lessons/common/gameworld/dipDye/` (`DipDye.jsx`, `engine.js`, `art.js`, `field.js` — pure: the solids
  as 3-D models, the plane–polyhedron clipper, the sphere's circle, the cone's discs, the cavalier projection and
  visibility —, `labs.js`, `dipDye.css`, `dipDye.test.js`, `places/common.js`, `places/bac.js`, `places/email.js`,
  `places/pointes.js`, `places/totem.js`), prefix `dy` (free, 2026-12-12), on `kit2d/place.js › placeKit`.
- No new space verb needed (the plane is the paint, the solid moves on `h.slide` / `h.turn`).
- Lesson `college/3e/espace_geometrie/representer-l-espace/sections-planes/` from its blueprint; `world/story.js`,
  `story.test.js`, `voice.js`, `journey.js`, `keys.js`, `deck.js`; `lesson.pack.js` on `dip-dye`;
  `npm run generate:lesson-index`; registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`,
  `scripts/lib/lessonGlue.mjs`.
- « Mon labo »: « L'atelier des sections » (the three benches as tabs; a wall of situations: a loaf of bread sliced — no
  brand —, an orange cut, a sand pile cut by a level).

## The risks

1. **The clipper must be exact**: every trace is computed (`field.js`), and its test compares each section of this page
   with the script's values; a tilted pavé's colour line is a slanted polygon on its faces, drawn from the same cut.
2. **Two views at once** (cavalier and « vu de dessus ») share the scene: each must read at 1366×768; the top view always
   in TRUE size with its scale written.
3. **Place 4's PRÉVOIR** draws two more sections (N at E, M at D); the second is the diagonal rectangle DEFC: drawn by the
   world, nothing typed — check it reads as a rectangle, not a parallelogram mistake.
4. **The swimming pool of `volume-boule-et-assemblages`** lowers solids into water too: here the paint only MARKS the cut,
   nothing is measured in it; the two stories must not be confused (different places, a tray not a basin).
5. **The sibling `effet-d-une-homothetie`** may use pyramid sections; this page keeps `h.stamp` / `h.tile` and the dip.
6. **Tap-to-dash** shared with `representations-des-solides` place 3 (another unknown there).
7. **The cube on its corner** (a triangle) is outside the programme's cases: lived once in a trap, never asked, never in
   a copy.

## Open questions for the founder (defaults chosen)

- **The art class's dip-dye as the setting.** Default: yes (the paint's level surface IS the plane, and the trace is seen
  from above in true size). The other was a kitchen (slicing), refused by default because food stories are many already.
- **Four places.** Default: four — P4 as the lesson's problem without a key, like the sphere lesson's P3. A key « dessiner
  une section » can be APPENDED if he wants its window.
