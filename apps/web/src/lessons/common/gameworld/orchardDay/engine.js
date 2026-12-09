/**
 * « La journée au verger » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/cueillette.js` (the range, a ribbon), `places/partage.js` (the mean levelled,
 * the median lined up), `places/concours.js` (two teams compared).
 */
import '../kit2d/kit2d.css';
import './orchardDay.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import concours from './places/concours';
import cueillette from './places/cueillette';
import partage from './places/partage';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { cueillette, partage, concours };

export function mountOrchardDay(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'orchard-day',
    prefix: 'k2',
    sounds: 'orchard-day',
    art,
    places: PLACES,
    labOf,
  });
}
