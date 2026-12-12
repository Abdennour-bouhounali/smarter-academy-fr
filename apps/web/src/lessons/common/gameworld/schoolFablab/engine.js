/**
 * « Le fablab du collège » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's (GAME_WORLD.md §0 A20). Nothing of
 * the story is here: it is the lesson's `world/story.js` (`lesson.story`). The places: `places/tableur.js` (a formula
 * whose bounds are brackets on a ribbon of numbers, F9 held to run it), `places/sac.js` (a bag of tokens, bundles of
 * tally cards carried onto a pile, rows that settle on a whiteboard), `places/des.js` (a shaker throws a die, its
 * faces fill tubes, a band set where a balanced die is expected, two trays).
 */
import '../kit2d/kit2d.css';
import './schoolFablab.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import des from './places/des';
import sac from './places/sac';
import tableur from './places/tableur';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { tableur, sac, des };

export function mountSchoolFablab(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'school-fablab',
    prefix: 'k2',
    sounds: 'school-fablab',
    art,
    places: PLACES,
    labOf,
  });
}
