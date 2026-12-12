/**
 * « Le totem au trempé » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/bac.js` (the tray of paint, the clamp, the hole seen from above),
 * `places/email.js` (the ball cut through its centre, the glaze, OHM), `places/pointes.js` (the points dipped, the
 * stamp laid on the base), `places/totem.js` (the poster's pavé, M and N, the hidden sides dashed).
 */
import '../kit2d/kit2d.css';
import './dipDye.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import bac from './places/bac';
import email from './places/email';
import pointes from './places/pointes';
import totem from './places/totem';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx) }`. */
const PLACES = { bac, email, pointes, totem };

export function mountDipDye(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'dip-dye',
    prefix: 'k2',
    sounds: 'dip-dye',
    art,
    places: PLACES,
    labOf,
  });
}
