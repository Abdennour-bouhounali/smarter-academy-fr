/**
 * « Le club d'agility » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/atelier.js` (coloured tapes laid on a wedge's sides, its top tipped about the
 * right angle), `places/palissade.js` (props stood against a sloping board, a notebook of quotients),
 * `places/escalier.js` (a tarp laid over two sides of the chalet's stairs), `places/passerelle.js` (the saw bench and
 * the club's phone: a piece cut to HIS length and assembled).
 */
import '../kit2d/kit2d.css';
import './agilityClub.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import atelier from './places/atelier';
import escalier from './places/escalier';
import palissade from './places/palissade';
import passerelle from './places/passerelle';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { atelier, palissade, escalier, passerelle };

export function mountAgilityClub(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'agility-club',
    prefix: 'k2',
    sounds: 'agility-club',
    art,
    places: PLACES,
    labOf,
  });
}
