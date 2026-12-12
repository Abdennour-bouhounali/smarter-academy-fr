// THE LIMITS of triangles-semblables: its data against what the walks proved (the defaults of `PROVEN_LIMITS` — no limit
// is raised here). Since 2026-12-11 the lesson plays the flat world `giant-game` (kit2d): its forges were deleted with
// the 3D world's road, so only the tablets, the practice map, the knowledge map and the teacher's board are measured
// here, and the practice rail's prompt (`run.js` still deals the practice waves); the places' own limits (a card of four
// lines, a sentence ≤ 150 signs) are `story.test.js`'s.
import { describe, it, expect } from 'vitest';
import { describeLimits } from '../../../../../../common/gameworld/kit/authoring/test/suites.js';
import { SCRIPT } from '../board/script';
import { rng } from '../../../../../../common/gameworld/kit/random';
import { TABLETS } from './keys';
import { KNOWLEDGE } from './knowledge';
import { PRACTICE_MAP } from './practice';
import { waveOf } from './practice';
import { GENERATORS } from './run';

const ID = 'triangles-semblables';

describeLimits({
  forges: {},
  keys: [],
  tablets: TABLETS,
  knowledge: KNOWLEDGE,
  practiceMap: PRACTICE_MAP,
  script: SCRIPT,
});

/**
 * THE RAIL'S PROMPT is ONE line (kit/GateRunHud.jsx › `data-gr-ask`: the order, then its formula): at 1366 × 768 the
 * walk saw « ABC et DEF ont la même forme. Leurs plus petits côtés sont AB et DE : de ABC à DEF, par quel nombre
 * multiplie-t-on les côtés ? » run off both edges. Its width in characters: the order's, a space, and the formula as
 * KaTeX draws it (spaces ignored, `\\quad` ≈ 2, a relation « = » with its spacing ≈ 2, `^\\circ` = 1). The LIMIT:
 * 40 characters — the prompts of thales-configuration-papillon were all wider than that when its walk passed at
 * 1366 × 768 (this test then measured them: « > 40 »); since 2026-11-27 a buoy is one bare calculation (owner) and both
 * lessons stand far under it.
 */
const RAIL_PROMPT = 40;
const texWidth = (t) =>
  [
    ...String(t ?? '')
      .replace(/\\[dt]?frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length > b.length ? a : b))
      .replace(/\\widehat\{([^}]*)\}/g, '$1')
      .replace(/\^\\circ/g, '°')
      .replace(/\s+/g, '')
      .replace(/\\quad/g, '··')
      .replace(/=/g, '==')
      .replace(/\\[a-zA-Z ]*/g, '')
      .replace(/[{}]/g, ''),
  ].length;
const promptWidth = (w) => [...w.say].length + 1 + texWidth(w.tex);
describe(`${ID} — the rail’s prompt fits its ONE line`, () => {
  it('every buoy’s order and formula are no wider than the width a walk proved', () => {
    const limit = RAIL_PROMPT;
    for (const kind of Object.keys(GENERATORS))
      for (let s = 0; s < 120; s += 1) {
        const w = waveOf(rng((s + 1) * 7919 + kind.length), kind, {});
        expect(promptWidth(w), `${w.say} | ${w.tex}`).toBeLessThanOrEqual(limit);
      }
  });
});
