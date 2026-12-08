/**
 * The EVIDENCE of lesson `prouver-avec-le-calcul-litteral` — PURE. Which answers count (a written answer, first try, no
 * help, never the « Démo ») is the yard's and the kit's rule (`slabYard/engine/rules.js › roundEvidence`,
 * `kit/evidence.js`); the verdict of a claim is the kit's (`kit/claims.js`, kind `poly`, the same rule as the server's).
 * Here: the savoir-faire each key proves, and the CLAIM each written answer makes.
 *
 * The keys and the learning points (`learning_points.lock.json` › `3e_prouver-avec-le-calcul-litteral_P1…P4`):
 *   P1 « traduire un programme de calcul par une expression littérale »              ← 🗝 machine
 *   P2 « prouver que deux programmes donnent toujours le même résultat »             ← 🗝 preuve (and the brevet)
 *   P3 « réfuter une affirmation générale par un contre-exemple numérique »          ← 🗝 contre-exemple
 *   P4 « prouver une propriété des entiers en les écrivant avec une lettre »         ← 🗝 entiers
 *
 * THE RULE OF A CLAIM: the claim is TRUE exactly when the round accepts the WHOLE answer (`world/evidence.test.js`
 * enumerates right and wrong answers). A claim `poly` says « Σ k·Π(a·x + b) = c2·x² + c1·x + c0 »: the expression of the
 * question (`terms`, never the student's) and what he wrote (`out`).
 * A claim states ONE equality. When an answer is a chain of several lines (« … = x² + [4]x + [4] − 4 = x² + [4]x »), the
 * claim is the line the learning point is about, and it is made only when every OTHER line of the answer holds too —
 * each checked here by the kit's verifier, the server's rule (`also`); otherwise the claim made cannot be true. So the
 * server re-computes the main line; the other lines (and a choice « oui / non », and « the two values differ » of a
 * counter-example) are checked in the browser only.
 */
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';
import { signedTerm } from '../../../../../../common/gameworld/slabYard';

/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { machine: 'P1', preuve: 'P2', 'contre-exemple': 'P3', entiers: 'P4' };
export const evidence = createEvidence({ grade: '3e', points: POINTS });

const claimOf = (terms, out) => ({ kind: 'poly', terms, out });
/** A number typed in a box, or null (never 0 for an empty box: `null + 1` would be 1). */
const typed = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const plus = (v, c) => (typed(v) === null ? null : v + c);
const times = (k, v) => (typed(v) === null ? null : k * v);
/** The main claim when `others` all hold (each is checked by the server's rule), else a claim that cannot be true. */
const also = (key, main, others) => ({
  key,
  claim: others.every(Boolean) ? main : { ...main, out: [main.out[0], main.out[1], null] },
});
const holds = (c) => evidence.verify(c);

/** « … = [c1]x [±] [c0] » — the values of the template: c1 typed, the sign chosen, c0 typed. */
export const linearSigned =
  (key, terms) =>
  ([c1, sign, c0]) => ({ key, claim: claimOf(terms, [0, typed(c1), signedTerm(sign, c0)]) });

/**
 * « (x + 2)² − 4 = x² + [h1]x + [h2] − 4 = x² + [h3]x » — the reduced form (the last line) against the programme; the
 * line before it must hold too.
 */
export const squareChain =
  (key, terms) =>
  ([h1, h2, h3]) =>
    also(key, claimOf(terms, [1, typed(h3), 0]), [holds(claimOf(terms, [1, typed(h1), plus(h2, -4)]))]);

/**
 * « 2(x + [h0]) − 10 = [h1]x + [h2] − 10 = [h3]x » — the reduced form against the programme; the translation
 * 2(x + h0) − 10 and the expanded line must hold too.
 */
export const programmeChain =
  (key, terms) =>
  ([h0, h1, h2, h3]) =>
    also(key, claimOf(terms, [0, typed(h3), 0]), [
      holds(claimOf(terms, [0, 2, plus(times(2, h0), -10)])),
      holds(claimOf(terms, [0, typed(h1), plus(h2, -10)])),
    ]);

/** « A = 2x et B = [h]x : [oui | non] » — B reduced against programme B, when he says « oui ». */
export const sameResult =
  (key, terms) =>
  ([h, word]) =>
    also(key, claimOf(terms, [0, typed(h), 0]), [word === 'oui']);

/**
 * « pour x = [n] : x² + 6 = [v1] et 5x = [v2] » — a counter-example of « x² + 6 = 5x ». The claim: the value he
 * computed for x² + 6 at HIS n (constant terms: x² + 6 at n is 1·(0·x + n)·(0·x + n) + 6). Made only when his value of
 * 5x at n holds too AND the two values differ (that is what makes n a counter-example: the claim can state only an
 * equality, so « they differ » is the browser's check).
 */
export const counterExample =
  (key, { square, times: k }) =>
  ([choice, v1, v2]) => {
    const n = choice === '' || choice === undefined ? null : Number(choice);
    const at = Number.isInteger(n) ? n : 0;
    const left = claimOf(
      [
        {
          k: 1,
          f: [
            [0, at],
            [0, at],
          ],
        },
        { k: square, f: [] },
      ],
      [0, 0, Number.isInteger(n) ? typed(v1) : null],
    );
    const rightSide = claimOf([{ k, f: [[0, at]] }], [0, 0, typed(v2)]);
    return also(key, left, [holds(rightSide), typed(v1) !== typed(v2)]);
  };

/** « n + (n + 1) + (n + 2) = [h1]n + [h2] = 3(n + [h3]) » — the reduced sum; its factorization must hold too. */
export const integersChain =
  (key, terms) =>
  ([h1, h2, h3]) =>
    also(key, claimOf(terms, [0, typed(h1), typed(h2)]), [holds(claimOf(terms, [0, 3, times(3, h3)]))]);
