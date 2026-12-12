/**
 * « Le service des eaux » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/piste.js` (the test track's strip cut to one second, glued to an hour),
 * `places/pompes.js` (the pump bench's clock wound, the bucket and the cages of 1 m³), `places/reserve.js` (the cage of
 * 1 m swept by bricks of 1 L, the loupe's centimetre cubes).
 */
import '../kit2d/kit2d.css';
import './waterService.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import piste from './places/piste';
import pompes from './places/pompes';
import reserve from './places/reserve';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { piste, pompes, reserve };

export function mountWaterService(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'water-service',
    prefix: 'k2',
    sounds: 'water-service',
    art,
    places: PLACES,
    labOf,
  });
}
