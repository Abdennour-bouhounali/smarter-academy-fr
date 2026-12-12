# 2D design — `multiples-et-diviseurs-communs` on its own world « Le musée des automates » (`automata-museum`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day; `world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lesson of this chapter built on kit2d — `fraction-irreductible` (`gameworld/muralWall/`) once it is committed, and
`decomposer-en-facteurs-premiers` (`gameworld/honeyHarvest/`) for the prime cards.

## The brief — each skill and where it is taught

| Learning point                                          | Key (id kept)                              | Place                 |
| ------------------------------------------------------- | ------------------------------------------ | --------------------- |
| P1 — a problem of repetitions is a common multiple      | `K.pilier` « Multiples communs »           | 1. La boîte à musique |
| P2 — the smallest one, from the prime decompositions    | `K.facteurs` « Par les facteurs premiers » | 2. La toile de fond   |
| P3 — a meeting, read as a duration or a number of turns | `K.rendezvous` « Rendez-vous »             | 3. Les engrenages     |
| P3 — several rhythms, counted from day 1                | `K.equipes` « Plusieurs rythmes »          | 4. Le calendrier      |

The four keys, their order and their ids stay (`world/journey.js › KEYS`): four places. The modules of
`lesson.config.js` keep their numbers; titles and descriptions are rewritten. The words are « plus petit multiple
commun », in full, never « PPCM ». 0 is a common multiple too: « le plus petit qui n'est pas 0 » is said once, in
window 1.

## The story — its own, logical

A small museum of old automata reopens on Saturday. Its machines are repaired: each repeats its movement with its own
rhythm, and the visitors want to see them move TOGETHER.

- **Zéro** walks through the museum's rooms (indoors, on foot, no vehicle). The ride between two places is the kit's:
  it crosses the museum's garden.
- **People:** Mme Vidal (the museum's mechanic), Lise and Karim (two pupils who help), Nino (the one whose mistakes
  are discussed).
- **Words before the first window:** « automate », « rythme », « se répète tous les… ». « Multiple commun » is said
  from place 1 (« multiple » is a 6e word). « Cran » (a notch of the tape) and « motif » are shown before being used.
- No money, no brand, no ticket price.

**Used elsewhere, so not here:** deliveries, food truck, rocket, snow, orchard, tower, party, posters, BD, cake frame,
judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural wall. **The bank and the class test**
speak of buses, traffic and garland lights, lighthouses, bells, trucks, joggers, a footbridge, a bicycle's chain, teams
that rest: their stories are not used. Gears are in the bank because the official text names them: the museum has its
own, with its own numbers.

## The opening question

**Asked at the start, by instinct:** « Le coq chante toutes les 24 minutes. Le tambour joue toutes les 32 minutes. À
10 h, ils ont joué ensemble. À quelle heure joueront-ils de nouveau ensemble ? » Answers: « À 10 h 56 » (the sum),
« À 11 h 36 », « À 22 h 48 » (the product).

**Proved at the end** as a brevet copy: $24 = 2^3 \times 3$, $32 = 2^5$, so $2^5 \times 3 = 96$ minutes: 1 h 36 min.

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue.
- The formula line is at the top, centred, in KaTeX.
- **The machine judges.** A number he sets is RUN: the tape is played, the canvas is joined, the wheels turn, the days
  pass. What he set stays on screen.
- A card's formula fits the card: a chain is cut into one `$…$` per « = ». Formulas are read through
  `kit2d/spokenMath.js`.
- A number is typed. A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never
  « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole** (a defect found on 2026-12-11 in the lesson before): the same
  number asked twice is a hole twice. A test checks it for the five copies.
- A drop is accepted anywhere on the object he sees, not only near its centre; a refused piece glides back.
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- One unknown per place: the NOTCH where two rhythms meet (place 1), the LIST of prime factors (place 2), the NUMBER
  OF TURNS (place 3), the DAY (place 4).

## Place 1 — « La boîte à musique » (`musique`, key `K.pilier`)

**The unknown:** the notch where two rhythms strike together.

**The scene:** a music box and its long paper tape: 100 notches, numbered from 0, a longer mark every 10. Two punches
hang above: the drum's and the bell's. Two rows of holes, one per instrument; the tape runs under the reader.

**VIVRE, goal 1 — « Percer la bande ».** « Le tambour frappe tous les 12 crans, la cloche tous les 16 crans. » The
hole at 0 is made in both rows. He carries the drum's punch along the tape: it clicks from notch to notch and its
number is read; he presses to punch. 12, 24, 36 — after three right holes the punch does the rest of its row by
itself. Then the bell: 16, 32, 48.

- A hole at a notch that is not a multiple: the tape is read, the drum falls between two beats: « 20 n'est pas un
  multiple de 12. », the paper closes.
- When both rows are done the tape is PLAYED: where the two holes are one above the other, a double sound and a light
  column. « Ensemble : au cran 0, au cran 48, au cran 96. »

**VIVRE, goal 2 — « Le plus petit ».** « Mme Vidal veut une bande la plus courte possible, qui recommence en boucle
juste. » He drags the scissors (or types the notch). At 16 or 24: the loop is played and one instrument is out of
step on the second turn: « À 24, la cloche n'a pas fini son pas. » At 96: « Juste. Mais une bande plus courte marche
aussi. » At 48: it loops.

**DIRE**

1. « Le tambour et la cloche frappent ensemble… » Right: « aux multiples de 12 qui sont aussi multiples de 16. »
   Wrong: « au cran 28, car 12 + 16 = 28. » (« 28 n'est ni un multiple de 12 ni un multiple de 16. »), « une seule
   fois, au départ. » (« La bande a sonné double au cran 48. »).
2. « 48, 96, 144… Comment passe-t-on de l'un à l'autre ? » Right: « On ajoute 48 : ce sont les multiples de 48. »
   Wrong: « On ajoute 12. » (« Au cran 60, la cloche ne frappe pas. »), « On double à chaque fois. » (« Après 96, le
   suivant est 144, pas 192. »).

**PRÉVOIR.** « Le tambour tous les 14 crans, la cloche tous les 21. À quel cran le premier double ? » He types; HIS
notch is lit, then the tape is played (42). Cases dealt after it: 9 and 21 → 63, 15 and 25 → 75, 7 and 28 → 28 (« 28
est déjà un multiple de 7 »).

**VARIER**

- No common factor: 7 and 11. The tape rings double at 77 only, $7 \times 11$. « Ici, le produit est le plus petit. »
- Nino writes « Pour 12 et 16, je multiplie : 192. » « Qu'en dis-tu ? » Right: « 192 est un multiple commun, mais
  pas le plus petit. » Wrong: « 192 n'est pas un multiple de 16. » (« 192 = 16 × 12. »), « C'est le bon cran. »
  (« La bande sonne double bien avant. »).
- He gives two common multiples of 12 and 16 greater than 100 (any: 144, 192, 240…): the tape unrolls to them.

**ÉCRIRE — the copy.** « Un oiseau mécanique siffle toutes les 18 secondes, un autre toutes les 45 secondes. Ils
viennent de siffler ensemble. 1) Écris les premiers multiples de 18 et de 45. 2) Dans combien de secondes
siffleront-ils ensemble pour la première fois ? »

- « Multiples de 18 : 18, 36, 54, [[72]], [[90]] »
- « Multiples de 45 : 45, [[90]] »
- « Ils siffleront ensemble dans [[90]] secondes. »

## Place 2 — « La toile de fond » (`toile`, key `K.facteurs`)

**The unknown:** the list of prime factors the length must contain.

**The scene:** behind the puppets a painted canvas turns on two rollers. Two friezes are printed on it: trees every
30 cm, clouds every 50 cm. Where its two ends are sewn, a frieze that does not fit is CUT (half a tree). Under it: the
two decompositions as prime cards, and a rail « longueur de la toile ».

**VIVRE, goal 1 — « Coudre la toile ».** $30 = 2 \times 3 \times 5$, $50 = 2 \times 5 \times 5$. He carries prime
cards to the rail; their product is the canvas's length; « Couds » sews and turns it.

- $2 \times 5$: 10 cm, both friezes are cut. $2 \times 3 \times 5$: the trees are whole, a cloud is cut: « Il manque
  un 5 pour contenir 2 × 5 × 5. »
- $2 \times 3 \times 5 \times 5 = 150$: both whole: 5 trees, 3 clouds.
- All six cards: 1 500 cm: it works, and the canvas drags on the floor: « Juste, mais trop longue : le 2 et un 5
  servent deux fois. »
- Two lamps « contient 30 », « contient 50 » light up as the rail fills.

**VIVRE, goal 2 — « Avec les puissances ».** $36 = 2^2 \times 3^2$, $120 = 2^3 \times 3 \times 5$. The rail now has
one drawer per prime (2, 3, 5), each with an exponent he types. $2^3 \times 3^2 \times 5 = 360$: 10 patterns and 3.
An exponent too small cuts the frieze that needs it; one too big leaves the canvas dragging.

**DIRE**

1. « Pour que la longueur contienne 36 et 120, quel exposant prend-on pour 2 ? » Right: « 3, le plus grand des
   deux. » Wrong: « 2, le plus petit des deux. » (« 120 a besoin de trois facteurs 2. »), « 5, car 2 + 3 = 5. »
   (« Trois facteurs 2 suffisent aux deux nombres. »).
2. « 5 n'est que dans 120. Le prend-on ? » Right: « Oui : sans lui, la longueur ne contient pas 120. » Wrong: « Non :
   il n'est pas commun. » (« Sans le 5, la toile coupe le motif de 120 cm. »), « Oui, mais deux fois. » (« Un seul 5
   suffit : 120 n'en a qu'un. »).

**PRÉVOIR.** $45 = 3^2 \times 5$ and $54 = 2 \times 3^3$: « Quelle est la plus petite longueur ? » He types the number;
HIS canvas is sewn and turned (270). Cases dealt after it: 28 and 49 → 196, 22 and 77 → 154, 13 and 20 → 260 (« aucun
facteur commun : le produit »).

**VARIER**

- The cards alone, no canvas: $63 = 3^2 \times 7$ and $105 = 3 \times 5 \times 7$: $3^2 \times 5 \times 7 = 315$.
- Nino writes « Pour 63 et 105, je prends $3 \times 7 = 21$. » « Qu'a-t-il trouvé ? » Right: « Leur plus grand
  diviseur commun : il a pris les plus petits exposants. » Wrong: « Un multiple commun trop petit. » (« 21 est plus
  petit que 63 : ce n'est pas un de ses multiples. »), « Le plus petit multiple commun. » (« Une toile de 21 cm
  coupe les deux motifs. »).
- « $2^4 \times 3 \times 5$ : est-ce un multiple de $2^3 \times 5$ ? » Yes: every factor is inside. He answers without
  calculating.

**ÉCRIRE — the copy.** « Une toile porte deux motifs, l'un de 126 mm, l'autre de 140 mm. 1) Décompose 126 et 140 en
produits de facteurs premiers. 2) Quelle est la plus petite longueur qui contient chaque motif un nombre entier de
fois ? »

- « 126 = 2 × 3² × [[7]] et 140 = 2² × [[5]] × [[7]] »
- « La longueur est [[1260]] mm. »
- « Elle contient [[10]] motifs de 126 mm et [[9]] motifs de 140 mm. »

## Place 3 — « Les engrenages » (`roues`, key `K.rendezvous`)

**The unknown:** a number of turns, then a duration: what the common multiple MEANS.

**The scene:** the dancer's mechanism, open: two meshed wheels, drawn to scale (the pitch is the same, so a wheel's
radius follows its teeth), a red mark on each, face to face. A counter « dents passées », two counters of turns. He
turns the crank with the mouse (or holds →).

**VIVRE, goal 1 — « Tourner jusqu'au rendez-vous ».** 14 teeth and 35 teeth. He turns the crank: at each full turn of a
wheel its counter rings and the number of teeth is written under it: 14, 28, 42, 56, 70 ; 35, 70. The marks meet at 70
teeth: 5 turns of the small, 2 of the large. « 70 est un multiple de 14 et de 35. »

**VIVRE, goal 2 — « Régler sans tourner ».** 20 and 32 teeth. The crank is locked: « Règle le nombre de tours de chaque
roue pour que les repères se retrouvent. » He types two numbers of turns; the mechanism plays them.

- 4 and 4: 80 teeth on one, 128 on the other: the same teeth pass on both wheels: « La première a fait passer 80
  dents, la seconde 128 : elles s'engrènent, c'est impossible. »
- 16 and 10: 320 teeth: « Les repères se retrouvent. Mais ils se sont déjà retrouvés avant. »
- 8 and 5: $160 = 20 \times 8 = 32 \times 5$.

**DIRE**

1. « Que compte le plus petit multiple commun de 20 et 32 ? » Right: « Les dents passées jusqu'au premier
   rendez-vous. » Wrong: « Les tours de la petite roue. » (« Elle a fait 8 tours, et 160 dents sont passées. »), « Les
   dents des deux roues ensemble. » (« 20 + 32 = 52 : les repères ne sont pas face à face. »).
2. « Quelle roue fait le plus de tours ? » Right: « La plus petite. » Wrong: « La plus grande. » (« Elle a fait 5
   tours pendant que l'autre en faisait 8. »), « Autant l'une que l'autre. » (« Pas avec 20 et 32 dents. »).

**PRÉVOIR.** 21 and 28 teeth: « Combien de tours fait la petite roue jusqu'au premier rendez-vous ? » He types; the
mechanism plays HIS number of turns, then runs on to the meeting (4; 84 teeth). Cases dealt after it: 16 and 28 → 7
(112), 12 and 42 → 7 (84), 18 and 42 → 7 (126). The question also asks, in turn, for the large wheel's turns (4, 2,
3), so « 7 » is never learnt by heart.

**VARIER**

- A duration: the dancer turns in 48 s, the flute player in 64 s; they start together at 15 h. 192 s: he converts,
  3 min 12 s. The clock of the room runs to it.
- Nino answers « La danseuse fait 192 tours. » « Qu'a-t-il confondu ? » Right: « 192 compte des secondes : elle fait
  4 tours. » Wrong: « Il fallait 48 tours. » (« 48 est la durée d'un tour. »), « Rien. » (« 192 tours de 48 s
  dureraient plus de 2 heures. »).
- **A meeting, or a sharing?** Two cards to carry to two hooks « ils se retrouvent » (a common multiple) and « on
  partage » (a common divisor): « Deux lampes s'allument toutes les 10 s et toutes les 24 s. » (meeting) ; « On coupe
  deux tiges de 56 cm et 84 cm en morceaux égaux, les plus longs possible. » (sharing). The world plays the answer: a
  piece cannot be longer than its rod; a meeting cannot come before the slower lamp.

**ÉCRIRE — the copy.** « Deux roues de 42 et 60 dents s'engrènent, repères face à face. Une dent passe chaque seconde.

1. Au bout de combien de secondes les repères se retrouvent-ils ? 2) Combien de tours chaque roue a-t-elle faits ? »

- « 42 = 2 × 3 × 7 et 60 = 2² × 3 × 5, donc 2² × 3 × 5 × 7 = [[420]]. »
- « Les repères se retrouvent au bout de [[420]] s, soit [[7]] min. »
- « La petite roue a fait [[10]] tours, la grande [[7]] tours. »

## Place 4 — « Le calendrier » (`calendrier`, key `K.equipes`)

**The unknown:** the day: the count starts at day 1, not at day 0.

**The scene:** the great hall's wall calendar, days in rows of 7 (the days of the week above), and the old automata on
their stands. An old machine plays one day, then rests. Each has its coloured peg.

**VIVRE, goal 1 — « Un jour, puis repos ».** « Le magicien joue 1 jour, puis se repose 3 jours. » Both play on day 1. He
plants the magician's pegs: day 5, 9, 13. At day 4: « Le jour 4, il se repose encore : il a joué le jour 1, puis 3 jours
de repos. » After three right pegs the row completes itself. The line: « 1 jour + 3 jours : un cycle de 4 jours ». Then
the acrobat: 9 days of rest, a cycle of 10: day 11, 21. The two pegs fall on day 21: $1 + 20$.

**VIVRE, goal 2 — « Les trois ensemble ».** The dragon joins: 5 days of rest, a cycle of 6. « Quel jour les trois
joueront-ils ensemble ? » He types the day; the days pass, a page at a time. On day 21: « Le magicien et l'acrobate
jouent. Le dragon se repose. » On day 60: « Le jour 60, aucun ne joue : 60 jours APRÈS le jour 1, on est le jour… ».
On day 61: the three play. $60 = 2^2 \times 3 \times 5$.

**DIRE**

1. « Jouer 1 jour, puis se reposer 5 jours : tous les combien de jours l'automate rejoue-t-il ? » Right: « Tous les 6
   jours. » Wrong: « Tous les 5 jours. » (« Il faut compter aussi le jour où il joue. »), « Tous les 7 jours. »
   (« 1 + 5 ne fait pas 7. »).
2. « Les cycles sont 4 et 10, le plus petit multiple commun est 20. Pourquoi le jour 21 ? » Right: « On part du jour
   1 : 20 jours plus tard, c'est le jour 21. » Wrong: « Parce que 21 est un multiple commun. » (« 21 n'est ni un
   multiple de 4 ni un multiple de 10. »), « On ajoute un jour de repos. » (« Le repos est déjà dans le cycle. »).

**PRÉVOIR.** Rests of 11 and 13 days (cycles 12 and 14): he types the day; the calendar turns to HIS day, then to the
meeting (day 85). Cases dealt after it: rests 7 and 17 → day 73 ; 4 and 7 → day 41 ; 5 and 19 → day 61.

**VARIER**

- « Le jour 1 est un lundi. Quel jour de la semaine est le jour 21 ? » $20 = 2 \times 7 + 6$: a Sunday. He reads it on the
  calendar, then proves it.
- Nino writes « Repos 3 et 9 jours : $3 \times 9 = 27$, donc le jour 27. » « Que lui dis-tu ? » Right: « Il a oublié le
  jour où chacun joue : les cycles sont 4 et 10. » Wrong: « Il fallait ajouter : 3 + 9 = 12. » (« Le jour 12, le
  magicien se repose. »), « C'est juste. » (« Le jour 27, l'acrobate se repose. »).
- How many times has each played before the next meeting? From day 1 to day 60: 15, 6 and 10 times.

**ÉCRIRE — the copy.** « Trois automates jouent ensemble le jour 1. Ensuite, le premier se repose 6 jours, le deuxième
19 jours, le troisième 27 jours, et ainsi de suite. 1) Donne la durée de chaque cycle. 2) Quel jour joueront-ils de
nouveau tous les trois ? »

- « Les cycles durent 7, [[20]] et [[28]] jours. »
- « Le plus petit multiple commun est 2² × 5 × 7 = [[140]]. »
- « Ils joueront ensemble le jour [[141]]. »

## The windows — the four keys

| Key            | Formula                                                                 | Trap                                                      |
| -------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| `K.pilier`     | $48 = 12 \times 4$ and $48 = 16 \times 3$                               | the product is a common multiple, not always the smallest |
| `K.facteurs`   | $40 = 2^3 \times 5$, $48 = 2^4 \times 3$: $2^4 \times 3 \times 5 = 240$ | the smallest exponents give the PGCD                      |
| `K.rendezvous` | $160 = 20 \times 8 = 32 \times 5$                                       | 160 counts teeth, not turns                               |
| `K.equipes`    | $1 + 20 = 21$                                                           | the cycle is rest + 1 ; the day is the multiple + 1       |

Wording: take today's tablets (`world/story.js › TABLETS`) and `world/knowledge.js`, shortened to a card.

**Mistake families** (one repair sentence each): `somme` (adds the two rhythms), `produit` (multiplies without looking
for a smaller one), `pgcd` (takes the smallest exponents), `unite` (reads teeth or seconds as turns), `repos` (forgets
the day it plays), `jour-un` (counts from day 0), `partage` (takes a sharing for a meeting).

## The check-up — knowledge only, easy first, no clock, never evidence

« Lequel est un multiple de 9 ? » (54 ; wrong 49, 56) · « $2^2 \times 3 \times 5$ vaut… » (60 ; wrong 30, 45) · « La
décomposition de 48 » ($2^4 \times 3$ ; wrong $6 \times 8$, $2^3 \times 3$) · « PGCD(21 ; 49) » (7 ; wrong 3, 147) ·
« 75 minutes, c'est… » (1 h 15 ; wrong 1 h 25, 7 h 05). Topics: « Multiples et diviseurs » (a name: the 4e lesson is
not built), « Décomposer en facteurs premiers » and « Trouver le PGCD » (links).

## The last round

1. **The parcel run — five questions:** the smallest common multiple of 4 and 14 (28 ; wrong 56, 2) · of 9 and 30 (90 ;
   wrong 270, 39) · of $2^3 \times 5$ and $2^2 \times 7$ ($2^3 \times 5 \times 7$ ; wrong $2^2$, $2^5 \times 5 \times 7$) ·
   wheels of 10 and 45 teeth: turns of the small one (9 ; wrong 90, 2) · rests of 4 and 6 days: the next day together
   (36 ; wrong 35, 25).
2. **The sort — four notebooks**, two trays (« un multiple commun », « un diviseur commun »): lamps every 10 s and every
   24 s (multiple, 120) · 72 pearls and 96 rings in identical bags, as many bags as possible (divisor, 24) · friezes of
   35 cm and 42 cm on one canvas (multiple, 210) · rods of 56 cm and 84 cm cut in equal pieces, the longest possible
   (divisor, 28).
3. **The opening problem as a brevet copy:** « Le coq chante toutes les 24 min, le tambour joue toutes les 32 min. Ils
   ont joué ensemble à 10 h. 1) Décompose 24 et 32. 2) Dans combien de minutes joueront-ils de nouveau ensemble ? 3) À
   quelle heure ? »

   - « 24 = 2³ × 3 et 32 = 2^[[5]] »
   - « Le plus petit multiple commun est [[96]]. »
   - « [[96]] min = 1 h [[36]] min : ils joueront ensemble à [[11 h 36|10 h 56|22 h 48]]. »

**End card:** his opening answer beside the proved one, « À 11 h 36 ».

## The numbers — all recomputed

Smallest common multiples: 24, 32 → 96 (4 and 3 times) · 12, 16 → 48 · 14, 21 → 42 · 9, 21 → 63 · 15, 25 → 75 ·
7, 28 → 28 · 7, 11 → 77 · 18, 45 → 90 (5, 2) · 30, 50 → 150 (5, 3) · 36, 120 → 360 (10, 3) · 45, 54 → 270 (6, 5) ·
28, 49 → 196 (7, 4) · 22, 77 → 154 (7, 2) · 13, 20 → 260 · 63, 105 → 315 (5, 3 ; PGCD 21) · 40, 48 → 240 (6, 5) ·
126, 140 → 1 260 (10, 9) · 14, 35 → 70 (5, 2) · 20, 32 → 160 (8, 5) · 21, 28 → 84 (4, 3) · 16, 28 → 112 (7, 4) ·
12, 42 → 84 (7, 2) · 18, 42 → 126 (7, 3) · 48, 64 → 192 (4, 3) · 42, 60 → 420 (10, 7) · 4, 10 → 20 (5, 2) ·
4, 10, 6 → 60 (15, 6, 10) · 12, 14 → 84 · 8, 18 → 72 · 5, 8 → 40 · 6, 20 → 60 · 7, 20, 28 → 140 (20, 7, 5) ·
4, 14 → 28 · 9, 30 → 90 · 40, 28 → 280 · 10, 45 → 90 (9, 2) · 5, 7 → 35 · 10, 24 → 120 · 35, 42 → 210.

Durations and days: 96 min = 1 h 36 ; 24 × 32 = 768 min = 12 h 48, so 22 h 48 ; 192 s = 3 min 12 s ; 420 s = 7 min ;
20 = 2 × 7 + 6. PGCD: 72, 96 → 24 ; 56, 84 → 28 ; 21, 49 → 7.

**Collisions (D12).** A script compared every pair above (both numbers ≥ 10) with the lesson's bank, its class test, its
class board and the three other stories of the chapter, as they were on 2026-12-11 (two of them were still being
corrected): none is taken. `world/story.test.js` must read the same sources again; a pair that collides at the build is
replaced, and the replacement written here.

## The voice

As in the chapter's lessons: `spoken` on `kit2d/spokenMath.js`; never a question's options; every spoken sentence on
screen; `--count` first, later passes with `--missing`. The music box and the gears need real CC0 recordings (a drum, a
small bell, a ratchet), one `SOURCES.md`.

## The walk — `apps/web/e2e/automata-museum.mjs`, 1366×768

On the model of `honey-harvest.mjs`: real mouse gestures (the punch, the prime cards, the crank, the pegs); a wrong try
first in each place; the prediction run then a new case dealt; each copy with one wrong hole, then right; no formula
wider than its card; the map as a teacher and as a student; a place left by the map says nothing more; the last round
and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/automataMuseum/` (`AutomataMuseum.jsx`, `engine.js`, `art.js`,
  `field.js` — the tape, the canvas, the wheels, the calendar and their arithmetic —, `automataMuseum.css`,
  `automataMuseum.test.js`, `places/common.js`, `places/musique.js`, `places/toile.js`, `places/roues.js`,
  `places/calendrier.js`), prefix `am`, on `kit2d/place.js › placeKit`.
- Lesson: `world/story.js` becomes the kit2d STORY, `world/voice.js`, `deck.js`, `deck.test.js`, the pack on
  `automata-museum`. `board/`, `practice.js`, `sitting.js`, `evidence.js`, `knowledge.js` stay, their texts corrected
  where they name the old harbour; `boardAsk: 'bridge'` stays on the lesson object. Today's road (`world/places.js` on
  `tunable-world`) and the older one leave with their tests once nothing reads them.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- `divisor-isles` then has no lesson: list what still reads it before deleting anything, and report it.

## The risks

1. **The wheels must mesh exactly**: same pitch, teeth in the gaps at every angle, marks exactly face to face at the
   meeting only. A test recomputes the angles.
2. **The tape of 100 notches in 900 px** leaves 9 px a notch: the punch must snap, and its number be read big above it.
3. **Place 4, day 60 or 61**: the world must let him be wrong by one and SHOW the day, not explain it.
4. **Two ways to say « ensemble »**: at the start (0, or day 1) they are together too. Every question says « de nouveau »
   or « pour la première fois après le départ ».
5. **PGCD and common multiple side by side** (place 2 and the sort): the PGCD is the chapter's second lesson; here it
   is recognised, never recomputed.

## Built as (2026-12-11) — what changed from this page

Numbers replaced at the build, each because a test refused the first one (`world/story.test.js` reads the bank, the
class test, the board and the chapter's other stories; the sibling stories' and boards' tests read this story too):

- Place 1: the first prediction 14 and 21 → **12 and 21** (84); the copy's birds → **32 s and 80 s** (160 s: 128 and 160
  in the multiples of 32).
- Place 3: the notes → lamps of **6 s and 14 s**, rods of **39 cm and 65 cm** (PGCD 13); the rods' wrong reason rewritten.
- Place 4: the first prediction 11 and 13 → **13 and 15** (day 113); the dragon rests **11 days**, not 5 (cycles 4, 10,
  12 → day 61; counts to day 60: 15, 6 and 5 times) — 3 and 5 is a pair of the class test.
- The windows' exams: K1 **12 and 28** (84), K3 wheels of **16 and 20** teeth (80: 5 turns and 4 turns).
- The last round: rests **3 and 8** days (day 37), wheels of **15 and 36** teeth (12 turns of the small one); the
  pearls' wrong choice is « Le plus petit nombre, 72 sachets ».
- Predictions play only HIS value; the module of the gears is `[]` (the calendar marks module 3, it needs both keys).

Not built from this page: the real CC0 recordings (a drum, a small bell, a ratchet) — the world plays kit2d's shared
effects. The kind `rhythm` of `tunable-world` and the `divisor-isles` walk library (`e2e/lib/lessonWalk/walkwayStory.mjs`,
`crewsExperiments.mjs`) are read by no lesson any more; they are left in place for the main session to decide.
