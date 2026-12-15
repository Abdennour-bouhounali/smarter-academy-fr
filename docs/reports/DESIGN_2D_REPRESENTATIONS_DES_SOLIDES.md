# 2D design — `representations-des-solides` on its own world « La maquette du parc » (`park-model`)

**Status:** designed on 2026-12-12 by a design agent, with the two other lessons of the unit « Représenter l'espace »
(`se-reperer-sur-une-sphere`, `sections-planes`). Not validated by the founder. Nothing is built: no lesson folder, no
bank, no class test. Every number below was recomputed by a script with its own oracle
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/representations-des-solides-check.mjs`, a scratch file: the cube
builds enumerated by brute force against a column formula, each net FOLDED in 3-D by hinge rotations to check that it
closes, each cavalier drawing computed and its hidden edges found by the visibility test $\vec n \cdot \vec v < 0$; it
ends on « every line ok »); the unit's collisions by `design-new/espace-collisions.mjs` (below). `world/story.test.js`
must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** `giantGame/`
(`triangles-semblables`), `fireCadets/` (`grandeurs-composees`). The lesson is NEW: `npm run world2d:new`, then the lesson
compiler (`npm run lesson:build`) makes `college/3e/espace_geometrie/representer-l-espace/representations-des-solides/`
from a blueprint.

**What the Algerian platform has.** Nothing on views and cavalier perspective in 4am that fits the French item (its space
lessons are the sphere `kura-julla` and the sections `maqati-mustawiya`, both 3D). Nothing ported.

## The brief — each skill and where it is taught

| Learning point                                                          | Key (new id)              | Place                                  |
| ----------------------------------------------------------------------- | ------------------------- | -------------------------------------- |
| P1 — read and draw the views of a solid (de face, de dessus, en coupe)  | `K.vues` `vues`           | 1. Les blocs du parc (module 1)        |
| P2 — pass from a cavalier drawing to a net, and back                    | `K.patron` `patron`       | 2. La table de découpe (module 2)      |
| P3 — draw a solid in cavalier perspective                               | `K.cav` `cavaliere`       | 3. L'affiche de la mairie (module 3)   |

`KEYS = ['vues', 'patron', 'cavaliere']`, `MODULE_KEYS = { 1: [K.vues], 2: [K.vues, K.patron], 3: [K.vues, K.patron,
K.cav] }`. Modules: 0 « Échauffement », 1–3 the places, then the fiche and the evaluation the compiler adds. Three
places, three keys: each learning point is its own unknown on its own object.

**Texts of `lesson.config.js` (through the blueprint):**

- description: « Pour la maquette du nouveau parc, empiler des blocs d'après les vues de l'architecte ; plier les patrons
  des modules en carton ; dessiner l'abri et la pyramide de cordes en perspective cavalière pour l'affiche de la
  mairie. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : faces, arêtes et sommets, patrons d'un pavé et d'une
  pyramide, échelle. »
- module 1 « Les blocs du parc » — « Sur le chantier, empiler les blocs de mousse pour qu'ils collent aux vues de
  l'architecte. » — action « J'empile ».
- module 2 « La table de découpe » — « En salle de techno, plier les patrons des modules et compléter ceux qui ne se
  ferment pas. » — action « Je plie ».
- module 3 « L'affiche de la mairie » — « Dessiner les modules en perspective cavalière : les fuyantes et les arêtes
  cachées. » — action « Je dessine ».
- `teachingScope.exclude`: perspective with a vanishing point, isometric drawing as a rule (the bench may show it, never
  asks it), volumes (other lessons).

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                         | Lived in                                                  | Stated in |
| ------------------------------------------------------------------- | --------------------------------------------------------- | --------- |
| « vue de face », « vue de dessus », « vue de gauche »                | place 1, goals 1–2 (the phone on its stick)               | window 1  |
| « vue en coupe » (the solid cut, its cut face seen)                  | place 1, goal 3 (the three coupe sheets)                  | window 1  |
| several solids can share two views                                   | place 1, goal 2 (8 to 11 blocks, all accepted)            | window 1  |
| « patron » (a flat piece that folds into the solid without overlap)  | place 2, goals 1–2                                        | window 2  |
| two edges glued together have the same length                        | place 2, goal 2 (the missing gable, the missing face)     | window 2  |
| « perspective cavalière »: front face true size, receding edges at 45° and halved, parallel edges stay parallel | place 3, goal 1 | window 3 |
| hidden edges are dashed                                              | place 3, goals 1–3                                        | window 3  |

**Words.** Before window 1, words a 5e already has, each drawn and named on screen: « cube », « pavé droit », « prisme
droit », « pyramide », « cône », « cylindre », « demi-boule », « face », « arête », « sommet », « échelle ». Born in
window 1: « vue de face », « vue de dessus », « vue de gauche », « vue en coupe ». Born in window 2: « patron »
(guarded: before it the net is « le carton découpé »). Born in window 3: « perspective cavalière », « fuyante »,
« coefficient de réduction ». The guard of `story.test.js` bans each before its window.

**The no-copy table (A4), inside the lesson and against the unit:**

| Place                     | Unknown                         | Gesture (library verb)                                                                    | Object                                  |
| ------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------- |
| 1. Les blocs du parc      | the VIEW (what each eye sees)   | stack cubes on a grid (`h.cubes`), turn the phone-on-a-stick round the build (`h.view`, snaps face / dessus / gauche / cavalière), hang a sheet on a module (`h.link`) | foam cubes of 1 m, the architect's sheets, the five modules |
| 2. La table de découpe    | the NET (does it close?)        | fold a face about its hinge (`h.foldNet`), carry the missing face to a free side (`h.carry`) | the cardboard nets at scale 1/50       |
| 3. L'affiche de la mairie | the DRAWING (receding edges)    | pull an edge from a corner (`h.drawSegment`, magnets at 45° and half length), tap an edge to dash it (`h.tap`) | the poster's sheet, a set square, the modules' measures |

Against the unit: `se-reperer-sur-une-sphere` turns and reads a globe, lays hoops, pins coordinates;
`sections-planes` dips solids into paint, slides a point on a ball's circle, tiles a base with copies, and in its place 4
slides two points along the edges of an ALREADY drawn cavalier pavé (the drawing is given there; here he draws it) —
its « tap to dash » is the same verb as here, on a different unknown (the section's sides, not the solid's edges): named
in the risks. No two places of the unit share an unknown.

`h.cubes`, `h.view` and `h.foldNet` are in the library's catalogue (GESTURE_LIBRARY_DESIGN.md §6.6, `space/`) but NOT
built (`kit2d/gestures/` has `core/`, `geom/`, `tracks/`): to build before this world. `h.drawSegment`, `h.carry`,
`h.tap`, `h.link` are in §6.1–6.5.

## The story — its own, logical

The town builds a small park on the empty lot beside the collège: a play tunnel, a tipi, a rope pyramid, a shelter (the
« abri »), a dome, a staircase of foam blocks and a low wall to sit on. Mme Roussel, the town's architect, asked the 3e
class for two things before the town council: a cardboard MODEL of the park at scale 1/50 (1 m on the site is 2 cm on
the model) and a POSTER of the modules drawn in perspective for the town hall's lobby.

- **Zéro** helps the class. He rides the kit's ride (A20) between three places: the park's site behind its fence (place
  1, outdoors: he walks on the gravel), the collège's technology room (place 2, indoors, on foot), the town hall's
  meeting room (place 3, on foot). He is drawn at his standing size on the floor, bottom left.
- **People:** Mme Roussel (the architect), M. Caron (the technology teacher), Lila and Noham (two 3e pupils), Arthur
  (whose mistakes are discussed). None is in a built story, a bank or a design page (grep, 2026-12-12).
- **Neutral:** no brand, no money asked, no religion; the park is a public one.

**Used elsewhere, so not here:** the school fablab and its 3D printer, the hot-wire cutter (giant game), chocolate moulds,
cake frame, sailing base, swimming pool, treetop park (trigonometry: the zip-lines, so no rope course here — the rope
pyramid is a climbing frame, no line, no harness), market, canteen, the school fair. In the unit: the pen-pal globe, the
art class's dip-dye totem.

## The opening question

**Asked at the start, by instinct, nothing judged** (at the site's gate, Mme Roussel's sheet in Lila's hands): two views
of « la cabane » of the park's plan, drawn small in the hook card — the FRONT VIEW a house-shaped pentagon (3 m wide,
walls 2 m, roof to 4 m), the TOP VIEW a rectangle 3 m by 4 m with one line through its middle (the ridge). « Quel solide
l'architecte a-t-elle dessiné ? » Answers (shuffled): « un prisme droit à base pentagonale » (right) · « une pyramide »
(its front view would be a triangle) · « un pavé surmonté d'une pyramide » (its top view would show four lines to a
point).

**Proved at the end** (the last round, part 3): the cabane's two views folded back into a prism — its pentagon is the
front face, the 4 m depth its length: 7 faces; drawn in cavalier on the poster, the 4 m (8 cm on the model) become 4 cm
along the receding edges. `hook.proved`: « Deux pentagones et cinq rectangles : un prisme droit à base pentagonale ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (the site's gravel and grass pale,
  the room's walls cream, the poster white), the solids' faces brand blue in three tints (the light face, the side face,
  the top face), edges in the brand blue, hidden edges dashed; saturated colour only for Zéro, handles and numbers.
- The formula line at the top, centred, KaTeX, writing what his hands did (« face : 1-2-3 · dessus : 3 colonnes »,
  « 13 cm → 6,5 cm », « $k = 0{,}5$, 45° »). A card is four lines at most.
- **Every drawing is EXACT.** A 3-D point $(x ; y ; z)$ ($x$ right, $y$ up, $z$ depth) is drawn in cavalier at
  $(x + k z \cos 45^\circ ; y + k z \sin 45^\circ)$ with $k = 0{,}5$; a face is hidden when $\vec n \cdot \vec v > 0$ with
  $\vec v = (-k\cos45^\circ ; 1 ; -k\sin45^\circ)$ (the script's test, in `field.js`, pure); views are orthographic
  projections of the same 3-D model; nets are unfolded from it. Nothing is drawn by eye.
- A number is typed (a caret and « ⌨ tape le nombre »); drags snap (a cube to the grid, a fold to its closing angle, a
  pulled edge to 45° and to half length when within 6 px); handles ≥ 44 px. A wrong answer keeps his value, says what is
  wrong with HIS answer, never the right one, never « faux ». Predictions run, then a new case. Choices shuffled.
- No line of a copy prints another hole's answer. A beat's final answer stays 2,5 s when the voice is off.
- One unknown per place: the VIEW, the NET, the DRAWING.

## Place 1 — « Les blocs du parc » (`blocs`, module 1, key `K.vues`)

**The unknown:** what each view shows — and that two views do not always fix the solid.

**Arrival:** the ride's arrival sign at the site's gate; Zéro walks onto the gravel; a 4 × 3 grid of 1 m squares is
painted on the ground; a pallet of grey-blue foam cubes (1 m each) at the right.

**The scene and its budget.** The grid drawn in cavalier at 96 px per metre (4 m = 384 px wide), centre of the scene,
y 300–620; the pallet x 760–940; the architect's sheets pinned on the fence at the top left (each 160 × 120 px, the views
on a 1 m grid); the PHONE ON A STICK (Noham's) at the top right: its screen (220 × 165 px) shows live what it sees.

**Objects and gestures (A6):** a cube — carried from the pallet onto a square or onto another cube (`h.cubes`: snaps to
the grid, a column grows; dragged off, it goes back); the phone — dragged round the build (`h.view`, yaw and pitch,
snapping to « face », « dessus », « gauche » and « cavalière »; its screen shows that view, a VIEW = a flat drawing in
the grid's squares); a sheet — dragged from the fence onto a module or a build (`h.link`): it sticks (it is one of its
views) or falls back (with the world's reason).

**VIVRE, goal 1 — « L'escalier » (the first mission: one clear gesture).** Mme Roussel's first sheet on the fence, a FACE
VIEW: columns of 1, 2 and 3 squares. « Empile les blocs pour que le téléphone, de face, voie ce dessin. » One thing to
do: carry cubes. The phone is set on « face » and stays there.

- Each cube dropped shows at once in the phone's screen; when the screen matches the sheet, the sheet gets a green pin.
  Six cubes in one row of columns 1-2-3. The line: « face : 1-2-3 · 6 blocs ».
- If he builds it in a deeper way (a 2 in front, a cube behind), it still matches: accepted (the world says nothing
  of it now; goal 2 is about it).

**VIVRE, goal 2 — « Le muret ».** Two sheets: FACE 2-3-1 and TOP a footprint of two rows (front row 3 squares, back row
2, the right back square empty: `111/110`). Lila: « Avec deux vues, on sait combien de blocs il faut ? » He builds; the
phone switches between « face » and « dessus » at a tap.

- Every build matching both is accepted; the world counts: « ton muret : 9 blocs ». Then Noham builds his own beside
  it (played by the world, another of the matching builds): 11 blocs, the same two pictures. « Le moins ? » — he takes
  cubes off while both sheets stay green: 8. « Le plus ? » — he adds: 11 (he can try 12: a sheet turns red).
- M. Caron, two cards: « De face, on voit la plus haute colonne de chaque file. » then « Deux vues ne disent pas toujours
  tout ce qui est caché derrière. » The world: 15 different builds give these two sheets (the script).

**VIVRE, goal 3 — « Les feuilles de coupe ».** The five modules stand on the site as small cardboard models on a table
(tunnel, tipi, rope pyramid, abri, dome). Three sheets marked « coupe » (Mme Roussel: « coupé par le milieu, on regarde
la face coupée ») — a filled triangle, a ring, a half-ring. He hangs each on its module (`h.link`); the module opens
along its cut (a 1,2 s animation, the cut face hatched blue): the abri (triangle), the tunnel (ring: its wall), the dome
(half-ring: its shell). A sheet on the wrong module falls back: « Coupé par le milieu, le tipi montre un triangle
plein. » (his choice's real coupe, never the asked module's name).

**DIRE**

1. « La vue de dessus du muret montre… » Right: « les cases où il y a au moins un bloc. » Wrong: « la hauteur de chaque
   colonne » (« De dessus, une colonne de 3 et une de 1 se voient pareil : un carré. »), « les blocs de devant seulement »
   (« De dessus, on voit aussi la rangée du fond. »).
2. « Pourquoi Noham et toi avez deux murets différents avec les mêmes vues ? » Right: « Des blocs peuvent être cachés
   derrière d'autres : ni la face ni le dessus ne les montrent. » Wrong: « L'un des deux s'est trompé. » (« Les deux
   feuilles restent vertes sur les deux murets. »), « La vue de dessus est fausse. » (« Elle colle aux deux. »).

**PRÉVOIR.** A small build appears (played by the world). First by eye: three drawings, « Laquelle est sa vue de
gauche ? » (dealt). Then he turns the phone to « gauche »: its screen shows the truth beside HIS choice; then « Pourquoi ? »
and a new build. Cases: an L of 4 cubes · a step 2-1 two deep · a column of 3 with a cube at its foot behind · a 2 × 2 ×
1 slab with one cube on a corner.

**VARIER**

- **The reverse.** « Mme Roussel a perdu la vue de face du muret de Noham. Dessine-la. » He taps the squares of an empty
  3 × 3 sheet (`h.tap` toggles a square); the phone, set on « face », checks it.
- **The trap — « même vue de face, même solide ».** Lila: « Le tipi et la pyramide de cordes sont tous deux un triangle vu
  de face : c'est le même genre de solide. » He answers, then turns the phone to « dessus »: a disc and a square.
- **Arthur's mistake — family `dessus-face`.** Arthur's muret: front row 1-1-1, back row 1-1-0. « Il dit que sa vue de
  face est 2-3-1 parce que sa vue de dessus colle. » « Qu'a-t-il oublié ? » Right: « La hauteur : de face, ses colonnes
  font 1-1-1. » Wrong: « Il a oublié une rangée. » (« Ses deux rangées sont là : sa vue de dessus colle. »), « Rien. »
  (« Le téléphone, de face, montre 1-1-1. »). He raises Arthur's columns.

**ÉCRIRE — the copy.** « L'architecte donne la vue de face (colonnes 2, 3, 1) et la vue de dessus (deux rangées de 3 et
2 cases) d'un muret de blocs de 1 m. 1) Combien de blocs au moins ? 2) Au plus ? 3) Les deux vues suffisent-elles à
connaître le muret ? »

- « Au moins [[8]] blocs : une colonne par case du dessus, la plus haute devant. »
- « Au plus [[11]] blocs. »
- « Non : [[plusieurs|un seul]] murets ont ces deux vues. »

Window 1 opens after.

## Place 2 — « La table de découpe » (`patrons`, module 2, key `K.patron`)

**The unknown:** the net — which flat piece folds into the module, and where a missing face goes.

**Arrival:** the ride to the collège; on foot, Zéro walks into the technology room; the cutting table fills the scene
(cutting mat drawn with its 1 cm grid, pale green).

**The scene and its budget.** The mat at 20 px per cm for the abri, 12 px per cm for the pyramid (each net is shown
alone, centred, within 600 × 520 px); the model's measures at scale 1/50 on M. Caron's sheet (top right): abri 13 cm
long, its gable a triangle 6-5-5 (height 4); pyramid base 10, height 12; tipi r = 2, génératrice 5; tunnel r 1,5, length
6. A fold is shown as the face turning in 3-D (drawn in cavalier above the mat, 0,8 s).

**Objects and gestures (A6):** a face — its free edge dragged up about its hinge (`h.foldNet`: the face turns, its angle
follows the drag, it snaps at the closing angle when an edge meets its partner, the two edges flash and a strip of tape
joins them); a loose face — carried to a free side of the net (`h.carry`): it hangs there by a hinge; a ruler — laid on
an edge (`h.rulerTool`) reads its length.

**VIVRE, goal 1 — « L'abri se plie » (the first mission: one gesture).** The abri's net is on the mat, all faces present:
the base 13 × 6, the two roof panels 13 × 5, the two gables (triangles 6-5-5). « Plie le carton : est-ce bien l'abri ? »
One handle at a time, glowing: he lifts each face. The roofs turn by 126,87° and meet at the ridge (the world draws the
ridge, 4 cm above the base); the gables turn by 90° and close the ends. Closed: the abri model stands. The line: « 1
base, 2 toits, 2 pignons : 5 faces ». 5 drags.

**VIVRE, goal 2 — « Il manque une face ».** The rope pyramid's net (a square 10 × 10 with three triangles; the fourth is
on the table, loose). Noham: « On a coupé trop vite. Où la coller ? » He carries the loose triangle to a side:

- On the square's free side: it hangs; folded, the pyramid closes (apex 12 cm above the square's centre).
- On a slanted side of a neighbour triangle: it hangs too; folded, it ALSO closes (the script folds both): « Il y a
  plusieurs patrons de la même pyramide. »
- On a side where it overlaps another face once flat: « Ton triangle couvre déjà celui d'à côté : le carton ne s'étale
  plus à plat. » On a side whose length differs (the square's side, 10, for the triangle's slanted side, √194 ≈ 13,9 —
  never written: the ruler shows « 13,9 »): « Ces deux côtés n'ont pas la même longueur : ils ne se recollent pas. »
- M. Caron, at the end: « Deux arêtes qui se recollent ont la même longueur. »

**VIVRE, goal 3 — « Le tipi et le tunnel ».** Two nets drawn on the mat, the faces curved: a sector of 144° (radius 5)
with a disc of radius 2; a rectangle 6 × 9,42 with two discs of radius 1,5. He rolls each (the same `h.foldNet`: the
curved face rolls about its axis). The tipi's sector closes on its disc: its arc fits the circle. The tunnel's rectangle
rolls into a tube, its 9,42 cm side round the 1,5 cm disc. Lila: « 9,42, c'est le tour du disque ! » (the line: « $2
\times \pi \times 1{,}5 \approx 9{,}42$ »).

**DIRE**

1. « Un carton découpé est un patron d'un solide quand… » Right: « on peut le plier en ce solide sans que deux faces se
   recouvrent. » Wrong: « il a le bon nombre de faces » (« Ton premier essai avait 5 faces et ne se fermait pas. »),
   « toutes ses faces sont des carrés » (« L'abri se plie avec des rectangles et des triangles. »).
2. « Pourquoi le triangle ne se colle pas au côté du carré de 10 cm ? » Right: « Ses côtés en biais mesurent environ 13,9
   cm : ils ne peuvent se recoller qu'à un côté de même longueur. » Wrong: « Un triangle ne se colle jamais à un carré. »
   (« Les trois autres triangles sont collés au carré. »), « Il faut le retourner. » (« Retourné, son côté en biais mesure
   toujours 13,9 cm. »).

**PRÉVOIR.** A net appears, flat. First by eye: « Se fermera-t-il ? » (oui / non). Then he folds; the world runs it: it
closes or two faces bump (drawn in red where they overlap); then « Pourquoi ? » and the next. Cases: a cube cross (6
squares, closes) · a strip of 4 squares with 2 on the same side (does not close) · a cube « T » (closes) · a pyramid with
two triangles on the same side of the square (does not close).

**VARIER**

- **The reverse.** « Voici l'abri dessiné en perspective (figure). Dessine son patron : quelles mesures pour les toits ? »
  He types the roof panel's sides (13 and 5) and the gable's (6, 5, 5); the world unfolds the cavalier abri onto the mat,
  his numbers on the faces; a wrong one makes a face too long or too short where it meets its partner.
- **The trap — « le patron du cône, c'est un triangle ».** Noham: « Le tipi, c'est un triangle de côtés 5, 5 et 4 qu'on
  enroule. » He answers, then rolls Noham's triangle: it leaves a gap at the base (its side is straight, the base a
  circle). « La face d'un cône se déroule en morceau de disque. »
- **Arthur's mistake — family `longueur`.** Arthur's abri net: roof panels 13 × 4 (he used the gable's height). Folded,
  the roofs stop short of the ridge. « Qu'a fait Arthur ? » Right: « Il a pris la hauteur du pignon, 4 cm, au lieu du côté
  en pente, 5 cm. » Wrong: « Il a pris la mauvaise longueur, 13. » (« 13, c'est bien la longueur de l'abri. »), « Ses
  pignons sont trop grands. » (« Ses pignons 6-5-5 sont ceux de l'abri. »).

**ÉCRIRE — the copy.** « La maquette de l'abri est un prisme droit de longueur 13 cm dont la base est un triangle isocèle
de côtés 6 cm, 5 cm et 5 cm. 1) Combien de faces a son patron ? 2) Quelles sont les dimensions des toits ? 3) Le
patron tient-il sur une feuille de 21 × 29,7 cm ? »

- « Le patron a [[5]] faces : [[3]] rectangles et 2 triangles. »
- « Chaque toit est un rectangle de [[13]] cm sur [[5]] cm. »
- « Le patron mesure 16 cm sur [[21]] cm : il [[tient|ne tient pas]] sur la feuille. »

(The net's 16 × 21 cm: the base 6 and two roof panels 5 across, the length 13 plus two gable heights 4 along.) Window 2
opens after.

## Place 3 — « L'affiche de la mairie » (`affiche`, module 3, key `K.cav`)

**The unknown:** the drawing — where the receding edges go and which edges are hidden.

**Arrival:** the ride to the town hall; on foot, into the meeting room; the poster board fills the scene, a white sheet
with a light 1 cm grid, 20 px per cm; a set square and a ruler on its ledge.

**Objects and gestures (A6):** a receding edge — pulled from a corner of the front face (`h.drawSegment`: magnets at 45°
and at half the true length, ±6 px; the edge's drawn length shown live in cm); a back corner — once its edges meet, the
back face appears, joined; an edge — tapped, it turns dashed or solid (`h.tap`); the coefficient chip (« la moitié »)
— Mme Roussel's rule written on the poster's corner.

**VIVRE, goal 1 — « L'estrade » (the first mission: one gesture).** The park's small wooden stage: a pavé 6 × 2 × 4 on
the model (front face 6 wide, 2 high; 4 deep). The front face is already drawn, true size (120 × 40 px). « Tire les
fuyantes : à 45°, et la moitié de la vraie longueur. » One handle: the front face's top-right corner. He pulls: the
magnet holds 45° and 2 cm (the half of 4): 28 px each way. The other corners follow at a tap each (the same pull, the
world shows them parallel); the back face joins. The line: « 4 cm → 2 cm, à 45° ».

- Then « Quelles arêtes ne voit-on pas ? » He taps the three edges from the back-bottom-left corner; they dash. A solid
  edge he taps that is seen: « Cette arête borde la face de dessus, qu'on voit. » (no answer given).

**VIVRE, goal 2 — « L'abri ».** The abri on the poster: the gable (triangle 6-5-5, height 4) true size as the front face;
the length 13 is drawn 6,5 cm along the receding edges. He pulls the three receding edges from the gable's corners; the
back gable joins. Then he taps the hidden edges. **The subtle one:** the LEFT roof panel is hidden from this side (its
outward normal points away from the viewer; the script: $\vec n \cdot \vec v = 0{,}354 > 0$) — so the left eave is
dashed, with the back triangle's bottom and left edges. A tap on the left eave as solid (« seen ») keeps it: « Penche-toi
comme la perspective : la face de gauche du toit tourne le dos. » — the world tilts the abri model above the poster to
the drawing's angle (1,5 s).

**VIVRE, goal 3 — « La pyramide de cordes ».** The base square 10 × 10 in cavalier (its depth drawn 5 cm at 45°), its
centre drawn, the apex 12 cm above the centre. He pulls the four lateral edges from the base corners to the apex
(magnet on the apex); the world places the apex at (6,77 ; 13,77) cm from the front-left corner (240 px high from the
base's front edge, receding 71 px each way). He dashes the hidden ones: the back-left lateral edge, the back and left
base edges. The front and right faces are seen.

**DIRE**

1. « En perspective cavalière, une arête qui part vers le fond se dessine… » Right: « en biais à 45°, de la moitié de sa
   longueur. » Wrong: « de sa vraie longueur » (« Ton estrade paraît alors deux fois trop profonde. »), « verticale »
   (« Une fuyante verticale se confond avec une hauteur. »).
2. « Pourquoi dessine-t-on des pointillés ? » Right: « Pour les arêtes cachées par le solide : on sait qu'elles sont là. »
   Wrong: « Pour les arêtes plus courtes. » (« L'arête cachée de l'estrade mesure 6 cm, comme celle de devant. »), « Pour
   les fuyantes. » (« Deux des fuyantes de l'estrade sont vues, en trait plein. »).

**PRÉVOIR.** A module's front face is given and its true depth. First by eye: « De combien la fuyante ? » (three lengths,
dealt). Then he pulls; the world rotates the true model to the drawing's view beside it: his drawing on it or not. Cases:
the bench « Le banc » 8 × 1 × 3 (depth 3 → 1,5) · a cube of 4 (→ 2) · the tunnel lying (length 6 → 3; its circles become
ovals at both ends: drawn by the world, never by him).

**VARIER**

- **The reverse.** « Sur l'affiche, une fuyante de l'estrade du kiosque mesure 3,5 cm. Quelle est sa vraie longueur sur la
  maquette ? » He types 7; the world draws the real depth beside it.
- **The trap — « un angle droit reste droit ».** Lila: « Sur la face de dessus de l'estrade, les angles sont droits sur le
  dessin aussi. » He answers, then lays the set square on the drawn top face: 45° and 135°. « Seule la face de devant
  garde ses angles et ses longueurs. »
- **Arthur's mistake — family `pleine-longueur`.** Arthur's poster: the abri drawn with its 13 cm length at full size,
  at 45°. « Qu'a fait Arthur ? » Right: « Il n'a pas divisé par deux la longueur qui part vers le fond. » Wrong: « Il n'a
  pas mis 45°. » (« Ses fuyantes sont bien à 45°. »), « Il a dessiné le pignon trop grand. » (« Son pignon fait 6-5-5,
  en vraie grandeur. »).

**ÉCRIRE — the copy.** « On dessine en perspective cavalière (angle 45°, coefficient 0,5) un pavé droit de 6 cm de large,
2 cm de haut et 4 cm de profondeur, la face 6 × 2 en vraie grandeur. 1) Quelle longueur pour les fuyantes ? 2) Combien
d'arêtes sont cachées ? 3) Les angles de la face de dessus sont-ils droits sur le dessin ? »

- « Les fuyantes mesurent $4 \times 0{,}5 = $ [[2]] cm. »
- « [[3]] arêtes sont cachées : on les dessine en [[pointillés|trait plein]]. »
- « Non : sur le dessin, la face de dessus a des angles de [[45]]° et 135°. »

Window 3 opens after.

## The windows — the three keys

Each window: icon, title, idea, formula, method (three lines), trap, « Au brevet »; on its larger right half the BENCH
(about 770 × 620 px, `kit2d/bench.js`, `labs.js › benchOf`, proved by `src/test/benchProof.js`), its formula on top,
centred. It shows, it never marks; never on the resume tape.

| Key        | Formula                                                     | Trap                                               |
| ---------- | ----------------------------------------------------------- | -------------------------------------------------- |
| `K.vues`   | « face · dessus · gauche · coupe »                          | two views may fit several solids; a top view shows no height |
| `K.patron` | « arêtes recollées : même longueur »                        | an overlap; a cone's face is a sector, not a triangle |
| `K.cav`    | « fuyantes : 45°, $\times 0{,}5$ ; cachées : pointillés »    | the receding length kept whole; right angles drawn right on a receding face |

**Window 1 — 👁 « Les vues d'un solide ».** Idea: « Une vue est le dessin à plat de ce qu'on voit d'un solide depuis un
côté : de face, de dessus, de gauche. Une vue en coupe montre la face obtenue en coupant le solide. Deux vues ne
suffisent pas toujours à connaître le solide. » Method: 1. Place-toi du côté demandé. 2. Dessine ce qui est le plus près
de toi dans chaque file. 3. Compare avec les autres vues. Au brevet: count the blocks from two views (the copy).

**Bench 1 — « Le chantier de blocs ».** Top: « face : … · dessus : … · gauche : … », live. A 4 × 4 grid, cubes stacked by
hand (`h.cubes`), three live views beside it; « 🔁 Autre solide » lists every build with the same face and top views
(up to 20), one after the other. Cases: the staircase, the muret (8 to 11), the abri cut (coupe), the tipi and the
pyramid (both a triangle from the front). Quests: « Fais deux solides différents avec les mêmes trois vues » · « Fais un solide de 5
blocs dont la vue de face est un carré de 2 × 2 ».

**Window 2 — ✂ « Le patron d'un solide ».** Idea: « Un patron est une surface plane d'un seul morceau qui, pliée, donne
le solide sans que deux faces se recouvrent. Deux arêtes qui se recollent ont la même longueur. Un solide a souvent
plusieurs patrons. La face courbe d'un cône se déroule en secteur de disque, celle d'un cylindre en rectangle. » Method:
1. Compte les faces et leurs formes. 2. Place chaque face par une arête de même longueur. 3. Plie en pensée : aucune
face ne doit se recouvrir. Au brevet: the abri's copy.

**Bench 2 — « La table de pliage ».** Top: « $n$ faces · fermé / ouvert », live. A net on a mat, each face foldable by its
hinge; a face can be cut off and hung on another free edge; the folded solid drawn above in cavalier, turning. Cases: the
11 nets of the cube (one after the other), the abri, the pyramid (both closing nets), the tipi (sector 144°: its arc $2
\pi \times 2$ fits $\tfrac{144}{360} \times 2\pi \times 5$), the tunnel. Quests: « Trouve un patron du cube qui n'est pas
une croix » · « Accroche la face qui manque de deux façons ».

**Window 3 — 📐 « La perspective cavalière ».** Idea: « En perspective cavalière, la face de devant est dessinée en vraie
grandeur ; les arêtes qui partent vers le fond (les fuyantes) sont tracées en biais, souvent à 45°, et réduites, souvent
de moitié ; deux arêtes parallèles restent parallèles ; les arêtes cachées sont en pointillés. » Method: 1. Face de
devant en vraie grandeur. 2. Fuyantes à 45°, multipliées par 0,5. 3. Face du fond, puis les cachées en pointillés. Au
brevet: the pavé copy.

**Bench 3 — « L'affiche à dessiner ».** Top: « $k = 0{,}5$ · 45° », live, both typed (k 0,3 to 1; angle 30° to 60°). A
solid chosen among pavé, prism, pyramid, cylinder; its true model turnable beside (`h.view`), its cavalier drawing
computed with HIS k and angle, hidden edges dashed by the visibility test. Cases: the estrade, the abri (the hidden left
roof), the pyramid, the tunnel. Quests: « Trouve le coefficient qui dessine la fuyante de l'estrade à 3 cm » ($k = 0{,}75$) · « Mets une face cachée en vue en changeant l'angle ».

**Mistake families** (one repair sentence each, the repair on HIS numbers the second time): `dessus-face` (a top view
taken for heights — repair: the phone turned to « face » on his build), `cache` (the hidden blocks forgotten — repair:
the world lifts the front row), `recouvrement` (a net whose faces overlap — repair: the fold played slowly, the bump in
red), `longueur` (glued edges of different lengths — repair: the ruler on both), `pleine-longueur` (receding edges kept
whole — repair: his drawing set beside the true model at the same view), `angle-droit` (a right angle drawn on a
receding face — repair: the set square), `pointilles` (a seen edge dashed or a hidden edge solid — repair: the model
tilted to the view). Repair gestures for the first six; `pointilles` keeps its reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock

1. « Un cube a combien d'arêtes ? » 12 ; wrong 6 (« 6, ce sont ses faces. »), 8 (« 8, ce sont ses sommets. »). Topic
   « Les solides » (6e).
2. « Un pavé droit a des faces… » rectangulaires ; wrong « triangulaires » (« Un pavé n'a pas de pointe. »), « rondes »
   (« Ses faces sont planes. »). Topic « Les solides » (6e).
3. « À l'échelle 1/50, un mur de 3 m mesure sur la maquette… » 6 cm ; wrong 150 cm (« On a multiplié au lieu de
   diviser. »), 0,6 cm (« 3 m, c'est 300 cm, pas 30. »). Topic « Échelles » (`proportionnalite`, a link only if built).
4. « Le patron d'un cube a combien de faces ? » 6 ; wrong 4 (« Il manquerait le dessus et le dessous. »), 8 (« Un cube a 6
   faces. »). Topic « Patrons » (5e).
5. « Une pyramide à base carrée a combien de faces ? » 5 ; wrong 4 (« Tu as oublié la base. »), 6 (« C'est un cube qui en
   a 6. »). Topic « Pyramides et cônes » (4e `patrons-de-pyramides-et-de-cones`, not built: a plain name).

## The last round

1. **The parcel run — five questions:** « Une fuyante de 7 cm se dessine… » (3,5 cm ; wrong 7, 14) · « La vue de dessus
   d'un cylindre debout » (un disque ; wrong « un rectangle », « un ovale ») · « Le patron d'un cône de rayon 3 et de
   génératrice 8 : l'angle du secteur ? » (135° ; wrong 3°, 8°) · « Une arête cachée se dessine… » (en pointillés ; wrong
   « en rouge », « pas du tout ») · « Deux arêtes recollées d'un patron ont… » (la même longueur ; wrong « la même
   direction », « un angle droit »).
2. **The sort — four notebooks**, two trays « patron du cube » / « pas un patron »: a cross · a T · a strip of 4 with two
   on the same side · a 2 × 3 rectangle of squares.
3. **The opening problem as a brevet copy:** « L'architecte donne la vue de face (un pentagone en forme de maison : 3 m
   de large, murs de 2 m, faîte à 4 m) et la vue de dessus (un rectangle de 3 m sur 4 m, une ligne au milieu) de la
   cabane. 1) Quelle est la nature de la cabane ? 2) Combien a-t-elle de faces ? 3) Sur la maquette au 1/50, dessinée en
   perspective cavalière, quelle longueur pour ses fuyantes ? »

   - « C'est un [[prisme droit à base pentagonale|pavé surmonté d'une pyramide|pyramide]]. »
   - « Elle a 2 pentagones et [[5]] rectangles : [[7]] faces. »
   - « 4 m font [[8]] cm sur la maquette, et les fuyantes mesurent [[4]] cm. »

**End card:** his opening answer beside the proved one.

## The numbers — all recomputed

Place 1: cubes of 1 m (96 px) · staircase 1-2-3: 6 · muret face 2-3-1, top `111/110`: 8 at least, 11 at most, 15 builds
(brute force agrees with the column formula) · Arthur's 1-1-1 / 1-1-0 face 1-1-1 · modules on the site and on the model
(1/50): tunnel ⌀ 1,5 m × 3 m ↔ r 1,5 cm, 6 cm · tipi r 1 m, g 2,5 m ↔ r 2, g 5 (height $\sqrt{21} \approx 4{,}58$, never
written) · pyramid base 5 m, height 6 m ↔ 10, 12; apothem 13 (6,5 m); lateral edge $\sqrt{194} \approx 13{,}9$ (shown
only by the ruler) · abri base 3 m, height 2 m, slopes 2,5 m, length 6,5 m ↔ 6, 4, 5, 13 · dome ⌀ 3 m ↔ 6.

Place 2: abri net 16 × 21 cm (320 × 420 px at 20 px/cm); roofs fold 126,87° (dihedral 53,13°), meet at the ridge (3 ; 4);
gables 90° · pyramid cross net 36 cm across (432 px at 12 px/cm); faces fold 112,62°, meet at (5 ; 5 ; 12); both hangings
of the missing face close · tipi sector $\tfrac{2}{5} \times 360 = 144°$ · tunnel $2\pi \times 1{,}5 = 9{,}42$.

Place 3: cavalier 45°, k 0,5 · estrade 6 × 2 × 4: receding 2 cm ($\sqrt2$ each way, 28 px) · abri length 13 → 6,5; left roof
hidden ($\vec n \cdot \vec v = 0{,}354$) · pyramid apex drawn at (6,77 ; 13,77) cm, 240 px high, 71 px each way; dashed:
back-left lateral edge, back and left base edges · PRÉVOIR: 3 → 1,5; 4 → 2; 6 → 3 · reverse 3,5 → 7.

Opening and last round: cabane 7 faces; 4 m → 8 cm → 4 cm · run 7 → 3,5; cone r 3, g 8 → $\tfrac38 \times 360 = 135°$ ·
check-up 3 m → 6 cm.

**Collisions (D12).** `node scripts/lesson-bank-numbers.mjs` cannot run: this lesson has no bank. `design-new/espace-
collisions.mjs` checked the unit's 129 pairs (this page: 47) on 2026-12-12 against the 35 banks, 34 stories, 20 class
tests, 33 other design pages and the unit's two other pages: **no pair is shared inside the unit**. To get there the
abri's length went from 9 to 13 cm (site 4,5 → 6,5 m). Platform-wide, common pairs of this page stand on lines of other
units (10 ; 12, 6 ; 4, 5 ; 12, 2 ; 5, 16 ; 21 …): listed in the script's output, not moved. The official script run with
the unit's nearest bank (`volume-boule-et-assemblages --check …`) marks « 5 ; 12 », « 6 ; 4 », « 2 ; 5 » as colliding
with that bank's noise lines (« 1, 2, 3, 4, 5 ou 6 »): kept. When the compiler generates the bank, `story.test.js` reads
it (`storiesOf({ unitOf: 'representations-des-solides' })`); a colliding pair is replaced and written here.

**Reserved for this lesson:** 1/50; the abri 6-5-5 × 13 and its 16 × 21 net; the pyramid 10 / 12 / 13; the tipi 2 / 5 /
144°; the estrade 6 × 2 × 4; the muret 8 / 11 / 15.

**Presses:** longest typed answer 2 keys (13, 21); every drag snaps.

## The voice

Chirp 3 HD Puck through `kit2d/spokenMath.js`, instructions and feedback only, never options; at most 150 characters;
never cut. New readings (with tests): « 1/50 » « au cinquantième », « $k = 0{,}5$ » « k égale zéro virgule cinq », « 45° »
« 45 degrés », « 6-5-5 » « six, cinq, cinq ». `generate-voice.mjs --count` first, then `--missing`. Sounds (CC0,
`public/sounds/park-model/SOURCES.md`): a foam block set down, a cardboard fold, tape pulled, a pencil on paper, a set
square laid; music « Quiet Study Groove ».

## The walk — `apps/web/e2e/park-model.mjs`, 1366×768

Every gesture with the real mouse: cubes carried, the phone turned to each snap, sheets hung, faces folded, the missing
face hung on both sides, edges pulled to their magnets, edges dashed; a wrong try first in each place (a 12th cube, a
face on a 10 cm side, a receding edge at full length), asserting the right value is not on screen and HIS is; predictions
run then a new case; each copy with a wrong hole then right; `noCover` on every place; screenshots of the three places
looked at; the map as teacher and student; `E2E_RESUME=1` inside place 1 (his build) and place 3 (his pulled edges); the
last round, the end card; the presses counted.

## The files

- World `apps/web/src/lessons/common/gameworld/parkModel/` (`ParkModel.jsx`, `engine.js`, `art.js`, `field.js` — pure: the
  3-D models, views, cavalier projection and visibility, net folding and closure —, `labs.js`, `parkModel.css`,
  `parkModel.test.js`, `places/common.js`, `places/blocs.js`, `places/patrons.js`, `places/affiche.js`), prefix `mq` (free,
  2026-12-12), on `kit2d/place.js › placeKit`.
- The gesture library first: `h.cubes`, `h.view`, `h.foldNet` (`kit2d/gestures/space/`), with their unit tests.
- Lesson `college/3e/espace_geometrie/representer-l-espace/representations-des-solides/` from its blueprint; `world/story.js`,
  `story.test.js`, `voice.js`, `journey.js`, `keys.js`, `deck.js`; `lesson.pack.js` on `park-model`;
  `npm run generate:lesson-index`; registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`,
  `scripts/lib/lessonGlue.mjs`.
- « Mon labo »: « L'atelier des maquettes » (benches 1–3 as tabs, a wall of real situations: a shelf unit, a ramp, a
  tent).

## The risks

1. **Three space verbs to build** (`h.cubes`, `h.view`, `h.foldNet`); the lesson waits for them. `h.foldNet` must draw a
   turning face in cavalier above a flat mat: two projections at once — its test checks each fold's end against the
   script's closure.
2. **The hidden left roof** is true but surprising; the world's tilt animation must show it, else he will feel cheated.
3. **Many builds accepted** in goal 2: the check is « both views match », never one build; the test enumerates the 15.
4. **Curved faces** (tipi, tunnel) in cavalier: their ellipses are computed, never asked of him.
5. **Tap-to-dash** is the same verb in `sections-planes` place 4, on a different unknown; the two lessons' cards must not
   read alike.
6. **No 4e prerequisite built** (`patrons-de-pyramides-et-de-cones`): check-up topics are plain names.

## Open questions for the founder (defaults chosen)

- **Scale 1/50 in the story.** Default: yes, the model is at 1/50 (it reuses the 4e/3e scale skill lightly, every model
  measure a whole or half cm). Without it, the model's measures are given directly.
- **Coefficient and angle.** Default: 45° and 0,5 everywhere in the lesson (the usual collège choice); the bench lets him
  change both.
