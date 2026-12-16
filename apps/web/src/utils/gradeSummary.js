/**
 * Ce que le LOT D'ENTRÉE sait du catalogue (docs/architecture/BUNDLE_BOUNDARIES.md §3, « Catalogue »).
 *
 * `@smarter-academy/core` (`coursesData.js`) porte le catalogue complet des quatre années — ≈ 95 Ko gzip de JSON,
 * qui grossit à chaque leçon publiée. Le code du premier téléchargement (barre latérale, `StudentLayout`)
 * n'a besoin que de la liste des classes : elle est calculée au build par le catalogue lui-même (plugin `virtual:grade-summary`, vite.config.js) — jamais retapée.
 *
 * RÈGLE : aucun module du lot d'entrée n'importe `courseLevels`, `getLessonById`, `getUnitById`… Une page qui lit
 * le catalogue complet est PARESSEUSE (`lazy()`), ou charge le catalogue par `import()`.
 * `gradeSummary.test.js` garde l'égalité avec `getAllGrades()`.
 */
import SUMMARY from 'virtual:grade-summary';

/** Même forme que `getAllGrades()` de `@smarter-academy/core`. */
export const getAllGradesSummary = () => SUMMARY.grades;
