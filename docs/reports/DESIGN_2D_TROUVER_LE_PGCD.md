# 2D design — `trouver-le-pgcd` on its own world « L'atelier des nichoirs » (`nest-boxes`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day; `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lesson built, `decomposer-en-facteurs-premiers` (`gameworld/honeyHarvest/`, its `world/story.js`, `story.test.js`,
`deck.js`, `apps/web/e2e/honey-harvest.mjs`) — it is of the same 3D family as this one, so the way it joins the flat
shell is the way to follow —, then `schoolbagDay/` and `judoTournament/`.

## The brief — each skill and where it is taught

| Learning point                                             | Key (id kept)                                     | Place          |
| ---------------------------------------------------------- | ------------------------------------------------- | -------------- |
| P1 — list the common divisors, recognise the greatest      | `K.common` « Diviseurs communs et PGCD »          | 1. La scie     |
| P4 — identical lots: a common divisor; the most lots: PGCD | `K.lots` « Partager en lots identiques »          | 2. Les sachets |
| P2 — the PGCD from the decompositions, smallest exponent   | `K.factors` « Le PGCD par les facteurs premiers » | 3. Les cartons |
| P3 — Euclid's algorithm, the last remainder that is not 0  | `K.euclide` « L'algorithme d'Euclide »            | 4. Le panneau  |

The four keys, their order and their ids stay (`world/journey.js › KEYS`). Four keys, so four places. The five modules
of `lesson.config.js` keep their numbers (1 to 4: the places; 5: the last round's problem); their titles and
descriptions are rewritten for the new story. The lesson still excludes the algorithm by subtractions, irreducible
fractions and the PPCM.

## The story — its own, logical

The technology class builds nest boxes (« nichoirs ») for the park behind the collège. One afternoon in the workshop:
the perches are sawn from battens, the screws and hooks are packed into one bag per nest box, a big delivery is
counted from the labels of its cartons, and the roofs are cut from a plywood panel.

- **Zéro** walks in the workshop from bench to bench (no vehicle indoors). The ride between two places is the kit's.
- **People:** M. Brunet (the technology teacher), Zoé and Jules (pupils), Maël (the teammate whose mistakes are
  discussed). None of these names is used in the chapter's other lessons or in this lesson's bank.
- **Words before the first window:** « tasseau », « morceau », « chute », « sachet », « carton », « panneau ». The
  words « diviseur commun » and « PGCD » are born in window 1; « algorithme d'Euclide » in window 4.
- No money, no brand. Things are counted and measured; nothing is sold.

**Used elsewhere, so not here:** deliveries, food truck, rocket, snow, orchard, tower, party, posters, BD, cake frame,
judo, talent show, science stand, schoolbags, honey harvest. **The bank** has a photo club's cardboard and a cork
panel cut into squares (« Le côté peut-il mesurer 13 cm ? »), pencil cases, farm baskets, parcels, football shirts:
place 4 also cuts squares, but as a different act (the biggest square sawn again and again — Euclid's cuts), and none
of the bank's thirty pairs is used.

## The opening question

**Asked at the start, by instinct:** « M. Brunet a un panneau de 105 cm sur 75 cm. Il veut y découper les toits des
nichoirs : des carrés tous identiques, les plus grands possible, sans chute. Quel sera leur côté ? » Answers:
« 5 cm », « 15 cm », « 25 cm ».

**Proved at the end** as a brevet copy with Euclid's divisions: 105 = 1 × 75 + 30, 75 = 2 × 30 + 15,
30 = 2 × 15 + 0, so the side is 15 cm and the panel gives 7 × 5 = 35 roofs. (25 divides 75 but leaves 5 cm on 105;
5 divides both but is not the greatest.)

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue.
- The formula line is at the top, centred, in KaTeX; it grows with what he does.
- **A card's formula fits the card** (founder, 2026-12-11): the text column is about 218 px wide; a chain of equalities
  is cut into one `$…$` per « = » so it can wrap; no screen shows a sentence pushed out of its card.
- **Formulas are read as a teacher says them** (founder, 2026-12-11): the lesson's `spoken` uses
  `kit2d/spokenMath.js`; « = » is « est égal à »; « PGCD(36 ; 60) » is read « le PGCD de 36 et 60 ».
- A number is typed. A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never
  « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at display.
- Every piece that matters answers the hand: the saw's stop, the battens, the bags, the prime cards, the square
  template, the panel.
- **A length on screen is to scale**, and two things compared lie along the same ruler (the two battens share one
  ruler; the panel's two sides share one unit).
- One unknown per place: a LENGTH (place 1), a NUMBER OF LOTS (place 2), a PRODUCT OF PRIMES (place 3), a REMAINDER
  (place 4).

## Place 1 — « La scie » (`scie`, module 1, key `K.common`)

**The unknown:** the length that cuts both battens with no offcut — then the greatest one.

**The scene:** the saw bench seen from above. Two battens lie one under the other against the same ruler (cm). A stop
(« butée ») slides along the ruler: it sets the length of a piece. Right: the board « Longueurs sans chute », and under
each batten the marks of the lengths that worked for it. Top: the formula line.

**VIVRE, goal 1 — « Sans chute ».** Battens of 20 cm and 30 cm. « Règle la butée, puis scie : les deux tasseaux doivent
tomber en morceaux de même longueur, sans chute. » He drags the stop (it snaps to whole centimetres) or types the
length, then presses the saw. Both battens are cut at once.

- It works for both (1, 2, 5 or 10): the pieces line up, the length is pinned on the board, the line writes
  $20 = 10 \times 2$ and $30 = 10 \times 3$.
- It works for one only (4: 20 = 4 × 5, but 30 leaves 2 cm): the offcut blinks in its place, « Il reste une chute de
  2 cm sur le tasseau de 30 cm. », a mark goes under the 20 cm batten only. The battens come back whole.
- The goal ends when the longest length, 10 cm, is on the board.

**VIVRE, goal 2 — « Toutes les longueurs ».** Battens of 36 cm and 60 cm. « Trouve toutes les longueurs sans chute. »
The board has six empty hooks: 1, 2, 3, 4, 6, 12. Under each batten his tries build its own list (the divisors of 36,
the divisors of 60); a length marked under both goes to the board.

**DIRE** (two questions, reasons dealt anew)

1. « Quelles longueurs vont sur le tableau ? » Right: « Celles qui divisent à la fois 36 et 60. » Wrong: « Toutes
   celles qui divisent 60. » (« 5 divise 60, mais laisse 1 cm de chute sur 36. »), « Toutes celles plus petites que 36. » (« 5 est plus petit que 36, et il laisse une chute. »).
2. « Regarde le tableau : 1, 2, 3, 4, 6, 12. Que remarques-tu ? » Right: « Chaque longueur du tableau divise la plus
   grande, 12. » Wrong: « Elles sont toutes paires. » (« 1 et 3 sont sur le tableau. »), « Ce sont tous les nombres
   jusqu'à 12. » (« 5 n'y est pas. »).

**PRÉVOIR.** « Tasseaux de 45 cm et 75 cm : quelle est la plus grande longueur sans chute ? » He types; the saw cuts
both battens at HIS length, then the board is shown (15). Cases dealt after it: 28 and 42 → 14, 27 and 45 → 9,
32 and 40 → 8.

**VARIER**

- 35 cm and 48 cm: only 1 cm works. « Leur seul diviseur commun est 1 : le PGCD est 1. »
- 24 cm and 72 cm: the whole small batten works. « 24 divise 72 : le PGCD est 24. »
- Maël says « Le PGCD de 36 et 60, c'est 6 : 6 divise les deux. » « Qu'a fait Maël ? » Right: « 6 est un diviseur
  commun, mais pas le plus grand. » Wrong: « 6 ne divise pas 60. » (« 60 = 6 × 10 : 6 divise 60. »), « Rien : un
  diviseur commun suffit. » (« 36 et 60 ont plusieurs diviseurs communs : leur PGCD n'est pas n'importe lequel. »).

**ÉCRIRE — the copy.** « Pour les perchoirs, Zoé coupe deux baguettes de 54 cm et 90 cm en morceaux de même longueur,
sans chute. 1) Écris les diviseurs de 54. 2) Écris les diviseurs communs de 54 et 90. 3) Quelle est la plus grande
longueur possible ? Combien de morceaux obtient-elle ? »

- « Diviseurs de 54 : 1 ; 2 ; 3 ; 6 ; [[9]] ; [[18]] ; 27 ; 54. »
- « Diviseurs communs de 54 et 90 : 1 ; 2 ; 3 ; 6 ; 9 ; [[18]]. »
- « PGCD(54 ; 90) = [[18]] : des morceaux de 18 cm, 3 + 5 = [[8]] morceaux. »

## Place 2 — « Les sachets » (`sachets`, module 2, key `K.lots`)

**The unknown:** the number of identical bags that uses everything — then the greatest one.

**The scene:** the assembly table. Left: a tray of screws (« vis ») and a tray of hooks (« crochets »), each piece
drawn. Each tray's label says what is in it now. Centre: the row of bags. A dial sets the number of bags (typed, or its − / + held). Top: the formula line.

**VIVRE, goal 1 — « Un sachet par nichoir ».** 30 screws and 18 hooks. « Choisis le nombre de sachets, puis
distribue : tout doit partir, et tous les sachets doivent être identiques. » He sets a number and presses
« Distribuer »: the pieces travel from their tray to the bags, a full round at a time (one piece for each bag; a long
deal sends several rounds together).

- It works (1, 2, 3 or 6): nothing is left, the bags are identical, the line writes $30 = 6 \times 5$ and
  $18 = 6 \times 3$.
- It does not (5: the screws go, 6 each, but 3 hooks stay in the tray; 9: the hooks go, 3 screws stay): what is left
  blinks in its tray, counted (« Reste : 3 crochets »), « Il reste 3 crochets : 5 ne divise pas 18. ». **Everything stays
  as it is until his next gesture**: the pieces then travel back to their trays, in front of him. No timer clears a try
  (founder, 2026-12-11) — the same for a sawn batten, a typed line of the panel and a missed prediction, whose next case
  comes on his button.
- The goal ends with 6 bags, the most possible.

**VIVRE, goal 2 — « Le plus de nichoirs possible ».** 45 screws and 30 hooks. He finds 15 bags, then types what one
bag holds: 3 screws and 2 hooks. The line: $45 = 15 \times 3$, $30 = 15 \times 2$.

**DIRE** — over the delivery the questions name, 30 screws and 18 hooks back on the table in their 6 bags.

1. « Avec 30 vis et 18 crochets, le nombre de sachets doit… » Right: « diviser à la fois le nombre de vis et le nombre de crochets. » Wrong:
   « diviser le nombre total de pièces. » (« 4 divise 48, mais 30 vis en 4 sachets laissent 2 vis. »), « être plus
   petit que 18. » (« 5 est plus petit que 18 et laisse 3 crochets. »).
2. « Avec 30 vis et 18 crochets, le plus grand nombre de sachets, c'est… » Right: « le PGCD de 30 et 18. » Wrong: « le plus petit des deux
   nombres, 18. » (« 30 vis en 18 sachets laissent 12 vis. »), « leur différence, 12. » (« 30 vis en 12 sachets
   laissent 6 vis. »).

**PRÉVOIR.** « 50 vis et 20 crochets : combien de sachets, au plus ? » He types; the table distributes into HIS number
of bags, then shows the answer (10). Cases dealt after it: 40 and 16 → 8, 36 and 27 → 9, 55 and 33 → 11.

**VARIER**

- 35 screws and 24 hooks: « Un seul sachet : 35 et 24 n'ont que 1 comme diviseur commun. »
- 48 screws and 32 hooks, another question: « Zoé veut les sachets les plus légers possible. Combien de pièces par
  sachet ? » The most bags (16) give the lightest bag: 3 + 2 = 5 pieces. He types 5.
- Maël says « 30 vis et 18 crochets : je fais 18 sachets, un crochet dans chacun. » « Qu'a fait Maël ? » Right:
  « 18 ne divise pas 30 : il reste 12 vis. » Wrong: « Il a trop de sachets : il en faut moins de 10. » (« Avec 45
  vis et 30 crochets, on a fait 15 sachets : il n'y a pas de limite fixe. »), « Rien : chaque sachet a son crochet. » (« Les
  vis aussi doivent être partagées sans reste. »).

**ÉCRIRE — the copy.** « Le club reçoit 96 vis et 84 crochets. Il prépare des sachets identiques en utilisant tout.

1. Peut-il faire 6 sachets ? Justifie. 2) Combien de sachets peut-il faire, au plus ? 3) Que contient alors chaque
   sachet ? »

- « 96 = 6 × [[16]] et 84 = 6 × [[14]] : 6 sachets, c'est [[possible|impossible]]. »
- « Le plus grand nombre de sachets est PGCD(96 ; 84) = [[12]]. »
- « Chaque sachet contient 96 ÷ 12 = [[8]] vis et 84 ÷ 12 = [[7]] crochets. »

## Place 3 — « Les cartons » (`cartons`, module 3, key `K.factors`)

**The unknown:** the product of primes the two numbers share.

**The scene:** the delivery shelf. Two cartons, each with its label: its count and, under it, its decomposition as a
row of prime cards (he knows these from the lesson before). Between them: the tray « commun ». Top: the formula line.
M. Brunet: « 126 vis, 90 crochets : essayer les nombres de sachets un par un serait long. Les étiquettes suffisent. »

**VIVRE, goal 1 — « Les paires ».** $126 = 2 \times 3 \times 3 \times 7$ and $90 = 2 \times 3 \times 3 \times 5$.
« Fais glisser une carte d'un carton sur la même carte de l'autre : la paire va dans le plateau commun. » (Two clicks,
one on each card, do the same.)

- A pair of the same prime: the two cards clip, one copy lands in the tray, the line grows: $\text{PGCD} = 2$, then
  $2 \times 3$, then $2 \times 3 \times 3 = 18$.
- Two different primes (a 2 on a 3): the cards go back, « Un 2 et un 3 ne font pas une paire : il faut le même
  facteur des deux côtés. »
- « J'ai fini » while a pair is left: « Il reste un 3 de chaque côté : le diviseur commun peut encore grandir. »
- **The proof with the pieces:** when no pair is left, the cards that stay are what one bag holds —
  $126 = 18 \times 7$ and $90 = 18 \times 5$: 18 bags of 7 screws and 5 hooks. 7 and 5 share nothing: 18 is the
  greatest.

**VIVRE, goal 2 — « Avec des puissances ».** $504 = 2^3 \times 3^2 \times 7$ and $540 = 2^2 \times 3^3 \times 5$. The
cards are now stacked by prime, the two stacks of one prime side by side. For each prime he drags the level line to
the height BOTH stacks reach: 2 for the factor 2, 2 for the factor 3, 0 for 5 and for 7. The line:
$\text{PGCD}(504 ; 540) = 2^2 \times 3^2 = 36$. A level set above the smaller stack is kept and answered by HIS
height: « Le carton de droite n'a pas 3 facteurs 2 : il ne peut pas en donner autant. » « J'ai fini » judges every
column, a line he never touched counting as 0 — so 5 and 7 need no gesture, only the idea that they stay out.

**DIRE**

1. « Le facteur 2 est 3 fois d'un côté, 2 fois de l'autre. On garde… » Right: « $2^2$ : le plus petit des deux
   exposants. » Wrong: « $2^3$ : le plus grand. » (« $2^3 = 8$ ne divise pas 540. »), « $2^5$ : on additionne. »
   (« $2^5 = 32$ ne divise ni 504 ni 540. »).
2. « Et le facteur 7, présent d'un seul côté ? » Right: « On ne le garde pas : 7 ne divise pas 540. » Wrong: « On le
   garde une fois. » (« Avec un facteur 7, le partage de 540 laisserait un reste de 1. »), « On garde 5 à sa place. » (« 5 ne divise pas 504. »).

**PRÉVOIR.** « $A = 2^2 \times 3 \times 5^2$ et $B = 2 \times 3^2 \times 5$. Quel est leur PGCD ? » He types the
number; the cards pair by themselves into the tray, $2 \times 3 \times 5$; « = 30 » is written only when he had found it. Cases dealt after it:
$2^3 \times 5$ and $2^2 \times 5^2$ → 20 · $2 \times 3^2$ and $2^2 \times 3 \times 7$ → 6 · $3^2 \times 7$ and
$3 \times 7 \times 11$ → 21.

**VARIER**

- $28 = 2^2 \times 7$ and $15 = 3 \times 5$: no pair at all. « Aucun facteur commun : le PGCD est 1. »
- $30 = 2 \times 3 \times 5$ and $300 = 2^2 \times 3 \times 5^2$: every card of 30 finds its pair. « 30 divise 300 :
  le PGCD est 30. »
- Maël writes « PGCD(504 ; 540) = $2^3 \times 3^3$ ». « Qu'a fait Maël ? » Right: « Il a gardé les plus grands
  exposants : 216 ne divise ni 504 ni 540. » Wrong: « Il a oublié le 5 et le 7. » (« 5 et 7 ne sont pas communs : on
  ne les garde pas. »), « Rien : c'est le PGCD. » (« $2^3 \times 3^3 = 216$, et 504 = 216 × 2 + 72. »).

**ÉCRIRE — the copy.** « Un magasin offre au club 960 vis et 1 080 crochets. On donne $960 = 2^6 \times 3 \times 5$ et
$1\,080 = 2^3 \times 3^3 \times 5$. 1) Écris le PGCD de 960 et 1 080 en produit de facteurs premiers. 2) Calcule-le. 3) Combien de sachets identiques, au plus, et que contient chacun ? »

- « Dans le PGCD : le 2, gardé [[3]] fois ; le 3, [[1]] fois ; le 5, [[1]] fois. » (an exponent cannot be a hole of the
  page)
- « PGCD(960 ; 1 080) = [[120]] »
- « Chaque sachet contient [[8]] vis et [[9]] crochets. »

## Place 4 — « Le panneau » (`panneau`, module 4, key `K.euclide`)

**The unknown:** what is left after the biggest squares are sawn — again and again, until nothing is left.

**The scene:** the panel saw seen from above. A plywood panel drawn to scale, its two sides labelled in cm. A square
template (« gabarit ») as wide as the panel's small side. Right: the sheet where each cut writes its division.

**VIVRE, goal 1 — « Le plus grand carré ».** Panel of 40 cm by 24 cm. « Pose le gabarit sur le panneau : la scie
découpe le plus grand carré possible. » He carries the template onto the panel (a click on the panel does the same).

- One square of 24 fits; a strip of 16 by 24 is left. The sheet writes $40 = 1 \times 24 + 16$. The strip turns and
  comes forward as the new panel (24 by 16), the template shrinks to its small side.
- $24 = 1 \times 16 + 8$, then $16 = 2 \times 8 + 0$: the strip is used up. « Plus de chute : le dernier carré mesure
  8 cm. »
- **The proof with the pieces:** he taps each bigger square: the 16 cm square breaks into 4 squares of 8, the 24 cm
  square into 9. The whole panel is 5 × 3 = 15 squares of 8 cm: 8 divides 40 and 24.
- A template dropped where a full square does not fit goes back: « Il ne reste que 16 cm : un carré de 24 ne passe
  plus. »

**VIVRE, goal 2 — « Écris la coupe avant la scie ».** Panel of 72 cm by 42 cm. For each cut he types the number of
squares and what is left, then the saw runs HIS line, which stays on the panel until he changes it; a remainder that is not smaller than the square's side is sawn
once more in front of him (« Il reste 42 cm : un carré de 30 passe encore. »). The sheet: $72 = 1 \times 42 + 30$,
$42 = 1 \times 30 + 12$, $30 = 2 \times 12 + 6$, $12 = 2 \times 6 + 0$. The side: 6 cm.

**DIRE**

1. « Quand s'arrête-t-on ? » Right: « Quand le reste est 0 : la bande est entièrement découpée. » Wrong: « Quand le
   reste est 1. » (« Un reste de 1 cm se découpe encore, en carrés de 1 cm. »), « Après trois coupes. » (« Le panneau
   de 72 sur 42 en a demandé quatre. »).
2. « Le PGCD, c'est… » Right: « le dernier reste non nul : le côté du dernier carré. » Wrong: « le dernier
   quotient. » (« Dans 12 = 2 × 6 + 0, le quotient est 2 et le carré mesure 6 cm. »), « le premier reste. » (« 30 ne
   divise pas 42. »).

**PRÉVOIR.** « Panneau de 91 cm sur 63 cm : quel sera le côté du dernier carré ? » He types; the saw runs every cut
($91 = 1 \times 63 + 28$, $63 = 2 \times 28 + 7$, $28 = 4 \times 7 + 0$): 7 cm. Cases dealt after it: 85 by 34 → 17
(two cuts), 99 by 36 → 9 (three), 76 by 32 → 4 (four).

**VARIER**

- **The numbers alone** (the drawing would be too small): PGCD(1 078 ; 322). He fills the sheet:
  $1\,078 = 3 \times 322 + 112$, $322 = 2 \times 112 + 98$, $112 = 1 \times 98 + 14$, $98 = 7 \times 14 + 0$. « Le
  PGCD est 14. » « C'est l'algorithme d'Euclide. »
- 49 cm by 20 cm: $49 = 2 \times 20 + 9$, $20 = 2 \times 9 + 2$, $9 = 4 \times 2 + 1$, $2 = 2 \times 1 + 0$. « Des
  carrés de 1 cm seulement : le PGCD est 1. »
- Maël writes « 72 = 1 × 42 + 30, donc le PGCD est 30. » « Qu'a fait Maël ? » Right: « Il s'est arrêté au premier
  reste : 30 ne divise pas 42. » Wrong: « Il fallait répondre 1, le quotient. » (« Le quotient compte les carrés, il
  ne donne pas leur côté. »), « Rien : 30 est le reste. » (« On continue jusqu'au reste 0. »).

**ÉCRIRE — the copy.** « Jules découpe un panneau de 132 cm sur 84 cm en carrés identiques, les plus grands possible,
sans chute. 1) Écris les divisions de l'algorithme d'Euclide. 2) Quel est le côté d'un carré ? 3) Combien de carrés
obtient-il ? »

- « 132 = 1 × 84 + [[48]] ; 84 = 1 × 48 + [[36]] »
- « 48 = 1 × 36 + [[12]] ; 36 = [[3]] × 12 + 0 »
- « Le côté mesure [[12]] cm : 11 × 7 = [[77]] carrés. »

## The windows — the four keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, a brevet
example. Take the wording of today's tablets (`world/story.js › TABLETS`) and of `world/knowledge.js`, shortened to a
card (four lines at most).

| Key         | Formula                                         | Trap                                                       |
| ----------- | ----------------------------------------------- | ---------------------------------------------------------- |
| `K.common`  | $\text{PGCD}(36 ; 60) = 12$                     | 6 is a common divisor of 36 and 60, not the greatest       |
| `K.lots`    | $30 = 6 \times 5$ and $18 = 6 \times 3$         | dividing the total (48) instead of each number             |
| `K.factors` | $\text{PGCD}(504 ; 540) = 2^2 \times 3^2$       | keeping the greatest exponent, or a prime of one side only |
| `K.euclide` | $72 = 1 \times 42 + 30$ … $12 = 2 \times 6 + 0$ | stopping at the first remainder; reading the quotient      |

**Mistake families** (named in `story.js`, one repair sentence each): `pas-le-plus-grand` (a common divisor, not the
greatest), `un-seul` (divides one of the two numbers only), `total` (divides the total, not each number),
`grand-exposant` (keeps the greatest exponent or a prime that is not common), `arret-tot` (stops before the remainder
0), `quotient-reste` (answers a quotient), `reste-trop-grand` (a remainder not smaller than the divisor).

## The check-up — knowledge only, easy first, no clock, never evidence

Five questions on what the lesson stands on: « 6 divise-t-il 42 ? » (oui : 42 = 6 × 7) · « Combien de diviseurs a
13 ? » (2 ; wrong 1, 13) · « Quel est le reste de la division de 47 par 6 ? » (5 ; wrong 7, 41) · « 2³ × 3 = ? »
(24 ; wrong 18, 12) · « Quelle est la décomposition de 45 en facteurs premiers ? » (3² × 5 ; wrong 5 × 9, 3 × 5²).
Each has two wrong answers with their reason. Topics: « Diviseurs et multiples », « Division euclidienne »,
« Décomposer en facteurs premiers » (this one links to the chapter's first lesson); a topic whose lesson is not built
is a plain name.

## The last round

1. **The parcel run — five questions:** PGCD(12 ; 20) (4 ; wrong 2, 6) · the PGCD of $2^2 \times 7$ and
   $2 \times 7^2$ (14 ; wrong 28, 196) · after $58 = 3 \times 16 + 10$, the next division ($16 = 1 \times 10 + 6$ ;
   wrong: $58 = 5 \times 10 + 8$, $10 = 0 \times 16 + 10$) · 40 screws and 25 hooks, the most identical bags (5 ;
   wrong 8, 1) · PGCD(17 ; 51) (17 ; wrong 1, 3).
2. **The sort — four notebooks**, « Que penses-tu de 12 ? », three answers (« C'est bien le PGCD », « C'est un diviseur
   commun, mais pas le plus grand », « Il ne divise pas les deux nombres ») : PGCD(33 ; 44) = 11 (juste) · PGCD(48 ; 80) = 8 (pas le plus grand : 16 marche) ·
   PGCD(36 ; 54) = 12 (12 ne divise pas 54) · PGCD(28 ; 70) = 14 (juste).
3. **The opening problem as a brevet copy:** « M. Brunet découpe un panneau de 105 cm sur 75 cm en carrés identiques,
   les plus grands possible, sans chute. 1) Écris les divisions de l'algorithme d'Euclide. 2) Quel est le côté d'un
   toit ? 3) Combien de toits obtient-il ? »

   - « 105 = 1 × 75 + [[30]] ; 75 = [[2]] × 30 + 15 »
   - « 30 = 2 × 15 + [[0]] : le PGCD est [[15]]. »
   - « Des carrés de 15 cm : 7 × 5 = [[35]] toits. »

   Keep it to three one-line rows: in the last round Zéro's card sits bottom left and a taller page reaches it.

**End card:** his opening answer beside the proved one, « 15 cm : 105 = 15 × 7 et 75 = 15 × 5 ».

## The numbers — all recomputed

Common divisors: 20 and 30 → 1, 2, 5, 10 · 36 and 60 → 1, 2, 3, 4, 6, 12 · 54 and 90 → 1, 2, 3, 6, 9, 18 (divisors of
54: 1, 2, 3, 6, 9, 18, 27, 54) · 30 and 18 → 1, 2, 3, 6 · 45 and 30 → 1, 3, 5, 15.

PGCD: (20 ; 30) 10 · (36 ; 60) 12 · (45 ; 75) 15 · (28 ; 42) 14 · (27 ; 45) 9 · (32 ; 40) 8 · (35 ; 48) 1 ·
(24 ; 72) 24 · (54 ; 90) 18 = 54 ÷ 3 = 90 ÷ 5 · (30 ; 18) 6 · (45 ; 30) 15 · (50 ; 20) 10 · (40 ; 16) 8 ·
(36 ; 27) 9 · (55 ; 33) 11 · (35 ; 24) 1 · (48 ; 32) 16 · (96 ; 84) 12, 96 = 12 × 8, 84 = 12 × 7 · (126 ; 90) 18,
126 = 18 × 7, 90 = 18 × 5 · (504 ; 540) 36 · (300 ; 90) 30 · (40 ; 100) 20 · (18 ; 84) 6 · (63 ; 231) 21 ·
(28 ; 15) 1 · (30 ; 300) 30 · (960 ; 1 080) 120, 960 = 120 × 8, 1 080 = 120 × 9 · (40 ; 24) 8 · (72 ; 42) 6 ·
(91 ; 63) 7 · (85 ; 34) 17 · (99 ; 36) 9 · (76 ; 32) 4 · (1 078 ; 322) 14 · (49 ; 20) 1 · (132 ; 84) 12 ·
(105 ; 75) 15 · (12 ; 20) 4 · (28 ; 98) 14 · (40 ; 25) 5 · (17 ; 51) 17 · (33 ; 44) 11 · (48 ; 80) 16 · (36 ; 54) 18 · (28 ; 70) 14.

Decompositions: 126 = 2·3²·7 · 90 = 2·3²·5 · 504 = 2³·3²·7 · 540 = 2²·3³·5 · 300 = 2²·3·5² · 40 = 2³·5 ·
100 = 2²·5² · 18 = 2·3² · 84 = 2²·3·7 · 63 = 3²·7 · 231 = 3·7·11 · 28 = 2²·7 · 15 = 3·5 · 30 = 2·3·5 ·
960 = 2⁶·3·5 · 1 080 = 2³·3³·5 · 2³·3³ = 216.

Euclid's lines: 85 = 2 × 34 + 17, 34 = 2 × 17 + 0 · 99 = 2 × 36 + 27, 36 = 1 × 27 + 9, 27 = 3 × 9 + 0 ·
76 = 2 × 32 + 12, 32 = 2 × 12 + 8, 12 = 1 × 8 + 4, 8 = 2 × 4 + 0 · the others are written in their place.

Remainders said on screen: 30 by 4 → 2 · 36 by 5 → 1 · 18 by 5 → 3 · 30 by 9 → 3 · 30 by 18 → 12 · 30 by 12 → 6 ·
540 by 7 → 1 (7 × 77 = 539) · 504 by 216 → 72 · 54 by 12 → 6 · 47 by 6 → 5 · 58 by 16 → 10 · 16 by 10 → 6.
540 ÷ 8 = 67,5 and 504 ÷ 32 = 15,75: not whole. Squares: 40 by 24 → 5 × 3 = 15 · 72 by 42 → 12 × 7 = 84 ·
132 by 84 → 11 × 7 = 77 · 105 by 75 → 7 × 5 = 35.

**Not taken from the bank** (its thirty pairs, listed by `node scripts/lesson-bank-numbers.mjs trouver-le-pgcd`):
12;18 · 39;65 · 42;70 · 49;63 · 51;85 · 77;121 · 78;117 · 87;203 · 104;156 · 120;150 · 132;156 · 156;180 · 156;234 ·
162;216 · 165;275 · 180;240 · 180;252 · 189;315 · 190;247 · 207;276 · 224;336 · 270;360 · 288;432 · 294;420 ·
330;462 · 350;560 · 364;546 · 390;480 · 528;594 · 714;935. **The chapter's other stories** (D12): before writing
`story.js`, check every pair of this page against the three other stories of the chapter, comments included. Since
2026-12-11 `world/story.test.js` does it at every run: the story's pairs against the bank, the other stories and the
lesson's class test. It moved pairs of this page: 84 ; 60, 720 ; 840,
12 ; 18, and the first window's 32 ; 48.

## The voice

Zéro's voice reads instructions and feedback, never a question's options. Every spoken sentence is on screen, at most
150 characters. A step waits for the sentence's end; only his gesture cuts it. `spoken` reads « PGCD(a ; b) » as « le
PGCD de a et b », « ÷ » as « divisé par », a division line « 40 = 1 × 24 + 16 » as « 40 est égal à 1 fois 24 plus
16 ». Run `--count` first and report the characters; a later run takes `--missing` (only the lines whose words
changed).

## The walk — `apps/web/e2e/nest-boxes.mjs`, 1366×768

On the model of `honey-harvest.mjs`: every gesture with the real mouse; a wrong try first in each place (the world
never shows the right answer after it); the prediction run then a new case dealt; each copy with one wrong hole, then
right; the page and Zéro's card never overlap; **no formula wider than its card**; no sentence cut, no stale clip; the
map as a teacher and as a student; the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/nestBoxes/` (`NestBoxes.jsx`, `engine.js`, `art.js`, `field.js` — pure
  maths and drawings: divisors, the distribution, the pairing of prime cards, Euclid's cuts —, `nestBoxes.css`,
  `nestBoxes.test.js`, `places/common.js`, `places/scie.js`, `places/sachets.js`, `places/cartons.js`,
  `places/panneau.js`), prefix `nx`, on `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` becomes the kit2d STORY (the 3D story it replaces is deleted with its test),
  `world/voice.js` on `kit2d/spokenMath.js`, `deck.js` and `deck.test.js`, the pack on `nest-boxes`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs` (small edits).
- Sounds: `apps/web/public/sounds/nest-boxes/SOURCES.md` (voice only) and the voice folder.

## The risks

1. **This lesson is of the 3D family** (`forges.js`, `inquiries.js`, `journey.js`, `trainer.js`, `sitting.js`). Follow
   what the chapter's first lesson did to join the flat shell; do not invent a second way. Before deleting a file,
   grep who reads its exports outside the 3D world: the training space, the exam sitting, the knowledge map, the board
   and the revision page must keep working. A test leaves only with its subject.
2. The world `divisor-isles` stays: the chapter's two last lessons still open it.
3. **Place 4 at scale:** 72 by 42 with a last square of 6 cm is 12 × 7 squares: draw the panel at 8 px per cm (576 by 336) and the proof by tapping the big squares, not 84 separate animations. A strip that comes forward is zoomed so
   its template stays easy to grab (at least 44 px).
4. **Place 2 draws every piece:** at most 75 pieces on the table (45 + 30); the copy's 144 pieces are numbers only.
5. **Place 3, goal 2:** the level line must read at a glance as « what both stacks reach »; if it does not, fall back
   to pairing the cards one by one as in goal 1, with the exponents written by the stacks' heights.
6. The bank's two « squares in a rectangle » exercises ask whether a given side works; place 4 must stay the act of
   sawing the biggest square, so the two never read as the same exercise.
7. « Mon labo » keeps this lesson's present tool; no new atelier is asked here.
