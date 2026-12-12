/**
 * « Le chantier du préau » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/gabarits.js` (jigs laid on a frame), `places/decoupe.js` (a panel cut from its
 * build sheet), `places/ferme.js` (the truss and the school's clock: two triangles side by side).
 */
import '../kit2d/kit2d.css';
import './preauSite.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import decoupe from './places/decoupe';
import ferme from './places/ferme';
import gabarits from './places/gabarits';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx) }`. */
const PLACES = { gabarits, decoupe, ferme };

export function mountPreauSite(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'preau-site',
    prefix: 'k2',
    sounds: 'preau-site',
    art,
    places: PLACES,
    labOf,
  });
}
