/**
 * « La soirée des talents » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/coulisses.js` (a programme followed with envelopes, cards
 * and trays), `places/repetition.js` (ropes from term to term: develop, then gather), `places/defi.js` (two machines
 * fed the same number: a counter-example), `places/final.js` (three seats' cards shared: consecutive integers).
 */
import '../kit2d/kit2d.css';
import './talentShow.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import coulisses from './places/coulisses';
import defi from './places/defi';
import final from './places/final';
import repetition from './places/repetition';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { coulisses, repetition, defi, final };

export function mountTalentShow(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'talent-show',
    prefix: 'k2',
    sounds: 'talent-show',
    art,
    places: PLACES,
    labOf,
  });
}
