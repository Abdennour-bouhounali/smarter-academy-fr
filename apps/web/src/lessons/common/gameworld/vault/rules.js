/**
 * THE VAULT'S RULES — PURE (tested by `rules.test.js`): the CLAIMS a written answer of unit 4 makes, and the lesson
 * object a vault lesson gives the platform. No new claim kind: an answer about a fraction is a `fraction` claim, an
 * answer about an equation is a `poly` claim whose terms are CONSTANTS built from what he typed (`kit/claims.js`, the
 * same rule as the server's `ClaimVerifier`). Each builder returns `evidence(values)` for a `written` round or a part
 * of a `brevet` round; `at` says which holes of the template it reads.
 * A claim is true exactly when the holes it reads hold the right answer — so a template that carries evidence holds
 * ONLY those holes (an extra hole that is wrong would make a true claim on a refused answer: the kit then drops it).
 */
import { slabLesson, tx } from '../slabYard';
import { shuffle } from '../kit/random';

const int = (v) => Number.isInteger(v);
const NEVER = { kind: 'poly', terms: [], out: [0, 0, 0] }; // a claim that is never right (an empty or broken answer)
const claimOf = (key, claim, point) => ({ key, ...(point ? { point } : {}), claim });

/** « p/q »: the fraction he wrote equals a/b AND is irreducible. An integer answer is written with q = 1 (`whole`). */
export const fractionOf =
  (key, [a, b], { at = [0, 1], point } = {}) =>
  (values) => {
    const p = values[at[0]],
      q = at[1] === null ? 1 : values[at[1]];
    return claimOf(key, int(p) && int(q) && p >= 0 && q > 0 ? { kind: 'fraction', a, b, p, q } : NEVER, point);
  };

/** « x = v »: v is the solution of ax + b = cx + d (integers): a·v + b − c·v − d = 0. */
export const solutionOf =
  (key, [a, b, c, d], { at = 0, point } = {}) =>
  (values) => {
    const v = values[at];
    return claimOf(
      key,
      int(v)
        ? {
            kind: 'poly',
            terms: [
              { k: a, f: [[0, v]] },
              { k: b, f: [] },
              { k: -c, f: [[0, v]] },
              { k: -d, f: [] },
            ],
            out: [0, 0, 0],
          }
        : NEVER,
      point,
    );
  };

/** « x = u ou x = v »: (ax + b)(cx + d) = ac(x − u)(x − v) as polynomials — the two zeros, each once (integers). */
export const rootsOf =
  (key, [a, b], [c, d], { at = [0, 1], point } = {}) =>
  (values) => {
    const [u, v] = at.map((i) => values[i]);
    return claimOf(
      key,
      int(u) && int(v)
        ? {
            kind: 'poly',
            terms: [
              {
                k: 1,
                f: [
                  [a, b],
                  [c, d],
                ],
              },
            ],
            out: [a * c, -a * c * (u + v), a * c * u * v],
          }
        : NEVER,
      point,
    );
  };

/** « x = u ou x = v » for x² = a (a a perfect square): (x − u)(x − v) = x² − a. */
export const squareRootsOf =
  (key, a, { at = [0, 1], point } = {}) =>
  (values) => {
    const [u, v] = at.map((i) => values[i]);
    return claimOf(
      key,
      int(u) && int(v)
        ? {
            kind: 'poly',
            terms: [
              {
                k: 1,
                f: [
                  [1, -u],
                  [1, -v],
                ],
              },
            ],
            out: [1, 0, -a],
          }
        : NEVER,
      point,
    );
  };

/**
 * What a vault lesson gives the platform: the slab yard's lesson object (`slabLesson`), its rules with their formulas
 * and one sentence to keep (`notes`), and what « Espace d’entraînement » reads (`practice`: the lesson's
 * `world/practice.js`), « Fiche de connaissances » (`cards`, `knowledge`).
 */
export function vaultLesson({ yard, evidence, text, practice, cards, knowledge, notes = {} }) {
  const base = slabLesson({ yard, evidence, text });
  const rules = Object.fromEntries(
    Object.entries(base.rules).map(([key, r]) => [
      key,
      {
        ...r,
        // a line is ONE formula only when it holds no French word (« ou », « et », « si »… are words, not a product
        // of letters: typeset as one formula they would be glued in italics); a sentence stays a sentence
        math: r.lines.map((l) =>
          /[=+−×]/.test(l) && !/[a-zéèàù]{3,}|(^|\s)(ou|et|si|de|le|la|on|un)(\s|$)/i.test(l) ? tx(l) : `\\text{${l}}`,
        ),
        notes: [notes[key] ?? ''],
      },
    ]),
  );
  return {
    ...base,
    rules,
    ...(practice
      ? {
          ladder: practice.ladder,
          practiceMap: practice.PRACTICE_MAP,
          sittings: practice.sittings,
          journey: practice.makeJourney(yard.steps.length),
        }
      : {}),
    cards,
    knowledge,
    text: {
      ...base.text,
      levels: practice?.LEVEL_NAMES ?? {},
      summary: practice?.SUMMARY_NODE,
      worlds: {},
      busy: '',
    },
  };
}

// ───────────────────────────── the waves of a run ─────────────────────────────
/**
 * ONE QUESTION OF A RUN OF ZÉRO, as data (`kit/ladder.js`): { type, key, q, o: [three answers], why: [per answer, null
 * for the right one], gates: [0, 1, 2], good }. `right` and each slip [text, why] are sentences (their `$…$` typeset);
 * null when two answers read the same — the ladder then asks again.
 */
export function makeWave(rand, base, right, slips) {
  const all = shuffle(rand, [{ t: right, why: null }, ...slips.map(([t, why]) => ({ t, why }))]);
  if (new Set(all.map((o) => o.t)).size < 3) return null;
  return {
    ...base,
    o: all.map((o) => o.t),
    why: all.map((o) => o.why),
    gates: [0, 1, 2],
    good: all.findIndex((o) => o.why === null),
  };
}
export const isRight = (w, n) => n === w.good;
/**
 * The `gen` of a yard's run (`arcade({ gen })`) from the lesson's wave generators: each call draws one wave of one of
 * `kinds` ([kind, params]) in turn, asked again while the numbers do not make a fair wave.
 */
export function runOf(generators, kinds, rand = Math.random) {
  let turn = 0;
  return () => {
    for (let tries = 0; tries < 200; tries++) {
      const [kind, params] = kinds[turn % kinds.length];
      const w = generators[kind](rand, params ?? {});
      if (!w) continue;
      turn += 1;
      return { q: w.q, o: w.o, a: w.good, why: w.why };
    }
    throw new Error('no fair wave');
  };
}

/**
 * « [n1] … [n2] … [n3] »: one to three NATURALS under 1000 he typed are exactly the numbers expected (a translation
 * « x + (x + [12]) = [58] », a check « 5 × 4 − 3 = [17] »). Sent as ONE constant: n1 + 1000·n2 + 1000²·n3 — two answers
 * that differ in one number never give the same constant.
 */
export const numbersOf =
  (key, expected, { at = expected.map((_, i) => i), point } = {}) =>
  (values) => {
    const v = at.map((i) => values[i]);
    const fits = (x) => int(x) && x >= 0 && x < 1000;
    if (expected.length > 3 || !expected.every(fits) || !v.every(fits)) return claimOf(key, NEVER, point);
    const term = (x, i) => ({
      k: i === 0 ? 1 : 1000,
      f:
        i === 2
          ? [
              [0, 1000],
              [0, x],
            ]
          : [[0, x]],
    });
    return claimOf(
      key,
      { kind: 'poly', terms: v.map(term), out: [0, 0, expected.reduce((t, x, i) => t + x * 1000 ** i, 0)] },
      point,
    );
  };
