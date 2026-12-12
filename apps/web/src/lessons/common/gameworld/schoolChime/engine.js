/**
 * « La nouvelle sonnerie » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20). Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`). The places:
 * `places/carillon.js` (the racks and the cork board), `places/menuet.js` (the dice, the score, the eleven stands),
 * `places/loge.js` (one wheel spun twice, the films, the felt).
 *
 * The notes: `sounds.js › worldSfx` (synthesised in tune; CC0 recordings per note are owed).
 */
import '../kit2d/kit2d.css';
import './schoolChime.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import carillon from './places/carillon';
import loge from './places/loge';
import menuet from './places/menuet';
import { worldSfx } from './sounds';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx) }`. */
const PLACES = { carillon, menuet, loge };

export function mountSchoolChime(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'school-chime',
    prefix: 'k2',
    sounds: 'school-chime',
    art,
    places: PLACES,
    labOf,
    sfx: worldSfx,
  });
}
