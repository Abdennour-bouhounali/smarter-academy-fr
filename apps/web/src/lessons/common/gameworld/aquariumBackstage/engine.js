/**
 * « Les coulisses de l’aquarium » — the engine: kit2d's whole lesson game (intro → the opening question → the stage
 * start → the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts →
 * the end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/panneaux.js` (a comma clip slid along a panel's digits, the tank's gauge),
 * `places/cuisine.js` (magnet labels sorted into two trays, a result's tile split onto the slate), `places/pompes.js`
 * (two cards in a fraction frame, the small laid along the big, the spare pump run for his minutes).
 */
import '../kit2d/kit2d.css';
import './aquariumBackstage.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import cuisine from './places/cuisine';
import panneaux from './places/panneaux';
import pompes from './places/pompes';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { panneaux, cuisine, pompes };

export function mountAquariumBackstage(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'aquarium-backstage',
    prefix: 'k2',
    sounds: 'aquarium-backstage',
    art,
    places: PLACES,
    labOf,
  });
}
