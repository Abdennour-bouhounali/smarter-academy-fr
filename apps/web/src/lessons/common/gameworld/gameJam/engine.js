/**
 * « La game jam » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the check-up,
 * a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end), with THIS
 * world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0
 * A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`).
 * The places: `places/mediatheque.js` (the scripts of two sprites run side by side on one time bar, a wait typed then
 * run), `places/espace.js` (a « si … touche » carried into the ball's script, messages and their receivers),
 * `places/salle.js` (the key caps on the hats, the game played with the keys, « stop tout » turned to « ce script »).
 * The rule windows' benches: `labs.js`.
 */
import '../kit2d/kit2d.css';
import './gameJam.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import espace from './places/espace';
import mediatheque from './places/mediatheque';
import salle from './places/salle';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { mediatheque, espace, salle };

export function mountGameJam(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'game-jam',
    prefix: 'k2',
    sounds: 'game-jam',
    art,
    places: PLACES,
    labOf,
  });
}
