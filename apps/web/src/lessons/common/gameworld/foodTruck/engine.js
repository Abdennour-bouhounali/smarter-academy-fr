/**
 * « Le food-truck de Léa » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/comptoir.js` (the image), `places/ecran.js` (the notation), `places/ticket.js`
 * (the words).
 */
import '../kit2d/kit2d.css';
import './foodTruck.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import comptoir from './places/comptoir';
import ecran from './places/ecran';
import ticket from './places/ticket';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { comptoir, ecran, ticket };

export function mountFoodTruck(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'food-truck',
    prefix: 'k2',
    sounds: 'food-truck',
    art,
    places: PLACES,
    labOf,
  });
}
