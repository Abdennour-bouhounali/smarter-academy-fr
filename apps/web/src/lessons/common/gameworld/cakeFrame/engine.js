/**
 * « Le cadre extensible » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the check-up,
 * a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end), with THIS
 * world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0
 * A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`).
 * The places: `places/gateau.js` (the four products, proved by two cuts), `places/cadre.js` (a minus: a strip cut
 * off), `places/controle.js` (a development checked by a value).
 */
import '../kit2d/kit2d.css';
import './cakeFrame.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import cadre from './places/cadre';
import controle from './places/controle';
import gateau from './places/gateau';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { gateau, cadre, controle };

export function mountCakeFrame(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'cake-frame',
    prefix: 'k2',
    sounds: 'cake-frame',
    art,
    places: PLACES,
    labOf,
  });
}
