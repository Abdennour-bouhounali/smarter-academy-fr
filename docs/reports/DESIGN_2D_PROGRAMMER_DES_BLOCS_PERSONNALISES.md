# 2D design — `programmer-des-blocs-personnalises` on its own world « Le robot traceur » (`marking-robot`)

**Status:** designed on 2026-12-12 by a design agent, from a brief of the main session. Not validated by the founder.
No code written. Every number below was recomputed by a script the same day
(`/tmp/claude-1000/s/455746684049/scratchpad/design-new/programmer-des-blocs-personnalises-check.mjs`, a scratch file:
a turtle interpreter — heading 0 = east, counter-clockwise positive, pen up / pen down, `répéter`, blocks with inputs —
that runs every programme of this page and ends on « every line ok »). The same script checks the page's number pairs
against every story of the tree and the 3e class tests (66 groups: none collides), and the official
`scripts/lesson-bank-numbers.mjs` was run on them too (see « Collisions »). `world/story.test.js` must recompute them
again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** a world
built from a design page, `multiples-et-diviseurs-communs` (`gameworld/automataMuseum/`), and the last lessons moved to
kit2d (`gameworld/honeyHarvest/`, `gameworld/nestBoxes/`, their `labs.js › benchOf`). A new world: it starts from
`npm run world2d:new -- --lesson programmer-des-blocs-personnalises --world marking-robot --name "Le robot traceur"`.

**The chapter.** Unit 10 « Programmer : blocs, boucles et scripts » (`programmer-avec-des-blocs`, chapter
`algorithmique_programmation`) has three lessons, three worlds, designed the same day: this one, « Le club de tennis »
(`boucles-et-conditions`, `tennis-club`) and « La game jam » (`scripts-en-parallele`, `game-jam`). None of them has a
bank, a class test, a pack or a DZ row yet: nothing to port (`lesson-v2` §1bis), the bank is generated later.

## The brief — each skill and where it is taught

| Learning point                                                          | Key (new id)                   | Place                          |
| ----------------------------------------------------------------------- | ------------------------------ | ------------------------------ |
| P1 — decompose a problem into sub-problems                              | `decouper-en-sous-problemes`   | 1. Le city-stade (module 1)    |
| P2 — create a custom block that translates a sub-problem (with an input) | `bloc-personnalise`           | 2. La cour de l'école (module 2) |
| P3 — build a figure or a frieze by repeating a motif with a loop        | `motif-et-boucle`              | 3. La piste cyclable (module 3) |

Programme items 3e.m5.r01 (P1, P2) and 3e.m5.r02 (P3). Three points, three places, three keys, in the order of
`pointPrerequisites` (P2 needs P1, P3 needs P2): `world/journey.js › KEYS = ['decouper-en-sous-problemes',
'bloc-personnalise', 'motif-et-boucle']`, `MODULE_KEYS = { 1: [K1], 2: [K1, K2], 3: [K2, K3] }`. The ids are new (no
lesson existed): the founder may rename them before the build (open question 3).

**Texts for `lesson.blueprint.mjs` (its `flat` part; `lesson.config.js` is generated):**

- description: « Le robot traceur de la ville peint les lignes des terrains : découper son travail en sous-problèmes,
  fabriquer ses propres blocs, puis répéter un motif avec une boucle pour peindre une frise. »
- module 0 « Échauffement » — « Ce qu'il faut avant la leçon : un script de blocs, une boucle « répéter … fois », un
  déplacement avec des angles, le périmètre d'un carré. »
- module 1 « Le city-stade » — « Un ruban de 27 blocs peint tout le terrain : le couper en morceaux qui ont chacun un
  travail, et voir lesquels reviennent. » — action « Je coupe le ruban ».
- module 2 « La cour de l'école » — « La marelle de l'école : un bloc « case » défini une fois, appelé huit fois ; puis
  une entrée pour changer sa taille. » — action « Je fabrique le bloc ».
- module 3 « La piste cyclable » — « Les dents de requin d'un passage : un motif, une boucle, et le nombre de tours qui
  remplit la largeur. » — action « Je répète le motif ».

**Definitions — where each is lived, then stated (A7):**

| Word / rule                                                       | Lived in                                              | Stated in |
| ----------------------------------------------------------------- | ----------------------------------------------------- | --------- |
| « sous-problème » (a piece with ONE job)                          | place 1, goal 1 (the ribbon cut at its seams)         | window 1  |
| « programme principal » (the list of the pieces' names)           | place 1, goal 2 (the pieces stacked, the ribbon rebuilt) | window 1 |
| « bloc personnalisé », « définir », « appeler »                   | place 2, goal 1 (the stack dragged under the hat)     | window 2  |
| « entrée » (a parameter) of a block                               | place 2, goal 2 (0,6 pulled out of the block)         | window 2  |
| « motif »                                                         | place 3, goal 1 (one tooth, one gap)                  | window 3  |
| « boucle » that repeats a motif; frieze: n × step = length; rosace: n × angle = 360° | place 3, goals 1–2 | window 3  |

**Words.** Before window 1: « bloc », « script », « ruban », « morceau », « couper », « travail », « robot »,
« stylo » (the robot's spray gun, called so in its app: « stylo en position d'écriture », « relever le stylo »),
« avancer de », « tourner de ». Born in window 1: « sous-problème », « programme principal ». Born in window 2: « bloc
personnalisé », « définir », « appeler », « entrée ». Born in window 3: « motif », « frise », « rosace » (the word
« répéter … fois » is a 5e block he already knows; the RULE « nombre de tours × pas = longueur » is banned before window
3). The guard of `story.test.js` keeps these three lists.

**The no-copy table (A4):**

| Place                 | Unknown                                 | Gesture                                                           | Object                                |
| --------------------- | --------------------------------------- | ----------------------------------------------------------------- | ------------------------------------- |
| 1. Le city-stade      | the SEAMS (where one job ends)           | scissors run along the ribbon, cut at a seam; twin pieces stacked | the 27-block ribbon, the painted plan |
| 2. La cour de l'école | the BLOCK (its body and its input)       | a loose stack dragged under a « définir » hat; a number pulled out into an input slot | the marelle, the block's hat |
| 3. La piste cyclable  | the COUNT (how many times the motif)     | the motif wrapped in a « répéter ☐ fois » mouth, the count typed, the robot run | the crossing, the roundabout |

No two rows share an unknown or a gesture. In the chapter, « Le club de tennis » drags conditions into « jusqu'à »
mouths, drops blocks into « si / sinon », places a counter and steps a runner; « La game jam » scrubs a shared time
bar, plugs a sensor, ties message ropes and plugs keys onto event hats: none of these ten (unknown, gesture) pairs is
shared.

## The story — its own, logical

The town has bought a **line-marking robot** (« robot traceur »): a small wheeled robot that paints sports lines from a
programme of blocks written on a tablet, like Scratch. On Wednesday afternoons, Mme Ferrand of the town's technical
services lends it to the collège's coding club: the club writes the programmes, the robot paints. The robot moves in
metres and degrees; its spray gun is its « stylo » (down: it paints; up: it rolls without painting).

- **Zéro** travels between the three places by the kit's ride (A20): the city-stade behind the collège (place 1), the
  primary school « école du Parc » across the avenue (place 2), the new bike path by the roundabout (place 3). He gets
  off, walks in with the club's tablet and stands at the edge of the ground, at his standing size; the ground is seen
  from above and fills the rest of the screen (risk 4). The robot is drawn small ON the ground, at the plan's scale.
- **People:** Mme Ferrand (the town's technical services), M. Garnier (the teacher of the école du Parc, who asks for
  the marelle), the club's pupils Romane, Victor, Inès, and Léon (the one whose mistakes are discussed). None is used in
  the chapter's two other worlds or in the bank.
- No money, no brand, no score that is a bet. Lines are painted, measured, counted; paint is counted in metres of line.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters (whose world has a « traceur » plotter: a printer, not this robot), BD festival, cake frame, judo, talent show,
science stand, schoolbags, honey harvest, nest boxes, school mural, automata museum, the ludothèque's giant game and the
fablab, fire cadets, swimming pool, school fair, shared garden, film club, juice bar, canal and market, print workshop,
hike, tower lifts, taxis, bowling. The chapter's other worlds: a tennis club (ball machine, scoreboard) and a game jam
(sprites, keeper, keys).

## The opening question

**Asked at the start, by instinct** (at the city-stade's gate, Mme Ferrand's poster « Le robot traceur, cet été ») : the
boulodrome's border, a straight 9,1 m kerb, and Mme Ferrand's sketch of a crenellated line along it (« des créneaux de
0,35 m »), drawn exactly from the motif's coordinates (hook box « 0 0 440 200 »: 9,1 m at 44 px/m = 400 px). Beside it,
the motif's ten blocks: stylo baissé, avancer de 0,35, tourner à gauche de 90°, avancer de 0,35, tourner à droite de
90°, avancer de 0,35, tourner à droite de 90°, avancer de 0,35, tourner à gauche de 90°, relever le stylo. « Le robot
peint ces créneaux sur toute la bordure. Combien de mètres de ligne va-t-il peindre ? » Answers (shuffled): « 9,1 m »
(the length of the border), « 18,2 m », « 1,4 m » (one motif). Nothing is judged.

**Proved at the end** as a brevet copy (the last round, part 3): the motif paints 1,4 m and moves the robot 0,7 m
forward (P2: a block « créneau »); $9{,}1 \div 0{,}7 = 13$ motifs, a loop « répéter 13 fois » (P3); $13 \times 1{,}4 =
18{,}2$ m. The numbers 0,35, 9,1, 13 and 18,2 appear nowhere else in the lesson. `hook.proved`: « $9{,}1 \div 0{,}7 = 13$
et $13 \times 1{,}4 = 18{,}2$ ».

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale (pale green synthetic turf, pale
  tarmac, pale chalk white), shapes and blocks in the brand blue; painted lines in white with a blue rim; HIS
  pieces / blocks in the kit's colour for his answers.
- The formula line is at the top, centred, in KaTeX; it grows with what he does (« $3{,}5 + 5{,}5 + 3{,}5 = 12{,}5$ m »,
  « $7 \times 0{,}85 = 5{,}95$ »). Chains are cut at « = » to fit Zéro's card. A card is four lines at most.
- **The blocks are real Scratch-like blocks** (`kit2d` code verbs, risk 1): the brand-blue « mouvement » colour for
  avancer / tourner, green « stylo » blocks, the orange « contrôle » mouth for « répéter ☐ fois », pink « mes blocs »
  for the custom blocks and their « définir » hat. Numbers inside blocks are written with a decimal comma (« avancer de
  3,5 »), in KaTeX when they appear in a card or the formula line. Every block is at least 44 px high.
- **The world runs what he built, visibly:** the robot rolls along the plan at the plan's scale, the stylo down leaves a
  white line, the stylo up leaves a dotted trace that fades; each block lights while it runs; ▶ runs, ⏭ runs one block,
  ⏮ resets (the runner, `h.runner`). A run is never hidden behind a verdict: HIS programme is run, and what it paints is
  the verdict.
- **Every drawing is exact**: the plan is computed from the programme (`field.js`), one plane, one scale, a ruler drawn
  (« 5 m » on the city-stade, « 1 m » in the courtyard and on the bike path).
- A number is typed (a caret and « ⌨ tape le nombre »); a drag snaps (a block to a slot, a seam to the nearest seam,
  a stack under a hat), each with a tap-tap alternative; every handle at least 44 px. A wrong answer keeps HIS value,
  says what is wrong with HIS answer, never the right one, never « faux ». A prediction is run, then a new case is
  dealt. Choices are shuffled at display.
- **No line of a copy prints the answer of another hole.** A beat's final answer stays at least 2,5 s on screen when
  the voice is off.
- One unknown per place: the SEAMS (place 1), the BLOCK (place 2), the COUNT (place 3).

## Place 1 — « Le city-stade » (`city`, module 1, key `decouper-en-sous-problemes`)

**The unknown:** the seams — where one job of the programme ends and the next begins.

**Arrival:** the ride's arrival sign at the city-stade behind the collège; Zéro walks to the touchline with the tablet.

**The scene and its budget.** The formula line, y 0–56. The pitch seen from above, 29 m × 13,5 m at 20 px/m
(580 × 270 px, ruler « 5 m »), y 70–350, the robot at $(0 ; 4)$ on the left end line facing east. Below it the
programme as a **ribbon of 27 blocks** in three rows of nine (block 96 × 44 px, rows 56 px apart, y 380–540), read left
to right, row after row, like a folded tape; seams between blocks are 12 px gaps. Below, the tray « Mes morceaux »
(y 570–700) where cut pieces are laid. Zéro stands at the bottom left, on the touchline.

**The programme (27 blocks).** From $(0 ; 4)$ facing east:

- blocks 1–7, the left zone: stylo baissé, avancer de 3,5, tourner à gauche de 90°, avancer de 5,5, tourner à gauche
  de 90°, avancer de 3,5, relever le stylo (a 3,5 m × 5,5 m rectangle against the end line, centred: $4 + 5{,}5 + 4 =
  13{,}5$; 12,5 m of paint);
- blocks 8–12, the way to the centre: tourner à droite de 90°, avancer de 4, tourner à droite de 90°, avancer de 14,5,
  tourner à droite de 90° (stylo up: 18,5 m rolled);
- blocks 13–15, the centre line: stylo baissé, avancer de 13,5, relever le stylo (at $x = 14{,}5$);
- blocks 16–20, the way to the right zone: tourner à gauche de 90°, avancer de 14,5, tourner à gauche de 90°, avancer de
  9,5, tourner à gauche de 90° (24 m rolled);
- blocks 21–27, the right zone: the same seven blocks as 1–7 (it ends at $(29 ; 4)$, facing east).

Total: 38,5 m of paint, 42,5 m rolled stylo up.

**Objects and gestures (A6):** the ribbon's **seams** — the scissors (`h.cut`) run along the ribbon, a seam opens where
he releases (snap to the nearest seam); a cut piece slides down to the tray; **a piece** — tapped, the robot runs it
alone from where it starts and paints it in its own colour on the plan (each piece lights its own trace); **a piece
dropped on another** in the tray (`h.stack`) — if their blocks are the same, block for block and number for number, they
stack into one card « ×2 »; if not, the top one slides back beside it with HIS sentence (below); **the name tag** of a
piece — typed (« zone », « vers le centre »…, free text, 12 characters at most).

**VIVRE, goal 1 — « Un morceau, un travail » (the first mission: one clear gesture).** Played first: Mme Ferrand runs the
whole ribbon: the robot paints the pitch's lines while the blocks light one after the other (12 s at ×2). « Léon doit
changer la ligne du centre. Où est-elle dans ces 27 blocs ? » One handle on screen: the scissors, blinking at the
ribbon's start (a dotted arrow shows the run, once).

- He cuts where he likes; each cut piece, tapped, paints its own trace in its own colour on the plan. A piece that
  paints the end of one zone and the start of a way (e.g. blocks 5–9): its trace is half a rectangle and a dotted bend —
  « Ce morceau finit une zone et commence un trajet : il a deux travaux. »
- The goal is reached when every piece has ONE job (a whole zone, a whole way, the whole centre line): seams 7 | 12 |
  15 | 20 give 4 distinct pieces and 5 pieces in all. The seams 6 | 11 | 15 | 20 | 26 (a « relever le stylo » kept apart
  each time) are accepted too: the same jobs, with twin pieces 1–6 and 21–26. The line writes « zone · trajet · ligne ·
  trajet · zone ».
- Léon's ribbon then: « J'ai coupé tous les 6 blocs. » (1–6, 7–12, 13–18, 19–24, 25–27: 5 pieces, no twin). Tapped, his
  piece 19–24 paints two sides of the right zone (9 m) after a bend: the world shows it, nothing more.

**VIVRE, goal 2 — « Les morceaux jumeaux ».** « Deux morceaux font le même travail. Pose-les l'un sur l'autre. » He drops
the zone 21–27 on the zone 1–7: they stack, « ×2 ». He tries the two ways: they slide back — « Le trajet vers le
centre tourne à droite et avance de 4 puis de 14,5 : celui-ci tourne à gauche. » The tray shows 4 cards; the formula line
writes the main programme as their names: « zone ; vers le centre ; ligne du centre ; vers la zone ; zone » — and ▶ runs
it from the cards: the same drawing as the ribbon (the world overlays both, they coincide). Mme Ferrand: « Pour changer
la ligne du centre, Léon n'a plus qu'un morceau à ouvrir. »

**DIRE**

1. « Un bon morceau du ruban… » Right: « fait un seul travail du robot, en entier. » Wrong: « a le même nombre de blocs
   que les autres » (« Léon a coupé tous les 6 blocs : son morceau 19–24 peint deux côtés d'une zone après un
   virage. »), « commence toujours par « stylo baissé » » (« Les trajets ne peignent rien : ils ne baissent jamais le
   stylo, et ce sont des morceaux. »).
2. « Pourquoi la zone n'est-elle écrite qu'une fois dans « Mes morceaux » ? » Right: « Les deux zones sont faites des
   mêmes blocs, avec les mêmes nombres. » Wrong: « Parce qu'elles ont la même aire. » (« Une zone de 5,5 m sur 3,5 m a la
   même aire, et ses blocs ne sont pas les mêmes. »), « Parce que le robot les peint au même endroit. » (« L'une est à
   gauche, l'autre à droite du terrain. »).

**PRÉVOIR.** A ribbon is dealt with its plan hidden; first by eye: « Combien de morceaux différents ? » (typed), then he
cuts and stacks, then the robot paints. Cases, one after the other: the bike stalls of the gym, three « U » of 2 m × 1 m
with a hop between them (27 blocks: 2 different pieces, the « U » ×3 and the hop ×2) · three squares of 1,2 m spaced
by 2 m, then a line of 6,6 m (17 blocks: 3 different pieces) · a line of 9 m and two strokes of 1 m with a 3 m way back
between (3 different pieces: the line, the way back ×2, the stroke ×2).

**VARIER**

- **The reverse.** The neighbouring town's city-stade is 34 m long, same width: « Quels morceaux changent ? » He opens
  only the ways (avancer de 14,5 becomes 17, twice in each); the zone card is untouched; ▶: the robot ends at $(34 ;
  4)$, the centre line at $x = 17$, 38,5 m of paint again. Opening a zone instead: « La zone a la même taille sur ce
  terrain : ses blocs ne changent pas. »
- **The trap — « même dessin, même morceau ? ».** Romane rewrote the right zone: she starts from its top corner $(29 ;
  9{,}5)$ and paints it the other way round (↻). Her drawing is the same (the world overlays it), but her blocks are not:
  her piece does not stack on the zone card — « Mêmes traits sur le terrain, mais pas les mêmes blocs : le robot n'y
  arrive pas par le même coin. » Then Victor's zone of 5,5 m along the end line and 3,5 m deep (the two lengths swapped):
  « J'ai les mêmes nombres. » Run: another rectangle, 14,5 m of paint — « Les mêmes nombres dans un autre ordre :
  un autre dessin. »
- **Léon's mistake — family `coupe-reguliere`.** His five pieces of 6 blocks. « Qu'a fait Léon ? » Right: « Il a coupé
  au nombre de blocs, sans regarder ce que fait chaque morceau. » Wrong: « Il a oublié des blocs. » (« Ses cinq morceaux
  remis bout à bout redonnent les 27 blocs. »), « Rien : ses morceaux sont justes. » (« Tape son morceau 19–24 : il peint
  la moitié d'une zone. »). He then re-cuts Léon's ribbon.

**ÉCRIRE — the copy.** « Le city-stade du quartier nord a deux zones de 4 m de large et 2,5 m de profondeur, et une ligne
centrale de 10,5 m. Le robot peint la zone de gauche, va au centre, peint la ligne, va à droite, peint la zone de droite.
1) Écris le programme principal avec des noms de morceaux. 2) Combien de morceaux différents faut-il écrire ? 3) Combien
de mètres de ligne le robot peint-il ? »

- « Programme principal : [[zone]] ; vers le centre ; [[ligne]] ; vers la zone ; [[zone]]. »
- « Morceaux différents à écrire : [[4]]. »
- « Une zone : $2{,}5 + 4 + 2{,}5 =$ [[9]] m ; en tout [[28,5]] m. »

No word of window 1 is used (it opens right after).

## Place 2 — « La cour de l'école » (`cour`, module 2, key `bloc-personnalise`)

**The unknown:** the block — what goes inside it, once, and then what must stay free (its input).

**Arrival:** the ride's arrival sign at the école du Parc; Zéro walks into the courtyard with the tablet.

**The scene and its budget.** The formula line, y 0–56. The courtyard seen from above, pale tarmac, at 120 px/m (ruler
« 1 m »): the marelle is 3,6 m high (432 px) and 1,2 m wide (144 px), in the left half; the code area in the right half
(about 470 × 600 px): the palette of blocks, the script, and the pink « définir » hat. M. Garnier's chalk sketch of the
marelle lies on the tarmac, numbered 1 to 8.

**Objects and gestures (A6):** **the « définir ☐ » hat** — he drags a loose stack of blocks under it (`h.defineBlock`):
the stack snaps in, the hat takes the name he types, and a new pink block « case » appears in the palette; **the pink
block** — dragged into the script, it is one block, run as its whole body; **a number inside the body** — pulled out of
its slot onto the hat (the number lifts like a magnet): the hat gets an input « côté », the slot in the body now reads
« côté », and every call of the block gets a white slot where a number is typed; **the runner** (▶ ⏭ ⏮).

**VIVRE, goal 1 — « La marelle » (the first mission: one clear gesture).** M. Garnier: « Huit cases de 60 cm. Votre
robot peut-il la peindre ? » Played first: Romane's script paints case 1 — six blocks: stylo baissé, répéter 4 fois
[avancer de 0,6 ; tourner à droite de 90°], relever le stylo — and the robot paints one 0,6 m square (2,4 m). « Il en
faut huit. Copier six blocs huit fois ? » One handle on screen: the six blocks, glowing; the « définir ☐ » hat beside
them (a dotted arrow, once).

- He drags the six blocks under the hat and names it (default « case »). The palette shows the pink « case ».
- The main programme (pre-laid moves, his calls): he drops « case » into the 8 slots between the moves (case 1, 2, 3 in
  a column, then two side by side 4 | 5 shifted by 0,3 m, then 6, then 7 | 8). ▶: the robot paints the marelle, 3,6 m
  high, ending at $(0 ; 3)$ facing north; the main programme has 31 blocks and 8 calls; 19,2 m of paint (the shared
  sides are painted twice: the line writes $8 \times 2{,}4 = 19{,}2$).
- A call dropped where a move should be: the robot paints a case over the previous one — the overlap glows — « Ta case
  est peinte sur la case 2 : le robot n'a pas avancé avant. »

**VIVRE, goal 2 — « La cible ».** M. Garnier wants a target game: three squares from the same corner, 0,7 m, 1,3 m and
1,9 m. « Ton bloc « case » ne fait que des cases de 0,6 m. » He pulls the 0,6 out of the body onto the hat: the block
becomes « carré (côté) ». His calls: carré (0,7), carré (1,3), carré (1,9). ▶: three nested squares, back at the corner
facing north; 15,6 m of paint ($4 \times 3{,}9$). A call left empty: the robot does not move — « Ton appel n'a pas de
côté : le robot ne sait pas combien avancer. »

**DIRE**

1. « Un bloc personnalisé… » Right: « se définit une fois, puis s'appelle autant de fois qu'il faut. » Wrong: « se
   recopie à chaque case » (« La marelle a huit appels de « case » et une seule définition. »), « peint toujours la
   même chose » (« « carré (côté) » a peint trois carrés de tailles différentes. »).
2. « Dans « carré (côté) », qui choisit la valeur de « côté » ? » Right: « l'appel du bloc, à chaque fois. » Wrong: « la
   définition du bloc » (« La définition n'a écrit que le mot « côté ». »), « le robot, tout seul » (« Le robot a peint
   0,7 m parce que l'appel disait 0,7. »).

**PRÉVOIR.** Calls are dealt; first by eye: « Combien de mètres de ligne ? » (typed); then ▶. Cases: carré (0,9) then
carré (1,3) → 8,8 m · carré (0,7) three times → 8,4 m (the same square painted three times: the world shows it once,
brighter) · carré (1,25) then carré (0,5) → 7 m.

**VARIER**

- **The reverse.** The courtyard is tiled with 0,4 m slabs; M. Garnier's target covers 2, 4 and 6 slabs on a side.
  « Écris les trois appels. » carré (0,8), carré (1,6), carré (2,4); his calls are run on the slab grid and their corners
  fall on the slabs' corners or not.
- **The trap — the stylo left down (family `stylo-baisse`).** Romane's block « plot (côté) » has no « relever le stylo »
  at its end. Her programme: plot (0,4) ; avancer de 1,1 ; plot (0,4). ▶: a stray line of 0,7 m runs between the two
  plots, outside the first one. « Où corriger ? » In the definition (one place) — he drags « relever le stylo » to its
  end; both calls are mended at once. Dropping it in the main programme after the first call: « Tu as réparé cet appel :
  le prochain plot laissera encore le stylo baissé. »
- **Victor's mistake — family `entree-mal-placee`.** He pulled the WRONG number out: his block is « avancer de 0,6 ;
  tourner à droite de côté », and his call carré (1,6) paints 2,4 m of an almost straight line, turned 6,4° in all (the
  ends 2,4 m apart: $\approx 2{,}399$ m). « Qu'a fait Victor ? » Right: « Il a mis l'entrée à la place de l'angle. »
  Wrong: « Il a mal tapé 1,6. » (« Avec 1,6 à cette place, le robot tourne de 1,6° à chaque coin. »), « Le robot est en
  panne. » (« Le robot a fait exactement les blocs de Victor. »). He then moves Victor's input.

**ÉCRIRE — the copy.** « Le robot exécute : carré (1,5) ; avancer de 1,5 ; carré (1,5). Le bloc « carré (côté) » est
celui de la cour. Le robot part vers le nord. 1) Combien de mètres de ligne peint chaque appel ? 2) Combien en tout ? Où
le robot s'arrête-t-il ? 3) Quel appel peint un carré de 2,2 m de côté ? »

- « Un appel peint [[6]] m. »
- « En tout : [[12]] m ; le robot s'arrête [[1,5]] m plus au nord que son départ. »
- « L'appel : carré ( [[2,2]] ). »

## Place 3 — « La piste cyclable » (`piste`, module 3, key `motif-et-boucle`)

**The unknown:** the count — how many times the motif must be repeated to fill the length (or the turn).

**Arrival:** the ride's arrival sign at the new bike path; Zéro walks to the kerb by the first crossing.

**The scene and its budget.** The formula line, y 0–56. The bike path seen from above at 120 px/m (ruler « 1 m »): the
crossing's width, 5,95 m, is 714 px across the scene; the teeth line (« dents de requin », the triangles that say « cédez
le passage » to the bikes) is painted along it. The code area below (y 420–700): the « dent (c) » block already made
(one equilateral tooth: stylo baissé, répéter 3 fois [avancer de c ; tourner à gauche de 120°], relever le stylo), the
« avancer de ☐ » block, and the orange « répéter ☐ fois » mouth. Goal 2 moves to the roundabout: its central island at
120 px/m, 2,4 m across (288 px).

**Objects and gestures (A6):** **the « répéter ☐ fois » mouth** — dragged around blocks (`h.blocks`, C-block: it
opens and swallows the blocks dropped into it); **its count** — typed; **the motif** — the blocks inside the mouth;
**▶** — the robot paints, tooth after tooth, the count ticking down on the mouth (`h.repeat` shows the stamps).

**VIVRE, goal 1 — « Les dents de requin » (the first mission: one clear gesture).** Mme Ferrand: « Des dents de 0,5 m,
espacées de 0,35 m, d'un bord à l'autre : 5,95 m. » Played first: dent (0,5) then avancer de 0,85 — one tooth, one
gap: the robot paints one tooth and stops 0,85 m further. One handle on screen: the mouth (a dotted arrow, once).

- He wraps the two blocks in the mouth and types a count. ▶ with HIS count: 6 stops 0,85 m short of the kerb (« Ta
  dernière dent s'arrête à 5,1 m : il reste 0,85 m jusqu'au trottoir. »); 8 runs over the kerb, the eighth tooth on the
  pavement (« Ta huitième dent est peinte sur le trottoir. »). 7: the robot ends on the kerb, $(5{,}95 ; 0)$; the line
  writes $7 \times 0{,}85 = 5{,}95$; 10,5 m of paint ($7 \times 1{,}5$).
- The second crossing, 7,65 m: he types 9 (the line writes $7{,}65 \div 0{,}85 = 9$).
- The teeth's apex is 0,433 m from the base line (drawn, never written).

**VIVRE, goal 2 — « La rosace du rond-point ».** The roundabout's island gets a rosace of six teeth turned around one
point. The mouth holds dent (1,2) and « tourner à gauche de ☐ ». « Six dents, un tour complet. » He types the angle.
60: six teeth around the point, their outer sides make a hexagon of 1,2 m; 21,6 m of paint; the robot is back facing
east; the line writes $6 \times 60^\circ = 360^\circ$. 50: the sixth tooth leaves a gap, the robot faces 300° — « Tes
six dents ont tourné de $6 \times 50^\circ = 300^\circ$ : il manque un morceau du tour. »

**DIRE**

1. « Pour remplir la largeur d'un passage avec des dents… » Right: « le nombre de tours fois l'avancée d'un motif donne
   la largeur. » Wrong: « on compte les dents sur le dessin de Mme Ferrand » (« Le deuxième passage n'avait pas de
   dessin : 9 se calcule. »), « on divise la largeur par la taille d'une dent » (« $5{,}95 \div 0{,}5 = 11{,}9$ : tu
   oublies l'espace entre deux dents. »).
2. « Pour une rosace de 6 dents, la rotation dans la boucle… » Right: « fait un tour complet en 6 fois : $360^\circ
   \div 6$. » Wrong: « est l'angle d'un triangle équilatéral » (« À 60° ici, c'est vrai pour 6 dents ; avec 8 dents, ta
   rosace ne fermerait pas. »), « est toujours 90° » (« Quatre fois 90° font le tour : six fois, non. »).

**PRÉVOIR.** A crossing is dealt; first by eye: « Combien de dents ? » (typed); then ▶. Cases: 3,6 m with teeth 0,5 m
and gaps 0,4 m → 4 · 7,7 m with teeth 0,5 m and gaps 0,2 m → 11 · 6,5 m with teeth 0,4 m and gaps 0,25 m → 10.

**VARIER**

- **The reverse.** A crossing of 6,3 m must have 9 teeth: « Règle l'avancée. » He types the « avancer de » inside the
  mouth: 0,7 (teeth then 0,5 and gaps 0,2); his value is run and the ninth tooth ends where it ends.
- **The trap — the turn inside the tooth.** Inès put « tourner de 60° » in the tooth instead of 120°: ▶: half a
  hexagon, the tooth never closes, the robot ends at $(0{,}5 ; 0{,}866)$, 1 m from its start. « Pour revenir au départ,
  le robot fait un tour complet en 3 virages : $3 \times 120^\circ = 360^\circ$. » (family `angle-interieur`).
- **Inès's mistake — family `hors-boucle`.** She put « avancer de 0,85 » after the mouth, not inside: ▶: seven teeth
  painted on top of each other, then one move; the robot ends at 0,85 m. « Qu'a fait Inès ? » Right: « L'avancée est
  sortie de la boucle : le motif ne bouge plus. » Wrong: « Elle a mis un mauvais nombre de tours. » (« Sept tours, c'est
  le bon nombre pour 5,95 m. »), « Le robot n'a peint qu'une dent. » (« Il en a peint sept, au même endroit. »).

**ÉCRIRE — the copy.** « Un passage de 4,55 m reçoit des dents de 0,5 m espacées de 0,15 m. Programme : répéter ☐ fois
[dent (0,5) ; avancer de ☐]. 1) Quelle avancée met-on dans la boucle ? 2) Combien de tours ? 3) Combien de mètres de
ligne le robot peint-il ? »

- « Avancée : [[0,65]] m. »
- « Nombre de tours : [[7]]. »
- « Une dent peint $3 \times 0{,}5 = 1{,}5$ m ; en tout [[10,5]] m. »

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au brevet »,
and on its larger right half the BENCH — a live manipulation of the rule's own unknown, about 770 × 620 px, its formula
line on top, centred. A bench shows, it never marks him; it is never on the resume tape.

| Key                            | Formula (top line)                                                    | Trap                                         |
| ------------------------------ | --------------------------------------------------------------------- | -------------------------------------------- |
| `decouper-en-sous-problemes`   | « zone ; vers le centre ; ligne ; vers la zone ; zone » — 5 appels, 4 morceaux | cutting by count, not by job; the same drawing is not the same blocks |
| `bloc-personnalise`            | $\text{carré}(1{,}5)$ : $4 \times 1{,}5 = 6$ m                        | the stylo left down; the input put on the wrong number |
| `motif-et-boucle`              | $7 \times 0{,}85 = 5{,}95$ · $6 \times 60^\circ = 360^\circ$          | the move outside the loop; dividing by the tooth without its gap |

**Window 1 — ✂️ « Découper en sous-problèmes ».** Idea: « Un long programme se découpe en sous-problèmes : chacun fait un
seul travail. Le programme principal les appelle dans l'ordre ; un sous-problème qui revient s'écrit une seule fois. »
Method: 1. Repère ce que fait le robot, travail par travail. 2. Coupe là où un travail finit. 3. Range les morceaux
jumeaux ensemble et écris le programme principal avec leurs noms. Au brevet: the copy of place 1, in its words.

**Bench 1 — « La découpeuse ».** Top, centred: the main programme as names, live. A ribbon dealt (the city-stade, the
bike stalls, the three squares, or a mixed one: a 3 m line, a 1,2 m square, the line again), its plan beside it at
one scale. His hand: the scissors (cut, uncut by tapping a seam), the tray (stack, unstack), a piece tapped paints alone;
« Remonter » rebuilds the ribbon from the main programme and overlays both drawings. Cases: « Le city-stade »,
« Coupé tous les 6 », « Même dessin, autres blocs » (Romane's zone). Quests: « Trouve un découpage en 3 morceaux
différents » (the three squares), « Fais un programme principal de 5 appels ».

**Window 2 — 🧩 « Un bloc personnalisé ».** Idea: « Un bloc personnalisé se définit une fois (sous le chapeau
« définir ») et s'appelle autant de fois qu'il faut. Une entrée laisse un nombre libre : chaque appel le choisit. »
Method: 1. Mets sous « définir » les blocs d'un sous-problème. 2. Sors en entrée le nombre qui change d'un appel à
l'autre. 3. Termine le bloc comme il a commencé (le stylo relevé). Trap: « Un bloc qui laisse le stylo baissé peint ses
trajets ; une entrée mise au mauvais endroit change l'angle au lieu du côté. » Au brevet: the copy of place 2.

**Bench 2 — « L'atelier des blocs ».** Top, centred: « définir carré (côté) » and the live call, e.g. $\text{carré}(1{,}3)
\to 4 \times 1{,}3 = 5{,}2$ m. One plane at 100 px/m (ruler « 1 m », the slab grid of 0,4 m drawn faintly). His hand: the
body's blocks (drag in / out of the hat), any number pulled out as the input (the side, the angle, the count), the stylo
blocks, calls typed (0,1 to 3 m: a 3 m square is 300 px); ▶ ⏭ ⏮. Cases: « La case de 0,6 m », « La cible » (0,7 ;
1,3 ; 1,9), « Le stylo oublié » (Romane), « L'entrée sur l'angle » (Victor). Quests: « Fabrique « rectangle (long,
large) » et peins 1,4 m sur 0,9 m » (4,6 m of paint), « Peins trois carrés qui tombent sur les dalles ».

**Window 3 — 🔁 « Un motif et une boucle ».** Idea: « Une frise ou une rosace répète un motif. La boucle « répéter n fois »
contient le motif ET le déplacement vers le suivant. Frise : $n \times$ avancée $=$ longueur. Rosace : $n \times$ angle
$= 360^\circ$. » Method: 1. Écris le motif une fois. 2. Mets-le dans « répéter », avec l'avancée ou la rotation.
3. Calcule $n$ : longueur ÷ avancée, ou $360^\circ \div$ angle. Trap: « Une avancée sortie de la boucle empile tous les
motifs au même endroit ; une dent seule n'est pas l'avancée : il faut compter l'espace. » Au brevet: the copy of place 3.

**Bench 3 — « La frise ».** Top, centred: $n \times a = L$ or $n \times \alpha = 360^\circ$, live. A strip (frieze) or a
disc (rosace), one plane at 80 px/m. His hand: the motif chosen in a row of four (tooth, square, créneau, triangle —
`h.choiceRow`), its size, the move or the turn, the count; the robot stamps it live (`h.repeat`). Cases: « Les dents du
passage », « La rosace de 6 », « 8 × 45° », « 10 × 36° », « L'avancée hors de la boucle ». Quests: « Une frise de
créneaux sur 4,9 m » (a créneau advancing 0,7 m: 7 motifs), « Une rosace de carrés qui ferme ».

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens a
repair on HIS programme, A8): `coupe-reguliere` (cuts by count — repair: each of his pieces painted alone, he names its
job or « deux travaux »), `meme-dessin` (same drawing taken as same blocks), `stylo-baisse` (a block left pen down —
repair: the stray line glows, he drags « relever le stylo » into the DEFINITION), `entree-mal-placee` (input on the
wrong number — repair: the three numbers of the body light one after the other, the robot runs each case),
`hors-boucle` (the move outside the loop — repair: ⏭ step by step, the motif stays in place), `sans-espace` (divides by
the tooth alone), `angle-interieur` (turns 60° in an equilateral tooth). Repairs are designed for the first, third, fourth
and fifth; the three others keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Que dessine : répéter 4 fois [avancer de 30 ; tourner à droite de 90°] ? » « un carré » ; wrong « un rectangle »
   (« Les quatre côtés font 30 : ils sont égaux. »), « un triangle » (« Le lutin tourne quatre fois. »). Topic « Une
   boucle répéter … fois » (5e).
2. « Chaque angle d'un triangle équilatéral mesure… » $60^\circ$ ; wrong $120^\circ$ (« C'est l'angle dont on tourne
   au bout d'un côté. »), $90^\circ$ (« C'est un angle droit. »). Topic « Les triangles particuliers » (5e).
3. « $7{,}2 \div 0{,}9 =$ ? » 8 ; wrong 0,8 (« $0{,}9 \times 0{,}8 = 0{,}72$. »), 80 (« $0{,}9 \times 80 = 72$. »).
   Topic « Diviser par un décimal » (6e).
4. « Le périmètre d'un carré de 1,7 m de côté ? » 6,8 m ; wrong 3,4 m (« Deux côtés seulement. »), 2,89 m (« C'est son
   aire, en m². »). Topic « Le périmètre » (6e).
5. « mettre score à 35 ; répéter 2 fois [ajouter 12 à score]. score vaut ? » 59 ; wrong 47 (« La boucle tourne deux
   fois. »), 24 (« score ne repart pas de 0. »). Topic « Les variables dans un script » (4e, `variables-dans-un-script`,
   not built: a plain name, never a link).

None of these topics has a built lesson today: each is a plain name.

## The last round

1. **The parcel run — five questions:** « répéter 6 fois [avancer de 85 ; tourner de 60°] dessine ? » (un hexagone ;
   wrong un triangle, six triangles) · « carré (2,3) peint combien de mètres ? » (9,2 ; wrong 4,6, 5,29) · « 7 dents,
   avancée 0,9 m : la frise mesure ? » (6,3 m ; wrong 7,9 m, 0,9 m) · « Dans une dent équilatérale, le robot tourne
   de ? » ($120^\circ$ ; wrong $60^\circ$, $180^\circ$) · « Un bloc personnalisé se définit… » (une fois ; wrong à chaque
   appel, deux fois).
2. **The sort — four programmes**, two trays « frise » / « rosace »: répéter 5 fois [dent ; avancer de 0,8] (frise) ·
   répéter 8 fois [carré (1) ; tourner de 45°] (rosace) · répéter 10 fois [triangle ; tourner de 36°] (rosace) ·
   répéter 3 fois [carré (0,5) ; avancer de 0,5] (frise). Each is run after the sort.
3. **The opening problem as a brevet copy:** « Le robot doit peindre des créneaux le long de la bordure du boulodrome,
   longue de 9,1 m. Le motif est : stylo baissé, avancer de 0,35, tourner à gauche de 90°, avancer de 0,35, tourner à
   droite de 90°, avancer de 0,35, tourner à droite de 90°, avancer de 0,35, tourner à gauche de 90°, relever le stylo.
   1) Quelle longueur de ligne le motif peint-il ? De combien fait-il avancer le robot ? 2) Combien de fois faut-il
   répéter le bloc « créneau » ? 3) Combien de mètres de ligne le robot peint-il ? »

   - « Le motif peint [[1,4]] m et fait avancer le robot de [[0,7]] m. »
   - « Il faut répéter le bloc [[13]] fois. »
   - « Le robot peint [[18,2]] m de ligne. »

**End card:** his opening answer beside the proved one, « 18,2 m ».

## The numbers — all recomputed

Opening: créneau of 0,35 m, 10 blocks, paints 1,4 m, advances 0,7 m; $9{,}1 \div 0{,}7 = 13$; $13 \times 1{,}4 = 18{,}2$;
wrong 9,1 and 1,4; hook at 44 px/m (400 px).

Place 1: pitch 29 × 13,5 (580 × 270 px at 20 px/m); start $(0 ; 4)$ east; ribbon 27 blocks; zone 3,5 × 5,5 centred
($4 + 5{,}5 + 4 = 13{,}5$), 12,5 m of paint; way A 18,5 m rolled, way B 24 m rolled; centre line 13,5 m at $x = 14{,}5$;
total 38,5 m painted, 42,5 m rolled; end $(29 ; 4)$ east · seams 7 | 12 | 15 | 20: 4 different pieces, 5 calls; variant
6 | 11 | 15 | 20 | 26 with twins 1–6 and 21–26 · Léon every 6: 5 pieces, no twin, his 19–24 paints 9 m · Romane's ↻
zone from $(29 ; 9{,}5)$: same drawing, other blocks · Victor's 5,5 × 3,5: 14,5 m · reverse 34 m: ways 17, centre
$x = 17$, end $(34 ; 4)$, 38,5 m · predictions: stalls 2 × 1, 27 blocks, 2 different; three squares of 1,2 m, moves of
2 m, line 6,6 m, 17 blocks, 3 different; line 9 m, strokes 1 m, way back 3 m, 3 different · copy zones 4 × 2,5: 9 m
each, line 10,5 m, total 28,5 m.

Place 2: case 0,6 m, 2,4 m of paint; marelle 8 calls, main programme 31 blocks, 19,2 m, end $(0 ; 3)$ north, height
3,6 m (432 px at 120 px/m), width 1,2 m · target 0,7 ; 1,3 ; 1,9 → 15,6 m · predictions 0,9 + 1,3 → 8,8; 3 × 0,7 → 8,4;
1,25 + 0,5 → 7 · reverse on 0,4 m slabs: 0,8 ; 1,6 ; 2,4 (2, 4, 6 slabs) · Romane plot (0,4), avancer de 1,1: stray
line 0,7 m · Victor carré (1,6) on the angle: 2,4 m painted, ends 2,399 m apart, turned 6,4° · copy carré (1,5) twice
around avancer de 1,5: 6 m each, 12 m, ends 1,5 m north · carré (2,2).

Place 3: tooth 0,5 m (apex 0,433 m), gap 0,35, step 0,85; 5,95 m → 7 teeth, 10,5 m; 6 teeth stop at 5,1 m; 7,65 m → 9
teeth · rosace 6 × dent (1,2) + 60°: hexagon of 1,2 m, 21,6 m, back east; 50° → heading 300° · trap 60° in the tooth:
ends $(0{,}5 ; 0{,}866)$, 1 m from the start · predictions 3,6 / 0,9 → 4; 7,7 / 0,7 → 11; 6,5 / 0,65 → 10 · reverse
6,3 ÷ 9 = 0,7 · Inès: all teeth on one, end 0,85 · DIRE $5{,}95 \div 0{,}5 = 11{,}9$ · copy 4,55 / 0,65 → 7, 10,5 m.

Benches: rectangle 1,4 × 0,9 → 4,6 m; créneaux on 4,9 m → 7 motifs; rosaces 8 × 45°, 10 × 36°.

Check-up and last round: square from 4 × [30 ; 90°]; 60°; $7{,}2 \div 0{,}9 = 8$ (0,72; 72); $4 \times 1{,}7 = 6{,}8$
($1{,}7^2 = 2{,}89$); $35 + 12 + 12 = 59$ · hexagon of 85 closes; $4 \times 2{,}3 = 9{,}2$ ($2{,}3^2 = 5{,}29$);
$7 \times 0{,}9 = 6{,}3$; 120°.

**Collisions (D12).** The script compared every pair of numbers ≥ 10, or with a decimal, that sit together on this page
(66 groups) with every story of the tree (`storiesOf({})`) and every 3e class test: none collides; the official
`node scripts/lesson-bank-numbers.mjs <id> --check …` cannot take this lesson's id (it has no bank yet: « no exercise
bank »), so it was run with `frequence-et-probabilite`'s id on the 185 groups of the chapter's three pages: all CLEAR.
Against every 3e bank (35 banks, other chapters), also none for this page. No pair is shared with « Le club de tennis »
or « La game jam » (compared by script). It MOVED, before this page was written: the pitch 24 / 26 × 13 / 15 (now
29 × 13,5), the opening 9,6 / 0,8 (now 0,35 / 9,1 / 18,2), the marelle's 0,5 m cases (now 0,6), the teeth step (now
0,85), the hexagon of 50 (now 85), Romane's plot (now 0,4 and 1,1), Léon every 5 blocks (it made an accidental twin).
`world/story.test.js` must read the same sources again; a pair that collides at the build is replaced, and the
replacement written here.

**Reserved for this lesson** (the chapter's two other lessons must not use them): 0,35 ; 9,1 ; 13 ; 18,2; 29 × 13,5,
3,5 ; 5,5 ; 14,5 ; 9,5 ; 38,5 ; 42,5 ; 12,5; 34 and 17; 0,6 ; 2,4 ; 19,2 ; 3,6; 0,7 ; 1,3 ; 1,9 ; 15,6; 8,8 ; 8,4;
0,4 ; 1,1; 1,6 and 6,4°; 1,5 ; 12 ; 2,2; 0,85 ; 5,95 ; 7,65 ; 10,5; 1,2 ; 21,6; 6,3 ; 4,55 ; 0,65; 85; 9,2 ; 2,3.

## The voice

Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a question's options; every spoken
sentence is on screen, at most 150 characters; a step waits for the sentence's end, only his gesture cuts it. `spoken`
on `kit2d/spokenMath.js`: « 3,5 » « 3 virgule 5 », « $90^\circ$ » « 90 degrés », « $\text{carré}(1{,}5)$ » « carré de
1 virgule 5 », a block is read by its words (« avancer de 3 virgule 5 », « répéter 7 fois »), « ; » is a pause. Sentences
built on HIS numbers stay text. Run `generate-voice.mjs --count` first and report the characters; later passes take
`--missing`. Sounds: real CC0 recordings in `public/sounds/marking-robot/SOURCES.md` — a small electric motor rolling, a
spray burst (the stylo down), a click (a block snapping), scissors, a magnet (a number pulled onto the hat), children in a
courtyard (far, quiet), a bike bell — through `src/sound/service.js`; the music is « Quiet Study Groove ».

## The walk — `apps/web/e2e/marking-robot.mjs`, 1366×768

On the model of `honey-harvest.mjs` and `nest-boxes.mjs`: every gesture with the real mouse (the scissors along the
ribbon, a piece tapped, a piece stacked, a stack dragged under the hat, a number pulled out onto the hat, a call typed,
the mouth wrapped around two blocks, its count typed, ▶ ⏭ ⏮); a wrong try first in each place (a cut in the middle of a
job, a call over the previous case, 6 then 8 teeth), asserting the right value is NOT on screen and HIS is; the
prediction run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its card;
`noCover` on every place; the map as a teacher and as a student; `E2E_RESUME=1` inside each place; the last round and
the end card. Count the presses of the longest answer (« 28,5 »: four keys; the ribbon: four cuts and one stack; the
marelle: one stack and eight calls dropped).

## The files

- World: `apps/web/src/lessons/common/gameworld/markingRobot/` (`MarkingRobot.jsx`, `engine.js` on `mountWorld2d`,
  `art.js`, `field.js` — pure: the turtle interpreter in metres and degrees with pen state, a ribbon's pieces and their
  traces, twin test block for block, the main programme rebuilt from the pieces, frieze and rosace closure —,
  `labs.js` (`benchOf`: « La découpeuse », « L'atelier des blocs », « La frise »), `markingRobot.css` (prefix `rb`),
  `markingRobot.test.js`, `places/common.js`, `places/city.js`, `places/cour.js`, `places/piste.js`), on
  `kit2d/place.js › placeKit`.
- Lesson: `apps/web/src/lessons/college/3e/algorithmique_programmation/programmer-avec-des-blocs/programmer-des-blocs-personnalises/`
  (the chapter folder is new): `lesson.blueprint.mjs` with the texts above (`npm run lesson:build` generates
  `lesson.config.js`, the knowledge sheets, the revision page and the exercises), `world/story.js` (the kit2d STORY),
  `world/story.test.js` (its own oracle), `world/voice.js` on `kit2d/spokenMath.js`, `world/journey.js` (KEYS above),
  `deck.js` and `deck.test.js`, the pack on `marking-robot`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- « Mon labo »: the three benches are the lesson's atelier seeds; no new atelier is asked here.

## The risks

1. **The `code/` gesture verbs do not exist yet.** `GESTURE_LIBRARY_DESIGN.md` §6 lists `h.blocks`, `h.defineBlock`,
   `h.runner`, `h.repeat`; `kit2d/gestures/` has `core/`, `geom/`, `tracks/` only. This lesson needs `h.cut` (on a
   ribbon of blocks), `h.stack`, `h.defineBlock`, `h.blocks` (C-block mouth), `h.runner`, `h.repeat`, `h.choiceRow`.
   They must be built in the kit (shared by the chapter's three lessons), not in the world. Build them first.
2. **Scratch-like, not Scratch.** The blocks imitate Scratch's look and words (French Scratch 3 wording) without its
   logo or its name on screen (« des blocs, comme dans Scratch » is said once by Mme Ferrand; the brevet says
   « Scratch »: the copies may name it).
3. **The robot works in metres**, Scratch's sprite in « pas »: the brevet's exercises use pas and degrees. The check-up
   and the last round use bare numbers (30, 85) for the screen sprite; the places use metres for the robot. Window 2 says
   it once: « Le robot avance en mètres ; un lutin de Scratch avance en pas. »
4. **A ground seen from above, Zéro standing at its edge** with the tablet, at his standing size, never on the plan; the
   robot is drawn on the plan at its scale (0,6 m wide: 12 px at 20 px/m — a loupe follows it while it runs). Check each
   place's first screenshot by eye.
5. **Twin pieces must match block for block and number for number**: a twin test on the drawing would accept Romane's ↻
   zone. `field.js` compares the blocks; the drawing comparison is only shown.
6. **The 27-block ribbon in three rows**: a seam at a row's end must be cuttable (the row break is not a seam: it is
   drawn as a fold). The scissors snap to the nearest seam within 20 px; a tap-tap alternative.
7. **Showing the right answer.** Running HIS programme shows his error, never the right count, seam or input. In
   PRÉVOIR alone the world runs its own result, then deals a new case (A8).
8. **No bank, no class test yet.** `npm run lesson:build` generates them from the blueprint; their numbers must be
   checked against « Reserved » above.
