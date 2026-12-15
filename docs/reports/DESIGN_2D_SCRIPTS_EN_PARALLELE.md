# 2D design — `scripts-en-parallele` on its own world « La game jam » (`game-jam`)

**Status:** designed on 2026-12-12 by a design agent, from a brief of the main session. Not validated by the founder.
No code written. Every number below was recomputed by a script the same day
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/scripts-en-parallele-check.mjs`, a scratch file: a frame-free
model of two Scratch scripts running together — a keeper that glides for ever, a ball that waits then glides, a touch
test between two centred costumes — that recomputes every case of this page and ends on « every line ok »). The same
script checks the page's number pairs against every story of the tree and the 3e class tests (70 groups: none collides),
and the official `scripts/lesson-bank-numbers.mjs` was run on them too (see « Collisions »). `world/story.test.js` must
recompute them again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:**
`multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`), the lessons moved to kit2d (`honeyHarvest/`,
`nestBoxes/`). A new world: `npm run world2d:new -- --lesson scripts-en-parallele --world game-jam --name "La game jam"`.

**The chapter.** Unit 10 « Programmer : blocs, boucles et scripts »: « Le robot traceur »
(`programmer-des-blocs-personnalises`, `marking-robot`), « Le club de tennis » (`boucles-et-conditions`,
`tennis-club`), and this lesson, the unit's last. No bank, no class test, no pack, no DZ row: nothing to port. The 4e
lesson `lutins-et-evenements` (« Déclencher un script par un événement ») is in the net, NOT built: a plain name here.

## The brief — each skill and where it is taught

| Learning point                                                           | Key (new id)                 | Place                                |
| ------------------------------------------------------------------------ | ---------------------------- | ------------------------------------ |
| P1 — several scripts that run in parallel                                | `scripts-en-parallele`       | 1. La médiathèque, vendredi (module 1) |
| P2 — an interaction between two sprites (one touches the other)          | `interaction-entre-lutins`   | 2. L'espace jeunes, samedi (module 2) |
| P3 — a small game with at least two sprites and scripts in parallel      | `petit-jeu`                  | 3. La salle des fêtes, dimanche (module 3) |

Programme item 3e.m5.r04. `world/journey.js › KEYS = ['scripts-en-parallele', 'interaction-entre-lutins',
'petit-jeu']`, `MODULE_KEYS = { 1: [K1], 2: [K1, K2], 3: [K2, K3] }`.

**Texts for `lesson.blueprint.mjs` (`flat` part):**

- description: « Un week-end de game jam à la médiathèque : faire vivre un gardien et un ballon en même temps, les
  faire réagir quand ils se touchent, puis finir un vrai petit jeu de tirs au but. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : un lutin et ses coordonnées, un événement qui lance un
  script, une boucle, « si … alors ». »
- module 1 « La médiathèque » — « Deux lutins, deux scripts, un seul drapeau : où est le gardien quand le ballon
  arrive ? » — action « Je règle l'attente ».
- module 2 « L'espace jeunes » — « Le ballon doit savoir s'il a touché le gardien, et le dire aux autres lutins. » —
  action « Je branche le capteur ».
- module 3 « La salle des fêtes » — « Le jeu de l'équipe, fini et joué : des touches pour viser et tirer, cinq tirs, un
  score. » — action « Je branche les touches ».

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                                  | Lived in                                         | Stated in |
| ---------------------------------------------------------------------------- | ------------------------------------------------ | --------- |
| scripts « en parallèle »: each sprite's script starts on the same event and runs at the same time | place 1, goal 1 (the ball's blocks moved under their own hat) | window 1 |
| blocks after « répéter indéfiniment » are never reached                      | place 1, goal 1 (Nathan's single script)         | window 1  |
| the instant: what one script is doing when the other does something          | place 1, goal 2 (the time bar)                   | window 1  |
| « touché [lutin] ? » is a condition tested at ONE moment                     | place 2, goal 1                                  | window 2  |
| a message « envoyer à tous » / « quand je reçois » makes another sprite react | place 2, goal 2 (the ropes)                     | window 2  |
| an event per key; a game = sprites + scripts + a score; « stop tout » / « stop ce script » | place 3                         | window 3  |

**Words.** Before window 1: « lutin », « script », « bloc », « drapeau vert », « glisser », « attendre », « x »,
« pas » (Scratch's unit), « costume ». Born in window 1: « en parallèle », « événement ». Born in window 2: « capteur »
(the touch test), « message », « interaction ». Born in window 3: « jeu », « boucle de jeu ». The guard of
`story.test.js` keeps these lists.

**The no-copy table (A4):**

| Place                   | Unknown                         | Gesture                                                       | Object                                |
| ----------------------- | ------------------------------- | ------------------------------------------------------------- | ------------------------------------- |
| 1. La médiathèque       | the INSTANT (when, in each script) | a stack moved under its own hat; the shared time bar scrubbed; the wait typed | the two sprites' scripts, the time bar |
| 2. L'espace jeunes      | the CONTACT (who touches whom, when) | the sensor « touché ? » plugged into a « si »; message ropes tied from « envoyer » to « quand je reçois » | the ball's script, the keeper, the scoreboard |
| 3. La salle des fêtes   | the CONTROLS (which event drives what) | key caps plugged onto event hats, then the game played with the real keys | the game, the keyboard, the five shots |

No two rows share an unknown or a gesture, and none with the chapter's two other worlds (the robot: seams cut, a stack
under « définir », a mouth with its count; the tennis club: a hexagon into « jusqu'à », blocks into « si / sinon »
mouths, a counter placed, a runner stepped). Place 1 moves a stack too, but under an EVENT hat to make it run in
parallel, not under « définir » to make a block: the hat and the unknown differ.

## The story — its own, logical

The town's **médiathèque** holds a weekend **game jam** for collégiens: teams of three make a small game in Scratch from
Friday evening to Sunday, then everybody plays everybody's games at the « salle des fêtes ». Zéro's team — Rose, Nathan
and Sami — makes « Tirs au but »: a keeper who moves from side to side, a ball the player aims and shoots. They draw the
keeper with Zéro's face (the team's joke, risk 3).

- **Zéro** travels by the kit's ride (A20): the médiathèque on Friday evening (place 1), the town's « espace jeunes »
  where the jam goes on on Saturday (place 2), the salle des fêtes on Sunday's playtest (place 3). He walks in and sits at
  the team's table, or stands at the playtest's screen, at his standing size; the screen of the laptop (the Scratch
  stage and the scripts) fills the scene (risk 4).
- **People:** Mme Lemoine (the médiathèque's digital workshop leader, who runs the jam), Rose, Nathan and Sami (Zéro's
  team; Nathan's mistakes are discussed). None is used in the chapter's two other worlds.
- No money, no brand (« Scratch » is named, as the brevet names it), no bet, no prize: the playtest ends on everybody's
  scores, said aloud.

**Used elsewhere, so not here:** everything listed in the chapter's first page, the line-marking robot, the tennis club.
A penalty game is not used anywhere in the tree (checked: no story of the tree speaks of a keeper or a penalty).

## The opening question

**Asked at the start, by instinct** (at the médiathèque's door, the jam's poster): another team's game, already made,
shown running, then paused at the start. Its keeper goes from $x = -78$ to $x = 78$ « en 2 secondes », then back, for
ever; its ball waits 4,5 s, then glides in 1 s to $x = 49$ at the keeper's height. The boxes of the two costumes are
drawn (the keeper 46 pas wide, the ball 18). « Le gardien arrêtera-t-il ce tir ? » Answers (shuffled): « Oui, il
l'arrête », « Non, il est trop à gauche », « Non, il est trop à droite ». Nothing is judged.

**Proved at the end** as a brevet copy (the last round, part 3): the two scripts start together on the green flag (P1);
the ball arrives at $4{,}5 + 1 = 5{,}5$ s; the keeper has made one return trip (4 s) and goes right again for 1,5 s, at
78 pas par seconde: $-78 + 78 \times 1{,}5 = 39$; the costumes touch when their centres are less than
$\dfrac{46 + 18}{2} = 32$ pas apart, and $|49 - 39| = 10$ (P2): the keeper saves it. 78, 4,5, 5,5, 49, 39 and 10 appear
nowhere else in the lesson. `hook.proved`: « $-78 + 78 \times 1{,}5 = 39$ et $49 - 39 = 10 < 32$ ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls. The laptop's screen fills the scene: on the
  left the Scratch-like STAGE (pale green pitch, a white goal line, the sprites drawn in the brand blue), on the right
  the sprites' list and the scripts. Decor around it pale (the médiathèque's pale wood, the espace jeunes' pale walls).
- **The stage uses Scratch's own coordinates** (x to the right, y up, in « pas »), scaled to the stage's width; a ruler
  « 50 pas » under it. The keeper's line is $y = 86$, the ball starts at $(0 ; -86)$.
- The formula line is at the top, centred, in KaTeX (« $1{,}8 + 1 = 2{,}8$ s », « $|23 - 44| = 21 < 32$ »). A card is
  four lines at most.
- **Real blocks, French Scratch 3 wording** (`kit2d` code verbs, risk 1): yellow « événements » hats (« quand le
  drapeau vert est cliqué », « quand la touche ☐ est pressée », « quand je reçois ☐ »), blue « mouvement »
  (« aller à x : ☐ y : ☐ », « glisser en ☐ secondes à x : ☐ y : ☐ », « ajouter ☐ à x »), orange « contrôle »
  (« attendre ☐ secondes », « répéter indéfiniment », « si ☐ alors / sinon », « stop ☐ »), light-blue « capteurs »
  (« touche le ☐ ? »), purple « apparence » (« dire ☐ »), « envoyer à tous ☐ ». Every block at least 44 px high.
- **Time is shown.** Under the stage, ONE time bar from 0 to 6 s (600 px), with a playhead per script (each sprite's
  colour), the block each script is running written at its playhead. The world runs HIS scripts in true parallel (the
  frame-free model: every position is computed from the time, never accumulated) and the bar is scrubbable
  (`h.scrub`): the sprites and the playheads follow the hand. ▶ runs at ×1; ⏮ resets.
- **Contact is exact:** two costumes touch when the distance of their centres along x is less than half the sum of their
  widths (they are at the same height when it is tested): $\dfrac{46 + 18}{2} = 32$ pas. The boxes are drawn dashed
  around the costumes when a test happens.
- A number is typed; a drag snaps (a stack under a hat, a sensor into a hexagon slot, a key cap onto a hat, a rope's
  end onto a « quand je reçois »), tap-tap alternative, handles ≥ 44 px. A wrong answer keeps HIS scripts and says what
  is wrong with HIS choice, never the right one, never « faux ». A prediction is run, then a new case is dealt. Choices
  are shuffled at display.
- **No line of a copy prints the answer of another hole.** A final answer stays at least 2,5 s on screen.
- One unknown per place: the INSTANT, the CONTACT, the CONTROLS.

## Place 1 — « La médiathèque » (`mediatheque`, module 1, key `scripts-en-parallele`)

**The unknown:** the instant — what one script is doing when the other one does something.

**Arrival:** the ride's arrival sign at the médiathèque, Friday evening; Zéro walks to the team's table.

**The scene and its budget.** The formula line, y 0–56. The stage (left, 480 × 360 px, y 80–440), the time bar under it
(y 470–520), the scripts (right, ≈ 440 × 600 px), the sprites' list (Gardien, Ballon) on top of them.

**The keeper's script (made by Rose):** quand le drapeau vert est cliqué ; aller à x : −63 y : 86 ; répéter indéfiniment
[glisser en 1,4 secondes à x : 63 y : 86 ; glisser en 1,4 secondes à x : −63 y : 86]. It moves at 90 pas par seconde and
comes back to −63 every 2,8 s.

**Objects and gestures (A6):** **a stack of blocks** — dragged from one script to another sprite, under a new hat
(the hats are in the palette); **the time bar** — scrubbed (`h.scrub`), or ▶; **the wait of « attendre ☐ secondes »** —
typed; **the sprites' list** — tapped to show that sprite's scripts.

**VIVRE, goal 1 — « Le ballon ne part pas » (the first mission: one clear gesture).** Played first: Nathan wrote
everything in the keeper's script: after « répéter indéfiniment », the ball's blocks (« aller à x : 0 y : −86 ;
attendre 1 secondes ; glisser en 1 secondes à x : 40 y : 86 » — he sends the ball with « envoyer », he thinks). ▶: the
keeper glides for ever, the ball never moves; on the time bar, the keeper's playhead runs, the ball's blocks are greyed.
Mme Lemoine: « Chaque lutin a ses propres scripts. » One handle: the ball's stack, glowing (a dotted arrow to the
Ballon in the sprites' list, once).

- He drags the stack onto the Ballon and under a « quand le drapeau vert est cliqué » hat. ▶: both move at once; the
  time bar shows two playheads side by side. The line writes « drapeau vert → Gardien ET Ballon ».
- Dropped without a hat: the stack stays grey — « Ce script n'a pas d'événement pour démarrer. »
- Dropped under « quand ce lutin est cliqué »: the ball waits until he clicks it, the keeper has already left — the world
  runs it and says « Ton ballon part quand on le clique, pas au drapeau. »

**VIVRE, goal 2 — « Le bon moment ».** Sami: « Pour tester, je veux que le ballon arrive quand le gardien est tout à
gauche. » The ball's script: aller à x : 0 y : −86 ; attendre ☐ secondes ; glisser en 1 secondes à x : 0 y : 86. He
scrubs the bar to find when the keeper is at −63 (0 s, 2,8 s, 5,6 s…) and types the wait. 1,8: the ball arrives at
$1{,}8 + 1 = 2{,}8$ s, the keeper at $x = -63$ — the line writes it. 2,8 (the instant itself): the ball LEAVES then and
arrives at 3,8 s, the keeper at 27 — « Ton ballon part à 2,8 s : il arrive 1 s plus tard. » Then « au centre, en allant
vers la droite »: the keeper is at 0 going right at 0,7 s (too early: the ball needs 1 s), then at 3,5 s: wait 2,5. While
he scrubs with wait 1,8 at 2,5 s, the readouts say keeper $x = -36$, ball $y = 34{,}4$.

**DIRE**

1. « Quand on clique sur le drapeau vert, les scripts du gardien et du ballon… » Right: « démarrent ensemble et se
   déroulent en même temps. » Wrong: « s'exécutent l'un après l'autre » (« Sur la barre du temps, les deux têtes de
   lecture avancent ensemble. »), « attendent que l'autre ait fini » (« Le gardien ne finit jamais : le ballon est quand
   même parti. »).
2. « Pourquoi le ballon de Nathan ne partait-il pas ? » Right: « Ses blocs étaient après « répéter indéfiniment » : ils
   n'étaient jamais atteints. » Wrong: « Il manquait « attendre ». » (« Ses blocs avaient « attendre 1 secondes ». »),
   « Le gardien bloquait le ballon. » (« Le ballon n'a pas bougé du tout : ses blocs ne se sont pas exécutés. »).

**PRÉVOIR.** A wait and an aim are dealt; first: « Où est le gardien quand le ballon arrive ? » (his x typed); then ▶,
and the stage pauses at the arrival. Cases (wait, aim → arrival, keeper): 1 s, $x = 43$ → 2 s, 9 · 0,4 s, $x = 47$ →
1,4 s, 63 · 2,2 s, $x = -47$ → 3,2 s, −27 · 1,3 s, $x = 31$ → 2,3 s, −18. (Arrêt or but is shown, not asked: it is
place 2's.)

**VARIER**

- **The reverse.** Rose wants the ball to arrive when the keeper is at $x = 18$, going LEFT: « Quelle attente ? » 0,9
  (the keeper passes 18 going left at 1,9 s); his wait is run and the stage pauses at the arrival.
- **The trap — the instant the ball LEAVES.** (Met in goal 2.) A wait equal to the target instant makes the ball leave
  then; the trap is dealt again with the keeper at 63: wait 1,4 → arrives at 2,4 s, the keeper at −27 — family
  `instant-de-depart`.
- **Nathan's mistake — family `script-unique`.** His single script, again, with another game: « J'ai mis la musique
  après « répéter indéfiniment » : elle ne joue jamais. » « Qu'a fait Nathan ? » Right: « Il a mis dans le même script ce
  qui doit se passer en même temps. » Wrong: « Il a oublié de cliquer sur le drapeau. » (« Le gardien bouge : le drapeau
  a bien été cliqué. »), « La musique est trop longue. » (« Son bloc n'a jamais été atteint. »).

**ÉCRIRE — the copy.** « Dans un autre jeu, le gardien va de $x = -66$ à $x = 66$ en 2,4 s, puis revient, sans fin
(55 pas par seconde). Le ballon attend 2,6 s puis glisse en 1 s jusqu'à $x = -27$, à la hauteur du gardien. Les deux
scripts démarrent au drapeau vert. 1) À quel instant le ballon arrive-t-il ? 2) Où est le gardien à cet instant ?
3) Quelle distance sépare leurs centres ? »

- « Le ballon arrive à [[3,6]] s. »
- « Le gardien est en $x =$ [[0]]. »
- « Distance des centres : [[27]] pas. »

(Place 2 then says whether 27 pas is a save: it is, $27 < 32$.)

## Place 2 — « L'espace jeunes » (`espace`, module 2, key `interaction-entre-lutins`)

**The unknown:** the contact — who tests the touch, at what moment, and who is told.

**Arrival:** the ride's arrival sign at the espace jeunes, Saturday; Zéro walks to the team's table.

**The scene and its budget.** As place 1, plus a third sprite in the list, « Tableau » (the score, top right of the
stage); the scripts area shows the ball's script and, when tapped, the keeper's and the board's.

**Objects and gestures (A6):** **the sensor « touche le [Gardien] ? »** — a hexagon plugged into a « si » slot; the
« si » itself placed in the ball's script (`h.slots`); **the sensor's menu** — the sprite chosen (Gardien, Tableau, bord);
**message ropes** (`h.link`) — from an « envoyer à tous [arrêt] » block, a rope pulled to the « quand je reçois [arrêt] »
hat of another sprite; each rope carries its message's name; a message sent lights its rope.

**VIVRE, goal 1 — « Arrêt ou but ? » (the first mission: one clear gesture).** The ball's script ends on « si ⬡ alors
[dire « Arrêt ! »] sinon [dire « But ! »] ». One handle: the sensor « touche le Gardien ? » (a dotted arrow, once).

- He plugs it and places the « si » after the glide: the four tries of place 1 are replayed; at each arrival the boxes
  are drawn and the ball says « Arrêt ! » or « But ! ». The line writes « $|x_{\text{gardien}} - x_{\text{ballon}}| <
  32$ » after the third.
- The « si » placed BEFORE the glide: the ball is still at $y = -86$, 172 pas below the keeper; it always says « But ! »
  — « Ton test se fait au départ : le ballon est encore en bas. »
- The sensor's menu left on « bord »: « Ton ballon teste s'il touche le bord de la scène. »

**VIVRE, goal 2 — « Le tableau et le gardien répondent ».** Sami wants the board to count the goals and the keeper to
dive on a save. In the ball's « si »: « envoyer à tous [arrêt] », in « sinon »: « envoyer à tous [but] ». He ties the
ropes: [arrêt] → the keeper's « quand je reçois [arrêt] : dire « Arrêté ! » » ; [but] → the board's « quand je reçois
[but] : ajouter 1 à buts ». Five shots are replayed: the ropes light, the keeper speaks, the board counts. A rope tied
to the wrong hat: the wrong sprite reacts — the world plays it (the board counts saves).

**DIRE**

1. « Le capteur « touche le Gardien ? » répond… » Right: « à l'instant où son bloc s'exécute. » Wrong: « pendant tout le
   tir » (« Testé avant le glissement, il a répondu non à chaque tir. »), « à la fin du jeu » (« Il a répondu à chaque
   tir, au moment du « si ». »).
2. « Comment le tableau sait-il qu'il y a but ? » Right: « Le ballon envoie le message « but » ; le tableau a un script
   « quand je reçois but ». » Wrong: « Le tableau touche le ballon. » (« Le tableau est en haut à droite : il ne touche
   jamais le ballon. »), « Le tableau lit le script du ballon. » (« Un lutin n'exécute que ses propres scripts. »).

**PRÉVOIR.** Positions at the arrival are dealt (keeper, ball); first: « Arrêt ou but ? »; then the stage plays it with
the boxes. Cases: keeper 23, ball 44 → 21: arrêt · keeper −26, ball 17 → 43: but · keeper −45, ball −31 → 14: arrêt ·
keeper 42, ball −31 → 73: but.

**VARIER**

- **The reverse.** The ball arrives at $x = 61$: « À partir de quelle position du gardien (la plus à gauche) l'arrêt
  est-il possible ? » 30 (at 29 the centres are 32 pas apart: no contact — the world draws both boxes just touching
  edge to edge and says « bord contre bord : pas encore ».)
- **The trap — the test before the glide** (goal 1, family `test-au-mauvais-moment`): dealt again on another game whose
  ball glides in 2 s: the test placed after « attendre » but before « glisser ».
- **Nathan's mistake — family `mauvais-lutin`.** He put « si touche le Gardien ? alors envoyer à tous [arrêt] » in the
  KEEPER's script. « Qu'a fait Nathan ? » Right: « Il demande au gardien s'il touche le gardien. » Wrong: « Il a oublié
  le message. » (« Son script envoie bien « arrêt ». »), « Le gardien est trop petit. » (« Le capteur du gardien ne
  regarde jamais le ballon. »). He then moves the sensor's menu to « Ballon ».

**ÉCRIRE — the copy.** « Le gardien mesure 46 pas de large, le ballon 18. Ils se touchent quand leurs centres sont à
moins de 32 pas. À l'arrivée du ballon, le gardien est en $x = -28$. 1) Le ballon arrive en $x = -47$ : distance des
centres ? Arrêt ou but ? 2) Il arrive en $x = 37$ : distance ? Arrêt ou but ? 3) Quel lutin envoie le message « but » ? »

- « En $-47$ : [[19]] pas, [[arrêt|but]]. »
- « En $37$ : [[65]] pas, [[but|arrêt]]. »
- « Le message est envoyé par [[le ballon|le gardien|le tableau]]. »

## Place 3 — « La salle des fêtes » (`salle`, module 3, key `petit-jeu`)

**The unknown:** the controls — which event drives which script, so that a player can play.

**Arrival:** the ride's arrival sign at the salle des fêtes, Sunday's playtest; Zéro stands at the team's screen, other
teams' screens around.

**The scene and its budget.** The stage larger (600 × 450 px, left), the scripts right; under the stage a drawn keyboard
strip with three keys (←, →, espace) that light when the real keys are pressed, the shots' counter « Tir 1 / 5 » and
the score.

**The game (everything made, except the controls):** the keeper's script of place 1; the ball: quand le drapeau vert
est cliqué, aller à x : 0 y : −86; the arrow scripts' bodies « ajouter 17 à x » and « ajouter −17 à x »; the shot's body
« glisser en 1 secondes à x : (x) y : 86 ; si touche le Gardien ? alors envoyer à tous [arrêt] sinon envoyer à tous
[but] ; aller à x : 0 y : −86 »; the board counting 5 shots.

**Objects and gestures (A6):** **key caps** (←, →, espace) — dragged onto the empty slot of a « quand la touche ☐ est
pressée » hat (`keys`); **the real keyboard** — the game is PLAYED with it (the arrows aim, the space bar shoots);
**« stop ☐ »** — its menu chosen (« tout », « ce script »).

**VIVRE, goal 1 — « Les touches » (the first mission: one clear gesture).** Three hats with an empty key slot sit above
the three bodies. One handle: the « → » cap (a dotted arrow, once). He plugs → on « ajouter 17 », ← on « ajouter −17 »,
espace on the shot. Then the first shot is HIS, played: the time bar runs from the flag. A cap on the wrong hat: the
game is played as he built it (→ moves the ball left) — « Ta flèche droite envoie le ballon à gauche. » (family
`touche-inversee`).

**VIVRE, goal 2 — « Cinq tirs ».** He plays five shots for real; each shot is replayed in slow motion with the boxes, the
time bar and the line: e.g. two presses → and espace at 0,8 s: ball at $x = 34$, arrival 1,8 s, keeper at 27, $|34 -
27| = 7$: arrêt · four presses ← and espace at 0,8 s: $x = -68$, keeper 27, 95 pas: but · one press → and espace at
2,5 s: $x = 17$, keeper 0 at 3,5 s, 17 pas: arrêt. The world uses HIS presses and HIS instants (the flag's clock), never
pre-written shots; the examples above are the walk's.

- Nathan's board: after the first goal, everything stops — his board's script ends with « stop tout » — « « stop tout »
  arrête aussi le gardien et le ballon : le jeu ne peut pas continuer. » He changes it to « stop ce script »; or, better,
  removes it.

**DIRE**

1. « Dans votre jeu, combien de scripts tournent en même temps pendant un tir ? » Right: « au moins deux : celui du
   gardien et celui du tir (et le tableau quand il reçoit). » Wrong: « un seul, celui de la touche espace » (« Pendant
   ton tir, le gardien a continué de bouger. »), « un par touche pressée, l'un après l'autre » (« Tu as pressé → pendant
   que le gardien glissait. »).
2. « « stop tout » à la fin du script du tableau… » Right: « arrête tous les scripts de tous les lutins. » Wrong:
   « arrête seulement le tableau » (« Le gardien s'est arrêté aussi. »), « arrête le ballon seulement » (« Le tableau et
   le gardien se sont arrêtés aussi. »).

**PRÉVOIR.** A shot is described (presses, instant of espace); first: « Arrêt ou but ? »; then the game plays it. Cases:
2 → , espace at 0,8 s (arrêt) · 4 ←, espace at 0,8 s (but) · 1 →, espace at 2,5 s (arrêt) — the same three as goal 2
when he did not play them himself; otherwise dealt with other instants from the same model.

**VARIER**

- **The reverse.** « Pour viser $x = -68$, combien de pressions sur ← ? » 4 ($4 \times 17 = 68$); his presses are played.
- **The trap — the space bar held.** A held key repeats its event: the ball's shot restarts before it ends — the
  world plays it (the ball jumps back) and says « Ta touche espace, gardée enfoncée, relance le tir. »
- **Nathan's mistake — family `stop-tout`.** His « stop tout » of goal 2. « Qu'a fait Nathan ? » Right: « Il a arrêté
  tous les scripts alors qu'il voulait arrêter le tableau. » Wrong: « Il a oublié le drapeau vert. » (« Le jeu a démarré :
  le drapeau a été cliqué. »), « Le gardien est cassé. » (« Le gardien s'est arrêté à cause de « stop tout ». »).

**ÉCRIRE — the copy.** « Dans « Tirs au but », chaque pression sur une flèche déplace le ballon de 17 pas. Le joueur
appuie 2 fois sur ←, puis sur espace 1 s après le drapeau vert ; le ballon glisse en 1 s. Le gardien est celui de la
médiathèque : à l'arrivée du ballon il est en $x = 9$. 1) Où le ballon arrive-t-il ? 2) Distance des centres ? 3) Arrêt
ou but ? »

- « Le ballon arrive en $x =$ [[−34]]. »
- « Distance des centres : [[43]] pas. »
- « C'est [[un but|un arrêt]]. »

## The windows — the three keys

Each window: icon, title, idea, formula, method (three lines), trap, « Au brevet », and on its larger right half the
BENCH, about 770 × 620 px, formula line on top, centred. A bench shows, it never marks him; it is never on the resume
tape.

| Key                        | Formula (top line)                                        | Trap                                          |
| -------------------------- | --------------------------------------------------------- | --------------------------------------------- |
| `scripts-en-parallele`     | « drapeau vert → Gardien ET Ballon » · $1{,}8 + 1 = 2{,}8$ s | blocks after « répéter indéfiniment »; the instant of departure taken for the arrival |
| `interaction-entre-lutins` | $|x_G - x_B| < \dfrac{46 + 18}{2} = 32$                  | the test at the wrong moment; the wrong sprite asked |
| `petit-jeu`                | « touche → : x + 17 · espace : tir »                      | « stop tout »; keys swapped                   |

**Window 1 — ⏱️ « Des scripts en parallèle ».** Idea: « Chaque lutin a ses scripts. Tous ceux qui commencent par le même
événement (le drapeau vert) démarrent ensemble et se déroulent en même temps. Ce qu'un script fait à un instant se lit
sur sa propre ligne du temps. » Method: 1. Donne à chaque lutin son script, avec son événement. 2. Pour un instant,
calcule où en est chaque script. 3. Ne mets rien après « répéter indéfiniment ». Au brevet: the copy of place 1.

**Bench 1 — « La table de montage ».** Top, centred: the instant and each script's block at that instant, live. His
hand: up to three sprites with their scripts (blocks dragged between them, under hats), the time bar scrubbed, the waits
and glide durations typed (0,1 to 5 s). Cases: « Tout dans un script », « Deux drapeaux », « L'attente de 1,8 s »,
« Le départ et l'arrivée ». Quest: « Fais arriver le ballon quand le gardien est tout à droite » (wait 0,4: arrival at
1,4 s).

**Window 2 — 🤝 « Deux lutins qui interagissent ».** Idea: « « touche le lutin ? » est une condition vraie quand les
costumes se chevauchent, à l'instant où elle est testée. Un lutin prévient les autres par un message : « envoyer à
tous » d'un côté, « quand je reçois » de l'autre. » Method: 1. Place le test au moment où le contact peut avoir lieu.
2. Choisis le bon lutin dans le capteur. 3. Envoie un message pour faire réagir un autre lutin. Trap: « Un test fait trop
tôt répond toujours non ; un lutin qui se teste lui-même ne voit pas l'autre. » Au brevet: the copy of place 2.

**Bench 2 — « Le banc des collisions ».** Top, centred: $|x_G - x_B|$ and the threshold, live. His hand: the two sprites
dragged along their lines, their costumes' widths typed (10 to 80 pas), the moment of the test moved along the time bar;
the boxes light when they overlap; ropes tied to a third sprite. Cases: « Bord contre bord » (29 and 61), « Test trop
tôt », « Le gardien se teste », « Le ballon plus gros ». Quest: « Règle les costumes pour que 40 pas d'écart soit un
arrêt » (widths whose half-sum is above 40).

**Window 3 — 🎮 « Un petit jeu ».** Idea: « Un jeu, ce sont des lutins et leurs scripts en parallèle : des événements
du joueur (les touches), des mouvements qui tournent seuls, des tests de contact, des messages et un score. » Method:
1. Un événement par action du joueur. 2. Les lutins autonomes ont leur boucle sans fin. 3. Les contacts envoient des
messages au score ; « stop » seulement à la fin. Trap: « « stop tout » arrête tous les lutins. » Au brevet: the copy of
place 3.

**Bench 3 — « L'atelier de jeu ».** Top, centred: the scripts running now, live (their names lit). His hand: the game's
blocks and key caps rearranged, the game played with the keyboard, a second keeper added (a sprite duplicated), the
keeper's glide duration typed. Cases: « Touches inversées », « Stop tout », « Deux gardiens ». Quest: « Ajoute un
deuxième gardien qui va deux fois moins vite ».

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens a
repair on HIS scripts, A8): `script-unique` (repair: the time bar shows the greyed blocks never reached),
`instant-de-depart` (the departure taken for the arrival — repair: the bar marks departure and arrival, he types the
arrival), `test-au-mauvais-moment` (repair: the stage paused at the test, the ball's position shown), `mauvais-lutin`
(repair: the sensor's menu opened, each choice tested), `touche-inversee`, `stop-tout`. Repairs are designed for the first
four; the last two keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Le bloc « quand le drapeau vert est cliqué » lance son script… » « quand on clique sur le drapeau vert » ; wrong
   « dès que le lutin bouge » (« C'est un événement : il attend le clic. »), « après les autres scripts » (« Il démarre
   en même temps que les autres. »).
   Topic « Déclencher un script par un événement » (4e, `lutins-et-evenements`, not built: a plain name).
2. « Dans Scratch, quand x augmente, le lutin va… » « vers la droite » ; wrong « vers le haut » (« C'est quand y
   augmente. »), « vers la gauche » (« Il faudrait que x diminue. »). Topic « Se repérer dans le plan » (5e).
3. « Un lutin glisse en 2 s de $x = -72$ à $x = 72$. Où est-il après 0,5 s ? » $-36$ ; wrong 36 (« Il part de −72 : après
   0,5 s il est encore à gauche. »), $-54$ (« En 0,5 s il fait le quart du trajet, pas le huitième. »). Topic
   « La proportionnalité » (5e).
4. « « envoyer à tous [but] » est reçu par… » « tous les lutins qui ont un script « quand je reçois but » » ; wrong
   « le lutin qui l'envoie seulement », « le lutin le plus proche ». Topic « Déclencher un script par un événement ».
5. « Deux lutins se touchent quand leurs centres sont à moins de 66 pas. L'un est en $x = 14$, l'autre en $x = 61$. Se
   touchent-ils ? » « oui » ; wrong « non » (« $61 - 14 = 47$, et 47 est moins que 66. »). Topic « Si … alors » (4e,
   `conditions-si-alors`, not built: a plain name).

None of these topics has a built lesson today: each is a plain name.

## The last round

1. **The parcel run — five questions:** « Deux scripts « quand le drapeau vert est cliqué » de deux lutins
   s'exécutent… » (en même temps ; wrong l'un après l'autre, au hasard) · « Un gardien va de −62 à 62 en 2 s, puis
   revient, sans fin. Où est-il à 3 s ? » (0 ; wrong 62, −62) · « Un test « touche le gardien ? » placé avant le
   glissement répond… » (toujours non ; wrong toujours oui, au hasard) · « « stop tout » arrête… » (tous les scripts ;
   wrong ce script, ce lutin) · « 5 pressions sur → à 11 pas chacune : x augmente de ? » (55 ; wrong 16, 11).
2. **The sort — four games**, two trays « le ballon part » / « le ballon ne part jamais »: the ball's blocks after the
   keeper's « répéter indéfiniment » (jamais) · two scripts, each under the green flag (part) · the ball's script under
   « quand je reçois [tir] », and no script sends « tir » (jamais) · the ball's script under « quand la touche espace
   est pressée » (part, when space is pressed). Each is run after the sort.
3. **The opening problem as a brevet copy:** « Dans le jeu d'une autre équipe, le gardien va de $x = -78$ à $x = 78$ en
   2 s puis revient, sans fin, à 78 pas par seconde. Le ballon attend 4,5 s puis glisse en 1 s jusqu'à $x = 49$, à la
   hauteur du gardien. Les deux scripts démarrent au drapeau vert. Le gardien mesure 46 pas de large, le ballon 18.
   1) À quel instant le ballon arrive-t-il ? 2) Où est le gardien à cet instant ? 3) Le gardien arrête-t-il le tir ?
   Justifie. »

   - « Le ballon arrive à [[5,5]] s. »
   - « Après un aller-retour de 4 s, le gardien va vers la droite depuis 1,5 s : il est en $x =$ [[39]]. »
   - « $|49 - 39| =$ [[10]], moins que $\dfrac{46 + 18}{2} = 32$ : [[il l'arrête|c'est un but]]. »

**End card:** his opening answer beside the proved one, « Il l'arrête ».

## The numbers — all recomputed

Shared: keeper ±63, glides 1,4 s each way (90 pas par seconde, period 2,8 s), at $y = 86$; ball from $(0 ; -86)$, glide
1 s; costumes 46 and 18, contact under 32 pas.

Opening: keeper ±78 in 2 s (78 pas par seconde); ball waits 4,5 s, arrives 5,5 s at $x = 49$; keeper at 39; $|49 - 39| =
10 < 32$: save.

Place 1: keeper at −63, 63, −63 at 0, 1,4, 2,8 s · far left: wait 1,8 (arrival 2,8) · centre going right: 0,7 s too
early, wait 2,5 (arrival 3,5) · wait 2,8: arrival 3,8, keeper 27 · scrub at 2,5 s with wait 1,8: keeper −36, ball
$y = 34{,}4$ · predictions (wait, aim → arrival, keeper, distance): 1, 43 → 2, 9, 34 (but) · 0,4, 47 → 1,4, 63, 16
(arrêt) · 2,2, −47 → 3,2, −27, 20 (arrêt) · 1,3, 31 → 2,3, −18, 49 (but) · reverse 18 going left: wait 0,9 (arrival 1,9)
· trap wait 1,4: arrival 2,4, keeper −27 · copy keeper ±66 in 2,4 s (55 pas par seconde), wait 2,6, arrival 3,6, keeper 0,
ball −27: 27 pas (save).

Place 2: the ball 172 pas below the keeper before the glide · predictions 23 / 44 → 21 (arrêt); −26 / 17 → 43 (but);
−45 / −31 → 14 (arrêt); 42 / −31 → 73 (but) · reverse ball 61: keeper from 30 (29 is 32 away) · copy keeper −28: ball −47
→ 19 (arrêt), ball 37 → 65 (but).

Place 3: step 17 pas · 2 →, espace 0,8 s: 34, arrival 1,8, keeper 27, 7 (arrêt) · 4 ←, 0,8 s: −68, keeper 27, 95 (but) ·
1 →, 2,5 s: 17, keeper 0, 17 (arrêt) · reverse −68 = 4 ← · copy 2 ←, 1 s: −34, arrival 2, keeper 9, 43 (but).

Benches: keeper at 63 at 1,4 s: wait 0,4.

Check-up and last round: from −72 to 72 in 2 s, a quarter of the way after 0,5 s: −36 (the screen writes only −72, 72,
2, 0,5 and −36, never the length of the way); $61 - 14 = 47 < 66$ · keeper ±62 in 2 s at 3 s: 0; $5 \times 11 = 55$.

**Collisions (D12).** The script compared every pair of numbers ≥ 10, or with a decimal, that sit together on this page
(70 groups) with every story of the tree and every 3e class test: none collides. Numbers ≥ 100 are kept off the screens
(the lengths of the keepers' ways are never written: each appears in another story), except 172, which is clear.
Against every 3e bank (other chapters): 19 pairs sit on a line of another chapter's bank — information only. The official
`node scripts/lesson-bank-numbers.mjs` cannot take this lesson's id (no bank yet); it was run with
`frequence-et-probabilite`'s id on the 185 groups of the chapter's three pages: all CLEAR (it first caught 47 ; 50 in
that bank: check-up 5 moved to 66). No pair is shared with « Le robot traceur » or « Le club de tennis » (compared by
script; 47 ; 52 was shared with the tennis club and MOVED). It MOVED also, before this page was written: the round first
plan (keeper ±75, 1,5 s, $y = 95$, costumes 50 / 20, step 15), a second plan (±72, 1,6 s, 93, 48 / 18, step 13), the
opening ball at 30 then 17, the prediction 1,3 s / 57, and the arrow step 13 (13 ; 39, 13 ; 52 in stories).
`world/story.test.js` must read the same sources again.

**Reserved for this lesson** (the chapter's two other lessons must not use them): 78 ; 4,5 ; 5,5 ; 49 ; 39 (opening);
63 ; 1,4 ; 2,8 ; 86 ; 90 ; 46 ; 18 ; 32; 1,8 ; 2,5 ; 0,7 ; 3,8 ; 27 ; 36 ; 34,4; 43 ; 9 ; 34; 0,4 ; 47 ; 16; 2,2 ; −47 ;
−27 ; 20; 1,3 ; 31 ; −18 ; 49; 0,9 ; 18; 66 ; 2,4 ; 55 ; 2,6 ; 3,6; 172; 23 ; 44 ; 21; −26 ; 17 ; 43; −45 ; −31 ; 14;
42 ; 73; 61 ; 30 ; 29; −28 ; −47 ; 19; 37 ; 65; 17 ; 34 ; 68 ; 95; −34 ; 43; 72 ; 36; 14 ; 61 ; 66; 62; 11 ; 55.

## The voice

Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never the options; every spoken sentence on
screen, ≤ 150 characters; a step waits for the sentence's end, only his gesture cuts it. `spoken` on
`kit2d/spokenMath.js`: « $x = -63$ » « x égal moins 63 », « $|49 - 39|$ » « l'écart entre 49 et 39 », « 1,4 s » « 1
virgule 4 seconde », « pas » « pas », a block read by its words (« quand le drapeau vert est cliqué »). Sentences on HIS
numbers stay text. Run `generate-voice.mjs --count` first and report the characters; then `--missing`. Sounds: real CC0
recordings in `public/sounds/game-jam/SOURCES.md` — keyboard keys, a mouse click, a ball kicked, a goal net, a soft
crowd in a hall (the playtest), a page of a library turned — through `src/sound/service.js`; music « Quiet Study
Groove ».

## The walk — `apps/web/e2e/game-jam.mjs`, 1366×768

Every gesture with the real mouse and keyboard (a stack dragged to the ball under a hat, the time bar scrubbed, a wait
typed, the sensor plugged, its menu chosen, two ropes tied, three key caps plugged, the game played with ←, →, espace at
chosen instants, « stop » changed); a wrong try first in each place (a stack without a hat, the test before the glide,
→ on « ajouter −17 »), asserting the right value is NOT on screen and HIS is; the prediction run then a new case dealt;
each copy with one wrong hole, then right; no formula wider than its card; `noCover`; the map as teacher and student;
`E2E_RESUME=1` in each place; the last round and the end card. The walk presses the keys at fixed instants of the
game's clock (the world exposes it in test mode), so the shots of goal 2 are reproducible. Count the presses of the
longest answer (« −34 »: three keys; a shot: at most 4 arrow presses and espace).

## The files

- World: `apps/web/src/lessons/common/gameworld/gameJam/` (`GameJam.jsx`, `engine.js` on `mountWorld2d`, `art.js`,
  `field.js` — pure: scripts as timelines (positions computed from the time, never accumulated), the keeper's glide for
  ever, wait-then-glide, contact of centred boxes, messages and their receivers, key events, « stop » —, `labs.js`
  (`benchOf`: « La table de montage », « Le banc des collisions », « L'atelier de jeu »), `gameJam.css` (prefix `gj`),
  `gameJam.test.js`, `places/common.js`, `places/mediatheque.js`, `places/espace.js`, `places/salle.js`), on
  `kit2d/place.js › placeKit`.
- Lesson: `apps/web/src/lessons/college/3e/algorithmique_programmation/programmer-avec-des-blocs/scripts-en-parallele/`:
  `lesson.blueprint.mjs` (texts above; `npm run lesson:build`), `world/story.js`, `world/story.test.js`,
  `world/voice.js`, `world/journey.js`, `deck.js`, `deck.test.js`, the pack on `game-jam`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.

## The risks

1. **The `code/` gesture verbs** (`h.blocks`, `h.runner`, `h.slots`, `h.link` for message ropes, `keys`) are not built:
   built once in the kit for the chapter, first. `h.scrub` exists in `GESTURE_LIBRARY_DESIGN.md` §6; check that it is in
   `kit2d/gestures/` before relying on it.
2. **The real keyboard inside a world.** The kit's world already uses ← / → for the ride's speed: inside place 3 the
   arrows belong to the game (the place takes the keys while its stage has the focus, and gives them back on exit); the
   walk checks that a ride after place 3 still reads its arrows.
3. **Zéro drawn as the keeper.** The team draws the keeper with Zéro's face; Zéro himself stays at the table. If the
   founder finds it confusing (two Zéros on screen), the keeper becomes a plain goalkeeper costume: open question.
4. **A laptop screen that fills the scene**: Zéro at the table at his standing size, at the bottom left, never inside the
   stage; the stage is the place. Check the first screenshot by eye.
5. **Scratch's exact behaviour.** A touch test in Scratch uses the costumes' pixels; here the costumes are drawn as the
   boxes they are (a rectangle keeper, a square ball), so pixel and box agree. « glisser » ends exactly on its target;
   held keys repeat (the trap uses it).
6. **Timing the student's shots.** The arrival depends on the instant he presses espace: the world reads it from the
   game's own clock (since the flag), rounds it to 0,1 s for the line and replays the shot from that value — what is
   shown is exactly what was computed.
7. **Showing the right answer.** Running HIS scripts shows his error; in PRÉVOIR alone the world shows its own result,
   then deals a new case.
8. **No bank, no class test yet**: `npm run lesson:build` generates them from the blueprint; their numbers must be
   checked against « Reserved » above.
