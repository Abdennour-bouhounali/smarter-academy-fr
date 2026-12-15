/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * THE CONTENT of lesson `effet-d-une-homothetie` for its flat world « La savonnerie » (`soap-workshop`): its yard (`yard.js` — the
 * steps, their rounds, their numbers and words), its evidence, its training space and its knowledge sheets, turned into
 * what the platform reads of any lesson's world content. Named in the lesson's pack (`lesson.pack.js`).
 */
import { storyLesson } from '../../../../../../common/gameworld/kit2d/lesson';
import { evidence } from './evidence';
import { CARDS, KNOWLEDGE } from './knowledge';
import * as practice from './practice';
import { STORY } from './story';
import { YARD } from './yard';

export const lesson = storyLesson({
  story: STORY,
  yard: YARD,
  evidence,
  text: { title: 'Longueurs, aires et volumes après une homothétie', subtitle: 'La savonnerie' },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
  notes: practice.NOTES,
});
