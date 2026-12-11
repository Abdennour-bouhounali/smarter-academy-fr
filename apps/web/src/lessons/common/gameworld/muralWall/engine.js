/**
 * « La fresque du préau » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/pochoir.js` (a stencil carried onto the wall, prime cards struck in pairs),
 * `places/tient.js` (every stencil tried, walls on easels sorted onto two rails), `places/grand.js` (the one stencil
 * whose size he types, Euclid's sheet), `places/equipes.js` (two teams, a prepared wall, a rain, cards before a product).
 */
import '../kit2d/kit2d.css';
import './muralWall.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import equipes from './places/equipes';
import grand from './places/grand';
import pochoir from './places/pochoir';
import tient from './places/tient';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { pochoir, tient, grand, equipes };

export function mountMuralWall(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'mural-wall',
    prefix: 'k2',
    sounds: 'mural-wall',
    art,
    places: PLACES,
    labOf,
  });
}
