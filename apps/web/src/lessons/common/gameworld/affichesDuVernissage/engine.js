/**
 * « Les affiches du vernissage » — the engine: kit2d's whole lesson game (intro → the opening question → the stage
 * start → the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts
 * → the end), with THIS world's places and live labs. The ride, the stage start and the parcel run are kit2d's — Ligne
 * Express's exactly (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`).
 */
import '../kit2d/kit2d.css';
import './affichesDuVernissage.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import repro from './places/repro';
import papeterie from './places/papeterie';
import traceur from './places/traceur';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { repro, papeterie, traceur };

export function mountAffichesDuVernissage(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'affiches-du-vernissage',
    prefix: 'k2',
    sounds: 'affiches-du-vernissage',
    art,
    places: PLACES,
    labOf,
  });
}
