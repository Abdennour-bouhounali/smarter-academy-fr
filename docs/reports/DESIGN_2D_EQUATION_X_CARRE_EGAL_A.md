# 2D design — `equation-x-carre-egal-a` on its own world « L’ouverture du skatepark » (`skate-park`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`equation-x-carre-egal-a-nums.mjs`, « every line ok »), then the page was checked
adversarially and corrected by a second, independent script (`equation-x-carre-egal-a-check.mjs`, « every check ok »); `world/story.test.js` must
recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
kit2d lessons of the chapters already rebuilt — `judoTournament/` (squares made of pieces), `scienceStand/` (a square
rebuilt from cut pieces, the lattice orthonormal) — and `automataMuseum/` once it is built. Today the lesson plays
« La soirée photo » on `tunable-world` (GAME_WORLD.md « Lesson J »): its learning is kept, its world is not.

## The brief — each skill and where it is taught

| Learning point                                              | Key (id kept)                         | Place                   |
| ----------------------------------------------------------- | ------------------------------------- | ----------------------- |
| P1 — the number of solutions of x² = a, by the sign of a    | `K.combien` « la clé du signe »       | 1. Le petit bowl        |
| P2 — the two solutions √a and −√a (a positive)              | `K.racines` « la clé des racines »    | 2. L’atelier des modules |
| P3 — an equation brought back to x² = a                     | `K.ramener` « la clé du carré isolé » | 3. La zone street       |
| « a length is positive: one of the two solutions is kept »  | `K.combien` (beat of place 1, trap)   | 1, then 2 and 3 (beats) |
| « √a is exact, 1,41 is a value approached »                 | `K.racines` (beat)                    | 2                       |
| « (x − 5)² = 0,81 »: the shifted square (bank level 5)      | `K.ramener` (beat, VARIER)            | 3                       |
| check-up: squares, square roots, a linear equation, a zero product | the parcel run (kit2d `createParcelRun`) | —                |

The three keys, their order and their ids stay (`world/yard.js › K`: `combien`, `racines`, `ramener`): three places,
three windows. The modules of `lesson.config.js` keep their numbers (`01`, `02`, `03` the places; `00` the check-up;
`05` the opening problem; `06` the evaluation); titles and descriptions are rewritten. Three stages fit the lesson
(A4bis): « a length is positive » and « exact or approached » have no situation of their own, they are beats.

## The story — its own, logical

The town opens its new skatepark on Saturday. The skate club of the collège helps the architect finish it: marks on
the walls of the bowls, the wooden modules of the workshop, the concrete floor of the street zone.

- **Zéro** walks through the park carrying his board under his arm (on foot: he never rides inside a place; Inès
  rolls in the bowl). Indoors in the workshop, on foot. The rides between the places are the kit's (A20).
- **People:** Mme Ferrand (the town's architect), Inès and Hugo (two skaters of the club), Malik (the one whose
  mistakes are discussed).
- **Words before the first window:** « bowl » (a hollow with curved walls), « paroi », « rebord », « niveau laser »,
  « plot », « module ». The plan of a bowl gives the position $x$ of a point of the floor as a SIGNED distance to the
  centre (left negative, right positive), and the height of the wall above it, both in metres: this is said and drawn
  on arrival, before anything is asked.
- No money, no brand, no ticket price.

**Used elsewhere, so not here:** every story of the task's list, and today's « soirée photo » (square photos on a
screen). **Seen in the chapter:** the lab atelier of `equation-produit-nul` has a half-pipe 6 m wide and 2,25 m deep,
$y = 0{,}25x(x - 6)$: a lab, not a story; still, no bowl here has its numbers (the small bowl is 3,2 m wide, the big one
7 m). **The bank and the class board** speak of a garden, a tablecloth, tiles, a terrace, a yard, a room, a rectangle
turned into a square of the same area, a programme of calculation: their numbers are not used (D12 below).

## The opening question

**Asked at the start, by instinct:** « Sur le plan, la paroi du grand bowl a une hauteur de $0{,}2 \times x^2$ mètres,
à $x$ mètres du centre. Inès veut s’arrêter sur la paroi à $1{,}8$ m de haut. Où peut-elle être ? » Answers (shuffled):
« À 3 m du centre, d’un côté ou de l’autre », « À 3 m du centre, d’un seul côté » (`oubli-negatif`), « À 9 m du
centre » (`racine-oubliee`), « À environ 1,34 m du centre » (`coef`: $\sqrt{1{,}8}$, the 0,2 not undone).

**Proved at the end** as a brevet copy: $0{,}2x^2 = 1{,}8$, so $x^2 = 9$, so $x = 3$ or $x = -3$: 3 m from the centre,
on each side. The end card puts his first answer beside this one.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue; the formula
  line at the top, centred, in KaTeX.
- **The world judges.** What he sets is RUN: Inès rolls to his plot, the deck is laid with his pieces, the floor is
  shared into his modules. What he set stays on screen.
- A number is TYPED (« ⌨ tape le nombre »); a decimal is typed with a comma. The longest answer is « −0,8 » or « 2,45 »:
  four keys, no press-by-press control anywhere (the laser and the plots snap, and their field takes a typed value).
- A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A prediction
  is run, then a new case is dealt. Choices are shuffled at display.
- A card's formula fits the card (one `$…$` per « = »); formulas are read through `kit2d/spokenMath.js` (« x au
  carré égale zéro virgule soixante-quatre »; « racine carrée de deux »; « moins racine de deux »).
- No line of a copy prints the answer of another hole; the same number asked twice is a hole twice.
- Every drag is magnetic (plots snap every 0,1 m, the laser every 0,01 m, a cut piece snaps within ±20° and 24 px), a
  click is an alternative, a hint after 6 s of stillness; a refused drop glides back. No fine motor skill is ever the
  obstacle.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** HOW MANY points of the wall stand at a height (place 1), the EXACT VALUE of a side, and its
  opposite (place 2), WHAT $x^2$ IS WORTH once the rest is taken away (place 3).

| Place | Unknown | Gesture (library name) | Object |
| ----- | ------- | ---------------------- | ------ |
| 1 Le petit bowl | the number of solutions | drag a level along a vertical ruler; drop markers on a graduated axis | the laser level, the plots on the floor |
| 2 L’atelier des modules | √a and −√a | saw along a line; rotate and assemble pieces into an outline; pull a tape measure; swing a length about a point | the plates, the deck's outline, the tape, the stick on the plan |
| 3 La zone street | the value of x² | take a piece out of a whole; deal a pile into k equal lots; arrange a lot into a square | the strip, the pile of 1 m² tiles, the module frames |

The other lessons of the chapter are being redesigned at the same time: the build compares this table with theirs; no
two rows of the chapter may share (unknown, gesture).

## Place 1 — « Le petit bowl » (`bowl`, key `K.combien`)

**How Zéro arrives:** the ride ends at the park's gate; he walks down the steps to the edge of the small bowl.

**The unknown:** how many points of the wall stand at a given height.

**The scene:** the small bowl seen from the side, cut in half, FILLING the scene: its wall is the curve $y = x^2$ for
$x$ from $-1{,}6$ to $1{,}6$ m (rim at 2,56 m). It is drawn on an orthonormal lattice of 3,2 m by 3,2 m ($x$ from
$-1{,}6$ to $1{,}6$, $y$ from $-0{,}4$ to $2{,}8$), 190 px per metre: 608 × 608 px. The floor's axis is graduated every
0,1 m (a longer mark every 0,5), signed, 0 at the centre; a post at the left carries the heights. Below the bottom, the
drain's grid, 0,3 m under the floor. **Positions (scene px):** $X(x) = 480 + 190x$, $Y(y) = 72 + 190(2{,}8 - y)$:
the lattice spans 176–784 × 72–680, the floor ($y = 0$) at 604, the drain's grid at 661; the formula line above it
(0–60); the post at $X = 130$, the laser a 40 × 24 handle on it, its beam from 176 to 784; plots 28 px cones on the
axis at 604; Inès a 56 px sprite on the curve. The laser lives on $[-0{,}4 ; 2{,}8]$ (the lattice), snaps every
0,01 m, its field takes a typed value in that range. Objects: the laser level (rides the post; its beam is horizontal across the whole
bowl), the orange plots (lie on the floor's axis), Inès on her board (rolls to a plot when he taps her), the grid.

**VIVRE, goal 1 — « Les repères ».** Mme Ferrand: « Inès veut des repères là où la paroi est à 1 m de haut. » He drags
the laser up the post to 1 m (it snaps, its height read big; typing works too). The beam crosses the bowl; the wall
glints where it touches. He drags a plot along the floor; under it the vertical guide rises to the wall, and the plot
reads its $x$ and its $x^2$. At $x = 1$: « $1^2 = 1$ », the plot locks, Inès rolls up to it. Hugo, on the other side:
« Et de mon côté ? » He places the second plot: at $x = -1$, « $(-1)^2 = 1$ ». Then a second height, 1,69 m: plots at
$1{,}3$ and $-1{,}3$.

- A plot where the wall is not at the height: Inès rolls there, her height is read: « À $0{,}9$ m du centre, la paroi
  est à $0{,}81$ m de haut, pas à 1 m. » The plot stays where he put it, grey.

**VIVRE, goal 2 — « Le fond ».** « Un repère au fond, à 0 m. » He sets the laser at 0: the beam touches the wall at one
point only. One plot, at $x = 0$: « $0^2 = 0$ ». A second plot is refused wherever he drops it: « Ici la paroi est à …
m : un seul point du bowl est à 0 m. »

**VIVRE, goal 3 — « La grille ».** Hugo: « Et à la grille, 30 cm sous le fond ? » He drags the laser below 0, to
$-0{,}3$: the beam passes under the whole bowl and touches nothing. Every plot he tries reads a height of the wall that is
0 or more: « La paroi ne descend jamais sous le fond : un carré n’est jamais négatif. »

**DIRE**

1. « Pour une hauteur positive, combien de points de la paroi ? » Right: « Deux, à la même distance du centre, de chaque
   côté. » Wrong: « Un seul, du côté droit. » (« Ton plot à $-1$ : $(-1)^2 = 1$, Inès s’y est arrêtée. »), « Autant
   que la hauteur l’indique. » (« À 1 m et à 1,69 m, tu as posé deux plots chaque fois. »).
2. « Et pour une hauteur négative ? » Right: « Aucun : un carré n’est jamais négatif. » Wrong: « Un seul, au fond. »
   (« Le fond est à 0 m, pas sous 0. »), « Deux, des nombres négatifs. » (« $(-0{,}5)^2 = 0{,}25$ : le carré d’un
   négatif est positif. »).

**PRÉVOIR.** « Le laser va à $0{,}81$ m. Combien de points de la paroi va-t-il toucher ? » Estimate by eye first (two
chips: « plusieurs », « aucun ou un »), then he types the number; the laser moves, the touching points flash and are
counted under HIS number. « Pourquoi ? » (three reasons dealt anew). Cases dealt after it: $-0{,}2$ → 0, $0$ → 1,
$2{,}56$ → 2 (the two rims).

**VARIER**

- **The reverse.** A plot is already at $x = -0{,}7$: « À quelle hauteur la paroi est-elle au-dessus ? » He types
  $0{,}49$; the laser rises to HIS height and touches, or not, above the plot.
- **The trap — the quarter-pipe.** At the edge of the park, a ramp with ONE wall only, the same curve for $x$ from 0 to
  1,6. « Inès s’arrête à 1,21 m. Combien d’endroits ? » Right: one, at 1,1 m. If he types 2: the laser crosses, the
  second point would be at $-1{,}1$, in the air beside the ramp: « Ton deuxième endroit, à $-1{,}1$ : il n’y a pas de
  paroi, Inès roulerait dans le vide. » (his count kept; the count is not given). After the right answer, the line:
  « $x^2 = 1{,}21$ a deux solutions ; la rampe n’en garde qu’une. » This is the beat « a situation may keep only one
  solution ». The quarter-pipe replaces the bowl on the same lattice (its wall only for $x \ge 0$; the left half is
  empty ground).
- **Malik's mistake** (family `carre-negatif`). Malik writes « $x^2 = -0{,}25$, donc $x = -0{,}5$. » « Qu’en dis-tu ? »
  Right: « $(-0{,}5)^2 = 0{,}25$, pas $-0{,}25$ : aucune solution. » Wrong: « Il fallait $x = 0{,}5$. » (« $0{,}5^2$ vaut
  aussi $0{,}25$. »), « C’est juste. » (« Pose le laser à $-0{,}25$ : il ne touche rien. »). Then he corrects: the
  number of solutions, typed: 0.

**ÉCRIRE — the copy.** « Sur le plan, la paroi du petit bowl a une hauteur de $x^2$ mètres à $x$ mètres du centre. Le
club fixe des réflecteurs sur la paroi à 0,64 m de haut, et voudrait un témoin à 0,1 m sous le fond. 1) Combien de
solutions a l’équation $x^2 = 0{,}64$ ? Justifier. 2) Résoudre. 3) Le témoin peut-il être sur la paroi ? »

- « $0{,}64$ est [[positif|négatif|nul]], donc $x^2 = 0{,}64$ a [[2]] solutions. »
- « $x = $ [[0,8]] ou $x = $ [[−0,8]] »
- « Les réflecteurs sont de chaque côté, à [[0,8]] m du centre. »
- « $x^2 = -0{,}1$ a [[0]] solution : le témoin [[ne peut pas|peut]] être sur la paroi. »

## Place 2 — « L’atelier des modules » (`atelier`, key `K.racines`)

**How Zéro arrives:** the ride stops at the club's workshop, a wooden hut by the park; he walks in.

**The unknown:** the exact side of a square of area $a$ — and that $x^2 = a$ has it AND its opposite.

**The scene:** the workshop's FLOOR seen from above (the panels are too big for a bench: they are laid on the floor),
filling the scene, drawn on an orthonormal lattice. On it: panels of plywood, a saw (a handle he drags along a drawn
line), the outline of the deck to fill (dashed), a tape measure fixed at a corner. On the wall, pinned: the plan of the
small bowl of place 1, with its centre O. **Scales and positions (scene px):**

- goal 1 and the PRÉVOIR / reverse cases: 100 px per metre, lattice 0,5 m. The panel 8 m × 2 m at x 80–880, y 100–300;
  the dashed 4 × 4 outline at x 80–480, y 100–500 (its top half is the panel's left half, so after the cut ONE piece is
  dragged, the right half, into the bottom half 80–480 × 300–500); the saw's line at x = 480 (snaps within 24 px of a
  whole metre, 1 to 7); the tape's case at (80, 100), its ribbon pulled along a side.
- goal 2: the view zooms ×2, 200 px per metre, lattice 0,25 m. Two panels 1 m × 1 m (200 × 200 px) at (100, 160) and
  (100, 400); the tilted dashed outline of side $\sqrt{2}$ (282,84 px, a diamond) centred at (620, 380), its diagonals
  vertical and horizontal, 400 px long. Each diagonal cut is a drag of the saw from corner to corner (snaps to the
  diagonal within ±20°); a triangle is dragged anywhere and rotated by a 90° click on it (or a twist snapped at ±20°);
  it locks only in one of the four true seats (right angle at the centre, hypotenuse on the outline).
- goal 3: the view turns to the wall: the plan fills the scene at the SAME 200 px per metre (the small bowl, 3,2 × 3,2 m
  = 640 × 640 px at x 60–700, y 60–700, O at (380, 620)), so the stick — the square's side, 282,84 px — swings to the
  floor axis exactly at $\pm\sqrt{2}$; the square of goal 2 is a 160 px card at the right (x 760–920).

**VIVRE, goal 1 — « Le plateau du départ ».** Mme Ferrand: « Le plateau du départ doit être CARRÉ, avec la plaque de 8 m
sur 2 m. » He drags the saw across the plate at its middle (it snaps at 4 m): two plates of 4 m by 2 m. He carries one
onto the other's side: a square, 4 m by 4 m. The tape runs along its side: 4 m. Line: « $x^2 = 16$, le côté mesure
$4$ m. »

- Cut elsewhere (3 m and 5 m): the two pieces cannot form a square; the outline shows « 5 m sur 2 m et 3 m sur 2 m :
  pas un carré ». Pieces laid end to end: « 8 m sur 2 m : tu as refait la plaque, pas un carré. » (wording to the shape
  he made)

**VIVRE, goal 2 — « Deux plaques, un carré ».** Hugo: « Avec ces deux plaques de 1 m sur 1 m, un carré de 2 m², sans
rien perdre. » Side by side they make 2 m by 1 m: « La bonne aire, mais pas un carré. » The saw now cuts along a
DIAGONAL: each plate gives two triangles. He rotates and assembles the four triangles in the dashed outline (right
angles at the centre, magnetic snap): a square of 2 m². Its side is a plate's diagonal. He pulls the tape along it:
under a loupe it stops between 1,41 and 1,42. Zéro: « $1{,}41^2 = 1{,}9881$, $1{,}42^2 = 2{,}0164$ : aucun des deux
ne fait 2. Ce côté a un nom : $\sqrt{2}$. »

**VIVRE, goal 3 — « Sur le plan du bowl ».** Inès, at the pinned plan: « Où la paroi du petit bowl est-elle à 2 m de
haut ? » He takes the side of the new square as a stick and plants one end at O; he swings it (rotate about a point,
snapped to the floor axis) to the right: $\sqrt{2}$; to the left: $-\sqrt{2}$. The verticals from both ends meet the wall
exactly at the 2 m line. Line: « $x^2 = 2$ : $x = \sqrt{2}$ ou $x = -\sqrt{2}$. »

**DIRE**

1. « $x^2 = 2$ : quelles sont les solutions ? » Right: « $\sqrt{2}$ et $-\sqrt{2}$. » Wrong: « $1$ et $-1$, car
   $2 \div 2 = 1$. » (`moitie`: « $1^2 = 1$ : le carré de 1 m² ne remplit pas le contour. »), « $\sqrt{2}$ seulement. »
   (`oubli-negatif`: « Ton bâton a aussi touché la paroi à gauche, en $-\sqrt{2}$. »), « $1{,}41$ et $-1{,}41$. »
   (`approche`: « $1{,}41^2 = 1{,}9881$ : ce n’est pas 2. C’est une valeur approchée. »).
2. « Pourquoi écrire $\sqrt{2}$ plutôt que 1,41 ? » Right: « $\sqrt{2}$ est la valeur exacte ; 1,41 n’en est qu’une
   valeur approchée. » Wrong: « C’est la même chose. » (« Le mètre s’est arrêté entre 1,41 et 1,42. »), « $\sqrt{2}$
   est plus court. » (« Les deux mesurent presque pareil : la question est d’être exact. »).

**PRÉVOIR.** « Un plateau carré de 7 m². Entre quels nombres entiers son côté tombe-t-il ? » Estimate by eye (the
outline grows on the lattice), then he types two integers; the deck is drawn with side $\sqrt{7}$ and the tape reads
2,65 between HIS two marks, or outside them: « Entre 3 et 4 : $3^2 = 9$, c’est déjà plus que 7. » Then the exact
solutions, chosen: « $\sqrt{7}$ et $-\sqrt{7}$ » among « $3{,}5$ et $-3{,}5$ », « $\sqrt{7}$ ». Cases dealt after it:
19 → 4 and 5 (tape 4,36), 30 → 5 and 6 (5,48), 0,5 → 0 and 1 (0,71) — at 100 px per metre the biggest deck is 548 px.
A wrong pair is judged on HIS marks: his lower mark squared already above $a$, or his upper mark squared below $a$.

**VARIER**

- **The reverse.** A square plate whose side the tape reads 2,5 m: « Quelle est son aire ? » He types 6,25; the
  lattice counts it (4 whole m², two strips of 2 m × 0,5 m = 1 m² each, the corner 0,25 m²).
- **The trap — doubling the side.** Hugo: « Pour doubler l’aire du plateau de 1 m², je double le côté : 2 m. » « Et
  toi ? » He lays plates of 1 m² inside Hugo's square: FOUR fill it. Right: « Côté doublé, aire multipliée par 4 : il
  fallait $\sqrt{2}$. » Wrong: « Hugo a raison. » (« Quatre plaques de 1 m² dans son carré : 4 m². »).
- **Malik's mistake** (family `moitie`). Malik, at the deck of goal 1, writes « $x^2 = 16$, donc $x = 8$. » Right: « Il a divisé
  par 2 au lieu de chercher un nombre dont le carré fait 16. » chosen among « Il a oublié $-8$. » (« $8^2 = 64$, pas
  16. »), « C’est juste. » (« $8 \times 8$ dépasse 16 : le carré de 8 m ne tient pas dans le contour. »). Then he types
  both solutions: 4 and −4.

**ÉCRIRE — the copy.** « Le club veut un plateau carré de 6 m². On appelle $x$ son côté, en mètres. 1) Écrire
l’équation. 2) Donner ses solutions exactes. 3) Donner le côté du plateau au centimètre près. »

- « $x^2 = $ [[6]] »
- « Les solutions sont [[√6 et −√6|3 et −3|√6 seulement]]. »
- « Une longueur est positive : le côté mesure environ [[2,45]] m. »

## Place 3 — « La zone street » (`street`, key `K.ramener`)

**How Zéro arrives:** the ride ends at the far end of the park; he walks onto the street zone, its concrete still
fresh.

**The unknown:** what $x^2$ is worth — the area of ONE module — once the rest is taken away.

**The scene:** the street zone from above, FILLING the scene. Its floor: $k$ square module frames of side $x$ (empty),
and a rectangular strip of smooth concrete (the « bande de roulage »). The floor is laid with prefabricated concrete
slabs of 1 m² (« carreaux de béton »): the pallet holds as many as the total area. The architect's sign on the fence
holds the equation, which rewrites itself as he acts. Beside the zone: a skip, and the pallet.
**Positions and scale (scene px):** the formula line 0–60; the floor zone x 40–640, y 90–690 (600 × 600); the skip
at x 700–900, y 110–250; the pallet at x 700–900, y 300–520, its count written big on it; the sign at x 700–900,
y 560–690. While $x^2$ is unknown the frames are drawn at a NEUTRAL size (k cards of 150 × 150, no lattice inside: the
drawing must not answer) with « $x$ ? » on them; the 1 m lattice and the true scale (60 px per metre for six modules
of 3 m: 3 × 2 frames = 540 × 360, the strip 5 m × 2 m = 300 × 120 below) appear only when his $x^2$ is typed, the frames
then resized to $\sqrt{\text{his } x^2}$ at the case's scale (each case picks the largest whole px per metre that fits
600 × 600; a typed value too big for it overflows the fence, drawn, never refused). Tiles are 1 m² squares at the same
scale; dealt into a neutral frame they stack as a counted pile.

**VIVRE, goal 1 — « Six modules ».** Mme Ferrand: « Six modules carrés et une bande de 10 m² couvrent 64 m². Quelle taille
pour les modules ? » The sign: $6x^2 + 10 = 64$. The pallet holds 64 tiles.

- He drags the strip off the floor into the skip: 10 tiles leave the pallet with it; the sign writes « $6x^2 = 54$ ».
- He drags the pallet over the six frames: the tiles are DEALT one by one into the six frames (he deals the first round
  himself, the rest deal on); 9 in each. The sign writes « $x^2 = 9$ ». He types $x^2 = 9$ on a frame; each frame's
  9 tiles slide into a 3 × 3 square: the module's side, 3 m. « $x = 3$ ou $x = -3$ : un côté est positif, 3 m. »
- Dealing before the strip is out: the strip is dealt too, and the frames hold pieces of smooth concrete: « Tu as partagé
  aussi la bande : chaque module recevrait $10 \div 6$ m² de bande. » The strip glides back onto the floor.
- A typed $x^2$ that does not fit (6): the floor is laid with HIS modules: « Avec $x^2 = 6$ : $6 \times 6 + 10 = 46$ m²,
  le sol fait 64 m². »

**VIVRE, goal 2 — « Quatre modules ».** $4x^2 + 7 = 23$: strip out ($4x^2 = 16$), dealt into four (4 each), $x^2 = 4$,
modules of 2 m.

**DIRE**

1. « Devant $6x^2 + 10 = 64$, que fait-on d’abord ? » Right: « On retire la bande : $6x^2 = 54$. » Wrong: « On divise
   par 6 : $x^2 + 10 = 64$. » (`coef`: « La bande n’est pas partagée entre les modules. »), « On retire 6 :
   $x^2 + 10 = 58$. » (`coef`: « Six modules ne font pas 6 m² : 6 multiplie $x^2$. »).
2. « Une fois $x^2$ seul, que regarde-t-on ? » Right: « Son signe : il dit combien de solutions. » Wrong: « Rien, on
   prend la racine. » (« Et si le nombre était négatif ? »), « Le coefficient. » (« Il n’y en a plus : il a été
   divisé. »).

**PRÉVOIR.** « Cinq modules et une bande de 6 m² couvrent 86 m². Que vaut $x^2$ ? » Estimate by eye (two chips: « moins
de 10 m² », « plus de 10 m² »), then he types $x^2$; the world RUNS his value: the floor is laid with modules of area
HIS number, and the pallet comes out exact (16) or short / over. « Pourquoi ? » Cases dealt after it: $7x^2 + 2 = 30$ →
4, $8x^2 + 4 = 76$ → 9, $3x^2 + 11 = 14$ → 1.

**VARIER**

- **The reverse.** « Sept modules de 3 m et une bande de 4 m² : combien de m² de béton ? » He types 67; the pallet fills.
- **The trap — the strip bigger than the floor.** The plan of a corner: « Quatre modules et une bande de 30 m² couvrent
  26 m². » He drags the strip out: the pallet goes BELOW zero, 4 tiles missing, drawn as dashed holes: $4x^2 = -4$,
  $x^2 = -1$. « Combien de solutions ? » Right: 0. If he types a number: « Aucun module ne peut avoir une aire de
  $-1$ m² : un carré n’est jamais négatif. » Mme Ferrand: « Le plan est à refaire. »
- **The shifted square** (bank level 5). On the park's plan the gate is at 0 and the small bowl's centre at 5 m: its
  wall is $y = (x - 5)^2$. « Où la paroi est-elle à 0,81 m de haut ? » He drags the laser of place 1 (drawn small on the
  plan: $x$ from 3 to 7 m, $y$ from $-0{,}4$ to $2{,}8$, 150 px per metre, 600 × 480 px, the gate's 0 marked off-plan
  by an arrow) and drops two plots: $x - 5 = 0{,}9$ or $x - 5 = -0{,}9$, so $x = 5{,}9$ or $x = 4{,}1$. A plot at 0,9 or
  $-0{,}9$: « Tu as compté depuis le centre du bowl ; le plan compte depuis l’entrée. »
- **Malik's mistake** (family `coef`). « $3x^2 = 27$, donc $x^2 = 24$. » Right: « Il a retiré 3 au lieu de diviser
  par 3. » Wrong: « Il fallait diviser 27 par 9. » (« Trois modules, pas neuf. »), « C’est juste. » (« Trois modules
  de 24 m² font 72 m², pas 27. »). Then he types $x^2$ (9), then $x = 3$ or $x = -3$.

**ÉCRIRE — the copy.** « Dans le coin des débutants, deux modules carrés identiques et une bande de 3 m² couvrent
15,5 m². On appelle $x$ le côté d’un module, en mètres. 1) Montrer que $2x^2 + 3 = 15{,}5$ se ramène à $x^2 = a$, avec
$a$ à préciser. 2) Résoudre l’équation. 3) Quelle est la longueur du côté d’un module ? »

- « On retire la bande : $2x^2 = $ [[12,5]] »
- « On divise par [[2|3|12,5]] : $x^2 = $ [[6,25]] »
- « [[6,25]] est positif : $x = $ [[2,5]] ou $x = $ [[−2,5]] »
- « Une longueur est positive : un module mesure [[2,5]] m de côté. »

## The windows — the three keys

Each window opens after its place (« J’ai compris ▶ »), the idea, the formula, the method, the trap, « Au brevet »; its
right half (~770 × 620 px) is a BENCH, the place's own object moved by hand, the formula following live.

| Key | Formula | Trap | Bench (the rule's own unknown) |
| --- | ------- | ---- | ------------------------------ |
| `K.combien` | $x^2 = a$ : $a > 0$ deux solutions ; $a = 0$ une ; $a < 0$ aucune | « $x^2 = -0{,}25$ : $x = -0{,}5$ » | the small bowl $y = x^2$ (same lattice, 3,2 × 3,2 m) and the laser he drags from $-0{,}4$ to $2{,}8$ (the lattice): the touching points lit, « $x^2 = a$ : 2 solutions » written live. Ready cases: 1, 0, $-0{,}3$ (trap), $2{,}56$. Challenges: « une hauteur avec une seule solution » (0); « deux points à 1,4 m l’un de l’autre » (0,49). |
| `K.racines` | $a > 0$ : $x = \sqrt{a}$ ou $x = -\sqrt{a}$ | « $\sqrt{2} = 1{,}41$ » (an approached value) | a square he resizes by its corner on the lattice (or types its area): its side is swung about O to $\sqrt{a}$ and $-\sqrt{a}$ on the axis, a loupe shows the decimals. Ready cases: 16, 2, 6,25, the trap 1,41 (its square 1,9881 shown). Challenges: « un côté entre 3 et 4 » (any area from 9 to 16); « un côté de 2,5 exactement » (6,25). |
| `K.ramener` | $kx^2 + b = c$ : on retire $b$, on divise par $k$, puis on regarde le signe | « on divise d’abord » ; « on retire $k$ » | the street floor: $k$ frames, a strip $b$, a pallet $c$; he drags the strip out and deals the pallet, the lines rewrite. Ready cases: $6x^2 + 10 = 64$, $2x^2 + 3 = 15{,}5$, the trap $4x^2 + 30 = 26$, the shift $(x - 5)^2 = 0{,}81$. Challenge: « écris un sol dont les modules mesurent 3 m » (any $c = 9k + b$, e.g. $5x^2 + 2 = 47$). |

Wording: take today's key rules (`world/yard.js`) and `world/knowledge.js`, shortened to a card. A window never uses a
word of a later place: « module » and « bande » not before window 3, « $\sqrt{a}$ » not before window 2.

**Mistake families** (one repair sentence each, the repair gesture on HIS numbers): `oubli-negatif` (forgets
$-\sqrt{a}$; repair: the plot on the other side), `carre-negatif` (gives a solution to $x^2 = $ a negative; repair: the
laser under the floor), `moitie` (takes $a \div 2$ for the root; repair: the square of his number laid on the lattice),
`approche` (writes 1,41 as the exact value; repair: the square of his decimal), `coef` (removes $k$ or divides first;
repair: deal the pallet with the strip in), `racine-oubliee` (stops at $x^2$; repair: the module's tiles arranged into a
square), `situation` (keeps a negative length or a point off the ramp), `double-cote` (doubles the side to double the
area).

## The check-up — knowledge only, easy first, no clock, never evidence

« $5^2$ vaut… » (25 ; wrong 10, 7) · « $(-3)^2$ vaut… » (9 ; wrong $-9$, $-6$) · « $0{,}7^2$ vaut… » (0,49 ; wrong 1,4,
4,9) · « $\sqrt{64}$ vaut… » (8 ; wrong 32, $-8$) · « $3x + 4 = 19$ donne $x = $ » (5 ; wrong 15, 7,67) · « Les solutions
de $(x - 2)(x + 5) = 0$ » (2 et $-5$ ; wrong $-2$ et 5, 2 et 5). Topics: « La racine carrée d’un nombre » (a name: the
4e lesson is not built), « Mettre un problème en équation » and « Résoudre une équation produit nul » (links).

## The last round

1. **The parcel run — five questions:** solutions of $x^2 = -12$ (aucune ; wrong « deux », « une ») · of $x^2 = 0{,}09$
   (0,3 et $-0{,}3$ ; wrong 0,045 ; 0,03 et $-0{,}03$) · of $x^2 = 13$ ($\sqrt{13}$ et $-\sqrt{13}$ ; wrong
   « $\sqrt{13}$ », 6,5 et $-6{,}5$) · $2x^2 - 7 = 43$ donne $x^2 = $ (25 ; wrong 18, 48) · solutions of
   $(x - 1)^2 = 9$ (4 et $-2$ ; wrong 4 et 2, 3 et $-3$).
2. **The sort — four notebooks**, three trays (« deux solutions », « une seule », « aucune »): $x^2 = 0{,}25$ (deux) ·
   $x^2 + 5 = 5$ (une) · $3x^2 = -12$ (aucune) · $10 - x^2 = 1$ (deux).
3. **The opening problem as a brevet copy:** « La paroi du grand bowl a une hauteur de $0{,}2x^2$ mètres à $x$ mètres
   du centre. Inès veut s’arrêter à 1,8 m de haut. 1) Montrer que $x$ vérifie $x^2 = a$, avec $a$ à préciser.
   2) Résoudre. 3) Où Inès peut-elle s’arrêter ? »

   - « $0{,}2x^2 = 1{,}8$, donc $x^2 = $ [[9]] »
   - « [[9]] est positif : $x = $ [[3]] ou $x = $ [[−3]] »
   - « Inès peut s’arrêter à [[3]] m du centre, [[de chaque côté|d’un seul côté|au fond]]. »

**End card:** his opening answer beside the proved one, « À 3 m du centre, de chaque côté ».

## The numbers — all recomputed

Small bowl $y = x^2$: rim $1{,}6^2 = 2{,}56$; lattice 3,2 × 3,2 m at 190 px/m = 608 px · $x^2 = 1$ → ±1 · 1,69 → ±1,3 ·
0 → 0 · $-0{,}3$ → none · plot at 0,9 → 0,81 · counts: 0,81 → 2 (±0,9), $-0{,}2$ → 0, 0 → 1, 2,56 → 2 (±1,6); every laser height inside $[-0{,}4 ; 2{,}8]$ · positions $X(x) = 480 + 190x$, $Y(y) = 72 + 190(2{,}8 - y)$: lattice 176–784 × 72–680, floor at 604 · reverse
$(-0{,}7)^2 = 0{,}49$ · quarter-pipe 1,21 → 1,1 only · $(-0{,}5)^2 = 0{,}25$ · copy 0,64 → ±0,8 ; $-0{,}1$ → none.

Workshop: $8 \times 2 = 16 = 4 \times 4$ · two plates of 1 m² → four half-squares → 2 m², side = diagonal $= \sqrt{2}$ ;
$1{,}41^2 = 1{,}9881$, $1{,}42^2 = 2{,}0164$ · $\sqrt{2} < 1{,}6$ (inside the small bowl), its height 2; at 200 px/m the side is 282,84 px, the plan 640 × 640 with O at (380, 620) · $\sqrt{7}$:
2 and 3, 2,65 · $\sqrt{19}$: 4 and 5, 4,36 · $\sqrt{30}$: 5 and 6, 5,48 · $\sqrt{0{,}5}$: 0 and 1, 0,71 · $2{,}5^2 = 6{,}25 = 4 + 2 \times 1 + 0{,}25$
· side doubled: 4 m² · $x^2 = 16$ → ±4 (Malik's 8, $8^2 = 64$) · panel 8 × 2 at 100 px/m = 800 × 200, the 4 × 4 outline 400 × 400 · copy $\sqrt{6} \approx 2{,}45$ ($2{,}45^2 = 6{,}0025$).

Street: $6x^2 + 10 = 64$ → 54 → 9 each → 3 m ; wrong $x^2 = 6$ gives 46 · $4x^2 + 7 = 23$ → 4 → 2 m · $5x^2 + 6 = 86$ →
16 · $7x^2 + 2 = 30$ → 4 · $8x^2 + 4 = 76$ → 9 · $3x^2 + 11 = 14$ → 1 · $7 \times 9 + 4 = 67$ · $4x^2 + 30 = 26$ →
$-4$ → $-1$ · $(x - 5)^2 = 0{,}81$ → 5,9 and 4,1 · $3x^2 = 27$ → 9 → ±3 (Malik's 24, $3 \times 24 = 72$) · copy $2x^2 + 3 = 15{,}5$ → 12,5 →
6,25 → ±2,5 · bench $5x^2 + 2 = 47$ → 9 · six frames of 3 m at 60 px/m: 540 × 360 · shifted plan 4 × 3,2 m at 150 px/m: 600 × 480.

Opening and end: $0{,}2 \times 3{,}5^2 = 2{,}45$ (the big bowl's rim) · $1{,}8 \div 0{,}2 = 9$ → ±3 · $\sqrt{1{,}8} \approx
1{,}34$. Check-up and last round: as listed, each recomputed.

**Collisions (D12).** The script compared every line holding two numbers ≥ 10 with the lesson's bank pools
(`bank.blueprint.mjs`: squares of 9, 12, 7, 15, 11, 8, 13, 6, 20, 14; the square terrains of side 16, 25, 30, 22, 9; the reductions
$x^2 - r^2 = 0$ for 7, 10, 12, 5, 9; the sign lists 36, −4, 0, −25, 49, 64, −1, −9, 81, −16, 100, 1; non-squares 20, 75, 90, 12, 150; the walls
$kx^2 + b$; the rectangles 12 × 3 and 32 × 2; the shifted squares) and its class board (324, 1,44, 2,25, 7 × 16 = 112, 49,
11, 0,36, $3x^2 - 5 = 70$, the brevet's 121 and $3x^2 = 147$): none is taken (the check of 2026-12-11 found and replaced three: Malik's $x^2 = 256$ — the bank's garden of 256 m² —,
Malik's $2x^2 = 98$, $x^2 = 49$ — the bank's square of 7 — (now $3x^2 = 27$), and the copy's $2x^2 = 50$ — a lock of the island
`riddle-isle`, the board's own avoid-list). Most of this lesson's numbers are
decimals under 3, outside the rule. The other stories of the chapter are being redesigned now: `world/story.test.js`
must read them (`storiesOf({ unitOf })`) at the build; a pair that collides is replaced, and the replacement written
here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« x au carré », « racine carrée de deux », « moins zéro
virgule huit », « six x au carré plus dix égale soixante-quatre »); never a question's options; every sentence on screen
spoken; `--count` first, later passes with `--missing`. Real CC0 recordings: a skateboard's wheels on concrete, a saw
through plywood, a tape measure's click, concrete tiles laid; one `SOURCES.md`.

## The walk — `apps/web/e2e/skate-park.mjs`, 1366×768

On the model of the chapter's kit2d walks, with `SP_FROM=<place>` (start at a place) and `SP_NOVOICE=1`: real mouse
gestures (the laser, the plots, the saw, the triangles rotated into the outline, the tape, the stick swung, the strip to
the skip, the pallet dealt); a wrong try first in each place (a plot off the height, a cut off the middle, dealing with
the strip in), asserting HIS value stays and the right one is absent; the prediction run then a new case dealt; each
copy with one wrong hole, then right; no formula wider than its card; the three benches moved by the pointer; the map as
a teacher and as a student; `E2E_RESUME=1` once; the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/skatePark/` (`SkatePark.jsx`, `engine.js`, `art.js`, `field.js` — the
  bowl's curve and its lattice, the plots, the plates and their cuts, the floor's dealing and their arithmetic —,
  `skatePark.css`, `skatePark.test.js`, `places/common.js`, `places/bowl.js`, `places/atelier.js`, `places/street.js`),
  prefix `sp` (not `sk`: `.sk-box`, `.sk-card` (the hub skin, `studentSkin.css`) already use `sk-`), world id `skate-park`, on `kit2d/place.js › placeKit` and the gesture library once it exists.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `world/labs.js` (the three benches), `deck.js`,
  `deck.test.js`, `world/story.test.js`, the pack on `skate-park`. `board/`, `practice.js`, `evidence.js`,
  `knowledge.js` stay, their texts corrected where they name the photo evening. Today's road (`world/places.js`,
  `yard.js` on `tunable-world`) stays at `?monde=reglable` as the chapter's other lessons did; its tests stay while it
  is read.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`. The lab atelier owed
  by this lesson (LESSON_LAB.md §0) is not part of this design.

## The risks

1. **The orthonormal bowl must be exact**: the plot's guide meets the curve at the laser's height to the pixel; a test
   compares `field.js`'s $y(x)$ with the drawing's coordinate function.
2. **The four triangles** must snap only into the true square (right angles at the centre, hypotenuses outside); a
   wrong assembly (a parallelogram, two triangles swapped) is shown as what it is, never corrected by the world.
3. **A height in metres equal to $x^2$ with $x$ in metres**: the plan's convention (« hauteur $= x^2$ mètres ») is said
   once on arrival and never discussed; the units never mix with the workshop's m².
4. **The big bowl of the opening is 7 m by 2,45 m**: if drawn with axes it must stay orthonormal (A19) and not too flat
   — drawn as a profile, not a graph, in the opening card and the last copy.
5. **The bowl beside the chapter's zero-product half-pipe** (`zeroProductAtelier.js › skate`): another lab of the same
   chapter; the numbers differ, the gesture differs (there a product read, here a level and plots). If the founder sees
   them as the same picture, the bowl becomes a different hollow object and only the art changes.
6. **Dealing 64 tiles** must stay short: he deals one round, the rest deal in under 2 s; typing $x^2$ is always open.
