/**
 * « Une journée sur l’île » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/planche.js` (the bakery's tools on the bread), `places/pont.js` (the boat's
 * car deck cut by two reels), `places/chaussee.js` (the tide card's tiles fused, the sea on the gauge).
 */
import '../kit2d/kit2d.css';
import './islandDay.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import chaussee from './places/chaussee';
import planche from './places/planche';
import pont from './places/pont';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { planche, pont, chaussee };

export function mountIslandDay(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'island-day',
    prefix: 'k2',
    sounds: 'island-day',
    art,
    places: PLACES,
    labOf,
  });
}
