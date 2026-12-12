/**
 * « Le moulin à papier » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/pliage.js` (a sheet folded, its tiles paired), `places/coupe.js` (a strip cut
 * by a comb, a part under the loupe), `places/formats.js` (the A0 table paved, power cards pulled open),
 * `places/expedition.js` (lids closed on packs in packs, a roll unrolled).
 */
import '../kit2d/kit2d.css';
import './paperMill.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import coupe from './places/coupe';
import expedition from './places/expedition';
import formats from './places/formats';
import pliage from './places/pliage';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { pliage, coupe, formats, expedition };

export function mountPaperMill(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'paper-mill',
    prefix: 'k2',
    sounds: 'paper-mill',
    art,
    places: PLACES,
    labOf,
  });
}
