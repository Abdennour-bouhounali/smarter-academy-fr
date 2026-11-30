# Legacy lessons — boss-final questions whose evidence is not recorded

> Written 2026-11-30 from the output of `php8.4 artisan smarter:import-content-registry` on the local database, after all 81
> legacy lessons were ported (docs/architecture/LEGACY_LESSONS.md §4, §7). The old questions are frozen: NOT edited.

An old boss-final question that lists SEVERAL learning points without roles (`learningPointIds: [a, b]`) is refused by
the assessment-item registry (Mastery V2: exactly one primary point): the importer prints « item refusé … il faut exactement
un learning point principal », the item is not in `assessment_items`, and the evidence the old boss final sends for it
(`isCorrect` + `answer.picked`, the old payload) answers **422 « Charge utile de preuve obsolète : envoyez la réponse, pas
sa correction. »** (`LearningEvidenceController`: no server-judged item, and `MASTERY_ACCEPT_LEGACY_EVIDENCE` is off); the
old offline queue drops it. Seen in a browser on 2026-11-30: the boss of 5e `probabilites-5e` sent 10 evidence, the 5 listed
below answered 422, the 5 others 201. The student still plays the question, sees his score, and the attempt is
stored (`PUT /lessons/{code}/final-test-attempt`); only its contribution to mastery is lost. `npm run validate:lessons`
warns on each of them (same count).

**109 questions in 45 of the 81 lessons** — 6e 23, 5e 16, 4e 7, 3e 63. 2 list three points, the others two.

**One more is lost the same way though imported**: 6e `graphiques` `gr-e7` — its `correct` is computed (`minIndex(METEO)`),
so the registry exports it `evaluation: client`, and the controller refuses a legacy payload for a client-evaluated item
with the same 422. **110 boss questions in all** do not reach mastery.

| Grade | Lesson | Count | Questions |
|---|---|---|---|
| 6e | `nombres-entiers` | 1 | `nombres-entiers-boss-e3` |
| 6e | `droites-segments` | 1 | `ds-e9` |
| 6e | `constructions-geometriques` | 2 | `cg-e5`, `cg-e8` |
| 6e | `quatre-operations` | 3 | `boss-pizzas-2`, `quatre-operations-flash-04`, `quatre-operations-flash-05` |
| 6e | `angles` | 3 | `an-e4`, `an-e6`, `an-e10` (3 points) |
| 6e | `proportionnalite` | 1 | `pr-e10` |
| 6e | `masses` | 4 | `ms-e5`, `ms-e6`, `ms-e8`, `ms-e10` |
| 6e | `aires` | 2 | `ai-e3`, `ai-e10` |
| 6e | `perimetres` | 1 | `pe-e10` |
| 6e | `durees` | 3 | `du-e7`, `du-e9`, `du-e10` |
| 6e | `algorithmique-programmation` | 2 | `algo-e3`, `algo-e9` (3 points) |
| 5e | `operations-5e` | 2 | `op5-e4`, `op5-e6` |
| 5e | `statistiques-5e` | 2 | `stat5-e3`, `stat5-e10` |
| 5e | `probabilites-5e` | 5 | `prob5-e2`, `prob5-e4`, `prob5-e7`, `prob5-e8`, `prob5-e9` |
| 5e | `nombres-relatifs-5e` | 1 | `nr5-e9` |
| 5e | `calcul-litteral-5e` | 1 | `cl5-e10` |
| 5e | `proportionnalite-5e` | 1 | `prop5-e9` |
| 5e | `reperage-5e` | 1 | `rep5-e9` |
| 5e | `fonctions-5e` | 1 | `fonc5-e10` |
| 5e | `representations-espace-5e` | 2 | `re5-e6`, `re5-e10` |
| 4e | `raisonnement-problemes-4e` | 1 | `rp4-e10` |
| 4e | `statistiques-4e` | 1 | `st4-e10` |
| 4e | `proportionnalite-4e` | 1 | `p4-e10` |
| 4e | `grandeurs-composees-4e` | 1 | `gc-e10` |
| 4e | `fonctions-4e` | 1 | `f4-e10` |
| 4e | `transformations-4e` | 2 | `tr4-e6`, `tr4-e10` |
| 3e | `calcul-litteral-algebrique` | 4 | `cl-e3`, `cl-e4`, `cl-e5`, `cl-e10` |
| 3e | `thales-3e` | 2 | `th-e3`, `th-e10` |
| 3e | `resolution-problemes-3e` | 3 | `rp-e4`, `rp-e7`, `rp-e10` |
| 3e | `fonctions-3e` | 2 | `fo-e2`, `fo-e8` |
| 3e | `representation-graphique-3e` | 3 | `rg-e5`, `rg-e6`, `rg-e10` |
| 3e | `lecture-graphique-3e` | 2 | `lg-e1`, `lg-e7` |
| 3e | `puissances-3e` | 2 | `pu-e7`, `pu-e10` |
| 3e | `pythagore-3e` | 2 | `py-e1`, `py-e5` |
| 3e | `trigonometrie-triangle-rectangle-3e` | 4 | `tg-e1`, `tg-e2`, `tg-e5`, `tg-e9` |
| 3e | `proportionnalite-3e` | 3 | `pr-e5`, `pr-e7`, `pr-e9` |
| 3e | `fonctions-lineaires-3e` | 3 | `fl-e1`, `fl-e2`, `fl-e4` |
| 3e | `fonctions-affines-3e` | 4 | `fa-e1`, `fa-e3`, `fa-e6`, `fa-e7` |
| 3e | `modelisation-3e` | 2 | `mo-e8`, `mo-e10` |
| 3e | `statistiques-3e` | 5 | `st-e2`, `st-e7`, `st-e8`, `st-e9`, `st-e10` |
| 3e | `probabilites-3e` | 6 | `pb-e4`, `pb-e5`, `pb-e6`, `pb-e8`, `pb-e9`, `pb-e10` |
| 3e | `triangles-3e` | 7 | `tr-e2`, `tr-e3`, `tr-e5`, `tr-e6`, `tr-e7`, `tr-e9`, `tr-e10` |
| 3e | `translations-vecteurs-3e` | 3 | `tv-e3`, `tv-e7`, `tv-e10` |
| 3e | `reperage-droite-plan-3e` | 4 | `rd-e3`, `rd-e8`, `rd-e9`, `rd-e10` |
| 3e | `representation-espace-3e` | 2 | `re-e4`, `re-e10` |

To close a gap without touching the old code: the v2 lesson that replaces the chapter (LEGACY_LESSONS.md §5). Re-run the
import and re-count after any port or retirement.
