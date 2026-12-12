/**
 * « La place aux jets d’eau » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/tapis.js` (rows of water × columns of switches: the counter
 * is 0 when one of the two is 0), `places/arche.js` (lamps laid where an arch touches the floor: each factor equal to
 * 0), `places/grandjet.js` (the program card factorised before the lamps can read it).
 */
import '../kit2d/kit2d.css';
import './waterJets.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import arche from './places/arche';
import grandjet from './places/grandjet';
import tapis from './places/tapis';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { tapis, arche, grandjet };

export function mountWaterJets(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'water-jets',
    prefix: 'k2',
    sounds: 'water-jets',
    art,
    places: PLACES,
    labOf,
  });
}
