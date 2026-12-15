# 2D design — `triangles-semblables` on its own world « Le jeu géant » (`giant-game`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`/tmp/claude-1000/s/455746684049/scratchpad/design-ts/numbers.mjs`, a scratch file: it ends on « every line ok », and
it also reads the bank, the class tests, the papillon's world and this lesson's class board for collisions);
`world/story.test.js` must recompute them again with its own oracle. Checked adversarially the same day by a second,
independent script (`check.mjs`, same folder; « every line ok »), against the founder's rules and for buildability; its
corrections are in the page (k's direction in every question, the keyring copy, sizes and bases, the slot and « aucun »
rules, cards ≤ 4 lines, no red for his answers). Left open: PRÉVOIR's smallest foam tile (place 1).

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the lessons
of the same 3D family already moved to kit2d — `decomposer-en-facteurs-premiers` (`gameworld/honeyHarvest/`) and
`trouver-le-pgcd` (`gameworld/nestBoxes/`, its `labs.js › benchOf` for the benches). The world it leaves,
`nile-pyramids`, stays: `thales-configuration-papillon` still opens it.

**Where it comes from.** Three drafts were written and judged on 2026-12-11; this page takes the one with the best total
(« the pieces first »: the tiling, the hot-wire table, the corners torn onto a rail, the string compass, the mirror tile)
and corrects every defect the judges named, then grafts what fitted from the two others (listed at the end).

## The brief — each skill and where it is taught

| Learning point                                                | Key (id kept)                         | Place                                  |
| ------------------------------------------------------------- | ------------------------------------- | -------------------------------------- |
| P1 — similar by the proportional sides (three quotients)      | `K.cotes` `cotes-proportionnels`      | 1. La table de jeu (module 1)          |
| P3 — homologous SIDES, by rank; the coefficient $k$           | `K.cotes` (its window)                | 1. La table de jeu                     |
| P2 — similar by two equal angles; the third from $180^\circ$  | `K.angles` `angles-egaux`             | 2. La découpe (module 2)               |
| P3 — homologous VERTICES, by equal angles                     | `K.angles` (its window)               | 2. La découpe                          |
| P3 + P4 — find the vertices, then compute the unknown lengths | — (no key: the lesson's problem)      | 3. La tuile cassée (module 3, problem) |

The two keys, their ids and their order stay (`world/journey.js › KEYS = ['cotes-proportionnels', 'angles-egaux']`),
and so does `MODULE_KEYS = { 1: [K.cotes], 2: [K.cotes, K.angles], 3: [K.cotes, K.angles] }`. The modules of
`lesson.config.js` keep their ids, numbers, slugs, stages, colours and learning points; 3 stays « Problème de la leçon »
(track `problem`: it counts in completion, not in mastery). Three places, not four (A4bis): P3 is not a stage of its
own — it is lived in each place (sides by rank in place 1, vertices by angles in place 2, both in place 3); P4, the
bank's heaviest point (84 questions), is the whole of place 3.

**New texts of `lesson.config.js`:**

- description: « À la ludothèque, fabriquer le jeu géant des Trois Coins : reconnaître des triangles semblables par
  leurs côtés rangés, puis par deux angles ; associer leurs sommets et leurs côtés homologues ; retracer une tuile
  cassée en calculant ses côtés. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : les angles correspondants, la somme des angles d'un
  triangle, la quatrième proportionnelle, l'agrandissement d'une figure. »
- module 1 « La table de jeu » — « Des tuiles du jeu en remplissent une deux fois plus grande ; des tuiles de mousse
  ont-elles la forme du jeu ? Les quotients des côtés rangés le disent. » — action « Je pose les tuiles ».
- module 2 « La découpe » — « Au fil chaud, deux angles réglés : la base change la taille, jamais la forme ; le
  troisième angle se calcule. » — action « Je règle les guides ».
- module 3 « Problème de la leçon » — « La tuile du coin est cassée : retrouver ses sommets, puis tracer ses deux côtés
  avec des cordes. » — action « Je retrace la tuile ».
- the header comment names the new world; `teachingScope.exclude` keeps the butterfly, the converse, the areas.

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                              | Lived in                                                  | Stated in |
| -------------------------------------------------------- | --------------------------------------------------------- | --------- |
| « semblables » (the same shape)                          | place 1, goals 1–2 (tiles laid, foam tiles judged)        | window 1  |
| « proportionnelles », the three equal quotients          | place 1, goal 2 (the elastic bands and their gauges)      | window 1  |
| « côtés homologues » (by rank)                           | place 1, goal 2 (bands that work only rank with rank)     | window 1  |
| the coefficient $k$; a length $= k \times$ its homologue | place 1, goal 1 ($12 = 2 \times 6$) and every « Poser dessus » | window 1 |
| « agrandissement » ($k > 1$), « réduction » ($k < 1$)    | place 1, ×11 on the floor, then the travel tile (VARIER)  | window 1  |
| two equal angles suffice                                 | place 2, goal 1 (three cuts from two settings)            | window 2  |
| the third angle: $180^\circ$ minus the two others        | place 2, goal 2 (the corners torn onto the rail)          | window 2  |
| « sommets homologues » (by equal angles)                 | place 2, the stickers                                     | window 2  |

**Words.** Before window 1: « tuile », « contour », « coin », « côté », « élastique », « quotient » (a 6e word: he
computes them), « la même forme », « va avec ». Born in window 1: « semblables », « proportionnelles », « homologues »,
« coefficient $k$ », « agrandissement », « réduction ». Born in window 2: « deux angles égaux suffisent », « sommets
homologues ». Place 3 uses all of them and opens no window. The guard of `story.test.js` (« no rule before its key »)
keeps its lists with two changes it must write down: « quotient » leaves the `K.cotes` list (he computes quotients in
place 1 before the window), « 180 » leaves the `K.angles` list (the sum of the angles is a 5e fact, measured in the
check-up and rebuilt with pieces in place 2; the RULE « deux angles égaux » stays banned from spoken sentences before
window 2). A copy is written before its window: copy 1 says none of window 1's words.

**The no-copy table (A4):**

| Place             | Unknown                             | Gesture                                                          | Object                                  |
| ----------------- | ----------------------------------- | ---------------------------------------------------------------- | --------------------------------------- |
| 1. La table       | the COEFFICIENT (one number, three sides) | tiles laid into an outline; elastic bands from side to side; his $k$ laid on the tile | the game's tiles, the foam tiles |
| 2. La découpe     | the ANGLE (the third, never set)    | guide arms turned, base slid, corners snipped and laid on the rail | the hot-wire table, its guides and rail |
| 3. La tuile cassée | the LENGTH (two sides to trace)    | the game tile's corners laid into the broken corners; two strings typed and swung | the broken tile, the plate, two reels |

No two rows share an unknown or a gesture. The chapter's two other lessons (`thales-configuration-papillon`,
`reciproque-de-thales`) get their worlds later: neither may tile, cut with angle guides, swing strings or lay a corner
into a broken corner, and none of the numbers in « Reserved » below may reappear there.

## The story — its own, logical

Every Wednesday afternoon a group of collégiens plays at the neighbourhood **ludothèque** (the town's games library).
Their favourite game, « Les Trois Coins », is played with triangular cardboard tiles, all the same triangle of 6 cm,
8 cm and 9 cm, each corner painted: **jaune** ($J$), **rouge** ($R$), **bleu** ($B$). The game's one rule: **a side
is always laid against a side of the same length.** This summer the ludothécaire builds the GIANT version in foam, to be
played on the floor of the park's covered hall: a giant tile that does not have exactly the shape of the game will not
lie against the others.

- **Zéro** travels between the three places by the kit's ride (A20). He gets off at each door and walks in: the
  ludothèque's games room (place 1), the fablab two streets away with its hot-wire table (place 2), the park's covered
  hall where the giant game is laid (place 3). Indoors he is always on foot, at his standing size, on the floor at the
  near edge of what he works on — the table, the rail, the foam plate — drawn from the front; the work surface is seen
  from above and fills the rest of the screen (risk 5).
- **People:** Mme Aubry (the ludothécaire), M. Tessier (who runs the fablab's hot wire), Capucine and Ilyes (two pupils
  who play there), Gaspard (the one whose mistakes are discussed). None is used in the chapter or in the bank.
- **Words before the first window:** see « Words » above. The colours name the corners: the game's tile is the
  triangle $JRB$ ($RB = 6$ cm, $JB = 8$ cm, $JR = 9$ cm).
- No money, no brand, no score that is a bet. Things are laid, cut, measured; nothing is sold.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, school mural,
automata museum, pyramids and the Nile, treetop park, swimming pool, school fair, shared garden. **The bank** speaks of
a stick and a tree's shadow, a water tower, a pylon, kites, sails, pennants, an easel, a roof truss, a portique, a
stepladder, a flower bed, a site sign, a basket club's logo, a shade sail: none of these stories is used, and no pair of
the bank's numbers is (the script).

## The opening question

**Asked at the start, by instinct** (at the ludothèque's door, the poster « Le jeu géant, cet été au parc »): the game's
tile drawn small (20 px/cm, its ruler « 5 cm »), and beside it, in its own frame (2 px/cm, its ruler « 50 cm »), the
giant « tuile du centre », turned, its corners unpainted. Two of its corners carry the same arc marks as the game tile's
blue corner (one arc) and yellow corner (two arcs); the side between them is written « 104 cm ». The picture is the
hook card's svg with `hookBox` « 0 0 440 200 » (the game tile 120 px wide, 157 px high; the giant tile 208 px wide, 153 px
high; two frames, two rulers). « Ilyes a découpé la tuile du centre avec le coin bleu et le coin jaune de la tuile du
jeu, et 104 cm entre ces deux coins. Combien mesure son plus grand côté ? » Answers (shuffled): « 105 cm » (adds,
$9 + (104 - 8)$), « 117 cm », « 156 cm » (pairs the 104 cm side with the smallest, $104 \div 6 \times 9$). Nothing is
judged.

**Proved at the end** as a brevet copy (the last round, part 3): two equal angles, so the tiles are similar (P2); the
side between the copies of $B$ and $J$ is homologous to $[JB]$ (P3); $k = 104 \div 8 = 13$, the longest side
$13 \times 9 = 117$ cm (P4). $k = 13$ appears nowhere else in the lesson. `hook.proved`: « $104 = 13 \times 8$ et
$117 = 13 \times 9$ ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (cream floor, pale wood, pale
  foam), shapes and outlines in the brand blue; the corner colours are the only saturated colours, on small wedges.
- The formula line is at the top, centred, in KaTeX; it grows with what he does. A chain of equalities is cut into one
  `$…$` per « = » so it wraps in Zéro's card (≈ 218 px). A card is four lines at most.
- **Every figure is exact.** Tiles are drawn from computed coordinates ($R(0 ; 0)$, $B(6 ; 0)$,
  $J(4{,}4167 ; 7{,}8418)$, scaled), the angles are the real ones. **One plane, one scale, one ruler:** when a scene
  shows a small thing and a big thing (the game tile on the table, the foam tiles on the floor), each lies in its own
  framed plane with its own drawn ruler, lengths are written on the sides, and an overlay is always drawn in ONE plane,
  at that plane's scale. Nothing in the places is « sans respecter l'échelle »; only the brevet copies and one notebook
  of the last round's sort say it, as the brevet does.
- The game tile's angles are NOT whole numbers (40,8° ; 60,6° ; 78,6°): never written. Whole angles live only in place 2,
  on tiles defined by their angles.
- **The world judges by laying.** A tile he checks is covered by the game tile enlarged by HIS number, laid in the
  tile's own position (turned or flipped as it lies): its corner $B$ on the tile's corner shared by the sides banded to
  $[RB]$ and $[JB]$, its side $[RB]$ along the side banded to $[RB]$. What he set stays drawn, dashed, in the kit's
  colour for HIS answers (never red, yellow or blue: those are corners) until his next gesture (no timer clears a try).
  On a tile of the game's shape, a wrong number stops short of the tile's corners or overhangs them; on a tile of
  another shape, the far corner visibly misses. The line writes his three products beside the sides they were banded
  to, and the card names the first that differs (« $16{,}5 \times 8 = 132$ : aucun côté de A ne mesure 132 cm. »; a side
  that exists but is another, as on C: « $12 \times 9 = 108$ : le plus grand côté de C mesure 99 cm. »).
- A number is typed (a caret and « ⌨ tape le nombre »); a drag snaps (tiles to slots, arms to whole degrees, a corner
  into a corner, ±20° and a click as an alternative); every handle at least 44 px, a grip larger than a small piece and a
  loupe while it is carried. A wrong answer keeps his value, says what is wrong with HIS answer, never the right one,
  never « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole**; a test checks it for the four copies. A beat's final answer
  stays at least 2,5 s on screen when the voice is off.
- One unknown per place: the COEFFICIENT (place 1), the ANGLE (place 2), the LENGTH (place 3).

## Place 1 — « La table de jeu » (`table`, module 1, key `K.cotes`)

**The unknown:** the coefficient — the one number that turns each side of the game tile into the side that goes with it.

**Arrival:** the ride's arrival sign at the ludothèque; Zéro gets off and walks into the games room; he stands on the
floor at the table's near edge, bottom left.

**The scene and its budget.** The formula line, y 0–56. Goal 1: the table's top seen from above fills the scene (pale
wood), at 20 px/cm (ruler « 5 cm »): the game's box open, the stack of tiles (120 / 160 / 180 px), and on kraft paper
Mme Aubry's blue-pencil outline of a tile twice as big, 12 ; 16 ; 18 cm (240 / 320 / 360 px, its height on the 18 cm
side 209 px). Goal 2: the table's top takes the left 400 px (same scale; the game tile alone, and later Capucine's
cardboard tile); the right 540 px become the floor beside the table, a second framed plane at 3 px/cm (ruler « 50 cm »)
where ONE foam tile lies at a time (A: 198 / 264 / 297 px, height 173 px; C: 216 / 288 / 297 px); the others lean on the
wall at the top edge, seen edge-on. At the top of the floor plane, three gauges (the bands' quotients as bars, 120 px high
at most, one scale for the three: the largest quotient of the tile's bands is 120 px; each bar carries its division, e.g.
$\dfrac{99}{6}$, never a decimal; a level line is drawn across only when the three are equal). The overlay at 16,5 on A
rises 388 px above its base and reaches 219 px along it: A lies with its base at y ≈ 640 so the overhang stays inside the
floor plane.

**Objects and gestures (A6):** a game tile — dragged, turned by a half turn (its ⟳ chip, or a corner dragged round,
snapping at 180°); the outline's four slots — a tile dropped on the outline goes to the nearest free slot; if its
orientation does not fit that slot it glides back with the slot's sentence (below); a foam side — dragged to a side of the game tile, it draws an elastic band between them (a side takes one band;
a new band replaces the old one); a band — writes its division $\dfrac{99}{6}$ and raises its gauge; « Poser dessus » —
with the field « × ☐ » beside it, lays the game tile enlarged by HIS number on the foam tile (active once the three sides of the
game tile carry a band); « aucun » — a button by the field, for « no number works ».

**VIVRE, goal 1 — « Quatre tuiles » (the first mission: one clear gesture).** Played first: Mme Aubry draws the outline
and lays one tile beside it: « Il me faut une tuile deux fois plus grande. Est-ce que des tuiles du jeu la remplissent ? »
One handle on screen: the top tile of the stack (a dotted arrow shows the drag, once).

- Three corner slots take a tile as it is. The middle slot takes it only after a half turn: dropped as it is, it glides
  back — « Au milieu, la tuile est tête en bas : fais-lui faire un demi-tour. » (the chip ⟳ blinks once). A turned
  tile dropped on a corner slot glides back too — « Dans un coin, la tuile est posée comme celle du jeu. »
- Four tiles, no gap, no overlap; each side of the middle tile lies against a side of the same length, as the game's
  rule says. The line writes $12 = 2 \times 6$, $16 = 2 \times 8$, $18 = 2 \times 9$ — each big side lights as two
  small sides end to end; each big corner shows a small corner of its own colour.
- At the middle of each big side three corners (one yellow, one red, one blue) pulse on the straight edge. Nothing is
  said about it yet: place 2 comes back to it.
- 4 drags and 1 half turn.

**VIVRE, goal 2 — « Les tuiles de mousse ».** M. Tessier has sent foam tiles cut by eye, each side measured on a strip of
tape. Capucine: « Lesquelles ont la forme du jeu ? »

- **Tile A: 66 ; 88 ; 99 cm**, lying turned, its 99 cm side at the bottom. He draws three bands as he likes: the band
  writes its division and its gauge rises, nothing is refused. Then he types a number in « × ☐ » and presses « Poser
  dessus »: the game tile, enlarged by HIS number, is drawn on the floor at 3 px/cm, its side $[RB]$ laid on the foam
  side banded to $[RB]$, its corner $B$ on the foam corner shared by the sides banded to $[RB]$ and $[JB]$.
  - Bands by position (the bottom with the bottom: $\dfrac{99}{6}$, $\dfrac{66}{8}$, $\dfrac{88}{9}$) give three gauges
    at three heights. His $k = 16{,}5$ laid: one side coincides, the rest overhangs far — « $16{,}5 \times 8 = 132$ :
    aucun côté de A ne mesure 132 cm. » His outline stays, dashed in his colour, until he moves a band.
  - « aucun » on A: with bands that are not level, « Tes trois jauges ne sont pas au même niveau avec ces élastiques-là. »
    (the bands stay); with level bands, « Tes trois jauges sont au même niveau. » Nothing is laid.
  - Rank with rank (the shortest with the shortest…): the three gauges stand level. $k = 11$ laid: it covers A exactly;
    the line writes $11 \times 6 = 66$, $11 \times 8 = 88$, $11 \times 9 = 99$. Stamp « Même forme ».
- **Tile C: 72 ; 96 ; 99 cm.** Bands rank with rank: two gauges level at 12, the third lower. His $k = 12$ laid on the
  72 cm side: the 96 cm side starts at the right corner but leaves at another angle (70,6° on C against 78,6°), and the
  far corner misses C's by 13,4 cm (40 px) — « $12 \times 9 = 108$ : le plus grand côté de C mesure 99 cm. » His
  $k = 11$: « $11 \times 6 = 66$ : le plus petit côté de C mesure 72 cm. » « aucun »: the stamp « Pas la même forme ».
- Mme Aubry, after the two verdicts, in two cards (each ≤ 4 lines): « Les trois élastiques au même niveau : la même
  forme. » then « Le plus petit côté va avec le plus petit, le moyen avec le moyen, le grand avec le grand. » (no word of
  window 1).

**DIRE**

1. « Deux tuiles ont la même forme quand… » Right: « leurs côtés rangés donnent trois quotients égaux. » Wrong: « deux de
   leurs quotients sont égaux » (« La tuile C donne 12 deux fois, et la tuile du jeu agrandie ne la couvre pas. »),
   « chaque côté a grandi de la même longueur » (« La tuile A a grandi de 60 cm, 80 cm et 90 cm, et elle a la forme du
   jeu. »).
2. Tile B, 39 ; 52 ; 58,5 cm, lying with its 58,5 cm side at the bottom: « Quel côté de la tuile B va avec le côté de
   6 cm ? » Right: « son plus petit côté, 39 cm. » Wrong: « le côté du bas, 58,5 cm » (« Le côté du bas de B est son plus
   long : il va avec le plus long de la tuile du jeu. »), « le côté de 52 cm » (« 52 cm est son côté moyen : il va avec
   le côté moyen. »). Then the world lays the bands and writes $\dfrac{39}{6} = \dfrac{52}{8} = \dfrac{58{,}5}{9}$
   $= 6{,}5$.

**PRÉVOIR.** A foam tile is dealt, turned. First by eye: « Même forme que la tuile du jeu ? » (« oui » / « non », judged
later). Then: « Par quel nombre multiplier les côtés de la tuile du jeu ? » — typed, or « aucun ». The world draws the
bands rank with rank and lays the game tile enlarged by HIS number, from the corner $B$: exact; too small (its two
sides from $B$ stop short of the tile's corners, a strip stays uncovered along the third side); too big (it overhangs past
both corners); on the « aucun » tile, any number leaves its far corner off the tile's; for « aucun », the three gauges.
Every case lies on the floor plane at 3 px/cm: 40,5 cm is 122 px, 46,8 cm 140 px, 24 cm 72 px, but 19,8 cm only 59 px
(height 35 px) — too small to read an overlay: OPEN, for the main session (a bigger case, e.g. ×5,2 first and ×2,2 dropped,
or the kit's loupe on that case). Then « Pourquoi ? » (reasons dealt anew). Cases, one after the other:
27 ; 36 ; 40,5 (4,5) · 31,2 ; 41,6 ; 46,8 (5,2) · 15,6 ; 20,8 ; 24 (aucun: 2,6 ; 2,6 ; ≈ 2,67) · 13,2 ; 17,6 ; 19,8 (2,2).

**VARIER**

- **The reverse.** Ilyes makes the travel version of the game: « Ma tuile doit avoir la forme du jeu, et son plus grand
  côté mesure 4,5 cm. Règle ses deux autres côtés. » He types two lengths; the world draws HIS tile on the table (20 px/cm)
  and lays on it the game tile multiplied by $4{,}5 \div 9$. Right: 3 and 4 (the number is 0,5: the tile is smaller).
  Two lengths that do not close a triangle with 4,5 cm: nothing is drawn, « Ces trois côtés ne ferment pas un
  triangle. »
- **The trap — « + 1,5 cm partout ».** Capucine cut a cardboard tile of 7,5 ; 9,5 ; 10,5 cm: « J'ai ajouté 1,5 cm à
  chaque côté : même forme, non ? » It looks like the game's tile (angles 43,7° ; 61° ; 75,3° against 40,8° ; 60,6° ;
  78,6°). He answers « même forme » or « pas la même », then bands it on the table (same plane, 20 px/cm): gauges 1,25 ;
  ≈ 1,19 ; ≈ 1,17. Laid at ×1,25 on her 7,5 cm side, the far corner misses hers by 0,75 cm (15 px): « $1{,}25 \times 8 = 10$,
  pas 9,5 ; $1{,}25 \times 9 = 11{,}25$, pas 10,5. Ajouter, ce n'est pas multiplier. »
- **Gaspard's mistake — family `rang`.** « Tuile A : $99 \div 6 = 16{,}5$ ; $66 \div 8 = 8{,}25$ ;
  $88 \div 9 \approx 9{,}78$. Pas la même forme. » « Qu'a fait Gaspard ? » Right: « Il a relié les côtés par leur place
  sur le dessin, sans les ranger. » Wrong: « Il a mal divisé. » (« $99 \div 6 = 16{,}5$ : sa division est juste. »),
  « Rien : A n'a pas la forme du jeu. » (« Tu as posé la tuile du jeu sur A : elle la couvrait. »). He then drags
  Gaspard's three bands to their sides.

**ÉCRIRE — the copy.** « Pour un porte-clés du club, Capucine découpe une tuile de 5,6 cm, 6,3 cm et 4,2 cm. La tuile
du jeu mesure 6 cm, 8 cm et 9 cm. 1) Range les côtés de la tuile du porte-clés. 2) Calcule les quotients des côtés de
même rang. 3) Les deux tuiles ont-elles la même forme ? Justifie. » (Not « la version de voyage »: that one is Ilyes's
3 ; 4 ; 4,5 cm tile of VARIER, which window 1 cites.)

- « Le plus petit côté de la tuile du porte-clés mesure [[4,2]] cm, son plus grand [[6,3]] cm. »
- « Les quotients des côtés de même rang : [[0,7]] ; [[0,7]] ; [[0,7]]. »
- « Les trois quotients sont [[égaux|différents]] : les tuiles ont [[la même forme|des formes différentes]]. »

No line prints another's answer; no word of window 1 is used (the window opens right after).

## Place 2 — « La découpe » (`decoupe`, module 2, key `K.angles`)

**The unknown:** the angle — the third one, which he never sets, and the fact that two settings fix the shape.

**Arrival:** the ride's arrival sign at the fablab; on foot, Zéro stands at the rail's near end, bottom left.

**The scene and its budget.** The fablab's hot-wire table seen from above fills the screen: a large pale foam plate, a
straight steel rail along its bottom edge (y ≈ 650, graduated in cm, 4 px/cm: 100 cm is 400 px), two angle guides on the
rail — each a half-disc protractor with an arm he turns round its pivot; **the arc reads the interior angle, between the
rail and the arm** —, the left guide fixed at 0, the right one sliding. Top left, a shelf: the model tile of the game's
extension box (« Les Trois Coins — Vagues »), at 10 px/cm in its own framed plane, corners painted **vert**, **violet**,
**orange**: 46°, 76° and 58° (its base 12 cm; its two other sides 10,18 and 13,73 cm are never written). A cut tile is
lifted to the centre of the plate; the tiles cut before lean on the wall at the top edge, seen edge-on. M. Tessier holds
the wire's handle.

**Objects and gestures (A6):** the model — dragged onto a guide, its corner on the pivot; an arm — turned by its tip,
snapping to whole degrees (or its angle typed on the guide); the right guide — slid along the rail (or the base typed);
« Couper » — the wire runs along the two arms and the rail; a cut tile's corner — tapped, the wire snips it; a corner
piece — dragged onto the rail's half-disc mark; a colour sticker — dragged onto a corner.

**VIVRE, goal 1 — « Deux réglages ».** Mme Aubry: « Il me faut des tuiles géantes de la forme de l'extension. Ici, on ne
mesure pas : on règle des angles. »

- He lays the model's green corner on the left pivot (its base along the rail) and turns the left arm until it lies on
  the model's side: it clicks, « 46° ». The violet corner on the right guide: « 76° ».
- « Une base de 60 cm. » He slides the right guide to 60 (or types it); the two arms' dashed lines meet. « Couper »: the
  tile is cut and lifted (240 × 198 px). The world lays the model enlarged ×5 on it: it covers. A protractor at the
  third corner reads 58°.
- Ilyes: « Et une plus grande ? » 84 cm: cut, the model ×7 covers it (336 × 277 px), the third corner reads 58° again.
  Then a base of HIS choice (20 to 100, typed; 100 is 400 × 329 px): covered again. The line: « $46^\circ$ et $76^\circ$ :
  la forme est fixée ; la base ne change que la taille. »
- **The stickers (P3, vertices).** The three cut tiles come back one after the other, each turned another way. He drags
  each colour sticker of the model onto a corner: it sticks where the model's corner of that colour fits (the model's
  corner is laid there, its arc on the arc); elsewhere the wedge shows its gap or its overlap and glides back: « Le coin
  vert du modèle ne remplit pas ce coin : il est plus fermé. » Mme Aubry: « Les coins qui ont le même angle vont
  ensemble. »

**VIVRE, goal 2 — « Le coin qu'on ne règle pas » (the proof with pieces).** M. Tessier: « Le troisième coin, tu ne l'as
jamais réglé. Pourquoi toujours 58° ? »

- He taps the three corners of the 84 cm tile (not the tile of his choice, which may be small); the wire snips each
  off at a third of its two sides, a small exact triangle (×⅓ of the tile: 112 px along the base at 4 px/cm, its grip
  ≥ 44 px). He drags them onto the rail's mark (a half-disc of radius 100 px on the rail, at x ≈ 700): each snaps with
  its vertex on the mark's centre, beside the one before, sharing a side (±20° snap, a tap on piece then mark as
  alternative). Together they fill the half-disc exactly:
  « $46^\circ + 76^\circ + 58^\circ$ $= 180^\circ$ ». A small picture comes back from place 1 — the middle of a big
  side with its three coloured corners: « Sur la table de jeu, ils étaient déjà en ligne droite. »
- **The chipped model.** Mme Aubry finds an older model with a corner chipped off; its two whole corners read 43° and 64°.
  « Combien mesurait le coin écorné ? » He types it. His angle is drawn as a wedge beside the two others on the rail's
  half-disc: too big, it passes the straight line (« $43 + 64 + 107$ dépasse le demi-tour. »); too small, a gap stays
  open. Right (73): the guides are set at 43° and 64° on a base of 60 cm (154 px high), the wire cuts, and the cut
  tile, reduced to the model's 10 px/cm (the chipped model's base is 12 cm), laid on the chipped model fits its two
  whole corners and completes the third.

**DIRE**

1. « Pour couper une tuile de la forme du modèle, il suffit de régler… » Right: « deux angles : le troisième suit. »
   Wrong: « les trois angles et la base » (« Tu as coupé trois tuiles avec deux réglages seulement. »), « deux angles et
   la même base que le modèle » (« La base de 60 cm et celle de 84 cm ont donné la même forme. »).
2. « Deux tuiles ont des angles de 46°, 76° et 58°. Quels coins vont ensemble ? » Right: « ceux qui ont le même angle. »
   Wrong: « ceux qui sont au même endroit sur le dessin » (« Les tuiles coupées étaient tournées : le coin vert était
   tantôt en haut, tantôt à droite. »), « ceux qui ont la même lettre » (« Les lettres sont des noms : seul l'angle dit
   quel coin va avec quel coin. »).

**PRÉVOIR.** Two tiles are dealt, each given by two angles, drawn turned and at different sizes. First by eye: « Même
forme ? » Then he types the third angle of each; the wire cuts both from their two angles; the smaller, enlarged, is laid
on the larger: it covers or not; then « Pourquoi ? ». Cases: 47° & 58° / 58° & 75° (75 ; 47 — même forme) · 36° & 81° /
63° & 36° (63 ; 81 — même forme) · 44° & 69° / 44° & 76° (67 ; 60 — pas la même) · 29° & 95° / 56° & 95° (56 ; 29 —
même forme, an obtuse one). Bases at 4 px/cm, so the two sizes differ and no apex rises above 280 px: 47 & 58 on 60 cm
(154 px high) / 58 & 75 on 40 cm (179 px) · 36 & 81 on 40 (104) / 63 & 36 on 60 (127) · 44 & 69 on 60 (169) / 44 & 76 on
40 (125) · 29 & 95 on 60 (140) / 56 & 95 on 40 (273).

**VARIER**

- **The reverse.** « Mme Aubry veut une tuile avec un angle droit en haut. Le guide de gauche est à 34°. Règle celui de
  droite. » He turns the arm (or types): 56. The wire cuts; a square mark shows the right angle at the apex. A wrong
  setting cuts HIS tile and the apex reads his angle: « Ton coin du haut mesure 61°, pas 90°. » (base 60 cm: 111 px
  high when right). From 146° on, the two arms never meet: nothing is cut, « Les deux découpes ne se rejoignent pas. »
- **The trap — « un angle droit chacune ».** Ilyes: « Ces deux tuiles ont chacune un angle droit : même forme ! »
  (90° & 34° on 60 cm, 162 px; 90° & 45° on 40 cm, 160 px). He answers, then the wire cuts both and lays one enlarged on the other: the right corners fit,
  the other corners do not. « Un seul angle égal ne suffit pas. »
- **Gaspard's mistake — family `troisieme`.** « Une tuile a 46° et 76°, l'autre 76° et 58° : 46° n'est pas dans la
  deuxième, pas la même forme. » « Qu'a fait Gaspard ? » Right: « Il n'a pas calculé le troisième angle de chaque tuile. »
  Wrong: « Il fallait additionner les angles. » (« $46 + 76 = 122$ et $76 + 58 = 134$ : ces sommes ne disent rien de la
  forme. »), « Rien : les angles sont différents. » (« Les angles écrits ne sont pas tous les angles : il en manque un à
  chaque tuile. »). He types the two third angles, 58 and 46.

**ÉCRIRE — the copy.** « Les triangles $ABC$ et $DEF$ sont dessinés sans respecter l'échelle. $\widehat{A} = 52^\circ$,
$\widehat{B} = 67^\circ$, $\widehat{D} = 61^\circ$, $\widehat{E} = 67^\circ$. 1) Calcule $\widehat{C}$. 2) Les
triangles sont-ils semblables ? Justifie. 3) Quel sommet de $DEF$ est homologue de $A$ ? »

- « $\widehat{C} = 180^\circ - 52^\circ - 67^\circ$ $=$ [[61]]° »
- « Deux angles de $ABC$ sont égaux à deux angles de $DEF$ : les triangles sont [[semblables|pas semblables]]. »
- « L'angle de $DEF$ égal à $\widehat{A}$ est en [[F|D|E]] : ce sommet est homologue de $A$. »

(The world: $\widehat{F} = 52^\circ$, so $A \leftrightarrow F$, $B \leftrightarrow E$, $C \leftrightarrow D$.) « Semblables »
was stated in window 1; « homologue » too (for sides); the vertex sense is what this place just lived.

## Place 3 — « La tuile cassée » (`cassee`, module 3, the lesson's problem)

**The unknown:** the length — the two sides to trace, from the one side left whole and its homologue.

**Arrival:** the ride's arrival sign at the park; Zéro walks into the covered hall, along the laid giant game, to its
outer corner; he stands on the hall's concrete floor at the plate's near edge, bottom left.

**The scene and its budget.** The hall's floor seen from above (pale concrete), the giant game laid around in pale foam,
its corner colours up. At its outer corner, a giant tile is BROKEN: its point crumbled; what is left is a foam piece
whose one side is whole, with its two end corners intact and the first centimetres of the two other sides (two stubs).
Mme Aubry has slid a fresh plate under it, the whole side along the plate's lower edge, and pushed a pin at each end of
that side; at each pin, a reel of string wearing its field. Top left, on a stool, the game tile $JRB$ in its own framed
plane (20 px/cm, ruler « 5 cm »). Goal 1 is drawn at 8 px/cm (base 259 px, the strings 389 / 346 px, the height 339 px;
ruler « 20 cm »), goal 2 at 5 px/cm (base 383 px, strings 255 / 340 px, height 222 px).

**Objects and gestures (A6):** the game tile — carried from the stool to a broken corner (while carried it is drawn at the
hall's scale, with a 64 px grip and a round loupe showing its corners); the corner of it nearest the drop is laid into
the broken corner (⟳ turns it, a tap on another of its corners tries that one; or tap a tile corner, then a broken
corner); the band from the whole side to the game tile's side — carries the field of $k$; each reel — carries the field
of its string; « Tendre les cordes » — the two strings swing as arcs and meet; « Découper » — Mme Aubry's foam cutter
follows the traced outline; the cut tile — laid by the world on the broken one.

**VIVRE, goal 1 — « La tuile du coin ».** Played first: a ladder slips, the corner tile cracks, its point crumbles. Mme
Aubry: « Un côté est resté entier : 32,4 cm. Il faut retracer la tuile sur cette plaque. »

- **Find the vertices first (P3).** He carries the game tile into a broken corner. The broken piece lies as the MIRROR of
  the tile on the stool (its copy of $B$ at the left pin, of $R$ at the right), so copying the position does not work. A
  corner with the same angle lies flush, and the broken corner and its pin take its colour; another one shows its gap or
  its overlap and glides back: « Ce coin de la tuile est plus ouvert que le coin cassé. » Both corners found, the line
  writes « $[RB] \leftrightarrow 32{,}4$ cm » and « $k = 32{,}4 \div 6$ ».
- **Then compute (P4).** He types $k$ on the band: 5,4. Then each string on its reel: the red one (from the red pin, it
  will be the side to the yellow corner) 48,6 ; the blue one (from the blue pin) 43,2.
- « Tendre les cordes »: the two strings swing; where they meet the yellow corner lands — exactly in line with the two
  stubs; the outline is drawn; Mme Aubry cuts; the new tile is laid on the broken one and covers it, stubs included. The
  line: $48{,}6 = 5{,}4 \times 9$ and $43{,}2 = 5{,}4 \times 8$.
- **His mistakes, played.** A wrong $k$ stays in its field, marked as his (not in red: red is a corner and a string): « $5 \times 6 = 30$,
  pas 32,4. » A wrong string stays on its reel and
  is swung: the strings meet elsewhere, off the stubs, and his tile is drawn on the plate in his colour: « $43{,}2 \div 9$
  $= 4{,}8$ : ta corde rouge n'est pas 5,4 fois son homologue. » Two strings too short to meet: « Tes cordes ne se
  rejoignent pas au-dessus de la base. » The swapped pair (43,2 red, 48,6 blue): the strings meet at the mirror point
  (8,55 cm along the whole side from the red pin, instead of 23,85), the tile comes out the mirror one and covers the broken piece only face
  down: « Ta tuile est retournée : son coin rouge a pris l'angle du coin bleu. »

**VIVRE, goal 2 — « La bordure ».** A bigger tile of the border, broken the same way: the whole side is 76,5 cm and the
piece lies turned, its whole side on top, its stubs going down. He lays the game tile's corners: the copies of $J$ and
$R$; $[JR] \leftrightarrow 76{,}5$, $k = 76{,}5 \div 9 = 8{,}5$; the string from the red pin (to the blue corner) 51,
from the yellow pin 68. Cut, it covers the broken piece.

**DIRE**

1. « Pour trouver $k$, on divise… » Right: « une longueur de la tuile géante par son homologue sur la tuile du jeu. »
   Wrong: « le côté entier par le plus grand côté de la tuile du jeu » (« Le côté entier va du coin rouge au coin bleu :
   son homologue est $[RB]$. »), « la tuile du jeu par la tuile géante » (« $6 \div 32{,}4 \approx 0{,}19$ : tes cordes
   mesureraient moins de 2 cm. »).
2. « Pourquoi ne pas échanger les deux cordes ? » Right: « Chaque corde est homologue du côté qui part du même coin. »
   Wrong: « On peut : ce sont les mêmes longueurs. » (« Échangées, la tuile sort retournée : son coin rouge prend l'angle
   du coin bleu. »), « La plus longue va toujours à gauche. » (« La longueur d'une corde dépend de son coin, pas de son
   côté sur le dessin. »).

**PRÉVOIR.** A broken piece is dealt, its two corners already coloured; one reel is asked. First by eye: « Plus longue ou
plus courte que le côté entier ? » Then he types the asked string; the world swings HIS string with the other one (its
own), cuts, and lays the tile on the broken piece: it covers or not; then its own string is written and a new piece is
dealt. Cases: whole side R–B 57 cm, the red string? (85,5 ; $k = 9{,}5$; at 4 px/cm: base 228 px, height 298 px) ·
whole side J–B 25,6 cm, the yellow string? (28,8 ; $k = 3{,}2$; at 10 px/cm: 256 px, 188 px) · whole side J–R 94,5 cm,
the red string? (63 ; $k = 10{,}5$; at 3,5 px/cm: 331 px, 192 px).

**VARIER**

- **The reverse — from the giant to the small one.** « Une tuile géante de l'an dernier : 28, 36 et 44 cm. Sa petite
  tuile, perdue, avait un plus grand côté de 11 cm. » (the giant tile lies in the hall at 8 px/cm, its sides labelled).
  He types the two other sides; the world draws HIS small tile on the stool (20 px/cm, 220 px for 11 cm) and lays on it
  the giant tile reduced by $11 \div 44$. Right: 7 and 9 ($k = 4$ from small to giant). Two lengths that do not close a
  triangle with 11 cm: « Ces trois côtés ne ferment pas un triangle. »
- **The trap — the mirror.** Ilyes swapped his two strings (43,2 from the red pin, 48,6 from the blue): « Ma tuile
  est-elle semblable à celle du jeu ? » Right: « Oui, mais retournée : ses coins ne sont plus à leur place. » Wrong:
  « Non, elle n'a pas la forme du jeu. » (« Ses côtés mesurent 32,4, 43,2 et 48,6 cm : rangés, ils donnent trois fois
  5,4. »), « Oui, et elle va dans le jeu telle quelle. » (« Face visible, ses coins ne tombent pas sur les coins restés
  entiers. »). Similar does not care about a flip; the homologous vertices do.
- **Gaspard's mistake — family `somme`.** « Le côté entier fait 32,4 cm, c'est 26,4 cm de plus que 6. J'ajoute 26,4 :
  35,4 cm et 34,4 cm. » His strings are swung: the tile comes out flat (its point at 30,9 cm from the base instead of
  42,35 cm; angles 55,3° ; 60,8° ; 63,9°), off the stubs. « Qu'a fait Gaspard ? » Right: « Il a ajouté au lieu de
  multiplier par $k$. » Wrong: « Il a pris le mauvais côté. » (« Le côté de 32,4 cm va bien avec $[RB]$. »), « Rien : ses
  cordes sont proches des bonnes. » (« Sa tuile ne couvre pas la tuile cassée. »). He types the two strings himself.

**ÉCRIRE — the copy.** « Les triangles $JRB$ et $DEF$ sont dessinés sans respecter l'échelle. $\widehat{E} = \widehat{J}$
et $\widehat{F} = \widehat{R}$. $RB = 6$ cm, $JB = 8$ cm, $JR = 9$ cm et $DF = 22{,}8$ cm. 1) Justifie que les triangles
sont semblables et donne l'homologue de $D$. 2) Quel côté de $JRB$ est homologue de $[DF]$ ? Calcule le coefficient
$k$ qui transforme $JRB$ en $DEF$. 3) Calcule $EF$ et $ED$. »

- « Deux angles égaux : les triangles sont [[semblables|pas semblables]] ; $D$ est homologue de [[B|J|R]]. »
- « $[DF]$ est homologue de [[[RB]|[JR]|[JB]]] et $k =$ [[3,8]]. »
- « $EF =$ [[34,2]] cm et $ED =$ [[30,4]] cm. »

Place 3 opens no window (risk 1); after its copy, the ride to the last round.

## The windows — the two keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »,
and on its larger right half the BENCH — a live manipulation of the rule's own unknown, about 770 × 620 px (founder,
2026-12-11: « the manipulation must have more space and be more powerful »), its formula line on top, centred. A bench
shows, it never marks him; it is never on the resume tape. Wording from today's `world/tablets.js` and
`world/knowledge.js`, shortened to a card.

| Key        | Formula                                                                       | Trap                                                   |
| ---------- | ----------------------------------------------------------------------------- | ------------------------------------------------------ |
| `K.cotes`  | $\dfrac{66}{6} = \dfrac{88}{8} = \dfrac{99}{9} = 11$ (one `$…$` per « = »)    | adding the same length to each side does not keep the shape; two equal quotients are not three |
| `K.angles` | $180^\circ - 46^\circ - 76^\circ = 58^\circ$ (cut at « = »)                   | one equal angle is not enough; the angles are not multiplied by $k$ |

**Window 1 — 📏 « Des triangles semblables : leurs côtés ».** Idea: « Deux triangles sont semblables quand les longueurs
de leurs côtés sont proportionnelles. Les côtés qui se correspondent sont homologues ; leur quotient est le coefficient
$k$. » Method: 1. Range les côtés de chaque triangle du plus petit au plus grand. 2. Calcule les trois quotients des
côtés de même rang. 3. Égaux : semblables, et chaque longueur vaut $k$ fois son homologue ($k > 1$ : agrandissement,
comme ×11 ; $k < 1$ : réduction, comme la tuile de voyage). Au brevet: the copy of place 1, now in its words.

**Bench 1 — « L'agrandisseur ».** Top, centred: $\dfrac{a}{6}$ ; $\dfrac{b}{8}$ ; $\dfrac{c}{9}$ joined by « = » or
« ≠ », live. ONE plane at 9 px/cm (ruler « 5 cm »): the game tile on the left (54 / 72 / 81 px); on the right HIS tile,
built exactly from its three sides $a \le b \le c$ (1 to 30 cm, one decimal; 30 cm is 270 px — not 40: « Poser dessus » at $a = 40$ would draw a 540 px wide, 471 px high
outline; at 30 it is at most 405 × 353 px), its corners coloured by
the rank of the side they face. His hand: **a corner handle** — dragged, the three sides × the same number (the shape is
kept, as a photo pulled by its corner); **three side handles** — a side's middle dragged out or in; **« 🔒 proportions »**
— ON, a side handle moves the three sides by the same factor; OFF, that side alone changes and the tile is rebuilt;
**⟳ and ⤒** — turn and flip his tile: the quotients do not move; three typed fields. Under it: three gauges with a level
line when they are equal, and « $k = …$ — agrandissement / réduction ». « Poser dessus »: the game tile × $(a \div 6)$
drawn as a dashed outline in the kit's colour for his answers (not red: red is a corner) in HIS tile's own pose, turned or flipped as it lies. Cases: « × 2 : quatre tuiles » (12 ; 16 ;
18, the four tiles drawn inside), « + 1 cm partout » (7 ; 9 ; 10: ≈ 1,17 ; 1,125 ; ≈ 1,11), « Deux quotients égaux »
(8,4 ; 11,2 ; 11,7: 1,4 ; 1,4 ; 1,3), « Une réduction » (3 ; 4 ; 4,5). Quests: « Fabrique une tuile semblable dont le
plus petit côté mesure 10,8 cm » (14,4 ; 16,2), « Fabrique une réduction » ($k < 1$, three equal quotients). Three sides
that do not close (3 ; 4 ; 9): « Ces trois côtés ne ferment pas un triangle. »

**Window 2 — 📐 « Des triangles semblables : leurs angles ».** Idea: « Si deux angles d'un triangle sont égaux à deux
angles d'un autre triangle, ces triangles sont semblables : le troisième angle est égal aussi, car la somme des angles
d'un triangle vaut $180^\circ$. Les sommets des angles égaux sont homologues ; les côtés en face d'eux aussi. » Method:
1. Calcule le troisième angle de chaque triangle. 2. Cherche deux angles égaux, un dans chaque triangle. 3. Associe les
sommets des angles égaux, puis les côtés en face. Trap: « Un agrandissement garde les angles : on ne les multiplie pas
par $k$. Un seul angle égal ne suffit pas. » Au brevet: the copy of place 2.

**Bench 2 — « La table de découpe ».** Top, centred: $180^\circ - \alpha - \beta$ $= \gamma$, live. ONE plane at 12 px/cm:
the rail, the two guides whose arms he turns by their tips (10° to 160°, the arc reads the interior angle, snapping to
whole degrees, or typed), the base slid along the rail (5 to 30 cm: 360 px; 46° & 76° on 30 cm stand 296 px high; the plane is 400 px high above
the rail and the apex never leaves it: the base slider stops at the largest base whose apex stays within 400 px — 5,8 cm
for 85° & 85° —, and if even 5 cm overflows, the arm being turned stops there and its tip blinks), the
tile cut live, a grey ghost of the size before when the base moves; on a tray the model (46°, 76°): when his two angles
equal two of the model's angles, in any order, the model enlarged is laid on his tile and covers it. « Détacher les
coins »: his three corners go to the rail's half-disc and fill it, whatever he set. Arms whose sum reaches 180°: « Les
deux découpes ne se rejoignent pas. » Cases: « Le modèle : 46° et 76° », « Un seul angle égal : 46° et 80° » (third 54°),
« Je double les angles » (92° and 152°: the arms never meet — family `angles-k`), « La copie retournée » (76° left, 46°
right: the mirror tile; the model laid face down covers it). Quests: « Règle les guides pour une tuile semblable au
modèle, posée sur son plus long côté » (46° and 58°: the longest side faces the 76° corner), « Une tuile semblable au
modèle avec une base de 24 cm » (46° and 76°, or any pair of its angles).

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens a
repair on HIS numbers, A8): `somme` (adds the same length to each side — repair: the game tile laid at his first quotient
on his tile, then ONE choice between two writings, « $6 \times 1{,}25$ » or « $6 + 1{,}5$ »), `rang` (pairs sides by
their place on the drawing — repair: he drags each tile's three sides into the slots « court · moyen · long »), `inverse`
(small ÷ big — repair: the band multiplies back, « $6 \times 0{,}19 \approx 1{,}1$ : pas 32,4 »), `troisieme` (forgets
the third angle — repair: the corners torn onto the rail), `un-angle` (one equal angle taken as enough), `angles-k`
(multiplies the angles by $k$), `sommet` (pairs vertices by position or by letter), `cordes` (swaps the two strings).
Repair gestures are designed for `somme`, `rang`, `inverse` and `troisieme`; the four others keep their reason only
(`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Deux parallèles coupées par une sécante : deux angles correspondants sont… » « égaux » ; wrong « supplémentaires »
   (« Deux angles qui font $180^\circ$ ensemble sont côte à côte sur une droite. »), « complémentaires » (« Ils feraient
   $90^\circ$ ensemble : rien ne le dit ici. »). Topic « Deux parallèles et une sécante » (5e).
2. « Un triangle a deux angles de $31^\circ$ et $72^\circ$. Son troisième angle ? » $77^\circ$ ; wrong $103^\circ$
   (« C'est la somme des deux autres. »), $149^\circ$ (« $180 - 31$ : il manque un angle. »). Topic « La somme des angles
   d'un triangle » (5e).
3. « Un segment de 5 cm, agrandi, mesure 23 cm. Le coefficient ? » 4,6 ; wrong 18 (« $23 - 5$ : on a soustrait. »), 115
   (« $23 \times 5$ : un coefficient se trouve par une division. »). Topic « Agrandir ou réduire une figure » (4e).
4. « Sur un plan à l'échelle $\dfrac{1}{100}$, une pièce mesure 3,7 cm. En vrai ? » 3,7 m ; wrong 37 cm (« $\times 10$
   seulement. »), 370 m (« $\times 10\,000$. »). Topic « Agrandir ou réduire une figure ».
5. « $\dfrac{x}{20} = \dfrac{5}{8}$ : $x =$ ? » 12,5 ; wrong 17 (« $20 - 8 = 12$ et $5 + 12 = 17$ : on a ajouté. »), 32
   (« $20 \times 8 \div 5$ : le quotient est retourné. »). Topic « Calculer une quatrième proportionnelle » (4e).

None of the four topics has a built lesson today: each is a plain name, never a link (the 5e topics' catalogue codes to
be looked up when their lessons exist).

## The last round

1. **The parcel run — five questions:** « Un triangle de côtés 5 ; 7 ; 8 est agrandi en 8 ; 11,2 ; 12,8 : le coefficient ? » (1,6 ;
   wrong 3, 0,625) · « Deux angles de $37^\circ$ et $88^\circ$ : le troisième ? » ($55^\circ$ ; wrong $125^\circ$, $51^\circ$) ·
   « $ABC$ et $KLM$ semblables, $\widehat{A} = \widehat{L}$, $\widehat{B} = \widehat{M}$ : l'homologue de $C$ ? » ($K$ ;
   wrong $L$, $M$) · « Un agrandissement de coefficient $k = 1{,}2$ : un côté de 30 cm devient ? » (36 ; wrong 31,2,
   25) · « Une réduction de coefficient 0,25 : un côté de 46 cm devient ? » (11,5 ; wrong 184, 45,75). (The direction is
   always said: without it, 0,625, 25 and 184 would be right too.)
2. **The sort — four notebooks**, two trays « semblables » / « pas semblables »: 3 ; 5 ; 6 and 10,5 ; 17,5 ; 21, drawn
   « sans respecter l'échelle » so that they LOOK different (semblables, 3,5) · 4 ; 5 ; 7 and 6 ; 7 ; 9 (pas: + 2 cm) ·
   54° & 71° and 55° & 71° (semblables: thirds 55° and 54°) · 90° & 33° and 90° & 47° (pas: 57° against 43°).
3. **The opening problem as a brevet copy:** « La tuile du jeu $JRB$ : $RB = 6$ cm, $JB = 8$ cm, $JR = 9$ cm. La tuile du
   centre $MNP$ (figure sans respecter l'échelle) : $\widehat{M} = \widehat{B}$, $\widehat{N} = \widehat{J}$ et
   $MN = 104$ cm. 1) Justifie que les deux tuiles sont semblables. 2) Quel côté de $JRB$ est homologue de $[MN]$ ?
   Calcule le coefficient $k$ qui transforme $JRB$ en $MNP$. 3) Calcule le plus grand côté de $MNP$. »

   - « Elles ont [[deux angles égaux|deux côtés égaux|la même aire]] : elles sont semblables. »
   - « $[MN]$ est homologue de [[[JB]|[RB]|[JR]]] et $k =$ [[13]]. »
   - « Le plus grand côté, homologue de $[JR]$, mesure [[117]] cm. »

**End card:** his opening answer beside the proved one, « 117 cm ».

## The numbers — all recomputed

The game tile $JRB$: $RB = 6$, $JB = 8$, $JR = 9$ cm; angles $\widehat{J} \approx 40{,}8^\circ$,
$\widehat{R} \approx 60{,}6^\circ$, $\widehat{B} \approx 78{,}6^\circ$ (never written); heights 7,842 (on $RB$), 5,881
(on $JB$), 5,228 (on $JR$); coordinates $R(0 ; 0)$, $B(6 ; 0)$, $J(4{,}4167 ; 7{,}8418)$.

Opening: $104 \div 8 = 13$; 78 ; 104 ; 117; wrong $9 + 96 = 105$, $104 \div 6 \times 9 = 156$; hook at 2 px/cm (base
208 px, height 153 px).

Place 1: tiling ×2 → 12 ; 16 ; 18, 4 tiles, areas 94,101 = 94,101 · A 66 ; 88 ; 99 → 11 (grew by 60, 80, 90); by position
16,5 ; 8,25 ; ≈ 9,78; his 16,5 → 132 and 148,5 · C 72 ; 96 ; 99 → 12 ; 12 ; 11, its corner 70,6° against 78,6°, the far
corner 13,42 cm off (40 px), $12 \times 9 = 108$, $11 \times 6 = 66$ · B 39 ; 52 ; 58,5 → 6,5 · predictions 27 ; 36 ;
40,5 → 4,5 · 31,2 ; 41,6 ; 46,8 → 5,2 · 15,6 ; 20,8 ; 24 → 2,6 ; 2,6 ; ≈ 2,667 · 13,2 ; 17,6 ; 19,8 → 2,2 · travel 3 ; 4 ;
4,5 → 0,5 · Capucine 7,5 ; 9,5 ; 10,5 → 1,25 ; 1,1875 ; ≈ 1,1667, her angles 43,7° ; 61° ; 75,3°, ×1,25 gives 10 and
11,25, her far corner 0,75 cm off (15 px) · copy 4,2 ; 5,6 ; 6,3 → 0,7.

Place 2: 46° & 76° → 58° · the model's base 12, other sides 10,179 and 13,73 (never written) · base 60 → ×5, height
49,4 cm · base 84 → ×7, height 69,1 cm · base 100 → 400 × 329 px · chipped 43° & 64° → 73° · predictions 47/58 → 75,
58/75 → 47 · 36/81 → 63, 63/36 → 81 · 44/69 → 67, 44/76 → 60 · 29/95 → 56, 56/95 → 29 · reverse 90 & 34 → 56 ·
90 & 45 → 45 · Gaspard 46 + 76 = 122, 76 + 58 = 134, thirds 58 and 46 · copy 52 & 67 → 61, 61 & 67 → 52 · apex heights
at 4 px/cm: 47/58 on 60 → 154 px, 58/75 on 40 → 179, 36/81 on 40 → 104, 63/36 on 60 → 127, 44/69 on 60 → 169, 44/76 on
40 → 125, 29/95 on 60 → 140, 56/95 on 40 → 273, 90/34 on 60 → 162, 90/45 on 40 → 160, 34/56 on 60 → 111, 43/64 on 60 →
154 · torn corners of the 84 cm tile at a third: 28 cm (112 px) along the base.

Place 3: whole side 32,4 ↔ $[RB]$ → $k = 5{,}4$, strings 48,6 and 43,2, point at 42,35 cm · swapped: the point 8,55 cm
along the side from the red pin instead of 23,85 · his $k = 5$: 30 · his red 43,2: $43{,}2 \div 9 = 4{,}8$ · Gaspard + 26,4 → 35,4 and
34,4, point at 30,9 cm, angles 55,3° ; 60,8° ; 63,9° · DIRE $6 \div 32{,}4 \approx 0{,}19$ · goal 2 76,5 ↔ $[JR]$ →
8,5, strings 51 and 68, height 44,44 cm · predictions 57 → 9,5 → 85,5 · 25,6 → 3,2 → 28,8 · 94,5 → 10,5 → 63 · reverse
28 ; 36 ; 44 with 11 → 4 → 7 ; 9 · copy 22,8 → 3,8 → 34,2 and 30,4.

Place 1's scene: the overlay at 16,5 on A is 388 px high and its apex 219 px along the base from $R$; C's overlay at 12 is
282 px high (C itself 272 px); A is 173 px high.

Benches: sides capped at 30 cm (overlay ≤ 405 × 353 px at 9 px/cm) · bench 2's apex ≤ 400 px (85° & 85°: base ≤ 5,8 cm) ·
7 ; 9 ; 10 → ≈ 1,167 ; 1,125 ; ≈ 1,111 · 8,4 ; 11,2 ; 11,7 → 1,4 ; 1,4 ; 1,3 · 10,8 → 1,8 → 14,4 ; 16,2 ·
3 ; 4 ; 9 do not close · 46 & 80 → 54 · 92 + 152 > 180 · longest on the rail: 46 & 58 · base 30: height 24,7 cm (296 px).

Check-up and last round: as written in their sections, every wrong answer recomputed (the sort's « + 2 cm » pair gives
the quotients 1,5 ; 1,4 ; ≈ 1,29 — never written, but 1,5 is a papillon ratio's inverse: the gauges are not shown in the
sort, keep it so). Second check, 2026-12-11: `/tmp/claude-1000/s/455746684049/scratchpad/design-ts/check.mjs`, written
without reading `numbers.mjs`, recomputes every number, angle, length and pixel size of this page and ends on « every
line ok ».

**No papillon ratio.** The papillon world's ratios (1/3, 1/8, 2/3, 2/5, 3/4, 3/5, 4/7, 7/4, 8/13, 16/23, 8/15, 13/40) and
their inverses are checked against every coefficient of this page (13, 11, 6,5, 4,5, 5,2, 2,2, 0,5, 0,7, 5, 7, 5,4,
8,5, 9,5, 3,2, 10,5, 4, 3,8, 1,8, 1,6, 1,2, 0,25, 3,5, 4,6): none. In particular no 0,6, 0,4, 1,5, 2,5 or 1,75.

**Collisions (D12).** The script compared every pair of numbers ≥ 10 that sit together on this page (45 groups) with the
lesson's bank and class test, the papillon's and the converse's banks and class tests, every line of the papillon's
world files (its TAKEN list included) and this lesson's class board, on 2026-12-11: none. It MOVED, before this page was
written: the opening 36 ; 48 ; 54 (papillon TAKEN 36;54), tile C 45 ; 60 ; 63 (TAKEN 45;60, 42;63), the extension model
50° / 70° (bank l1-004, class board), the broken tile on 33 cm (Gaspard's 36 ; 35, TAKEN), the bench's « + 2 cm »
8 ; 10 ; 11 (bank l2-002), the check-up's 35° & 80°, 5 → 21, $\frac{x}{16}$, and the run's 24 cm. `world/story.test.js`
must read the same sources again (`storiesOf({ unitOf: 'triangles-semblables' })`); a pair that collides at the build is
replaced, and the replacement written here.

**Reserved for this lesson** (the papillon and the converse must not use them): the triple 6 ; 8 ; 9 and its multiples by
2, 11, 6,5, 4,5, 5,2, 2,2, 0,5, 0,7, 5,4, 8,5, 9,5, 3,2, 10,5, 3,8, 13; 72 ; 96 ; 99; 15,6 ; 20,8 ; 24; 7,5 ; 9,5 ;
10,5; 28 ; 36 ; 44 and 7 ; 9 ; 11; 35,4 ; 34,4; the angles 46/76/58, 43/64/73, 47/58/75, 36/81/63, 44/69/67,
44/76/60, 29/95/56, 90/34/56, 90/45, 52/67/61, 92/152; the benches' 7 ; 9 ; 10 and 8,4 ; 11,2 ; 11,7; the last round's
5 ; 7 ; 8 → 8 ; 11,2 ; 12,8, 3 ; 5 ; 6 → 10,5 ; 17,5 ; 21, 4 ; 5 ; 7 → 6 ; 7 ; 9, 37/88, 54/71/55, 90/33/47, 30 → 36,
46 → 11,5.

## The voice

As in the chapter's lessons: Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a
question's options; every spoken sentence is on screen, at most 150 characters; a step waits for the sentence's end, only
his gesture cuts it. `spoken` on `kit2d/spokenMath.js`: « $\dfrac{66}{6}$ » is « 66 sur 6 », « $\widehat{C}$ » « l'angle
C », « $[RB]$ » « le segment R B », « $46^\circ$ » « 46 degrés », « $k$ » « k », « $JRB$ » « le triangle J R B », « ≈ »
« environ », « = » « est égal à », « ↔ » « va avec »; a corner is said by its colour first (« le coin rouge, R »).
Sentences built on HIS numbers (« $16{,}5 \times 8 = 132$… », « Ta corde rouge… ») stay text. Run
`generate-voice.mjs --count` first and report the characters; later passes take `--missing`. Sounds: real CC0 recordings
in `public/sounds/giant-game/SOURCES.md` — a cardboard tile laid on wood, an elastic band stretched, foam set down, a
hot-wire cut (a soft hiss), a ratchet click for the guides, a string pulled taut, foam cracking (the broken tile) —,
through `src/sound/service.js`; the music is « Quiet Study Groove ».

## The walk — `apps/web/e2e/giant-game.mjs`, 1366×768

On the model of `honey-harvest.mjs` and `nest-boxes.mjs`: every gesture with the real mouse (a tile into the outline, the
half turn, a band from side to side, « Poser dessus », an arm turned, the guide slid, a corner snipped and carried to the
rail, a sticker, the game tile carried into a broken corner, the strings); a wrong try first in each place (bands by
position then « Poser dessus », a third angle that overflows the rail, a broken corner with the wrong tile corner, a
swapped pair of strings), asserting the right value is NOT on screen and HIS is; the prediction run then a new case
dealt; each copy with one wrong hole, then right; no formula wider than its card; `noCover` on every place; the map as a
teacher and as a student; `E2E_RESUME=1` inside each place; the last round and the end card. Count the presses of the
longest answer (« 85,5 »: four keys; the tiling: four drags and one half turn; the broken tile: two corner drops and
three typed numbers).

## The files

- World: `apps/web/src/lessons/common/gameworld/giantGame/` (`GiantGame.jsx`, `engine.js`, `art.js`, `field.js` — pure
  geometry: a triangle from three sides, from a base and two angles, the ×2 tiling, the overlay at a given $k$ in a
  tile's own pose and where its far corner lands, a corner wedge laid into a corner, the string compass and its mirror —,
  `labs.js` (`benchOf`: « L'agrandisseur », « La table de découpe »), `giantGame.css`, `giantGame.test.js`,
  `places/common.js`, `places/table.js`, `places/decoupe.js`, `places/cassee.js`), prefix `jg`, on
  `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` becomes the kit2d STORY (the 3D story it replaces is deleted with its test, its word guard
  carried over with the two changes above), `world/voice.js` on `kit2d/spokenMath.js`, `deck.js` and `deck.test.js`, the
  pack on `giant-game`. `world/journey.js › KEYS` unchanged; the 3D family's files (`forges.js`, `inquiries.js`,
  `trainer.js`, `sitting.js`, `run.js`, `tablets.js`, `figures.js`) follow what `honey-harvest` and `nest-boxes` did;
  `board/`, `practice.js`, `sitting.js`, `evidence.js`, `knowledge.js` stay, their texts corrected where they name the
  pyramids or the palm; `lesson.config.js` gets the texts above.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- « Mon labo » keeps this lesson's atelier (`lessonlab/workbench/similarAtelier`); no new atelier is asked here.

## The risks

1. **Two keys, three places.** Place 3 (P3 + P4) has no key, so no window and no bars on the map; its first tries count
   as the old mission did (module 3 needs both keys). If the founder wants « Calculer une longueur avec $k$ » stated in a
   window of its own, a third key must be APPENDED to `KEYS` — his decision; the two ids stay.
2. **`nile-pyramids` stays:** `thales-configuration-papillon` still opens it. List what still reads it before deleting
   anything of this lesson's 3D files.
3. **The string compass is not the rejected sighting step:** the whole side, both pins, both reels with HIS numbers, both
   arcs and their meeting point are drawn in front of him; nothing is aligned by eye, no length is typed without its
   picture. The stubs could be extended by eye: the world never offers that gesture; that the point lands in line with
   them is only the verdict. Keep it so.
4. **The mirror is similar.** A swapped pair of strings gives a tile of the SAME shape, flipped: the world says
   « retournée », never « pas semblable »; only the vertices are wrong.
5. **A work surface seen from above, Zéro standing at its edge.** The table, the rail and the plate are plans; Zéro is
   drawn from the front on the floor at the bottom edge, at his standing size, never on the plan. Check each place's
   first screenshot by eye.
6. **Two planes in one scene** (place 1: table 20 px/cm, floor 3 px/cm; place 3: the stool 20 px/cm, the hall 8 or
   5 px/cm): each framed, with its ruler; lengths are never compared across planes by eye; an overlay is drawn in one
   plane only. While the game tile is carried into the hall it takes the hall's scale (48 / 64 / 72 px at 8 px/cm,
   30 / 40 / 45 px at 5 px/cm): a 64 px grip and a loupe.
7. **Laying a corner into a corner** must never be fine motor work: the nearest tile corner is tried at the drop, ±20°
   snap, a tap-tap alternative, a hint after a pause; a wedge that does not fit shows its gap or overlap 2,5 s then
   glides back.
8. **Place 2's model has irrational sides** (10,18 ; 13,73 for a 12 cm base): no side of a cut tile is ever written; the
   verdict is the overlay. The game tile's angles are not whole: never written either.
9. **Showing the right answer.** Laying the game tile at HIS $k$ shows his error, not the right $k$; the strings' point
   landing off the stubs shows his error, never a number. In PRÉVOIR alone the world shows its own result, then deals a
   new case (A8).
10. **Two words, one thing:** the story says « tuile », the brevet « triangle »: window 1 says « deux triangles (ici, deux
    tuiles) » once; the copies use triangles with letters from place 2 on.

## What this page took from the drafts

- **From « the pieces first » (the base, best total):** the ludothèque and its giant game, the ×2 tiling as place 1's
  first mission, the foam tiles and « Poser dessus », the hot-wire table with two guides, the stickers, the corners torn
  onto the rail and the call-back to the tiling, the chipped model and its wedge, the string compass, the mirror trap,
  the two benches, the definitions table, the reserved numbers. Corrected: the impossible colour rule (now « a side
  against a side of the same length »), the opening (now needs P2, P3 and P4, with plausible wrong answers), P3 by rank
  discovered through the overlay instead of refused bands, no quotient typed with a recurring decimal (gauges, his $k$
  typed once), one plane one scale, overlays that coincide on ONE side with the far corner's miss computed, no word of
  window 1 before it, the three copies rewritten (no pre-paired quotients, no pick given away, homologous vertices
  asked), Gaspard's reasons that no longer state the answer, no cargo-bike sentence, Zéro's place named in each place,
  the PRÉVOIR scales stated, every papillon ratio removed (0,6, 0,4, 1,5, 2,5), the place 3 vertices found by corners
  instead of read off paint.
- **From « the story »:** the « 🔒 proportions » lock and a « + n cm partout » case on bench 1, the outline at HIS $k$
  in the tile's own turned or flipped pose, the gauges for three quotients, grips larger than small pieces, the arc that
  reads the interior angle.
- **From « the brevet »:** the check-up's corresponding angles (support `5e.m4.r02`), the words guard of `story.test.js`
  and its two changes, the new `lesson.config.js` texts, « Je double les angles » on bench 2 with the family `angles-k`,
  « two equal quotients are not three » (tile C), the « sans respecter l'échelle » sketch (in the last round's sort), the
  multiply-back verdict (« aucun côté de A ne mesure 132 cm »). Not taken: the mini-golf and its bounce (a butterfly in
  disguise, too heavy for an instinct question).
