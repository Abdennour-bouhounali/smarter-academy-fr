/**
 * « La course d'orientation » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20). Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`). The places:
 * `places/kiosque.js` (the tracing paper turned about its pin, the parts typed), `places/chene.js` (the tags laid on
 * their partners, the start tape slid through the oak), `places/prairie.js` (the measuring wheel, the length typed).
 */
import '../kit2d/kit2d.css';
import './orienteeringRace.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import chene from './places/chene';
import kiosque from './places/kiosque';
import prairie from './places/prairie';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx) }`. */
const PLACES = { kiosque, chene, prairie };

export function mountOrienteeringRace(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'orienteering-race',
    prefix: 'k2',
    sounds: 'orienteering-race',
    art,
    places: PLACES,
    labOf,
  });
}
