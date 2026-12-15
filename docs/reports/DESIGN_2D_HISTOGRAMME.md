# 2D design — `histogramme` on its own world « La pesée des cartables » (`schoolbag-day`)

This is the design page of the 3e lesson « Lire et tracer un histogramme », the second lesson of chapter 9
« Statistiques et probabilités ». The lesson is to be rebuilt to `GAME_WORLD.md` §0 on `gameworld/kit2d/`, at the level
of the prototype « Ligne Express ».

**Status:** designed 2026-12-10 by a design workflow (3 designs, 3 judges), then verified and corrected the same day,
NOT built.

Once the world is built, the code is right wherever this page differs. All numbers below were computed by script on
2026-12-10 (counts, totals, shares, and the collisions with the bank and with « La journée au verger »).

**Contents:** the brief · the story · the opening question · the rules all places share · place 1, 2, 3 · the windows and
their keys · the check-up · the last round · the graphs · the voice · the walk · the files · the risks · what was taken
from the judges.

## The brief — each skill and where it is taught

| Skill | Where | As |
|---|---|---|
| P1 — read a histogram: the class of a value, the height of a bar = the count of its class | « La pesée » | STAGE (module 1, window `classes`) |
| a value that falls on a bound belongs to the class it opens | « La pesée », 3,0 ; 6,0 ; 8,0 kg | BEAT |
| P2 — represent a raw series by a histogram: each value in one class, once | « Les Tilleuls » | STAGE (module 2, window `tracer`) |
| the sum of the heights is the total count | « Les Tilleuls », the bars laid back down | BEAT |
| a value outside the classes opens a new class | « Les Tilleuls », the late bag | BEAT |
| P3 — the count, then the frequency, of a group of values | « Le Département » | STAGE (module 3, window `groupe`) |
| a bound inside a class: the group cannot be read | « Le Département », 5,5 kg | BEAT |
| check-up: framing a decimal, a count, a total, a frequency, a percentage | the parcel run | kit2d `createParcelRun` |

Out of scope, as the blueprint says: classes of different widths, probabilities.

## The story — logical, its own

A schoolbag is heavy: that is his own week. Mme Perrin, of the Département, has lockers for ONE collège this year. They go
to the collège where the SHARE of 3e bags weighing 6 kg or more is the largest. Two collèges have already weighed theirs:
les Acacias and la Rivière. She decides this evening and has asked the 3e delegates to write the answer with her. Zéro is
one of them. His own collège prepares its file for next year, so the day has three stops, always forward:

1. **Morning, « La pesée »**, in the hall of our collège. Maëlle weighs the bags of 3e B on a beam scale. Each bag
   gives a round TOKEN, which drops into the column of its 1 kg band. The columns of tokens become bars.
2. **Late morning, « Les Tilleuls »**, in the library of the collège across town. Aya has her 3e A on a STRIP of squared
   paper, one mass per square. Cut at the right places, each piece stands up and IS a bar. Then comes a raw sheet that
   nobody has sorted.
3. **Afternoon, « Le Département »**, in Mme Perrin's office. The board shows last year's survey of the collège du Lac. A
   sliding FRAME takes a group of bars. Then 25 magnets become a 5 × 5 square, and four copies of it make 100.

The day ends with the file of les Acacias and la Rivière, written as a brevet copy.

Zéro is on foot in every place, at his own size (150 px). Between places he takes kit2d's ride across town, pure play.
Three different buildings: he never comes back to one.

**People:** Maëlle (our collège), Aya and Nolan (les Tilleuls), Mme Perrin (the Département), Hugo (the teammate who makes
one mistake per place).

**Title lines:**
- title « La pesée des cartables »;
- subtitle « Une journée avec les délégués de 3e »;
- lead « 🎒 La pesée des cartables »;
- hello « Aujourd’hui, je suis délégué ! On pèse les cartables, et ce soir un collège recevra des casiers. »

## The opening question

**Asked at the start, by instinct:** « Le Département a des casiers pour un seul collège : celui où la part des cartables
de 6 kg ou plus est la plus grande. Voici les pesées des Acacias et de la Rivière. Qui aura les casiers ? »

- Answers, dealt anew: « Les Acacias » (right), « La Rivière », « Je ne sais pas encore ». Key: `groupe`.
- After: « Réponse notée. On la vérifiera ensemble ce soir. En route pour la pesée ! »
- The words « histogramme », « classe » and « effectif de la classe » are not used: they are born in place 1.

**The data** (classes of 1 kg, $[2\,;3[$ to $[8\,;9[$), two surveys that exist before the day begins and that no place
builds or reads:

| | $[2\,;3[$ | $[3\,;4[$ | $[4\,;5[$ | $[5\,;6[$ | $[6\,;7[$ | $[7\,;8[$ | $[8\,;9[$ | total | 6 kg or more | share |
|---|---|---|---|---|---|---|---|---|---|---|
| les Acacias | 1 | 2 | 3 | 7 | 8 | 3 | 1 | 25 | 8 + 3 + 1 = 12 | 12 ÷ 25 = 0,48 = 48 % |
| la Rivière | 1 | 5 | 7 | 9 | 8 | 6 | 4 | 40 | 8 + 6 + 4 = 18 | 18 ÷ 40 = 0,45 = 45 % |

Why instinct goes wrong:
- la Rivière has MORE heavy bags (18 against 12) and taller bars on the right, so the eye says « la Rivière ». That is
  the count taken for the share;
- forgetting the class that opens at 6 flips the verdict: 4 ÷ 25 = 16 % against 10 ÷ 40 = 25 %.

**Proved at the end**, as a brevet copy (see « The last round »). closeSay: « Dernière étape : les Acacias et la Rivière,
comme au brevet. Tu as tout pour conclure. »

## Rules shared by the three places

- **One behaviour after a missed prediction, the same everywhere:** only HIS dashed lid (or his own cells) stays; the
  reason is heard to its end; then a new case is dealt. The tokens, the sheet and the frame never show the asked number.
- **The estimate is a line he drags**, by eye, not judged: a pale dashed lid on the named bar (a gauge in place 3). It
  stays, pale, beside his typed number. Never a list of exact answers.
- **A reason says only what is certain about HIS number.** Too big: « Avec 6, ta colonne prend un cartable qui ne pèse
  pas de 6 kg à moins de 7 kg. » Too small: « Avec 4, ta colonne laisse dehors un cartable de sa tranche. » (From place 2
  on, « colonne » becomes « barre » and « tranche » becomes « classe ».)
- **A reason never says the right option in other words**: it only shows why HIS option cannot be.
- **The asked height is never a bound of its own class**, so a student who reads the mass axis is never marked right. A
  unit test holds it for every asked height.
- **Every choice list has three options** (a refused one never leaves only the right one) and is dealt anew at display.
- **Numbers are typed.** The longest answer has 2 digits: 2 key presses.
- A bound value is written « 6 kg pile » in the fixed sentences (screen and voice). The token itself shows « 6,0 ».
- The rule plate of a column says its band in words: « de 6 kg à moins de 7 kg ». Only the plate of the column under his
  hand is shown; seven plates side by side would not fit 40–52 px columns.
- People stay alive between gestures: a right token brings the next pupil sooner, a waiting one shifts his bag. No clock,
  no penalty.

## Place 1 — « La pesée » (`pesee`, module 1, window `classes`)

**The unknown:** the band a mass belongs to, and so what the height of a column counts.

**The words:** « colonne » and « tranche » only; « barre » first comes in the copy. « Histogramme », « classe »,
« borne » and « effectif de la classe » are first said by the window.

### The scene

- The hall fills the 960 × 712 scene: pale wall, notice board, glass doors. Zéro comes in by the doors, on foot.
- Formula plate at the top, centred: « Une colonne par tranche de 1 kg ». After each right token, with his mass:
  $5 \leqslant 5{,}9 < 6$.
- The token board is a kit2d `graph`: 52 px per unit, 0–9 kg × 0–8 bags, origin (420, 640), axes « masse (kg) » and
  « cartables ». Each slot is a square of 1 kg × 1 bag.
- The x axis IS the beam of Maëlle's scale, at the axis's own scale. The beam's column joins it at 0 kg, so the empty
  band 0–2 kg belongs to the scale. The weight is a brass slider 16 px tall on the axis line: it never covers a tick.
- At the foot of each column, two painted fins: the left one closed on its band like « [ », the right one open like « [ ».
  They stand just above the axis line: the tick numbers stay clear.
- The entry row, y 170–222: every column from 2–3 to 8–9 (x 524–888) has its target there, at the same height, so the
  52 px columns snap cleanly. The axis's name « cartables » (x 430–502, y 212) stands over the empty band, beside the row.
- Left part (x 40–400; the board's own numbers start at x 402): Maëlle, Zéro, the platform with ONE bag on it, two bags
  waiting. The mass is written on the scale's card.

### The numbers — 3e B, 20 bags

| Column | Masses (kg) | Count |
|---|---|---|
| 2 to 3 | 2,8 | 1 |
| 3 to 4 | 3,0 ; 3,6 | 2 |
| 4 to 5 | 4,1 ; 4,5 ; 4,9 | 3 |
| 5 to 6 | 5,0 ; 5,2 ; 5,3 ; 5,4 ; 5,6 ; 5,7 ; 5,9 | 7 |
| 6 to 7 | 6,0 ; 6,3 ; 6,6 ; 6,8 | 4 |
| 7 to 8 | 7,4 ; 7,9 | 2 |
| 8 to 9 | 8,0 | 1 |

1 + 2 + 3 + 7 + 4 + 2 + 1 = 20.

### VIVRE

Goals, said by Maëlle: « Ranger les jetons », « Lire une colonne ».

1. **Shown once.** The bag of 4,5 kg is weighed, its token pops out, the weight slides to 4,5 and a dotted path shows the
   token going to its column. He drags that first token himself. The board was empty.
2. **The one gesture:** carry a token over a column (magnetic; a click on a column does it too). It falls slot by slot
   with a clack. His next five: 7,9 ; 6,0 ; 5,9 ; 3,0 ; 8,0.
3. **For an ordinary mass the weight stays at 0** while he decides; it slides to the mass only once his token is right. So
   the axis never points at the column.
4. **For a mass on a bound (6,0 ; 3,0 ; 8,0) the weight slides first**, and a dashed guide climbs from it: it falls exactly
   ON the line between two columns. The guide gives nothing away. He has to decide the side, from the rule plates.
5. The 14 other tokens fall by themselves, quicker and quicker, and the columns grow under his eyes. Then each column is
   outlined in brand blue: bars that touch.
6. He types « Combien de cartables pèsent de 6 kg à moins de 7 kg ? » → **4** (single try, evidence `['classes', 4]`),
   then « Combien de cartables a-t-on pesés ? » → **20**.

| His choice | What the world does and says |
|---|---|
| 6,0 over 5–6 | the token glides back; « Cette colonne s’arrête avant 6 : 6 kg pile n’est pas moins de 6 kg. » |
| 5,9 over 6–7 | glides back; « Cette colonne commence à 6 kg : 5,9 kg est plus léger. » |
| 7,9 over 8–9 | glides back; « Cette colonne commence à 8 kg : 7,9 kg est plus léger. » |
| 3,0 over 2–3, 8,0 over 7–8 | the sentence of 6,0, with 3 or 8 |
| any token over a column further away | glides back; « Cette colonne s’arrête avant 5 kg : 7,9 kg est plus lourd. » or « Cette colonne commence à 7 kg : 3 kg est plus léger. » (his column, his mass) |
| height: 6 or 7 | his number stays; « 6 se lit sur l’axe des masses. La question compte des cartables. » |
| height: another number | a dashed lid at HIS height; « Ta ligne n’est pas au sommet de cette colonne. » |
| total: 7 | « 7, c’est une seule colonne. » |
| total: another number | « Avec 18, des jetons ne sont pas comptés. » or « Avec 22, un jeton est compté plus d’une fois. » (his number) |

### DIRE (reasons dealt anew)

1. « Pourquoi 6 kg pile est-il dans la colonne de 6 à 7 kg ? »
   - right: « Une tranche commence à 6 et s’arrête avant 7 »
   - wrong: « 6 est plus près de 6 que de 5 » → « 5,9 aussi est tout près de 6, et il est dans la colonne d’avant. »
     (`droite`)
   - wrong: « On peut choisir l’une ou l’autre » → « Le même cartable pourrait alors compter deux fois. » (`deux-fois`)
2. « La hauteur d’une colonne, c’est… »
   - right: « le nombre de cartables de sa tranche »
   - wrong: « la masse de son cartable le plus lourd » → « La plus haute monte à 7, et aucun de ses cartables ne pèse
     7 kg. » (`valeur`)
   - wrong: « la largeur de la tranche » → « Toutes les tranches font 1 kg, et les hauteurs sont différentes. » (`valeur`)

### PRÉVOIR — three pupils of 3e C try the scale

Their tokens are GREY: « Juste pour voir ! » He drags the lid by eye, then types the new height. If he is right, the three
tokens fall, « pourquoi ? » is asked, then each pupil takes his token back: « La 3e C aura son propre tableau. » The board
is at 20 again before the next beat.

| Case | Masses | Asked column | Right | The tempting numbers |
|---|---|---|---|---|
| 1 | 6,2 ; 7,0 ; 5,9 | 6 to 7 (4 now) | **5** | 6, 7 |
| 2 | 7,0 ; 8,0 ; 7,6 | 7 to 8 (2 now) | **4** | 5, 3 |
| 3 | 7,9 ; 8,0 ; 8,3 | 8 to 9 (1 now) | **3** | 4, 2 |

« Pourquoi ? »: right « Seules les masses de cette tranche montent la colonne »; wrong « Chaque nouveau cartable monte
toutes les colonnes » → « Un cartable n’a qu’un jeton. »; wrong « On arrondit chaque masse au kilo » → « 5,9 deviendrait 6,
et pourtant il pèse moins de 6 kg. »

### VARIER

- **Reverse (typed):** a token of the column 7–8 has a smudged label. « Ce cartable pèse au moins combien de kg ? » → **7**.
  Another number: « Un cartable de 8 kg pile tomberait dans une autre colonne. » (his number). A miss of 2: « 2, c’est
  la hauteur de la colonne. »
- **Trap (rounding):** the bag of 4,9 kg goes on a finer scale: 4,96 kg. « Faut-il déplacer son jeton ? »
  - right: « Non : 4,96 kg, c’est moins de 5 kg »
  - wrong: « Oui : 4,96 s’arrondit à 5 » → « On range la masse du cartable, pas son arrondi. » (`arrondi`)
  - wrong: « Oui : entre les deux colonnes » → « Un jeton a toujours une colonne : entre deux, il ne compte nulle part. »
    (`deux-fois`)
- **Hugo** looks at the column from 4 to 5 kg (3 tokens): « Elle compte 5 cartables. » « Qu’a fait Hugo ? »
  - right: « Il a lu un nombre de l’axe des masses »
  - wrong: « Rien : la colonne va jusqu’à 5 » → « Compte ses jetons : il n’y en a pas 5. » (`valeur`)
  - wrong: « Il a oublié un jeton » → « Avec un oubli, son nombre serait trop petit. Le sien est trop grand. » (`oubli`)
  - Hugo's number is larger than the column's AND is no column's height. On the tallest column (7 tokens, « 6 »), « il a
    oublié un jeton » would have been a true answer.

### ÉCRIRE — the copy (it opens by itself; 2 kg bands, so a band is not always one unit wide)

> Avant un voyage, on pèse les valises d’un groupe. On les range par tranches de 2 kg et on dessine une barre par
> tranche :
>
> | Masse $m$ (kg) | $8 \leqslant m < 10$ | $10 \leqslant m < 12$ | $12 \leqslant m < 14$ | $14 \leqslant m < 16$ | $16 \leqslant m < 18$ |
> |---|---|---|---|---|---|
> | Hauteur | 3 | 6 | 9 | 4 | 2 |
>
> 1) Dans quelle tranche compte-t-on une valise de 12 kg pile ? Justifie. 2) Combien de valises pèsent au moins 12 kg et
> moins de 14 kg ? 3) Combien de valises a-t-on pesées ?

- 1) « La tranche de 10 à 12 kg [[ne contient pas|contient]] 12 kg pile : la valise est dans la tranche qui commence à
  [[12]] kg. »
- 2) « Je lis la hauteur de la barre : [[9]] valises. »
- 3) « J’additionne les hauteurs des cinq barres : on a pesé [[24]] valises. » (3 + 6 + 9 + 4 + 2 = 24)

Then the window `classes`.

## Place 2 — « Les Tilleuls » (`tilleuls`, module 2, window `tracer`)

**The unknown:** the heights of the bars of a raw series, each value counted once.

### The scene

- The library (CDI), pale shelves and windows, the whole screen. Zéro comes in by its door, on foot.
- Formula plate: « une masse → une case → une barre ». After the window:
  $\text{valeurs} \rightarrow \text{classes} \rightarrow \text{effectifs} \rightarrow \text{barres}$.
- The poster is a kit2d `graph`: 40 px per unit, 0–8 kg × 0–8 bags, origin (520, 650). It starts empty.
- One paper square is 40 × 40 px: exactly 1 kg × 1 bag on the poster. A piece of n squares stood up IS a bar of height n.
- The strip: y 150–190, 18 squares, 720 px wide, x 120–840. Row 2 (y 215–255) waits for Hugo's strip.
- Aya, Nolan and Zéro stand on the left, feet at y 650. The raw sheet hangs above them (x 60–380, y 270–450).
- The band 0–2 kg holds one pale picture, an empty satchel: « Vide, il pèse déjà plus de 1 kg ». It covers no tick number.

### VIVRE, goal 1 — « Couper la bande » (Aya)

3e A, put in increasing order by the spreadsheet:

3,2 ; 3,8 | 4,0 ; 4,3 ; 4,9 | 5,0 ; 5,1 ; 5,2 ; 5,4 ; 5,6 ; 5,7 ; 5,9 | 6,0 ; 6,3 ; 6,5 ; 6,8 | 7,2 ; 7,7

Pieces of 2 ; 3 ; 7 ; 4 ; 2 squares, 18 in all. The right cuts fall after squares 2, 5, 12 and 16.

1. **Shown:** Aya makes the first cut and stands the first piece up.
2. **The gesture:** he brings the scissors to a gap between two squares (17 targets 40 px apart, the nearest wins; a click
   on a gap does it). Snip. The piece turns upright in his hand at once, and he drops it on its column: one cut leads to
   one lift. He makes 3 cuts and 4 lifts.
3. The column under the piece lights with its class; all the targets have the same height.

| His cut | What the world does and says |
|---|---|
| a piece that also holds 5,0, dropped on $[4\,;5[$ | its square 5,0 is ringed, the piece glides back and is taped again; « Ton morceau contient 5 kg pile : 5 n’est pas plus petit que 5. » |
| a piece too short | it stands; nothing is undone. The squares left over make another piece that stacks on it |
| a piece on another column | glides back; « La case 4,3 n’est pas une masse de cette classe. » (the first square that does not belong) |

### VIVRE, goal 2 — « Trier la feuille en vrac » (Nolan)

A blank poster slides in. A half group of 3e D is on a sheet nobody has sorted, 11 sticky labels (no letter of a class
serves in two collèges: 3e B and 3e C are ours, 3e A, 3e D and 3e E are les Tilleuls'):

5,3 ; 6,0 ; 4,6 ; 7,4 ; 5,0 ; 6,7 ; 3,7 ; 5,8 ; 4,0 ; 6,2 ; 5,5

1. Aya does the class $[3\,;4[$: she peels 3,7.
2. The next class is lit. He TAPS each label that belongs to it: the label flies from the sheet onto the lit bar.
   « Classe suivante ▶ » moves the light. 10 taps, 3 times « suivante ».
3. Right counts: $[3\,;4[$ 1 ; $[4\,;5[$ 2 ; $[5\,;6[$ 4 ; $[6\,;7[$ 3 ; $[7\,;8[$ 1.
4. He types « Combien de cartables dans tes barres ? » → **11** (1 + 2 + 4 + 3 + 1). Nobody has said the number before.

| His gesture | What the world does and says |
|---|---|
| taps 6,0 while $[5\,;6[$ is lit | the label goes and comes back; « 6 kg pile n’est pas plus petit que 6. » |
| taps 4,6 while $[5\,;6[$ is lit | comes back; « 4,6 kg n’atteint pas 5 kg. » |
| « Classe suivante » too early | « Il reste sur la feuille une masse de cette classe. » (never which one) |
| total above 11 | « Avec 12, une masse serait comptée plus d’une fois. » (his number) |
| total under 11 | « Avec 10, une masse ne serait dans aucune barre. » (his number) |

### DIRE — built with pieces

The five bars lie down one after the other, end to end, on row 1: a strip of 11 squares, as many as the labels peeled. Its
numbered outline stays. « Pourquoi la somme des hauteurs donne-t-elle le nombre de cartables ? »
- right: « Chaque masse est dans une barre, et une seule »
- wrong: « Parce qu’il y a cinq classes » → « Cinq classes, mais chaque case est un cartable. » (`valeur`)
- wrong: « Parce que le plus lourd pèse 7,4 kg » → « La plus grande masse dit où s’arrête l’axe. » (`valeur`)

### PRÉVOIR — eight bags of 6e, on a raw sheet

He may tap a label to tick it in pencil (a help, not judged). He drags the lid by eye, then types ONE height (the first
one is the evidence of `tracer`, single try). If he is right, the labels line up, the cuts fall, and the asked piece stands
under his lid.

| Sheet | Masses | Asked | Right | Tempting |
|---|---|---|---|---|
| 1 | 6,3 ; 4,4 ; 7,0 ; 5,6 ; 6,0 ; 7,1 ; 6,8 ; 3,7 | $[6\,;7[$ | **3** (6,3 ; 6,0 ; 6,8) | 4 with 7,0 ; 2 without 6,0 |
| 2 | 5,0 ; 6,7 ; 5,9 ; 4,1 ; 6,0 ; 5,2 ; 7,5 ; 5,6 | $[5\,;6[$ | **4** (5,0 ; 5,9 ; 5,2 ; 5,6) | 5 with 6,0 ; 3 without 5,0 |
| 3 | 7,7 ; 6,2 ; 3,3 ; 6,9 ; 5,4 ; 7,0 ; 6,6 ; 4,8 | $[7\,;8[$ | **2** (7,7 ; 7,0) | 3 with 6,9 rounded ; 1 without 7,0 |

Families: a value on the right bound taken in is `droite`, the left bound left out is `gauche`, 6,9 rounded is `arrondi`.

Too big: « Avec 4, ta barre prend une masse qui n’est pas dans cette classe. » Too small: « Avec 2, ta barre laisse dehors
une masse de cette classe. »

« Pourquoi ? »: right « J’ai gardé les masses de la classe, sa borne de gauche comprise »; wrong « J’ai pris les masses qui
se suivent sur la feuille » → « La feuille n’est pas rangée. »; wrong « J’ai compté ses deux bornes » → « La classe d’après
compterait aussi sa première borne. »

### VARIER

- **Hugo** counted Nolan's sheet too: 2 ; 3 ; 5 ; 3 ; 1. His bars lie down on row 2, under the numbered outline: 14
  squares against 11. Three squares stick out, ringed: 4,0 ; 5,0 ; 6,0. « Qu’a fait Hugo ? »
  - right: « Il a compté ces masses dans deux classes »
  - wrong: « Rien : ses barres sont plus précises » → « Sa bande est plus longue que la feuille. » (`deux-fois`)
  - wrong: « Il a oublié des cartables » → « Un oubli rendrait sa bande plus courte. » (`oubli`)
- **Trap — a late bag of 8,4 kg**, for Nolan's poster, which stops at 8. The gesture: pull its right edge one class
  further (magnetic); the class $[8\,;9[$ opens and the token falls in it.
  - dropped on $[7\,;8[$: « 8,4 n’est pas plus petit que 8. »
  - « Le laisser de côté »: « Ta somme ne compterait plus tous les cartables. »
- **Reverse (typed):** 3e E's poster has a torn bar, the class $[5\,;6[$. Heights 1 ; 2 ; ? ; 5 ; 1, 17 bags in all.
  « Quelle est la hauteur de la barre déchirée ? » → **8** (17 − 9). Once he has typed, the four bars lie down on an
  outline of 17 squares, then HIS bar. Too big: « Avec 9, la bande dépasse. » Too small: « Avec 7, il reste un trou dans
  la bande. »

### ÉCRIRE — the copy (classes of 5)

> Le pluviomètre du collège a relevé la pluie de chaque jour, en mm : 2 ; 13 ; 7 ; 15 ; 0 ; 9 ; 5 ; 19 ; 11 ; 4 ; 10 ; 6.
> 1) Donne l’effectif de chaque classe d’amplitude 5, de 0 à 20. 2) Vérifie ton tableau. 3) Quelle classe a la plus haute
> barre ?

- 1) « $[0\,;5[$ : [[3]] ; $[5\,;10[$ : [[4]] ; $[10\,;15[$ : [[3]] ; $[15\,;20[$ : [[2]]. »
- 2) « La somme des hauteurs est [[12]] : chaque jour est compté [[une fois|deux fois]]. »
- 3) « La plus haute barre compte [[4]] jours : c’est la classe qui commence à [[5]] mm. »

Check: 2, 0, 4 → 3 ; 7, 9, 5, 6 → 4 ; 13, 11, 10 → 3 ; 15, 19 → 2 ; total 12. Then the window `tracer`.

## Place 3 — « Le Département » (`departement`, module 3, window `groupe`)

**The unknown:** the SHARE of a group of values. The count of the group is its first step.

### The scene — two states, never both on screen

**State 1, the board.** Zéro comes into the office on foot. A magnetic whiteboard, a kit2d `graph` of 50 px per unit,
0–9 kg × 0–8 bags, origin (440, 640). The collège du Lac, 25 square magnets stacked in bars:

| $[2\,;3[$ | $[3\,;4[$ | $[4\,;5[$ | $[5\,;6[$ | $[6\,;7[$ | $[7\,;8[$ | $[8\,;9[$ | total |
|---|---|---|---|---|---|---|---|
| 1 | 5 | 8 | 7 | 2 | 1 | 1 | 25 |

The FRAME is a clear blue pane from its rail (y 190) down to the axis. Its two handles (radius 12) snap to the whole bounds
2 … 9. The rail is above the label « cartables » (y 228) and under the formula plate (y 40).

**State 2, the table.** The board slides off to the left. Cells of 30 px everywhere, so a copy fits exactly:
- the 5 × 5 square of the 25 magnets (150 px, x 270–420), the group's magnets in brand blue;
- the « plateau de 100 », 10 × 10 (300 px, x 520–820);
- Mme Perrin's calculator under the square;
- Mme Perrin and Zéro at x 50–230.

The formula plate keeps « 11 cartables sur 25 »: he never needs the board again.

### VIVRE, goal 1 — « Encadrer un groupe » (Mme Perrin)

The first mission is the frame alone. She slides it once over one bar: « Le cadre prend des barres entières. » He drags the
two handles, the bars inside light up, then « Compter ✓ » by the frame, then he types the count.

1. « Au moins 5 kg » → frame 5–9, 7 + 2 + 1 + 1 = **11** (single try, evidence `['groupe', 11]`);
2. « Moins de 4 kg » → frame 2–4, 1 + 5 = **6**;
3. « Au moins 3 kg et moins de 5 kg » → frame 3–5, 5 + 8 = **13**.

None of these counts is the height of a bar.

| His frame for « au moins 5 kg » | What the world says; his frame stays |
|---|---|
| starts at 6 | « Un cartable de 5,4 kg resterait dehors. Il pèse pourtant au moins 5 kg. » |
| starts at 4 | « Un cartable de 4,3 kg entrerait dans ton cadre : c’est moins de 5 kg. » |
| ends at 8 | « Un cartable de 8,2 kg resterait dehors. » |
| a count that is not the sum | « Ce n’est pas la somme des barres éclairées. » |

The masses are said in the CONDITIONAL: a histogram does not show the bags of a class one by one, and the 5,5 trap of this
very place rests on that. The two other groups take the same sentences (« un cartable de x,4 kg resterait dehors » /
« entrerait dans ton cadre »).

### VIVRE, goal 2 — « Le dire sur 100 » (built with pieces)

« 11 cartables lourds, est-ce beaucoup ? » The board leaves, the 25 magnets fly into the 5 × 5 square, the 11 blue ones
first (two rows and one).

1. He drags COPIES of the whole square (the original stays) onto the four quarters of the plateau; a click does it too. 25
   bags become 100 cells: 4 × 25 = 100.
2. He types the blue cells → **44**, and the plate writes $\dfrac{11}{25} = \dfrac{44}{100} = 44\,\%$.
3. **The division.** The calculator has two empty places, ☐ ÷ ☐. « Quelle division donne la même part ? » 11 ÷ 25 shows
   0,44, and the 44 cells light again.
4. **Where copies fail.** Collège de la Plaine: 28 bags out of 40 weigh at least 5 kg. The 40 magnets make 4 rows of 10
   (300 × 120 px, x 270–570) and the plateau moves to x 600–900.
   Two copies fill 80 cells; the third sticks out of the plateau. Only the division is left: 28 ÷ 40 = 0,7, and he types
   **70** %.

| His answer | What the world says |
|---|---|
| 11 for the blue cells | « 11 compte des cartables. Ici, on compte des cases. » |
| 25 ÷ 11 | it displays 2,27…; « Ta part dépasse 1 : le groupe serait plus grand que le total. » |
| 11 ÷ 100 | it displays 0,11; « 100, c’est le plateau. A-t-on pesé 100 cartables ? » |
| 7 % for 0,7 | « 7 %, ce serait 7 cases bleues sur 100. » |
| 28 % | « 28 est un effectif : ce sont des cartables, sur 40. » |

### DIRE

1. « « Au moins 5 kg » commence à la classe $[5\,;6[$ parce que… »
   - right: « Elle s’ouvre à 5, et 5 kg pile compte »
   - wrong: « Sa barre est haute » → « La hauteur compte des cartables ; elle ne dit pas leur masse. » (`valeur`)
   - wrong: « On arrondit 5,4 à 5 » → « Rien ne s’arrondit : la barre compte en entier. » (`arrondi`)
2. « Pourquoi 44 %, et pas 11 % ? »
   - right: « 11 sur 25, c’est 44 sur 100 »
   - wrong: « Il y a quatre fois plus de cartables lourds » → « Le total aussi est copié quatre fois. »
     (`effectif-frequence`)
   - wrong: « On additionne 11 et 25 » → « Cette somme compte les cartables lourds deux fois. » (`total`)

### PRÉVOIR — Mme Perrin names a group

The board comes back (state 1). In the console, a gauge from 0 to 100 %: he drags its mark by eye (not judged). He types the
COUNT, then the PERCENTAGE (calculator allowed). Right: the frame slides to the group, then the plateau fills.

| Group | Count | Share |
|---|---|---|
| au moins 4 kg et moins de 8 kg | 8 + 7 + 2 + 1 = **18** | **72 %** |
| moins de 6 kg | 1 + 5 + 8 + 7 = **21** | **84 %** |
| au moins 6 kg | 2 + 1 + 1 = **4** | **16 %** |

- Count missed: the frame does not move; « Avec 17, ton compte n’est pas celui du groupe entier. » (his number).
- Percentage missed: the plateau comes with HIS cells in blue; « 18 %, ce serait 4,5 cartables sur 25 : pas un nombre
  entier ! » or « 60 %, ce serait 15 cartables sur 25. » (his number ÷ 4).
- Then a new group.

« Pourquoi ? »: right « J’ai divisé le groupe par les 25 cartables »; wrong « J’ai compté les barres du groupe » → « Les
barres n’ont pas toutes la même hauteur. »; wrong « J’ai pris la plus haute barre » → « Ton groupe réunit plusieurs
barres. »

### VARIER

- **Reverse (typed):** the collège du Pont, 25 bags: « 76 % pèsent moins de 6 kg. Combien de cartables ? » → **19**. Then the
  76 blue cells group 4 by 4 into 19 magnets. A miss: « 18 cartables, ce serait 72 cases. » (his number × 4); 76: « 76, ce
  sont des cases : on n’a pesé que 25 cartables. »
- **Trap — a bound inside a class:** « Au Lac, combien de cartables pèsent moins de 5,5 kg ? » The frame's handle refuses
  5,5 and springs back to a bound.
  - right: « On ne peut pas le lire ici »
  - wrong: « 21 » → « La classe $[5\,;6[$ peut contenir 5,8 kg. » (`dedans`)
  - wrong: « 14 » → « La classe $[5\,;6[$ peut contenir 5,2 kg. » (`dedans`)
  - Then Mme Perrin: « « Au plus 5 kg », c’est pareil : 5 kg pile et 5,8 kg sont dans la même barre. »
- **Hugo:** « Au Lac, 11 cartables pèsent au moins 5 kg : c’est 11 %. » « Qu’a fait Hugo ? »
  - right: « Il a pris l’effectif pour la fréquence »
  - wrong: « Rien : 11 cartables, c’est 11 % » → « 11 %, ce serait 11 cartables sur 100. » (`effectif-frequence`)
  - wrong: « Il fallait diviser 25 par 11 » → « On trouverait plus que 1. » (`total`)

### ÉCRIRE — the copy (classes of 5 min, a decision to justify)

> On chronomètre l’attente de 50 élèves à la cantine, en minutes. Effectifs : $[0\,;5[$ : 8 ; $[5\,;10[$ : 12 ;
> $[10\,;15[$ : 14 ; $[15\,;20[$ : 9 ; $[20\,;25[$ : 7. Le collège ouvre une deuxième file si au moins 30 % des élèves
> attendent 15 minutes ou plus. 1) Combien d’élèves attendent au moins 15 minutes ? 2) Calcule la fréquence, en
> pourcentage. 3) La deuxième file ouvrira-t-elle ? Justifie.

- 1) « La classe $[15\,;20[$ est [[comprise|exclue]] dans le groupe : j’ajoute [[9]] et [[7]], cela fait [[16]] élèves. »
- 2) « Je divise par l’effectif total, [[50]] : la fréquence est [[32]] %. »
- 3) « Cette fréquence est [[plus grande|plus petite]] que 30 % : la deuxième file [[ouvrira|n’ouvrira pas]]. »

Check: 8 + 12 + 14 + 9 + 7 = 50 ; 16 ÷ 50 = 0,32. Forgetting $[15\,;20[$ gives 7 ÷ 50 = 14 % and flips the decision. Then
the window `groupe`.

## The windows — same keys, so the pages that depend on them hold

The three keys of `world/knowledge.js` do not change: `LESSON_KNOWLEDGE.modules` 1, 2, 3 = `classes`, `tracer`, `groupe`;
the twelve nodes, the edges, `POSITIONS` and `CARDS.ofKey` stay as they are. No id is renamed in `world/knowledge.js`,
`revision.js`, `world/evidence.js`, `world/practice.js` or the pack's `coach`.

| Window (key) | Place | Point | Nodes of `world/knowledge.js` | `revision.js` and the deck | Pack / evidence |
|---|---|---|---|---|---|
| `classes` « Lire un histogramme » | `pesee` | P1 | `regle-classes`, `erreur-classes`, `exemple-classes`, memo `classes`; also `notion` and `rappel` (`requires: 'classes'`) | the rule « Lire un histogramme », the example « Lire », its trap and its quiz | `coach.P1`, `POINTS.classes` |
| `tracer` « Tracer un histogramme » | `tilleuls` | P2 | `regle-tracer`, `erreur-tracer`, `exemple-tracer`, memo `tracer` | the rule « Tracer un histogramme », the example « Tracer », its trap and its quiz | `coach.P2`, `POINTS.tracer` |
| `groupe` « L’effectif et la fréquence d’un groupe » | `departement` | P3 | `regle-groupe`, `erreur-groupe`, `exemple-groupe`, memo `groupe`; `essentiel` sums up the three | the rule on groups, the example « Un groupe », its trap and its quiz | `coach.P3`, `POINTS.groupe` |

**`classes`** 🎒
- idea: « Les valeurs sont regroupées en classes de même amplitude. Dans un histogramme, la hauteur d’une barre est
  l’effectif de sa classe. Les barres se touchent. »
- formula: $[6\,;7[ \quad : \quad 6 \leqslant m < 7$ (the notation of the official example, said here for the first time
  beside the double inequality he has lived; never $\in$, which the lesson does not teach)
- method: « Je repère la classe : sa borne de gauche est dedans, celle de droite non. » / « Je lis la hauteur de sa barre
  sur l’axe vertical. »
- trap: « Ranger 7 kg pile dans $[6\,;7[$ : il ouvre la classe $[7\,;8[$. »
- exam: « Classes $[2\,;4[$, $[4\,;6[$, $[6\,;8[$, $[8\,;10[$ ; hauteurs 3 ; 9 ; 5 ; 2. Quel est l’effectif de $[4\,;6[$ ? Et
  l’effectif total ? » → « $9$ valeurs. » / « $3 + 9 + 5 + 2 = 19$ valeurs. »
- short: « une barre par classe, sa hauteur est l’effectif »
- lab `{ kind: 'classe' }`: he types a mass from 2 to 8,9; its token falls on the 20-bag board; its class and the new
  height are written.

**`tracer`** ✂️
- idea: « Je range chaque valeur dans une seule classe, je compte, puis je trace des barres collées. La somme des hauteurs
  est l’effectif total. »
- formula: $1 + 2 + 4 + 3 + 1 = 11$
- method: « Je compte classe par classe, la borne de gauche comprise. » / « Je vérifie que la somme est l’effectif total. »
  / « Une valeur hors des classes : j’ajoute une classe. »
- trap: « Compter 5 kg pile dans $[4\,;5[$ et dans $[5\,;6[$. »
- exam: « Range 3 ; 8 ; 5 ; 1 ; 6 ; 9 en classes d’amplitude 5 à partir de 0. » → « $[0\,;5[$ : 2 ; $[5\,;10[$ : 4. » /
  « $2 + 4 = 6$ : les 6 valeurs y sont. »
- short: « chaque valeur dans une classe, et une seule »
- lab `{ kind: 'tracer' }`: he types a mass from 3 to 8,9; a 12th square joins Nolan's bars; the height and the sum
  change.

**`groupe`** 🗂️
- idea: « J’additionne les effectifs des classes du groupe, puis je divise par l’effectif total : c’est sa fréquence. »
- formula: $\dfrac{11}{25} = 0{,}44 = 44\,\%$
- method: « « Au moins 5 » commence à la classe qui s’ouvre à 5 ; « moins de 5 » s’arrête juste avant. » / « Je divise
  l’effectif du groupe par l’effectif total. » / « Une borne au milieu d’une classe : le groupe ne se lit pas. »
- trap: « Donner l’effectif comme fréquence : 11 cartables sur 25, ce n’est pas 11 %. »
- exam: « Classes d’amplitude 5 à partir de 0 ; hauteurs 3 ; 6 ; 7 ; 4. Fréquence des valeurs d’au moins 10 ? » →
  « $7 + 4 = 11$ valeurs sur $20$. » / « $\dfrac{11}{20} = 0{,}55$, soit $55\,\%$. »
- short: « additionner les bonnes barres, diviser par le total »
- lab `{ kind: 'groupe' }`: he types a bound from 2 to 9; the frame takes « au moins b kg » on the Lac board; the count and
  its share are written (25, 24, 19, 11, 4, 2, 1, 0 → 100, 96, 76, 44, 16, 8, 4, 0 %).

**Mistake families:**

| Family | What it names |
|---|---|
| `droite` | a value on a bound put in the class it closes |
| `gauche` | the left bound left out of its class |
| `deux-fois` | a value counted in two classes |
| `oubli` | a value or a class forgotten |
| `arrondi` | the rounded value put in a class |
| `valeur` | a bound or a mass read as a height |
| `dedans` | a group read although its bound is inside a class |
| `mauvais-groupe` | a class of the group left out, or a class taken that is not in it |
| `effectif-frequence` | the count given as the frequency |
| `total` | divided by another number than the total |

### What the blueprint must reword (then `npm run lesson:build -- histogramme`)

`revision.js` and `world/knowledge.js` are GENERATED: never by hand. The throws and the sack race leave these texts, as the
apples entered those of `etendue-d-une-serie`:
- `classes`: example, mistake and « Lire » → the 20 bags 1 ; 2 ; 3 ; 7 ; 4 ; 2 ; 1, $[6\,;7[$ → 4; mistake « 6 kg pile dans
  $[5\,;6[$ »;
- `tracer`: example and « Tracer » → Nolan's 11 masses, 1 ; 2 ; 4 ; 3 ; 1; mistake → 2 + 3 + 5 + 3 + 1 = 14 for 11 bags;
- `groupe`: example, mistake and « Un groupe » → 7 + 2 + 1 + 1 = 11, 11 ÷ 25 = 0,44 = 44 %; mistake « 11 % »;
- the node `notion` (blueprint `concept.text`): « Des longueurs de lancer, des temps de course, des tailles » → « Des masses,
  des durées, des tailles »;
- the memo sheets of the three keys: `classes` — `example` (12,4 between 10 and 15), `trap` (15), `exam` (« 7 lancers… ») and
  the first quiz (« un lancer de 10 m »); `tracer` — `example` (12 ; 15 ; 18,5 ; 22,5); `groupe` — `example` (13 ÷ 20) and
  `trap` → this world's numbers, or neutral ones; the other quizzes already name no throw;
- `flat`: the head comment, `modules.problem.desc` (« Le cross du collège… » → the lockers), `practice` — the names « Course :
  toute la pelouse » and the edge « La remise des médailles » (the other « Course : … » names are the training run's own);
- the recall keeps its own numbers: 5 on 20 and 8 on 25 appear nowhere in this world;
- `flat`: `world: 'schoolbag-day'`, `worldName: 'La pesée des cartables'`, `emoji: '🎒'`, `keep: { reglable:
  'tunable-world' }`; the modules' titles « La pesée », « Les Tilleuls », « Le Département » with their `desc` and
  `action`; the SLUGS stay, as they did for the orchard.

The lesson has no deck of its own: it is read from `revision.js`. An own `deck.js` (as `prouver-avec-le-calcul-litteral`
has) is owed: 3 stops `classes`, `tracer`, `groupe`, with its own numbers and a `deck.test.js`.

## The check-up — the parcel run, knowledge only, easy first, never evidence

Intro: « Avant la pesée, on vérifie ce que tu sais déjà : encadrer un nombre, compter, calculer une fréquence. »
Topics: `encadrer`, `effectifs`, `frequence`. They have NO link: the lessons that teach them are the old
site's 5e `statistiques-5e` and 6e `nombres-decimaux`, which the founder deletes on 2026-12-11 (every old lesson, all
grades). Name the topic to review, without a path; a link comes back when its new lesson is built. To do in
`kit2d/world2d.js` (`data-…-revise`): a topic without `path` shows its name, not a key that leads nowhere.

| # | Question | Right | Wrong → its reason |
|---|---|---|---|
| 1 `encadrer` | 6,4 est compris entre… | 6 et 7 | « 5 et 6 » → « 6,4 dépasse 6. » / « 7 et 8 » → « 6,4 n’atteint pas 7. » |
| 2 `effectifs` | La barre « vélo » d’un diagramme monte à 9. Cela veut dire que… | 9 élèves viennent à vélo | « 9 % des élèves viennent à vélo » → « Ce diagramme compte des élèves, pas des pourcentages. » / « le trajet dure 9 min » → « Le diagramme ne mesure pas des durées. » |
| 3 `effectifs` | 4 élèves ont 13 ans, 9 ont 14 ans, 2 ont 15 ans. L’effectif total est… | 15 élèves | « 42 élèves » → « 42 est une somme d’âges. » / « 9 élèves » → « 9, ce sont seulement ceux de 14 ans. » |
| 4 `encadrer` | Laquelle est vraie ? | $5 \leqslant 5 < 6$ | $4 \leqslant 5 < 5$ → « Elle dit que 5 est plus petit que 5. » / $5 < 5 \leqslant 6$ → « Son premier signe dit que 5 est plus petit que 5. » |
| 5 `frequence` | 6 élèves sur 30 jouent d’un instrument. La fréquence est… | $\dfrac{6}{30}$ | $\dfrac{30}{6}$ → « Cette part est plus grande que 1. » / $6$ → « 6 compte des élèves ; il ne dit pas sur combien. » |
| 6 `frequence` | $0{,}15$ en pourcentage, c’est… | $15\,\%$ | $1{,}5\,\%$ → « $1{,}5\,\%$, c’est $0{,}015$. » / $0{,}15\,\%$ → « Le signe % divise déjà par 100. » |

## The last round

Title « La dernière épreuve ». Intro: « Cinq questions sur la route, quatre carnets à trier, puis le dossier des casiers. »

### 1. The parcel run — five questions

| Key | Question | Right | Wrong → its reason |
|---|---|---|---|
| `classes` | Avec des classes d’amplitude 5 à partir de 0, la valeur 20 est dans… | $[20\,;25[$ | $[15\,;20[$ → « Cette classe s’arrête avant 20. » / $[20\,;30[$ → « Cette classe est trop large. » |
| `classes` | La barre de la classe $[12\,;14[$ monte à 8. Cela veut dire que… | 8 valeurs sont d’au moins 12 et de moins de 14 | « 8 valeurs sont égales à 14 » → « 14 n’est pas dans cette classe. » / « la valeur 8 est dans la classe » → « 8 est plus petit que 12. » |
| `tracer` | Les valeurs 9 ; 10 ; 14 ; 15 ; 12. L’effectif de la classe $[10\,;15[$ est… | 3 | 4 → « Une de tes quatre valeurs sort de la classe. » / 2 → « Ton compte laisse une valeur dehors. » |
| `groupe` | Hauteurs 4 ; 7 ; 6 ; 3 pour $[0\,;10[$, $[10\,;20[$, $[20\,;30[$, $[30\,;40[$. Valeurs d’au moins 20 : | 9 | 3 → « 25 aussi est d’au moins 20 : ton compte l’oublierait. » / 16 → « Ton compte prendrait 12, qui est plus petit que 20. » |
| `groupe` | Un groupe de 9 valeurs sur 60. Sa fréquence est… | $15\,\%$ | $9\,\%$ → « 9 est un effectif, sur 60 et non sur 100. » / $60\,\%$ → « 60 est l’effectif total. » |

Checks: 10, 14, 12 → 3 ; 6 + 3 = 9 ; 9 ÷ 60 = 0,15.

### 2. The sort — four notebooks, three choices each

| Key | Notebook | Right | Wrong → its reason |
|---|---|---|---|
| `classes` | 🎒 Des classes de 1 m. Un saut de 3 m pile… | est dans $[3\,;4[$ | « est dans $[2\,;3[$ » → « Elle s’arrête avant 3. » (`droite`) / « est dans les deux » → « Il serait compté deux fois. » (`deux-fois`) |
| `tracer` | ✂️ 15 valeurs ; des barres de hauteurs 3 ; 6 ; 5 ; 2. Donc… | une valeur est comptée deux fois (somme 16) | « le tableau est juste » → « Additionne ses hauteurs. » (`deux-fois`) / « une valeur est oubliée » → « Un oubli donnerait moins de 15. » (`oubli`) |
| `groupe` | 🗂️ Hauteurs 5 ; 8 ; 7 ; 2 pour $[0\,;2[$, $[2\,;4[$, $[4\,;6[$, $[6\,;8[$. Au moins 4 : | $7 + 2 = 9$ valeurs | « 2 valeurs » → « 4,5 aussi est d’au moins 4. » (`mauvais-groupe`) / « $8 + 7 + 2 = 17$ valeurs » → « 2,5 n’est pas d’au moins 4. » (`mauvais-groupe`) |
| `groupe` | 📋 Hugo : 7 valeurs sur 28, donc 7 %. | Il a pris l’effectif pour la fréquence (7 ÷ 28 = 25 %) | « C’est juste » → « 7 %, ce serait 7 valeurs sur 100. » (`effectif-frequence`) / « Il fallait diviser 28 par 7 » → « On trouverait plus que 1. » (`total`) |

### 3. The opening problem, written as a brevet copy

> Le Département donne des casiers au collège où la part des cartables d’au moins 6 kg est la plus grande.
>
> | Masse (kg) | $[2\,;3[$ | $[3\,;4[$ | $[4\,;5[$ | $[5\,;6[$ | $[6\,;7[$ | $[7\,;8[$ | $[8\,;9[$ |
> |---|---|---|---|---|---|---|---|
> | Les Acacias | 1 | 2 | 3 | 7 | 8 | 3 | 1 |
> | La Rivière | 1 | 5 | 7 | 9 | 8 | 6 | 4 |
>
> 1) Dans chaque collège, combien de cartables pèsent au moins 6 kg ? 2) Calcule leur fréquence, en pourcentage. 3) Quel
> collège reçoit les casiers ? Justifie.

- 1) « La classe $[6\,;7[$ est [[comprise|exclue]] : les Acacias ont [[12]] cartables d’au moins 6 kg, la Rivière [[18]]. »
- 2) « Je divise par l’effectif total, [[25]] puis [[40]] : les fréquences sont [[48]] % et [[45]] %. »
- 3) « [[48]] % $>$ [[45]] % : les casiers vont [[aux Acacias|à la Rivière]]. »

Nothing in the lines says which bars to add, nor the totals. A wrong hole turns red and keeps HIS value.

**End card:** his opening answer beside the proved one, « Les Acacias : 48 % contre 45 % ».

## The graphs — orthonormal, one unit each

At 1366×768 the side column takes 380 px and the scene (960 × 712) shows at about 1 px per unit. Every graph goes through
kit2d `graph({ unit, xMax, yMax, step: 1 })`, which refuses two scales. Across, 1 unit = 1 kg; up, 1 unit = 1 bag.

| Graph | px per unit, both axes | Frame | Size | Origin | Ink reaches |
|---|---|---|---|---|---|
| « La pesée », token board | 52 | 9 × 8 | 468 × 416 | (420, 640) | x 910, y 688 ; entry row y 170–222 |
| « Les Tilleuls », poster | 40 | 8 × 8, then 9 × 8 | 320 × 320, then 360 × 320 | (520, 650) | x 902, y 698 |
| « Le Département », board | 50 | 9 × 8 | 450 × 400 | (440, 640) | x 912, y 688 ; rail y 190 |
| opening picture, two graphs | 20 | 9 × 10 each | 180 × 200 each | (40, 232) and (290, 232) | x 492, y 280 |

- The objects ARE the units: a token slot (52), a paper square (40), a magnet (50) are each 1 kg × 1 bag.
- Links are vertical: a token hangs above its column; a piece is dropped on its column; the weight slides on the x axis.
- The strips are counts in squares of the same 40 px, compared one under the other.
- The plateau of 100 is not a graph: 10 × 10 cells of 30 px.
- The opening picture needs `hookBox = '0 0 500 282'`, and `schoolbagDay.css` must set `.k2-hook__pic` to 500 × 282: kit2d
  fixes it at 400 × 180, where the ticks would fall under 12 px. Each collège's name stands at the top right of its graph.
- `schoolbagDay.test.js` checks that each `G.bounds` lies inside its viewBox.

## The voice — short lines, all on screen

Zéro reads the instructions and the feedback, never a list of options. Sentences built on HIS numbers are text only.

| Place | Lines |
|---|---|
| `pesee` | « Chaque cartable pesé donne un jeton. Glisse-le au-dessus de sa colonne. » · « Regarde : 6 kg pile tombe juste sur la ligne. De quel côté ? » · « Les autres jetons tombent tout seuls ! » · « Trois élèves de 3e C veulent essayer. » · « La balance précise affiche 4,96 kg. » · « Hugo lit la colonne de 4 à 5 kg. » · « Dernière étape de la pesée : des valises, comme au brevet. » |
| `tilleuls` | « Aya a écrit une masse par case. Coupe la bande là où la classe change. » · « Chaque morceau se lève : c’est une barre. » · « Cette feuille-là, personne ne l’a triée. Touche les masses de la classe éclairée. » · « Les barres se couchent : compte les cases. » · « Un cartable arrive en retard : 8,4 kg. » · « L’affiche de la 3e E est déchirée. » · « Dernière étape des Tilleuls : la pluie, comme au brevet. » |
| `departement` | « Le cadre prend des barres entières. Règle ses deux poignées. » · « 11 cartables lourds, est-ce beaucoup ? » · « Copie le carré jusqu’à remplir les 100 cases. » · « 40 cartables : la troisième copie dépasse ! » · « Quelle division donne la même part ? » · « Mme Perrin nomme un autre groupe. » · « Dernière étape du Département : la cantine, comme au brevet. » |

`world/voice.js › spoken` must learn to read:
- $[6\,;7[$ → « la classe de 6 à 7 »;
- $6 \leqslant m < 7$ → « m est supérieur ou égal à 6 et inférieur à 7 »; other $\leqslant$ and $<$ → « est inférieur ou égal
  à », « est inférieur à »;
- « 3e A » to « 3e E » → « troisième A »…, « kg » → « kilos ».

Sounds, CC0 recordings with their credits: a token's clack, paper snipped, paper peeled, a magnet's click, a calculator's
key. The music and the shared effects are those of SOUND.md.

## The walk's plan — `apps/web/e2e/schoolbag-day.mjs`

Every gesture with the real mouse (`page.mouse`), a wrong one first. On every screen: nothing scrolls or is cut, no text
under 12 px, no raw formula, Zéro's card covers no control, no voice cut. After each wrong answer: his value is on screen,
the right one is not.

| Stop | What the walk drives |
|---|---|
| opening | the picture (500 × 282, ticks ≥ 12 px), three answers, « La Rivière » picked |
| check-up | the first parcel wrong, then the six questions |
| `pesee` | the token 4,5 ; 6,0 dropped on 5–6 (it glides back), then on 6–7 ; one token by a click ; after 7,9 is picked up, the weight is still at 0 ; the fall of 14 tokens ; 6 typed, then 4 ; 20 ; both choices, wrong first ; the lid dragged ; a missed prediction (no token falls, a NEW case comes) ; a right one (the grey tokens leave: the board holds 20) ; 7 ; 4,96 ; Hugo ; the copy with a wrong hole ; the window |
| `tilleuls` | a cut after 5,0 (the piece comes back) ; the right cuts ; 6,0 tapped in $[5\,;6[$ ; « Classe suivante » too early ; 12 typed, then 11 ; the bars laid down ; a sheet missed, then a right one ; Hugo's 14 squares against 11 ; 8,4 dropped on $[7\,;8[$, then the edge pulled ; 8 ; the copy ; the window |
| `departement` | the frame at 6–9, then 5–9 ; 11 ; 6 ; 13 ; the board gone before the table appears ; the four copies by drag, one by click ; 11 typed for the cells, then 44 ; 25 ÷ 11, then 11 ÷ 25 ; the third copy of 40 that sticks out ; 28 ÷ 40, 70 ; a count missed ; a percentage missed (his cells) ; 19 ; the handle refused at 5,5 ; Hugo ; the copy ; the window |
| rides | kit2d's, no question, the next place entered on foot |
| last round | the parcels, the sort (a wrong one first), the copy of the two collèges with « exclue » first, the end card |
| teacher | the map opens every stop; as a student, only the stops reached; the lab opened and closed; `?monde=reglable` still opens the fair |

`SB_FROM=pesee|tilleuls|departement|rush|teacher` starts there; `SB_NOVOICE=1` skips the checks that need the clips.

## The files

**Start with** `npm run world2d:new -- --lesson histogramme --world schoolbag-day --name "La pesée des cartables" --keep
reglable`. It also registers the world in `worlds.js`, `worldKinds.js`, `worldKinds.test.js` and
`scripts/lib/lessonGlue.mjs`, and retargets the blueprint. Then `npm run lesson:build -- histogramme`.

To create, in `apps/web/src/lessons/common/gameworld/schoolbagDay/`:
- `SchoolbagDay.jsx`, `engine.js` (`mountSchoolbagDay`, prefix `k2`, sounds `schoolbag-day`);
- `field.js` — the drawings, prefix `sb`, and the pure maths: `countsOf`, `classOf`, `sumOf`, `groupOf`, `piecesOf` (a strip
  and its cuts → pieces), `doubleCount` (Hugo's), `cellsOf`;
- `art.js` — Zéro's face, `hookBox`, `hook`;
- `labs.js` — `classe`, `tracer`, `groupe`;
- `places/common.js` (`placeKit({ prefix: 'sb' })`, `chain`, `taps`, and the dragged lid: kit2d's `askEstimate` only offers
  buttons), `places/pesee.js`, `places/tilleuls.js`, `places/departement.js`;
- `schoolbagDay.css`, `schoolbagDay.test.js`.

To create, in the lesson: `world/story.js`, `world/voice.js`, `world/story.test.js`, later `deck.js` and `deck.test.js`.

To change: `lesson.blueprint.mjs`, then the generated files by the build; the two contexts of `bank.blueprint.mjs` (see the
risks).

To keep for `?monde=reglable`: `world/yard.js`, `world/places.js`, `world/waves.js`, `world/places.test.js`.

Also: `apps/web/e2e/schoolbag-day.mjs`; `apps/web/public/sounds/schoolbag-day/` (`SOURCES.md`, `voice/histogramme/`); the
section in `GAME_WORLD.md`; the row in `docs/FRANCE_REBUILD_PLAN.md`.

`world/story.test.js` computes again every count, total and share of this page with an oracle of its own, and holds these
rules:
- `storyErrors` is empty, and the windows are `classes`, `tracer`, `groupe` in that order;
- no asked height is a bound of its class;
- Hugo's number in place 1 is larger than his column's height and is no column's height;
- no group's count is the height of a bar of its board;
- no right option is among the wrong ones, and no sentence says « faux »;
- the words « classe », « borne », « histogramme » (and, before the copy, « barre ») appear neither in the hook's
  question nor in the texts of `pesee` before its window;
- forgetting $[6\,;7[$ flips the verdict of the opening problem.

## The no-copy test

| Other worlds | Here |
|---|---|
| the orchard's crates, ribbon, levelled stacks, bench and trophy (this chapter's first lesson) | a beam scale that is the axis, tokens falling in slots, a strip cut by scissors, a sliding frame, a square copied four times |
| this lesson's old road: a throwing lawn cut in bands, bars raised one by one for a sack race, a board of results | no throw, no race, no bar pulled up by hand: a bar is a piece of the strip stood up |
| cargo-bike deliveries, food truck, rocket club, snow week, panoramic tower, party road, poster workshop, BD festival, cake frame, judo tournament, talent show, science stand | a weighing day: a collège's hall, a library, an office |
| shared, by rule: the ride, the stage start, the parcel run, the fiche, the map, `place.js` | identical, from kit2d |

No two places share a manipulation:
- « La pesée »: a token CARRIED over a column;
- « Les Tilleuls »: a strip CUT, labels PEELED;
- « Le Département »: a frame SET, a square COPIED.

## The proofs built with pieces

- The length of a piece of strip IS the height of its bar.
- The bars laid end to end have as many squares as the sheet has labels: 11.
- Hugo's bars laid down: 14 squares against 11; the three that stick out are the three masses on a bound.
- 11 magnets of 25, copied four times, fill 44 cells of 100.
- 40 magnets do not tile 100: the third copy sticks out, so he divides.

## The risks

1. **Number collisions (D12), run on 2026-12-10** with `collisions()` against the bank and the chapter's stories.
   - Clear, among others: (18, 40), (40, 45), (25, 48), (25, 44), (25, 72), (25, 84), (25, 76), (28, 40), (32, 50),
     (11, 20), (9, 60), (7, 28).
   - Chance meetings on a line, never the same calculation: (12, 25) on « 12 + 9 + 4 = 25 »; (11, 25) and (4, 25) on
     « 4 + 11 + 8 + 2 = 25 »; (21, 25), (16, 50), (8, 17).
   - No division of this world is computed in the bank (checked against its list of fractions).
2. **The bank also weighs schoolbags**, 25 of them: `ex-3e-histogramme-l1-008` and `l4-010` (« Les masses des cartables
   d’une classe »). Before coding, change these two contexts in `bank.blueprint.mjs` to « Les masses des sacs de sport d’un
   club » (same numbers), rebuild with `--only bank`, and run `scripts/practice-oracle/histogramme.mjs`. The bank's
   republishing needs the founder's word.
3. **« Au plus »** is in the programme. With classes $[a\,;b[$ it cannot be read exactly. The design says so (the 5,5 trap and
   Mme Perrin's sentence) instead of asking it. To be confirmed by the founder.
4. **The rule « the largest share gets the lockers »** is invented for the story. It is said as Mme Perrin's own rule.
5. **Place 2 is the longest** (7 actions, then 13 short ones, before the first choice). If a play test finds it heavy, cut
   the raw sheet to 8 labels, never the raw sheet itself.
6. **The empty band 0–2 kg** remains on every board. The scale's column (place 1) and the empty satchel (place 2) use it; in
   place 3 it is bare. Look at it at 1366×768 before going further.
7. **Two kit gaps:** the dragged estimate and the gauge do not exist in `place.js`. Written in `places/common.js` first;
   lifted to kit2d only if a second world needs them.
8. **The final copy has ten holes** and a table of seven classes: check its height and width at 1366×768.
9. Usual gaps of the kit2d worlds: no repair card; « Mon labo » keeps the lesson's earlier atelier; about 150 clips to
   generate.

## What was taken from the judges

Design B won with the three judges: 8.5, 8 and 8.3, against 7.5, 6.5 and 7 for A, and 6.8, 5.5 and 6 for C.

**Grafts applied**

| From | Graft | Where |
|---|---|---|
| A | the scale's beam is the x axis; the guide falls ON the line for a bound value | place 1 |
| A | the other tokens fall by themselves after his | place 1 |
| A | the raw sheet, class by class | place 2, goal 2 |
| A | the estimate is a dragged line | the three places |
| A | a forgotten class flips a decision; « comprise \| exclue » in the copy | opening, copy of place 3, last copy |
| A | « la hauteur prise pour une valeur » | family `valeur` |
| A, C | the opening survey exists before the day | les Acacias, la Rivière |
| C | bracket-shaped fins; the double inequality on the plate | place 1 |
| C | a bound inside a class cannot be read; « au plus » | place 3 |
| C | a value outside the classes opens a class | place 2 |
| C | on a missed share, his own percentage is run on the pieces | place 3 |
| C | copies with amplitudes of 2 and 5; people alive between gestures | copies; place 1 |

**Changed by the judges' must-fix list:** the opening data; 3e B's counts; the latecomers who leave; the raw sheet; the first
cut shown; the cut that leads to the lift; one state at a time in place 3; the cells of 30 px; the division lived, then a
total of 40; the percentage typed in the predictions; another group for the reverse question; the copies' holes; every
feedback line; the size of the opening picture.

**Not taken as written**
- **The merged columns** (design B). Judge 1 wanted a short « pourquoi », judge 2 wanted it out, judge 3 accepted either.
  Removed: the blueprint excludes classes of different widths. « Même amplitude » is a sentence of the window.
- **A guide over every mass** (graft of judges 1 and 3). Kept for the bound values only: judge 2 is right that for the
  others it points at the column, which is the answer.
- **The outline of the whole strip of 3e A for Hugo** (judge 3). Hugo now works on Nolan's sheet, so the outline kept is
  that of its 11 squares, already drawn by the « dire » beat.
- **« Change the recall task »** (judge 1). The story moved instead: 8 ÷ 25 is no longer used anywhere here.
