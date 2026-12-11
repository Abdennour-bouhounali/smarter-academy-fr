/**
 * « La pesée des cartables » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `sb`, and the gestures of its own: a handle SLID along a line, a thing TAPPED, the lid tied to its field.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'sb',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID ALONG A LINE (the dashed lid of a column, the two handles of the frame): a pointer down on
 * `[data-sb-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets it for a mouse-only student —
 * then every move calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id)` once released.
 * `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-sb-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-sb-handle]')?.dataset.sbHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (d) o.move(d, sh.toSvg(e));
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-sb-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `sb${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-sb-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/**
 * THE LID AND THE FIELD ARE ONE NUMBER: typing moves the lid (while `lid().live`), and what this returns writes the
 * lid's new height in the field once he has dragged it. `max`: the board's top.
 */
export function linkLid(ctx, asked, lid, max, paint) {
  ctx.on(asked.field.input, 'input', () => {
    const v = asked.field.value();
    const l = lid();
    if (!l?.live || !Number.isInteger(v) || v < 0 || v > max) return;
    l.h = v;
    paint();
  });
  return (h) => {
    asked.field.input.value = String(h);
    asked.field.node.classList.add('has-value');
  };
}
