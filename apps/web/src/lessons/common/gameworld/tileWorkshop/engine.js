/**
 * « Les carreaux de ciment » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the check-up,
 * a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end), with THIS
 * world's places: the wall of old tiles (« Le mur »), the rosace, the hall's floor (« Le sol »). The ride, the stage start
 * and the parcel run are kit2d's (GAME_WORLD.md §0 A20). Nothing of the story is here: it is the lesson's `world/story.js`.
 */
import '../kit2d/kit2d.css';
import './tileWorkshop.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import mur from './places/mur';
import rosace from './places/rosace';
import sol from './places/sol';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { mur, rosace, sol };

export function mountTileWorkshop(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'tile-workshop',
    prefix: 'k2',
    sounds: 'tile-workshop',
    art,
    places: PLACES,
    labOf,
  });
}
