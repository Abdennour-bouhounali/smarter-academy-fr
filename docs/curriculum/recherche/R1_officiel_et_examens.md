# R1 — Official basis and official assessments, collège mathematics (6e, 5e, 4e)

Research done on 2026-11-30. Scope: what is officially taught and examined in maths in 6e, 5e, 4e (3e already has
`docs/curriculum/officiel/OUTLINE_3e.md`). Read first: `docs/curriculum/officiel/README.md` (2026-11-22).

**How the sources were opened.** `curl`/WebFetch still get HTTP 403 on eduscol.education.gouv.fr and
education.gouv.fr HTML pages; their PDFs under `/sites/default/files/document/…` download fine (HTTP 200). The HTML
pages listed below as `[read]` were read through the user's connected Chrome browser (page text extracted), which the
sites do not block. One ZIP (`ma-3e-automatismes-126692.zip`) returned 403 to curl and was NOT downloaded.

Tags: `[read]` = I opened the page/PDF and read the passage; `[snippet]` = search-result snippet only;
`[inferred]` = my reasoning from read material, not a quote.

Local paths are relative to `docs/curriculum/officiel/`; `_txt/<file>:<line>` points into the extracted text.

---

## 1. What changed / what is missing compared with the README

### 1.1 The README's claims that still hold

| README claim | Status | Source |
|---|---|---|
| 5e on the new cycle 4 programme from 2026-27, 4e from 2027-28, 3e from 2028-29 | **Confirmed** | Eduscol, « Ressources d'accompagnement du programme de mathématiques au cycle 4 », page dated « avril 2026 »: « en 5e à la rentrée scolaire 2026-2027 ; en 4e à la rentrée scolaire 2027-2028 ; en 3e à la rentrée scolaire 2028-2029 » — https://eduscol.education.gouv.fr/5736/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-4 `[read]` |
| 6e on the cycle 3 programme of 2025 (BO n° 16 du 17 avril 2025) | **Confirmed**; the page adds that this programme is « en application à tous les niveaux à la rentrée de l'année scolaire 2026-2027 » | Eduscol, « Ressources d'accompagnement du programme de mathématiques au cycle 3 », page dated « octobre 2026 » — https://eduscol.education.gouv.fr/5712/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-3 `[read]` |
| The 2019 repères annuels and attendus (5e, 4e, 3e) remain the companions of the 2020 text | **Confirmed**: the cycle 4 page still lists them (« Les repères annuels de progression en mathématiques au cycle 4 », « Attendus de fin d'année … 5ᵉ / 4ᵉ / 3ᵉ ») under « Les ressources pour mettre en œuvre le programme », next to the 2020 programme (BO n° 31 du 30 juillet 2020) | same cycle 4 page `[read]` |
| DNB maths from 2027: 2 h, /20, part 1 automatisms and direct applications 6 pts / 20 min without calculator, part 2 14 pts / 1 h 40 with calculator, 2 pts for language | **Confirmed** | Eduscol « Les épreuves du DNB », page dated « octobre 2026 » — https://eduscol.education.gouv.fr/5607/les-epreuves-du-dnb `[read]`; note de service du 11-9-2026, `05_…`, `_txt/bo_special4_2026.txt:1273` `[read]` |
| The test examines « les programmes de la classe de troisième lorsqu'ils sont en vigueur ou, à défaut, des programmes du cycle 4 » | **Confirmed** (wording on the Eduscol DNB page: « Les sujets et les modalités de ces épreuves sont établis en fonction des programmes de la classe de troisième lorsqu'ils sont en vigueur ou, à défaut, des programmes du cycle 4 ») | Eduscol « Les épreuves du DNB » `[read]` |

### 1.2 New facts the README lacks

1. **No list of automatisms for the 2027 session — official and academic signals.**
   - The October-2026 Eduscol DNB page defines part 1 as short-answer questions « qui mobilisent pour leur résolution
     des automatismes du cycle 4 ou une application directe d'une propriété, d'une formule ou d'un théorème du cycle 4
     détaillés dans les objectifs d'apprentissage ». Its « Actualité » block lists the 11 reference papers and **no
     longer links any list of automatisms** — https://eduscol.education.gouv.fr/5607/les-epreuves-du-dnb `[read]`
     (that the list was removed from the page is `[inferred]`: I read the current page only, not an earlier version).
   - Académie de Bordeaux, maths-sciences site, « DNB Session 2027 », V. Samuel, 11 octobre 2026: « Ainsi le format
     QCM est écarté. Il n'y aura plus de liste d'automatismes. Cette partie portera sur l'ensemble du programme de
     cycle 4. » — https://ent2d.ac-bordeaux.fr/disciplines/maths-sciences/dnb-session-2027/ `[read]`. This is an
     academy site (regional inspectorate), not a Ministry text: it is evidence, not the rule.
   - A search snippet attributes to an Académie de Bordeaux newsletter (November 2026) the sentence « la liste des
     automatismes publiée l'an dernier n'est plus d'actualité » `[snippet]` (page not opened).
   - **Consequence** `[inferred]`: `22_liste_automatismes_475708` (October 2025, written for the 2026 session) should be
     treated as superseded for 2027; part 1 of the 2027 paper draws on the whole cycle 4 programme. Which cycle 4 text
     for session 2027: see §2.4.
2. **The two-part maths test began at the 2026 session** (the README's « Not established » item).
   Note de service du 26-3-2026, NOR MENE2607843N, BO n° 13 du 27 mars 2026, « Préparation des élèves aux exigences du
   DNB et des baccalauréats général et technologique à compter de la session 2026 »: « Les épreuves de mathématiques du
   DNB et l'épreuve anticipée de mathématiques (EAM) comportent désormais une première partie consacrée aux
   automatismes. » Same note: from session 2026 the final exams count for 60 % of the DNB and continuous assessment
   for 40 %; Eduscol provides « sujets zéro, liste indicative d'automatismes, livret sur les automatismes » —
   https://www.education.gouv.fr/bo/2026/Hebdo13/MENE2607843N `[read]`. The Bordeaux page above also says the
   calculator split was already the rule « lors de la session 2026 » `[read]`.
3. **The new cycle 4 programme (2026) carries its own automatisms, grade by grade.** `_txt/programme_maths_c4_2026.txt:351`:
   « En amont des objectifs d'apprentissage, une rubrique intitulée « Automatismes » recense les compétences
   fondamentales devant être acquises de manière fluide et durable. » Every sub-heading of 5e, 4e, 3e opens with an
   « Automatismes » list (e.g. 5e Opérations `:425`, 4e Opérations sur les nombres relatifs `:549`) `[read]`. The 2025
   cycle 3 programme does the same for 6e (e.g. `_txt/programme_maths_c3_2025.txt:822`, `:1224`, `:1253`) `[read]`.
   For 5e and 6e, the official automatisms are therefore in the programme itself; no separate list is needed.
4. **No « attendus de fin d'année » or « repères annuels » for the new programmes.** The new texts are written year by
   year with « Objectifs d'apprentissage »; Eduscol pairs them with « exemples de réussite »: cycle 4 — « Il s'agit
   d'exemples de réussite associés aux objectifs d'apprentissage » (already filed, `03_…`); cycle 3 — « Exemples pour la
   classe de sixième » (already filed, `23_…`). Nothing else per grade was found on either page `[read]`. A search for
   a 5e « livret d'accompagnement » of the 2026 programme found none `[snippet]`.
5. **6e companions newly found on the cycle 3 page** `[read]`: three thematic documents « Exemples de mise en œuvre … :
   recommandations » — Fractions, Calcul mental, Résolution de problèmes. Downloaded (`26_`–`28_`). Their own first
   lines say they cover « du CE1 au CM2 » / « du CP au CM2 » / « de la maternelle au CM2 » (`_txt/exemples_c3_2025_*.txt`,
   lines 1–3) `[read]`: they describe what a pupil has done BEFORE 6e, not 6e itself.
6. **The collège problem-solving guide** — « La résolution de problèmes mathématiques au collège » (DGESCO, « Les guides
   fondamentaux pour enseigner », PDF created January 2022, 213 p.), linked from both the cycle 3 and cycle 4 pages
   `[read]`. Downloaded (`25_`).
7. **« Les automatismes au collège – mathématiques »** (44 p., PDF created February 2022), linked from Eduscol
   « Accompagner les élèves en mathématiques - 4e, 3e et 2de » (page dated « janvier 2026 ») —
   https://eduscol.education.gouv.fr/6858/accompagner-les-eleves-en-mathematiques-4e-3e-et-2de `[read]`. Downloaded
   (`33_`). Whether this is the « livret sur les automatismes » that the BO n° 13 note mentions is **unverified**
   `[inferred]`; it gives methods and examples (tables in 6e, flash cards, flash questions), not a binding list.
8. **Older thematic resources still listed on the cycle 4 page** (`ra16…` files, 2016: Nombres décimaux, Fractions,
   Nombres relatifs, Puissances, Divisibilité et nombres premiers, Calcul littéral, Traitement des données,
   Probabilités, Proportionnalité, Fonctions, Grandeurs et mesures, Géométrie dans l'espace, Géométrie plane,
   Algorithmique et programmation; and the six « Compétences travaillées »: Chercher, Modéliser, Représenter,
   Raisonner, Calculer, Communiquer) `[read]`. They accompany the 2016/2020 text; not downloaded (pedagogy, not
   programme).
9. **Socle evaluation documents** (end of cycle): « Évaluer les acquis en mathématiques au cycle 4 » and « … au cycle 3 »,
   with the « Document d'appui pour l'évaluation des élèves » — listed on both resource pages `[read]`; not downloaded.
10. **Two existing folders had no extracted text**: `23_exemples_mise_en_oeuvre_6e_2025` and
    `24_livret_accompagnement_maths_6e_2026`. I extracted them to `_txt/exemples_6e_2025.txt` and
    `_txt/livret_6e_2026.txt` (no existing file edited).

---

## 2. Exams and assessments, grade by grade

### 2.1 Which official assessments exist in 2026-2027

Eduscol, « Évaluations nationales et tests de positionnement » (page dated « janvier 2026 »): « Au collège, les acquis de
tous les élèves de la 6e à la 4e sont évalués en début d'année, en français et en mathématiques. » —
https://eduscol.education.gouv.fr/4467/evaluations-nationales-et-tests-de-positionnement `[read]`.
DEPP/Eduscol, « Évaluations nationales en collège – rentrée scolaire 2026 » (45 slides, `32_…`): every pupil of 6e, 5e,
4e (public and private under contract); 6e and 4e from 7 to 25 September 2026, 5e from 7 September to 2 October 2026;
results portal open until 27 November; « Les exercices proposés aux élèves se réfèrent aux programmes des cycles 3 et
4 » (`_txt/eva_college_2026_presentation.txt:60–95`) `[read]`.

| Grade | Official assessment | What it tests in maths | Source |
|---|---|---|---|
| **6e** (start of year) | National evaluation, digital, 50 min of maths, closed questions only (4-option MCQ or « tableau série »), auto-marked | Three domains: Nombres et calculs (30 items), Grandeurs et mesures (18), Espace et géométrie (14); two « tests spécifiques »: Automatismes (23 questions: 15 numbers, 8 measures) and Résolution de problèmes (19: 10 numbers, 9 measures); 20 questions outside the specific tests | « Évaluation nationale – Classe de sixième – Mathématiques – Présentation des exercices et des compétences évaluées », septembre 2026, 76 p. — https://eduscol.education.gouv.fr/sites/default/files/document/26eva6mathematiquesdocpro-129034.pdf, `29_…`, `_txt/eva6e_2026_maths.txt:240–260` `[read]` |
| **5e** (start of year) | National evaluation since 2024, second year for all schools; ONE digital test of 50 min shared with French | **Automatismes only**: 30 questions, no calculator; 29 « Nombres et calculs », 1 « Grandeurs et mesures »; « Ils ne visent pas à évaluer l'ensemble des connaissances et compétences d'un élève entrant en cinquième » | « Évaluation nationale – Classe de cinquième – Mathématiques – … », septembre 2026, 52 p. — https://eduscol.education.gouv.fr/sites/default/files/document/26eva5presentationexercicesetcompetencesma-129067.pdf, `30_…`, `_txt/eva5e_2026_maths.txt:167–180, 313–323` `[read]` |
| **4e** (start of year) | National evaluation since 2023, digital, 50 min of maths | Four domains: Espace et géométrie (15 questions), Grandeurs et mesures (16), Nombres et calculs (17), Organisation et gestion de données, fonctions (15); tests spécifiques: Automatismes (22) and Résolution de problèmes (19); 22 outside the specific tests. Competences listed by domain (e.g. « Comprendre et utiliser les notions de divisibilité et de nombres premiers », « Utiliser le calcul littéral », « Comprendre et utiliser la notion de fonction ») | « Évaluation nationale – Classe de quatrième – Mathématiques – … », septembre 2026, 73 p. — https://eduscol.education.gouv.fr/sites/default/files/document/26eva4presentationexercicesetcompetencesma-129088.pdf, `31_…`, `_txt/eva4e_2026_maths.txt:179–260` `[read]` |
| **3e** | **No national evaluation in 2026.** Only a teacher-run « Bibliothèque d'outils de positionnement » module: « En 3e — Automatismes » (one module) | Automatisms (content not read: the ZIP refused automated download) | Eduscol « La bibliothèque d'outils de positionnement… », page dated « septembre 2026 » — https://eduscol.education.gouv.fr/5211/la-bibliotheque-d-outils-de-positionnement-un-ensemble-de-ressources-au-service-des-enseignants `[read]`; slide « Bibliothèque d'outils de positionnement en troisième — 1 module en Automatismes », `_txt/eva_college_2026_presentation.txt:617–620` `[read]`. A DEPP « évaluation de début de troisième 2024 » existed (premiers résultats, 2025) `[snippet]` |

**Sample items.** Each « Présentation des exercices » PDF reproduces the specific-test questions with their expected
answer and an analysis (« Présentation et analyse des questions d'automatismes / de résolution de problèmes »): 6e
pp. 21–66, 5e pp. 17–46, 4e pp. 21–42 and 47+ (tables of contents, lines 50–75 of each `_txt`) `[read]`. Example, 5e
automatisms: « 35 × 1 000 + 64 = … », « 8 × … = 48 », « 75 + … = 100 », « 9,8 × 9,78 ≈ … »
(`_txt/eva5e_2026_maths.txt:496–560`) `[read]`. Each pupil is placed in one of three « groupes de maîtrise » (« à
besoins », « fragile », « satisfaisant ») per domain/test; 5e automatisms thresholds: ≤ 9, 10–17, ≥ 18 correct out of 30
(`_txt/eva5e_2026_maths.txt:444–490`) `[read]`.

**Which programme the 2026 evaluations refer to — a lag worth knowing.**
- 6e: « tiennent compte des Attendus de fin d'année de CM2 et des Repères annuels de progression du cycle 3 (Bulletin
  officiel n° 22 du 29-5-2019) »; the competence tables cite « Programme du cycle 3, BOEN n° 31 du 30 juillet 2020 »
  (`_txt/eva6e_2026_maths.txt:108–112, 410–412`) `[read]`.
- 5e: « Attendus de fin d'année de 6e, … Repères annuels de progression pour le cycle 3 (BOEN n° 22 du 29 mai 2019) et …
  Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020) » (`_txt/eva5e_2026_maths.txt:85–87`) `[read]` — although these
  pupils did 6e in 2025-26 under the 2025 programme (README; arrêté du 10 avril 2025). `[inferred]`: the DEPP had not yet
  re-based the 5e test on the 2025 text.
- 4e: « Attendus de fin d'année de 5e, … Repères annuels de progression pour le cycle 4 (BOEN n° 22 du 29-05-2019) et …
  Programme du cycle 4 (BOEN n° 31 du 30-07-2020) » (`_txt/eva4e_2026_maths.txt:116–118`) `[read]` — consistent: these
  pupils did 5e in 2025-26 under the 2020 text.

### 2.2 End of 6e, 5e, 4e

No national exam exists at the end of 6e, 5e or 4e `[inferred]`: none is listed on the Eduscol assessment pages read
above, which name only start-of-year evaluations (6e–4e), the 3e positioning module, the DNB and the seconde/CAP tests.
What is official instead:
- the socle assessment at the end of each cycle (end of 6e = end of cycle 3; end of 3e = end of cycle 4), supported by
  « Évaluer les acquis en mathématiques au cycle 3 / au cycle 4 » (Eduscol resource pages) `[read]` (documents not opened);
- the « Bibliothèque d'outils de positionnement » (6e: Automatismes, Espace et géométrie, Grandeurs et mesures, Nombres
  et calculs, two targeted modules on whole numbers and on decimals/fractions, Résolution de problèmes; same set in 5e;
  3e: Automatismes), usable « à tout moment de l'année scolaire » `[read]`;
- for 4e and 3e, Eduscol « Accompagner les élèves en mathématiques - 4e, 3e et 2de »: pupil and teacher sheets of
  questions « issues des standards nationaux et internationaux » in four domains (expressions algébriques, géométrie,
  nombres et calculs, organisation et gestion de données) `[read]` (sheets not downloaded).

### 2.3 DNB maths, session 2027 (3e)

| Point | Fact | Source |
|---|---|---|
| Date | Monday 28 June 2027, 10 h – 12 h (already in README) | `04_…` |
| Format | written, coefficient 2, 2 h, /20; part 1 « Automatismes et applications directes » 6 pts / 20 min, no calculator, short answers; part 2 « Raisonnement et résolution de problèmes » 14 pts / 1 h 40, calculator, independent exercises, « toutes les modalités possibles », 2 pts for the quality of writing, every answer justified unless stated; draft paper allowed; two separate answer sheets, no break; competences « chercher, modéliser, représenter, raisonner, calculer et communiquer » | Eduscol « Les épreuves du DNB » (oct. 2026) `[read]`; `_txt/bo_special4_2026.txt:1273` `[read]` |
| Part 1 content | automatisms « du cycle 4 » or direct application of a property/formula/theorem « du cycle 4 détaillés dans les objectifs d'apprentissage »; no MCQ and no list any more (academy reading) | same `[read]`; Bordeaux page `[read]` |
| Language | « La maitrise de la langue sera plus particulièrement évaluée sur les réponses aux questions en gras » (preamble of part 2, as reported) | Bordeaux page `[read]` (not checked in the note itself) |
| Reference papers | two maths « sujets de référence » n° 01 and n° 02, série générale (already filed `07_`, `16_`) | Eduscol DNB page `[read]` |

### 2.4 Which programme the DNB examines, 2027 → 2029 `[inferred]`

The rule (programme of 3e if in force, otherwise cycle 4) + the dates (new text reaches 3e in 2028-29) give: sessions
2027 and 2028 → the cycle 4 programme in force for those 3e pupils, i.e. the 2020 text; session 2029 → the 2026 text for
3e. But the wording « détaillés dans les objectifs d'apprentissage » uses the vocabulary of the 2026 text (the 2020
text has « attendus de fin de cycle » and « connaissances et compétences associées »), so it is **unverified** which
text defines part 1 in 2027. Secondary sites disagree (Digischool: cycle 4 remains the reference; SchoolMouv: only the
3e programme) `[snippet]`. Practical reading for the platform `[inferred]`: a 3e pupil of 2026-27 is examined on the
2020 cycle 4 text; a 4e pupil of 2027-28 is examined in June 2029 on the 2026 text.

---

## 3. Outline per grade in force, and old → new differences

### 3.1 What applies to whom

| Grade | 2026-2027 | 2027-2028 | Text and local file |
|---|---|---|---|
| 6e | cycle 3 programme 2025 | same | `15_…`, `_txt/programme_maths_c3_2025.txt` + `23_` exemples 6e, `24_` livret 6e |
| 5e | cycle 4 programme 2026 | same | `02_…`, `_txt/programme_maths_c4_2026.txt` + `03_` exemples |
| 4e | cycle 4 programme 2020 + repères 2019 (4e column) + attendus 4e 2019 | cycle 4 programme 2026 | `01_…` / `_txt/programme_c4_2020.txt`, `_txt/reperes_c4_col4e.txt`, `_txt/attendus_4e.txt`; then `_txt/programme_maths_c4_2026.txt` |

Caveat for 2027-28 `[inferred]`: a 4e pupil of 2027-28 did 5e in 2026-27 under the 2026 text, so prior knowledge is
consistent; a 4e pupil of 2026-27 did 5e under the 2020 text.

### 3.2 6e — cycle 3 programme 2025 (in force 2026-27 and 2027-28)

Domains and 6e sub-headings (`_txt/programme_maths_c3_2025.txt`), each with « Automatismes » then « Objectifs
d'apprentissage » `[read]`:

| Domain | 6e sub-headings (line) |
|---|---|
| Nombres, calcul et résolution de problèmes (6e at `:790`) | Les nombres entiers et décimaux `:791`; Les fractions `:893`; Algèbre `:1030` (pre-algebraic models, motifs évolutifs, « schémas en barre »; letters are formal only in cycle 4) |
| Grandeurs et mesures (6e at `:1202`) | Les longueurs `:1222` (perimeter of a disc); Les aires `:1251` (area conversions; area of square and rectangle); Les volumes `:1278` (cm³, compare, determine a volume by counting cubes); Le repérage dans le temps et les durées `:1287` |
| Espace et géométrie (6e at `:1450`) | Étude de configurations planes `:1451` — Distances `:1487`, Cercles et disques `:1492`, Médiatrice `:1498`, Angles `:1504`, Bissectrice `:1511`, Triangles `:1516` (angle sum 180°, circumscribed circle), Symétrie axiale `:1529`; La vision dans l'espace `:1538` |
| Organisation et gestion de données et probabilités (6e at `:1663`) | Organisation et gestion de données `:1664`; Les probabilités `:1690` |
| La proportionnalité (6e at `:1763`) | one block: proportionality between quantities only, « le produit en croix n'est pas enseigné », introduction to scales `:1797` |
| Initiation à la pensée informatique (6e at `:1869`) | instructions, sequences, programming a path `:1876–1879` |

**6e: former programme (cycle 3 2020 + repères 2019 + attendus 6e 2019) → 2025.** Only differences I verified in both
texts are listed; the full diff is part of the later extraction job.

| Notion | Former 6e | 6e 2025 | Where it went | Evidence |
|---|---|---|---|---|
| Area of a triangle (formula) | in 6e: « Il calcule l'aire d'un triangle à l'aide de la formule » | 6e areas = conversions + square/rectangle only | **5e** 2026: « Calculer l'aire d'un triangle » | `_txt/attendus_6e.txt:310`; `_txt/programme_maths_c3_2025.txt:1274–1277`; `_txt/programme_maths_c4_2026.txt:798` `[read]` |
| Area of a disc (formula) | in 6e: « Il calcule l'aire d'un disque à l'aide de la formule » | not in 6e (only the perimeter of a disc) | **5e** 2026: « Calculer l'aire du disque, le volume du cylindre de révolution » | `_txt/attendus_6e.txt:311, 364`; `:1206–1209, 1246`; `_txt/programme_maths_c4_2026.txt:755` `[read]` |
| Proportionality « produit en croix » | — | explicitly not taught in 6e | — | `_txt/programme_maths_c3_2025.txt:1763–1782` `[read]` |
| Pre-algebra (motifs, bar models) | not a heading | new heading « Algèbre » | — | `:1030–1052` `[read]` |
| Probabilities | not in the former cycle 3 headings (repères c3: Nombres entiers, Fractions, Nombres décimaux, Calcul, Résolution de problèmes, Longueurs, Durées, Aires, Contenances et volumes, Angles, Proportionnalité, apprentissages spatiaux/géométriques, Symétrie axiale — `_txt/reperes_c3.txt:12–334`) | « Les probabilités » in CM1, CM2 and 6e | — | `_txt/programme_maths_c3_2025.txt:1581, 1635, 1690` `[read]`; absence in old text is from the heading list only `[inferred]` |

### 3.3 5e — cycle 4 programme 2026 (in force 2026-27 and 2027-28)

`_txt/programme_maths_c4_2026.txt` (Sommaire `:1–67`); each sub-heading = « Automatismes » + « Objectifs
d'apprentissage » (+ optional « Prolongements possibles ») `[read]`:

| Domain | 5e sub-headings (line) |
|---|---|
| Nombres et calculs | Opérations `:424`; Nombres relatifs `:452`; Nombres rationnels `:476`; Puissances `:510`; Calcul littéral et algébrique `:522` |
| Espace et géométrie | Repérage sur une droite et dans le plan `:729`; Représentation de l'espace `:741`; Transformations `:761` (demi-tour = symétrie centrale); Angles `:774`; Triangles `:788`; Parallélogrammes `:812` |
| Organisation et gestion de données et probabilités | Statistiques `:991`; Probabilités `:1004` |
| Proportionnalité, fonctions | Proportionnalité `:1109`; Fonctions `:1134` |
| La pensée informatique | 5e `:1208` |

Note: the 2026 text has **no « Grandeurs et mesures » domain**; areas, volumes and unit conversions sit in
« Espace et géométrie » (e.g. `:753–755`, `:798`, `:825–826`) `[read]`.

**5e: 2020 text (repères 2019, 5e column; attendus 5e 2019) → 2026 text.** Verified differences:

| Notion | 5e under 2020/2019 | 5e under 2026 | Evidence |
|---|---|---|---|
| Prime numbers | 5e: primes ≤ 30, decomposition into prime factors, used for equal fractions | **out of 5e** (only in « Prolongements possibles »: « Notion de nombre premier »); factorisation 60 = 2² × 3 × 5 appears as a **3e** automatism under « Multiples et diviseurs » | `_txt/reperes_c4_col5e.txt:5–14`; `_txt/programme_maths_c4_2026.txt:448–450, 665–668` `[read]` |
| Divisibility by 3 and 9 | (cycle 3 notion) | objective in 5e: « Connaitre les critères de divisibilité par 3 et par 9 » | `:445` `[read]` |
| Fractions, + and − | denominators equal or multiples of one another | « Additionner et soustraire des fractions de dénominateurs quelconques » | `_txt/reperes_c4.txt:26–31` (5e column); `:508` `[read]` |
| Powers | not in 5e (powers start in 4e) | **into 5e**: square and cube, squares 0–12, cube of 10 | `_txt/reperes_c4.txt:94–106`; `:516–521` `[read]` (absence in old 5e column `[inferred]` from the column split) |
| Equations | 5e: test whether an equality is true for a value (first approach of « solution ») | **into 5e**: model and solve a𝑥 = c, 𝑥 + b = c by inverse operations; letter as unknown | `_txt/reperes_c4_col5e.txt:46–60`; `:539–541` `[read]` |
| Division by a decimal | — | objective « Diviser par un nombre décimal » | `:437` `[read]` (former grade not checked) |
| Triangle area, disc area, prism/cylinder volume | areas of triangle and disc « entretenue » (known from 6e); parallelogram area, prism and cylinder volume added | disc area, cylinder/prism volume, triangle area, parallelogram area all as 5e objectives | `_txt/reperes_c4_col5e.txt:108–125`; `:753–755, 798, 825` `[read]` |
| Heights and medians | heights introduced in 5e | heights (concurrent) and medians (median splits a triangle into two equal areas) | `_txt/reperes_c4.txt:273–300` (5e col.); `:799–802` `[read]` |
| Triangle inequality | stated in 5e | not found anywhere in the 2026 text | `_txt/reperes_c4.txt:280`; grep of `programme_maths_c4_2026.txt` returns nothing `[read]` → removal `[inferred]` |
| Functions | dependency by a table or formula (no « fonction » heading) | « Fonctions » heading in 5e: « en fonction de », table of values, graph, formula | `_txt/reperes_c4_col5e.txt:91–98`; `:1134–1143` `[read]` |
| Percentages | (proportionality procedures) | « Utiliser / Calculer, appliquer des proportions, des pourcentages » | `:1126–1127` `[read]` |

### 3.4 4e — 2020 text (2026-27) and 2026 text (2027-28)

**4e in 2026-27** — the 2020 programme is written for the whole cycle (themes A–E, `_txt/programme_c4_2020.txt`:
Thème A Nombres et calculs `:7049`, B Organisation et gestion de données, fonctions `:7167`, C Grandeurs et mesures
`:7266`, D Espace et géométrie `:7317`, E Algorithmique et programmation `:7386`). The split into grades is given by the
repères 2019 (`_txt/reperes_c4.txt`, 4e column also in `_txt/reperes_c4_col4e.txt`) `[read]`. Repères headings with 4e
content: Nombres décimaux relatifs `:12` (product and quotient of relatives); Fractions, nombres rationnels `:26`
(rational number, inverse, × and ÷ of fractions); Racine carrée `:88`; Puissances `:94` (powers of 10, positive then
negative exponents, prefixes nano–giga, scientific notation; positive exponents of any base); Divisibilité, nombres
premiers `:107` (primes ≤ 100, decomposition, simplifying); Calcul littéral `:121` (identity, structure, simple
distributivity, equations of the first degree); Statistiques `:167` (median); Probabilités `:178` (non-equiprobable,
complementary events); Proportionnalité `:198` (fourth proportional; Thalès in nested triangles; enlargement and
reduction); Fonctions `:206` (images/antecedents read on graphs, notation not formalised); Calculs sur des grandeurs
mesurables `:223` (pyramid and cone volumes, compound quantities); Effet des transformations sur des grandeurs
géométriques `:244` (enlargement/reduction on lengths, areas, volumes); Représenter l'espace `:257` (coordinates in a
cuboid; pattern of a pyramid or cone); Géométrie plane `:273` (cases of equal triangles, Thalès nested + converse,
Pythagoras + converse, cosine, translation); Écrire, mettre au point, exécuter un programme `:336` (« 2e niveau »)
`[read]`. Plus `_txt/attendus_4e.txt` (examples of success) `[read: file exists, not re-read in this task]`.

**4e in 2027-28** — `_txt/programme_maths_c4_2026.txt` `[read]`:

| Domain | 4e sub-headings (line) |
|---|---|
| Nombres et calculs | Opérations sur les nombres relatifs `:548`; Nombres rationnels `:564`; Puissances `:584`; Racine carrée `:595`; Calcul littéral et algébrique `:607` |
| Espace et géométrie | Transformations `:828`; Repérage `:832`; Représentation de l'espace `:840`; Parallélogrammes et translations `:856`; Triangles `:874` |
| Organisation et gestion de données et probabilités | Statistiques `:1027`; Probabilités `:1047` |
| Proportionnalité, fonctions | Proportionnalité `:1146`; Fonctions `:1162` |
| La pensée informatique | 4e `:1222` |

**4e: what moves OUT and IN between the 2020 text (2026-27) and the 2026 text (2027-28).**

| Notion | 4e 2020/2019 | 4e 2026 | Goes to / comes from | Evidence |
|---|---|---|---|---|
| Thalès (nested triangles) + converse | 4e | **out** | **3e** 2026: Thalès, converse, contrapositive, nested AND butterfly | `_txt/reperes_c4.txt:198–205, 273–285`; `_txt/programme_maths_c4_2026.txt:932–933` `[read]` |
| Cosine in a right triangle | 4e | **out** | **3e** 2026: cosine, sine, tangent | `_txt/reperes_c4_col4e.txt:166–169`; `:934` `[read]` |
| Cases of equal triangles | 4e | **not found** in the 2026 text | removal `[inferred]` | `_txt/reperes_c4_col4e.txt:157–161`; no match for « égalité des triangles / triangles égaux / isométriques » `[read]` |
| Enlargement/reduction effect on lengths, areas, volumes | 4e | **not found** as an objective (the word « agrandissement » does not occur; « réduction » occurs only in a general principle at `:298`, about inequalities) | removal `[inferred]` | `_txt/reperes_c4_col4e.txt:131–135` `[read]` |
| Coordinates in a cuboid (abscissa, ordinate, altitude) | 4e | **not found** (« altitude » occurs only as a relative-number context, `:462`) | removal `[inferred]` | `_txt/reperes_c4_col4e.txt:142–147` `[read]` |
| Negative powers of 10, prefixes nano–giga, scientific notation | 4e | 4e keeps positive exponents (`:591–594`); negative exponents and scientific notation in **3e** (`:645–647`); prefixes mentioned in the domain introduction `:396–401` | to 3e | `_txt/reperes_c4.txt:94–106` `[read]` |
| Primes ≤ 100, decomposition, simplification | 4e | **out** | **3e** « Multiples et diviseurs » (`:664`); in 4e only « Simplifier une fraction » `:574` | `_txt/reperes_c4_col4e.txt:25–31` `[read]` |
| Images and antecedents (graphical) | 4e | **out** as vocabulary | **3e**: « image, antécédents » `:1189`; 4e = programmes de calcul, formula, graph, dependency `:1164–1168` | `_txt/reperes_c4_col4e.txt:101–109` `[read]` |
| Translation | 4e (by transformation of figures, friezes; no point definition; « translation de vecteur AB » tolerated as a name) | 4e « Comprendre l'effet d'une translation … propriétés de conservations »; point definition and vectors in **3e** `:945–948` | — | `_txt/reperes_c4_col4e.txt:187–198`; `:866–869` `[read]` |
| Midpoint theorems (« droite des milieux ») | absent from the 2019 repères | **in**: « Connaitre les trois théorèmes relatifs à la droite des milieux dans un triangle » | new | `:880` `[read]` |
| Pythagoras | 4e (theorem + converse) | 4e: theorem, converse, **contrapositive**, logic work on converse/contrapositive | kept, extended | `:881–882` `[read]` |
| Right triangle ↔ circumscribed circle (half-circle) | not in the 4e repères column | **in** 4e `:883–886` | new to 4e | `[read]`; former grade not checked |
| Equations | 4e: first degree | 4e: a𝑥 + b = c, and problems modelled by a𝑥 + b = c𝑥 + d `:620–621` | kept | `[read]` |
| Range (« étendue ») | **3e** in 2019 | **in** 4e `:1037` | from 3e | `_txt/reperes_c4.txt:167–175` `[read]` |
| Weighted mean; effect of an extreme value on mean/median | (mean and median) | 4e `:1034–1039` | — | `[read]` |
| Probabilities with set language (union, intersection, complement), two-stage experiments | 2019: two-stage experiments only « dans des cas très simples » in **3e**, « la notion d'arbre ne figurant pas au programme » | **in** 4e `:1049–1057` | from 3e | `_txt/reperes_c4.txt:178–195` `[read]` |
| Multiplying coefficient for % increase/decrease | **3e** in 2019 (« taux d'évolution et coefficient multiplicateur ») | **in** 4e `:1159–1160` | from 3e | `_txt/reperes_c4.txt:198–205` `[read]` |
| Ratios, proportional sharing, quotient quantities | compound quantities in 4e (Grandeurs et mesures) | 4e: « grandeurs quotients », « rapport ou ratio », « partage proportionnel » `:1154–1161` | — | `[read]` |
| Algorithmics | « 2e niveau »: if…then, repeat n times, events, a variable | 4e: conditions, conditional instructions, a variable, write/modify a simple programme `:1228–1233` | broadly kept | `_txt/reperes_c4_col4e.txt:205–220` `[read]` |
| Pyramid and cone volumes, square root, × ÷ of relatives and fractions, inverse, simple distributivity | 4e | 4e | kept | `:558–600, 618, 848–851` `[read]` |

Words checked against the whole 2026 text with zero hits: « homothétie », « rotation », « semblables », « inégalité
triangulaire », « égalité des triangles » `[read]`. Their removal from collège is `[inferred]` (absence of a word is not
proof of absence of the notion).

---

## 4. Files downloaded or created in this task

| Path | What | Source URL | Size / pages |
|---|---|---|---|
| `docs/curriculum/officiel/25_guide_resolution_problemes_college/guide-resolution-de-problemes-mathematiques-au-college-73914.pdf` | « La résolution de problèmes mathématiques au collège », DGESCO guide (2022) | https://eduscol.education.gouv.fr/sites/default/files/document/guide-resolution-de-problemes-mathematiques-au-college-73914.pdf | 3.5 MB, 213 p. |
| `docs/curriculum/officiel/26_exemples_c3_2025_fractions/les-fractionsv2pdf-111831.pdf` | Exemples de mise en œuvre — fractions, CE1 → CM2 (2025 programmes) | …/document/les-fractionsv2pdf-111831.pdf | 12 p. |
| `docs/curriculum/officiel/27_exemples_c3_2025_calcul_mental/calcul-mentalv2pdf-111834.pdf` | idem — calcul mental, CP → CM2 | …/document/calcul-mentalv2pdf-111834.pdf | 19 p. |
| `docs/curriculum/officiel/28_exemples_c3_2025_resolution_problemes/la-resolution-de-problemesv2pdf-111837.pdf` | idem — résolution de problèmes, maternelle → CM2 | …/document/la-resolution-de-problemesv2pdf-111837.pdf | 22 p. |
| `docs/curriculum/officiel/29_evaluation_nationale_6e_2026_maths/26eva6mathematiquesdocpro-129034.pdf` | DEPP, 6e national evaluation 2026, maths | …/document/26eva6mathematiquesdocpro-129034.pdf | 76 p. |
| `docs/curriculum/officiel/30_evaluation_nationale_5e_2026_maths/26eva5presentationexercicesetcompetencesma-129067.pdf` | DEPP, 5e national evaluation 2026, maths | …/document/26eva5presentationexercicesetcompetencesma-129067.pdf | 52 p. |
| `docs/curriculum/officiel/31_evaluation_nationale_4e_2026_maths/26eva4presentationexercicesetcompetencesma-129088.pdf` | DEPP, 4e national evaluation 2026, maths | …/document/26eva4presentationexercicesetcompetencesma-129088.pdf | 73 p. |
| `docs/curriculum/officiel/32_evaluations_nationales_college_2026_presentation/presentationevaluationsnationalescollege2026-129058.pdf` | « Évaluations nationales en collège — rentrée scolaire 2026 » (slides) | …/document/presentationevaluationsnationalescollege2026-129058.pdf | 45 p. |
| `docs/curriculum/officiel/33_automatismes_au_college/automatismes-mathematiquespdf-91875.pdf` | « Les automatismes au collège – mathématiques » (2022) | …/document/automatismes-mathematiquespdf-91875.pdf | 44 p. |
| `_txt/guide_resolution_problemes_college.txt`, `_txt/exemples_c3_2025_fractions.txt`, `_txt/exemples_c3_2025_calcul_mental.txt`, `_txt/exemples_c3_2025_resolution_problemes.txt`, `_txt/eva6e_2026_maths.txt`, `_txt/eva5e_2026_maths.txt`, `_txt/eva4e_2026_maths.txt`, `_txt/eva_college_2026_presentation.txt`, `_txt/automatismes_au_college.txt` | `pdftotext -layout` of the above | — | — |
| `_txt/exemples_6e_2025.txt`, `_txt/livret_6e_2026.txt` | `pdftotext -layout` of the EXISTING `23_` and `24_` PDFs, which had no text | — | — |

(`…/document/` = `https://eduscol.education.gouv.fr/sites/default/files/document/`.) All downloads returned HTTP 200
with `application/pdf`. Two slide decks (`presentationevaluationnationaledebut4e2026-129079.pdf`,
`presentation-evaluationnationaledebutde5e2026-129076.pdf`, 38 slides each) were downloaded to the scratchpad only and
not filed: the 4e/5e « Présentation des exercices » PDFs cover the same ground in more detail. No existing file was
edited; the README was not updated (it should be, by whoever owns it: §1.2 items 1–2 change its « Not established »
list).

---

## 5. What I could NOT establish

1. **Which text defines part 1 of the DNB 2027** (2020 programme vs the « objectifs d'apprentissage » of the 2026
   text): the official wording points to the 2026 vocabulary while the dates point to the 2020 text (§2.4). Not found in
   any Ministry text read.
2. **That no automatisms list exists for 2027** rests on one academy page (Bordeaux, `[read]`) and on the absence of a
   link on the current Eduscol DNB page; no Ministry sentence saying so was found.
3. **Which document is the « livret sur les automatismes »** of the BO n° 13 note; `33_` is a candidate only.
4. **The 3e automatisms positioning module** (`ma-3e-automatismes-126692.zip`): HTTP 403 to curl; not downloaded, not
   read (downloading it through the browser would need the user's permission).
5. **DEPP 2026 national results** for 6e/5e (published per search snippets, « Résultats des évaluations nationales
   2026 », https://www.education.gouv.fr/resultats-des-evaluations-nationales-2026-506814) `[snippet]` — not opened;
   4e 2026 results not found.
6. **Whether the DEPP will re-base the 5e/6e evaluations on the 2025 cycle 3 programme** — the 2026 documents still cite
   the 2020 programme and 2019 repères/attendus (§2.1).
7. **Removals** (triangle inequality, cases of equal triangles, enlargement/reduction, cuboid coordinates, homothety,
   rotation, similar triangles) are absences of words in the extracted 2026 text, not stated removals.
8. **A full item-by-item diff** for 6e, 5e and 4e was not done (out of scope: outline only). The tables above list only
   differences verified in both texts; others certainly exist.
9. **Socle-assessment documents** (« Évaluer les acquis en mathématiques au cycle 3 / 4 ») and the 4e/3e « fiches
   élève/professeur » were seen as links but not opened.
10. **Série professionnelle** of the DNB was not looked at (as in the README).
