/**
 * « Les jeunes sapeurs-pompiers » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `fc`, and the gestures of its own: a handle SLID or HELD (the ladder's lever, the top of ONE piece, the
 * cup's level, the spring's scoop, the timer's dial, the flag along the road), a thing TAPPED (a unit card flipped).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'fc',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-fc-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's units;
 * `o.end(id, at, start)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  let start = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-fc-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-fc-handle]')?.dataset.fcHandle ?? o.zone?.(at) ?? null;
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

/** A THING TAPPED: a click on `[data-fc-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `fc${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-fc-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}
