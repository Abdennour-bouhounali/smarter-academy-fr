/**
 * The student's road through lesson `thales-configuration-papillon`: its two keys, bound to its practice ladder and its
 * exam levels (the five levels of its exercise bank, `sitting.js`). What a road is — when the exam space opens, a
 * promotion, « Ma progression », the next step — is the kit's (`kit/journey.js`).
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { KNOWLEDGE_GRAPH } from './knowledge';
import { ladder } from './practice';
import { LEVELS } from './sitting';
import { STORY } from './story';

/**
 * The two rules of the lesson, in the order of the places (« Le kiosque », « La prairie fermée »). The ONE list: the status script reads this line
 * (single-quoted literals); `math.js › K` holds the same ids and `keys.js` reads them (journey.test.js).
 */
export const KEYS = ['papillon', 'calcul-depuis-le-sommet'];

export const journey = createJourney({
  keys: KEYS,
  ladder,
  levels: LEVELS,
  // the flat world's stops (kit2d/world2d.js › stopsOf): the check-up, each place of the story, the last round
  stages: STORY.places.length + 2,
  cards: KNOWLEDGE_GRAPH.nodes.length,
});
