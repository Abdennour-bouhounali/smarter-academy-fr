/**
 * « La base nautique » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/cerfvolant.js` (a kite turned about its stake, the club's calculator),
 * `places/passerelle.js` (a gangway's fraction posed as a ghost), `places/cap.js` (the set square on the chart, the
 * heading sailed at the instrument's precision).
 */
import '../kit2d/kit2d.css';
import './sailingBase.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import cap from './places/cap';
import cerfvolant from './places/cerfvolant';
import passerelle from './places/passerelle';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { cerfvolant, passerelle, cap };

export function mountSailingBase(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'sailing-base',
    prefix: 'k2',
    sounds: 'sailing-base',
    art,
    places: PLACES,
    labOf,
  });
}
