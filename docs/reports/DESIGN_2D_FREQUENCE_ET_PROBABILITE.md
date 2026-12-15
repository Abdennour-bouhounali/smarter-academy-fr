# 2D design — `frequence-et-probabilite` on its own world « Le fablab du collège » (`school-fablab`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`frequence-et-probabilite-nums.mjs`, « every line ok »), then checked
adversarially the same day by a second, independent script (`frequence-et-probabilite-check.mjs`, 79/79 ok on the
numbers below, after the corrections listed in « The adversarial check »); `world/story.test.js` must recompute them
again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the
chapter's kit2d lessons `etendue-d-une-serie` (`gameworld/orchardDay/`) and `histogramme` (`gameworld/schoolbagDay/`)
for the chapter's typography, its benches (`labs.js › benchOf`) and its walk. The gestures are named by what the hand
does, and each is mapped below to its verb of the kit2d gesture library (`docs/reports/GESTURE_LIBRARY_DESIGN.md` §6,
designed 2026-12-11, not built yet: `h.range`, `h.tap`, `hold`, `h.cut`, `h.carry`, `h.slide`, `h.lever`, `h.roll`,
`h.sortInto`, `h.split`, `twin`).

## The brief — each skill and where it is taught

| Learning point                                                                 | Key (id kept)                                      | Place                   |
| ------------------------------------------------------------------------------ | -------------------------------------------------- | ----------------------- |
| P1 — simulate a random experiment with a spreadsheet or a program               | `K.simuler` « Simuler avec un tableur ou un programme » | 1. Le poste du tableur  |
| P2 — the frequency of an outcome settles as the number of trials grows          | `K.stabiliser` « La fréquence se rapproche de la probabilité » | 2. Le sac des jetons d'or |
| P3 — compare observed frequencies with the model's probabilities to judge it    | `K.juger` « Comparer les fréquences aux probabilités » | 3. Le contrôle des dés  |
| the bounds: as many numbers as equally likely outcomes, from 1                  | (beat)                                             | place 1, goal 1 and the trap 0…6 |
| unequal parts are first cut into equal ones                                     | (beat)                                             | place 1, the trap       |
| the same simulation in a program (« répéter », « nombre aléatoire entre »)      | (beat)                                             | place 1, VARIER 3       |
| a frequency computed, in percent, from a count and a number of trials           | (beat)                                             | place 2, goal 1         |
| when no counting is possible, the settled frequency ESTIMATES the probability   | (beat)                                             | place 2, the trap (the dome) |
| the expected count $p \times n$                                                 | (beat)                                             | place 3, goal 1; PRÉVOIR's last case ($p = \frac{3}{10}$) |
| few trials prove nothing (small samples, no « rattrapage »)                     | (beat)                                             | place 3, the trap; the last copy |

The three keys, their order and their ids stay (`world/places.js › K`, `world/yard.js` steps `k1`–`k3`,
`world/knowledge.js › CARDS.ofKey`): three places. The modules of `lesson.config.js` keep their numbers and SLUGS
(`le-tableur-du-club`, `le-lanceur-automatique`, `le-de-mystere`); titles and descriptions are rewritten (module 1
« Le poste du tableur », 2 « Le sac des jetons d'or », 3 « Le contrôle des dés »). « Fréquence », « probabilité »,
« issue », « équilibré » are words of the lessons before (the check-up measures them): they are SAID from place 1.
« Simuler » and « bornes » are born in place 1, « se stabilise » in place 2, « modèle », « effectif attendu » and
« écart » in place 3.

## The story — its own, logical

The collège's fablab (its 3D printer, its laser cutter, its old computer) is making a **probability kit for the 5e
classes**: Mme Ferrand, their maths teacher, ordered printed dice, coloured spinners and cloth bags of tokens, so that
every pupil can throw and count. The 3e of the fablab club build it — and before giving it, they must be sure that each
piece gives the chances it promises. Zéro helps them for an afternoon.

- **Zéro** rides kit2d's ride across the town to the collège (the cargo bike, A20), gets off in the yard and walks into
  the fablab (indoors, on foot, at his standing size). Between place 1 and place 2 the ride goes round the collège's
  sports ground to the other building, where the maths room is; between 2 and 3, back round to the fablab. He gets off
  the bike at each door and is on foot inside.
- **People:** M. Lemaire (the technology teacher who runs the fablab), Maëlle (she codes the spreadsheet), Sacha (he
  built the shaker), Bastien (the teammate whose mistakes are discussed: a draft, a trap and a note in each place), Mme Ferrand (seen only on her
  order sheet). None of these names is in the chapter's other lessons (« La journée au verger », « La pesée des
  cartables », « Le samedi des jeux »).
- **Objects:** the spinner's paper SKETCH pinned on a cork board; the old computer and its spreadsheet; a big keyboard
  with its F9 key; scissors; a cloth bag of 25 printed tokens (9 golden); the pupils' tally cards (« fiches »); a
  whiteboard of strips; a printed dome-shaped pawn; the 3D printer and its dice; Sacha's SHAKER (a clear box on a motor,
  a camera above) and its six bead TUBES; two trays.
- **Words before the first window:** « fablab », « imprimante 3D », « roue » (a spinner), « tableur », « formule »,
  « F9 » (recalculate). No money, no bet, no prize, no brand (the spreadsheet is « le tableur », its function is
  written as French spreadsheets write it, `ALEA.ENTRE.BORNES`, and the program is « le programme » with generic
  blocks). A die, a spinner and a bag are experiments.

**Used elsewhere, so not here:** cargo-bike deliveries, food truck, rocket club, snow week, orchard, panoramic tower,
party road, exhibition posters, BD festival, cake frame, judo tournament, talent show, science stand, schoolbags,
honey harvest, nest boxes, school mural, automata museum, pyramids and the Nile, treetop park, swimming pool, school
fair (this lesson's old road: the club's spreadsheet, the automatic thrower, the mystery die of a stand — none of
their scenes comes back), shared garden, film club, juice bar, canal and market, print workshop, hike, tower's lifts.
**The chapter today:** « Le samedi des jeux » (`probabilite-une-epreuve`: a ludothèque's dice, nets and stickers, a
word table, a role-play room) — no ludothèque, no game day, no sticker here; the dice here are PRINTED and judged by
counting many throws, which that lesson forbids itself. **The bank** speaks of a thumbtack, coins, an 8-faced die, an
urn, a playlist, a spinning top, packs of cards and a video game's chest: no fablab, no printed die, no bead tubes.

## The opening question

**Asked at the start, by instinct** (in the fablab, Maëlle holds the first die out of the printer): « Maëlle a imprimé
un premier dé. Elle l'a lancé $12$ fois : le $6$ n'est jamais sorti. Que peut-on dire ? » Answers, dealt anew:
« Le dé est raté : le $6$ aurait dû sortir $2$ fois » (family `exact`), « On ne peut pas encore conclure : $12$
lancers, c'est trop peu », « Le $6$ va sortir plus souvent maintenant, pour rattraper » (family `rattrapage`). Nothing
is judged: « Réponse notée. Le dé passera au contrôle tout à l'heure. »

**Proved at the end** as a brevet copy: the same die in the shaker, $1\,800$ throws: $303$, $297$, $309$, $296$,
$307$, $288$. Expected $\dfrac{1}{6} \times 1\,800 = 300$ per face; the 6: $\dfrac{288}{1\,800} = 16\,\%$, against
$\dfrac{1}{6} \approx 16{,}7\,\%$. Small gaps: the die is kept. Twelve throws without a 6 happen about once in nine
($\left(\frac{5}{6}\right)^{12} \approx 0{,}11$ — said in words, never computed: it is beyond the programme).

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (the fablab and the maths room in
  soft tints, thin lines); the wheel, the tokens, the dice, the beads and every handle brand blue or saturated; Zéro at
  his size.
- **The formula line is at the top, centred, in KaTeX**, and follows his hand: in place 1 it shows HIS bounds
  ($1 \leqslant n \leqslant 12$, « orange si $n \leqslant 5$ »); in place 2 HIS count over HIS trials
  ($\dfrac{13}{25}$); in place 3 HIS expected count ($\dfrac{1}{6} \times 300$). The result is written there only
  once he has typed it.
- **The machine judges.** Bounds he set are DRAWN (F9: the number lights its part, or lights nothing); a bundle he
  carries is POOLED (its dot falls on the strip); a die he loads is THROWN (the beads fall). What he set stays on
  screen.
- **No Cartesian graph in this lesson** (A19). Place 2 shows frequencies on ONE axis (0–100 %, rows of strips, one row
  per number of trials — the rows are categories, not a scale); place 3 shows counts in TUBES (one vertical scale, the
  faces are categories). So no frame has two numeric scales.
- **Numbers are typed** (« ⌨ tape le nombre »). The longest answers: « 10 000 » is never typed (the lever runs it);
  « 35,5 » is not asked (the rows past 100 write themselves); the longest typed answer is « 1 300 » or « 22,5 »:
  4 key presses. No − / + bar anywhere. Brackets on the ribbon may be dragged OR typed in the formula bar.
- A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never « faux ». A prediction
  is RUN (the draws, the pool, the throws), then a new case is dealt. Choices are shuffled at display.
- **A seeded series is DATA.** Every tally below is given; the engine builds each series segment by segment (the given
  number of successes placed at random positions inside each segment, by `ctx.rand`), so the counts at every
  checkpoint are exactly the design's, and the resume tape replays them (`kit2d/resume.js`).
- A card's formula fits the card: one `$…$` per « = »; formulas are read through `kit2d/spokenMath.js` (« 13 sur 25 »,
  « un sixième multiplié par 300 »; a colon between two numbers is a pause, never « sur »).
- **No line of a copy prints the answer of another hole**; a test checks the three copies and the last one.
- A drop is accepted anywhere on the object he sees; a refused bundle or token glides back.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **One unknown per place:** the NUMBERS a machine must draw (place 1), the VALUE a frequency settles on (place 2),
  the VERDICT on a model, through the expected count (place 3).

| Place | Unknown | Main gesture (what the hand does → library verb) | Object |
| --- | --- | --- | --- |
| 1. Le poste du tableur | the bounds and the numbers that play an outcome | drag two brackets along a number ribbon (`h.range`, two handles, `order:'keep'`, step 1, `twin` = the formula bar); press / hold a key (`h.tap` + `hold`); drag a threshold marker along the ribbon (`h.slide`, step 1); cut a part along its dotted line (`h.cut`, `allowedCuts` = the dotted line only); tap parts to paint them (`h.tap`, `mode:'many'`) | the number ribbon, F9, the spinner sketch |
| 2. Le sac des jetons d'or | where the frequency settles | press-and-pull a token out of the bag (`h.roll`, `device: bag`, batch 1); carry a bundle onto the pile (`h.carry`, one target: the pile tray); plant a flag on a strip (`h.slide`, step 1 %, `twin`); pull the tableur's lever (`h.lever`, one notch = one run of 10 000, drawn by `h.roll` batches); tap a token of a bag to change its colour (`h.tap`) | the tally cards, the strips, the bag |
| 3. Le contrôle des dés | whether the model holds | carry a die into the shaker's slot (`h.carry`); type the throws (`twin`) and press start (`h.commit`); drag a band along a vertical ruler (`h.slide`, vertical, step 1, `twin`); sort a die into one of two trays (`h.sortInto`, `judgeWhen:'drop'`, a refused die glides back) | the shaker, its tubes, the trays |

## Place 1 — « Le poste du tableur » (`tableur`, module 1, key `K.simuler`)

**The unknown:** which numbers the spreadsheet must draw, so that each outcome keeps its chances.

**How Zéro arrives:** the ride stops in the collège's yard; he gets off, walks into the fablab, past the humming
printer, and stops beside the computer desk.

**The scene:** the desk seen from the front, filling the screen. On the left, the cork board: Mme Ferrand's order sheet
and the SKETCH of each piece (a die, then a spinner). In the middle, the computer's big screen: a spreadsheet cell
« Tirage », its formula bar `=ALEA.ENTRE.BORNES( ; )`, and under it the NUMBER RIBBON, graduated 0 to 30 (the bag of 30 tokens needs 30), with two
brass brackets (the lower and upper bounds). On the right, the piece itself drawn by the design software (the die's six
faces in a column, later the spinner), each part showing the number the bounds give it. In front, the keyboard with a
big F9 key.

**Layout (scene 960 × 712, origin top left; the formula line occupies y 0–56, centred):** cork board x 16–196,
y 72–460 (two sketch cards 172 × 150, one above the other); the computer's screen x 216–716, y 72–470 — the cell
« Tirage » (x 236–396, y 92–152, its number 48 px) and the formula bar in mono (x 412–700, y 104–140; the two bounds are
typed there, a caret and « ⌨ tape le nombre » in the focused one), the ribbon x 246–696 (15 px per integer, 0 to 30),
y 330, its brackets 26 × 44 px with a grab radius of 24 px (the nearer one is taken), the threshold marker a blue
triangle 20 px under the ribbon; the piece panel x 736–944, y 72–470 (the die: six faces 52 × 52 in a column with
their tally at the right; a wheel: radius 96, centre (840, 250), 2 to 30 parts, the count line under it); the
keyboard x 216–716, y 500–700, F9 a key 120 × 84 at x 406–526, y 560–644; the scissors in a pot x 760–840,
y 560–660 (VARIER only); Zéro standing x 40–180, y 470–712. A tapped part's hit zone is its sector (≥ 12° for 30
parts).

**Objects and gestures:**

| Object | Gesture | What it changes |
| --- | --- | --- |
| a bracket of the ribbon | drag along the ribbon (snaps to integers) or type in the formula bar | the formula's bound; the numbers dealt to the parts; a number with no part floats grey beside the piece |
| the F9 key | press (one draw); hold (a draw every 0.2 s) | the cell shows a number; its part lights and clicks; a tally grows under each part |
| the threshold marker (goal 2) | drag along the ribbon | the numbers at its left turn orange, and the parts carrying them |
| scissors (trap) | drag across a part, along a dotted line | the part is cut into two equal parts, each gets its own number |
| a part of a blank spinner (reverse) | tap (paint / unpaint) | the part takes the colour; the count « 4 parts vertes sur 9 » |

**VIVRE, goal 1 — « Le dé, au tableur »** (one clear gesture first: the upper bracket blinks once, a dotted arrow
along the ribbon). Maëlle: « Avant d'imprimer, on fait jouer chaque pièce au tableur. Règle la formule pour qu'elle
joue le dé. » The die is drawn above, faces 1 to 6. The brackets start at 0 and 6 (Bastien's draft, said as « le
brouillon de Bastien »). He presses F9:

- With $0$ and $6$: the draws are $3$, $0$, … At $0$ the cell shows $0$, no face lights, the number $0$ floats grey:
  « Le $0$ ne tombe sur aucune face. »
- With $1$ and $5$ (if he moves the upper bracket down too): twenty draws, the face 6 stays dark: « Le $6$ ne sort
  jamais : il n'a pas de nombre. »
- With $1$ and $6$: each draw lights its face. He holds F9: 60 draws, tallies $11$, $9$, $10$, $12$, $8$, $10$. Maëlle:
  « Chaque face a son nombre, et aucun nombre n'est de trop. »

**VIVRE, goal 2 — « La roue orange »**. The second sketch: a spinner of $12$ equal parts, $5$ orange. « La roue doit
donner l'orange $5$ fois sur $12$. » The piece on screen is the 12-part wheel, all white. He sets the bounds (any
mistake is drawn as above: a part with no number stays hatched, « Cette part ne sera jamais tirée »). Then the
threshold marker: he drags it along the ribbon; the numbers at its left and THEIR parts turn orange.

- At $7$: seven parts orange: « Ta roue est orange $7$ fois sur $12$ ; le croquis en demande $5$. » (His wheel stays.)
- At $5$: the parts 1 to 5 are orange, like the sketch. The formula line writes « orange si $n \leqslant 5$ ».
- Held F9: 240 draws, $97$ orange. M. Lemaire: « Le tableur joue la roue à notre place. C'est ce qu'on appelle
  *simuler*. »

**DIRE**

1. « Pour jouer le dé, la formule tire un nombre entre $1$ et $6$, parce que… » Right: « chaque face a son nombre, et
   tous les nombres ont les mêmes chances. » Wrong: « il faut un nombre de plus pour commencer » (family `borne-zero`;
   « Entre $0$ et $6$, le $0$ est tombé sur aucune face. »), « le tableur ne tire pas plus haut que $6$ » (« Il a tiré
   jusqu'à $12$ pour la roue. »).
2. « Que veut dire « orange si $n \leqslant 5$ » ? » Right: « Les nombres $1$ à $5$ jouent les $5$ parts orange. »
   Wrong: « L'orange sort $5$ fois de suite. » (« Le tableur a tiré $97$ orange sur $240$, pas à la suite. »), « Seul
   le nombre $5$ joue l'orange. » (family `seuil`; « Alors l'orange n'aurait qu'une part sur $12$. »).

**PRÉVOIR.** An estimate by eye first (« plus ou moins de la moitié des tirages en vert ? »), then: « Une roue de $18$
parts égales, dont $7$ vertes. Quelle borne en haut ? Jusqu'à quel nombre le vert ? » He types $18$ and $7$; HIS
formula is run, 300 draws: with his numbers, any part left without a number, or any number without a part, or the
wrong count of green parts is SHOWN (« $8$ nombres jouent le vert, le croquis a $7$ parts vertes »); right, $119$
green. Then « Pourquoi $7$ ? » (« un nombre par part verte »). Cases dealt after it: $24$ parts, $13$ violet (300
draws: $158$) ; a bag of $30$ tokens, $11$ red (300 draws: $108$) — a bag has no parts: its tokens are numbered on
screen, the same rule.

**VARIER**

- **The reverse:** a program comes from the 5e's teacher, with no sketch: « nombre aléatoire entre $1$ et $9$ ; si
  $n \leqslant 4$ alors « vert » ». A blank wheel of 9 parts: he PAINTS the parts green by tapping (4 of 9). Painting 3
  or 5: the program's 300 draws are run beside his wheel's 300, the two green counts differ, and the world names HIS
  wheel only: « Ta roue a $5$ parts vertes sur $9$ : elle donne le vert plus souvent que le programme. » (with 3:
  « moins souvent »).
- **The trap — unequal parts.** Bastien's sketch: a wheel half red, a quarter green, a quarter yellow. His formula:
  « entre $1$ et $3$, une couleur par nombre ». « Qu'en dis-tu ? » Right: « Les trois couleurs n'ont pas les mêmes
  chances : le rouge couvre la moitié. » Wrong: « C'est juste : trois couleurs, trois nombres. » (family
  `une-par-couleur`; « $280$ tirages : $93$ rouges. La roue en donnerait environ $140$. »), « Il faut $1$ et $2$. »
  (« Alors le jaune ne sort jamais. »). Then he takes the SCISSORS and cuts the red half along its dotted line: four
  equal parts; the ribbon gives $1$ to $4$, the threshold « rouge si $n \leqslant 2$ » set by him; 280 draws: $138$,
  $72$, $70$. Built with pieces: equal chances are equal parts.
- **In a program:** the same wheel in the program editor (generic blocks, no brand): « répéter $700$ fois : $n$
  prend un nombre aléatoire entre $1$ et $4$ ; si $n \leqslant 2$, ajouter $1$ à « rouges » ». « À chaque répétition,
  quelle est la probabilité que le compteur augmente ? » He types $50$ (%). Run: the counter stops at $352$.

**ÉCRIRE — the copy.** « Le kit des 5e contient une roue de $16$ parts égales : $7$ rouges et $9$ jaunes. Maëlle
simule un tour de roue avec un tableur. 1) Quelles bornes écrire dans la formule ? 2) Quels nombres jouent le rouge ?
3) Bastien a écrit `=ALEA.ENTRE.BORNES(0;16)`. Explique son erreur. »

- « `=ALEA.ENTRE.BORNES(1;` [[16]] `)` »
- « Rouge si le nombre tiré est inférieur ou égal à [[7]]. »
- « De $0$ à $16$, la formule peut afficher [[17]] nombres : le $0$ ne correspond à [[aucune part|une part rouge|une part jaune]]. »

## Place 2 — « Le sac des jetons d'or » (`sac`, module 2, key `K.stabiliser`)

**The unknown:** the value the frequency settles on.

**How Zéro arrives:** the ride goes round the sports ground and stops at the collège's other building; Zéro gets off and
walks up to the maths room, where the 3eB tested the kit's bag this morning.

**The scene:** the maths room seen from the side, filling the screen. On the front table, the CLOTH BAG of the kit:
$25$ printed tokens, $9$ golden, $16$ white — all shown spilled once at the start, then put back in. On the cork board
at the left, the 24 TALLY CARDS of the 3eB, each « $25$ tirages » with its count of golden tokens, pinned in six
bundles (1, 1, 2, 4, 8, 8 cards). On the whiteboard, the STRIPS: one strip 0–100 % per row, rows labelled « mes
$10$ tirages », « $25$ tirages », « $50$ », « $100$ », « $200$ », « $400$ », « $600$ », « tableur $10\,000$ »; above
them a thin strip « chaque fiche ». A pile tray « le tas de la classe » under the board.

**Layout (scene 960 × 712; formula line y 0–56):** cork board x 16–276, y 72–372, the six bundles in two columns of
three (each 110 × 84, its card count written on it); the front table y 400–712 with the bag (x 40–200, y 430–600) and
Zéro standing beside it (x 210–330, y 470–712); the whiteboard x 300–944, y 72–540: nine strips, row pitch 50
(« chaque fiche » y 90, then the eight rows y 140…490), each strip 0 % → 100 % on x 380–920 (5,4 px per 1 %, the
same scale on every row, so the dashed probability line is ONE vertical line), its label x 304–376; the pile tray
x 400–640, y 590–700; the tableur's lever x 860–930, y 580–700. The flag is a pin 18 px wide, grab radius 24 px, on
the row being predicted.

**Objects and gestures:**

| Object | Gesture | What it changes |
| --- | --- | --- |
| the bag | press-and-pull (one draw: a token comes out, is shown, goes back) | the hand tally; the dot of « mes tirages » on its strip |
| a bundle of cards | carry onto the pile | the class's total of draws and of gold; the pooled dot falls on its row; each card's own dot on « chaque fiche » |
| a strip's dot | read only (it is the result) | — |
| his flag | drag along a strip (snaps to 1 %) or type | his prediction, kept on the strip in his colour |
| the tableur's lever (after the 600) | pull | 10 000 simulated draws, the last row |
| tokens (reverse) | tap (white ↔ violet), then the open bag carried onto them | the bag's content, counted on its label |

**VIVRE, goal 1 — « Tirer à la main »** (one clear gesture: the bag wobbles once, the hint « tire un jeton »). Mme
Ferrand's note: « Le sac doit donner un jeton d'or assez souvent, mais pas trop. » He draws ten tokens by hand, one
per press (each comes out, is shown, goes back): 7 golden. « Sept dorés sur dix tirages : quelle est la fréquence de
l'or, en pourcentage ? » He types $70$. Maëlle: « $70\,\%$ ? Il n'y a pourtant que $9$ jetons d'or sur $25$. »

**VIVRE, goal 2 — « Le tas de la classe »**. « La 3eB a fait $25$ tirages par élève. Mets les fiches en tas. » He
carries the first bundle (1 card, $13$ gold): « Fréquence de l'or ? » ($\dfrac{13}{25}$, he types $52$); the second
(1 card, $4$): the pile has $17$ gold on $50$ draws, he types $34$; the third (2 cards: $9$, $12$): $38$ on $100$, he
types $38$. The next three bundles are carried by him and their rows WRITE THEMSELVES: $71$ on $200$ ($35{,}5\,\%$),
$144$ on $400$ ($36\,\%$), $213$ on $600$ ($35{,}5\,\%$). On « chaque fiche », the 24 dots spread from $16\,\%$ to
$56\,\%$; on the rows, the pooled dot wanders, then barely moves. A wrong typed frequency stays in his row, red: if
he divided by one card's draws at the second bundle (he types $68$, that is $\dfrac{17}{25}$), « Le tas a maintenant
deux fiches : ses $17$ dorés ne sont pas sortis en $25$ tirages » (family `denominateur`); if he forgot the percent, « $0{,}52$ est une fréquence ; on la demande en pourcentage ».

**DIRE**

1. « Les fiches vont de $16\,\%$ à $56\,\%$. Le tas, lui, bouge de moins en moins. Pourquoi ? » Right: « Plus il y a
   de tirages, moins un tirage déplace la fréquence. » Wrong: « Les derniers élèves ont mieux tiré. » (« Ils ont
   tiré dans le même sac, de la même façon. »), « Le sac se vide. » (« Chaque jeton est remis dans le sac. »).
2. « Vers quel pourcentage la fréquence de l'or va-t-elle se poser ? » Right: « $36\,\%$ : $9$ jetons d'or sur
   $25$. » Wrong: « $70\,\%$ : mes dix tirages. » (family `peu-essais`; « Dix tirages, c'est la première ligne : elle
   saute encore. »), « $50\,\%$ : or ou pas or. » (family `deux-issues`; « Il y a $16$ jetons blancs pour $9$ dorés. »).
   Then he pulls the tableur's lever: $10\,000$ simulated draws, $3\,594$ gold, $35{,}94\,\%$. (A lever run's rows
« $10$ » to « $600$ » are the first draws of that same series; only its final count is design data — the engine places
the given successes at random positions in the 10 000 by `ctx.rand`, so the rows above are written by the world, never
asked, and replayed by the tape.) Only now the
   probability's dashed line $36\,\%$ is drawn through every row. The word: « la fréquence *se stabilise* autour de la
   probabilité ».

**PRÉVOIR.** Another bag of the kit: « $16$ jetons, dont $4$ rouges. Plante ton drapeau là où la fréquence du rouge va
se poser. » By eye first (the flag), then he types the percent, then the lever: $10\,000$ draws, $2\,538$ red; the
rows fill from top to bottom, his flag stays. « Pourquoi là ? » (« $4$ sur $16$, c'est un quart »). Cases dealt
after it: $50$ tokens, $19$ blue → $38\,\%$ ($3\,771$) ; $8$ tokens, $5$ green → $62{,}5\,\%$ ($6\,271$).

**VARIER**

- **The reverse:** a bag of $25$ tokens is sealed; the tableur says only: « sur $10\,000$ tirages, violet : $1\,207$ ».
  « Combien de jetons violets dans le sac ? » A twin bag stands open beside it, its $25$ tokens spilled white on
  the table: he taps a token to turn it violet (a tap again turns it back; the label counts « $k$ violets sur $25$ »),
  then drops them in with one gesture (the open bag carried onto them) — never 25 drags; his bag is run, $10\,000$
  draws, its rows beside the sealed one's. With $2$ violet his rows settle near
  $8\,\%$, with $4$ near $16\,\%$: « Ton sac se pose plus bas que le sac scellé. » With $3$: they settle together
  ($12\,\%$).
- **The trap — two faces, not two equal chances.** Sacha printed a DOME PAWN for the kit (flat on one side, rounded
  on the other); it lands « dôme en haut » or « dôme en bas ». Bastien: « Deux façons de tomber, donc $50\,\%$
  chacune. » He flips it once himself (a flick), then the class's sheet: $28$ pupils × $50$ flips. He pools it like the
  cards: $17$ on $50$ ($34\,\%$), $61$ on $200$ ($30{,}5\,\%$), $448$ on $1\,400$ ($32\,\%$). « Que dis-tu à
  Bastien ? » Right: « Ses deux issues n'ont pas les mêmes chances : on ne peut pas compter, on estime avec la
  fréquence, environ $32\,\%$. » Wrong: « Il a raison, la classe a mal lancé. » (« $1\,400$ lancers, et le tas reste
  loin de $50\,\%$. »), « On ne peut rien dire. » (« Le tas s'est posé : il dit environ combien. »). No die is built
  here, so no model can be counted: this is the case where the frequency is the ONLY way to the probability.
- **The teammate's mistake:** Bastien writes on the kit's label « Probabilité de l'or : $70\,\%$ (testé : $10$
  tirages, $7$ dorés). » He names it (family `peu-essais`), then corrects the label by dragging the pile's last row
  onto it.

**ÉCRIRE — the copy.** « Dans la classe de 3eA, $26$ élèves ont tiré chacun $50$ fois un jeton dans le sac du kit
($25$ jetons, dont $9$ dorés), en le remettant à chaque fois. Ensemble, ils ont obtenu $481$ jetons dorés. 1) Combien
de tirages en tout ? 2) Calcule la fréquence de l'or, en pourcentage. 3) Compare-la à la probabilité de tirer un jeton
doré. »

- « $26 \times 50 =$ [[1300]] tirages. »
- « Fréquence de l'or : $\dfrac{481}{1\,300} =$ [[37]] %. »
- « Probabilité : $\dfrac{9}{25} =$ [[36]] % : sur beaucoup de tirages, la fréquence en est [[proche|loin]]. »

## Place 3 — « Le contrôle des dés » (`des`, module 3, key `K.juger`)

**The unknown:** the verdict on a die — does the model « équilibré » hold? — reached through the expected count.

**How Zéro arrives:** the ride brings him back to the fablab's door; he walks in to the printer, which is finishing a
batch of dice.

**The scene:** the back of the fablab, filling the screen. On the left, the 3D printer and its tray of new dice (blue,
red, green, yellow…). In the middle, Sacha's SHAKER: a clear box on a motor, a camera on a stalk; under it six clear
TUBES, one per face, graduated on a vertical ruler at the left; each throw drops a bead into the tube of the face read
(a click of glass). A red elastic BAND can be stretched across the tubes at any height of the ruler. On the right, two
trays: « Pour le kit » (green) and « À réimprimer » (orange). The scale of the ruler fits each run and changes with a
fade (A10), never during a run.

**Layout (scene 960 × 712; formula line y 0–56):** the printer x 16–236, y 72–330, its tray of dice x 26–226,
y 340–420 (dice 44 × 44, spaced 56); the shaker x 330–650, y 72–250 (its slot a lit mouth 70 × 30 at x 455–525,
y 80–110: a die dropped anywhere on the shaker's box is taken); the ruler x 270–300, y 280–660 (380 px for the run's
scale, ticks every 10 units of the scale, the number big at each 50); the tubes from x 310, width 30, pitch 36 (6
tubes up to x 526, 12 tubes up to x 742), y 280–660, each face's number under its tube; the band a red line across all
the tubes, 6 px, its grip a tab 28 × 20 at the ruler's side (grab radius 24 px), the typed twin field beside the ruler;
the throws counter (typed, « ⌨ ») and the start button x 780–944, y 72–200; the two trays x 780–944, « Pour le kit »
y 300–460, « À réimprimer » y 490–650; Zéro standing x 120–250, y 470–712 (in front of the printer, left of the
ruler).

**Objects and gestures:**

| Object | Gesture | What it changes |
| --- | --- | --- |
| a die from the printer's tray | drag into the shaker's slot | the die is loaded; the counter of throws is shown |
| the throws counter | type | the number of throws the shaker will make |
| the shaker's start button | press | the throws are made, the beads fall, the tubes rise |
| the red band | drag up or down along the ruler (snaps to 1) — or type the expected count | the band's height, read on the ruler |
| a judged die | drag into a tray | the verdict; a wrong tray glides back with its reason |
| a die sent to « À réimprimer » | (shown, not handled) | the printer cuts it open: the hollow of a bad infill under the face that came too often |

**VIVRE, goal 1 — « Ce qu'un dé équilibré donne »** (one clear gesture: the blue die blinks, a dotted path to the
slot). Sacha: « Chaque dé passe $300$ fois au secoueur. » He loads the blue die and presses: the beads fall, the
tubes rise: $48$, $53$, $51$, $46$, $55$, $47$. « Si le dé est équilibré, combien de fois chaque face devait-elle
sortir, environ ? » He types (or stretches the band to) $50$: the band stays at HIS height across the tubes. At $50$:
every tube ends near it, none ON it. Wrong: $6$ (« $6$, c'est le nombre de faces ; la bande passe sous toutes les
billes. »), $294$ (« $300 - 6$ : la bande sort des tubes. ») (family `attendu`). Then the blue die into a tray.

**VIVRE, goal 2 — « Le dé rouge »**. He loads the red die: $41$, $44$, $39$, $46$, $42$, $88$. The band stays at $50$
(he does not set it again: same die, same throws). The tube of the 6 rises far past the band. Tray:

- « Pour le kit »: refused, glides back: « Le $6$ est sorti $88$ fois sur $300$ : presque deux fois plus que la
  bande. »
- « À réimprimer »: accepted. The printer cuts the die in two: a hollow under the face 6 (that face is lighter, so it
  ends on top more often). M. Lemaire: « Pour un dé, notre *modèle*, c'est « chaque face a $1$ chance sur $6$ ». On le
  garde si les fréquences en restent proches ; on le met en doute si l'écart est grand sur beaucoup de lancers. »

And the blue die, if he put it in « À réimprimer » in goal 1: « Ses six tubes sont tous entre $46$ et $55$ : des
écarts de quelques lancers, le hasard en fait autant. » (family `exact`).

**DIRE**

1. « Le dé bleu : aucune face n'est sortie exactement $50$ fois. » Right: « C'est normal : un modèle annonce des
   chances, pas des effectifs exacts. » Wrong: « Il est donc déséquilibré. » (family `exact`; « Ses écarts à $50$
   sont de $5$ au plus. »), « Il fallait le lancer $6$ fois. » (« Sur $6$ lancers, les tubes sautent bien plus. »).
2. « Comment as-tu trouvé $50$ ? » Right: « $\dfrac{1}{6}$ de $300$ lancers. » Wrong: « $300 - 6$. » (family
   `attendu`; « La bande sortirait des tubes. »), « $300 \div 50$. » (« Cela fait $6$ : le nombre de faces. »).

**PRÉVOIR.** The green die: by eye first (« tes tubes vont-ils finir près de ta bande ? » — « oui » / « non », judged
later), then: « Il sera lancé $1\,380$ fois. Règle la bande. » He types $230$; the shaker runs: $234$, $223$, $229$,
$238$, $225$, $231$ — whatever band he set; a right band has the six tubes ending around it, a wrong band stays where
he put it and the tubes end far from it: « Tes $6$ tubes finissent tous loin de ta bande : refais $\dfrac{1}{6}$ de $1\,380$. » Then « Pourquoi ? » and
the tray. Cases dealt after it, with the printer's other dice: an 8-faced die, $480$ throws → $60$ ($63$, $57$, $61$,
$59$, $55$, $64$, $62$, $59$) ; a 12-faced die, $360$ → $30$ ($28$, $31$, $33$, $27$, $30$, $32$, $29$, $31$, $26$,
$33$, $30$, $30$) ; a 10-faced die, $350$ → $35$ ($36$, $33$, $38$, $34$, $35$, $37$, $32$, $36$, $35$, $34$) ; then a model that
is not « $1$ sur le nombre de faces »: a 10-faced die whose faces $1$, $2$, $3$ are printed red, $1\,100$ throws,
« combien de faces rouges attendues ? » → $\dfrac{3}{10} \times 1\,100 = 330$ (the shaker couples the three red tubes
into one wide red tube beside one tube « autres »; result $337$ red; wrong $110$ — « $110$, c'est ce qu'on attend
pour une seule face ; le tube rouge en réunit trois. » — family `attendu`). The shaker has as many tubes as the die
has faces (or as the model has outcomes).

**VARIER**

- **The reverse:** « Mme Ferrand veut que chaque face d'un dé soit attendue environ $70$ fois. Combien de lancers ? »
  He types the number of throws; the band is set at $70$ from her note; the shaker runs HIS number. With $420$: the tubes end
  around the band ($72$, $66$, $70$, $74$, $67$, $71$). With another number they end above or below it all together:
  « Tes tubes finissent tous au-dessus de la bande : trop de lancers. »
- **The trap — too few throws.** The yellow die: Bastien threw it $30$ times: $4$, $5$, $3$, $6$, $3$, $9$. « Le $6$ est
  sorti $9$ fois au lieu de $5$ : je le réimprime ? » Right: « Pas encore : $30$ lancers, c'est trop peu pour juger. »
  Wrong: « Oui : presque deux fois trop de $6$. » (family `peu-essais`; « Sur $30$ lancers, un dé équilibré donne
  souvent de tels écarts. »), « Non : il va maintenant sortir moins de $6$. » (family `rattrapage`; « Le dé n'a pas
  de mémoire. »). Then he loads it for $900$ throws: $149$, $152$, $147$, $155$, $146$, $151$ — into « Pour le kit ».
- **The teammate's mistake:** Bastien's note on the blue die: « Le $5$ est sorti $55$ fois au lieu de $50$ : à
  réimprimer. » He names it (family `exact`), then moves the blue die back to « Pour le kit » himself.

**ÉCRIRE — the copy.** « Le fablab a imprimé un dé à $8$ faces. Le secoueur l'a lancé $640$ fois : faces $1$ à $8$,
$76$ ; $81$ ; $78$ ; $73$ ; $144$ ; $64$ ; $61$ ; $63$. 1) Avec un dé équilibré, combien de fois chaque face est-elle
attendue ? 2) Calcule la fréquence du $5$, en pourcentage. 3) Le modèle du dé équilibré convient-il ? »

- « $\dfrac{1}{8} \times 640 =$ [[80]] »
- « Fréquence du $5$ : $\dfrac{144}{640} =$ [[22,5]] % »
- « La probabilité est $\dfrac{1}{8} =$ [[12,5]] % : l'écart est [[grand|petit]] sur $640$ lancers, le dé [[n'est sans doute pas équilibré|est sans doute équilibré]]. »

## The windows — the three keys

Each window opens after its place (« J'ai compris ▶ »): the idea, the formula, the method, the trap, « Au brevet »;
its right half (~770 × 620 px) is a BENCH, the place's own object moved by hand, the formula following live at its
top, centred. Neither the lab nor a bench is on the resume tape.

| Key | Formula | Trap | Bench (the rule's own unknown) |
| --- | --- | --- | --- |
| `K.simuler` | un nombre entier au hasard entre $1$ et le nombre d'issues équiprobables ; une issue de $k$ parts ↔ $k$ nombres | tirer entre $0$ et $6$ pour un dé ; une couleur par nombre sur des parts inégales | the design software's wheel: he drags its rim to set $N$ parts (2 to 24), taps parts to paint them, cuts a part with the scissors; the formula `=ALEA.ENTRE.BORNES(1;N)` and « couleur si $n \leqslant k$ » follow; F9 and « ×100 » draw. Ready cases: the die, the 12/5 wheel, the trap $0$…$6$, the trap half + two quarters. Challenges: « une roue où la couleur sort $2$ fois sur $3$ » (any $\frac{k}{N} = \frac{2}{3}$: 2/3, 4/6, 6/9, 8/12…); « simule une pièce » ($1$ et $2$). |
| `K.stabiliser` | $\text{fréquence} = \dfrac{\text{nombre de sorties}}{\text{nombre d'essais}}$ ; beaucoup d'essais : elle se stabilise autour de la probabilité | prendre la fréquence de $10$ essais pour la probabilité ; « deux issues donc $50\,\%$ » | the bag: he sets its tokens by tapping them (up to 30 laid on the bench, white ↔ coloured; the count « $k$ sur $N$ » is also typed, ⌨), pulls the lever ×10, ×100, ×1 000, ×10 000; the rows of strips fill live, the formula with HIS counts. Ready cases: $9$ on $25$, a coin, the dome pawn (no bag: the class's sheet only), $10$ draws only. Challenges: « une fréquence qui se pose vers $25\,\%$ » (any $\frac{k}{N} = \frac{1}{4}$); « le sac fermé de $10$ jetons : combien de rouges ? » ($3$, the rows settling near $30\,\%$). |
| `K.juger` | $\text{effectif attendu} = p \times n$ ; petit écart : le hasard ; grand écart sur beaucoup de lancers : le modèle est mis en doute | rejeter un dé parce que les effectifs ne sont pas exacts ; juger sur $12$ ou $30$ lancers | the shaker: he picks the die (6, 8, 10 or 12 faces), may drag a HOLLOW under one face (or none), types the throws; the tubes and the band live, the expected count written. Ready cases: blue $300$, red $300$, the trap yellow $30$, the opening's $12$. Challenges: « sans l'ouvrir, trouve lequel des trois dés fermés a un creux » (he chooses the throws: few throws do not tell, many do); « fais attendre $75$ fois chaque face » ($450$ throws). |

Wording: take today's key rules (`world/knowledge.js › LESSON_KNOWLEDGE` and its cards « erreur-… », « exemple-… »)
shortened to a card, with THIS world's numbers (the old harbour of the school fair — « Le tableur du club », « Le
lanceur automatique », « Le dé mystère » — leaves the cards). A window never uses a word of a later place: « se
stabilise » not before window 2, « modèle », « effectif attendu », « écart » not before window 3.

**Mistake families** (one repair sentence each, the repair gesture on HIS numbers): `borne-zero` (starts the draw at 0;
repair: F9 until the 0 lights nothing), `borne-courte` (an outcome without a number; repair: hold F9, the dark face),
`seuil` (the threshold counts the wrong parts; repair: the parts of HIS threshold painted beside the sketch),
`une-par-couleur` (one number per colour on unequal parts; repair: the scissors), `denominateur` (divides by the wrong
total; repair: the card's 25 draws counted out), `peu-essais` (takes a few trials' frequency for the probability;
repair: HIS 10 draws laid on the first row, then the 600), `deux-issues` (two outcomes, so 50 %; repair: the dome's
pile), `attendu` (subtracts or divides instead of $p \times n$; repair: the throws shared out into equal tubes),
`exact` (expects exact counts; repair: a balanced die thrown twice, two different tallies), `rattrapage` (thinks chance
compensates; repair: the next 60 throws after a run without 6, the 6 as usual).

## The check-up — knowledge only, easy first, no clock, never evidence

« $\dfrac{1}{4}$ en pourcentage » ($25\,\%$ ; wrong $4\,\%$, $14\,\%$) · « $18$ sur $50$, en pourcentage » ($36\,\%$ ;
wrong $18\,\%$, $32\,\%$) · « Un sac de $10$ billes dont $3$ rouges : la probabilité de tirer une rouge »
($\dfrac{3}{10}$ ; wrong $\dfrac{3}{7}$, $\dfrac{1}{3}$) · « Un dé équilibré : la probabilité d'obtenir $5$ »
($\dfrac{1}{6}$ ; wrong $\dfrac{1}{5}$, $\dfrac{5}{6}$) · « $\dfrac{1}{6}$ de $240$ » ($40$ ; wrong $6$, $234$) · « Une
fréquence est toujours… » (« entre $0$ et $1$ » ; wrong « supérieure à $1$ », « un nombre entier »). Topics: « Calculer
une probabilité en comptant les issues » (`probabilite-une-epreuve`) and « Comparer des séries » (`etendue-d-une-serie`,
for the frequencies), both links.

## The last round

1. **The parcel run — five questions:** to simulate a wheel of $9$ equal parts, a number between $1$ and… ($9$ ; wrong
   $8$, $10$) · « face » $42$ times on $175$ throws: the frequency ($24\,\%$ ; wrong $42\,\%$, $76\,\%$) · a bag of $60$
   tokens, $21$ green, $10\,000$ draws: the frequency of green settles near… ($35\,\%$ ; wrong $21\,\%$, $50\,\%$) · a
   balanced die thrown $840$ times: each face about… ($140$ ; wrong $6$, $834$) · a program: a number between $1$ and
   $10$, if $n \leqslant 4$ the counter grows: the probability it grows ($40\,\%$ ; wrong $4\,\%$, $60\,\%$).
2. **The sort — four notebooks**, two trays (« petit écart ou trop peu de lancers : on garde le modèle », « grand écart
   sur beaucoup de lancers : le modèle est en doute »): a die thrown $4\,200$ times, every face between $684$ and $716$
   (keep) · a coin thrown $1\,600$ times, « pile » $1\,131$ times (doubt) · a die thrown $9$ times, never a 4 (keep:
   too few — this happens about one time in five) · a wheel of 4 equal parts turned $2\,800$ times, blue $1\,412$ times (doubt: $700$ expected).
3. **The opening problem as a brevet copy:** « Maëlle a imprimé un dé. Lancé $12$ fois, il n'a jamais donné de $6$.
   Le secoueur le lance ensuite $1\,800$ fois : faces $1$ à $6$, $303$ ; $297$ ; $309$ ; $296$ ; $307$ ; $288$.
   1) Avec un dé équilibré, combien de fois chaque face est-elle attendue sur les $1\,800$ lancers ? 2) Calcule la
   fréquence du $6$. 3) Le dé est-il équilibré ? Que penser des $12$ premiers lancers ? »

   - « $\dfrac{1}{6} \times 1\,800 =$ [[300]] »
   - « Fréquence du $6$ : $\dfrac{288}{1\,800} =$ [[16]] %, proche de $\dfrac{1}{6} \approx 16{,}7\,\%$. »
   - « Les écarts sont [[petits|grands]] : le dé est [[sans doute équilibré|sans doute déséquilibré]]. »
   - « Sur $12$ lancers, c'était [[trop peu pour conclure|assez pour conclure]]. »

**End card:** his opening answer beside the proved one, « On ne pouvait pas conclure sur $12$ lancers. »

## The numbers — all recomputed

Opening and closing: $\dfrac{12}{6} = 2$ ; $\left(\dfrac{5}{6}\right)^{12} \approx 0{,}112$ ; $303 + 297 + 309 + 296 +
307 + 288 = 1\,800$, $\dfrac{1\,800}{6} = 300$, $\dfrac{288}{1\,800} = 16\,\%$, $\dfrac{1}{6} \approx 16{,}7\,\%$.

Place 1: draws of $0$…$6$: $3$, $0$, $5$, $6$ (7 numbers, the 0 within the first four) ; $1$…$5$ misses the 6 ; 60
draws $11 + 9 + 10 + 12 + 8 + 10 = 60$ ; wheel $12$ parts, $5$ orange: 240 draws, $97$ orange ($100$ expected,
$\approx 40{,}4\,\%$ against $\dfrac{5}{12} \approx 41{,}7\,\%$) ; predictions $18$/$7$: 300 draws, $119$ ($39{,}7\,\%$
against $38{,}9\,\%$) · $24$/$13$: $158$ ($52{,}7\,\%$ against $54{,}2\,\%$) · $30$/$11$: $108$ ($36\,\%$ against
$36{,}7\,\%$) ; reverse $4$ of $9$ ; Bastien $93 + 95 + 92 = 280$ against $140$, $70$, $70$ ; cut wheel $138 + 72 + 70
= 280$ ; program $\dfrac{2}{4} = 50\,\%$, $352$ of $700$ ; copy $7 + 9 = 16$, $0$…$16$: $17$ numbers.

Place 2: $\dfrac{9}{25} = 36\,\%$ ; hand $\dfrac{7}{10} = 70\,\%$ ; cards $13, 4, 9, 12, 6, 10, 9, 8, 11, 7, 9, 14, 8,
10, 6, 8, 9, 7, 10, 5, 9, 11, 8, 10$ in bundles $1 + 1 + 2 + 4 + 8 + 8 = 24$ ; rows $\dfrac{13}{25} = 52\,\%$,
$\dfrac{17}{50} = 34\,\%$, $\dfrac{38}{100} = 38\,\%$, $\dfrac{71}{200} = 35{,}5\,\%$, $\dfrac{144}{400} = 36\,\%$,
$\dfrac{213}{600} = 35{,}5\,\%$, $\dfrac{3\,594}{10\,000} = 35{,}94\,\%$ ; cards from $\dfrac{4}{25} = 16\,\%$ to
$\dfrac{14}{25} = 56\,\%$ ; bags $\dfrac{4}{16} = 25\,\%$ ($2\,538$), $\dfrac{19}{50} = 38\,\%$ ($3\,771$),
$\dfrac{5}{8} = 62{,}5\,\%$ ($6\,271$) ; reverse $12\,\%$ of $25 = 3$ ($1\,207$; with $2$ or $4$ violet the rows would settle
near $8\,\%$ or $16\,\%$, more than four deviations away) ; dome $28 \times 50 = 1\,400$, $\dfrac{17}{50} = 34\,\%$,
$\dfrac{61}{200} = 30{,}5\,\%$, $\dfrac{448}{1\,400} = 32\,\%$ ; copy $26 \times 50 = 1\,300$,
$\dfrac{481}{1\,300} = 37\,\%$.

Place 3: blue $48 + 53 + 51 + 46 + 55 + 47 = 300$, expected $50$, gaps $\leqslant 5$ ; red $41 + 44 + 39 + 46 + 42 + 88
= 300$, $\dfrac{88}{300} \approx 29\,\%$ ; green $1\,380 \div 6 = 230$, tally sums to $1\,380$ ; 8 faces $480 \div 8 =
60$ ; 12 faces $360 \div 12 = 30$ ; 10 faces $350 \div 10 = 35$ (each tally sums right) ; reverse $70 \times 6 = 420$ ;
three red faces of ten $\dfrac{3}{10} \times 1\,100 = 330$, $337$ seen (within one deviation), one face $110$ ;
yellow $30 \div 6 = 5$, $\dfrac{9}{30} = 30\,\%$, then $900$ throws ; copy $640 \div 8 = 80$,
$\dfrac{144}{640} = 22{,}5\,\%$, $\dfrac{1}{8} = 12{,}5\,\%$.

Benches, check-up, last round: $\dfrac{2}{3} = \dfrac{4}{6} = \dfrac{6}{9} = \dfrac{8}{12}$ (was $\dfrac{3}{4} =
\dfrac{6}{8}$, the bench challenge of `probabilite-une-epreuve`; the bag $\dfrac{6}{8}$ became $\dfrac{5}{8}$ for the
same reason) ; $75 \times 6 = 450$ ; $\dfrac{18}{50} =
36\,\%$ ; $240 \div 6 = 40$ ; $\dfrac{42}{175} = 24\,\%$, $\dfrac{133}{175} = 76\,\%$ ; $\dfrac{21}{60} = 35\,\%$ ;
$840 \div 6 = 140$ ; $\dfrac{4}{10} = 40\,\%$ ; $4\,200 \div 6 = 700$ ; $2\,800 \div 4 = 700$ ; a die thrown $9$
times with no 4: $\left(\dfrac{5}{6}\right)^{9} \approx 0{,}19$ (common, so « too few » is honest; the first draft's
$18$ throws gave $0{,}04$, a rare event — moved).

**Plausibility.** The script checks every « balanced » tally: each count within 3 standard deviations of $p \times n$;
every « loaded » one (the red die, the copy's 8-faced die, the coin $1\,131$ of $1\,600$, the wheel $1\,412$ of
$2\,800$, Bastien's $93$ of $280$, the dome against $50\,\%$): some count beyond 4 deviations. The yellow die's $9$ of
$30$ is under 2 deviations: a gap the hazard makes, exactly what the trap needs.

**Collisions (D12).** The script compared every line of this page as the story will print it (a pair of numbers ≥ 10
on a line of at most six numbers, the rule of `kit/authoring/test/bank.js › pairLines`) with the lesson's bank
(`bank.blueprint.mjs`), the chapter's stories (`etendue-d-une-serie`, `histogramme`) and the design of
`probabilite-une-epreuve`, as they were on 2026-12-11: none is taken (seven numbers were moved to get there: the copy's
wheel 16/7, the dome's 28 × 50 and its line cut in two, the green die's 1 380, the 12-faced die's 360, the run's 42 on
175, the bag of 60). Numbers ≥ 100 the bank also writes: only the pooled rows' trial counts $100$, $200$, $400$,
$600$ — the natural checkpoints of the pile, never in the same calculation. `world/story.test.js` must run
`collisions()` with `storiesOf({ unitOf: 'frequence-et-probabilite' })` again — the two other probability lessons are
being redesigned the same day; a pair that collides at the build is replaced, and the replacement written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js` (« 13 sur 25 », « un sixième multiplié par 1 800 »,
« ALEA point ENTRE point BORNES » is never read: Zéro says « la formule tire un nombre entre 1 et 12 »); never a
question's options; every fixed sentence on screen is a line; `--count` first, later passes with `--missing`. Real CC0
recordings, one `SOURCES.md`: a key pressed, scissors in card, tokens shaken in a cloth bag, a token on a table, a
pin pulled from cork, a die rattling in a plastic box, a glass bead into a glass tube, the printer's hum and beep.

## The walk — `apps/web/e2e/school-fablab.mjs`, 1366×768

On the model of the chapter's kit2d walks: `FB_FROM` (start at a place) and `FB_NOVOICE`; real mouse gestures (the
brackets, F9 held, the threshold, the scissors, the bag, the bundles, the flag, the tokens into the bag, the die into
the slot, the band, the trays); a wrong try first in each place (bounds $0$…$6$, a wrong frequency, the blue die into
« À réimprimer »), asserting the right value is NOT on screen and HIS is; the prediction run then a new case dealt;
each copy with one wrong hole, then right; no formula wider than its card; the map as a teacher and as a student; a
place left by the map says nothing more; the lab opened and closed from a place; `E2E_RESUME=1` (a series replayed
from the tape gives the same beads); the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/schoolFablab/` (`SchoolFablab.jsx`, `engine.js`, `art.js`, `field.js`
  — the ribbon, the wheel and its parts, the bag, the strips, the shaker and its tubes, the seeded series built
  segment by segment —, `labs.js` (the three benches), `schoolFablab.css`, `schoolFablab.test.js`, `places/common.js`,
  `places/tableur.js`, `places/sac.js`, `places/des.js`), prefix `fb` (not `fl`: the class `fl-held` (tunable `screen`) already uses `fl-`), on `kit2d/place.js › placeKit`; `npm run
  world2d:new` for the skeleton.
- Lesson: `world/story.js` becomes the kit2d STORY (+ `story.test.js`), `world/voice.js`, `deck.js`, `deck.test.js`, the
  pack on `school-fablab`. `practice.js`, `evidence.js`, `knowledge.js` stay, their texts corrected where they name the
  old road (« Le tableur du club », « Le lanceur automatique », « Le dé mystère », the stands of the fair). Today's road
  (`world/places.js`, `places.test.js`, the scene kind `trials` on `tunable-world`) leaves once nothing reads it.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- `tunable/trials/` is read today only by this lesson (`world/places.js`, `places.test.js`, `yard.js`): once the lesson
  moves, list what still reads it before deleting anything, and report it.

## The proofs built with pieces

- Unequal parts are CUT into equal ones before numbering: the half of Bastien's wheel becomes two quarters, and the
  four numbers appear with the cut.
- A pile is built card by card: the class's frequency is literally the sum of the cards' counts over the sum of their
  draws — he carries the bundles that make it.
- The expected count is a band at $p \times n$ across tubes the throws fill: a model's promise and a die's result side
  by side, on one scale.
- The red die is cut open: the hollow under the face 6 is the physical reason of the gap.

## The no-copy test (A4, against the chapter)

| Lesson | Its gestures | Here |
| --- | --- | --- |
| `etendue-d-une-serie` (orchard) | a ribbon clipped on stack tops, crates moved to level, pickers lined up, a trophy dragged | no stacks, no levelling; the ribbon here is a number line whose brackets are bounds of a draw |
| `histogramme` (schoolbags) | a token carried over a column, a strip cut, labels peeled, a frame set, a square copied | no classes, no bars raised; tubes are filled by throws, never by his hand |
| `probabilite-une-epreuve` (games Saturday) | stickers on a die's net, a net folded, a die flicked, a block tipped, tiles on a rack, a ring flipped | no sticker, no net, no single throw judged; here every verdict rests on hundreds of draws |
| shared, by rule | the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

No two places of this lesson share a manipulation: brackets and F9 (1), bundles and a flag (2), a slot, a band and
trays (3).

## The risks

1. **Seeded series must hit the design's checkpoints exactly** (the 0 among the first four draws, 13 gold on the first
   card, 88 sixes for the red die). Built segment by segment from the given counts, not from a free PRNG; a test
   recomputes every checkpoint from the series itself.
2. **The beads:** 1 380 throws do not fit as single beads. The ruler's scale is chosen per run (one bead drawn per
   unit of the scale) and changes with a fade between runs, never during one; the band and the ruler share it.
3. **The spreadsheet's formula** is code, not maths: it is shown in the formula bar in a mono font, its numbers typed
   by him; every MATHEMATICAL writing beside it is KaTeX ($1 \leqslant n \leqslant 12$). The French name
   `ALEA.ENTRE.BORNES` is the one the brevet prints.
4. **« Probabilité » of the dome pawn**: no counting model exists; the page says « environ $32\,\%$ », an ESTIMATE,
   and never writes $p = 0{,}32$ as a fact.
5. **Twelve throws without a 6** ($\approx 11\,\%$) must not become a computation: it is a sentence of the end card,
   the calculation is beyond the programme (two-stage trials of 12 throws).
6. **Rounding:** every percent the student types is exact (52, 34, 38, 37, 22,5, 16); the rows that are not
   ($35{,}5$, $35{,}94$, $40{,}4$) are written by the world, never asked.
7. **Story collision with the parallel designs.** `probabilite-deux-epreuves` became « La nouvelle sonnerie »
   (`school-chime`): no fablab, no printer, no shaker, no token bag — clear. But `triangles-semblables` (chapter
   Thalès, « Le jeu géant ») has a PLACE in « the fablab two streets away » with its hot-wire table (M. Tessier): another
   chapter, another story, another machine — yet the word « fablab » is in both. The founder decides whether this world
   keeps its name or becomes « L'atelier techno du collège ».

## The adversarial check (2026-12-11, `frequence-et-probabilite-check.mjs`, independent of the first script)

Every number of this page recomputed (79 checks, exact fractions for every percent the student types, z-scores for
every tally said « balanced », « loaded » or « too few »): all hold. Corrected on the page the same day:

1. The ribbon went 0 to 24, but PRÉVOIR deals a bag of $30$ tokens: now 0 to 30.
2. The strips had no row for HIS ten hand draws, though `peu-essais` says « c'est la première ligne »: row « mes $10$
   tirages » added.
3. The `denominateur` line « $\frac{13}{50}$ compte tous les tirages du tas » could not happen (the pile held one card,
   25 draws): moved to the second bundle with HIS $68$.
4. The reverse of place 2 asked 25 drags of tokens (press by press): tokens are TAPPED white ↔ violet, the bag carried
   onto them once; the K.stabiliser bench the same, with a typed count.
5. The reverse of place 1 said « Ton programme donne du vert sur $4$ nombres » — the right answer: now it names HIS
   wheel only (« plus souvent / moins souvent que le programme »).
6. Goal 1 of place 1 said moving only the lower bracket gives $1$…$5$: it gives $1$…$6$; corrected.
7. Place 3 PRÉVOIR said the tubes end « around HIS band, whatever he set »: they end around $230$; HIS band stays.
8. The bank asks $p \times n$ with $p$ not $\frac{1}{\text{faces}}$ (20 %, a chest's potion): a case added (three red
   faces of ten, $1\,100$ throws, $330$; pair checked against the lesson's bank, the chapter's stories and the three
   other chapter designs: free).
9. The last round's « a die thrown $18$ times, never a 4 » is a 4 % event — a weak « keep »: now $9$ throws (19 %).
10. The ride « crosses the town » between two buildings of one collège: it goes round the sports ground.
11. The gesture library exists (design): each gesture now names its verb; a layout (positions, sizes, grab radii) is
    given for each place.

**Left to decide (the founder):** the word « fablab » shared with `triangles-semblables` (risk 7); whether the hand's
ten draws (10 presses of the bag) may stay as the lived experiment (they are under a dozen); the opening's
« once in nine » sentence on the end card (true, but beyond the programme — kept as words only).
