/**
 * « Les jeunes sapeurs-pompiers » — the engine: kit2d's whole lesson game (intro → the opening question → the stage
 * start → the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts →
 * the end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's
 * exactly (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/echelle.js` (the ladder timed, ONE piece stacked, the unit
 * tiles), `places/citerne.js` (the pump's dial, the bâche, the road), `places/tableau.js` (the magnet board).
 */
import '../kit2d/kit2d.css';
import './fireCadets.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import citerne from './places/citerne';
import echelle from './places/echelle';
import tableau from './places/tableau';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { echelle, citerne, tableau };

export function mountFireCadets(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'fire-cadets',
    prefix: 'k2',
    sounds: 'fire-cadets',
    art,
    places: PLACES,
    labOf,
  });
}
