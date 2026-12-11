/**
 * « La récolte du rucher » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `hh`, and two gestures of its own: a handle SLID along a line (the stall's rows, the sheet's fill handle), a thing
 * TAPPED (a row of the sheet).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'hh',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID ALONG A LINE: a pointer down on `[data-hh-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so
 * a click sets it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's
 * units; `o.end(id, at)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-hh-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-hh-handle]')?.dataset.hhHandle ?? o.zone?.(at) ?? null;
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

/** A THING TAPPED: a click on `[data-hh-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `hh${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-hh-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}
