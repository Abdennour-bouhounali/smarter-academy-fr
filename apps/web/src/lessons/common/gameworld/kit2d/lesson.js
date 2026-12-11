/**
 * WHAT A LESSON OF A WORLD ON KIT2D GIVES THE PLATFORM — PURE (no React, no css: a lesson's `world/index.js` imports
 * THIS file, never `kit2d/index.js`, so the kit's pages that read a lesson without its world stay light).
 * `storyLesson` is the lesson object of the slab-yard family (`vault/rules.js › vaultLesson`: the keys and their rules,
 * the training space, the knowledge sheets — read from the lesson's `yard`) PLUS what its world plays:
 *   story    the lesson's `world/story.js › STORY`, played by `kit2d › mountWorld2d` in the lesson's own world;
 *   express  the lesson's `world/express.js › EXPRESS`, played by « Ligne Express » (`ligneExpress/evening.js`).
 * A lesson has ONE world (founder, 2026-12-10): no road of a former world, nothing kept behind another address.
 */
import { vaultLesson } from '../vault/rules';

/** THROWS when the lesson gives its world nothing to play. */
export function storyLesson({ story, express, ...rest }) {
  if (!story && !express) throw new Error('kit2d: a lesson gives its world a story (or Ligne Express its evening)');
  return { ...vaultLesson(rest), ...(express ? { express } : {}), ...(story ? { story } : {}) };
}
