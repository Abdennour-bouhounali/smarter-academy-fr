# 2D design — `boucles-et-conditions` on its own world « Le club de tennis » (`tennis-club`)

**Status:** designed on 2026-12-12 by a design agent, from a brief of the main session. Not validated by the founder.
No code written. Every number below was recomputed by a script the same day
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/boucles-et-conditions-check.mjs`, a scratch file: a small block
interpreter — variables, « répéter … fois », « répéter jusqu'à » tested BEFORE each turn, « si / sinon », a ball machine
with a basket that can run empty, a seeded random generator — that runs every programme of this page and ends on « every
line ok »). The same script checks the page's number pairs against every story of the tree and the 3e class tests (49
groups: none collides) and the official `scripts/lesson-bank-numbers.mjs` was run on them too (see « Collisions »).
`world/story.test.js` must recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:**
`multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`, a world built from a design page) and
`frequence-et-probabilite` (this lesson's prerequisite, for its launcher of a thousand throws: place 3 must not copy
it, see the no-copy table). A new world: `npm run world2d:new -- --lesson boucles-et-conditions --world tennis-club
--name "Le club de tennis"`.

**The chapter.** Unit 10 « Programmer : blocs, boucles et scripts » (`programmer-avec-des-blocs`): « Le robot traceur »
(`programmer-des-blocs-personnalises`, `marking-robot`), this lesson, « La game jam » (`scripts-en-parallele`,
`game-jam`), all three designed the same day. No bank, no class test, no pack, no DZ row: nothing to port.

## The brief — each skill and where it is taught

| Learning point                                                                       | Key (new id)            | Place                               |
| ------------------------------------------------------------------------------------ | ----------------------- | ----------------------------------- |
| P1 — a loop « répéter jusqu'à … » that stops when a condition becomes true           | `repeter-jusqu-a`       | 1. Le court n° 4 (module 1)         |
| P2 — combine « répéter … fois », « répéter jusqu'à » and « si » (movement, calculation) | `boucles-et-si`      | 2. La halle couverte (module 2)     |
| P3 — simulate a random experiment that counts its outcomes                           | `simuler-et-compter`    | 3. Le tableau du tournoi (module 3) |
| P4 — test a programme and correct the instruction that gives a wrong result          | `tester-et-corriger`    | 4. L'atelier du réparateur (module 4) |

Programme item 3e.m5.r03. Four points, four places (P4 is a skill of its own — reading a run to find ONE faulty block —
not a beat: it gets its place, open question 2). `world/journey.js › KEYS = ['repeter-jusqu-a', 'boucles-et-si',
'simuler-et-compter', 'tester-et-corriger']`, `MODULE_KEYS = { 1: [K1], 2: [K1, K2], 3: [K2, K3], 4: [K2, K4] }`, as
`pointPrerequisites` says (P3 also needs `3e_frequence-et-probabilite_P1`: its check-up question 5).

**Texts for `lesson.blueprint.mjs` (`flat` part):**

- description: « Au club de tennis, programmer la machine lance-balles et le tableau des scores : une boucle qui
  s'arrête toute seule, des boucles et des « si » ensemble, une simulation qui compte, et un programme qu'on teste pour
  le corriger. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : une variable, une comparaison vraie ou fausse, « si …
  alors … sinon », une fréquence. »
- module 1 « Le court n° 4 » — « La machine lance jusqu'à ce que… : écrire la condition qui l'arrête au bon moment. »
  — action « J'écris la condition ».
- module 2 « La halle couverte » — « Une machine qui balaie le court et un tableau qui compte les points : des boucles
  et des « si », chacun à sa place. » — action « Je place le si ».
- module 3 « Le tableau du tournoi » — « Simuler mille balles de l'adversaire et compter ses revers. » — action « Je
  pose le compteur ».
- module 4 « L'atelier du réparateur » — « Le programme se trompe : le dérouler pas à pas et changer la bonne
  instruction. » — action « Je trouve le bloc fautif ».

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                               | Lived in                                         | Stated in |
| ------------------------------------------------------------------------- | ------------------------------------------------ | --------- |
| « répéter jusqu'à » stops when its condition becomes TRUE; tested before each turn | place 1, goals 1–2 (Malik's returns, the speed ramp) | window 1 |
| « = » may never become true; « > » catches the value that jumps           | opening, place 1 (« = 79 »), place 4 (the trap)  | window 1  |
| a « si » inside a loop is tested at every turn                            | place 2, goal 1 (the sweep)                      | window 2  |
| loops inside loops (« répéter 3 fois » around « jusqu'à »)                | place 2, goal 2 (the mini-set)                   | window 2  |
| a counter: « mettre à 0 » before the loop, « ajouter 1 » in the « si »    | place 3, goal 1                                  | window 3  |
| a simulated frequency approaches the probability as the number grows      | place 3, goal 2 (65, 850, 8500 balls)            | window 3  |
| test with a case whose result is known, step by step, change ONE block    | place 4                                          | window 4  |

**Words.** Before window 1: « machine », « balle », « panier », « variable », « condition », « vrai », « faux »
(said of a condition only, never of his answer), « tour ». Born in window 1: « boucle jusqu'à », « condition d'arrêt ».
Born in window 2: « imbriquer ». Born in window 3: « compteur », « simulation ». Born in window 4: « tester »,
« instruction fautive », « trace ». The guard of `story.test.js` keeps these lists.

**The no-copy table (A4):**

| Place                     | Unknown                          | Gesture                                                       | Object                           |
| ------------------------- | -------------------------------- | ------------------------------------------------------------- | -------------------------------- |
| 1. Le court n° 4          | the STOP (the condition)          | a hexagon dragged into the « jusqu'à » mouth, its comparator chosen, its number typed | the ball machine, its speed ramp |
| 2. La halle couverte      | the PLACE of a block (inside / outside, si / sinon) | blocks dropped into the mouths of « si », « sinon », and of the loops | the sweeping machine, the scoreboard |
| 3. Le tableau du tournoi  | the COUNT (the counter)           | « mettre à 0 » and « ajouter 1 » placed, then batches run and read | the simulation board, the bar of the frequency |
| 4. L'atelier du réparateur | the FAULT (one block)            | the runner stepped, the trace table read, the faulty block tapped and changed | the machine on the bench, its trace |

No two rows share an unknown or a gesture, and none with the chapter's two other worlds (the robot: seams cut, a
stack under a hat, a mouth wrapped with its count; the game jam: a time bar scrubbed, a sensor plugged, message
ropes tied, keys plugged onto hats). `frequence-et-probabilite`'s launcher shows the frequency of a given experiment;
here he WRITES the counter, and the place's unknown is where it goes.

## The story — its own, logical

The town's tennis club has a **programmable ball machine** (« la machine lance-balles »): it throws balls from a basket,
at a speed and to a place, from a programme of blocks on a tablet; and an **electronic scoreboard** the collège's coding
club programmes too. Coach Hélène Vidal trains the club's young players on Saturday; she asks the coding club for the
programmes.

- **Zéro** travels by the kit's ride (A20): the outdoor court n° 4 (place 1), the covered hall across the club's car
  park (place 2), the club house where the tournament board hangs (place 3), M. Benali's repair workshop in the next
  street (place 4). He stands at the court's side or by the bench, at his standing size, with the tablet; the court is
  seen from above at an angle and fills the screen (risk 4).
- **People:** Hélène Vidal (the coach), M. Benali (who repairs and services the machines), the players Malik and Jeanne,
  and Yanis of the coding club (the one whose mistakes are discussed). None is used in the chapter's two other worlds.
- **Tennis scores.** The scoreboard counts 0, 15, 30, 40, then « Jeu »: the board stores 50 for « Jeu » (« le tableau
  écrit Jeu quand le score vaut 50 »). In this lesson one player wins every point of a game (training), so no « égalité »
  is ever met (risk 6).
- No money, no brand, no bet: the tournament is a club tournament, the simulation is a training plan.

**Used elsewhere, so not here:** everything listed in the chapter's first page (deliveries, food truck, …, bowling,
taxis), the line-marking robot and its city-stade, the game jam. A table-tennis club appears in one line of
`notion-de-fonction`'s blueprint (a fee), and squash in `antecedent-par-le-calcul`'s board: neither is a tennis court,
a ball machine or a scoreboard.

## The opening question

**Asked at the start, by instinct** (at the club's gate, Hélène's notice « Séance du samedi »): the machine's programme,
five blocks — mettre balles à 0 ; répéter jusqu'à balles = 27 [lancer 2 balles ; ajouter 2 à balles] — and its basket,
« 58 balles ». « Hélène veut 27 balles pour Malik. Combien la machine va-t-elle en lancer ? » Answers (shuffled):
« 27 balles », « 26 balles » (stops one turn early), « les 58 balles du panier ». Nothing is judged.

**Proved at the end** as a brevet copy (the last round, part 3): « balles » takes 0, 2, 4, …, 26, 28: never 27, so the
condition is never true (P1) and the machine throws until the basket is empty: 58 balls, and its 30th turn finds the
basket empty; tested with a known case and corrected with « balles > 26 » (P4): 28 balls in 14 turns. 27 and 58 appear
nowhere else in the lesson. `hook.proved`: « $0, 2, \ldots, 26, 28$ : jamais $27$ ».

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (pale clay or pale blue court,
  white lines, pale wood), shapes and blocks in the brand blue; HIS blocks and answers in the kit's colour for his
  answers.
- The formula line is at the top, centred, in KaTeX; it grows with what he does (« $37, 44, \ldots, 79$ »,
  « $8 \times 0{,}4 = 3{,}2$ »). A card is four lines at most.
- **Real blocks, French Scratch 3 wording** (`kit2d` code verbs, risk 1): orange « contrôle » mouths (« répéter … fois »,
  « répéter jusqu'à ⬡ », « si ⬡ alors », « si ⬡ alors … sinon »), green hexagons (« ☐ > ☐ », « ☐ = ☐ », « ☐ < ☐ »,
  « nombre aléatoire entre 1 et 5 »), orange-dark « variables » (« mettre … à », « ajouter … à »), blue « machine »
  blocks (« lancer », « lancer à vitesse ☐ », « viser x = ☐ »). Every block at least 44 px high.
- **The world runs what he built, visibly:** the machine throws ball after ball, each ball flies to where the programme
  says; the variables are shown in their orange readouts, updated at each block; the block running lights. ▶ ⏭ ⏮ and a
  speed ×1 / ×4 (the runner, `h.runner`). The verdict is the run.
- **The court is exact:** 23,77 m × 10,97 m (doubles), singles 8,23 m wide, drawn at one scale with its ruler; a ball's
  landing point is computed, never placed by eye.
- A number is typed; a comparator is chosen in a row of three (`h.choiceRow`, shuffled); a drag snaps (a hexagon into a
  hexagon slot, a block into a mouth), tap-tap alternative. A wrong answer keeps HIS programme, says what is wrong with
  HIS choice, never the right one, never « faux » (a CONDITION may be « fausse »: that is its value, not a verdict). A
  prediction is run, then a new case is dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole.** A final answer stays at least 2,5 s on screen.
- One unknown per place: the STOP, the PLACE of a block, the COUNT, the FAULT.

## Place 1 — « Le court n° 4 » (`court`, module 1, key `repeter-jusqu-a`)

**The unknown:** the stop — the condition that makes the loop end at the right moment.

**Arrival:** the ride's arrival sign at the club; Zéro walks onto court n° 4 and stands by the net post, bottom left.

**The scene and its budget.** The formula line, y 0–56. The court seen from above at 24 px/m (23,77 m: 570 px, along the
scene; 10,97 m: 263 px), y 70–340; the machine at the far baseline, Malik at the near one. The code area below
(y 370–700): the programme, its hexagon slot empty and pulsing, the palette of hexagons, the variable readouts.

**Objects and gestures (A6):** **the hexagon slot of « répéter jusqu'à »** — a condition dragged in (`h.slots`); **the
condition's comparator** — chosen in its row « < · = · > » (`h.choiceRow`); **its number** — typed; **▶** — the machine
runs; each ball is drawn with its speed on its trail.

**VIVRE, goal 1 — « Jusqu'à 4 bons retours » (the first mission: one clear gesture).** Played first: Hélène's old
programme « répéter 10 fois [lancer] »: the machine throws 10 balls while Malik's returns go in, out, in, in, out, in…;
after the fourth good one he keeps on returning for nothing. Hélène: « Je veux qu'elle s'arrête après son 4e bon
retour. » One handle on screen: the hexagon « bons retours = ☐ », beside the « répéter jusqu'à » mouth (a dotted arrow,
once). He drops it, types 4: ▶ — the machine stops after ball 6, the 4th good return (the line writes « balle 6 : 4 bons
retours »). Typed 3 or 5, the machine stops at HIS 3rd or 5th; Hélène: « Elle s'est arrêtée après le 3e bon retour. »

**VIVRE, goal 2 — « La rampe de vitesse ».** Hélène wants balls faster and faster: mettre vitesse à 37 ; répéter jusqu'à
⬡ [lancer à vitesse (vitesse) ; ajouter 7 à vitesse]. « La dernière balle doit partir à 79 km/h. » He builds the
condition: comparator and number.

- « vitesse > 79 »: 7 balls, 37, 44, 51, 58, 65, 72, 79; « vitesse » ends at 86 (the readout says it). The line writes
  « $37, 44, \ldots, 79$ ».
- « vitesse = 79 »: 6 balls, the last at 72 — « Quand vitesse vaut 79, la condition est vraie AVANT le tour : la balle
  de 79 n'est pas lancée. »
- « vitesse < 79 » (Yanis's try): 0 balls — « Au départ, vitesse vaut 37 : 37 < 79 est vrai, la boucle s'arrête avant
  le premier tour. »
- Any other « > » number: the run shows HIS last ball (« vitesse > 72 »: after 72 the variable is 79, the
  condition is true, 6 balls — « Ta dernière balle part à 72 km/h. »).

**DIRE**

1. « Une boucle « répéter jusqu'à » s'arrête… » Right: « dès que sa condition est vraie, testée avant chaque tour. »
   Wrong: « quand sa condition est fausse » (« Avec vitesse < 79, la condition était vraie dès le départ : zéro
   balle. »), « après le tour où la condition devient vraie » (« Avec vitesse = 79, la balle de 79 n'est pas partie. »).
2. « Pourquoi « > 79 » plutôt que « = 79 » ici ? » Right: « Pour que la balle de 79 parte, la boucle doit s'arrêter
   quand vitesse vaut 86. » Wrong: « « = » ne marche jamais » (« Avec = 79, la machine s'est bien arrêtée, après 72. »),
   « « > » lance une balle de plus que demandé » (« Avec > 79, la dernière balle est partie à 79. »).

**PRÉVOIR.** A ramp is dealt; first by eye: « Combien de balles ? » (typed); then ▶. Cases: start 34, +5, jusqu'à
vitesse > 74 → 9 · start 52, +6, jusqu'à vitesse > 82 → 6 · start 38, +8, jusqu'à vitesse > 86 → 7.

**VARIER**

- **The reverse.** Jeanne wants exactly 10 balls, from 26 km/h, +5 each: « Écris la condition. » « vitesse > L » with L
  from 71 to 75 works, and so does « vitesse = 76 »; the last ball leaves at 71. His condition is run and the ten balls
  counted.
- **The trap — the start already past.** Hélène starts the ramp at 82 with « jusqu'à vitesse > 79 »: 0 balls. « La
  condition est testée avant le premier tour : 82 > 79 est déjà vrai. »
- **Yanis's mistake — family `condition-inverse`.** « Je veux que la machine lance TANT QUE vitesse < 79 : j'écris
  jusqu'à vitesse < 79. » « Qu'a fait Yanis ? » Right: « Il a écrit la condition pour continuer, pas celle pour
  s'arrêter. » Wrong: « Il a oublié d'ajouter 7. » (« Ajouter 7 est dans sa boucle ; la boucle n'a jamais tourné. »),
  « Il fallait 80. » (« Avec < 80, il y aurait aussi zéro balle. »).

**ÉCRIRE — the copy.** « La machine exécute : mettre vitesse à 44 ; répéter jusqu'à vitesse > 84 [lancer à vitesse ;
ajouter 5 à vitesse]. 1) Écris les quatre premières vitesses. 2) Combien de balles sont lancées ? Que vaut vitesse à la
fin ? 3) Avec « jusqu'à vitesse = 84 », combien de balles ? »

- « $44$ ; [[49]] ; [[54]] ; [[59]] »
- « [[9]] balles ; à la fin vitesse vaut [[89]]. »
- « Avec « = 84 » : [[8]] balles. »

## Place 2 — « La halle couverte » (`halle`, module 2, key `boucles-et-si`)

**The unknown:** the place of a block — inside or outside a loop, in « si » or in « sinon ».

**Arrival:** the ride's arrival sign at the covered hall; Zéro walks in and stands by the side netting.

**The scene and its budget.** The formula line, y 0–56. Goal 1: the court from above, its WIDTH across the scene at
60 px/m (10,97 m: 658 px; the singles lines at ±4,115 m, the doubles alleys outside), only the half court where the balls
land, y 70–330; the machine at the far baseline turns to aim at « x » (metres from the centre line). The code below.
Goal 2: the scoreboard on the hall's wall (a large panel, 600 × 220 px) and its programme.

**Objects and gestures (A6):** **the mouths** of « répéter … fois », « répéter jusqu'à », « si … alors », and the two
mouths of « si … sinon » — a block dragged from the palette or from another mouth is dropped into a mouth (`h.blocks`),
or between two blocks; **▶**; the landing marks of the balls (each ball leaves a mark; marks outside the singles lines
are drawn on the alley, the line « dehors » beside them).

**VIVRE, goal 1 — « Le balayage » (the first mission: one clear gesture).** Played first: M. Benali's sweep, without the
« si »: mettre x à −2,8 ; répéter jusqu'à balles = 12 [répéter 2 fois [lancer vers x] ; ajouter 1,4 à x]. ▶: balls land
at −2,8, −2,8, −1,4, −1,4, 0, 0, 1,4, 1,4, 2,8, 2,8, then 4,2, 4,2 — in the doubles alley, outside the singles court
(the alley glows). Hélène: « En simple, la balle doit revenir à gauche après la droite. » One handle: the block « si x >
2,8 alors [mettre x à −2,8] », in the palette (a dotted arrow, once).

- Dropped at the end of the « jusqu'à » mouth: the aims go −2,8, −1,4, 0, 1,4, 2,8, then −2,8: all twelve balls in the
  singles court. The line writes « $-2{,}8 \to -1{,}4 \to 0 \to 1{,}4 \to 2{,}8 \to -2{,}8$ ».
- Dropped after the loop (Jeanne's try): the same run as without it — « Ton « si » est après la boucle : il n'est testé
  qu'une fois, quand les 12 balles sont parties. » (the readout shows x = −2,8 only at the end).
- Dropped inside « répéter 2 fois »: the same twelve landing points, but the « si » is tested twice as often; the world
  accepts it and says so: « Testé à chaque balle : ça marche aussi, deux fois plus de tests. »

**VIVRE, goal 2 — « Le tableau des points ».** The scoreboard must count a game: « Pour chaque point gagné : si score <
30 alors ajouter 15 à score sinon ajouter 10 à score » — two blocks to drop into the mouths. Hélène plays four winning
points (the « point » button, or ▶):

- Right (15 in « si », 10 in « sinon »): 0, 15, 30, 40, 50 → « Jeu » in 4 points.
- Swapped: 0, 10, 20, 30, 45 — « Après ton premier point, le tableau affiche 10. »
- He then wraps it: répéter 3 fois [mettre score à 0 ; répéter jusqu'à score = 50 [le point]] — a mini-set of 3 games,
  12 points, the board writing « Jeu » three times. The line writes « $3 \times 4 = 12$ points ».

**DIRE**

1. « Un « si » placé dans une boucle… » Right: « est testé à chaque tour de la boucle. » Wrong: « est testé une fois,
   au début » (« Le balayage a remis x à −2,8 après la sixième visée, pas avant la première. »), « remplace la
   boucle » (« La boucle a lancé 12 balles ; le « si » a seulement remis x à gauche. »).
2. « Avec « si score ≤ 30 », que devient le tableau ? » Right: « Au 3e point, il ajoute 15 : il affiche 45. » Wrong:
   « Rien ne change » (« À 30, la condition ≤ 30 est vraie, < 30 était fausse. »), « Il affiche 40 plus tôt » (« Les deux
   premiers points font 15 et 30 dans les deux cas. »).

**PRÉVOIR.** A programme is dealt; first by eye, then ▶. Cases: x from −2, +1, « si x > 2 alors x à −2 », one ball per
aim: « Où tombe la 9e balle ? » → 1 · x from −4, +2, « si x > 4 alors x à −4 », two balls per aim: « la 11e ? » → −4 ·
the scoreboard after 3 winning points → 40.

**VARIER**

- **The reverse.** Jeanne's aims must be −4, −2, 0, 2, 4, then −4 again (one ball per aim): « Écris l'ajout et le seuil
  du « si ». » Step 2, and « si x > T » with $4 \le T < 6$; his values are run.
- **The trap — the « si » after the loop** (Jeanne's try of goal 1, family `si-hors-boucle`), met again on the
  scoreboard: the rule block put after « répéter jusqu'à score = 50 »: the loop never adds anything, it never stops —
  the runner stops it after 20 s, « score vaut toujours 0 : ton « si » n'est jamais atteint. »
- **Yanis's mistake — family `branches-inversees`.** His board shows 0, 10, 20, 30, 45. « Qu'a fait Yanis ? » Right:
  « Il a mis l'ajout de 15 dans « sinon » et celui de 10 dans « si ». » Wrong: « Il a écrit score > 30. » (« Avec > 30,
  le premier point ajouterait aussi 10, puis 10 et 10 : le tableau irait à 30 et ne finirait pas comme le sien. »),
  « Il a oublié de remettre score à 0. » (« Son tableau part bien de 0. »). He then swaps Yanis's two blocks.

**ÉCRIRE — the copy.** « Le tableau exécute, à chaque point gagné : si score < 30 alors ajouter 15 à score sinon ajouter
10 à score. Le score part de 0. 1) Que vaut score après 1 point ? après 2 points ? 2) Après 3 points ? 3) Avec « si
score ≤ 30 », que vaut score après 3 points ? »

- « Après 1 point : [[15]] ; après 2 points : [[30]]. »
- « Après 3 points : [[40]]. »
- « Avec ≤ 30 : [[45]]. »

## Place 3 — « Le tableau du tournoi » (`tournoi`, module 3, key `simuler-et-compter`)

**The unknown:** the count — the counter, where it starts and where it adds.

**Arrival:** the ride's arrival sign at the club house; Zéro walks in and stands by the board of the club tournament.

**The scene and its budget.** The formula line, y 0–56. Left (≈ 420 px): the court in small, the machine throwing the
simulated balls of Malik's next opponent, each landing on the backhand side (left, « revers ») or the forehand side
(« coup droit »); a counter readout. Right (≈ 520 px): the programme and, under it, the frequency bar (one bar from 0
to 1, 400 px, with its readout « revers ÷ balles »), and the batch buttons « 65 », « 850 », « 8500 » (`h.roll`).

**The experiment.** Hélène watched the opponent: she sends 2 balls out of 5 to the backhand. The machine plays her:
« nombre aléatoire entre 1 et 5 ≤ 2 » → to the backhand. Malik will practise his backhand on the balls it counts.

**Objects and gestures (A6):** **« mettre revers à 0 »** and **« ajouter 1 à revers »** — placed by drag (before,
inside the loop, inside « si », inside « sinon »); **the batch buttons** — run N balls (65 at ×1, 850 and 8500 fast,
drawn as a growing tally); **the bar** — read.

**VIVRE, goal 1 — « Compter les revers » (the first mission: one clear gesture).** The programme: répéter 65 fois
[si nombre aléatoire entre 1 et 5 ≤ 2 alors [lancer au revers] sinon [lancer au coup droit]], and the counter's two
blocks in the palette. One handle: « ajouter 1 à revers » (a dotted arrow, once).

- In « si », with « mettre revers à 0 » before the loop: after 65 balls the readout counts the backhands, the bar shows
  their frequency (near 0,4, different each run).
- In « sinon »: it counts the forehands — the bar sits near 0,6 — « Ton compteur ajoute 1 quand la balle va au coup
  droit. »
- « mettre revers à 0 » inside the loop: the counter shows 0 or 1 at the end — « Ton compteur repart de 0 à chaque
  balle. »

**VIVRE, goal 2 — « 65, 850, 8500 ».** Hélène: « Sur 65 vraies balles du dernier match, elle en a envoyé 26 au revers. »
He runs 850, then 8500 simulated balls: each run, the bar's readout gets closer to 0,4 (the line writes « $\dfrac{2}{5}
= 0{,}4$ » once he has run 8500). The tally shows « ≈ 340 » and « ≈ 3400 » as the expected marks on the bar's scale.
Malik runs 850 twice without « mettre revers à 0 »: the second readout is near 0,8 — « Le compteur a gardé les revers du
premier essai. »

**DIRE**

1. « Pour compter les revers, le compteur… » Right: « est mis à 0 avant la boucle, et augmente de 1 dans le « si »
   des revers. » Wrong: « est mis à 0 dans la boucle » (« Ton compteur finissait à 0 ou 1. »), « augmente de 1 à
   chaque tour » (« Il compterait toutes les balles : 65 sur 65. »).
2. « Avec beaucoup de balles simulées, la fréquence des revers… » Right: « se rapproche de la probabilité, 0,4. »
   Wrong: « vaut exactement 0,4 » (« Ton essai de 850 a donné une autre fréquence. »), « s'éloigne de 0,4 » (« Ton essai
   de 8500 est le plus proche de 0,4. »).

**PRÉVOIR.** A rule and a number of balls are dealt; first: « Combien de revers environ ? » (typed); then the batch.
Cases: probability $\dfrac{3}{8}$, 56 balls → about 21 · $\dfrac{1}{4}$, 28 balls → about 7 · $\dfrac{2}{5}$, 20 balls
→ about 8. The world shows the run's count beside HIS estimate and the expected value, and says « environ ».

**VARIER**

- **The reverse.** The second opponent sends 3 balls out of 4 to the backhand: « Écris la condition. » « nombre aléatoire
  entre 1 et 4 ≤ 3 » (or « < 4 »); his condition runs 8500 balls and the bar settles near 0,75.
- **The trap — « < 2 ».** Yanis writes « nombre aléatoire entre 1 et 5 < 2 »: the bar settles near 0,2. « Les nombres
  1 à 5 : seul 1 est < 2. » Then the other opponent, « entre 1 et 8 ≤ 3 » → 0,375.
- **Malik's mistake — family `compteur-non-remis-a-zero`.** His two runs of 850 without the reset. « Qu'a fait Malik ? »
  Right: « Il n'a pas remis le compteur à 0 avant le deuxième essai. » Wrong: « La machine envoie plus de revers. »
  (« La condition n'a pas changé : 2 sur 5. »), « Il a mal compté. » (« Le compteur a compté juste : les revers des deux
  essais. »).

**ÉCRIRE — the copy.** « Pour un autre adversaire, Hélène simule le service : répéter 80 fois [si nombre aléatoire entre
1 et 10 ≤ 7 alors ajouter 1 à premiers]. 1) Où place-t-on « mettre premiers à 0 » ? 2) Quelle est la probabilité
qu'un service soit compté ? 3) Combien de services comptés peut-on attendre environ ? »

- « « mettre premiers à 0 » se place [[avant la boucle|dans la boucle|dans le si]]. »
- « Probabilité : [[0,7]]. »
- « Environ [[56]] services. »

## Place 4 — « L'atelier du réparateur » (`atelier`, module 4, key `tester-et-corriger`)

**The unknown:** the fault — the ONE block that makes the result wrong.

**Arrival:** the ride's arrival sign at M. Benali's workshop; Zéro walks in and stands at the workbench.

**The scene and its budget.** The formula line, y 0–56. The workbench: the machine with a counted basket on the left
(≈ 360 px), the programme in the middle, the **trace table** on the right (one line per turn: the turn, each variable,
the condition « vraie / fausse »; 8 lines visible, the rest scrolled INSIDE the table by the runner, never the page).

**Objects and gestures (A6):** **the runner** — ⏭ one block, ▶ to the end, ⏮ reset, a scrub along the trace (`h.runner`);
**a block** — tapped (`h.tap`): it opens its options (another comparator, another number typed, another place) and he
commits ONE change (`h.ask`, `h.commit`); **the test case** — a basket count typed (the result must be known in
advance).

**VIVRE, goal 1 — « La balle fantôme » (the first mission: one clear gesture).** M. Benali: « La machine tousse une fois
à la fin de chaque panier. » The programme: mettre b à 65 ; répéter jusqu'à b < 0 [lancer ; ajouter −1 à b]. ▶ with
the 65 balls: 65 balls, then an empty launch (a cough, a puff of air), b ends at −1. One handle: ⏭ (a dotted arrow,
once). He steps the end: the trace shows the line « b = 0 · b < 0 fausse · lancer » — the empty launch. He taps « b < 0 »
and changes it; ▶ again: « b = 0 » gives 65 balls, no cough. His other fixes are run: « b < 1 » works too (the world
accepts it: « b < 1 et b = 0 arrêtent au même moment ici »); Yanis changes the start instead (mettre b à 64): 65 turns,
no cough, but the readout ends at −1 while the basket is empty — « Ton panier est vide et le compteur dit −1 : le
programme ne compte plus les balles. »

**VIVRE, goal 2 — « Les jeux comptés ».** The mini-set programme of place 2 with a counter « jeux »: the board shows
« Jeux : 12 » after three games. He tests with a known case (3 games), steps it, and finds « ajouter 1 à jeux » inside
the point loop: moved after it, the board shows 3. The line writes « 1 jeu = 4 points ; $3 \times 4 = 12$ ».

**DIRE**

1. « Pour trouver l'instruction fautive… » Right: « on lance le programme sur un cas dont on connaît le résultat, et on
   le suit pas à pas. » Wrong: « on change les blocs un par un jusqu'à ce que ça marche » (« Yanis a changé le départ : le
   panier se vide bien, et le compteur dit −1. »), « on relance plus vite » (« Plus vite, la toux est toujours là. »).
2. « Pourquoi la machine tousse-t-elle avec « b < 0 » ? » Right: « Quand b vaut 0, la condition est fausse : un tour de
   plus part avec un panier vide. » Wrong: « Le panier avait 64 balles. » (« Le panier en avait 65 : 65 balles sont
   parties. »), « « ajouter −1 » enlève deux balles. » (« La trace montre b qui baisse de 1 à chaque tour. »).

**PRÉVOIR.** A count-down is dealt; first by eye: « Combien de tours ? » (typed); then the runner. Cases: from 58, −2,
jusqu'à b = 0 → 29 · from 25, −3, jusqu'à b < 1 → 9 · from 35, −5, jusqu'à b < 0 → 8.

**VARIER**

- **The reverse.** M. Benali: « Avec un panier de 43, combien de lancers fait le programme qui tousse ? » 44 (43 balls
  and one empty); then « Écris la condition qui en fait 43 ». (Also the copy: the copy asks it in writing.)
- **The trap — « = » with a jump (family `egal-jamais-atteint`).** « jusqu'à balles = 22 » works when balls go 2 by 2
  (11 turns); Yanis's machine throws 3 at a time: balls 21 then 24, never 22, and the basket of 66 empties after 22
  turns. The trace shows it line by line. « Avec 3 balles par tour, balles ne vaut jamais 22. »
- **Yanis's mistake — family `ligne-fausse`.** He changed TWO blocks at once (the start AND the test) and the machine
  throws 64 balls: « Qu'a fait Yanis ? » Right: « Il a changé deux blocs ; un seul était fautif. » Wrong: « Il a mal
  compté le panier. » (« Le panier a 65 balles, la trace le montre. »), « La machine est usée. » (« Elle a fait exactement
  son programme. »).

**ÉCRIRE — the copy.** « Avec un panier de 43 balles, le programme est : mettre b à 43 ; répéter jusqu'à b < 0 [lancer ;
ajouter −1 à b]. 1) Combien de fois la machine lance-t-elle ? 2) Quelle instruction est fautive ? 3) Corrige-la et dis
combien de balles partent. »

- « La machine lance [[44]] fois. »
- « L'instruction fautive : [[répéter jusqu'à b < 0|mettre b à 43|ajouter −1 à b]]. »
- « Avec « jusqu'à b = 0 », [[43]] balles partent. »

## The windows — the four keys

Each window: icon, title, idea, formula, method (three lines), trap, « Au brevet », and on its larger right half the
BENCH, about 770 × 620 px, formula line on top, centred. A bench shows, it never marks him; it is never on the resume
tape.

| Key                  | Formula (top line)                                  | Trap                                             |
| -------------------- | --------------------------------------------------- | ------------------------------------------------ |
| `repeter-jusqu-a`    | $37, 44, \ldots, 79$ : la boucle s'arrête à $86 > 79$ | « = » that is never reached; a condition already true |
| `boucles-et-si`      | $0 \to 15 \to 30 \to 40 \to \text{Jeu}$             | the « si » outside the loop; branches swapped    |
| `simuler-et-compter` | $\dfrac{\text{revers}}{\text{balles}} \approx 0{,}4$ | the counter reset inside the loop, or never     |
| `tester-et-corriger` | « b = 0 · b < 0 fausse · lancer » (one line of the trace) | changing several blocks at once          |

**Window 1 — 🔁 « La boucle répéter jusqu'à ».** Idea: « « Répéter jusqu'à condition » teste la condition AVANT chaque
tour et s'arrête dès qu'elle est vraie. Si elle est vraie au départ, aucun tour ; si elle n'est jamais vraie, la boucle
ne s'arrête pas. » Method: 1. Écris la suite des valeurs de la variable. 2. Repère la première pour laquelle la
condition est vraie. 3. Les tours faits sont ceux d'avant. Au brevet: the copy of place 1.

**Bench 1 — « La rampe ».** Top, centred: the sequence of values, live, the stopping value circled. His hand: the start,
the step (positive or negative), the comparator, the number; the machine throws live, one ball per value. Cases: « > 79 »,
« = 79 », « < 79 », « Déjà vrai » (start 82), « Jamais vrai » (= 27, step 2: the bench stops at 50 turns and says « la
boucle ne s'arrêterait pas »). Quests: « Exactement 10 balles depuis 26 », « Une rampe qui descend de 88 par −6 jusqu'à
moins de 47 » (7 balls: 88, 82, 76, 70, 64, 58, 52).

**Window 2 — 🧩 « Boucles et si ensemble ».** Idea: « Un « si » dans une boucle est testé à chaque tour. Une boucle
peut en contenir une autre : la boucle intérieure fait tous ses tours à chaque tour de l'extérieure. » Method: 1. Dis ce
qui se fait à chaque tour. 2. Mets le « si » là où il doit être testé. 3. Suis une variable sur quelques tours pour
vérifier. Trap: « Un « si » après la boucle n'est testé qu'une fois. » Au brevet: the copy of place 2.

**Bench 2 — « Le tableau et la machine ».** Top, centred: the values of the watched variable, live. His hand: the blocks
dragged in and out of the mouths of a programme with two loops and a « si / sinon »; the court and the scoreboard both
run it. Cases: « Le balayage », « Le si après la boucle », « Branches inversées », « Le mini-set ». Quests: « Balaie de
−3,3 à 3,3 par pas de 1,1 » (seven aims), « Un set de 2 jeux : combien de points ? » (8).

**Window 3 — 🎲 « Simuler et compter ».** Idea: « Pour simuler une expérience, un nombre aléatoire choisit l'issue ; un
compteur, mis à 0 avant la boucle, augmente de 1 quand l'issue arrive. Sur beaucoup de tours, la fréquence se rapproche
de la probabilité. » Method: 1. Écris la condition qui a la bonne probabilité. 2. Place « mettre à 0 » avant, « ajouter
1 » dans le « si ». 3. Calcule compteur ÷ nombre de tours. Trap: « Un compteur remis à 0 dans la boucle, ou jamais :
il ne compte plus ce qu'on veut. » Au brevet: the copy of place 3.

**Bench 3 — « La simulation ».** Top, centred: $\dfrac{\text{compteur}}{N}$, live, beside the probability of HIS
condition. His hand: « nombre aléatoire entre 1 et ☐ », the comparator and its number, N typed (10 to 10 000), the
counter's two blocks; the bar fills live. Cases: « 2 sur 5 », « < 2 », « 3 sur 8 », « Sans remise à 0 ». Quests:
« Une condition de probabilité 0,75 », « Une issue de probabilité $\dfrac{1}{6}$ comme un dé ».

**Window 4 — 🔧 « Tester et corriger ».** Idea: « On teste un programme sur un cas dont on connaît le résultat. S'il se
trompe, on le suit pas à pas (la trace) jusqu'à la première ligne qui s'écarte, et on corrige UNE instruction. »
Method: 1. Choisis un cas simple au résultat connu. 2. Déroule-le pas à pas. 3. Change l'instruction de la première
ligne fausse, puis reteste. Trap: « Changer plusieurs blocs à la fois peut cacher l'erreur au lieu de la corriger. »
Au brevet: the copy of place 4.

**Bench 4 — « L'établi ».** Top, centred: the trace's current line. His hand: a faulty programme dealt (four of them),
the runner, one block changed at a time, a test case typed. Cases: « La toux » (< 0), « Les jeux à 12 », « = 22 par 3 »,
« Le départ changé » (64). Quest: « Fais tousser la machine exprès, puis répare-la. »

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens a
repair on HIS programme, A8): `condition-inverse` (writes the condition to go on — repair: the first test of the run
shown alone, « vraie : la boucle s'arrête »), `egal-jamais-atteint` (« = » on a value jumped over — repair: the values
written in a row, the target marked between two of them), `si-hors-boucle` (repair: ⏭ shows the « si » met once),
`branches-inversees`, `compteur-dans-boucle` (reset inside the loop — repair: the counter's readout at each turn),
`compteur-non-remis-a-zero`, `ligne-fausse` (several blocks changed). Repairs are designed for the first three and
`compteur-dans-boucle`; the others keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « mettre n à 14 ; répéter 3 fois [ajouter 4 à n]. n vaut ? » 26 ; wrong 18 (« La boucle tourne trois fois. »), 12
   (« n ne part pas de 0. »). Topic « Les variables dans un script » (4e, `variables-dans-un-script`, not built: a plain
   name).
2. « La condition 16 > 19 est… » « fausse » ; wrong « vraie » (« 16 est plus petit que 19. »). Topic « Comparer des
   nombres » (6e).
3. « si n > 10 alors dire « grand » sinon dire « petit ». Avec n = 10 ? » « petit » ; wrong « grand » (« 10 > 10 est
   faux : c'est « sinon » qui s'exécute. »). Topic « Si … alors … sinon » (4e, `conditions-si-alors`, not built: a
   plain name).
4. « On lance un dé équilibré. La probabilité d'obtenir 5 ou 6 ? » $\dfrac{1}{3}$ ; wrong $\dfrac{1}{6}$ (« Deux faces
   sur six conviennent. »), $\dfrac{5}{6}$ (« Ce sont les faces 5 et 6 seulement. »). Topic « Calculer une probabilité »
   (3e, `probabilite-une-epreuve`, built: a link).
5. « Sur 50 lancers, le 6 sort 9 fois. Sa fréquence ? » 0,18 ; wrong 0,9 (« $9 \div 10$ : il y a 50 lancers. »), 41
   (« $50 - 9$ : une fréquence est un quotient. »). Topic « Fréquence et probabilité » (3e, `frequence-et-probabilite`,
   built: a link).

## The last round

1. **The parcel run — five questions:** « mettre n à 5 ; répéter jusqu'à n > 55 [mettre n à n × 2]. n vaut à la fin ? »
   (80 ; wrong 40, 55) · « n vaut déjà 80 ; répéter jusqu'à n > 55 […] : combien de tours ? » (0 ; wrong 1, 2) · « si x < 0
   alors ajouter 3 à x sinon ajouter −3 à x ; avec x = −1 ? » (2 ; wrong −4, −1) · « nombre aléatoire entre 1 et 10 ≤ 7 :
   probabilité ? » (0,7 ; wrong 0,6, 7) · « Un compteur se met à 0… » (avant la boucle ; wrong dans la boucle, dans le si).
2. **The sort — four programmes**, two trays « s'arrête » / « ne s'arrête jamais »: from 11, +5, jusqu'à n = 31 (stops
   after 4 turns) · from 11, +4, jusqu'à n = 34 (never: 31, 35) · from 43, −6, jusqu'à n < 0 (stops after 8 turns) ·
   from 2, ×3, jusqu'à n = 44 (never: 18, 54). Each is run after the sort (« never » stopped by the runner at 50 turns).
3. **The opening problem as a brevet copy:** « La machine a un panier de 58 balles. Programme : mettre balles à 0 ;
   répéter jusqu'à balles = 27 [lancer 2 balles ; ajouter 2 à balles]. 1) Écris les valeurs de balles après chaque
   tour : la condition devient-elle vraie ? 2) Combien de balles la machine lance-t-elle ? 3) Corrige la condition pour
   qu'elle s'arrête dès que 27 balles sont dépassées ; combien de balles part-il alors ? »

   - « balles vaut 0, 2, 4, …, 26, [[28]] … : la condition est [[jamais vraie|vraie au 14e tour|vraie au 13e tour]]. »
   - « La machine lance les [[58]] balles du panier. »
   - « Avec « jusqu'à balles > 26 », [[28]] balles partent. »

**End card:** his opening answer beside the proved one, « 58 balles ».

## The numbers — all recomputed

Opening: 0, 2, …, 26, 28, never 27; basket 58 empties, the 30th turn finds it empty; fixed « > 26 »: 28 balls in 14
turns.

Place 1: returns in, out, in, in, out, in: the 4th good return is ball 6; « répéter 10 fois » 10 balls · ramp 37 +7:
« > 79 » 7 balls 37…79, variable 86; « = 79 » 6 balls, last 72; « < 79 » 0; « > 72 » 6 balls, last 72; start 82 « > 79 »
0 · predictions 34 +5 > 74 → 9; 52 +6 > 82 → 6; 38 +8 > 86 → 7 · reverse 26 +5, 10 balls: « > L », L = 71…75, or
« = 76 »; last 71 · copy 44 +5 > 84: 44, 49, 54, 59, …, 84: 9 balls, variable 89; « = 84 » 8.

Place 2: court 10,97 / 8,23 (half widths 5,485 / 4,115) · sweep −2,8 +1,4, reset > 2,8, two balls per aim, 12 balls:
−2,8 ×2, −1,4 ×2, 0 ×2, 1,4 ×2, 2,8 ×2, −2,8 ×2 · without the « si »: balls 11–12 at 4,2 (doubles alley) · Jeanne's
« si » after the loop: as without, x = −2,8 at the end · scoreboard « < 30 »: 0, 15, 30, 40, 50 (4 points); « ≤ 30 »: 0,
15, 30, 45; swapped: 0, 10, 20, 30, 45; mini-set 3 games, 12 points · predictions −2 +1 > 2, one per aim: 9th ball at 1;
−4 +2 > 4, two per aim: 11th at −4; 3 points → 40 · reverse step 2, $4 \le T < 6$ · copy 15, 30, 40; 45 · bench
2: −3,3 +1,1 → seven aims, −3,3 … 3,3; 2 games → 8 points.

Place 3: $p = \dfrac{2}{5} = 0{,}4$ (≤ 2 of 1…5); « < 2 » → 0,2; 1…8 ≤ 3 → 0,375; 1…4 ≤ 3 → 0,75; forehands 0,6 · 65 real
balls, 26 backhands; expected 340 of 850, 3400 of 8500 (the script's seeded runs: frequencies within 0,02 of 0,4 at 8500;
two runs of 850 without reset ≈ 0,8) · predictions $\dfrac{3}{8} \times 56 = 21$, $\dfrac{1}{4} \times 28 = 7$,
$\dfrac{2}{5} \times 20 = 8$ · copy ≤ 7 of 1…10 → 0,7, $80 \times 0{,}7 = 56$.

Place 4: basket 65, « b < 0 »: 65 balls + 1 empty launch, b ends at −1; « b = 0 »: 65, no cough; start 64: 65 turns, ends
−1 · « jeux » inside the point loop 12, outside 3 · trap « = 22 »: +2 → 11 turns; +3 → never (21, 24), the basket of 66
empty after 22 turns · predictions 58 −2 = 0 → 29; 25 −3 < 1 → 9; 35 −5 < 0 → 8 · copy 43 → 44 launches; fixed 43.

Bench 1: 88 −6 until < 47 → 88, 82, 76, 70, 64, 58, 52: 7 balls.

Check-up and last round: $14 + 3 \times 4 = 26$ (18, 12); 16 > 19 false; n = 10 → « petit »; $\dfrac{2}{6} =
\dfrac{1}{3}$; $9 \div 50 = 0{,}18$ · doubling 5, 10, 20, 40, 80 → 80; 0 turns from 80; −1 → 2; 0,7 · sort 11 +5 = 31
after 4; 11 +4 never 34; 43 −6 < 0 after 8; 2 ×3 never 44.

**Collisions (D12).** The script compared every pair of numbers ≥ 10, or with a decimal, that sit together on this page
(49 groups) with every story of the tree and every 3e class test: none collides. Against every 3e bank (35 banks, other
chapters): 15 pairs sit on a line of another chapter's bank — information only (D12 compares one chapter). The official
`node scripts/lesson-bank-numbers.mjs` cannot take this lesson's id (no bank yet), so it was run with
`frequence-et-probabilite`'s id — this lesson's prerequisite — on the 185 groups of the chapter's three pages: all
CLEAR (it first caught 48 ; 24 in that bank: the place 4 prediction moved to 58 → 29). **The tennis scores** 0, 15, 30,
40 are the game's own numbers: their 6 groups collide with other stories (15 ; 30 is everywhere) — kept as a stated
waiver (open question 1). No pair is shared with « Le robot traceur » or « La game jam » (compared by script; the pair
34 ; 17 was shared with the game jam and MOVED here). It MOVED also: the place 4 basket 34 → 58.
`world/story.test.js` must read the same sources again.

**Reserved for this lesson** (the chapter's two other lessons must not use them): 27 ; 58 ; 28 ; 14 (opening); 37 ; 7 ;
79 ; 86 ; 72 ; 82; 34 ; 74; 52 ; 82; 38 ; 86; 26 ; 71…76; 44 ; 84 ; 89; −2,8 ; 1,4 ; 4,2; 12 balls; 65 ; 26; 850 ; 340;
8500 ; 3400; 0,375; 56 ; 21; 28 ; 7; 20 ; 8; 80 ; 0,7 ; 56; 64 ; 65; 22 ; 66; 58 ; 29; 25 ; 9; 35 ; 8; 43 ; 44; 88 ; 47 ; 52; 3,3 ; 1,1;
5 ; 55 ; 80; 11 ; 31; 11 ; 34; 43 ; 6; 2 ; 44.

## The voice

Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never the options; every spoken sentence on
screen, ≤ 150 characters; a step waits for the sentence's end, only his gesture cuts it. `spoken` on
`kit2d/spokenMath.js`: « > » « plus grand que », « < » « plus petit que », « ≤ » « inférieur ou égal à », « = » in a
condition « égal à », « −2,8 » « moins 2 virgule 8 », « $\dfrac{2}{5}$ » « 2 sur 5 », a block read by its words
(« répéter jusqu'à vitesse plus grand que 79 »). « Jeu » is said « jeu ». Sentences on HIS numbers stay text. Run
`generate-voice.mjs --count` first and report the characters; then `--missing`. Sounds: real CC0 recordings in
`public/sounds/tennis-club/SOURCES.md` — a ball machine's thump, a ball bouncing on clay, a racket hit, a puff of air (the
empty launch), the scoreboard's beep, a workshop's ratchet — through `src/sound/service.js`; music « Quiet Study
Groove ».

## The walk — `apps/web/e2e/tennis-club.mjs`, 1366×768

Every gesture with the real mouse (a hexagon dropped into « jusqu'à », a comparator chosen, a number typed, a « si »
dropped inside then after a loop, two blocks into « si » / « sinon », the counter's blocks placed, a batch run, ⏭ along
the trace, a block tapped and changed); a wrong try first in each place (« = 79 », the « si » after the loop, the reset
inside the loop, changing the start instead of the test), asserting the right value is NOT on screen and HIS is; the
prediction run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its card;
`noCover`; the map as teacher and student; `E2E_RESUME=1` in each place; the last round and the end card. Count the
presses of the longest answer (« 0,375 » is never typed; « 3400 » is a bench readout; the longest typed: « 89 », two
keys, and the condition « > 75 »: one choice and two keys). Random runs are seeded in the walk (`?graine=`), never in
the student's game.

## The files

- World: `apps/web/src/lessons/common/gameworld/tennisClub/` (`TennisClub.jsx`, `engine.js` on `mountWorld2d`, `art.js`,
  `field.js` — pure: the block interpreter with « jusqu'à » tested before each turn, the machine with a counted basket and
  its empty launch, the landing points on an exact court, the scoreboard, the seeded generator for tests, the trace —,
  `labs.js` (`benchOf`: « La rampe », « Le tableau et la machine », « La simulation », « L'établi »), `tennisClub.css`
  (prefix `tc`), `tennisClub.test.js`, `places/common.js`, `places/court.js`, `places/halle.js`, `places/tournoi.js`,
  `places/atelier.js`), on `kit2d/place.js › placeKit`.
- Lesson: `apps/web/src/lessons/college/3e/algorithmique_programmation/programmer-avec-des-blocs/boucles-et-conditions/`:
  `lesson.blueprint.mjs` (texts above; `npm run lesson:build`), `world/story.js`, `world/story.test.js`,
  `world/voice.js`, `world/journey.js`, `deck.js`, `deck.test.js`, the pack on `tennis-club`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.

## The risks

1. **The `code/` gesture verbs** (`h.blocks`, `h.runner`, `h.slots` for hexagons) are not built (`kit2d/gestures/` has
   `core/`, `geom/`, `tracks/`): built once in the kit for the chapter, first.
2. **Four places, four keys.** Four places make the longest lesson of the chapter; if the founder prefers three, P4
   becomes the last beat of each place (VARIER's teammate is already a test-and-correct) and place 4 goes: open
   question 2. Default: four.
3. **« Répéter jusqu'à » is tested BEFORE each turn** in Scratch: the interpreter must do the same (the « < 79 » and
   « 82 » cases depend on it), and the window says it.
4. **A court seen from above, Zéro standing at its side**, at his standing size, never on the court; the balls are
   small (a loupe follows the last one). Check each place's first screenshot by eye.
5. **Randomness.** The student's runs are truly random; the frequencies are never asserted exactly in a copy (« environ »);
   tests and walks seed the generator. PRÉVOIR in place 3 judges HIS estimate against the expected value (± 15 %), not
   against the run.
6. **Tennis scoring.** 0-15-30-40-Jeu is stored as 50 for « Jeu »; the lesson never plays a deuce. If the founder
   wants deuce, the scoreboard needs a second « si »: a richer place 2 (Planned, not designed here).
7. **A loop that never stops** is shown by the runner stopping it (50 turns or 20 s) with a sentence, never by a frozen
   screen.
8. **Showing the right answer.** Running HIS programme shows his error; the trace shows lines, never the fix. In
   PRÉVOIR alone the world shows its own result, then deals a new case.
