/**
 * « Le service des eaux » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `ws`, and the gestures of its own: a handle SLID (the cutter along the strip, the end of a glued strip, a hand of the
 * clock wound about its centre, a row of bricks swept), a gliding value the world moves by itself.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'ws',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-ws-handle="<id>"]` — or anywhere `o.zone(at)` names a handle — then every
 * move calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id, at)` once released. `o.live(id)`:
 * does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-ws-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-ws-handle]')?.dataset.wsHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.start?.(id, at);
    o.move(id, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    o.move(d, last);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A gliding number: `from` to `to` in `n` steps of `ms`, each painted by `step(v)`, then `done()`. */
export function glideValue(ctx, from, to, step, done, { n = 12, ms = 40 } = {}) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(from + ((to - from) * i) / n);
      if (i === n) done?.();
    }, i * ms);
}

/** Close to a number (a typed decimal against a computed one). */
export const same = (a, b) => Math.abs(a - b) < 1e-6;
