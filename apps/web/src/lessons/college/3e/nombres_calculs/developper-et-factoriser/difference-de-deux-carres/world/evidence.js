/**
 * The EVIDENCE of lesson `difference-de-deux-carres` — PURE. Which answers count (a written answer, first try, no help,
 * never the « Démo ») is the yard's and the kit's rule (`slabYard/engine/rules.js › roundEvidence`,
 * `kit/evidence.js`); the verdict of a claim is the kit's (`kit/claims.js`, kind `poly`, the same rule as the server's).
 * Here: the savoir-faire each key proves, and the CLAIM each written answer makes.
 *
 * THREE KEYS, FOUR SAVOIR-FAIRE (`learning_points.lock.json` › `3e_difference-de-deux-carres_P1…P4`):
 *   P1 « développer (a + b)(a − b) et reconnaître a² − b² »              ← 🗝 somme-difference
 *   P2 « reconnaître a² − b² et identifier a et b »                      ← an ANSWER of 🗝 factoriser (`point: 'P2'`)
 *   P3 « factoriser a² − b² »                                            ← 🗝 factoriser
 *   P4 « développer et factoriser avec (a + b)² et (a − b)² » (au-delà)  ← 🗝 carres
 * `createEvidence` maps a key to ONE point: the key « factoriser » is read as P3; the written answer that names a and b
 * carries `point: 'P2'`, and this lesson's `payloadOf` sends it under that point (as `triangles-semblables` does).
 * NOT VERIFIED against the server: it must accept P2 for a key whose own point is P3.
 *
 * THE RULE OF A CLAIM: the claim is TRUE exactly when the round accepts the WHOLE answer (`world/evidence.test.js`
 * enumerates right and wrong answers). A claim `poly` says « Σ k·Π(a·x + b) = c2·x² + c1·x + c0 ».
 *   - A DEVELOPMENT: `terms` = the question's product, `out` = what he wrote.
 *   - A FACTORISATION: `terms` = HIS factors, `out` = the question's polynomial. The template prints the shape
 *     « (x + [p])(x − [q]) »: a number he types after a printed sign must be a natural (`nat`), otherwise
 *     « (x + [−8])(x − [−8]) » would claim the true (x − 8)(x + 8) that the round refuses.
 *   - Naming a and b: `terms` = « (a)² − (b)² » with HIS a and b, `out` = the question's polynomial; a and b naturals,
 *     for the same reason ((−6x)² − (−11)² is the same polynomial; the round wants the sides).
 * A number written after a sign he chose (« − [1] ») is read by `signedTerm`.
 */
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';

/** The keys of the lesson. */
export const K = { produit: 'somme-difference', factoriser: 'factoriser', carres: 'carres' };
/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { 'somme-difference': 'P1', factoriser: 'P3', carres: 'P4' };
/** The savoir-faire proved by ANSWERS rather than by a key (read by scripts/validate-lessons.mjs, like POINTS). */
const ANSWER_POINTS = ['P2'];
const base = createEvidence({ grade: '3e', points: POINTS });
export const evidence = {
  ...base,
  payloadOf(lessonId, context, ev, attemptId) {
    if (!ANSWER_POINTS.includes(ev?.point)) return base.payloadOf(lessonId, context, ev, attemptId);
    return { attemptId, learningPoint: `3e_${lessonId}_${ev.point}`, context, claim: ev.claim };
  },
  /** The key whose step teaches each answer-proved savoir-faire (`kit/bankSitting.js › keysOfPoints`). */
  answerKeys: { P2: K.factoriser },
};

/** A typed natural, or null (a negative, a decimal, an empty box: not the shape the round accepts). */
export const nat = (v) => (Number.isInteger(v) && v >= 0 ? v : null);
/** −v, keeping null as null (−null would be the number 0). */
export const opp = (v) => (v === null || v === undefined ? null : -v);

const claimOf = (key, terms, out, point) => ({
  key,
  ...(point ? { point } : {}),
  claim: { kind: 'poly', terms, out },
});

/** A development: `terms` the question's, `out(values)` what he wrote, as [c2, c1, c0]. */
export const developed = (key, terms, out) => (values) => claimOf(key, terms, out(values));

/** A factorisation: `factors(values)` his factors [[a, b], [a, b]], `poly` the question's [c2, c1, c0]. */
export const factored = (key, factors, poly) => (values) => claimOf(key, [{ k: 1, f: factors(values) }], poly);

/** « P = ([a]x)² − [b]² »: a and b typed, `poly` the question's [c2, c1, c0]; proves P2. */
export const named = (key, poly) => (values) => {
  const [a, b] = values.map(nat);
  return claimOf(
    key,
    [
      {
        k: 1,
        f: [
          [a, 0],
          [a, 0],
        ],
      },
      {
        k: -1,
        f: [
          [0, b],
          [0, b],
        ],
      },
    ],
    poly,
    'P2',
  );
};
