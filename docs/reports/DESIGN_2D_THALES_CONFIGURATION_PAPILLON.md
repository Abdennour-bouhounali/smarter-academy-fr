# 2D design — `thales-configuration-papillon` on its own world « La course d'orientation » (`orienteering-race`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`thales-configuration-papillon-nums.mjs`, « every line ok », 282 pairs checked
against the bank and the chapter's stories, none taken); `world/story.test.js` must recompute them again with its own
oracle. **Adversarial check, 2026-12-11:** an independent script
(`thales-configuration-papillon-check.mjs`) recomputed every number, the 10° elbow and the three maps' pixel layouts at
1366×768 (every point inside the scene, under the formula band), and the pairs this check introduced against the bank
(one collision found and replaced: 36 / 54 in bench 1). Its corrections are listed at the end (« What the check
changed »).

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
kit2d lessons — `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`) for a place's five beats and its copy,
`racine-carree-en-probleme` (`gameworld/scienceStand/`) for a window that is not a journey key and for a geometry
place (« Le hauban », the pieces rotated with a fixed pivot).

## The brief — each skill and where it is taught

| Learning point                                                        | Key / window (id)                                    | Place                     | As                       |
| --------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------- | ------------------------ |
| P1 — recognise a butterfly and write the three equal ratios           | `K.papillon` « papillon » (journey key, kept)        | 1. Le kiosque             | STAGE (module 1)         |
| the half-turn about O brings the butterfly back to the nested figure  | `K.papillon`                                         | 1. Le kiosque, the calque | BEAT (the proof)         |
| no parallel paths, no equality                                        | `K.papillon`                                         | 1. Le kiosque, the hazels | BEAT (trap)              |
| P2 — choose each length's partner, nested or butterfly                | window `partenaire` (a story window; counts for `K.papillon`, as the pack's coach says P2 → `papillon`) | 2. Le vieux chêne         | STAGE (module 2)         |
| P3 — calculate a length; a length across O is cut first, then glued   | `K.calcul` « calcul-depuis-le-sommet » (journey key, kept) | 3. La prairie fermée | STAGE (module 3, the lesson's problem) |
| check-up: a half-turn, a quotient, a fourth proportional, nested Thalès | the parcel run                                     | before place 1            | kit2d `createParcelRun`  |

The two keys, their order and their ids stay (`world/journey.js › KEYS = ['papillon', 'calcul-depuis-le-sommet']`).
Three places, three windows: the third window `partenaire` is a window of the story only, as `precision` is in
`racine-carree-en-probleme` (the « Risks » say what to do if kit2d refuses it). The modules of `lesson.config.js` keep
their numbers and their learning points; titles and descriptions are rewritten (module 1 « Le kiosque », module 2
« Le vieux chêne », module 3 « La prairie fermée », still `track: 'problem'`). Out of scope, as the config says: the
converse (lesson 3 — nothing here asks him to place a point so that two lines BECOME parallel), the coefficient of
similar triangles (lesson 1).

## The story — its own, logical

The 3e class runs a « course d'orientation » in the town's big park on Wednesday afternoon. Mme Garnier, the PE
teacher, sets the course: balises (orange and white flags) on the paths, a map for each team, and the lengths of the
legs printed on the control sheet. Some lengths she cannot measure (a leg runs through a meadow closed for mowing):
the class computes them.

- **Zéro** runs on foot, a bib on his chest and a compass in his hand, from one crossing of the park to the next
  (no vehicle). The ride between two places is the kit's (A20): it is NOT drawn as the park.
- **People:** Mme Garnier (the course setter), Yanis and Chloé (Zéro's team), Timéo (the one whose mistakes are
  discussed). None of these names is in the chapter's other stories or in the bank.
- **Words before the first window:** « balise », « allée » (a long straight path), « chemin », « calque » (tracing
  paper), « punaise », « rubalise » (marking tape), « roue de mesure » (the measuring wheel), « demi-tour » (a 5e word),
  « rapport ». « Papillon » is born in window 1, « partenaire » in window 2.
- No money, no brand, no prize. Times are never asked: this is not a race against the clock, the lengths are.

**Used elsewhere, so not here:** deliveries, food truck, rocket, snow, orchard, tower, party, posters, BD, cake frame,
judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural, automata museum, pyramids and the Nile,
treetop park, pool, school fair, shared garden, film club, juice bar, canal, print workshop, hike to a lake, lifts.
**The bank** speaks of a garden whose alleys cross at a fountain with fences (l5-002), a footbridge, a reduction
compass, a trestle, a wall shelf, a lifting table: none of their objects or numbers is used; the park has no
fountain and no fence. A histogram exercise of another chapter (`histogramme/bank.blueprint.mjs`) times a « course
d'orientation »: a title only, no world.

**What the old world taught that is kept:** the half-turn (the programme's proof), « chaque longueur part du sommet »,
the length that crosses O (cut it) and the nested piece (glue it). **What is never reused:** the river sighting
(memory « rejected sighting step »): no step here asks for an alignment seen by eye, and no length is typed without the
figure of what it measures in front of him.

## The opening question

**Asked at the start, by instinct:** « Mme Garnier balise le chemin [EF], dans le bois. Sur la carte, les allées (AE)
et (BF) se croisent au grand panneau O, et les chemins [AB] et [EF] sont parallèles. OA = 45 m, OE = 75 m, AB = 48 m.
Il lui reste 70 m de rubalise. Est-ce assez pour baliser [EF] ? » Answers: « Oui, ça suffit », « Non, c'est trop
court », « Je ne sais pas encore ». (OB = 39 m and OF = 65 m are drawn on the map, not needed.)

**Proved at the end** as a brevet copy: $\dfrac{OA}{OE} = \dfrac{AB}{EF}$, so $EF = \dfrac{48 \times 75}{45} = 80$ m:
10 m are missing.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; the park seen from above as a map that
  fills the scene edge to edge (pale grass, pale paths, thin grey contour lines); the figure's lines, handles and
  numbers in brand blue and dark ink. 4 px per metre on every map (the longest alley, 168 m, is 672 px). Map
  layouts (scene pixels, y downward, a ray's angle measured clockwise from →; the formula band is y < 92): kiosque O at
  (402, 361), ray OA at 206°, ray OB at 167,4° (A (273, 298), B (215, 403), E (726, 519), F (870, 256)); oak O at
  (510, 300), ray OA at 250°, ray OB at 298,2° (A (444, 120), B (612, 110), E (619, 601), F (340, 617)); well O at
  (480, 360), ray OA at 245°, ray OB at 280,1° (A (365, 113), B (525, 108), E (624, 668), F (424, 675)). The secondary
  maps of a beat (prévoir, varier) whose third side is not given are drawn with an angle of 50° at the vertex, the third
  side unlabelled. Zéro, the people and the clipboard stand in the free corners of the map, never on a segment.
- **Figures exact:** each map is drawn FROM its lengths (law of cosines for the angle at O, then the big triangle is
  the small one × −k); a length written on the map is the length drawn. A test recomputes it.
- The formula line is at the top, centred, in KaTeX; every letter is KaTeX ($OA$, $(AB)$, $[EF]$).
- **The park judges.** A length he gives is RUN: the calque turns, the tag lies along its partner, the wheel rolls.
  What he set stays on screen.
- A card's formula fits the card: a chain is cut into one `$…$` per « = ». Fractions are read « O A sur O E »
  through `kit2d/spokenMath.js`.
- A number is typed (« ⌨ tape le nombre »). A wrong answer keeps his value, says what is wrong with HIS answer, never
  the right one, never « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at display.
- No line of a copy prints the answer of another hole; a word that is the answer of two holes is a hole twice.
- A drop is accepted anywhere on the target he sees (a whole segment, not its middle); a refused piece glides back.
  Every rotation is magnetic: the pin is fixed, he grabs the calque anywhere, it snaps at 180° (± 20°), a click on
  « ↻ » turns it too.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- One unknown per place: the RATIO the three pairs share (place 1), the PARTNER of each length (place 2), the LENGTH
  no one can measure (place 3).

| Place           | Unknown                     | Gesture (gesture library names)                                         | Object of the place          |
| --------------- | --------------------------- | ----------------------------------------------------------------------- | ---------------------------- |
| 1. Le kiosque   | the common ratio            | rotate about a fixed pin (half-turn, snap)                               | the calque pinned at the kiosk |
| 2. Le vieux chêne | the partner of a length   | drag a tag onto a target segment (pair); slide a segment kept parallel along two lines | the length tags, the start tape |
| 3. La prairie   | the inaccessible length     | roll a wheel along a path (drag along a line, counter); type, then the wheel runs HIS length | the measuring wheel |

Against the chapter: `triangles-semblables` (nile-pyramids, 3D) shares no gesture; `reciproque-de-thales` is not
built — its designer must not reuse the calque, the start tape or the wheel.

## Place 1 — « Le kiosque » (`kiosque`, module 1, key `K.papillon`)

**The unknown:** the number the three pairs of lengths share — and why they share it.

**How Zéro arrives:** running down the north alley, he stops at the bandstand in the middle of the park.

**The scene:** the map around the kiosk O (a small round bandstand). Two straight alleys cross at O. West, the
short chemin des érables [AB] (balises A and B); east, the long chemin des tilleuls [EF] (balises E and F); both
carry the map's parallel marks (two small arrows). Lengths on the map: $OA = 36$ m, $OB = 48$ m, $AB = 30$ m,
$OE = 90$ m, $OF = 120$ m, $EF = 75$ m. Chloé has traced the triangle $OAB$ on a sheet of tracing paper, pinned at O by
a red punaise. Nothing else: no card but Zéro's (A5).

**VIVRE, goal 1 — « Le demi-tour ».** Chloé: « Le petit triangle et le grand se regardent par la pointe. Fais tourner
le calque autour de la punaise. » He grabs the calque anywhere and turns it; the angle is written by the pin.

- At any angle but 180°, the traced sides float over the grass: « A n'est sur aucune allée. » (the calque stays where
  he left it).
- At 180° it snaps with a paper sound: A lands on A′ on [OE], B on B′ on [OF]; the traced $[A'B']$ lies inside the big
  triangle, and two blue arrows show it parallel to $[EF]$. Zéro: « Les triangles sont maintenant emboîtés, comme en
  4e. »
- He may turn it back and forth: every half-turn lands the same way (the first time a dotted arc shows the gesture,
  once).

**VIVRE, goal 2 — « Combien de fois ? ».** Mme Garnier: « Sur chaque allée, quelle part de la grande longueur le
calque couvre-t-il ? » He taps a pair (the traced $OA'$ lying on $OE$, then $OB'$ on $OF$, then $A'B'$ beside $EF$):
the two lengths lie one along the other, with no graduation, and he TYPES the quotient ($36 \div 90$), as a decimal or
a fraction (0,4, 2/5, 36/90 or any equal fraction are accepted). Right: the pair lights and its ratio is written on top. After the three: $\dfrac{36}{90} = \dfrac{48}{120} =
\dfrac{30}{75} = 0{,}4$, and the line rewrites itself with the letters, because $OA' = OA$:
$\dfrac{OA}{OE} = \dfrac{OB}{OF} = \dfrac{AB}{EF}$.

- He types 2,5 ($90 \div 36$): « 2,5 fois OA' ferait 90 m : tu as divisé la grande par la petite. Le calque couvre une
  PART de OE. » (family `inverse`).
- He types 54 ($90 - 36$): « 54 m, c'est ce qui dépasse du calque, pas la part qu'il couvre. » (family `additif`).

**DIRE**

1. « Après le demi-tour, pourquoi $[A'B']$ est-il parallèle à $[EF]$ ? » Right: « Un demi-tour change une droite en une
   droite parallèle : $(A'B') \parallel (AB)$, et $(AB) \parallel (EF)$. » Wrong: « Parce que $A'B' = AB$. » (« Sur le
   calque tourné d'un quart de tour, $A'B' = AB$ aussi, et il n'est pas parallèle à $[EF]$. »), « Parce que les deux
   triangles ont le même sommet. » (« Tourné d'un quart de tour, le calque garde aussi le sommet O, et $[A'B']$ n'est
   pas parallèle à $[EF]$. »).
2. « Dans un rapport, avec quelle longueur va $OA$ ? » Right: « $OE$ : sur la même allée, de l'autre côté du kiosque. »
   Wrong: « $OF$ : celle qui lui fait face sur la carte. » (« Tourne le calque : A ne tombe pas sur l'allée de F. »
   family `face`), « $AE$ : toute l'allée. » (« AE traverse le kiosque : le calque tourné ne couvre qu'un côté de
   l'allée. » family `traverse`).

**PRÉVOIR.** A second crossing, at the bench I: $(KL) \parallel (PQ)$, $IK = 21$ m, $IP = 35$ m, $IL = 18$ m,
$IQ = 30$ m (a map of its own, 50° at I, [KL] and [PQ] drawn parallel, unlabelled). « Le calque tourné posera L′ sur [IQ]. Quelle part de IQ couvrira IL ? » He types $\dfrac{IL}{IQ}$; the
calque is turned and the part is lit (0,6). Cases dealt after it: $IK = 18$, $IP = 72$, $IL = 15$, $IQ = 60$ → 0,25 ;
$IK = 35$, $IP = 50$, $IL = 28$, $IQ = 40$ → 0,7 ; $IK = 42$, $IP = 56$, $IL = 33$, $IQ = 44$ → 0,75. The question asks
in turn for $\dfrac{IK}{IP}$ or $\dfrac{IL}{IQ}$, so the same alley is never learnt by heart.

**VARIER**

- **The reverse — from the writing to the map.** The 6e team's map (the kiosk's, same layout) has lost the letters E
  and F: O, A and B are lettered, and four unlettered balises carry only their distance from O — on the alley of A, one
  at 90 m beyond the kiosk and one at 48 m on A's side; on the alley of B, one at 120 m beyond and one at 64 m on B's
  side (each pair joined by a chemin parallel to [AB]). Timéo's sheet says
  $\dfrac{OA}{OE} = \dfrac{OB}{OF} = \dfrac{AB}{EF} = 0{,}4$. He drags the tags E and F onto two balises (drop
  accepted on the balise's flag, 40 px). A tag on the 48 m (or 64 m) balise: the ratio is written with HIS balise,
  $\dfrac{36}{48} = 0{,}75$ (or $\dfrac{48}{64}$): « Avec cette balise, le rapport vaut 0,75, pas 0,4. »; a tag E on
  the alley of B (or F on the alley of A): « Cette balise n'est pas sur l'allée de A. » (family `face`).
- **The trap — « le chemin des noisetiers ».** The same small triangle, but on the south side the chemin [CD] has no
  parallel marks: $OC = 90$ m, $OD = 100$ m. The calque turned lands A′ on [OC] and B′ on [OD], and $[A'B']$ visibly
  leans against $[CD]$. « Peut-on écrire $\dfrac{OA}{OC} = \dfrac{OB}{OD} = \dfrac{AB}{CD}$ ? » Right: « Non : les
  chemins ne sont pas parallèles. » Wrong: « Oui, les allées se croisent en O. » (« $\dfrac{36}{90} = 0{,}4$ et
  $\dfrac{48}{100} = 0{,}48$ : les deux rapports ne sont même pas égaux. » family `parallele`), « Oui, si on tourne
  le calque. » (« Tourné, $[A'B']$ n'est pas parallèle à $[CD]$ : regarde le calque. »). CD is not labelled
  (63,5 m, rounded, would invite a wrong ratio).
- **Timéo's mistake.** He wrote $\dfrac{OA}{OF} = \dfrac{OB}{OE} = \dfrac{AB}{EF}$ for the kiosk. « Qu'a-t-il fait ? »
  Right: « Il a mis OA avec la longueur d'en face : A tombe sur l'allée de E. » Wrong: « Il a inversé le rapport. »
  (« Les petites longueurs sont bien en haut des trois rapports : regarde plutôt sur quelle allée est chaque
  longueur. »), « Rien. » (« $\dfrac{36}{120} = 0{,}3$
  et $\dfrac{30}{75} = 0{,}4$. »). Then he CORRECTS it: he swaps the two denominators by dragging $OE$ onto $OF$.

**ÉCRIRE — the copy.** « Sur le plan du parc, les allées (RU) et (SV) se croisent au banc O, et les chemins (RS) et
(UV) sont parallèles. OR = 27 m, OU = 45 m, OS = 30 m, OV = 50 m, RS = 21 m. 1) Justifie que l'on peut utiliser le
théorème de Thalès. 2) Écris l'égalité des trois rapports. 3) Calcule leur valeur commune. »

- « Les points R, O, U sont [[alignés|parallèles]], ainsi que S, O, V ; (RS) et (UV) sont [[parallèles|sécantes]]. »
- « D'après le théorème de Thalès, OS va avec [[OV|OU|SV]] et RS avec [[UV|OV|RU]]. »
- « La valeur commune est $\dfrac{27}{45} =$ [[0,6]]. »

## Place 2 — « Le vieux chêne » (`chene`, module 2, window `partenaire`)

**The unknown:** the partner of each length — on the same line, from the vertex — whether the small triangle is
nested or on the other side.

**How Zéro arrives:** he runs out of the ride onto the east alley and stops under the old oak, where the start is set.

**The scene:** the oak O, where the allée des chênes (AE) and the allée des pins (BF) cross. South: the road [EF] with
$OE = 80$ m, $OF = 90$ m, $EF = 70$ m. Between the oak and the road: the start tape [MN], a red-and-white rubalise
stretched across both alleys, parallel to the road, with $OM = 56$ m, $ON = 63$ m, $MN = 49$ m. North of the oak: the
short chemin [AB] with $OA = 48$ m, $OB = 54$ m, $AB = 42$ m, the 6e's start. On Mme Garnier's clipboard (in the
scene): three length tags for the triangle she asks about. Drop targets (each a whole segment, 24 px wide): $[OE]$,
$[OF]$, $[EF]$, $[ME]$, $[NF]$ in goal 1, and $[AE]$, $[BF]$ added in goal 2.

**VIVRE, goal 1 — « À chaque longueur sa partenaire ».** Mme Garnier: « Pour le départ, j'ai besoin des trois rapports.
Pose chaque longueur du petit triangle sur sa partenaire du grand. » The tags $OM = 56$, $ON = 63$, $MN = 49$. He drags
a tag onto a segment of the big triangle; on the drop, the length LIES along the target from the oak (animated, a
coloured bar).

- $OM$ on $OE$: the bar covers 56 of 80, the pair is written: $\dfrac{OM}{OE} = \dfrac{56}{80}$.
- $OM$ on $OF$: the bar swings onto the other alley: « OM est sur l'allée des chênes ; OF sur celle des pins. »
  (family `face`), it glides back.
- $OM$ on $ME$ (the piece between the tape and the road, 24 m): the bar starts at M, not at the oak: « ME ne part pas
  du chêne. » (family `sommet`).
- $MN$ on $EF$: the bar lies beside the road, parallel. After the three: $\dfrac{56}{80} = \dfrac{63}{90} =
  \dfrac{49}{70} = 0{,}7$.

**VIVRE, goal 2 — « Le départ des 6e ».** « Les 6e partent du chemin [AB], de l'autre côté du chêne. » The tags
$OA = 48$, $OB = 54$, $AB = 42$. Dropped on $OE$, the bar of OA turns half a turn about the oak (the gesture of place 1
is seen again, played by the world) and lies along $OE$: 48 of 80.

- $OA$ on $AE$ (the whole allée des chênes, 128 m, across the oak): the bar overshoots past the oak: « AE traverse le
  chêne : une longueur du rapport part du chêne. » (family `traverse`).
- After the three: $\dfrac{48}{80} = \dfrac{54}{90} = \dfrac{42}{70} = 0{,}6$.

**VIVRE, goal 3 — « Glisser le départ ».** Mme Garnier: « Le départ des 4e est entre les deux. » He grabs the start
tape and slides it: it stays parallel to the road, its ends ride the two alleys, it snaps every 4 m. The formula line
follows live: $\dfrac{OM}{OE} = \dfrac{ON}{OF} = \dfrac{MN}{EF}$ with its value. Through the oak the triangle shrinks to
the point O and reopens on the other side: the letters on the line do not change. Zéro: « D'un côté ou de l'autre du
chêne, la même écriture. » The goal ends when he has put the tape on both sides once.

**DIRE**

1. « Dans un rapport, d'où part chaque longueur ? » Right: « Du chêne, là où les allées se croisent. » Wrong: « D'un
   bout du chemin parallèle. » (« ME part de M : posée sur l'allée, elle ne touche pas le chêne. » family `sommet`),
   « De n'importe quelle balise de l'allée. » (« AE va de A à E : posée sur OE, elle dépasse de 48 m. » family
   `traverse`).
2. « Le départ passe de l'autre côté du chêne. Qu'est-ce qui change dans l'écriture ? » Right: « Rien : OM va toujours
   avec OE, ON avec OF. » Wrong: « On prend la longueur qui traverse le chêne. » (family `traverse`, same reason), « On
   retourne les rapports. » (« Le petit triangle reste en haut : au nord, $\dfrac{OA}{OE} = 0{,}6$, et $\dfrac{OE}{OA}
   \approx 1{,}67$. » family `inverse`).

**PRÉVOIR.** « Mme Garnier pose le départ à 24 m du chêne, côté nord. Que vaut le rapport $\dfrac{OM}{OE}$ ? » He types;
the tape slides there and the line shows the park's value (0,3). Cases dealt after it: 64 m côté route → 0,8 ; 36 m
côté nord → 0,45 ; 72 m côté route → 0,9. The side changes every time; the denominator is always $OE = 80$.

**VARIER**

- **The reverse — from a ratio to the balises.** Mme Garnier wrote $\dfrac{54}{90}$ on the control sheet. « Quelles
  balises ? » He taps the two balises whose lengths from the oak are 54 and 90 (B and F). A balise on the other alley:
  family `face`.
- **The trap — « l'allée qui tourne ».** At the next crossing, the allée des chênes BENDS at the oak (a 10° elbow,
  drawn plainly): A, O, E are not aligned. The paths are parallel, $OA = 48$, $OB = 54$, $AB = 42$, $OF = 90$,
  $EF = 56$. « Peut-on écrire $\dfrac{OA}{OE} = \dfrac{AB}{EF}$ ? » Right: « Non : A, O et E ne sont pas alignés. »
  Wrong: « Oui, les chemins sont parallèles. » (« $\dfrac{OB}{OF} = 0{,}6$, mais $\dfrac{AB}{EF} = \dfrac{42}{56} =
  0{,}75$ : les rapports ne sont pas égaux, et les chemins sont pourtant parallèles. » family `parallele`), « Oui,
  c'est un papillon. » (« Suis l'allée des chênes de A à E sur la carte : est-ce une seule ligne droite ? »). OE is not
  labelled.
- **Timéo's mistake.** For the 6e's start he wrote $\dfrac{OA}{AE} = \dfrac{OB}{BF}$. « Qu'a-t-il fait ? » Right: « Il a
  pris des longueurs qui traversent le chêne. » Wrong: « Il a mis la longueur d'en face. » (« A et E sont bien sur la
  même allée. »), « Rien : 48 sur 128 et 54 sur 144 sont égaux. » (« Égaux, oui, mais ils ne disent rien de AB et EF :
  $\dfrac{42}{70} = 0{,}6$. »). Then he CORRECTS it: drags $OE$ and $OF$ onto the denominators.

**ÉCRIRE — the copy.** « Sur le plan, les allées (AE) et (BF) se coupent au chêne O. Les chemins (AB), (MN) et (EF) sont
parallèles ; M est sur [OE] et N sur [OF] ; A et B sont de l'autre côté de O. OA = 30 m, OM = 45 m, OE = 75 m.
1) Dans les triangles OMN et OEF, avec quelles longueurs vont OM et MN ? 2) Dans les triangles OAB et OEF, avec quelles
longueurs vont OA et OB ? 3) Calcule les deux rapports. »

- « Emboîtés : OM va avec [[OE|ME|OF]], MN avec [[EF|OF|ME]]. »
- « Papillon : OA va avec [[OE|AE|OF]], OB avec [[OF|BF|OE]]. »
- « Dans OMN et OEF, le rapport vaut [[0,6]] ; dans OAB et OEF, il vaut [[0,4]]. » (the fractions are never printed:
  $\dfrac{45}{75}$ would give away the hole « OM va avec OE ».)

## Place 3 — « La prairie fermée » (`prairie`, module 3, key `K.calcul`)

**The unknown:** a length no one can walk — computed from lengths taken FROM the vertex.

**How Zéro arrives:** he runs along the meadow's edge to the old well O; a tractor mows the meadow behind a rope.

**The scene:** the well O where the allée du puits (AE) and the allée des saules (BF) cross. North: the short chemin
[AB], open. South: the leg [EF] runs across the meadow, closed for mowing (a pale hatched field, the tractor). The
gardener's measuring wheel (a wheel on a handle with a counter) stands at A. The control sheet in Mme Garnier's hand:
« [EF] : ? m ».

**VIVRE, goal 1 — « La roue ».** Mme Garnier: « Mesure ce que tu peux : les allées sont ouvertes, la prairie non. » He
drags the wheel along the allée du puits from A: the counter turns, the wheel clicks every metre; passing the well it
rings and the counter's value at O stays written by the well (68); at E it reads 153. Then along the allée des saules
from B: 64 at the well, 144 at F. Then along [AB]: 40. The map now carries: $AE = 153$, $OA = 68$, $BF = 144$,
$OB = 64$, $AB = 40$ — every one is a length HE rolled.

**VIVRE, goal 2 — « La longueur de la prairie ».** « Quelle longueur imprimer pour [EF] ? » He types; the tractor leaves,
the meadow opens, and the wheel rolls along [EF] for HIS length.

- 50 m: it stops on F with a click; the balise flaps. Line: $OE = 153 - 68 = 85$,
  $EF = \dfrac{40 \times 85}{68} = 50$.
- 90 m ($40 \times 153 \div 68$): the wheel passes F and runs into the hedge: « Ta roue a dépassé la balise F. Tu as
  mis AE, qui traverse le puits, dans le rapport. » (family `traverse`).
- 32 m ($40 \times 68 \div 85$): it stops before F: « Ta roue s'arrête avant la balise F : le grand chemin est au sud,
  il doit être plus long que AB. » (family `inverse`).
- 57 m ($40 + 17$): it stops near F but not on it: « 57 = 40 + 17 : tu as ajouté à AB ce que OE a de plus que OA.
  Ta roue s'arrête à côté de la balise F. » (family `additif`).

**VIVRE, goal 3 — « Le bosquet ».** A second leg, through a thicket, at the next crossing (the old lamp post O, its own
map, 50° at O, [KL] ∥ [PQ]): the post's sign gives $OK = 38$ m, he rolls KP across the post: 114 m; $OL = 46$, $OQ = 92$, $KL = 30$. He types PQ; the wheel runs (60: $OP = 114 - 38 = 76$,
$PQ = \dfrac{30 \times 76}{38}$). 90 overshoots (`traverse`), 15 stops short (`inverse`).

**DIRE**

1. « La roue a donné $AE = 153$. Que met-on dans le rapport ? » Right: « $OE = 153 - 68 = 85$ : la longueur part du
   puits. » Wrong: « 153, la longueur de l'allée. » (« Elle traverse le puits : avec 153, ta roue passait la balise. »
   `traverse`), « 68, la longueur jusqu'au puits. » (« 68 est OA, l'autre côté du puits. » `face`).
2. « Une fois l'égalité écrite, comment trouve-t-on EF ? » Right: « Par les produits en croix : $EF = \dfrac{AB \times
   OE}{OA}$. » Wrong: « On ajoute la différence $OE - OA$ à $AB$. » (`additif`, same reason), « $EF = \dfrac{AB \times
   OA}{OE}$. » (« Le grand chemin serait plus court que le petit. » `inverse`).

**PRÉVOIR.** First by eye: « Plus long ou plus court que $RS$ ? » (two buttons), then the number. « $OR = 28$, $OU = 42$,
$RS = 18$ : combien imprimer pour [UV] ? » He types; the wheel runs on the reopened path and shows the park's own
reading (27), then a new leg is dealt: $OR = 24$, $OU = 42$, $RS = 20$ → 35 ; $OR = 40$, $OU = 30$, $RS = 28$ → 21 (the
big triangle is the north one: « plus court ») ; $OR = 25$, $OU = 60$, $RS = 20$ → 48.

**VARIER**

- **The reverse — where to put the balise.** Mme Garnier wants a leg of exactly 60 m, parallel to [AB], on the south
  side. « À quelle distance du puits poser la balise E ? » ($OA = 68$, $AB = 40$). He types OE; E is planted at HIS
  distance and the leg is drawn from it; the wheel rolls it. 102 m: 60 m. A wrong OE gives a leg that is not 60, its
  reading shown.
- **The trap — « toute l'allée ».** On the 4e's map (the little wood: $OG = 24$, $OH = 30$, $GH = 21$, $KL = 35$, OL
  drawn at 50), Mme Garnier asks the length of the WHOLE allée [GK], across the well. He computes $OK = \dfrac{24
  \times 35}{21} = 40$, then must glue: $GK = 24 + 40 = 64$. Typed 40: the wheel, rolled from G, passes the well and
  stops in the middle of the allée, before K (no length is written): « Ta roue part de G et s'arrête avant K : 40 m ne
  couvre pas toute l'allée. » (family `recoller`).
- **Timéo's mistake.** His control sheet: « $EF = \dfrac{40 \times 68}{85} = 32$ m ». « Qu'a-t-il fait ? » Right: « Il a
  inversé : le grand côté va en haut avec OE. » Wrong: « Il a oublié d'enlever OA. » (« 85 est déjà OE. »), « Il s'est
  trompé de calcul. » (« $\dfrac{40 \times 68}{85} = 32$ : le calcul est juste. Regarde plutôt l'égalité qu'il a
  écrite. »). Then he
  corrects it: he swaps 68 and 85 on Timéo's sheet; the wheel runs.

**ÉCRIRE — the copy.** « Les allées (GK) et (HL) se croisent au puits O ; les chemins [GH] et [KL] sont parallèles.
Mme Garnier a mesuré toute l'allée : GK = 98 m. On sait aussi OG = 35 m et GH = 30 m. 1) Calcule OK. 2) Justifie que
l'on peut utiliser le théorème de Thalès, puis calcule KL. »

- « O est sur [GK], donc $OK = GK - OG =$ [[63]] m. »
- « G, O, K sont alignés, H, O, L aussi, et $(GH) \parallel (KL)$ : d'après le théorème de [[Thalès|Pythagore]],
  $\dfrac{OG}{OK} = \dfrac{GH}{KL}$. »
- « $KL = \dfrac{GH \times OK}{OG} =$ [[54]] m. »

## The windows — the three, each with its BENCH

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au
brevet ». Take the wording of today's tablets (`world/tablets.js`) and of `world/knowledge.js`, shortened to a card
(four lines at most). The BENCH takes the right half (~770 × 620 px, kit2d `bench.js`, data in `labs.js › benchOf`):
the lesson's own object moved by hand, the formula on top following live, ready cases (the trap is one), one or two
challenges; it never marks him and is never on the resume tape.

| Window | Formula | Trap |
| --- | --- | --- |
| `papillon` (`K.papillon`) | $\dfrac{OA}{OE} = \dfrac{OB}{OF} = \dfrac{AB}{EF}$ ; $\dfrac{36}{90} = \dfrac{48}{120} = \dfrac{30}{75}$ | OA with OF (the facing length); no parallel paths, no equality |
| `partenaire` | $\dfrac{OM}{OE} = \dfrac{ON}{OF} = \dfrac{MN}{EF}$, M on either side | a length that crosses O (AE) or starts elsewhere (ME) |
| `calcul-depuis-le-sommet` (`K.calcul`) | $OE = 153 - 68 = 85$ ; $EF = \dfrac{40 \times 85}{68} = 50$ | AE in the ratio; the ratio upside down |

**Bench 1 — « Le calque ».** The kiosk's small triangle ($OA = 36$, $OB = 48$, $AB = 30$) drawn at 3 px/m, O at the
bench's centre-left; he drags E along the line (OA) beyond O, OE from 12 to 120 m, snapping every 2 m (F follows on
(OB) so that $(EF)$ stays parallel to $(AB)$), and turns the calque of $OAB$ about the pin (snap at 180°). Top line
live: $\dfrac{OA}{OE} = \dfrac{OB}{OF} = \dfrac{AB}{EF} = k$. Cases: « le kiosque » (OE 90, 0,4), « même taille »
(OE 36, 1), « le grand côté ouest » (OE 18, 2), trap « chemin pas parallèle » (in this case only F gets its own handle on
(OB), snapping every 2 m: the third ratio leaves the two others, the calque turned shows $[A'B']$ leaning).
Challenges: « Rends les trois rapports égaux à 0,5. » (OE 72) ; « Place E pour que [EF] mesure 50 m. » (OE 60).

**Bench 2 — « Le ruban de départ ».** The two alleys and the road; he slides the start tape through the oak, nested
then butterfly; the three bars from O follow; top line live with the value (negative never shown: lengths). Cases:
« emboîtés 0,7 », « papillon 0,6 », « au chêne », trap « Timéo : AE au lieu de OE » (a bar from A laid on OE overshoots
past O). Challenges: « Pose le départ côté nord là où le rapport vaut 0,25. » ; « Trouve les deux places où le ruban
mesure 35 m. » (40 m from the oak, on each side).

**Bench 3 — « La roue ».** The meadow's map at 3 px/m (the triangle's shape fixed: $OA : OB : AB = 68 : 64 : 40$).
No number box: he slides the chemin [AB] along the two alleys (A on the allée du puits, OA from 20 to 80 m, B
following, [AB] kept parallel), and drags the balise E along the allée beyond the well (OE from 20 to 120 m); both
snap every 0,5 m; F follows so that $(EF) \parallel (AB)$. The map shows the readings of the wheel already rolled:
$OA$, $AB$ and the whole $AE$; the top line writes $OE = AE - OA$, then $EF = \dfrac{AB \times OE}{OA}$ with his
numbers, and the wheel rolls [EF] live. Cases: « la prairie » (OA 68, AE 153 → 50), « le grand au nord » (OA 68, OE 51
→ 30, k < 1), trap « Timéo : AE à la place de OE » (the line writes $\dfrac{40 \times 153}{68} = 90$ in orange and
the wheel, run for 90 m, goes into the hedge). Challenges: « Trouve OE pour que [EF] mesure 60 m. » (OA 68: OE 102) ;
« Avec AE = 153, trouve OA pour que EF = AB. » (76,5).

**Exam examples (« Au brevet »):** window 1 — « Les droites (AE) et (BF) se coupent en O et (AB) ∥ (EF). Écris
l'égalité de Thalès. » ; window 2 — « M est sur [OE], A de l'autre côté de O : complète $\dfrac{OM}{\ldots} =
\dfrac{OA}{\ldots}$. » ; window 3 — « OA = 14 m, OE = 35 m, AB = 12 m, (AB) ∥ (EF) : calcule EF. » ($EF =
\dfrac{12 \times 35}{14} = 30$ m).

**Mistake families** (named in `story.js`, one repair sentence each): `face` (pairs a length with the facing one),
`traverse` (a length across O), `sommet` (a length that does not start at O), `inverse` (big over small on one side, or
the cross product upside down), `additif` (adds the difference instead of multiplying), `parallele` (writes the
equality without parallels or without alignments), `recoller` (gives the piece from O when the whole length is
asked). Repairs: `traverse` → the wheel rolled again from the vertex on his numbers; `face` → the calque turned again;
the others keep their sentence (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

« $\dfrac{18}{24}$ s'écrit aussi… » (0,75 ; wrong 1,33…, 0,6) · « Un demi-tour de centre O envoie A sur A′. O est… »
(le milieu de [AA′] ; wrong « un point quelconque de [AA′] », « l'extrémité de [AA′] ») · « Un demi-tour change une
droite en… » (une droite parallèle ; wrong « une droite perpendiculaire », « une droite qui passe par O ») ·
« Si $\dfrac{x}{25} = \dfrac{32}{40}$, alors $x =$ » (20 ; wrong 31,25, 17) · « M est sur [OB], N sur [OC] et
(MN) ∥ (BC). Quelle égalité ? » ($\dfrac{OM}{OB} = \dfrac{ON}{OC} = \dfrac{MN}{BC}$ ; wrong
$\dfrac{OM}{MB} = \dfrac{ON}{NC} = \dfrac{MN}{BC}$, $\dfrac{OB}{OM} = \dfrac{ON}{OC} = \dfrac{MN}{BC}$). Topics (names:
none of these lessons is built): « Le théorème de Thalès dans des triangles emboîtés » (4e), « Du pliage au
demi-tour » (5e), « Agrandir ou réduire une figure » (4e).

## The last round

1. **The parcel run — five questions:** in a butterfly of vertex O, the partner of OA (OE ; wrong OF, AE) ·
   $OA = 16$, $OE = 40$, $AB = 14$, $(AB) \parallel (EF)$: EF (35 ; wrong 5,6, 38) · O on [AE], $AE = 33$, $OA = 9$:
   OE (24 ; wrong 42, 33) · $\dfrac{OM}{OE} = 0{,}6$ and $EF = 45$: MN (27 ; wrong 75, 44,4) · (AE) and (BF) cross at
   O, (AB) and (EF) are not parallel: the equality is… (« pas garantie » ; wrong « toujours vraie », « vraie si
   OA = OB »).
2. **The sort — four map sketches**, two trays (« emboîtés », « papillon »): the start tape between the oak and the
   road (emboîtés) · the 6e's start beyond the oak (papillon) · « M sur [OE], N sur [OF] » (emboîtés) · « A et E de
   part et d'autre de O, B et F aussi » (papillon).
3. **The opening problem as a brevet copy:** « Les allées (AE) et (BF) se croisent au grand panneau O ; les chemins
   [AB] et [EF] sont parallèles. OA = 45 m, OE = 75 m, AB = 48 m. Mme Garnier a 70 m de rubalise pour baliser [EF].
   1) Justifie que l'on peut utiliser le théorème de Thalès. 2) Calcule EF. 3) La rubalise suffit-elle ? »

   - « A, O, E sont [[alignés|parallèles]], B, O, F aussi, et (AB) ∥ (EF), avec A et E de part et d'autre de O :
     configuration [[en papillon|emboîtée]]. »
   - « $\dfrac{OA}{OE} = \dfrac{AB}{EF}$, donc $EF = \dfrac{48 \times 75}{45} =$ [[80]] m. »
   - « La rubalise est [[trop courte|assez longue]] : il manque [[10]] m. »

**End card:** his opening answer beside the proved one, « Non : il manque 10 m ».

## The numbers — all recomputed

Butterflies (small → big, k): hook 45, 39, 48 → 75, 65, 80 (k = 5/3; angle at O 69,3°) · kiosque 36, 48, 30 → 90,
120, 75 (k = 2,5; ratio 0,4; angle 38,6°; alleys 126 m and 168 m) · bench I: 21/35 = 18/30 = 0,6 ; 18/72 = 15/60 =
0,25 ; 35/50 = 28/40 = 0,7 ; 42/56 = 33/44 = 0,75 · reverse balises 36/48 = 48/64 = 0,75 (not 0,4) · bench 1: OE 18 →
OF 24, EF 15 (k = 2) ; 0,5 at OE 72 ; EF 50 at OE 60 · kiosque trap: 36/90 = 0,4, 48/100 = 0,48, AB/CD = 0,472 (CD ≈ 63,54,
unlabelled) · Timéo: 36/120 = 0,3 · copy 1: 27, 30, 21 → 45, 50, 35 (0,6).

The oak: OEF 80, 90, 70 (not right-angled; angle 48,2°) · start tape 56, 63, 49 (0,7) · 6e's start 48, 54, 42 (0,6)
· ME = 24, AE = 128, BF = 144 · prévoir 24/80 = 0,3 ; 64/80 = 0,8 ; 36/80 = 0,45 ; 72/80 = 0,9 · reverse 54/90 · trap: OB/OF
= 0,6, AB/EF = 42/56 = 0,75, the elbow 10,0° (OE ≈ 77,2, unlabelled) · bench: MN = 35 at OM = 40 on both sides ·
copy 2: 45/75 = 0,6 ; 30/75 = 0,4.

The meadow: OA 68, OB 64, AB 40 → OE 85, OF 80, EF 50 (k = 1,25; angle at O 35,1°); AE = 153, BF = 144; wrong 90 (across), 32
(inverted), 57 (additive) · thicket: OK 38, KP 114 → OP 76; OL 46 → OQ 92; KL 30 → PQ 60 (k = 2); wrong 90, 15 · prévoir:
18 × 42 / 28 = 27 ; 20 × 42 / 24 = 35 ; 28 × 30 / 40 = 21 ; 20 × 60 / 25 = 48 · reverse 68 × 60 / 40 = 102 · trap
24, 30, 21, KL 35 → OK 40, OL 50, GK 64 (typed 40 stops 16 m past the well) · Timéo 40 × 68 / 85 = 32 · bench: OA = 76,5 makes EF = AB, OE 51 → EF 30 · copy 3: OK = 98 −
35 = 63, KL = 30 × 63 / 35 = 54.

Windows and tests: 12 × 35 / 14 = 30 · check-up 25 × 32 / 40 = 20 (wrong 31,25 ; 17), 18/24 = 0,75 · run 14 × 40 / 16
= 35 (wrong 5,6 ; 38), 33 − 9 = 24 (wrong 42 ; 33), 0,6 × 45 = 27 (wrong 75 ; 44,4) · hook 48 × 75 / 45 = 80, 80 − 70 =
10.

**Collisions (D12, same chapter).** The script compared every pair of every figure above (282 pairs, and every number
≥ 100) with the lesson's bank (`content/practice/3e/thales-configuration-papillon`) and the chapter's other story
(`triangles-semblables`), as they were on 2026-12-11, through `scripts/lesson-bank-numbers.mjs`: none is taken. The
check's new pairs (36/60, 48/80, 36/18, 30/15, 48/24, 36/60, 30/50, 52/39, 40/30, 58,5/117, 24/16) were run too: none
is taken; 36/54 (a first bench 1 challenge) collided and was replaced by 30/50.
Replaced on the way, because the bank writes decimals such as « 36,4 », « 0,42 », « 26,4 » on one line with their
partner: the hook's OB (36 → 39), the bench I case 27/36 (→ 42/56), the thicket (36, 33, 44 → 34, 40, 60), three
prévoir legs, the check-up's proportion (x/6 = 10/15 → x/25 = 32/40), the run's figures (6, 15, 4 and 28, 8 → 16, 40,
14 and 33, 9), window 3's example (4, 10, 3 → 14, 35, 12). `world/story.test.js` must read the same sources again.
**Cross-check of 2026-12-11 (evening), after `triangles-semblables`' story was rewritten (tile B 39, 52, 58,5; hook
117; the angle cards [90, 34, 60], [90, 45, 40], [58, 75, 40], [63, 36, 60]; « 60 cm, 80 cm et 90 cm »; its reverse
[28, 36, 44]):** the meadow 52, 60, 40 → 65, 75, 50 (AE 117, BF 135; bench 3's OE 39 and OA 58,5) became 68, 64, 40 →
85, 80, 50 (AE 153, BF 144; OE 51, OA 76,5; reverse 102; additive 57), its map redrawn (O (480, 360), rays 245° and
280,1°); the thicket 34, 85, 40, 60, 30 → 45 became 38, 114, 46, 92, 30 → 60 (k = 2; wrong 90 and 15); the 6e's start
40, 45, 35 (0,5) became 48, 54, 42 (0,6; AE 128, BF 144; the elbow trap 42/56 = 0,75, still 10,0°); the kiosk's
wrong balises 60 m and 80 m became 48 m and 64 m (0,75). Checked with `scripts/lesson-bank-numbers.mjs --check`: clear
of every story; the only flag left, 54 ; 42, is the bank's decimal « 0,54 … 0,42 » (level-5 l5-004), not a pair it
writes. The 0,4 start (36 ; 28 is the reverse giant) and the 0,2 start (16 ; 18, its first lab) were refused. Bench I's first case 24/40 = 27/45 (40 ; 45 is an angle card)
became 21/35 = 18/30.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« O A sur O E », « A B multiplié par O E, le tout
divisé par O A »; a segment's brackets are never read: « le chemin A B »); never a question's options; every spoken
sentence on screen; `--count` first, later passes with `--missing`. Real CC0 recordings, one `SOURCES.md`, through
the one sound service (`SOUND.md`): paper rustle and a pin's click (the calque), a tape unrolling (the tags), the
measuring wheel's ticks and its bell at the well, a whistle (the start), a distant mower, a flag flapping (a balise
reached).

## The walk — `apps/web/e2e/orienteering-race.mjs`, 1366×768

On the model of `automata-museum.mjs`, with `CO_FROM` (start at a stop) and `CO_NOVOICE` (voice off): real pointer
gestures (the calque turned by its corner — a stop at 90° first —, each tag dropped wrong once then right, the start
tape slid through the oak, the wheel dragged along both alleys); a wrong try first in each place, asserting HIS value
on screen and the right one absent; the prediction run then a new case dealt; each copy with one wrong hole, then
right; no formula wider than its card; the three benches opened from the Fiche, each case and challenge driven once;
the map as a teacher and as a student; a place left by the map says nothing more; `E2E_RESUME=1` inside each place;
the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/orienteeringRace/` (`OrienteeringRace.jsx`, `engine.js`, `art.js`,
  `field.js` — a butterfly from its lengths, the half-turn, a length laid along another from O, the wheel's run, all
  pure —, `labs.js` (the three benches), `orienteeringRace.css`, `orienteeringRace.test.js`, `places/common.js`,
  `places/kiosque.js`, `places/chene.js`, `places/prairie.js`), prefix `co`, on `kit2d/place.js › placeKit`. The
  gestures from the gesture library when it lands: rotate about a fixed pin, drag onto a target segment, slide a segment
  along two lines, roll along a path.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `deck.js`, `deck.test.js`, the pack on
  `orienteering-race`. `board/`, `revision.js`, `practice.js`, `sitting.js`, `evidence.js`, `knowledge.js` stay, their
  texts corrected where they name the Nile; the pack's `coach` stays (P1, P2 → `papillon`; P3 →
  `calcul-depuis-le-sommet`). Today's `forges.js`, `inquiries.js`, `run.js`, `trainer.js`, `tablets.js`, `text.js`
  leave with their tests once nothing reads them; `math.js` stops re-exporting `nilePyramids/logic` (RIVER, PLATEAU,
  FACE).
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- `nile-pyramids` still carries `triangles-semblables`: nothing of it is deleted.

## The risks

1. **A window that is not a journey key.** If kit2d's learning record refuses a place whose window (`partenaire`) is
   not in `KEYS`, give place 2 `learnKey: K.papillon` (its evidence is P2, which the pack's coach files under
   `papillon`) — never add a third key without his word: the status script reads `KEYS`.
2. **The calque must land exactly.** At 180° A′ is on [OE] and B′ on [OF] to the pixel; at other angles nothing snaps.
   A test turns the calque by 180° in `field.js` and compares with the drawn alleys.
3. **The start tape through the oak.** At OM = 0 the triangle is a point: the line must show « au chêne » and no
   ratio (0/80 is not a Thalès ratio); the snap must never stop him exactly on O when he slides through.
4. **The wheel must not give the answer.** In goal 2 and the trap, a wrong length rolls to HIS reading and stops in
   the grass or the hedge; the balise F is drawn, never its distance. Only PRÉVOIR shows the park's reading.
5. **Two places, two maps of one park.** Each place is a different crossing (kiosk, oak, well); the kiosk's lengths are
   never seen again; a teacher opening place 3 from the map must not need place 2's numbers.
6. **Not the converse.** The reverse of place 3 plants E at a typed distance and DRAWS the leg parallel: the parallel
   is given, the length is computed — the converse (lesson 3) is never asked. The bench never asks « rends (EF)
   parallèle ».
7. **The founder's word on the river.** He refused the river sighting; this world has no water and no alignment by
   eye. If he sees the wheel's roll as « typed blind », the length is always typed with the map and its labels in
   front of him.

## What the check changed (2026-12-11), and what is left to decide

Changed: the maps' pixel layouts written (O, the rays, the four balises; 50° for the secondary maps); [EF] at the kiosk
is a « chemin », not an « allée », and the kiosk's sides are west / east as drawn; place 1's reverse rebuilt (the old
version made a same-side balise a WRONG answer although the nested equality is true there — now the sheet carries
0,4 and the distractors give 0,6); six wrong-answer lines that gave the right answer away rewritten (place 1 DIRE 1
and 2, Timéo at the kiosk, both lines of the elbow trap, the 53 m line); « l'égalité qui est fausse » removed (never
« faux »); place 2's copy line 3 printed 45/75, the answer of the hole « OM va avec OE »: the fractions are gone; the
thicket moved to its own crossing (the lamp post) instead of a second pair of alleys through the same well; the
« toute l'allée » trap's sentence finished; bench 1 given its range, snap and a case reachable on it (2 instead of 2,5),
its second challenge no longer a duplicate of a ready case (and not the colliding 36/54); bench 3 rebuilt without number
boxes (his rule « the lesson's own object moved by hand, not number boxes »); the brevet copy's « justify » line now asks
the alignments too; drop targets of place 2 listed.

Left to decide (his word): whether place 2's reverse (« 45/90 → B and F ») is too easy a reading to keep; whether
`partenaire` may be a story-only window (Risk 1); whether the wheel's typed length is close enough to « typed blind »
(Risk 7) — the map and its labels are always in front of him.
