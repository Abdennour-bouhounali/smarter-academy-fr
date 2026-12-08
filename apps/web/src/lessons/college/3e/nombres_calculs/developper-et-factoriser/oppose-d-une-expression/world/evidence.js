/**
 * The EVIDENCE of lesson `oppose-d-une-expression` — PURE. Which answers count (a written answer, first try, no help,
 * never the « Démo ») is the yard's and the kit's rule (`slabYard/engine/rules.js › roundEvidence`,
 * `kit/evidence.js`); the verdict of a claim is the kit's (`kit/claims.js`, kind `poly`, the same rule as the server's).
 * Here: the savoir-faire each key proves, and the CLAIM each written answer makes.
 *
 * The keys and the learning points (`learning_points.lock.json` › `3e_oppose-d-une-expression_P1…P3`):
 *   P1 « l’opposé d’une expression : changer le signe de chacun de ses termes »   ← 🗝 oppose
 *   P2 « supprimer des parenthèses précédées d’un moins, puis réduire »             ← 🗝 parenthese
 *   P3 « développer et réduire k(a + b) quand k est négatif »                       ← 🗝 facteur-negatif
 * Each point has its written answer in the story: P1 « −(6x − 11) » at the end of key 1, P2 and P3 at the end of keys 2
 * and 3, and the brevet's questions.
 *
 * THE RULE OF A CLAIM: the claim is TRUE exactly when the round accepts the WHOLE answer (`world/evidence.test.js`
 * enumerates right and wrong answers). A claim `poly` says « Σ k·Π(a·x + b) = c2·x² + c1·x + c0 »: the expression of
 * the question (`terms`, never the student's) and what he wrote (`out`). A number written after a sign he chose
 * (« − [5] ») is read by `signedTerm`: « + [−5] » is not the shape the round accepts, so it claims nothing true.
 */
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';
import { signedTerm } from '../../../../../../common/gameworld/slabYard';

/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { oppose: 'P1', parenthese: 'P2', 'facteur-negatif': 'P3' };
export const evidence = createEvidence({ grade: '3e', points: POINTS });

const poly = (key, terms, out) => ({ key, claim: { kind: 'poly', terms, out } });

/** « … = [c1]x [±] [c0] » — the values of the template: c1 typed, the sign chosen, c0 typed. */
export const linearSigned =
  (key, terms) =>
  ([c1, sign, c0]) =>
    poly(key, terms, [0, c1, signedTerm(sign, c0)]);

/** « … = [c1]x + [c0] » — the « + » is printed, both numbers typed. */
export const linearPlus =
  (key, terms) =>
  ([c1, c0]) =>
    poly(key, terms, [0, c1, c0]);
