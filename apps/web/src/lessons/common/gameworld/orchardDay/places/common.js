/**
 * « La journée au verger » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `ov`; A CHAIN: steps one after the other (the stacks growing, the tarp lifted); TAPS on the scene's handles
 * (`data-ov-stack`, `data-ov-cell`): a click on a stack or a cell, never a drag.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice } = placeKit({
  prefix: 'ov',
  w: W,
  h: H,
});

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

/** A tap on a scene handle `[data-ov-<attr>]` → `onTap(value)` (its dataset value). */
export function taps(ctx, sc, attr, onTap) {
  const key = `ov${attr[0].toUpperCase()}${attr.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-ov-${attr}]`);
    if (g) onTap(g.dataset[key]);
  });
}
