/**
 * WHAT THE ENGINE STARTED, SO THAT `dispose()` STOPS ALL OF IT — PURE bookkeeping over a `win` (the window, or a fake in
 * a test): every timer, every interval, every animation frame (the arcade's game loop), every listener put on something that outlives the board (the window during a
 * drag), and any other clean-up (the audio context). After `dispose()` nothing new can start: `later` and `every` do
 * nothing, and `live` is 0. Tested by `resources.test.js`.
 */
export function createResources(win = globalThis) {
  const timers = new Set();
  const intervals = new Set();
  const frames = new Set();
  const cleanups = new Set();
  let closed = false;
  const api = {
    /** setTimeout that dispose clears. */
    later(fn, ms = 0) {
      if (closed) return 0;
      const id = win.setTimeout(() => {
        timers.delete(id);
        if (!closed) fn();
      }, ms);
      timers.add(id);
      return id;
    },
    clear(id) {
      if (!timers.has(id)) return;
      win.clearTimeout(id);
      timers.delete(id);
    },
    /** setInterval that dispose stops. */
    every(fn, ms) {
      if (closed) return 0;
      const id = win.setInterval(() => !closed && fn(), ms);
      intervals.add(id);
      return id;
    },
    stop(id) {
      if (!intervals.has(id)) return;
      win.clearInterval(id);
      intervals.delete(id);
    },
    /** requestAnimationFrame that dispose cancels (a game loop asks one frame at a time). */
    frame(fn) {
      if (closed || typeof win.requestAnimationFrame !== 'function') return 0;
      const id = win.requestAnimationFrame((t) => {
        frames.delete(id);
        if (!closed) fn(t);
      });
      frames.add(id);
      return id;
    },
    cancelFrame(id) {
      if (!frames.has(id)) return;
      win.cancelAnimationFrame(id);
      frames.delete(id);
    },
    /** addEventListener on a target that outlives the board; returns the function that removes it. */
    listen(target, type, fn, opts) {
      if (closed) return () => {};
      target.addEventListener(type, fn, opts);
      const off = () => {
        target.removeEventListener(type, fn, opts);
        cleanups.delete(off);
      };
      cleanups.add(off);
      return off;
    },
    /** Any other clean-up (closing the audio): run once, at dispose. */
    onDispose(fn) {
      if (closed) fn();
      else cleanups.add(fn);
    },
    /** A promise resolved after ms — never resolved once disposed (a solver in progress simply stops). */
    wait: (ms) => new Promise((resolve) => api.later(resolve, ms)),
    get live() {
      return timers.size + intervals.size + frames.size + cleanups.size;
    },
    get closed() {
      return closed;
    },
    dispose() {
      if (closed) return;
      closed = true;
      timers.forEach((id) => win.clearTimeout(id));
      intervals.forEach((id) => win.clearInterval(id));
      frames.forEach((id) => win.cancelAnimationFrame(id));
      timers.clear();
      intervals.clear();
      frames.clear();
      [...cleanups].forEach((f) => {
        try {
          f();
        } catch {
          /* a clean-up that fails does not stop the others */
        }
      });
      cleanups.clear();
    },
  };
  return api;
}
