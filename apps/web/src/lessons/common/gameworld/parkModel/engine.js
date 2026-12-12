/**
 * « La maquette du parc » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/blocs.js` (foam cubes on the site's grid, the phone's views, the coupe sheets),
 * `places/patrons.js` (nets folded on the cutting mat), `places/affiche.js` (the poster in cavalier perspective).
 */
import '../kit2d/kit2d.css';
import './parkModel.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import affiche from './places/affiche';
import blocs from './places/blocs';
import patrons from './places/patrons';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { blocs, patrons, affiche };

export function mountParkModel(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'park-model',
    prefix: 'k2',
    sounds: 'park-model',
    art,
    places: PLACES,
    labOf,
  });
}
