/**
 * « Le tournoi de judo » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's
 * `world/story.js` (`lesson.story`). The places: `places/tatami.js` (a strip of mats changes side: a sum times a
 * difference), `places/echauffement.js` (a square taken out of a square, laid again as one rectangle: factorise),
 * `places/finale.js` (a square that grows, a square that shrinks: the square of a sum, of a difference).
 */
import '../kit2d/kit2d.css';
import './judoTournament.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import echauffement from './places/echauffement';
import finale from './places/finale';
import tatami from './places/tatami';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { tatami, echauffement, finale };

export function mountJudoTournament(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'judo-tournament',
    prefix: 'k2',
    sounds: 'judo-tournament',
    art,
    places: PLACES,
    labOf,
  });
}
