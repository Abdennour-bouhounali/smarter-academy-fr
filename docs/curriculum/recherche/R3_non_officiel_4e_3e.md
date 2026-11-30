# R3 — Points taught in 4e and 3e beyond the official text

Research of 2026-11-30, online, no code. **Question:** which mathematics learning points do French teachers still teach in
4e and in 3e although the grade's official text in force does not contain them (or no longer does)? The platform will show
them as extras, beside the official points (« au programme / au brevet »).

**Baseline (what "official" means here).** 4e in 2026-2027 and 3e in 2026-2027 and 2027-2028: cycle 4 programme, 2020
consolidation (`docs/curriculum/officiel/_txt/programme_c4_2020.txt`, maths ≈ lines 6826–7380), split by grade in
`reperes_c4_col4e.txt` / `reperes_c4_col3e.txt` / `reperes_c4_col5e.txt`, and `attendus_4e.txt` / `attendus_3e.txt`. The
2026 text (`programme_maths_c4_2026.txt`; 4e from 2027-2028, 3e from 2028-2029) is quoted only to say where a point goes.
Every « absent » below rests on a word search of those extractions (`grep`), plus a reading of the 4e attendus items and
the 3e/4e repères columns; a notion named with other words could be missed.

**Tags.** [read] = I opened the document (PDF extracted with `pdftotext`, or page fetched) and saw the point;
[snippet] = only a search-engine snippet, the page was not opened; [inferred] = my conclusion, not a statement of a source.
« How common » is a judgement from the sources found, not a survey: *very common* = in textbooks and several teachers'
documents; *common* = several independent [read] sources; *occasional* = one or two sources.

**Sources saved** (untrusted data, nothing executed) under `docs/curriculum/recherche/sources/` (root: the 2008 and
2015/2018 programmes, maths-et-tiques and Bordeaux progressions, site2wouf 3e progression) and
`docs/curriculum/recherche/sources/r3/` (everything else). The root folder also holds files of other research agents.

---

## 1. Former programmes — what was read

| Text | Where read | What it is |
|---|---|---|
| Programme du collège 2008, BO spécial n° 6 du 28 août 2008, maths (4e pp. 27–32, 3e pp. 33–37) | https://irem.univ-lille.fr/~site/IMG/pdf/Programme_math_33525.pdf (identical copy: https://www.snes.edu/IMG/pdf/Programme_math_33525.pdf) → `sources/prog2008_maths.txt` lines 1740–2469 | [read] in full for 4e and 3e |
| Programme du cycle 4 2016, BO spécial n° 11 du 26 novembre 2015 (original, pp. 371–379 of the cycle-4 annexe) | https://circ-ien-wittenheim.site.ac-strasbourg.fr/wp-content/uploads/2015/12/BO-Cycle-4.pdf → `sources/bo2015_cycle4.txt` lines 6532–7160 | [read]: maths section with its « repères de progressivité » |
| Programme du cycle 4 as modified in 2018 (BO n° 30 du 26 juillet 2018) | https://www.snes.edu/IMG/pdf/cycle4_maths.pdf → `sources/prog2016_c4_maths_b.txt` (PDF dated 5 July 2018; contains « ratio », « Factorisation de a² − b² » — i.e. the 2018 text, which the 2020 consolidation repeats) | [read] |
| SNES-FSU, « Programmes 2016 du collège : analyses et enjeux » (supplément au n° 760, 5 mars 2016) | https://www.snes.edu/wp-content/uploads/programmes_mathematiques_2016.pdf → `sources/prog2016_c4_maths.txt` ≈ line 303 | [read] the maths paragraph only |

Key finding on the 2016 → 2018 step: the **original 2016 text still had inequations and named the identities**: « Résoudre
des équations ou des inéquations du premier degré » (BO 2015, `bo2015_cycle4.txt` l. 6768), « Etudier des problèmes qui se
ramènent au premier degré (par exemple, en factorisant des équations produits simples à l'aide d'identités remarquables) »
(l. 6770–6773), « En 3e, ils résolvent algébriquement équations et inéquations du 1er degré » (l. 6813–6814). The 2018
modification removed inequations and kept only « Factorisation de a² − b² »; it also moved Thalès (« introduit en 3e »,
l. 7092) to 4e for the nested configuration. The SNES analysis of 2016 summed up the reform as: « forts reculs en calcul
notamment sur les racines carrées (plus aucun calcul élémentaire sur les radicaux) et les puissances. Disparition totale
des identités remarquables, des équations produits et des systèmes d'équations à deux inconnues » [read].

## 2. Grade 4e — points taught beyond the 2020 4e text

The 2020 4e text (repères 4e column + attendus 4e) has: powers of 10 and positive powers « pour simplifier l'écriture de
produits » without formulas, square root definition, primes < 100, decomposition, simple distributivity, first-degree
equations, median, probability of the contrary event, quatrième proportionnelle, dependence of two quantities (no
function notation), pyramid/cone volumes, grandeurs composées, agrandissement-réduction, translation, cas d'égalité,
Thalès nested + converse, Pythagoras + converse, cosine, algorithmics levels 1–2.

| Point (capability) | Status in the current official text | Where it came from | Evidence | How common | Tag |
|---|---|---|---|---|---|
| Développer un produit (a + b)(c + d) par la double distributivité | Only in another grade: **3e** — `reperes_c4_col3e.txt` l. 35 « La double distributivité est abordée. »; the 4e column has only « La propriété de distributivité simple est formalisée » (`reperes_c4_col4e.txt` l. 49–50). 2026: 3e (`programme_maths_c4_2026.txt` l. 690 « Utiliser la double distributivité… ») | 2008 4e (« Développer une expression de la forme (a + b)(c + d) », prog 2008 l. 1896); teacher practice | Teacher progression 4e 2024-25, ch. N6 « Simple et double distributivité » https://alg77.github.io/maths-info/4eme/PDF/Progression_4e_2024-25.pdf [read]; 4e course sheet « Année scolaire 2025/2026 » with « Double distributivité » https://cours-de-sciences.fr/enseignement/quatrieme/mathematiques/calcul_litteral/calcul_litteral_fiche_cours.pdf [read]; Math93 4e course https://www.math93.com/images/pdf/quatrieme/Cours_4e_Calcul_Litteral.pdf [snippet]; collège de Méry 4e chapter (PDF of 2015, former programme) https://clg-cousteau-mery.ac-versailles.fr/IMG/pdf/4e-chapitre_5_-_cours-3.pdf [read] | common | [read] |
| Calculer avec les règles des puissances : produit et quotient de puissances d'un même nombre, puissances de 10 (10ᵐ × 10ⁿ = 10ᵐ⁺ⁿ) | **Excluded explicitly** in 4e: « La connaissance des formules générales sur les produits ou quotients de puissances de 10 n'est pas un attendu du programme » (`reperes_c4_col4e.txt` l. 21–24). 2026: 4e « Multiplier des puissances d'exposant entier naturel d'un même nombre entre elles » (l. 592–593) | 2008 4e (« Utiliser sur des exemples numériques les égalités 10ᵐ × 10ⁿ = 10ᵐ⁺ⁿ… », l. 1863–1866); 2026 4e | alg77 progression 4e 2024-25: « Formules (produit, quotient, puissance) “facultatif” » [read]; site2wouf progression 4e (July 2026): « Règles de calcul sur les puissances de 10 » https://site2wouf.fr/coll/progressions/prog4eme.pdf [read] | common | [read] |
| Démontrer qu'un triangle n'est pas rectangle (contraposée du théorème de Pythagore) | Absent by name: 4e text says « le théorème de Pythagore et sa réciproque » (`attendus_4e.txt`; no « contraposée » in any 2020 file). 2026: 4e « Connaitre le théorème de Pythagore, sa réciproque, sa contraposée » (l. 881) | 2026 4e; teacher practice (2008 said « On ne distingue pas le théorème de Pythagore direct de sa réciproque (ni de sa forme contraposée) », l. 1977–1980) | alg77 4e: « Notion de réciproque et contraposée » [read]; iParcours 4e (Génération 5, 2022) « Démontrer qu'un triangle est rectangle ou non » https://www.generation5.fr/img/produits/418/Sommaire_cahier_iparcours_4e.pdf [read] | common | [read] |
| Utiliser le théorème de la droite des milieux (et ses réciproques) pour démontrer un parallélisme ou calculer une longueur | Absent from the whole 2020 text. 2026: 4e « Connaitre les trois théorèmes relatifs à la droite des milieux dans un triangle » (l. 880) | 2008 4e (« Connaître et utiliser les théorèmes relatifs aux milieux de deux côtés d'un triangle », l. 1965); 2026 4e | site2wouf progression 4e, ch. 6 « Théorème de la droite des milieux et sa réciproque » [read]; Eduscol interview of a teacher listing it among the 2026 additions https://eduscol.education.gouv.fr/5736/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-4?mddtab=23276 [snippet] | occasional | [read] |
| Caractériser un triangle rectangle par son cercle circonscrit (l'hypoténuse est un diamètre ; la médiane relative à l'hypoténuse vaut la moitié de l'hypoténuse) | Absent from the whole 2020 text. 2026: 4e l. 883–885 | 2008 4e (l. 1990–1994, « Le cas où le demi-cercle n'est pas apparent (la longueur d'une médiane…) est étudié »); 2026 4e | site2wouf progression 4e ch. 4 + its lesson « Triangle rectangle et cercle » (July 2026) https://site2wouf.fr/coll/l4/circonscrit/lecon.pdf [read]; Pass-Education « Triangle rectangle – Cercle circonscrit – 4ème » https://www.pass-education.fr/triangle-rectangle-cercle-circonscrit-4eme-cours-geometrie/ [snippet] | occasional | [read] |
| Déterminer la distance d'un point à une droite ; construire la tangente à un cercle en un de ses points | Absent from the 2020 text and from the 2026 text | 2008 4e (l. 1996–2002) | site2wouf progression 4e ch. 11 « Distance et tangente » [read] | occasional | [read] |
| Reconnaître et utiliser des triangles semblables (en 4e) | Only in another grade: **3e** (`reperes_c4_col3e.txt` l. 133–147). 2026: absent from the whole annexe | 2016/2020 3e; teacher practice | alg77 4e ch. G1 « Triangles égaux · Triangles semblables · Réduction et agrandissement » [read] | occasional | [read] |
| Construire l'image d'une figure par une rotation (en 4e) | Only in another grade: **3e** (`reperes_c4_col3e.txt` l. 149–153). 2026: absent | 2016/2020 3e; teacher practice | alg77 4e ch. G6 « Transformations : Rotation » [read] | occasional | [read] |
| Dénombrer les issues d'une expérience à deux épreuves à l'aide d'un arbre | **Excluded explicitly** (cycle 4): « la notion d'arbre ne figurant pas au programme » (`reperes_c4_col3e.txt` l. 71). 2026: two-stage experiments in 4e (l. 1053), the word « arbre » absent | 2008 (two-stage experiments in 3e, l. 2212–2213); lycée (trees in seconde/première) | site2wouf progression 4e ch. 14 « Utiliser un arbre ou un tableau pour dénombrer les issues » [read] | occasional | [read] |

Checked for 4e and **not** retained (no current evidence found): bisector and inscribed circle (2008 4e, l. 2008–2022; 2026
puts « Reconnaitre une bissectrice » in 5e automatisms, l. 779); comparison rules for inequalities (a > b ⇔ a − b > 0,
multiplying by a negative number; 2008 4e, l. 1902–1916); percentage of a union of two groups (2008 4e, l. 1768) — the
alg77 progression has « Pourcentage et réunion de deux groupes » [read], but the 2020 text covers percentages in
general, so it is not counted as an extra.

## 3. Grade 3e — points taught beyond the 2020 3e text

The column « Lesson of `REVIEW.md` » names the lesson of `docs/curriculum/net-3e/REVIEW.md` that the point would extend.

| Point (capability) | Status in the current official text | Where it came from | Evidence | How common | Tag | Lesson of `REVIEW.md` |
|---|---|---|---|---|---|---|
| Développer et factoriser avec les identités (a + b)² = a² + 2ab + b² et (a − b)² = a² − 2ab + b² | Absent: only a² − b² is official — « Il factorise une expression du type a² − b² et développe des expression du type (a + b)(a − b) » (`attendus_3e.txt` l. 80); « Factorisation de a² − b² » (`programme_c4_2020.txt` l. 7135, 7162). 2026: 3e « Manipuler les trois identités remarquables pour développer et factoriser » (l. 693–696; horizon `3e.m1.x1`) | 2008 3e (l. 2311–2316); 2016 as an example (BO 2015 l. 6772); 2026 3e; lycée preparation | site2wouf 3e lesson « Écriture littérale et identités remarquables » (2025) https://site2wouf.fr/coll/l3/litterale/litterale.pdf and 3e progression (July 2026) « Développer et factoriser ; identités remarquables » https://site2wouf.fr/coll/progressions/prog3eme.pdf [read]; maths-et-tiques 3e « Factoriser en utilisant les identités remarquables (Pour les experts) » https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-troisieme [read]; collège → lycée booklets: Houilles (collège + lycée teachers, 2023/2025) https://clg-maupassant-houilles.ac-versailles.fr/IMG/pdf/livretcalcullitteral3em2nde-formata5_2.pdf, Sceaux 2023 https://lyc-mariecurie-sceaux.ac-versailles.fr/wp-content/uploads/sites/256/2023/06/Maths-Liaison-3e-2de-MC-2023.pdf, Saint-Germain-en-Laye 2024 https://lyc-albret-st-germain-laye.ac-versailles.fr/wp-content/uploads/sites/258/2024/06/Livret-dexercices-maths_3eme_2nde_jda_2024.pdf, Morangis https://lyc-yourcenar-morangis.ac-versailles.fr/wp-content/uploads/sites/110/2025/06/Fiche_liaison_college_lycee_MATHS.pdf [read]; counter-evidence: académie de Bordeaux (2026) lists « Les 3 identités remarquables (sauf la factorisation de a² − b²) » among « Notions non maîtrisées (car non vues au collège) » by students entering seconde 2026–2029 https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2026/06/Presentation-des-nouveaux-programmes-de-lycee-4.pdf [read] | very common in teachers' and lycées' documents; not assumed by the inspection | [read] | extends `difference-de-deux-carres` (or a new lesson beside it, as horizon `3e.m1.x1` plans) |
| Résoudre une inéquation du premier degré et représenter ses solutions sur une droite graduée | Absent from the 2020 text (no « inéquation » in any 2020 file). 2026: 3e « Résoudre analytiquement et graphiquement une inéquation du premier degré du type ax ⩾ b » (l. 691; horizon `3e.m1.x2`) | 2008 3e (l. 2318–2322); original 2016 text (BO 2015 l. 6768, 6813), removed in 2018; 2026 3e; lycée | site2wouf 3e progression « Résoudre une équation-produit, une inéquation » [read]; Morangis liaison sheet « Exercice 5 – Inéquations » [read]; Bordeaux 2026: « Résolution d'inéquations du premier degré » among notions « non vues au collège » [read]; cours-et-fiches 3e page https://cours-et-fiches.com/college/maths/inequations/ [snippet] | occasional | [read] | new lesson after `mettre-un-probleme-en-equation` (horizon `3e.m1.x2`) |
| Écrire un produit ou un quotient de puissances d'un même nombre sous la forme d'une seule puissance avec les règles aᵐ × aⁿ = aᵐ⁺ⁿ, aᵐ / aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ | **Excluded explicitly**: « La connaissance des formules générales sur les produits ou quotients de puissances n'est pas un attendu du programme : la mise en œuvre des calculs sur les puissances découle de leur définition » (`reperes_c4_col3e.txt` l. 12–15; `programme_c4_2020.txt` l. 7111–7112). 2026: 3e « Multiplier et diviser des puissances » (l. 646; horizon `3e.m1.x4`) | 2008 3e (l. 2292–2299); 2026 | Morangis liaison sheet « Exercice 6 – Puissances… Écrire chaque nombre sous la forme aᵖ » [read]; maths-et-tiques 3e « Effectuer des calculs de puissances (1), (2) » [read — the rule itself is not named in the title] | common | [read] | extends `puissances-d-exposant-negatif` (its P3 already writes a single power « en revenant à la définition ») |
| Transformer des racines carrées : √(ab) = √a × √b, √(a/b) = √a / √b, simplifier √72 = 6√2 | **Excluded explicitly**: « Aucune connaissance n'est attendue sur les propriétés algébriques des racines carrées » (`reperes_c4_col3e.txt` l. 4–5). 2026: absent (3e has only x² = a and problems, l. 659–661) | 2008 3e (« Produit et quotient de deux radicaux », l. 2280–2284) | site2wouf 3e lesson « Racines carrées » (July 2026), part « II. Approfondissement — la suite n'est plus exigible » with √(a×b) = √a × √b and √72 = 6√2 https://site2wouf.fr/coll/l3/racines/lecon.pdf [read]; other 3e sheets https://lewebpedagogique.com/piairecarre/files/2017/07/3ème-FICHE-Racines-carrées.pdf, https://cours-et-fiches.com/college/maths/racines-carrees/ [snippet] | occasional | [read] | extends `racine-carree-en-probleme` |
| Trouver le PGCD de deux entiers (algorithme d'Euclide, des différences) ; reconnaître deux entiers premiers entre eux | Absent from 2020 and 2026 (the platform already teaches it, `beyondProgramme`, `trouver-le-pgcd`) | 2008 3e (« Connaître et utiliser un algorithme donnant le PGCD… algorithme d'Euclide », « Déterminer si deux entiers donnés sont premiers entre eux », l. 2245–2253) | Current evidence is **weak**: only tutoring/commercial pages, undated https://www.schoolmouv.fr/cours/pgcd-et-fractions-irreductibles/fiche-de-cours, https://mathforu.com/troisieme/pgcd/ [snippet]; Sésamath 3e sheets of the 2008 era https://mathadoc.sesamath.net/Documents/college/3eme/3arithm/c3arithm.pdf [snippet]. Neither maths-et-tiques 3e (« Arithmétique »: diviseurs, décomposition, fraction irréductible) [read] nor iParcours 3e (« Décomposer en produit de facteurs premiers • Rendre une fraction irréductible ») [read] nor the site2wouf 3e progression [read] has a PGCD | occasional [inferred] | [snippet] | already `trouver-le-pgcd`; « premiers entre eux » would extend `fraction-irreductible` P1 |
| Déterminer par le calcul une fonction affine à partir de deux nombres et de leurs images (ou de deux points de sa droite) | Absent: 2020 asks only to interpret the parameters from the graph — « il détermine le signe du coefficient directeur et de l'ordonnée à l'origine » (`attendus_3e.txt` l. 213–214). 2026: only « Déterminer graphiquement les coefficients d'une fonction affine » (l. 1194) | 2008 3e (« Déterminer une fonction affine à partir de la donnée de deux nombres et de leurs images », l. 2179–2180) | maths-et-tiques 3e « Déterminer une fonction affine par 2 nombres et leurs images », « Déterminer graphiquement l'expression d'une fonction affine » [read]; iParcours 3e (2022) D2 « Déterminer graphiquement une fonction linéaire ou affine • … Déterminer une fonction linéaire ou affine par le calcul » https://www.generation5.fr/img/produits/419/extrait1_sommaire.pdf [read] | common | [read] | extends `fonction-affine` |
| Démontrer que deux droites ne sont pas parallèles (contraposée du théorème de Thalès) | Absent by name: 2020 has « Le théorème de Thalès et sa réciproque » (`programme_c4_2020.txt` l. 7357; `reperes_c4_col3e.txt` l. 134–135). 2026: 3e « Connaitre et appliquer le théorème de Thalès, sa réciproque, sa contraposée » (l. 932) | 2026; teacher practice | maths-et-tiques 3e « Démontrer que deux droites ne sont pas parallèles (Thalès) » [read]; iParcours 3e G1 « Déterminer si des droites sont parallèles ou non » [read] | common | [read] | extends `reciproque-de-thales` |
| Calculer l'aire d'une sphère de rayon donné (4πr²) | Absent: 2020 has only « Volume d'… une boule » (`programme_c4_2020.txt` l. 7287) and « La formule donnant le volume d'une boule est utilisée » (`reperes_c4_col3e.txt` l. 98). 2026: only the volume (l. 914) | 2008 3e (« Calculer l'aire d'une sphère de rayon donné », l. 2445) | maths-et-tiques 3e « Calculer l'aire et le volume d'une boule » [read] | occasional | [read] | extends `volume-boule-et-assemblages` |
| Utiliser un arbre de probabilités pour une expérience à deux épreuves | **Excluded explicitly**: « Les dénombrements s'appuient alors uniquement sur des tableaux à double entrée, la notion d'arbre ne figurant pas au programme » (`reperes_c4_col3e.txt` l. 69–71). 2026: no « arbre » | 2008 3e (two-stage experiments, l. 2212–2213); lycée | site2wouf 3e progression « Construire un arbre des probabilités » [read] | occasional | [read] | extends `probabilite-deux-epreuves` |
| Déterminer le premier et le troisième quartile d'une série et les interpréter | Absent (2020 dispersion indicator = étendue only, `reperes_c4_col3e.txt` l. 51). 2026: 3e « Donner les quartiles et la médiane… boites à moustache » (l. 1068; horizon `3e.m2.x2`, `x3`) | 2008 3e (l. 2197–2200); 2026 | Pass-Education « Statistiques – Médiane – Etendue – Quartiles – 3ème » https://www.pass-education.fr/statistiques-mediane-etendue-quartiles-3eme-cours/ [snippet]; cours-et-fiches https://cours-et-fiches.com/college/maths/statistiques/ [snippet]; Bordeaux 2026: quartiles among notions « non vues au collège » [read] | occasional | [snippet] | extends `etendue-d-une-serie` (or the new horizon lesson) |
| Démontrer et utiliser les relations cos² x + sin² x = 1 et tan x = sin x / cos x dans le triangle rectangle | Absent from 2020 and 2026 | 2008 3e (« Les formules suivantes sont à démontrer : cos² Â + sin² Â = 1 et tan Â = sin Â / cos Â », l. 2360–2363); lycée | Only the lycée side: the Bordeaux 2026 seconde presentation lists among the old seconde demonstrations « Relation trigonométrique cos²(α)+sin²(α)=1 dans un triangle rectangle (vue en 3e) » [read]. No current collège document found | occasional [inferred] | [read] (lycée doc only) | extends `cosinus-sinus-tangente` |

Checked for 3e and **not** retained, for lack of any current evidence (they stay out of the list): systems of two
equations with two unknowns (2008 3e, l. 2323–2326; in seconde 2019; not in 2020 nor 2026 — Bordeaux 2026 says seconde
keeps treating them « à travers des exemples » [read]); inscribed angle / central angle (2008 3e, l. 2390–2392); regular
polygons (2008 3e, l. 2394–2396; 2026 only as a « prolongement possible », l. 938); radius of the section of a sphere by a
plane (2008 3e, l. 2414–2419); vectors (2026 3e only, l. 940–948; 2020 allows naming « translation de vecteur AB »
without « aucune connaissance … sur l'objet vecteur », `reperes_c4_col4e.txt` l. 195–198); the square function (2026
only, l. 1195).

## 4. What each reform removed, and what 2026 brings back

**4e.** The 2008 4e had the midpoint theorems, the right triangle and its circumscribed circle (with the median to the
hypotenuse), distance from a point to a line and the tangent to a circle, the bisector and the inscribed circle, double
distributivity (« Les identités remarquables ne sont pas au programme »), order and operations (a > b ⇔ a − b > 0,
multiplication by a negative number), the rules 10ᵐ × 10ⁿ, the cosine, Pythagoras without distinguishing the converse,
and the average speed. The 2016 cycle text dropped the midpoint theorems, the circumscribed circle, the tangent, the
bisector and the order rules entirely; the 2018/2020 repères placed double distributivity in 3e and made the power
formulas « pas un attendu ». The **2026 text brings back to 4e** the midpoint theorems, the circumscribed circle of a
right triangle (and « construire des rectangles sans équerre »), Pythagoras' contrapositive, and the multiplication of
powers; it **moves Thalès and the cosine to 3e** (absent from 2026 4e) and the bisector, medians and altitudes to 5e
(l. 779, 799–802).

**3e.** The 2008 3e had the PGCD (Euclid, coprime integers), calculations with radicals, the powers rules, the three
identities, inequations and systems, product equations, f(x) for linear/affine functions determined by two points,
quartiles, trigonometric identities, the inscribed angle, regular polygons, sections of solids and of the sphere, the area
of the sphere and the k², k³ effects. The 2016 reform removed (SNES, 2016 [read]) radicals, the identities, systems and —
in its first version — product equations; it still had inequations, which the **2018 modification removed** while
restoring product equations and a² − b². It added homothety, rotation, similar triangles, latitude/longitude,
algorithmics. The **2026 text brings back to 3e** the three identities, inequations (also graphically), the
multiplication and division of powers, quartiles and box plots, Thalès' contrapositive, and adds vectors, the square
function and P(A ∪ B); it does **not** bring back the PGCD, radicals, systems, the inscribed angle or the trigonometric
identities.

**Consequence for the lycée (Bordeaux academy, 2026 [read]).** The new seconde programme drops the identities and
inequations because the 2026 collège will teach them; for 2026-2027 to 2028-2029 the inspection tells seconde teachers
that incoming students have **not** seen « les 3 identités remarquables (sauf la factorisation de a² − b²) », « la
résolution d'inéquations du premier degré », « quartile et boîte à moustaches », and asks them to treat these « comme dans
l'ancien programme ». This is the strongest argument for teaching these three in 3e now as extras.

## 5. Textbook and progression tables of contents actually read

| Document | URL | What could be read |
|---|---|---|
| iParcours Maths 3e (Génération 5, cahier, PDF of March 2022) | https://www.generation5.fr/img/produits/419/extrait1_sommaire.pdf | Full table with sub-skills. Beyond 2020: « Développer et factoriser à l'aide d'une identité remarquable » (singular — may be a² − b² only), « Déterminer une fonction linéaire ou affine par le calcul », « Déterminer si des droites sont parallèles ou non ». No PGCD, no inequation, no quartile, no tree |
| iParcours Maths 4e (Génération 5, March 2022) | https://www.generation5.fr/img/produits/418/Sommaire_cahier_iparcours_4e.pdf | Full table. Conforms to 2020; only « Démontrer qu'un triangle est rectangle ou non » goes beyond the wording |
| Le Livre Scolaire, Mathématiques 3e (2021) | https://www.lelivrescolaire.fr/manuels/mathematiques-3eme-2021 | Chapter titles only (14 chapters, e.g. « Calcul littéral », « Théorème de Thalès et triangles semblables », « Transformations dans le plan et leurs effets »); no sub-titles, so nothing can be concluded |
| Le Livre Scolaire, Mathématiques 4e (2022) | https://www.lelivrescolaire.fr/manuels/mathematiques-4eme-2022 | Chapter titles only (14 chapters incl. « Propriétés des triangles rectangles », « Géométrie plane »); nothing beyond 2020 visible |
| Cahier Sésamath 3e 2021 / 4e 2021 | https://manuel.sesamath.net/numerique/?ouvrage=cm3_2021, https://manuel.sesamath.net/numerique/?ouvrage=cm4_2021 | Chapter titles only (14 / 15 chapters); no sub-titles visible |
| maths-et-tiques (Y. Monka), 3e and 4e course pages | https://www.maths-et-tiques.fr/index.php/cours-maths/niveau-troisieme, …/niveau-quatrieme | Every method title (fetched). 3e extras listed above; 4e conforms to 2020. Progressions (2022): https://www.maths-et-tiques.fr/telech/19-prog3e.pdf, …/19-prog4e.pdf [read] — chapter titles only, conforming |
| site2wouf, progressions 3e and 4e (July 2026, « conforme au programme du cycle 4 en vigueur ») | https://site2wouf.fr/coll/progressions/prog3eme.pdf, https://site2wouf.fr/coll/progressions/prog4eme.pdf | Full. The 4e one is close to the 2008 4e (midpoints, circumscribed circle, tangent, trees); the 3e one adds identities, inequation, trees |
| alg77 (teacher site), progression 4e 2024-2025 | https://alg77.github.io/maths-info/4eme/PDF/Progression_4e_2024-25.pdf | Full: double distributivity, similar triangles, rotation, contrapositive, power formulas « facultatif » in 4e |
| Académie de Bordeaux, « Progression tressée » 3e and 4e (2019/2020) | https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2020/01/Prog_2019_tressee_competences_3e.pdf (and `_4e.pdf`) | Read by search of the text: conforms to 2020 (identity a² − b² only) — an academy progression does not add extras |

Not readable: Transmath 3e/4e (Nathan), Myriade 3e/4e (Bordas), Mission Indigo, Delta, Dimensions, Maths Monde — no table
of contents was found as text (publisher pages give at most a chapter number, e.g. Myriade 3e 2021 « chapitre 10 –
Trigonométrie », Transmath 3e « Chapitre 3 – Nombres entiers et rationnels » [snippet]).

## 6. What could not be established

- **How common** anything is: no survey exists; the frequencies above count documents found, mostly from a few teacher
  sites (site2wouf, alg77, maths-et-tiques) and lycée liaison sheets of the académie de Versailles. A single prolific site
  (site2wouf) carries several 4e points; treat « occasional » as « at least one teacher does it ».
- **The PGCD in current 3e classes**: no teacher progression or textbook of 2020–2026 read here contains it; only tutoring
  sites do [snippet]. The platform's existing decision is not contradicted, but it is not backed by evidence of
  widespread practice either.
- Whether the iParcours 3e skill « à l'aide d'une identité remarquable » covers (a + b)² or only a² − b².
- The sub-chapters of the big textbooks (Transmath, Myriade, Le Livre Scolaire, Sésamath, Mission Indigo, Delta,
  Dimensions, Maths Monde): only chapter titles were reachable.
- Forums (néoprofs, les-mathematiques.net, APMEP): no thread was found by the search engine; none was read.
- The Eduscol interview page on the 2026 additions (droite des milieux) was not opened (HTML of eduscol refuses automated
  reading, as noted in `docs/curriculum/officiel/README.md`); the claim rests on a snippet.
- Brevet papers since 2018 were not searched for questions that need an extra (e.g. expanding (2x + 3)², which the
  double distributivity covers anyway).
