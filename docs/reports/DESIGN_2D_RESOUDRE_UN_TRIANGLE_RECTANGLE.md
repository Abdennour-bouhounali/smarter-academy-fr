# 2D design — `resoudre-un-triangle-rectangle` on its own world « Le chantier du préau » (`preau-site`)

**Status:** designed on 2026-12-11 by the main session, then checked adversarially the same day by a second session.
Not validated by the founder. Every number below was recomputed by two independent scripts the same day (the
designer's, 102 checks; the checker's, 89 checks with the drawing scales and the number of keys); `world/story.test.js`
must recompute them again with its own oracle.

**Changed by the check (2026-12-11).** The first version played in « Le skatepark du quartier » (`skate-park`): the
same day the sibling lesson `cosinus-sinus-tangente` was designed in the SAME world and story
(`DESIGN_2D_COSINUS_SINUS_TANGENTE.md`), against « each lesson its own story and world even inside a chapter ». This
lesson moved to its own story, a roof frame being built over a school yard; the places, the keys, the gestures and every
number are kept, only their objects were renamed (surface → chevron, base → traverse, module « pyramide » → the préau's
truss, its climb and descent → its two roof slopes, the hall's sign → the school's clock). Also fixed: a layout per
place (positions, sizes, scales), the goals' precision, two wrong-answer lines that gave the reason away, the last
round's third line (a choice of three values became a typed calculation), the third copy's last line, the post
prediction of place 3 (its sentence could not be built).

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
kit2d lessons — `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`) once it is built, and
`fraction-irreductible` (`gameworld/muralWall/`) for a place's shape on `kit2d/place.js › placeKit`. **Gestures:** the
kit2d gesture library was not written yet when this page was (`docs/reports/GESTURE_LIBRARY_DESIGN.md` did not exist);
each gesture below is named by what the hand does (drag and snap at a vertex, type a length that moves a stop along a
ruler, drag a cut piece into its outline, tear a corner and fit it into a corner, rotate about a point, carry a piece
from one figure into another), so the coder maps it to the library once it exists.

## The brief — each skill and where it is taught

| Learning point                                                         | Key (id kept)                         | Place                     |
| ---------------------------------------------------------------------- | ------------------------------------- | ------------------------- |
| P1 — choose Pythagoras, the cosine, the sine or the tangent            | `outil` « Choisir l’outil »           | 1. L’atelier des gabarits |
| P2 — every length and every angle from two data, one measure at a time | `resoudre` « Résoudre le triangle »   | 2. L’établi de découpe    |
| P3 — two right triangles side by side, an inaccessible height          | `accoles` « Deux triangles accolés »  | 3. La ferme du préau      |

The three keys, their order and their ids stay (`lesson.blueprint.mjs › keys`: `outil`, `resoudre`, `accoles`): three
places — one per idea that needs its own situation and gesture (A4bis). Rounding, « au cm près », « au dixième », is a
BEAT of place 2 where its numbers are born, not a place. The modules of `lesson.config.js` keep their ids and numbers
(`00` warm, `01`, `02`, `03`, the fiche, the problem); their slugs, titles and descriptions are rewritten for the new
places. The words are « hypoténuse », « côté adjacent », « côté opposé » (lessons 1–2 of the chapter); « résoudre un
triangle » is said for the first time in window 2, never before.

## The story — its own, logical

The primary school beside the collège gets a new wooden **préau** (a covered yard), built on site before the end of the
year. Its roof frame is cut and assembled in the yard by **M. Garnier**, the carpenter, helped by two pupils of the
youth council, **Inès** and **Tom**. Every piece of a frame is a right triangle of timber: the horizontal beam, the
vertical post, the sloping rafter.

- **Zéro** comes to the school on the kit's cargo bike (the ride between two places is kit2d's evening city, A20); at
  the yard's gate he gets off and WALKS, a helmet on (a building site is not ridden). When a frame is finished with HIS
  pieces, the site's small crane lifts it onto the préau's posts, and Zéro, standing on the scaffold beside it, rolls a
  ball down the rafter into the gutter: that roll is the thank-you of each goal, and the ball rolls only on what he cut
  (at a gap of a joint it drops; on a rafter that overhangs it leaves the gutter: the world judges).
- **People:** M. Garnier (gives the goals), Inès and Tom (bring the data), **Malo** (the one whose mistakes are
  discussed).
- **Words before the first window:** « chevron » (the sloping rafter), « traverse » (the horizontal beam), « montant »
  (the vertical post), « ferme » (a whole frame, the préau's truss, place 3), « pan » (one slope of the roof),
  « gabarit » (a jig: a frame that grips some parts of a piece). They are shown on the objects before being used.
- No money, no brand, no price, nothing to win.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, school
mural, automata museum, pyramids and the Nile, the treetop park (this lesson's old road), swimming pool, school fair,
shared garden, film club, juice bar, canal and market, print workshop, hike, tower's lifts; in this chapter, the
dog club's agility course (`cosinus-sinus-tangente`, which left the skatepark; the skatepark is now
`equation-x-carre-egal-a`'s world) and the sailing base (`calculer-un-angle`). **The bank** speaks of a ladder, a
kite, a pole and its cables, a lighthouse and boats, an antenna on a roof, a field cut by a fence: none is used.

## The opening question

**Asked at the start, by instinct:** « Sur le préau, le grand pan du toit mesure 3 m et fait un angle de 25° avec
l’horizontale. De l’autre côté du montant central, le petit pan est plus raide : 35°. Combien mesure le petit pan ? »
Answers (shuffled): « environ 2,2 m », « 3 m, comme le grand pan » (symmetry), « environ 4,1 m » (the sines swapped:
$3 \times \sin 35^\circ \div \sin 25^\circ \approx 4{,}07$). Nothing judged.

**Proved at the end** as a brevet copy: in $ASH$ rectangle en $H$, $SH = 3 \times \sin 25^\circ \approx 1{,}27$ m; the
post $[SH]$ is common; in $SHB$, $SB = SH \div \sin 35^\circ \approx 2{,}2$ m (also from the rounded 1,27).

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (sand-coloured yard, pale brick of
  the school, pale sky), shapes brand blue, the timber a soft wood tint with blue outlines.
- **Every figure is drawn to scale, the same px per unit across and up** (a triangle is a figure, not a graph, but the
  rule of A19 holds: never two scales). Place 1: 150 px per m (120 px per m for the 5 m case); place 2: 2 px per cm for
  every case; place 3: 2 px per cm for the truss, 160 px per m for the opening's roof, 50 px per m for the clock. The
  saw's rule in place 2 is on the panel's scale, so a cut piece lies exactly in its outline (A9).
- The formula line is at the top, centred, in KaTeX (y 0–56 of the scene); the piece's letters ($A$, $B$, $C$, $S$,
  $H$…) sit ON its corners, the numbers ON the pieces they measure, an unknown shows « ? » until he finds it.
- **The frame judges.** A length he types is CUT by the saw and laid on the frame; an angle he types is cut at a piece's
  end; a jig he lays grips its parts. What he set stays on screen: a piece too long overhangs, too short leaves a gap; a
  wrong angle leaves a wedge of light at the joint.
- A number is typed (« ⌨ tape le nombre »); the longest answer is four keys (« 1,27 », « 0,64 »). Angles in whole
  degrees, lengths at the precision the goal's line asks (« au dixième de m », « au cm »): every goal line names it.
- A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A
  prediction is run, then a new case is dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole** (the 2026-12-11 defect): checked by a test for the four
  copies.
- A card's formula fits the card: one `$…$` per « = »; spoken through `kit2d/spokenMath.js` (« trois multiplié par
  sinus de vingt-cinq degrés », « S H au carré »).
- A drop is accepted anywhere on the target the student sees; a refused piece glides back.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- One unknown per place: the TOOL that links the data to the asked measure (place 1), the NEXT MEASURE, one at a
  time, until the frame is whole (place 2), the COMMON SIDE that carries a measure from one triangle to the other
  (place 3).

| Place | Unknown | Gesture (by the hand) | Object |
| --- | --- | --- | --- |
| 1 Gabarits | which relation | drag a jig onto the frame, snapped at a vertex | the four jigs on the workshop wall, the frame on the trestles |
| 2 Découpe | the next measure | tap the slot, type a length that moves the saw's stop along its ruler, drag the cut piece into its outline; tear two corners and fit them into the right angle; rotate a rafter about a point | the pieces, the saw, the side panel and its build sheet |
| 3 Ferme | the common side | carry a measured piece from one triangle into the other; rotate a laser beam about a point | the central post $[SH]$ between the two roof slopes; the beam to the clock |

Against the chapter: lesson 1 (`cosinus-sinus-tangente`, the agility club) asks for a RATIO, lesson 2 (`calculer-un-angle`,
the sailing base) for an ANGLE; no row here shares their (unknown, gesture). Compare once more when both are built.

## Place 1 — « L’atelier des gabarits » (`gabarits`, key `outil`)

**The unknown:** which tool links what is known to what is asked.

**The scene:** M. Garnier's open workshop at the edge of the yard. On the trestles, a frame being assembled, a right
triangle $ABC$ rectangle en $B$ (the right angle marked), $[AB]$ the traverse, $[BC]$ the montant, $[AC]$ the chevron.
On the wall, four jigs drawn as real carpentry frames, each with its name on a tag: « Pythagore » (three clamps, one
per side, no arc), « cosinus », « sinus », « tangente » (each an arc at a corner and two clamps: the arc snaps on the
corner where it is laid, the clamps on the two sides its quotient holds FOR THAT CORNER). On the frame, the data Inès
gives are labels on their pieces; the asked one wears « ? ».

**Layout.** The frame on the trestles: zone x 40–700, y 120–560 of the scene, drawn at 150 px per m (the 5 m case at
120 px per m), $A$ at the left, $B$ at the right end of the traverse, $C$ above $B$. The jigs on the wall: x 730–940,
four of 190 × 110 px stacked from y 100. A dragged jig snaps when its arc's centre comes within 60 px of an acute
vertex ($A$ or $C$; at $B$ it glides back: « En $B$, l’angle est droit : il est déjà connu. »); « Pythagore » snaps
anywhere on the frame. Judged: the parts the jig holds at that corner against the labels (known / asked / neither).
The height, the length or the angle is typed in the console.

**VIVRE, goal 1 — « L’auvent ».** One handle: the jigs. Before anything is asked, M. Garnier lays the « sinus » jig on
another frame and the hint shows the gesture once (a dotted path from the wall to a corner). Then: « Le chevron de
l’auvent mesure 2,8 m, sa traverse 2,5 m. Quelle hauteur pour le montant, au dixième de m ? » He drags a jig onto the
frame.

- Each clamp lights what it holds: green if known (its number shows), blue if it is the « ? », red dashes if neither.
  A jig locks only with all its parts green but one blue.
- The « cosinus » laid at $A$: its arc holds $\widehat{A}$: « L’angle en $A$ n’est ni connu ni cherché : ce gabarit a
  deux trous. »
- « Pythagore »: the three clamps close, two green, one blue: it locks; the top line writes
  $AC^2 = AB^2 + BC^2$ with the frame's letters. He types the height; the saw cuts the montant at HIS value and it is
  set: at 1,3 m the chevron lies flat on it and the ball rolls; at 0,3 (2,8 − 2,5) the chevron does not touch the montant
  (a gap); at 1,6 ($BC^2$ typed, the root forgotten) the montant rises above the chevron. $BC^2 = 2{,}8^2 - 2{,}5^2 =
  1{,}59$, $BC = \sqrt{1{,}59} \approx 1{,}26$, so $1{,}3$ m.

**VIVRE, goal 2 — « L’appentis ».** « Chevron 3 m, angle avec la traverse 20°. La hauteur du montant, au dixième de
m ? » Now Pythagoras holds $[AB]$, which is red: « Ce gabarit tient trois longueurs ; $AB$ n’est ni connue ni
cherchée, et l’angle connu reste dehors. » « sinus » at $C$: « L’angle en $C$ n’est pas connu. » « cosinus » at $A$:
the clamp on $[AB]$ is red. « sinus » at $A$ locks: $\sin 20^\circ = \dfrac{BC}{AC}$; he types $BC \approx 1{,}0$ m;
the montant is cut and set. Then a third frame, an angle asked: « Le pignon de la cabane à outils : traverse 4 m,
montant 1,4 m. L’angle en $A$, au degré ? » « tangente » at $A$ locks; $\widehat{A} \approx 19^\circ$ (the chevron is
cut at HIS angle; a wrong one leaves a wedge of light).

**DIRE**

1. « Sur l’auvent, le gabarit de Pythagore s’est verrouillé parce que… » Right: « on connaissait deux longueurs et
   on cherchait la troisième. » Wrong: « le triangle est rectangle. » (« L’appentis aussi est rectangle, et Pythagore
   ne s’y est pas verrouillé. »), « on cherchait une hauteur. » (« Sur l’appentis aussi, et Pythagore n’a pas
   verrouillé. »).
2. « Un angle est en jeu, connu ou cherché. Quel gabarit ? » Right: « Le quotient qui tient cet angle et les deux
   côtés en jeu. » Wrong: « Toujours le cosinus. » (« Sur l’appentis, le cosinus tenait $[AB]$, ni connu ni
   cherché. »), « Pythagore, avec l’angle en plus. » (« Pythagore ne tient aucun angle. »).

**PRÉVOIR.** « Chevron 5 m, angle en $A$ de 15°, on cherche la traverse, au dixième de m. Quel gabarit va se
verrouiller ? » He picks one of four (shuffled); HIS jig is laid and judged; then he types the traverse:
$5 \times \cos 15^\circ \approx 4{,}8$ m. Cases dealt after it: traverse 2 m, montant 0,9 m, the chevron? (Pythagoras,
$\approx 2{,}2$ m) · montant 1,2 m, $\widehat{A} = 28^\circ$, the traverse? (tangent, $1{,}2 \div \tan 28^\circ
\approx 2{,}3$ m) · montant 0,8 m, chevron 2 m, $\widehat{A}$? (sine, $\approx 24^\circ$).

**VARIER**

- **The reverse:** the « tangente » jig is already locked at $A$, the labels lie on the bench. « Pose deux étiquettes
  « connu » et une « ? » pour que ce soit le bon outil. » He drops them on the frame's pieces or corners; any of the
  three right lists is accepted ($\widehat{A}$ and $BC$ known, $AB$ asked; $\widehat{A}$ and $AB$ known, $BC$ asked;
  $AB$ and $BC$ known, $\widehat{A}$ asked); a label on $[AC]$ is refused: « La tangente ne tient pas l’hypoténuse. »
- **The trap:** Tom: « On connaît les deux angles, 30° et 60°. La traverse ? » No jig locks; Zéro lays two frames with
  the same angles side by side, one twice the other: « Mêmes angles, deux tailles : il faut au moins une longueur. »
- **Malo's mistake** (family `outil-manquant`): « Traverse 1,6 m, chevron 2 m. Je fais $BC = 2 \times \sin
  \widehat{A}$. » « Qu’en dis-tu ? » Right: « L’angle $\widehat{A}$ n’est pas connu : ce calcul ne peut pas se faire. »
  Wrong: « Il fallait le cosinus. » (« Le cosinus aussi a besoin de l’angle $\widehat{A}$. »), « C’est juste. »
  (« Pose son gabarit sur le cadre et regarde ce que tient son arc. » — the sinus jig is laid at $A$ and its arc
  lights red). Then he corrects it: Pythagoras, $BC = 1{,}2$ m.

**ÉCRIRE — the copy.** « Tom monte un auvent. Son côté est un triangle $ABC$ rectangle en $B$ : le chevron $[AC]$
mesure 1,7 m et la traverse $[AB]$ mesure 1,5 m. 1) Quel outil permet de calculer la hauteur $BC$ ? Justifie.
2) Calcule $BC$ et conclus. »

- « On connaît deux longueurs et on cherche la troisième : on utilise [[le théorème de Pythagore|le cosinus|la
  tangente]]. »
- « Dans $ABC$ rectangle en $B$ : $BC^2 = 1{,}7^2 - 1{,}5^2$ $=$ [[0,64]]. »
- « Donc la hauteur de l’auvent est $BC =$ [[0,8]] m. »

## Place 2 — « L’établi de découpe » (`decoupe`, key `resoudre`)

**The unknown:** the next measure — the frame is whole when its three lengths and two acute angles are found, one at
a time, each found one becoming a datum.

**The scene:** the cutting bench under the site's tarpaulin. On the wall, the side panel of the piece drawn to scale
(a plywood right triangle $ABC$ rectangle en $B$), with its build sheet: five slots $AB$, $BC$, $AC$, $\widehat{A}$,
$\widehat{C}$, two of them filled by M. Garnier. On the bench, the saw: a stop on a rule (the rule on the panel's
scale) and a miter dial for the end cut. Three empty outlines on the panel: the traverse, the montant, the chevron.

**Layout.** The panel: zone x 30–650, y 90–440, at 2 px per cm for every case (the largest, 300 cm at 18°, is
570 × 186 px; the steep trap, 190 cm at 54°, 224 × 308 px), $A$ at the left, $B$ the right angle at the bottom right.
The build sheet: x 680–940, y 90–420, five slots of 240 × 56 px, each with its unit and precision (« cm, au cm »,
« °, au degré »). The saw bench: y 470–700 across the scene; its rule 0–320 cm, 640 px; the stop slides to the value
he types; the miter dial (diameter 120 px) at its right end shows HIS angle. « Scier » drops the cut piece on the
bench; he drags it into its outline on the panel (accepted anywhere on the outline). The offcut for the corners lies on
the bench's left, x 30–300.

**VIVRE, goal 1 — « Le chevron de 3 m ».** « Le chevron mesure 300 cm, il fait 18° avec la traverse. Coupe toute la
pièce, au cm et au degré. » He chooses which piece to cut first: he taps a slot; a chooser of three relations built
from the measures known at that moment opens under the formula line (shuffled); a relation that holds a measure not
yet known is greyed and says which (« $\widehat{C}$ n’est pas encore connu »); his pick is written on top with the
panel's letters. He types the length; the stop slides to HIS value, « Scier », the piece falls and he drags it to its
outline.

- $BC = 300 \times \sin 18^\circ \approx 93$ cm: the montant fits under the chevron. At 285 (the cosine): the montant
  is taller than the chevron reaches: « Ton montant dépasse : 285 cm, c’est presque toute la longueur du chevron. »
- $AB \approx 285$ cm: the traverse fits. Each found measure is written into the sheet and on the panel, and the next
  choice may use it.
- **The angle $\widehat{C}$, built with pieces.** The offcut is a copy of the triangle; he tears off its two acute
  corners (two drags, each corner a wedge) and drops them into the right angle at $B$: the first wedge snaps with one
  side on $[BA]$, the second against the first; side by side they fill it exactly, no gap, no overlap. The sheet writes
  $\widehat{C} = 90^\circ - 18^\circ = 72^\circ$; no calculator.
- The piece is whole: the crane lifts it, the ball rolls down the chevron.

**VIVRE, goal 2 — « La console, à partir de deux longueurs ».** « Traverse 180 cm, montant 80 cm. » Now the chevron
first or an angle first, his choice: $AC = \sqrt{180^2 + 80^2} \approx 197$ cm; $\tan \widehat{A} = \dfrac{80}{180}$,
$\widehat{A} \approx 24^\circ$ (the chevron's end cut at HIS angle; a wrong one leaves a wedge of light);
$\widehat{C} \approx 66^\circ$ by the corners again. **Rounding beat:** the sheet's slots say « au cm » and « au
degré »; the saw's rule shows the cm ticks, and a value typed with more decimals (« 196,98 ») is cut at the nearest
cm, and the sheet says so: « La scie coupe au cm : 197. »

**DIRE**

1. « Pour $\widehat{C}$, pourquoi pas de calculatrice ? » Right: « Les deux angles aigus font 90° à eux deux. » Wrong:
   « $\widehat{C} = \widehat{A}$, les deux coins sont pareils. » (« Posés côte à côte, 18° et 18° ne remplissent pas
   l’angle droit. »), « $\widehat{C} = 180^\circ - 18^\circ$. » (« 162° ne tient pas dans un triangle rectangle. »).
2. « Combien de données faut-il pour couper toute la pièce ? » Right: « Deux, dont au moins une longueur. » Wrong:
   « Trois. » (« Le chevron de 3 m a été coupé avec deux. »), « Deux angles suffisent. » (« Avec deux angles, la scie
   ne sait pas où mettre sa butée. »).

**PRÉVOIR.** « Chevron 250 cm, traverse 230 cm. Quel angle avec la traverse, au degré ? » First by eye: he rotates
the chevron about $A$ (a drag on its free end) until it looks right; then he types; the chevron is cut at HIS angle
and laid (23°). Cases dealt after it: traverse 200 cm, $\widehat{A} = 35^\circ$, the montant? (140 cm) · montant
60 cm, $\widehat{A} = 14^\circ$, the chevron? (248 cm) · chevron 220 cm, montant 90 cm, $\widehat{C}$? (66°).

**VARIER**

- **The reverse:** « Pour un chevron de 270 cm, quel angle avec la traverse donne un montant de 95 cm ? » $\sin
  \widehat{A} = \dfrac{95}{270}$: $20{,}6^\circ$, about 21°. He types; the chevron is tilted to HIS angle and the montant's top is marked.
- **The trap — a rounded value reused.** « Le pignon raide : chevron 190 cm, angle 54°. » He has cut the montant:
  $190 \times \sin 54^\circ \approx 154$ cm. Malo then cuts the traverse with Pythagoras from the rounded 154:
  $\sqrt{190^2 - 154^2} \approx 111$ cm. Zéro lays it: a loupe at the joint (×4, 160 px across) shows a gap of a
  centimetre. From the statement, $190 \times \cos 54^\circ \approx 112$ cm, and the loupe closes. « Une valeur
  arrondie a servi : l’erreur est passée dans la traverse. » (family `arrondi`).
- **Malo's mistake** (family `role`): « Chevron de 300 cm à 18° : $BC = 300 \times \cos 18^\circ \approx 285$ cm. »
  « Qu’a-t-il confondu ? » Right: « $[BC]$ est opposé à l’angle de 18° : c’est le sinus. » Wrong: « Il fallait
  diviser. » (« $300 \div \cos 18^\circ$ dépasse 300 cm, plus long que le chevron. »), « Rien. » (« Son montant de
  285 cm dépasse le chevron. »). He sets Malo's montant on the panel and sees it overhang.

**ÉCRIRE — the copy.** « Le côté d’un appentis est un triangle $ABC$ rectangle en $B$. Le chevron $[AC]$ mesure
280 cm et fait un angle de 22° avec la traverse $[AB]$. 1) Calcule la hauteur $BC$, au cm près. 2) Calcule la traverse
$AB$ à partir des données de l’énoncé, au cm près. 3) Donne la mesure de l’angle $\widehat{ACB}$. »

- « Dans $ABC$ rectangle en $B$ : $BC = 280 \times$ [[sin|cos|tan]] $22^\circ \approx$ [[105]] cm. »
- « $AB = 280 \times$ [[cos|sin|tan]] $22^\circ \approx$ [[260]] cm. »
- « $\widehat{ACB} = 90^\circ - 22^\circ =$ [[68]]°. »

## Place 3 — « La ferme du préau » (`ferme`, key `accoles`)

**The unknown:** the common side — found in the triangle where two data are known, then carried as a datum into the
other.

**The scene:** the middle of the yard, where the préau's truss (« la ferme ») is assembled flat before the crane lifts
it: a long traverse $[AB]$, the central montant $[SH]$ standing on it at $H$, the grand pan $[AS]$ and the petit pan
$[SB]$, steeper. Two right triangles $ASH$ and $SHB$, both rectangle en $H$, drawn to scale, each with its own tint.
The montant $[SH]$ is a real piece that can be lifted: it is the one handle of the place. Behind, the school's façade
and its clock (goal 2).

**Layout.** The truss: zone x 40–920, y 120–480 at 2 px per cm, the traverse on y 480 (the first truss: 225 + 155 cm,
760 px wide, 260 px high; every case of the place is at most 760 px wide). A tap on a triangle's tinted area lights it
(the other fades to 40 %). The montant is a piece 14 px wide; carried, its label rides with it; dropped anywhere on the
other triangle's tinted area, it is set there. Lengths and angles are typed in the console. Goal 2: the yard and the
façade at 50 px per m: $P$ at x 100, y 640; $F$, the foot of the wall, at x 700; $N$ at 7,8 m (390 px) above $F$.

**VIVRE, goal 1 — « Le grand pan, puis le petit ».** « Le grand pan mesure 260 cm et fait 30° avec la traverse. Le
petit pan fait 40°. Combien de chevron pour le petit pan, au cm ? »

- He taps the triangle he works in; it lights and the other fades. In $SHB$ first: one datum only (40°), every jig of
  place 1 stays open: « Dans $SHB$, on ne connaît qu’un angle. »
- In $ASH$: two data; $SH = 260 \times \sin 30^\circ = 130$ cm. The montant is cut at HIS value: it holds the top of
  the grand pan exactly, or leaves a gap / overhangs.
- **The carried side:** he lifts the montant with its label « 130 cm » and drops it into $SHB$: the label turns green
  there, the triangle now has two data. $SB = 130 \div \sin 40^\circ \approx 202$ cm; the petit pan is cut and laid;
  the crane lifts the truss onto the préau and the ball rolls down both pans.

**VIVRE, goal 2 — « L’horloge de l’école ».** M. Garnier must build a small roof over the clock of the façade and needs
its height; nobody climbs. Tom stands at a point $P$ of the yard, 12 m from the foot $F$ of the wall: the bottom $M$ of
the clock is seen at 28°, its top $N$ at 33° (the angles are given on the screen; he rotates the builder's laser about
$P$ and sees the beam touch $M$, then $N$, drawing each triangle — the beam is a visible line, magnetic within 2° of
$M$ and $N$, never a hidden alignment). Two right triangles $PFM$ and $PFN$ share $[PF]$: now the common side is KNOWN
and carried the other way. He carries the 12 m label into each triangle: $FM = 12 \times \tan 28^\circ \approx 6{,}4$
m, $FN = 12 \times \tan 33^\circ \approx 7{,}8$ m, the clock $MN \approx 1{,}4$ m, au dixième (a ribbon hung on the
wall at HIS height).

**DIRE**

1. « Par quel triangle commence-t-on ? » Right: « Celui où l’on connaît deux données. » Wrong: « Celui où est la
   longueur cherchée. » (« Dans $SHB$, il n’y avait qu’un angle : une seule donnée. »), « Le plus grand. » (« La taille
   ne dit pas ce que l’on connaît. »).
2. « À quoi a servi $SH$ ? » Right: « Trouvé dans $ASH$, il est devenu une donnée de $SHB$. » Wrong: « À vérifier le
   premier calcul. » (« Le petit pan a été coupé avec la valeur de $SH$ : ce n’était pas une vérification. »),
   « À remplacer l’angle de 40°. » (« L’angle de 40° a servi aussi pour couper le petit pan. »).

**PRÉVOIR.** « Le grand pan couvre 180 cm de traverse et fait 35° ; le petit pan fait 55°. Combien mesure le petit
pan, au cm ? » He types his prediction first (nothing cut). Then he plays it: $SH$ in $ASH$ (126 cm), the montant
carried into $SHB$, $SB$ typed; the petit pan is cut at HIS value and laid beside his prediction (154 cm; also from the
rounded $SH \approx 126$). Cases dealt after it: grand pan 240 cm at 25°, petit pan at 45°, the traverse $HB$?
(101 cm) · the grand pan covers 150 cm of traverse at 40°, petit pan 200 cm, its angle? (39°).

**VARIER**

- **The reverse:** « Inès veut un faîte à 110 cm au-dessus de la traverse, avec un grand pan à 27°. Quelle longueur
  de chevron ? » $AS = 110 \div \sin 27^\circ \approx 242$ cm.
- **The trap — no need of the common side.** « Petit pan 210 cm, traverse $HB$ 160 cm ; le grand pan mesure 250 cm à
  33°. L’angle du petit pan ? » $SHB$ already has two data: $\cos \widehat{B} = \dfrac{160}{210}$, 40°. Carrying the
  montant here is not needed: « Deux données dans $SHB$ : le côté commun n’est pas nécessaire. » (The two triangles
  agree: $SH \approx 136$ cm from either.)
- **Malo's mistake** (family `autre-triangle`): « Pour le petit pan : $\cos 40^\circ = \dfrac{260}{SB}$, donc
  $SB \approx 339$ cm. » « Qu’a-t-il mélangé ? » Right: « 260 cm est le grand pan, dans $ASH$ ; l’angle de 40° est
  dans $SHB$. » Wrong: « Il fallait le sinus. » (« Même avec le sinus, 260 cm n’est pas un côté de $SHB$. »), « Rien. »
  (« Posé à 40°, son petit pan de 339 cm monterait à plus de 2 m, bien au-dessus du montant de 130 cm. »).

**ÉCRIRE — the copy.** « Tom se place au point $P$ de la cour, à 15 m du pied $F$ du mur de l’école. Il voit le bas
$M$ de la banderole de la fête sous un angle de 24° et le haut $N$ sous un angle de 30°. 1) Dans le triangle $PFM$
rectangle en $F$, calcule $FM$ au dixième de m. 2) Calcule $FN$. 3) Déduis-en la hauteur de la banderole. »

- « Dans $PFM$ rectangle en $F$ : $FM = 15 \times$ [[tan|cos|sin]] $24^\circ \approx$ [[6,7]] m. »
- « Dans $PFN$ rectangle en $F$ : $FN \approx$ [[8,7]] m. »
- « La banderole mesure [[FN − FM|FN + FM|FM × FN]] $\approx$ [[2,0]] m. » (2 is accepted for 2,0.)

## The windows — the three keys

| Key        | Formula                                                                                     | Trap                                         |
| ---------- | ------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `outil`    | $\text{trois longueurs} \to \text{Pythagore}$, $\text{un angle en jeu} \to \cos, \sin, \tan$ | two angles and no length: no tool works       |
| `resoudre` | $\widehat{A} + \widehat{C} = 90^\circ$; $BC = 300 \times \sin 18^\circ \approx 93$ cm        | a rounded value reused: 111 instead of 112   |
| `accoles`  | $ASH \to SH \to SHB$: $SH = 130$, $SB = 130 \div \sin 40^\circ \approx 202$ cm               | a length of the other triangle               |

Wording: from `lesson.blueprint.mjs › keys[].sheet` and the knowledge sheets, shortened to a card, with this world's
numbers in place of the treetop park's. Each window opens AFTER its place's VIVRE and DIRE. **Each window's BENCH**
(the right half, about 770 × 620 px, the place's own object moved by hand, the formula following live at the top of
the bench):

- **`outil` — « Le gabarit qui se verrouille ».** The frame $ABC$ (drawn in 700 × 380 px) and three labels
  (« connu », « connu », « ? ») he drags onto any side or acute corner; the four jigs, small on a strip under the
  frame, light live (locked / which part is missing). Ready cases: the auvent (Pythagoras), the appentis (sine), the
  pignon, an angle asked (tangent), the trap (two angles: nothing locks, two sizes shown). Challenges: « Place les
  étiquettes pour que seul le cosinus se verrouille, en $C$. » · « Trouve une liste où aucun gabarit ne marche. »
- **`resoudre` — « La pièce qui se règle ».** The panel $ABC$: he drags $C$ along the chevron's line (its length) and
  rotates the chevron about $A$ (its angle); the five measures follow live on the sheet, each with its calculation;
  the two corners' wedges side by side always fill 90°. A switch « repartir de l’arrondi » shows the gap at the joint.
  Ready cases: 300 cm and 18°, 180 cm and 80 cm, the trap 190 cm and 54°. Challenge: « Règle le chevron pour que le
  montant mesure 100 cm avec un angle de 30°. » (chevron 200 cm).
- **`accoles` — « La ferme qui se déforme ».** He drags the top $S$ along the montant's line and the ends $A$, $B$
  along the traverse; the montant $[SH]$ lights in both triangles with ONE value; he chooses the two data of the grand
  pan and sees the petit pan follow. Ready cases: 260 cm at 30° then 40°, the opening (3 m, 25°, 35°), the trap (the
  petit pan alone). Challenge: « Règle la ferme pour que le petit pan soit plus long que le grand. » (a petit pan less
  steep than the grand).

**Mistake families** (one repair sentence each, repaired on his own numbers at the second of a family):
`outil-manquant` (a tool whose data are not known), `role` (adjacent and opposite swapped), `operation` (multiplies
where the side is under the quotient, or the reverse), `pythagore` (adds the squares to find a leg, or forgets the
root), `complement` (the other angle not taken from 90°), `arrondi` (a rounded value reused), `sans-longueur` (two
angles only), `autre-triangle` (a datum of the other triangle).

## The check-up — knowledge only, easy first, no clock, never evidence

« $3^2 + 8^2$ vaut… » (73 ; wrong 22, 121) · « $\sqrt{144}$ vaut… » (12 ; wrong 72, 14) · « Dans $ABC$ rectangle en
$B$, l’hypoténuse est… » ($[AC]$ ; wrong $[AB]$, $[BC]$) · « $\cos \widehat{A}$ est égal à… » (adjacent ÷ hypoténuse ;
wrong opposé ÷ hypoténuse, opposé ÷ adjacent) · « $\cos \widehat{A} = 0{,}5$, donc $\widehat{A}$ mesure… » (60° ;
wrong 30°, 0,5°). Topics: « Le théorème de Pythagore » (a name: the 4e lesson is not built), « Cosinus, sinus et
tangente d’un angle » and « Calculer un angle dans un triangle rectangle » (links).

## The last round

1. **The parcel run — five questions:** a triangle rectangle has an acute angle of 37°: the other (53° ; wrong 143°,
   37°) · $AB$ and $BC$ known, $AC$ asked, rectangle en $B$: the tool (Pythagore ; wrong le cosinus, la tangente) ·
   $AC = 10$, $\widehat{A} = 30^\circ$, $BC$ opposite: $BC$ (5 ; wrong 8,7, 5,8) · legs 8 and 6: the hypotenuse (10 ;
   wrong 14, 5,3) · two triangles share $[SH]$: one computes it first… (dans le triangle à deux données ; wrong dans le
   plus grand, dans celui de la question).
2. **The sort — four build sheets**, two trays (« Pythagore », « cosinus, sinus ou tangente »): traverse 1,2 m and
   montant 3,5 m, the chevron? (Pythagore, 3,7 m) · chevron 4 m at 15°, the traverse? (quotient, 3,9 m) · montant 1 m,
   traverse 3 m, the angle? (quotient, 18°) · chevron 2,9 m, traverse 2,1 m, the montant? (Pythagore, 2,0 m).
3. **The opening problem as a brevet copy:** « Le toit du préau : le grand pan $[AS]$ mesure 3 m et fait un angle de
   25° avec l’horizontale ; le montant central $[SH]$ est vertical ; le petit pan $[SB]$ fait un angle de 35° avec
   l’horizontale. 1) Dans le triangle $ASH$ rectangle en $H$, calcule $SH$ au cm près. 2) Explique pourquoi $SH$ sert
   dans le triangle $SHB$. 3) Calcule la longueur $SB$ du petit pan au dixième de m et conclus. »

   - « Dans $ASH$ rectangle en $H$ : $SH = 3 \times$ [[sin|cos|tan]] $25^\circ \approx$ [[1,27]] m. »
   - « $[SH]$ est [[un côté commun aux deux triangles|l’hypoténuse de SHB|le grand pan]]. »
   - « Dans $SHB$ rectangle en $H$ : $SB = SH \div$ [[sin|cos|tan]] $35^\circ \approx$ [[2,2]] m. Le petit pan mesure
     environ 2,2 m. » (The last sentence appears only once the hole is right: it never prints another hole's answer.)

**End card:** his opening answer beside the proved one, « environ 2,2 m ».

## The numbers — all recomputed

Place 1 (m): $\sqrt{2{,}8^2 - 2{,}5^2} = \sqrt{1{,}59} \approx 1{,}26 \approx 1{,}3$ (wrong 1,6 and 0,3) · $3 \sin 20^\circ \approx 1{,}0$ · $\arctan(1{,}4 \div 4)
\approx 19^\circ$ · $5 \cos 15^\circ \approx 4{,}8$ · $\sqrt{2^2 + 0{,}9^2} \approx 2{,}2$ · $1{,}2 \div \tan 28^\circ
\approx 2{,}3$ · $\arcsin(0{,}8 \div 2) \approx 24^\circ$ · $\sqrt{2^2 - 1{,}6^2} = 1{,}2$ · copy $1{,}7^2 - 1{,}5^2 =
0{,}64$, $0{,}8$.

Place 2 (cm): $300 \sin 18^\circ \approx 93$, $300 \cos 18^\circ \approx 285$ (also from 93), $90 - 18 = 72$ ·
$\sqrt{180^2 + 80^2} \approx 197$, $\arctan(80 \div 180) \approx 24^\circ$, $66^\circ$ · $\arccos(230 \div 250)
\approx 23^\circ$ · $200 \tan 35^\circ \approx 140$ · $60 \div \sin 14^\circ \approx 248$ · $\arccos(90 \div 220)
\approx 66^\circ$ · $\arcsin(95 \div 270) \approx 20{,}6^\circ \approx 21^\circ$ · trap $190 \sin 54^\circ \approx 154$, $190 \cos 54^\circ
\approx 112$, $\sqrt{190^2 - 154^2} \approx 111$ · Malo $300 \div \cos 18^\circ \approx 315$ · copy $280 \sin 22^\circ
\approx 105$, $280 \cos 22^\circ \approx 260$ (also from 105), $68^\circ$ · bench $100 \div \sin 30^\circ = 200$.

Place 3: $260 \sin 30^\circ = 130$, $130 \div \sin 40^\circ \approx 202$, $130 \div \tan 40^\circ \approx 155$,
$260 \cos 30^\circ \approx 225$, Malo $260 \div \cos 40^\circ \approx 339$ (its height at 40°: $\approx 218$ cm) ·
clock $12 \tan 28^\circ \approx 6{,}4$, $12 \tan 33^\circ \approx 7{,}8$, $\approx 1{,}4$ m (also $7{,}8 - 6{,}4$) ·
$180 \tan 35^\circ \approx 126$, $\div \sin 55^\circ \approx 154$ (also from 126) · $240 \sin 25^\circ \approx 101$,
$\div \tan 45^\circ \approx 101$ · $150 \tan 40^\circ \approx 126$, $\arcsin(\ldots \div 200) \approx 39^\circ$ (also
from 126) · $110 \div \sin 27^\circ \approx 242{,}3$ · trap $\arccos(160 \div 210) \approx 40^\circ$ ($SH \approx 136$ from
$\sqrt{210^2 - 160^2}$ and from $250 \sin 33^\circ$) · copy $15 \tan 24^\circ \approx 6{,}7$, $15 \tan 30^\circ
\approx 8{,}7$, $\approx 2{,}0$ (also $8{,}7 - 6{,}7$).

Opening: $3 \sin 25^\circ \approx 1{,}27$, $\div \sin 35^\circ \approx 2{,}2$ (also from 1,27), wrong $\approx 4{,}1$;
drawn $AH \approx 2{,}72$ m, $HB \approx 1{,}81$ m (725 px at 160 px per m).
Check-up and last round: 73, 12, 60°, 53°, 5 (8,7 and 5,8), 10 (5,3), 3,7, 3,9, 18°, 2,0.

Every rounded value was checked not to lie within 0,05 of a half at its precision, and every two-step case gives the
same answer from the rounded first result — except the trap of place 2, chosen BECAUSE it does not (112 against 111,
both far from a half). Every drawing fits its zone at its scale (the checker's script).

**Collisions (D12, same chapter only).** Every (length, angle) and (length, length) pair above was compared with the
pairs of the two sibling designs of « Trigonométrie » written the same day (`DESIGN_2D_COSINUS_SINUS_TANGENTE.md`,
`DESIGN_2D_CALCULER_UN_ANGLE.md`) and with the triangles of their current lessons: none is taken. `world/story.test.js`
must read their built stories with `storiesOf({ unitOf: 'resoudre-un-triangle-rectangle' })`; a pair that collides at
the build is replaced, and the replacement written here.
**Cross-check with the two sibling pages as written (2026-12-11, evening):** the reverse of place 3 (faîte 150 cm,
30°, chevron 300 cm) was the agility club's handrail (300 cm at 30°, rise 150) → faîte 110 cm at 27°, chevron ≈ 242 cm;
the reverse of place 2 (125/250 → 30°, the sailing base's kite quotient 0,5) → 95/270 → 20,6°, about 21°; goal 1's
auvent 2,5 / 2,4 / 0,7 (the 7-24-25 triangle of the sailing base's gangway 1,75 / 6 / 6,25 and of the agility
club's copy 35 / 120 / 125) → chevron 2,8 m, traverse 2,5 m, montant $\sqrt{1{,}59} \approx 1{,}26 \approx 1{,}3$ m
(wrong 0,3: a gap; 1,6: the root forgotten); the check-up's $5^2 + 12^2 = 169$ (the agility club's 40-96-104) →
$3^2 + 8^2 = 73$.

## The voice

As in the chapter's other kit2d lessons: `spoken` on `kit2d/spokenMath.js` (« A C au carré », « sinus de dix-huit
degrés », « l’angle B A C »), never a question's options, every fixed sentence on screen spoken, feedback voiced
(« Bonne réponse ! On repart. », the wrong reasons), `--count` first, later passes with `--missing`. Recordings (CC0,
one `SOURCES.md`): a hand saw, a plank laid on wood, a clamp that locks, a small crane's motor, a ball rolling down a
wooden rafter into a gutter.

## The walk — `apps/web/e2e/preau-site.mjs`, 1366×768

On the model of the latest kit2d walks: real mouse gestures (a jig dragged and snapped at a corner, the saw's stop
typed then the piece dragged into its outline, the two corners torn and dropped, the chevron rotated about $A$, the
montant carried from $ASH$ to $SHB$, the laser rotated); a wrong try first in each place (a jig with a red clamp, a
montant too tall, the petit pan with a datum of the other triangle); the prediction run then a new case dealt; each copy
with one wrong hole, then right; no formula wider than its card; the map as a teacher and as a student; a place left by
the map says nothing more; `E2E_RESUME=1` inside place 2 (the sheet half filled); the last round and the end card.
`PS_FROM=<place>` starts at a place, `PS_NOVOICE=1` plays without the voice.

## The files

- World: `apps/web/src/lessons/common/gameworld/preauSite/` (`PreauSite.jsx`, `engine.js`, `art.js`, `field.js` — the
  right triangles, the jigs and what they grip, the saw and its cut, the joints and their gaps, the truss, the laser,
  and their trigonometry —, `labs.js` (the three benches), `preauSite.css`, `preauSite.test.js`, `places/common.js`,
  `places/gabarits.js`, `places/decoupe.js`, `places/ferme.js`), prefix `ps` (`pr` is `party-road`'s), on `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `world/story.test.js`, `deck.js`, `deck.test.js`,
  the pack on `preau-site`; `lesson.blueprint.mjs › flat` (world, worldName, the modules' slugs and titles) and the
  knowledge sheets' examples rewritten with this world's numbers, then `npm run lesson:build`. `bank.blueprint.mjs`
  and the bank are NOT touched. Today's road (`world/places.js`, `world/yard.js`, `world/waves.js` on `tunable-world`)
  stays at `?monde=reglable` as in the other rebuilt lessons, until the founder decides; list what reads it before
  removing anything.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- Its atelier in the lab: the chapter shares `trig-atelier` today; this lesson's own atelier is owed (checklist 19).

## The risks

1. **The jigs must grip the right parts at the right corner**: a quotient's two clamps depend on the corner where its
   arc is laid. A test lays every jig at both acute corners of every case and checks locked / not locked against the
   bank's `lineOf` rule.
2. **A joint's gap must be visible at 1 cm** on a panel of 300 cm drawn in about 570 px (2 px a cm): the loupe at the
   joint is required, not a decoration.
3. **The laser of goal 2** is a sighting: the founder refused a hidden alignment (`rejected-sighting-step`). Here the
   angles are GIVEN and the beam is a drawn line touching a drawn point; if he still finds it blind, drop the laser and
   keep the carried 12 m.
4. **Two units in one lesson** (m in places 1 and 3's clock, cm in place 2 and the truss): every slot and every hole
   names its unit; the check-up and the last round stay in m.
5. **The world moved on 2026-12-11** (the skatepark was first given to `cosinus-sinus-tangente`, which then moved to
   the agility club; the skatepark is now `equation-x-carre-egal-a`'s): it is not free for this lesson.
6. **The two sibling designs** are written the same day by other sessions: compare the (unknown, gesture) table and the
   numbers once all three are built.
