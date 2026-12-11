/**
 * « La récolte du rucher » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/atelier.js` (a separator carried onto a lot of pots), `places/etiquettes.js`
 * (equal labels piled, a carton opened, two identical trays), `places/etal.js` (full rows set by a handle, the line of
 * the square), `places/bureau.js` (a spreadsheet of remainders, a program).
 */
import '../kit2d/kit2d.css';
import './honeyHarvest.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import atelier from './places/atelier';
import bureau from './places/bureau';
import etal from './places/etal';
import etiquettes from './places/etiquettes';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { atelier, etiquettes, etal, bureau };

export function mountHoneyHarvest(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'honey-harvest',
    prefix: 'k2',
    sounds: 'honey-harvest',
    art,
    places: PLACES,
    labOf,
  });
}
