# R4 — What actually falls in the brevet's mathematics test (and in the national assessments)

Research note, 2026-11-30. Online research, no code. Topic names in French, prose in English.

Tags: `[read]` = I opened the document and read the passage (for the 96 papers, « read » means the full text extracted by
`pdftotext` and scanned by the keyword rules given below, plus a manual read where said); `[snippet]` = search-engine
excerpt or a page summarised by a fetch tool, not the primary document; `[inferred]` = my conclusion from what was read.

**Bottom line.** Across 96 real papers from 2017 to 2026 (all centres), five things fall in almost every paper: an
algorithmics exercise (Scratch or an instruction script, 96 %), a probability question (86 %), a percentage (85 %), a
function (70 %) and a volume (70 %). A spreadsheet appears in 68 % of papers. Geometry in the strict Thalès sense has
**risen** sharply: 14 % of 2017–2019 papers, 70 % of 2023–2025 papers, 7 of 9 papers in 2026. The transformations
(homothétie 22 %, rotation 17 %), the sphere (latitude/longitude 4 %), the sections (1 paper) and the histogram (1 paper)
are rare. The 2026 session was the **first with a 20-minute « Automatismes » part 1** (verified in all 9 papers of 2026):
its 8–9 questions are dominated by the median or mean of a small series (7 of 9 papers), applying a percentage (7),
the probability of one draw (7), areas/perimeters/volumes (6), simple literal calculation (5), divisibility (5), the
cosine (4), notation scientifique (4) and speed–distance–time (4) — mostly 5e–4e automatisms.

---

## 1. The papers examined

**Source.** APMEP, « Annales du Brevet des collèges », https://www.apmep.fr/Annales-du-Brevet-des-colleges, and one page
per year (e.g. https://www.apmep.fr/Brevet-2024, https://www.apmep.fr/Brevets-2026) `[read]`. APMEP retypes each official
paper in LaTeX; the page counts for 2017–2026 are 12, 16, 18, 8, 13, 15, 15, 14, 14 (+ sujets 0 2026), 12 « sujets »
including the série professionnelle `[read]`.

**What I kept.** Every série générale subject listed on the 2017–2026 APMEP pages: **96 exam papers + the 2
« sujets 0 » for 2026** (A and B, listed on the 2025 page). Left out: the série professionnelle papers, the corrigés, the
yearly compilation PDFs, « Brevet marocain juin 2023 » (not a French DNB paper), and one duplicate file (Amérique du Nord
sept. 2020 appears twice, byte-identical text). The PDFs and their text extractions are kept under
`docs/curriculum/recherche/sources/dnb/pdf/` and `…/txt/`.

**Periods** used below: 2017–2019 = 35 papers; 2020–2022 = 25; 2023–2025 = 27; 2026 = 9 (+ 2 sujets 0, counted apart).
2020 has only September/December papers (no June session, COVID) `[read: APMEP 2020 page lists 8 subjects, all
September or later]`. « Secours » and « remplacement » papers (Métropole secours 2019 and 2022, Asie secours 2021,
Calédonie février/mars, Polynésie remplacement sept. 2026) are included: they are real papers, not all sat by many.

The « APMEP year page » column is the page the file is listed on (a Calédonie paper of February 2022 sits on the 2021 page).

| # | APMEP year page | File (subject) | URL |
|---|---|---|---|
| 1 | 2017 | Brevet_Ameri_Nord_7_juin_2017 | https://www.apmep.fr/IMG/pdf/Brevet_Ameri_Nord_7_juin_2017.pdf |
| 2 | 2017 | Brevet_Amerique_Sud_nov_2017_2 | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_Sud_nov_2017_2.pdf |
| 3 | 2017 | Brevet_Asie_27_juin_2017 | https://www.apmep.fr/IMG/pdf/Brevet_Asie_27_juin_2017.pdf |
| 4 | 2017 | Brevet_C_E_17_juin_2017_Lacaze | https://www.apmep.fr/IMG/pdf/Brevet_C_E_17_juin_2017_Lacaze.pdf |
| 5 | 2017 | Brevet_Caledonie_12_dec_2017-2 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_12_dec_2017-2.pdf |
| 6 | 2017 | Brevet_Metropole_14_sept_2017 | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_14_sept_2017.pdf |
| 7 | 2017 | Brevet_Polynesie_23_juin_2017 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_23_juin_2017.pdf |
| 8 | 2017 | Brevet_Pondichery_2_mai_2017 | https://www.apmep.fr/IMG/pdf/Brevet_Pondichery_2_mai_2017.pdf |
| 9 | 2017 | Brevet_Wallis_2_dec_2017 | https://www.apmep.fr/IMG/pdf/Brevet_Wallis_2_dec_2017.pdf |
| 10 | 2017 | Brevet_sept-_2017_Polynesie_DV | https://www.apmep.fr/IMG/pdf/Brevet_sept-_2017_Polynesie_DV.pdf |
| 11 | 2017 | brevet_metropole_lacaze_29_juin_2017 | https://www.apmep.fr/IMG/pdf/brevet_metropole_lacaze_29_juin_2017.pdf |
| 12 | 2018 | Brevet_Amerique_Sud_30_nov_2018_DV | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_Sud_30_nov_2018_DV.pdf |
| 13 | 2018 | Brevet_Amerique_du_Nord_5_juin_2018_FK_2 | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_du_Nord_5_juin_2018_FK_2.pdf |
| 14 | 2018 | Brevet_Asie_25_juin_2018-2 | https://www.apmep.fr/IMG/pdf/Brevet_Asie_25_juin_2018-2.pdf |
| 15 | 2018 | Brevet_Caledonie_10_12_2018 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_10_12_2018.pdf |
| 16 | 2018 | Brevet_Caledonie_mars_2019 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_mars_2019.pdf |
| 17 | 2018 | Brevet_Metropole_20_sept_2018_DV | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_20_sept_2018_DV.pdf |
| 18 | 2018 | Brevet_Polynesie_10_09_2018_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_10_09_2018_DV-2.pdf |
| 19 | 2018 | Brevet_Polynesie_2_juillet_2018-DV | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_2_juillet_2018-DV.pdf |
| 20 | 2018 | Brevet_Pondichery_3_mai_2018_Picaud | https://www.apmep.fr/IMG/pdf/Brevet_Pondichery_3_mai_2018_Picaud.pdf |
| 21 | 2018 | Brevet_etranger_18_juin_2018_DV | https://www.apmep.fr/IMG/pdf/Brevet_etranger_18_juin_2018_DV.pdf |
| 22 | 2018 | Brevet_metropole_Reunion_28_juin2018_FH-2 | https://www.apmep.fr/IMG/pdf/Brevet_metropole_Reunion_28_juin2018_FH-2.pdf |
| 23 | 2019 | Brevet_AmeriqueSud_29_11_2019_DV | https://www.apmep.fr/IMG/pdf/Brevet_AmeriqueSud_29_11_2019_DV.pdf |
| 24 | 2019 | Brevet_Amerique_du_Nord_4_juin_2019_FK | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_du_Nord_4_juin_2019_FK.pdf |
| 25 | 2019 | Brevet_Antilles_27_juin_2019_DV | https://www.apmep.fr/IMG/pdf/Brevet_Antilles_27_juin_2019_DV.pdf |
| 26 | 2019 | Brevet_Asie_24_juin_2019_DV | https://www.apmep.fr/IMG/pdf/Brevet_Asie_24_juin_2019_DV.pdf |
| 27 | 2019 | Brevet_Caledonie_9_12_2019-2 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_9_12_2019-2.pdf |
| 28 | 2019 | Brevet_Caledonie_fev_2020_2 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_fev_2020_2.pdf |
| 29 | 2019 | Brevet_Grece_18_juin_2019 | https://www.apmep.fr/IMG/pdf/Brevet_Grece_18_juin_2019.pdf |
| 30 | 2019 | Brevet_Metropole_16_sept_2019 | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_16_sept_2019.pdf |
| 31 | 2019 | Brevet_Metropole_1_juillet_2019_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_1_juillet_2019_DV-2.pdf |
| 32 | 2019 | Brevet_Polynesie_1_juillet_2019 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_1_juillet_2019.pdf |
| 33 | 2019 | Brevet_Polynesie_sept_2019_3 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_sept_2019_3.pdf |
| 34 | 2019 | Brevet_centres_etrangers_14_juin_2019 | https://www.apmep.fr/IMG/pdf/Brevet_centres_etrangers_14_juin_2019.pdf |
| 35 | 2019 | Brevet_metro_secours_27_juin_2019_DV | https://www.apmep.fr/IMG/pdf/Brevet_metro_secours_27_juin_2019_DV.pdf |
| 36 | 2020 | Brevet_Amerique_Nord_sept_2020_DV | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_Nord_sept_2020_DV.pdf |
| 37 | 2020 | Brevet_Caledonie_dec_2020_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_dec_2020_DV-2.pdf |
| 38 | 2020 | Brevet_etranger_sept_2020_DV | https://www.apmep.fr/IMG/pdf/Brevet_etranger_sept_2020_DV.pdf |
| 39 | 2020 | brevet_metropole_sept_2020_dv-2 | https://www.apmep.fr/IMG/pdf/brevet_metropole_sept_2020_dv-2.pdf |
| 40 | 2020 | brevet_polynesie_sept_2020_dv | https://www.apmep.fr/IMG/pdf/brevet_polynesie_sept_2020_dv.pdf |
| 41 | 2021 | Asie_Brevet_21_juin_2021_DV-3 | https://www.apmep.fr/IMG/pdf/Asie_Brevet_21_juin_2021_DV-3.pdf |
| 42 | 2021 | Brevet_Asie_secours_juin_2021_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Asie_secours_juin_2021_DV-2.pdf |
| 43 | 2021 | Brevet_Caledonie_7_12_2021_DV | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_7_12_2021_DV.pdf |
| 44 | 2021 | Brevet_Caledonie_fev_2022_DV | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_fev_2022_DV.pdf |
| 45 | 2021 | Brevet_Metropole_13_sept_2021_DV-3 | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_13_sept_2021_DV-3.pdf |
| 46 | 2021 | brevet_am_du_sud_nov_2021_dv | https://www.apmep.fr/IMG/pdf/brevet_am_du_sud_nov_2021_dv.pdf |
| 47 | 2021 | brevet_amerique_du_nord_2021_fk | https://www.apmep.fr/IMG/pdf/brevet_amerique_du_nord_2021_fk.pdf |
| 48 | 2021 | brevet_centres_etrangers_g1_2021_fk | https://www.apmep.fr/IMG/pdf/brevet_centres_etrangers_g1_2021_fk.pdf |
| 49 | 2021 | brevet_metropole_28_06_2021_dv | https://www.apmep.fr/IMG/pdf/brevet_metropole_28_06_2021_dv.pdf |
| 50 | 2021 | brevet_polynesie_25_06_2021_dv | https://www.apmep.fr/IMG/pdf/brevet_polynesie_25_06_2021_dv.pdf |
| 51 | 2022 | Brevet_Amerique_Nord_juin_2022_DV_FK-3 | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_Nord_juin_2022_DV_FK-3.pdf |
| 52 | 2022 | Brevet_Amerique_Sud_16_11_2022_DV | https://www.apmep.fr/IMG/pdf/Brevet_Amerique_Sud_16_11_2022_DV.pdf |
| 53 | 2022 | Brevet_Caledonie_13_12_2022_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_13_12_2022_DV-2.pdf |
| 54 | 2022 | Brevet_Metropole_secours_30_juin_2022_DV | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_secours_30_juin_2022_DV.pdf |
| 55 | 2022 | Brevet_Polynesie_sept_2022_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_sept_2022_DV-2.pdf |
| 56 | 2022 | Brevet_metro_juin_2022_DV | https://www.apmep.fr/IMG/pdf/Brevet_metro_juin_2022_DV.pdf |
| 57 | 2022 | brevet_asie_juin_2022_fk | https://www.apmep.fr/IMG/pdf/brevet_asie_juin_2022_fk.pdf |
| 58 | 2022 | brevet_centres_etrangers_14_06_2022_dv | https://www.apmep.fr/IMG/pdf/brevet_centres_etrangers_14_06_2022_dv.pdf |
| 59 | 2022 | brevet_metropole_sept_2022_dv | https://www.apmep.fr/IMG/pdf/brevet_metropole_sept_2022_dv.pdf |
| 60 | 2022 | brevet_polynesie_23_juin_2022_dv | https://www.apmep.fr/IMG/pdf/brevet_polynesie_23_juin_2022_dv.pdf |
| 61 | 2023 | Brevet_Am_du_Sud_16_11_2023_DV_2 | https://www.apmep.fr/IMG/pdf/Brevet_Am_du_Sud_16_11_2023_DV_2.pdf |
| 62 | 2023 | Brevet_Ameri_Nord_mai_2023_DV | https://www.apmep.fr/IMG/pdf/Brevet_Ameri_Nord_mai_2023_DV.pdf |
| 63 | 2023 | Brevet_Caledonie_7_12_2023_DV | https://www.apmep.fr/IMG/pdf/Brevet_Caledonie_7_12_2023_DV.pdf |
| 64 | 2023 | Brevet_Etranger_gr_I_14_juin_2023_DV | https://www.apmep.fr/IMG/pdf/Brevet_Etranger_gr_I_14_juin_2023_DV.pdf |
| 65 | 2023 | Brevet_Metropole_18_sept_2023_DV | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_18_sept_2023_DV.pdf |
| 66 | 2023 | Brevet_Metropole_26_juin_2023_FK | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_26_juin_2023_FK.pdf |
| 67 | 2023 | Brevet_Polynesie_23_06_2023_FH_2 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_23_06_2023_FH_2.pdf |
| 68 | 2023 | Brevet_Polynesie_sept_2023_DV_3 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_sept_2023_DV_3.pdf |
| 69 | 2023 | DNB_Asie_19_juin_2023_FH | https://www.apmep.fr/IMG/pdf/DNB_Asie_19_juin_2023_FH.pdf |
| 70 | 2024 | Brevet_19_09_2024_Metro_Ant__DV_3 | https://www.apmep.fr/IMG/pdf/Brevet_19_09_2024_Metro_Ant__DV_3.pdf |
| 71 | 2024 | Brevet_Ameri_Nord_mai_2024_FK | https://www.apmep.fr/IMG/pdf/Brevet_Ameri_Nord_mai_2024_FK.pdf |
| 72 | 2024 | Brevet_Asie_18_06_2024_DV | https://www.apmep.fr/IMG/pdf/Brevet_Asie_18_06_2024_DV.pdf |
| 73 | 2024 | Brevet_Centres_Etrangers_juin_2024_FK | https://www.apmep.fr/IMG/pdf/Brevet_Centres_Etrangers_juin_2024_FK.pdf |
| 74 | 2024 | Brevet_Martinique_3_07_2024_DV | https://www.apmep.fr/IMG/pdf/Brevet_Martinique_3_07_2024_DV.pdf |
| 75 | 2024 | Brevet_Metropole_1_07_2024_DV | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_1_07_2024_DV.pdf |
| 76 | 2024 | Brevet_Polynesie_27_06_2024_DV-2 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_27_06_2024_DV-2.pdf |
| 77 | 2024 | Brevet_Polynesie_sept_2024_DV_2 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_sept_2024_DV_2.pdf |
| 78 | 2024 | Brevet__Am_de_Sud_2_12_2024_DVFH_3 | https://www.apmep.fr/IMG/pdf/Brevet__Am_de_Sud_2_12_2024_DVFH_3.pdf |
| 79 | 2025 | Brevet_0_A_2026_DV | https://www.apmep.fr/IMG/pdf/Brevet_0_A_2026_DV.pdf |
| 80 | 2025 | Brevet_0_B_2026_DV | https://www.apmep.fr/IMG/pdf/Brevet_0_B_2026_DV.pdf |
| 81 | 2025 | Brevet_8_9_2025_Polynesie_DV | https://www.apmep.fr/IMG/pdf/Brevet_8_9_2025_Polynesie_DV.pdf |
| 82 | 2025 | Brevet_Am_du_Nord_4_06_2025_DV_JCS_PS | https://www.apmep.fr/IMG/pdf/Brevet_Am_du_Nord_4_06_2025_DV_JCS_PS.pdf |
| 83 | 2025 | Brevet_Ameri_du_Sud_27_11_2025_MCB4 | https://www.apmep.fr/IMG/pdf/Brevet_Ameri_du_Sud_27_11_2025_MCB4.pdf |
| 84 | 2025 | Brevet_Asie_9_06_2025_JCS_FH2 | https://www.apmep.fr/IMG/pdf/Brevet_Asie_9_06_2025_JCS_FH2.pdf |
| 85 | 2025 | Brevet_Me_tropole_26_06_2025_FK | https://www.apmep.fr/IMG/pdf/Brevet_Me_tropole_26_06_2025_FK.pdf |
| 86 | 2025 | Brevet_Metropole_sept_2025_DV | https://www.apmep.fr/IMG/pdf/Brevet_Metropole_sept_2025_DV.pdf |
| 87 | 2025 | Brevet_Nlle_Caledonie_11_12_2025_DV_2 | https://www.apmep.fr/IMG/pdf/Brevet_Nlle_Caledonie_11_12_2025_DV_2.pdf |
| 88 | 2025 | Brevet_Polynesie_26_06_2025_DV_2 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_26_06_2025_DV_2.pdf |
| 89 | 2025 | Brevet_etranger_16_06_2025_DV | https://www.apmep.fr/IMG/pdf/Brevet_etranger_16_06_2025_DV.pdf |
| 90 | 2026 | Brevet_Ameri_Nord_3_06_2026_DV | https://www.apmep.fr/IMG/pdf/Brevet_Ameri_Nord_3_06_2026_DV.pdf |
| 91 | 2026 | Brevet_Ameriq_du_Sud_25-11-2026_DV | https://www.apmep.fr/IMG/pdf/Brevet_Ameriq_du_Sud_25-11-2026_DV.pdf |
| 92 | 2026 | Brevet_Polynesie_26_juin_2026_DV-3 | https://www.apmep.fr/IMG/pdf/Brevet_Polynesie_26_juin_2026_DV-3.pdf |
| 93 | 2026 | DNB_generale_Sujet_2026-06-15_Asie_DV-v3 | https://www.apmep.fr/IMG/pdf/DNB_generale_Sujet_2026-06-15_Asie_DV-v3.pdf |
| 94 | 2026 | DNB_generale_Sujet_2026-06-18_Centres-etrangers_DV-v3 | https://www.apmep.fr/IMG/pdf/DNB_generale_Sujet_2026-06-18_Centres-etrangers_DV-v3.pdf |
| 95 | 2026 | DNB_generale_Sujet_2026-06-30_Antilles-Guyane_DV-v2 | https://www.apmep.fr/IMG/pdf/DNB_generale_Sujet_2026-06-30_Antilles-Guyane_DV-v2.pdf |
| 96 | 2026 | DNB_generale_Sujet_2026-06-30_Metropole_FK-v2 | https://www.apmep.fr/IMG/pdf/DNB_generale_Sujet_2026-06-30_Metropole_FK-v2.pdf |
| 97 | 2026 | DNB_generale_Sujet_2026-09-07_polynesie-FB | https://www.apmep.fr/IMG/pdf/DNB_generale_Sujet_2026-09-07_polynesie-FB.pdf |
| 98 | 2026 | DNB_generale_Sujet_2026-09-10_Metropole_FB | https://www.apmep.fr/IMG/pdf/DNB_generale_Sujet_2026-09-10_Metropole_FB.pdf |

---

## 2. Frequency table by topic

### 2.1 How the count was made — read this before trusting a number

- Each of the 96 papers was converted with `pdftotext -layout`, normalised (NFKC), and tested with one regular expression
  per topic (the « Topic (as detected) » column says what the rule looks for). A paper counts **once** per topic, whatever
  the number of questions. `[read]`
- This is a **presence** count, not a points count, and it detects **words in the statement**. Its limits:
  - **Pythagore is never named** in any of the 96 papers (0 hits for « Pythagore »), and Thalès is named in 1 `[read]`.
    The statements say « Montrer que AB = … » or give parallel lines. So the rows « triangle rectangle en », « parallel
    lines given » and « montrer que deux droites sont parallèles » are proxies for the configurations, not proofs that
    the theorem was used. Some « montrer que les droites sont parallèles » may be solved by two perpendiculars rather than by
    the converse of Thalès; I did not check which `[inferred]`.
  - Anything carried only by a figure, a Scratch screenshot or a table image is invisible if the PDF has no text for it.
    The Scratch rule was corrected after a manual read showed Métropole 2024 had a Scratch programme the first rule missed
    (case of « Quand … est cliqué ») `[read]`. The four 2017–2019 papers with no Scratch hit all have a « programme de
    calcul » that may be a Scratch image `[inferred]`.
  - The √ glyph is lost or absent in the extraction: « racine carrée » and √ give 0 papers. Square roots are used inside
    every Pythagoras computation but almost never written in a statement `[inferred]`.
  - « Moyenne » excludes « vitesse moyenne ». « Boule » alone was rejected (probability urns); only « sphère », « boule de
    rayon », « volume d'une boule » etc. count.
- **Manual check.** I read in full the 2026 Métropole, Asie, Centres étrangers, Polynésie, Antilles-Guyane, Polynésie
  (sept.), Métropole (sept.), Amérique du Sud and Amérique du Nord papers' part 1, the 2026 Métropole part 2, the two sujets
  0 2026, Métropole June 2017, Métropole June 2023 and Centres étrangers 2022 (exercise by exercise), and compared with the
  scan. The scan agreed on every topic it reported; it missed one Scratch programme (fixed) and, on Centres étrangers 2022,
  may have missed a trigonometric step inside an area computation `[read]`.
- Classes: **almost every paper** ≥ 75 % of the 96; **regular** 25–74 %; **rare** 1–24 %; **never seen** 0.

### 2.2 The table (96 exam papers, 2017–2026; sujets 0 excluded)

Lesson numbers are the `#` of `docs/curriculum/net-3e/REVIEW.md`. « — » = no lesson of the 3e net.

| Topic (as detected) | Platform lesson(s) | All 96 | 2017–19 (35) | 2020–22 (25) | 2023–25 (27) | 2026 (9) | Class |
|---|---|---|---|---|---|---|---|
| Décomposition en produit de facteurs premiers | 0 `decomposer-en-facteurs-premiers` | 37 (39 %) | 4 | 15 | 16 | 2 | regular |
| « nombre premier » mentioned (often inside a probability question) | 0 | 23 (24 %) | 9 | 8 | 5 | 1 | rare |
| Diviseurs, divisibilité, plus grand nombre de lots (« sachets ») | 1 `trouver-le-pgcd`, 3 `multiples-et-diviseurs-communs` | 24 (25 %) | 9 | 5 | 4 | 6 | regular |
| Fraction irréductible (word « irréductible ») | 2 `fraction-irreductible`, 14 | 14 (15 %) | 6 | 8 | 0 | 0 | rare |
| Développer / factoriser (instruction words) | 5–7 | 25 (26 %) | 6 | 6 | 8 | 5 | regular |
| Produit de deux binômes (x+a)(x+b) written in the paper | 6 `double-distributivite`, 7 `difference-de-deux-carres` | 39 (41 %) | 7 | 12 | 17 | 3 | regular |
| Programme de calcul (« Choisir un nombre ») | 8 `prouver-avec-le-calcul-litteral` | 53 (55 %) | 19 | 13 | 15 | 6 | regular |
| Prouver pour tout nombre / quel que soit | 8 | 22 (23 %) | 6 | 9 | 5 | 2 | rare |
| Équation / résoudre | 15 `mettre-un-probleme-en-equation` | 35 (36 %) | 8 | 8 | 12 | 7 | regular |
| Équation produit nul (x−a)(x−b)=0 | 16 `equation-produit-nul` | 8 (8 %) | 0 | 3 | 4 | 1 | rare |
| Fonction (notation f(x), courbe représentative) | 19–21, 31–34 | 67 (70 %) | 19 | 20 | 22 | 6 | regular |
| Image / antécédent | 19 `notion-de-fonction`, 20, 21 | 35 (36 %) | 9 | 8 | 14 | 4 | regular |
| Lecture graphique | 20 `lire-une-fonction` | 39 (41 %) | 16 | 10 | 9 | 4 | regular |
| Fonction linéaire / affine named | 31 `fonction-lineaire`, 32 `fonction-affine` | 18 (19 %) | 5 | 6 | 6 | 1 | rare |
| Pourcentage (any %) | 33 (partly); appliquer un % = 5e/4e | 82 (85 %) | 32 | 22 | 21 | 7 | almost every paper |
| Augmentation / baisse de t % | 33 `pourcentage-d-evolution` | 38 (40 %) | 10 | 11 | 10 | 7 | regular |
| Proportionnalité (word) | 31 (partly); 5e–4e | 27 (28 %) | 11 | 7 | 7 | 2 | regular |
| Ratio a : b | — (none) | 12 (12 %) | 2 | 4 | 6 | 0 | rare |
| Puissances de 10 négatives / « puissance » | 23 `puissances-d-exposant-negatif` | 20 (21 %) | 6 | 3 | 9 | 2 | rare |
| Notation / écriture scientifique | 24 `notation-scientifique-en-probleme` | 13 (14 %) | 1 | 2 | 5 | 5 | rare |
| Racine carrée written (√, « racine ») | 25 `racine-carree-en-probleme` | 0 (0 %) | 0 | 0 | 0 | 0 | never seen |
| Triangle « rectangle en » (Pythagore / trigo setting) | 25, 29 (Pythagore itself = 4e) | 43 (45 %) | 10 | 11 | 16 | 6 | regular |
| Montrer qu'un triangle est rectangle | — (4e: réciproque de Pythagore) | 18 (19 %) | 2 | 6 | 6 | 4 | rare |
| Parallel lines given (Thalès setting) | 11 `thales-configuration-papillon`, 4e Thalès | 42 (44 %) | 5 | 11 | 19 | 7 | regular |
| Montrer que deux droites sont parallèles | 12 `reciproque-de-thales` | 23 (24 %) | 5 | 4 | 10 | 4 | rare |
| Triangles semblables | 10 `triangles-semblables` | 10 (10 %) | 4 | 1 | 4 | 1 | rare |
| Trigonométrie (cos/sin/tan, angle au degré) | 27–29 | 39 (41 %) | 10 | 10 | 13 | 6 | regular |
| Moyenne (not « vitesse moyenne ») | 36 `etendue-d-une-serie` | 55 (57 %) | 21 | 16 | 14 | 4 | regular |
| Médiane | 36 | 47 (49 %) | 12 | 16 | 12 | 7 | regular |
| Étendue | 36 | 36 (38 %) | 13 | 11 | 11 | 1 | regular |
| Diagramme (barres, circulaire) | 36–37 (reading) | 13 (14 %) | 7 | 1 | 2 | 3 | rare |
| Histogramme | 37 `histogramme` | 1 (1 %) | 1 | 0 | 0 | 0 | rare |
| Probabilité | 38 `probabilite-une-epreuve` | 83 (86 %) | 28 | 20 | 27 | 8 | almost every paper |
| Deux épreuves / tirage avec remise / tableau double entrée | 39 `probabilite-deux-epreuves` | 13 (14 %) | 6 | 3 | 3 | 1 | rare |
| Fréquence | 40 `frequence-et-probabilite` | 13 (14 %) | 6 | 3 | 2 | 2 | rare |
| Tableur (cellule, formule) | — (none; 40 P1 mentions it) | 65 (68 %) | 26 | 16 | 17 | 6 | regular |
| Scratch / script / programme à blocs | 42–44 | 92 (96 %) | 31 | 25 | 27 | 7 | almost every paper |
| Boucle « répéter » | 43 `boucles-et-conditions` | 62 (65 %) | 22 | 17 | 20 | 3 | regular |
| Bloc personnalisé (« définir », « bloc ») | 42 `programmer-des-blocs-personnalises` | 57 (59 %) | 21 | 15 | 18 | 3 | regular |
| Condition si … alors / sinon | 43 | 22 (23 %) | 7 | 8 | 6 | 1 | rare |
| Rotation | 46 `rotation` | 16 (17 %) | 6 | 6 | 4 | 0 | rare |
| Homothétie | 47 `homothetie`, 48 | 21 (22 %) | 6 | 4 | 9 | 2 | rare |
| Agrandissement / réduction (named) | 48 `effet-d-une-homothetie` | 14 (15 %) | 6 | 3 | 5 | 0 | rare |
| Translation | — (4e) | 19 (20 %) | 5 | 5 | 7 | 2 | rare |
| Symétrie axiale / centrale | — (6e/5e) | 22 (23 %) | 5 | 10 | 4 | 3 | rare |
| Frise / pavage / rosace | 49 `frises-pavages-rosaces` | 13 (14 %) | 6 | 5 | 2 | 0 | rare |
| Volume (any) | 52 + 4e/5e volumes | 67 (70 %) | 23 | 19 | 20 | 5 | regular |
| Boule / sphère (volume) | 52 `volume-boule-et-assemblages` | 18 (19 %) | 5 | 9 | 2 | 2 | rare |
| Cône / pyramide | 52 (assemblages; formula = 4e) | 17 (18 %) | 8 | 4 | 3 | 2 | rare |
| Cylindre | 52 (formula = 5e) | 25 (26 %) | 14 | 5 | 4 | 2 | regular |
| Vitesse (km/h, m/s) | 53 `grandeurs-composees`, 54 | 61 (64 %) | 21 | 19 | 15 | 6 | regular |
| Débit / masse volumique | 53, 54 | 12 (12 %) | 5 | 1 | 4 | 2 | rare |
| Latitude / longitude | 56 `se-reperer-sur-une-sphere` | 4 (4 %) | 2 | 0 | 2 | 0 | rare |
| Patron / perspective / vues | 57 `representations-des-solides` | 8 (8 %) | 3 | 1 | 4 | 0 | rare |
| Section plane | 58 `sections-planes` | 1 (1 %) | 0 | 0 | 0 | 1 | rare |
| Aire / périmètre | — (cycle 3–4) | 55 (57 %) | 14 | 13 | 21 | 7 | regular |
| Échelle (map/plan scale) | — (5e–4e) | 48 (50 %) | 21 | 10 | 15 | 2 | regular |
| Angles: somme, isocèle, équilatéral | — (5e) | 19 (20 %) | 4 | 6 | 6 | 3 | rare |
| Repère, coordonnées, abscisse | — (5e–4e) | 28 (29 %) | 9 | 7 | 8 | 4 | regular |
| Durées « h min » | — (cycle 3) | 14 (15 %) | 3 | 4 | 3 | 4 | rare |
| Énergie kWh | — | 8 (8 %) | 4 | 0 | 3 | 1 | rare |
| Paper contains a QCM | format | 49 (51 %) | 13 | 9 | 20 | 7 | regular |
| Vrai / faux, affirmations | format | 42 (44 %) | 18 | 15 | 8 | 1 | regular |
| Inéquation | — (not in 2020 programme) | 2 (2 %) | 2 | 0 | 0 | 0 | rare |

### 2.3 What the table says `[inferred from the table]`

- **Never missing**: algorithmics (Scratch, 96 %; only the two Métropole 2026 papers have none), probability (86 %),
  percentages (85 %), volume (70 %), functions (70 %), spreadsheet (68 %), mean (57 %), « programme de calcul » (55 %).
- **The trend since 2023 is towards classical geometry and algebra**: parallel-lines (Thalès) settings 14 % → 44 % → 70 %
  → 78 % across the four periods; « montrer que deux droites sont parallèles » 14 % → 16 % → 37 % → 44 %; product of two
  binomials written in the statement 20 % → 48 % → 63 %; the décomposition en facteurs premiers 11 % (2017–19) → 60 %
  (2020–22) → 59 % (2023–25). In 2017–2019 papers were long contextual tasks (the 2017 Métropole paper: urn, Scratch,
  capacitor graph, photovoltaic energy, swimming speed, IMC document, jam proportions) `[read]`.
- **2026 shows the new format's effect**: notation scientifique, a rare topic before (8 of 87 papers 2017–2025), appears
  in 5 of 9 papers in 2026 — 4 times as a part 1 automatism (Asie, Centres étrangers, Polynésie, Métropole) `[read]`. The spreadsheet and Scratch dropped in Métropole
  (neither June nor September 2026 has them) `[read]`.
- **Percentages mean two different skills**: « appliquer un pourcentage » (85 % of papers) belongs to 5e–4e; the 3e
  lesson 33 (augmentation / baisse de t %) is the narrower « percentage of change » row: 40 %, and 7 of 9 papers in 2026.

### 2.4 Published frequency analyses, compared

No official (DEPP, Eduscol, APMEP) topic-frequency analysis of the brevet's maths papers was found. Three commercial
blogs publish one:

| Source | Their claim | Their basis | My count |
|---|---|---|---|
| allomaths.com, « Brevet maths 2026 : les notions qui tombent le plus souvent » — https://allomaths.com/blog-brevet-maths-notions-frequentes/ `[snippet]` | Équations, Pythagore, probabilités, statistiques, fonctions affines/linéaires: « plus de 9 sujets sur 10 »; Thalès, trigonométrie, volumes, puissances/racines, algorithmique, factorisation, proportionnalité/pourcentages: « 6 à 8 sujets sur 10 »; transformations, notation scientifique, équation produit nul: « une année sur deux ou moins » | « sujets officiels … des dernières années (métropole) »; no years, no count | Probability 86 % ✔. Functions 70 % (named linéaire/affine only 19 %) — lower than « 9/10 ». Thalès setting 44 % overall but 70 % since 2023 ✔ for recent years. Algorithmics 96 % — **higher** than their « 6–8/10 ». Produit nul 8 %, homothétie 22 % ✔ « rare ». Notation scientifique 14 % overall ✔, but 5/9 in 2026 |
| innovaweb.fr, « Sujets probables brevet 2026 » — https://innovaweb.fr/fr/blog/sujets-probables-brevet-2026 `[snippet]` | 2021–2025: probabilités-statistiques, Thalès/Pythagore/trigo, calcul littéral-équations « quasi systématique »; Scratch « très fréquent »; arithmétique « occasionnel » | « Fréquence sur 2021–2025 »; no paper count | 2023–2025 décomposition en facteurs premiers = 16/27 (59 %) — **not** « occasionnel »; Scratch 27/27 in 2023–2025 — « quasi systématique », not just « très fréquent » |
| sherpas.com, « Qu'est-ce qui tombe le plus souvent au brevet de maths » — https://sherpas.com/blog/parents/a/sujets-frequents-maths-brevet/ `[snippet]` | (Métropole) Scratch every year 2018–2025, none in 2026; tableur in 2023 and 2025, not 2024 nor 2026; probability a whole exercise in 2024 and 2025, only in the automatisms in 2026 | « en épluchant les sujets des dernières sessions » | Métropole 2026: no Scratch, no spreadsheet ✔ `[read]`; Métropole 2024: no spreadsheet ✔, Scratch present ✔; Métropole 2023 and 2025: spreadsheet present ✔ |

My reading: the blogs are right on the big blocks and wrong in two places that matter for the platform — **algorithmics
and arithmetic are more frequent than they say** (2023–2025) `[inferred]`.

---

## 3. The automatisms part

### 3.1 Is 2026 the first session with it? Yes.

- The 2026 papers all open with « Partie 1 – Automatismes – 6 points – 20 minutes », calculator forbidden, copy collected
  before part 2 (« Restitution de la copie du candidat à l'issue de la partie 1 ») — 9 of 9 papers `[read]`. The word « automatismes » occurs in the 9 papers of 2026 and the 2 sujets 0 and in **no** 2017–2025 paper `[read: word
  search of the 98 texts]`.
- The two « sujets 0 » for 2026 (origin not checked; APMEP, « Brevet 2025 et sujets 0 2026 ») have the same structure `[read]`.
- The format is the one the 2027 note de service keeps (local README, `05_bo_special4_2026…`) — the 2027 session is the
  second with it `[read: local README]`. The 2027 reference papers are the two local files; I found **no other 2027
  « sujet zéro »** online (searched Eduscol/education.gouv; only « dnb-sujet-de-reference-mathematiques-serie-generale-n02 »
  turned up, which is the local n°2) `[snippet]`.
- Format differences seen: Métropole and Polynésie June 2026 and Antilles-Guyane write « AUTOMATISMES – QCM » or « une
  seule réponse est possible … Une réponse fausse … n'enlève aucun point » (several questions are 4-choice QCM); the others
  mix free short answers and QCM (« Pour les questions à choix multiple, une seule réponse est exacte ») `[read]`. Most
  papers have 9 questions; Amérique du Nord 2026 has 8 (question 5 in two parts), Asie 2026 has a 9 a/b `[read]`.
  Part 2 exercises are no longer 4 × 4 points as in the reference papers: e.g. Métropole 2026 = 3 + 4 + 3 + 2 + …,
  Amérique du Nord 2026 opens with 2.5 points `[read]`.

### 3.2 Question by question (9 papers of 2026 + 2 sujets 0 + 2 reference papers)

All `[read]` from the APMEP texts; source URLs in section 1 (rows 1–2 = sujets 0; 2026 rows at the end of the list).

| Paper | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 |
|---|---|---|---|---|---|---|---|---|---|
| Sujet 0 A 2026 | tiers de 18 | 240 min en heures | médiane de 5 notes | abscisse sur droite graduée | 3e angle d'un triangle rectangle | quel calcul donne cos(ABC) | Thalès emboîté: AD | 25 % de 300 (complément) | Scratch: compléter « répéter … fois », « tourner de … degrés » (carré) |
| Sujet 0 B 2026 | angle droit en degrés | moyenne de 4 notes (QCM) | 25 % de 800 | graphique température: écart 8 h–16 h | 45 km à 90 km/h: durée (QCM) | périmètre d'un losange | 4x − 3 = 20: quel calcul (QCM) | Thalès: écrire l'égalité de rapports | Scratch: résultat d'un programme de calcul pour 1 |
| Amérique du Nord, 3 juin | somme de fractions | prix après −10 % | nature d'un quadrilatère (diagonales codées) | 5x − 15 = 20 | abscisse; coordonnées d'un point | médiane de 9 valeurs | formule de AB: 5×cos 60 … (QCM) | un diviseur de 387 | — |
| Asie, 15 juin | écriture scientifique de 45 310 (QCM) | développer (4x−3)(4x+3) (QCM) | volume d'un pavé (QCM) | divisibilité par 9 de 2025/2026 (QCM) | 9 km en 45 min: vitesse | probabilité, roue à 10 secteurs | 60 € −10 % | angle d'un triangle (figure) | diagramme en barres: effectif total; note médiane |
| Centres étrangers, 18 juin | médiane de 5 températures (négatifs) | image d'un motif par une translation (pavage) | probabilité: 3 rouges/5 vertes | compléter cos(LKJ) = …/… | notation scientifique de 311 200 000 | distance: 2 h 30 à 40 km/h | forme factorisée de 5x + 5 (QCM) | calcul du prix après −10 % (QCM) | graphique marée: durée au-dessus de 4 m (QCM) |
| Polynésie, 26 juin | médiane de 7 valeurs | notation scientifique de 0,000 457 | aire d'un triangle | probabilité (beignets) | 800 € −10 % | développer 4y(3y − 1) | 3,57 L = … cm³ | image de 4 par f(x) = 3x − 5 | nature d'un quadrilatère codé (QCM) |
| Métropole, 30 juin | 0,75 en fraction | −4,7 + 3,5 | tableau de proportionnalité | probabilité boule bleue (QCM) | 10x + 16 = −64 (QCM) | notation scientifique de 0,004 58 (QCM) | diagramme circulaire: effectif | périmètre d'une figure (QCM, mm vs mm²) | cos(EDF) dans un triangle 6-8-10 (QCM) |
| Antilles-Guyane, 30 juin | coordonnées d'un point | symétrique par symétrie centrale (quadrillage) | quel calcul donne l'aire d'un triangle (QCM) | fréquence de « pile » sur 10 lancers | moitié de n (QCM) | 1/10 d'heure en min (QCM) | moyenne de 4 valeurs | angle x (isocèle, 120°) | 15 km à 20 km/h: durée |
| Polynésie remplacement, 7 sept. | réduire 4x + 3x | médiane de 5 valeurs | 25 % de 160 € | 3e angle d'un triangle | compléter cos(DEF) | développer a(3a − 2) | quelle justification de « divisible par 3 » | aire d'un disque de diamètre 6 (QCM) | périmètre en fonction de x (QCM) |
| Métropole-Antilles-Guyane, 10 sept. | abscisse sur droite graduée | 4x + 6x (QCM) | probabilité de l'événement contraire (0,4) | 7 h 10 + 53 min | 150 € +10 % (QCM) | graphique taille/âge: lecture inverse | divisible par 3 (QCM) | 3e angle (QCM) | quotient de deux fractions |
| Amérique du Sud, 25 nov. | probabilité « nombre pair » | différence de fractions | aire d'une figure composée | transformation entre deux triangles (QCM) | un diviseur de 297 | valeur de −3x + 5 pour x = 4 | pourcentage de femmes (130/250) | vitesse: 2,4 km en 3 min | médiane de 8 valeurs |
| Référence n°1 (2027, local) | 3/5 − 1/4 irréductible | 3,1×10² − 5×10 + 2,1×10⁻¹ | (5 + 2√3)(5 − 2√3) | ranger 1,25 ; 1 + 3/100 ; 1,3 ; 7/4 | 3x − 2 = 25 | réduire 3a − 1 − 4(2a + 3) | image par une translation | Thalès emboîté: AE | 15 € +20 % |
| Référence n°2 (2027, local) | 2,5 − 5,5 + 3×4 | 100³×10⁻² en puissance de 10 | côté d'un carré d'aire 49 | entier de 5 chiffres divisible par 9 finissant par 7 | factoriser 9x² − 25 | 3x − 2 = 2x + 5 | longueur du rectangle du patron d'un cylindre | rosace: centre et angle des 2 rotations | Scratch: valeur manquante pour obtenir une figure |

### 3.3 Count over the 9 real 2026 automatisms parts `[read, counted by me from the table above]`

| Automatism | Papers (of 9) | Where | Platform lesson |
|---|---|---|---|
| Médiane (6) or moyenne (1) of a small series | 7 | AN, Asie, CE, Pol, PolR, AS; AG (mean) | 36 |
| Appliquer une baisse/hausse de t %, prendre t % de, exprimer en % | 7 | AN, Asie, CE, Pol, PolR, MetS, AS | 33 (and 5e–4e) |
| Probabilité d'un tirage simple (incl. contraire) or fréquence | 7 | Asie, CE, Pol, Met, MetS, AS; AG (fréquence) | 38, 40 |
| Aire, périmètre, volume usuel | 6 | Asie, Pol, Met, AG, PolR, AS | — (cycle 3–4) |
| Développer / réduire / factoriser simple | 5 | Asie, CE, Pol, PolR, MetS | 5–7 |
| Divisibilité, un diviseur | 5 | AN, Asie, PolR, MetS, AS | 1 (critères = 5e–4e) |
| Cosinus (or sin/cos formula) in a right triangle | 4 | AN, CE, Met, PolR | 27 |
| Notation scientifique | 4 | Asie, CE, Pol, Met | 24 |
| Vitesse–distance–durée | 4 | Asie, CE, AG, AS | 53 |
| Angle d'un triangle (somme, isocèle) | 4 | Asie, AG, PolR, MetS | — (5e) |
| Fractions (calcul, écriture décimale) | 4 | AN, Met, MetS, AS | 14 |
| Repère, abscisse, coordonnées | 3 | AN, AG, MetS | — (5e–4e) |
| Transformation (translation, symétrie centrale, identifier) | 3 | CE, AG, AS | — (5e–4e) |
| Conversions, durées, horaires | 3 | Pol, AG, MetS | — (cycle 3) |
| Lecture d'un graphique (deux grandeurs) | 2 | CE, MetS | 20 |
| Équation ax + b = c | 2 | AN, Met | 15 (4e level) |
| Nature d'un quadrilatère par codage | 2 | AN, Pol | — (5e) |
| Diagramme (circulaire, barres) | 2 | Met, Asie | 36 |
| Image par une fonction affine / valeur d'une expression | 2 | Pol; AS | 19, 32 |
| Tableau de proportionnalité; relatifs; moitié de n | 1 each | Met; Met; AG | — |
| Scratch | **0** (both sujets 0 and réf. n°2 have one) | — | 42–44 |
| Thalès | **0** (both sujets 0 and réf. n°1 have one) | — | 11 (4e) |

AN = Amérique du Nord, CE = Centres étrangers, Pol = Polynésie juin, PolR = Polynésie remplacement sept., Met = Métropole
juin, MetS = Métropole-Antilles-Guyane sept., AG = Antilles-Guyane juin, AS = Amérique du Sud.

Reading `[inferred]`: in the real 2026 papers, part 1 drew mostly on 5e–4e automatisms of the official list
(`automatismes_475708.txt`), almost nothing specific to 3e: even the cosine and the scientific notation are 4e notions in the repères
(`reperes_c4_col4e.txt`: « définition du cosinus d'un angle », « notation scientifique … utilisée pour comparer ») `[read]`. The official
list announced Thalès « emboîtés » and the cosine as automatisms; the cosine fell 4 times, Thalès never.

---

## 4. Topics outside the 3e net that fell, and topics of the net never or rarely seen

### 4.1 Outside the net (no lesson of `REVIEW.md` carries them), with examples

All `[read]` (snippets in the scan output; paper names = section 1).

| Topic | Papers (of 96) | Examples |
|---|---|---|
| Appliquer / calculer un pourcentage | 82 | everywhere; « Plus de 20 % des médailles … sont en bronze » (Métropole 2026) |
| Tableur: formule à saisir dans une cellule | 65 | « Quelle formule doit-on saisir dans la cellule G2 » (Métropole juin 2023); `=2*A1+3` (Centres étrangers 2022) |
| Échelle d'un plan / d'une carte | 48 | — |
| Repère, coordonnées, abscisse | 28 | Amérique du Nord 2026 Q5; Antilles-Guyane 2026 Q1 |
| Réciproque de Pythagore (« le triangle est-il rectangle ? ») | 18 | Centres étrangers 2022 « Le triangle CDE est-il rectangle ? »; Métropole 2026 ex. 2 |
| Pythagore (direct) | proxy « rectangle en » 43 | Métropole 2023 « Montrer que la longueur AE est égale à 5,6 cm » |
| Translation, symétries | 19, 22 | Centres étrangers 2026 Q2; Antilles-Guyane 2026 Q2 |
| Ratio a : b | 12 | « ciment - gravier - sable … dans le ratio 2 : 7 : 5 » (Amérique du Nord 2024); « ratio 16 : 9 » (Asie 2021, Asie 2024) |
| Durées et horaires (h min) | 14 | « 28 h 50 min … 30 h 12 min » (Centres étrangers 2022) |
| Énergie (kWh) | 8 | Métropole 2017 photovoltaic exercise |
| Inéquation | 2 (2017, 2018 only) | Polynésie 2017, Centres étrangers 2018 |

Two points sit beside the net rather than outside: the **cosine** (lesson 27) is the only trig line asked in part 1, and
**proportionality** (27 papers, a 5e–4e notion) is reached only through lesson 31 `[inferred]`.

### 4.2 Lessons of the net rarely or never seen

| Lesson | Papers (of 96) | Comment |
|---|---|---|
| 56 `se-reperer-sur-une-sphere` (latitude/longitude) | 4 | Pondichéry 2018, Métropole-Réunion 2018, Polynésie sept. 2023, Amérique du Sud 2024; plus a sphere figure in Polynésie sept. 2025 `[read]` |
| 58 `sections-planes` | 1 | Asie 2026: « tronc de cône (cône coupé par un plan parallèle à sa base) » `[read]` |
| 37 `histogramme` | 1 | Polynésie juillet 2018 `[read]` |
| 57 `representations-des-solides` (patron, vues, perspective) | 8 | plus réf. n°2 Q7 (patron d'un cylindre) |
| 16 `equation-produit-nul` | 8 | all 2021 or later; always (ax+b)(cx+d) = 0 given, often to get antécédents of 0 `[read]` |
| 17 `equation-x-carre-egal-a` | 2 papers with « x² = number » written (2020–22) | « Trouver tous les nombres qui permettent d'obtenir 169 » (Amérique du Sud 2026 ex. 1) is this skill in disguise `[read]`; the word count understates it `[inferred]` |
| 10 `triangles-semblables` | 10 | 5 of them in 2023 or later, including Métropole 2026 ex. 2 « Montrer que les triangles ABC et ADE sont semblables » `[read]` |
| 46 `rotation` | 16 | mostly « image d'une figure par la rotation qui transforme … » in a pavage/QCM `[read]`; none in 2026 |
| 47–48 `homothetie`, `effet-d-une-homothetie` | 21 homothétie; 14 agrandissement/réduction named | Antilles-Guyane 2026 « choisir le rapport de cette homothétie » (QCM); Amérique du Nord 2024 « homothétie de centre O et de rapport (−3) » |
| 49 `frises-pavages-rosaces` | 13 | none named in 2026 part 2; réf. n°2 Q8 has a rosace |
| 39 `probabilite-deux-epreuves` | 13 (detected) | the rule looks for « deux fois / successivement / remet / tableau à double entrée » near « probabilité »; may undercount |
| 40 `frequence-et-probabilite` (« fréquence ») | 13 | Antilles-Guyane 2026 Q4 |
| 25 `racine-carree-en-probleme` | 0 written | see 2.1: the square root is implicit in every Pythagoras length |
| 2 `fraction-irreductible` | 14 (word « irréductible ») | none 2023–2026 exam papers; it reappears in sujet 0 B and réf. n°1 Q1 |
| 1 `trouver-le-pgcd` (the name PGCD) | 0 papers say « PGCD » | but « nombre maximal de sachets / lots / boîtes » with the two decompositions is a recurring exercise (Centres étrangers 2022, Métropole 2024, Métropole 2026, Amérique du Sud 2026, Polynésie sept. 2025 …) `[read]` |
| 44 `scripts-en-parallele` (two sprites interacting) | not measured | the rule cannot tell one sprite from two; not established |
| 34 `modeliser-avec-une-fonction` | — | covered de facto by the tariffs/graph exercises (réf. n°1 ex. 2) |

---

## 5. National assessments per grade

Sources: Eduscol 2026 « Présentation des exercices et des compétences évaluées » for 6e, 5e, 4e and the « Présentation
des évaluations nationales collège 2026 »; PDFs saved under `docs/curriculum/recherche/sources/dnb/evalnat/`. All `[read]`.

- 6e: https://eduscol.education.gouv.fr/sites/default/files/document/26eva6mathematiquesdocpro-129034.pdf
- 5e: https://eduscol.education.gouv.fr/sites/default/files/document/26eva5presentationexercicesetcompetencesma-129067.pdf
- 4e: https://eduscol.education.gouv.fr/sites/default/files/document/26eva4presentationexercicesetcompetencesma-129088.pdf
- Collège overview: https://eduscol.education.gouv.fr/sites/default/files/document/presentationevaluationsnationalescollege2026-129058.pdf

Common format: computer-based, 50 minutes, closed questions only (4-choice QCM or « tableau série »), automatic marking;
each pupil placed in one of three « groupes de maîtrise » per domain (« à besoins », « fragile », « satisfaisant »);
passation 7–25 September 2026 (5e: until 2 October) `[read]`.

| Grade | Since | Maths content (2026) |
|---|---|---|
| **Début de 6e** | rentrée 2017 | Domains: Nombres et calculs **30** questions, Grandeurs et mesures **18**, Espace et géométrie **14**; plus two « tests spécifiques »: **automatismes 23** questions and **résolution de problèmes 19**, on the cycle 3 programme. Sample automatisms: « La moitié de 8,10 est… », « 24 cm = … mm », « 5 centièmes est égal à… »; problems: « Combien va-t-on lui rendre ? », « réalité d'un segment de 10 cm » (scale), « chemin le plus court » |
| **Début de 5e** | rentrée 2024 | **Automatismes only, 30 questions** (« Ils ne visent pas à évaluer l'ensemble des connaissances … d'un élève entrant en cinquième »). Samples: « 35 × 1 000 + 64 = … », « 8 × … = 48 », « 126 + 99 = … », « Quel nombre est un multiple de 25 … de 50 ? », « 9,8 × 9,78 ≈ … », « 3,6 × 100 = … », « 712/100 = … », « 15,3 − 2,4 », encadrement de 9,998, a programme de calcul |
| **Début de 4e** | rentrée 2023 | Four domains on the cycle 4 programme (2020) and the attendus de 5e: Nombres et calculs **17**, Grandeurs et mesures **16**, Espace et géométrie **15**, Organisation et gestion de données–fonctions **15**; plus **automatismes 22** and **résolution de problèmes 19**. Competences named under Nombres et calculs include fractions ↔ decimals ↔ percentages, relatives on a number line, divisibility criteria 2-3-5-9-10, primes ≤ 30, decomposition into primes < 30, literal notation and substitution; Grandeurs: durées, aires/périmètres, volumes of pavé/prisme/cylindre, conversions incl. 1 L = 1 dm³, scale of a map. Sample automatisms: « multiplier par 0,1 », « moitié de 70 », « −5 + 7 », « a×a + a×3 + 7 », « 135 minutes autrement », « 12 × 7 + 12 × 3 », « 30 min à 18 km/h: quelle distance ? » |
| **3e** | — | **No national assessment.** The collège overview lists only a « Bibliothèque d'outils de positionnement en troisième: 1 module en Automatismes » (PDF to print, answer key, notice of groups) that teachers may use |

Earlier years: the 2025 results notes exist (DEPP, « Évaluations de début de quatrième 2025 – Résultats »,
https://www.education.gouv.fr/depp/evaluations-de-debut-de-quatrieme-2025-resultats-467815; and an analysis of the 4e
automatisms and problem-solving tests published January 2026) `[snippet]`; I did not open them. The search excerpt says
the share of 4e pupils in the two weakest maths groups was 33.1 % (2023) to 33.8 % (2025) `[snippet]`.

---

## 6. What I could not establish

1. **Points weight per topic.** The table counts presence, not points. A paper with one QCM line on homothety counts the
   same as a 20-point Thalès exercise.
2. **Pythagore and Thalès exactly.** Neither is named in the statements; the counts are proxies (§ 2.1). A manual
   exercise-by-exercise coding of the 96 papers would settle it; I hand-coded only 14 papers.
3. **Scratch « niveau 3 » points** (custom blocks, parallel scripts, « répéter jusqu'à »): the « définir / bloc » rule
   (57 papers) cannot tell a custom block from the word « bloc » in prose, and two interacting sprites were not measured.
4. **Probability with two épreuves** and **x² = a**: rules likely undercount.
5. **Official 2027 automatisms list**: no 2027 edition found (as in the local README); the October 2025 list
   (`automatismes_475708.txt`) is the latest seen.
6. **Any official frequency analysis**: none found from DEPP, Eduscol, IGÉSR or APMEP; only the blog tables of § 2.4.
7. **Eduscol « sujets des annales » page**: not opened; APMEP was used instead, so papers are APMEP's retyping, not the
   ministry PDFs. Three ministry PDFs of the 2026 maths paper exist at education.gouv.fr (documents 517553, 518657, 518132)
   `[snippet]`; I did not compare them with APMEP's text.
8. **Grades below 3e beyond the 2026 documents**: the 6e/4e item lists of earlier years and the DEPP result notes were not
   opened.
