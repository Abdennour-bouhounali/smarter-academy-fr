/**
 * « La recyclerie du quartier » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start
 * → the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/allee.js` (pieces laid end to end along two walls), `places/etagere.js` (a
 * shelf on two supports, the same height off both), `places/velos.js` (two wall racks filled two ways).
 */
import '../kit2d/kit2d.css';
import './reuseWorkshop.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import allee from './places/allee';
import etagere from './places/etagere';
import velos from './places/velos';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), leave? }`. */
const PLACES = { allee, etagere, velos };

export function mountReuseWorkshop(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'reuse-workshop',
    prefix: 'k2',
    sounds: 'reuse-workshop',
    art,
    places: PLACES,
    labOf,
  });
}
