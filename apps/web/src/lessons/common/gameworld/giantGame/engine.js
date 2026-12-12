/**
 * « Le jeu géant » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/table.js` (game tiles in an outline; foam tiles banded to the game tile, judged
 * by laying it enlarged by HIS number), `places/decoupe.js` (the hot-wire table: two guides, the base, the corners torn
 * onto a half-disc), `places/cassee.js` (a broken tile retraced with two strings from two pins).
 */
import '../kit2d/kit2d.css';
import './giantGame.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import cassee from './places/cassee';
import decoupe from './places/decoupe';
import table from './places/table';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx) }`. */
const PLACES = { table, decoupe, cassee };

export function mountGiantGame(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'giant-game',
    prefix: 'k2',
    sounds: 'giant-game',
    art,
    places: PLACES,
    labOf,
  });
}
