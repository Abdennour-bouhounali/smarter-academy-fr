/**
 * KIT2D GESTURES — core/hold.js: A − / + THAT IS HELD REPEATS, TAPE-SAFE (GESTURE_LIBRARY_DESIGN.md §5.7, P1; founder,
 * 2026-12-05: no number is reached press by press). It replaces `common/holdRepeat.js` for the library: same timing
 * table (`HOLD`, reused, not the mechanism), but every repeat is a step planned through `env.later` and guarded by a
 * generation, and nothing ever listens to `click`.
 *
 *   attachHold(env, { minus, plus, step(dir, mult) → bool, flush?(), release?(dir, ticks), timing = HOLD,
 *                     accel = [] }) → { dispose(), held() → dir | 0, ticks() }
 *        a press (button 0, primary) on `minus` / `plus`: flush(), ONE step at once, then a tick chain through
 *        env.later — each tick guarded by `gen === held`. It stops on pointerup / pointercancel of the same pointerId
 *        (heard on window, §5.7: the buttons sit in the dock, outside the svg's capture), or when step() returns false
 *        (a bound: the dial bumped once, the chain ends). `release(dir, ticks)` runs once per release.
 *   holdDial(env, dial, { minus, plus, flush?, timing, accel, source = 'step' }) → the same handle
 *        a stepper bound to a dial: step = dial.nudge(dir · mult, 'step'), release = dial.commit('step'); a press
 *        flushes `flush` then the dial's own twins (dial.flush)
 *   stepperRow(env, dial, { id, minus = '−', plus = '+', flush, timing, accel, cls }) → { node, minus, plus, dispose }
 *        the library makes the two buttons (env.button when the place has one, else plain <button>s) in one row node,
 *        ready for sc.sh.setDock (§5.2 « stepper: true »)
 *   delayOf(k, timing = HOLD) → ms        the wait after tick k (k = 1 is the press itself) — a function of the COUNT
 *   multOf(k, accel = []) → mult          the step multiplier of tick k
 *   pressesTo(from, to, snapset, accel = [], { min, max, timing }) → { presses, holdTicks, landed, back, gestures, ms }
 *        PURE: `presses` single clicks one by one; `holdTicks` the ticks of the shortest single hold that reaches or
 *        passes `to`; `landed` where that hold ends; `back` the clicks back from there; `gestures` = min(presses,
 *        1 + back): what a test compares with the founder's budget (« more than a dozen presses must offer typing »);
 *        `ms` how long that hold lasts (the sum of delayOf)
 *
 * Replay (§5.7): the tape runs `later` steps in recorded ORDER and ignores their milliseconds, so the easing delays are
 * replay-exact; acceleration counts TICKS, never time (C2). A tick planned before the release stays in the tape's plan
 * and runs after it as a no-op (generation guard): the press count is the same live and at replay.
 * The trailing `click` of the release is a `k` token on a button nobody listens to for this: inert (P1).
 *
 * Choices:
 * - `accel` defaults to [] — only faster, as `holdRepeat` today. The spec's ×2 / ×5 after 6 / 14 ticks skip values
 *   and wait for the founder (§13 decision 8): they are exported as SPEC_ACCEL for a world that opts in.
 * - multOf(k): the largest `mult` of the entries with k > afterTicks (ticks 1…6 ×1, 7…14 ×2, 15… ×5 with SPEC_ACCEL).
 * - delayOf: tick 1 (the press) waits `timing.delay` (380), tick 2 waits `first` (130), then each wait is the previous
 *   × `ease`, never below `fastest` — holdRepeat's own curve, computed from the count.
 * - The buttons get `tabindex="-1"`, and a `mousedown` default is prevented, so a press never takes the focus from the
 *   field he is typing in (§5.7); the pointerdown default is prevented too (no text selection while held).
 * - A second press while one is held (another button, another pointer) is ignored.
 */
import { HOLD } from '../../../../holdRepeat';
import { EPS } from '../geom/vec';
import { generation } from './timing';

export { HOLD };
export const SPEC_ACCEL = Object.freeze([
  { afterTicks: 6, mult: 2 },
  { afterTicks: 14, mult: 5 },
]);

/** The wait after tick k (k = 1: the press). */
export function delayOf(k, timing = HOLD) {
  if (k <= 1) return timing.delay;
  const g = timing.first * timing.ease ** (k - 2);
  return Math.max(timing.fastest, g);
}

/** The step multiplier of tick k. */
export function multOf(k, accel = []) {
  let m = 1;
  for (const a of accel ?? []) if (k > a.afterTicks && a.mult > m) m = a.mult;
  return m;
}

export function attachHold(env, { minus, plus, step, flush, release, timing = HOLD, accel = [] } = {}) {
  if (typeof step !== 'function') throw new Error('attachHold: step(dir, mult) est attendu');
  const gen = generation();
  let held = null; // { dir, pointerId, gen, k }
  const offs = [];

  const tick = (mine) => {
    if (!held || !gen.alive(mine)) return;
    held.k += 1;
    const k = held.k;
    const ok = step(held.dir, multOf(k, accel)) !== false;
    if (!ok) {
      // a bound: the dial bumped once; the chain ends (the release still commits)
      gen.bump();
      return;
    }
    env.later(() => tick(mine), delayOf(k, timing));
  };

  const down = (dir) => (e) => {
    if (held || e.button !== 0 || e.isPrimary === false) return;
    if (e.currentTarget?.disabled || e.target?.closest?.('button')?.disabled) return;
    e.preventDefault?.();
    flush?.();
    env.touch?.();
    held = { dir, pointerId: e.pointerId, k: 0 };
    tick(gen.bump());
  };
  const up = (e) => {
    if (!held || e.pointerId !== held.pointerId) return;
    const h = held;
    held = null;
    gen.bump();
    release?.(h.dir, h.k);
  };
  const noFocus = (e) => e.preventDefault?.();

  for (const [node, dir] of [
    [minus, -1],
    [plus, 1],
  ]) {
    if (!node) continue;
    node.setAttribute?.('tabindex', '-1');
    offs.push(env.on(node, 'pointerdown', down(dir)));
    offs.push(env.on(node, 'mousedown', noFocus));
  }
  const win = typeof window !== 'undefined' ? window : null;
  if (win) {
    offs.push(env.on(win, 'pointerup', up));
    offs.push(env.on(win, 'pointercancel', up));
  }

  return {
    held: () => held?.dir ?? 0,
    ticks: () => held?.k ?? 0,
    dispose() {
      held = null;
      gen.bump();
      offs.splice(0).forEach((off) => off?.());
    },
  };
}

/** A stepper bound to a dial. */
export function holdDial(env, d, { minus, plus, flush, timing, accel, source = 'step' } = {}) {
  return attachHold(env, {
    minus,
    plus,
    // the given flush (a hand's), then the dial's own twins (review S4a: a twin without a hand is flushed too)
    flush: () => {
      flush?.();
      d.flush?.();
    },
    timing,
    accel,
    step: (dir, mult) => d.nudge(dir * mult, source),
    release: () => d.commit(source),
  });
}

/** The two buttons of a stepper, made by the library, in one row node. */
export function stepperRow(env, d, { id = 'pas', minus = '−', plus = '+', flush, timing, accel, cls = '' } = {}) {
  const P = env.prefix ?? 'k2';
  const doc = env.svg?.ownerDocument ?? globalThis.document;
  const make = (label, which) => {
    if (typeof env.button === 'function') return env.button(label, `${id}-${which}`, `${P}-step ${P}-step--${which}`);
    const b = doc.createElement('button');
    b.setAttribute('type', 'button');
    b.setAttribute('class', `${P}-btn ${P}-step ${P}-step--${which}`);
    b.setAttribute(`data-${P}-btn`, `${id}-${which}`);
    b.textContent = label;
    return b;
  };
  const m = make(minus, 'minus');
  const p = make(plus, 'plus');
  m.setAttribute?.('aria-label', 'moins');
  p.setAttribute?.('aria-label', 'plus');
  const node = doc.createElement('div');
  node.setAttribute('class', `${P}-stepper k2-stepper${cls ? ` ${cls}` : ''}`);
  node.setAttribute(`data-${P}-stepper`, id);
  node.appendChild(m);
  node.appendChild(p);
  const h = holdDial(env, d, { minus: m, plus: p, flush, timing, accel });
  const paint = () => {
    const locked = d.locked();
    m.disabled = locked;
    p.disabled = locked;
  };
  paint();
  const unwatch = d.watch((v, info) => info.source === 'lock' && paint());
  return {
    node,
    minus: m,
    plus: p,
    held: h.held,
    dispose() {
      unwatch();
      h.dispose();
    },
  };
}

/** PURE: how many presses, or which hold, reach `to` from `from` on `snapset`. */
export function pressesTo(from, to, snapset, accel = [], { min = -Infinity, max = Infinity, timing = HOLD } = {}) {
  const LIMIT = 100000;
  const clamp = (v) => Math.max(min, Math.min(max, v));
  const same = (a, b) => Math.abs(a - b) <= EPS;
  // what the dial leaves (dial.js fitIn): clamp, snap, a stop past a bound steps back inside — a bound that is not a
  // stop is never reached (review S4a: 13 on a step of 5 with max 13)
  const fit = (raw) => {
    const c = clamp(raw);
    let s = snapset.snap(c);
    if (s > max + EPS) s = snapset.next(s, -1, 1);
    if (s < min - EPS) s = snapset.next(s, 1, 1);
    return s > max + EPS || s < min - EPS ? c : s;
  };
  const walk = (start, dir, mult) => fit(snapset.next(start, dir, mult));
  const clicks = (a, b) => {
    if (same(a, b)) return 0;
    const dir = Math.sign(b - a);
    let v = a;
    for (let n = 1; n <= LIMIT; n += 1) {
      const w = walk(v, dir, 1);
      if (same(w, v)) return Infinity; // stuck at a bound: never reached
      v = w;
      if (same(v, b)) return n;
      if (dir * (v - b) > 0) return Infinity; // jumped over: not a stop
    }
    return Infinity;
  };
  const presses = clicks(from, to);
  if (same(from, to)) return { presses: 0, holdTicks: 0, landed: from, back: 0, gestures: 0, ms: 0 };
  const dir = Math.sign(to - from);
  let v = from;
  let k = 0;
  let ms = 0;
  while (k < LIMIT && dir * (to - v) > EPS) {
    k += 1;
    const w = walk(v, dir, multOf(k, accel));
    if (same(w, v)) break;
    v = w;
    if (dir * (to - v) > EPS) ms += delayOf(k, timing);
  }
  const reached = dir * (v - to) >= -EPS;
  const back = reached ? clicks(v, to) : Infinity;
  return {
    presses,
    holdTicks: reached ? k : Infinity,
    landed: v,
    back,
    gestures: Math.min(presses, reached ? 1 + back : Infinity),
    ms: reached ? ms : Infinity,
  };
}
