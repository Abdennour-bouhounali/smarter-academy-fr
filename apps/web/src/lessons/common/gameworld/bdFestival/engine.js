/**
 * « Le festival de la BD » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/retour.js` (the opposite, a return note), `places/commande.js` (a minus before
 * a bracket, the school's bag), `places/stands.js` (a negative factor, three loans given back).
 */
import '../kit2d/kit2d.css';
import './bdFestival.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import commande from './places/commande';
import retour from './places/retour';
import stands from './places/stands';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { retour, commande, stands };

export function mountBdFestival(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'bd-festival',
    prefix: 'k2',
    sounds: 'bd-festival',
    art,
    places: PLACES,
    labOf,
  });
}
