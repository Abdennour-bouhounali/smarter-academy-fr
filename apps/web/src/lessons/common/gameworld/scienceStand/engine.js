/**
 * « Le stand du club sciences » — the engine: kit2d's whole lesson game (intro → the opening question → the check-up →
 * each place: a ride — Ligne Express's own, kit2d/ride.js —, then the place → the last round in three parts → the end), with THIS world's drawings, places,
 * repairs and live labs. Nothing of the story is here: it is the lesson's `world/story.js` (`lesson.story`).
 */
import '../kit2d/kit2d.css';
import './scienceStand.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import { repair } from './repairs';
import panneau from './places/panneau';
import hauban from './places/hauban';
import decoupe from './places/decoupe';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { panneau, hauban, decoupe };

export function mountScienceStand(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'science-stand',
    prefix: 'k2',
    sounds: 'science-stand',
    art,
    places: PLACES,
    repair,
    labOf,
  });
}
