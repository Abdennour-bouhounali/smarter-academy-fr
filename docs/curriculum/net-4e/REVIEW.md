# 4e mathematics — the reviewed net (2026-11-30)

> **2026-12-10: the founder deleted the end-of-unit lessons** (« delete Vers le brevet totaly », then « Yes, delete all »):
> every lesson of kind `synthesis` left the catalogue and its unit's `synthesisLessonCode` went with it; their codes are
> never reused. Rows below that describe them (in *italics*, or marked « deleted ») are history. Today: 13 units, 58 lessons, 195 learning points.

**Status:** LIVE since 2026-11-30, NOT yet validated by the owner. This document is the review of the 4e net; the data
lives in `packages/core/curriculum/fr/` (one source of truth) and every lesson is `coming_soon` until it is built.
**Sources:** the official items come from the official texts in `docs/curriculum/officiel/` only (2020 text, in force in
4e in 2026-2027: the repères 4e column and the attendus 4e). The points that go beyond them come from
`docs/curriculum/recherche/R3_non_officiel_4e_3e.md` and are marked `beyondProgramme` (owner's decision of 2026-11-30).
The year order and the lesson titles are the platform's own; no textbook order was copied.
**Check:** `cd packages/core && npx vitest run curriculum compass` (the contract: `catalogue.test.js`,
`net/learningNet.test.js`, `learningPointsLock.test.js`, `net/horizon_2027.test.js`).

| File | What it holds |
|---|---|
| `packages/core/curriculum/fr/net/official_programme_college.json` | the 79 items taught in 4e in 2026-2027 (the 43 former stubs, same ids and texts, now full items; 36 new), each with `in2026` |
| `packages/core/curriculum/fr/net/horizon_2027.json` | the 44 « horizon 2027 » items (what the 2026 programme adds to 4e from 2027-2028), their 44 links, their `attachesTo` — NOT loaded by the resolver |
| `packages/core/curriculum/fr/net/learning_net_college.json` | the threads (17, none new) and the live links: 90 into 4e items, every one weighted |
| `packages/core/curriculum/fr/units_4e_2026_2027.json` | 13 teaching units, in the platform's year order |
| `packages/core/curriculum/fr/lessons_4e_2026_2027.json` | 58 lessons (the 13 « Bilan » syntheses were deleted on 2026-12-10) |
| `packages/core/curriculum/fr/programme_4e_2026_2027.json` | one official topic per thème (the segments `4e.m1`…`4e.m5`) |
| `docs/curriculum/net-4e/draft/links_pending.json` | 43 links from 5e / 6e items: **merged into the live net on 2026-11-30** when 5e and 6e went live (no duplicate; the file stays as the record) |

How to read an item: `4e.m2.r07` = grade 4e, thème 2 (B, données et fonctions), item 7. `text` is the official sentence,
cut where needed (`[…]`), never reworded; `origin` and `page` say where it is (PDF page); `in2026` says how the 2026
programme (in force in 4e from 2027-2028) treats it.

## (a) Units and lessons

Page numbers: « attendus 4e » = the attendus de fin d'année de 4e; « repères » = the repères annuels de progression (4e
column). Synthesis lessons (« Bilan ») are in *italics*; they declare no programme item. **[beyond]** marks a point that
goes beyond the official 4e text (owner, 2026-11-30); it is always the LAST point of its lesson.

The order of the units is the **platform's**: number, geometry and data units alternate; the square root comes with
Pythagoras; proportionality comes before Thalès and the cosine; the powers come before the enlargements (k², k³); what the
first 3e units need (primes, distributivity, equations) is taught before the spring. No lesson needs a later one (tested).

### Unit 1 — Relatifs et fractions : multiplier et diviser (Nombres et calculs)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 0 | Multiplier des nombres relatifs `produit-de-relatifs` | P1 Multiplier deux nombres décimaux relatifs en appliquant la règle des signes, par exemple −2,5 × (−4) = 10<br>P2 Déterminer le signe d’un produit de plusieurs facteurs en comptant ses facteurs négatifs, par exemple celui de (−6,7) × 7 × (−1,24) × (−0,7)<br>P3 Calculer mentalement un produit de relatifs simple, puis contrôler à la calculatrice le signe et la valeur d’un produit plus long | 4e.m1.r20 (attendus 4e p. 3) |
| 1 | Diviser des nombres relatifs `quotient-de-relatifs` | P1 Diviser deux nombres décimaux relatifs en appliquant la règle des signes, par exemple −63 : (−0,7) = 90<br>P2 Écrire le quotient de deux entiers relatifs sous forme de fraction, par exemple −3/7, et le reconnaître comme un nombre rationnel<br>P3 Reconnaître qu’un quotient de deux nombres décimaux n’est pas toujours un nombre décimal, par exemple 1 : 3<br>P4 Déterminer le signe d’une expression qui enchaîne produits et quotients de relatifs, puis la calculer | 4e.m1.r20 (attendus 4e p. 3)<br>4e.m1.r21 (repères p. 2)<br>4e.m1.r22 (repères p. 2) |
| 2 | Comparer et additionner des fractions : le même dénominateur `comparer-et-additionner-des-fractions` | P1 Écrire deux fractions avec un même dénominateur en choisissant un multiple commun de leurs dénominateurs<br>P2 Comparer et ranger des nombres rationnels positifs ou négatifs écrits sous forme fractionnaire, par exemple 5/18 et 7/12, ou −3 et −22/7<br>P3 Encadrer une fraction entre deux entiers consécutifs, par exemple 3 < 22/7 < 4<br>P4 Additionner et soustraire des fractions de dénominateurs quelconques, positives ou négatives | 4e.m1.r17 (attendus 4e p. 2)<br>4e.m1.r01 (attendus 4e p. 3) |
| 3 | Multiplier des fractions `multiplier-des-fractions` | P1 Multiplier deux fractions en multipliant les numérateurs entre eux et les dénominateurs entre eux, par exemple 5/3 × 7/2 = 35/6<br>P2 Simplifier avant d’effectuer un produit de fractions en repérant un facteur commun à un numérateur et à un dénominateur<br>P3 Démontrer sur un exemple générique, par l’aire d’un rectangle partagé, que a/b × c/d = (a × c)/(b × d)<br>P4 Multiplier des fractions de signes quelconques en appliquant la règle des signes | 4e.m1.r01 (attendus 4e p. 3)<br>4e.m1.r24 (repères p. 3) |
| 4 | Diviser par une fraction : l’inverse `inverse-et-division` | P1 Déterminer l’inverse d’un nombre non nul ou d’une fraction, par exemple l’inverse de 3/5 est 5/3 et celui de −4 est −1/4<br>P2 Diviser par une fraction en multipliant par son inverse, par exemple 14/5 : 7/2 = 14/5 × 2/7<br>P3 Démontrer sur un exemple générique que diviser par c/d revient à multiplier par d/c<br>P4 Utiliser l’inverse pour compléter une égalité à trou du type 3/4 × … = 2 | 4e.m1.r23 (attendus 4e p. 3)<br>4e.m1.r01 (attendus 4e p. 3)<br>4e.m1.r24 (repères p. 3) |
| 5 | Fractions de fractions : des problèmes de partage `fractions-en-probleme` | P1 Calculer une fraction d’une quantité ou d’une fraction en la traduisant par une multiplication, par exemple les 2/3 des 3/4 d’un terrain<br>P2 Enchaîner additions, soustractions, multiplications et divisions de fractions en respectant les priorités, par exemple 5/3 − 1/3 × 7/6<br>P3 Résoudre un problème où l’on prend une fraction d’un reste, puis vérifier que les parts trouvées reconstituent le tout | 4e.m1.r25 (attendus 4e p. 3)<br>4e.m1.r01 (attendus 4e p. 3) |
| 6 | *Bilan — Relatifs et fractions : multiplier et diviser* `bilan-relatifs-et-fractions` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Relatifs et fractions : multiplier et diviser » | — |

### Unit 2 — Racine carrée et théorème de Pythagore (Espace et géométrie)

**Beyond the programme** (owner, 2026-11-30): `reciproque-de-pythagore` P4 — see the notes below the table.

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 7 | La racine carrée d’un nombre `carres-parfaits-et-racine-carree` | P1 Reconnaître les carrés parfaits de 1 à 144 et retrouver le nombre dont chacun est le carré, par exemple 121 = 11²<br>P2 Définir la racine carrée d’un nombre positif a comme le nombre positif dont le carré est a, et l’écrire √a<br>P3 Donner la racine carrée d’un carré parfait, par exemple √81 = 9, et la longueur du côté d’un carré d’aire donnée | 4e.m1.r15 (attendus 4e p. 2)<br>4e.m1.r05 (attendus 4e p. 2) |
| 8 | Encadrer et approcher une racine carrée `encadrer-une-racine-carree` | P1 Encadrer la racine carrée d’un nombre positif entre deux entiers consécutifs à l’aide des carrés parfaits, par exemple 2 < √7 < 3<br>P2 Déterminer à la calculatrice une valeur approchée d’une racine carrée au dixième ou au centième, par exemple √7 ≈ 2,65<br>P3 Donner la valeur exacte puis une valeur approchée du périmètre d’un carré d’aire donnée, par exemple 15 cm² | 4e.m1.r18 (attendus 4e p. 2)<br>4e.m1.r26 (attendus 4e p. 3) |
| 9 | Le théorème de Pythagore : calculer une longueur `pythagore-calculer-une-longueur` | P1 Nommer l’hypoténuse d’un triangle rectangle et écrire l’égalité de Pythagore, par exemple BC² = AB² + AC² pour un triangle rectangle en A<br>P2 Calculer la longueur de l’hypoténuse connaissant les deux autres côtés, en valeur exacte puis en valeur approchée<br>P3 Calculer la longueur d’un côté de l’angle droit connaissant l’hypoténuse et l’autre côté<br>P4 Résoudre un problème concret avec le théorème de Pythagore, par exemple la hauteur atteinte par une échelle de 13 m dont le pied est à 5 m du mur | 4e.m4.r05 (repères p. 11)<br>4e.m1.r27 (attendus 4e p. 3) |
| 10 | Prouver qu’un triangle est rectangle `reciproque-de-pythagore` — P4 **beyond the programme** | P1 Calculer séparément le carré du plus grand côté d’un triangle et la somme des carrés des deux autres côtés<br>P2 Démontrer qu’un triangle est rectangle avec la réciproque du théorème de Pythagore, par exemple quand RS = 42 cm, TR = 40 cm et ST = 58 cm<br>P3 Rédiger la démonstration en citant les longueurs, l’égalité vérifiée et la réciproque du théorème de Pythagore<br>P4 Démontrer qu’un triangle n’est pas rectangle quand le carré du plus grand côté diffère de la somme des carrés des deux autres côtés (contraposée du théorème de Pythagore) **[beyond]** | 4e.m4.r05 (repères p. 11) |
| 11 | *Bilan — Racine carrée et théorème de Pythagore* `bilan-racine-carree-et-pythagore` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Racine carrée et théorème de Pythagore » | — |

> `reciproque-de-pythagore` P4: P4 (proving that a triangle is NOT right-angled: the contrapositive of Pythagoras) goes beyond the 2020 4e text, which names only « le théorème de Pythagore et sa réciproque » (no « contraposée » in any 2020 file); the 2026 text puts it in 4e from 2027-2028 (« Connaitre le théorème de Pythagore, sa réciproque, sa contraposée », horizon 4e.m4.x2). R3 (docs/curriculum/recherche/R3_non_officiel_4e_3e.md §2) rates it « common »: the alg77 progression 4e 2024-25 (« Notion de réciproque et contraposée ») and iParcours 4e (Génération 5, 2022, « Démontrer qu’un triangle est rectangle ou non »). P1–P3 stay within 4e.m4.r05.

### Unit 3 — Calcul littéral et équations (Nombres et calculs)

**Beyond the programme** (owner, 2026-11-30): `developper-avec-la-distributivite` P3 — see the notes below the table.

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 12 | Somme ou produit ? La structure d’une expression `structure-d-une-expression` | P1 Identifier si une expression littérale est une somme ou un produit, par exemple 3x + 12 est une somme et 3(x + 4) un produit<br>P2 Réduire une expression littérale en regroupant les termes de même nature, par exemple 7x + 4 − 2x + 3<br>P3 Traduire un programme de calcul par une expression et nommer sa structure, par exemple « ajouter 5 puis tripler » donne 3(x + 5), un produit | 4e.m1.r09 (attendus 4e p. 4)<br>4e.m1.r10 (attendus 4e p. 4) |
| 13 | Développer avec la distributivité `developper-avec-la-distributivite` — P3 **beyond the programme** | P1 Développer un produit k(a + b) ou k(a − b) avec la distributivité simple, par exemple 3(4x − 2) = 12x − 6<br>P2 Développer puis réduire une expression comme 17x + 4x(5 − x) ou 6(3 − 1,5x) − 9x<br>P3 Développer un produit (a + b)(c + d) en appliquant deux fois la distributivité simple, par exemple (x + 2)(x + 5) = x² + 7x + 10 **[beyond]** | 4e.m1.r10 (attendus 4e p. 4) |
| 14 | Factoriser une somme `factoriser-avec-la-distributivite` | P1 Repérer un facteur commun aux termes d’une somme, numérique ou littéral, par exemple 6 dans 12x − 30<br>P2 Factoriser une somme avec la distributivité simple, par exemple 15x² + 18x = 3x(5x + 6)<br>P3 Vérifier une factorisation en développant le résultat obtenu | 4e.m1.r10 (attendus 4e p. 4) |
| 15 | Prouver que deux programmes de calcul sont équivalents `programmes-de-calcul-equivalents` | P1 Traduire chacun de deux programmes de calcul par une expression littérale<br>P2 Tester une égalité entre deux expressions pour plusieurs valeurs de la lettre, et reconnaître qu’un seul contre-exemple suffit à la rendre fausse<br>P3 Démontrer que deux programmes de calcul sont équivalents en développant et en réduisant leurs expressions, par exemple « tripler puis ajouter 15 » et « ajouter 5 puis tripler »<br>P4 Distinguer une identité, vraie pour toute valeur de la lettre, d’une égalité vraie seulement pour certaines valeurs | 4e.m1.r11 (attendus 4e p. 4)<br>4e.m1.r30 (repères p. 5) |
| 16 | Résoudre une équation du premier degré `resoudre-une-equation` | P1 Tester si un nombre est solution d’une équation en calculant séparément ses deux membres, par exemple : 4 est-il solution de 5x − 6 = 3x + 2 ?<br>P2 Résoudre une équation du type ax + b = c en ajoutant ou en soustrayant un même nombre aux deux membres, puis en les divisant par un même nombre non nul, par exemple 5x − 7 = 3<br>P3 Résoudre une équation qui a l’inconnue dans les deux membres, par exemple 2x + 5 = −x − 4<br>P4 Vérifier la solution trouvée en la remplaçant dans l’équation de départ | 4e.m1.r31 (attendus 4e p. 4)<br>4e.m1.r13 (attendus 4e p. 4) |
| 17 | Choisir une inconnue et écrire l’équation `choisir-une-inconnue` | P1 Choisir une inconnue, la désigner par une lettre et exprimer les autres quantités de l’énoncé en fonction d’elle<br>P2 Traduire un problème par une équation du premier degré, par exemple : un triangle équilatéral et un carré juxtaposés peuvent-ils avoir le même périmètre ?<br>P3 Résoudre l’équation obtenue et répondre au problème par une phrase, en vérifiant que la solution a du sens dans le contexte | 4e.m1.r12 (attendus 4e p. 4)<br>4e.m1.r13 (attendus 4e p. 4) |
| 18 | *Bilan — Calcul littéral et équations* `bilan-calcul-litteral-et-equations` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Calcul littéral et équations » | — |

> `developper-avec-la-distributivite` P3: P3 (double distributivity, (a + b)(c + d)) goes beyond the 2020 4e text: the 4e column of the repères has only « La propriété de distributivité simple est formalisée », and the 2020 repères (« La double distributivité est abordée », 3e column) and the 2026 text both place it in 3e — the platform’s 3e lesson double-distributivite (3e.m1.r10) builds it there. R3 (docs/curriculum/recherche/R3_non_officiel_4e_3e.md §2) rates it « common »: alg77 progression 4e 2024-25 (ch. N6), cours-de-sciences 4e sheet 2025/2026, Math93 4e course. P1–P2 stay within 4e.m1.r10.

### Unit 4 — Diagrammes, médiane et probabilités (Organisation et gestion de données, fonctions)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 19 | Lire et construire un diagramme circulaire `diagramme-circulaire` | P1 Lire et interpréter un diagramme circulaire : retrouver une fréquence ou un effectif à partir de l’angle d’un secteur<br>P2 Calculer les fréquences d’une série et les angles des secteurs proportionnels aux effectifs, par exemple 20 adhérents sur 36 donnent un secteur de 200°<br>P3 Construire un diagramme circulaire à partir d’un tableau d’effectifs, à la main ou avec un tableur-grapheur | 4e.m2.r01 (attendus 4e p. 5)<br>4e.m2.r13 (repères p. 7) |
| 20 | La médiane d’une série `mediane-d-une-serie` | P1 Ranger les valeurs d’une série dans l’ordre croissant et déterminer sa médiane quand l’effectif total est impair<br>P2 Déterminer la médiane d’une série d’effectif total pair ou impair, au plus 30, donnée brute, dans un tableau ou par un diagramme en bâtons<br>P3 Interpréter la médiane : au moins la moitié des valeurs lui sont inférieures ou égales, et au moins la moitié supérieures ou égales<br>P4 Calculer la moyenne et la médiane d’une même série et interpréter chacune dans le contexte | 4e.m2.r02 (attendus 4e p. 5)<br>4e.m2.r13 (repères p. 7) |
| 21 | Expérience aléatoire, issues, événements `vocabulaire-des-probabilites` | P1 Décrire une expérience aléatoire et lister ses issues selon ce qu’on observe, par exemple la couleur ou le numéro d’une boule tirée<br>P2 Décrire un événement par les issues qui le réalisent, et reconnaître un événement certain ou impossible<br>P3 Placer la probabilité d’un événement entre 0 et 1 : 0 pour un événement impossible, 1 pour un événement certain | 4e.m2.r03 (attendus 4e p. 5)<br>4e.m2.r14 (attendus 4e p. 5) |
| 22 | Calculer une probabilité `calculer-une-probabilite` | P1 Calculer la probabilité d’un événement quand les issues ont toutes les mêmes chances, par exemple tirer une boule orange dans une urne de 1 boule rouge et 4 boules orange<br>P2 Exprimer une probabilité sous forme de fraction, de nombre décimal ou de pourcentage, par exemple 4/5 = 0,8 = 80 %<br>P3 Calculer une probabilité quand les issues n’ont pas les mêmes chances, à partir de données admises, par exemple une cible dont les zones ont des aires différentes | 4e.m2.r05 (attendus 4e p. 5)<br>4e.m2.r15 (attendus 4e p. 5) |
| 23 | L’événement contraire `evenement-contraire` | P1 Décrire l’événement contraire d’un événement par les issues qui ne le réalisent pas<br>P2 Calculer la probabilité de l’événement contraire par p(non A) = 1 − p(A), par exemple perdre à un jeu que l’on gagne avec la probabilité 0,4<br>P3 Choisir de passer par l’événement contraire quand ses issues sont plus simples à compter | 4e.m2.r04 (attendus 4e p. 5)<br>4e.m2.r05 (attendus 4e p. 5) |
| 24 | *Bilan — Diagrammes, médiane et probabilités* `bilan-diagrammes-mediane-et-probabilites` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Diagrammes, médiane et probabilités » | — |

### Unit 5 — Triangles égaux et constructions (Espace et géométrie)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 25 | Construire un triangle à partir de trois mesures `construire-un-triangle` | P1 Construire un triangle connaissant ses trois longueurs, à la règle et au compas<br>P2 Construire un triangle connaissant une longueur et les deux angles qui lui sont adjacents, au rapporteur<br>P3 Construire un triangle connaissant deux longueurs et l’angle qu’elles forment<br>P4 Reconnaître quand des mesures données permettent de construire un seul triangle, plusieurs ou aucun | 4e.m4.r12 (repères p. 11) |
| 26 | Reconnaître des triangles égaux `cas-d-egalite-des-triangles` | P1 Reconnaître deux triangles égaux par leurs côtés deux à deux de même longueur<br>P2 Reconnaître deux triangles égaux par un côté de même longueur adjacent à deux angles deux à deux de même mesure, ou par un angle de même mesure compris entre deux côtés deux à deux de même longueur<br>P3 Utiliser l’égalité de deux triangles pour en déduire des longueurs ou des angles égaux<br>P4 Rédiger un raisonnement qui démontre que deux triangles sont égaux, puis en tire une conclusion sur la figure | 4e.m4.r03 (repères p. 11)<br>4e.m4.r09 (attendus 4e p. 10) |
| 27 | Écrire un programme de construction `protocole-de-construction` | P1 Écrire les étapes ordonnées d’un protocole de construction d’une figure, avec les instruments et les mesures utilisés<br>P2 Construire une figure en suivant un protocole écrit par un autre, et repérer l’étape ambiguë ou manquante<br>P3 Justifier une étape d’un protocole par une propriété connue, par exemple un cas d’égalité des triangles ou le théorème de Pythagore | 4e.m4.r11 (attendus 4e p. 9)<br>4e.m4.r09 (attendus 4e p. 10) |
| 28 | *Bilan — Triangles égaux et constructions* `bilan-triangles-egaux-et-constructions` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Triangles égaux et constructions » | — |

### Unit 6 — Nombres premiers et divisibilité (Nombres et calculs)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 29 | Les nombres premiers jusqu’à 100 `liste-des-nombres-premiers` | P1 Reconnaître un nombre premier : un entier qui a exactement deux diviseurs, 1 et lui-même<br>P2 Déterminer la liste des nombres premiers inférieurs à 100 en barrant successivement les multiples de 2, 3, 5 et 7<br>P3 Décider si un entier inférieur à 100 est premier en testant sa divisibilité par 2, 3, 5 et 7, par exemple pour lister les nombres premiers entre 50 et 70 | 4e.m1.r29 (attendus 4e p. 3) |
| 30 | Casser un entier en facteurs premiers `casser-un-entier-en-facteurs-premiers` | P1 Décomposer un entier en produit de facteurs premiers par divisions successives par 2, 3, 5, 7…, par exemple 780 = 2 × 2 × 3 × 5 × 13<br>P2 Lister tous les diviseurs d’un entier à partir de sa décomposition en facteurs premiers<br>P3 Lire dans la décomposition d’un entier s’il est divisible par un nombre donné | 4e.m1.r06 (attendus 4e p. 3) |
| 31 | Fractions égales et simplification `simplifier-avec-les-nombres-premiers` | P1 Simplifier une fraction en décomposant son numérateur et son dénominateur et en barrant leurs facteurs premiers communs, par exemple 140/135 = 28/27<br>P2 Reconnaître sans calculatrice si deux fractions sont égales en comparant leurs décompositions, par exemple 14/49 et 22/55<br>P3 Produire des fractions égales à une fraction donnée en multipliant ou en divisant son numérateur et son dénominateur par un même nombre | 4e.m1.r07 (attendus 4e p. 3) |
| 32 | Partager en paquets identiques `partager-en-paquets-identiques` | P1 Reconnaître qu’un problème de partage en paquets identiques revient à chercher un diviseur commun à plusieurs entiers<br>P2 Déterminer tous les diviseurs communs de deux entiers à partir de leurs décompositions, par exemple de 434 et de 620<br>P3 Résoudre un problème simple de divisibilité et interpréter chaque diviseur commun comme une composition possible des paquets | 4e.m1.r08 (attendus 4e p. 3) |
| 33 | *Bilan — Nombres premiers et divisibilité* `bilan-nombres-premiers-et-divisibilite` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Nombres premiers et divisibilité » | — |

### Unit 7 — Proportionnalité et grandeurs composées (Organisation et gestion de données, fonctions)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 34 | Reconnaître la proportionnalité sur un graphique `proportionnalite-sur-un-graphique` | P1 Représenter un tableau de valeurs de deux grandeurs par des points dans un repère<br>P2 Reconnaître sur un graphique une situation de proportionnalité : des points alignés avec l’origine du repère<br>P3 Justifier qu’une situation n’est pas de proportionnalité à partir de son graphique : points non alignés, ou alignés sur une droite qui ne passe pas par l’origine | 4e.m2.r06 (attendus 4e p. 6) |
| 35 | Calculer une quatrième proportionnelle `quatrieme-proportionnelle` | P1 Calculer une quatrième proportionnelle par passage à l’unité, par exemple la masse d’une brique puis celle de six briques<br>P2 Calculer une quatrième proportionnelle avec le coefficient de proportionnalité ou par un calcul direct comme 6 × 13,6 : 8<br>P3 Calculer une quatrième proportionnelle par linéarité, en additionnant ou en soustrayant des colonnes du tableau<br>P4 Choisir la procédure la plus économe selon les nombres, dans un problème de pourcentage ou d’échelle | 4e.m2.r07 (attendus 4e p. 6) |
| 36 | Utiliser une formule de proportionnalité `formule-de-proportionnalite` | P1 Reconnaître une formule de proportionnalité y = k × x et nommer son coefficient, par exemple P = π × d ou U = R × I<br>P2 Utiliser une formule de proportionnalité pour calculer une grandeur, par exemple la distance parcourue à vitesse constante en fonction de la durée<br>P3 Utiliser une formule de proportionnalité pour retrouver l’autre grandeur, par exemple l’angle au centre qui donne un arc de cercle de longueur donnée | 4e.m2.r08 (attendus 4e p. 6) |
| 37 | Vitesse, débit, énergie : des grandeurs composées `vitesses-et-debits` | P1 Calculer une grandeur quotient, par exemple une vitesse moyenne en km/h ou un débit en L/min, à partir de deux mesures<br>P2 Calculer une distance, une durée ou un volume à partir d’une vitesse ou d’un débit constant<br>P3 Calculer une grandeur produit, par exemple une énergie en kWh à partir d’une puissance en kW et d’une durée en h<br>P4 Contrôler la cohérence d’un résultat en vérifiant que son unité est celle de la grandeur cherchée | 4e.m3.r02 (repères p. 9)<br>4e.m3.r04 (repères p. 9) |
| 38 | Changer d’unité : km/h, m/s, L/min `changer-d-unite-de-vitesse-ou-de-debit` | P1 Convertir une vitesse de km/h en m/s et inversement, par exemple 72 km/h = 20 m/s<br>P2 Convertir un débit de m³/s en L/min et inversement<br>P3 Contrôler une conversion par un ordre de grandeur, par exemple une voiture en ville roule à environ 14 m/s et non à 14 km/s | 4e.m3.r03 (attendus 4e p. 8)<br>4e.m3.r04 (repères p. 9) |
| 39 | *Bilan — Proportionnalité et grandeurs composées* `bilan-proportionnalite-et-grandeurs-composees` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Proportionnalité et grandeurs composées » | — |

### Unit 8 — Pyramides, cônes et repérage dans l’espace (Grandeurs et mesures)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 40 | Volume d’une pyramide et d’un cône `volume-pyramide-et-cone` | P1 Relier le volume d’une pyramide à celui du prisme droit de même base et de même hauteur, et celui d’un cône à celui du cylindre correspondant : trois fois moins<br>P2 Calculer le volume d’une pyramide avec la formule V = (aire de la base × hauteur) / 3<br>P3 Calculer le volume d’un cône de révolution avec la formule V = (π × r² × h) / 3, en valeur exacte puis en valeur approchée<br>P4 Résoudre un problème de contenance, par exemple le nombre de verres coniques que remplit un pichet cylindrique | 4e.m3.r01 (attendus 4e p. 8)<br>4e.m3.r07 (repères p. 9) |
| 41 | Pyramides et cônes : perspective et patron `patrons-de-pyramides-et-de-cones` | P1 Nommer, sur une pyramide ou un cône de révolution, la base, le sommet, la hauteur et, pour une pyramide, les faces latérales<br>P2 Représenter une pyramide ou un cône de révolution en perspective cavalière<br>P3 Construire le patron d’une pyramide de dimensions données, et reconnaître celui d’un cône de révolution : un disque et un secteur circulaire<br>P4 Associer la représentation en perspective cavalière d’une pyramide ou d’un cône et son patron, en repérant les arêtes et les sommets qui se correspondent | 4e.m4.r02 (attendus 4e p. 9) |
| 42 | Se repérer dans un pavé droit `se-reperer-dans-un-pave` | P1 Utiliser le vocabulaire du repérage dans l’espace : abscisse, ordonnée, altitude<br>P2 Lire les coordonnées d’un sommet ou d’un point d’une arête d’un pavé droit muni d’un repère<br>P3 Placer dans un pavé droit le point de coordonnées données, par exemple (2 ; 3 ; 4) | 4e.m4.r01 (attendus 4e p. 9)<br>4e.m4.r10 (attendus 4e p. 9) |
| 43 | *Bilan — Pyramides, cônes et repérage dans l’espace* `bilan-pyramides-cones-et-reperage` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Pyramides, cônes et repérage dans l’espace » | — |

### Unit 9 — Programmer : boucles, conditions et variables (Algorithmique et programmation)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 44 | Ordonner des blocs pour tracer une figure `ordonner-des-blocs` | P1 Écrire en langage courant, sans logiciel, un algorithme qui décrit un déplacement ou un calcul<br>P2 Mettre en ordre des blocs fournis pour construire un programme simple, par exemple tracer un carré de 100 pixels de côté<br>P3 Écrire un script qui construit un triangle équilatéral, un carré ou un rectangle avec la boucle « répéter … fois »<br>P4 Décrire ce que fait un assemblage simple de blocs, et retrouver parmi plusieurs programmes celui qui produit une figure donnée | 4e.m5.r04 (attendus 4e p. 11)<br>4e.m5.r05 (attendus 4e p. 11)<br>4e.m5.r06 (attendus 4e p. 11) |
| 45 | Si … alors : un script qui décide `conditions-si-alors` | P1 Écrire une instruction conditionnelle « si … alors » ou « si … alors … sinon » dans un script de déplacement<br>P2 Écrire une séquence d’instructions qui combine une condition et une boucle « répéter … fois »<br>P3 Prévoir l’effet d’un script qui contient une condition avant de l’exécuter, puis le vérifier | 4e.m5.r02 (attendus 4e p. 11)<br>4e.m5.r06 (attendus 4e p. 11) |
| 46 | Une variable dans un programme `variables-dans-un-script` | P1 Créer une variable, lui donner une valeur et la modifier dans un script<br>P2 Utiliser une valeur saisie par l’utilisateur dans un programme de construction, par exemple la longueur du côté d’un carré ou d’un parallélogramme<br>P3 Utiliser une variable dans un programme de calcul ou de déplacement, par exemple un compteur de pas | 4e.m5.r03 (attendus 4e p. 11) |
| 47 | Déclencher un script par un événement `lutins-et-evenements` | P1 Déclencher un script en réponse à un événement : clic sur le drapeau ou sur un lutin, touche du clavier, message reçu<br>P2 Gérer l’interaction entre deux lutins, par exemple faire dire une phrase à l’un quand l’autre le touche<br>P3 Envoyer un message d’un lutin à un autre pour enchaîner leurs scripts | 4e.m5.r01 (attendus 4e p. 11) |
| 48 | Blocs personnalisés et boucle « répéter jusqu’à » `blocs-personnalises-et-boucles` | P1 Décomposer un problème en sous-problèmes et traduire un sous-problème par un bloc personnalisé<br>P2 Construire une frise en créant un motif puis en le reproduisant à l’aide d’une boucle<br>P3 Utiliser la boucle « répéter jusqu’à … » avec des instructions conditionnelles, par exemple pour simuler 100 lancers d’une pièce et compter les piles<br>P4 Écrire plusieurs scripts qui fonctionnent en parallèle pour programmer un petit jeu à deux lutins | 4e.m5.r07 (attendus 4e p. 11)<br>4e.m5.r08 (attendus 4e p. 11)<br>4e.m5.r09 (attendus 4e p. 11)<br>4e.m5.r10 (attendus 4e p. 11) |
| 49 | *Bilan — Programmer : boucles, conditions et variables* `bilan-programmer-des-lutins` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Programmer : boucles, conditions et variables » | — |

### Unit 10 — Puissances et ordres de grandeur (Nombres et calculs)

**Beyond the programme** (owner, 2026-11-30): `puissances-d-un-nombre` P4 — see the notes below the table.

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 50 | Écrire un produit répété avec une puissance `puissances-d-un-nombre` — P4 **beyond the programme** | P1 Écrire un produit de facteurs identiques sous la forme aⁿ, par exemple 7 × 7 × 7 × 7 × 7 = 7⁵, et lire aⁿ comme un produit de n facteurs égaux à a<br>P2 Calculer une puissance d’exposant positif d’un nombre relatif ou d’une fraction en déterminant d’abord son signe, par exemple (−2)³ = −8<br>P3 Simplifier l’écriture d’un produit de puissances d’un même nombre en revenant à la définition, par exemple 2³ × 2⁴ = 2⁷<br>P4 Utiliser les règles aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ / aⁿ = aᵐ⁻ⁿ (m > n) et 10ᵐ × 10ⁿ = 10ᵐ⁺ⁿ comme des règles générales de calcul **[beyond]** | 4e.m1.r04 (attendus 4e p. 2) |
| 51 | Puissances de 10 et préfixes `puissances-de-dix` | P1 Écrire 10ⁿ sous forme décimale et inversement pour n entier positif, par exemple 10⁴ = 10 000<br>P2 Interpréter 10⁻ⁿ comme 1/10ⁿ et l’écrire sous forme décimale, par exemple 10⁻³ = 1/1 000 = 0,001<br>P3 Multiplier un nombre décimal par 10ⁿ ou par 10⁻ⁿ en décalant la virgule<br>P4 Utiliser les préfixes de nano à giga pour écrire une mesure avec une puissance de 10, par exemple 3 microlitres = 3 × 10⁻⁶ litre et 7 mégamètres = 7 × 10⁶ mètres | 4e.m1.r02 (attendus 4e p. 2)<br>4e.m1.r14 (attendus 4e p. 2) |
| 52 | Écrire et comparer en notation scientifique `notation-scientifique` | P1 Associer l’écriture décimale, une écriture fractionnaire et la notation scientifique d’un nombre décimal, par exemple 0,000783 = 783/1 000 000 = 7,83 × 10⁻⁴<br>P2 Écrire un nombre en notation scientifique a × 10ⁿ avec 1 ≤ a < 10, par exemple 3 900 000 000 = 3,9 × 10⁹<br>P3 Comparer deux nombres positifs écrits en notation scientifique, d’abord par leurs puissances de 10, puis par leurs nombres a | 4e.m1.r03 (attendus 4e p. 2)<br>4e.m1.r16 (attendus 4e p. 2) |
| 53 | Ordres de grandeur : de l’atome à la Lune `ordres-de-grandeur` | P1 Associer à des objets l’ordre de grandeur adapté, par exemple la taille d’un atome, d’une bactérie ou la distance Terre-Lune, en lien avec les autres disciplines<br>P2 Estimer mentalement l’ordre de grandeur d’un résultat avant de le calculer, par exemple l’aire d’un disque de rayon 2 cm est proche de 12 cm²<br>P3 Vérifier un résultat calculé en le comparant à son ordre de grandeur, et repérer une erreur de virgule ou de puissance de 10<br>P4 Résoudre un problème sur de très grandes ou de très petites quantités à l’aide de la notation scientifique | 4e.m1.r19 (attendus 4e p. 2)<br>4e.m1.r28 (attendus 4e p. 3) |
| 54 | *Bilan — Puissances et ordres de grandeur* `bilan-puissances-et-ordres-de-grandeur` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Puissances et ordres de grandeur » | — |

> `puissances-d-un-nombre` P4: P4 (the general rules a^m × a^n = a^(m+n), a^m / a^n = a^(m−n), 10^m × 10^n = 10^(m+n)) goes beyond the 2020 4e text, which EXCLUDES it explicitly: « La connaissance des formules générales sur les produits ou quotients de puissances de 10 n’est pas un attendu du programme : la mise en œuvre des calculs sur les puissances découle de leur définition » (repères, 4e column). The 2026 text makes the product rules a 4e objective from 2027-2028 (horizon 4e.m1.x4, 4e.m1.x5). R3 (docs/curriculum/recherche/R3_non_officiel_4e_3e.md §2) rates it « common »: alg77 progression 4e 2024-25 (« Formules (produit, quotient, puissance) facultatif »), site2wouf progression 4e (July 2026, « Règles de calcul sur les puissances de 10 »). P1–P3 stay within 4e.m1.r04 (P3 works from the definition).

### Unit 11 — Agrandissements, Thalès et cosinus (Espace et géométrie)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 55 | Agrandir ou réduire une figure `agrandir-reduire-une-figure` | P1 Reconnaître un agrandissement ou une réduction : toutes les longueurs sont multipliées par un même rapport k, les angles sont conservés<br>P2 Calculer le rapport d’un agrandissement ou d’une réduction à partir de deux longueurs correspondantes, puis une longueur manquante<br>P3 Construire un agrandissement ou une réduction d’une figure donnée, de rapport donné | 4e.m3.r08 (attendus 4e p. 8)<br>4e.m2.r09 (attendus 4e p. 6) |
| 56 | Aires et volumes d’un agrandissement `effet-d-un-agrandissement` | P1 Calculer les longueurs d’une figure ou d’un solide agrandi ou réduit dans un rapport k<br>P2 Calculer l’aire d’une figure agrandie ou réduite en multipliant l’aire initiale par k²<br>P3 Calculer le volume d’un solide agrandi ou réduit en multipliant le volume initial par k³, par exemple un pavé droit réduit au tiers<br>P4 Retrouver le rapport des longueurs à partir du rapport des aires à l’aide de la racine carrée | 4e.m3.r05 (attendus 4e p. 8)<br>4e.m1.r27 (attendus 4e p. 3) |
| 57 | Le théorème de Thalès dans des triangles emboîtés `thales-triangles-emboites` | P1 Reconnaître une configuration de Thalès en triangles emboîtés : deux droites sécantes coupées par deux droites parallèles<br>P2 Écrire l’égalité des trois rapports de longueurs dans une configuration de triangles emboîtés<br>P3 Calculer une longueur manquante avec le théorème de Thalès, à l’aide d’une quatrième proportionnelle | 4e.m4.r04 (repères p. 11)<br>4e.m2.r09 (attendus 4e p. 6) |
| 58 | Démontrer que deux droites sont parallèles `parallelisme-par-thales` | P1 Comparer deux rapports de longueurs en valeur exacte dans une configuration de triangles emboîtés<br>P2 Démontrer que deux droites sont parallèles avec la réciproque du théorème de Thalès, les points étant alignés dans le même ordre<br>P3 Rédiger la démonstration en citant les rapports égaux, l’alignement des points et la réciproque du théorème de Thalès | 4e.m4.r04 (repères p. 11) |
| 59 | Le cosinus d’un angle aigu `cosinus-d-un-angle` | P1 Nommer, pour un angle aigu d’un triangle rectangle, le côté adjacent et l’hypoténuse<br>P2 Constater, grâce au théorème de Thalès, que le rapport du côté adjacent à l’hypoténuse ne dépend que de l’angle, et l’appeler cosinus de l’angle<br>P3 Calculer la longueur du côté adjacent ou de l’hypoténuse à l’aide du cosinus d’un angle connu | 4e.m4.r06 (repères p. 11) |
| 60 | Calculer un angle avec le cosinus `angle-avec-le-cosinus` | P1 Calculer à la calculatrice la mesure d’un angle aigu dont on connaît le cosinus, et l’arrondir au degré<br>P2 Calculer la mesure d’un angle aigu d’un triangle rectangle à partir des longueurs de son côté adjacent et de l’hypoténuse<br>P3 Résoudre un problème qui combine le théorème de Pythagore et le cosinus, par exemple vérifier qu’une échelle posée contre un mur fait avec le sol un angle compris entre 65° et 75° | 4e.m4.r06 (repères p. 11) |
| 61 | *Bilan — Agrandissements, Thalès et cosinus* `bilan-agrandissements-thales-et-cosinus` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Agrandissements, Thalès et cosinus » | — |

### Unit 12 — Une grandeur en fonction d’une autre (Organisation et gestion de données, fonctions)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 62 | Exprimer une grandeur par une formule `formule-d-une-dependance` | P1 Produire une formule littérale qui exprime une grandeur en fonction d’une autre, par exemple l’aire restante quand on enlève quatre carrés de côté x aux coins d’un rectangle de 20 cm sur 13 cm<br>P2 Construire un tableau de valeurs d’une grandeur à partir d’une formule<br>P3 Reconnaître, parmi plusieurs formules, celle qui traduit une situation donnée | 4e.m2.r10 (attendus 4e p. 6)<br>4e.m2.r16 (repères p. 8) |
| 63 | Tracer le graphique d’une dépendance `representer-une-dependance` | P1 Placer dans un repère les points d’un tableau de valeurs qui traduit la dépendance de deux grandeurs, en choisissant les graduations des axes<br>P2 Représenter la dépendance de deux grandeurs par un graphique, par exemple l’aire restante en fonction du côté des carrés découpés<br>P3 Passer d’une représentation à une autre : de la formule au tableau, du tableau au graphique | 4e.m2.r11 (attendus 4e p. 6)<br>4e.m2.r16 (repères p. 8) |
| 64 | Lire un graphique dans les deux sens `lire-un-graphique` | P1 Lire sur un graphique la valeur en ordonnée qui correspond à une valeur donnée en abscisse, par exemple la température du four au bout de 7 min<br>P2 Lire sur un graphique la ou les valeurs en abscisse qui correspondent à une valeur donnée en ordonnée, par exemple le temps au bout duquel le four atteint 110 °C<br>P3 Interpréter une lecture graphique dans le contexte, avec ses unités et la précision que permet le graphique | 4e.m2.r12 (attendus 4e p. 6) |
| 65 | *Bilan — Une grandeur en fonction d’une autre* `bilan-une-grandeur-en-fonction-d-une-autre` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Une grandeur en fonction d’une autre » | — |

### Unit 13 — Translations (Espace et géométrie)

| # | Lesson | Learning points | Official items |
|---|---|---|---|
| 66 | Faire glisser une figure : la translation `translater-une-figure` | P1 Construire l’image d’un point par la translation qui transforme A en B, sur quadrillage puis à la règle et au compas<br>P2 Construire l’image d’une figure par une translation, à la main ou avec un logiciel de géométrie dynamique<br>P3 Reconnaître, parmi plusieurs figures, l’image d’une figure par une translation, et la distinguer d’une image par une symétrie | 4e.m4.r07 (attendus 4e p. 9) |
| 67 | Ce qu’une translation conserve `ce-que-conserve-une-translation` | P1 Utiliser la conservation des longueurs, des angles et des aires par une translation pour déterminer une grandeur de l’image<br>P2 Démontrer que deux droites sont parallèles en utilisant la conservation du parallélisme par une translation<br>P3 Déterminer une longueur, une aire ou un angle en combinant une translation et une propriété d’une figure connue | 4e.m3.r06 (attendus 4e p. 8)<br>4e.m4.r14 (attendus 4e p. 10)<br>4e.m4.r09 (attendus 4e p. 10) |
| 68 | Translation et parallélogramme `translation-et-parallelogramme` | P1 Reconnaître que, si la translation qui transforme A en B transforme C en D, alors ABDC est un parallélogramme<br>P2 Construire l’image d’un point par une translation en traçant un parallélogramme<br>P3 Déterminer la nature d’un quadrilatère construit à l’aide de translations, et justifier la réponse | 4e.m4.r13 (repères p. 12)<br>4e.m4.r09 (attendus 4e p. 10) |
| 69 | Translations dans les frises et les pavages `frises-et-pavages` | P1 Identifier dans une frise la translation qui fait passer d’un motif au suivant<br>P2 Identifier dans un pavage plusieurs translations qui transforment le pavage en lui-même<br>P3 Construire une frise ou un pavage en reproduisant un motif par des translations, à la main ou avec un logiciel | 4e.m4.r08 (attendus 4e p. 9) |
| 70 | *Bilan — Translations* `bilan-translations-et-frises` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Translations » | — |

## (b) Counts

| | |
|---|---|
| Programme items | **79** taught in 4e in 2026-2027 (thème A 31, B 16, C 8, D 14, E 10) · 44 horizon 2027 · 10 stubs left (5e 9, 6e 1) |
| How the 79 fare in 2026 | 33 kept · 11 changed · 19 moved · 16 absent (35 leave 4e in 2027-2028, see (e)) |
| Units | 13 |
| Lessons | 58 (71 until the 13 « Bilan » syntheses were deleted on 2026-12-10) |
| Learning points | 195 in the 58 lessons (3 or 4 each, mean 3.4), 3 of them beyond the programme; the 13 integrating points were deleted with the syntheses on 2026-12-10 |
| Links into 4e items | 90 live (82 `requires`, 7 `extends`, 1 `consolidates`): **69 core, 21 support**; 16 of them start from a live 5e / 6e stub. Plus 44 into horizon items and 43 pending (5e / 6e drafts) |
| Links from 4e into 3e | 56, unchanged |
| Threads | 17 (the 36 new items joined existing threads; none created) |
| Lesson pairs checked against the net | 77 (none unexplained) |
| `WEIGHTED_GRADES` | still `['3e']`: 16 of the 79 items have no core prerequisite in the live net, because their true prerequisites are 5e / 6e items that are only drafts (`4e.m1.r04, r09, r12, r15, r20, r28, r29`, `4e.m2.r03, r10`, `4e.m3.r06`, `4e.m4.r02, r07, r09, r10`, `4e.m5.r01, r04`) — most get one from `links_pending.json`. **Since 2026-11-30** (5e and 6e live, the pending links merged) only 5 remain without a core prerequisite: `4e.m3.r06`, `4e.m4.r07`, `4e.m4.r09`, `4e.m4.r10`, `4e.m5.r01`; 4e is still not weighted. |

## (c) Beyond the programme — what entered, what did not

**Entered** (R3 §2, rated « common »; owner's decision of 2026-11-30): three points, each the last point of its lesson,
each with its `beyondProgramme` note (above, under its unit).

| Point | Lesson | Where the official texts place it |
|---|---|---|
| Double distributivity, (a + b)(c + d) | `developper-avec-la-distributivite` P3 | 3e (2020 repères, 3e column; 2026 text) — the 3e lesson `double-distributivite` builds it there |
| The general rules aᵐ × aⁿ, aᵐ / aⁿ, 10ᵐ × 10ⁿ | `puissances-d-un-nombre` P4 | excluded explicitly in 4e by the 2020 repères; a 4e objective of the 2026 text (horizon `4e.m1.x4`, `x5`) |
| Proving a triangle is NOT right-angled (contrapositive of Pythagoras) | `reciproque-de-pythagore` P4 | no « contraposée » in any 2020 file; 4e in the 2026 text (horizon `4e.m4.x2`) |

R3's 4e table has no point rated « very common ».

**Not retained** (R3 §2, rated « occasional ») — proposals for the owner, nothing written in the net:

| Point | R3 evidence | Where it would go |
|---|---|---|
| The midpoint theorem and its converses | site2wouf progression 4e (ch. 6); an Eduscol interview (snippet only) | a new lesson in « Triangles égaux et constructions »; the 2026 text brings it to 4e from 2027-2028 (horizon `4e.m4.x1`) |
| The right triangle and its circumscribed circle (median to the hypotenuse) | site2wouf progression and lesson 4e; Pass-Education (snippet) | a new lesson after Pythagoras; 2026 text, 4e (horizon `4e.m4.x3`, `x4`) |
| Distance from a point to a line; tangent to a circle | site2wouf progression 4e (ch. 11) | nowhere official (2008 only) |
| Similar triangles in 4e | alg77 progression 4e (ch. G1) | 3e (`triangles-semblables`) |
| Rotation in 4e | alg77 progression 4e (ch. G6) | 3e (`rotation`) |
| Counting two-stage outcomes with a tree | site2wouf progression 4e (ch. 14) | excluded by the 2020 text (« la notion d'arbre ne figurant pas au programme »); the 2026 text has two-stage experiments in 4e without trees (horizon `4e.m2.x9`) |

## (d) Choices made here that the official texts do not dictate

1. **The algorithmique « niveau 3 » items** (`4e.m5.r07`–`r10`): the attendus say « Les niveaux 1 et 2 sont attendus en
   fin de 4e ; il est possible que certains élèves aillent au-delà ». They stay official 4e items and share one lesson,
   `blocs-personnalises-et-boucles`, the last of the programming unit; its description says nothing special. Their
   sentences are the same as `3e.m5.r01`–`r04`, which the 3e lessons build; no link was added from them into 3e (3e was
   not to be changed).
2. **The square root sits in the Pythagoras unit** (two lessons before the theorem): its official reason is geometric
   (« en lien avec des situations géométriques (théorème de Pythagore, agrandissement des aires) », repères).
3. **« Pyramides, cônes et repérage dans l'espace » is filed under Grandeurs et mesures** (its volumes) although two of
   its lessons are Espace et géométrie items: that way every thème has a 4e chapter. Its lesson
   `patrons-de-pyramides-et-de-cones` keeps `sourceTopicId: 4e.m4`.
4. **The cosine closes the Thalès unit**, because the repères derive it from Thalès (« découle, grâce au théorème de
   Thalès, de l'indépendance du rapport des longueurs »).
5. **`4e.m2.r09` (proportionality in geometry)** has its home in `agrandir-reduire-une-figure`, not in the Thalès lesson,
   which also declares it.
6. **The protocol of construction** (`4e.m4.r11`) is taught in unit 5, when the students know the equality cases and
   Pythagoras but not yet Thalès, the cosine or the translation that the item also lists; the lesson justifies its steps
   with what is known then.
7. *(deleted 2026-12-10)* **A « Bilan » per unit** (code `bilan-<unit>`): a rapid revision, as the owner defined it for « Vers le brevet », but
   without the brevet format.
8. **Links from the live 5e / 6e stubs** (16) were written where true; the stubs kept their 2020 wording. The 5e draft
   reuses the nine stub ids with partly different texts (`replacesStub`): when 5e goes live, each of these 16 links must
   be re-read.

## (d') [À VÉRIFIER] and other open points

- Every 4e item is `verified: false`; the 36 new ones were transcribed from `attendus_4e.txt` / `reperes_c4_col4e.txt`
  and not re-read by a second reader. « Le produit et le quotient de décimaux relatifs sont abordés » straddles the 5e/4e
  columns of the repères in every extraction (item `4e.m1.r20` relies on the attendus, p. 3).
- No FR ↔ DZ table was made for 4e (the 3e one is `docs/curriculum/net-3e/fr_dz_table.json`).

## (e) What 2027-2028 changes, lesson by lesson

From 2027-2028 the 4e follows the 2026 text. **35 of the 79 items leave 4e** (19 moved, 16 absent):

| Lesson | Items that leave 4e in 2027-2028 | Where they go |
|---|---|---|
| Diviser des nombres relatifs `quotient-de-relatifs` | 4e.m1.r22 (absent) | not found in the 2026 text. |
| Multiplier des fractions `multiplier-des-fractions` | 4e.m1.r24 (absent) | not found in the 2026 text (only the general 4e p. 10 “Utiliser le calcul algébrique pour produire des démonstrations.”). |
| Encadrer et approcher une racine carrée `encadrer-une-racine-carree` | 4e.m1.r26 (absent) | not found in the 2026 text (the calculator appears only in the general section « Un usage raisonné de la calculatrice », p. 3). |
| Somme ou produit ? La structure d’une expression `structure-d-une-expression` | 4e.m1.r09 (moved) | moved to 5e, p. 9: “Déterminer si une expression littérale est une somme ou un produit.” |
| Prouver que deux programmes de calcul sont équivalents `programmes-de-calcul-equivalents` | 4e.m1.r30 (moved) | moved to 5e, p. 8: “Tester si une égalité entre expressions algébriques comportant une variable est vraie ou fausse.” |
| Lire et construire un diagramme circulaire `diagramme-circulaire` | 4e.m2.r01 (moved) | moved to 5e, p. 16: “Représenter, sur papier ou à l’aide d’un tableur-grapheur, des données sous la forme d’un tableau, d’un diagramme (diagramme en barres, diagramme circulaire) ou d’un graphique cartésien.” |
| Expérience aléatoire, issues, événements `vocabulaire-des-probabilites` | 4e.m2.r14 (moved) | moved to cycle 3, p. 16: “Au cycle 3, les élèves ont travaillé sur les notions élémentaires de probabilité : ils savent qu’une probabilité est un nombre compris entre 0 et 1 […]”; 5e places events on a probability scale (p. 16). |
| Calculer une probabilité `calculer-une-probabilite` | 4e.m2.r15 (moved) | moved to 5e, p. 17 (automatisme): “Donner la probabilité sous diverses formes (fraction, décimale, pourcentage) pour les cinq premiers évènements ci-dessus.” |
| Construire un triangle à partir de trois mesures `construire-un-triangle` | 4e.m4.r12 (moved) | moved to 5e, p. 13: “Construire des triangles à partir de données partielles.” |
| Reconnaître des triangles égaux `cas-d-egalite-des-triangles` | 4e.m4.r03 (absent) | not found in the 2026 text (no « cas d’égalité des triangles »). |
| Les nombres premiers jusqu’à 100 `liste-des-nombres-premiers` | 4e.m1.r29 (absent) | not found as an objective; the prime number is only a 5e « prolongement possible », p. 7: “Notion de nombre premier et développements sur ce thème […]” |
| Casser un entier en facteurs premiers `casser-un-entier-en-facteurs-premiers` | 4e.m1.r06 (moved) | moved to 3e, p. 11 (automatisme): “Factoriser un nombre entier positif : 60 = 2² × 3 × 5.” |
| Partager en paquets identiques `partager-en-paquets-identiques` | 4e.m1.r08 (moved) | moved to 5e, p. 7: “Utiliser les notions de multiples et diviseurs.”; the prime number is only a 5e « prolongement possible » (p. 7). |
| Reconnaître la proportionnalité sur un graphique `proportionnalite-sur-un-graphique` | 4e.m2.r06 (moved) | moved to 5e, p. 18: “Reconnaitre une situation de proportionnalité à partir d’un tableau ou d’un graphique.” |
| Utiliser une formule de proportionnalité `formule-de-proportionnalite` | 4e.m2.r08 (absent) | not found in the 2026 text; nearest, 4e 2026 p. 19: “Utiliser des grandeurs quotients, avec ou sans unités.” |
| Vitesse, débit, énergie : des grandeurs composées `vitesses-et-debits` | 4e.m3.r04 (absent) | not found in the 2026 text. |
| Changer d’unité : km/h, m/s, L/min `changer-d-unite-de-vitesse-ou-de-debit` | 4e.m3.r03 (absent) | not found in the 2026 text; the cycle introduction (p. 6) only says “On fait le lien avec les conversions.” |
| Volume d’une pyramide et d’un cône `volume-pyramide-et-cone` | 4e.m3.r07 (absent) | not found in the 2026 text (4e p. 14 only: “Connaitre le volume de la pyramide et du cône de révolution.”). |
| Se repérer dans un pavé droit `se-reperer-dans-un-pave` | 4e.m4.r01 (absent)<br>4e.m4.r10 (absent) | not found in the 2026 text (the 4e repérage, p. 14, is on a line and in the plane only).<br>not found in the 2026 text (4e p. 14 locates points on a line and in the plane only). |
| Ordonner des blocs pour tracer une figure `ordonner-des-blocs` | 4e.m5.r04 (absent)<br>4e.m5.r05 (moved) | not found in the 2026 text.<br>moved to 5e, p. 20: “Manipuler des instructions simples et les séquencer.” |
| Déclencher un script par un événement `lutins-et-evenements` | 4e.m5.r01 (absent) | not found in the 2026 text (no event-triggered script). |
| Blocs personnalisés et boucle « répéter jusqu’à » `blocs-personnalises-et-boucles` | 4e.m5.r07 (moved)<br>4e.m5.r08 (moved)<br>4e.m5.r09 (moved)<br>4e.m5.r10 (absent) | moved to 3e, p. 20: “Structurer des programmes.”<br>moved to 5e, p. 20: “Effectuer une boucle inconditionnelle simple permettant de répéter une séquence linéaire d’instructions un nombre précis de fois.”<br>moved to 3e, p. 20: “Utiliser une boucle conditionnelle.”<br>not found in the 2026 text. |
| Écrire et comparer en notation scientifique `notation-scientifique` | 4e.m1.r03 (moved) | moved to 3e, p. 10: “Déterminer la notation scientifique d’un nombre.” |
| Ordres de grandeur : de l’atome à la Lune `ordres-de-grandeur` | 4e.m1.r28 (moved) | moved to 5e, p. 7: “Additionner, soustraire, multiplier et diviser pour résoudre des problèmes et contrôler la vraisemblance de son résultat.” |
| Agrandir ou réduire une figure `agrandir-reduire-une-figure` | 4e.m2.r09 (moved)<br>4e.m3.r08 (absent) | moved to 3e, p. 15 (Thalès: “Connaitre et appliquer le théorème de Thalès, sa réciproque, sa contraposée […]”) and p. 19 (“Relier la représentation graphique d’une situation de proportionnalité avec le théorème de Thalès.”); agrandissement is not found.<br>not found in the 2026 text (agrandissement and réduction do not appear). |
| Aires et volumes d’un agrandissement `effet-d-un-agrandissement` | 4e.m3.r05 (absent) | not found in the 2026 text (agrandissement and réduction do not appear). |
| Le théorème de Thalès dans des triangles emboîtés `thales-triangles-emboites` | 4e.m4.r04 (moved) | moved to 3e, p. 15: “Connaitre et appliquer le théorème de Thalès, sa réciproque, sa contraposée (configurations des triangles emboités et configuration dite du papillon).” |
| Le cosinus d’un angle aigu `cosinus-d-un-angle` | 4e.m4.r06 (moved) | moved to 3e, p. 15: “Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente.” |
| Lire un graphique dans les deux sens `lire-un-graphique` | 4e.m2.r12 (moved) | moved to 5e, p. 19: “Lire et interpréter un graphique cartésien donné par une courbe ou un nuage de points.” |

**What the horizon adds** (`net/horizon_2027.json`, 44 items), to an existing lesson:

| Lesson | What the 2026 text adds to it | Horizon items |
|---|---|---|
| Multiplier des nombres relatifs `produit-de-relatifs` | Manipulation de sommes et différences de nombre relatifs. | 4e.m1.x9 |
| Diviser des nombres relatifs `quotient-de-relatifs` | Exprimer l’opposé d’un nombre rationnel. | 4e.m1.x2 |
| Comparer et additionner des fractions : le même dénominateur `comparer-et-additionner-des-fractions` | Addition et soustraction de fractions de dénominateurs quelconques mais simples. | 4e.m1.x10 |
| Multiplier des fractions `multiplier-des-fractions` | Calculer et représenter la fraction d’une fraction, d’un nombre, d’une quantité. | 4e.m1.x3 |
| Prouver qu’un triangle est rectangle `reciproque-de-pythagore` | Mener un travail de logique sur la réciproque et la contraposée. | 4e.m4.x2 |
| Somme ou produit ? La structure d’une expression `structure-d-une-expression` | Utiliser le vocabulaire (somme, quotient, etc.) à partir d’un enchainement d’opérations dans un programme de calcul et inversement.<br>Donner la valeur d’expressions numériques simples. | 4e.m1.x1, 4e.m1.x12 |
| Prouver que deux programmes de calcul sont équivalents `programmes-de-calcul-equivalents` | Produire des formules et tester leur vraisemblance : aires de formes géométriques simples, nombres pairs/impairs, etc. | 4e.m1.x7 |
| Résoudre une équation du premier degré `resoudre-une-equation` | Formuler des conjectures à l’aide d’un algorithme ou d’un tableur pour résoudre de manière exacte ou approchée une équation. | 4e.m1.x8 |
| Lire et construire un diagramme circulaire `diagramme-circulaire` | Calculer une moyenne pour un très petit nombre de valeurs. | 4e.m2.x6 |
| La médiane d’une série `mediane-d-une-serie` | Calculer une moyenne pondérée dans le cas d’une série discrète de petits effectifs présentée sous forme de données brutes, d’un tableau ou d’un diagramme en barres.<br>Calculer et interpréter l’étendue d’une série présentée sous forme de données brutes, d’un tableau, d’un diagramme en barres, d’un diagramme circulaire.<br>Comprendre l’évolution de la médiane et de la moyenne quand on ajoute une valeur extrême.<br>Utiliser le tableur pour calculer une moyenne, une médiane et l’étendue d’une série statistique. | 4e.m2.x1, 4e.m2.x2, 4e.m2.x3, 4e.m2.x5 |
| Expérience aléatoire, issues, événements `vocabulaire-des-probabilites` | Utiliser le vocabulaire et les notations ensemblistes pour décrire une expérience aléatoire dans des cas simples et définir la notion d’évènement. | 4e.m2.x7 |
| Construire un triangle à partir de trois mesures `construire-un-triangle` | Reconnaitre des droites remarquables, y compris dans les triangles particuliers (médiatrices, médianes, hauteurs, bissectrices). | 4e.m4.x10 |
| Écrire un programme de construction `protocole-de-construction` | Construire des rectangles sans équerre. | 4e.m4.x5 |
| Calculer une quatrième proportionnelle `quatrieme-proportionnelle` | Calculer avec des pourcentages.<br>Déterminer a % de c quand a vaut 100, 50, 25, 10, 1. | 4e.m2.x14, 4e.m2.x18 |
| Volume d’une pyramide et d’un cône `volume-pyramide-et-cone` | Reconnaitre les solides : cube, pavé, cylindre, prisme droit. | 4e.m4.x8 |
| Se repérer dans un pavé droit `se-reperer-dans-un-pave` | Placer sur une droite graduée un point dont l’abscisse est un nombre relatif. | 4e.m4.x7 |
| Si … alors : un script qui décide `conditions-si-alors` | Représenter des conditions simples. | 4e.m5.x2 |
| Une variable dans un programme `variables-dans-un-script` | Modifier un programme donné pour changer son comportement. | 4e.m5.x1 |
| Écrire un produit répété avec une puissance `puissances-d-un-nombre` | Multiplier des puissances d’exposant entier naturel d’un même nombre entre elles.<br>Multiplier des puissances d’un même exposant entier naturel de deux nombres entre elles.<br>Résoudre des problèmes faisant intervenir des puissances. | 4e.m1.x4, 4e.m1.x5, 4e.m1.x6 |
| Puissances de 10 et préfixes `puissances-de-dix` | Multiplier et diviser par 10, 100, 1 000 ; savoir compléter 1 200 = 1,2 × … | 4e.m1.x11 |
| Exprimer une grandeur par une formule `formule-d-une-dependance` | Savoir appliquer un programme de calcul à deux (plusieurs) étapes à un nombre simple puis à une variable.<br>Savoir retrouver le nombre de départ après avoir remonté un programme de calcul simple. | 4e.m2.x19, 4e.m2.x20 |
| Faire glisser une figure : la translation `translater-une-figure` | Construire le symétrique d’un point par demi-tour. | 4e.m4.x6 |
| Translation et parallélogramme `translation-et-parallelogramme` | Dire si des figures planes sont images l’une de l’autre par une symétrie axiale (dont on identifie l’axe) ou par un demi-tour (dont on identifie le centre). | 4e.m4.x9 |

…or as new lessons (`attachesTo: null`):

| Horizon item | Text | Planned new lesson |
|---|---|---|
| 4e.m2.x4 | Résoudre des problèmes de comparaison de séries statistiques. | A new lesson: comparing two statistical series with their indicators (mean, median, range), after the median. |
| 4e.m2.x8 | Définir : complémentaire, réunion, intersection, ensemble vide (évènement impossible). | A new lesson: events as sets — complement, union, intersection, empty set — after the probability vocabulary. |
| 4e.m2.x9 | Exemples simples d’expériences aléatoires à deux épreuves (par exemple, lancer de deux pièces, d’une pièce et d’un dé, de deux dés, etc.). | A new lesson: two-stage random experiments (two coins, a coin and a die, two dice), counted in a table. |
| 4e.m2.x10 | À partir de la répétition d’une expérience aléatoire, réalisée matériellement ou simulée, comparer des graphiques de distributions (fréquentielle et probabiliste). | A new lesson: repeating a random experiment (real or simulated) and comparing frequency and probability distributions. |
| 4e.m2.x11 | Observer la fluctuation des fréquences pour un nombre de répétitions fixé de l’expérience aléatoire. | Sits in the same new lesson as 4e.m2.x10: the fluctuation of frequencies for a fixed number of repetitions. |
| 4e.m2.x12 | Comparer deux nombres ou deux grandeurs à l’aide de leur rapport ou ratio. | A new lesson: ratios — comparing two quantities by their ratio, equal ratios, proportional sharing. |
| 4e.m2.x13 | Exprimer la proportionnalité entre deux suites de nombres par des égalités de rapports ou sous forme de ratio. | Sits in the same new lesson as 4e.m2.x12 (ratios). |
| 4e.m2.x15 | Rendre compte d’une augmentation ou une diminution exprimée en pourcentages au moyen d’un coefficient multiplicateur | A new lesson: percentage increase and decrease through a multiplier, after the fourth proportional. |
| 4e.m2.x16 | Définir le coefficient multiplicateur. | Sits in the same new lesson as 4e.m2.x15: the definition of the multiplier. |
| 4e.m2.x17 | Résoudre des problèmes de partage proportionnel. | Sits in the same new lesson as 4e.m2.x12 (ratios): proportional sharing. |
| 4e.m4.x1 | Connaitre les trois théorèmes relatifs à la droite des milieux dans un triangle. | A new lesson: the three midpoint theorems in a triangle, after Pythagoras and before Thalès moves to 3e. |
| 4e.m4.x3 | Caractériser un triangle rectangle à l’aide de son cercle circonscrit, par son inscription dans un demi-cercle dont le diamètre est un côté du triangle. | A new lesson: the right triangle and its circumscribed circle (inscribed in a semicircle on its hypotenuse). |
| 4e.m4.x4 | Déterminer le centre du cercle circonscrit d’un triangle rectangle. | Sits in the same new lesson as 4e.m4.x3: the centre of the circumscribed circle is the midpoint of the hypotenuse. |

In short: in 2027-2028 the unit « Agrandissements, Thalès et cosinus » loses almost everything (Thalès and the cosine go
to 3e, agrandissement is not in the 2026 text), the 4e gains the midpoint theorems, the circumscribed circle, ratios,
percentage changes, set notation and two-stage experiments; the year must be re-cut then.

## (f) Open questions for the owner

1. **The size of the year**: 58 lessons (3e: 47). 4e has 79 items against 55 in 3e. Should
   some lessons merge (e.g. the two lessons on the cosine, or `liste-des-nombres-premiers` with
   `casser-un-entier-en-facteurs-premiers`)?
2. **Niveau 3 of algorithmique** (§d 1): keep the lesson `blocs-personnalises-et-boucles` in 4e as an optional « pour
   aller plus loin », or drop it and leave these four items to the 3e lessons that already build them?
3. **The three beyond points**: confirm each one, and whether the « occasional » R3 points of §c (midpoint theorem,
   circumscribed circle first) should enter now, a year before the 2026 text makes them official in 4e.
4. **Double distributivity** is now met twice (4e P3 beyond, 3e `double-distributivite`): should the 3e lesson say
   that it recalls it?
5. **The year order** (units 1–13) and the filing of the pyramids unit under Grandeurs et mesures (§d 3).
6. **2027-2028**: re-cut the 4e year on the 2026 text then (§e), or keep the 2026-2027 cut and only attach the horizon
   items?
