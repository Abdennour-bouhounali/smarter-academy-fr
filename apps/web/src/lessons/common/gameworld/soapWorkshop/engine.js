/**
 * « La savonnerie » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start → the
 * check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the end),
 * with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`). The places: `places/etiquette.js` (the packing table: areas × k²), `places/moules.js` (the moulding
 * room: volumes × k³), `places/enseigne.js` (the sign's software: what a homothety keeps).
 */
import '../kit2d/kit2d.css';
import './soapWorkshop.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import enseigne from './places/enseigne';
import etiquette from './places/etiquette';
import moules from './places/moules';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
const PLACES = { etiquette, moules, enseigne };

export function mountSoapWorkshop(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'soap-workshop',
    prefix: 'k2',
    sounds: 'soap-workshop',
    art,
    places: PLACES,
    labOf,
  });
}
