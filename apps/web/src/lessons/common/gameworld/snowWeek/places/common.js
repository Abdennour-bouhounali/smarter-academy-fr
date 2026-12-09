/**
 * « Une semaine à la neige » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic, copies —, the console's question, typed number and choice between reasons) with this
 * world's prefix `sw`, and A RUN: a value played from `from` to `to` over about `ms` of real time (a throw, a night of
 * snow), then `done()`; A CHAIN: steps one after the other (the till's lights).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice } = placeKit({
  prefix: 'sw',
  w: W,
  h: H,
});

/** A run: `onStep(v)` every frame from `from` to `to`, about `ms` in all, then `done()`. */
export function run(ctx, from, to, onStep, done, { ms = 2400 } = {}) {
  const n = Math.max(1, Math.round(ms / 40));
  let k = 0;
  const step = () => {
    k += 1;
    onStep(from + ((to - from) * Math.min(k, n)) / n);
    if (k < n) ctx.later(step, 40);
    else done?.();
  };
  step();
}

/** Steps one after the other, `ms` apart (each a function), then `done()`. */
export function chain(ctx, steps, ms, done) {
  let k = 0;
  const next = () => {
    if (k >= steps.length) {
      done?.();
      return;
    }
    steps[k]();
    k += 1;
    ctx.later(next, ms);
  };
  next();
}
