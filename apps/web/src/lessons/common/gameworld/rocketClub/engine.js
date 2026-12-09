/**
 * « Le club fusée » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/carnet.js` (the table), `places/video.js` (the image), `places/balcon.js` (the
 * antecedents, and the reading said with its units).
 */
import '../kit2d/kit2d.css';
import './rocketClub.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import balcon from './places/balcon';
import carnet from './places/carnet';
import video from './places/video';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { carnet, video, balcon };

export function mountRocketClub(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'rocket-club',
    prefix: 'k2',
    sounds: 'rocket-club',
    art,
    places: PLACES,
    labOf,
  });
}
