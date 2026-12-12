/**
 * « Le robot traceur » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/city.js` (a ribbon of blocks cut into pieces, twins stacked), `places/cour.js`
 * (a script carried under « définir », a number pulled out as an input), `places/piste.js` (a motif wrapped in a loop,
 * its count and its turn typed). The rule windows' benches: `labs.js`.
 */
import '../kit2d/kit2d.css';
import './markingRobot.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import city from './places/city';
import cour from './places/cour';
import piste from './places/piste';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { city, cour, piste };

export function mountMarkingRobot(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'marking-robot',
    prefix: 'k2',
    sounds: 'marking-robot',
    art,
    places: PLACES,
    labOf,
  });
}
