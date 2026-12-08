// The knowledge map of oppose-d-une-expression: the shared checks of the map and of its memo sheets (authoring kit).
import { describeKnowledge } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CARDS, KNOWLEDGE } from './knowledge';
import { lesson } from './index';

describeKnowledge({ knowledge: KNOWLEDGE, keys: lesson.keys, cards: CARDS });
