/**
 * « La fête foraine » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/roue.js` (the big wheel turned, the technician's rope laid on a lamp and swung,
 * the basket under its end), `places/grue.js` (the crane's jib, the plywood template laid where the stand lands, chalk
 * crosses), `places/arche.js` (the sun's tags laid on a turned ray, the order form, the rods of the garland).
 */
import '../kit2d/kit2d.css';
import './funFair.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import arche from './places/arche';
import grue from './places/grue';
import roue from './places/roue';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { roue, grue, arche };

export function mountFunFair(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'fun-fair',
    prefix: 'k2',
    sounds: 'fun-fair',
    art,
    places: PLACES,
    labOf,
  });
}
