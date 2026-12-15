/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * The EVIDENCE of lesson `effet-d-une-homothetie` — PURE: the savoir-faire each key proves. Which answers count (a
 * written answer, first try, no help, never the « Démo ») is the kit's rule; the world sends each first try as a
 * `numbers` claim (`kit2d/world2d.js › ctx.evidence`).
 *
 * THREE KEYS, FOUR SAVOIR-FAIRE (`learning_points.lock.json` › `3e_effet-d-une-homothetie_P1…P4`):
 *   P1 « calculer les longueurs de l’image »                       ← an ANSWER of 🗝 aires (a beat of its place: the
 *      ribbon, the side of the copy; `point: 'P1'` on the yard's written answer of the lengths)
 *   P2 « calculer l’aire de l’image : l’aire initiale × k² »        ← 🗝 aires
 *   P3 « calculer le volume : le volume initial × |k|³ »            ← 🗝 volumes
 *   P4 « justifier la nature de l’image (angles, parallélisme) »    ← 🗝 nature
 * `createEvidence` maps a key to ONE point: an answer that carries `point: 'P1'` is sent under that point (as
 * `reciproque-de-thales` does for its P4). NOT VERIFIED against the server: it must accept P1 for a key whose own point
 * is P2.
 */
import { createEvidence } from '../../../../../../common/gameworld/kit/evidence';

/** The savoir-faire each key proves (the codes of the lesson's learning points). */
const POINTS = { aires: 'P2', volumes: 'P3', nature: 'P4' };
/** The savoir-faire proved by ANSWERS rather than by a key (read by scripts/validate-lessons.mjs, like POINTS). */
const ANSWER_POINTS = ['P1'];
const base = createEvidence({ grade: '3e', points: POINTS });
export const evidence = {
  ...base,
  payloadOf(lessonId, context, ev, attemptId) {
    if (!ANSWER_POINTS.includes(ev?.point)) return base.payloadOf(lessonId, context, ev, attemptId);
    return { attemptId, learningPoint: `3e_${lessonId}_${ev.point}`, context, claim: ev.claim };
  },
  /** The key whose step teaches each answer-proved savoir-faire (`kit/bankSitting.js › keysOfPoints`). */
  answerKeys: { P1: 'aires' },
};
