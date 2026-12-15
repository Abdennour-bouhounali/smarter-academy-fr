/**
 * KIT2D GESTURES — core/motion.js: LONG MOTIONS THROUGH update(dt) (GESTURE_LIBRARY_DESIGN.md §5.9 « Motion », §3.2 C1,
 * P9). A spin, a run, a fold, a reflow, the separation after a cut: anything longer than a short glide moves through the
 * place's `update(dt)`, which world2d records as motion time (`w`, in microseconds) and replays in steps of 50 ms
 * (resume.js:321-327) where the live loop ran frames of about 16.7 ms. So a motion here is a CLOSED-FORM function of its
 * elapsed time — `at(t)` — never a step-by-step integration, clamped at its end; anything decided from it is snapped to a
 * whole value at a settle point (`settle`).
 *
 *   MOTION_MAX = 30                       seconds: the tape replays at most 30 s of motion between two taped events
 *                                         (resume.js MOTION_MAX), so no motion may last longer
 *   ease = { linear, outQuad, outCubic, inOutQuad }   PURE easings u ∈ [0, 1] → [0, 1], exact at 0 and 1
 *   tween(from, to, easing = ease.outCubic) → (u) → value   numbers or arrays of numbers; u ≥ 1 gives `to` EXACTLY
 *   settle(x, step = 1, origin = 0) → number   x snapped to origin + k·step by an INTEGER index k, written with the
 *                                         step's decimals (3 × 0.1 is 0.3, never 0.30000000000000004)
 *   micro(t) → integer                    seconds → whole microseconds (the tape's own unit)
 *   motionDriver() → Driver               the motions of a scene:
 *        run({ duration, at(t) | from + to (+ ease), onFrame?(state, t), onDone?(state), key? }) → Motion
 *             duration in seconds, 0 < duration ≤ MOTION_MAX; a motion with the same `key` as a running one replaces it
 *             (the old one is stopped where it is, without onDone)
 *        update(dt)                       advances every running motion; the place forwards its update(dt)
 *        running() → bool · still() → bool (= !running(): for the place's `still()`, so world2d records the frames)
 *        finishAll() · stopAll() · count()
 *        cut()                            a TAPED EVENT happened: every running motion's elapsed time is brought to whole
 *                                         µs (below)
 *        Motion = { stop(), finish(), running(), elapsed() → seconds, state() }
 *   attachMotion(hand) → Driver           the driver on a session: its `update` hook, and `hand.busy()` true while a
 *                                         motion runs (§5.2: busy = held, gliding, or a motion runs); `hand.motion` is
 *                                         the driver; `cut()` on the session's 'flush' (every press and every key)
 *
 * What makes it replay-exact:
 * - Elapsed time is kept unrounded, but READ in whole microseconds (`micro`), the tape's unit: the state at t is
 *   at(min(µs, Dµs) / 1e6), and a motion is done when its µs reach the duration's µs. Live (Σ frames) and replay
 *   (Σ 50 ms steps of the recorded total) agree on the µs, so they agree on the state and on WHEN onDone runs.
 * - The tape rounds the motion to whole µs PER TOKEN, and a taped event closes the token (resume.js:396-408): a motion
 *   that spans two tokens is replayed as Σ round(token), while the live frames sum to round(Σ) — 7 + 7 frames of 1/60 s
 *   are 233 333 µs live and 116 667 + 116 667 = 233 334 µs at replay. So at every taped event `cut()` rounds each running
 *   motion's elapsed time to whole µs, live and at replay alike; then both agree to the µs whatever the number of
 *   tokens (review S4b). attachMotion cuts on the session's 'flush' (pointerdown, keydown); an event the session does
 *   not hear (a dock click, a typed `i` token) must call `hand.motion.cut()` itself — S5's `hand.place` wiring.
 * - A motion's last frame is at(duration) itself, never the float of a sum.
 * - A motion started inside another's onDone (a chain: fold then reflow) starts with the time the first one overshot
 *   in that update, not 0: the chain's total is the same whether the time came in frames of 16.7 ms or 50 ms.
 * - No clock is read, no `later` is planned: the time comes from update(dt) only.
 *
 * Choices (spec silent):
 * - A motion must start from an event (a press, a key, a `later` step) or from another motion's onDone: those are
 *   where the tape cuts its motion token. A motion started by the world's own update code in the middle of a motion
 *   token would start at a time the tape does not know.
 * - `duration` above MOTION_MAX, zero, negative or not finite THROWS: an open-ended run is several motions, each a
 *   whole one, and even then no more than 30 s may pass between two taped events.
 * - update(dt) with dt ≤ 0 or not finite does nothing; motions are advanced in the order they were started; a motion
 *   started during an update by anything but an onDone chain waits for the next update.
 * - stop() leaves the state where it is (no onDone); finish() lands at(duration) at once and runs onDone.
 */

import { step as stepSet } from '../geom/snapset';

export const MOTION_MAX = 30;

/** PURE easings, exact at 0 and 1. */
export const ease = Object.freeze({
  linear: (u) => u,
  outQuad: (u) => 1 - (1 - u) * (1 - u),
  outCubic: (u) => 1 - (1 - u) ** 3,
  inOutQuad: (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2),
});

const mix = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => mix(x, b[i], k)) : a + (b - a) * k);

/** A tween from `from` to `to`: u ≥ 1 gives `to` itself, u ≤ 0 `from` itself. */
export function tween(from, to, easing = ease.outCubic) {
  return (u) => {
    if (u >= 1) return to;
    if (u <= 0) return from;
    return mix(from, to, easing(u));
  };
}

/**
 * x snapped to origin + k·step (k an integer), written with the step's decimals. PURE. It IS the dial's step snap
 * (snapset.step), so a settle point and the dial agree on every value: a written tie goes up (0,15 on 0,1 is 0,2, though
 * 0.15 / 0.1 is 1.4999999999999998), a step written with an exponent keeps its decimals (1,5e-7), a step ≤ 0 throws.
 */
export function settle(x, step = 1, origin = 0) {
  return stepSet(step, { origin }).snap(x);
}

/** Seconds → whole microseconds. */
export const micro = (t) => Math.round(t * 1e6);

/** The motions of a scene. */
export function motionDriver() {
  const list = [];
  let carry = null; // the time an ending motion overshot, given to a motion its onDone starts

  function run(o) {
    const { duration, onFrame, onDone, key } = o;
    if (!(duration > 0) || !Number.isFinite(duration) || duration > MOTION_MAX)
      throw new Error(`motion: une durée de 0 à ${MOTION_MAX} s est attendue (${duration})`);
    const at = o.at ?? ((t) => tween(o.from, o.to, o.ease)(t / duration));
    if (key !== undefined) for (const m of list.filter((x) => x.key === key)) m.handle.stop();
    const D = micro(duration);
    const m = { key, el: 0, done: false, state: at(0), handle: null };
    const frame = () => {
      const us = Math.min(micro(m.el), D);
      m.state = us >= D ? at(duration) : at(us / 1e6);
      onFrame?.(m.state, us >= D ? duration : us / 1e6);
      if (us >= D) {
        m.done = true;
        const i = list.indexOf(m);
        if (i >= 0) list.splice(i, 1);
        const over = m.el - duration;
        const before = carry;
        carry = over > 0 ? over : 0;
        try {
          onDone?.(m.state);
        } finally {
          carry = before;
        }
      }
    };
    m.handle = {
      stop() {
        if (m.done) return;
        m.done = true;
        const i = list.indexOf(m);
        if (i >= 0) list.splice(i, 1);
      },
      finish() {
        if (m.done) return;
        m.el = duration;
        frame();
      },
      running: () => !m.done,
      elapsed: () => Math.min(micro(m.el), D) / 1e6,
      state: () => m.state,
    };
    m.frame = frame;
    list.push(m);
    if (carry !== null && carry > 0) {
      m.el = carry;
      frame();
    } else if (carry !== null) {
      // a chain with no overshot: it starts now, its first frame at 0
      onFrame?.(m.state, 0);
    }
    return m.handle;
  }

  function update(dt) {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    for (const m of [...list]) {
      if (m.done || !list.includes(m)) continue;
      m.el += dt;
      m.frame();
    }
  }

  /** A taped event: every running motion's elapsed time to whole µs (the tape's token boundary). */
  function cut() {
    for (const m of list) m.el = micro(m.el) / 1e6;
  }

  return {
    run,
    update,
    cut,
    running: () => list.length > 0,
    still: () => list.length === 0,
    count: () => list.length,
    finishAll() {
      for (const m of [...list]) m.handle.finish();
    },
    stopAll() {
      for (const m of [...list]) m.handle.stop();
    },
  };
}

/** The driver on a session: its update hook, and busy() while a motion runs. */
export function attachMotion(hand) {
  const d = motionDriver();
  const off = hand.hook('update', (dt) => d.update(dt));
  const offCut = hand.hook('flush', () => d.cut());
  const busy = hand.busy;
  hand.busy = () => busy() || d.running();
  hand.motion = d;
  return {
    ...d,
    dispose() {
      off();
      offCut();
      d.stopAll();
      if (hand.motion === d) delete hand.motion;
      hand.busy = busy;
    },
  };
}
