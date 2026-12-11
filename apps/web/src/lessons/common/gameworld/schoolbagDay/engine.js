/**
 * « La pesée des cartables » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/pesee.js` (each bag weighed gives a token carried above its
 * column: the columns are an histogram), `places/tilleuls.js` (a strip of masses cut where the class changes, a raw
 * sheet sorted class by class), `places/departement.js` (a frame takes a group of bars; 25 magnets copied to 100
 * cells: a frequency).
 */
import '../kit2d/kit2d.css';
import './schoolbagDay.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import departement from './places/departement';
import pesee from './places/pesee';
import tilleuls from './places/tilleuls';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { pesee, tilleuls, departement };

export function mountSchoolbagDay(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'schoolbag-day',
    prefix: 'k2',
    sounds: 'schoolbag-day',
    art,
    places: PLACES,
    labOf,
  });
}
