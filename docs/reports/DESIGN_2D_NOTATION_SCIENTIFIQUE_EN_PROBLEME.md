# 2D design — `notation-scientifique-en-probleme` on its own world « Les coulisses de l'aquarium » (`aquarium-backstage`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`notation-scientifique-en-probleme-nums.mjs`, exact rationals, 131 lines,
« every line ok »), then again by an independent check (`notation-scientifique-en-probleme-check.mjs`, fixed-point
BigInt, 79 checks, 0 fail) after the adversarial review of the same day (« Review corrections » at the end); `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lesson of the arithmetic chapter built on kit2d — `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`) once
it is built, and `decomposer-en-facteurs-premiers` (`gameworld/honeyHarvest/`) for a place on `kit2d/place.js`.

## The brief — each skill and where it is taught

| Learning point                                                                 | Key (id kept)                         | Place                          |
| ------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------ |
| P1 — write a number in scientific notation, from its decimal writing           | `K.ecrire` « La notation scientifique » | 1. Les panneaux des bassins  |
| P1 (from a result) + P2 — a product or a quotient, then back to ONE digit      | `K.calculer` « Produit et quotient »  | 2. La cuisine des soigneurs    |
| P3 — « combien de fois » is a quotient; its size is an order of magnitude      | `K.ordre` « L'ordre de grandeur »     | 3. Le tunnel et la salle des pompes |

The three keys, their order and their ids stay (`world/yard.js › K`: `ecrire`, `calculer`, `ordre`; the lesson has no
`journey.js`): three places. P1's « à partir d'un résultat de calcul » is not a place of its own (A4bis): it is the
SPLIT beat of place 2, where a result like $20 \times 10^{7}$ is brought back to one digit. The modules of
`lesson.config.js` keep their ids, numbers and slugs (`le-phare`, `le-calculateur`, `combien-de-fois`…); titles and
descriptions are rewritten. Out of scope, never shown (`teachingScope.exclude`): sums of numbers in scientific notation,
the prefixes (kilo, méga, micro): every length is in metres, every volume in litres.

## The story — its own, logical

The 3e pupils do their « stage d'observation » — a real week of every French 3e year. Romane and Gabin do theirs
behind the scenes of the town's aquarium, and Zéro comes with them. The aquarium is changing its panels (« trop de
zéros, les visiteurs ne lisent pas »), its kitchen prepares millions of tiny animals for the fish larvae, and the big
tank's pump has broken down: the spare pump is much smaller. Everything there is either enormous (litres of sea water,
visitors) or tiny (larvae, plankton): the lesson's two sizes are the aquarium's daily life.

- **Zéro** walks (indoors, on foot, no vehicle): along the glass of the public corridor, in the kitchen, in the tunnel
  under the big tank, down to the pump room. The ride between two places is the kit's (A20).
- **People:** Mme Delaunay (the head keeper, « soigneuse-cheffe »), Nadia (the pump technician), Romane and Gabin (the
  two pupils in « stage »), Enzo (a third pupil, whose mistakes are discussed). None of these names is used in the
  chapter's two other lessons today, nor in this lesson's bank.
- **Words before the first window:** « bassin », « panneau », « larve », « plancton » (« rotifère », « copépode »,
  « artémie », « phytoplancton », each shown with its picture and its size before it is used), « débit » (litres per
  minute, shown on the pump's plate). The words « notation scientifique » are born in window 1, « ordre de grandeur »
  in window 3 and nowhere before.
- No money, no brand, no ticket price. Things are counted and measured; nothing is sold.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters of an exhibition, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest
boxes, school mural, automata museum, the Nile, a treetop park, a swimming pool, a school fair, a shared garden, a film
club, a juice bar, a canal and market, a print workshop, a hike to a lake, a tower's lifts — and today's designs of
the skatepark and the giant game. **The old world of this lesson** (« Le labo de sciences »: the Moon, the Sun, a
bacterium, a lighthouse) and **the class board** (a forest, a red blood cell, a pile of sheets, a town's water, a bath
and a drop, the Earth and the Moon) are not used. **The bank** speaks of a road, a lake, a string and an ant, a beach,
a river, a forest, a library, a field, a hive, a cloud: none is used, and no pair of the bank's numbers either (the
script checks every line against the bank's 50 cases, the class test and the board).

## The opening question

**Asked at the start, by instinct:** « Le grand bassin de l'aquarium contient $2\,400\,000$ L d'eau de mer. Sa grande
pompe est en panne ; la pompe de secours filtre $400$ L par minute. Combien de temps faut-il pour que toute l'eau
passe une fois dans le filtre ? » Answers (shuffled): « Environ 2 heures » (6 000 read as seconds: 100 min),
« Environ 4 jours », « Environ 8 mois » (6 000 read as hours: 250 days). Nothing is judged.

**Proved at the end** as a brevet copy: $2\,400\,000 = 2{,}4 \times 10^{6}$, then
$\dfrac{2{,}4 \times 10^{6}}{4 \times 10^{2}}$ $= 0{,}6 \times 10^{4}$ $= 6 \times 10^{3}$ min, that is $100$ h: a
little more than 4 days (4 days and 4 hours).

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (sea-glass blues, sand, thin
  grey lines), shapes brand blue, the numbers and the handles dark and saturated.
- The formula line is at the top, centred, in KaTeX; it grows with what he does.
- **A card's formula fits the card** (2026-12-11): a chain is cut into one `$…$` per « = »; no screen shows a sentence
  pushed out of Zéro's card (text column ≈ 218 px).
- **Formulas are read as a teacher says them**: `spoken` on `kit2d/spokenMath.js` — « 2,4 fois 10 puissance 6 »,
  « 10 puissance moins 3 », « = » is « est égal à ». Today `spokenMath.js` reads only squares: a `powersSpoken`
  (with its test) is added to the kit (a kit change, the first lesson that needs it).
- **The machine judges.** A writing he makes is UNFOLDED (the panel shows the decimal number it stands for, the gauge
  shows how many marks), a calculation is MULTIPLIED BACK, a « combien de fois » is LAID OUT or RUN (the copies along
  the shark, the pump running his minutes). What he set stays on screen.
- A number is typed (« ⌨ tape le nombre », a caret); the exponent field takes « − » from the keyboard and has a ± key.
  A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A
  prediction is run, then a new case is dealt. Choices are shuffled at display.
- No line of a copy prints the answer of another hole; the copy's conclusion is never asked twice.
- A drop is accepted anywhere on the object he sees; a refused piece glides back.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** the PLACE OF THE COMMA, i.e. the exponent (place 1); the WRITING OF A RESULT (place 2);
  WHICH quantity is divided by which, and how big the answer is (place 3).

| Place | Unknown | Gesture (library name) | Object |
| --- | --- | --- | --- |
| 1 | the exponent: how many ranks the comma moves | **slide a marker along a row, snapping to ranks** (← → keys too) — `h.slide` (track: line, step: one rank) | the brass comma clip on the panel's painted digits, and the tank's gauge |
| 2 | the scientific writing of a product / quotient | **sort pieces into two trays** (`h.sortInto`), then **split a piece into two factors** (a tap, `h.tap`) **and carry one** (`h.carry`) | the two-part magnet labels of the jars and tanks, the counter's two trays, the slate's one-digit slot |
| 3 | which divides which, and the size | **build a fraction by dropping two cards top / bottom** (`h.slots`), then **lay copies along a length** / **run a machine for a typed time** (`h.commit`, the world draws the result) | the shark's and the plankton's cards, the strip under the shark, the pump and the tank's « filtered » level |

## Place 1 — « Les panneaux des bassins » (`panneaux`, module 1, key `K.ecrire`)

**The unknown:** where the comma must stop, so how many ranks it moves: the exponent.

**The scene:** the public corridor along the big tank, seen from inside (the glass fills the screen, fish shadows
pass, and the zebra shark of the big tank glides by with its small sign « 2,4 m »). On the glass, a long new panel: the number painted as big digit tiles, the unit after them, and a brass comma
clip sitting after the last digit. Under the digits, the line $2\,400\,000 \times 10^{0}$. On the left edge of the
glass, the tank's GAUGE: a vertical scale whose marks are worth $10^{n}$ L — the $n$ of the panel — and the water
reaching the number of marks the front number says.

**Layout (scene coordinates, 960 × 712):** formula line at the top, centred, y 20–64. The panel x 150–890, y 200–320:
digit tiles 64 × 88 px, 8 px apart (9 tiles at most = 640 px, centred), the comma clip 20 × 44 px in the gap between
two tiles, the rank count big above it (« 3 rangs »), the unit after the last tile. Under it, y 340–380, the line
$N \times 10^{n}$; « même nombre ✓ » y 400. « Afficher ▸ » just below the clip, following it. The gauge x 40–110,
y 110–650: 30 marks of 18 px, labelled $10^{n}$ in KaTeX; above 30 marks the water spills over the top and the gauge
says « plus de 30 graduations » (so at $2\,400\,000 \times 10^{0}$, …, $240 \times 10^{4}$ it overflows; from
$24 \times 10^{5}$ it reads). The clip moves between the first digit's left and the last digit's right (goal 1 to
the left only from its start; goal 2 to the right only); Mme Delaunay stands at x 820, Zéro walks in at x 760, both on
the floor line y 640. What is judged: the stop of the clip at « Afficher ».

**VIVRE, goal 1 — « Trop de zéros ».** Mme Delaunay: « Personne ne lit sept chiffres. Écris le volume avec un seul
chiffre avant la virgule. » A dotted path shows the gesture once (A5). He drags the clip to the left: it snaps
between two digits, a « ×10 » bubble rises from it into the power, the line follows live — $240\,000{,}0 \times
10^{1}$, … —, and the gauge redraws: its marks are worth ten times more, the water reaches ten times fewer marks.
« Afficher ▸ » (by the clip) lights the panel.

- Stopped at $24 \times 10^{5}$: the gauge shows 24 marks, too many to read: « $24$ a deux chiffres avant la
  virgule. » The panel stays as he left it.
- Stopped at $0{,}24 \times 10^{7}$: the water does not reach the first mark: « Il y a un zéro avant la virgule. »
- At $2{,}4 \times 10^{6}$: 2 marks and a little less than half: « Le même nombre, lisible d'un coup d'œil. »
- Then two more panels, one each: « Visiteurs par an : $380\,000$ » ($3{,}8 \times 10^{5}$), « Eau de mer changée
  chaque semaine : $72\,000$ L » ($7{,}2 \times 10^{4}$). The value under the panel never changes while the clip
  moves: « même nombre ✓ » stays lit (every stop is the same number; one stop only is the scientific one).

**VIVRE, goal 2 — « La nurserie ».** Romane: « Et les tout-petits ? » The corridor goes on to the nursery's small
tank and its big wall loupe; the gauge is now a ruler beside the loupe (same place, same 30 marks), its marks worth
$10^{n}$ m. The clip starts
after the « 0 »: « $0{,}003\,5$ m ». He drags it to the RIGHT: a « ÷10 » bubble, $10^{-1}$, then $10^{-2}$… Panels: the
clownfish larva $0{,}003\,5$ m ($3{,}5 \times 10^{-3}$), the rotifer $0{,}000\,25$ m ($2{,}5 \times 10^{-4}$), the
phytoplankton $0{,}000\,04$ m ($4 \times 10^{-5}$). Stops at $0{,}35 \times 10^{-2}$ and $35 \times 10^{-4}$ are
refused as in goal 1, with HIS stop named.

**DIRE**

1. « Pourquoi l'exposant de la larve est-il négatif ? » Right: « Son nombre est plus petit que 1 : la virgule a
   avancé vers la droite. » Wrong: « Parce qu'il y a des zéros. » (« $2\,400\,000$ a aussi des zéros, et son exposant
   est $6$. »), « Parce qu'on mesure en mètres. » (« Le requin-zèbre se mesure en mètres aussi : $2{,}4 \times 10^{0}$
   m. »).
2. « Sans faire glisser la virgule, comment trouver l'exposant de $2\,400\,000$ ? » Right: « On compte les rangs
   après le premier chiffre : 6. » Wrong: « On compte les zéros : 5. » (« $2\,000\,000$ a un zéro de plus que $2\,400\,000$, et pourtant la virgule
   s'arrête au même endroit : les zéros ne comptent pas les rangs. »),
   « On compte tous les chiffres : 7. » (« $2{,}4 \times 10^{7}$ vaut $24\,000\,000$ : dix fois trop. »).

**PRÉVOIR.** « Le bassin des méduses : $85\,000$ L. » By eye first: « plus ou moins de $10^{5}$ L ? ». Then he TYPES
the writing (front and exponent); the clip runs to HIS exponent and the gauge shows it ($8{,}5 \times 10^{4}$). Cases
dealt after it: the jellyfish baby (« éphyre ») $0{,}001\,5$ m → $1{,}5 \times 10^{-3}$, the reef tank $1\,800\,000$ L
→ $1{,}8 \times 10^{6}$, a grain of fine food $0{,}000\,8$ m → $8 \times 10^{-4}$.

**VARIER**

- **The reverse:** Gabin's panels are printed already, the decimals are missing: $6{,}2 \times 10^{4}$ visitors this
  summer, a diatom $3{,}2 \times 10^{-5}$ m. He drags the clip back, the digit tiles and the zeros appear as it goes:
  $62\,000$, $0{,}000\,032$.
- **The trap:** the otter's panel, $1{,}1$ m. He reaches for the clip — there is nothing to move: $1{,}1 \times
  10^{0}$. « Un nombre entre 1 et 10 a pour exposant 0. »
- **Enzo's panel:** « $380\,000 = 3{,}8 \times 10^{4}$ : il y a quatre zéros. » « Qu'en dis-tu ? » Right: « Il a
  compté les zéros, pas les rangs : la virgule passe cinq chiffres. » Wrong: « Il fallait $38 \times 10^{4}$. »
  (« $38$ a deux chiffres avant la virgule. »), « C'est juste. » (« Son panneau vaut $38\,000$ : dix fois moins de
  visiteurs. »). Then he moves Enzo's clip himself.

**ÉCRIRE — the copy.** « L'aquarium prépare deux panneaux. Le bassin des tortues contient $450\,000$ L d'eau. Un
œuf d'artémie mesure $0{,}000\,22$ m. 1) Écris chaque nombre en notation scientifique. 2) Lequel a un exposant
négatif ? Justifie. »

- « $450\,000$ = [[4,5]] $\times 10^{\,[[5]]}$ »
- « $0{,}000\,22 = 2{,}2 \times 10^{\,[[-4]]}$ »
- « L'exposant est négatif pour [[l'œuf|le bassin]], car ce nombre est [[plus petit que 1|plus grand que 1]]. »

## Place 2 — « La cuisine des soigneurs » (`cuisine`, module 2, key `K.calculer`)

**The unknown:** the scientific writing of a product or a quotient: the numbers together, the powers together, then
back to ONE digit (the result of a calculation, P1).

**The scene:** the keepers' kitchen, a long steel counter. On it the jars of the plankton farm and the larvae's tanks,
each with a two-part MAGNET LABEL (a number piece, a power piece: $3$ | $10^{4}$). On the counter, two trays:
« les nombres » and « les puissances de 10 ». Above, Mme Delaunay's slate with the result's slot: ONE box before the
comma, one after, and the exponent: $\square{,}\square \times 10^{\square}$.

**Layout:** formula line y 20–64; the slate x 280–680, y 80–230 (slot boxes 56 × 64 px); the counter y 470–610 across
the scene; jars and tanks with their labels on it, x 40–420 (a label 150 × 56 px, its two pieces 70 × 56 each); the
trays x 470–690 (« les nombres ») and x 720–940 (« les puissances de 10 »), each 220 × 130 at y 300–430, the typed field
of each under it (y 440). A tile that bounces off the slot rests on its tray; a tap on it splits it (two pieces side
by side, a ceramic clink); the « ×10 » piece is then carried to the powers tray, which merges it. What is judged: the
two typed results, then the slate's writing (one non-zero digit before the comma). Zéro stands behind the counter
at x 860, on foot.

**VIVRE, goal 1 — « Combien de rotifères ? ».** « Le bac A contient $2 \times 10^{2}$ L d'eau, avec $3 \times 10^{4}$
rotifères par litre. » He pulls the four pieces off the two labels and drops each in its tray (a piece dropped in the
wrong tray glides back: « $10^{4}$ est une puissance de 10. »). Under each tray its operation appears; he TYPES the
two results: $3 \times 2 = 6$, $10^{4} \times 10^{2} = 10^{6}$. The slate takes them: $6 \times 10^{6}$. The jar
« fills » the tank: Mme Delaunay multiplies back on the slate, the check lights.

- Bac B: $4 \times 10^{2}$ L, $5 \times 10^{5}$ per litre. He types $20$ and $10^{7}$; the tile « 20 » does not fit
  the slot's ONE box: it bounces. « Deux chiffres ne tiennent pas avant la virgule. » He taps it: it SPLITS into
  « 2 » and « ×10 »; he carries the « ×10 » to the powers tray, which merges it: $10^{8}$. The slate:
  $20 \times 10^{7}$ $= 2 \times 10^{8}$.
- The artemias: one weighs $2{,}5 \times 10^{-5}$ g, Mme Delaunay pours $8 \times 10^{6}$ of them: $20 \times 10^{1}$,
  split, $2 \times 10^{2}$ g: « 200 grammes : la balance est d'accord. »
- A wrong exponent he types stays on its tray, and the slate unfolds HIS result (never the bac's content). For bac B
  with $10^{10}$ typed (the exponents multiplied): « Ton exposant compte dix facteurs 10 ; les deux étiquettes en
  apportent cinq, puis deux. »

**VIVRE, goal 2 — « Le partage ».** Quotients, the label of the top over the label of the bottom; the trays become
fractions. $\dfrac{9 \times 10^{6}}{3 \times 10^{1}}$ artemias shared between 30 tanks: $3$ and $10^{5}$.
$\dfrac{2{,}8 \times 10^{6}}{7 \times 10^{1}}$ rotifers between 70 tanks: $0{,}4$ and $10^{5}$; the tile « 0,4 » is
refused by the slot (« Il y a un zéro avant la virgule. »), he splits it into « 4 » and « $\times 10^{-1}$ », carries
it: $4 \times 10^{4}$.

**DIRE**

1. « Pour $10^{5} \times 10^{2}$, que fait-on des exposants ? » Right: « On les additionne : $10^{7}$. » Wrong: « On
   les multiplie : $10^{10}$. » (« Cinq facteurs 10, puis deux : mis bout à bout, ils ne font pas dix facteurs. »), « On garde le plus
   grand : $10^{5}$. » (« Les deux facteurs 10 du bac ont disparu. »).
2. « Pourquoi casser $20$ en $2 \times 10$ ? » Right: « Pour n'avoir qu'un chiffre avant la virgule : le 10 rejoint
   la puissance. » Wrong: « Parce que 20 est pair. » (« $30$ se casse aussi : $3 \times 10$. »), « Pour rendre le
   résultat plus petit. » (« $20 \times 10^{7}$ et $2 \times 10^{8}$ sont le même nombre. »).

**PRÉVOIR.** « Le bassin des méduses : $8{,}5 \times 10^{4}$ L, $4 \times 10^{3}$ artémies par litre. » By eye:
« plus ou moins d'un milliard ($10^{9}$) ? ». He types the writing; the slate multiplies HIS writing back and the
counter shows it ($34 \times 10^{7} = 3{,}4 \times 10^{8}$, fewer). Cases dealt after it: a pellet of $7 \times
10^{-5}$ g, $5 \times 10^{6}$ pellets → $3{,}5 \times 10^{2}$ g; $\dfrac{9 \times 10^{7}}{1{,}5 \times 10^{3}}$ doses →
$6 \times 10^{4}$; $\dfrac{2 \times 10^{-3}}{8 \times 10^{-6}}$ drops of concentrate → $0{,}25 \times 10^{3} = 2{,}5
\times 10^{2}$.

**VARIER**

- **The reverse (a missing factor):** « Il faut $1{,}2 \times 10^{8}$ rotifères ; chaque litre en contient $3 \times
  10^{5}$. Combien de litres ? » One label is blank: $\square \times (3 \times 10^{5}) = 1{,}2 \times 10^{8}$. He types
  it; the counter multiplies HIS label back: $4 \times 10^{2}$ L gives $12 \times 10^{7}$, the check lights.
- **The trap (negative exponents):** « On partage $3 \times 10^{-1}$ g de nourriture en granulés de $6 \times 10^{-4}$
  g. » It looks like the others; the exponent is $-1 - (-4) = 3$, not $-5$: $0{,}5 \times 10^{3} = 5 \times 10^{2}$.
  If he types $10^{-5}$, the slate unfolds his number of pellets: « Moins d'un granulé : tu as ajouté $-4$ au lieu de
  le retirer. »
- **Enzo's slate:** « $(5 \times 10^{5}) \times (4 \times 10^{2}) = 20 \times 10^{7}$. Terminé. » Right: « Le
  calcul est juste, mais $20$ a deux chiffres avant la virgule. » Wrong: « Il fallait $20 \times 10^{10}$. » (« Les
  exposants s'additionnent : cinq puis deux. »), « Il fallait $9 \times 10^{7}$. » (« $5 + 4 = 9$ : on multiplie les
  nombres de devant. »). Then he splits Enzo's tile himself.

**ÉCRIRE — the copy.** « Un bac d'élevage contient $2{,}5 \times 10^{2}$ L d'eau, avec $6 \times 10^{5}$ rotifères par
litre. 1) Calcule le nombre de rotifères du bac ; donne-le en notation scientifique. 2) Les larves mangent $3 \times
10^{7}$ rotifères par jour. Combien de jours le bac les nourrit-il ? »

- « $2{,}5 \times 6 = $ [[15]] et $10^{2} \times 10^{5} = 10^{\,[[7]]}$ »
- « Le bac contient [[1,5]] $\times 10^{\,[[8]]}$ rotifères. »
- « On divise par $3 \times 10^{7}$ : le bac nourrit les larves pendant [[5]] jours. »

## Place 3 — « Le tunnel et la salle des pompes » (`pompes`, module 3, key `K.ordre`)

**The unknown:** in a « combien de fois », WHICH quantity is divided by WHICH, and how big the answer is: its order of
magnitude.

**The scene:** first the glass tunnel under the big tank (the zebra shark glides above, 2,4 m long, drawn to its
length on a strip that runs the width of the scene), then, down a stair, the pump room: the spare pump with its plate
« débit : … L/min », and a cut-away of a tank whose water turns blue-grey as it passes through the filter (its
« filtered » level). Above both: a fraction frame « combien de fois ? », two slots, top and bottom.

**Layout:** formula line y 20–64; the fraction frame x 620–900, y 80–250 (two slots 220 × 56, the bar between); the
typed result beside it as a scientific writing, TWO fields (front, exponent). Tunnel: the strip x 40–920, y 380–420;
the BIG object is always drawn 880 px long (the shark: 1 m = 366,7 px), the small one's packs of $10^{k}$ are laid
from its left end, $k$ chosen so that at most 20 packs are drawn (the shark's copepods: packs of 1 000 = 440 px
each; $2 \times 10^{2}$ typed: two packs of 100, 88 px); a pack is a bar labelled $10^{k}$, a part pack is cut and
labelled. The cards lie at y 470–520 (220 × 56). Pump room: the tank cut-away x 60–420, y 160–640, the pump and
its plate x 460–640, the clock (hours) x 680–900, y 300–480; the filtered level rises in proportion to (his minutes ×
rate) ÷ volume; past one full pass the level stays full and a counter says « 10 fois » (never the right number of
minutes). What is judged: the frame's order, then the typed writing.

**VIVRE, goal 1 — « Un requin en copépodes ».** Gabin prepares a panel for the children: « Combien de copépodes, bout
à bout, font la longueur du requin ? » Two cards lie on the strip: the shark's ($2{,}4$ m) and the copepod's ($1{,}2
\times 10^{-3}$ m). He drops them into the frame (the order is his), types the result, and « Aligner ▸ » LAYS his
number of copepods under the shark — by packs of a thousand, a pack drawn as a small bar, so the strip stays readable.

- $\dfrac{2{,}4}{1{,}2 \times 10^{-3}} = 2 \times 10^{3}$: two packs end exactly at the shark's tail.
- Cards upside down: « Moins d'un copépode sous le requin : le résultat est plus petit que 1. » His frame stays.
- $2 \times 10^{2}$ typed: the copepods cover $0{,}24$ m, a tenth of the shark: « Il manque neuf dixièmes du
  requin. »

**VIVRE, goal 2 — « La pompe de secours ».** Nadia: « Le bassin des raies contient $4{,}8 \times 10^{5}$ L ; la pompe
de secours filtre $1{,}6 \times 10^{2}$ L par minute. Combien de minutes pour tout filtrer une fois ? » He drops the
tank's card and the pump's plate into the frame, types the minutes; « Démarrer ▸ » runs the pump for HIS minutes (a
clock in hours turns, the filtered level rises): $3 \times 10^{3}$ min, the tank is filtered exactly once: 50 h,
« deux jours et deux heures ». With $3 \times 10^{2}$ min, the level stops at a tenth.

Then the **size beat**: « Environ combien ? » — three powers of ten dealt (here $10^{2}$, $10^{3}$, $10^{4}$): « des
milliers de minutes ». The window's words « ordre de grandeur » are said only after it.

**DIRE**

1. « “Combien de fois le petit tient dans le grand” : quelle opération ? » Right: « On divise le grand par le
   petit. » Wrong: « On soustrait le petit du grand. » (« $2{,}4 - 0{,}001\,2 = 2{,}398\,8$ : c'est une longueur, pas
   un nombre de copépodes. »), « On divise le petit par le grand. » (« Le résultat est plus petit que 1 : moins d'un
   copépode sous le requin. »).
2. « La pompe tourne $3 \times 10^{3}$ minutes. Que dit l'exposant ? » Right: « Que ce sont des milliers de minutes :
   environ deux jours. » Wrong: « Que la pompe tourne 3 minutes. » (« $3$ est le nombre de devant ; $10^{3}$ dit :
   des milliers. »), « Que cela dure environ 3 heures. » (« 3 heures, c'est 180 minutes : des centaines. »).

**PRÉVOIR.** « Le bassin du récif : $1{,}8 \times 10^{6}$ L, sa pompe : $9 \times 10^{2}$ L/min. » By eye, with
rounded numbers: « plus ou moins de $10^{4}$ minutes ? ». He types the minutes; the pump runs HIS minutes ($0{,}2
\times 10^{4} = 2 \times 10^{3}$ min, about 33 h). Cases dealt after it: phytoplankton ($4 \times 10^{-5}$ m) along a
copepod → $0{,}3 \times 10^{2} = 3 \times 10^{1}$, thirty; rotifers ($2{,}5 \times 10^{-4}$ m) along the shark →
$9{,}6 \times 10^{3}$, and here the size beat asks « environ combien ? »: $10^{4}$ — « presque dix mille », not
« des milliers » (the trap of window 3).

**VARIER**

- **The reverse (the divisor):** « La pompe doit filtrer le bassin des méduses ($8{,}5 \times 10^{4}$ L) en $5 \times
  10^{2}$ minutes. Quel débit ? » He sets the pump's dial (typed); the pump runs 500 minutes at HIS rate and the level
  stops where it stops: $1{,}7 \times 10^{2}$ L/min fills it exactly once.
- **The trap (a « combien » that is a product):** « Chaque larve mange $1{,}5 \times 10^{2}$ rotifères par jour ; il
  y a $6 \times 10^{3}$ larves. Combien de rotifères par jour ? » The frame has a third slot, « × ». Divided, the
  counter shows 40 rotifers for all 6 000 larvae: « Chaque larve n'en aurait même pas un. » Right: $9 \times 10^{5}$.
- **Enzo's panel:** « $\dfrac{1{,}2 \times 10^{-3}}{2{,}4} = 5 \times 10^{-4}$ copépodes. » « Qu'a-t-il fait ? »
  Right: « Il a divisé le petit par le grand : moins d'un copépode, c'est impossible. » Wrong: « Il a mal calculé
  $1{,}2 \div 2{,}4$. » (« $1{,}2 \div 2{,}4 = 0{,}5$ : son calcul est juste, c'est l'ordre qui ne va pas. »), « Il
  fallait soustraire. » (« Une différence donne une longueur, pas un nombre de fois. »). Then he turns the cards.

**ÉCRIRE — the copy.** « Une raie mesure $1{,}5$ m de large. Un rotifère mesure $2{,}5 \times 10^{-4}$ m. 1) Combien
de rotifères faut-il aligner pour faire la largeur de la raie ? Donne le résultat en notation scientifique. 2) Donne
son ordre de grandeur. »

- « On calcule [[un quotient|un produit|une différence]] : la largeur de la raie divisée par la taille d'un rotifère. »
- « On trouve $0{,}6 \times 10^{\,[[4]]}$, soit [[6]] $\times 10^{\,[[3]]}$ rotifères. »
- « Il en faut environ $10^{\,[[4]]}$ : [[dix mille|mille|cent mille]]. »

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au
brevet »; text and voice on the left (kept as they are), the BENCH over the larger right half (≈ 770 × 620 px,
`kit2d/bench.js`, data in the world's `labs.js › benchOf`). Wording from today's `world/knowledge.js`, shortened to a
card (four lines at most). A bench only shows: it never marks him.

| Key          | Formula                                                                       | Trap                                                            |
| ------------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `K.ecrire`   | $2\,400\,000 = 2{,}4 \times 10^{6}$ and $0{,}003\,5 = 3{,}5 \times 10^{-3}$   | counting the zeros: $380\,000 \ne 3{,}8 \times 10^{4}$          |
| `K.calculer` | $(5 \times 10^{5}) \times (4 \times 10^{2})$ $= 20 \times 10^{7}$ $= 2 \times 10^{8}$ | stopping at $20 \times 10^{7}$; multiplying the exponents |
| `K.ordre`    | $\dfrac{2{,}4}{1{,}2 \times 10^{-3}} = 2 \times 10^{3}$                        | the small over the big; $9{,}6 \times 10^{3}$ is about $10^{4}$ |

**Window 1 — « La notation scientifique ».** Idea: a number is written $a \times 10^{n}$, $a$ with ONE non-zero digit
before the comma, $n$ a whole number (positive, negative or zero). Method: put the comma after the first non-zero
digit; count the ranks it moved; to the left the exponent is positive, to the right negative.
**Bench « Le panneau »:** he types any decimal number (from $0{,}000\,001$ to $99\,999\,999$); its digits are painted;
he drags the comma clip (`data-drag="comma"`, or ← →); the line $N = a \times 10^{n}$ follows, « même nombre ✓ »
always lit, the gauge's marks worth $10^{n}$, the tone « ok » only when $1 \le a < 10$. Ready cases: « Le grand bassin
$2\,400\,000$ », « La larve $0{,}003\,5$ », « La loutre $1{,}1$ » (exponent 0), « Le panneau d'Enzo » ($380\,000$ with
the clip after four zeros: $38 \times 10^{4}$, refused). Challenges: « Écris $0{,}000\,25$ en notation
scientifique » ; « Trouve un nombre dont l'exposant est $-2$. »

**Window 2 — « Produit et quotient ».** Idea: the numbers together, the powers of ten together, then back to one
digit. Method: multiply (or divide) the front numbers; add (or subtract) the exponents; if the front has two digits
or starts with 0, split it and carry the 10 to the power.
**Bench « Le plan de travail »:** he types $a$, $m$, $b$, $n$ (fronts from 1 to 9,9, exponents from −9 to 9) and
presses × or ÷; the four pieces slide into the two trays, the raw result appears, and « Casser » (`data-press="split"`)
splits a front ≥ 10 or < 1 and carries the piece; the formula chain is cut per « = ». Ready cases: bac A ($6 \times
10^{6}$, nothing to split), bac B ($20 \times 10^{7}$, the trap), the 70 tanks ($0{,}4 \times 10^{5}$), the pellets
($-1 - (-4)$). Challenges: « Fais un produit dont le résultat a pour exposant 0 » ; « Fais un quotient dont le nombre
de devant passe sous 1. »

**Window 3 — « L'ordre de grandeur ».** Idea: « combien de fois » is a quotient, the big over the small; the result
in scientific notation says its size at once; its ORDER OF MAGNITUDE is the nearest power of ten. Method: divide the
big by the small; write the result in scientific notation; read its power of ten — and look at the front: from 6
on, the next power is nearer. (The lesson only ever asks it for a front ≤ 3 or ≥ 6, where every convention agrees —
the bank rounds at 5, the board at $\sqrt{10}$.)
**Bench « Le ruban des fois »:** two objects with typed sizes in metres (or a volume and a rate); he drags their two
cards into the frame (`data-drag="card-big"`, `data-drag="card-small"`); the strip lays the small one along the big
one by packs of $10^{k}$; a ruler of powers of ten ($10^{-4}$ … $10^{8}$, one step each — a single axis, no graph)
carries the result's marker and rings the nearest power — for a front between $\sqrt{10} \approx 3{,}16$ and $5{,}5$
it rings none and says « entre deux puissances » (where the conventions disagree, risk 4). Ready cases: shark / copepod ($2 \times 10^{3}$), ray /
rotifer ($6 \times 10^{3}$, about $10^{4}$: the trap), the rays' pump ($3 \times 10^{3}$ min), Enzo's upside-down
frame ($5 \times 10^{-4}$). Challenges: « Trouve deux tailles dont le rapport est environ un million » ; « Fais un
cas où l'ordre de grandeur n'est pas la puissance de 10 de l'écriture. »

**Mistake families** (named in `story.js`, one repair sentence each, the second of a family since its last repair
opens a short repair on HIS numbers): `zeros` (counts the zeros, not the ranks — repair: the clip hops rank by rank on
his number, a counter under it), `sens` (wrong sign of the exponent — the clip moves the other way, the gauge with it),
`pas-fini` (stops at $20 \times 10^{7}$ or $0{,}4 \times 10^{5}$ — the tile and the slot), `exposants-fois` (multiplies
the exponents — the tens laid out, five then two), `devant-plus` (adds the fronts), `signe-quotient` ($m - n$ with a
negative $n$), `soustraire` and `inverse` (the wrong « combien de fois » — the strip under the shark), `ordre-exposant`
(reads $9{,}6 \times 10^{3}$ as « des milliers »).

## The check-up — knowledge only, easy first, no clock, never evidence

« $10^{3}$ vaut… » ($1\,000$ ; wrong $30$, $10\,000$) · « $4{,}5 \times 100$ » ($450$ ; wrong $45$, $4\,500$) ·
« $10^{-2}$ vaut… » ($0{,}01$ ; wrong $-100$, $0{,}001$) · « $10^{4} \times 10^{3}$ » ($10^{7}$ ; wrong $10^{12}$,
$10^{1}$) · « $\dfrac{10^{5}}{10^{2}}$ » ($10^{3}$ ; wrong $10^{7}$, $10^{-3}$). Each wrong answer has its reason.
Topics: « Les puissances de 10 » (a name), « Les puissances d'exposant négatif » (a link: built), « La notation
scientifique (4e) » (a name: the 4e lesson is not built; the kit does it when `path` is absent).

## The last round

1. **The parcel run — five questions:** $56\,000$ in scientific notation ($5{,}6 \times 10^{4}$ ; wrong $56 \times
   10^{3}$, $5{,}6 \times 10^{3}$) · $0{,}007$ ($7 \times 10^{-3}$ ; wrong $7 \times 10^{3}$, $7 \times 10^{-2}$) ·
   $(5 \times 10^{3}) \times (6 \times 10^{2})$ ($3 \times 10^{6}$ ; wrong $30 \times 10^{5}$ — « pas une notation
   scientifique » —, $3 \times 10^{5}$) · $\dfrac{6 \times 10^{5}}{3 \times 10^{-2}}$ ($2 \times 10^{7}$ ; wrong $2
   \times 10^{3}$, $3 \times 10^{7}$) · « combien de fois $4 \times 10^{-3}$ m dans $1{,}2$ m ? » ($3 \times 10^{2}$ ;
   wrong $3 \times 10^{-4}$ — the exponent's sign: $0 + (-3)$ instead of $0 - (-3)$ —, $4{,}8 \times 10^{-3}$ — the
   product).
2. **The sort — four notebooks**, two trays (« on multiplie », « on divise »): a litre holds $4 \times 10^{5}$
   rotifers, how many in $3 \times 10^{2}$ L (multiply, $1{,}2 \times 10^{8}$) · copepods of $1{,}5 \times 10^{-3}$ m
   end to end in 3 m (divide, $2 \times 10^{3}$) · a larva eats $2 \times 10^{3}$ rotifers a day, how many in $1{,}5
   \times 10^{1}$ days (multiply, $3 \times 10^{4}$) · minutes to filter $9 \times 10^{5}$ L at $3 \times 10^{2}$ L/min
   (divide, $3 \times 10^{3}$).
3. **The opening problem as a brevet copy:** « Le grand bassin contient $2\,400\,000$ L d'eau de mer. La pompe de
   secours filtre $400$ L par minute. 1) Écris le volume du bassin en notation scientifique. 2) Calcule la durée
   d'une filtration complète, en minutes, en notation scientifique. 3) Convertis-la en heures et conclus. »

   - « $2\,400\,000$ = [[2,4]] $\times 10^{\,[[6]]}$ L »
   - « Durée : volume divisé par débit, soit [[6]] $\times 10^{\,[[3]]}$ minutes. »
   - « Cela fait [[100]] heures : la filtration dure [[environ 4 jours|environ 2 heures|environ 8 mois]]. »

**End card:** his opening answer beside the proved one, « Environ 4 jours ».

## The numbers — all recomputed

Writings: $2\,400\,000 = 2{,}4 \times 10^{6}$ ($24 \times 10^{5}$, $0{,}24 \times 10^{7}$ ; zeros 5, ranks 6, $2{,}4
\times 10^{7} = 24\,000\,000$) · $380\,000 = 3{,}8 \times 10^{5}$ (Enzo's $3{,}8 \times 10^{4} = 38\,000$) · $72\,000 =
7{,}2 \times 10^{4}$ · $0{,}003\,5 = 3{,}5 \times 10^{-3}$ ($0{,}35 \times 10^{-2}$, $35 \times 10^{-4}$) · $0{,}000\,25 =
2{,}5 \times 10^{-4}$ · $0{,}000\,04 = 4 \times 10^{-5}$ · $85\,000 = 8{,}5 \times 10^{4}$ · $0{,}001\,5 = 1{,}5 \times
10^{-3}$ · $1\,800\,000 = 1{,}8 \times 10^{6}$ · $0{,}000\,8 = 8 \times 10^{-4}$ · $6{,}2 \times 10^{4} = 62\,000$ ·
$3{,}2 \times 10^{-5} = 0{,}000\,032$ · $1{,}1 = 1{,}1 \times 10^{0}$ · $2{,}4 = 2{,}4 \times 10^{0}$ · $450\,000 = 4{,}5
\times 10^{5}$ · $0{,}000\,22 = 2{,}2 \times 10^{-4}$ · $56\,000 = 5{,}6 \times 10^{4}$ · $0{,}007 = 7 \times 10^{-3}$.

Products and quotients (raw → scientific): $3 \cdot 10^{4} \times 2 \cdot 10^{2} = 6 \times 10^{6}$ ·
$5 \cdot 10^{5} \times 4 \cdot 10^{2} = 20 \times 10^{7} = 2 \times 10^{8}$ · $2{,}5 \cdot 10^{-5} \times 8 \cdot 10^{6} =
20 \times 10^{1} = 2 \times 10^{2}$ (200 g) · $9 \cdot 10^{6} / 3 \cdot 10^{1} = 3 \times 10^{5}$ · $2{,}8 \cdot 10^{6} /
7 \cdot 10^{1} = 0{,}4 \times 10^{5} = 4 \times 10^{4}$ · $4 \cdot 10^{3} \times 8{,}5 \cdot 10^{4} = 34 \times 10^{7} =
3{,}4 \times 10^{8}$ · $7 \cdot 10^{-5} \times 5 \cdot 10^{6} = 35 \times 10^{1} = 3{,}5 \times 10^{2}$ · $9 \cdot 10^{7}
/ 1{,}5 \cdot 10^{3} = 6 \times 10^{4}$ · $2 \cdot 10^{-3} / 8 \cdot 10^{-6} = 0{,}25 \times 10^{3} = 2{,}5 \times 10^{2}$
· $1{,}2 \cdot 10^{8} / 3 \cdot 10^{5} = 0{,}4 \times 10^{3} = 4 \times 10^{2}$ (checked back: $4 \cdot 10^{2} \times 3
\cdot 10^{5} = 1{,}2 \times 10^{8}$) · $3 \cdot 10^{-1} / 6 \cdot 10^{-4} = 0{,}5 \times 10^{3} = 5 \times 10^{2}$
($-1 - (-4) = 3$, not $-5$) · $2{,}5 \cdot 10^{2} \times 6 \cdot 10^{5} = 15 \times 10^{7} = 1{,}5 \times 10^{8}$ ·
$1{,}5 \cdot 10^{8} / 3 \cdot 10^{7} = 0{,}5 \times 10^{1} = 5$ · $5 \cdot 10^{3} \times 6 \cdot 10^{2} = 30 \times 10^{5}
= 3 \times 10^{6}$ · $6 \cdot 10^{5} / 3 \cdot 10^{-2} = 2 \times 10^{7}$ · $4 \cdot 10^{5} \times 3 \cdot 10^{2} = 1{,}2
\times 10^{8}$ · $2 \cdot 10^{3} \times 1{,}5 \cdot 10^{1} = 3 \times 10^{4}$.

How many times: $2{,}4 / 1{,}2 \cdot 10^{-3} = 2 \times 10^{3}$ (order $10^{3}$; inverted $5 \times 10^{-4}$; $2{,}4 -
0{,}001\,2 = 2{,}398\,8$; $2 \times 10^{2}$ copepods cover $0{,}24$ m, a tenth) · $4{,}8 \cdot 10^{5} / 1{,}6 \cdot
10^{2} = 3 \times 10^{3}$ min $= 50$ h $=$ 2 days 2 h (order $10^{3}$; 3 h = 180 min) · $1{,}8 \cdot 10^{6} / 9 \cdot
10^{2} = 0{,}2 \times 10^{4} = 2 \times 10^{3}$ min ≈ 33 h · $1{,}2 \cdot 10^{-3} / 4 \cdot 10^{-5} = 0{,}3 \times
10^{2} = 3 \times 10^{1}$ · $2{,}4 / 2{,}5 \cdot 10^{-4} = 9{,}6 \times 10^{3}$ (order $10^{4}$) · $8{,}5 \cdot 10^{4} /
5 \cdot 10^{2} = 1{,}7 \times 10^{2}$ L/min · $1{,}5 \cdot 10^{2} \times 6 \cdot 10^{3} = 9 \times 10^{5}$ (divided: 40)
· $1{,}5 / 2{,}5 \cdot 10^{-4} = 0{,}6 \times 10^{4} = 6 \times 10^{3}$ (order $10^{4}$) · $1{,}2 / 4 \cdot 10^{-3} = 3
\times 10^{2}$ (product $4{,}8 \times 10^{-3}$) · $3 / 1{,}5 \cdot 10^{-3} = 2 \times 10^{3}$ · $9 \cdot 10^{5} / 3 \cdot
10^{2} = 3 \times 10^{3}$.

Opening: $2{,}4 \cdot 10^{6} / 4 \cdot 10^{2} = 0{,}6 \times 10^{4} = 6 \times 10^{3}$ min $= 100$ h $= 4$ days 4 h ;
6 000 s = 100 min ≈ 2 h ; 6 000 h = 250 days ≈ 8 months. Check-up: $10^{3} = 1\,000$, $4{,}5 \times 100 = 450$,
$10^{-2} = 0{,}01$, $4 + 3 = 7$, $5 - 2 = 3$.

**Orders of magnitude** are asked only for fronts ≤ 3 or ≥ 6 (2, 3, 3, 9,6, 6): the script refuses a front between
3,16 and 5,5, where the bank's rule (5), the board's ($\sqrt{10}$) and the distance's (5,5) disagree.

**Collisions (D12).** The script compared every single writing of place 1 and of the run with every value of the bank's
50 cases, the class test and the board, and every pair of operands (each product, quotient, « combien de fois », the
opening, the sort) with every pair of the same sources: none is taken. The chapter's two other lessons are being
redesigned today: `world/story.test.js` must read their stories (`storiesOf({ unitOf })`) again at the build; a pair
that collides then is replaced, and the replacement written here.

**Presses.** The comma moves at most 6 ranks in a place ($2\,400\,000$: a drag, or 6 presses of ← →), 7 on the
window 1 bench ($99\,999\,999$). The longest typed answer in a place is 3 keys (« 2,4 »,
« −4 », « 100 »); the window 1 bench takes up to 8 characters ($99\,999\,999$, $0{,}000\,001$).

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` plus the new `powersSpoken` (« 10 puissance moins
4 »; « 2,4 » read « 2 virgule 4 »; « 0,000 25 » read « zéro virgule zéro zéro zéro vingt-cinq »… — its
test lists every decimal of this page); never a question's options; every fixed sentence on screen is a line;
`--count` first, later passes with `--missing`; sentences built on HIS numbers stay text (reported). Sounds (real CC0
recordings, one `SOURCES.md`): bubbles in a tank, a small pump's hum, a brass click for each rank of the comma, a
ceramic clink when a tile splits, water pouring when a jar empties.

## The walk — `apps/web/e2e/aquarium-backstage.mjs`, 1366×768

On the model of `honey-harvest.mjs`, with `AQ_FROM` (start at a place) and `AQ_NOVOICE`: real mouse gestures (the
comma clip dragged, the label pieces dropped in trays, a tile split and carried, the two cards dropped into the
frame); a wrong try first in each place (the clip stopped at $24 \times 10^{5}$, $10^{10}$ typed, the cards upside
down) asserting HIS value stays and the right one is absent; the prediction run then a new case dealt; each copy with
one wrong hole, then right; no formula wider than its card; each bench's cases and one drag; the map as a teacher and
as a student; a place left by the map says nothing more; `E2E_RESUME=1` inside each place; the last round and the end
card.

## The files

- World: `apps/web/src/lessons/common/gameworld/aquariumBackstage/` (`AquariumBackstage.jsx`, `engine.js`, `art.js`,
  `field.js` — the comma and its ranks, the trays and the split, the frame, the strip and the pump, all their
  arithmetic EXACT on integers (mantissa × power of ten), never on floats —, `labs.js` (the three benches),
  `aquariumBackstage.css`, `aquariumBackstage.test.js` (decor lightness ≥ 60 %), `places/common.js`,
  `places/panneaux.js`, `places/cuisine.js`, `places/pompes.js`), prefix `aq` (free today), on `kit2d/place.js ›
  placeKit`; made with `npm run world2d:new`.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/story.test.js`, `world/voice.js`, `deck.js`, `deck.test.js`,
  the pack on `aquarium-backstage`. `board/`, `practice.js`, `evidence.js`, `knowledge.js` stay, their texts
  corrected where they name the lighthouse, the lab or the climb; the knowledge sheet's examples take this page's
  numbers. Today's road (`world/places.js` on `tunable-world`, kind `sci`) and the older yard (`world/yard.js`,
  `waves.js` on `grand-zoom`) leave with their tests once nothing reads them — `tunable/sci/` and `grandZoom` are read
  by other lessons of the chapter: list them, delete nothing shared, report it.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- Kit: `kit2d/spokenMath.js › powersSpoken` and its test (the one kit change).

## The risks

1. **The comma clip on 7 to 9 digit tiles** at 64 px a tile: it must snap between digits, show the rank count big
   above it, and never stop ON a digit; ← → move it one rank.
2. **The gauge must stay readable** from 0,24 marks to 24 marks: it redraws with a fade at each rank (A10), its marks
   labelled $10^{n}$ in KaTeX; it is a single axis, not a graph.
3. **The strip of copepods**: 2 000 copepods cannot be drawn one by one; packs of $10^{k}$ are the honest picture — the
   pack's size is written on it, and a loupe on the first pack shows ten of the next smaller packs.
4. **Order of magnitude conventions**: the bank rounds at 5, the old board at $\sqrt{10}$. This lesson asks it only
   where they agree; the window says « la puissance de dix la plus proche » and shows a front ≥ 6 going up. If the
   founder wants one convention for the platform, the bank and the board must follow (not this lesson alone).
5. **No sums**: the kitchen invites « on ajoute les rotifères des deux bacs » — never asked, never shown (out of scope).
6. **The chapter's other lessons** are being redesigned today by other sessions: if one of them also slides a comma,
   the no-copy test (A4) is checked against their pages before building, and one of the two gestures changes.

## Review corrections (adversarial check, 2026-12-11)

Every number recomputed by `notation-scientifique-en-probleme-check.mjs` (independent, 79 checks, 0 fail): none was
wrong. Changed: (1) a layout per place (coordinates, sizes, what moves, what is judged) and the gesture library's verbs;
(2) the gauge overflows above 30 marks — the panel's start ($2\,400\,000 \times 10^{0}$) would have drawn 2,4 million
marks; (3) three wrong-answer lines that gave the right answer away (place 1 DIRE 2 « six chiffres », place 2 DIRE 1
« sept facteurs », the bac's « mille fois » — which was also 10 000 times for bac A) are rewritten to name what is
wrong with HIS choice; (4) the place 2 copy asks $1{,}5$ instead of printing it under the hole $15$; (5) the run's
distractor $3 \times 10^{-2}$ had no reason, replaced by the sign error $3 \times 10^{-4}$; (6) the window 3 bench
rings no power where the conventions disagree; (7) the shark is seen in place 1 before DIRE names it; (8) the presses
line (the reverse beat is a drag, not a typed number); (9) the voice read $0{,}000\,25$ as « deux cent cinquante ».
Left to decide: one order-of-magnitude convention for the platform (risk 4); whether the trap's third « × » slot of
place 3 is a third card or a toggle of the frame (`h.choiceRow` proposed).
