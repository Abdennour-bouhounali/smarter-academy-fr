> **LIVE since 2026-11-30, NOT validated by the owner.** The data now lives in `packages/core/curriculum/fr/` (items in
> `net/official_programme_college.json`, links and threads in `net/learning_net_college.json`, `lessons_5e` / `units_5e` /
> `programme_5e_2026_2027.json`); `draft/` is kept as the record of what was reviewed. What the merge changed: (h) below.
> **2026-12-10: the founder deleted the end-of-unit lessons** (« delete Vers le brevet totaly », then « Yes, delete all »):
> every lesson of kind `synthesis` left the catalogue and its unit's `synthesisLessonCode` went with it; their codes are
> never reused. Rows below that describe them (in *italics*, or marked « deleted ») are history. The live 5e catalogue: 13 units, 64 lessons,
> 213 learning points (the draft files below keep their 77 lessons as a record).

# 5e mathematics — the draft net (2026-11-30)

**Status:** DRAFT, not merged. The data lives in this folder (`docs/curriculum/net-5e/draft/`) and will be merged into
`packages/core/curriculum/fr/` afterwards; every lesson is `coming_soon`. Not validated by the owner.
**Sources:** the 2026 cycle 4 programme (in force in 5e since September 2026; items in `items.json`, verbatim) and its
companion `docs/curriculum/officiel/_txt/exemples_c4_2026.txt` for the level of the points; the 6e items of
`docs/curriculum/net-6e/draft/items.json` for what 5e builds on; `docs/curriculum/recherche/R2_non_officiel_6e_5e.md` for
the points beyond the official text; `R1_officiel_et_examens.md` for the national tests. The Algerian 2AM catalogue was
read for the grain of a lesson only; no textbook order was copied.
**Check:** `node docs/curriculum/net-5e/draft/check.mjs` — the rules of `catalogue.test.js` and `net/learningNet.test.js`
for 5e, plus the rules of the brief (0 errors on 2026-11-30).

| File | What it holds |
|---|---|
| `items.json` | the 99 official 5e items (input, unchanged) |
| `units.json` | 13 teaching units, in the platform’s year order |
| `lessons.json` | 77 lessons: 64 lessons + 13 « Bilan » syntheses, 226 learning points |
| `programme.json` | one topic per segment `5e.m1`…`5e.m5` |
| `links.json` | 17 threads (5e members only) and 188 links into 5e items (from 5e and 6e items), all weighted |
| `check.mjs` | the checker |

How to read an item: `5e.m4.r12` = grade 5e, segment 4 (Espace et géométrie), item 12. Page = PDF page of the 2026
programme (`annexe2-programme-mathematiques-cycle4-480716.pdf`). « auto » marks an *automatisme* item.

## (a) Units and lessons

The order of the units is the **platform’s**: numbers, geometry and data alternate, and no lesson needs a later one
(checked: every link from a 5e item starts from a home lesson that is not later than the home lesson of its target).
Syntheses are in *italics*; they declare no programme item. « **beyond** Pn » = the point goes beyond the 2026 5e text
(`beyondProgramme`, owner’s decision of 2026-11-30); the note of each lesson says where the official texts place it.

### Unit 1 — Opérations, multiples et diviseurs (Nombres et calculs)

*Calculer dans le bon ordre, diviser par un décimal, reconnaître un diviseur.* Code `operations-et-divisibilite`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 0 | Qui calcule en premier ? Les priorités opératoires `priorites-operatoires` | P1 Calculer une expression sans parenthèses en effectuant les multiplications et les divisions avant les additions et les soustractions, par exemple 7 + 3 × 5 = 22<br>P2 Calculer une expression avec parenthèses en commençant par les parenthèses les plus intérieures, par exemple 2 × (9 − (3 + 1))<br>P3 Nommer un calcul (somme, différence, produit, quotient) d’après la dernière opération à effectuer, et désigner les termes d’une somme et les facteurs d’un produit<br>P4 Traduire une phrase, une suite d’opérations ou un programme de calcul en une seule expression, en plaçant les parenthèses indispensables | 5e.m1.r04 (p. 7)<br>5e.m1.r05 (p. 7)<br>5e.m1.r06 (p. 7) | — |
| 1 | La distributivité pour calculer vite `distributivite-pour-calculer-vite` | P1 Calculer k × (a + b) et k × (a − b) de deux façons, en développant ou non, et constater l’égalité sur l’aire d’un rectangle découpé en deux<br>P2 Calculer mentalement un produit en le développant, par exemple 27 × 99 = 27 × 100 − 27 ou 12 × 102 = 1 200 + 24<br>P3 Calculer une somme de produits en factorisant le facteur commun, par exemple 1,5 × 0,7 + 1,5 × 0,3 = 1,5 × 1 | 5e.m1.r07 (p. 7) | — |
| 2 | Diviser par un nombre décimal `diviser-par-un-decimal` | P1 Transformer une division par un nombre décimal en une division par un entier de même quotient, en multipliant les deux nombres par 10, 100 ou 1 000 : 1,5 ÷ 0,3 = 15 ÷ 3<br>P2 Calculer le quotient décimal d’une division par un nombre décimal en posant la division par un entier obtenue<br>P3 Choisir l’opération (addition, soustraction, multiplication, division) qui répond à un problème, et contrôler la vraisemblance du résultat par un ordre de grandeur | 5e.m1.r03 (p. 7)<br>5e.m1.r02 (p. 7) | — |
| 3 | Multiple, diviseur, divisible : trois façons de dire la même chose `multiples-diviseurs-division-euclidienne` | P1 Passer d’une formulation à une autre : « 27 est un multiple de 9 », « 27 est divisible par 9 », « 9 est un diviseur de 27 »<br>P2 Écrire la division euclidienne d’un entier sous la forme a = b × q + r avec r < b, par exemple 17 = 3 × 5 + 2, et reconnaître que b divise a quand le reste est nul<br>P3 Reconnaître sans calcul un multiple de 2, de 5 ou de 10 par son chiffre des unités<br>P4 Résoudre un problème de partage ou de rangement en interprétant un quotient et un reste (combien de boîtes pleines, combien d’objets restent) | 5e.m1.r08 (p. 7) | — |
| 4 | Les critères par 3 et par 9, et la liste des diviseurs `criteres-par-3-et-9-et-diviseurs` | P1 Reconnaître qu’un entier est divisible par 3, ou par 9, quand la somme de ses chiffres l’est<br>P2 Dresser la liste de tous les diviseurs d’un entier en les cherchant par paires, par exemple 36 = 1 × 36 = 2 × 18 = 3 × 12 = 4 × 9 = 6 × 6, à l’aide des critères de divisibilité<br>P3 Utiliser un tableur ou un programme par blocs qui teste les divisions d’un entier par 1, 2, 3… pour lister et compter ses diviseurs<br>P4 Reconnaître un nombre premier : un entier qui a exactement deux diviseurs, 1 et lui-même<br>P5 Dresser la liste des nombres premiers inférieurs ou égaux à 30 en barrant les multiples de 2, 3 et 5 dans le tableau des nombres de 2 à 30 | 5e.m1.r09 (p. 7)<br>5e.m1.r10 (p. 7) | **beyond** P4, P5 |
| 5 | *Bilan — Opérations, multiples et diviseurs* `bilan-operations-et-divisibilite` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Opérations, multiples et diviseurs » | — | — |

### Unit 2 — Demi-tour et angles (Espace et géométrie)

*Faire tourner une figure d’un demi-tour pour trouver des angles égaux.* Code `demi-tour-et-angles`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 6 | Du pliage au demi-tour `du-pliage-au-demi-tour` | P1 Construire le symétrique d’une figure par rapport à un axe vertical, horizontal ou en diagonale sur quadrillage, puis le symétrique d’un point par rapport à une droite sur papier blanc<br>P2 Distinguer l’image d’une figure par un demi-tour autour d’un point de son image par un pliage selon une droite<br>P3 Placer sur quadrillage l’image d’un point, puis d’une figure, par le demi-tour de centre O, en utilisant que O est le milieu du segment qui joint un point à son image<br>P4 Construire sur papier blanc, à la règle et au compas, l’image d’un point, d’un segment, d’une droite et d’un cercle par la symétrie de centre O | 5e.m4.r03 (p. 12)<br>5e.m4.r07 (p. 12, auto) | **beyond** P4 |
| 7 | Ce que conserve le demi-tour `ce-que-conserve-le-demi-tour` | P1 Constater sur des figures et leurs images par un demi-tour que les longueurs, les angles, l’alignement et les aires sont conservés<br>P2 Reconnaître que l’image d’une droite par un demi-tour est une droite parallèle à la première<br>P3 Utiliser les propriétés du demi-tour pour trouver une longueur ou un angle de l’image d’une figure, en citant la propriété utilisée<br>P4 Déterminer si une figure (lettre, parallélogramme, hexagone régulier, rosace) a un centre de symétrie et le placer, puis tracer ses éventuels axes de symétrie | 5e.m4.r03 (p. 12) | **beyond** P4 |
| 8 | Angles voisins, angles opposés : nommer les angles d’une figure `nommer-et-mesurer-des-angles` | P1 Reconnaître et nommer un angle nul, aigu, droit, obtus, plat ou plein, en sachant qu’un angle droit mesure 90°, un angle plat 180°, et les angles de son équerre (30°, 60°, 90° ou 45°, 45°, 90°)<br>P2 Reconnaître sur une figure deux angles adjacents, deux angles opposés par le sommet, deux angles supplémentaires<br>P3 Calculer l’angle qui complète un angle connu pour former un angle plat ou un angle droit<br>P4 Reconnaître une bissectrice : la demi-droite qui partage un angle en deux angles adjacents de même mesure | 5e.m4.r08 (p. 13, auto)<br>5e.m3.r07 (p. 13, auto) | — |
| 9 | Deux parallèles et une sécante `angles-alternes-internes-et-correspondants` | P1 Repérer, sur deux droites coupées par une sécante, les paires d’angles alternes-internes et les paires d’angles correspondants<br>P2 Justifier par un demi-tour que deux angles opposés par le sommet ont la même mesure, et que deux angles alternes-internes formés par deux droites parallèles ont la même mesure<br>P3 Calculer un angle d’une figure qui contient deux droites parallèles, en justifiant par des angles alternes-internes, correspondants ou opposés par le sommet | 5e.m4.r02 (p. 13) | — |
| 10 | Prouver que deux droites sont parallèles `prouver-que-deux-droites-sont-paralleles` | P1 Prouver que deux droites sont parallèles à partir de deux angles alternes-internes ou correspondants de même mesure<br>P2 Prouver que deux droites ne sont pas parallèles quand deux angles alternes-internes ou correspondants ont des mesures différentes<br>P3 Démontrer que deux droites perpendiculaires à une même troisième sont parallèles, comme le cas d’angles correspondants droits | 5e.m4.r02 (p. 13) | — |
| 11 | *Bilan — Demi-tour et angles* `bilan-demi-tour-et-angles` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Demi-tour et angles » | — | — |

### Unit 3 — Fractions : écrire, comparer, additionner (Nombres et calculs)

*Un même nombre sous plusieurs formes, des parts qu’on compare et qu’on réunit.* Code `fractions-ecrire-comparer-additionner`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 12 | Un nombre, plusieurs écritures `ecritures-d-une-fraction` | P1 Compléter une multiplication à trou comme 3 × … = 7 par le quotient 7/3, et vérifier que 3 × 7/3 = 7<br>P2 Donner l’écriture décimale des fractions simples 1/2, 1/4, 3/4, 3/2, 5/2, 1/10, et inversement<br>P3 Écrire une fraction supérieure à 1 comme la somme d’un entier et d’une fraction inférieure à 1, par exemple 17/5 = 3 + 2/5<br>P4 Écrire un même nombre sous plusieurs formes, par exemple 1,2 = 12/10 = 6/5 = 1 + 1/5 = 120 % | 5e.m1.r26 (p. 8, auto)<br>5e.m1.r25 (p. 8, auto)<br>5e.m1.r27 (p. 8, auto)<br>5e.m1.r29 (p. 8, auto) | — |
| 13 | Comparer des fractions `comparer-des-fractions` | P1 Produire des fractions égales en multipliant le numérateur et le dénominateur par un même nombre, par exemple 2/3 = …/15<br>P2 Comparer deux fractions de même dénominateur, ou de même numérateur, par exemple 8/12 et 8/21<br>P3 Comparer deux fractions quelconques en les écrivant avec un même dénominateur, ou en les comparant à 1 ou à 1/2, puis ranger plusieurs fractions<br>P4 Simplifier une fraction en divisant son numérateur et son dénominateur par un même diviseur commun, trouvé dans les tables ou par les critères de divisibilité, par exemple 18/24 = 3/4 | 5e.m1.r21 (p. 8) | **beyond** P4 |
| 14 | Additionner et soustraire des fractions `additionner-des-fractions` | P1 Additionner et soustraire deux fractions de même dénominateur, par exemple 3/5 + 4/5<br>P2 Trouver un dénominateur commun à deux fractions en écrivant les multiples de chaque dénominateur à l’aide des tables de multiplication<br>P3 Additionner et soustraire deux fractions de dénominateurs quelconques, par exemple 2/5 + 1/4 ou 4/7 − 2/21<br>P4 Additionner ou soustraire un entier et une fraction, par exemple 3 + 2/5 et 1 − 2/3 | 5e.m1.r22 (p. 8)<br>5e.m1.r24 (p. 8, auto) | — |
| 15 | Des problèmes de parts avec des barres `problemes-de-fractions-en-barres` | P1 Calculer une fraction simple d’un nombre, par exemple le 1/3 de 18 ou les 3/4 de 12<br>P2 Représenter par un modèle en barre un problème où un tout est partagé en parts données par des fractions<br>P3 Calculer la fraction restante d’un tout après plusieurs parts, par exemple 1 − 1/6 − 5/8<br>P4 Retrouver la quantité totale à partir d’une part connue et de sa fraction, par exemple 15 pages qui font 5/24 d’un livre | 5e.m1.r23 (p. 8)<br>5e.m1.r28 (p. 8, auto) | — |
| 16 | *Bilan — Fractions : écrire, comparer, additionner* `bilan-fractions-ecrire-comparer-additionner` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Fractions : écrire, comparer, additionner » | — | — |

### Unit 4 — Triangles : angles, constructions, droites remarquables (Espace et géométrie)

*Prouver la somme des angles, construire avec peu de données, tracer hauteurs et médianes.* Code `triangles-et-droites-remarquables`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 17 | Pourquoi 180° ? La somme des angles d’un triangle `somme-des-angles-d-un-triangle` | P1 Calculer le troisième angle d’un triangle connaissant les deux autres<br>P2 Démontrer que la somme des angles d’un triangle vaut 180° en traçant la parallèle à un côté qui passe par le sommet opposé et en utilisant des angles alternes-internes<br>P3 Reconnaître un triangle isocèle, équilatéral ou rectangle sur un schéma codé et calculer ses angles (60° pour l’équilatéral, angles à la base égaux pour l’isocèle) | 5e.m4.r10 (p. 13)<br>5e.m4.r09 (p. 13, auto) | — |
| 18 | Construire un triangle avec peu de données `construire-un-triangle-avec-peu-de-donnees` | P1 Construire un triangle connaissant un côté et les deux angles qui lui sont adjacents<br>P2 Construire un triangle connaissant deux côtés et l’angle qu’ils forment<br>P3 Calculer d’abord l’angle manquant, avec la somme des angles ou les propriétés d’un triangle particulier, pour pouvoir construire un triangle à partir de données partielles<br>P4 Décider si un triangle de trois longueurs données est constructible : la plus grande longueur doit être inférieure à la somme des deux autres (inégalité triangulaire), et les trois sommets sont alignés en cas d’égalité | 5e.m4.r11 (p. 13) | **beyond** P4 |
| 19 | Le cercle qui passe par les trois sommets `cercle-circonscrit-a-un-triangle` | P1 Tracer les trois médiatrices d’un triangle et son cercle circonscrit, de centre leur point commun<br>P2 Placer le centre du cercle circonscrit d’un triangle rectangle au milieu de son hypoténuse (propriété observée puis admise)<br>P3 Tracer le cercle circonscrit d’un triangle isocèle ou équilatéral en s’appuyant sur son axe de symétrie | 5e.m4.r12 (p. 13) | — |
| 20 | Hauteurs et aire d’un triangle `hauteurs-et-aire-d-un-triangle` | P1 Tracer à l’équerre la hauteur d’un triangle issue d’un sommet, y compris quand son pied est sur le prolongement du côté opposé<br>P2 Calculer l’aire d’un triangle par la formule côté × hauteur associée ÷ 2, obtenue comme la moitié d’un rectangle<br>P3 Constater que les trois hauteurs d’un triangle sont concourantes, en un point appelé orthocentre<br>P4 Reconnaître que deux triangles dont les bases ont la même longueur et les hauteurs associées la même longueur ont la même aire | 5e.m3.r04 (p. 13)<br>5e.m4.r13 (p. 13) | — |
| 21 | Les médianes partagent en aires égales `medianes-et-aires-egales` | P1 Tracer les trois médianes d’un triangle et constater qu’elles sont concourantes, en un point appelé centre de gravité<br>P2 Démontrer qu’une médiane partage un triangle en deux triangles de même aire, parce qu’ils ont des bases de même longueur et la même hauteur<br>P3 Utiliser l’aire d’un triangle particulier pour calculer une longueur, par exemple la hauteur relative à l’hypoténuse d’un triangle rectangle de côtés 3 cm, 4 cm et 5 cm | 5e.m4.r14 (p. 13)<br>5e.m4.r15 (p. 13)<br>5e.m4.r16 (p. 13) | — |
| 22 | *Bilan — Triangles : angles, constructions, droites remarquables* `bilan-triangles-et-droites-remarquables` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Triangles : angles, constructions, droites remarquables » | — | — |

### Unit 5 — Données et hasard (Organisation et gestion de données, fonctions)

*Enquêter, représenter, résumer par une moyenne, puis apprivoiser le hasard.* Code `donnees-et-hasard`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 23 | Enquêter et compter : effectifs et fréquences `effectifs-et-frequences` | P1 Organiser les données brutes d’une enquête dans un tableau d’effectifs, en choisissant les catégories ou les valeurs<br>P2 Calculer la fréquence d’une valeur (son effectif divisé par l’effectif total) et l’écrire sous forme de fraction, de nombre décimal et de pourcentage<br>P3 Calculer l’effectif ou la fréquence d’un groupe de valeurs, par exemple les personnes qui chaussent au moins du 40<br>P4 Comparer deux séries d’effectifs totaux différents à l’aide de leurs fréquences | 5e.m2.r05 (p. 16)<br>5e.m2.r01 (p. 16) | — |
| 24 | Lire, critiquer et construire un diagramme `lire-et-representer-des-donnees` | P1 Lire et interpréter une information présentée dans un tableau, un diagramme en barres, un diagramme circulaire ou un graphique cartésien<br>P2 Expliquer pourquoi un graphique peut tromper : axe qui ne part pas de zéro, effectifs totaux différents, points reliés à tort<br>P3 Construire un diagramme en barres et un diagramme circulaire, dont les angles sont proportionnels aux effectifs, à la main ou avec un tableur-grapheur<br>P4 Choisir une représentation adaptée à ce qu’on veut montrer : diagramme circulaire pour des parts d’un tout, diagramme en barres pour comparer, graphique cartésien pour une évolution | 5e.m2.r02 (p. 16)<br>5e.m2.r03 (p. 16) | — |
| 25 | La moyenne d’une série `moyenne-d-une-serie` | P1 Calculer la moyenne simple d’une série en divisant la somme des valeurs par leur nombre, en gardant l’unité, par exemple 329 SMS en 14 jours font 23,5 SMS par jour<br>P2 Interpréter une moyenne : elle peut n’être aucune des valeurs de la série, ni un nombre entier<br>P3 Prévoir l’effet sur la moyenne d’une même augmentation de toutes les valeurs, par exemple 1 m de plus pour chaque lancer | 5e.m2.r06 (p. 16) | — |
| 26 | Le hasard : expériences, issues, évènements `experiences-aleatoires-et-evenements` | P1 Reconnaître une expérience aléatoire et lister toutes ses issues (pièce, dé, urne, roue)<br>P2 Décrire un évènement par une phrase et par la liste des issues qui le réalisent<br>P3 Placer des évènements sur une échelle de probabilité de 0 (impossible) à 1 (certain), par exemple obtenir pile avec une pièce équilibrée au milieu | 5e.m2.r07 (p. 17)<br>5e.m2.r08 (p. 17)<br>5e.m2.r09 (p. 16, auto) | — |
| 27 | Une chance sur quatre : attribuer une probabilité `une-chance-sur-quatre` | P1 Justifier que les issues d’une expérience sont équiprobables (dé équilibré, boules identiques) ou expliquer pourquoi elles ne le sont pas (dé truqué, boules de tailles différentes)<br>P2 Calculer la probabilité d’un évènement quand les issues sont équiprobables : le nombre d’issues favorables divisé par le nombre d’issues<br>P3 Traduire « une chance sur quatre » par la probabilité 1/4, et écrire une probabilité sous forme de fraction, de nombre décimal et de pourcentage | 5e.m2.r10 (p. 17) | — |
| 28 | Lancer vingt fois : fréquences et hasard `repeter-une-experience-aleatoire` | P1 Répéter une expérience aléatoire simple et enregistrer les résultats dans un tableau d’effectifs et de fréquences<br>P2 Comparer les fréquences observées à la probabilité de chaque issue<br>P3 Constater que deux séries de lancers donnent des fréquences différentes alors que la probabilité ne change pas | 5e.m2.r11 (p. 17) | — |
| 29 | *Bilan — Données et hasard* `bilan-donnees-et-hasard` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Données et hasard » | — | — |

### Unit 6 — Nombres relatifs (Nombres et calculs)

*Passer sous zéro : repérer, comparer, additionner et soustraire.* Code `nombres-relatifs-et-sommes`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 30 | Au-dessous de zéro : les nombres relatifs `decouvrir-les-nombres-relatifs` | P1 Représenter par un nombre relatif une grandeur qui peut passer sous zéro : température, altitude, date, solde d’un compte<br>P2 Lire l’abscisse d’un point d’une droite graduée et placer un point d’abscisse relative donnée<br>P3 Dire si un nombre est positif, strictement positif, négatif ou strictement négatif, en sachant que 0 est à la fois positif et négatif<br>P4 Donner l’opposé d’un nombre (le nombre qui, ajouté à lui, donne 0) et sa valeur absolue, lus sur la droite graduée, en remarquant que −a n’est pas toujours négatif | 5e.m1.r11 (p. 7)<br>5e.m1.r13 (p. 7)<br>5e.m1.r14 (p. 8)<br>5e.m1.r12 (p. 7) | — |
| 31 | Comparer et ranger des nombres relatifs `comparer-des-nombres-relatifs` | P1 Comparer deux nombres relatifs à l’aide de la droite graduée : le plus petit est le plus à gauche<br>P2 Comparer deux nombres relatifs à l’aide de leur signe et de leur valeur absolue, par exemple −7 < −5<br>P3 Ranger plusieurs nombres décimaux relatifs dans l’ordre croissant ou décroissant | 5e.m1.r15 (p. 8) | — |
| 32 | Additionner des nombres relatifs `additionner-des-relatifs` | P1 Additionner deux nombres relatifs de même signe, par exemple (−6) + (−9) = −15<br>P2 Additionner deux nombres relatifs de signes contraires en faisant apparaître des opposés, par exemple 6 + (−9) = 6 + (−6) + (−3) = −3<br>P3 Additionner plusieurs nombres relatifs en regroupant les opposés, ou les termes positifs d’un côté et les négatifs de l’autre<br>P4 Calculer le bilan de plusieurs variations, ou l’effet d’une variation sur un état, par exemple une température de −4 °C qui monte de 7 °C | 5e.m1.r16 (p. 8) | — |
| 33 | Soustraire un nombre relatif `soustraire-des-relatifs` | P1 Compléter une addition à trou par une soustraction, par exemple 2 + … = 7 se complète par 7 − 2, d’abord avec des nombres positifs puis avec des nombres relatifs<br>P2 Transformer une soustraction en addition de l’opposé, par exemple 3,1 − (−2) = 3,1 + 2 = 5,1<br>P3 Distinguer les trois sens du signe moins (nombre négatif, soustraction, opposé) et reconnaître les parenthèses indispensables, comme dans 3 − (−2)<br>P4 Calculer l’écart entre deux nombres relatifs, par exemple entre une température maximale de 5 °C et une minimale de −3 °C | 5e.m1.r17 (p. 8)<br>5e.m1.r18 (p. 8) | — |
| 34 | Des suites d’additions et de soustractions `enchainer-additions-et-soustractions-de-relatifs` | P1 Simplifier l’écriture d’une somme qui comporte des parenthèses, par exemple (−3) + (−4) − (+5) − (−2) = −3 − 4 − 5 + 2<br>P2 Calculer une suite d’additions et de soustractions de nombres relatifs en regroupant les termes de même signe ou les opposés<br>P3 Résoudre un problème qui met en jeu des additions et des soustractions de nombres relatifs (altitudes, températures, comptes) | 5e.m1.r19 (p. 8)<br>5e.m1.r18 (p. 8)<br>5e.m1.r20 (p. 8) | — |
| 35 | *Bilan — Nombres relatifs* `bilan-nombres-relatifs-et-sommes` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Nombres relatifs » | — | — |

### Unit 7 — Parallélogrammes et aires (Espace et géométrie)

*Définir, prouver, construire, puis mesurer la surface.* Code `parallelogrammes-et-aires`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 36 | Le parallélogramme : des côtés opposés parallèles `definir-le-parallelogramme` | P1 Reconnaître un parallélogramme à sa définition : un quadrilatère dont les côtés opposés sont parallèles deux à deux<br>P2 Construire un parallélogramme à partir de trois de ses sommets, en traçant des parallèles à la règle et à l’équerre<br>P3 Construire un parallélogramme connaissant deux côtés consécutifs et l’angle qu’ils forment | 5e.m4.r18 (p. 13) | — |
| 37 | Diagonales et côtés : les propriétés du parallélogramme `proprietes-du-parallelogramme` | P1 Justifier par le demi-tour de centre le point d’intersection des diagonales que les diagonales d’un parallélogramme ont le même milieu et que ses côtés opposés ont la même longueur<br>P2 Construire un parallélogramme en utilisant une propriété caractéristique : des diagonales qui ont le même milieu, ou des côtés opposés de même longueur deux à deux<br>P3 Démontrer qu’un quadrilatère est un parallélogramme en citant sa définition ou une propriété caractéristique | 5e.m4.r19 (p. 13) | — |
| 38 | Rectangle, losange, carré : des parallélogrammes particuliers `rectangle-losange-carre` | P1 Définir le rectangle comme un parallélogramme qui a un angle droit, le losange comme un parallélogramme qui a deux côtés consécutifs de même longueur, et le carré comme un rectangle qui est aussi un losange<br>P2 Utiliser les propriétés caractéristiques des diagonales (de même longueur pour le rectangle, perpendiculaires pour le losange) pour construire ces quadrilatères ou donner leur nature<br>P3 Reconnaître en justifiant, dans une figure complexe et à partir de son codage, un quadrilatère, un parallélogramme, un rectangle, un losange, un carré, un trapèze, un pentagone ou un hexagone | 5e.m4.r20 (p. 13)<br>5e.m4.r17 (p. 13, auto) | — |
| 39 | Aire du parallélogramme et de figures complexes `aire-du-parallelogramme` | P1 Calculer l’aire d’un parallélogramme par la formule base × hauteur, obtenue en le transformant en rectangle par découpage<br>P2 Calculer l’aire d’une figure complexe en la découpant en rectangles, triangles et parallélogrammes, ou en retirant une pièce d’une figure plus grande<br>P3 Démontrer que deux parties d’un parallélogramme ont la même aire, par exemple les deux triangles déterminés par une diagonale | 5e.m3.r05 (p. 13)<br>5e.m4.r17 (p. 13, auto) | — |
| 40 | Unités d’aire et cartes à l’échelle `convertir-des-aires-sur-une-carte` | P1 Convertir une aire d’une unité dans une autre (km², hm², dam², m², dm², cm², mm²), en multipliant par 100 d’une unité à la suivante<br>P2 Calculer une longueur réelle à partir d’une longueur mesurée sur une carte et de l’échelle, puis l’exprimer dans l’unité adaptée<br>P3 Estimer l’aire réelle d’une surface à partir d’une carte à l’échelle, en la découpant en figures simples et en convertissant le résultat | 5e.m3.r06 (p. 13) | — |
| 41 | *Bilan — Parallélogrammes et aires* `bilan-parallelogrammes-et-aires` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Parallélogrammes et aires » | — | — |

### Unit 8 — Puissances et calcul littéral (Nombres et calculs)

*Carrés, cubes et lettres : écrire, calculer, transformer, démontrer.* Code `puissances-et-calcul-litteral`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 42 | Carré et cube d’un nombre `carre-et-cube-d-un-nombre` | P1 Écrire le carré a² et le cube a³ d’un nombre comme des raccourcis de a × a et de a × a × a, en lien avec l’aire d’un carré en cm² et le volume d’un cube en cm³<br>P2 Calculer le carré et le cube d’un nombre décimal positif, par exemple 0,3² = 0,09<br>P3 Restituer les carrés des entiers de 0 à 12 et le cube de 10 (10³ = 1 000)<br>P4 Écrire un nombre sous la forme d’un carré ou d’un cube quand c’est possible, par exemple 64 = 8² = 4³ | 5e.m1.r30 (p. 8)<br>5e.m1.r31 (p. 8) | — |
| 43 | Des motifs qui grandissent : écrire une formule `motifs-et-formules` | P1 Poursuivre une suite de motifs évolutive et trouver le nombre d’éléments d’une étape donnée en repérant la régularité de sa structure<br>P2 Exprimer le double, le triple, la moitié, le carré, le successeur et le prédécesseur d’un nombre n, en écrivant 2n pour 2 × n<br>P3 Produire une formule qui donne le nombre d’éléments d’un motif à l’étape n, ou l’aire ou le périmètre d’une figure dont une dimension est une lettre<br>P4 Contrôler une formule produite en la testant sur des étapes ou des figures dont on connaît déjà la valeur | 5e.m1.r33 (p. 8, auto)<br>5e.m1.r34 (p. 8) | — |
| 44 | Remplacer la lettre : la valeur d’une expression `valeur-d-une-expression-avec-puissances` | P1 Calculer la valeur d’une expression littérale en remplaçant la lettre par un nombre donné, en rétablissant les signes × sous-entendus (2x devient 2 × 3 pour x = 3)<br>P2 Calculer une expression numérique qui contient des puissances, des produits, des sommes et des différences, en calculant les puissances en premier, par exemple 3 × 5² − 7<br>P3 Distinguer 3 × 5² et (3 × 5)², puis 3x² et (3x)², en calculant leurs valeurs pour une même valeur de x | 5e.m1.r01 (p. 8)<br>5e.m1.r32 (p. 8) | — |
| 45 | Développer et factoriser avec k(a + b) `developper-et-factoriser-avec-k` | P1 Déterminer si une expression littérale est une somme ou un produit d’après la dernière opération à effectuer, par exemple 3x + 5 et 3(x + 5)<br>P2 Développer une expression de la forme k(a + b) ou k(a − b), par exemple 3(x + 4) = 3x + 12<br>P3 Factoriser une somme dont les termes ont un facteur commun, par exemple 7x − 14 = 7(x − 2) | 5e.m1.r36 (p. 9)<br>5e.m1.r37 (p. 9) | — |
| 46 | Réduire une expression littérale `reduire-une-expression-litterale` | P1 Réduire une somme de termes en x en factorisant, par exemple 3x + 5x = 8x et x + 0,5x = 1,5x<br>P2 Réduire une expression à la forme ax + b en regroupant les termes en x et les nombres, par exemple 2x + 3 + 5x − 1 = 7x + 2<br>P3 Distinguer x + x = 2x et x × x = x², et reconnaître que 2x + 3 ne se réduit pas en 5x | 5e.m1.r38 (p. 9) | — |
| 47 | Conjecturer, puis démontrer avec des lettres `conjecturer-puis-demontrer` | P1 Formuler une conjecture à partir d’essais faits avec un tableur ou un programme, par exemple sur la somme de deux nombres pairs<br>P2 Démontrer une propriété générale avec le calcul littéral, par exemple que la somme de deux nombres pairs 2n + 2m = 2(n + m) est paire<br>P3 Démontrer qu’une affirmation est fausse en donnant un contre-exemple, par exemple que la somme de deux carrés parfaits n’est pas toujours un carré parfait | 5e.m1.r39 (p. 9)<br>5e.m1.r40 (p. 9) | — |
| 48 | *Bilan — Puissances et calcul littéral* `bilan-puissances-et-calcul-litteral` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Puissances et calcul littéral » | — | — |

### Unit 9 — Proportionnalité et pourcentages (Organisation et gestion de données, fonctions)

*Prix, recettes, cartes, vitesses : reconnaître et calculer.* Code `proportionnalite-et-pourcentages`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 49 | Proportionnel ou pas ? `proportionnel-ou-pas` | P1 Reconnaître dans un contexte concret (prix, recette, distance sur une carte, trajet à vitesse constante) si deux grandeurs sont proportionnelles<br>P2 Justifier une proportionnalité par la linéarité (deux fois plus de l’une donne deux fois plus de l’autre), ou repérer une situation qui ne l’est pas (tarif dégressif, âge et taille)<br>P3 Reconnaître si un tableau à deux lignes est un tableau de proportionnalité en calculant les quotients de ses colonnes | 5e.m2.r12 (p. 18)<br>5e.m2.r15 (p. 18) | — |
| 50 | Le coefficient : prix unitaire et échelle `coefficient-de-proportionnalite` | P1 Calculer un coefficient de proportionnalité comme une grandeur avec son unité, par exemple un prix unitaire en €/kg, et l’utiliser pour calculer une valeur<br>P2 Représenter une situation de proportionnalité par un tableau à deux lignes, une par grandeur, et le compléter par le coefficient, la linéarité ou le retour à l’unité<br>P3 Utiliser l’échelle d’une carte ou d’un plan comme coefficient pour passer d’une distance sur la carte à la distance réelle, et inversement<br>P4 Calculer une quatrième proportionnelle par le produit en croix | 5e.m2.r13 (p. 18)<br>5e.m2.r14 (p. 18) | **beyond** P4 |
| 51 | Vitesse moyenne et durées `vitesse-moyenne-et-durees` | P1 Calculer une vitesse moyenne en divisant une distance par une durée, en km/h ou en m/s<br>P2 Calculer une distance parcourue ou une durée de trajet à partir d’une vitesse moyenne, la distance étant proportionnelle à la durée<br>P3 Calculer la durée qui sépare deux horaires, par exemple de 8 h 45 min à 11 h 20 min, et l’horaire d’arrivée connaissant le départ et la durée<br>P4 Convertir une durée d’heures et minutes en heures décimales, et inversement, par exemple 1 h 30 min = 1,5 h et 0,25 h = 15 min | 5e.m2.r13 (p. 18) | **beyond** P3, P4 |
| 52 | Proportions et pourcentages `proportions-et-pourcentages` | P1 Prendre mentalement 1 %, 10 % ou 50 % d’un nombre, en lien avec la proportionnalité<br>P2 Calculer une proportion et l’exprimer en pourcentage, par exemple 22 personnes sur 40 font 55 %<br>P3 Appliquer un pourcentage à une quantité ou à un prix, par exemple une TVA de 20 % ou des intérêts simples de 3 %<br>P4 Calculer une part d’un total à partir d’un diagramme circulaire gradué en pourcentages | 5e.m2.r04 (p. 18) | — |
| 53 | *Bilan — Proportionnalité et pourcentages* `bilan-proportionnalite-et-pourcentages` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Proportionnalité et pourcentages » | — | — |

### Unit 10 — Premières équations (Nombres et calculs)

*Une égalité à tester, un nombre caché à trouver.* Code `premieres-equations`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 54 | Vraie ou fausse ? Tester une égalité `tester-une-egalite` | P1 Tester si une égalité qui contient une lettre est vraie ou fausse pour une valeur donnée, en calculant séparément ses deux membres<br>P2 Trouver, parmi plusieurs valeurs proposées, celles pour lesquelles une égalité est vraie, par exemple 3x + 2 = 5x − 4<br>P3 Contrôler une étape de calcul littéral en testant l’égalité obtenue pour une valeur de la lettre | 5e.m1.r35 (p. 9) | — |
| 55 | Le nombre caché : mettre en équation `nombre-cache-et-lettre-inconnue` | P1 Désigner par une lettre le nombre cherché dans un problème d’opération à trou, comme … + 7 = 12 ou 4 × … = 26<br>P2 Modéliser un problème par une équation du type x + b = c ou ax = c<br>P3 Vérifier si un nombre est solution d’une équation en testant l’égalité | 5e.m1.r41 (p. 9) | — |
| 56 | Résoudre x + b = c et ax = c `resoudre-par-operation-inverse` | P1 Résoudre une équation x + b = c en soustrayant b, avec des nombres décimaux ou relatifs, par exemple x + 7 = 3 donne x = −4<br>P2 Résoudre une équation ax = c en divisant c par a, la solution pouvant être une fraction, par exemple 3x = 7 donne x = 7/3<br>P3 Résoudre une équation x ÷ a = c et les cas particuliers 2x = 0 et x ÷ 2 = 0, puis vérifier chaque solution | 5e.m1.r42 (p. 9) | — |
| 57 | Résoudre un problème avec une équation `problemes-et-equations-simples` | P1 Résoudre un problème en choisissant l’inconnue, en écrivant une équation x + b = c ou ax = c, en la résolvant et en répondant par une phrase<br>P2 Contrôler la solution trouvée en la remplaçant dans l’énoncé du problème | 5e.m1.r41 (p. 9)<br>5e.m1.r42 (p. 9) | — |
| 58 | *Bilan — Premières équations* `bilan-premieres-equations` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Premières équations » | — | — |

### Unit 11 — Une grandeur en fonction d’une autre (Organisation et gestion de données, fonctions)

*Tableaux de valeurs, formules et graphiques.* Code `grandeurs-en-fonction`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 59 | Une grandeur en fonction d’une autre `en-fonction-de` | P1 Exprimer avec la tournure « … en fonction de … » la dépendance entre deux grandeurs, par exemple le prix à payer en fonction de la masse achetée<br>P2 Lire et interpréter un tableau de valeurs : quelle valeur de l’une correspond à quelle valeur de l’autre<br>P3 Produire un tableau de valeurs à partir de mesures ou de calculs répétés | 5e.m2.r16 (p. 19)<br>5e.m2.r17 (p. 19) | — |
| 60 | D’une formule à un tableau de valeurs `de-la-formule-au-tableau` | P1 Produire une formule simple qui exprime une grandeur en fonction d’une autre, par exemple A = c² pour l’aire d’un carré de côté c ou P = 2,5 × m pour un prix de 2,5 €/kg<br>P2 Construire un tableau de valeurs à partir d’une formule, en calculant une grandeur pour plusieurs valeurs de l’autre<br>P3 Interpréter un tableau de valeurs issu d’une formule, par exemple repérer si la grandeur double quand l’autre double | 5e.m2.r21 (p. 19)<br>5e.m2.r20 (p. 19) | — |
| 61 | Se repérer dans le plan et placer des points `reperer-et-placer-des-points` | P1 Lire les coordonnées d’un point dans un repère orthogonal, en nommant l’origine, l’axe des abscisses et l’axe des ordonnées<br>P2 Placer un point de coordonnées données, positives ou négatives, dans un repère orthogonal<br>P3 Placer dans un repère orthogonal donné les points qui correspondent à un tableau de valeurs, en choisissant quelle grandeur va sur quel axe | 5e.m4.r01 (p. 12)<br>5e.m2.r18 (p. 19) | — |
| 62 | Lire et interpréter un graphique `lire-un-graphique-cartesien` | P1 Lire sur un graphique cartésien la valeur d’une grandeur qui correspond à une valeur donnée de l’autre, et inversement<br>P2 Interpréter une courbe qui représente un trajet (distance en fonction du temps) : arrêts, allers, retours, parcours plus ou moins rapides<br>P3 Lire et interpréter un nuage de points, sans relier des points qui représentent des données séparées | 5e.m2.r19 (p. 19) | — |
| 63 | Proportionnalité et graphique `reconnaitre-la-proportionnalite-sur-un-graphique` | P1 Représenter une situation de proportionnalité par un graphique à partir de son tableau<br>P2 Reconnaître qu’une situation est de proportionnalité quand les points qui la représentent sont alignés avec l’origine du repère<br>P3 Reconnaître si un nuage de points est ou n’est pas associé à une situation de proportionnalité entre données discrètes<br>P4 Déterminer une valeur manquante d’une situation de proportionnalité à partir de son graphique | 5e.m2.r22 (p. 19)<br>5e.m2.r14 (p. 18)<br>5e.m2.r15 (p. 18) | — |
| 64 | *Bilan — Une grandeur en fonction d’une autre* `bilan-grandeurs-en-fonction` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Une grandeur en fonction d’une autre » | — | — |

### Unit 12 — Solides et volumes (Espace et géométrie)

*Voir, dessiner, déplier, puis remplir.* Code `solides-et-volumes`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 65 | Vues d’un empilement de cubes `vues-d-empilements-de-cubes` | P1 Reconnaître la vue de dessus, de dessous, de face ou de côté d’un empilement de cubes<br>P2 Dénombrer les cubes d’un empilement, y compris les cubes cachés, à partir d’une représentation ou de ses vues | 5e.m4.r04 (p. 12, auto) | — |
| 66 | La perspective cavalière `perspective-cavaliere` | P1 Reconnaître un cube ou un pavé droit représenté en perspective cavalière, et y repérer les arêtes de même longueur, les angles droits et les faces parallèles<br>P2 Représenter en perspective cavalière, à main levée ou aux instruments, un pavé droit, un cube, un prisme droit et un cylindre de révolution<br>P3 Mettre en relation plusieurs représentations en perspective cavalière d’un même solide vu sous différents angles | 5e.m4.r05 (p. 12) | — |
| 67 | Patrons du pavé, du prisme et du cylindre `patrons-de-solides-droits` | P1 Reconnaître un patron d’un cube parmi plusieurs assemblages de six carrés<br>P2 Associer une perspective cavalière et un patron d’un pavé, d’un prisme droit ou d’un cylindre de révolution, en reportant les longueurs données sur les bonnes arêtes<br>P3 Construire le patron d’un prisme droit dont la base est un triangle ou un parallélogramme de dimensions données<br>P4 Calculer la longueur du rectangle d’un patron de cylindre, égale au périmètre du disque de base | 5e.m4.r06 (p. 12) | — |
| 68 | Volume du cube, du pavé et du prisme droit `volume-du-pave-et-du-prisme` | P1 Calculer en cm³ le volume d’un empilement en dénombrant ses cubes d’un centimètre d’arête<br>P2 Calculer le volume d’un pavé droit (longueur × largeur × hauteur) et d’un cube (c³)<br>P3 Calculer le volume d’un prisme droit en multipliant l’aire de sa base par sa hauteur, un pavé droit étant un prisme particulier | 5e.m3.r01 (p. 12)<br>5e.m4.r04 (p. 12, auto) | — |
| 69 | Litres et centimètres cubes `litres-et-centimetres-cubes` | P1 Convertir un volume d’une unité dans une autre (m³, dm³, cm³, mm³), en multipliant par 1 000 d’une unité à la suivante<br>P2 Convertir une capacité d’une unité dans une autre (L, dL, cL, mL)<br>P3 Passer d’un volume à une capacité avec 1 L = 1 dm³ et 1 mL = 1 cm³, par exemple pour la contenance d’une boîte en forme de pavé | 5e.m3.r03 (p. 12) | — |
| 70 | Aire du disque et volume du cylindre `disque-et-cylindre` | P1 Calculer l’aire d’un disque de rayon r par la formule π × r², illustrée en réarrangeant ses parts en un presque-parallélogramme de base π × r et de hauteur r<br>P2 Calculer le volume d’un cylindre de révolution en multipliant l’aire de son disque de base par sa hauteur, comme pour un prisme droit<br>P3 Résoudre un problème de contenance d’un récipient cylindrique, en donnant une valeur exacte en fonction de π, une valeur approchée et une capacité en litres | 5e.m3.r02 (p. 12) | — |
| 71 | *Bilan — Solides et volumes* `bilan-solides-et-volumes` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Solides et volumes » | — | — |

### Unit 13 — Programmer : séquences, formules, boucles (Algorithmique et programmation)

*Des blocs dans le bon ordre, une donnée saisie, une boucle.* Code `programmer-sequences-et-boucles`.

| # | Lesson | Learning points | Official items (page) | Beyond the programme |
|---|---|---|---|---|
| 72 | Des instructions dans le bon ordre `sequencer-des-instructions` | P1 Agencer des instructions simples (avancer, tourner, dire) dans l’ordre qui réalise une action demandée<br>P2 Prévoir le déplacement produit par une séquence d’instructions avant de l’exécuter, et distinguer deux séquences faites des mêmes blocs dans un ordre différent | 5e.m5.r02 (p. 20) | — |
| 73 | Entrées et sorties d’un programme `entrees-et-sorties-d-un-programme` | P1 Identifier dans un programme par blocs les entrées (la donnée saisie par l’utilisateur) et les sorties (ce que le programme affiche ou dessine)<br>P2 Modifier un programme pour qu’il utilise la réponse saisie, par exemple afficher le nombre saisi à la place de « Bonjour ! » | 5e.m5.r03 (p. 20)<br>5e.m5.r01 (p. 20) | — |
| 74 | Une formule en blocs `formules-en-blocs` | P1 Représenter une formule par des blocs d’opérations emboîtés, l’imbrication remplaçant les parenthèses, par exemple (réponse + 10) × 2<br>P2 Calculer la valeur d’une formule avec une suite d’instructions par blocs qui lit la donnée saisie<br>P3 Prévoir la valeur d’une expression informatique avant l’exécution, par exemple 28 quand 4 est saisi pour (réponse + 10) × 2 | 5e.m5.r04 (p. 20)<br>5e.m5.r05 (p. 20)<br>5e.m5.r06 (p. 20) | — |
| 75 | Répéter n fois : la boucle `boucle-repeter-et-parametres` | P1 Répéter une séquence d’instructions un nombre précis de fois en la plaçant dans une boucle « répéter n fois »<br>P2 Remplacer une suite de blocs répétés par une boucle qui produit le même résultat, par exemple un motif tracé dix fois<br>P3 Analyser ce que fait un programme simple donné et modifier ses paramètres pour atteindre un nouvel objectif, par exemple faire tracer un carré à un programme qui trace un rectangle | 5e.m5.r08 (p. 20)<br>5e.m5.r07 (p. 20) | — |
| 76 | *Bilan — Programmer : séquences, formules, boucles* `bilan-programmer-sequences-et-boucles` | P1 Résoudre un problème qui mobilise les capacités de l’unité « Programmer : séquences, formules, boucles » | — | — |

## (b) Counts

| | |
|---|---|
| Programme items | **99** taught in 5e (segment m1 42, m2 22, m3 7, m4 20, m5 8), all declared by at least one lesson; 9 of them replace a live stub (`replacesStub`) |
| Units | 13, of 4 to 6 lessons |
| Lessons | 64 (77 until the 13 syntheses were deleted on 2026-12-10) |
| Learning points | 213 in the 64 lessons (2 to 5 each, mean 3.3); **8 of them are beyond the programme**, in 7 lessons; the 13 integrating points were deleted with the syntheses on 2026-12-10 |
| Links | 188 into 5e items — 72 from 6e items, 116 from 5e items: 142 `requires`, 35 `extends`, 11 `consolidates`; **152 core, 36 support** |
| Threads | 17: 14 live threads reused, 2 shared with the 6e draft (`calcul-entiers-decimaux`, `longueurs-perimetres-aires`), 1 new (`nombres-relatifs`) |
| Lesson pairs checked against the net | 101 (none unexplained) |
| Items with no core prerequisite | 3: `5e.m1.r04` (priorities: only a support from 6e products), `5e.m2.r16` (« en fonction de »: only a support from proportionality), `5e.m4.r18` (defining the parallelogram: only a support from parallels and angles) — none of the 6e items is a true prerequisite of these three |

## (c) Choices made here that the official texts do not dictate

**The cut into lessons**
- A lesson declares the items it builds; an *automatisme* item is declared by the lesson that builds the same knowledge (e.g. `5e.m1.r24` « tables de multiplication » by `additionner-des-fractions`, where the common denominator is looked for in the tables; `5e.m3.r07` « angle droit 90°, plat 180°, équerre » by `nommer-et-mesurer-des-angles`; the axial-symmetry automatism `5e.m4.r07` by `du-pliage-au-demi-tour`, as the contrast that introduces the half-turn).
- Several small items share a lesson (priorities + translating into one expression + naming a calculation; the six automatismes of « Nombres rationnels » in two lessons; vocabulary + probability scale; perspective + patrons kept apart because each is a full sitting).
- Some items are declared by two lessons: `5e.m4.r02` (computing angles, then proving parallelism), `5e.m4.r03` (placing images, then the conserved properties), `5e.m1.r18` (parentheses: in subtraction and in long sums), `5e.m2.r13` (coefficient and scale, then average speed), `5e.m2.r14`/`r15` (tables in the proportionality unit, graphs in the functions unit), `5e.m1.r41`/`r42` (the problem-solving lesson), `5e.m3.r02` (disc and cylinder in one lesson).
- Three items are declared a second time **so that a lesson pair is explained by the net** where the segment rule forbids the natural link (a link never goes from `5e.m4` to `5e.m3` or `5e.m2`): `5e.m4.r17` in `aire-du-parallelogramme` (figures complexes: recognising the parallelograms in them), `5e.m4.r04` in `volume-du-pave-et-du-prisme` (the companion builds the cuboid formula from counting cubes in a stack), and `5e.m4.r01` + `5e.m2.r18` in one lesson `reperer-et-placer-des-points`.
- The altitude of a triangle (`5e.m4.r13`) is defined in the area lesson, as the companion says (« La hauteur est définie à cette occasion », p. 24 of the exemples).
- `5e.m4.r16` « Utiliser ces propriétés dans le cas de triangles particuliers » (the text does not say which) is read as the area, altitude and median properties of the preceding lines; its point uses the area of a right triangle to find an altitude.
- `5e.m5.r01` (the cadrage paragraph: the variable is only read from a typed input) is declared by `entrees-et-sorties-d-un-programme`.

**Where a notion sits**
- **Repérage dans le plan** (`5e.m4.r01`, a live stub used by three 3e links) is taught in the functions unit, not in the relative-numbers unit: plotting the points of a table (`5e.m2.r18`) needs it, and a link from segment m4 to segment m2 is forbidden inside a grade. The relative-numbers unit keeps the number line (`5e.m1.r14`), which `extends` into the plane.
- The disc area (`5e.m3.r02`) is taught with the cylinder volume (the item couples them), at the end of the year, after the parallelogram area that illustrates its formula.
- Unit-of-area conversions with map scales (`5e.m3.r06`) sit in the parallelogram unit (before proportionality): the scale they use is the 6e one (`6e.m2.r15`), linked as a core prerequisite.
- The tables of values, formulas and graphs (« fonctions ») come after the proportionality unit and after literal calculation, so that the graphic characterisation of proportionality (`5e.m2.r22`) closes the functions unit.

**The order of the year** (13 units)
- September–October: operations and divisibility (the national 5e test in September checks number automatisms; the first unit rebuilds them); then the half-turn and angles (proved by the half-turn, as the companion asks), fractions (they need multiples), triangles (they need parallels and angles).
- Winter: data and chance (frequencies and probabilities need fractions), relative numbers, parallelograms and areas (they need the half-turn and the triangle area), powers and literal calculation.
- Spring: proportionality and percentages, first equations (they need literal calculation and relative numbers), functions (they need formulas, relative coordinates and proportionality), solids and volumes (they need powers, triangle and parallelogram areas), programming (it needs priorities, formulas and substitution).

**Learning points, syntheses, weights**
- Every point is written from an objective or from the companion’s « exemples de réussite », infinitive first, with the objects and a tiny example. Points beyond the programme are always the LAST points of their lesson.
- *(deleted 2026-12-10)* A synthesis carried one point (« Résoudre un problème qui mobilise les capacités de l’unité « … » »), whose prerequisites are the last point of each lesson of the unit; code `bilan-<unit>`, title « Bilan — <unit> ».
- `prerequisiteLessonCodes` are computed: the home lessons of the 5e links into the lesson’s items that come earlier, plus the lessons named by its point prerequisites.
- Weight rule: `core` when a student cannot pass the target’s exercises while failing the source; otherwise `support` with its reason. When unsure: support.
- Threads: the nine live 5e ids keep their live thread. Where no live thread fits, the 5e items join the threads of the 6e draft (designed in parallel) with the same id, title and domain: `calcul-entiers-decimaux` (operations, priorities, distributivity, tables) and `longueurs-perimetres-aires` (triangle and parallelogram areas, area conversions). Triangles and quadrilaterals join the live `geometrie-raisonnement` (« Angles, figures et démonstration »), as 6e did with its triangles; it holds 15 of the 5e items — the alternative is two new threads `triangles` and `quadrilateres`. One new thread: `nombres-relatifs` (4e will extend it with products and quotients).

## (d) Beyond the programme

**Retained** — every « very common » or « common » row of R2’s 5e table (owner, 2026-11-30):

| R2 point | How common | Where it is | Official home |
|---|---|---|---|
| Construire l’image d’une figure par symétrie centrale | very common | `du-pliage-au-demi-tour` P4 | 4e automatism of the 2026 text (C4:830) |
| Connaître les nombres premiers (≤ 30) | common | `criteres-par-3-et-9-et-diviseurs` P4–P5 | 5e « prolongement » only; 3e « Multiples et diviseurs » |
| Simplifier une fraction | common | `comparer-des-fractions` P4 | 4e (C4:574), 3e automatism (C4:671) |
| Calculer des durées et des horaires ; convertir des durées | common | `vitesse-moyenne-et-durees` P3–P4 | 6e (2025 cycle 3, `6e.m3.r21`–`r23`); nowhere in cycle 4 |
| Inégalité triangulaire | common | `construire-un-triangle-avec-peu-de-donnees` P4 | nowhere in the new texts (implicit in 6e) |
| Déterminer le centre de symétrie (ou les axes) d’une figure | common | `ce-que-conserve-le-demi-tour` P4 | nowhere as an objective (5e « prolongement » for rosettes and tilings) |
| Quatrième proportionnelle par le produit en croix | common (habit; not confirmed) | `coefficient-de-proportionnalite` P4 | 4e (C4:1157) |

None needed a lesson of its own: each fits as the last point(s) of a lesson of the same notion. The durations would have
made a lesson of two points; joined to average speed (which needs them) they make one sitting of four points.

**Not retained** — the « occasional » rows of R2 (only in former programmes, as « non exigible », or with no current trace):

| R2 point | Why not |
|---|---|
| Décomposer un entier en produit de facteurs premiers | occasional; a 3e automatism of the 2026 text and the first lesson of 3e unit 1 |
| Trouver des diviseurs communs (engrenages, rangements) | occasional; 3e « Multiples et diviseurs » |
| Multiplier deux fractions | occasional, no current trace; 4e |
| Partager une quantité selon un ratio | occasional; 4e (« sans institutionnalisation ») and 3e automatism |
| Appliquer une augmentation ou une diminution en pourcentage | occasional; 4e (coefficient multiplicateur) |
| Calculer une moyenne pondérée | occasional; 4e |
| Regrouper en classes, histogramme | occasional; absent from cycle 4 2026 (3e has a live `histogramme` lesson from the 2020 text) |
| Identifier des symétries dans des frises, pavages, rosaces | occasional; « prolongement » only — the centre-of-symmetry point (retained) touches rosettes without making them a goal |
| Distance entre deux points d’une droite graduée | occasional; the 2026 text speaks of absolute value instead |
| Aire latérale d’un cylindre, aire totale d’un solide | occasional (« non exigible ») |
| Volume d’un assemblage de solides | occasional; Reims: « Pas de calculs d’assemblages de solides demandés en cinquième » |
| Instructions conditionnelles « si … alors » | occasional; 4e |
| Scripts déclenchés par un événement, scripts en parallèle | occasional; absent from 2026 (3e has `scripts-en-parallele` from the 2020 text) |
| Reproduire un angle au compas | occasional, no current trace |

## (e) What the national tests examine, and where 5e teaches it

**Start of 5e (September, all pupils)** — one 50-minute digital test, *automatismes only*: 30 questions without a
calculator, 29 in Nombres et calculs and 1 in Grandeurs et mesures, referred (in 2026) to the 2019 attendus of 6e and
the 2020 cycle 3 text (R1 §2.1; `_txt/eva5e_2026_maths.txt`). It positions the pupil on what 5e **builds on** (decimal
calculation, multiplication tables, fill-in operations such as 8 × … = 48, 75 + … = 100, estimates): the 6e items that
the links name. On the platform it maps to the first unit (`operations-et-divisibilite`: decimal operations,
`5e.m1.r02` and its automatismes) and to the automatisme items of fractions (`ecritures-d-une-fraction`).

**Start of 4e (September, all pupils)** — 50 minutes, four domains (Espace et géométrie 15 questions, Grandeurs et mesures
16, Nombres et calculs 17, Organisation et gestion de données, fonctions 15), with an automatismes test (22) and a
problem-solving test (19). It tests what 5e taught. Its 2026 sub-competences (`_txt/eva4e_2026_maths.txt`), mapped to the
units:

| Sub-competence of the 4e test (2026) | Unit / lesson |
|---|---|
| Multiplier par 0,1 ; moitié d’un entier ; additionner des entiers ; unités de numération ; écritures d’un décimal | 1 `operations-et-divisibilite` (automatismes of `5e.m1.r02`), 3 `ecritures-d-une-fraction` |
| Utiliser la factorisation pour calculer mentalement | 1 `distributivite-pour-calculer-vite` |
| « Comprendre et utiliser les notions de divisibilité et de nombres premiers » (domain competence) | 1 `multiples-diviseurs-division-euclidienne`, `criteres-par-3-et-9-et-diviseurs` (P4–P5 beyond) |
| Fraction d’une surface, d’une longueur ; additionner des fractions ; encadrer une fraction décimale | 3 `ecritures-d-une-fraction`, `additionner-des-fractions`, `problemes-de-fractions-en-barres` |
| Calculer un angle dans un triangle connaissant les deux autres | 4 `somme-des-angles-d-un-triangle` |
| Calculer l’aire d’un triangle ; utiliser l’aire d’un polygone pour calculer une longueur | 4 `hauteurs-et-aire-d-un-triangle`, `medianes-et-aires-egales` P3 |
| Utiliser la notion de probabilité et les pourcentages | 5 `une-chance-sur-quatre`, 9 `proportions-et-pourcentages` |
| Additionner, soustraire des entiers relatifs ; abscisse d’un point d’une droite graduée | 6 `additionner-des-relatifs`, `soustraire-des-relatifs`, `decouvrir-les-nombres-relatifs` |
| Utiliser le périmètre d’un polygone ; déterminer une superficie sur un plan | 7 `convertir-des-aires-sur-une-carte`, `aire-du-parallelogramme` (perimeter itself is 6e) |
| Réduire une expression littérale ; substituer ; utiliser le calcul littéral pour exprimer une aire | 8 `reduire-une-expression-litterale`, `valeur-d-une-expression-avec-puissances`, `motifs-et-formules` |
| Utiliser la proportionnalité pour calculer une grandeur / compléter un tableau (11 questions) ; déterminer un pourcentage | 9 `coefficient-de-proportionnalite`, `proportions-et-pourcentages` |
| **Convertir une durée en heures et minutes** | 9 `vitesse-moyenne-et-durees` P3–P4 (**beyond** the 2026 5e text) |
| Repérer un point dans un repère ; mettre en relation des représentations de la proportionnalité | 11 `reperer-et-placer-des-points`, `reconnaitre-la-proportionnalite-sur-un-graphique` |
| Représenter l’espace ; convertir une capacité | 12 `vues-d-empilements-de-cubes`, `perspective-cavaliere`, `patrons-de-solides-droits`, `litres-et-centimetres-cubes` |
| Utiliser les notions de géométrie plane pour démontrer ; effet de quelques transformations | 2 `demi-tour-et-angles`, 4, 7 (proofs with angles, the half-turn, parallelograms) |

Caveat (R1): the 2026 4e test still refers to the 2019 attendus de 5e and the 2020 programme, because those pupils did 5e
in 2025-26. Pupils of the 2026 5e meet the 4e test in September 2027; whether the DEPP re-bases it on the 2026 text is not
known. That the 2026 4e test still asks for primes and for durations is one more reason for the two retained extras.

## (f) Open questions for the owner

1. **Size.** 64 lessons (77 before the 13 syntheses were deleted on 2026-12-10), inside the 55–75 range announced. The cheapest cuts, if wanted:
   merge `reduire-une-expression-litterale` into `developper-et-factoriser-avec-k`, and `litres-et-centimetres-cubes`
   into `volume-du-pave-et-du-prisme` (→ 62). Kept apart here because each is a full 45-minute sitting.
2. **The cross product** (`coefficient-de-proportionnalite` P4) rests on R2’s weakest evidence (« common (habit; not
   confirmed) », inferred). Keep it, or drop it as « occasional »?
3. **Durations** are joined to average speed (one lesson, two official + two extra points). Would you rather have a lesson
   of their own, or leave them to 6e?
4. **Central-symmetry construction** is marked beyond (R2: the 2026 text does not ask for it; 4e automatism), while the
   companion has pupils « transformer une figure par demi-tour ». The grid placement is kept official (P3), the ruler-and-
   compass construction on plain paper is the extra (P4). Is that the line you want?
5. **Repérage in the plane** (`5e.m4.r01`) is taught inside the functions unit (spring), not with relative numbers
   (winter), because of the segment rule. The alternative is a rule change (allow m4 → m2 links inside 5e) or an item
   move. Fine as is?
6. **Programming last.** Unit 13 needs only priorities, formulas and substitution; it could move to February to spread
   the year. Your preference?
7. **Three items without a core prerequisite** (`5e.m1.r04`, `5e.m2.r16`, `5e.m4.r18`): none of the 6e items is a true
   prerequisite. If 5e becomes a weighted grade (`WEIGHTED_GRADES`), the test « every item has a core prerequisite » will
   fail on them: either accept a core link from a 6e item that is not strictly needed, or keep 5e unweighted for those.
8. **Lesson titles** are the platform’s own; several are questions (« Proportionnel ou pas ? », « Pourquoi 180° ? »).
   Same register as 3e, but say if you prefer statements.
9. **Primes in 5e** (P4–P5 of `criteres-par-3-et-9-et-diviseurs`) are taught with the divisor list; 3e unit 1 rebuilds
   them for decomposition. The 3e lesson could later name the 5e points as a recall.

## (g) Notes for the merge

- The nine `replacesStub` items become full items: their 2026 texts replace the 2019 stub texts, and the live 3e links
  from them keep their meaning (checked by eye: `5e.m2.r04` is now « proportions, pourcentages » — the live link into
  `3e.m2.r07` stays right; `5e.m3.r01` is now the volumes of cube, cuboid, prism — the link into `3e.m3.r02` stays right).
- Thread members: append the 5e ids of `links.json` to the live threads (and to the 6e draft’s threads) of the same id;
  add the new thread `nombres-relatifs`.
- 6e ids used by the links are those of `docs/curriculum/net-6e/draft/items.json`; they must be merged with (or before)
  this draft. `6e.m3.r01` is already a live stub with the same meaning (measuring an angle).
- The codes were checked against the live 3e, 4e (71 lessons, made live during this work) and 6e catalogues and the 6e
  draft (`docs/curriculum/net-6e/draft/`); re-run `check.mjs` after 6e is merged. The checker also refuses a shared thread
  id whose title or domain differs from the live net or from the 6e draft.
- `learning_points.lock.json` needs `npm run generate:lp-lock` after the merge; the catalogue test « holds 13 units and 60
  lessons » is 3e-only; `LEARNING_NET.md` and `learningNet.test.js` counts (items, stubs, threads, links) change.

## (h) What the merge changed (2026-11-30)

- **Items.** The 99 items entered the live programme file as drafted, minus the draft-only fields `replacesStub` and
  `stubNote` (their content is in (g) above and in this sheet); `kindNote`, `automatismesNote` and `generalTextNote` became
  the live field `note`; `heading`, `kind`, `parts`, `automatismes`, `formulas` and `generalText` are kept. The nine
  stubs are full items (no `stub`, no `cohortNote`).
- **Links from the former stubs into 3e and 4e, re-read against the 2026 texts** (the four ids whose meaning narrowed):
  - `5e.m2.r01 → 3e.m2.r03` kept; **added** `5e.m2.r06 → 3e.m2.r03` (requires, core): the moyenne is now its own item.
  - `5e.m2.r01 → 4e.m2.r13` (consolidates) kept, its note no longer names the moyenne; **added** `5e.m2.r06 → 4e.m2.r13`
    (requires, core).
  - `5e.m2.r04 → 4e.m2.r07` (extends, « quatrième proportionnelle ») **now starts from `5e.m2.r13`** (« Utiliser un
    coefficient de proportionnalité »); `5e.m2.r04 → 3e.m2.r07` and `→ 4e.m2.r01` (percentages) stay right.
  - `5e.m3.r01 → 3e.m3.r02` kept; **added** `5e.m3.r02 → 3e.m3.r02` (requires, core): the cylinder left `5e.m3.r01`.
  - `5e.m3.r01 → 4e.m3.r01` **replaced** by `5e.m3.r02 → 4e.m3.r01` (core: the disc area of a cone's base) and
    `5e.m3.r04 → 4e.m3.r01` (support: the triangle area of some bases); the prism stays reached through
    `5e.m3.r01 → 4e.m3.r07 → 4e.m3.r01`. `5e.m3.r01 → 4e.m3.r07` kept.
  - `5e.m4.r03 → 4e.m4.r07` (support) kept, its `weightNote` rewritten: constructing by a half-turn is no longer in the
    item. `5e.m4.r03 → 3e.m4.r05` and `→ 3e.m4.r08` (support) stay right.
  - `5e.m2.r03 → 4e.m2.r01` **extends → consolidates**: the 2026 5e item already builds the pie chart.
  - The other former-stub links (`5e.m1.r01`, `5e.m2.r02`, `5e.m4.r01`, `5e.m4.r02` into 3e / 4e) were re-read and kept.
- **Links.** The 188 links of `links.json` and the 43 of `docs/curriculum/net-4e/draft/links_pending.json` were merged
  (no duplicate). With them, 5e is still not a weighted grade: `5e.m1.r04`, `5e.m2.r16` and `5e.m4.r18` have no core
  prerequisite (only support ones), and none was invented.
- **Catalogue.** The live catalogue shows four 5e thèmes: no unit sits under « Grandeurs et mesures » (the 2026 text has
  no such domain), so that thème carries no 5e lesson.
