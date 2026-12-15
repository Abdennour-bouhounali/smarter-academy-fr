# 2D design — `calculer-un-angle` on its own world « La base nautique » (`sailing-base`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`calculer-un-angle-nums.mjs`, « every line ok »), then checked adversarially the
same day by an independent script (`calculer-un-angle-check.mjs`, « every line ok », the layouts' pixels included);
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lessons built on kit2d — `trouver-le-pgcd` (`gameworld/nestBoxes/`) and `fraction-irreductible`
(`gameworld/muralWall/`) for the places' kit, `kit2d/bench.js` for the windows' benches. The gesture library
(`docs/reports/GESTURE_LIBRARY_DESIGN.md`) did not exist on 2026-12-11: each gesture below is named by what the hand
does, so the coder maps it to the library once it exists.

## The brief — each skill and where it is taught

| Learning point                                                 | Key (id kept)                                      | Place                   |
| -------------------------------------------------------------- | -------------------------------------------------- | ----------------------- |
| P1 — the angle from its cosine, sine or tangent, with the keys | `K.mesure` « la clé de la touche arc »             | 1. Le cerf-volant       |
| P2 — the line chosen from the two known lengths                | `K.ligne` « la clé des deux côtés connus »         | 2. La passerelle du port |
| P3 — the measure rounded to the precision asked                | `K.arrondir` « la clé de l'arrondi »               | 3. Le cap               |

The three keys, their order and their ids stay (`world/yard.js › K` today: `mesure`, `ligne`, `arrondir`; they move to
`world/journey.js › KEYS`, and `lesson.pack.js › coach` keeps `{ P1: 'mesure', P2: 'ligne', P3: 'arrondir' }`). The
modules of `lesson.config.js` keep their ids and numbers (00 to 06); titles and descriptions are rewritten (01 « Le
cerf-volant », 02 « La passerelle du port », 03 « Le cap », 04 « La fiche », 05 « Problème de la leçon » on the gangway,
06 « Évaluation »).

**Why three places, and why rounding has one (A4bis).** Rounding alone does not earn a stage (owner, 2026-12-08). Place
3 is not a rounding stage: its idea is that **no triangle is drawn** — the sea is open, he BUILDS the right triangle
on the chart with a set square — and that the angle found is **used by an instrument** whose precision is fixed (the
compass is graduated in degrees, the autopilot takes tenths). The rounding is the beat that ends it, because that is
where the number is born and where a wrong rounding has a visible cost (the boat passes beside the buoy). The other
two places are one idea each: the quotient gives ONE angle and a key climbs back to it (1); the angle sought decides
the roles of the sides, so the line (2).

**The no-copy test (A4)** — place → unknown → gesture → object:

| Place          | Unknown                                     | Gesture (library name)                                                   | Object of the place                   |
| -------------- | ------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------- |
| Le cerf-volant | the ANGLE a known quotient stands for       | **rotate about a point** (the kite around its stake, snap 1°), **press a key** | the kite, its line, the altimeter, the club's calculator |
| La passerelle du port | the QUOTIENT (which line, which two sides)  | **drag a tag into a slot** (two measures into the fraction), **tap to choose** (the line's name) | the gangway, the tide scale, the deck tape, the hinge's dial |
| Le cap         | the HEADING at the instrument's precision   | **slide and snap along a line** (the set square on the meridian), **type a number**, **drag a needle along a scale** (the compass loupe) | the sea chart, the set square, the compass, the autopilot |

No two rows share an unknown or a gesture. The chapter's older world (« Le parc dans les arbres », kind `slope`)
aimed a ray and answered on steppers: none of these gestures is there. The two other lessons of the chapter are being
designed at the same time by other sessions; their designs must be compared with this table before they are built.

**What the lesson must state (A7), and where it is lived:**

| Definition, word, notation                                     | Lived in                  | Stated in window |
| -------------------------------------------------------------- | ------------------------- | ---------------- |
| one acute angle for one quotient                               | place 1, goal 1           | 1 `K.mesure`     |
| $\arccos$, $\arcsin$, $\arctan$ (also $\cos^{-1}$, $\sin^{-1}$, $\tan^{-1}$), the degree mode | place 1, goal 2 + VARIER | 1 `K.mesure` |
| the roles of the sides change with the angle sought            | place 2, goal 2           | 2 `K.ligne`      |
| the two acute angles add up to $90^\circ$                      | place 2, VARIER           | 2 `K.ligne`      |
| « valeur approchée », the sign $\approx$                       | place 3, goal 1           | 3 `K.arrondir`   |
| « arrondir au degré », « au dixième de degré »                 | place 3, goals 1 and 2    | 3 `K.arrondir`   |
| keep the exact quotient, round at the end                      | place 3, VARIER           | 3 `K.arrondir`   |

« Cap » is a story word (the angle between the north and the boat's route), said and drawn before it is used. Window 1
never says « dixième de degré » (place 3's word): it says « au degré près », known since 6e.

## The story — its own, logical

A seaside sailing base (« la base nautique ») opens its summer season. Lengths are known everywhere — a kite's line, a
gangway's plate, the distances on a sea chart — and every time, someone needs an ANGLE.

- **Zéro** arrives on foot on the beach (the kit's ride ends at the beach's car park; he gets off and walks onto the
  sand). Place 2 is on the harbour: on foot on the quay, then on the pontoon. Place 3 is aboard the base's small
  sailboat: he steps from the pontoon into the cockpit and sits at the tiller, drawn at his standing size, the boat
  drawn big enough for him. No scooter on the beach, the pontoon or the boat.
- **People:** Lou (a teenager of the kite club), Yanis (the kite club's monitor), Mme Kerbrat (the harbour master,
  « la capitaine du port »), Sacha (the sailing monitor), Tom (a trainee of the base, whose mistakes are discussed).
- **Words before the first window:** « altimètre » (shown on the kite, reading its height above the sand), « piquet »,
  « échelle de marée » (the scale painted on the quay wall), « ponton », « passerelle », « cap » (place 3). Each is
  shown on its object before it is used.
- No money, no brand, no price, no betting.

**Used elsewhere, so not here:** deliveries on a cargo bike, food truck, rocket club, snow week, orchard, panoramic
tower, party road, posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest
boxes, school mural, automata museum, pyramids and the Nile, the treetop park (this chapter's old world), a swimming
pool, a school fair, a shared garden, a film club, a juice bar, a canal lock and market, a print workshop, a hike to a
lake, a tower's lifts. **The bank** speaks of ladders, a slide, a road and a path, a roof and a cabin's gable, poles
and their shadows, a footbridge between buildings, masts joined by a cable: none of those objects is used.

## The opening question

**Asked at the start, by instinct, nothing judged:** « La passerelle des visiteurs mesure 6 m. À marée basse, le ponton
est 2,5 m plus bas que le quai. Quel angle la passerelle fait-elle avec le ponton ? » The scene shows the gangway, the
6 m on its plate, the 2,5 m on the tide scale, the angle marked « ? ». Answers (shuffled at display): « environ 25° »,
« environ 38° » (the proportional thought: $\frac{2{,}5}{6}$ of $90^\circ$ is $37{,}5^\circ$), « environ 65° » (the
other acute angle, the one with the wall: $\arccos\frac{2{,}5}{6} \approx 65{,}4^\circ$).

**Proved at the end** as a brevet copy (the last round): $\sin \widehat{QPH} = \dfrac{2{,}5}{6}$, $\widehat{QPH} =
\arcsin\left(\dfrac{2{,}5}{6}\right) \approx 24{,}6^\circ$, about $25^\circ$ — under the port's limit of $30^\circ$.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; the place is the whole scene (sky to the top
  bar, sand, sea or chart under the console); decor pale (sand, sea and sky tints above 60 % lightness), the handles,
  the triangles' sides and the numbers in brand blue and the roles' three colours.
- The formula line is at the top, centred, in KaTeX; it follows the hand live (« $\sin \alpha = \dfrac{10}{20} = 0{,}5$ »).
- **The world judges.** What he sets is PLAYED: the kite flies to the angle the calculator gave, the gangway is
  drawn at the angle his quotient gives, the boat sails his heading. What he set stays on screen.
- **The calculator is a real one.** It has the six keys $\sin$, $\cos$, $\tan$, $\sin^{-1}$, $\cos^{-1}$, $\tan^{-1}$
  (the second ones labelled « arcsin », « arccos », « arctan » under them), a DEG / RAD mode, and it shows
  « Erreur » for $\arcsin$ or $\arccos$ of a number above 1. Its display is cut at six decimals (« 20,487315… »), as
  today's `yard.js › display`.
- A number is typed (caret, « ⌨ tape le nombre »); the longest typed answer is « 24,4 » (four presses). A wrong answer
  keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A prediction is run, then a
  new case is dealt. Choices are shuffled at display.
- Every drag snaps strongly (the kite at each whole degree, a tag to the nearest slot, the set square to the grid's
  kilometres); a click on the target is the alternative; a refused piece glides back. No fine motor skill is the
  obstacle.
- **No line of a copy prints the answer of another hole**; the same number asked twice is a hole twice (none is). A
  test checks it for the four copies.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- One unknown per place: the ANGLE (1), the QUOTIENT (2), the HEADING at the instrument's precision (3).

## Place 1 — « Le cerf-volant » (`cerfvolant`, module 1, key `K.mesure`)

**The unknown:** the angle a known quotient stands for.

**The scene:** the beach, full width; the sea at the back, the sand in front. A kite is tied by its line to a
**piquet** planted in the sand (the line starts at sand level, so the triangle is exact: stake, kite, the point of the
sand right under the kite). The line's reel counter shows its length; the kite carries an **altimètre** that reads its
height above the sand; a **protractor** lies on the sand at the stake. Later Yanis holds a **décamètre** from the stake
to the point under the kite. The club's calculator lies on a beach towel.
**Layout:** the stake at (160, 640) of the scene; the line is always drawn 480 px long whatever its length (a scale bar
under the stake, « 10 m », follows each kite), so at $90^\circ$ the kite tops at $y = 160$, under the formula line;
the calculator (≈ 220 × 300 px) on its towel at the bottom right, its keys at least 44 px; the altimeter's reading
beside the kite, the décamètre's on the sand, the protractor's on the stake. The kite is grabbed anywhere within
60 px of it; the angle is the pointer's angle about the stake, clamped to $[0^\circ ; 90^\circ]$, rounded to the
whole degree.

**Objects and gestures:**

- the kite — **rotate about a point**: he grabs it anywhere and turns it around the stake; the line stays tight (its
  length fixed), the kite snaps at each whole degree; the altimeter reads $L \sin \alpha$ live, the protractor the
  angle, the décamètre $L \cos \alpha$ when it is out;
- the calculator's keys — **press a key**: the key he presses is played on the number on its screen;
- the mode key DEG / RAD — **toggle** (VARIER only).

**VIVRE, goal 1 — « Le même angle ».** Lou: « Ma ligne fait 20 m. Mon altimètre doit lire 10 m pour le concours de
figures. Mets mon cerf-volant à 10 m ! » He turns the kite; at 10,0 m the protractor reads $30^\circ$; Lou thanks him.
Yanis lets out his kite: « La mienne fait 30 m. Je veux 15 m. » He turns it: $30^\circ$ again. The top line writes
« $\dfrac{10}{20} = 0{,}5$ » and « $\dfrac{15}{30} = 0{,}5$ ». Then Lou: « Et pour 15 m avec MA ligne, c'est 45° ? »
— he turns Lou's kite to $45^\circ$: the altimeter reads 14,1 m, not 15; at $60^\circ$ it reads 17,3 m. The angle is
not proportional to the height.

- He stops at the wrong height: the kite stays there, Lou: « L'altimètre lit 12,9 m : il me faut 10 m. »

**VIVRE, goal 2 — « La touche qui remonte ».** Yanis: « Par essais, c'est long. Ma calculatrice sait remonter d'un
quotient à l'angle. » A new kite: line 20 m, altimeter 7 m. The quotient is written on the calculator's screen
(« 0,35 », he typed it from $\dfrac{7}{20}$ — first the fraction's two numbers are dragged from the reel and the
altimeter into the calculator's fraction, then « = »). He presses a key; the kite flies to what the calculator says.

- $\sin$: the calculator shows 0,0061…: « Ce nombre est un quotient, pas un angle : le cerf-volant serait couché sur
  le sable. La touche $\sin$ part d'un angle. » (family `touche`)
- $\cos^{-1}$: the kite flies to $69{,}5^\circ$: « À $69{,}5^\circ$, l'altimètre lirait 18,7 m, pas 7 m. »
- $\tan^{-1}$: the kite flies to $19{,}3^\circ$: « L'altimètre lirait 6,6 m, pas 7 m : la tangente ne compare pas la
  hauteur à la ligne. »
- $\sin^{-1}$: 20,487315… — the kite flies there, the altimeter reads 7,0 m.
- Two more kites, one per key: line 25 m and décamètre 21 m ($\cos^{-1}(0{,}84) = 32{,}9^\circ$; $\sin^{-1}$ would
  leave the point under the kite 13,6 m from the stake, not 21), altimeter 9 m and décamètre 16 m (no line counter on
  this one: $\tan^{-1}\left(\dfrac{9}{16}\right) = 29{,}4^\circ$; the quotient upside down, $\dfrac{16}{9}$, gives
  $60{,}6^\circ$: « À $60{,}6^\circ$, l'altimètre lirait 28,4 m, pas 9 m. »).

**DIRE**

1. « 20 m et 10 m, 30 m et 15 m : pourquoi le même angle ? » Right: « Le même quotient : $\dfrac{10}{20} =
   \dfrac{15}{30} = 0{,}5$. » Wrong: « La même différence. » (« $20 - 10 = 10$ et $30 - 15 = 15$ : les différences ne
   sont pas les mêmes. »), « Le même vent. » (« Le vent ne change pas l'altimètre : la ligne et la hauteur le font. »).
2. « Pour remonter du quotient à l'angle, quelle touche ? » Right: « $\sin^{-1}$ : elle part d'un quotient et donne un
   angle. » Wrong: « $\sin$ : elle donne l'angle. » (« $\sin$ a donné 0,0061 : un quotient. »), « On multiplie le
   quotient par 90. » (« $0{,}5 \times 90 = 45$, et le cerf-volant de Lou était à $30^\circ$. », family `proportion`).

**PRÉVOIR.** « Ligne de 40 m, altimètre 26 m. Quel angle, au degré près ? » He types; HIS angle is flown first (at
$45^\circ$ the altimeter would read 28,3 m, at $40^\circ$ 25,7 m), then the calculator's ($\sin^{-1}(0{,}65) =
40{,}54\ldots$, 41). Cases dealt after it: line 24 m, décamètre 14 m → 54 ; altimeter 9 m, décamètre 20 m → 24 ;
line 50 m, altimeter 18 m → 21. « Pourquoi ? » after the first: « Le sinus de mon angle vaut 0,65. »

**VARIER**

- **The reverse, without the calculator:** two kites, sines 0,35 and 0,7: « Lequel vole le plus haut en angle ? Le
  double ? » He turns both: $20{,}5^\circ$ and $44{,}4^\circ$ — the larger quotient, the larger angle, never the double
  ($41{,}0$).
- **The trap — the radian mode:** Tom's calculator shows 0,357571 for $\sin^{-1}(0{,}35)$; the kite almost lies on the
  sand. He finds the DEG / RAD key and puts it on DEG: 20,487315… « La calculatrice doit être en degrés. » (family
  `radian`)
- **Tom's mistake:** Tom typed $\sin^{-1}\left(\dfrac{20}{7}\right)$: « Erreur ». « Qu'a-t-il fait ? » Right: « Il a
  renversé le quotient : un sinus ne dépasse jamais 1. » Wrong: « La calculatrice est en panne. » (« Avec $\dfrac{7}{20}$,
  elle répond. »), « Il fallait $\cos^{-1}$. » (« $\cos^{-1}$ refuse aussi un nombre plus grand que 1. »). Then he
  corrects Tom's fraction by dragging 7 and 20 to their places. (family `renverse`)

**ÉCRIRE — the copy.** « Le cerf-volant de Lou est attaché à un piquet par une ligne tendue de 32 m. Son altimètre
indique 12 m. On note $\alpha$ l'angle de la ligne avec le sable. 1) Quel quotient de $\alpha$ ces deux longueurs
donnent-elles ? 2) Calcule $\alpha$, arrondi au degré. »

- « La hauteur est le côté [[opposé|adjacent]] de $\alpha$, la ligne est l'hypoténuse : j'écris [[le sinus|le cosinus|la tangente]]. »
- « $\dfrac{12}{32} =$ [[0,375]], je tape [[arcsin|sin|arccos]]. »
- « La ligne fait environ [[22]] ° avec le sable. »

## Place 2 — « La passerelle du port » (`passerelle`, module 2, key `K.ligne`)

**The unknown:** the quotient — which line, from which two sides — for THE angle asked.

**The scene:** the harbour, full width. The quay wall on the left, with its **échelle de marée** painted in metres; a
floating **ponton** on the water at its foot, which rises and falls with the tide (the tide runs over the morning); the
**passerelle** hinged on the quay at Q, its foot P rolling on the pontoon's deck. H is the point of the deck against the
wall: the triangle $QHP$ is right-angled at H, drawn in its true shape at 50 px per metre: the hinge Q at (150, 300)
of the scene, the wall going down from it, H at $300 + 50 \times QH$ px (at most 500 px for a 4 m drop), P to the right
(at most $x = 612$ for the 10 m gangway); the tallest ghost (6,7 m above the morning deck) tops at $y \approx 71$, the
longest ghost hanging from the hinge ends at $y \approx 634$ — all inside the 712 px. Three measuring things carry
the lengths: the gangway's **plate** ($QP$), the **échelle de marée** ($QH$, the drop), a **tape painted on the deck**
($HP$, the run). At the hinge, a **dial** shows the angle the gangway makes with the wall. Mme Kerbrat's console is on
the quay.

**Objects and gestures:**

- the two known measures, each a tag on its object — **drag a tag into a slot**: the tag leaves the plate, the scale or
  the deck and goes into the fraction's numerator or denominator; while he drags, the side it measures glows;
- the fraction's name ($\cos$, $\sin$, $\tan$) — **tap to choose**;
- the asked angle — marked by an arc at P or at Q; in VARIER and in the bench he **taps a corner** to move it;
- « Poser ▸ » — the calculator's arc key of HIS line is played on HIS fraction (the key is place 1's, known), and a
  **ghost gangway** is drawn at that angle from the asked corner with the known length: it lands on the hinge, or it
  does not.

**VIVRE, goal 1 — « L'angle avec le ponton ».** Mme Kerbrat: « Pour le registre du port, il me faut l'angle de la
passerelle avec le ponton. » The gangway A, plate 7 m.

- Morning: the tide scale reads 2,1 m. He builds $\sin = \dfrac{2{,}1}{7}$: the ghost lands on the hinge, the dial
  reads $17{,}5^\circ$ at P. With $\cos = \dfrac{2{,}1}{7}$ the ghost climbs to 6,7 m above the deck: « Ta passerelle
  monterait à 6,7 m : le quai n'est qu'à 2,1 m au-dessus du ponton. » With $\tan = \dfrac{2{,}1}{7}$ the ghost's top
  stops at 2,0 m: « Elle s'arrête 9 cm sous le quai : la tangente compare la hauteur à la longueur sur le pont, pas à
  la passerelle. »
- Noon (a boat moored against the wall hides the tide scale): the deck tape reads 6,3 m. $\cos = \dfrac{6{,}3}{7}$ →
  $25{,}8^\circ$. With $\sin = \dfrac{6{,}3}{7}$ the ghost climbs to 6,3 m: « Tu as mis la longueur du pont en face
  de l'angle. »
- Gangway B (its plate is worn, no length): scale 1,6 m and deck 4,8 m: $\tan = \dfrac{1{,}6}{4{,}8}$ → $18{,}4^\circ$.
  A fraction with the plate's length is refused: the plate shows « ? » — « Cette longueur, personne ne la connaît. »
  (family `ligne`)

**VIVRE, goal 2 — « L'angle avec le mur ».** Mme Kerbrat: « Le serrurier règle le cadran de la charnière : il lui faut
l'angle avec le MUR. » The arc moves to Q; the same three cases, the same tags. The roles' colours change on the sides
as the arc moves: the drop $[QH]$, opposite at P, now touches the angle: it is adjacent. $\cos = \dfrac{2{,}1}{7}$ →
$72{,}5^\circ$; $\sin = \dfrac{6{,}3}{7}$ → $64{,}2^\circ$; $\tan = \dfrac{4{,}8}{1{,}6}$ → $71{,}6^\circ$. The
fraction he built for P, laid again, is played at Q: its ghost hangs from the hinge and misses the pontoon (family
`role`).

**DIRE**

1. « Pour l'angle avec le ponton, la hauteur lue sur l'échelle est… » Right: « le côté opposé : elle ne touche pas
   P. » Wrong: « le côté adjacent » (« Le côté adjacent touche P : c'est la longueur sur le pont. »), « l'hypoténuse »
   (« L'hypoténuse fait face à l'angle droit : c'est la passerelle. »).
2. « Pour l'angle avec le mur, la même hauteur a donné un cosinus. Pourquoi ? » Right: « Elle touche maintenant
   l'angle : elle est devenue adjacente. » Wrong: « L'angle est plus grand. » (« La taille de l'angle ne choisit pas le
   quotient. »), « L'hypoténuse a changé. » (« La passerelle fait toujours face à l'angle droit. »).

**PRÉVOIR.** By eye first: « Laquelle des trois touches ? » (shuffled names), then the angle typed, au degré près.
Gangway C: plate 8 m, deck 6,8 m, angle at the pontoon → $\cos$, $31{,}79\ldots$, 32; the ghost is drawn at HIS angle
then at the calculator's. Then « Et l'angle avec le mur ? » — 58, typed WITHOUT the calculator. Cases dealt after it:
plate 10 m, scale 3,8 m, at the pontoon → 22 ; deck 5 m, scale 2 m, at the wall → 68 ; plate 7,5 m, scale 1,8 m, at
the wall → 76.

**VARIER**

- **The reverse:** the dial of gangway D reads $26{,}4^\circ$ at the pontoon: « Et avec le mur ? » He types
  $63{,}6$ without a key: the dial turns. « Les deux angles aigus font $90^\circ$ à eux deux. »
- **The trap — three lengths known:** gangway E: plate 6,15 m, scale 1,35 m, deck 6 m. Tom: « Il faut les trois
  longueurs, et je ne sais pas laquelle prendre. » He builds any of the three fractions: every ghost lands on the hinge
  at $12{,}7^\circ$. « Deux côtés suffisent ; avec trois, les trois quotients donnent le même angle. »
- **Tom's mistake:** for the angle with the wall, Tom wrote $\sin \widehat{PQH} = \dfrac{2{,}1}{7}$. « Qu'a-t-il
  fait ? » Right: « Il a nommé les côtés pour l'autre angle. » Wrong: « Il a renversé le quotient. » (« $\dfrac{2{,}1}{7}$
  est plus petit que 1. »), « Rien. » (« Son calcul donne $17{,}5^\circ$ : c'est l'angle avec le ponton. »). Then he
  taps the name and changes Tom's $\sin$ into $\cos$.

**ÉCRIRE — the copy.** « Sur le ponton F, la passerelle $[QP]$ mesure 7,5 m ; à marée basse, son pied P est à 6,6 m
du mur, au point H du ponton. Le triangle $QHP$ est rectangle en H. 1) Calcule l'angle $\widehat{QPH}$ que la passerelle
fait avec le ponton, arrondi au degré. 2) Déduis-en l'angle $\widehat{PQH}$ qu'elle fait avec le mur. »

- « Pour $\widehat{QPH}$, $[PH]$ est le côté [[adjacent|opposé]] : j'écris [[le cosinus|le sinus|la tangente]]. »
- « $\widehat{QPH} \approx$ [[28]] °. »
- « Les deux angles aigus font $90^\circ$ : $\widehat{PQH} \approx$ [[62]] °. »

## Place 3 — « Le cap » (`cap`, module 3, key `K.arrondir`)

**The unknown:** the heading, at the precision of the instrument that will steer it.

**The scene:** Zéro steps from the pontoon into the base's small sailboat and sits at the tiller. Then the camera rises:
the sea seen from above IS the chart — pale blue water, a grid of 1 km squares, **orthonormal** (52 px per km on both
axes, 0 to 14 km east = 728 px, 0 to 12 km north = 624 px, under the formula line), the north up, the port O at the
bottom left, its **méridien** (the dashed
north line through O). Buoys float on the chart. On the chart the boat is a brand-blue boat marker (≈ 28 px, its bow on the heading); Zéro
is NOT drawn on it (he would be tiny): he sits at the tiller in the cockpit column, the 232 px right of the chart,
drawn big, with the **compas** (a compass rose) and the **pilote automatique**'s screen beside him. A **set square** (« équerre ») and a pair of
**dividers** (« compas à pointes sèches ») lie on the chart's edge. The boat sails on the chart itself: the drawing of
the route and the place it reaches are the world's judgement.

**Objects and gestures:**

- the set square — **slide and snap along a line**: one leg on the meridian, it slides along it and snaps at each
  kilometre AND at the height of the buoy asked (strongly, within 0,3 km: the dividers' buoy 10 km from O is 9,075 km
  north); when its other leg passes through the buoy, the right triangle $OHB$ lights up (H on the meridian), its
  two legs reading their kilometres on the grid; a click on the meridian at the buoy's height is the alternative;
- the dividers — **drag two points** (goal 2): their tips from O to the buoy, the distance read on the chart's scale;
- the heading — **type a number** into the compass (degree) or the autopilot (tenth);
- the compass loupe — **drag a needle along a scale**: the ring between two whole degrees, magnified 50 times, its
  tenths marked; the calculator's exact value is a fine red needle, his heading a blue mark.

**VIVRE, goal 1 — « Le cap au degré ».** Sacha: « La bouée jaune. Le compas du bateau est gradué en degrés : donne-moi
le cap. » No triangle is drawn. He slides the set square up the meridian: at 7 km its leg passes through the buoy, the
triangle lights: $OH = 7$ km, $HB = 3$ km. He builds the quotient (place 2's gesture, the tags from the grid): $\tan
\widehat{HOB} = \dfrac{3}{7}$; the calculator shows 23,198590… The compass takes whole degrees: he types the heading.
The boat sails 7,6 km on the chart; at the buoy a loupe opens on the arrival.

- 23: the boat passes 26 m from the buoy, inside its 70 m circle: Sacha catches it. « Cap $23^\circ$ : bouée
  touchée. »
- 24: it passes 107 m beside it. 22: 159 m. « Tu es passé à 107 m de la bouée. » The loupe of the compass opens:
  the red needle at 23,198…, his blue mark at 24: he sees which whole degree is nearer.
- 23,2: the compass refuses: « Le compas est gradué en degrés : un nombre entier. »

**VIVRE, goal 2 — « Le cap au dixième ».** Sacha: « Pour l'île du large, on passe en pilote automatique : il prend un
chiffre après la virgule. » The far buoy is 5 km east and 11 km north: $\tan \widehat{HOB} = \dfrac{5}{11}$, the display
24,443955… He types the heading for the autopilot.

- 24,4: the loupe shows the needle 0,044 from 24,4 and 0,056 from 24,5; the boat sails 12,1 km and touches the buoy.
- 24,5: the boat touches it too — the world does not catch this one by the miss, so the loupe judges: « Ton repère est
  à 0,056 de l'aiguille : plus d'un demi-dixième, ce n'est pas le repère le plus proche. » (family `couper` turned around: he went up when the
  next digit was 4)
- 24: « Le pilote attend le dixième » — and at 24° the boat passes 94 m beside the buoy.
- 24,44: « Le pilote prend un seul chiffre après la virgule. »
- Then the dividers: two more buoys given by their distance from O and ONE offset (the chart's dividers measure the
  crossing): 10 km and 4,2 km east → $\sin$, 24,834587…, 24,8 ; 11 km and 9,5 km north → $\cos$, 30,272641…, 30,3.
  (Here P2 is used again; the evidence it gives is `ligne`'s form `choose`.)

**DIRE**

1. « Le compas, au degré : pourquoi 23 et pas 24 ? » Right: « Le chiffre des dixièmes est 1 : 23,19… est plus près
   de 23. » Wrong: « On prend toujours le degré au-dessus. » (« Ton bateau à $24^\circ$ est passé à 107 m. »), « On
   coupe après la virgule. » (« Couper donne 23 ici par chance : le chiffre qui suit décide, pas la virgule. »).
2. « Au dixième, quel chiffre décide ? » Right: « Celui des centièmes. » Wrong: « Celui des dixièmes. » (« Le
   dixième est le chiffre que l'on garde. »), « Le dernier chiffre affiché. » (« On regarde le chiffre juste après
   celui que l'on garde. »).

**PRÉVOIR.** By eye first: « Le cap sera plus près de $30^\circ$ ou de $60^\circ$ ? » (the buoy at 7 km east and 6 km
north, beyond the diagonal: more than $45^\circ$), then the heading typed, au degré: $\tan = \dfrac{7}{6}$ →
49,398705… → 49. HIS heading is sailed first, then the exact one. Cases dealt after it (each a set square to place
first): $(2 ; 7)$ → 16 ; $(8 ; 5)$ → 58 ; $(5 ; 9)$ → 29.

**VARIER**

- **The trap — rounding too early:** Tom rounds the tangent first: $\dfrac{3}{7} \approx 0{,}4$, then $\tan^{-1}(0{,}4)
  = 21{,}8^\circ$, cap 22. His boat is sailed: it passes 159 m from the yellow buoy. « Qu'a-t-il fait ? » Right: « Il a
  arrondi le quotient avant de remonter à l'angle. » Wrong: « Il a pris la mauvaise touche. » (« $\tan^{-1}$ est la
  bonne touche pour $\dfrac{3}{7}$. »), « Il a mal arrondi le cap. » (« 21,8 donne bien 22 : c'est avant qu'il s'est
  trompé. »). (family `arrondi-tot`)
- **Tom cuts:** the red buoy 8,9 km east and 11 km north, display 38,976007… Tom types 38. The boat passes 241 m
  beside the buoy. He names it: « Il a coupé au lieu d'arrondir », then types 39: 6 m. (family `couper`)
- **The reverse:** « Le compas indique $31^\circ$. Quels caps exacts peuvent donner $31^\circ$ ? » He drags the red
  needle on the loupe to the two edges where the blue mark changes: $30{,}5$ included, $31{,}5$ excluded.

**ÉCRIRE — the copy.** « Le voilier part du port O vers une bouée B située 3,5 km à l'est et 8 km au nord du port. H
est le point situé 8 km au nord de O : le triangle $OHB$ est rectangle en H. 1) Calcule le cap $\widehat{HOB}$ arrondi au
dixième de degré, pour le pilote automatique. 2) Donne-le arrondi au degré, pour le compas. »

- « $[HB]$ est le côté [[opposé|adjacent]] du cap, $[OH]$ le côté [[adjacent|opposé]] : j'écris [[la tangente|le sinus|le cosinus]]. »
- « Au dixième de degré, le cap est [[23,6]] °. »
- « Au degré, le compas indique [[24]] °. »

## The windows — the three keys, each with its bench

Each window opens after its place (« J'ai compris ▶ »), voice and text on the left half, the BENCH on the right
half (≈ 770 × 620 px, `kit2d/bench.js`, prefix `bn`): the lesson's own object moved by hand, the rule's formula
following live at its top. A bench only shows: it never marks him, it is never on the resume tape. Wording: today's
`yard.js › steps[k1..k3].lesson.blocks` and `world/knowledge.js`, shortened to a card of four lines at most.

| Key          | Formula                                                                                                  | Trap                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `K.mesure`   | $\sin \alpha = \dfrac{10}{20} = 0{,}5$ and $\alpha = \arcsin(0{,}5) = 30^\circ$                         | $\sin(0{,}5) \approx 0{,}0087$: the $\sin$ key starts from an angle |
| `K.ligne`    | $\sin \widehat{QPH} = \dfrac{QH}{QP} = \dfrac{2{,}1}{7}$ and $\cos \widehat{PQH} = \dfrac{QH}{QP}$       | the sides named for the other acute angle                     |
| `K.arrondir` | $\widehat{HOB} \approx 23{,}198\,590^\circ$: $\approx 23^\circ$ au degré, $\approx 23{,}2^\circ$ au dixième | rounding the quotient first; cutting the display               |

**Window 1 — « Remonter à l'angle » (`K.mesure`).** Idea: « À chaque cosinus, sinus ou tangente correspond un seul
angle aigu. » Method: (1) j'écris le quotient des deux longueurs ; (2) la touche $\sin^{-1}$, $\cos^{-1}$ ou
$\tan^{-1}$ — arcsin, arccos, arctan — remonte du quotient à l'angle ; (3) la calculatrice est en degrés. Au brevet:
« Calcule la mesure de l'angle, arrondie au degré. »
**Bench « le cerf-volant » (kind `kite`):** the kite on its stake, the line length typed (10 to 60 m), the kite turned
by hand around the stake (snap 1°), the altimeter and the décamètre live; a drawn calculator under it: he types a
number and presses one of its six keys, and the kite flies to the result when it is an angle (a quotient result is
printed and the kite lies on the sand; « Erreur » above 1). Formula on top: « $\sin \alpha = \dfrac{h}{L}$ » with his
numbers. Ready cases: « 0,5 et $\sin^{-1}$ » (30°) · « 0,5 et $\cos^{-1}$ » (60°) · « 1 et $\tan^{-1}$ » (45°) · the
trap « 0,5 et $\sin$ » (0,0087) · « 1,2 et $\sin^{-1}$ » (Erreur). Challenges: « Avec $\sin^{-1}$, fais voler le
cerf-volant au-dessus de $60^\circ$. » (a quotient above 0,866) · « Deux lignes différentes, le même angle. »

**Window 2 — « Choisir le quotient » (`K.ligne`).** Idea: « Pour l'angle cherché, je nomme les deux côtés connus :
ils désignent le quotient. » Method: adjacent et hypoténuse : le cosinus ; opposé et hypoténuse : le sinus ; opposé et
adjacent : la tangente. Remark: « Les deux angles aigus font $90^\circ$ à eux deux. » Au brevet: « Quel quotient
permet de calculer cet angle ? »
**Bench « la passerelle » (kind `gangway`):** the gangway on its tide: he drags the pontoon up or down (the drop from
0,5 to 4 m, the gangway's length typed), taps P or Q to move the asked angle — the three sides change colour with
their roles live —, and taps two sides as « connus »: the fraction writes itself with its name, then the angle. Ready
cases: « au ponton : hauteur et passerelle » ($\sin$) · « au mur : hauteur et passerelle » ($\cos$, the trap: the same
two sides, the other quotient) · « au ponton : hauteur et pont » ($\tan$) · « les trois connus » (the three quotients,
one angle). Challenges: « Fais écrire la tangente pour l'angle avec le mur. » · « Trouve une marée où l'angle avec le
ponton dépasse $30^\circ$. »

**Window 3 — « Arrondir la mesure » (`K.arrondir`).** Vocabulary: « La calculatrice donne une valeur approchée de
l'angle ; on l'écrit avec $\approx$. » Method: « Au degré, je regarde le chiffre des dixièmes ; au dixième de degré,
celui des centièmes : de 0 à 4 je garde, de 5 à 9 je monte. » Remark: « Je garde le quotient exact dans la
calculatrice : je n'arrondis qu'à la fin. » Au brevet: « Arrondir au degré / au dixième de degré. »
**Bench « le compas » (kind `compass`):** above, the loupe of the compass ring between two whole degrees, tenths
marked, the red needle at the exact value; a precision switch (« au degré » / « au dixième »); he types the display or
drags the needle, then drags his blue mark or types his value: the two distances to the neighbours are written.
Below, the small chart: the buoy at 10 km, the route of the exact cap and of HIS cap, the miss in metres. Ready
cases: « 23,198590… au degré » · « 24,443955… au dixième » · the trap « 38,976007… coupé » (38: 241 m) · the trap
« $\dfrac{3}{7}$ arrondi à 0,4 d'abord » (21,8°). Challenges: « Trouve un affichage qui donne $25^\circ$ au degré et
$24{,}5^\circ$ au dixième. » (from 24,5 to just under 24,55) · « Place l'aiguille sur tous les caps qui donnent
$31^\circ$. »

**Mistake families** (named in `story.js`, one repair sentence each): `touche` (the direct key on a quotient),
`proportion` (the angle taken proportional to the quotient, or the quotient read as degrees), `renverse` (the quotient
upside down; above 1, « Erreur »), `radian` (the calculator not in degrees), `role` (the sides named for the other
angle), `ligne` (a quotient with a length nobody knows), `couper` (the display cut, or the wrong neighbour),
`arrondi-tot` (the quotient rounded before the key). The second of a family since the last repair opens a short repair
on his own numbers: for `touche`, the calculator plays « angle → $\sin$ → quotient » then « quotient → $\sin^{-1}$ →
angle » on his kite and he chooses the arrow; for `role`, he taps the two sides that TOUCH the asked angle. The other
families keep their sentence (`Planned`: their gestures).

## The check-up — knowledge only, easy first, no clock, never evidence

« Pour un angle aigu d'un triangle rectangle, le côté qui lui fait face s'appelle… » (le côté opposé ; wrong le côté
adjacent, l'hypoténuse) · « Le quotient du côté opposé par le côté adjacent est… » (la tangente ; wrong le sinus, le
cosinus) · « Le triangle $EFG$ est rectangle en $F$. $\cos \widehat{FEG}$ est égal à… » ($\dfrac{EF}{EG}$ ; wrong
$\dfrac{FG}{EG}$, $\dfrac{FG}{EF}$) · « Côté opposé 3 cm, hypoténuse 6 cm : le sinus vaut… » ($0{,}5$ ; wrong $2$,
$0{,}3$) · « $7{,}38$ arrondi au dixième donne… » ($7{,}4$ ; wrong $7{,}3$, $7$). Each wrong answer says what is wrong
with it (today's `yard.js › NO`, reused). Topics: « Cosinus, sinus et tangente d'un angle » (a link: the 3e lesson
exists), « Arrondir un nombre décimal » (a name: no lesson of the platform teaches it alone).

## The last round

1. **The parcel run — five questions:** $\arcsin(0{,}5)$ (30° ; wrong 60°, 0,0087) · « côté opposé et côté adjacent
   connus : quel quotient ? » (la tangente ; wrong le sinus, le cosinus) · « $47{,}38^\circ$ arrondi au degré » (47° ;
   wrong 48°, 47,4°) · « $\tan \alpha = 1$ » (45° ; wrong 90°, 1°) · « $ABC$ rectangle en $B$, $AB = 4$ cm, $BC = 11$ cm :
   $\widehat{BAC}$ au degré » (70° ; wrong 20°, the other angle ; 21°, $\arcsin\frac{4}{11}$).
2. **The sort — four notebooks**, two trays (« je cherche un angle : une touche arc », « je cherche une longueur :
   une touche directe »): a 28 m kite line at $40^\circ$, its height (length, 18,0 m) · a 26 m kite line, its altimeter
   at 11 m, the line's angle (angle, 25°) · a gangway that must make $20^\circ$ with a pontoon 1,5 m below the quay, its
   length (length, 4,39 m) · a buoy 3 km east and 11 km north, the heading (angle, 15°). The sort only decides; the
   length's calculation is the previous lesson's.
3. **The opening problem as a brevet copy:** « La passerelle des visiteurs $[QP]$ mesure 6 m. À marée basse, le ponton
   est 2,5 m plus bas que le quai : $QH = 2{,}5$ m, et le triangle $QHP$ est rectangle en H. Le port demande que la
   passerelle fasse avec le ponton un angle d'au plus $30^\circ$. 1) Quel quotient de l'angle $\widehat{QPH}$ ces deux
   longueurs donnent-elles ? 2) Calcule cet angle au dixième de degré, puis au degré. 3) La passerelle respecte-t-elle
   la règle ? »

   - « $[QH]$ est le côté [[opposé|adjacent]] de $\widehat{QPH}$, $[QP]$ l'hypoténuse : j'écris [[le sinus|le cosinus|la tangente]]. »
   - « $\widehat{QPH} \approx$ [[24,6]] ° au dixième, soit [[25]] ° au degré. »
   - « L'angle est [[inférieur|supérieur]] à $30^\circ$ : la passerelle est [[réglementaire|trop raide]]. »

**End card:** his opening answer beside the proved one, « environ $25^\circ$ ».

## The numbers — all recomputed

Script: `/tmp/claude-1000/s/455746684049/scratchpad/design-all/calculer-un-angle-nums.mjs` (displays cut at six
decimals; a rounding within 0,04 of a half is refused, the bank's rule).

- **Opening:** $\arcsin\frac{2{,}5}{6} = 24{,}624318°$ → 24,6 / 25 ; $\frac{2{,}5}{6} \times 90 = 37{,}5$ ; $\arccos\frac{2{,}5}{6} = 65{,}38°$.
- **Kite:** $\frac{10}{20} = \frac{15}{30} = 0{,}5$ → 30° ; at 45° a 20 m line reads 14,1 m, at 60° 17,3 m ·
  $\sin^{-1} 0{,}35 = 20{,}487315°$ ; $\sin(0{,}35°) = 0{,}0061$ ; $\cos^{-1} 0{,}35 = 69{,}5°$ (altimeter 18,7) ;
  $\tan^{-1} 0{,}35 = 19{,}3°$ (6,6) ; in radians 0,357571 · $\cos^{-1} 0{,}84 = 32{,}86°$ ($\sin^{-1}$: 57,1°, 13,6 m)
  · $\tan^{-1}\frac{9}{16} = 29{,}36°$ (inverted 60,6°, altimeter $16 \times \frac{16}{9} = 28{,}4$ m) · PRÉVOIR $\frac{26}{40}$ → 40,54 → 41 (45° → 28,3 m,
  40° → 25,7 m) ; $\frac{14}{24}$ → 54,31 → 54 ; $\frac{9}{20}$ → 24,23 → 24 ; $\frac{18}{50}$ → 21,10 → 21 ·
  sines 0,35 → 20,5°, 0,7 → 44,4° (not 41,0) · copy $\frac{12}{32} = 0{,}375$ → 22,02 → 22.
- **Gangway** (right angle at H): $\frac{2{,}1}{7}$ → 17,46 at P, 72,54 at Q ; $\frac{6{,}3}{7}$ → 25,84 at P,
  64,16 at Q ; $\frac{1{,}6}{4{,}8}$ → 18,43 at P, 71,57 at Q ; ghosts: 6,7 m, 2,01 m (9 cm under the quay), 6,3 m · PRÉVOIR
  $\frac{6{,}8}{8}$ → 31,79 → 32, wall 58 ; $\frac{3{,}8}{10}$ → 22,33 → 22 ; $\frac{5}{2}$ → 68,20 → 68 ;
  $\frac{1{,}8}{7{,}5}$ → 76,11 → 76 · $26{,}4 + 63{,}6 = 90$ · three lengths $1{,}35^2 + 6^2 = 6{,}15^2$ → 12,68 by
  the three quotients · copy $\frac{6{,}6}{7{,}5} = 0{,}88$ → 28,36 → 28, wall 61,64 → 62.
- **Heading** (cap from north, $\tan = \frac{east}{north}$, miss $= D \sin|\Delta|$, buoy circle 70 m):
  $(3 ; 7)$ → 23,198590…, 7,616 km: 22° 159 m, 23° 26 m, 24° 107 m · $\tan^{-1} 0{,}4 = 21{,}8°$ → 22 → 159 m ·
  $(5 ; 11)$ → 24,443955…, 12,083 km: 24,4 → 9,3 m, 24 → 94 m ; 0,044 / 0,056 · dividers $\frac{4{,}2}{10}$ (sin)
  → 24,834587 → 24,8 / 25 ; $\frac{9{,}5}{11}$ (cos) → 30,272641 → 30,3 · PRÉVOIR $(7 ; 6)$ → 49,40 → 49 (64 m ;
  48° 225 m, 50° 97 m) ; $(2 ; 7)$ → 15,95 → 16 ; $(8 ; 5)$ → 57,99 → 58 ; $(5 ; 9)$ → 29,05 → 29 ; $(2 ; 9)$ →
  12,53 refused as doubtful · Tom cuts $(8{,}9 ; 11)$ → 38,976007…: 38° 241 m, 39° 6 m · $[30{,}5 ; 31{,}5[$ → 31 ·
  copy $(3{,}5 ; 8)$ → 23,629378… → 23,6 / 24 (56 m).
- **Windows:** $\sin(0{,}5°) = 0{,}0087$ ; $\arccos 0{,}5 = 60°$ ; $\arctan 1 = 45°$ ; $\sin 60° = 0{,}866…$ ;
  24,52 → 25 and 24,5.
- **Last round:** $\arctan\frac{11}{4} = 70{,}02$ → 70 (20 ; $\arcsin\frac{4}{11}$ → 21) ; 47,38 → 47 ; $28 \sin
  40° = 18{,}0$ ; $\frac{1{,}5}{\sin 20°} = 4{,}39$ ; $\arcsin\frac{11}{26} = 25{,}03$ → 25 ; $(3 ; 11)$ → 15,26 → 15.
- 34 quotients are dealt across the places: no two places deal the same line with the same value (but goal 1's 0,5,
  shared on purpose by Lou and Yanis).

**Collisions (D12).** The script read the 150 exercises of the chapter's three banks (`content/practice/3e/`
`cosinus-sinus-tangente`, `calculer-un-angle`, `resoudre-un-triangle-rectangle`) and refused any pair of this lesson's
lengths found in one exercise (a pair is checked when one of its numbers is ≥ 10 or a decimal). Replaced on the way:
8 and 15 (three exercises), 24 and 15, 9 and 4, 3 and 10, 30 and 40, 30 and 12. None remains. The two other lessons
of the chapter are being redesigned the same day: `world/story.test.js` must read their stories once they exist; a
pair that collides at the build is replaced, and the replacement written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« sinus moins un de zéro virgule trente-cinq » is
read « arc sinus de… »; « $\sin^{-1}$ » must be added to `spokenMath` with a test); never a question's options; every
fixed sentence on screen has its clip; `--count` first, later passes with `--missing`; the characters sent and their
cost reported. Sounds through the one service (`docs/architecture/SOUND.md`): real CC0 recordings for the kite's
flapping cloth and the reel's ratchet, the gangway's hinge and the wooden pontoon under steps, a luffing sail and a buoy's
bell; one `SOURCES.md`.

## The walk — `apps/web/e2e/sailing-base.mjs`, 1366×768

On the model of `nest-boxes.mjs` (`BN_FROM` to start at a place, `BN_NOVOICE=1` to skip the voice's waits, `E2E_RESUME=1`
to compare a left-and-resumed place node by node): real mouse gestures (the kite turned around its stake, the
calculator's keys, the DEG key, the tags dragged into the fraction, the corner tapped, the set square slid, the
dividers, the loupe's needle); a wrong try first in each place, asserting HIS value stays and the right one is absent;
the prediction run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its card;
the map as a teacher (every stop open, none done) and as a student; the fiche and the lab (« L'atelier du triangle
rectangle ») opened from a place and closed back to it; a place left by the map says nothing more; the check-up, the
rides, the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/sailingBase/` (`SailingBase.jsx`, `engine.js`, `art.js`, `field.js`
  — the kite's circle, the gangway on its tide, the chart and its routes, the calculator (keys, DEG / RAD, « Erreur »,
  the display cut at six decimals), the rounding and its loupe —, `labs.js` (the benches `kite`, `gangway`,
  `compass`), `sailingBase.css`, `sailingBase.test.js`, `places/common.js`, `places/cerfvolant.js`,
  `places/passerelle.js`, `places/cap.js`), prefix `bn` (free on 2026-12-11: `sb` is taken), on
  `kit2d/place.js › placeKit`.
- Lesson: as `trouver-le-pgcd`'s folder — `world/journey.js` (KEYS `mesure`, `ligne`, `arrondir`), `world/story.js`
  (the kit2d STORY, its families), `world/story.test.js`, `world/voice.js`, `deck.js`, `deck.test.js`; the pack on
  `sailing-base`, `coach` unchanged. `world/practice.js`, `world/evidence.js`, `world/waves.js` (« Espace jeu »'s
  questions: no story in them) stay. `world/knowledge.js` and `world/index.js` are GENERATED: their texts (the slide,
  the net, « Le parc dans les arbres ») are corrected in `lesson.blueprint.mjs`'s `flat` part, then rebuilt;
  `revision.js` names the park twice: corrected. Today's road (`world/places.js`, `world/yard.js` on `tunable-world`)
  and `world/places.test.js` leave once nothing reads them.
- « 🧪 Labo » opens the chapter's atelier (`workbench/tools.js › trig-atelier`, which already serves this lesson).
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- The kind `slope` of `tunable-world` still serves the chapter's two other lessons today: list what reads it before
  deleting anything, and report it.

## The risks

1. **The calculator must behave like a real one**, or the lesson teaches a toy: degree mode by default, « Erreur »
   above 1 for $\sin^{-1}$ and $\cos^{-1}$, $\sin$ of a number read as DEGREES (0,35 → 0,0061), a display cut, never
   rounded, at six decimals. A test compares each with `Math`.
2. **The kite at whole degrees**: 10 m is reached exactly at 30°, but the PRÉVOIR's 26 m is not reached at any whole
   degree — the kite is FLOWN to a typed angle there, never searched by hand. Goal 1's targets must stay whole-degree
   ones.
3. **The ghost gangway that almost fits** ($\tan \frac{2{,}1}{7}$ stops 9 cm under the quay): at 50 px per metre the
   gap is 4,5 px. The loupe at the hinge opens on every ghost, and the sentence gives the gap in centimetres.
4. **The misses at sea are small on the chart** (26 m is 1,4 px at 52 px per km): the arrival is always shown in a
   loupe around the buoy with its 70 m circle and the miss written in metres.
5. **Rounding to the tenth cannot be judged by the sea** (24,4 and 24,5 both touch the buoy): the loupe judges it, and
   the sentence names the distance, never the right mark. Every case avoids a value within 0,04 of a half.
6. **Bearing, not the mathematician's angle**: the cap is measured from the north, clockwise; the triangle $OHB$ is
   built on the meridian so the cap IS the angle $\widehat{HOB}$. Every buoy is north-east of the port, so the cap is
   always that acute angle; a buoy in another quarter would need a step this lesson does not teach.
7. **Two angles in one triangle** (place 2): the asked angle's arc and the roles' colours must change together, at
   once, so he never reads a role for the other angle.
