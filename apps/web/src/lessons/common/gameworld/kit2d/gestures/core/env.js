/**
 * KIT2D GESTURES — core/env.js: THE ONLY DOOR TO THE OUTSIDE (GESTURE_LIBRARY_DESIGN.md §5.1). Every other file of the
 * library reaches the page, the clock and chance through an Env, and through nothing else (§3.2 C1). This is the ONLY
 * file of `gestures/` allowed a `setTimeout` (the bench's, which is off the tape).
 *
 *   envForPlace(ctx, sc, { aspect }) → Env   a place of a world2d stage (taped: quantised points, ctx.later, ctx.rand)
 *   envForBench(svg, toView, kit)    → Env   a rule window's bench (off the tape: toView points, setTimeout, no chance
 *                                            unless kit.rand)
 *
 *   Env = {
 *     kind: 'place' | 'bench', prefix, svg,
 *     toSvg(e) → [x, y]          the point of a pointer event (place: quantised, §5.1 « quant »; bench: toView)
 *     units(e) → [ux, uy] | null the unrounded box units the tape measures (place), null on a bench (no quantisation)
 *     on(target, type, fn, opts) → remover   addEventListener, kept in the env's own list (dispose() empties it); every
 *                                handler first checks `svg.isConnected` (P5: a forgotten dispose leaves inert listeners)
 *     later(fn, ms)              place: ctx.later (taped, replayed in order)   bench: setTimeout
 *     replaying(e?) → bool       place: ctx.replaying() (C3)   bench: false
 *     rand                       place: ctx.rand   bench: kit.rand or undefined (a chance gesture refuses a bench
 *                                without one)
 *     sfx, touch()               ctx.sfx / ctx.touch (bench: kit.sfx, a no-op)
 *     layer(name, svg)           writes a layer: 'drag' through sc.set, 'hand' into the overlay <g> (found, or made the
 *                                svg's LAST child the first time it is written: no recorded node moves, C5)
 *     field?, button?            ctx.field / ctx.button (place only)
 *     say?(text, tone)           ONLY for a typed field's rule sentence
 *     announce(text)             ctx.announce (the scene's one live text, world2d) or nothing
 *     tape                       { units, step, box, view, aspect } for quant (place) · null (bench)
 *     dispose()                  removes every listener the env added
 *   }
 *
 * Choices (spec silent or ahead of S0):
 * - `ctx.replaying` does not exist yet (S0 adds it to world2d's ctx). Until it does, a place's env says « replaying »
 *   for a pointer event the page did not make: `e.isTrusted === false` — the tape's replay dispatches made-up events
 *   (resume.js:282-295), the student's hand never does. With `ctx.replaying` present, it alone decides.
 * - `on` calls addEventListener itself (not ctx.on, which is world-scoped and never removed before the world goes,
 *   P5); its remover is idempotent.
 * - The 'hand' layer is looked up by `data-<P>-layer="hand"` at each write (a place that redraws its svg loses it; the
 *   next write makes it again, still last). It is made only when written: a session that draws no overlay inserts
 *   nothing.
 * - The viewBox is read once, when the env is made: `svg.viewBox.baseVal`, else the `viewBox` attribute.
 */
import { BOX_ASPECT, TAPE_STEP, TAPE_UNITS, q, unitsOf } from './quant';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The svg's viewBox as [x, y, w, h]. */
export function viewBoxOf(svg) {
  const b = svg?.viewBox?.baseVal;
  if (b && b.width && b.height) return [b.x, b.y, b.width, b.height];
  const a = svg?.getAttribute?.('viewBox');
  const n = String(a ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (n.length === 4 && n.every(Number.isFinite) && n[2] > 0 && n[3] > 0) return n;
  return [0, 0, 960, 712];
}

/** The listener list both envs share. */
function listeners(svg) {
  const list = new Set();
  const on = (target, type, fn, opts) => {
    if (!target?.addEventListener) return () => {};
    const handler = (e) => {
      if (!svg.isConnected) return;
      fn(e);
    };
    target.addEventListener(type, handler, opts);
    const off = () => {
      if (!list.delete(off)) return;
      target.removeEventListener(type, handler, opts);
    };
    list.add(off);
    return off;
  };
  const dispose = () => {
    for (const off of [...list]) off();
  };
  return { on, dispose };
}

/** The overlay layer: found, or made the svg's last child. */
function handLayer(svg, P) {
  const found = svg.querySelector?.(`[data-${P}-layer="hand"]`);
  if (found) return found;
  const doc = svg.ownerDocument ?? globalThis.document;
  const g = doc?.createElementNS ? doc.createElementNS(SVG_NS, 'g') : null;
  if (!g) return null;
  g.setAttribute(`data-${P}-layer`, 'hand');
  g.setAttribute('class', `${P}-hand k2-hand`);
  g.setAttribute('pointer-events', 'none');
  svg.appendChild(g);
  return g;
}

/** The env of a place: `ctx` is world2d's place ctx, `sc` the place's scene (place.js `scene()`). */
export function envForPlace(ctx, sc, { aspect = BOX_ASPECT } = {}) {
  const P = ctx.prefix ?? 'k2';
  const svg = sc.sh.svg;
  const box = sc.sh.scene ?? svg.parentElement;
  const view = viewBoxOf(svg);
  const { on, dispose } = listeners(svg);
  const tape = { units: TAPE_UNITS, step: TAPE_STEP, box, view, aspect };
  const units = (e) => unitsOf(box.getBoundingClientRect(), e.clientX, e.clientY);
  return {
    kind: 'place',
    prefix: P,
    svg,
    tape,
    units,
    toSvg: (e) => q(units(e), view, { aspect }),
    on,
    later: (fn, ms) => ctx.later(fn, ms),
    replaying: (e) => (typeof ctx.replaying === 'function' ? Boolean(ctx.replaying()) : e?.isTrusted === false),
    rand: ctx.rand,
    sfx: ctx.sfx ?? {},
    touch: () => ctx.touch?.(),
    layer(name, markup) {
      if (name === 'hand') {
        const g = handLayer(svg, P);
        if (g) g.innerHTML = markup;
        return;
      }
      sc.set(name, markup);
    },
    field: ctx.field,
    button: ctx.button,
    say: ctx.say,
    announce: (text) => ctx.announce?.(text),
    dispose,
  };
}

/** The env of a bench (bench.js): `toView(clientX, clientY)` → [x, y]; `kit`: { prefix, sfx, rand, say, announce }. */
export function envForBench(svg, toView, kit = {}) {
  const P = kit.prefix ?? 'k2';
  const { on, dispose } = listeners(svg);
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (svg.isConnected) fn();
    }, ms);
    timers.add(id);
  };
  return {
    kind: 'bench',
    prefix: P,
    svg,
    tape: null,
    units: () => null,
    toSvg: (e) => toView(e.clientX, e.clientY),
    on,
    later,
    replaying: () => false,
    rand: kit.rand,
    sfx: kit.sfx ?? {},
    touch: () => kit.touch?.(),
    layer(name, markup) {
      const g = name === 'hand' ? handLayer(svg, P) : svg.querySelector?.(`[data-${P}-layer="${name}"]`);
      if (g) g.innerHTML = markup;
    },
    say: kit.say,
    announce: (text) => kit.announce?.(text),
    dispose() {
      dispose();
      for (const id of timers) clearTimeout(id);
      timers.clear();
    },
  };
}
