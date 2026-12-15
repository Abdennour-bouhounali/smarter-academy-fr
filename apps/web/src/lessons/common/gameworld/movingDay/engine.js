/**
 * « Le jour du déménagement » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/magasin.js` (the DIY store: from the data to the property), `places/rampe.js`
 * (the van's ramp: on sait que, or, donc), `places/combles.js` (the attic: a length through a chain, from the question).
 */
import '../kit2d/kit2d.css';
import './movingDay.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import combles from './places/combles';
import magasin from './places/magasin';
import rampe from './places/rampe';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { magasin, rampe, combles };

export function mountMovingDay(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'moving-day',
    prefix: 'k2',
    sounds: 'moving-day',
    art,
    places: PLACES,
    labOf,
  });
}
