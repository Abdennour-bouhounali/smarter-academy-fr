/**
 * « La savonnerie » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, the
 * carry of a piece onto its place, the console's question, typed number and choice between reasons) with this world's
 * prefix `sv`, and the gestures of its own: a thing TAPPED (the ribbon's roll, the software's buttons).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'sv',
  w: W,
  h: H,
});

/** A THING TAPPED: a click on `[data-sv-tap="<name>"]` of the scene calls `fn()` while `live()` says it answers. */
export function tap(ctx, sc, name, fn, live = () => true) {
  ctx.on(sc.sh.svg, 'click', (e) => {
    if (e.target.closest?.(`[data-sv-tap="${name}"]`) && live()) {
      ctx.touch?.();
      fn();
    }
  });
}

/** Equal to the millionth. */
export const same = (a, b) => Math.abs(a - b) < 1e-6;
