/**
 * « Le jour du déménagement » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, the carry of a piece onto its place, the console's question, typed number and choice between reasons) with
 * this world's prefix `mv`, and the gestures of its own: a thing TAPPED (a label, a corner, a mark, a length), a part
 * TURNED about its hinge by its grip (the desk's plateau, the hatch), the console's question with a button.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate } = placeKit({
  prefix: 'mv',
  w: W,
  h: H,
});

/** A THING TAPPED: a click on `[data-mv-tap="<kind>:<id>"]` of the scene calls `fn(id)` while `live()` says it answers. */
export function tap(ctx, sc, kind, fn, live = () => true) {
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-mv-tap^="${kind}:"]`);
    if (g && live()) {
      ctx.touch?.();
      fn(g.dataset.mvTap.slice(kind.length + 1));
    }
  });
}

/**
 * A PART TURNED about its hinge by its grip `[data-mv-grip="<name>"]`: held and moved, `angleOf([x, y])` gives the
 * angle (degrees, whole, clamped by the place) and `move(deg)` paints it; let go, `end(deg)`; a click without a move
 * (a mouse-only student) calls `click()`. Every point is in the scene's units (the tape replays them).
 */
export function turnGrip(ctx, sc, name, { angleOf, move, end = () => {}, click = () => {}, live = () => true }) {
  const { sh } = sc;
  let d = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (!e.target.closest?.(`[data-mv-grip="${name}"]`) || !live()) return;
    d = { start: sh.toSvg(e), moved: false, deg: null };
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    const at = sh.toSvg(e);
    if (!d.moved && Math.hypot(at[0] - d.start[0], at[1] - d.start[1]) < 6) return;
    d.moved = true;
    d.deg = angleOf(at);
    move(d.deg);
  });
  const up = () => {
    if (!d) return;
    const was = d;
    d = null;
    ctx.touch?.();
    if (!was.moved) click();
    else end(was.deg);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** The console's question (a light card) and what follows it: a button, a list… */
export const dock = (ctx, sh, q, small = '', ...more) =>
  sh.setDock(
    ctx.el(
      `<div class="mv-q k2-q" data-mv-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
    ),
    ...more,
  );

/** A few steps of a motion, planned on the tape's clock: `step(k / n)` for k = 1 … n, then `done()`. */
export function animate(ctx, n, ms, step, done = () => {}) {
  let k = 0;
  const go = () => {
    k += 1;
    step(k / n);
    if (k < n) ctx.later(go, ms);
    else done();
  };
  ctx.later(go, ms);
}

/** Equal to the millionth. */
export const same = (a, b) => Math.abs(a - b) < 1e-6;
