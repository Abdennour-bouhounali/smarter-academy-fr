# 2D design — `probabilite-deux-epreuves` on its own world « La nouvelle sonnerie » (`school-chime`)

**Status:** designed on 2026-12-11 by the main session. Not validated by the founder. Every number below was
recomputed by a script the same day (`probabilite-deux-epreuves-nums.mjs`, « every line ok », its collision check run
with `kit/authoring/test/bank.js` against the lesson's bank and the chapter's stories); `world/story.test.js` must
recompute them again with its own oracle. **Checked adversarially the same day** by a second, independent script
(`probabilite-deux-epreuves-check.mjs`: every table enumerated cell by cell, every scene and bench size, every pair
against the bank and the chapter): its corrections are in this version (the racks' and wheels' notes kept within the
instruments, the high notes defined, two cases and a parcel wrong answer moved off colliding pairs, two DIRE reasons
that were false, the copies' holes, the layouts at 1366×768, the brush's hit rule, the sibling's name Sacha).

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the
lessons of the 3D family and of this chapter already on kit2d — `histogramme` (`gameworld/schoolbagDay/`, the same
chapter), `trouver-le-pgcd` (`gameworld/nestBoxes/`, its `labs.js › benchOf` for the benches). The world it leaves is
`tunable-world` (« La fête du collège », kinds `pairs` and `chance`): its photo booth, giant dice and wheel of stars do
NOT come back.

**Gestures** (named by what the student does, then the verb of `docs/reports/GESTURE_LIBRARY_DESIGN.md` §6 that
carries it): *strike in order* (two presses, a first object then a second — `h.tap` `mode:'ordered'`, `max:2`), *drop
on an edge* (a label carried to the left or the top edge of a grid, snapping to the next free row or column —
`h.carry` with two targets, the edges, on an `h.cells` grid `resizable`), *tap to hear* (a cell plays its two notes —
`h.tap`), *throw* (the cup dragged and released, two dice roll — `h.roll` `device: die(6)` ×2, one batch of 1), *brush
along a line of cells* (one stroke paints the cells it passes over — `h.brush` `mode:'paint'` on `h.cells`, its hit
rule below), *spin a wheel* (`h.spin`, outcome drawn at release, turns from the drag's distance), *lay a film on a
grid* (a transparent strip snapping to a row or a column — `h.carry`, targets the rows or the columns), *size a cover*
(a felt hung from the board's top-left corner, its free bottom-right corner dragged and snapping to whole cells —
`h.point` on the lattice of cell corners, `max:1`), *drag a boundary round a wheel* (bench 3 — `h.turn` with
`step: 360/n`), *set a notch* (bench 2's faces — `h.stops`), *type a number* (`h.ask`), *pick a word* (`h.choiceRow`,
`deal:true`).

## The brief — each skill and where it is taught

| Learning point                                                        | Key (id kept)                               | Place                          |
| --------------------------------------------------------------------- | ------------------------------------------- | ------------------------------ |
| P1 — the double-entry table of all the outcomes of two épreuves       | `K.tableau` « la clé du tableau »           | 1. Le carillon (module 1)      |
| P1 — an outcome is ORDERED; the same wheel twice has its doubles      | `K.tableau` (its window)                    | 1. Le carillon, VARIER         |
| P2 — a probability by counting the favourable cells                   | `K.cases` « la clé des cases »              | 2. Le menuet aux dés (module 2)|
| P2 — the 11 sums are not equiprobable, the 36 cells are               | `K.cases` (its window)                      | 2. Le menuet aux dés           |
| P3 — « au moins une fois » through « aucune fois »                    | `K.aumoins` « la clé du "au moins une fois" » | 3. La loge (module 3)        |
| P3 — « au moins une fois » is not « exactement une fois »             | `K.aumoins` (its window)                    | 3. La loge, VARIER             |
| check-up: a probability by counting, a table's cells, $1 - p$         | the parcel run                              | kit2d `createParcelRun`        |

The three keys, their ids (`tableau`, `cases`, `aumoins`) and their order stay (`world/places.js › K` today, the
kit2d STORY's `keys` tomorrow): three places, one per learning point (A4bis: none of the three is a small technique;
each needs its own situation and gesture). The modules of `lesson.config.js` keep their ids, numbers, slugs, stages,
colours and learning points; titles and descriptions are rewritten:

- description: « Au collège, composer la nouvelle sonnerie avec le hasard : ranger toutes les sonneries dans un tableau
  à double entrée, compter les cases favorables au menuet aux dés, passer par « aucune fois » pour « au moins une
  fois ». »
- 01 « Le carillon » — « Une lame grave, puis une clochette : ranger toutes les sonneries dans un tableau. »
- 02 « Le menuet aux dés » — « Deux dés choisissent la mesure : compter les cases de chaque pupitre. »
- 03 « La loge de la sonnerie » — « Au moins une note aiguë : poser le feutre sur les cases qui n'en ont aucune. »
- 04 « La fiche », 05 « Problème de la leçon » (the opening problem, written), 06 « Évaluation »: their texts name the
  chime, no longer the fair.

**The words, each lived before it is stated** (A7): *épreuve*, *issue* (ordered: (do ; mi) is not (mi ; do)),
*expérience à deux épreuves*, *tableau à double entrée*, *équiprobable* (the cells) — place 1; *événement*, *cases
favorables*, $p(A) = \dfrac{\text{favorables}}{\text{toutes}}$ — place 2; *au moins une fois*, *aucune fois*,
*événement contraire*, *exactement une fois* (the contrast) — place 3. Window 1 never says « favorable » or
« contraire »; window 2 never says « au moins ». No tree, ever (out of the programme): only tables.

## The story — its own, logical

The collège changes its bell. The old buzzer hurts the ears; the music club will compose the new « sonnerie »: TWO
notes, drawn by chance every week by a small machine with wheels of equal parts, so that nobody knows the next one.
Before it rings in the corridors, the club must know every chime it can play and how likely each one is.

- **Zéro** arrives at the collège on the kit's cargo bike (the ride and the stage start are Ligne Express's, A20), leaves
  it at the gate and walks inside: on foot indoors in the three places, at his standing size, beside the instruments.
- **People:** Mme Arnaud (the music teacher), Nora and Yasmine (two pupils of the club), M. Lemoine (the CPE, who
  decides what rings in the yard), Théo (whose mistakes are discussed).
- **Three places, three rooms:** the music room (the chime machine and its two racks), the « salle polyvalente » where
  the club rehearses a minuet whose measures two dice choose (a real musical game, published in 1792 — the composer's
  name is not given: its attribution is uncertain), the « loge » at the entrance where the bell is set.
- **Why music, not another fair:** ORDER is heard. (do ; mi) goes up, (mi ; do) goes down — two cells, two different
  chimes. The double (la ; la) repeats a note. Every cell of every table can be played: a cell is an outcome the
  student hears, which is what makes it a piece that adds to the lesson (every-piece-interactive). Nothing on screen
  depends only on sound: every cell also shows its two note names and an arrow ↗ / ↘ / → for up, down, repeated.
- No money, no bet, no prize, no brand. A die and a wheel are experiments; « parier » is never said.

**Used elsewhere, so not here:** deliveries, food truck, rocket club, snow week, orchard, panoramic tower, party road,
posters, BD festival, cake frame, judo, talent show, science stand, schoolbags, honey harvest, nest boxes, mural,
automata museum, pyramids, treetop park, swimming pool, school fair, shared garden, film club, juice bar, canal and
market, print workshop, hike, tower's lifts. **The bank** speaks of coins, urns, bags of tokens, a video game's
character and decor, a teacher's draw, clothes taken without looking (Tom, Lou, Adam, Nina, Yanis), weather cards,
spinning tops: none of their stories is used. Inès (the talent show's pupil) is not a name here.

## The opening question

**Asked at the start, by instinct, nothing judged:** « Chaque matin, la nouvelle sonnerie tire deux notes, l'une
après l'autre, sur la même roue de 7 parts égales : do, ré, mi, fa, sol, la, si. Yasmine adore le la. Quelle est la
probabilité d'entendre au moins une fois la ? » Answers (shuffled): « $\dfrac{2}{7}$ » (one chance in 7, twice: the
instinct), « $\dfrac{13}{49}$ », « $\dfrac{1}{49}$ » (the la twice). The card's picture: the loudspeaker of the
corridor and the wheel of 7 notes; nothing of the answer. Its clip says the question alone.

**Proved at the end** as a brevet copy: $7 \times 7 = 49$ cells; without la, $6 \times 6 = 36$; so
$1 - \dfrac{36}{49}$ $= \dfrac{13}{49}$; and $\dfrac{2}{7}$ $= \dfrac{14}{49}$ counted the cell (la ; la) twice.

## Rules shared by the three places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; the room is the whole scene, decor pale,
  instruments and shapes brand blue; the notes have seven soft colours, always with their names.
- **The table is a real object of each room** — a cork board, a score on an easel, the loge's pegboard — with SQUARE
  cells of the same size across and down (the table's own « orthonormal » rule: 64 px up to 6 × 6, 56 px for 7
  columns, 48 px for 7 × 7 and 8 × 8 on the pegboard; one size per table, never a different width and height), its first épreuve on the LEFT edge (rows), its second on the TOP edge (columns), the edges labelled
  « 1re note » / « 2e note » (or « dé rouge » / « dé bleu »).
- The formula line is at the top, centred, in KaTeX. A card's formula fits the card: one `$…$` per « = »
  ($1 - \dfrac{9}{16}$ $= \dfrac{7}{16}$). Formulas are read through `kit2d/spokenMath.js`.
- **The machine judges.** A count he types is RUN: the board fills, the felt is laid, the stands light up. What he set
  stays on screen.
- A number is typed (« ⌨ tape le nombre »). A fraction is two fields, numerator over denominator; an equal fraction is
  accepted ($\dfrac{1}{6}$ for $\dfrac{6}{36}$) and then written both ways. A wrong answer keeps his value, says what is
  wrong with HIS answer, never the right one, never « faux ». A prediction is run, then a new case is dealt. Choices
  are shuffled at display.
- **No line of a copy prints the answer of another hole**; the same number asked twice is a hole twice.
- A drop is accepted anywhere on the edge or the grid he aims at; a refused piece glides back. Every drag snaps to whole
  cells (± half a cell), a tap is an alternative to every drag (tap the piece, tap the place), a hint after a pause.
- **The brush's hit rule:** a cell is painted when the stroke passes within 0.35 of a cell of its CENTRE (22 px on
  64 px cells), never when it only crosses its edge or its corner: a stroke along a diagonal passes through the
  corners shared with the neighbours, and a hand wobbles; the dead zone keeps them white. A tap on a cell paints it
  too; a second stroke or tap on a painted cell unpaints it.
- **Any other wrong answer** (not one of the families below) gets one sentence on HIS value and the object to look
  at, never the right value: a count « Ton nombre, [n], n'est pas le nombre de cases : touche-les. », a fraction whose
  denominator is not the table's « Ton dénominateur, [q], n'est pas le nombre de cases du tableau. », else « Ton
  numérateur, [p], ne compte pas les cases de l'événement : touche-les. ».
- A beat's final answer stays at least 2.5 s on screen when the voice is off.
- **11 and 36 never stand on one line of `story.js`** (the bank writes $\dfrac{11}{36}$ on 8 lines): the « 11
  pupitres » and the « 36 cases » are said in two sentences, and where a right and a wrong answer mix them
  ($\dfrac{6}{36}$ with $\dfrac{1}{11}$, place 2 goal 2 and its trap, the parcel of the sum 6), each fraction is
  written on its own line.
- One unknown per place: the NUMBER of outcomes (place 1), the FAVOURABLE cells of an event (place 2), the CONTRARY
  block (place 3).

| Place | Unknown | Gesture | Object |
| ----- | ------- | ------- | ------ |
| Le carillon | how many outcomes, and what one is | drop on an edge (+ strike in order to hear) | note labels, the cork board, the two racks |
| Le menuet aux dés | which cells, out of all | brush along a line of cells (+ throw) | the score of sums, the 11 stands |
| La loge | the block of « aucune fois » | size a cover (+ lay a film) | the felt, two films, the pegboard |

Against the chapter (no-copy test): the orchard's crates, ribbon and levelled stacks; the schoolbags' beam scale,
tokens in slots, cut strip and sliding frame — no row shares (unknown, gesture) with this table. The two other lessons
of the unit (`probabilite-une-epreuve`, `frequence-et-probabilite`) were designed at the same hour; their pages were read by
the check (risk 9): no shared story, gesture pair or pupil left.

## Place 1 — « Le carillon » (`carillon`, key `K.tableau`, module 1)

**The unknown:** how many outcomes two épreuves have, and what one outcome is.

**The scene:** the music room. On the table, the chime machine: on the left the rack of LOW wooden bars (« lames
graves »), on the right a frame of small HIGH bells (« clochettes »), a little wheel of equal parts above each rack. Two
mallets. On the wall, a cork board « Les sonneries possibles », empty, its left edge « 1re note : une lame », its top
edge « 2e note : une clochette ». Each bar and bell wears a paper label with its note. Zéro stands at the table.

**Layout (scene 960 × 712, origin top-left):** the formula line y 0–56, centred. The table x 20–410, its top at
y 400: the rack of bars x 30–210 (up to 5 bars, 30 px wide, pitch 36, from 150 px long for do to 110 px for sol), the
frame of bells x 230–400 (up to 7 bells Ø 22, pitch 24), each rack's little wheel Ø 72 above it at y 300, the
mallets on the table's edge. Zéro x 420–480, feet at y 700, his standing size (about 170 px). The cork board x 484–948,
y 70–650: its left edge a label column 72 px wide, its top edge a label row 40 px high, the grid from (556, 110):
up to 5 rows × 7 columns of 56 px (392 × 280). PRÉVOIR's « HIS number » tag sits above the board's top-right corner.
Racks are capped by the instruments: 5 bars (do, ré, mi, fa, sol — the xylophone's recorded bars) and 7 bells (ré,
mi, fa, sol, la, si, do aigu — the hand bells' recorded notes); no case asks for more.

**Objects and what they do (A6):** a bar — struck, it sounds and lights as « 1re note »; a bell — struck after a bar,
it closes a chime; a chime card — pinned in its cell; a label — carried to an edge, it opens a row or a column; a cell
— tapped, it plays its two notes in order; the two wheels — spun, they choose a chime and its cell blinks.

**VIVRE, goal 1 — « Jouer toutes les sonneries » (Nora).** Racks: 2 bars (do, sol), 3 bells (mi, la, si). Nora plays
one under his eyes first: do, then mi; the chime's card (two coloured dots, « do ↗ mi ») flies to the board and is
pinned at the row « do », the column « mi ». Then he strikes: a bar, then a bell (*strike in order*). Each new chime is
pinned in its cell; the table grows from his strikes.

- A chime he already played: its card pulses where it is: « Celle-là est déjà au tableau. »
- A bell first: « Une sonnerie commence par une lame grave. » (the bell rings alone, nothing is pinned).
- When the 6 cells are full: Nora: « 2 lames, 3 clochettes : 6 sonneries, et chacune a sa case. »

**VIVRE, goal 2 — « Le tableau d'abord » (Yasmine).** New racks: 3 bars (do, fa, sol), 5 bells (ré, mi, la, si, do
aigu). Yasmine: « Trop de sonneries à jouer une à une : prépare le tableau. » He carries each label to an edge (*drop on
an edge*): a bar's label to the left edge opens a ROW, a bell's to the top edge a COLUMN; the empty cells appear at the
crossings, and each can be tapped (*tap to hear*).

- A bell's label on the left edge: refused, it glides back: « Le bord gauche reçoit la 1re note : une lame. »
- Labels all laid: 15 cells. « Combien de sonneries ? » He types; a cell count is accepted at 15. Wrong 8: « 8 compte
  les notes. Une sonnerie en joue deux : touche une case. » (the cell he taps last plays its two notes). Wrong 16:
  « Ton tableau n'a pas autant de cases. »

**DIRE**

1. « Pourquoi 3 lames et 5 clochettes donnent-elles 15 sonneries ? » Right: « Chaque lame va avec chacune des 5
   clochettes : 3 lignes de 5 cases. » Wrong: « On ajoute : 3 + 5. » (« 8 compte les notes, pas les sonneries. »),
   « On compte chaque note deux fois. » (« Le tableau n'a pas 16 cases. »).
2. « Une case du tableau, c'est… » Right: « une issue : une lame, puis une clochette. » Wrong: « une note. » (« Une
   case joue deux notes. »), « une épreuve. » (« Une épreuve, c'est tirer la lame, ou tirer la clochette : un bord du
   tableau. »).

**PRÉVOIR.** « La machine reçoit 4 lames et 7 clochettes. » By eye first: « plus de 20 sonneries, ou moins ? ». Then he
types the number; HIS number stays beside the board while the machine lays its 4 + 7 labels and fills the cells row by
row, its counter running to 28. « Pourquoi ? » « 4 lignes de 7 cases. » Cases dealt after it: 5 and 6 → 30, 3 and 6 →
18, 5 and 7 → 35.

**VARIER**

- **The reverse.** « Le club veut exactement 14 sonneries, avec 2 lames. Combien de clochettes ? » He types; the board
  shows 2 rows of HIS number of columns (7: 14 cells), its counter at 2 × HIS number; above 7 the extra columns are
  drawn with blank labels (up to 12, at 32 px), so a wrong number is shown as his, never refused for its size.
- **The trap: one rack used twice.** Yasmine's idea for the canteen: the SAME frame of 3 bells (mi, la, si), its wheel
  spun twice. The board gets the same three labels on both edges. He taps (mi ; la) — it goes up —, then (la ; mi) — it
  goes down —, then (la ; la) — the note repeats. « Combien de sonneries ? » Right 9. Wrong 6: « Ta liste n'a pas les
  sonneries où la même clochette sonne deux fois. » (family `double`). Wrong 3: « Ta liste n'a pas de doubles, et
  compte une seule fois (mi ; la) et (la ; mi) : l'une monte, l'autre descend. » (family `ordre`).
- **Théo's notebook** (family `somme`): « 2 lames et 6 clochettes : 2 + 6 = 8 sonneries. » « Qu'en dis-tu ? » Right:
  « Il a ajouté : chaque lame va avec chacune des 6 clochettes. » Wrong: « Il a oublié une note. » (« Il n'y a que 8
  notes : il n'en a oublié aucune. »), « C'est juste. » (« La lame do va déjà avec 6 clochettes à elle seule. »). Then
  he types the right count (12).

**ÉCRIRE — the copy.** « Pour la sonnerie de la récréation, la machine tire une lame parmi 3 (do, fa, sol), puis une
clochette parmi 7, sur deux roues partagées en parts égales. 1) Justifier qu'on peut ranger toutes les sonneries dans
un tableau à double entrée. 2) Combien y a-t-il de sonneries possibles ? 3) Quelle est la probabilité de chacune ? »

- « Une ligne par [[lame|clochette|sonnerie]], une colonne par clochette : chaque case est une issue. »
- « Le tableau a [[3]] lignes et [[7]] colonnes. »
- « Il y a [[21]] sonneries possibles, toutes [[équiprobables|de plus en plus rares]]. »
- « Chaque sonnerie a une probabilité de $\dfrac{1}{\ldots}$ : [[21]]. »

## Place 2 — « Le menuet aux dés » (`menuet`, key `K.cases`, module 2)

**The unknown:** the favourable cells of an event, out of all the cells.

**The scene:** the « salle polyvalente », the club's rehearsal. Left: the piano, and in front of it a row of 11 small
music stands numbered 2 to 12, each holding one measure of a minuet. Centre: a felt dice tray, a red die, a blue die, a
cup. Right: the great score on an easel — the table 6 × 6, rows « dé rouge » 1 to 6 downwards, columns « dé bleu » 1 to
6 rightwards; each cell shows its two small dice faces and NOT its sum. Zéro stands under the easel.

**Layout:** the formula line y 0–56. The piano x 20–260, y 90–330; the dice tray with its cup x 280–460, y 220–340.
The 11 stands in a row along the floor, x 30–470, pitch 40 (each 34 px wide), their shelf at y 640, each stand's
counter (« 6 cases ») on its foot, y 650–700; above the shelf, y 420–636, the empty room of the stacks. The easel x
500–940: its label column 56 px, its label row 40 px, the grid 6 × 64 px = 384 from (556, 130) to (940, 514). Zéro
x 820–880, feet at y 700. The cascade: each cell, as it slides, shrinks from 64 to 36 px and lands on its stand's
shelf — stacks of 36 px squares, at most 6 high (216 px), one column per stand.

**Objects:** the cup — thrown, the two dice roll, their cell blinks, the stand of their sum lights and the piano plays
its measure; a cell — brushed, it shows its sum and takes its stand's colour if it belongs to it; a stand — tapped, its
measure plays and its counter shows the cells painted for it; the piano's lid — nothing (decor).

**VIVRE, goal 1 — « Quel pupitre joue le plus ? » (Mme Arnaud, Nora, Yasmine).** Mme Arnaud throws once under his eyes:
red 3, blue 4; the cell (3 ; 4) blinks, stand 7 lights, its measure plays. He throws three times (*throw*): each throw
lights its cell and its stand; nothing is counted (counting throws is the next lesson). Nora: « 11 pupitres : chacun a
une chance sur 11. » Yasmine: « Regardons les cases. Lesquelles appellent le pupitre 7 ? » He paints them with the
brush (*brush along a line of cells*): one stroke along the cells he chooses. The cells of the sum 7 lie on one
diagonal — a single stroke along it paints all six.

- A brushed cell whose sum is not 7: it shows its sum, plays its stand, stays white: « Cette case appelle le pupitre
  9. »
- All the 7s painted: stand 7's counter « 6 cases ». Then stand 2: one cell, (1 ; 1). Then stand 12: one cell.
- Then the whole score cascades (the world, not his gesture): each diagonal slides down under its stand, and the 36
  cells stand in 11 stacks of 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 — a tower in the middle, one cell at each end. Yasmine:
  « Les pupitres n'ont pas tous autant de cases. »

**VIVRE, goal 2 — « La probabilité de la mesure 7 ».** « Quelle est la probabilité que le piano joue la mesure 7 ? »
He types the numerator and the denominator. $\dfrac{6}{36}$ (or $\dfrac{1}{6}$) is accepted. Wrong
$\dfrac{1}{11}$: « Ta fraction compte les pupitres : ils n'ont pas tous autant de cases. » (family `sommes-egales`).
Wrong $\dfrac{6}{11}$: « Les cases favorables se comptent sur toutes les cases du tableau, pas sur les pupitres. »
(the denominator; same family).

**DIRE**

1. « Pourquoi compter des cases, et pas des pupitres ? » Right: « Les cases ont toutes autant de chances ; les
   pupitres, non. » Wrong: « Parce qu'il y a plus de cases. » (« Plus nombreuses ne veut pas dire équiprobables. »),
   « Parce que le piano préfère le 7. » (« Le piano joue la mesure que les dés choisissent. »).
2. « La case (rouge 2 ; bleu 5) et la case (rouge 5 ; bleu 2)… » Right: « deux issues différentes, de même somme. »
   Wrong: « une seule issue, comptée une fois. » (« Dans l'une, le dé rouge montre 2 ; dans l'autre, 5. »), « deux
   cases, mais une seule compte. » (« Chaque case a autant de chances que les autres. »).

**PRÉVOIR.** « La mesure 10 ? » By eye first: « plus souvent que la 7, ou moins ? ». He types the fraction; HIS
fraction stays while the score paints the 10's diagonal and stand 10's counter runs to 3:
$\dfrac{3}{36}$. « Pourquoi ? » « (4 ; 6), (5 ; 5), (6 ; 4). » Cases dealt after it: « une mesure de 10 à 12 » →
$\dfrac{6}{36}$; « la mesure 5 » → $\dfrac{4}{36}$; « les deux dés montrent la même face » (the OTHER diagonal: an
event that is not a sum) → $\dfrac{6}{36}$.

**VARIER**

- **The reverse.** « Quel autre pupitre est appelé aussi souvent que le 5 ? » He taps a stand; its diagonal paints
  beside the 5's; the two lengths are compared. Right: 9. Another stand stays painted with its own length: « Le
  pupitre 8 a 5 cases ; le 5 en a 4. »
- **The trap: one wheel of 11 parts.** Nora replaces the dice by ONE wheel of 11 equal parts numbered 2 to 12. « Avec
  la roue, la probabilité de la mesure 7 ? » Right: $\dfrac{1}{11}$ — « Ici, oui : une seule épreuve, des parts
  égales, pas de tableau. » Wrong $\dfrac{6}{36}$: « La roue n'a pas de dé rouge ni de dé bleu : chaque part est une
  issue. » Then: « Même nombres, deux expériences : la roue et les deux dés. »
- **Théo's notebook** (family `ordre`): « La mesure 4 : 1 + 3 et 2 + 2, donc 2 cases. » Right: « Il a oublié (3 ; 1) :
  le dé rouge et le dé bleu ne sont pas le même dé. » Wrong: « Il a oublié 4 + 0. » (« Un dé n'a pas de face 0. »),
  « C'est juste. » (« Brosse la diagonale du 4 et compte. »). Then he types $\dfrac{3}{36}$.

**ÉCRIRE — the copy.** « Au menuet aux dés, on lance un dé rouge et un dé bleu, équilibrés, numérotés de 1 à 6 ; la
somme des deux faces choisit la mesure que joue le piano. 1) Combien d'issues l'expérience a-t-elle ? 2) Dans combien de
cases du tableau la somme vaut-elle 8 ? 3) Calculer la probabilité que le piano joue la mesure 8 et comparer avec la
mesure 7. »

- « Le tableau a [[6]] lignes et [[6]] colonnes : [[36]] issues équiprobables. »
- « La somme 8 occupe [[5]] cases. »
- « $p(\text{mesure } 8) = \dfrac{\ldots}{\ldots}$ : [[5]] sur [[36]]. »
- « La mesure 8 est jouée [[moins souvent|plus souvent|aussi souvent]] que la mesure 7. »

## Place 3 — « La loge de la sonnerie » (`loge`, key `K.aumoins`, module 3)

**The unknown:** the block of « aucune fois » — « au moins une fois » is what it leaves.

**The scene:** the loge at the entrance, the bell's cabinet open on the wall: the chime machine with ONE wheel (the
same wheel is spun twice), a pegboard grid « La sonnerie de la semaine » (the table, rows « 1re note », columns « 2e
note », the notes in the wheel's order: low ones first, high ones last), a shelf with two transparent coloured films,
a hook with a grey felt (the felt mutes the cells it covers), the window on the yard. M. Lemoine at his desk; Zéro by
the cabinet.

**What « aiguë » means here** (said by M. Lemoine at the first spin, and true in every case of the place): the machine
plays its low notes — do, ré, mi, fa, sol — on its wooden bars and its high notes — la, si, do aigu — on its bells;
only a bell carries to the end of the yard. Every wheel of the place takes its notes in that order, low first. (The
place 3 copy and the opening ask for one named note, « do aigu » or « la »: that event is said in their statement.)

**Layout:** the formula line y 0–56. The window on the yard x 20–230, y 70–180; the cabinet's wheel Ø 180 centred at
(130, 300); the shelf with the two films x 250–410, y 110–160 (each film a strip one cell wide and as long as the
grid); the felt on its hook x 250–330, y 190–260. M. Lemoine's desk x 20–220, y 520–700; Zéro x 250–310, feet at
y 700. The pegboard x 484–940: a label column 56 px, a label row 40 px, the grid from (540, 120): 64 px cells up to
6 × 6, 48 px for 7 × 7 and 8 × 8 (384 × 384 at most). The felt hangs from the grid's top-left corner: only its
bottom-right corner moves.

**Objects:** the wheel — spun twice, it lights its cell, the corridor's loudspeaker plays it and the yard hears it
(a high note reaches the end of the yard: pupils turn their heads); a film — laid on a row or a column, it tints its
cells; the felt — sized by its corner and slid, it covers a block of whole cells, which then only thud when tapped; a
cell — tapped, plays (or thuds under the felt).

**VIVRE, goal 1 — « Une note aiguë pour la cour » (M. Lemoine).** The wheel has 4 equal parts: do, mi, sol (low) and la
(the only high one). He spins it twice, three times (*spin a wheel*): each chime lights its cell. M. Lemoine: « Je veux
au moins un la : sinon, au fond de la cour, on n'entend rien. Combien de cases en ont au moins un ? »

- He lays the films (*lay a film on a grid*): the film « 1re note : la » on the la row, the film « 2e note : la » on
  the la column (the first film lies only across, the second only down). The cell (la ; la) under both turns doubly
  tinted and rings twice. A film laid on another line stays where he put it, and its cells ring without la: « La
  ligne du mi n'a pas de la en 1re note. »
- He types the count. Right 7. Wrong 8: « La case (la ; la) est sous les deux films : ton compte la prend deux
  fois. » (family `coin`).
- M. Lemoine: « Plus simple : cache les cases qui n'ont AUCUN la. » He takes the felt and sizes it by its corner
  (*size a cover*) over the do / mi / sol rows and columns: 3 × 3 = 9 cells, muted. A felt too big covers cells with
  a la: they show red through the felt, and the world names the one nearest his corner: « Le feutre couvre
  (sol ; la) : elle a un la. » Too small, it leaves cells without la uncovered: they ring, and the world names the
  one nearest his corner: « (mi ; sol) n'a pas de la, et elle sonne encore. » The felt stays at his size until he
  changes it.
- Laid right, the formula line writes itself: $16 - 9 = 7$ (the 7 he counted with the films), then
  $p(\text{aucun la}) = \dfrac{9}{16}$ and « Et la probabilité d'au moins un la ? » He types a fraction: right
  $\dfrac{7}{16}$, and only then the line becomes $1 - \dfrac{9}{16}$ $= \dfrac{7}{16}$. Wrong $\dfrac{9}{16}$:
  « $\dfrac{9}{16}$, c'est la probabilité de n'avoir AUCUN la : celle des cases sous le feutre. » (family `contraire`).

**VIVRE, goal 2 — « Le feutre seulement ».** A wheel of 6 equal parts: do, ré, mi (low), la, si, do aigu (high). « Au
moins une note aiguë ? » No films this time: the felt alone. He sizes it to the low block (3 × 3 = 9 of the 36 cells)
and types the probability: $\dfrac{27}{36}$ (or $\dfrac{3}{4}$). Wrong $\dfrac{9}{36}$: the `contraire` sentence.
Any other fraction gets the shared fallback on HIS numbers. No film is offered here (the films of 3 high notes would
lead to $\dfrac{18}{36}$, a bank pair).

**DIRE**

1. « « Au moins une note aiguë » est le contraire de… » Right: « « aucune note aiguë ». » Wrong: « « deux notes
   aiguës ». » (« La case (la ; si) est dans les deux à la fois : un événement et son contraire n'ont aucune case en
   commun. »), « « une seule note aiguë ». » (« La case (do ; la) est dans les deux à la fois : un événement et son
   contraire n'ont aucune case en commun. »).
2. « Pourquoi le feutre plutôt que les films ? » Right: « Les cases sans note aiguë forment un seul bloc : on le compte
   d'un coup, sans compter deux fois. » Wrong: « Parce que le feutre est plus grand. » (« Sur la roue de 4, il couvre
   9 cases, et il en reste 7. »), « Parce que les films se trompent. » (« Les films comptent juste, à condition de
   ne pas prendre la case du coin deux fois. »).

**PRÉVOIR.** « Une roue de 3 parts : do, sol, la. Au moins un la : plus d'une chance sur deux, ou moins ? » By eye
first, then he types the fraction; HIS fraction stays while the felt lays itself (2 × 2 = 4 of 9) and the formula
writes $1 - \dfrac{4}{9}$ $= \dfrac{5}{9}$. « Pourquoi ? » « 4 cases sans la sur 9. » Cases dealt after it (« au
moins une note aiguë »): do, la, si → $1 - \dfrac{1}{9}$ $= \dfrac{8}{9}$; do, ré, mi, fa, la, si, do aigu (7 parts,
3 high) → $1 - \dfrac{16}{49}$ $= \dfrac{33}{49}$; do, ré, mi, fa, la, si (6 parts, 2 high) → $1 - \dfrac{16}{36}$
$= \dfrac{20}{36}$.

**VARIER**

- **The reverse.** « Sur une roue de 8 parts (de do à do aigu, les notes cachées), « aucune note aiguë » a pour
  probabilité $\dfrac{25}{64}$. Combien de parts graves ? » He sizes the felt on the 8 × 8 pegboard until it covers 25 cells (5 × 5), then types 5. The felt
  stays at his size; a wrong size shows its own count (« Ton feutre couvre 16 cases. »).
- **The trap: « exactement une fois ».** Back to the wheel of 4 (one la). M. Lemoine: « Et si je veux UN SEUL la, pas
  deux ? » The films come back; he lifts the corner (la ; la) off (it is the only cell with two). Right
  $\dfrac{6}{16}$. Wrong $\dfrac{7}{16}$: « $\dfrac{7}{16}$ compte aussi (la ; la), où le la sonne deux fois. »
  (family `exactement`). Then: « Au moins une fois : une fois OU deux fois. »
- **Théo's notebook** (family `coin`): « Une roue de 2 parts, do et la. Au moins un la : 2 + 2 = 4 cases sur 4, c'est
  sûr ! » « Qu'en dis-tu ? » Right: « Il a compté (la ; la) deux fois : la case (do ; do) n'a pas de la. » Wrong:
  « C'est vrai, c'est sûr. » (he taps (do ; do): it rings with no la), « Il fallait 2 sur 4. » (« Ton 2 ne prend
  que les cases où le la sonne une fois : touche (la ; la). »). Then he types the probability ($\dfrac{3}{4}$).

**ÉCRIRE — the copy.** « La sonnerie du gymnase tire deux notes, l'une après l'autre, sur une roue de 8 parts
égales : do, ré, mi, fa, sol, la, si, do aigu. Seul le do aigu s'entend de l'autre bout du terrain. On pourra
s'aider d'un tableau à double entrée. 1) Combien d'issues cette expérience a-t-elle ? 2) Combien d'issues ne
comportent aucun do aigu ? 3) Calculer la probabilité d'entendre au moins une fois le do aigu. »

- « Le tableau a [[64]] cases équiprobables. »
- « Sans do aigu : [[7]] lignes et [[7]] colonnes, soit [[49]] cases. »
- « « Au moins un do aigu » est le contraire de « [[aucun do aigu|deux do aigus|un seul do aigu]] ». »
- « $p(\text{au moins un do aigu}) = 1 - p(\text{aucun})$ : [[15]] sur [[64]]. »

## The windows — the three keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, « Au
brevet », and on its larger right half the BENCH — a live manipulation of the rule's own unknown, about 770 × 620 px
(founder, 2026-12-11), its formula line on top, centred. A bench shows, it never marks him; it is never on the resume
tape. Wording from today's `world/yard.js › YARD.steps` and `world/knowledge.js`, shortened to a card, examples
replaced by the chime's numbers.

| Key         | Formula                                                     | Trap                                                                  |
| ----------- | ----------------------------------------------------------- | --------------------------------------------------------------------- |
| `K.tableau` | $3 \times 5 = 15$                                           | adding (3 + 5); forgetting the doubles and the order on one wheel used twice |
| `K.cases`   | $p(\text{mesure } 7) = \dfrac{6}{36}$ $= \dfrac{1}{6}$      | the sums are not equiprobable; (2 ; 5) and (5 ; 2) are two cells     |
| `K.aumoins` | $1 - \dfrac{9}{16}$ $= \dfrac{7}{16}$                       | 4 + 4 takes the corner twice; « exactement une fois » ≠ « au moins »  |

**Window 1 — 🎼 « Deux épreuves : le tableau à double entrée ».** Idea: « Une expérience à deux épreuves enchaîne deux
expériences aléatoires. Une issue est formée des deux résultats, dans l'ordre : (do ; mi) n'est pas (mi ; do). Le
tableau à double entrée a une ligne par issue de la première épreuve et une colonne par issue de la seconde : chaque
case est une issue. Si les issues de chaque épreuve sont équiprobables, les cases le sont aussi. » Method: 1. Les
issues de la 1re épreuve en lignes. 2. Celles de la 2de en colonnes. 3. Nombre d'issues = lignes × colonnes. Trap:
« On n'ajoute pas : 3 + 5 compte des notes. Quand la même roue sert deux fois, (la ; la) est une issue, et (mi ; la),
(la ; mi) en sont deux. » Au brevet: the copy of place 1.

**Bench 1 — « Les deux casiers ».** Top, centred: $a \times b = \ldots$, live. Left (x 0–260 of the 770 × 620
bench), the two racks: he adds or removes a bar (1 to 5) or a bell (1 to 7) by dragging it in or out of its rack from
a spare box under it (`h.carry`, a tap on the box adds one, a tap on a bar removes it); right (x 290–760), the board
at 56 px (72 + 7 × 56 = 464 wide); right, the cork board grows or shrinks live, one
row per bar, one column per bell, square cells; every cell plays when tapped (↗ ↘ →). A switch « Une seule roue, deux
fois »: both edges carry the same notes, the diagonal of doubles is outlined. Cases: « 2 lames, 3 clochettes » (6),
« Le piège : 3 + 5 » (3 and 5: the 8 labels first laid in ONE column, each cell playing one note only — « une seule
note : ce n'est pas une sonnerie » —, then set on their two edges: 15), « Une roue, deux fois » (3 bells: 9, the three
doubles outlined, (mi ; la) and (la ; mi) side by side). Quests: « Règle les casiers pour 21 sonneries » (3 and 7: the only
way with 5 bars and 7 bells), « Avec une seule roue, fais 25 sonneries » (5).

**Window 2 — 🎲 « Compter les cases favorables ».** Idea: « Un événement est réalisé par certaines issues : ses cases
favorables. Quand les cases du tableau sont équiprobables, $p(A) = \dfrac{\text{cases favorables}}{\text{toutes les
cases}}$. » Method: 1. Dresse le tableau. 2. Repère les cases de l'événement. 3. Divise leur nombre par le nombre de
cases. Trap: « Les sommes n'ont pas autant de chances : la somme 7 occupe 6 cases, la somme 2 une seule. (2 ; 5) et
(5 ; 2) sont deux cases. » (11 is not written on this card.) Au brevet: the copy of place 2.

**Bench 2 — « Le pupitre des sommes ».** Top, centred: $p(\ldots) = \dfrac{\text{favorables}}{\text{toutes}}$, live,
then its value. Left (x 0–170), two dice whose number of faces he sets (4, 6 or 8 each, dragged on a three-notch selector);
centre (x 190–560), the score in 40 px square cells (8 × 40 = 320 at most) with each cell's two faces; under it
(y 420–600) the stands of every possible sum, pitch 32 (15 stands for 8 and 8: 480 px); an event chosen
by dragging a marker along the stands (« somme = $s$ », a range « de $s$ à $t$ », or « même face »). The favourable cells
light, and « Ranger » cascades the diagonals into stacks in the score's own area (32 px squares, at most 8 high:
256 px), each stack above its stand. Cases: « La mesure 7 » ($\dfrac{6}{36}$),
« La mesure 2 » ($\dfrac{1}{36}$), « Le piège : une roue de 11 parts » (the dice replaced by one wheel numbered 2 to 12:
every part equal, no table), « Deux dés à 4 faces, somme 5 » ($\dfrac{4}{16}$). Quests: « Trouve une mesure de
probabilité $\dfrac{3}{36}$ » (4 or 10), « Avec deux dés à 4 faces, trouve la somme la plus probable » (5).

**Window 3 — 🔔 « Au moins une fois : par le contraire ».** Idea: « « Au moins une fois » veut dire une fois ou deux
fois. Son événement contraire est « aucune fois » : ses cases forment un seul bloc, facile à compter. » Formula
$p(\text{au moins une fois}) = 1 - p(\text{aucune fois})$. Method: 1. Compte les cases de « aucune fois ». 2. Calcule
sa probabilité. 3. Retire-la à $1$. Trap: « 4 + 4 prend la case (la ; la) deux fois. « Exactement une fois » n'a pas
la case (la ; la) : ce n'est pas « au moins une fois ». » Au brevet: the copy of place 3.

**Bench 3 — « La roue et le feutre ».** Top, centred: $1 - \dfrac{(n-k)^2}{n^2}$ written with his numbers, e.g.
$1 - \dfrac{9}{16}$ $= \dfrac{7}{16}$, live. Left (x 0–260), a wheel of $n$ equal parts (2 to 8, set on a notch row under it) whose last $k$ parts he paints
high (1 to $n - 1$) by dragging a boundary round the wheel (the parts are coloured « grave » / « aiguë », no note
names); right (x 320–760), the $n \times n$ pegboard at 48 px (384 at most), the felt on the low block
(sizable by hand — it snaps to whole cells, and a cell with a high note shows red under it), the two films on demand,
a switch « exactement une fois » that lifts the high-high block off. Cases: « 4 parts, un la » ($\dfrac{7}{16}$), « Le
piège : 4 + 4 » (both films, the corner glowing twice), « Exactement une fois » ($\dfrac{6}{16}$), « 6 parts, 3
aiguës » ($\dfrac{27}{36}$). Quests: « Avec UNE seule part aiguë, dépasse une chance sur deux » ($n = 2$ or $3$),
« Rends « aucune fois » égale à $\dfrac{1}{4}$ » (half the parts high: 2 and 1, 4 and 2, 6 and 3, 8 and 4).

**Mistake families** (named in `story.js`, one repair sentence each; the second of a family since the last repair opens
a repair on HIS numbers, A8): `somme` (adds the outcomes of the two épreuves — repair: his two racks' labels laid on
ONE edge, each cell plays one note, then on two edges: one row of $b$ cells per label, then ONE choice between two
writings « $a + b$ » / « $a \times b$ »), `sommes-egales` (takes the 11 sums as equiprobable — repair: the score
cascades into its 11 stacks under HIS stand, then one choice « 1 case sur 11 pupitres » / « $k$ cases sur 36 »), `coin`
(counts the corner twice — repair: the two films on HIS wheel, the corner lifted and laid beside: « comptée deux
fois »), `ordre` (takes (2 ; 5) and (5 ; 2) as one), `double` (forgets (la ; la)), `contraire` (gives $p$(aucune) for
$p$(au moins)), `exactement` (takes « au moins » for « exactement »). Repair gestures are designed for `somme`,
`sommes-egales` and `coin`; the four others keep their reason only (`Planned`).

## The check-up — knowledge only, easy first, no clock, never evidence

1. « Dans une table d'addition, la case de la ligne 4 et de la colonne 5 contient… » 9; wrong 20 (« C'est le
   produit. »), 45 (« Tu as écrit 4 et 5 côte à côte. »). Topic « La table d'addition » (a name).
2. « Un tableau a 5 lignes et 3 colonnes. Combien de cases ? » 15; wrong 8 (« 5 + 3 compte les bords, pas les
   cases. »), 25 (« Il n'a que 3 colonnes. »). Topic « Compter les cases d'un tableau » (a name).
3. « Une roue a 8 parts égales, dont 3 bleues. La probabilité de tomber sur le bleu ? » $\dfrac{3}{8}$; wrong
   $\dfrac{3}{5}$ (« 5 compte les parts qui ne sont pas bleues. »), $\dfrac{1}{3}$ (« Il y a 8 parts, pas 3. »). Topic
   « Calculer une probabilité en comptant les issues » (link: `probabilite-une-epreuve`).
4. « $1 - \dfrac{4}{15}$ = … » $\dfrac{11}{15}$; wrong $\dfrac{3}{15}$ (« Tu as retiré 1 au numérateur : $1$, c'est
   $\dfrac{15}{15}$. »), $\dfrac{4}{14}$ (« Tu as retiré 1 au dénominateur. »). Topic « Soustraire des fractions » (a
   name).
5. « Un événement a pour probabilité 0,55. Son événement contraire a pour probabilité… » 0,45; wrong 0,55 (« C'est la
   probabilité de l'événement lui-même. »), 1,55 (« Une probabilité ne dépasse pas 1. »). Topic « L'événement
   contraire » (4e, a name: the lesson is not built).

## The last round

1. **The parcel run — five questions:** a die of 4 faces, then a wheel of 5 parts: how many outcomes (20; wrong 9, 4)
   · two dice of 6 faces: $p$(sum 6) ($\dfrac{5}{36}$; wrong $\dfrac{1}{11}$, $\dfrac{1}{6}$) · a coin thrown twice:
   $p$(at least one « pile ») ($\dfrac{3}{4}$; wrong $\dfrac{1}{2}$, $\dfrac{1}{4}$) · a wheel of 9 parts, one green,
   spun twice, $p$(no green) $= \dfrac{64}{81}$: $p$(at least one) ($\dfrac{17}{81}$; wrong $\dfrac{64}{81}$,
   $\dfrac{2}{9}$) · two dice of 4 faces: $p$(the same face twice) ($\dfrac{4}{16}$; wrong $\dfrac{1}{16}$,
   $\dfrac{4}{8}$).
2. **The sort — four notebooks**, two trays (« une épreuve : on compte les parts », « deux épreuves : on dresse le
   tableau »): the wheel of 11 parts numbered 2 to 12, $p$(7) (one, $\dfrac{1}{11}$) · the red and the blue die,
   $p$(sum 7) (two, $\dfrac{6}{36}$) · a bag of 5 tokens, 2 red, one draw (one, $\dfrac{2}{5}$) · the wheel of 4 notes
   spun twice, at least one la (two, $\dfrac{7}{16}$). The world plays the answer: the two-épreuves tray draws the
   notebook's table.
3. **The opening problem as a brevet copy:** « La nouvelle sonnerie tire deux notes, l'une après l'autre, sur une roue
   de 7 parts égales : do, ré, mi, fa, sol, la, si. On pourra s'aider d'un tableau à double entrée. 1) Combien
   d'issues cette expérience a-t-elle ? 2) Combien d'issues ne comportent aucun la ? 3) Calculer la probabilité
   d'entendre au moins une fois la. 4) Yasmine pensait $\dfrac{2}{7}$. Expliquer son
   erreur. »

   - « Le tableau a 7 lignes et 7 colonnes : [[49]] issues équiprobables. »
   - « Sans la : [[6]] lignes et [[6]] colonnes, soit [[36]] cases. »
   - « $p(\text{au moins un la}) = 1 - \dfrac{\ldots}{\ldots}$ : [[36]] sur [[49]], donc [[13]] sur [[49]]. »
   - « $\dfrac{2}{7}$, c'est [[14]] cases sur [[49]] : Yasmine a compté la case (la ; la) [[deux fois|une fois|zéro
     fois]]. »

**End card:** his opening answer beside the proved one, « $\dfrac{13}{49}$ : un peu plus d'une chance sur 4 ».

## The numbers — all recomputed

Place 1: $2 \times 3 = 6$ · $3 \times 5 = 15$ (wrong 8, 16) · $4 \times 7 = 28$ (> 20) · $5 \times 6 = 30$ ·
$3 \times 6 = 18$ · $5 \times 7 = 35$ (racks ≤ 5 bars, ≤ 7 bells) · $14 \div 2 = 7$ · one rack of 3 twice: 9 (6 without the doubles, 3 unordered;
diagonal 3) · Théo $2 + 6 = 8$, $2 \times 6 = 12$ · copy $3 \times 7 = 21$.

Place 2: the sums of two dice of 6 faces, 2 to 12, occupy 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 cells of 36 · 7 → 6
($\dfrac{1}{6}$) · 2 → 1 · 10 → 3 · 10 to 12 → 6 · 5 → 4 · same face → 6 · as often as 5: 9 only · 4 → 3 (Théo 2) ·
copy 8 → 5 · (2 ; 5) and (5 ; 2) both 7.

Place 3 (a wheel of $n$ parts, $k$ high, spun twice: « aucune » $(n-k)^2$, « au moins une » $n^2 - (n-k)^2$): 4 and 1 →
9 and 7 of 16 (films $4 + 4 = 8$, « exactement » 6) · 6 and 3 → 9 and 27 of 36 ($\dfrac{3}{4}$; both high 9) · 3 and 1 →
4 and 5 of 9 ($\dfrac{5}{9} > \dfrac{1}{2}$) · 3 and 2 → 1 and 8 of 9 · 7 and 3 → 16 and 33 of 49 · 6 and 2 → 16 and
20 of 36 · (high = la, si, do aigu; every wheel's notes listed) · 2 and 1 → $\dfrac{3}{4}$ (Théo $2 + 2 = 4$) · 8 and 3 → 25 and 39 of 64 (5 low) · copy 8 and 1 → 49 and 15
of 64 · opening 7 and 1 → 36 and 13 of 49, $\dfrac{2}{7} = \dfrac{14}{49}$, both la $\dfrac{1}{49}$.

Benches: 21 = 3 × 7 (the only way with ≤ 5 bars and ≤ 7 bells) · 25 = 5 × 5 · $\dfrac{3}{36}$ for sums 4 and 10 · two dice of 4: sum 5 has 4 of 16 cells,
the most · one high part above $\dfrac{1}{2}$ only for $n = 2, 3$ · « aucune » $= \dfrac{1}{4}$ only for (2, 1), (4, 2),
(6, 3), (8, 4).

Check-up and last round: $4 + 5 = 9$ · $5 \times 3 = 15$ · $\dfrac{3}{8}$ · $1 - \dfrac{4}{15} = \dfrac{11}{15}$ ·
$1 - 0{,}55 = 0{,}45$ (was $\dfrac{5}{12}$, the wheel of `frequence-et-probabilite`, and $0{,}3$, the last round of
`probabilite-une-epreuve`) · $4 \times 5 = 20$ (wrong 9 and 4) · sum 6 → 5 of 36 · coin twice $\dfrac{3}{4}$ · 9 and 1 → 64 and 17 of 81,
$\dfrac{2}{9} = \dfrac{18}{81}$ · two dice of 4, same face 4 of 16.

**Collisions (D12).** The script compared every pair of numbers ≥ 10 that sit together on this page (13 ; 49, 36 ; 49,
14 ; 49, 27 ; 36, 16 ; 49, 33 ; 49, 16 ; 36, 20 ; 36, 25 ; 64, 39 ; 64, 49 ; 64, 15 ; 64, 64 ; 81, 17 ; 81, 18 ; 81,
14 ; 28, 18 ; 30, 18 ; 35, 30 ; 35, 28 ; 30) with the lesson's bank and the chapter's stories (`etendue-d-une-serie`, `histogramme`), as
they were on 2026-12-11: none is taken. It MOVED, before this page was written: a rack of 4 used twice (12 ; 16, the
two stories), then of 5 (20 ; 25, `histogramme` — and the parcel run's wrong 25 beside 20, moved to 4 by the check);
the check's case « 5 parts, 3 high » ($\dfrac{21}{25}$, the bank) and « 4 parts, 3 high » ($\dfrac{15}{16}$, the bank),
both refused for « 6 parts, 2 high »; the films 12 + 12 = 24 (12 ; 24, `etendue-d-une-serie`); the wheel of
6 with 2 high (16 ; 20, `histogramme`); Théo's 10 ; 16 and 18 ; 36 (the bank); a wheel of 5 (16 ; 25 and 9 ; 25, the
bank) and of 6 with one high (25 ; 36, 11 ; 36, the bank). **11 ; 36** is the bank's ($\dfrac{11}{36}$ on 8 lines) and
the dice game's own two numbers: they never stand on one line of `story.js`. `world/story.test.js` must read the same
sources again (`storiesOf({ unitOf: 'probabilite-deux-epreuves' })`, the two sibling lessons included once they have
stories); a pair that collides at the build is replaced, and the replacement written here.

## The voice

As in the chapter's lessons: Zéro's voice (Cloud TTS Chirp 3 HD Puck) reads instructions and feedback, never a
question's options; every spoken sentence is on screen, at most 150 characters; a step waits for the sentence's end,
only his gesture cuts it. `spoken` on `kit2d/spokenMath.js`: « $\dfrac{6}{36}$ » « 6 sur 36 », « (do ; mi) » « do, puis
mi », « (rouge 2 ; bleu 5) » « 2 au dé rouge, 5 au dé bleu », « $p(A)$ » « la probabilité de A », « $1 - \dfrac{9}{16}$ »
« 1 moins 9 sur 16 », « $3 \times 5$ » « 3 fois 5 », « = » « est égal à »; « do aigu » is said so, never « do prime ».
Sentences built on HIS numbers (« Ton feutre couvre 16 cases. ») stay text. Run `generate-voice.mjs --count` first and
report the characters; later passes take `--missing`.

**Sounds** (SOUND.md is the authority): real CC0 recordings, one file per NOTE and per instrument — a wooden xylophone
bar (do3 to sol3: do, ré, mi, fa, sol — the low notes everywhere), a small hand bell (ré5 to do6: ré, mi, fa, sol, la,
si, do aigu — the loge's high notes la, si, do aigu are these bells), a piano (the 11 measures of the 1792 minuet, public-domain score,
played on a CC0 sampled piano), dice rolled on felt, a wheel's ratchet, a felt laid down (a soft thud), a film laid (a
light rustle), the school's old buzzer once in the intro —, credited in `public/sounds/school-chime/SOURCES.md`, through
`src/sound/service.js`. The music « Quiet Study Groove » plays as everywhere, and is DUCKED TO SILENCE while a chime or
a measure plays (risk 1).

## The walk — `apps/web/e2e/school-chime.mjs`, 1366×768

On the model of `honey-harvest.mjs` and `schoolbag-day.mjs`, with `CR_FROM` (start at a place: `carillon`, `menuet`,
`loge`, `last`) and `CR_NOVOICE` (voice off, the 2.5 s holds checked). Real mouse gestures: two strikes in order, a bell
struck first, labels dropped on edges (one on the wrong edge, glided back), a cell tapped (its notes and arrow read),
the cup thrown, a stroke along the 7's diagonal (no neighbour painted: the hit rule) and a stroke that crosses a 9, a stand tapped, two films laid, the felt
sized one cell too big then right, the wheel spun. A wrong try first in each place (8 at the board, $\dfrac{1}{11}$ at
the minuet, 8 then $\dfrac{9}{16}$ at the loge), asserting the right value is NOT on screen and HIS is; the prediction
run then a new case dealt; each copy with one wrong hole, then right; no formula wider than its card (the longest:
$1 - \dfrac{16}{49}$ $= \dfrac{33}{49}$); `noCover` on every place; the map as a teacher and as a student; `E2E_RESUME=1`
inside each place (the felt's size and the painted cells come back as he left them); the last round and the end card.
Presses of the longest answers: a fraction, four digits and one field change ($\dfrac{33}{49}$); place 1 goal 2, eight
label drops (or eight taps); the loge's felt, one drag.

## The files

- World: `apps/web/src/lessons/common/gameworld/schoolChime/` (`SchoolChime.jsx`, `engine.js`, `art.js`, `field.js` —
  the tables, their square cells, sums, diagonals, blocks, the felt's snapping, the cascade into stacks, the note
  pitches and arrows —, `labs.js` (`benchOf`: « Les deux casiers », « Le pupitre des sommes », « La roue et le
  feutre »), `schoolChime.css`, `schoolChime.test.js`, `places/common.js`, `places/carillon.js`, `places/menuet.js`,
  `places/loge.js`), prefix `cr` (not `sc`: `.sc-ask`, `.sc-bar` (tunable `scale`) already use `sc-`), on `kit2d/place.js › placeKit` and the gesture library once it exists.
- Lesson: `world/story.js` becomes the kit2d STORY (keys `tableau`, `cases`, `aumoins` kept), `world/story.test.js`,
  `world/voice.js`, `deck.js`, `deck.test.js`, the pack on `school-chime`. `practice.js`, `evidence.js`,
  `knowledge.js`, `revision.js`, `board/` (if any) stay, their texts corrected where they name the photo booth, the
  giant dice or the wheel of stars (`knowledge.js`'s examples become 3 × 5, the minuet's 7, the wheel of 4 notes);
  `lesson.config.js` gets the texts above. Today's road (`world/places.js`, `world/yard.js`, `world/waves.js`,
  `places.test.js` on `tunable-world`) leaves once nothing reads it.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs`.
- `tunable/pairs/` then has no lesson if `frequence-et-probabilite` and `probabilite-une-epreuve` leave too
  (`tunable/chance/` is imported by this lesson's `places.js` and by others): list what still reads each kind before
  deleting anything, and report it.
- « Mon labo »: the lesson has no atelier of its own yet (`lessonlab/workbench/`); one is owed (A16, checklist line 19)
  and is not designed here — bench 3 is its natural seed.

## The risks

1. **Music in a music world.** The kit's music under the instruments would sound wrong: it must be ducked to silence
   while a note sounds and come back after (SOUND.md has `talking`; a « playing » duck may have to be added — the
   founder's word on the service if it changes). The notes must be IN TUNE (recordings per pitch, never a synth
   mistaken for a bell) and short (a chime ≤ 1.2 s, a measure ≤ 2 s) so nothing waits on them.
2. **Nothing may rest on hearing alone:** a student with sound off reads each cell's two names and its arrow ↗ ↘ →;
   the walk runs with sound off too.
3. **Throwing is not simulating.** The dice and the wheel are thrown a few times to SEE a cell light; no throw is
   counted, no frequency shown (that is `frequence-et-probabilite`).
4. **11 and 36** never on one line of the story (the bank's $\dfrac{11}{36}$); the minuet's trap is said in two
   sentences.
5. **The diagonals.** Equal sums lie on anti-diagonals only if the rows go 1 to 6 downwards and the columns 1 to 6
   rightwards: fixed, tested; « même face » is the OTHER diagonal — the brush must not confuse the two (a stroke paints
   the cells it crosses, nothing else).
6. **The felt makes one block only if the low notes come first** on both edges: the wheels' order is fixed (low first,
   high last), the bench's boundary only moves the high parts at the end. A wheel whose high note sits in the middle
   would split the block: never dealt.
7. **Order in place 1.** With two different racks the order is automatic (a bar first); it is only in the trap (one
   rack twice) that (mi ; la) and (la ; mi) differ — that is where the window's « dans l'ordre » comes from. Keep it.
8. **The 1792 game** is shown as a real musical game; its composer is not named (attribution uncertain); the 11
   measures are its own public-domain bars, not a recording of a living performer.
9. **Siblings designed in parallel.** `probabilite-une-epreuve` (« Le samedi des jeux », `games-saturday`) and
   `frequence-et-probabilite` (« Le fablab du collège », `school-fablab`) were read by the check: neither uses music,
   bells, a minuet or a school bell; the fablab has a pupil Sacha, so this page's Sacha became Yasmine. Both use dice
   and wheels (the chapter's objects): the founder may still find three probability worlds too close — his word.
10. **Showing the right answer.** A typed count is run as a prediction (the board fills) only in PRÉVOIR; in VIVRE and
    VARIER a wrong count keeps HIS number and the reason, the board is not completed for him; the felt keeps his size.
