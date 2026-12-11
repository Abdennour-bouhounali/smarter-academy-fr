/**
 * KIT2D — THE DOM'S SMALL TOOLS (GAME_WORLD.md « kit2d »): one element from a string, and a LIFE — the timers and the
 * listeners of one mounted world, all undone by `dispose()` — and its TURNS, one per scene. Names no lesson and no world.
 */

/** One element from its markup (the first one). */
export const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

/**
 * A world's life: `later(fn, ms)` runs `fn` once, never after `dispose()`; `on(target, ev, fn, o)` listens until
 * `dispose()`. `alive()` is false once disposed.
 */
export function createLife() {
  let disposed = false;
  const timers = new Set();
  const offs = [];
  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (!disposed) fn();
    }, ms);
    timers.add(t);
    return t;
  };
  const on = (target, ev, fn, o) => {
    target.addEventListener(ev, fn, o);
    offs.push(() => target.removeEventListener(ev, fn, o));
  };
  return {
    later,
    on,
    alive: () => !disposed,
    dispose() {
      disposed = true;
      timers.forEach(clearTimeout);
      timers.clear();
      offs.forEach((off) => off());
      offs.length = 0;
    },
  };
}

/**
 * The turns of a world's scenes: what a scene has planned dies with it. `bound(fn)` runs `fn` only while the scene it was
 * made in is still on screen; `next()` is called at each change of scene. Without it, a place left by the map went on
 * talking in the next one (2026-12-11).
 */
export function createTurns() {
  let turn = 0;
  return {
    next() {
      turn += 1;
    },
    bound(fn) {
      const mine = turn;
      return (...args) => (mine === turn ? fn(...args) : undefined);
    },
  };
}
