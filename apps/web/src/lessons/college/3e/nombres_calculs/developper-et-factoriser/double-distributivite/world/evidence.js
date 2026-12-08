/**
 * The EVIDENCE of lesson `double-distributivite` — PURE. Which answers count (a written answer, first try, no help,
 * never the « Démo ») is the yard's and the kit's rule (`slabYard/engine/rules.js › roundEvidence`,
 * `kit/evidence.js`); the verdict of a claim is the kit's (`kit/claims.js`, kind `poly`, the same rule as the server's).
 * Here: the savoir-faire each key proves, and the CLAIM each written answer makes.
 *
 * The keys and the learning points (`learning_points.lock.json` › `3e_double-distributivite_P1…P4`):
 *   P1 « développer (a + b)(c + d) : chaque terme par chaque terme »              ← 🗝 quatre-produits
 *   P2 « démontrer l’égalité avec deux distributivités simples »                   ← 🗝 preuve
 *   P3 « développer et réduire avec des moins et des termes isolés »               ← 🗝 signes
 *   P4 « contrôler un développement en remplaçant la lettre par une valeur »       ← 🗝 controle
 * Each point has a written answer in the story: P1 « (x + 6)(x + 7) » at the end of key 1, P2 « x(x + 9) + 8(x + 9) »
 * at the end of key 2, P3 the two written answers of key 3, P4 the check at x = 2 of key 4; and the brevet's
 * questions 1 (P1) and 3 (P3).
 *
 * THE RULE OF A CLAIM: the claim is TRUE exactly when the round accepts the WHOLE answer (`world/evidence.test.js`
 * enumerates right and wrong answers). A claim `poly` says « Σ k·Π(a·x + b) = c2·x² + c1·x + c0 »: the expression of
 * the question (`terms`, never the student's) and what he wrote (`out`). A number written after a sign he chose
 * (« − [5] ») is read by `signedTerm`: « + [−5] » is not the shape the round accepts, so it claims nothing true.
 * The CHECK of key 4 (P4) types numbers, not an expression: its claim carries them on the three coefficients — the
 * value of the first factor on x², of the second on x, and the value both sides take (the same number typed twice, or
 * nothing) on the constant, each side of the claim computed from the question's own numbers (`checkAt`).
 */
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';
import { signedTerm } from '../../../../../../common/gameworld/slabYard';

/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { 'quatre-produits': 'P1', preuve: 'P2', signes: 'P3', controle: 'P4' };
export const evidence = createEvidence({ grade: '3e', points: POINTS });

const poly = (key, terms, out) => ({ key, claim: { kind: 'poly', terms, out } });

/** « … = x² + [c1]x + [c0] » — the x² and the « + » are printed, both numbers typed. */
export const quadPlus =
  (key, terms) =>
  ([c1, c0]) =>
    poly(key, terms, [1, c1, c0]);

/** « … = x² [±] [c1]x [±] [c0] » — the x² is printed, each sign chosen, each number typed. */
export const quadSigned =
  (key, terms) =>
  ([s1, c1, s0, c0]) =>
    poly(key, terms, [1, signedTerm(s1, c1), signedTerm(s0, c0)]);

/** « … = [c1]x [±] [c0] » — c1 typed (with its sign), the sign of c0 chosen, c0 typed. */
export const linearSigned =
  (key, terms) =>
  ([c1, sign, c0]) =>
    poly(key, terms, [0, c1, signedTerm(sign, c0)]);

/**
 * The check at x = at of « (a1·x + b1)(a2·x + b2) = c2·x² + c1·x + c0 »: « (…)(…) = [f1] × [f2] = [p] ; … = [q] ».
 * The claim: (a1·at + b1)·x² + (a2·at + b2)·x + (a1·at + b1)(a2·at + b2) = f1·x² + f2·x + (p if p = q).
 */
export const checkAt =
  (key, [[a1, b1], [a2, b2]], at) =>
  ([f1, f2, p, q]) =>
    poly(
      key,
      [
        {
          k: a1 * at + b1,
          f: [
            [1, 0],
            [1, 0],
          ],
        },
        { k: a2 * at + b2, f: [[1, 0]] },
        {
          k: 1,
          f: [
            [0, a1 * at + b1],
            [0, a2 * at + b2],
          ],
        },
      ],
      [f1, f2, p === q ? p : null],
    );
