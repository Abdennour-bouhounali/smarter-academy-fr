/**
 * THE CONTENT of lesson `prouver-avec-le-calcul-litteral`: it plays in its own flat world `talent-show` « La soirée des talents » on kit2d
 * (since 2026-12-10); its story is `story.js`. The kit's pages read the lesson's yard (`yard.js`): `keys`, `rules`, the
 * training space (`practice.js`), the knowledge sheets; its evidence is `evidence.js`. ONE world: no former version is
 * kept (founder, 2026-12-10). Named in the lesson's pack (`lesson.pack.js`).
 */
import { storyLesson } from '../../../../../../common/gameworld/kit2d/lesson';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import * as practice from './practice';
import { STORY } from './story';
import { YARD } from './yard';

/** What the kit's tablet of a rule adds to its lines: the yard's worked examples and its sentences to keep. */
const KEYS = YARD.steps.filter((s) => s.key).map((s) => s.key);
const base = storyLesson({
  story: STORY,
  yard: YARD,
  evidence,
  text: { title: 'Prouver avec des lettres : programmes de calcul', subtitle: 'La soirée des talents' },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
});
export const lesson = {
  ...base,
  rules: Object.fromEntries(
    Object.entries(base.rules).map(([key, r]) => {
      const k = KEYS.find((q) => q.id === key);
      return [key, { ...r, math: k?.math ?? [], notes: k?.notes ?? r.notes }];
    }),
  ),
};
