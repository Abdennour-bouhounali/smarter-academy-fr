// THE LIMITS of decomposer-en-facteurs-premiers: its data against what the walks proved (`trusted.md`; the defaults of
// `PROVEN_LIMITS` — no limit is raised here). Since 2026-12-11 the lesson plays the flat world `honey-harvest` (kit2d):
// its forges were deleted with the 3D world's road, so only the tablets, the practice map, the knowledge map and the
// teacher's board are measured here; the places' own limits (a card of four lines, a sentence ≤ 150 signs) are
// `story.test.js`'s.
import { describeLimits } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { SCRIPT } from '../board/script';
import { TABLETS } from './keys';
import { KNOWLEDGE } from './knowledge';
import { PRACTICE_MAP } from './practice';

describeLimits({
  forges: {},
  keys: [],
  tablets: TABLETS,
  knowledge: KNOWLEDGE,
  practiceMap: PRACTICE_MAP,
  script: SCRIPT,
});
