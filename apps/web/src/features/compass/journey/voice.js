/**
 * « Ma boussole » — ZÉRO'S VOICE ON THE FEEDBACK: a HOOK, silent today.
 *
 * The owner's rule is that feedback is spoken in the lessons (SOUND.md §7). These sentences — « Bravo ! On repart. »,
 * « Pas cette fois. On y reviendra ensemble. », « C’est noté. « Pas sûr » ne compte pas contre toi. » — have NO recording
 * yet, and generating voice costs credit: none was generated (2026-12-13). When their clips exist (made by
 * `scripts/voice/`, played through `sound/service.js › say` at a place the student turned on), this function plays them;
 * every caller already passes the kind.
 *
 * @param {'right' | 'wrong' | 'unsure'} _kind
 */
export function sayFeedback(_kind) {
  // no recording yet: the sentence is on screen, nothing is said
}
