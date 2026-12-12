/**
 * « Le musée des automates » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/musique.js` (a paper tape punched and played), `places/toile.js` (a canvas whose
 * length is made of prime cards), `places/roues.js` (two meshed wheels cranked until their marks meet again),
 * `places/calendrier.js` (the great hall's calendar and its pegs).
 */
import '../kit2d/kit2d.css';
import './automataMuseum.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import calendrier from './places/calendrier';
import musique from './places/musique';
import roues from './places/roues';
import toile from './places/toile';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { musique, toile, roues, calendrier };

export function mountAutomataMuseum(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'automata-museum',
    prefix: 'k2',
    sounds: 'automata-museum',
    art,
    places: PLACES,
    labOf,
  });
}
