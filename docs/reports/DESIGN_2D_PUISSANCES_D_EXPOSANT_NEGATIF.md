# 2D design — `puissances-d-exposant-negatif` on its own world « Le moulin à papier » (`paper-mill`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`puissances-d-exposant-negatif-nums.mjs`, exact fractions, « every line ok »), then
checked again by an independent script after the adversarial review (`puissances-d-exposant-negatif-check.mjs`, « every
line ok », fold layers and the bench's pixels included);
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lessons built on kit2d — `racine-carree-en-probleme` (`gameworld/scienceStand/`, the same chapter) and
`fraction-irreductible` (`gameworld/muralWall/`) for a place in five beats. Its gestures are named by what the hand does,
so the coder maps each one to the gesture library (founder, 2026-12-11) once `GESTURE_LIBRARY_DESIGN.md` exists.

## The brief — each skill and where it is taught

| Learning point                                                          | Key (id kept)                                  | Place                      |
| ----------------------------------------------------------------------- | ---------------------------------------------- | -------------------------- |
| P1 — a quotient of equal factors: the pairs go, count what remains, where | `quotient` « Simplifier par paires »         | 1. La table de pliage      |
| P2 — $a^{-n}$ is the inverse of $a^{n}$: positive, under 1               | `inverse` « L’exposant négatif »              | 2. Le coupe-bande          |
| P3 — a product or a quotient of powers as ONE power, by the definition  | `definition` « Une seule puissance »           | 3. La salle des formats    |
| P4 — the rules $a^{m+n}$, $a^{m-n}$, $a^{mn}$ (beyond the programme)    | `regles` « Compter sans tout écrire »         | 4. L’expédition            |

The four keys, their order and their ids stay (`lesson.blueprint.mjs › keys`): four places, each an idea that needs its
own situation and gesture (A4bis). The modules of `lesson.config.js` keep their numbers and slugs (`le-treuil`,
`sous-un`, `une-seule-puissance`, `le-compteur`); titles and descriptions are rewritten in the blueprint's `flat` part.
P4 stays marked « au-delà du programme : la définition suffit toujours » in its window, as today.

**The words and notations, each lived before it is stated:** « facteur », « numérateur / dénominateur », « une paire se
simplifie » (place 1) · « inverse », the notation $a^{-n}$, « écriture décimale » (place 2) · « une seule puissance »,
$a^{0} = 1$ met once (place 3) · « puissance d’une puissance » (place 4). No window uses a later place's word.

## The story — its own, logical

The collège's newspaper club spends a day at the old paper mill of the valley: the water wheel turns, the paper is made
here, then folded, cut, laid out in formats and shipped. The club wants to print its own issue on the mill's paper.

- **Zéro** walks (indoors, and along the mill race between two rooms; no vehicle). The ride between two places is the
  kit's (A20); he leaves the ride at the mill's yard gate and walks into the next room.
- **People:** Mme Garnier (the papermaker), Maëlle and Sami (two pupils of the club), Hugo (the one whose mistakes are
  discussed).
- **One real fact carries the lesson:** the A formats. An A0 sheet has an area of 1 m² (by definition of the series;
  its real 841 × 1 189 mm is 0,99995 m²), and each format is the one before folded in two: an A$n$ sheet is
  $2^{-n}$ m². A 14-year-old handles A4 every day; here he learns that « A4 » hides $2^{-4}$.
- Bases met in the world: 2 (folds, formats), 3 (a leaflet in three panels), 5 (an accordion leaflet in five), 10
  (strips, labels, rolls). No money, no brand, no price.

**Used elsewhere, so not here:** every story of the brief's list (deliveries, food truck, rocket club, snow week,
orchard, tower, party road, posters, BD, cake frame, judo, talent show, science stand, schoolbags, honey, nest boxes,
mural, automata museum, pyramids, treetop park, pool, fair, garden, film club, juice bar, canal, print workshop, hike,
lifts). The **print workshop** enlarged and reduced with machines: here nothing is a machine that multiplies; the
student folds, cuts, paves and packs by hand. **The bank** speaks of lenses and a medicine that halves each hour; **the
old world** was the science lab's optics bench: neither is used.

## The opening question

**Asked at the start, by instinct, nothing judged:** « Un paquet de 250 feuilles est épais de 2,5 cm. Combien de
feuilles faut-il empiler pour une pile de 10 m, aussi haute que le moulin ? » Answers, in words (a powers lesson
never writes « 10 000 » as digits, see Collisions): « dix mille », « cent mille », « un million ».

**Proved at the end** as a brevet copy: 2,5 cm $= 2{,}5 \times 10^{-2}$ m and $250 = 2{,}5 \times 10^{2}$, so one sheet is
$10^{-4}$ m; $\dfrac{10}{10^{-4}} = 10^{5}$: 100 000 sheets. No place ever states the thickness of a sheet.

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (cream walls, pale wood, the
  river's light blue), the paper white with brand-blue edges and fold lines; Zéro, handles and numbers saturated.
- **The formula line is at the top, centred, in KaTeX**, and it is WRITTEN BY HIS GESTURES: a fold adds a factor at the
  bottom, an unfold a factor at the top, a cut a factor at the bottom, a pack a level. He never types the formula of
  what he did; he types the number the formula asks.
- **The paper judges.** What he sets is played on the paper and STAYS: his sheet at his size beside the dotted outline
  of the goal, his strip at his length on the ruler, his count printed on his pallet. A wrong answer says what is wrong
  with HIS answer, never the right one, never « faux ». A prediction is played, then a new case is dealt. Choices are
  shuffled at display.
- A card's formula fits the card: a chain is cut into one `$…$` per « = ». Formulas are read through
  `kit2d/spokenMath.js`; a power is read « 10 puissance moins 3 », a fraction « 1 sur 2 puissance 3 ».
- A number is typed (« ⌨ tape le nombre »). The longest typed answer is 0,00001 (seven keys); no control needs more
  than a dozen presses (the benches' steppers go 0–6 and repeat when held).
- **No line of a copy prints the answer of another hole**; the same number asked twice is a hole twice.
- A drop is accepted anywhere on the object he sees; a refused piece glides back. Every drag is magnetic (strong snap,
  a click as an alternative, a hint after a pause): no fine motor skill is the obstacle.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place, one gesture of its own:**

| Place              | Unknown                                               | Gesture (by what the hand does)                     | Object                   |
| ------------------ | ----------------------------------------------------- | --------------------------------------------------- | ------------------------ |
| 1. Table de pliage | what remains after the pairs, and on which side       | fold along a line (drag an edge over), then drag one piece onto another to pair them | the sheet, the fold tiles |
| 2. Coupe-bande     | the value of $a^{-n}$: fraction and decimal, positive | cut into equal parts (set a comb of blades, press), carry one piece to the ruler | the paper strip          |
| 3. Salle des formats | the exponent of ONE power for a product / quotient  | pull a power apart to unfold it (accordion), pave a format with smaller sheets | the A sheets, the big table |
| 4. L’expédition    | the exponent counted without unfolding                | close a lid over a group of identical lots (group into lots), unroll a roll | packs, boxes, pallet, roll |

  **Library verbs** (`GESTURE_LIBRARY_DESIGN.md` §6): the fold is `h.slide` on the sheet's edge (a track from the edge
  to the fold line, it snaps at the half and plays the flap; NOT `h.fold`, which draws an axis); pairing tiles is
  `h.pairUp` / `h.cancel` (`top`, `bottom`, `rest()`); the comb is `h.split` (`shape:'bar'`, `n` a dial 2–12); the piece
  carried to the loupe is `h.carry`, the loupe `h.loupe` (levels set by the cuts, no wheel); the accordion card is
  `h.stretch` (pulled open past a catch, it opens in factors); paving is `h.tile` on the A0's cells (or `h.stamp` with a
  typed batch); the lid is `h.lasso` (`groupSize` = the lot, closes on release); the roll is `h.ratchet` (monotone, a tap
  ahead extends); every typed value is `h.ask`, every two-button choice `h.choiceRow` (`deal:true`).

  Against the chapter (`notation-scientifique-en-probleme`, `racine-carree-en-probleme`): no other place of it folds,
  cuts into equal parts, paves formats or nests lots; the no-copy test holds — no place survives a change of nouns.

## Place 1 — « La table de pliage » (`pliage`, key `quotient`, module 1)

**How Zéro arrives:** on foot, from the yard gate into the folding room; the water wheel is heard through the wall.

**The unknown:** what remains when the pairs have gone: how many factors, and on top or at the bottom.

**The scene:** a long pale-wood table, a sheet lying flat on it, a dotted outline where it lay at the start (it stays).
Above, centred, the formula line « surface multipliée par » with an empty fraction bar. Mme Garnier's fiche de pliage is
a strip of small icons pinned at the table's end: « plier », « déplier ». **Sizes:** the scale is that of place 3,
0,4 px/mm, so an A0 is 336 × 476 px, its outline at x 300–636, y 150–626 (the formula line above, y 20–120); each fold
halves the LONG side (the sheet goes A0 → A1 → A2 …, the fold line alternates), so a fold is always a format; at the
smallest of Sami's fiche the sheet is an A5 (84 × 119 px). A sheet bigger than the scene (a wrong « en haut ») grows
past the scene's edges, clipped, its outline still drawn.

**VIVRE, goal 1 — « Plier selon la fiche » (the first mission: one handle).** « Sami doit plier la feuille selon sa
fiche : plier, plier, déplier, plier, plier, déplier, plier. » The sheet is an A0, 1 m². The first time, a dotted arrow
shows the gesture: he takes the sheet's right edge and drags it over onto the left half — the sheet folds with a paper
sound; a tile « 2 » drops UNDER the fraction bar. Unfolding (dragging the folded edge back) drops a tile « 2 » ON TOP.
After the seven moves the line reads $\dfrac{2 \times 2}{2 \times 2 \times 2 \times 2 \times 2}$ and the sheet is small in its
big dotted outline.

- A move that does not follow the fiche: the fiche's icon blinks, the sheet does it anyway (his gesture is played), and
  Sami says « Ce n'est pas ma fiche : à toi de décider si tu continues. » (a free sheet button « Recommencer la
  fiche » resets only on his click).

**VIVRE, goal 2 — « Barrer les paires ».** « Un pli et un dépli, la feuille revient. Barre les paires. » He drags a top
« 2 » onto a bottom « 2 »: both fuse into a small grey « 1 » and the sheet plays, in a mini-replay at the corner, one
fold and its unfold. Two pairs go. Then, in the console: « Il reste [ ] facteurs 2, en [haut | bas] ». Right: 3, en
bas: the sheet is $\dfrac{1}{2 \times 2 \times 2}$ m², 0,125 m², and Mme Garnier: « C'est la taille d'une feuille A3. »

- He types 2 (en bas): HIS sheet, 2 folds' size, is laid over Sami's: it overflows it — « Avec deux facteurs 2 en bas,
  ta feuille dépasse celle de Sami. » His 2 stays in the field, red.
- He picks « en haut »: his sheet grows over the outline — « En haut, la feuille serait plus grande qu'au départ ; celle
  de Sami est plus petite. »
- A top 2 dropped on another top 2: refused, it glides back — « Une paire, c'est un facteur en haut et un en bas. »

**Second sheet — Maëlle's pocket map** (same goal, other side): it starts folded small; her fiche: déplier, déplier,
plier, déplier, déplier, plier. The line: $\dfrac{2 \times 2 \times 2 \times 2}{2 \times 2}$; two pairs; « il reste 2 facteurs
2 en haut »: the map is 4 times its pocket size (at most 8 times on the way: it fits the table).

**DIRE**

1. « Un pli puis un dépli : que vaut la paire ? » Right: « 1 : la feuille revient comme avant. » Wrong: « 0 : la paire
   disparaît. » (« La feuille est toujours sur la table : elle ne vaut pas rien. »), « 2 : la feuille double. » (« Le
   dépli a seulement défait le pli. »).
2. « Il reste trois facteurs 2 en bas. La surface est… » Right: « divisée par 8. » Wrong: « multipliée par 8. »
   (« La feuille de Sami est plus petite que son contour. »), « diminuée de 8 m². » (« Elle ne faisait qu'1 m² : il
   ne resterait rien. »).

**PRÉVOIR.** Mme Garnier brings a leaflet in three panels: « plier en trois » four times, « déplier » once, in the order
plier, plier, déplier, plier, plier (never more than 27 layers: paper that can really be folded). First by eye
(two buttons): « plus petit ou plus grand qu'au départ ? », then « Il reste [ ] facteurs 3, en [haut | bas] ». The
leaflet plays the five moves (3 at the bottom, divided by 27). Cases dealt after it: a road map that starts folded in
32, unfolded 5 times and folded twice (3 on top, ×8); an accordion leaflet in five, folded 5 times, unfolded 3 times in the
order P P D P D P D P (never more than 25 layers; 2 at the bottom, ÷25); a sheet folded and unfolded three times each
(« aucun : il reste 1 »).

**VARIER**

- **Reverse:** « Hugo veut une feuille 4 fois plus petite qu'au départ. Sa fiche a déjà 3 déplis. Combien de plis ? »
  He types 5; the fiche is played with HIS number of folds, the sheet against the dotted quarter.
- **Trap — two factors that are not the same:** Maëlle's leaflet folded in three is unfolded (× 3), then folded in two
  (÷ 2). Hugo pairs the « 3 » with the « 2 ». He tries it too: the tiles refuse to fuse and glide back; the leaflet is
  played: it is NOT back to its size, it is one and a half times it. « Seul un même facteur fait une paire. »
- **Hugo's mistake** (family `zero`): « Trois plis, trois déplis : $\dfrac{2 \times 2 \times 2}{2 \times 2 \times 2} = 0$. »
  « Qu'en dis-tu ? » Right: « Chaque paire vaut 1 : il reste 1. » Wrong: « Il fallait écrire 2. » (« Toutes les paires
  sont parties : aucun 2 ne reste. »), « C'est juste. » (« La feuille est revenue à 1 m², elle est toujours là. »).
  Then he types the value: 1.

**ÉCRIRE — the copy.** « Une feuille de 1 m² est pliée en deux 6 fois, puis dépliée 2 fois. 1) Écris le quotient par
lequel sa surface est multipliée et simplifie-le. 2) Quelle est sa surface ? »

- « $\dfrac{2 \times 2}{2 \times 2 \times 2 \times 2 \times 2 \times 2}$ : [[2]] paires se simplifient. »
- « Il reste [[4]] facteurs 2 au [[dénominateur|numérateur]]. »
- « La surface est $\dfrac{1}{[[16]]}$ m², soit [[0,0625]] m² : une feuille A4. »

## Place 2 — « Le coupe-bande » (`coupe`, key `inverse`, module 2)

**How Zéro arrives:** the ride, then on foot along the mill race into the labels room.

**The unknown:** the value of $a^{-n}$: a fraction $\dfrac{1}{a^{n}}$ and its decimal writing, a positive length.

**The scene:** a long cutting table; a paper strip of 1 m lies along a ruler, ON the ruler's scale (the strip IS the
axis of lengths: 1 m = 900 px). Above the strip, the cutter: a comb of blades whose number of parts he sets by dragging
its handle sideways (it snaps from 2 to 12 parts; the count is read big above it). **Layout:** the strip and its ruler
take the upper band (x 30–930, y 230–300, the comb above it, y 140–220); the loupe table is the LOWER band, same 900 px
width, same left end (x 30–930, y 420–680) — there is no room beside a 900 px strip in a 960 px scene. A piece carried
down there is shown magnified ×10 over the full width, on a ruler that changes unit (dm → cm → mm → dixième de mm)
with a fade — always the same rule: the piece fills the strip's place, the ruler says its true length.

**VIVRE, goal 1 — « Marque-pages, étiquettes, confettis ».** « Mme Garnier coupe la bande en dix : des marque-pages.
Un marque-page en dix : des étiquettes. Une étiquette en dix : des confettis pour le journal. » He sets the comb to 10
and presses it down: ten equal pieces (a crisp cut), the bookmarks. He carries one piece to the loupe table: it fills
the width, the ruler now in decimetres. The line on top: $1 \div 10 = \dfrac{1}{10}$. Again (the labels):
$\dfrac{1}{10 \times 10}$, and Mme Garnier: « Les papetiers l'écrivent $10^{-2}$ m. » A third time (the confettis); then the
console: « Ton confetti mesure [ ] m » (decimal) and « $\dfrac{1}{[\ ]}$ m ». Right: 0,001 and 1 000. (Each piece is a
real object of its size: a bookmark of 10 cm, a label of 1 cm, a confetti of 1 mm.)

- He types 0,01: HIS length is marked on the ruler beside his piece — the mark stands beyond its end: « 0,01 m, c'est
  plus long que le confetti que tu tiens. »
- He types −1 000 or a negative decimal: the ruler shows 0 and nothing left of it — « Un confetti posé sur la règle a
  une longueur au-dessus de 0. »
- A comb set to another count than 10: it cuts (his gesture is played), and Mme Garnier: « En 4 ? Mes étiquettes se
  coupent en dix. » He may undo the cut.

**VIVRE, goal 2 — « En deux, trois fois ».** Sami cuts another 1 m strip in two, then a half in two, then again. He
sets the comb to 2 three times: $\dfrac{1}{2 \times 2 \times 2}$ m, « on l'écrit $2^{-3}$ m ». He types $\dfrac{1}{[8]}$ and
0,125 m. A wrong one is marked on the ruler beside the half-strips, as above.

**DIRE**

1. « $10^{-3}$ m, c'est… » Right: « un millième de mètre : $\dfrac{1}{10^{3}}$ m. » Wrong: « −1 000 m. » (« Ta bande coupée
   n'est pas sous zéro : elle est sur la règle. »), « −30 m. » (« Trois coupes en dix ne font pas une soustraction de
   30. »).
2. « Que dit le signe − de l'exposant ? » Right: « Qu'on a divisé : les facteurs 10 sont au dénominateur. » Wrong:
   « Que la longueur est négative. » (« Ton confetti mesure 1 mm : c'est positif. »), « Qu'on a retiré 10 cm. » (« Retirer
   10 cm deux fois laisserait presque toute la bande. »).

**PRÉVOIR.** « Je coupe en dix quatre fois. » First by eye: « plus d'un millimètre ou moins ? », then he types the
decimal length; the cutter plays four cuts and the loupe goes to the dixième de millimètre (0,0001 m). Cases dealt
after it: in two four times (0,0625 m), in five twice (0,04 m), in ten once (0,1 m).

**VARIER**

- **Reverse:** « Sami tient une bande de 0,25 m, coupée en deux plusieurs fois. Écris sa longueur $2^{[\ ]}$. » He types
  −2; the cutter plays HIS number of halvings, the piece against Sami's.
  - He types 2: the loupe shows $2^{2}$ m = 4 m laid from the strip's end, past the table — « $2^{2}$ m, c'est 4 m :
    plus long que la bande entière. »
  - He types −3 or −4: his piece (0,125 m or 0,0625 m) lies beside Sami's and is shorter — « Ta part est plus courte
    que celle de Sami : tu as coupé une fois de trop. » (−4: « deux fois de trop »).
- **Trap — « deux fois », but not divided:** Hugo cut 10 cm off his strip, then 10 cm again: « Ma bande mesure
  $10^{-2}$ m ? » He answers « oui / non », then the strip is laid on the ruler: 0,8 m. « On a soustrait, pas divisé :
  ce n'est pas une puissance de 10. » (family `soustrait`).
- **Hugo's mistake** (family `negatif`): « $3^{-2} = -6$. » « Qu'a-t-il fait ? » Right: « Il a multiplié 3 par −2 :
  $3^{-2}$ est l'inverse de $3^{2}$. » Wrong: « Il fallait −9. » (« Un exposant négatif ne rend pas le nombre
  négatif. »), « C'est juste. » (« Une bande coupée en trois deux fois n'est pas sous zéro. »). Then he types
  $\dfrac{1}{[9]}$.

**ÉCRIRE — the copy.** « Une bande de 1 m est coupée en dix parts égales ; une part est encore coupée en dix, et ainsi
de suite, 5 fois en tout. 1) Écris la longueur d'une part avec une puissance de 10. 2) Donne son écriture décimale. »

- « Une part mesure $\dfrac{1}{10^{[[5]]}}$ m, soit $10^{[[-5]]}$ m. »
- « En écriture décimale : [[0,00001]] m. »
- « C'est [[un centième de millimètre|un dixième de millimètre]]. »

## Place 3 — « La salle des formats » (`formats`, key `definition`, module 3)

**How Zéro arrives:** the ride, then on foot up the wooden stairs into the drying loft, where the formats are laid out.

**The unknown:** the exponent of ONE power for a product or a quotient of powers of the same number.

**The scene:** a big table with the A0 outline (1 m², 336 × 476 px at 0,4 px/mm), its A1…A8 halvings drawn as faint
lines, at x 40–376, y 150–626; piles of A4, A5, A6 sheets on a shelf at the right (x 640–930, y 200–600), each pile
a source that gives a copy (a sheet dragged snaps into the nearest free cell of its format; a cell of another format
refuses it, it glides back). Over the table, the formula line with the powers as cards; each card
« $2^{3}$ » or « $2^{-4}$ » can be PULLED APART like an accordion: it opens into its factors, those of a positive
exponent on top of a bar, those of a negative exponent under it (the place-2 meaning, now his).

**VIVRE, goal 1 — « Les huit pages ».** « Le journal a $2^{3}$ pages au format A4. Une feuille A4, c'est $2^{-4}$ m².
Quelle surface de papier ? » He paves: he drags A4 sheets onto the A0 outline (they snap into its A4 cells); after
eight, the line reads $2^{3} \times 2^{-4}$. He pulls both cards apart: $\dfrac{2 \times 2 \times 2}{2 \times 2 \times 2 \times 2}$,
the pairs go (place 1), and he types $2^{[\ ]}$. Right: −1, and the A1 half of the outline lights under his eight
sheets: « $2^{-1}$ m², la moitié d'un mètre carré : c'est une A1. »

- He types −12 (exponents multiplied, family `multiplie`): a tiny square of $2^{-12}$ m² appears in a corner beside his
  eight sheets — « $2^{-12}$ m², c'est ce petit carré : tes huit feuilles couvrent bien plus. »
- He types −7 (exponents added without the sign): « $2^{-7}$ m², ce serait une feuille A7 : tu en as posé huit A4. »
- He types 1: « $2^{1}$ m², deux mètres carrés : la table n'en fait qu'un. »

**VIVRE, goal 2 — « Les cartes d'abonnement ».** « Sami découpe des cartes A6 dans une feuille A2. Combien ? » He paves
the A2 with A6 cards until it is full; the line: $\dfrac{2^{-2}}{2^{-6}}$. Pulled apart, a power under the bar turns its
factors over: $\dfrac{2 \times 2 \times 2 \times 2 \times 2 \times 2}{2 \times 2}$. He types $2^{[4]}$, and the count: 16 cards.

**DIRE**

1. « Dans $2^{3} \times 2^{-4}$, où vont les facteurs de $2^{-4}$ ? » Right: « En bas : quatre facteurs 2 au dénominateur. »
   Wrong: « En haut, avec les autres. » (« Huit feuilles A4 ne couvrent pas plusieurs mètres carrés. »), « Nulle part :
   un exposant négatif vaut 0. » (« Chaque feuille A4 que tu as posée couvre du papier. »).
2. « Que compte l'exposant de la réponse ? » Right: « Les facteurs qui restent après les paires, avec − s'ils sont en
   bas. » Wrong: « Le nombre de feuilles posées. » (« Tu as posé huit feuilles ; l'exposant n'est pas un nombre de
   feuilles. »), « Les deux exposants ajoutés sans leur signe. » (« Des paires se sont simplifiées : tous les facteurs
   ne restent pas. »).

**PRÉVOIR.** « $2^{5}$ pages A5 : quelle surface ? » First by eye: « moins d'1 m², 1 m² juste, ou plus ? », then he types
the exponent. The 32 A5 sheets fly onto the table and fill the A0 exactly: $2^{0} = 1$ m² (« tout s'est simplifié : il
reste 1 », place 1's trap, now a power). Cases dealt after it: $2^{2} \times 2^{-5}$ ($2^{-3}$, four A5 on an A3) ;
$\dfrac{2^{-1}}{2^{-4}}$ ($2^{3}$: eight A4 in an A1) ; $10^{2} \times 10^{-3}$ ($10^{-1}$: $10^{2}$ confettis of 1 mm end to end,
from place 2) ; $3^{4} \times 3^{-1}$ ($3^{3}$, written only).

**VARIER**

- **Reverse:** « Combien de feuilles A5 couvrent une A1 ? $2^{[\ ]} \times 2^{-5} = 2^{-1}$. » He types 4; HIS number of
  sheets is laid on the A1 (16).
- **Trap — a sum, not a product:** « Deux feuilles A4 côte à côte : $2^{-4} + 2^{-4}$. Hugo écrit $2^{-8}$. » He lays the
  two A4 on the table: they make an A3, $2^{-3}$ — « Une somme ne met pas les facteurs côte à côte : deux A4 font une
  A3. » (family `somme`).
- **Hugo's mistake** (family `multiplie`): « $10^{2} \times 10^{-4} = 10^{-8}$. » « Qu'a-t-il fait ? » Right: « Il a
  multiplié les exposants au lieu de compter les facteurs. » Wrong: « Il a oublié le signe. » (« Le signe est là ; c'est
  le nombre de facteurs qui ne va pas. »), « C'est juste. » (« Deux facteurs en haut, quatre en bas : huit ne restent
  pas. »). Then he types $10^{[-2]}$.

**ÉCRIRE — the copy.** « Le club imprime $2^{7}$ pages au format A5 ; une feuille A5 a une aire de $2^{-5}$ m². 1) Écris
l'aire totale avec une seule puissance de 2, en revenant à la définition. 2) Combien de feuilles A0 faut-il ? »

- « $2^{7} \times 2^{-5}$ : [[5]] paires se simplifient. »
- « Il reste [[2]] facteurs 2 en [[haut|bas]], donc l'aire est $2^{[[2]]}$ m². »
- « Il faut [[4]] feuilles A0. »

## Place 4 — « L’expédition » (`expedition`, key `regles`, module 4)

**How Zéro arrives:** the ride, then on foot through the big door of the shipping hall, where a roll of paper stands.

**The unknown:** the exponent of a product, a quotient or a power of a power, COUNTED without unfolding — too many
factors to lay.

**The scene:** the shipping hall: on the left a giant roll of paper (« 10 km : $10^{4}$ m »), in the middle the packing
table, on the right a pallet. A pack of labels is drawn as $10^{2}$ small labels in a 10 × 10 block (300 × 300 px in the middle of the table, x 330–630,
y 260–560); when a lid closes, the level shrinks into one 28 px icon and the 10 × 10 grid of the next level is drawn at
the same place and size, so the hand always works on 300 × 300 px. The accordion of
place 3 is still on the wall: pulled on a big power, it stretches to the wall's end and stops — « Trop de facteurs pour
la table : on compte. »

**VIVRE, goal 1 — « Des paquets dans des paquets ».** « Un paquet contient $10^{2}$ étiquettes. Une boîte contient $10^{2}$
paquets. La palette porte $10^{2}$ boîtes. » He drags the lid over the 10 × 10 block of labels: it closes, a pack. The
pack is copied into a 10 × 10 grid; he closes a box lid over it; the box is copied, he covers the pallet. The line builds
itself level by level: $10^{2}$ → $10^{2} \times 10^{2}$ → $10^{2} \times 10^{2} \times 10^{2} = (10^{2})^{3}$. Console: « La palette
porte $10^{[\ ]}$ étiquettes. » Right: 6; the pallet's label prints $10^{6}$.

- He types 5 (family `paquets-ajoutes`): HIS label is printed on the pallet, red — « 2 + 3 : tu as ajouté le nombre de
  niveaux. Chaque niveau apporte 2 facteurs 10. »
- He types 8 ($2^{3}$): « L'exposant 3 compte les niveaux ; il ne s'applique pas au 2. »

**VIVRE, goal 2 — « La bobine suffit-elle ? »** « Une étiquette est longue de $10^{-2}$ m. Combien d'étiquettes dans la
bobine de $10^{4}$ m ? » He unrolls the roll by dragging its free end along the hall (a long pull, the roll turns and
shrinks); the line: $\dfrac{10^{4}}{10^{-2}}$. Console: $10^{[\ ]}$. Right: 6 — exactly one pallet, and the pallet's label
from goal 1 lights: « Une bobine, une palette. »

- He types 2 (4 − 2, the sign lost): « $10^{2}$ étiquettes de 1 cm, ce ne serait que 1 m de bobine. »
- He types −8 or 8 (exponents multiplied): « Une division ne multiplie pas les exposants. »

**DIRE**

1. « $(10^{2})^{3}$ : combien de facteurs 10 ? » Right: « 3 niveaux de 2 facteurs : $2 \times 3 = 6$. » Wrong: « $2 + 3 =
   5$. » (« La palette a 3 niveaux, chacun de 2 facteurs 10. »), « $2^{3} = 8$. » (« L'exposant 3 compte les niveaux. »).
2. « $\dfrac{10^{4}}{10^{-2}}$ : on… » Right: « soustrait les exposants : $4 - (-2) = 6$. » Wrong: « soustrait $4 - 2 = 2$. »
   (« Diviser par $10^{-2}$, c'est multiplier par $10^{2}$ : le nombre grandit. »), « ajoute $4 + (-2) = 2$. » (« C'est
   la règle d'un produit ; ici on divise. »).

**PRÉVOIR.** « Le hangar garde $10^{2}$ bobines de $10^{4}$ m, soit $10^{6}$ m de papier ; on y coupe des étiquettes de
$10^{-2}$ m. » First by eye: « plus d'un million d'étiquettes ou moins ? » (two buttons), then $10^{[\ ]}$. The rolls are
played: a counter of powers climbs to $10^{8}$. Cases dealt after it (bare, on the packing table's slate): $\dfrac{10^{-3}}{10^{-7}}$ ($10^{4}$) ; $5^{6} \times
5^{-8}$ ($5^{-2}$) ; $(10^{-2})^{3}$ ($10^{-6}$).

**VARIER**

- **Reverse:** « Le transporteur veut $10^{12}$ étiquettes sur 4 niveaux identiques. Combien par paquet : $10^{[\ ]}$ ? » He
  types 3; four lids close on HIS packs and the pallet's label prints the result.
- **Trap — two negative exponents:** « Une étiquette de $10^{-2}$ m est coupée en mille : $10^{-2} \times 10^{-3}$. Hugo
  dit : moins par moins, ça fait plus, $10^{5}$. » « Hugo a-t-il raison ? » (oui / non, shuffled), then the cut is played: the piece is far under a
  millimetre — « Deux divisions de suite : on descend encore. $10^{-5}$ m. » (family `signes`).
- **Hugo's mistake** (family `paquets-ajoutes`): « $(2^{3})^{4} = 2^{7}$. » Right: « 4 paquets de 3 facteurs : 12. »
  Wrong: « Il fallait $2^{81}$, car $3^{4} = 81$. » (« L'exposant 4 compte les paquets : il ne s'applique pas au 3. »),
  « C'est juste. » (« 4 paquets de 3 facteurs ne
  font pas 7 facteurs. »). Then he types $2^{[12]}$.

**ÉCRIRE — the copy.** « Une bobine de $10^{4}$ m est coupée en confettis de $10^{-3}$ m. Les confettis partent en
sachets de $10^{2}$, rangés par $10^{2}$ dans des cartons. 1) Combien de confettis ? 2) Combien de confettis par carton ?
3) Combien de cartons ? Justifie chaque réponse par une seule puissance de 10. »

- « $\dfrac{10^{4}}{10^{-3}}$ = $10^{[[7]]}$ confettis. »
- « Un carton : $(10^{2})^{2}$ = $10^{[[4]]}$ confettis. »
- « Il faut $10^{[[3]]}$ = [[1 000]] cartons. »

## The windows — the four keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »,
and on its larger right half the BENCH — a live manipulation of the rule's own unknown, about 770 × 620 px (founder,
2026-12-11), its formula line on top, centred. A bench shows, it never marks him; it is never on the resume tape.
Wording from `lesson.blueprint.mjs › keys[].sheet` and `world/knowledge.js`, shortened to a card (four lines at most).

| Key          | Formula (one `$…$` per « = »)                                                         | Trap                                               |
| ------------ | ------------------------------------------------------------------------------------- | -------------------------------------------------- |
| `quotient`   | $\dfrac{10 \times 10 \times 10}{10 \times 10 \times 10 \times 10 \times 10}$ $= \dfrac{1}{10 \times 10}$ | everything cancels: 1, never 0; only the same factor pairs |
| `inverse`    | $10^{-2}$ $= \dfrac{1}{10^{2}}$ $= 0{,}01$                                            | $2^{-3}$ is not −8 nor −6: it is positive          |
| `definition` | $2^{3} \times 2^{-4}$ $= \dfrac{2 \times 2 \times 2}{2 \times 2 \times 2 \times 2}$ $= 2^{-1}$          | multiplying the exponents; a sum is not a product  |
| `regles`     | $\dfrac{10^{4}}{10^{-2}}$ $= 10^{4-(-2)}$ $= 10^{6}$ and $(10^{2})^{3}$ $= 10^{6}$     | adding the exponents of $(a^{m})^{n}$; $-\times-$ on exponents |

**Window 1 — 🗞 « Simplifier par paires ».** Idea: « Un même facteur en haut et en bas se simplifie : la paire vaut 1.
On compte les facteurs qui restent, et de quel côté. » Method: 1. Barre un facteur du haut avec un du bas. 2. Compte ce
qui reste. 3. En haut, il multiplie ; en bas, il divise ; s'il ne reste rien, il reste 1. Au brevet: the copy of place 1.

**Bench 1 — « La table de pliage ».** Top: the live quotient. The sheet on its dotted outline; a base chooser (2, 3, 5:
fold in two, leaflet in three, accordion in five); his hand folds and unfolds the sheet (drag an edge), and drags tiles
to pair them. Ready cases: Sami's fiche; Maëlle's map; the trap « plier en deux, déplier en trois » (the tiles refuse).
Challenges: « Fais une feuille 16 fois plus petite avec exactement 2 déplis » (6 plis); « Reviens à la feuille de départ
en 7 gestes » (impossible: the pairs need an even count — the bench says so after his tries).

**Window 2 — ✂ « L'exposant négatif ».** Idea: « $a^{-n}$ est l'inverse de $a^{n}$ : $a^{-n} = \dfrac{1}{a^{n}}$. C'est un
nombre positif, plus petit que 1 quand $a$ est plus grand que 1 (et $n \geq 1$). » Method: 1. Écris la fraction $\dfrac{1}{a^{n}}$.
2. Calcule $a^{n}$. 3. Pour 10, écris le 1 au $n$-ième rang après la virgule. Au brevet: the copy of place 2.

**Bench 2 — « Le coupe-bande ».** Top: $a^{-n} = \dfrac{1}{a^{n}} = \ldots$ live. The 1 m strip on its ruler, the comb (a = 2
to 10, dragged) and the number of cuts n (0 to 6, steppers that repeat); the piece goes to the loupe that rezooms; on
the right a number line from −10 to 1 (70 px per unit) where $a^{-n}$ is a dot always right of 0; as $2^{-6}$ would sit
1 px from 0, a round loupe opens on $[0 ; 0{,}1]$, then $[0 ; 0{,}01]$… (×10 each time, the same loupe as the strip) until
the dot stands at least 20 px right of 0, its value written beside it. Ready cases: $10^{-3}$, $2^{-3}$,
$5^{-2}$, and the trap card « $2^{-3} = -8$ ? » (−8 drawn far left of 0, the piece's dot right of it). Challenges:
« Trouve une coupe qui donne 0,04 m » ($5^{-2}$); « et 0,0625 m » ($2^{-4}$).

**Window 3 — 📐 « Une seule puissance ».** Idea: « On revient à la définition : on déplie chaque puissance en facteurs,
en haut si l'exposant est positif, en bas s'il est négatif ; on simplifie par paires et on compte. » Method: 1. Déplie.
2. Simplifie. 3. Compte ce qui reste : en bas, l'exposant est négatif ; rien, c'est $a^{0} = 1$. Au brevet: the copy of
place 3.

**Bench 3 — « Le pavage ».** Top: $2^{m} \times 2^{-n}$ $= \dfrac{2 \times \cdots}{2 \times \cdots}$ $= 2^{k}$ live — the
cards pulled open, the pairs crossed, $k$ COUNTED from what remains; the rule « $m - n$ » is never written here (it is
place 4's). The A0 table; he chooses a format A$n$ ($n$ from 1 to 8, stepper) and a number $2^{m}$ of sheets ($m$ from 0
to 8, stepper; past the A0's cells the extra sheets pile on a second table drawn beside, greyed), and paves; the covered
part is the result. Ready cases:
$2^{3} \times 2^{-4}$, $2^{5} \times 2^{-5}$, and the trap $2^{-4} + 2^{-4}$ (two A4 make an A3, the card « $2^{-8}$ » turns
grey). Challenge: « Couvre une A2 avec des A7 : combien ? » ($2^{5} = 32$).

**Window 4 — 📦 « Compter sans tout écrire ».** Idea: « Quand les facteurs sont trop nombreux, on les compte : produit,
on ajoute les exposants ; quotient, on soustrait ; paquets de paquets, on multiplie. Au-delà du programme : la
définition suffit toujours. » Method: 1. Nomme l'opération. 2. Applique sa règle aux exposants, avec leurs signes.
3. Vérifie le sens : au-dessus ou au-dessous de 1 ? Au brevet: the copy of place 4.

**Bench 4 — « Les cartons ».** Top: the live rule. Two tools: the lids (a lot size $10^{m}$, $m$ from 1 to 4, and a number
of levels $n$ from 1 to 4: he closes the lids, $(10^{m})^{n}$) and the roll ($10^{p}$ m cut in labels of $10^{-q}$ m).
Ready cases: $(10^{2})^{3}$, $\dfrac{10^{4}}{10^{-2}}$, and the trap $10^{-2} \times 10^{-3}$. Challenge: « $10^{12}$
étiquettes en 3 niveaux égaux » ($10^{4}$ per lot).

**Mistake families** (one repair sentence each, `families` of the story): `zero` (a pair, or all cancelled, written 0),
`cote` (what remains put on the wrong side, or its sign lost), `bases` (two different factors paired), `negatif` ($a^{-n}$
read as a negative number), `soustrait` (a division by 10 taken as a subtraction), `multiplie` (exponents of a product
multiplied), `somme` (a sum of powers taken as a product), `paquets-ajoutes` (exponents of $(a^{m})^{n}$ added),
`signes` (two negative exponents giving a positive one).

## The check-up — knowledge only, easy first, no clock, never evidence

« $3^{2}$ vaut… » (9 ; wrong 6, 5) · « $2^{4}$ vaut… » (16 ; wrong 8, 6) · « $\dfrac{5 \times 3}{5}$ vaut… » (3 ; wrong 5,
15) · « $\dfrac{1}{1\,000}$ s'écrit… » (0,001 ; wrong 0,01, 1 000) · « $10^{3}$ vaut… » (1 000 ; wrong 30, 103). Topics:
« Écrire un produit répété avec une puissance » and « Puissances de 10 et préfixes » (names: the 4e lessons are not
built), « Simplifier une fraction » (a name).

## The last round

1. **The parcel run — five questions:** $\dfrac{7 \times 7}{7 \times 7 \times 7}$ ($\dfrac{1}{7}$ ; wrong 0, 7) · $10^{-3}$
   (0,001 ; wrong −1 000, 0,0001) · $3^{-2}$ ($\dfrac{1}{9}$ ; wrong −9, −6) · $2^{4} \times 2^{-7}$ ($2^{-3}$ ; wrong
   $2^{-28}$, $2^{11}$) · $(3^{2})^{4}$ ($3^{8}$ ; wrong $3^{6}$, $3^{16}$).
2. **The sort — four slips**, two trays (« plus grand que 1 », « entre 0 et 1 »): a strip of 1 m cut in ten three times
   (between) · $2^{6}$ sheets A4, their area in m² (greater, $2^{2}$) · $\dfrac{10^{-3}}{10^{-5}}$ (greater, $10^{2}$) ·
   $(2^{-1})^{3}$ (between, $2^{-3}$). No tray « négatif »: a slip held over the edge of the table says « aucun de ces
   nombres n'est sous 0 ».
3. **The opening problem as a brevet copy:** « Un paquet de 250 feuilles est épais de 2,5 cm. 1) Écris 2,5 cm en mètres
   avec une puissance de 10, et 250 avec une puissance de 10. 2) Calcule l'épaisseur d'une feuille, en mètres, avec une
   seule puissance de 10. 3) Combien de feuilles pour une pile de 10 m ? Conclus par une phrase. »

   - « 2,5 cm = $2{,}5 \times 10^{[[-2]]}$ m et 250 = $2{,}5 \times 10^{[[2]]}$. »
   - « Les 2,5 se simplifient : une feuille est épaisse de $10^{[[-4]]}$ m. »
   - « 10 m = $10^{[[1]]}$ m, donc $\dfrac{10^{1}}{10^{-4}}$ = $10^{[[5]]}$ feuilles : il faut [[cent mille|dix mille|un million]]
     feuilles. »

**End card:** his opening answer beside the proved one, « 100 000 feuilles ».

## The numbers — all recomputed

Folds (÷ a) and unfolds (× a): Sami PPDPPDP → 2 pairs, 3 at the bottom, $\dfrac{1}{8}$ m² = 0,125 m² (A3) · Maëlle DDPDDP
→ 2 on top, × 4 (at most × 8 on the way) · leaflet in three, 4 folds 1 unfold → ÷ 27 · 5 unfolds 2 folds → × 8 ·
accordion in five, 5 folds 3 unfolds → ÷ 25 · fold layers at most 8 (Sami), 27 (leaflet PPDPP), 25 (accordion
PPDPDPDP) · 3 and 3 → 1 · reverse ÷ 4 with 3 unfolds → 5 folds · trap × 3 then ÷ 2 →
$\dfrac{3}{2}$ · copy 6 folds 2 unfolds → 2 pairs, 4 at the bottom, $\dfrac{1}{16}$ m² = 0,0625 m² (A4).

Cuts: $10^{-1}$ = 0,1 ; $10^{-2}$ = 0,01 ; $10^{-3}$ = $\dfrac{1}{1\,000}$ = 0,001 ; $10^{-4}$ = 0,0001 ; $2^{-3}$ = 0,125 ;
$2^{-4}$ = 0,0625 ; $5^{-2}$ = 0,04 ; 0,25 = $2^{-2}$ ; 1 − 0,1 − 0,1 = 0,8 ; $3^{-2} = \dfrac{1}{9}$ ; copy $10^{-5}$ m =
0,00001 m = 0,01 mm ; the three cuts in ten are a bookmark (10 cm), a label (1 cm), a confetti (1 mm) ; bench 2's line,
770 px for 11 units, is 70 px per unit, so $2^{-6}$ would be 1,1 px from 0 without the loupe.

Formats ($A_n = 2^{-n}$ m²): $2^{3} \times 2^{-4} = 2^{-1}$ ; $\dfrac{2^{-2}}{2^{-6}} = 2^{4} = 16$ ; $2^{5} \times 2^{-5} = 2^{0} = 1$
(32 A5) ; $2^{2} \times 2^{-5} = 2^{-3}$ ; $\dfrac{2^{-1}}{2^{-4}} = 2^{3}$ ; $10^{2} \times 10^{-3} = 10^{-1}$ ; $3^{4} \times 3^{-1}
= 3^{3}$ ; $2^{4} \times 2^{-5} = 2^{-1}$ ; $2^{-4} + 2^{-4} = 2^{-3}$ ; $10^{2} \times 10^{-4} = 10^{-2}$ ; copy $2^{7} \times
2^{-5} = 2^{2} = 4$ (5 pairs). Drawing: A4 210 × 297 mm, A6 105 × 148 mm; A0 at 0,4 px/mm is 476 px tall.

Counting: $(10^{2})^{3} = 10^{6}$ ; $\dfrac{10^{4}}{10^{-2}} = 10^{6}$ ; $\dfrac{10^{-3}}{10^{-7}} =
10^{4}$ ; $5^{6} \times 5^{-8} = 5^{-2}$ ; $(10^{-2})^{3} = 10^{-6}$ ; $(10^{3})^{4} = 10^{12}$ ; $10^{-2} \times 10^{-3} = 10^{-5}$ ;
$(2^{3})^{4} = 2^{12}$ ; hangar $10^{2} \times 10^{4} = 10^{6}$ m, $\dfrac{10^{6}}{10^{-2}} = 10^{8}$ (the PRÉVOIR, more than a
million) ; copy $\dfrac{10^{4}}{10^{-3}} = 10^{7}$, $(10^{2})^{2} = 10^{4}$, $10^{3} = 1\,000$ cartons.

Opening: $\dfrac{0{,}025}{250} = 10^{-4}$ m ; $\dfrac{10}{10^{-4}} = 10^{5} = 100\,000$. Last round: $\dfrac{49}{343} = \dfrac{1}{7}$ ;
$2^{4} \times 2^{-7} = 2^{-3}$ ; $(3^{2})^{4} = 3^{8}$. Benches: $\dfrac{2^{2}}{2^{6}} = \dfrac{1}{16}$ ; $\dfrac{2^{-2}}{2^{-7}} = 32$ ;
$(10^{4})^{3} = 10^{12}$.

**Collisions (D12).** The script compared every pair of numbers ≥ 10 and every number ≥ 100 the story writes with the
lesson's bank, its class test (`content/class-tests/3e/…`), its class board (`board/script.js`) and the chapter's
stories (`racine-carree-en-probleme/world/story.js`; `notation-scientifique-en-probleme` has none yet) as they were on
2026-12-11: none is taken after two changes — a case « × 16 » beside « ÷ 25 » (a pair of the bank's lines) became
« × 8 », and the check-up's wrong « 300 » became « 103 ». **Never write « 100 » or « 10 000 » as digits** (both are in
the bank, 100 also in the chapter's story): they are $10^{2}$ and $10^{4}$ everywhere. A powers lesson writes $10^{k}$, and
the check reads digits only. The other two lessons of the chapter are being redesigned at the same time:
`world/story.test.js` must read the sources again; a pair that collides at the build is replaced, and the replacement
written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` — « 2 puissance moins 4 », « 1 sur 10 puissance 3 »,
« 10 puissance 2, le tout puissance 3 » for $(10^{2})^{3}$, « 4 moins moins 2 » read « 4 moins, moins 2 » with a pause;
the hook says the question alone; every `why` and every wrong reason is a line; every spoken sentence is on screen;
`--count` first, later passes with `--missing`. Sentences built on his own number (« Avec 2 facteurs… ») stay text.
Sounds: real CC0 recordings in one `SOURCES.md` — a sheet folded, a sheet unfolded (a softer rustle), a paper cutter, a
sheet laid on paper, a cardboard lid, a roll unwound; the water wheel's murmur under the music at the lowest level.

## The walk — `apps/web/e2e/paper-mill.mjs`, 1366×768

On the model of `science-stand.mjs`: real mouse gestures (an edge dragged to fold, a tile dropped on a tile, the comb's
handle dragged then pressed, a piece carried, a power card pulled apart, sheets paved, a lid closed, the roll's end
pulled); a wrong try first in each place (asserting HIS value is on screen and the right one is not); the trap answered
wrong once; the prediction played then a new case dealt; each copy with one wrong hole, then right; no formula wider
than its card (the seven-factor quotient of place 1's copy is the widest: measure it); the map as a teacher and as a
student; a place left by the map says nothing more; the last round and the end card. `PM_FROM=<place>` starts at a
place, `PM_NOVOICE=1` runs without waiting for clips; `E2E_RESUME=1` compares a place left and resumed.

## The files

- World: `apps/web/src/lessons/common/gameworld/paperMill/` (`PaperMill.jsx`, `engine.js`, `art.js` — the rooms, the
  sheet, the strip, the formats, the packs —, `field.js` — folds and their tiles, cuts and the loupe's units, the A
  formats' cells, lots and levels, all pure and tested —, `paperMill.css`, `paperMill.test.js`, `labs.js` (the four
  benches), `places/common.js`, `places/pliage.js`, `places/coupe.js`, `places/formats.js`, `places/expedition.js`),
  prefix `pm`, on `kit2d/place.js › placeKit`; from `npm run world2d:new`.
- Lesson: `world/story.js` (the kit2d STORY), `world/story.test.js` (its own oracle and the collision check),
  `world/voice.js`, `deck.js`, `deck.test.js`; the blueprint's `flat` part on `paper-mill` (world name « Le moulin à
  papier », titles and descriptions of the four modules rewritten), then `npm run lesson:build` and
  `npm run generate:lesson-index`. `board/`, `practice.js`, `evidence.js`, `knowledge.js`, `revision.js` stay, their
  texts corrected where they name the optics bench.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`. Today's road
  (`world/places.js` on `tunable-world`, kind `lens`) and `world/yard.js` stay reachable at `?monde=reglable` and
  `?monde=zoom` until the founder decides; list what still reads the kind `lens` before deleting anything.
- Its own atelier in the lab is owed (checklist line 19): « L'atelier du papetier » — the four benches' tools.

## The risks

1. **The fold must read at once.** A sheet folded on a flat table can look like a sheet that shrank. The fold is
   animated as a flap turning over its line (a light shadow), the dotted outline of the start never leaves, and the
   tile drops at the same moment. The first fold is shown by a dotted arrow, once.
2. **Folds and unfolds both write factors of the same base**: the order of the moves never matters to the result, but
   a student may think it does. Maëlle's map (unfolds first) and the dealt case PDPDPD exist for that; a test plays
   every permutation of Sami's fiche and finds the same sheet.
3. **The loupe changes the ruler's unit**: the piece looks as long after each cut. The ruler's unit is written big
   (« 1 graduation = 1 mm »), the zoom is animated from the real strip, and the true length is always on the piece.
4. **A0 = 1 m² is nominal** (0,99995 m²): the story says « par définition », and no question asks to measure an A
   sheet in millimetres.
5. **$a^{0} = 1$ is met in place 3 without a window of its own**: it is a beat (« tout s'est simplifié »), stated in
   window 3's method; the bank does not ask it.
6. **P4 is beyond the programme**: its window says so, and every place-4 question can still be solved by unfolding
   (the accordion stops at the wall, but the copy accepts the same exponent however it was found).
7. **Two numbers to type in one answer** (place 2: the decimal and the denominator): two fields, each judged alone, his
   right one kept when the other is wrong.
8. **Left to decide — the last round's question 1** writes 250 = $2{,}5 \times 10^{2}$, the shape of the next lesson's
   notation scientifique (4e has met it; this chapter's lesson 2 teaches it). If the founder wants no anticipation, the
   same copy works with 0,025 m = $25 \times 10^{-3}$ m and 250 = $25 \times 10$ (the 25 pair, $10^{-4}$ remains).
9. **Left to decide — the A0 scale is shared by places 1 and 3** (0,4 px/mm): the first fold of Sami's fiche halves a
   476 px sheet; if the flap reads too small at A5 (84 × 119 px), the coder may raise the scale in place 1 only.

**Adversarial review (2026-12-11).** Changed: the opening's choices and the last round's hole written in words (the
page's own rule forbade « 10 000 » as digits); place 2's three cuts made real objects (bookmark 10 cm, label 1 cm,
confetti 1 mm: a « label » of 1 mm was not logical) and the place-4 copy cut into confettis; place 4's PRÉVOIR asked
« plus ou moins d'un milliard » of exactly a milliard and rolled 1 000 km of paper — now a hangar of $10^{2}$ rolls of
$10^{4}$ m cut in labels of $10^{-2}$ m, $10^{8}$, « plus d'un million ? »; bench 3 wrote $2^{m-n}$ before place 4 —
now the exponent is counted; place 2's loupe table moved under the strip (no room beside 900 px); bench 2's number line
gets a loupe (a dot 1 px from 0); fold orders fixed so no leaflet holds more than 27 layers; place 2's reverse got its
wrong answers; place 4's trap got its question; place 2's copy asks the denominator's exponent too; the last-round
question 2 no longer prints the answer of its hole; sizes and positions given for places 1, 2, 3, 4; library verbs named.
