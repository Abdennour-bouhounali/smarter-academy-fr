# 2D design — `decomposer-en-facteurs-premiers` on its own world « La récolte du rucher » (`honey-harvest`)

**Status:** designed on 2026-12-11 by the main session, during the night. Not validated by the founder (the brief says
not to wait). Every number below was recomputed by a script the same night; `world/story.test.js` must recompute them
again with its own oracle.

**Standard:** `docs/architecture/GAME_WORLD.md` §0 and « The lesson's structure ». **Model to read in code:** the last
lesson built, `histogramme` (`gameworld/schoolbagDay/`, its `world/story.js`, `story.test.js`, `deck.js`,
`apps/web/e2e/schoolbag-day.mjs`), then `judoTournament/` and `talentShow/`.

## The brief — each skill and where it is taught

| Learning point                                | Key (id kept)                                  | Place            |
| --------------------------------------------- | ---------------------------------------------- | ---------------- |
| P1 — decompose by trying 2, 3, 5, 7… in order | `K.ladder` « Décomposer en facteurs premiers » | 1. L'atelier     |
| P2 — write the decomposition with powers      | `K.powers` « Écrire avec des puissances »      | 2. L'étiqueteuse |
| P1 — know when a number is prime              | `K.stop` « Savoir où s'arrêter »               | 3. L'étal        |
| P3 — a tool for big numbers                   | `K.tool` « Un outil pour les grands nombres »  | 4. Le bureau     |

The four keys, their order and their ids stay (`world/journey.js › KEYS`): the knowledge sheets, the board, the coach and
the revision page read them. Four keys, so four places. The five modules of `lesson.config.js` keep their numbers
(1 to 4: the places; 5: the last round's problem); their titles and descriptions are rewritten for the new story.

## The story — its own, logical

The collège has a beehive club. The harvest is in pots, and on Saturday the town holds its honey fair. Today the club
packs: a lot is shared into identical cartons, a carton into identical boxes, and so on down to one pot. Each sharing
is done with a **separator** (« séparateur ») that has 2, 3, 5, 7, 11 or 13 compartments. The shelf holds only those:
a sharing in 4 is a sharing in 2, then in 2 again.

- **Zéro** walks in the honey house, the market and the office (no vehicle indoors). The ride between two places is the
  kit's.
- **People:** Mme Castel (the beekeeper who runs the club), Inès and Malo (pupils), Sacha (the teammate whose mistakes
  are discussed).
- **Words before the first window:** « lot », « séparateur », « partage », « étiquette », « reste ». The words
  « facteur premier » and « décomposition » are born in window 1; « exposant » is used from window 2.
- No money, no brand. Pots are counted; nothing is sold on screen.

**Used elsewhere, so not here:** deliveries, food truck, rocket, snow, orchard, tower, party, posters, BD, cake frame,
judo, talent show, science stand, schoolbags. The bank has a brass band and a mosaic at level 5: the story uses neither.

## The opening question

**Asked at the start, by instinct:** « Samedi, la fête du miel veut un grand carré de pots sur la place : autant de
rangées que de pots par rangée, sans pot en trop. Le rucher du Moulin a 3 150 pots, celui de la Colline 3 136. Lequel
peut former le carré ? » Answers: « Le Moulin (3 150) », « La Colline (3 136) », « Aucun des deux ».

**Proved at the end** as a brevet copy: 3 136 = 2⁶ × 7² = (2³ × 7)² = 56², and 3 150 = 2 × 3² × 5² × 7, where 2 and 7
stand alone. The proof is prepared with pieces in place 2 (two identical trays of labels).

## Rules shared by the four places

- Scene 960 × 712 beside the 380 px console; one screen, nothing scrolls; decor pale, shapes brand blue.
- The formula line is at the top, centred, in KaTeX; it grows with what he does and keeps HIS order.
- A number is typed. A wrong answer keeps his value, says what is wrong with HIS answer, never the right one, never
  « faux ». A prediction is run, then a new case is dealt. Choices are shuffled at display.
- Every piece that matters answers the hand: separators, lots, labels, the stall's handle, the sheet's fill handle.
- A lot of 90 pots or fewer is drawn pot by pot (a grid, seen from above). A bigger lot is a closed carton with its
  count; a sharing then shows p cartons with their count and, when it fails, the `r` pots left over, drawn one by one.

## Place 1 — « L'atelier » (`atelier`, module 1, key `K.ladder`)

**The unknown:** the prime that divides the lot now.

**The scene:** the packing table. Left: the shelf of separators, in order (2, 3, 5, 7, 11, 13). Centre: the current
lot. Top: the rail where the labels of the sharings done hang, and the formula line.

**VIVRE, goal 1 — « Partager le lot ».** 60 pots. « Pose un séparateur sur le lot : il le partage en parts égales. »
He carries a separator onto the lot (a click on it does the same). The pots slide into p groups.

- It works (2, 3 or 5): the groups stay equal, the label `p` goes to the rail, one group comes forward as the new lot,
  the line grows: $60 = 2 \times 30$, then $60 = 2 \times 2 \times 15$, then $60 = 2 \times 2 \times 3 \times 5$.
- It does not (7 on 60 leaves 4 pots): the pots left over blink, « Il reste 4 pots : le partage en 7 ne tombe pas
  juste. » The parts and the pots left over stay on the table until his next separator.
- Any order that works is accepted here. It ends when one pot is left.

**VIVRE, goal 2 — « Dans l'ordre de l'étagère ».** 84 pots. Mme Castel: « Suis l'ordre de l'étagère.
Reprends le même séparateur tant qu'il marche. » A bigger separator taken while a
smaller one works is refused by HIS number, never by the one that works: « Pas encore le 3 : un séparateur plus petit
marche sur ce lot. » (family `ordre`), and the lot does not move. $84 = 2 \times 2 \times 3 \times 7$.

**DIRE** (two questions, reasons dealt anew)

1. « Pourquoi n'y a-t-il pas de séparateur à 4 sur l'étagère ? » Right: « Partager en 4, c'est partager en 2, puis
   encore en 2. » Wrong: « 4 est trop grand pour un lot. » (« 5 et 7 sont plus grands, et ils sont sur l'étagère. »),
   « 4 ne divise jamais un nombre. » (« 4 divise 60 : 60 = 4 × 15. »).
2. « Quand a-t-on fini ? » Right: « Quand il reste 1 pot : toutes les étiquettes sont des nombres premiers. » Wrong:
   « Dès qu'un partage ne tombe pas juste. » (« On passe alors au séparateur suivant. »), « Quand on a utilisé 2, 3, 5
   et 7. » (« Certains lots demandent 11 ou 13, d'autres seulement 2. »).

**PRÉVOIR.** « Quel est le premier séparateur qui marche pour 91 pots ? » He types, then the shelf plays 2, 3, 5 (one
pot left each time), then 7 (13 parts). Cases dealt after it: 85 → 5, 143 → 11, 329 → 7.

**VARIER**

- 495 pots: 2 leaves 1 pot, then 3, 3, 5, 11. $495 = 3 \times 3 \times 5 \times 11$.
- Inès began with 5: $60 = 5 \times 3 \times 2 \times 2$. He drags her labels under the same ones, in increasing
  order (the row is captioned « Dans l'ordre »: he may have shared 60 in another order).
- Sacha writes « 60 = 4 × 15 : c'est décomposé. » « Qu'a fait Sacha ? » Right: « 4 et 15 ne sont pas premiers : il
  faut continuer. » Wrong: « Il a mal calculé : 4 × 15 ne fait pas 60. » (« 4 × 15 = 60 : le calcul est bon. »),
  « Rien : un produit suffit. » (« Une décomposition en facteurs premiers ne garde que des nombres premiers. »).

**ÉCRIRE — the copy.** « Un apiculteur conditionne 780 pots. 1) Décompose 780 en produit de facteurs premiers. 2) Peut-il faire 13 cartons identiques ? Justifie. 3) Combien de pots par carton ? »

- « 780 = 2 × [[390]] = 2 × 2 × [[195]] = 2 × 2 × 3 × [[65]] = 2 × 2 × 3 × 5 × [[13]] »
- « 13 est un [[facteur|multiple]] de la décomposition : le partage en 13 cartons tombe [[juste|à côté]]. »
- « Chaque carton contient 780 ÷ 13 = [[60]] pots. »

If the first line is too long for one row of the page, cut it in two rows; never break a formula.

## Place 2 — « L'étiqueteuse » (`etiquettes`, module 2, key `K.powers`)

**The unknown:** how many times a prime comes back — the exponent.

**The scene:** the labelling bench. A lot's labels lie in a row. Two trays wait on the right for the last beat.

**VIVRE, goal 1 — « Empiler les étiquettes ».** The labels of 72: 2, 2, 2, 3, 3. He drags equal labels onto each
other. A pile shows how many it holds; the line writes $2 \times 2 \times 2 = 2^3$, then $72 = 2^3 \times 3^2$. A label
dropped on a different one glides back (« Une pile ne garde que des étiquettes égales. »).

**VIVRE, goal 2 — « Ouvrir un carton ».** A closed carton labelled $2^2 \times 3^2 \times 5$. He drags a pile off the
label: it opens into its equal labels ($2^2$ gives 2, 2). « Combien de pots ? » He types 180.

**DIRE.** « Que compte l'exposant ? » Right: « Le nombre de fois où le facteur revient. » Wrong: « Le nombre par
lequel on multiplie le facteur. » (« 10² = 10 × 10, soit 100, alors que 10 × 2 = 20. »: not 2³, the next question), « Le nombre de facteurs
différents. » (« 72 a deux facteurs différents, 2 et 3, et l'exposant de 2 est 3. »).

**PRÉVOIR.** « Combien de pots dans un carton étiqueté $2^3$ ? » He types; the carton opens: 2 boxes, each 2 bags,
each 2 pots — each box carries its count, 8 pots drawn, so 6 is seen to be short (the line writes « = 8 » only after a
right answer). Cases after it: $3^2$ → 9, $2^4$ → 16, $5^2$ → 25.

**VARIER**

- 1 400: he piles 2, 2, 2, 5, 5, 7 and types the exponents; until then the piles carry a count badge and the line the
  long product. Then $1\,400 = 2^3 \times 5^2 \times 7$. The 7 is alone: no
  exponent is written.
- Sacha reads « 2 × 3³ » and announces 18 pots. Right: « Il a compté 3³ comme 3 × 3 : il manque un 3. » Wrong: « Il a
  oublié de multiplier par 2. » (« 2 × 9 = 18 : le 2 est bien compté. »), « Rien : 2 × 3³ = 18. » (« Calcule d'abord 3³,
  puis multiplie par 2. »).
- **Built with pieces — « Deux plateaux identiques ».** The labels of 196: 2, 2, 7, 7. « Partage les étiquettes en
  deux plateaux qui portent les mêmes. » Each tray gets 2 and 7: $196 = 14 \times 14$, a full square of pots appears.
  A pair of trays that does not match STAYS: a label moves to the other tray or back to the bench, and the trays are
  judged again once all are laid (no timer). Then 72 (2, 2, 2, 3, 3): one 2 has no partner; the trays cannot match. The
  beat ends as soon as the trays carry the same labels but for that 2, on the bench or laid. This is the proof the opening question needs.

**ÉCRIRE — the copy.** « La coopérative étiquette ses palettes avec des puissances. 1) Écris 1 400 = 2 × 2 × 2 × 5 ×
5 × 7 avec des puissances. 2) Une palette porte l'étiquette $2^4 \times 3 \times 5^2$. Combien de pots ? 3) Laquelle
des deux palettes est la plus grosse ? »

- « Dans 1 400, le facteur 2 revient [[3]] fois, le facteur 5 [[2]] fois et le facteur 7 [[1]] fois. »
- « $2^4$ = [[16]] et $5^2$ = [[25]] : la palette compte 16 × 3 × 25 = [[1200]] pots. »
- « La palette de 1 400 pots est la plus [[grosse|petite]]. »

## Place 3 — « L'étal » (`etal`, module 3, key `K.stop`)

**The unknown:** where the trials can stop — is the number prime?

**The scene:** the market stall, seen from the front: a display where n pots must stand in FULL rows. A handle on the
display's side sets the number of rows; it snaps on 2, 3, 5, 7, 11, 13. A small table on the right keeps each try (rows,
pots left over). The knob waits under the rail until he takes it; every pot the caption counts is drawn, and the pots
left over are counted beside them. A dashed diagonal, « la ligne du carré », marks where rows = columns.

**VIVRE, goal 1 — « Des rangées pleines ».** 91 pots. 2, 3 and 5 rows each leave 1 pot. 7 rows: 13 columns, full.
$91 = 7 \times 13$.

**VIVRE, goal 2 — « Jusqu'où essayer ? ».** 97 pots. 2 leaves 1, 3 leaves 1, 5 leaves 2, 7 leaves 6. With 11 rows the
display has only 8 columns: it has crossed the line of the square, it is taller than it is wide. Zéro: « Ce rectangle,
couché, a moins de 11 rangées : tu l'as déjà essayé. » Once 2, 3, 5 and 7 are tried, in any order, the console asks for
the next number of rows. The line shows $11 \times 11 = 121 > 97$. « 97 ne se range
qu'en une seule file. »

**DIRE.** « Pourquoi peut-on s'arrêter après 7 pour 97 ? » Right: « Avec 11 rangées il y aurait moins de 11 colonnes :
ce rectangle, couché, est déjà essayé. » Wrong: « Parce que 7 est le dernier nombre premier. » (« 11, 13 et 17 sont
premiers aussi. »), « Parce qu'on a fait quatre essais. » (« Le nombre d'essais dépend du lot : pour
23 pots, deux essais suffisent, 2 et 3. »).

**PRÉVOIR.** « Pour 137 pots, jusqu'à quel séparateur faut-il essayer ? » He types 11 ($11^2 = 121 \le 137 < 169$);
the stall plays 2, 3, 5, 7, 11: 1, 2, 2, 4 and 5 pots left. Cases after it: 101 → 7, 173 → 13, 53 → 7 (all three are
prime).

**VARIER.** 221 pots. Sacha: « J'ai essayé 2, 3, 5 et 7 : 221 est premier. » Right: « 11 × 11 = 121 et 13 × 13 = 169
ne dépassent pas 221 : il fallait essayer 11 et 13. » Wrong: « Rien : après 7, on peut conclure. » (« Cela suffisait
pour 97. Mais 221 est plus grand : jusqu'à quel carré faut-il aller ? »), « Il fallait essayer 4, 6, 8 et 9. » (« Si 2 et 3 ne divisent pas,
4, 6, 8 et 9 non plus. »). Then he sets 13 rows: 17 columns, full. $221 = 13 \times 17$.

**ÉCRIRE — the copy.** « Sur l'étal, Malo veut ranger 143 pots en rangées pleines, Inès 149. 1) 143 est-il premier ? 2) Pour 149, jusqu'à quel nombre premier faut-il essayer ? Justifie. 3) Conclus pour 149. »

- « 143 = 11 × [[13]] : 143 [[n'est pas|est]] premier. »
- « Pour 149, j'essaie 2, 3, 5, 7 et [[11]] : 13 × 13 = [[169]] dépasse 149. »
- « Aucune division ne tombe juste : 149 [[est|n'est pas]] premier. »

## Place 4 — « Le bureau » (`bureau`, module 4, key `K.tool`)

**The unknown:** the first line of the tool where the remainder is 0.

**The scene:** the cooperative's computer fills the scene: a spreadsheet. Cell B1 holds the number. Column A lists the
primes (2, 3, 5, 7, 11, 13, 17, 19, 23…), column B the remainder. The formula bar shows `=MOD(B$1;A3)`.

**VIVRE — « Remplir la colonne ».** 2 431. He types it in B1, then drags the fill handle of the first formula down
the column: each row computes (1, 1, 1, 2, then 0 at 11). He clicks the first line whose remainder is 0: the sheet
writes $2\,431 = 11 \times 221$ and puts 221 in B1; the cells he filled stay and are computed again, as in a real sheet.
Again: 0 at 13, $221 = 13 \times 17$. For 17 no line gives 0 before the square: prime. $2\,431 = 11 \times 13 \times 17$.

**DIRE.** « Que dit un reste 0 ? » Right: « Le diviseur de cette ligne divise le nombre. » Wrong: « Le nombre est
premier. » (« Un nombre premier n'a un reste 0 qu'avec lui-même. »), « Le quotient vaut 0. » (« Le reste et le
quotient sont deux nombres différents. »).

**PRÉVOIR.** « Pour 3 553, à quelle ligne le reste sera-t-il 0 en premier ? » He types 11; the column fills (1, 1, 3,
4, 0). Cases after it: 5 083 → 13, 2 093 → 7.

**VARIER**

- The same work as a program: six lines (« tant que N > 1 : si N modulo d = 0, ajouter d à Facteurs et diviser N par
  d ; sinon passer au diviseur suivant »). He presses « Pas à pas » and watches `d`, `N` and the list for 4 641:
  3, 7, 13, 17. The program also tries 4, 6, 8…, which never divide: 2 and 3 are already out.
- Sacha reads the sheet of 3 127 down to line 47, sees no 0, and says « premier ». Right: « 53 × 53 = 2 809 ne dépasse
  pas 3 127 : il fallait lire jusqu'à la ligne 53. » Wrong: « Rien : 47 lignes suffisent toujours. » (« Tout dépend
  du nombre : on lit tant que le carré du diviseur ne le dépasse pas. »), « Un tableur ne trouve pas ces diviseurs. »
  (« Il calcule chaque reste sans erreur : il faut lire assez de lignes. »). $3\,127 = 53 \times 59$.

**ÉCRIRE — the copy**, with a table in its statement (`copy.table`): « Un tableur donne les restes de 6 409.

1. Lis le premier diviseur premier de 6 409. 2) Le tableur recommence avec le quotient 493 : son premier reste nul est
   à la ligne 17. Termine. 3) Écris la décomposition. »

| Diviseur | 2   | 3   | 5   | 7   | 11  | 13  | 17  |
| -------- | --- | --- | --- | --- | --- | --- | --- |
| Reste    | 1   | 1   | 4   | 4   | 7   | 0   | 0   |

- « Le premier reste nul est à la ligne [[13]] : 6 409 = 13 × [[493]]. »
- « 493 = 17 × [[29]], et 29 est [[premier|composé]]. »
- « 6 409 = 13 × 17 × 29 : la décomposition a [[3]] facteurs premiers. »

## The windows — the four keys

Each window states what its place made him live: icon, title, idea, formula, method (three lines), trap, a brevet
example. Take the wording of today's tablets (`world/story.js › TABLETS`) and of `world/knowledge.js`, shortened to a
card (four lines at most).

| Key        | Formula                             | Trap                                                          |
| ---------- | ----------------------------------- | ------------------------------------------------------------- |
| `K.ladder` | $60 = 2 \times 2 \times 3 \times 5$ | « 60 = 4 × 15 » is a product, not a decomposition into primes |
| `K.powers` | $72 = 2^3 \times 3^2$               | $2^3 = 8$, not $2 \times 3$                                   |
| `K.stop`   | $11 \times 11 = 121 > 97$           | stopping after 7 for 221 ($13^2 = 169 \le 221$)               |
| `K.tool`   | $2\,431 = 11 \times 13 \times 17$   | a remainder is not a quotient; read enough lines              |

**Mistake families** (named in `story.js`, one repair sentence each): `ordre` (a bigger prime while a smaller one still
divides), `compose` (stops on a composite factor, or asks for 4, 6, 9), `exposant-fois` ($2^3$ read as $2 \times 3$),
`arret-tot` (says « premier » before the square), `reste-quotient`, `produit` (the product does not give the number).

## The check-up — knowledge only, easy first, no clock, never evidence

Five questions on what the lesson stands on (divisors, primes, divisibility tests): « 5 divise-t-il 35 ? » (oui : 35 =
5 × 7) · « Lequel est un nombre premier : 21, 23 ou 27 ? » (23) · « 51 est-il divisible par 3 ? » (oui : 5 + 1 = 6) ·
« Combien de diviseurs a un nombre premier ? » (2) · « Lequel divise 132 : 5, 9 ou 11 ? » (11 : 132 = 11 × 12). Each
has two wrong answers with their reason. Topics: « Diviseurs et multiples », « Nombres premiers », « Critères de
divisibilité »; a topic whose lesson is not built is a plain name (the kit does it when `path` is absent).

## The last round

1. **The parcel run — five questions:** the smallest prime that divides 301 (7; wrong 43, 3) · $2^3$ (8; wrong 6, 9) ·
   $2^2 \times 3 \times 5$ (60; wrong 30, 120) · for 101, the last prime to try (7; wrong 11, 101) · a remainder 0 on
   line 13 means (13 divides the number; wrong: the number is prime, the quotient is 13).
2. **The sort — four notebooks**, three trays (« terminée », « à continuer », « le produit ne redonne pas le
   nombre ») : $84 = 2^2 \times 3 \times 7$ (terminée) · $148 = 2 \times 74$ (à continuer) · $56 = 2^3 \times 9$ (le
   produit donne 72) · $50 = 2 \times 5^2$ (terminée).
3. **The opening problem as a brevet copy:** « La fête du miel veut un carré plein de pots. Le rucher de la Colline a
   3 136 pots, celui du Moulin 3 150 = 2 × 3² × 5² × 7. 1) Décompose 3 136 avec des puissances. 2) Quel rucher peut
   former le carré ? Justifie. »

   - « Dans 3 136, le facteur 2 revient [[6]] fois et le facteur 7 [[2]] fois. »
   - « Deux paquets identiques de facteurs : chacun vaut 2 × 2 × 2 × 7 = [[56]], donc 3 136 = 56 × [[56]]. »
   - « Dans 3 150, les facteurs 2 et 7 sont [[seuls|en double]] : le carré est pour [[la Colline|le Moulin]]. »

   Keep it to three one-line rows: in the last round Zéro's card sits bottom left and a taller page reaches it.

**End card:** his opening answer beside the proved one, « La Colline : 3 136 = 56 × 56 ».

## The numbers — all recomputed

60 = 2·2·3·5 · 84 = 2·2·3·7 · 495 = 3·3·5·11 · 91 = 7·13 · 85 = 5·17 · 143 = 11·13 · 329 = 7·47 · 301 = 7·43 · 148 = 2·74 · 780 = 2·2·3·5·13
(390, 195, 65; 780 ÷ 13 = 60) · 72 = 2³·3² · 180 = 2²·3²·5 · 1 400 = 2³·5²·7 · 54 = 2·3³ · 196 = 2²·7² = 14² ·
2⁴·3·5² = 1 200 · 97, 101, 137, 149, 173, 53 are prime · 221 = 13·17 · 2 431 = 11·13·17 · 3 553 = 11·17·19 · 5 083 =
13·17·23 · 2 093 = 7·13·23 · 4 641 = 3·7·13·17 · 3 127 = 53·59 (53² = 2 809, 59² = 3 481) · 6 409 = 13·17·29
(remainders by 2, 3, 5, 7, 11, 13, 17: 1, 1, 4, 4, 7, 0, 0; 493 = 17·29) · 3 136 = 2⁶·7² = 56² · 3 150 = 2·3²·5²·7.

Remainders shown on screen: 60 by 7 → 4; 91 by 2, 3, 5 → 1, 1, 1; 97 by 2, 3, 5, 7, 11 → 1, 1, 2, 6, 9 (with 11 rows:
8 columns); 137 by 2, 3, 5, 7, 11 → 1, 2, 2, 4, 5; 2 431 by 2, 3, 5, 7 → 1, 1, 1, 2; 3 553 by 2, 3, 5, 7 → 1, 1, 3, 4.

**Not taken from the bank:** 77, 100, 180 as « Tom's », 625, 68, 209, 2 964, 2 717, 7 429, 1 700, 1 764, 1 512, and the
expression « 2³ × 7 ». (180 appears here only as the content of a carton.) Since
2026-12-11 `story.test.js` and `deck.test.js` compare the story's and the deck's numbers with the bank's statements and
with the class test: 127, 119 and 90 left the story, 90, 113, 200, 252, 391 and 600 the deck, 149 the class test; 113, 150 and 252 left
the revision sheet (printed, and shown to the teacher).

## The voice

Zéro's voice reads instructions and feedback, never a question's options. Every spoken sentence is on screen, at most
150 characters. A step waits for the sentence's end; only his gesture cuts it. Run `--count` first and report the
characters.

## The walk — `apps/web/e2e/honey-harvest.mjs`, 1366×768

On the model of `schoolbag-day.mjs`: every gesture with the real mouse; a wrong try first in each place (the world never
shows the right answer after it); the prediction run then a new case dealt; each copy with one wrong hole, then right;
the page and Zéro's card never overlap; the grip moves the page; no sentence cut, no stale clip; the map as a teacher
and as a student; the last round and the end card.

## The files

- World: `apps/web/src/lessons/common/gameworld/honeyHarvest/` (`HoneyHarvest.jsx`, `engine.js`, `art.js`,
  `field.js` — pure maths and drawings —, `honeyHarvest.css`, `honeyHarvest.test.js`, `places/common.js`,
  `places/atelier.js`, `places/etiquettes.js`, `places/etal.js`, `places/bureau.js`), prefix `hh`, on
  `kit2d/place.js › placeKit`. Start with `npm run world2d:new` if it accepts this lesson; else copy
  `judoTournament/`'s small files.
- Lesson: `world/story.js` becomes the kit2d STORY (the 3D story it replaces is deleted with its test), `world/voice.js`,
  `deck.js` and `deck.test.js`, the pack on `honey-harvest`.
- Registered in `worlds.js`, `worldKinds.js`, `worldKinds.test.js`, `scripts/lib/lessonGlue.mjs` (small edits).
- Sounds: `apps/web/public/sounds/honey-harvest/SOURCES.md` (voice only) and the voice folder.

## The risks

1. **This lesson is of the 3D family** (`forges.js`, `inquiries.js`, `journey.js`, `trainer.js`, `sitting.js`), not a
   compiled one. The flat shell reads `lesson.text`, `lesson.ladder`, `lesson.keysFromModules` and the kit reads
   `lesson.story`. Before deleting a file, grep who reads its exports outside the 3D world: the training space, the
   exam sitting, the knowledge map, the board and the revision page must keep working. A test leaves only with its
   subject.
2. The world `divisor-isles` stays: the chapter's three other lessons still open it.
3. Place 1 with 495 pots: do not draw 495 pots (see « Rules shared »).
4. Place 3's « ligne du carré » must read at a glance; if it does not, the table of tries carries the proof and the
   line of the square stays as the formula $11 \times 11 = 121 > 97$.
5. « Mon labo » keeps this lesson's present tool; no new atelier is asked here.
