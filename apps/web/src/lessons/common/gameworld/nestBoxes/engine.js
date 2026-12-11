/**
 * « L’atelier des nichoirs » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/scie.js` (a stop on a ruler cuts two battens), `places/sachets.js` (screws and
 * hooks dealt into bags), `places/cartons.js` (prime cards paired, stacks levelled), `places/panneau.js` (a panel cut
 * into the biggest squares, again and again).
 */
import '../kit2d/kit2d.css';
import './nestBoxes.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import cartons from './places/cartons';
import panneau from './places/panneau';
import sachets from './places/sachets';
import scie from './places/scie';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { scie, sachets, cartons, panneau };

export function mountNestBoxes(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'nest-boxes',
    prefix: 'k2',
    sounds: 'nest-boxes',
    art,
    places: PLACES,
    labOf,
  });
}
