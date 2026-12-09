/**
 * « Une semaine à la neige » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/location.js` (the till sent back), `places/catapulte.js` (a product's zeros),
 * `places/chalet.js` (a reading checked).
 */
import '../kit2d/kit2d.css';
import './snowWeek.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import catapulte from './places/catapulte';
import chalet from './places/chalet';
import location from './places/location';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { location, catapulte, chalet };

export function mountSnowWeek(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'snow-week',
    prefix: 'k2',
    sounds: 'snow-week',
    art,
    places: PLACES,
    labOf,
  });
}
