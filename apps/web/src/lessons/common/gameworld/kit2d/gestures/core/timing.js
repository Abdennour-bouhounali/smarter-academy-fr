/**
 * KIT2D GESTURES — core/timing.js: DELAYS WITHOUT A CLOCK (GESTURE_LIBRARY_DESIGN.md §3.2 C1–C2, §5.2 step 5). Every
 * delay goes through `env.later`, which a place's tape numbers and replays in ORDER (resume.js:145-163) — and which
 * cannot be cancelled. So a cancellable delay is a GENERATION: each planned step remembers the generation it was planned
 * in and runs only if it is still the current one. A cancelled step still runs (as a no-op): live and at replay the tape
 * counts the same steps, which is what keeps a replay exact.
 *
 *   generation()                          → { bump() → n, current(), alive(n) }
 *   after(env, fn, ms)                    → cancel()   one guarded step
 *   debounce(env, fn, ms)                 → { call(...args), flush() → bool, cancel(), pending() }   the latest call
 *                                           runs `ms` after it, unless another call came since; flush runs it at once
 *   ticker(env, tick, { delay })          → { start(), stop(), running(), count() }   tick(k) at k = 1, 2, … ; the next
 *                                           tick is planned `delay(k)` ms later (a number or a function of the tick
 *                                           COUNT, never of time); tick returning false stops it
 *   glideTo(env, from, to, onStep, onDone, { steps = 8, ms = 26 }) → { finish(), cancel(), busy() }
 *                                           kit2d's snap.glide (an ease-out of a number or an array), guarded: finish()
 *                                           lands it at once (onStep(to), onDone()), cancel() stops it where it is
 *
 * The number of planned steps never depends on the environment: reduced motion changes only what the world draws, never
 * the `+n` count (§5.2 step 5). Choices (spec silent): `ticker` runs its first tick at once on start() (a press is one
 * step at once, then the repeat); a glide whose steps are ≤ 0 lands at once; a glide's last step is `to` EXACTLY (the
 * same value finish() gives), never the eased lerp's float.
 */
import { glide } from '../../snap';

/** A counter that makes earlier plans stale. */
export function generation() {
  let n = 0;
  return {
    bump: () => {
      n += 1;
      return n;
    },
    current: () => n,
    alive: (k) => k === n,
  };
}

/** One step `ms` later, cancellable. */
export function after(env, fn, ms = 0) {
  let live = true;
  env.later(() => {
    if (!live) return;
    live = false;
    fn();
  }, ms);
  return () => {
    live = false;
  };
}

/** The latest call runs `ms` after it, unless another came since. */
export function debounce(env, fn, ms) {
  const gen = generation();
  let args = null;
  const run = () => {
    const a = args;
    args = null;
    gen.bump();
    fn(...a);
  };
  return {
    call(...a) {
      args = a;
      const mine = gen.bump();
      env.later(() => {
        if (gen.alive(mine) && args) run();
      }, ms);
    },
    flush() {
      if (!args) return false;
      run();
      return true;
    },
    cancel() {
      args = null;
      gen.bump();
    },
    pending: () => Boolean(args),
  };
}

/** A repeat by tick count: tick(1) at once, then tick(k) after delay(k − 1) ms. */
export function ticker(env, tick, { delay = 100 } = {}) {
  const gen = generation();
  let k = 0;
  let on = false;
  const wait = (n) => (typeof delay === 'function' ? delay(n) : delay);
  const step = (mine) => {
    if (!gen.alive(mine) || !on) return;
    k += 1;
    if (tick(k) === false) {
      on = false;
      gen.bump();
      return;
    }
    env.later(() => step(mine), wait(k));
  };
  return {
    start() {
      on = true;
      k = 0;
      step(gen.bump());
    },
    stop() {
      on = false;
      gen.bump();
    },
    running: () => on,
    count: () => k,
  };
}

/** snap.glide, guarded by a generation: finish() lands it at once, cancel() leaves it where it is. */
export function glideTo(env, from, to, onStep, onDone = () => {}, { steps = 8, ms = 26 } = {}) {
  const gen = generation();
  const mine = gen.bump();
  let busy = true;
  let k = 0;
  const land = () => {
    busy = false;
    gen.bump();
    onDone();
  };
  if (!(steps > 0)) {
    onStep(to);
    land();
    return { finish() {}, cancel() {}, busy: () => false };
  }
  glide(
    (fn, wait) => env.later(() => gen.alive(mine) && fn(), wait),
    from,
    to,
    // the last step reports `to` itself, as finish() does: an eased lerp ends at 0.09999999999999998 for 0.7 → 0.1
    (p) => {
      if (!gen.alive(mine)) return;
      k += 1;
      onStep(k >= steps ? to : p);
    },
    () => gen.alive(mine) && land(),
    { steps, ms },
  );
  return {
    finish() {
      if (!busy) return;
      onStep(to);
      land();
    },
    cancel() {
      if (!busy) return;
      busy = false;
      gen.bump();
    },
    busy: () => busy,
  };
}
