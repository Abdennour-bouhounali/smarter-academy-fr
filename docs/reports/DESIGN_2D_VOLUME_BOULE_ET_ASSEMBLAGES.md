# 2D design — `volume-boule-et-assemblages` on its own world « La chocolaterie » (`chocolate-workshop`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`volume-boule-et-assemblages-nums.mjs`, 104 lines, « every line ok »), then
checked adversarially the same day by an independent script with exact fractions (`volume-boule-et-assemblages-check.mjs`,
107 lines, « all ok » on the corrected page; the corrections are listed at the end, « The adversarial check »);
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model of the format:**
`DESIGN_2D_MULTIPLES_ET_DIVISEURS_COMMUNS.md`. **Model to read in code:** the last kit2d world committed
(`gameworld/automataMuseum/` once it is built, otherwise `gameworld/honeyHarvest/`), and the gesture library of kit2d
(the founder's yes of 2026-12-11) for every gesture named below — no gesture is re-coded in the world.

**Today:** the lesson is played on `tunable-world` as « Le centre aquatique » (the ball tank, the float store, the buoy
workshop, the quay of the markers). That story is the chapter's swimming pool: it is NOT kept. The learning is kept
(the four keys, the modules, the bank); the world is new.

## The brief — each skill and where it is taught

| Learning point                                              | Key (id kept)                                     | Place               |
| ----------------------------------------------------------- | ------------------------------------------------- | ------------------- |
| P1 — the volume of a ball, $\frac{4}{3}\pi r^3$             | `K.boule` « la clé de la boule »                  | 1. Les moules       |
| P2 — an exact value with $\pi$, then an approximate one     | `K.exacte` « la clé de la valeur exacte »         | 2. La tempéreuse    |
| P3 — a solid taken apart into known solids                  | `K.decomposer` « la clé des solides connus »      | 3. La guitare       |
| P4 — an assembly or a hollowed solid: sums and differences  | `K.assemblage` « la clé des volumes assemblés »   | 4. La vitrine       |

The four keys, their order and their ids stay (`world/yard.js › K`, `boule`, `exacte`, `decomposer`, `assemblage`):
four places. The modules of `lesson.config.js` keep their ids and numbers (00 échauffement … 07 évaluation); titles
and descriptions are rewritten for the new places (01 « Les moules », 02 « La tempéreuse », 03 « La guitare »,
04 « La vitrine »).

**Why four stages (A4bis).** Each of the four has its own situation and gesture: the ball is BUILT from moulds (place
1); keeping $\pi$ to the end is an idea with a visible consequence — eight rounded truffles do not make the batch
(place 2), not a rounding beat; cutting at the joints is a gesture of its own (place 3); add or take away is decided by
building or carving (place 4). Rounding to the unit / to the tenth is a BEAT inside place 2, never a stage.

## The story — its own, logical

Inès, a pupil of 3e, does her week of « stage d'observation » in Mme Roux's chocolate workshop, and Zéro comes with
her. Mme Roux prepares the spring window of her shop: chocolate balls, truffles, small towers and boxes. Every piece
is MOULDED, so Mme Roux needs to know how much melted chocolate each one takes: its volume, in cm³ (1 cm³ = 1 mL of
melted chocolate).

- **Zéro** walks on foot inside the workshop (the laboratory: moulds, tempering machine, cutting table) and in the
  shop (the window). He stands at his full size beside the work tables, never inside a box. The ride between two
  places is the kit's, unchanged (A20).
- **People:** Mme Roux (the chocolatière, who sets the goals), Inès (the trainee, whose calculations are checked),
  Malo (the apprentice who carries the moulds), Théo (another trainee: the one whose mistakes are discussed).
- **Words before the first window:** « moule », « rayon », « diamètre », « demi-boule » (said « un dôme » once, then
  « demi-boule »), « cylindre », « cône », « remplir à ras bord ». « Valeur exacte », « valeur approchée » are said
  from place 2 only; « décomposer », « jonction » from place 3; « assemblage », « creux », « évidé » from place 4.
- No money, no brand, no price, no holiday: a spring window. The die, the urn: none here.

**Used elsewhere, so not here:** deliveries on a cargo bike (except the kit's ride itself), food truck, rocket club,
snow week, orchard, panoramic tower, party road, exhibition posters, BD festival, cake frame, judo, talent show,
science stand, schoolbags, honey harvest, nest boxes, school mural, automata museum, pyramids and the Nile, treetop
park, swimming pool (the old world of this very lesson), school fair, shared garden, film club, juice bar, canal lock
and market, print workshop, hike, tower's lifts. **The bank** speaks of a juggling ball, a grapefruit, a doll's house,
a wooden mushroom, a cup, a salad bowl, a bouncing ball, a bottle, a marble, a stone block with a basin, a foam cube, a
grain silo, an ice-cream cone, a drilled wooden cube, three balls in a tube, a watermelon: none of these objects is
used. **The bank's numbers** use the balls of radius 3, 6, 9, 12 and 15 (36π, 288π, 972π, 2 304π, 4 500π and their
halves): this world never uses them — its balls have radius 1,5 ; 4,5 ; 7,5 ; 10,5 ; 13,5 cm. **But** the bank has ONE
ball of radius $1{,}5$: the marble of diameter $3$ cm (level 3, « $\frac{4}{3} \times \pi \times 1{,}5^3 = 14{,}137\ldots$,
soit $14$ cm³ »), which is this world's truffle. `lesson-bank-numbers.mjs --check` passes (no line holds a pair of the
story), but the truffle's « $\approx 14$ cm³ » is the bank's answer: left to the founder (see « The adversarial check »).

## The opening question

**Asked at the start, by instinct:** « Dans la vitrine, une grande boule en chocolat de $9$ cm de diamètre. Mme Roux
la fait fondre pour mouler des truffes en boule de $3$ cm de diamètre. Combien de truffes obtient-elle ? » Answers
(shuffled): « $3$ truffes » (the ratio of the diameters), « $9$ truffes » (the ratio of the areas), « $27$ truffes ».
Nothing is judged; his choice is saved.

**Proved at the end** as a brevet copy: $\frac{4}{3} \times \pi \times 4{,}5^3 = 121{,}5\pi$ cm³ and
$\frac{4}{3} \times \pi \times 1{,}5^3 = 4{,}5\pi$ cm³, so $121{,}5\pi \div 4{,}5\pi = 27$ truffes (the radius is
divided by $3$, the volume by $3^3 = 27$).

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (cream walls, pale tiles, thin
  lines); the moulds, the pieces and the handles brand blue; the chocolate itself a warm brown with a dark outline (it
  carries the quantity, so it is saturated — A2).
- The formula line is at the top of the scene, centred, in KaTeX; it is written by his gestures (a $+$ when he stacks,
  a $-$ when he carves, a $\frac{1}{3}$ when the cone's level is reached).
- **The world judges.** What he sets is PLAYED: the chocolate is poured, the level rises, the wire cuts, the piece
  drops into a mould and fits or does not, the batch is poured and the last mould stays empty or not. What he set
  stays on screen.
- Solids are drawn in a side view with their flat faces as ellipses (a disc seen slightly from above); a hidden part
  (a hollow) is dashed. Every length he needs is a label on the thing it measures (« $r = 1{,}5$ cm » on the mould's
  rim), as on an exam figure. No graph in this lesson: A19 has nothing to check; the graduated tube of place 2 is a
  ruler, its graduations regular.
- A card's formula fits the card: a chain is cut into one `$…$` per « = ». Formulas are read through
  `kit2d/spokenMath.js` (« quatre tiers de pi fois r au cube », « cent vingt et un virgule cinq pi »).
- A number is TYPED (the longest is $3\,280{,}5$: six keys). A fraction (place 1's $\frac{2}{3}$ and $\frac{4}{3}$)
  is typed in a fraction field: numerator, then denominator. A wrong answer keeps his value, says what is wrong with
  HIS answer, never the right one, never « faux ». A prediction is run, then a new case is dealt. Choices are
  shuffled at display.
- **No line of a copy prints the answer of another hole**; the same number asked twice is a hole twice.
- A drop is accepted anywhere on the object he sees; a refused piece glides back. Every drag is magnetic (strong snap,
  a click as an alternative, a hint after a pause): no fine motor skill is the obstacle.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- One unknown per place: the FRACTION of the cylinder a ball fills (place 1), the NUMBER to pour, rounded only at the
  end (place 2), the PIECES a solid is made of (place 3), the SIGN — add or take away — and the total (place 4).

**The no-copy test, inside the lesson and against the chapter.** The other two lessons of the unit
(`grandeurs-composees`, `conversions-grandeurs-composees`) are being designed at the same time; their unknowns are a
rate and a unit, never a solid. Inside this lesson:

| Place          | Unknown                         | Gesture (library name)                                                    | Object                        |
| -------------- | ------------------------------- | ------------------------------------------------------------------------- | ----------------------------- |
| 1. Les moules  | the fraction $\frac{4}{3}$      | pour from one container into another (`h.carry` onto the cylinder, the drop runs the pour, `h.level` draws it); join two halves (`h.carry`, flip on drop) | three moulds, the copper pot  |
| 2. La tempéreuse | the rounded number, at the end | drag a marker along a graduated ruler (`h.slide` on the tube) with a loupe (`h.loupe`, levels ×10 and ×100); drop items one by one into a container (`h.carry`, eight drops; `h.level` rises) | the graduated tube, the truffles |
| 3. La guitare  | the known solids                | slide a cutting wire along a guide, then cut (`h.cut`, allowed cuts every $0{,}5$ cm); sort pieces into matching slots (`h.sortInto`, refusal = a misfit drawn); lift a hidden part out (`h.carry` of the dashed part) | the chocolate guitar, the mould shelf |
| 4. La vitrine  | the sign, then the total        | stack a piece onto another (`h.carry` onto the top face); press a punch into a block to carve it (`h.carry` then `h.commit` « Presser »); stretch a cylinder (`h.stretch`) | the window's pieces, the blocks |

**The layout, in scene units (960 × 712; the formula line takes $y$ 0–56, Zéro stands at full size on the floor line
$y = 690$, on the left, between the objects and never inside one).**

- **Place 1** — scale $24$ px per cm; each mould $192$ px wide, $96$ px tall ($r = h = 4$ cm); their bottoms on the
  table line $y = 560$ (the cone's point on its ring stand). From the left: cone $x$ 40–232, dome 272–464, cylinder A
  504–696, cylinder B 728–920 (B on a shelf drawn at the same line, greyed until goal 2). The copper pot top-left,
  $x$ 40–200, $y$ 300–400 (decor during the pours, which come from the moulds). A level $V$ in a cylinder is drawn at
  $96 \cdot V / (\pi r^3)$ px: $\frac{1}{3} \to 32$ px, $\frac{2}{3} \to 64$ px. Labels under each mould, $y$ 570–600.
- **Place 2** — the tube $x$ 420–500, graduated 0 (at $y = 640$) to $200$ cm³ (at $y = 100$): $2{,}7$ px per cm³, a long
  mark every $10$ with its number, a short one every $1$. The clip: a $60 \times 20$ px brass tab on the tube's right
  edge, `h.slide` snapping to $1$ cm³ on the tube; the loupe: a disc of radius $90$ px he drops on the tube, its inset
  drawn at $x$ 520–700 at the same height, ×10 (units, $27$ px per cm³) or ×100 (tenths, $27$ px per tenth; the clip
  then snaps to $0{,}1$). The tap above the tube, $y$ 60–100; the tray of moulds $x$ 40–360, $y$ 520–640; the machine's
  display $x$ 720–940, $y$ 120–200; Inès's order book $x$ 720–940, $y$ 420–620. The tube is drained between two cases.
- **Place 3** — scale $30$ px per cm; the piece on the turntable centred at $x = 300$, its base at $y = 640$ (the
  donjon, the tallest, $15$ cm $= 450$ px, reaches $y = 190$). The wire: a horizontal line $x$ 120–480 on a frame,
  dragged up or down, snapping every $0{,}5$ cm ($15$ px), its height in cm written above the frame; « Couper » (or a
  tap on the wire) cuts. The shelf: $x$ 560–940, $y$ 120–640, two columns × three rows of $180 \times 160$ px cells,
  one mould each; a mould takes a piece of ITS kind whatever its size (the piece is drawn at the cell's size), the
  test is the kind, never the dimensions.
- **Place 4** — scale $20$ px per cm; the window's four stands across the top, $y$ 80–330; the counter below: the
  pieces with their labels $x$ 40–420, the custom mould of the current piece $x$ 460–700, the copper pot $x$ 740–920;
  the punches on a rail under the counter. A stack is accepted on the top face of a piece (its ellipse plus a $40$ px
  pad); a stretch drags the cylinder's top ellipse, $1$ to $20$ cm by $0{,}5$, with its typed twin.

## Place 1 — « Les moules » (`moules`, key `K.boule`)

**The unknown:** the fraction of the cylinder a half-ball, then a ball, fills: $\frac{2}{3}$, then $\frac{4}{3}$ of
$\pi r^3$. This is the build-the-proof of the lesson (Archimedes): a cone and a half-ball of radius $r$ fill exactly
the cylinder of radius $r$ and height $r$.

**Arrival:** Zéro walks into the moulding room; Mme Roux is at the marble table.

**The scene:** the marble table, full width. Three clear moulds of the same radius, all of height $r$ (labels
« $r = 4$ cm », « $h = r$ »): a cylinder (graduated by nothing at first), a cone point down in its stand, a half-ball.
The copper pot of melted chocolate and its ladle. Above the cylinder its label: $\pi \times r^2 \times r = \pi r^3$
(the cylinder's volume is a 5e formula, shown, not asked). A second, identical cylinder waits on the shelf.

**VIVRE, goal 1 — « Le dôme et le cône ».** Mme Roux, played before anything is asked (A5): she ladles chocolate into
the cone and into the half-ball, to the brim. « Je voudrais savoir quelle part du cylindre prend le dôme, sans pichet
gradué. » ONE handle: the cone mould glows. He drags it over the cylinder; released, it tilts and pours (the hint, a
dotted arc, once). The level stops at one third of the height: a line is drawn there, « $\frac{1}{3}$ » (the cone is
the third of its cylinder: a 4e fact, seen again). Then the half-ball: he pours it on top: the level rises to the
brim, flush, a soft « plop ». « Le cône et le dôme remplissent juste le cylindre. »

Then the console asks: « Quelle fraction du cylindre le dôme remplit-il ? » He types a fraction.

- $\frac{1}{2}$: the level he names is drawn at half the height, beside the chocolate: « À la moitié, le niveau
  serait sous celui que le dôme a rempli. »
- $\frac{1}{3}$: « $\frac{1}{3}$, c'est ce que le cône a rempli : le dôme est monté au-dessus. »
- $\frac{2}{3}$: « Le dôme remplit les deux tiers du cylindre. » The formula line writes
  $V_{\text{dôme}} = \frac{2}{3}\pi r^3$.

If he pours the half-ball first, the level stops at two thirds; the cone then fills the rest: the same sentence.

**VIVRE, goal 2 — « Deux dômes font une boule ».** Mme Roux empties cylinder A back into the pot (it
plays by itself); cylinder B comes down from the shelf beside it. Malo brings a second half-ball, full. « Les truffes
sont moulées en deux moitiés que l'on soude. » He drags one half-ball onto the other: it flips and snaps, the seam glows: a ball. « Et
une boule, quelle part du cylindre ? » He pours the ball into cylinder A: it fills it to the brim and the rest
runs into cylinder B, up to its first third (the line « $\frac{1}{3}$ » again). He types the fraction:

- $\frac{2}{3}$: « Avec $\frac{2}{3}$, le premier cylindre ne serait pas plein : il déborde. »
- $\frac{1}{3}$ or $1$: « Le deuxième cylindre a reçu du chocolat : la boule en contient plus qu'un. »
- $\frac{4}{3}$: « Un cylindre entier et un tiers d'un autre : quatre tiers. » The formula line writes
  $V = \frac{4}{3} \times \pi \times r^3$, the $r$ lit on the mould's rim.

**DIRE**

1. « Pourquoi le dôme prend-il les deux tiers du cylindre ? » Right: « Avec le cône, qui en prend un tiers, il le
   remplit juste. » Wrong: « Parce qu'il a la même hauteur que le cylindre. » (« Le cône a aussi cette hauteur, et il
   n'en remplit qu'un tiers. »), « Parce qu'une boule est ronde. » (« Le cône est rond aussi : c'est le versement qui a
   montré la part du dôme. »).
2. « Huit truffes de rayon $1{,}5$ cm, fondues, remplissent le moule d'une boule de rayon $3$ cm. Le rayon a doublé :
   que devient le volume ? » Right: « Il est multiplié par $8$, car $2^3 = 8$. » Wrong: « Il est multiplié par $2$. »
   (« Deux truffes fondues ne remplissent pas la grande boule. »), « Il est multiplié par $4$. » (« Quatre truffes
   fondues n'en remplissent que la moitié. »). The eight truffles are poured in under his eyes after his choice. (No
   line here writes the volume of the radius-3 ball: that pair is the bank's.)

**PRÉVOIR.** « La sphère de la vitrine a un rayon de $10{,}5$ cm. Son volume s'écrit $\ldots \times \pi$ cm³. » An
estimate by eye first (two buttons, `h.choiceRow`: « plus de $1\,000\pi$ » / « moins de $1\,000\pi$ »), then he types the
number in front of $\pi$; HIS number is shown as a level in a column of cylinders $\pi r^3$ (a cylinder holds
$1\,157{,}625\pi$ for $r = 10{,}5$), then the sphere's mould is poured ($1\,543{,}5$: one cylinder and a third).
Cases dealt after it: « une boule de diamètre $27$ cm » → $3\,280{,}5$ (if he took $27$ as the radius, $26\,244$:
« $27$ cm est le diamètre : la boule que tu as calculée est huit fois plus grosse. ») ; « une boule de diamètre $9$
cm » → $121{,}5$.

**VARIER**

- **Reverse:** « Une truffe contient $4{,}5\pi$ cm³. Quel est son diamètre ? » He types; HIS diameter is drawn as a
  mould, filled with $4{,}5\pi$: too small, it overflows; too large, it stays half empty. $r^3 = 3{,}375$, $r = 1{,}5$,
  diameter $3$ cm.
- **Trap — the dome:** « Le chapeau d'une bouchée est un dôme de rayon $1{,}5$ cm. Son volume ? » It looks like a
  ball and is half of one: $2{,}25\pi$. If he types $4{,}5$: the dome's mould overflows by as much as it holds:
  « $4{,}5\pi$ remplirait deux dômes. »
- **Théo's mistake (family `carre`):** Théo writes « $V = \frac{4}{3} \times \pi \times 1{,}5^2 = 3\pi$ ». « Qu'a-t-il
  fait ? » Right: « Il a mis le rayon au carré au lieu du cube. » Wrong: « Il a pris le diamètre. » (« Le diamètre
  vaut $3$ cm : Théo a bien écrit $1{,}5$. »), « Il a oublié $\frac{4}{3}$. » (« $\frac{4}{3}$ est bien dans sa
  ligne. »). Then he corrects it: types $4{,}5$.

**ÉCRIRE — the copy.** « Pour la vitrine, Mme Roux moule une boule de chocolat de $15$ cm de diamètre. 1) Donne son
rayon. 2) Calcule son volume exact. 3) Elle la coupe en deux dômes égaux : quel est le volume exact d'un dôme ? »

- « Le rayon mesure [[7,5]] cm. »
- « $V = \frac{4}{3} \times \pi \times 7{,}5^3$, soit $V =$ [[562,5]]$\pi$ cm³. »
- « Un dôme est [[la moitié|le tiers|le double]] de la boule : [[281,25]]$\pi$ cm³. »

## Place 2 — « La tempéreuse » (`temperage`, key `K.exacte`)

**The unknown:** the number of cm³ to write on the label — the approximate value, taken at the END from the exact one.

**Arrival:** the ride ends at the tempering room's door; Zéro walks in.

**The scene:** the tempering machine: a tall clear tube graduated in cm³ from $0$ to $200$ (a long mark every 10, a
short one every 1) standing beside its tap; on the tube, a sliding brass clip (the label's marker) he drags along the
graduations; a loupe he can drop on the tube, ×10 to read the units, ×100 to read the tenths. Under the tap, a tray of
moulds. On each mould, its exact volume written as a label « $k\pi$ cm³ ». Inès's order book on the counter.

**VIVRE, goal 1 — « L'étiquette au cm³ près ».** Mme Roux: « La machine ne connaît pas $\pi$. Sur l'étiquette, il me
faut un nombre de cm³. » The cone mould ($r = 4$ cm, $h = 4{,}5$ cm): he first types its exact value, $24$ (the
label reads $24\pi$ cm³; a wrong $k$ keeps his label and the mould's chocolate does not match the tube: « $72\pi$ : tu as
oublié le tiers du cône. »). The mould is melted into the tube: the chocolate stops BETWEEN two graduations, a thin
line « $24\pi$ » on it. He drags the clip to the graduation he chooses (or types it): to the unit, $75$; the loupe
then: to the tenth, $75{,}4$.

- Clip at $76$: « Ton repère est à plus d'une demi-graduation du niveau. »
- Clip at $75{,}3$ under the loupe: « Ton repère est sous le niveau, à plus d'un demi-dixième. »

Then the cylinder mould ($r = 5$ cm, $h = 2$ cm, $50\pi$): $157$ to the unit, $157{,}1$ to the tenth.

**VIVRE, goal 2 — « La fournée de huit truffes ».** Inès has written in the order book: « une truffe $\approx 14$ cm³,
huit truffes $\approx 8 \times 14 = 112$ cm³ ». Mme Roux: « Vérifie avant que je lance la fournée. » He drops the eight
truffles one by one into the tube (drop into a container). Two ladders climb side by side on the tube: the chocolate,
step by step ($4{,}5\pi$ each), and Inès's rounded steps ($14$ each), drawn as ticks. At the eighth truffle the gap is
seen under the loupe: the chocolate stands at $36\pi \approx 113{,}1$, Inès's tick at $112$. « Chaque arrondi a
perdu un peu : huit fois un peu. » He writes the label again: first the exact value of the batch, $8 \times 4{,}5\pi =
36\pi$ (he types $36$), then the rounded value at the end: $113$.

- $112$: « $112$, c'est huit truffes déjà arrondies : le niveau est au-dessus. »
- $112{,}8$ (rounded to the tenth first): « Arrondies au dixième, les huit truffes perdent encore un peu : ton repère
  est sous le niveau. »

**DIRE**

1. « Pourquoi garder $\pi$ jusqu'au bout ? » Right: « Chaque arrondi fait une petite erreur, et les erreurs
   s'ajoutent. » Wrong: « Parce que la calculatrice n'a pas de touche $\pi$. » (« Elle en a une : c'est elle qui donne
   la valeur approchée. »), « Pour que le nombre soit plus grand. » (« $36\pi$ et $113{,}1$ désignent presque le même
   volume. »).
2. « $36\pi$ cm³ et $113{,}1$ cm³ : lequel est la valeur exacte ? » Right: « $36\pi$ cm³. » Wrong: « $113{,}1$ cm³. »
   (« $113{,}1$ s'arrête au dixième : la calculatrice affiche $113{,}097\ldots$ »), « Les deux. » (« Ces deux nombres
   ne sont pas égaux : l'un est un arrondi. »).

**PRÉVOIR.** « Une truffe : $4{,}5\pi$ cm³. Au dixième ? » An estimate by eye first (he drops the clip where he thinks
the level will stop), then he types; the truffle is melted into the tube and the loupe shows HIS clip beside the level
($14{,}1$). Cases dealt after it: a round tablet mould (a cylinder of radius $3{,}5$ cm, height $4$ cm), $49\pi$ cm³ to the
unit → $154$ ; a small cone, $10\pi$ cm³ to the tenth → $31{,}4$. (Every volume poured in this place stays under the
tube's $200$ cm³.)

**VARIER**

- **Reverse:** the machine's screen shows « $100{,}530\ldots$ cm³ ». « Quel est le volume exact, en $\pi$ ? » He types
  $k$; HIS $k\pi$ is drawn as a line on the tube: it falls on the level or not. $32\pi$.
- **Trap — no $\pi$:** a mould of chocolate squares, a pavé of $5$ cm by $4$ cm by $3$ cm: « Sa valeur exacte ? » It
  looks like the others and has no $\pi$: $60$ cm³. If he writes $60\pi$: the tube fills far beyond the mould's
  chocolate: « Un pavé n'a pas de disque : son volume n'a pas de $\pi$. »
- **Théo's mistake (family `pi-arrondi`):** Théo writes « $50\pi \approx 50 \times 3{,}14 = 157{,}0$ ». « Qu'en dis-tu ? »
  Right: « Il a remplacé $\pi$ par $3{,}14$ trop tôt : au dixième, c'est la touche $\pi$ qu'il faut. » Wrong: « Il
  fallait multiplier par $3$. » (« Avec $3$, l'écart au niveau est encore plus grand. »), « C'est juste. » (« Sous la
  loupe, son repère est sous le niveau. »). Then he types the tenth again: $157{,}1$.

**ÉCRIRE — the copy.** « Mme Roux moule une boîte de $6$ truffes de rayon $1{,}5$ cm. 1) Donne le volume exact d'une
truffe, puis des six. 2) Donne le volume des six truffes arrondi au cm³. 3) Inès arrondit d'abord chaque truffe à
$14$ cm³. Trouve-t-elle le même résultat ? »

- « Une truffe : $V = \frac{4}{3} \times \pi \times 1{,}5^3 =$ [[4,5]]$\pi$ cm³. »
- « Six truffes : $6 \times 4{,}5\pi =$ [[27]]$\pi$ cm³, soit environ [[85]] cm³. »
- « Inès trouve $6 \times 14 =$ [[84]] cm³ : ce [[n'est pas le même|est le même]] résultat, car elle a arrondi trop
  tôt. »

## Place 3 — « La guitare » (`guitare`, key `K.decomposer`)

**The unknown:** the known solids a piece is made of — where to cut, and what each part is.

**Arrival:** the ride ends at the back door of the laboratory; Zéro walks to the cutting table.

**The scene:** the chocolate « guitare » (the real cutting frame of chocolatiers): a taut steel wire on a frame that
slides along the piece, horizontally or vertically. A turntable brings the pieces one by one. Along the wall, the
SHELF OF MOULDS: six empty moulds, named by their shape only after the place's first window: boule, demi-boule,
cylindre, cône, pavé droit, pyramide (before it, each is shown, not written; its name appears when a piece fits).

**VIVRE, goal 1 — « Couper à la jonction ».** Malo: « Mme Roux veut refaire ces pièces : il faut savoir quels moules
utiliser. » « La tour » (a cylinder of radius $2$ cm, height $10$ cm, under a cone of the same radius, height $3$ cm).
He drags the wire along the piece: it snaps every half centimetre, the height read above it; he presses to cut.

- Cut inside the cylinder: the two parts slide apart; the upper part (a short cylinder under the cone) is carried to
  the shelf and fits no mould: « Ce morceau garde deux formes collées : un côté droit, puis une pointe. »
- Cut at the joint: two clean pieces. He drags each to its mould: it drops in flush, the mould's name appears
  (« cylindre », « cône »).
- A piece dropped into a wrong mould does not fit and shows why: the cone in the cylinder's mould leaves an empty ring
  around its point: « Le cône laisse du vide : sa base est un disque, mais son côté finit en pointe. »

Then « la bouchée » (a cylinder of radius $1{,}5$ cm, height $2$ cm, under a dome of the same radius) and « la
maisonnette » (a pavé of $6$ cm by $4$ cm by $3$ cm under a pyramid of the same base, height $3$ cm). After three
pieces, the shelf's six names stay written.

**VIVRE, goal 2 — « Trois pièces, et un creux ».** « Le donjon »: a pavé socle ($6$ cm by $6$ cm by $2$ cm), a
cylinder of radius $2$ cm, height $10$ cm, a cone of radius $2$ cm, height $3$ cm: two cuts. Then « le pot à
pralines »: a cylinder of radius $4$ cm, height $6$ cm, hollowed from above by a cone of the same base and height,
drawn dashed. The wire cannot cut a hollow: he LIFTS the dashed part out (drag the hidden part out): it comes out as a
ghost cone, and he drops it in the cone's mould. « Le pot, c'est un cylindre, moins un cône. »

**DIRE**

1. « Comment reconnaît-on un cylindre ? » Right: « Deux disques de même rayon, face à face, et un côté droit. »
   Wrong: « Un disque et une pointe. » (« Ce sont les faces d'un cône. »), « Un disque sous un dôme. » (« C'est une
   demi-boule. »).
2. « Où passe le fil pour bien couper ? » Right: « À une jonction, là où la forme du côté change. » Wrong:
   « Toujours au milieu de la hauteur. » (« Au milieu de la tour, le fil coupe le cylindre : la pointe reste collée à
   un morceau de cylindre. »), « Le plus bas possible. » (« Le morceau du haut garde alors deux solides collés. »).

**PRÉVOIR.** Before cutting, he names the parts: he drags mould icons from the shelf onto the parts of the piece (the
prediction), then the wire cuts and each piece goes to its mould — his icons stay on screen, lit or crossed. First
case: « le pion » (a cylinder of radius $2$ cm, height $6$ cm, a cone of the same radius, height $3$ cm, and a ball of
radius $1{,}5$ cm as a head). Cases dealt after it: « le sablier » (two cones of radius $2$ cm, height $3$ cm, point to
point), « la lanterne » (a pavé of $3$ cm by $3$ cm by $5$ cm under a pyramid of the same base, height $4$ cm).

**VARIER**

- **Reverse:** Mme Roux has unmoulded « un cylindre de rayon $1{,}5$ cm et deux demi-boules de même rayon ». « Quelle
  pièce va-t-elle assembler ? » He assembles it (stacks the three pieces): « la dragée ». The world shows it from the
  side.
- **Trap — the beaker:** « le gobelet »: two discs of different radii, a straight slanted side. It looks like a
  cylinder; carried to the cylinder's mould, it leaves a wedge of empty space all around: « Ses deux disques n'ont pas
  le même rayon : ce n'est pas un cylindre. » It fits no mould of the shelf; Mme Roux: « Celui-là, c'est un grand cône
  dont on a coupé la pointe. » (Recognised only; the volume of a frustum is not asked.)
- **Théo's mistake (family `demi`):** Théo writes « La bouchée : un cylindre et une boule. » « Qu'a-t-il confondu ? »
  Right: « Le chapeau n'est qu'une moitié de boule : il est posé sur un disque. » Wrong: « Ce n'est pas un cylindre,
  c'est un pavé. » (« Ses faces du haut et du bas sont des disques. »), « Il manque une troisième pièce. » (« La
  bouchée n'a qu'une jonction. »). Then he drops the chapeau into the half-ball's mould.

**ÉCRIRE — the copy.** « La pièce centrale de la vitrine est le donjon : un socle à six faces rectangulaires, une tour
dont les deux bouts sont des disques de rayon $2$ cm, et un toit pointu posé sur le disque du haut. 1) En combien de
solides se décompose-t-il ? 2) Nomme chaque solide. 3) Quel est le rayon du toit ? Justifie. »

- « Le donjon se décompose en [[3]] solides. »
- « Le socle est un [[pavé droit|cylindre|cône]], la tour un [[cylindre|cône|pavé droit]]. »
- « Le toit est [[un cône|une pyramide|une demi-boule]] de rayon [[2]] cm, car il est posé sur le disque du haut de la
  tour. »

## Place 4 — « La vitrine » (`vitrine`, key `K.assemblage`)

**The unknown:** the sign — the volumes are added, or one is taken away —, then the total in cm³.

**Arrival:** the ride ends on the square; Zéro walks into the shop, to the empty window.

**The scene:** the shop window, full width, its stands empty; on the counter, the moulded pieces from the guitar, each
with its exact volume as a label; blocks of chocolate; the pressing tools (a cone, a cylinder, dome punches). For each
window piece, a hollow custom mould of the whole piece waits on the counter, and the copper pot pours into it exactly
the volume HE writes.

**VIVRE, goal 1 — « Empiler ».** Mme Roux: « Pour chaque pièce de la vitrine, il me faut son volume total. » « La
tour »: the cylinder ($40\pi$ cm³) and the cone ($4\pi$ cm³). He stacks the cone on the cylinder: the formula line
writes $40\pi + 4\pi$; he types the total, $44$. The pot pours HIS volume into the tower's mould:

- $40$ (only the cylinder): the cone's point stays empty: « Le chocolat s'arrête à la jonction : la pointe est vide. »
- $36$ (subtracted): « Le cylindre lui-même n'est pas plein. »
- $44$: flush to the tip.

Then « la bouchée »: $4{,}5\pi + 2{,}25\pi = 6{,}75\pi$ cm³.

**VIVRE, goal 2 — « Creuser ».** « Le pot à pralines »: a full cylinder of radius $4$ cm, height $6$ cm ($96\pi$ cm³).
He presses the cone tool into its top (press to carve): the cone's chocolate is pushed out, the formula line writes
$96\pi - 32\pi$; he types $64$. Poured into the pot's mould:

- $128$ (added): the mould (its cone core in place) is full and as much again spills over the counter: « Le moule
  déborde : le creux a été compté comme du chocolat en plus. »
- $96$: the mould overflows by the core's volume: « Le moule déborde : $96\pi$, c'est le cylindre plein, comme si
  rien n'était creusé. »
- $64$: the pot is flush, its hollow empty.

Then « le bloc à truffes »: a pavé of $8$ cm by $8$ cm by $3$ cm ($192$ cm³), carved with four dome punches of radius
$1{,}5$ cm ($4 \times 2{,}25\pi = 9\pi$): $192 - 9\pi$, then rounded to the tenth: $163{,}7$ cm³ (the place-2 beat
comes back at the end of the calculation).

**DIRE**

1. « Pourquoi retrancher le cône du pot à pralines ? » Right: « Le creux n'est pas en chocolat : on l'enlève du
   cylindre. » Wrong: « Parce que le cône est plus petit que le cylindre. » (« Le cône de la tour est aussi plus petit,
   et on l'a ajouté. »), « On retranche toujours le deuxième volume. » (« Dans la bouchée, le dôme est le deuxième, et
   il s'ajoute. »).
2. « Le bloc à truffes : peut-on écrire $192 - 9\pi = 183\pi$ ? » Right: « Non : $192$ n'est pas un nombre de $\pi$ ;
   on garde $192 - 9\pi$, puis on calcule. » Wrong: « Oui, car $192 - 9 = 183$. » (« $9\pi$, c'est neuf fois $\pi$ :
   bien plus que $9$. »), « Oui, on met $\pi$ partout. » (« Le pavé n'a pas de disque : $8 \times 8 \times 3$ n'a pas de $\pi$. »).

**PRÉVOIR.** First by eye: « Le pion contient-il plus ou moins que la tour ? » (two buttons, « plus » / « moins »;
then both moulds are filled side by side from equal pots), then he types: « le pion » of place 3: a cylinder of radius
$2$ cm, height $6$ cm, a cone of radius $2$ cm, height $3$ cm, a ball of radius $1{,}5$ cm: $24\pi + 4\pi + 4{,}5\pi =
32{,}5\pi$; the pot pours HIS number into the pion's mould. Cases dealt after it: « la
lanterne » (a pavé of $3$ cm by $3$ cm by $5$ cm under a pyramid of the same base, height $4$ cm: $45 + 12 = 57$ cm³,
no $\pi$) ; « la dragée » ($4{,}5\pi + 2 \times 2{,}25\pi = 9\pi$).

**VARIER**

- **Reverse:** « Une nouvelle tour contient $56\pi$ cm³. Son cône a un rayon de $2$ cm et une hauteur de $3$ cm. Quelle
  est la hauteur de son cylindre ? » He drags the cylinder's top to stretch it (or types); the pot fills HIS tower:
  $56\pi - 4\pi = 52\pi = \pi \times 2^2 \times h$, $h = 13$ cm.
- **Trap — the box:** « le coffret »: a box of $9$ cm by $6$ cm by $3$ cm holding $6$ truffles of radius $1{,}5$ cm
  (three by two, they fit exactly). « Quel volume d'air reste autour des truffes ? » Nothing is carved, and yet it is a
  difference: $162 - 27\pi \approx 77{,}2$ cm³. If he adds: « $162 + 27\pi$ est plus que la boîte elle-même : l'air
  est ce qui reste quand on enlève les truffes. »
- **Théo's mistake (family `creux-ajoute`):** « la coupelle »: a cylinder of radius $5$ cm, height $3$ cm
  ($75\pi$), hollowed by a cone of the same base and height ($25\pi$). Théo writes « $75\pi + 25\pi = 100\pi$ ». « Qu'a-t-il
  fait ? » Right: « Il a ajouté le creux au lieu de le retrancher. » Wrong: « Il a oublié le tiers du cône. » (« $25\pi$
  est bien le tiers de $75\pi$. »), « Rien. » (« Le moule de la coupelle déborde avec $100\pi$. »). Then he corrects:
  $50$.

**ÉCRIRE — the copy.** « Pour la fin du stage, Mme Roux offre à Inès un pot à crayons en chocolat : un cylindre de
rayon $5$ cm et de hauteur $8$ cm, creusé d'un cylindre de rayon $4$ cm et de hauteur $7$ cm. 1) Justifie le calcul.
2) Calcule le volume exact de chocolat. 3) Arrondis-le au cm³. »

- « Le creux n'est pas en chocolat : on [[retranche|ajoute]] son volume. »
- « Cylindre : [[200]]$\pi$ cm³ ; creux : [[112]]$\pi$ cm³. »
- « Chocolat : [[88]]$\pi$ cm³, soit environ [[276]] cm³. »

## The windows — the four keys

Each window opens after its place's copy, voice and text on the left, the BENCH on the right (~770 × 620 px, the
larger half, founder 2026-12-11): the lesson's own objects, moved by hand, the rule's formula following live. A bench
never saves and never goes on the resume tape.

| Key            | Formula                                                     | Trap                                                   |
| -------------- | ----------------------------------------------------------- | ------------------------------------------------------ |
| `K.boule`      | $V = \frac{4}{3} \times \pi \times r^3$ ; $r = 1{,}5$ : $4{,}5\pi$ | the diameter is not the radius; a dome is half a ball  |
| `K.exacte`     | $36\pi \approx 113{,}1$ cm³                                  | rounding each truffle first: $8 \times 14 = 112$       |
| `K.decomposer` | la bouchée = cylindre + demi-boule                           | two discs of different radii: not a cylinder           |
| `K.assemblage` | $96\pi - 32\pi = 64\pi$                                      | the air around the truffles is a difference too        |

**Bench `K.boule` — « Les moules ».** The three moulds of place 1, radius typed or dragged on the rim (0,5 to 15 cm);
the cone and the dome pour into the cylinder; the ball pours into one cylinder and a third; the formula line computes
$\frac{4}{3} \times \pi \times r^3$ live. Ready cases: $r = 1{,}5$ ; « diamètre $9$ cm » (trap: the field takes the
diameter, the moulds show the radius is half of it) ; « un dôme de rayon $1{,}5$ cm » (trap: half). Challenges:
« Trouve le rayon d'une boule de $121{,}5\pi$ cm³ » ($4{,}5$) ; « Double le rayon : par combien le volume est-il
multiplié ? » ($8$).

**Bench `K.exacte` — « Le tube gradué ».** The tube ($0$–$200$ cm³), its clip and its loupe; he types $k$ ($0$ to
$63$, so that $k\pi$ stays in the tube) and the precision (unité, dixième); the level and the calculator's display
($k\pi = \ldots$) follow live. Ready cases: $24\pi$ ; $50\pi$ ; the
eight truffles with Inès's ticks (trap). Challenges: « L'écran affiche $100{,}530\ldots$ : quel volume exact ? »
($32\pi$) ; « $10\pi$ au dixième » ($31{,}4$).

**Bench `K.decomposer` — « La guitare ».** The wire and the shelf of six moulds; a piece chosen among five; a cut and
a drop are played at once. Ready cases: la tour ; le donjon ; le pot à pralines (the hollow lifted out) ; le gobelet
(trap). Challenge: « Assemble une pièce faite d'un cylindre et de deux demi-boules » (la dragée).

**Bench `K.assemblage` — « L'établi de la vitrine ».** Pieces to stack and punches to press; the formula line writes
$+$ or $-$ with each gesture and the total live, exact then rounded. Ready cases: la tour ($44\pi$) ; le pot à pralines
($64\pi$) ; le bloc à truffes ($192 - 9\pi$) ; le coffret (trap). Challenge: « Une tour de $56\pi$ cm³ : étire son
cylindre jusqu'à la bonne hauteur » ($13$ cm).

Wording of the windows: from today's `world/knowledge.js` and the yard's lesson blocks, shortened to a card; the words
« valeur exacte », « décomposer », « évidé » never appear in a window before their place.

**Mistake families** (one repair sentence each): `diametre` (takes the diameter for the radius), `carre` (raises the
radius to the square), `demi` (a dome taken for a ball, or the reverse), `arrondi-tot` (rounds before the end),
`pi-arrondi` (replaces $\pi$ by $3{,}14$ or $3$ too early), `pi-partout` (writes $\pi$ in a volume without a disc, or
merges $192 - 9\pi$), `faces` (names a solid from the wrong faces), `creux-ajoute` (adds a hollow), `air` (adds what
is inside a container instead of taking it away).

## The check-up — knowledge only, easy first, no clock, never evidence

« $2^3$ vaut… » ($8$ ; wrong $6$, $9$) · « $4^3$ vaut… » ($64$ ; wrong $12$, $16$) · « Un pavé droit de $5$ cm, $4$ cm et
$2$ cm a pour volume… » ($40$ cm³ ; wrong $11$ cm³, $20$ cm³) · « Un cylindre de rayon $2$ cm et de hauteur $5$ cm a pour
volume exact… » ($20\pi$ cm³ ; wrong $10\pi$ cm³, $40\pi$ cm³) · « Un cône a la même base et la même hauteur qu'un
cylindre de $45\pi$ cm³. Son volume est… » ($15\pi$ cm³ ; wrong $22{,}5\pi$ cm³, $135\pi$ cm³). Topics (names, the lessons are
« coming soon, not built »): « Volume du cube, du pavé et du prisme droit » (5e), « Aire du disque et volume du
cylindre » (5e), « Volume d'une pyramide et d'un cône » (4e), « Écrire un produit répété avec une puissance » (4e).

## The last round

1. **The parcel run — five questions:** a truffle of radius $1{,}5$ cm ($4{,}5\pi$ ; wrong $3\pi$, $3{,}375\pi$) · a dome
   of radius $1{,}5$ cm ($2{,}25\pi$ ; wrong $4{,}5\pi$, $1{,}125\pi$) · $50\pi$ cm³ to the unit ($157$ ; wrong $150$,
   $158$) · a cylinder of $96\pi$ hollowed by a cone of $32\pi$ ($64\pi$ ; wrong $128\pi$, $3\pi$) · a ball of diameter
   $9$ cm ($121{,}5\pi$ ; wrong $27\pi$, $91{,}125\pi$).
2. **The sort — four pieces**, two trays (« on ajoute », « on retranche »): la tour (ajoute) · le pot à pralines
   (retranche) · l'air du coffret (retranche) · la bouchée (ajoute).
3. **The opening problem as a brevet copy:** « Une grande boule en chocolat de $9$ cm de diamètre est fondue pour mouler
   des truffes en boule de $3$ cm de diamètre. 1) Calcule le volume exact de la grande boule. 2) Calcule le volume exact
   d'une truffe. 3) Combien de truffes Mme Roux obtient-elle ? »

   - « Grande boule : $r =$ [[4,5]] cm, $V = \frac{4}{3} \times \pi \times 4{,}5^3 =$ [[121,5]]$\pi$ cm³. »
   - « Une truffe : $r = 1{,}5$ cm, $V =$ [[4,5]]$\pi$ cm³. »
   - « $121{,}5\pi \div 4{,}5\pi$ : Mme Roux obtient [[27 truffes|9 truffes|3 truffes]]. »

**End card:** his opening answer beside the proved one, « $27$ truffes », and the sentence « Le rayon est divisé par
$3$ : le volume est divisé par $3^3 = 27$. »

## The numbers — all recomputed

Balls ($\frac{4}{3}r^3$ in front of $\pi$): $r = 1{,}5 \to 4{,}5$ · $4{,}5 \to 121{,}5$ · $7{,}5 \to 562{,}5$ ·
$10{,}5 \to 1\,543{,}5$ · $13{,}5 \to 3\,280{,}5$ · ($27$ taken as a radius $\to 26\,244$, his wrong value) ; $121{,}5
\div 4{,}5 = 27 = 3^3$ ; eight truffles $= 36\pi$, the ball of radius $3$ (said, never written with its $r^3$).
Domes: $1{,}5 \to 2{,}25$ · $7{,}5 \to 281{,}25$. Moulds of place 1: cone $= \frac{1}{3}$, dome $= \frac{2}{3}$, ball
$= \frac{4}{3}$ of the cylinder $\pi r^3$ ($h = r$), exact for every $r$.

Rounding: $24\pi = 75{,}398\ldots$ → $75$ ; $75{,}4$ ($72\pi$ his wrong label) · $50\pi = 157{,}079\ldots$ → $157$ ; $157{,}1$ ($50 \times 3{,}14 =
157{,}0$) · $4{,}5\pi = 14{,}137\ldots$ → $14$ ; $14{,}1$ · $36\pi = 113{,}097\ldots$ → $113$ ; $113{,}1$ ; $8 \times 14 =
112$ ; $8 \times 14{,}1 = 112{,}8$ ; gap $1{,}1$ · $49\pi = 153{,}938\ldots$ → $154$ · $10\pi$ → $31{,}4$ · $32\pi = 100{,}530\ldots$ ·
$27\pi = 84{,}823\ldots$ → $85$ ; $6 \times 14 = 84$.

Assemblies: tour $40\pi + 4\pi = 44\pi$ · bouchée $4{,}5\pi + 2{,}25\pi = 6{,}75\pi$ · pot à pralines $96\pi - 32\pi =
64\pi$ · bloc $192 - 9\pi \approx 163{,}7$ · pion $24\pi + 4\pi + 4{,}5\pi = 32{,}5\pi$ ($< 44\pi$) · lanterne $45 + 12 = 57$ ·
dragée $4{,}5\pi + 4{,}5\pi = 9\pi$ · new tower $56\pi - 4\pi = 52\pi$, $h = 13$ · coffret $162 - 27\pi \approx 77{,}2$ ·
coupelle $75\pi - 25\pi = 50\pi$ (Théo $100\pi$) · pot à crayons $200\pi - 112\pi = 88\pi \approx 276$. Pieces of place 3:
maisonnette $72 + 24$, donjon socle $72$ (not asked).

Check-up: $8$, $64$, $40$, $20\pi$, $15\pi$ ($22{,}5\pi$, $135\pi$). Last round: $4{,}5\pi$ ($3\pi$, $3{,}375\pi$), $2{,}25\pi$ ($1{,}125\pi$), $157$
($150$), $64\pi$ ($128\pi$, $3\pi$), $121{,}5\pi$ ($27\pi$, $91{,}125\pi$).

**Collisions (D12).** `scripts/lesson-bank-numbers.mjs volume-boule-et-assemblages --check` was run on every pair of
the story whose two numbers are ≥ 10, against the lesson's bank and the unit's stories as they were on 2026-12-11:
none is on a line of the bank or of another story. (The adversarial check found three collisions this claim had
missed — two the script itself reports, one it does not see because it does not read « $16\pi = 50{,}265\ldots$ »: the cone $16\pi \to 50$
is the bank's empty tube (level 5), « $9\pi \approx 28{,}3$ » is the bank's thimble (level 2), the check-up's cone of a
$30\pi$ cylinder → $10\pi$ is the bank's cornet (level 4); all three replaced: $24\pi \to 75$, no decimal of $9\pi$
written, $45\pi \to 15\pi$.) It REFUSED the first draft (radius 3 and 6: « $\frac{4}{3} \times 27
= 36$ », « $288\pi \div 2 = 144\pi$ », « $2/3 \times \pi \times 3^3 = 18\pi$ », « $108\pi = 339{,}292\ldots$ », and
$12\pi \approx 37{,}7$, $\pi \times 2^2 \times 12 = 48\pi$ are the bank's): all replaced. Numbers ≥ 100 that the bank
also writes alone (not as a pair): $162$ (the coffret) and $100$ (Théo's wrong value) — kept; replace them if the build's
test counts single numbers. The bank's balls of radius 3, 6, 9, 12, 15 are used nowhere. `world/story.test.js` must
read the same sources again (`storiesOf({ unitOf: 'volume-boule-et-assemblages' })`); a pair that collides at the
build is replaced, and the replacement written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« quatre tiers de pi fois r au cube », « cent
vingt et un virgule cinq pi », « cent quatre-vingt-douze moins neuf pi »); never a question's options; every spoken
sentence on screen; `--count` first, later passes with `--missing`. Recorded CC0 sounds: a thick liquid pour (the
chocolate), a soft plop (a mould full), a taut wire cutting, a mould clack (a piece fitting), a punch pressing; one
`SOURCES.md`. The music is the platform's one (SOUND.md).

## The walk — `apps/web/e2e/chocolate-workshop.mjs`, 1366×768

On the model of the chapter's last walk: real mouse gestures (the cone poured, the two halves joined, the clip dragged
and the loupe dropped, the eight truffles dropped, the wire slid and pressed, the pieces dropped in their moulds, the
hollow lifted out, a piece stacked, a punch pressed); a wrong try first in each place (asserting HIS value stays and
the right one is not on screen); the prediction run then a new case dealt; each copy with one wrong hole, then right;
no formula wider than its card; the map as a teacher and as a student; a place left by the map says nothing more; the
benches moved once each; the last round and the end card. `CW_FROM=<place id>` starts the walk at a place,
`CW_NOVOICE=1` runs it without the voice; `E2E_RESUME=1` checks the resume tape in each place.

## The files

- World: `apps/web/src/lessons/common/gameworld/chocolateWorkshop/` (`ChocolateWorkshop.jsx`, `engine.js`, `art.js` —
  the side views of the six solids, ellipses and dashed hollows —, `field.js` — the volumes, the pour levels in a
  cylinder of height $r$, the tube's graduations and loupe, the wire's snap heights, the fit test of a piece in a mould,
  all exact —, `chocolateWorkshop.css`, `chocolateWorkshop.test.js`, `labs.js` (the four benches), `places/common.js`,
  `places/moules.js`, `places/temperage.js`, `places/guitare.js`, `places/vitrine.js`), prefix `cw` (not `ch`: `.ch-awning`/`.ch-basin` (divisor isles) and `.ch-root` (tunable `chance`) already use `ch-`) (free on
  2026-12-11: `am av bd ck ft hh jd jg lx mw nx ov pr pt rc sb ss sw ts` are taken; check again at the build, other
  designs were being written the same day), on `kit2d/place.js › placeKit` and the kit2d gesture library.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `deck.js`, `deck.test.js`, the pack on
  `chocolate-workshop`. `practice.js`, `evidence.js`, `knowledge.js`, `revision.js` stay, their texts corrected where
  they name the pool (`Le centre aquatique`, « bassin », « bouée », « balise »); the yard's written answers and the
  brevet challenge « La grande bouée du bassin » are rewritten on the workshop's pieces with the numbers above.
  Today's road (`world/places.js`, `world/waves.js` on `tunable-world`) and its test leave once nothing reads them.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs` (`story: true`).

## The risks

1. **The pours must be exact.** The level of a volume $V$ in a cylinder of radius $r$ is $V / (\pi r^2)$: the cone
   stops at exactly one third of $h = r$, the dome at two thirds, the ball spills exactly one third into the second
   cylinder. A test recomputes every drawn level from `field.js`.
2. **The gap of 1,1 cm³ must be SEEN.** On the tube of 0–200 cm³ in 540 px, $1{,}1$ cm³ is 3 px: the loupe (×10,
   $30$ px; ×100 for the tenths) is what shows it, and Inès's ticks must stay distinct from the chocolate's level. Eye on the screenshot.
3. **Story logic of rounding.** $113 < 113{,}097$: the label « environ $113$ cm³ » is a label, never a pour that leaves
   a mould short. The world shows the gap only between a rounded-first total and the level, never « $113$ is not
   enough ».
4. **A fraction typed** ($\frac{2}{3}$, $\frac{4}{3}$) needs the fraction field of the library (numerator, bar,
   denominator); $\frac{4}{6}$ is accepted as equal and rewritten $\frac{2}{3}$.
5. **Side views of 3D solids** must make a dome, a ball, a cylinder and a frustum unmistakable (the ellipse of a flat
   face, the dashed hollow); the beaker trap is lost if it looks like a cylinder by accident. Eye.
6. **Mixed $\pi$ and non-$\pi$** ($192 - 9\pi$, the coffret): the field accepts the rounded value only after the exact
   one is written; « $183\pi$ » is caught by the `pi-partout` family.
7. **Decimals in front of $\pi$** ($4{,}5$ ; $2{,}25$ ; $121{,}5$): the bank's integers (radius 3, 6, 9…) are forbidden
   to this world; the field takes « , » and « . ».

## The adversarial check (2026-12-11)

An independent script (`volume-boule-et-assemblages-check.mjs`, exact fractions in front of $\pi$, 107 lines) recomputed
every number of the corrected page: all agree. **Changed in this page:**

1. Bank collisions replaced: place 2's cone $r = 4$, $h = 3$ ($16\pi \approx 50{,}265 \to 50$, a solution line of the
   bank) → $h = 4{,}5$ ($24\pi \to 75$ ; $75{,}4$; wrong label $72\pi$); « $9\pi$ vaut environ $28{,}3$ » (the bank's
   thimble) → « neuf fois $\pi$ : bien plus que $9$ »; the check-up's cone in a $30\pi$ cylinder (the bank's cornet) →
   $45\pi$, answer $15\pi$, wrong $22{,}5\pi$, $135\pi$.
2. The graduated tube had no range able to hold its own cases ($157$ cm³, $60\pi \approx 188{,}5$, $562{,}5\pi \approx
   1\,767$ against a « 0–120 » of the risks): the tube is $0$–$200$ cm³, and the PRÉVOIR case $562{,}5\pi \to 1\,767$
   (no tube holds it) is replaced by a tablet mould $49\pi \to 154$; the loupe has two levels (×10 units, ×100 tenths),
   as in the library's `h.loupe`.
3. Place 1, goal 2: cylinder A was still full from goal 1 when the ball was poured « into the empty cylinder »: A is now
   emptied first, and B is named.
4. « Le pion » was a cylinder + a cone + a ball in place 3 and a cylinder + a cone in place 4: one pion everywhere,
   with its dimensions, $24\pi + 4\pi + 4{,}5\pi = 32{,}5\pi$; « le sablier » and « la lanterne » of place 3 got their
   dimensions.
5. Copies: « Un dôme est la [[moitié|le tiers…]] » and « Le toit est un [[cône|pyramide…]] » did not read in French
   for every choice (articles moved into the choices); place 3's copy got a third question with a justification, so
   it is a brevet exercise (situation, 1) 2) 3), justify).
6. Place 4, pot à pralines: « the hollow fills with chocolate » is impossible in a mould whose core takes the hollow:
   a wrong total now OVERFLOWS the mould, by the amount it is wrong.
7. Vague gestures made buildable: the two estimates by eye are two buttons (`h.choiceRow`), the pion's « balance of
   levels » became two buttons then both moulds filled side by side; every gesture is named by its library verb; a
   layout per place (scales, positions, snap steps, what is judged) was added; the K.exacte bench's $k$ is bounded
   ($0$–$63$).

**Left to decide (the founder or the build):**

- The truffle (radius $1{,}5$ cm, $4{,}5\pi \approx 14{,}137 \to 14$) is the bank's marble of level 3, answer and all.
  The checker passes; changing it moves the opening ($9$ cm / $3$ cm → $27$), place 2's batch and copy, the coffret
  and the last round. Radius $1{,}5$ is the only small radius whose $\frac{4}{3}r^3$ is a short decimal.
- The single numbers $162$ (coffret) and $100$ (Théo's wrong total) are also written by the bank (alone).
- Place 1's moulds are $192$ px wide: the level of $\frac{1}{3}$ is $32$ px; if it reads small on the screenshot, the
  copper pot leaves and the scale grows to $28$ px per cm.
- `cw` is free on 2026-12-11 (`ch-` is taken by CSS classes); recheck at the build (other designs of the same day).

