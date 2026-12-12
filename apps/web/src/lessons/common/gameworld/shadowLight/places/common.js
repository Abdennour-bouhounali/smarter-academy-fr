/**
 * « Ombres et lumière » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * the console's question, typed number and choice between reasons) with this world's prefix `ol`, and the gestures of
 * its own: a handle SLID (the plate's stand on its gauge, a chalk mark along its ray, a pin on the paper, a puppet on
 * its rail), a thing TAPPED (the negative's carrier).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'ol',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-ol-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's units;
 * `o.end(id, at)` once released. `o.live(id)`: does that handle answer now? The pointer's positions are on the resume
 * tape (pointerdown / move / up), so a replayed gesture lands where his did.
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-ol-handle]')?.dataset.olHandle || o.zone?.(at) || null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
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

/** A THING TAPPED: a click on `[data-ol-<name>]` of the scene calls `fn()`. */
export function tap(ctx, sc, name, fn) {
  ctx.on(sc.sh.svg, 'click', (e) => {
    if (e.target.closest?.(`[data-ol-${name}]`)) fn();
  });
}

/** A button of the console that waits for his click → `fn()` once. */
export function go(ctx, sh, label, id, fn) {
  const b = ctx.button(label, id, 'k2-btn--go');
  b.onclick = () => {
    if (b.disabled) return;
    ctx.touch?.();
    fn(b);
  };
  return b;
}
