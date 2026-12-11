/**
 * « En route pour la fête » — the engine: kit2d's whole lesson game (intro → the opening question → the stage start →
 * the check-up, a parcel run → each place: a ride (pure play), then the place → the last round in three parts → the
 * end), with THIS world's places. The ride, the stage start and the parcel run are kit2d's — Ligne Express's exactly
 * (GAME_WORLD.md §0 A20): no art is passed for them. Nothing of the story is here: it is the lesson's `world/story.js`
 * (`lesson.story`).
 */
import '../kit2d/kit2d.css';
import './partyRoad.css';
import { mountWorld2d } from '../kit2d';
import * as art from './art';
import { labOf } from './labs';
import bougies from './places/bougies';
import invites from './places/invites';
import piste from './places/piste';
import taxi from './places/taxi';

/** Each place of the story (its `id` in `story.places`) → its module `{ enter(ctx), update?, key?, keyUp?, leave? }`. */
export const PLACES = { taxi, piste, invites, bougies };

export function mountPartyRoad(host, lesson, opts) {
  return mountWorld2d(host, lesson, opts, {
    id: 'party-road',
    prefix: 'k2',
    sounds: 'party-road',
    art,
    places: PLACES,
    labOf,
  });
}
