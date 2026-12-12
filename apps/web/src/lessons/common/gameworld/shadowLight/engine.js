/**
 * « Ombres et lumière » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/table.js` (the lamp over the shadow table, k > 0), `places/labo.js` (the
 * darkroom's enlarger, k < 0), `places/spectacle.js` (the shadow theatre and the pinhole box, k found from lengths).
 */
import '../kit2d/kit2d.css';
import './shadowLight.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import labo from './places/labo';
import spectacle from './places/spectacle';
import table from './places/table';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { table, labo, spectacle };

export function mountShadowLight(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'shadow-light',
    prefix: 'k2',
    sounds: 'shadow-light',
    art,
    places: PLACES,
    labOf,
  });
}
