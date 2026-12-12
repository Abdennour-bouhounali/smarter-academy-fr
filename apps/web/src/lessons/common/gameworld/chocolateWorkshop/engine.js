/**
 * « La chocolaterie » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20). Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`). The places:
 * `places/moules.js` (moulds poured into cylinders), `places/temperage.js` (a graduated tube, its clip and a loupe),
 * `places/guitare.js` (a wire that cuts pieces, a shelf of moulds), `places/vitrine.js` (pieces stacked or carved, poured
 * into their own mould).
 */
import '../kit2d/kit2d.css';
import './chocolateWorkshop.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import guitare from './places/guitare';
import moules from './places/moules';
import temperage from './places/temperage';
import vitrine from './places/vitrine';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx) }`. */
const PLACES = { moules, temperage, guitare, vitrine };

export function mountChocolateWorkshop(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'chocolate-workshop',
    prefix: 'k2',
    sounds: 'chocolate-workshop',
    art,
    places: PLACES,
    labOf,
  });
}
