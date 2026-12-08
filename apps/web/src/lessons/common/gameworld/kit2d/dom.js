/**
 * KIT2D — THE DOM'S SMALL TOOLS (GAME_WORLD.md « kit2d »): one element from a string, and a LIFE — the timers and the
 * listeners of one mounted world, all undone by `dispose()`. Names no lesson and no world.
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
