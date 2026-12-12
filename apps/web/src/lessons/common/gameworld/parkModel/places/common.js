/**
 * « La maquette du parc » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `mq`, and the gestures of its own: a handle SLID (the phone round the build, a face's free edge lifted about its
 * hinge, a receding edge pulled from its corner), a thing TAPPED (a square of a sheet, an edge dashed, a station).
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

const kit = placeKit({
  prefix: 'mq',
  w: W,
  h: H,
});
export const { beats, clearVerdict, carry, askNumber, askChoice, askEstimate, showGesture } = kit;

/** The kit's scene, its console COUNTED: every new console (a question, a gesture, a copy) bumps `sh.mqDocks`. */
export function scene(ctx, o) {
  const sc = kit.scene(ctx, o);
  const { sh } = sc;
  const setDock = sh.setDock.bind(sh);
  sh.mqDocks = 0;
  sh.setDock = (...parts) => {
    sh.mqDocks += 1;
    return setDock(...parts);
  };
  return sc;
}

/**
 * « What to do with the hand » shown once Zéro's sentence is over — unless the console has moved on since (he acted
 * before the end of the sentence and a question already took its place): a late gesture card never hides it.
 */
export function gestureAfterVoice(ctx, sh, q, small = '', min = 300) {
  const mark = sh.mqDocks;
  ctx.afterVoice(() => {
    if (sh.mqDocks === mark) showGesture(ctx, sh, q, small);
  }, min);
}

/**
 * A HANDLE SLID: a pointer down on `[data-mq-handle="<id>"]` — or anywhere `o.zone(at)` names a handle — then every
 * move calls `o.move(id, at, start)` with the pointer in the scene's units; `o.end(id, at, start, moved)` once
 * released (`moved`: false for a click, which does the gesture for a mouse-only student). `o.live(id)`: does it answer?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  let start = null;
  let moved = false;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-mq-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-mq-handle]')?.dataset.mqHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    start = at;
    moved = false;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    if (!moved && Math.hypot(last[0] - start[0], last[1] - start[1]) < 6) return;
    moved = true;
    o.move(d, last, start);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last, start, moved);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-mq-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `mq${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-mq-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}

/** n steps of `fn(i / n)` every `ms`, then `done` (on the stage's tape: `ctx.later`). */
export function animate(ctx, n, ms, fn, done) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      fn(i / n);
      if (i === n) done?.();
    }, i * ms);
}
