/**
 * « La course de caisses à savon » — the engine: kit2d's whole lesson game (intro → the opening question → the stage
 * start → the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts →
 * the end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's
 * exactly (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/garage.js` (the order: a wheel carried across the bolt),
 * `places/controle.js` (the comparison: the chalk gauge, the quotients, the stamp, the test ramp), `places/depart.js`
 * (the writing: the proof ladder and its trap carts).
 */
import '../kit2d/kit2d.css';
import './soapboxRace.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import controle from './places/controle';
import depart from './places/depart';
import garage from './places/garage';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { garage, controle, depart };

export function mountSoapboxRace(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'soapbox-race',
    prefix: 'k2',
    sounds: 'soapbox-race',
    art,
    places: PLACES,
    labOf,
  });
}
