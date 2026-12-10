> **LIVE since 2026-11-30, NOT validated by the owner.** The data now lives in `packages/core/curriculum/fr/` (items in
> `net/official_programme_college.json`, links and threads in `net/learning_net_college.json`, `lessons_6e` / `units_6e` /
> `programme_6e_2026_2027.json`); `draft/` is kept as the record of what was reviewed. What the merge changed: (h) below.
> **2026-12-10: the founder deleted the end-of-unit lessons** (« delete Vers le brevet totaly », then « Yes, delete all »):
> every lesson of kind `synthesis` left the catalogue and its unit's `synthesisLessonCode` went with it; their codes are
> never reused. Rows below that describe them (in *italics*, or marked « deleted ») are history. The live 6e catalogue: 16 units, 66 lessons,
> 211 learning points (the draft files below keep their 82 lessons as a record).

# 6e mathematics — the net DRAFT (2026-11-30)

**Status:** DRAFT, not merged. Designed on 2026-11-30 to be merged into the live files of `packages/core/curriculum/fr/` (another
agent is making 4e live there; nothing of this draft is loaded by the resolver or the tests yet). Every lesson is `coming_soon`.
**Sources:** the 107 official items of `draft/items.json` (cycle 3 programme of 2025, Sixième, quoted verbatim — ids FINAL); the
companion texts `docs/curriculum/officiel/_txt/exemples_6e_2025.txt` (« exemples de réussite », used to pitch every point) and
`livret_6e_2026.txt`; for the points beyond the official text, `docs/curriculum/recherche/R2_non_officiel_6e_5e.md` (owner’s decision of
2026-11-30); for the national tests, `docs/curriculum/recherche/R1_officiel_et_examens.md` §2. The Algerian 1AM catalogue was read for the
grain of a lesson only; no textbook order was followed.
**Check:** `node docs/curriculum/net-6e/draft/check.mjs` — the rules of `catalogue.test.js` (grade 6e) and of `net/learningNet.test.js`
(items, threads, links, weights, explained lesson pairs) applied to the draft, plus the brief (coverage of the 107 items, the synthesis
template, codes unique across the live 3e / 4e / 5e files and the 4e / 5e drafts). Last run: **0 errors**.

| File (`docs/curriculum/net-6e/draft/`) | What it holds | Merges into |
|---|---|---|
| `items.json` | the 107 official items (input, not changed) | `net/official_programme_college.json` (replaces the stub `6e.m3.r01`) |
| `units.json` | 16 units in the platform’s year order | `units_6e_2026_2027.json` |
| `lessons.json` | 82 lessons: 66 lessons + 16 « Bilan » syntheses | `lessons_6e_2026_2027.json` |
| `programme.json` | one topic per segment `6e.m1`…`6e.m5` | `programme_6e_2026_2027.json` |
| `links.json` | 17 threads (12 reused from the live net with their 6e members only, 5 new) and 160 links between 6e items | `net/learning_net_college.json` |
| `check.mjs` | the checker | — |

How to read an item: `6e.m1.r28` = grade 6e, segment 1 (Nombres, calcul et résolution de problèmes), item 28. « p. » = page of the
2025 cycle 3 programme PDF (`programme-c3-2025`). « auto » = an « Automatismes » line (`kind: automatisme`), declared by the lesson that
builds the same knowledge. The beyond-programme points are in **bold** in the « Beyond » column; the note of each is in the lesson’s
`beyondProgramme.note` (English) and summarised in §(d).

## (a) Units and lessons

The order of the units is the **platform’s**: the official texts fix what is taught in 6e, never in which order. Synthesis lessons are in
*italics*; they declare no item.

### Unit 1 — Nombres entiers et nombres décimaux (Nombres et calculs)

*Lire, écrire, placer, comparer et arrondir les nombres de la vie courante.* 

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 0 | Les grands nombres, jusqu’aux milliards `lire-et-ecrire-les-grands-nombres` | P1 Lire et écrire en chiffres et en lettres un nombre entier jusqu’aux centaines de milliards, en le découpant en classes : unités, milliers, millions, milliards<br>P2 Donner la valeur d’un chiffre selon son rang dans un nombre entier, et distinguer le chiffre des milliers du nombre de milliers, par exemple dans 4 527 300<br>P3 Décomposer un grand nombre entier avec les unités de numération, par exemple 3 milliards 40 millions = 3 040 000 000 | 6e.m1.r05 (p. 14)<br>6e.m1.r04 (p. 14) | — |
| 1 | Dixièmes, centièmes, millièmes : la virgule `fractions-decimales-et-ecriture-a-virgule` | P1 Restituer les égalités entre l’unité, les dixièmes, les centièmes et les millièmes, par exemple 1/10 = 10/100 = 100/1 000 et 1 = 100 × 1/100<br>P2 Écrire sous forme décimale une fraction décimale ou une somme de fractions décimales, par exemple 3 + 4/10 + 7/1 000 = 3,407, et inversement<br>P3 Donner le chiffre des centièmes d’un nombre décimal et le distinguer du nombre de centièmes qu’il contient, par exemple dans 1,27<br>P4 Reconnaître un nombre décimal : un nombre qui peut s’écrire comme une fraction de dénominateur 1, 10, 100, 1 000…, un entier en étant un | 6e.m1.r01 (p. 13, auto)<br>6e.m1.r02 (p. 13, auto)<br>6e.m1.r06 (p. 14)<br>6e.m1.r04 (p. 14) | — |
| 2 | Placer et comparer des nombres décimaux `placer-et-comparer-des-decimaux` | P1 Placer sur une demi-droite graduée au dixième ou au centième le point dont l’abscisse est un nombre décimal donné, et lire l’abscisse d’un point placé<br>P2 Comparer deux nombres décimaux en comparant leurs chiffres rang par rang, et noter le résultat avec <, >, ⩽ ou ⩾, par exemple 2,7 > 2,65<br>P3 Ranger une liste de nombres décimaux dans l’ordre croissant ou décroissant, et justifier le rangement par leur place sur une demi-droite graduée | 6e.m1.r09 (p. 14)<br>6e.m1.r10 (p. 14) | — |
| 3 | Encadrer et arrondir un nombre décimal `encadrer-et-arrondir-un-decimal` | P1 Encadrer un nombre décimal par deux entiers consécutifs, puis par deux nombres au dixième ou au centième, par exemple 6,52 < 6,527 < 6,53<br>P2 Intercaler un nombre décimal entre deux nombres décimaux donnés, par exemple entre 6,522 et 6,523<br>P3 Donner la valeur arrondie à l’unité, au dixième ou au centième d’un nombre décimal en choisissant, dans son encadrement, la borne la plus proche | 6e.m1.r13 (p. 14)<br>6e.m1.r11 (p. 14) | — |
| 4 | *Bilan — Nombres entiers et nombres décimaux* `bilan-nombres-entiers-et-decimaux` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Nombres entiers et nombres décimaux » | — | — |

### Unit 2 — Droites, distances et cercles (Espace et géométrie)

*Coder, reporter des longueurs, trouver un milieu, découvrir le cercle comme un ensemble de points.* **Beyond the programme**: `tracer-des-perpendiculaires-et-des-paralleles` P2–P4 (tracing perpendiculars and parallels, reasoning with them — R2 « very common » / « common »).

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 5 | Angles droits, perpendiculaires et parallèles `tracer-des-perpendiculaires-et-des-paralleles` | P1 Coder sur une figure un angle droit, des longueurs égales et des angles égaux, et lire les codages d’une figure pour en dire les propriétés<br>P2 Tracer à l’équerre la droite perpendiculaire à une droite donnée passant par un point donné, sur la droite ou hors d’elle<br>P3 Tracer à la règle et à l’équerre la droite parallèle à une droite donnée passant par un point donné<br>P4 Déduire que deux droites perpendiculaires à une même troisième droite sont parallèles, et qu’une droite perpendiculaire à l’une de deux parallèles est perpendiculaire à l’autre | 6e.m4.r01 (p. 23, auto) | **P2, P3, P4** |
| 6 | Distance entre deux points et milieu d’un segment `distance-et-milieu-d-un-segment` | P1 Noter AB la distance entre deux points A et B, la mesurer à la règle graduée, et la reporter ou la comparer à une autre au compas<br>P2 Vérifier que, pour tout point C, AC + CB ⩾ AB, l’égalité n’ayant lieu que si C est sur le segment [AB]<br>P3 Construire le milieu d’un segment par pliage, à la règle graduée ou au compas et à la règle, en s’appuyant sur sa définition : le point du segment à égale distance de ses extrémités | 6e.m4.r04 (p. 23)<br>6e.m4.r05 (p. 23)<br>6e.m3.r04 (p. 19, auto) | — |
| 7 | Le cercle et le disque, des points à la même distance `cercle-et-disque` | P1 Utiliser le vocabulaire du cercle : centre, rayon, diamètre, corde, le diamètre valant le double du rayon et aucune corde n’étant plus longue que lui<br>P2 Décider si un point appartient à un cercle ou à un disque de centre et de rayon donnés en comparant sa distance au centre avec le rayon<br>P3 Distinguer le cercle, ensemble des points situés à une distance donnée du centre, du disque, ensemble des points situés à une distance inférieure ou égale<br>P4 Résoudre un problème de distance à un point, par exemple hachurer la zone que peut atteindre une chèvre attachée par une corde de 8 m, sur un plan où 1 cm représente 1 m | 6e.m4.r06 (p. 23)<br>6e.m4.r07 (p. 23)<br>6e.m4.r08 (p. 23) | — |
| 8 | *Bilan — Droites, distances et cercles* `bilan-droites-distances-et-cercles` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Droites, distances et cercles » | — | — |

### Unit 3 — Additionner et multiplier des décimaux (Nombres et calculs)

*Calculer juste, prévoir l’ordre de grandeur, résoudre des problèmes.* **Beyond the programme**: `problemes-de-multiplication-et-priorites` P3 (priorities without brackets) and P4 (simple distributivity) — both official in 5e 2026, R2 « common ».

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 9 | Additionner et soustraire des décimaux `additionner-et-soustraire-des-decimaux` | P1 Additionner et soustraire deux nombres décimaux en posant l’opération, chiffres de même rang alignés, ou mentalement quand les nombres s’y prêtent, par exemple 2,8 + 1,8<br>P2 Estimer avant le calcul l’ordre de grandeur d’une somme ou d’une différence de décimaux, puis contrôler le résultat avec lui<br>P3 Résoudre un problème additif à une ou deux étapes avec des décimaux en le représentant par un schéma en barres | 6e.m1.r14 (p. 14) | — |
| 10 | Multiplier par 10, 100, 1 000 et par 0,1, 0,01, 0,001 `multiplier-par-10-ou-par-0-1` | P1 Multiplier un nombre décimal par 10, 100 ou 1 000 en faisant monter chaque chiffre d’un, deux ou trois rangs, par exemple 3,6 × 100 = 360<br>P2 Multiplier un nombre entier ou décimal par 0,1, 0,01 ou 0,001 en en prenant le dixième, le centième ou le millième, par exemple 780 × 0,1 = 78<br>P3 Restituer que multiplier par 0,1, 0,01 ou 0,001 revient à diviser par 10, 100 ou 1 000, et que 10 × 0,1 = 100 × 0,01 = 1 000 × 0,001 = 1 | 6e.m1.r03 (p. 13, auto)<br>6e.m1.r15 (p. 14) | — |
| 11 | Multiplier deux nombres décimaux `multiplier-deux-decimaux` | P1 Interpréter le produit de deux décimaux comme l’aire d’un rectangle, par exemple 3,7 × 2,9 comme l’aire en dm² d’un rectangle de 3,7 dm sur 2,9 dm, calculée en passant aux centimètres<br>P2 Calculer le produit de deux décimaux en décomposant chacun avec 0,1 ou 0,01, par exemple 0,4 × 0,3 = 0,1 × 0,1 × 4 × 3 = 0,12, puis en posant la multiplication<br>P3 Prévoir l’ordre de grandeur d’un produit de décimaux, par exemple 3,7 × 2,9 est proche de 4 × 3 = 12, et contrôler le résultat avec lui | 6e.m1.r16 (p. 14)<br>6e.m1.r17 (p. 14) | — |
| 12 | Problèmes de multiplication et calculs enchaînés `problemes-de-multiplication-et-priorites` | P1 Reconnaître qu’un problème se résout par une multiplication de décimaux, par exemple le prix de 2,5 kg à 3,40 € le kilo, et le résoudre en contrôlant l’ordre de grandeur<br>P2 Résoudre un problème à plusieurs étapes mêlant additions, soustractions et multiplications de décimaux, en écrivant chaque étape<br>P3 Calculer une expression sans parenthèses en effectuant les multiplications avant les additions et les soustractions, par exemple 6 + 4 × 2 = 14<br>P4 Utiliser la distributivité simple pour calculer mentalement, par exemple 23 × 12 = 23 × 10 + 23 × 2 et 9,8 × 5 = 10 × 5 − 0,2 × 5 | 6e.m1.r18 (p. 14) | **P3, P4** |
| 13 | *Bilan — Additionner et multiplier des décimaux* `bilan-additionner-et-multiplier-des-decimaux` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Additionner et multiplier des décimaux » | — | — |

### Unit 4 — Les angles (Espace et géométrie)

*Mesurer, nommer, comparer et partager un angle.* The angle-measure item `6e.m3.r01` sits in segment m3 for historical reasons (its id was a stub of the 3e net); the 2025 text places it under Espace et géométrie › Angles (p. 23), so its lesson opens this geometry unit. Measuring comes first so that the link `6e.m3.r01 → 6e.m4.r12` (supplementary angles need degrees) runs forward in the year.

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 14 | Mesurer et construire un angle au rapporteur `mesurer-et-construire-un-angle` | P1 Associer les mesures en degrés de l’angle droit (90°), de l’angle plat (180°) et de l’angle plein (360°) au quart de tour, au demi-tour et au tour complet<br>P2 Mesurer un angle en degrés au rapporteur, en plaçant son centre sur le sommet et son zéro sur un côté<br>P3 Construire au rapporteur un angle de mesure donnée en degrés à partir d’une demi-droite | 6e.m3.r01 (p. 23) | — |
| 15 | Nommer et classer les angles `nommer-et-classer-les-angles` | P1 Nommer un angle par son sommet et ses côtés avec la notation adaptée, par exemple l’angle ABC de sommet B noté avec un chapeau, ou l’angle xOy<br>P2 Classer un angle en angle nul, aigu, droit, obtus, plat ou plein, en le comparant à l’angle droit et à l’angle plat, au gabarit ou par sa mesure<br>P3 Comparer deux angles par superposition, au calque ou au gabarit, et reproduire un angle avec un gabarit | 6e.m4.r12 (p. 23) | — |
| 16 | Angles adjacents, opposés par le sommet, supplémentaires `angles-opposes-adjacents-supplementaires` | P1 Reconnaître deux angles adjacents : même sommet, un côté commun, situés de part et d’autre de ce côté<br>P2 Reconnaître deux angles opposés par le sommet formés par deux droites sécantes, et utiliser qu’ils ont la même mesure<br>P3 Reconnaître deux angles supplémentaires, dont les mesures ont pour somme 180°, et calculer la mesure de l’un connaissant celle de l’autre<br>P4 Déduire que deux droites sécantes qui forment quatre angles égaux sont perpendiculaires | 6e.m4.r12 (p. 23) | — |
| 17 | La bissectrice d’un angle `bissectrice-d-un-angle` | P1 Reconnaître la bissectrice d’un angle saillant : la droite qui le partage en deux angles adjacents de même mesure, et qui est son axe de symétrie<br>P2 Construire la bissectrice d’un angle par pliage, puis au rapporteur en prenant la moitié de sa mesure<br>P3 Utiliser la bissectrice pour construire une figure ou calculer un angle, par exemple écrire le programme de construction d’une figure qui en contient une | 6e.m4.r13 (p. 23)<br>6e.m4.r14 (p. 23) | — |
| 18 | *Bilan — Les angles* `bilan-les-angles-et-la-bissectrice` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Les angles » | — | — |

### Unit 5 — Diviser des entiers et des décimaux (Nombres et calculs)

*Partager, faire des paquets, et pousser la division après la virgule.* **Beyond the programme**: `poser-une-division-decimale` P4 (a two-digit divisor by hand — the text stops at divisors below 10; R2 « common »).

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 19 | La division euclidienne `poser-une-division-euclidienne` | P1 Effectuer en la posant la division euclidienne d’un entier par un entier inférieur à 100, et nommer le dividende, le diviseur, le quotient et le reste<br>P2 Écrire et vérifier l’égalité de la division euclidienne, par exemple 295 = 16 × 18 + 7 avec 7 < 18<br>P3 Reconnaître qu’un nombre est un multiple ou un diviseur d’un autre quand le reste de leur division est nul, et utiliser les critères de divisibilité par 2, 5 et 10<br>P4 Lister les diviseurs d’un nombre inférieur à 100 à l’aide des tables de multiplication | 6e.m1.r21 (p. 14)<br>6e.m1.r26 (p. 15, auto) | — |
| 20 | Problèmes de partage et de paquets `problemes-de-division-euclidienne` | P1 Reconnaître un problème de division euclidienne, nombre de parts ou valeur d’une part, par exemple le nombre de bouquets de 18 roses que l’on fait avec 295 roses<br>P2 Interpréter le quotient et le reste dans le contexte, par exemple prévoir 12 bus de 45 places pour 536 passagers<br>P3 Convertir une durée en minutes en heures et minutes, ou une durée en heures en jours et heures, par une division euclidienne | 6e.m1.r22 (p. 14) | — |
| 21 | Diviser un décimal par un entier `poser-une-division-decimale` | P1 Diviser un nombre décimal par un entier inférieur à 10 en posant la division et en la poursuivant après la virgule, par exemple 986,3 ÷ 5<br>P2 Reconnaître qu’une division posée peut ne jamais s’arrêter, par exemple 10 ÷ 3, et en donner une valeur arrondie au dixième ou au centième<br>P3 Résoudre un problème de division décimale en choisissant entre le calcul d’une part et celui du nombre de parts, par exemple 1,5 L partagés en 8 verres ou le nombre de verres de 20 cL dans 1,5 L<br>P4 Diviser un nombre décimal par un entier à deux chiffres en posant la division, sans calculatrice, par exemple 57,40 ÷ 35 | 6e.m1.r19 (p. 14)<br>6e.m1.r20 (p. 14) | **P4** |
| 22 | *Bilan — Diviser des entiers et des décimaux* `bilan-division-euclidienne-et-division-decimale` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Diviser des entiers et des décimaux » | — | — |

### Unit 6 — La proportionnalité (Organisation et gestion de données, proportionnalité)

*Prix au kilo, recettes et plans : quand deux grandeurs varient ensemble.* No coefficient of proportionality and no produit en croix: the livret 6e says « Le coefficient de proportionnalité n’est pas défini » and the programme « la technique du « produit en croix » n’est pas enseignée » (C3 l. 1781). The procedures are linearity (× and +) and the unit return, with the hidden « 1 » of « prix au kilo ».

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 23 | Reconnaître une situation de proportionnalité `reconnaitre-une-situation-de-proportionnalite` | P1 Traduire « 4 fois plus », « 4 fois plus petit » ou « 5 fois moins » par une multiplication ou une division, et repérer entre deux nombres une relation de double, de quadruple, de moitié, de tiers ou de quart<br>P2 Reconnaître que deux grandeurs sont proportionnelles quand on obtient les mesures de l’une en multipliant celles de l’autre par un même nombre non nul<br>P3 Traduire une expression comme « prix au kilo » ou « pages par minute » en faisant réapparaître l’unité cachée : prix pour 1 kilo, pages en 1 minute<br>P4 Décider si une situation relève du modèle de la proportionnalité, par exemple le prix d’un lot en promotion, le passage à un péage ou la hauteur de 5 marches | 6e.m2.r09 (p. 27, auto)<br>6e.m2.r10 (p. 27, auto)<br>6e.m2.r11 (p. 27)<br>6e.m2.r12 (p. 27) | — |
| 24 | Résoudre un problème de proportionnalité `resoudre-un-probleme-de-proportionnalite` | P1 Résoudre un problème de proportionnalité par la linéarité pour la multiplication, par exemple de 2,5 kg à 5 kg le prix double<br>P2 Résoudre un problème de proportionnalité par la linéarité pour l’addition, par exemple le prix de 12,5 kg comme celui de 10 kg plus celui de 2,5 kg<br>P3 Résoudre un problème de proportionnalité par le retour à l’unité, par exemple le prix de 3,5 kg quand 5 kg coûtent 10,50 €<br>P4 Choisir la procédure la mieux adaptée aux nombres en jeu, et garder les unités des grandeurs dans les calculs | 6e.m2.r13 (p. 27) | — |
| 25 | Le tableau de proportionnalité `tableau-de-proportionnalite` | P1 Représenter une situation de proportionnalité par un tableau dont chaque ligne porte le nom de la grandeur et son unité<br>P2 Représenter une situation de proportionnalité par des flèches, par exemple 2,5 kg → 5 €, et verbaliser chaque correspondance : « le prix de 2,5 kg est 5 € »<br>P3 Compléter un tableau de proportionnalité en disant les relations entre ses colonnes (2 fois plus, 3 fois moins, somme de deux colonnes) ou en passant par la valeur pour une unité | 6e.m2.r14 (p. 27) | — |
| 26 | Lire un plan avec une échelle graphique `utiliser-une-echelle-graphique` | P1 Verbaliser une échelle graphique, par exemple « 1 cm sur le plan correspond à 10 m dans la réalité »<br>P2 Calculer une longueur réelle à partir d’une mesure prise sur une carte ou un plan et de son échelle graphique<br>P3 Calculer la longueur à tracer sur un plan pour représenter une longueur réelle donnée, à l’aide de l’échelle graphique | 6e.m2.r15 (p. 27) | — |
| 27 | *Bilan — La proportionnalité* `bilan-proportionnalite-et-echelles` | P1 Résoudre un problème qui mobilise les capacités de l’unité « La proportionnalité » | — | — |

### Unit 7 — Périmètres et aires (Grandeurs et mesures)

*Mesurer le tour et la surface des figures, du rectangle au disque.* 

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 28 | Les unités de longueur `convertir-des-longueurs` | P1 Associer chaque préfixe de kilo- à milli- à sa valeur, par exemple 1 km = 1 000 m et 1 mm = 0,001 m, en lien avec les unités de numération<br>P2 Convertir en mètres une longueur exprimée en km, hm, dam, dm, cm ou mm, par exemple 3,7 km = 3 700 m et 45 cm = 0,45 m<br>P3 Convertir des longueurs dans une même unité pour les comparer ou les additionner dans un problème | 6e.m3.r02 (p. 19, auto)<br>6e.m3.r03 (p. 19, auto) | — |
| 29 | Le périmètre d’un disque et le nombre π `perimetre-du-disque` | P1 Calculer le périmètre d’un polygone comme la longueur de son contour, en ajoutant les longueurs de ses côtés<br>P2 Constater sur des mesures que le périmètre d’un disque est proportionnel à son diamètre, le rapport étant un nombre noté π dont 3,14 est l’arrondi au centième<br>P3 Calculer le périmètre d’un disque avec la formule P = π × D ou P = 2 × π × R, en remplaçant la lettre par une longueur | 6e.m3.r05 (p. 19, auto)<br>6e.m3.r06 (p. 19)<br>6e.m3.r07 (p. 19) | — |
| 30 | Périmètres de figures composées `perimetre-de-figures-composees` | P1 Calculer le périmètre d’une figure composée de segments, de demi-cercles et de quarts de cercle, sans oublier aucune partie de son contour<br>P2 Résoudre un problème de longueurs en plusieurs étapes avec des conversions, par exemple dire si un tour de piste mesure entre 400 m et 402,3 m | 6e.m3.r08 (p. 19)<br>6e.m3.r09 (p. 19) | — |
| 31 | Comparer et mesurer des aires `comparer-et-mesurer-des-aires` | P1 Comparer les aires de deux surfaces sans les mesurer, par superposition ou par découpage et recollement<br>P2 Restituer que 1 cm², 1 dm² et 1 m² sont les aires de carrés de 1 cm, 1 dm et 1 m de côté<br>P3 Déterminer l’aire d’une surface en comptant les carreaux de 1 cm de côté d’un quadrillage, demi-carreaux compris<br>P4 Distinguer l’aire et le périmètre d’une figure, par exemple trouver deux figures de même aire et de périmètres différents | 6e.m3.r10 (p. 19, auto)<br>6e.m3.r11 (p. 19, auto)<br>6e.m3.r12 (p. 19, auto) | — |
| 32 | L’aire du rectangle et du carré `aire-du-rectangle-et-du-carre` | P1 Calculer l’aire d’un rectangle en multipliant sa longueur par sa largeur exprimées dans la même unité, et écrire la formule A = L × l<br>P2 Calculer l’aire d’un carré avec la formule A = c × c<br>P3 Calculer une longueur manquante ou comparer des aires de rectangles dans un problème, en remplaçant les lettres des formules par des valeurs | 6e.m3.r15 (p. 19) | — |
| 33 | Convertir des aires `convertir-des-aires` | P1 Justifier que 1 m² = 10 dm × 10 dm = 100 dm² et que 1 dm² = 100 cm² à partir de l’aire d’un carré<br>P2 Convertir une aire de m² en dm² ou de dm² en cm², et inversement, sans tableau de conversion, par exemple 3,7 m² = 370 dm² et 370 cm² = 3,7 dm²<br>P3 Résoudre un problème d’aire qui demande d’exprimer toutes les mesures dans la même unité | 6e.m3.r13 (p. 19, auto)<br>6e.m3.r14 (p. 19) | — |
| 34 | *Bilan — Périmètres et aires* `bilan-perimetres-et-aires` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Périmètres et aires » | — | — |

### Unit 8 — Fractions et quotients (Nombres et calculs)

*La fraction a/b, c’est le nombre qui, multiplié par b, donne a.* 

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 35 | Une fraction, c’est une division `fraction-et-division` | P1 Reconnaître et nommer une fraction sur des représentations variées : surfaces partagées, bandes, demi-droites graduées, collections<br>P2 Relier une fraction a/b au résultat exact de la division de a par b, par exemple 3/4 = 3 ÷ 4 = 0,75, et interpréter 3/4 comme le quart de 3<br>P3 Passer sans calcul de 1/4, 1/2, 3/4, 3/2, 4/2 et 5/2 à leurs écritures décimales 0,25 ; 0,5 ; 0,75 ; 1,5 ; 2 ; 2,5, et inversement | 6e.m1.r23 (p. 15, auto)<br>6e.m1.r28 (p. 15)<br>6e.m1.r25 (p. 15, auto) | — |
| 36 | Le nombre qui manque : b × … = a `completer-une-multiplication-a-trou` | P1 Compléter une égalité à trou du type b × … = a ou … × b = a par la fraction a/b, par exemple 3 × 7/3 = 7<br>P2 Reconnaître si une fraction a/b représente un entier, un décimal non entier ou un nombre non décimal, selon que la division de a par b tombe juste, s’arrête après la virgule ou ne s’arrête jamais<br>P3 Donner la valeur arrondie au dixième ou au centième d’un nombre non décimal, par exemple 1/3 ≈ 0,33 et π ≈ 3,14 | 6e.m1.r29 (p. 15)<br>6e.m1.r32 (p. 15)<br>6e.m1.r12 (p. 14) | — |
| 37 | Graduer et placer des fractions `placer-des-fractions-sur-une-demi-droite` | P1 Graduer un segment de longueur donnée en parts égales, par pliage ou avec un guide-âne, et écrire chaque graduation sous forme de fraction<br>P2 Placer une fraction sur une demi-droite graduée adaptée, par exemple 7/3 sur une demi-droite graduée en tiers<br>P3 Lire sous forme de fraction l’abscisse d’un point d’une demi-droite dont les graduations sont régulièrement espacées | 6e.m1.r30 (p. 15)<br>6e.m1.r31 (p. 15) | — |
| 38 | *Bilan — Fractions et quotients* `bilan-fractions-et-quotients` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Fractions et quotients » | — | — |

### Unit 9 — Médiatrice et triangles (Espace et géométrie)

*Des points à égale distance aux angles du triangle.* **Beyond the programme**: `construire-un-triangle-de-mesures-donnees` P5 (the triangle inequality as a test before drawing, R2 « common ») and `mediatrices-concourantes-d-un-triangle` P3 (the pupil’s own dynamic-geometry construction, R2 « common »).

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 39 | La médiatrice d’un segment `mediatrice-d-un-segment` | P1 Construire la médiatrice d’un segment, droite perpendiculaire au segment en son milieu, par pliage ou à la règle graduée et à l’équerre<br>P2 Utiliser qu’un point de la médiatrice d’un segment est à égale distance de ses extrémités, et qu’un point à égale distance des extrémités est sur la médiatrice<br>P3 Construire la médiatrice d’un segment au compas et à la règle non graduée, en justifiant la construction par sa propriété caractéristique | 6e.m4.r09 (p. 23)<br>6e.m4.r10 (p. 23) | — |
| 40 | Trouver un point à égale distance `problemes-de-mediatrice` | P1 Retrouver le centre d’un cercle à partir de deux de ses cordes, en justifiant qu’il est sur leurs médiatrices<br>P2 Placer à l’équerre le milieu d’une corde d’un cercle de centre connu, en justifiant le raisonnement<br>P3 Résoudre un problème où l’on cherche les points à égale distance de deux points donnés, par exemple l’emplacement d’une fontaine à égale distance de deux maisons | 6e.m4.r11 (p. 23) | — |
| 41 | Construire un triangle `construire-un-triangle-de-mesures-donnees` | P1 Tracer à main levée un triangle en y codant les données de l’énoncé, avant de le construire<br>P2 Construire un triangle connaissant les longueurs de ses trois côtés, à la règle et au compas<br>P3 Construire un triangle connaissant deux côtés et l’angle compris entre eux, ou un côté et les deux angles qui lui sont adjacents<br>P4 Constater au compas que trois longueurs ne permettent pas toujours de construire un triangle<br>P5 Prévoir sans tracer si trois longueurs permettent de construire un triangle, en comparant la plus grande à la somme des deux autres, le triangle étant aplati en cas d’égalité | 6e.m4.r15 (p. 23) | **P5** |
| 42 | La somme des angles d’un triangle `angles-d-un-triangle-et-angle-plat` | P1 Constater, en accolant des triangles identiques ou en mesurant, que la somme des mesures des angles d’un triangle est 180°<br>P2 Calculer la mesure du troisième angle d’un triangle connaissant les deux autres<br>P3 Utiliser la somme des angles pour construire un triangle ou résoudre un problème, par exemple justifier que trois points sont alignés ou non | 6e.m4.r17 (p. 23) | — |
| 43 | Les angles des triangles particuliers `angles-des-triangles-particuliers` | P1 Reconnaître un triangle rectangle, isocèle ou équilatéral à partir de ses côtés ou de ses angles, en lisant ou en écrivant ses codages<br>P2 Utiliser qu’un triangle isocèle a deux angles de même mesure, et qu’un triangle qui a deux angles égaux est isocèle<br>P3 Démontrer que chaque angle d’un triangle équilatéral mesure 60°<br>P4 Calculer les trois angles d’un triangle isocèle à partir de l’un d’eux, ou les angles aigus d’un triangle rectangle à partir de l’un d’eux, et construire un tel triangle | 6e.m4.r16 (p. 23) | — |
| 44 | Le cercle qui passe par les trois sommets `mediatrices-concourantes-d-un-triangle` | P1 Expliquer pourquoi les trois médiatrices d’un triangle sont concourantes : leur point commun est à égale distance des trois sommets<br>P2 Construire le cercle circonscrit à un triangle, de centre le point de concours de ses médiatrices<br>P3 Construire un triangle, ses médiatrices et son cercle circonscrit avec un logiciel de géométrie dynamique, et vérifier que la figure reste juste quand on déplace un sommet | 6e.m4.r18 (p. 23) | **P3** |
| 45 | *Bilan — Médiatrice et triangles* `bilan-mediatrice-et-triangles` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Médiatrice et triangles » | — | — |

### Unit 10 — Calculer avec des fractions et des pourcentages (Nombres et calculs)

*Prendre une part, écrire autrement, comparer, additionner, appliquer un pourcentage.* 

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 46 | Prendre une fraction d’un nombre `prendre-une-fraction-d-un-nombre` | P1 Calculer mentalement une fraction simple d’une quantité, par exemple les 2/3 de 12 œufs ou les 3/4 de 10 m<br>P2 Verbaliser le calcul d’une fraction d’un nombre : les 2/5 de 60, c’est 2 fois un cinquième de 60, soit 2 × 60/5 = 24<br>P3 Calculer une fraction d’un nombre entier par une multiplication, par exemple 2/5 × 60, en simplifiant d’abord quand la division tombe juste | 6e.m1.r27 (p. 15, auto)<br>6e.m1.r33 (p. 15) | — |
| 47 | Des fractions égales `ecrire-des-fractions-egales` | P1 Justifier que deux fractions sont égales par une représentation ou par leurs places sur deux demi-droites graduées, par exemple 7/3 = 14/6<br>P2 Écrire une fraction égale à une fraction donnée en multipliant ou en divisant son numérateur et son dénominateur par un même nombre non nul, et compléter des égalités comme 2/3 = …/9<br>P3 Simplifier une fraction en divisant son numérateur et son dénominateur par un diviseur commun trouvé grâce aux tables de multiplication et aux critères de divisibilité | 6e.m1.r34 (p. 16)<br>6e.m1.r26 (p. 15, auto) | — |
| 48 | Comparer et ranger des fractions `ranger-des-fractions-et-des-nombres-mixtes` | P1 Comparer deux fractions de même dénominateur ou de même numérateur, et comparer une fraction à 1 ou à 1/2, par exemple 7/8 < 1 < 10/9<br>P2 Écrire une fraction supérieure à 1 sous forme de nombre mixte, somme d’un entier et d’une fraction inférieure à 1, par exemple 7/3 = 2 + 1/3, à l’aide d’une division euclidienne<br>P3 Encadrer une fraction par deux entiers consécutifs à l’aide de son écriture en nombre mixte<br>P4 Ordonner une liste de nombres écrits sous forme de fractions, de nombres mixtes ou de décimaux, par exemple 1 ; 5/3 ; 7/6 ; 99/100 ; 1 + 1/3 | 6e.m1.r35 (p. 16)<br>6e.m1.r08 (p. 14) | — |
| 49 | Additionner et soustraire des fractions `additionner-et-soustraire-des-fractions-simples` | P1 Compléter de manière automatique des égalités entre 1/4, 1/2, 3/4 et 1, par exemple 1/2 + 1/4 = … et 1 − 1/4 = …<br>P2 Additionner et soustraire des fractions de même dénominateur, ou dont un dénominateur est un multiple de l’autre, par exemple 5/6 − 1/3<br>P3 Additionner et soustraire des fractions de dénominateurs quelconques dans des cas simples, en les écrivant d’abord avec un même dénominateur, par exemple 5/4 + 2/3<br>P4 Simplifier le résultat d’une somme ou d’une différence de fractions quand c’est possible | 6e.m1.r36 (p. 16)<br>6e.m1.r24 (p. 15, auto) | — |
| 50 | Fraction fois entier, et problèmes de fractions `multiplier-une-fraction-par-un-entier` | P1 Multiplier une fraction par un entier, par exemple 7 × 1/4 = 7/4, et utiliser que 7 × 1/4 = 1/4 × 7, qui est aussi le quart de 7<br>P2 Résoudre un problème qui mêle fractions d’une quantité, sommes et différences, par exemple la fraction d’un gâteau qui reste après une part d’un quart et une part d’un sixième<br>P3 Inventer un problème dont la résolution demande un calcul de fractions donné, par exemple 2/5 + 3/10 suivi d’une soustraction | 6e.m1.r37 (p. 16)<br>6e.m1.r38 (p. 16) | — |
| 51 | Les pourcentages `lire-et-appliquer-un-pourcentage` | P1 Écrire un pourcentage comme une fraction de dénominateur 100 et comme un décimal, par exemple 35 % = 35/100 = 0,35 = 7/20<br>P2 Interpréter un pourcentage comme une quantité pour 100, par exemple 42 % de glucides, c’est 42 g pour 100 g, et en déduire la quantité pour 200 g ou pour 50 g<br>P3 Calculer une proportion, rapport entre une partie et le tout, et l’exprimer en pourcentage quand le tout est un diviseur ou un multiple de 100, par exemple 120 demi-pensionnaires sur 400 élèves<br>P4 Appliquer un pourcentage à un nombre ou à une grandeur en multipliant par la fraction a/100, par exemple 20 % de 60 € = 20/100 × 60 € | 6e.m1.r07 (p. 14)<br>6e.m1.r39 (p. 16)<br>6e.m1.r40 (p. 16)<br>6e.m1.r41 (p. 16)<br>6e.m1.r08 (p. 14) | — |
| 52 | *Bilan — Calculer avec des fractions et des pourcentages* `bilan-fractions-et-pourcentages` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Calculer avec des fractions et des pourcentages » | — | — |

### Unit 11 — La symétrie axiale (Espace et géométrie)

*Plier, retourner, construire l’image d’une figure par rapport à une droite.* **Beyond the programme**: `quadrilateres-particuliers` P3–P4 (properties and constructions of the rectangle, rhombus and square, R2 « common »). The lesson declares `6e.m4.r02` (its home lesson) and `6e.m4.r03`.

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 53 | Les axes de symétrie d’une figure `trouver-les-axes-de-symetrie` | P1 Reconnaître si une figure possède un axe de symétrie, par pliage ou à vue, et tracer cet axe<br>P2 Trouver tous les axes de symétrie d’une figure usuelle : segment, angle, triangle isocèle ou équilatéral, rectangle, carré, cercle<br>P3 Compléter une figure sur papier quadrillé pour qu’elle admette une droite donnée comme axe de symétrie | 6e.m4.r03 (p. 23, auto) | — |
| 54 | Le symétrique d’un point `symetrique-d-un-point` | P1 Construire le symétrique M′ d’un point M par rapport à une droite, point tel que la droite soit la médiatrice de [MM′], à l’équerre et à la règle graduée ou au compas<br>P2 Utiliser qu’un point de l’axe est son propre symétrique et que, si M′ est le symétrique de M, alors M est le symétrique de M′ | 6e.m4.r19 (p. 23) | — |
| 55 | Construire le symétrique d’une figure `construire-le-symetrique-d-une-figure` | P1 Utiliser que la symétrie axiale conserve les longueurs, les mesures d’angles et l’alignement : le symétrique d’un segment est un segment de même longueur<br>P2 Construire le symétrique d’un polygone en plaçant les symétriques de ses sommets, sur papier quadrillé ou uni, avec les instruments imposés<br>P3 Construire le symétrique d’un cercle en plaçant le symétrique de son centre et en gardant son rayon | 6e.m4.r20 (p. 23) | — |
| 56 | Rectangle, carré, losange `quadrilateres-particuliers` | P1 Reconnaître un carré, un rectangle ou un triangle parmi des figures, par leurs côtés et leurs angles droits codés<br>P2 Trouver les axes de symétrie d’un rectangle, d’un losange et d’un carré<br>P3 Utiliser les propriétés des côtés, des angles et des diagonales du rectangle, du losange et du carré, par exemple les diagonales d’un rectangle ont la même longueur et se coupent en leur milieu<br>P4 Construire un rectangle ou un carré de dimensions données à la règle et à l’équerre, et un losange de côté donné au compas | 6e.m4.r02 (p. 23, auto)<br>6e.m4.r03 (p. 23, auto) | **P3, P4** |
| 57 | *Bilan — La symétrie axiale* `bilan-symetrie-par-rapport-a-une-droite` | P1 Résoudre un problème qui mobilise les capacités de l’unité « La symétrie axiale » | — | — |

### Unit 12 — Données et probabilités (Organisation et gestion de données, proportionnalité)

*Enquêter, ranger dans un tableau, lire un graphique, mesurer le hasard.* **Beyond the programme**: `lire-et-construire-des-diagrammes` P2–P3 (building bar and pie charts — official in 5e 2026, R2 « very common »). The unit comes after the percentages, so that a probability can be written as a fraction, a decimal or a percentage (exemples 6e p. 17).

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 58 | Lire un tableau, un diagramme, une courbe `lire-et-construire-des-diagrammes` | P1 Lire immédiatement une information dans un tableau, un diagramme en barres, un diagramme circulaire ou une courbe, par exemple la plus grande valeur ou l’évolution entre deux dates<br>P2 Construire un diagramme en barres à partir d’un tableau d’effectifs, en choisissant une graduation adaptée de l’axe vertical<br>P3 Construire un diagramme circulaire dans des cas simples où chaque part est la moitié, le quart, le tiers ou le sixième du disque | 6e.m2.r01 (p. 26, auto) | **P2, P3** |
| 59 | Enquêter et ranger des données dans un tableau `recueillir-des-donnees-dans-un-tableau` | P1 Planifier une enquête : choisir la population étudiée et la question posée, puis recueillir les réponses<br>P2 Construire un tableau simple aux colonnes titrées pour présenter des données données par un texte, par exemple des températures et des taux d’humidité relevés à différentes heures<br>P3 Réaliser des mesures, par exemple d’une température au fil d’une journée, les consigner dans un tableau et les représenter par des points dans un repère dont on choisit la graduation | 6e.m2.r02 (p. 26)<br>6e.m2.r03 (p. 26)<br>6e.m2.r04 (p. 26) | — |
| 60 | Choisir en filtrant un tableau `filtrer-les-donnees-d-un-tableau` | P1 Filtrer les lignes d’un tableau selon un critère, par exemple ne garder que les trajets qui partent après 8 h<br>P2 Faire un choix argumenté en classant les données filtrées selon un second critère, par exemple le trajet le moins cher parmi ceux qui arrivent avant midi | 6e.m2.r05 (p. 26) | — |
| 61 | Du certain à l’impossible : l’échelle des probabilités `echelle-des-probabilites` | P1 Placer un évènement sur une échelle de probabilité graduée de 0 à 1, par exemple obtenir 7 avec un dé à six faces ou obtenir pile avec une pièce équilibrée<br>P2 Associer la probabilité 0 à un évènement impossible et 1 à un évènement certain, et justifier qu’une probabilité est toujours comprise entre 0 et 1<br>P3 Relier l’expression « une chance sur quatre » à la probabilité 1/4 | 6e.m2.r06 (p. 26) | — |
| 62 | Calculer une probabilité `calculer-une-probabilite-simple` | P1 Calculer la probabilité d’un évènement dans une situation d’équiprobabilité en divisant le nombre d’issues favorables par le nombre d’issues, par exemple tirer une boule noire dans une urne de 3 boules noires et 7 blanches<br>P2 Exprimer une probabilité sous forme de fraction, de nombre décimal ou de pourcentage, par exemple 1/4 = 0,25 = 25 %<br>P3 Composer une urne pour qu’un évènement ait une probabilité donnée, par exemple colorier les billes d’un sac pour tirer une bille bleue avec la probabilité 1/4 | 6e.m2.r07 (p. 26) | — |
| 63 | Le hasard à l’épreuve : répéter une expérience `comparer-frequence-et-probabilite` | P1 Répéter une expérience aléatoire dans les mêmes conditions et calculer la proportion des fois où un évènement se produit<br>P2 Comparer la proportion observée à la probabilité calculée, et constater qu’elles se rapprochent quand on met en commun un grand nombre d’essais | 6e.m2.r08 (p. 26) | — |
| 64 | *Bilan — Données et probabilités* `bilan-donnees-tableaux-et-hasard` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Données et probabilités » | — | — |

### Unit 13 — Horaires et durées (Grandeurs et mesures)

*Lire l’heure, calculer une durée, convertir, voyager à vitesse constante.* **Beyond the programme**: `trajets-a-vitesse-constante` P2–P4 (constant speed — official in 5e 2026, R2 « common »), solved by linearity and the unit return only. The lesson also declares `6e.m2.r13`, the procedures it reinvests.

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 65 | Calculer un horaire ou une durée `calculer-un-horaire-ou-une-duree` | P1 Lire l’heure en heures, minutes et secondes sur un cadran à aiguilles et sur un affichage digital<br>P2 Utiliser les relations entre jour, heure, minute et seconde : 1 j = 24 h, 1 h = 60 min, 1 min = 60 s<br>P3 Calculer un horaire de fin, un horaire de début ou une durée, par exemple la fin d’un film qui commence à 17 h 40 et dure 110 min | 6e.m3.r19 (p. 20, auto)<br>6e.m3.r20 (p. 20, auto)<br>6e.m3.r21 (p. 20) | — |
| 66 | Convertir des durées `convertir-des-durees` | P1 Convertir une durée en unités emboîtées par divisions euclidiennes successives, par exemple 34 990 s en heures, minutes et secondes<br>P2 Passer de l’écriture décimale d’une durée à son écriture en heures et minutes, et inversement, par exemple 0,25 h = 1/4 h = 15 min et 0,1 h = 6 min<br>P3 Résoudre un problème d’horaires et de durées à partir d’un horaire de bus ou d’un emploi du temps, en comparant des durées exprimées dans des unités différentes | 6e.m3.r23 (p. 20)<br>6e.m3.r22 (p. 20) | — |
| 67 | Voyager à vitesse constante `trajets-a-vitesse-constante` | P1 Résoudre un problème de trajet où l’on cherche l’heure d’arrivée à partir de l’heure de départ et de la durée du trajet<br>P2 Traduire une vitesse constante comme « 15 km/h » par la distance parcourue en 1 heure, et calculer la distance parcourue pendant une durée donnée par linéarité ou par retour à l’unité<br>P3 Calculer la durée d’un trajet à vitesse constante connaissant la distance, et l’exprimer en heures et minutes, par exemple 25 km à 15 km/h en 1 h 40 min<br>P4 Comparer deux vitesses en calculant la distance parcourue par chacun des mobiles en une heure | 6e.m3.r22 (p. 20)<br>6e.m2.r13 (p. 27) | **P2, P3, P4** |
| 68 | *Bilan — Horaires et durées* `bilan-horaires-et-durees` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Horaires et durées » | — | — |

### Unit 14 — Problèmes à nombres inconnus (Nombres et calculs)

*Schémas en barres et motifs qui grandissent : l’algèbre avant les lettres.* The « Algèbre » heading of the 2025 text: pre-algebraic bar models and growing patterns, no letter yet (letters are formal only in cycle 4).

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 69 | Représenter un problème par des barres `schematiser-un-probleme-en-barres` | P1 Représenter un problème par un schéma en barres qui montre le tout et ses parties, ou deux quantités et leur écart<br>P2 Trouver une quantité inconnue en lisant le schéma en barres, puis écrire les calculs qui la donnent<br>P3 Représenter une quantité « 3 fois plus grande » qu’une autre par trois barres identiques, et trouver la valeur d’une barre | 6e.m1.r42 (p. 16) | — |
| 70 | Plusieurs nombres inconnus `trouver-des-nombres-inconnus` | P1 Résoudre un problème à plusieurs nombres inconnus liés par des écarts, par exemple trois primes dont la somme est 320 €, en alignant leurs barres sur une même barre de référence<br>P2 Résoudre un problème de paniers, par exemple déduire le prix d’une pastèque et celui d’un ananas des prix de paniers qui en contiennent, en comparant les barres<br>P3 Compléter une égalité à trou issue d’un schéma en barres, par exemple 3 × … = 7,5 ou … + 2,5 = 10 | 6e.m1.r42 (p. 16)<br>6e.m1.r29 (p. 15) | — |
| 71 | Des motifs qui grandissent `motifs-qui-grandissent` | P1 Repérer la régularité d’un motif évolutif, ce qui s’ajoute ou se répète d’une étape à la suivante, et dessiner l’étape suivante<br>P2 Organiser les étapes d’un motif dans un tableau et identifier sa structure, par exemple 6 + 2 × 5 allumettes pour 3 maisons<br>P3 Prévoir le nombre d’éléments d’une étape lointaine, par exemple 6 + 24 × 5 = 126 allumettes pour 25 maisons, et retrouver l’étape qui en utilise un nombre donné | 6e.m1.r43 (p. 16) | — |
| 72 | *Bilan — Problèmes à nombres inconnus* `bilan-schemas-en-barres-et-motifs` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Problèmes à nombres inconnus » | — | — |

### Unit 15 — Solides et volumes (Espace et géométrie)

*Reconnaître les solides, compter les cubes, voir un assemblage sous toutes ses faces.* **Beyond the programme**: the whole lesson `patron-et-perspective-du-pave` (P1–P3: cavalier perspective and net of the cuboid — official in 5e 2026, R2 « very common »). It declares `6e.m4.r22` and `6e.m4.r21`, the official items it extends, but has no official point of its own.

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 73 | Reconnaître les solides `reconnaitre-les-solides` | P1 Identifier dans un ensemble de solides les pyramides, les boules, les cubes, les cylindres, les pavés droits, les cônes et les prismes droits<br>P2 Décrire un solide à faces planes par ses faces, ses arêtes et ses sommets, et les compter, par exemple 6 faces, 12 arêtes et 8 sommets pour un pavé droit | 6e.m4.r21 (p. 24, auto) | — |
| 74 | Le volume en centimètres cubes `volume-en-centimetres-cubes` | P1 Utiliser l’unité centimètre cube : 1 cm³ est le volume d’un cube de 1 cm d’arête<br>P2 Déterminer le volume d’un assemblage de cubes de 1 cm d’arête en comptant ses cubes couche par couche, y compris ceux qu’on ne voit pas<br>P3 Comparer les volumes de deux assemblages de cubes identiques | 6e.m3.r16 (p. 20)<br>6e.m3.r17 (p. 20)<br>6e.m3.r18 (p. 20) | — |
| 75 | Un assemblage de cubes vu de face, de dessus, de côté `vues-d-un-assemblage-de-cubes` | P1 Dessiner sur papier quadrillé la vue de dessus, la vue de face, la vue de gauche et la vue de droite d’un assemblage de cubes<br>P2 Retrouver parmi plusieurs assemblages celui qui correspond à quatre vues données<br>P3 Associer un assemblage de cubes à sa représentation en perspective cavalière, et dénombrer ses cubes à partir d’elle | 6e.m4.r22 (p. 24) | — |
| 76 | Patron et perspective d’un pavé droit `patron-et-perspective-du-pave` | P1 Dessiner un pavé droit en perspective cavalière : face avant en vraie grandeur, arêtes parallèles tracées parallèles, arêtes cachées en pointillés<br>P2 Construire un patron d’un pavé droit de dimensions données, et reconnaître si un dessin est un patron de pavé<br>P3 Repérer sur un patron de pavé les faces qui seront opposées et les arêtes qui se superposeront | 6e.m4.r22 (p. 24)<br>6e.m4.r21 (p. 24, auto) | **P1, P2, P3** |
| 77 | *Bilan — Solides et volumes* `bilan-solides-cubes-et-volumes` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Solides et volumes » | — | — |

### Unit 16 — Premiers pas en programmation (Initiation à la pensée informatique)

*Des instructions, des séquences, des répétitions, un chemin.* 

| # | Lesson | Learning points | Official items | Beyond |
|---|---|---|---|---|
| 78 | Instructions et séquences `instructions-et-sequences` | P1 Identifier une instruction et une séquence d’instructions dans un contexte donné : déplacements élémentaires ou opérations de calcul<br>P2 Choisir parmi plusieurs séquences d’instructions celle qui accomplit une tâche donnée, par exemple dessiner un carré<br>P3 Produire et exécuter une séquence d’instructions, par exemple le programme de calcul « multiplier par 2, ajouter 1, multiplier par 3 » appliqué à un nombre donné | 6e.m5.r01 (p. 28)<br>6e.m5.r02 (p. 28) | — |
| 79 | Répéter une séquence d’instructions `repeter-une-sequence` | P1 Repérer dans une tâche une séquence d’instructions qui se répète, par exemple « avancer de 5, tourner d’un quart de tour » pour tracer un carré<br>P2 Répéter à la main une séquence un nombre de fois donné et prévoir le résultat, par exemple répéter 10 fois « multiplier par 2 » à partir de 1 pour obtenir le onzième terme de 1 ; 2 ; 4 ; 8… | 6e.m5.r03 (p. 28) | — |
| 80 | Programmer un chemin `programmer-un-chemin` | P1 Écrire un programme qui fait suivre un chemin donné sur une grille, avec des instructions d’avance et de rotation<br>P2 Exécuter à la main un programme de déplacement, prévoir le chemin tracé et corriger une instruction fausse<br>P3 Raccourcir un programme de chemin en remplaçant une séquence qui revient par une répétition | 6e.m5.r04 (p. 28) | — |
| 81 | *Bilan — Premiers pas en programmation* `bilan-instructions-sequences-et-chemins` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Premiers pas en programmation » | — | — |

## (b) Counts

| | |
|---|---|
| Programme items | **107**: m1 43, m2 15, m3 23, m4 22, m5 4 · 82 « objectifs » + 25 « automatismes » · every one declared by at least one lesson |
| Units | 16 — 6 with 3 lessons, 6 with 4 lessons, 4 with 6 lessons |
| Lessons | 66 (82 until the 16 « Bilan » syntheses were deleted on 2026-12-10) |
| Learning points | 210 in the 66 lessons when drafted (2 to 5 each, mean 3.2), **18** of them beyond the programme, in 9 lessons; 211 since the merge (§(h)); the 16 integrating points were deleted with the syntheses on 2026-12-10 |
| Links | 160: 154 `requires`, 6 `extends`, 0 `consolidates` — all weighted: **114 core, 46 support** |
| Threads | 17 (12 live threads receive 6e members, 5 new) |
| Lesson pairs checked against the net | 138 (none unexplained) |

## (c) Choices made here that the official texts do not dictate

**The cut into lessons**
- 66 lessons for 107 items (25 of them automatismes): an item gets a lesson when it is a full sitting (the médiatrice, the sum of the
  angles, the scale…); small neighbouring items share one (r09–r12 of proportionality: « fois plus », definition, « prix au kilo »,
  « modèle »; the four percentage items, one lesson of four points). The large item `6e.m4.r12` (the whole lexicon of angles) gets two
  lessons (naming and classifying; the pairs of angles). `6e.m1.r42` (bar models) gets two (one quantity unknown; several).
- An automatisme item is declared by the lesson that builds the same knowledge, never by a lesson of its own: `6e.m1.r01` with decimal
  fractions, `6e.m1.r26` (multiples and divisors « réactivés ») with the euclidean division, `6e.m1.r24` with adding fractions,
  `6e.m2.r09`–`r10` with the definition of proportionality, `6e.m3.r10`–`r12` with measuring areas, `6e.m4.r02` with the quadrilaterals.
- A lesson may declare an item whose home is earlier when it really works on it again: `ranger-des-fractions-et-des-nombres-mixtes` is the
  home of `6e.m1.r08` (mixed numbers), and `lire-et-appliquer-un-pourcentage` declares it too (the percentage writing);
  `trouver-des-nombres-inconnus` declares `6e.m1.r29` (fill-in equalities); `quadrilateres-particuliers` declares `6e.m4.r03`;
  `patron-et-perspective-du-pave` declares `6e.m4.r21`–`r22`; `trajets-a-vitesse-constante` declares `6e.m2.r13`.
- Units hold 3 to 6 lessons (until 2026-12-10 each also had a synthesis, now deleted).
- Every point is written from the item and its « exemple de réussite » (exemples 6e 2025), with the official examples’ numbers where they
  help (3,7 × 2,9; 295 roses; 6 + 24 × 5 allumettes; 42 % de glucides; la chèvre et sa corde de 8 m). A lesson’s own context and numbers
  are for the lesson to invent; these are only the pitch.

**Where a notion sits**
- Inside a grade a link never goes from a higher segment to a lower one (m1 numbers < m2 data/proportionality < m3 measures < m4 geometry <
  m5 programming). So proportionality (m2) can feed the perimeter of the disc (m3), but no measure can feed a number item: the meaning
  of the product of decimals (`6e.m1.r16`, the area of a rectangle) is taught in the decimals unit with dm² and cm² known from CM, before
  the areas unit; percentages (m1) are taught with fractions, and the proportionality of « 42 g pour 100 g » is a point there with no
  link from m2 into it.
- The angle measure `6e.m3.r01` opens the angles unit (geometry), its `chapterId` the unit’s (`espace_geometrie`), its `sourceTopicId`
  `6e.m3` (as 3e’s `effet-d-une-homothetie` already does).
- The perimeter of a polygon (`6e.m3.r05`, « le périmètre est la longueur du contour ») opens the disc lesson; areas and perimeters share
  one unit because the text names their difference (« Différencier périmètre et aire », in the 6e and 5e national-test tables).
- Converting a duration by a euclidean division is a point of the division-problems lesson (the exemples 6e put it there, p. 4) and is
  reinvested in `convertir-des-durees`.
- Volumes (m3) sit in the solids unit (geometry), before the views of cube assemblies, so that the link `6e.m3.r18 → 6e.m4.r22` (counting
  the cubes of a stack) runs forward.

**The order of the year** — numbers, geometry and measures alternate; data and chance come once fractions and percentages are there.
1 Nombres entiers et décimaux → 2 Droites, distances et cercles → 3 Additionner et multiplier des décimaux → 4 Les angles → 5 Diviser →
6 La proportionnalité → 7 Périmètres et aires → 8 Fractions et quotients → 9 Médiatrice et triangles → 10 Fractions et pourcentages →
11 La symétrie axiale → 12 Données et probabilités → 13 Horaires et durées → 14 Problèmes à nombres inconnus → 15 Solides et volumes →
16 Premiers pas en programmation. Reasons: numeration first (everything uses it); the division before proportionality (unit return) and
before fractions (a/b = a ÷ b); proportionality before the disc (π is a constant ratio); the médiatrice before the symmetry (the
symmetric point is defined by it); fractions before probability; the pre-algebra and programming late, when the four operations,
fractions and patterns are sure.

**Learning points, syntheses, weights, threads**
- *(deleted 2026-12-10)* A synthesis was a « Bilan » (no exam closes 6e): one integrating point « Résoudre un problème qui mobilise les capacités de l’unité … »,
  its prerequisites the last point of each lesson of the unit (sometimes a beyond-programme point, since those come last).
- Weight rule (`LEARNING_NET.md` §2.4): `core` when a student cannot pass the exercises of the target while failing the source; `support`
  otherwise, with the reason. When unsure: support. 6e is not yet a weighted grade, and its first items (numeration, codes,
  measuring an angle, the euclidean division, solids, instructions) have no 6e prerequisite at all — they rest on CM2, which has no item.
- `prerequisiteLessonCodes` are computed, not chosen: the home lessons of the links into the lesson’s items that come earlier in the year,
  plus the lessons named by its point prerequisites (the 3e rule). Several support links exist mainly to explain a point prerequisite
  (e.g. `6e.m1.r10 → 6e.m2.r05`: choosing the cheapest trip compares decimals); each says so in its `weightNote`.
- Threads: the 12 live threads that fit receive their 6e members (`divisibilite`, `fractions-rationnels`, `equations` ← bar models,
  `calcul-litteral` ← growing patterns, `statistiques`, `probabilites`, `proportionnalite` ← also the four percentage items,
  `grandeurs-volumes`, `geometrie-raisonnement` ← angles, codes, triangles, `transformations` ← symmetry, `espace`, `algorithmique`);
  5 are new: `nombres-decimaux` (numeration, comparing, rounding), `calcul-entiers-decimaux` (the four operations), `longueurs-perimetres-aires`,
  `horaires-durees`, `distances-cercles-mediatrice`.
- Codes: specific, never generic (5e is designed in parallel). Five first choices collided with the live 3e / 4e files or the 5e draft
  and were renamed: `frequence-et-probabilite` (3e; then `repeter-une-experience-aleatoire`, taken by the 5e draft) →
  `comparer-frequence-et-probabilite`; `construire-un-triangle` (4e) → `construire-un-triangle-de-mesures-donnees`;
  `calculer-une-probabilite` (4e) → `calculer-une-probabilite-simple`; `somme-des-angles-d-un-triangle` (5e draft) →
  `angles-d-un-triangle-et-angle-plat`; `cercle-circonscrit-a-un-triangle` (5e draft) → `mediatrices-concourantes-d-un-triangle`.
  The checker re-reads those files at every run: a code the 4e or 5e work takes later shows up as an error.

## (d) Beyond the programme

Owner’s decision of 2026-11-30: the net carries, clearly marked, the points « taught in the past and that some teachers still prefer to
teach in earlier grades ». Every point of R2’s 6e table rated « very common » or « common » entered — except the coefficient of
proportionality, which an official 6e text excludes (below) — as the LAST point(s) of the lesson it fits, or as a lesson of its own (the
cuboid’s net and perspective); each lesson still declares the official item it serves. 18 points in 9 lessons.

| R2 point (rating) | Where | Official home |
|---|---|---|
| Tracer à l’équerre perpendiculaire et parallèle (very common) | `tracer-des-perpendiculaires-et-des-paralleles` P2–P3 | CM1–CM2 |
| Raisonner avec les propriétés des droites (common) | same lesson, P4 | CM (read only); none in 6e / 5e |
| Priorités opératoires (common) | `problemes-de-multiplication-et-priorites` P3 | 5e 2026 |
| Distributivité simple pour calculer (common) | same lesson, P4 | 5e 2026 |
| Diviser un décimal par un entier à deux chiffres, à la main (common) | `poser-une-division-decimale` P4 | 6e only with a calculator; 5e divides by a decimal |
| Inégalité triangulaire (common) | `construire-un-triangle-de-mesures-donnees` P5 | partly 6e (observation, AC + CB ⩾ AB); nowhere in cycle 4 2026 |
| Géométrie dynamique par l’élève (common) | `mediatrices-concourantes-d-un-triangle` P3 | nowhere (no longer required) |
| Quadrilatères particuliers : propriétés, constructions (common) | `quadrilateres-particuliers` P3–P4 | CM (naming); 5e 2026 (definitions) |
| Construire un diagramme en barres / circulaire (very common) | `lire-et-construire-des-diagrammes` P2–P3 | 5e 2026 |
| Vitesse constante (common) | `trajets-a-vitesse-constante` P2–P4 | 5e 2026 (vitesse moyenne) |
| Patron du pavé et perspective cavalière (very common) | `patron-et-perspective-du-pave` P1–P3 (the whole lesson) | CM (except the cube’s net); 5e 2026 |

**R2 points NOT retained, and why**
- **Coefficient de proportionnalité** (R2: « common », but « habit of pre-2025 teaching; not confirmed in a current progression »): left out
  because an official 6e text excludes it explicitly — livret d’accompagnement 6e 2026: « Le coefficient de proportionnalité n’est pas
  défini, mais […] on prépare son introduction future en en installant le sens » (`livret_6e_2026.txt` l. 757, 1031). The same rule as the
  produit en croix; the « unité cachée » of « prix au kilo » (`reconnaitre-une-situation-de-proportionnalite` P3) is what the livret asks
  instead. **Owner to confirm** (§f).
- **Produit en croix** (occasional, and forbidden: « la technique du « produit en croix » n’est pas enseignée », C3 l. 1781) — never.
- « Occasional » points, not entered: critères de divisibilité par 3 et 9 (and 4); aire du triangle; aire du disque; volume du cube et du
  pavé par une formule; unités de volume et de contenance (1 L = 1 dm³); distance d’un point à une droite; agrandir ou réduire une figure;
  polygones réguliers à la règle et au compas. (The 5e test of September 2026 still asks « critères par 2, 3, 5, 9 et 10 » — see §e.)

## (e) The national tests, mapped to the units

R1 §2.1: no exam closes 6e; two national digital tests frame it, both still referenced to the 2019–2020 texts.

**Start of 6e (September)** — 50 min, closed questions, built on the CM2 attendus: Nombres et calculs (30 items), Grandeurs et mesures
(18), Espace et géométrie (14); specific tests Automatismes (23: 15 numbers, 8 measures) and Résolution de problèmes (19: 10 numbers, 9
measures). It measures what 6e **starts from**, so it maps to the first lesson of each thread: numeration and decimals → unit 1;
mental and written calculation, problems with the four operations → units 3 and 5; simple fractions → unit 8; lengths, perimeters,
areas, durations → units 7 and 13; geometry (codes, circles, symmetry, solids) → units 2, 11, 15. No data, probability or
proportionality domain in it.

**Start of 5e (September)** — 30 automatism questions without calculator (29 Nombres et calculs, 1 Grandeurs et mesures): it tests
what 6e **taught**. The questions listed in `eva5e_2026_maths.txt` l. 500–700, mapped (from their labels):

| Question (label) | Unit · lesson |
|---|---|
| Q1 plus grand nombre (fractions de même dénominateur) | 10 · `ranger-des-fractions-et-des-nombres-mixtes` |
| Q2 35 × 1 000 + 64 ; Q19 3,6 × 100 ; Q28 780 × 0,1 | 3 · `multiplier-par-10-ou-par-0-1` |
| Q3 lire 110 000 000 ; Q30 « 4 dizaines de milliards, 8 centaines de millions… » | 1 · `lire-et-ecrire-les-grands-nombres` |
| Q4 8 × … = 48 ; Q11 525 : 5 | 5 · `poser-une-division-euclidienne` (tables, divisors); 8 · `completer-une-multiplication-a-trou` |
| Q5 75 + … = 100 ; Q7 126 + 99 ; Q10 2,8 + 1,8 ; Q16 15,3 − 2,4 | 3 · `additionner-et-soustraire-des-decimaux` |
| Q6 fraction coloriée | 8 · `fraction-et-division` |
| Q8 5 × 43 × 2 | 3 · `multiplier-deux-decimaux` (associativity, unnamed) |
| Q9 multiple de 50 | 5 · `poser-une-division-euclidienne` |
| Q12 712/100 = … ; Q15 5 dizaines et 3 centièmes ; Q18 chiffre des… ; Q21 4/10 + 8/100 | 1 · `fractions-decimales-et-ecriture-a-virgule` |
| Q13, Q24 nombre désigné par la flèche | 1 · `placer-et-comparer-des-decimaux` (8 · `placer-des-fractions-sur-une-demi-droite` if fractions) |
| Q14 9,8 × 9,78 ≈ … | 3 · `multiplier-deux-decimaux` P3 |
| Q17 encadrer 9,998 ; Q25 6,522 < … < 6,523 | 1 · `encadrer-et-arrondir-un-decimal` |
| Q20 12 × 1/2 (« lien avec les pourcentages ») ; Q29 « cinq fois trois cinquièmes » | 10 · `prendre-une-fraction-d-un-nombre`, `multiplier-une-fraction-par-un-entier` |
| Q22 programme de calcul, parenthèses | 16 · `instructions-et-sequences` P3; 3 · `problemes-de-multiplication-et-priorites` |
| Q23 6 + 4 × 2 | 3 · `problemes-de-multiplication-et-priorites` P3 (**beyond**) |
| Q26 volume d’un pavé de 6, 5 et 2 cm | 15 · `volume-en-centimetres-cubes` P2 (by layers of cubes, not by a formula) |
| Q27 3/7 + 3/7 | 10 · `additionner-et-soustraire-des-fractions-simples` |

The 2026 5e test still lists « critères de divisibilité par 2, 3, 5, 9 et 10 » and « 6 + 4 × 2 » among its competences, because it was
built on the 2019–2020 texts (R1 §2.1): the second is covered (beyond), the first is not (R2 « occasional »).

## (f) Open questions for the owner

1. **The coefficient of proportionality** — R2 rates it « common », but the livret 6e 2026 says it « n’est pas défini ». Left out as an
   explicit exclusion, like the produit en croix. Keep out, or add it beyond the programme (in `resoudre-un-probleme-de-proportionnalite`)?
2. **Divisibility by 3 and 9** — « occasional » in R2, so left out; yet the 5e national test of September 2026 still asks for it. Add a
   beyond point to `poser-une-division-euclidienne`?
3. **The whole beyond-programme lesson** `patron-et-perspective-du-pave` has no official point (it declares `6e.m4.r21`–`r22`, which it
   extends). Is a full lesson beyond the text acceptable, or should it shrink to two points appended to `vues-d-un-assemblage-de-cubes`?
4. **Automatismes as items** (25 of 107, `items.json` note): kept as items and declared inside the lessons that build them. If only the
   objectives were items, `6e.m1.r24`, `6e.m2.r09`–`r10`, `6e.m3.r10`–`r12` … would leave those lessons without changing them.
5. **The order of the year**: data and probability come late (unit 12, after percentages) and durations in unit 13; an alternative puts
   « Lire un tableau, un diagramme » (unit 12’s first lesson) in the first term. The pre-algebra unit (14) could come right after
   fractions.
6. **The domain titles** of `programme.json` keep the skeleton’s cycle-4 names (« Nombres et calculs »…), shared by the four grades; the
   cycle 3 names are carried by the segment titles (« Nombres, calcul et résolution de problèmes »…). Rename the domains for 6e?
7. **`6e.m3.r01`** stays in segment m3 (id locked, `items.json` note); its lesson opens the geometry unit « Les angles ». Moving its
   meaning to m4 would need a new id.
8. **The pie chart** (beyond) is kept to halves, quarters, thirds and sixths (no protractor, no proportional angles). Enough?
9. The growing-pattern lesson’s far step (`6 + 24 × 5`, official example) needs the priority of × over +, which is beyond the 6e text:
   its point prerequisite names `problemes-de-multiplication-et-priorites` P3. The official example itself writes it without brackets.

## (g) [À VÉRIFIER] and limits

- Pages are those of `items.json` (pdftotext page breaks, `verified: false`); the formulas of m1.r24 and the pictures of m1.r23 are to be
  checked on the PDF (`items.json` notes).
- The 5e mapping in §(e) rests on the question labels of the extracted PDF, not on the questions’ pictures.
- R2’s « how common » is a judgement from 5–7 current sources, not a survey.
- The draft was checked by `check.mjs` only; the repository’s tests and generators were NOT run (another agent is writing
  `packages/core/curriculum/fr/`). At merge time: the stub `6e.m3.r01` of the live programme becomes the full item, the existing live
  links that start from it stay valid (they go to later grades), `WEIGHTED_GRADES` and the counts of `learningNet.test.js` and
  `catalogue.test.js` change, `npm run generate:lp-lock` and `npm run generate:learning-net` must run.
- Not verified by a second reader.

## (h) What the merge changed (2026-11-30)

- **Items.** The 107 items entered the live programme file as drafted, minus the draft-only fields `cm2Base` and
  `replacesStub` (the CM2 bases stay readable in `draft/items.json`); `heading`, `kind`, `parts` and `officialDomain` are
  kept. The stub `6e.m3.r01` is a full item quoted from the 2025 text; the source `programme-c3-2025` is registered in the
  programme file's `sources`.
- **Threads and links.** The 12 reused threads received their 6e members, the 5 new ones were added beside the threads of
  their domain; the 160 links were merged (no duplicate). 6e cannot be a weighted grade: no earlier grade gives its items a
  core prerequisite.
- **One point added by the main session (owner's line, 2026-11-30):** `poser-une-division-euclidienne` **P5** « Reconnaître
  qu’un entier est divisible par 3 ou par 9 quand la somme de ses chiffres l’est » — `beyondProgramme`: the 2025 text keeps
  only the tests by 2, 5 and 10 (programme_maths_c3_2025.txt l. 304, 559); the tests by 3 and 9 are a 5e objective of the
  2026 text (l. 445), and the national test at the start of 5e (September 2026) still assesses « les critères de
  divisibilité par 2, 3, 5, 9 et 10 » (R1; `_txt/eva5e_2026_maths.txt` l. 388). R2 rates the point « occasional ». The
  unit's « Bilan » then needed P5 (deleted 2026-12-10). This makes 19 beyond-programme points in 10 lessons.
