/**
 * « Le club fusée » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, THE
 * CARRY — magnetic, copies —, the console's question, typed number and choice between reasons) with this world's prefix
 * `rc`, and THE FLIGHT: the rocket launched along the mast while the camera traces its height on the grid.
 */
import { placeKit } from '../../kit2d/place';
import { H, W, heightAt, landAt } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'rc',
  w: W,
  h: H,
});

/**
 * A FLIGHT played: `onStep(t, h)` every frame from 0 to `t1` (default: the landing), about `ms` of real time for the
 * whole flight, then `done()`. The place paints the rocket and the trace in `onStep`.
 */
export function fly(ctx, F, onStep, done, { t1 = landAt(F), ms = 3600, from = 0 } = {}) {
  const span = landAt(F);
  const dt = (span / ms) * 40;
  let t = from;
  const step = () => {
    t = Math.min(t1, t + dt);
    onStep(t, heightAt(F, t));
    if (t < t1) ctx.later(step, 40);
    else done?.();
  };
  ctx.sfx.tap?.();
  step();
}

/** A number as it is written in French (a decimal comma). */
export const fr = (n) => String(Number(n.toFixed(2))).replace('.', ',');
