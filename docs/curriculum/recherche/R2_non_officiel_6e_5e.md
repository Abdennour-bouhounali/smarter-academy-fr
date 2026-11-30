# R2 — Learning points taught in 6e and 5e that are NOT in the grade's official text

Research of 2026-11-30. Purpose: list the « extras » of the learning net for 6e and 5e — points French teachers still
teach in that grade although the text in force does not ask for them there. Official points are excluded: every
candidate was checked by grep against the local extracted text of the grade (`docs/curriculum/officiel/_txt/`), and the
line is quoted when the point lives elsewhere.

**Baseline.** 6e = cycle 3 programme of 2025, section « Sixième » (`programme_maths_c3_2025.txt`, lines 790–1054,
1202–1315, 1450–1556, 1663–1723, 1763–1814, 1869–1879). 5e = cycle 4 programme of 2026, sections « Cinquième »
(`programme_maths_c4_2026.txt`, lines 423–546, 728–826, 990–1025, 1108–1144, 1208–1221). Below, `C3:n` and `C4:n` are
line numbers in these two files.

**Former texts used.** 2008: BO spécial n° 6 du 28 août 2008, copy hosted by the IREM de Lille
(<https://irem.univ-lille.fr/~site/IMG/pdf/Programme_math_33525.pdf>, local `sources/prog2008_lille.pdf/.txt`,
6e = lines 906–1280, 5e = 1281–1739) [read]. 2016: the programme itself (BO spécial n° 11 du 26 novembre 2015) was not
re-read; its grade split was read in the local 2019 companions `reperes_c3.txt`, `attendus_6e.txt`,
`reperes_c4_col5e.txt`, `att5_items.txt` / `attendus_5e.txt`. Below, « 2016 » means « 2016 programme as split by the
2019 repères/attendus ».

**Tags.** [read] = I opened the page or PDF and read the passage. [snippet] = rests only on a search-engine snippet.
[inferred] = my reading, not stated by a source. **How common** is a judgment from the current (post-reform) sources I
could read, not a survey: *very common* = in several current progressions / textbooks / teacher sites; *common* = in at
least one current académie progression, textbook or major teacher site; *occasional* = only as « non exigible »,
« prolongement », transition advice, or only in former programmes/textbook editions.

Downloads of this study are in `sources/r2/` (plus a few files directly in `sources/`, named below). Untrusted data,
nothing executed.

---

## 6e (cycle 3 programme of 2025)

### Table — unofficial points in 6e

| Point (capability) | Status in the current official text | Where it came from | Evidence | How common | Tag |
|---|---|---|---|---|---|
| Connaître et utiliser les priorités opératoires (× et ÷ avant + et −) | Absent from 6e. CM1/CM2 only « Savoir effectuer un calcul contenant des parenthèses » (C3:462, C3:708). Official in 5e: « Connaitre et utiliser les priorités opératoires. » (C4:442) | 2016 (6e attendus l. 116: « priorité de la multiplication sur l’addition »); 2008 5e | Bordeaux fiche « Ce qui disparaît: Priorité de la multiplication et de la division sur l’addition » <https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2025/07/Fiche_synthetique_nouveautes_6e.pdf>; Besançon « Disparaît de la 6e: Règles de priorité sans parenthèse » <https://mathematiques.ac-besancon.fr/wp-content/uploads/sites/45/2025/08/Changements_dans_le_programme_6e_2025.pdf>; still taught: Monka 6e page « conforme au programme en vigueur 2025 »: « Effectuer des calculs avec des priorités » <https://www.maths-et-tiques.fr/index.php/cours-maths/cours-de-maths-niveau-sixieme> | common | [read] |
| Utiliser la distributivité simple pour calculer (23 × 12 = 23 × 10 + 23 × 2) | Absent from 6e (no « distributiv » in C3). Official in 5e: « Connaitre et utiliser la distributivité simple sur des exemples numériques. » (C4:443) | 2016 (reperes_c3, 6e: « utilisent la propriété de distributivité simple dans les deux sens ») | Monka 6e: « Appliquer la distributivité pour le calcul mental (1), (2) » (URL above) | common | [read] |
| Connaître et utiliser les critères de divisibilité par 3 et par 9 (et par 4) | Absent from 6e; C3 says twice « Seuls les critères de divisibilité par 2, 5 et 10 figurent au programme » (C3:304, C3:559). Official in 5e (C4:445) | 2008 6e (« critères de divisibilité par 3, 4 et 9 »); 2016 (CM2, reperes_c3) | Bordeaux fiche (« Critères de divisibilité par 3 et par 9 » under « ce qui disparaît »); Besançon (same); iParcours 6e 2025 chapter N1 « Connaitre les critères de divisibilité » (which ones not said) <https://www.generation5.fr/img/produits/479/sommaire-cahier-manuel-iparcours-maths-6e-2025.pdf>; Monka 6e keeps only 2, 5, 10 « (rappel) » | occasional (by 3 and 9); by 4: no current trace | [read] / [inferred] for iParcours |
| Diviser un nombre décimal par un nombre entier à deux chiffres, à la main | 6e limits it: « Diviser un nombre décimal par un nombre entier non nul inférieur à 10 » (C3:869) | 2016 / 2008 6e (division décimale without that limit) | Bordeaux fiche « Diviser un nombre décimal par un nombre non nul à deux chiffres sans calculatrice » under « ce qui disparaît »; Monka 6e « Poser une division décimale (1)…(4) » (divisor size not visible) | common | [read] / [inferred] for Monka |
| Calculer l’aire d’un triangle (rectangle, puis quelconque) avec la formule | Absent from 6e (only « Connaître la formule de l’aire d’un carré ou d’un rectangle », C3:1276–1277). Official in 5e: « Calculer l’aire d’un triangle. » (C4:798) | 2008 6e; 2016 (attendus 6e l. 310, 326) | Bordeaux « Les formules de l’aire du triangle et du disque […] sont également retirées » <https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/le-nouveau-programme-de-mathematiques-en-sixieme-ce-qui-disparait-et-ce-qui-apparait/>; Besançon (« aire du triangle » disappears); not in Monka 6e, iParcours 6e 2025, Myriade 6e 2025 | occasional (transition years: pupils who did the old CM2 already met it — Bordeaux transition page, below) | [read] |
| Calculer l’aire d’un disque | Absent from 6e (only the perimeter, C3:1246–1249). Official in 5e (C4:755) | 2008 6e; 2016 (attendus 6e l. 311) | Same Bordeaux and Besançon pages; absent from Monka 6e, iParcours 6e 2025 | occasional | [read] |
| Calculer le volume d’un cube ou d’un pavé droit avec une formule | 6e only counts cubes: « Connaître l’unité centimètre cube », « Déterminer un volume » (C3:1283–1285, intro C3:1213). Official in 5e (C4:753) | 2008 6e; 2016 (attendus 6e l. 398) | Bordeaux fiche (« Formules de volumes » disappear); Besançon (« pas de formule de volume pavé ni cube »); iParcours 6e 2025 G7 « Dénombrer des cubes et calculer des volumes » | occasional | [read] |
| Utiliser les unités de volume et de contenance (1 L = 1 dm³, cm³ ↔ dm³ ↔ m³) | Absent from 6e (only cm³). Official in 5e: « Connaitre et convertir des unités usuelles (volume et capacité) » (C4:754) | 2008 6e (« Savoir que 1 L = 1 dm3 »); 2016 (reperes_c3 6e) | Besançon (« Les autres unités de volume disparaissent », « pas de lien entre volume et contenance : 1 L = 1 dm³ »); Monka 6e « Utiliser le litre dans un problème » (content not opened) | occasional | [read] / [inferred] for Monka |
| Tracer à l’équerre la perpendiculaire et la parallèle à une droite passant par un point | Absent from 6e (CM1/CM2: « Reconnaître et utiliser la notion de perpendicularité », C3:1336, C3:1404) | 2008 6e; 2016 (CM2 and 6e) | Bordeaux: « les constructions de perpendiculaires et parallèles sont avancés aux deux premières années du cycle »; still in 6e: iParcours 6e 2025 chapter « G2. Droites parallèles et perpendiculaires »; Monka 6e « Parallèles et perpendiculaires (Rappels) »; Bordeaux académie 6e progression 2025 « Tracer des droites parallèles et des droites perpendiculaires » <https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2025/07/Progression_6eme_2025_2.pdf> | very common | [read] |
| Raisonner avec les propriétés des droites (deux perpendiculaires à une même droite sont parallèles, etc.) | Absent from 6e as an objective (CM work) | 2016 (reperes_c3 6e: « utilisent les propriétés relatives aux droites parallèles ou perpendiculaires ») | Bordeaux fiche « Raisonnement en lien avec les propriétés des droites » disappears; Bordeaux transition page asks 6e teachers to do it during the transition: « faire vivre en particulier la propriété qui dit que si deux droites sont perpendiculaires à la même troisième droite, alors elles sont parallèles » <https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/?p=10957>; Bordeaux progression « Reconnaître et utiliser les notions de perpendicularité et de parallélisme (reprise de CM1 et CM2) » | common (at least through 2026-2027) | [read] |
| Déterminer la distance d’un point à une droite (plus court chemin) | Absent from 6e (only distance between two points, C3:1489–1491) and from 5e 2026 | 2016 (attendus 6e l. 677, 715) | Bordeaux fiche (« Distance d’un point à une droite » disappears); Besançon (same) | occasional (no current trace) | [read] |
| Connaître les propriétés des quadrilatères particuliers (côtés, angles, diagonales) et construire carré, rectangle, losange | Absent from 6e (only automatism « Il reconnaît un carré, un rectangle, un triangle », C3:1481; naming in CM, C3:1339, C3:1408). Official in 5e: « Définir les parallélogrammes particuliers » (C4:823) | 2008 6e (« propriétés relatives aux côtés, aux angles, aux diagonales pour le rectangle, le carré et le losange »); 2016 | Bordeaux (« Les quadrilatères particuliers […] ne feront plus l’objet d’un travail spécifique, pas plus que le parallélogramme »); still taught: Monka 6e « Quadrilatères (Rappels) »: « Construire un losange », « Construire un rectangle » | common | [read] |
| Construire le patron d’un pavé droit et représenter un solide en perspective cavalière | 6e: only « Voir dans l’espace des assemblages de cubes » (C3:1553); « Reconnaître un patron d’un cube » is CM (C3:1374, C3:1438). Official in 5e (C4:749–751) | 2008 6e (parallélépipède: patrons, perspective); 2016 (reperes_c3 6e « réalisent des patrons de pavés droits ») | Bordeaux (patrons and perspective advanced to CM « sauf pour le patron d’un cube »); still taught: Monka 6e « Dessiner en perspective », « Fabriquer un patron d’un pavé droit »; iParcours 6e 2025 G7 « Caractériser des solides et des patrons »; Myriade 6e 2025 « Représenter des solides dans l’espace » | very common | [read] (Myriade via fetch relay) |
| Construire un diagramme en barres / en bâtons ou un diagramme circulaire | 6e: read only (« L’élève sait lire un tableau, un diagramme en barres, un diagramme circulaire ou une courbe », C3:1679); build only a table (C3:1687). Official in 5e (C4:996) | 2008 6e (diagrammes circulaires*); 2016 (reperes_c3 6e: « construisent des représentations de données sous la forme de diagrammes circulaires ») | Besançon « Il n’y a plus de constructions de diagrammes en barres, en bâtons ou des graphiques », « Pas de construction de diagrammes circulaires »; still taught: Bordeaux académie progression « Construire un diagramme en bâtons à partir d’un sondage de classe »; iParcours 6e 2025 D1 « Produire et interpréter un diagramme »; Monka 6e « Construire un graphique »; Myriade 6e 2025 resource « TP 1 – Diagrammes circulaires – Fichier tableur » | very common | [read] |
| Utiliser le coefficient de proportionnalité | Absent from 6e. Livret d’accompagnement 6e 2026 (local `24_…`): « Le coefficient de proportionnalité n’est pas défini »; official in 5e (C4:1129) | 2008 6e; 2016 (attendus 6e l. 163, 232) | Bordeaux fiche (« Le coefficient de proportionnalité n’est pas défini ni utilisé »); Besançon (« Pas le mot coefficient de proportionnalité ») | common (habit of pre-2025 teaching; not confirmed in a current progression) | [read] for status / [inferred] for practice |
| Calculer une quatrième proportionnelle par le produit en croix | Explicitly excluded in 6e: « la technique du « produit en croix » n’est pas enseignée » (C3:1781; CM2 C3:1757). Official in 4e: « Déterminer une quatrième proportionnelle. » (C4:1157) | 2008 5e (« déterminer une quatrième proportionnelle ») | Programme and livret 6e 2026 (« n’est pas au programme »); the repeated ban is itself a sign of the habit | occasional (no current source shows it taught in 6e) | [read] for status / [inferred] for practice |
| Agrandir ou réduire une figure | Absent from 6e and from the whole 2026 cycle 4 text (no « agrandissement ») | 2016 (attendus 6e l. 236–239, 651) | Bordeaux fiche (« Agrandissements et réductions » disappear); still taught: Monka 6e « Agrandir ou réduire une figure » | occasional | [read] |
| Résoudre des problèmes de vitesse constante (distance, durée) | Absent from 6e (no « vitesse » in C3). Official in 5e: « coefficient de proportionnalité dans des contextes concrets (prix unitaire, vitesse moyenne, échelle, etc.) » (C4:1129) | 2016 (attendus 6e l. 450, 492) | Besançon: « Pas de vitesse », and, column « Ajustements »: « En 6e, on fait actuellement : […] proportionnalité, vitesse, échelle, % […] → on continue encore 2 ans et après » | common | [read] |
| Connaître et utiliser l’inégalité triangulaire | Only implicit: « À l’aide du compas, l’élève remarque que la donnée de trois longueurs ne permet pas toujours de construire un triangle » (C3:1518–1520); absent from the 2026 cycle 4 text | 2008 5e; 2016 5e | Bordeaux académie 6e progression 2025: « Connaître et utiliser l’inégalité triangulaire, l’égalité étant réalisée seulement en cas d’alignement »; Besançon: « Observation de l’inégalité triangulaire mais pas de travail spécifique dessus » | common | [read] |
| Construire une figure avec un logiciel de géométrie dynamique (par l’élève) | No longer required of the pupil (no « géométrie dynamique » in C3) | 2008 6e (« Construire une figure simple à l’aide d’un logiciel de géométrie dynamique »); 2016 | Bordeaux (« L’utilisation d’un logiciel de géométrie dynamique par les élèves n’est plus exigée »); still in iParcours 6e 2025 G3 « Effectuer des constructions en géométrie dynamique »; Transmath 6e 2025 ships GeoGebra exercise files <https://transmath-college.nathan.fr/manuel-transmath-6e-2025/assets/list> | common | [read] |
| Construire à la règle et au compas des polygones réguliers (hexagone, pentagone…) | Absent from 6e (CM2 only names « pentagone et hexagone », C3:1408) | teacher practice | Monka 6e « Triangle équilatéral et carré à la règle et au compas », « Pentagone et hexagone à la règle et au compas » | occasional | [read] |

Points checked and **dropped because official in 6e**: médiatrice, bissectrice, cercle circonscrit, somme des angles,
constructions de triangles (3 cases, via the Eduscol examples `23_…`), symétrie axiale, périmètre du cercle,
conversions d’aire m²/dm²/cm², pourcentages, probabilités, durées (« Convertir des durées », C3:1302–1304), échelles
(C3:1797), arrondis, nombre mixte, addition/soustraction de fractions.

### What the 2025 programme moved out of 6e and into it, as teachers describe it

Out (académies of Bordeaux and Besançon, [read]): perpendiculars/parallels and their reasoning, particular
quadrilaterals and the parallelogram, patterns and perspective except the cube's net (all pushed back to CM1/CM2); the
area formulas of the triangle and the disc, volume formulas and every volume unit but cm³ (pushed to 5e, where the 2026
text now places them: C4:753–755, C4:798); divisibility by 3 and 9, operator priority without brackets (to 5e,
C4:442–445); division by a two-digit divisor; the coefficient of proportionality, speed, enlargement/reduction; drawing
bar and pie charts (to 5e, C4:996); the pupil's own use of dynamic geometry. In: probabilities, pre-algebra (bar models,
growing patterns), fractions much heavier (compare, order, add any denominators, fraction × integer, invent problems),
angles (vocabulary, sum of angles, bisector), perpendicular bisector property and circumcircle, graphic scales, the
history strand, a programming strand. Bordeaux's transition page tells 6e teachers that in 2025-2026 and 2026-2027 their
pupils met the old CM programme (so some Grandeurs-et-mesures points are already known) and that they must still give
construction work on perpendiculars/parallels. Besançon writes that 6e teachers will keep their usual problem types
(« vitesse, échelle, % ») « encore 2 ans et après ».

### Tables of contents read (6e, 2025 editions)

- **iParcours 6e 2025** (Génération 5), full sommaire [read],
  <https://www.generation5.fr/img/produits/479/sommaire-cahier-manuel-iparcours-maths-6e-2025.pdf>: N1 Nombres
  entiers (… multiples et diviseurs, critères de divisibilité, autres numérations) · N2 Fractions · N3 Nombres décimaux ·
  N4 Opérations sur les décimaux · N5 Fractions : comparaison et opérations (réduire au même dénominateur, + −, fraction ×
  entier, appliquer un pourcentage) · N6 Algèbre · G1 Distances et cercles · G2 Droites parallèles et perpendiculaires
  (… construire la médiatrice) · G3 Angles (… constructions en géométrie dynamique) · G4 Symétrie · G5 Construction de
  triangles · G6 Propriétés des triangles · G7 Espace (solides et patrons, assemblages de cubes, volumes) · M1 Aires et
  périmètres (carré, rectangle, cercle) · M2 Heures et durées (… calendriers) · D1 Gestion de données (« Produire et
  interpréter un diagramme ») · D2 Probabilités · D3 Proportionnalité (échelles) · D4 Initiation à la pensée informatique.
- **Myriade 6e 2025** (Bordas), objectives, through a fetch tool that relays the page [read, relayed],
  <https://myriade.editions-bordas.fr/9782047403624>: 1 Nombres entiers et décimaux · 2 Addition, soustraction,
  multiplication et problèmes · 3 Division et problèmes (… « Calculer avec des durées ») · 4 Fractions · 5
  Proportionnalité · 6 Gestion de données et probabilités · 7 Distances : cercle, disque et médiatrice · 8 Angles et
  bissectrices · 9 Triangles · 10 Symétrie axiale · 11 Périmètres et aires · 12 Solides et volumes · 13 Initiation à la
  pensée informatique (truncated). Close to the official text.
- **Sésamath Cahier 6e 2025**, chapter titles only [read, relayed],
  <https://manuel.sesamath.net/numerique/index.php?ouvrage=cm6_2025&page_gauche=2>: Nombres entiers et décimaux ·
  Fractions · Algèbre · Longueurs, masses, contenances · Aires · Volumes · Durées · Configurations planes · Espace ·
  Gestion des données · Probabilités · Proportionnalité · Initiation informatique. Follows the official text.
- **Maths et tiques, 6e** (Y. Monka's teacher site, « conforme au programme en vigueur 2025 ») [read],
  <https://www.maths-et-tiques.fr/index.php/cours-maths/cours-de-maths-niveau-sixieme>: Nombres entiers et décimaux ·
  Addition, soustraction, multiplication (priorités) · Division, durées · Fractions · Calcul mental (distributivité) ·
  Proportionnalité · Pourcentages · Gestion de données, probabilités · Parallèles et perpendiculaires (Rappels) ·
  Distances et cercles · Angles · Triangles · Quadrilatères (Rappels) · Symétrie axiale · Périmètres · Aires · Solides et
  volumes. Not a textbook, but the most-used teacher site; the « Rappels » chapters are the clearest current sign of
  CM content still taught in 6e.
- **Transmath 6e 2025** (Nathan): only the list of digital resources was readable (chapters 1–7 numbers, 8 grandeurs,
  9–… geometry; no titles) <https://transmath-college.nathan.fr/manuel-transmath-6e-2025/assets/list>.

### 6e — what I could not establish

Chapter lists of Le Livre Scolaire 6e 2025, Kiwi, Mission Indigo, Delta, Dimensions, Maths Monde, Transmath (titles),
Maths et tiques/Magnard 6e 2025 (no « Zoom sur les programmes » 6e file found); any teacher forum thread (none found on
les-mathematiques.net or elsewhere); how widely the produit en croix or the coefficient survive in real 6e classes; the
original 2015 BO text (only its 2019 companions were read). « How common » rests on 5–7 current sources, not a survey.

---

## 5e (cycle 4 programme of 2026)

### Table — unofficial points in 5e

| Point (capability) | Status in the current official text | Where it came from | Evidence | How common | Tag |
|---|---|---|---|---|---|
| Connaître les nombres premiers (inférieurs à 30) | Only a « prolongement possible »: « Notion de nombre premier et développements sur ce thème » (C4:449); in no year's objectives | 2016 5e (att5: « Il détermine les nombres premiers inférieurs ou égaux à 30 ») | Bordeaux annotated 5e programme lists it among « les suppressions » <https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2026/07/Le-programme-de-5e.pdf>; Reims IPR deck: primes, decomposition and divisibility problems « disparaissent complètement du programme de cycle 4 » <https://mathematiquesreims.fr/wp-content/uploads/2026/05/Diaporama-de-presentation-du-programme-de-cycle-4.pdf>; Magnard 5e 2026 removed « Définition d’un nombre premier » <https://www.magnard.fr/sites/default/files/2026-04/Zoom%20sur%20les%20programmes%20Maths%20et%20tiques%205e%202026.pdf>; still taught: Myriade 5e 2026 ch. 2 « Utiliser des multiples, diviseurs communs et nombres premiers » with a TP « Test de primalité sur tableur » <https://myriade.editions-bordas.fr/9782047409466> | common | [read] (Myriade relayed) |
| Décomposer un entier en produit de facteurs premiers | Absent from 5e. Only a 3e automatism: « Factoriser un nombre entier positif : 60 = 2² × 3 × 5. » (C4:670) | 2016 5e (att5) | Bordeaux annotated programme (suppression); Magnard (« Décomposition d’un nombre en facteur premier » removed); Reims (says it disappears from cycle 4 — contradicted by C4:670) | occasional | [read] |
| Trouver des diviseurs communs à deux entiers (problèmes d’engrenages, de rangements) | Absent from cycle 4 2026 (Reims: divisibility problems « engrenages, conjonction de phénomènes » disappear) | 2016 5e (att5 « problèmes faisant intervenir les notions de multiple, de diviseur, de quotient et de reste ») | Myriade 5e 2026 « Utiliser des multiples, diviseurs communs » | occasional | [read] |
| Simplifier une fraction (rendre une fraction irréductible) | Absent from 5e (5e automatism only « Reconnaitre des fractions égales », C4:474–476). Official in 4e: « Simplifier une fraction. » (C4:574) and 3e automatism (C4:671) | 2016 5e (att5 « simplification ou mise au même dénominateur ») | Magnard 5e 2026 removed « Simplification des fractions »; still taught: Monka 5e « Écrire plus simplement une fraction (non exigible) » <https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-cinquieme>; Myriade 5e 2026 « Utiliser des fractions égales pour comparer ou diviser » (wording only) | common | [read] / [inferred] for Myriade |
| Multiplier deux fractions | Absent from 5e. Official in 4e: « Calculer le produit de nombres rationnels. » (C4:577) | 2008 5e (« *Effectuer le produit de deux nombres écrits sous forme fractionnaire ») | 2008 text only | occasional (no current trace) | [read] for origin |
| Calculer des durées et des horaires; convertir des durées (h min ↔ h décimales) | Absent from the whole 2026 cycle 4 text (no « durée », « horaire », « heure », « minute »). In 6e (C3:1302–1304) | 2008 5e (« Calculer des durées, des horaires »); 2016 5e (att5) | Bordeaux annotated programme: « Effectuer des calculs de durées et d’horaires. Vu au cycle 3 », « Convertir des durées. Vu au cycle 3 » (suppressions); Reims: « Durées et horaires : […] déplacées au cycle 3 »; Nancy-Metz webinar claims durées remain in « Nombres et calculs (automatismes et RDP) » — not found in the text <https://sites.ac-nancy-metz.fr/mathematiques/wp-content/uploads/Webinaire-Programmes-Cycle-4-Focus-5°.pdf>; still taught: Monka 5e « Convertir les unités de temps (1), (2) », « Utiliser les durées » (in the proportionality chapter, next to speed) | common | [read] |
| Connaître et utiliser l’inégalité triangulaire (constructibilité d’un triangle) | Absent from the whole 2026 cycle 4 text; only implicit in 6e (C3:1518–1520) | 2008 5e (« Connaître et utiliser l’inégalité triangulaire »); 2016 5e (reperes_c4_col5e) | Reims: « L’inégalité triangulaire n’est plus présente au programme de cycle 4 »; Bordeaux annotated programme (suppression « Faire le lien entre l’inégalité triangulaire et la construction de triangles »); Magnard removed it; Montpellier synoptic table lists it as deleted [snippet: the PDF is image-only] <https://pedagogie.ac-montpellier.fr/sites/default/files/2026-07/Tableau_Synoptique_Programme_5e_1.pdf>; still taught: site2wouf 5e progression « Programme 2026 », ch. 9: « Prolongement : l’inégalité triangulaire (« ce triangle est-il constructible ? ») » <https://site2wouf.fr/coll/progressions/prog5eme.pdf> | common | [read] |
| Partager une quantité selon un ratio | Absent from 5e. 4e: « Comparer deux nombres ou deux grandeurs à l’aide de leur rapport ou ratio » (C4:1155–1156); 3e automatism « Partager une masse en trois parts selon un certain ratio » (C4:1174) | 2016 5e (att5 « Il partage une quantité en deux ou trois parts selon un ratio donné ») | Nancy-Metz « Disparition de la notion de ratio »; Reims « disparition en cinquième de la notion de ratio »; Bordeaux annotated (suppression); Magnard removed « Ratio » | occasional | [read] |
| Appliquer une augmentation ou une diminution en pourcentage | Absent from 5e. 4e: « Rendre compte d’une augmentation ou une diminution exprimée en pourcentages au moyen d’un coefficient multiplicateur » (C4:1159) | former 5e textbooks | Magnard 5e 2026 removed « Augmentation ou diminution avec des pourcentages » (so its former 5e edition had it) | occasional | [read] |
| Calculer une moyenne pondérée | Absent from 5e (« moyenne simple », C4:999). 4e (C4:1034) | former 5e textbooks; 2016 att5 « moyenne d’une série » (not specified) | Magnard removed « Moyenne pondérée » from its 5e; Nancy-Metz « moyenne simple en 5° - moyenne pondérée […] en 4° » | occasional | [read] |
| Regrouper des données en classes et lire/construire un histogramme | Absent from the whole 2026 cycle 4 text (no « histogramme ») | 2008 5e (« Regrouper des données en classes d’égale amplitude », histogramme) | Bordeaux annotated programme shows « (diagramme en barres, diagramme circulaire, histogramme) » as the old wording (suppression) | occasional | [read] |
| Construire l’image d’une figure par symétrie centrale (point, segment, droite, cercle) | Only implicit in 5e: « Définir le demi-tour, ou symétrie centrale. Connaitre les propriétés du demi-tour. » (C4:768–769); explicit only as a 4e automatism: « Construire le symétrique d’un point par demi-tour. » (C4:830) | 2008 5e; 2016 5e (att5 « Il transforme une figure par symétrie centrale ») | Reims: « Le programme ne demande pas de construire des figures symétriques »; still taught: Monka 5e « Construire l’image d’un point / d’une figure par symétrie centrale (1)…(4) »; Myriade 5e 2026 ch. 8 « Reconnaître et construire une symétrie centrale » | very common | [read] |
| Déterminer le centre de symétrie (ou les axes) d’une figure | Absent from 5e (no « centre de symétrie ») | 2008 5e (« Figures simples ayant un centre de symétrie ») | Monka 5e « Déterminer un centre ou un axe de symétrie » | common | [read] |
| Identifier des symétries dans des frises, des pavages, des rosaces | Only a « prolongement possible »: « Rosaces et pavages dans l’art du Moyen Âge. » (C4:771) | 2016 5e (att5, reperes_c4_col5e) | Reims (« simplement évoquée dans les Prolongements possibles »); Bordeaux annotated (suppression); Monka 5e activity « Construire des pavages à l’aide d’une enveloppe » | occasional | [read] |
| Calculer la distance entre deux points d’abscisses données sur une droite graduée | Absent (5e defines « l’opposé et la valeur absolue », C4:460, but not this distance) | 2008 5e | 2008 text; Reims: « On parlera de « valeur absolue » plutôt que de « distance à zéro » » | occasional | [read] for origin |
| Calculer l’aire latérale d’un cylindre ou l’aire totale d’un solide | Absent from 5e | 2008 5e (« Calculer l’aire […] d’un solide, par décomposition ») | Monka 5e « Calculer l’aire latérale d’un cylindre (non exigible) » | occasional | [read] |
| Calculer le volume d’un assemblage de solides | Absent from 5e (only single solids, C4:753–755) | 2016 5e (att5 « Il calcule le volume d’un assemblage de ces solides ») | Reims: « Pas de calculs d’assemblages de solides demandés en cinquième (anciens Attendus de cinquième) »; Monka 5e « Calculer un volume avec un cylindre » (composite?) | occasional | [read] / [inferred] for Monka |
| Écrire des instructions conditionnelles (« si … alors ») dans un programme | Absent from 5e (only « boucle inconditionnelle », C4:1219). 4e: « Écrire des instructions conditionnelles. » (C4:1230) | 2016 5e (att5 niveau 1: « instructions conditionnelles et/ou la boucle ») | Bordeaux annotated (suppression « Utiliser des instructions conditionnelles ») | occasional | [read] |
| Écrire des scripts déclenchés par un événement ou fonctionnant en parallèle (jeux) | Absent from the whole 2026 cycle 4 text | 2016 (att5 niveaux 2–3) | Reims: « Disparition de « l’écriture de programmes déclenchés par des événements extérieurs » […] « plusieurs scripts fonctionnant en parallèle » » | occasional | [read] |
| Calculer une quatrième proportionnelle par le produit en croix | Absent from 5e (5e: linearity, unit, coefficient, C4:1111–1129). 4e: « Déterminer une quatrième proportionnelle. » (C4:1157) | 2008 5e (« déterminer une quatrième proportionnelle ») | Monka 5e « Appliquer la proportionnalité (4 méthodes) » (methods not opened) | common (habit; not confirmed) | [inferred] |
| Reproduire un angle au compas | Absent | 2008 5e (« Sur papier uni, reproduire un angle au compas ») | 2008 text only | occasional (no current trace) | [read] for origin |

Points checked and **dropped because official in 5e** (2026): priorités, distributivité, critères par 3 et 9, division
par un décimal, relatifs (addition, soustraction, repérage, valeur absolue), comparaison et addition de fractions,
puissances (carré, cube), tester une égalité, équations ax = c et x + b = c, alternes-internes/correspondants, somme des
angles (démontrée), médiatrices, cercle circonscrit, hauteurs, médianes, aires du triangle, du parallélogramme et du
disque, volumes du pavé, du prisme et du cylindre, patron du cylindre (C4:750–751 — Magnard removed it anyway),
parallélogrammes, effectifs/fréquences/moyenne simple, probabilités, échelle, vitesse moyenne, pourcentages.

### What the 2026 programme moved out of 5e and into it, as teachers describe it

Out (Reims, Bordeaux, Nancy-Metz, Magnard, [read]): primes, decomposition, the divisibility problems; simplifying
fractions (to 4e); durations (back to cycle 3); the triangle inequality (gone from cycle 4); ratio (to 4e « sans
institutionnalisation »); percentage increase/decrease and weighted mean (4e); histograms; constructing centrally
symmetric figures as an objective; frieze/tiling symmetries (only a « prolongement »); volumes of assemblies;
conditional instructions (4e) and event/parallel scripts. In: powers (square, cube, squares to 12²), counter-example,
the letter as unknown and equations ax = c, x + b = c, the proof of the angle sum, medians (with the equal-area proof)
and concurrent altitudes, quadrilaterals defined from the parallelogram, cube/pavé volumes and volume units (from 6e),
graphic characterisation of proportionality, « en fonction de », vitesse moyenne, choosing a representation, an
automatisms rubric, history « prolongements ». Teachers quoted in the press find the text « plus ambitieux, avec
beaucoup d’ajouts et peu de retraits » [snippet: journaldunet / digischool results, page not opened].

### Tables of contents read (5e, 2026 editions)

- **Myriade 5e 2026** (Bordas), objectives [read, relayed; page truncated after ch. 10],
  <https://myriade.editions-bordas.fr/9782047409466>: 1 Priorité des opérations (parenthèses, distributivité,
  puissances) · 2 Arithmétique (multiples ou diviseurs; « multiples, diviseurs communs et nombres premiers ») · 3 Nombres
  relatifs · 4 Nombres rationnels (« fractions égales pour comparer ou diviser », + −, problèmes) · 5 Calcul littéral
  (expression, tester une égalité, équation, factoriser/réduire/développer, démontrer une conjecture) · 6
  Proportionnalité (pourcentage, « en fonction de », graphique) · 7 Statistiques et probabilités · 8 Symétrie centrale ·
  9 Angles et parallélisme · 10 Triangles (« Raisonner pour construire des triangles », rest not visible).
- **Sésamath Cahier 5e 2026**, chapter titles only [read, relayed],
  <https://manuel.sesamath.net/numerique/index.php?ouvrage=cm5_2026&page_gauche=2>: Opérations · Nombres relatifs ·
  Fractions · Puissances · Calcul littéral · Repérages · Transformations géométriques · Angles · Triangles ·
  Parallélogrammes · Représentation de l’espace · Statistiques · Probabilités · Proportionnalité · Fonctions · La pensée
  informatique. Mirrors the official text.
- **Maths et tiques 5e 2026** (Magnard), not the sommaire but the publisher's list of chapter changes [read]
  (URL above): additions — ch. 2 Fractions, ch. 3 Divisibilité (division par un décimal), ch. 5 Calcul littéral et
  équations, ch. 6 Proportionnalité et graphiques, ch. 7 Statistiques et probabilités, ch. 8 Angles et triangles, ch. 10
  Parallélogrammes, ch. 12 Solides et volumes, ch. 13 Algorithmes et programmation (new); removals — listed in the table
  above (simplification, nombre premier, décomposition, ratio, % evolution, moyenne pondérée, inégalité triangulaire,
  périmètres, patron du cylindre).
- **Maths et tiques, 5e** (teacher site, already updated: carré/cube, contre-exemple, équations) [read] (URL above):
  Règles de calcul · Fractions · Divisibilité · Calculs avec les nombres relatifs · Calcul littéral · Équations ·
  Proportionnalité (with durées) · Statistiques et probabilités · Nombres relatifs et repérage · Triangles · Angles ·
  Symétries · Parallélogrammes · Aires · Solides et volumes · Scratch.
- **site2wouf « Progression de 5ème — Programme 2026 »** (teacher site) [read] (URL above): 15 chapters in 5 periods,
  built from the official objectives, with the triangle inequality as the only declared extra.
- **Transmath 5e 2026** (Nathan): only the theme split was readable (ch. 1–6 Nombres et calculs, 7–10 Espace et
  géométrie, 11–12 Données et probabilités, 13–14 Proportionnalité, fonctions), no titles
  <https://transmath-college.nathan.fr/9782095066055>.

### 5e — what I could not establish

Full chapter lists of Transmath, Le Livre Scolaire, Kiwi, Mission Indigo, Delta, Dimensions, iParcours 5e 2026 (no 2026
iParcours 5e found); the end of Myriade 5e's list (truncated page); the text of the Montpellier synoptic table
(image-only PDF; the claim rests on a search snippet); the Normandie IPR deck (download refused); whether teachers keep
the produit en croix in 5e (only inferred); teacher forum reactions. The Nancy-Metz statement that durations stay in
cycle 4 automatisms conflicts with the extracted text (no occurrence) and with Reims — I followed the text.

---

## Notes for the net

- The strongest « extras » (several current sources each): 6e — parallèles/perpendiculaires, patron du pavé et
  perspective, construction de diagrammes, inégalité triangulaire (académie de Bordeaux progression), priorités, vitesse;
  5e — construction en symétrie centrale, nombres premiers (Myriade), simplification (Monka, « non exigible »), durées,
  inégalité triangulaire (site2wouf).
- Several 6e « extras » are simply the next grade's official points taught early (priorités, critères 3/9, aires du
  triangle et du disque, volumes, diagrammes, coefficient → all official in 5e 2026); several 5e « extras » are 4e points
  of the 2026 text (simplification, ratio, % evolution, moyenne pondérée, conditionnelles, quatrième proportionnelle).
  The net can link each extra to the grade where it becomes official.
- Truly orphaned in the new texts (nowhere in 6e 2025 nor in cycle 4 2026): inégalité triangulaire as an objective,
  durées in cycle 4, histogramme, distance d’un point à une droite, agrandissement-réduction, frises/pavages (only
  prolongement), centre de symétrie, scripts événementiels.
