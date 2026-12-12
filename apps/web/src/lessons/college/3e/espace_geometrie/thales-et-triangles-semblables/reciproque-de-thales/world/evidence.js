/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * The EVIDENCE of lesson `reciproque-de-thales` — PURE: the savoir-faire each key proves. Which answers count (a written
 * answer, first try, no help, never the « Démo ») is the kit's rule; the world sends each first try as a `numbers` claim
 * (`kit2d/world2d.js › ctx.evidence`).
 *
 * THREE KEYS, FOUR SAVOIR-FAIRE (`learning_points.lock.json` › `3e_reciproque-de-thales_P1…P4`):
 *   P1 « vérifier que les points sont alignés dans le même ordre »             ← 🗝 meme-ordre
 *   P2 « comparer deux rapports pour démontrer un parallélisme »               ← 🗝 rapports-egaux
 *   P3 « rédiger une démonstration qui cite la réciproque »                    ← 🗝 demonstration
 *   P4 « démontrer que deux droites ne sont pas parallèles (contraposée) »     ← an ANSWER of 🗝 demonstration
 *      (beyond the 2020 programme; `point: 'P4'` on the answers of the Hérisson's fiche and of the last copy's part 3)
 * `createEvidence` maps a key to ONE point: an answer that carries `point: 'P4'` is sent under that point (as
 * `difference-de-deux-carres` does for its P2). NOT VERIFIED against the server: it must accept P4 for a key whose own
 * point is P3.
 */
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';

/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { 'meme-ordre': 'P1', 'rapports-egaux': 'P2', demonstration: 'P3' };
/** The savoir-faire proved by ANSWERS rather than by a key (read by scripts/validate-lessons.mjs, like POINTS). */
const ANSWER_POINTS = ['P4'];
const base = createEvidence({ grade: '3e', points: POINTS });
export const evidence = {
  ...base,
  payloadOf(lessonId, context, ev, attemptId) {
    if (!ANSWER_POINTS.includes(ev?.point)) return base.payloadOf(lessonId, context, ev, attemptId);
    return { attemptId, learningPoint: `3e_${lessonId}_${ev.point}`, context, claim: ev.claim };
  },
  /** The key whose step teaches each answer-proved savoir-faire (`kit/bankSitting.js › keysOfPoints`). */
  answerKeys: { P4: 'demonstration' },
};
