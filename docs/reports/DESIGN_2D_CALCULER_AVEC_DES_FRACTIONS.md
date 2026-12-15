# 2D design — `calculer-avec-des-fractions` on its own world « Une journée sur l'île » (`island-day`)

**Status:** designed on 2026-12-11 by the main session; checked the same day by an adversarial pass (its own script
`calculer-avec-des-fractions-check.mjs`, 138 checks, BigInt rationals and its own priority evaluator), which corrected
the defects listed at the end (« The adversarial check »). Not validated by the founder. Every number below was
recomputed by a script the same day (`calculer-avec-des-fractions-nums.mjs`, 177 lines, « every line ok »);
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
kit2d lessons — `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`) for the place kit and the benches
(`labs.js › benchOf`), `fraction-irreductible` (`gameworld/muralWall/`) for how a fraction is typed and read aloud.
The fractions are exact: `vault/math.js` (`F`, `add`, `sub`, `mul`, `div`, `fracT`), never a decimal.

**What it replaces:** today the lesson is played on `tunable-world` (« Le bar à jus », kind `jug`: a pitcher, a tank,
a recipe). The learning is kept, the three keys and their ids are kept; the world, the story, the gestures and every
number are new.

## The brief — each skill and where it is taught

| Learning point                                                       | Key (id kept)                         | Place                   |
| -------------------------------------------------------------------- | ------------------------------------- | ----------------------- |
| P1 — the words of a statement choose the operation (+, −, ×, ÷)      | `K.operation` « Quelle opération ? »  | 1. La planche à pain    |
| P2 — a fraction of a quantity, then a fraction of WHAT IS LEFT       | `K.reste` « Une fraction du reste »   | 2. Le pont-garage       |
| P3 — a calculation in the order of the priorities, with relative numbers, its result irreducible | `K.priorites` « Les priorités, puis simplifier » | 3. La chaussée |

The three keys, their order and their ids stay (`world/yard.js › K`: `operation`, `reste`, `priorites`): three places.
The modules of `lesson.config.js` keep their numbers (01, 02, 03); titles and descriptions are rewritten (« La planche
à pain », « Le pont-garage », « La chaussée »). The 4e techniques (same denominator, multiply tops and bottoms, divide
by multiplying by the inverse) are NOT rebuilt (the net's anti-duplication rule): they are checked in the check-up and
used. « Irréductible » is the support lesson `fraction-irreductible`: here it is a BEAT at the end of place 3, where
its number is born (A4bis), not a place. « Fraction d'une quantité » is the second goal of place 2, not a place.

## The story — its own, logical

The class of 3e goes for one day to a small island: the boat in the morning, the picnic, the lighthouse on its islet,
which is reached on foot by a causeway only while the sea is under the road.

- **Zéro** lives the trip on foot: on the quay of the port (the bakery's counter), on foot on the boat's car deck
  (never at the wheel of a car, never in a cabin), on foot on the island and on the causeway. The ride between two
  places is the kit's (A20). The change of place is lived: he walks up the ramp onto the deck; the boat docks, the ramp
  goes down, he walks off.
- **People:** M. Kerbrat (the port's baker, who cuts the bread for the picnic), Mme Morvan (the boat's captain, who
  loads the deck), Mme Le Bihan (the islet's guide, who reads the tide), Chloé and Malo (two pupils who help), Théo
  (the one whose mistakes are discussed).
- **Words before the first window:** « en tout », « il reste », « les … de », « combien de fois » (everyday words, said
  by the orders), « ce qui reste » (place 2), « échelle de marée », « marnage » (place 3, shown on the object before being
  said). « Irréductible » is known (support lesson).
- No money, no brand, no price, no ticket. The bakery gives the class's bread; the boat carries it.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, school mural,
automata museum, pyramids and the Nile (whose FERRY ROPE is also avoided: no rope here, and the boat is never called
« bac »), treetop park, swimming pool, school fair, shared garden, film club, juice bar, canal lock and market, print
workshop, hike to a lake, tower's lifts. **The bank and the class board** speak of savings in euros, stocks of
notebooks, water drunk, a book read, cans and jars filled, associations, a roll of fabric, a ride of 36 km: their
stories are not used.

## The opening question

**Asked at the start, by instinct** (nothing judged; answers shuffled at display): « Chloé part avec son téléphone
chargé à fond. À l'aller, la vidéo de la traversée prend $\frac{1}{5}$ de la batterie. Sur l'île, le GPS prend
$\frac{1}{4}$ de ce qui reste. Quelle part de la batterie lui reste-t-il pour le retour ? » Answers:
$\frac{11}{20}$ (both fractions taken of the whole: $1 - \frac15 - \frac14$), $\frac{3}{5}$, $\frac{9}{20}$ (what
was used, under the same mistake).

**Proved at the end** as a brevet copy (last round, part 3): the GPS takes $\frac14 \times \frac45 = \frac15$ —
exactly as much as the video —; in one calculation $1 - \frac15 - \frac14 \times \left(1 - \frac15\right) = \frac35$;
the way back needs $\frac12$ of the battery: $\frac35 > \frac12$, it is enough. The three learning points are in it.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen 1366 × 768, nothing scrolls; decor pale (sky #cfd9ff → #ffe3d3,
  sea and sand in soft tints, thin grey lines), the pieces he handles brand blue (#3b6cf6) with white grips.
- The formula line is at the top of the scene, centred, in KaTeX. Every fraction is KaTeX (`\frac`), in a sentence
  `\tfrac` size; a chain is cut into one `$…$` per « = » so Zéro's card (≤ 4 lines) never overflows.
- **The world judges.** What he sets is PLAYED: the tool cuts the bread, the cars and campers drive onto the deck, the
  sea rises on the gauge. What he set stays on screen, his value written on it.
- **A fraction is typed** in two fields (top, with its sign; bottom), caret visible, « ⌨ tape la fraction »; Tab or
  « / » jumps to the bottom. The longest answer is $\frac{168}{420}$ (place 2, the reverse question): 7 key presses (six
  digits and Tab); every other one takes 5 at most ($\frac{35}{12}$, $\frac{42}{56}$). An integer is typed in the top
  field alone. No − / + bar anywhere.
- A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A prediction
  is run, then a new case is dealt. Choices are shuffled at display. Only a first try is evidence.
- **No line of a copy prints the answer of another hole**; the same number asked twice is a hole twice. A test checks it
  for the four copies.
- A drop is accepted anywhere on the object he sees; a refused piece glides back. Every drag is magnetic (snap to the
  ruler's ticks, to the deck's lines, to a tile's neighbour); a click on the target does the same gesture; a hint chip
  after 6 s of stillness, once.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** the OPERATION the words call (place 1), the share of the WHOLE that a fraction of the rest
  is (place 2), the ORDER of a calculation and its value (place 3).

| Place | Unknown | Gesture (what he does → library verb, GESTURE_LIBRARY_DESIGN.md §6) | Object |
| --- | --- | --- | --- |
| La planche à pain | which operation | drag a tool onto an object → `h.carry` (tools = pieces, the bread = target); lay a piece on the ruler → `h.carry` with the ruler as target; drag a slice beside two others (the trap) → `h.assemble` | the bread on the board, four bakery tools |
| Le pont-garage | the part of the whole | cut into equal parts → `h.split` (`shape:'rect'`, n = the reel, typed twin); tap parts to take them → `h.tap` (`mode:'many'`); extend a line across the deck → `h.slideOn` (the line's end on a segment) | the car deck seen from above |
| La chaussée | which operation first, and the value | fuse two tiles across a sign → `h.carry` (a tile onto its neighbour) or `h.tap` on the sign; place a pair of brackets → `h.span` (`mode:'both'`); switch a gauge's graduation → `h.choiceRow`; drag the sea's surface for an estimate → `h.slide` (vertical track = the gauge) | the tide card's tiles, the tide gauge and the sea |

**Layout (scene coordinates, 960 × 712, origin top left).** The formula line is always y 8–64, centred.
- Place 1: the wall of tools y 80–230, four tools 170 × 130 at x 60, 280, 500, 720; the order slip x 830–950, y 80–230;
  the board x 96–952, y 300–560, its ruler along its lower edge x 104–944 (0 at x 104, 240 px a baguette), the pieces
  lie on the board at y 380–440, the result piece at y 460–500; Zéro stands on the quay left of the board, x 0–90,
  y 480–700; Malo beside the slip.
- Place 2: the deck x 100–940, y 150–570 (840 × 420); the lane reel on its left edge x 64–96; the cross reel on its
  top edge y 110–146; the ramp x 40–100, y 300–420; the vehicles queue on the quay under the deck, y 600–700; Zéro on
  foot beside Mme Morvan at the ramp.
- Place 3: the gauge x 40–110, y 90–690 (0 at y 390, 150 px a metre); the sea x 110–960, its surface at the gauge's
  value; the causeway at y 390 from x 110 to 760; the islet and its lighthouse x 760–950; the tiles on the formula
  line; the calculation's lines (one per fusion) are written in Zéro's card of the console (≤ 4 lines), never on the
  sea; the rise arrows are drawn just right of the gauge, x 116–150.

Against the chapter (`resoudre-des-equations`): `mettre-un-probleme-en-equation`, `equation-produit-nul`,
`equation-x-carre-egal-a` are being redesigned in parallel; none of their current places (a canal lock, a market, a
film club's screens) uses a tool on bread, a deck cut in lanes or a tide gauge. Their designers must not take the
three (unknown, gesture) pairs of this table.

## Place 1 — « La planche à pain » (`planche`, module 1, key `K.operation`)

**The unknown:** which operation a statement's words call.

**How Zéro arrives:** on foot on the quay of the port, early morning; the boat waits behind, its ramp up. He stops at
the bakery's open counter.

**The scene:** M. Kerbrat's long bread board across the scene, a ruler burnt into its edge, graduated in BAGUETTES from
0 to $\frac72$ (240 px a baguette, 840 px), its ticks at the order's common denominator (sixths, twelfths or eighths:
never finer than 20 px). Two pieces of bread lie on it, each with its length written on its crust. On the wall above,
four real tools: **la pince** (puts two pieces end to end), **le couteau** (cuts off the second length from the end of
the first), **le peigne à parts** (a slicing guide that cuts the first piece in equal parts and keeps some), **le
gabarit à sandwich** (a wooden template of the second length, stepped along the first). Malo's order slip is pinned
beside the board. The formula line on top writes itself when a tool has played: « $\frac56 + \frac23 = \frac32$ ».

**Every piece:** each piece of bread can be grabbed and laid on the ruler (its length read under it); each tool is
dragged onto the bread; the result piece can be measured again; the order slip, tapped, is read again by Zéro.

**VIVRE, goal 1 — « Les commandes du pique-nique ».** Four orders, one of each kind, dealt in a shuffled order. The first
time, the order is played first (Malo reads it, the two pieces slide onto the board), then the hint chip shows a tool
being dragged onto the bread, once.

| Order (Malo) | Words | Right tool | What his tool does when it is not the right one |
| --- | --- | --- | --- |
| « Malo a $\frac56$ de baguette, Chloé $\frac23$. Combien en tout ? » | en tout | la pince: $\frac56 + \frac23 = \frac32$ | couteau: $\frac16$ — « Tu as retiré le pain de Chloé : il ne lui reste rien. » · peigne: $\frac59$ — « Tu as pris une partie du pain de Malo : c'est moins que son morceau seul. » · gabarit: $\frac54$ gabarits — « Tu as compté combien de fois le pain de Chloé tient dans celui de Malo. » |
| « Il reste $\frac53$ de baguette. L'équipage en prend $\frac34$ de baguette. Combien en reste-t-il ? » | il reste | le couteau: $\frac53 - \frac34 = \frac{11}{12}$ | pince: $\frac{29}{12}$ — « Ton pain a grandi alors que l'équipage en a pris. » · peigne: $\frac54$ — « Tu as pris les $\frac34$ du pain : l'équipage prend $\frac34$ DE BAGUETTE, pas les $\frac34$ de ce pain. » · gabarit: $\frac{20}{9}$ — « Tu as compté des parts, la commande demande une longueur. » |
| « On garnit les $\frac35$ d'un morceau de $\frac56$ de baguette. Quelle longueur est garnie ? » | les … de | le peigne: $\frac35 \times \frac56 = \frac12$ | pince: $\frac{43}{30}$ — « La partie garnie dépasse le morceau. » · couteau: $\frac{7}{30}$ — « Tu as coupé $\frac35$ de baguette : la commande parle des $\frac35$ DU morceau. » · gabarit: $\frac{25}{18}$ — « Tu as compté combien de fois $\frac35$ tient dans le morceau. » |
| « Dans $\frac52$ baguettes, combien de sandwichs de $\frac58$ de baguette ? » | combien de | le gabarit: $\frac52 \div \frac58 = 4$ | pince: $\frac{25}{8}$ · couteau: $\frac{15}{8}$ · peigne: $\frac{25}{16}$ — each: « C'est une longueur de pain : la commande demande un NOMBRE de sandwichs. » |

His wrong piece stays on the board with its length; he takes another tool from the wall and the board is set again
from the order's two pieces. Four orders served: the goal is met (« Merci, le panier est prêt »).

**VIVRE, goal 2 — « Une seule commande, un seul essai ».** One order of a kind dealt at random among the four, numbers
of PRÉVOIR's dealt list: the form `choose`, first try is evidence.

**DIRE**

1. « Les $\frac35$ DE ce morceau : quelle opération ? » Right: « Un produit : on prend une partie du morceau. » Wrong:
   « Une somme : on ajoute $\frac35$. » (« Avec une somme, la partie garnie dépasserait le morceau. »), « Une différence : on enlève
   $\frac35$. » (« On n'enlève rien : on garnit une partie. »).
2. « Combien de sandwichs de $\frac58$ dans $\frac52$ : quelle opération ? » Right: « Une division : combien de fois
   $\frac58$ tient dans $\frac52$. » Wrong: « Une multiplication. » (« $\frac52 \times \frac58$ est une longueur de pain,
   pas un nombre de sandwichs. »), « Une soustraction. » (« On ne fait pas qu'un seul sandwich. »).

**PRÉVOIR.** « M. Kerbrat garnit les $\frac23$ d'un morceau de $\frac98$ de baguette. » First by eye: « Plus ou moins
que le morceau ? » (two answers, judged by the world later). Then he types the length; the peigne plays (cuts the piece
in 3 parts of $\frac38$, keeps 2): $\frac34$. HIS length is marked on the ruler beside it. Cases dealt after it (each:
the tool chosen first, then the number): $\frac38 + \frac34 = \frac98$ ; $\frac{11}{6} - \frac14 = \frac{19}{12}$ ;
$\frac94 \div \frac38 = 6$.

**VARIER**

- **The reverse question:** « M. Kerbrat partage $\frac94$ baguettes en 6 sandwichs égaux. Quelle longueur a chacun ? »
  (the same numbers as the last dealt case, turned round): $\frac94 \div 6 = \frac38$. He chooses the tool (the peigne
  with 6 parts, keep 1: the formula line writes $\frac94 \div 6 = \frac16 \times \frac94$), then types. Any other tool
  plays and stays, with the sentence of its column above.
- **The trap:** « Les $\frac23$ du morceau de Malo mesurent $\frac12$ baguette. Quelle longueur a son morceau ? » The
  word « de » is there, but the WHOLE is the unknown: $\frac12 \div \frac23 = \frac34$. If he takes the peigne
  ($\frac23 \times \frac12 = \frac13$): « Les $\frac23$ de $\frac12$ font $\frac13$ : ce n'est pas $\frac12$. » His
  piece stays. The bread is rebuilt with pieces: the $\frac12$ baguette (two thirds of the unknown piece) is drawn
  cut in two equal slices — each one third of the unknown piece —; he drags a third slice of the same length beside them, and the whole piece appears WITHOUT its
  length (the ruler's ticks are in quarters): he types it.
- **Théo's mistake** (family `somme`): « Les $\frac34$ d'un morceau de $\frac45$ de baguette : $\frac34 + \frac45 =
  \frac{31}{20}$. » « Qu'en dis-tu ? » Right: « Une partie ne peut pas être plus longue que le morceau : c'est
  $\frac34 \times \frac45$. » Wrong: « Il fallait soustraire. » (« On ne retire rien du morceau. »), « C'est juste. »
  (« $\frac{31}{20}$ baguette est plus long que le morceau. »). Then he lays the peigne on Théo's piece himself:
  $\frac35$.

**ÉCRIRE — the copy.** « Pour le pique-nique, il reste $\frac{19}{6}$ baguettes. 1) L'équipage du bateau en prend
$\frac14$ de baguette. Quelle longueur de pain reste-t-il ? 2) Avec ce qui reste, combien de sandwichs de
$\frac{5}{12}$ de baguette peut-on faire ? Justifier l'opération choisie. »

- « Il reste : on [[soustrait|additionne|multiplie]]. »
- « Il reste [[35]] / 12 de baguette. »
- « Combien de fois $\frac{5}{12}$ tient : on [[divise|multiplie|soustrait]]. »
- « On peut faire [[7]] sandwichs. »

## Place 2 — « Le pont-garage » (`pont`, module 2, key `K.reste`)

**The unknown:** what part of the WHOLE deck a fraction of what is left is.

**How Zéro arrives:** on foot, up the boat's ramp, onto the car deck; Mme Morvan stands at the ramp with her loading
plan. The boat leaves when the deck is loaded (the sea moves past the rail after the goal).

**The scene:** the car deck seen from above, the whole scene's width: a rectangle 840 × 420 (the boat's length across,
the ramp at the left, the bow at the right). On the left edge, a chalk-line reel (« le cordeau ») that draws lanes along
the boat; on the top edge, a second one that draws cross lines. Cars, then camper vans, wait on the quay at the ramp.
The formula line on top: « voitures $\frac13$ · camping-cars $\frac25$ de ce qui reste ». Each zone of the deck wears
its fraction of the WHOLE once he has found it.

**Every piece:** the reels are dragged (one notch = one more part, snap 2 … 6, or he types the number); a lane, a row
or a cell is tapped to take or give back; a line's end is dragged across the deck; the vehicles drive in by
themselves onto what he took (they never choose for him).

**VIVRE, goal 1 — « Charger le pont ».** « Les voitures prennent $\frac13$ du pont, puis les camping-cars $\frac25$ de
ce qui reste. »

- **Cut the whole:** he drags the lane reel down: 3 lanes. He taps one lane: the cars drive in. « $\frac13$ du pont. »
- **Cut what is left:** he drags the cross reel. If its lines cross the WHOLE deck (he started it over the cars' lane)
  and he takes 2 rows: the camper vans drive onto 2 cells of the cars' lane and stop bumper to bumper: « Tes
  camping-cars prennent $\frac25$ de TOUT le pont : ils roulent sur la voie des voitures. » His lines stay; he drags
  them back to the free part. On the free part only: 5 rows across the 2 free lanes; he taps 2 rows: the campers fit.
- **The proof with pieces:** « Quelle part de TOUT le pont ont les camping-cars ? » He drags the ends of the cross lines
  up across the cars' lane: the deck is now 15 equal cells; the campers' 4 cells light up. He types $\frac{4}{15}$. Then
  « Et ce qui reste libre ? » 6 cells: he types $\frac{6}{15}$ or $\frac25$; $\frac{6}{15}$ is taken and Mme Morvan asks
  « Plus simple ? » (the 6 free cells slide together into 2 whole rows of 3 cells — 2 rows of the 5: $\frac25$ is
  seen, not told).
- An answer of $\frac{11}{15}$ (he added $\frac13 + \frac25$): the 11 cells are ringed: « 11 cases : c'est plus que
  les voitures et les camping-cars ensemble. »

**VIVRE, goal 2 — « Avec les mètres carrés ».** « Ce pont mesure 560 m². Les voitures en prennent $\frac14$, les
camping-cars $\frac25$ de ce qui reste. » A new deck (4 lanes × 5 rows = 20 cells of 28 m², the 28 written once he has
cut). He types each area as the zone fills: cars 140 m², what is left 420 m², campers 168 m², still free 252 m². Then
the fraction of the whole for the campers: $\frac{3}{10}$ (6 cells of 20), and he checks $560 \times \frac{3}{10} =
168$. A wrong area is written on its zone in red and stays: « 224 m² : c'est $\frac25$ de tout le pont. »

**DIRE**

1. « $\frac25$ de ce qui reste : de quoi prend-on les $\frac25$ ? » Right: « Des $\frac23$ du pont restés libres. »
   Wrong: « Du pont entier. » (« Sur tout le pont, les camping-cars rouleraient sur la voie des voitures. »), « De la voie des voitures. »
   (« Les voitures sont garées : on ne les déplace pas. »).
2. « Quel calcul donne la part du pont des camping-cars ? » Right: « $\frac25 \times \frac23$ » Wrong:
   « $\frac13 + \frac25$ » (« $\frac{11}{15}$ : 11 cases, plus que les deux chargements ensemble. »),
   « $\frac25 - \frac13$ » (« On ne retire pas les voitures des camping-cars. »).

**PRÉVOIR.** « Les motos prennent $\frac14$ du pont, puis les vélos $\frac16$ de ce qui reste. Quelle part du pont reste
libre ? » By eye first: « Plus ou moins de la moitié ? » Then he types; HIS fraction is drawn as a dotted outline from
the bow; the deck is cut and loaded by itself (4 lanes, 6 rows — 5 cross lines — on the 3 free lanes, 24 cells: 6, 3,
15):
$\frac58$. Cases dealt after it: $\frac12$ then $\frac15$ of the rest → $\frac25$ ; $\frac38$ then $\frac25$ →
$\frac38$ ; $\frac16$ then $\frac35$ → $\frac13$.

**VARIER**

- **The reverse question:** the deck of goal 2 is shown loaded (cars 140 m², campers 168 m², 560 m²): « Les
  camping-cars ont pris quelle fraction de CE QUI RESTAIT ? » He taps the free part before the campers (420 m²), then
  types $\frac{168}{420}$ → « Plus simple ? » → $\frac25$.
- **The trap:** « La moitié du pont pour les voitures, puis la moitié de ce qui reste pour les camping-cars. Le pont
  est-il plein ? » Two answers by eye (« plein » / « pas plein »), then he cuts and loads it himself: a quarter stays
  free. If he said « plein »: « Une moitié de la moitié, ce n'est pas une moitié : une case sur quatre est vide. »
- **Théo's mistake** (family `ajout`): « Les voitures $\frac15$, puis les camping-cars $\frac34$ de ce qui reste : en
  tout $\frac15 + \frac34 = \frac{19}{20}$ du pont. » « Qu'a-t-il oublié ? » Right: « Les $\frac34$ portent sur les
  $\frac45$ qui restent. » Wrong: « Il fallait multiplier $\frac15 \times \frac34$. » (« Ce serait une part des
  voitures. »), « Rien. » (« Ses $\frac34$ sont pris sur tout le pont : ses rangées de camping-cars passent sur la
  voie des voitures. »). Then he cuts Théo's deck:
  $\frac15 + \frac35 = \frac45$ is seen, 1 lane of 5 stays free.

**ÉCRIRE — the copy.** « Le pont-garage d'un autre bateau mesure 640 m². Les voitures en occupent les $\frac35$, puis
les camping-cars les $\frac38$ de ce qui reste. 1) Quelle aire occupent les voitures ? 2) Quelle fraction du pont
occupent les camping-cars ? 3) Quelle aire reste libre ? »

- « Voitures : $640 \times \frac35 = $ [[384]] m². »
- « Il reste $1 - \frac35 = $ [[2]] / 5 du pont. »
- « Camping-cars : $\frac38$ de ce reste, soit [[3]] / [[20]] du pont. »
- « Il reste [[160]] m² libres. »

## Place 3 — « La chaussée » (`chaussee`, module 3, key `K.priorites`)

**The unknown:** which operation of a calculation comes first — then its value, irreducible.

**How Zéro arrives:** the boat docks at the island, the ramp goes down, he walks off and across the island to the
causeway that leads to the lighthouse's islet. The class can cross on foot while the sea is UNDER the causeway's road.

**The scene:** at the left, a tall tide gauge (« l'échelle de marée ») painted on a post, from $-2$ to $+2$ metres (150
px a metre, 600 px), its 0 at the causeway's road, its ticks at the card's common denominator. The sea fills the scene
to the right, its surface at the gauge's height (A9: the water level IS the gauge's axis, the surface is horizontal and
meets the gauge at its value). The causeway at height 0 runs to the islet and its lighthouse. Mme Le Bihan holds the
tide card; its calculation is laid as TILES on the formula line on top (each fraction a tile, each sign a small tile
between them, brackets as tiles).

**The gesture:** he drags one fraction tile onto its neighbour across a sign — « souder » — (or taps the sign): that
operation is done NOW; the two tiles become one tile with the result, written in a new line under the card; on the
gauge the move is drawn. A product or a quotient makes a RISE arrow (the sea's climb in that time), drawn beside the
gauge; an addition moves the sea by that arrow. When one tile is left, the sea stands at that level. Negative: Zéro and
the class walk the causeway to the islet. Positive: the water covers the road, they wait on the shore.

**What he types:** after each fusion, the new tile's value (two fields). The world plays HIS value (his arrow, his
level). A value that is not the fused operation's is played, stays, and gets a sentence on his number only, chosen by what is true of it — e.g. a rise for $\frac32$ h under the
$\frac23$ m of one hour: « Ta montée d'une heure et demie est plus courte que la montée d'une heure. »; a level under the
starting level while the sea rises: « Ton niveau est plus bas que la mer de départ alors qu'elle monte. »; a right value not irreducible gets « Plus simple ? ».

**Every piece:** each tile is grabbed and fused; the rise arrow is tapped and says its length; the sea's surface can be
dragged up and down along the gauge for an estimate (it snaps back to the world's level after the run); the
graduation switch (« fin / gros ») changes the gauge's ticks.

**VIVRE, goal 1 — « La première marée ».** « À 15 h, la mer est à $-\frac54$ m. Elle monte de $\frac23$ m par heure.
Où sera-t-elle dans $\frac32$ h ? » The card: $-\frac54 + \frac23 \times \frac32$.

- He fuses $\frac23 \times \frac32$: the arrow of one hour is drawn, then half of it again: a rise of 1 m. Then he fuses
  the addition: the sea climbs from $-\frac54$ to $-\frac14$. Under the road: the class walks to the islet.
- He fuses $-\frac54 + \frac23$ first: the sea climbs to $-\frac{7}{12}$; then « $\times \frac32$ » multiplies the
  LEVEL: the sea goes DOWN to $-\frac78$, both levels marked on the gauge: « Entre $-\frac{7}{12}$ et $-\frac78$, ta mer
  redescend alors qu'elle monte : tu as multiplié la hauteur, pas la montée. » His levels stay; the card is laid again.

**VIVRE, goal 2 — « Le marnage ».** « Ce matin, la basse mer était à $-\frac56$ m, la haute mer sera à $\frac76$ m. Les
deux premières heures, la mer monte de $\frac{1}{12}$ puis $\frac{2}{12}$ de son marnage : $\frac14$ en tout. » (The
sailors' rule of twelfths, shown as a strip of 12 equal slices beside the gauge.) The card:
$-\frac56 + \left(\frac76 - \left(-\frac56\right)\right) \times \frac14$.

- The marnage is SHOWN: a bar from $-\frac56$ to $\frac76$ on the gauge, its length unknown until he fuses the bracket:
  $\frac76 - \left(-\frac56\right) = 2$ — « enlever un nombre négatif, c'est ajouter » is seen: the bar goes from the low
  to the high water. Then $\times \frac14$ folds the bar in 4: a rise of $\frac12$. Then the addition: $-\frac13$. They
  can still cross.
- Fusing outside the bracket first is refused by the tiles themselves (the bracket's tiles are held together and glow):
  « La parenthèse est un seul nombre : le marnage. Calcule-le d'abord. » (counted as the family `parentheses`).

**VIVRE, goal 3 — « Une heure de marée », and irreducible.** « La mer monte de $\frac78$ m en $\frac76$ h. Une heure
après la basse mer, à $-\frac12$ m, où est-elle ? » The card: $-\frac12 + \frac78 \div \frac76$.

- The quotient first: the rise of ONE hour. If he types $\frac{42}{56}$ or $\frac68$, the rise arrow is drawn at that
  length and
  Mme Le Bihan asks « Plus simple ? »: he switches the gauge from « fin » to « gros »: the eighths' ticks fade, the
  quarters stay, and the same mark is read $\frac34$ (the support lesson's skill, lived on the gauge). He types
  $\frac34$.
- Then $-\frac12 + \frac34 = \frac14$: positive, the water covers the road: the class waits on the shore (« On
  attendra la marée descendante. »). A result typed $\frac28$ gets the same « Plus simple ? ».
- Left to right, $\left(-\frac12 + \frac78\right) \div \frac76 = \frac{9}{28}$: « Tu as divisé la hauteur de la mer par
  un temps : ce n'est plus une hauteur. »

**DIRE**

1. « Dans $-\frac54 + \frac23 \times \frac32$, que calcule-t-on d'abord ? » Right: « Le produit : c'est la montée de la
   mer pendant $\frac32$ h. » Wrong: « L'addition : on lit de gauche à droite. » (« Dans cet ordre, la mer
   redescendrait pendant qu'elle monte. »), « Peu importe l'ordre. » (« Les deux ordres n'ont pas mis la mer à la même hauteur. »).
2. « Que mesure $\frac76 - \left(-\frac56\right)$ ? » Right: « Le marnage : de combien la mer monte de la basse à la
   haute mer. » Wrong: « La hauteur de la mer à midi. » (« Ce nombre est la longueur de la barre, pas un niveau. »),
   « Rien : deux hauteurs ne se soustraient pas. » (« La barre entre les deux hauteurs mesure ce nombre. »).

**PRÉVOIR.** « $-\frac53 + \frac34 \times \frac43$ : pourra-t-on passer ? » By eye first: he drags the sea's surface
along the gauge to where he thinks it will stop (« sous la route » or « sur la route » is read from it). Then he types
the level; the card is fused by the world in the order of the priorities, the sea moves: $-\frac23$. His mark stays on
the gauge. Cases dealt after it: $-\frac76 + \frac34 \times \frac49 = -\frac56$ ; $-\frac58 + \frac38 \div \frac34 =
-\frac18$ ; $-\frac16 + \frac56 \times \frac35 = \frac13$ (over the road: they wait).

**VARIER**

- **The reverse question — place the brackets:** « Mme Le Bihan a perdu les parenthèses de sa fiche. La mer doit
  finir à $-\frac13$. » The card $-\frac56 + \frac76 + \frac56 \times \frac14$ and a pair of bracket tiles he drags to
  span two or three tiles. Without brackets, or around the two first terms: $\frac{13}{24}$; around the three first terms:
  $\frac{7}{24}$ (each shown and kept if he chose it); around $\frac76 + \frac56$: $-\frac13$ — the same marnage as goal 2, because $\frac76 - \left(-\frac56\right)
  = \frac76 + \frac56$.
- **The trap:** « $\left(-\frac12 + \frac34\right) \times \frac23$ » — it looks like « the product first », but the
  bracket comes before it: $\frac14 \times \frac23 = \frac16$ (over the road: they wait). If he drags $\frac34$ onto
  $\frac23$ (or taps the ×), the fusion is refused as in goal 2: the tile glides back, the bracket glows, « La
  parenthèse passe avant le produit. » (family `parentheses`). The world does not show the value; he fuses again.
- **Théo's mistake** (family `gauche-droite`): « $-\frac23 + \frac56 \times \frac25 = \frac16 \times \frac25 =
  \frac{1}{15}$. » « Qu'a-t-il fait ? » Right: « Il a additionné avant de multiplier. » Wrong: « Il s'est trompé de
  signe. » (« $-\frac23 + \frac56$ fait bien $\frac16$. »), « Rien. » (« Le produit passe avant l'addition. »). Then he
  fuses Théo's card in the right order himself: $-\frac13$.

**ÉCRIRE — the copy.** « À 14 h, la mer est à $-\frac74$ m par rapport à la route de la chaussée. Elle monte de
$\frac56$ m par heure. On veut savoir si l'on peut encore passer à 15 h 30. 1) Écrire le calcul de la hauteur de la mer
à 15 h 30. 2) Le calculer, sous forme irréductible. 3) Conclure. »

- « Durée : 1 h 30 min, soit [[3]] / 2 h. »
- « On calcule d'abord [[le produit|la somme]] : la montée en 1 h 30 vaut [[5]] / 4 m. »
- « Hauteur : $-\frac74$ plus cette montée, soit [[−2]] / 4, sous forme irréductible [[−1]] / [[2]] m. »
- « La mer est [[sous|sur]] la route : on [[peut|ne peut pas]] encore passer. »

## The windows — the three keys

Each window opens after its place's copy (« J'ai compris ▶ »): the idea, the formula, the method, the trap, « Au
brevet », with HIS numbers as the example; text and voice in the left part, the BENCH in the larger right part, about
770 × 620 px (scene 720 × 440 under the bench's top rows). The bench only shows, never marks; nothing of it is on the
resume tape.

| Key | Formula | Example (his numbers) | Trap |
| --- | --- | --- | --- |
| `K.operation` | en tout : $a + b$ · il reste : $a - b$ · les $\frac{n}{d}$ de $a$ : $\frac{n}{d} \times a$ · combien de fois $b$ dans $a$ : $a \div b$ | $\frac35 \times \frac56 = \frac12$ | « les $\frac23$ du morceau mesurent $\frac12$ » : the whole is unknown, a division |
| `K.reste` | $\frac{c}{d}$ de ce qui reste $= \frac{c}{d} \times \left(1 - \frac{a}{b}\right)$ du tout | $\frac25 \times \frac23 = \frac{4}{15}$ | a half, then half of the rest: a quarter stays |
| `K.priorites` | parenthèses, puis $\times$ et $\div$, puis $+$ et $-$ ; un résultat irréductible | $-\frac54 + \frac23 \times \frac32 = -\frac54 + 1 = -\frac14$ | $\left(-\frac12 + \frac34\right) \times \frac23$: the bracket first |

**Bench 1 — « Le plan de travail »** (`data-iy-lab="planche"`). The board and its ruler (0 … $\frac72$), two pieces
$A$ and $B$ whose ends he drags (snap to the ticks of the case's common denominator — twelfths or eighths, ≥ 20 px —;
the twenty-fourths, 10 px, are never a snap) or whose fractions he types (any denominator up to 24); the four tools he drags onto
the bread. The formula line on top writes the calculation; what it says: the result as a length, or for the gabarit a
count « 4 sandwichs et les $\frac23$ d'un sandwich » when it is not whole (the $\frac14$ left over is laid beside the
template). Ready cases: « en tout » ($\frac56$,
$\frac23$), « il reste » ($\frac53$, $\frac34$), « les $\frac35$ de » ($\frac56$), « combien de sandwichs »
($\frac52$, $\frac58$), « pas un nombre entier » ($\frac74 \div \frac38 = \frac{14}{3}$), and the trap « les $\frac23$
mesurent $\frac12$ ». Challenges: (1) « Trouve deux morceaux dont le produit est plus court que chacun des deux »
(opening state $A = \frac74$, $B = \frac23$: $\frac74 \times \frac23 = \frac76$, so it is false at first); (2) « Fais exactement 6 sandwichs ».

**Bench 2 — « Le plan de chargement »** (`data-iy-lab="pont"`). The deck; the lane reel sets $b$ and taps set $a$; the
cross reel on the free part sets $d$ and taps set $c$; « prolonger » carries the cross lines across. On top:
$\frac{c}{d} \times \left(1 - \frac{a}{b}\right) = \ldots$ and « libre : … ». Ready cases: $\frac13$ then $\frac25$;
$\frac14$ then $\frac13$ (the two shares are equal); the trap $\frac12$ then $\frac12$; $\frac16$ then $\frac25$.
Challenges: (1) « Laisse exactement la moitié du pont libre » ($\frac14$ then $\frac13$, $\frac16$ then $\frac25$,
…); (2) « Fais que les deux chargements aient la même place » ($\frac14$ then $\frac13$, $\frac16$ then $\frac15$, …).

**Bench 3 — « L'échelle de marée »** (`data-iy-lab="chaussee"`). The gauge and the sea; a card of three fraction tiles
(typed, sign included) and two sign tiles he taps to change (+, −, ×, ÷); a bracket pair he drags onto two neighbours or
removes; he fuses in his order, the sea follows each step; beside it, in grey, the order of the priorities run by the
bench, so the two levels are compared. A « fin / gros » switch on the gauge. Ready cases: $-\frac54 + \frac23 \times
\frac32$; the trap $\left(-\frac12 + \frac34\right) \times \frac23$; $-\frac12 + \frac78 \div \frac76$; « Plus
simple ? » $\frac68$. Challenges: (1) « Place les parenthèses pour que la mer passe au-dessus de la route » (card $-\frac12 + \frac34
\times \frac23$, which stops AT the road, 0; around the two first: $\frac16$); (2)
« Trouve une marée qui s'arrête juste à la route » (e.g. $-\frac34 + \frac12 \times \frac32 = 0$).

**Mistake families** (one repair sentence each; the second of a family since the last repair opens a short repair
gesture on HIS numbers): `somme` (adds where the words take a part), `produit` (multiplies where they count « combien de
fois »), `tout` (takes the second fraction of the whole), `ajout` (adds the two fractions of a chain), `gauche-droite`
(computes from left to right), `parentheses` (ignores a bracket), `signe` (loses a minus sign, or subtracts a negative
as a positive), `irreductible` (leaves $\frac68$). Repairs built first: `tout` (he re-cuts only the free lanes of his own
deck) and `gauche-droite` (he builds the rise arrow before the sea moves); the others keep their sentence.

## The check-up — knowledge only, easy first, no clock, never evidence

« $\frac12 + \frac14$ » ($\frac34$ ; wrong $\frac26$, $\frac18$) · « $\frac23 \times \frac35$ » ($\frac25$ ; wrong
$\frac58$, $\frac{10}{9}$) · « $\frac{18}{24}$ sous forme irréductible » ($\frac34$ ; wrong $\frac{9}{12}$, $\frac68$)
· « $3 + 4 \times 5$ » (23 ; wrong 35, 60) · « $\frac34 \div \frac12$ » ($\frac32$ ; wrong $\frac38$, $\frac23$) ·
« $-\frac13 + \frac12$ » ($\frac16$ ; wrong $-\frac56$, 0). Topics: « Les quatre opérations sur les fractions » (a name:
the 4e lesson `comparer-et-additionner-des-fractions` is not built), « Rendre une fraction irréductible » (a link: v2),
« Les priorités de calcul » (a name, 5e).

## The last round

1. **The parcel run — five questions:** « Il reste $\frac34$ de baguette, on en mange $\frac13$ de baguette : il
   reste… » ($\frac{5}{12}$ ; wrong $\frac14$, $\frac{13}{12}$) · « Les $\frac34$ de $\frac49$ de baguette » ($\frac13$ ;
   wrong $\frac{43}{36}$, $\frac{27}{16}$) · « $\frac14$ du pont, puis $\frac23$ de ce qui reste : il reste… »
   ($\frac14$ ; wrong $\frac{1}{12}$, $\frac12$) · « $-\frac13 + \frac34 \times \frac23$ » ($\frac16$ ; wrong
   $\frac{5}{18}$, $-\frac56$) · « Combien de sandwichs de $\frac38$ de baguette dans 3 baguettes ? » (8 ; wrong
   $\frac98$, $\frac18$).
2. **The sort — four notebooks, four trays** (« une somme », « une différence », « un produit », « un quotient »):
   « Deux sacs de pain de $\frac34$ kg et $\frac12$ kg : combien en tout ? » (somme, $\frac54$) · « Les $\frac25$ des
   $\frac34$ du pont » (produit, $\frac{3}{10}$) · « Combien de verres de $\frac16$ L dans $\frac32$ L ? » (quotient, 9)
   · « La traversée dure $\frac54$ h, on en a fait $\frac13$ h : combien de temps reste-t-il ? » (différence,
   $\frac{11}{12}$ h). A notebook in the wrong tray glides back with what its operation would make (« une longueur, pas
   un nombre de verres »).
3. **The opening problem as a brevet copy:** « Chloé part avec son téléphone chargé à fond. La vidéo de l'aller prend
   $\frac15$ de la batterie, puis le GPS de l'île $\frac14$ de ce qui reste. Le retour demande la moitié de la
   batterie. 1) Quelle fraction de la batterie le GPS prend-il ? 2) Écrire en un seul calcul la fraction qui reste, puis
   la calculer. 3) Le téléphone tiendra-t-il pendant le retour ? »

   - « Après la vidéo, il reste $1 - \frac15 = $ [[4]] / [[5]] de la batterie. »
   - « Le GPS en prend $\frac14$, soit [[1]] / [[5]] de la batterie. »
   - « Il reste $1 - \frac15 - \frac14 \times \left(1 - \frac15\right)$. »
   - « On calcule d'abord [[la parenthèse|le produit|de gauche à droite]]. »
   - « Il reste [[3]] / [[5]] de la batterie. »
   - « C'est [[plus|moins]] que $\frac12$ : le téléphone [[tiendra|ne tiendra pas]] pendant le retour. »

**End card:** his opening answer beside the proved one, « $\frac35$ ».

## The numbers — all recomputed

Place 1: $\frac56 + \frac23 = \frac32$ · $\frac53 - \frac34 = \frac{11}{12}$ · $\frac35 \times \frac56 = \frac12$ ·
$\frac52 \div \frac58 = 4$ · his wrong tools: $\frac16$, $\frac59$, $\frac54$ ; $\frac{29}{12}$, $\frac54$,
$\frac{20}{9}$ ; $\frac{43}{30}$, $\frac{7}{30}$, $\frac{25}{18}$ ; $\frac{25}{8}$, $\frac{15}{8}$, $\frac{25}{16}$ ·
ticks: sixths, twelfths, sixths (the peigne's part of $\frac56$ in 5 is $\frac16$), eighths · every length ≤ $\frac72$ ·
$\frac23 \times \frac98 = \frac34$ · $\frac38 + \frac34 = \frac98$ · $\frac{11}{6} - \frac14 = \frac{19}{12}$ ·
$\frac94 \div \frac38 = 6$ · $\frac94 \div 6 = \frac38$ · $\frac12 \div \frac23 = \frac34$ (wrong $\frac13$) ·
Théo $\frac34 + \frac45 = \frac{31}{20}$, right $\frac35$ · bench 1: $\frac74 \div \frac38 = \frac{14}{3}$,
4 sandwichs and $\frac14$ left $= \frac23$ of a sandwich; challenge 1 opens on $\frac74 \times \frac23 = \frac76 > \frac23$ ·
copy $\frac{19}{6} - \frac14 = \frac{35}{12}$,
$\frac{35}{12} \div \frac{5}{12} = 7$.

Place 2: $\frac13$ then $\frac25$: rest $\frac23$, campers $\frac{4}{15}$, used $\frac35$, free $\frac25 = \frac{6}{15}$
(15 cells: 5, 4, 6; the 6 free cells fill 2 whole rows of 3: $\frac25$; the wrong whole cut puts 2 cells on the cars) · added $\frac{11}{15}$ · 560 m²: 140, 420, 168,
252 m², cells of 28 m², campers $\frac{3}{10}$, free $\frac{9}{20}$; the wrong area $\frac25 \times 560 = 224$ m² and
$\frac25 \times 420 = 168$ · reverse $\frac{168}{420} = \frac25$ · $\frac14$ then $\frac16$: free $\frac58$ (24 cells:
6, 3, 15) · $\frac12, \frac15 \to \frac25$ · $\frac38, \frac25 \to \frac38$ · $\frac16, \frac35 \to \frac13$ · trap
$\frac12, \frac12 \to \frac14$ free · Théo $\frac15 + \frac34 = \frac{19}{20}$, right used $\frac45$ · copy 640 m²:
384, $\frac25$, 256, 96 m² $= \frac{3}{20}$, 160 m² $= \frac14$ · benches: $\frac14, \frac13$ and $\frac16, \frac15$
make equal shares; $\frac14, \frac13$ and $\frac16, \frac25$ leave $\frac12$.

Place 3: $\frac23 \times \frac32 = 1$, $-\frac54 + 1 = -\frac14$ · his order $-\frac{7}{12}$ then $-\frac78$ ·
twelfths $\frac{1}{12} + \frac{2}{12} = \frac14$ · marnage $\frac76 - \left(-\frac56\right) = 2$, rise $\frac12$,
level $-\frac13$; no bracket $\frac{13}{24}$ · $\frac78 \div \frac76 = \frac{42}{56} = \frac68 = \frac34$, level
$\frac14$ ($\frac28$); left to right $\frac{9}{28}$ · $-\frac53 + 1 = -\frac23$ · $-\frac76 + \frac13 = -\frac56$ ·
$-\frac58 + \frac12 = -\frac18$ · $-\frac16 + \frac12 = \frac13$ · brackets: none or the two first $\frac{13}{24}$,
$\left(\frac76 + \frac56\right) \to -\frac13$, the three first then $\times \frac14$: $\frac{7}{24}$ · trap $\frac16$ (product first: 0) · Théo $\frac{1}{15}$, right
$-\frac13$ · copy $\frac56 \times \frac32 = \frac54$, $-\frac74 + \frac54 = -\frac24 = -\frac12$ · bench
$-\frac34 + \frac12 \times \frac32 = 0$; challenge 1 $-\frac12 + \frac34 \times \frac23 = 0$, bracketed $\frac16$ · every level within $[-2 ; 2]$.

Opening: $\frac14 \times \frac45 = \frac15$, left $\frac35$; mistaken $\frac{11}{20}$ left, $\frac{9}{20}$ used;
$\frac35 - \frac12 = \frac{1}{10} > 0$. Check-up and last round as written above (each wrong answer recomputed: the
two wrong answers of every question differ from the right one and from each other).

**Collisions (D12).** The script compared every number ≥ 100 (560, 140, 420, 168, 252, 224, 640, 384, 256, 160) and every
pair whose two numbers are ≥ 10 ($\frac{35}{12}$, $\frac{11}{20}$, $\frac{25}{18}$, $\frac{29}{12}$, $\frac{19}{12}$,
$\frac{13}{24}$, $\frac{42}{56}$, $\frac{19}{20}$, $\frac{11}{15}$, $\frac{43}{30}$, $\frac{25}{16}$, $\frac{31}{20}$,
$\frac{27}{16}$, $\frac{43}{36}$, $\frac{9}{28}$, $\frac{17}{12}$, 560 and 140, 420 and 168, 420 and 252, 640 and 384,
256 and 96, 256 and 160) with the lesson's bank, its class board and the chapter's stories as they were on 2026-12-11
(no `world/story.js` exists yet in the chapter: the three others are being redesigned): none is taken. Three choices
were changed for it during the design: the opening is $\frac15$ then $\frac14$ (the class board already uses
$\frac13$, $\frac14$, $\frac{7}{12}$, $\frac{5}{12}$), the copy of place 1 is $\frac{19}{6}$ and $\frac{5}{12}$ (the
board's 15 and 12), bench 1's non-whole case is $\frac{14}{3}$ (the bank's 21 and 8). Areas avoid the bank's numbers ≥ 100
(100, 105, 112, 120, 125, 135, 144, 147, 150, 175, 180, 210, 225, 245, 250, 270,
300, 320, 450, 600). `world/story.test.js` must read the same sources again — and the three sibling stories once they
exist; a pair that collides at the build is replaced, and the replacement written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js`; never a question's options; every spoken sentence on
screen; `--count` first, later passes with `--missing`. **A fraction is read as a French pupil says it** — « cinq
sixièmes », « moins sept quarts », « onze douzièmes », « trois vingtièmes »; past the denominator 20, or for a
fraction under study (« Plus simple ? » on $\frac{42}{56}$), « 42 sur 56 ». `fraction-irreductible` reads « a sur b »
in its own `voice.js`: a shared `fractionsSpoken` in `kit2d/spokenMath.js` (with its test) is owed by this lesson, and
that lesson keeps its own reading. A bracket is read by `bracketsSpoken`: « moins cinq sixièmes, plus sept sixièmes
moins moins cinq sixièmes, le tout multiplié par un quart » — check that « moins moins » is read « moins la parenthèse
moins cinq sixièmes ». Sentences on HIS numbers stay text. Sounds (real CC0 recordings, one `SOURCES.md`): a bread
knife on a crust, a wooden board, the boat's horn, car tyres on a steel ramp, waves and gulls, water lapping on stones.

## The walk — `apps/web/e2e/island-day.mjs`, 1366×768

On the model of `automata-museum.mjs`, with `IY_FROM` (start at a place) and `IY_NOVOICE` (skip the voice waits): real
mouse gestures (a tool dragged onto the bread, the reels dragged, cells tapped, line ends dragged across, tiles fused,
a bracket pair dragged, the gauge switch); a wrong try first in each place (the couteau on « en tout », the cross reel
over the whole deck, the addition fused first) asserting HIS value is on screen and the right one is not; the
prediction run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its card
(the longest: $-\frac56 + \left(\frac76 - \left(-\frac56\right)\right) \times \frac14$ on the formula line, and Théo's
card of place 3); the three benches, each case and one challenge; the map as a teacher and as a student; a place left by
the map says nothing more; `E2E_RESUME=1` inside each place; the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/islandDay/` (`IslandDay.jsx`, `engine.js`, `art.js`, `field.js` — the
  ruler and the tools, the deck's grid, the gauge and the tiles, and their arithmetic on `vault/math.js` —,
  `labs.js` (the three benches, `benchOf`), `islandDay.css`, `islandDay.test.js`, `places/common.js`,
  `places/planche.js`, `places/pont.js`, `places/chaussee.js`), prefix `iy` (free on 2026-12-11), on
  `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` becomes the kit2d STORY (with `story.test.js`, its own oracle), `world/voice.js`, `deck.js`,
  `deck.test.js`, the pack on `island-day`; `lesson.config.js` (by the blueprint) gets the new module titles.
  `board/`, `practice.js`, `evidence.js`, `knowledge.js` stay, their texts corrected where they name the juice bar;
  `bank.blueprint.mjs` is not touched. Today's road (`world/places.js` on `tunable-world`, kind `jug`) and the older
  `world/yard.js` (`riddle-isle`) leave with their tests once nothing reads them (`world/waves.js` and the bank's
  generators: check who imports `yard.js` first).
- `kit2d/spokenMath.js › fractionsSpoken` and its test.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- The kind `jug` of `tunable-world` then has no lesson: list what still reads it before deleting anything, and report it.

## The risks

1. **The four tools must be told apart by their gesture, not by a sign.** If the tools wear « + − × ÷ » from the start,
   place 1 becomes the old « choose the button ». The tools show their sign only on the formula line, after they have
   played.
2. **Fractions as lengths of bread** must be exact on the ruler: twenty-fourths are 10 px at 240 px a baguette — too
   fine to drag. The ruler shows only the order's denominator's ticks (≥ 20 px), the snap does the rest.
3. **The deck's cross lines over the cars' lane** are the place's whole point: the world must LET him cut the whole deck
   and load wrong, and show the campers on the cars, not refuse the cut.
4. **Multiplying a level (place 3, wrong order)** must be drawn honestly: the sea really goes to $-\frac78$ and the two
   marks stay; no arrow pretends to be a rise.
5. **« Plus simple ? » never says « faux »**: $\frac{6}{15}$, $\frac68$, $\frac{42}{56}$ are RIGHT values not yet
   irreducible; the evidence counts them as `irreductible`, not as a wrong value.
6. **Negative fractions typed**: the « − » key in the top field, and « −1/2 » pasted as one string, both work; « 1/−2 »
   is refused with « Le signe se tape en haut. ».
7. **Tides are real but simplified**: the rule of twelfths is named once as the sailors' rule; the rest of the place
   uses a regular rise per hour, said in each card. A teacher will not find a false fact.

## The adversarial check (2026-12-11)

Every number, length in px and key count recomputed by `calculer-avec-des-fractions-check.mjs` (independent of the
design's script): all values of the page were right; the defects were elsewhere. **Changed:**

1. Key presses: the longest typed answer is $\frac{168}{420}$, 7 presses (was « $\frac{13}{24}$, 4 », which takes 5
   and is never typed).
2. Place 2, goal 1: « Plus simple ? » regrouped the 6 free cells « by pairs into 3 of the 5 rows », which shows
   $\frac35$; they now fill 2 whole rows of 3 cells: $\frac25$.
3. Place 2, PRÉVOIR: « 6 cross lines » made 7 rows; it is 6 rows (5 lines).
4. Place 2, Théo's « Rien »: « les camping-cars écrasent les voitures » was false ($\frac15 + \frac34 < 1$); it now
   says his $\frac34$ are taken on the whole deck, over the cars' lane.
5. Three DIRE reactions assumed a mistake he may not have made (« Ta partie garnie dépassait », « Tes camping-cars
   roulaient », « Ta mer est redescendue »): now conditional, about the choice he just made.
6. Place 1, the reverse question offered « the division by 6 », a tool that does not exist: the peigne alone.
7. Place 1, the trap: the rebuilt whole piece showed its length after a wrong try; it now appears without it and he
   types it.
8. Place 3, the trap: « the tiles let him only if he breaks the bracket » named no gesture; the fusion is refused as in
   goal 2.
9. Copies: place 3 printed $\frac32$ and $\frac54$, answers of earlier holes; place 1 printed « − », the answer of
   its first hole. Rewritten so that no line prints another hole's answer ($-\frac24$ is now a hole too).
10. Last round copy, question 3 « avec son GPS allumé » was ambiguous: « Le téléphone tiendra-t-il pendant le
    retour ? ».
11. Bench 1: « snap to the twenty-fourths » (10 px) contradicted risk 2 — snap to the case's ticks, any fraction
    typed; « les $\frac23$ d'un cinquième » was wrong — « les $\frac23$ d'un sandwich »; challenge 1 now gives $B$.
12. Bench 3, challenge 1 had no card (the ready cards cannot go above the road with brackets): $-\frac12 + \frac34
    \times \frac23$.
13. Place 3: what he types after each fusion, and what the world says to a wrong typed value, were missing; the quotient
    of goal 3 was « set as a level » while it is a rise.
14. Added: the library verb of every gesture, and a layout in scene coordinates for each place.

**Left to decide (the founder):** the world is again an island in the chapter whose older world was `riddle-isle`
« L'île aux énigmes » (retired with this lesson, but a student may remember it); the tide is simplified (a regular
rise per hour after the rule of twelfths is named once); the gauge's ticks in twelfths are 12.5 px and in
twenty-fourths 6.25 px — the « fin / gros » switch and typing carry the precision, the sea's estimate drag snaps to the
card's ticks only; place 1 shows $\frac35$ as a piece of bread in the « les $\frac35$ de » order (needed for the wrong
tools to play), which a teacher may find odd.
