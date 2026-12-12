/**
 * « La course de caisses à savon » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `ks`, and the gestures of its own: a handle SLID (the chalk gauge's number of parts), a thing TAPPED (a
 * plank writes its order, the bolt shows the two halves, the patte, a length label gives its ratio card).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'ks',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-ks-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's units;
 * `o.end(id, at, start)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  let start = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-ks-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-ks-handle]')?.dataset.ksHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    start = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at, start);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    o.move(d, last, start);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last, start);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-ks-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `ks${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-ks-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}
