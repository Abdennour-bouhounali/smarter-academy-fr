/**
 * « Le food-truck de Léa » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — the one hand gesture of this world, magnetic —, the console's question, typed number and choice
 * between reasons) with this world's prefix `ft` and its viewBox. What each place carries, and onto what, is its own.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../truck';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'ft',
  w: W,
  h: H,
});
