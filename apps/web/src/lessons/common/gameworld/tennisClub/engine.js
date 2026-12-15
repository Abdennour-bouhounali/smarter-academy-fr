/**
 * « Le club de tennis » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the check-up,
 * a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end), with THIS
 * world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0
 * A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`).
 * The places: `places/court.js` (a condition carried into « répéter jusqu'à », its number typed then run),
 * `places/halle.js` (a « si » carried into the sweep, the scoreboard's two blocks placed), `places/tournoi.js` (the
 * counter's two blocks placed in the simulation, batches thrown), `places/atelier.js` (the trace stepped, ONE block
 * changed). The rule windows' benches: `labs.js`.
 */
import '../kit2d/kit2d.css';
import './tennisClub.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import atelier from './places/atelier';
import court from './places/court';
import halle from './places/halle';
import tournoi from './places/tournoi';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { court, halle, tournoi, atelier };

export function mountTennisClub(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'tennis-club',
    prefix: 'k2',
    sounds: 'tennis-club',
    art,
    places: PLACES,
    labOf,
  });
}
