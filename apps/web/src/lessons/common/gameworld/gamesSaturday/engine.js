/**
 * « Le samedi des jeux » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/atelier.js` (stickers on a die's net, folded and thrown, its
 * faces grouped in columns; a block tipped by hand), `places/mots.js` (a bag of letter tiles poured, the tiles that
 * make him play again laid on a rack graduated from 0 to 1), `places/aventure.js` (a 20-faced die dropped in a tower,
 * its faces flipped on a ring, the two arcs of an event and its contrary).
 */
import '../kit2d/kit2d.css';
import './gamesSaturday.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import atelier from './places/atelier';
import aventure from './places/aventure';
import mots from './places/mots';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { atelier, mots, aventure };

export function mountGamesSaturday(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'games-saturday',
    prefix: 'k2',
    sounds: 'games-saturday',
    art,
    places: PLACES,
    labOf,
  });
}
