/**
 * WRITTEN BY HAND on the lesson compiler’s glue (scripts/lib/lessonGlue.mjs): the blueprint has no `flat` part (three keys, four learning points — lesson.blueprint.mjs).
 * THE CONTENT of lesson `reciproque-de-thales` for its flat world « La course de caisses à savon » (`soapbox-race`): its yard (`yard.js` — the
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
  text: { title: 'Prouver que deux droites sont parallèles', subtitle: 'La course de caisses à savon' },
  practice,
  cards: CARDS,
  knowledge: KNOWLEDGE,
  notes: practice.NOTES,
});
