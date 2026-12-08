/**
 * THE SLAB YARD'S RULES OF STATE — PURE: the platform's save, the answers that count, the lesson object a lesson
 * gives the platform. Tested by `rules.test.js`.
 */
import { counts, guardEvidence } from '../../kit/evidence';

// ───────────────────────────── the save ─────────────────────────────
/**
 * The platform's save of a slab-yard lesson (written through `runtimeCallbacks › onSave`, so `kit/storyEnd.js` reads
 * `finished` and `kit/saveSync.js` copies it to the server):
 *   { v: 1, stage: <steps that have a star>, keys: [<key ids of the key steps that have a star>],
 *     keysEver: [<every key ever earned: `keys`, and those of the save he started from — the unit's recap reads it>],
 *     finished: <every step has a star>,
 *     yard: { stars: { <step id>: 1–3 }, gems: { <step id>: 1 }, best: { <step id>: the arcade's best score } } }
 */
export function toSave(yard, steps, ever = []) {
  const starred = (s) => (yard.stars[s.id] ?? 0) > 0;
  const keys = steps.filter((s) => s.key && starred(s)).map((s) => s.key.id);
  return {
    v: 1,
    stage: steps.filter(starred).length,
    keys,
    keysEver: keysEverOf({ keysEver: ever, keys }, steps),
    finished: steps.length > 0 && steps.every(starred),
    yard: {
      stars: { ...yard.stars },
      gems: { ...yard.gems },
      best: { ...(yard.best ?? {}) },
      // the diamonds he holds (won in the runs and the bets, spent on hints) and the questions he slipped on, to meet again
      wallet: yard.wallet ?? 0,
      slips: [...(yard.slips ?? [])],
    },
  };
}
/** Every key a save says was ever earned, in the lesson's order — only keys the lesson still has. */
export function keysEverOf(save, steps) {
  const held = new Set([
    ...(Array.isArray(save?.keysEver) ? save.keysEver : []),
    ...(Array.isArray(save?.keys) ? save.keys : []),
  ]);
  return steps.filter((s) => s.key && held.has(s.key.id)).map((s) => s.key.id);
}
/** The yard's own part of a save — empty for no save, another version, or a step the lesson no longer has. */
export function fromSave(save, steps) {
  const ids = new Set(steps.map((s) => s.id));
  const keep = (o, ok) => Object.fromEntries(Object.entries(o ?? {}).filter(([id, v]) => ids.has(id) && ok(v)));
  if (!save || save.v !== 1 || typeof save.yard !== 'object' || !save.yard)
    return { stars: {}, gems: {}, best: {}, wallet: 0, slips: [] };
  return {
    stars: keep(save.yard.stars, (v) => Number.isInteger(v) && v >= 1 && v <= 3),
    gems: keep(save.yard.gems, (v) => v === 1),
    best: keep(save.yard.best, (v) => Number.isInteger(v) && v >= 0 && v <= 1e6),
    wallet: Number.isInteger(save.yard.wallet) && save.yard.wallet >= 0 ? Math.min(save.yard.wallet, 999) : 0,
    slips: (Array.isArray(save.yard.slips) ? save.yard.slips : [])
      .filter((it) => it && typeof it.q === 'string' && Array.isArray(it.o) && Number.isInteger(it.a))
      .slice(0, 8),
  };
}

// ───────────────────────────── the answers that count ─────────────────────────────
/**
 * The evidence of one written answer, or null when it does not count. The kit's rule (`kit/evidence.js`): a FIRST try
 * with no help opened; and the yard's own: never an answer the « Démo » solver typed, never in a teacher's preview.
 * `spec.evidence(values)` is the lesson's: { key, claim }. A wrong answer whose claim would verify true is not sent
 * (`guardEvidence`).
 */
export function roundEvidence({ spec, values, ok, firstTry, helped = false, solved = false, preview = false }) {
  if (!spec?.evidence || solved || preview || !counts({ firstTry, helped })) return null;
  return guardEvidence(spec.evidence(values), ok);
}

// ───────────────────────────── the lesson object ─────────────────────────────
/**
 * What a slab-yard lesson gives the platform (`lesson.pack.js › world.content`), built from its yard:
 *   yard   { title, tagline, world, hello, goals, next?: { title, path }, steps }  (GAME_WORLD.md « The slab yard »)
 *   keys   the key ids, in the order of the steps         rules   { <key id>: { icon, title, lines, math?, notes? } }
 *   keysFromModules(done)  the keys whose step names a module he completed
 *   evidence  the lesson's `createEvidence(…)`            text    { title, subtitle }
 */
export function slabLesson({ yard, evidence, text }) {
  const keySteps = yard.steps.filter((s) => s.key);
  return {
    yard,
    keys: keySteps.map((s) => s.key.id),
    rules: Object.fromEntries(
      keySteps.map((s) => [
        s.key.id,
        {
          icon: s.key.icon ?? '🗝',
          title: s.key.name,
          lines: s.key.rule.split('\n'),
          // the key's examples (LaTeX) and what each says, when the yard gives them: the class board's naming card and
          // copybook read them (CLASS_SESSION.md §5ter)
          ...(s.key.math ? { math: s.key.math } : {}),
          ...(s.key.notes ? { notes: s.key.notes } : {}),
        },
      ]),
    ),
    keysFromModules(done = []) {
      const set = new Set(done.map(Number));
      return keySteps.filter((s) => Number.isInteger(s.module) && set.has(s.module)).map((s) => s.key.id);
    },
    evidence,
    text: text ?? { title: yard.title, subtitle: yard.tagline },
  };
}
