/**
 * « L’ouverture du skatepark » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/bowl.js` (a laser level and plots on the small bowl's wall), `places/atelier.js`
 * (plates sawn into square decks, a stick swung on the bowl's plan), `places/street.js` (a strip to the skip, a pallet
 * dealt into module frames).
 */
import '../kit2d/kit2d.css';
import './skatePark.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import atelier from './places/atelier';
import bowl from './places/bowl';
import street from './places/street';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { bowl, atelier, street };

export function mountSkatePark(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'skate-park',
    prefix: 'k2',
    sounds: 'skate-park',
    art,
    places: PLACES,
    labOf,
  });
}
