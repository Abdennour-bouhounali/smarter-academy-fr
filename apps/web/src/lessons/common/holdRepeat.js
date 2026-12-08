/**
 * A − / + BUTTON THAT IS HELD REPEATS (owner, 2026-12-05: nobody presses « + » 150 times). One listener on a root:
 * while a button matching `selector` is held, it is clicked again and again, faster and faster — its own `onClick`
 * does the work, so the button's limits stay the button's. The click of the release is swallowed once the repeat has
 * fired: letting go adds nothing. A press that is not held is an ordinary click.
 * Used by « Le monde réglable » (`gameworld/tunable/World.jsx`) and by the lab's `Stepper` (`labKit.jsx`).
 * `attachHoldRepeat(root, selector, timing?)` → the function that detaches it.
 */
export const HOLD = { delay: 380, first: 130, fastest: 26, ease: 0.86 };

export function attachHoldRepeat(root, selector, timing = HOLD) {
  if (!root) return () => {};
  let timer = null;
  let button = null;
  let fired = false; // the repeat has clicked: the click of the release is not one more
  let synthetic = false;

  const stop = () => {
    clearTimeout(timer);
    timer = null;
    button = null;
  };
  const tick = (gap) => {
    if (!button || !button.isConnected || button.disabled) return stop();
    fired = true;
    synthetic = true;
    try {
      button.click();
    } finally {
      synthetic = false;
    }
    timer = setTimeout(() => tick(Math.max(timing.fastest, gap * timing.ease)), gap);
    return undefined;
  };
  const down = (e) => {
    stop();
    fired = false;
    if (e.button) return;
    const hit = e.target?.closest?.(selector);
    if (!hit || !root.contains(hit) || hit.disabled) return;
    button = hit;
    timer = setTimeout(() => tick(timing.first), timing.delay);
  };
  const out = (e) => {
    if (button && e.target?.closest?.(selector) === button && !button.contains(e.relatedTarget)) stop();
  };
  const click = (e) => {
    if (synthetic || !fired) return;
    fired = false;
    e.stopPropagation();
    e.preventDefault();
  };

  const win = root.ownerDocument?.defaultView ?? globalThis;
  root.addEventListener('pointerdown', down, true);
  root.addEventListener('pointerout', out, true);
  root.addEventListener('click', click, true);
  win.addEventListener('pointerup', stop, true);
  win.addEventListener('pointercancel', stop, true);
  win.addEventListener('blur', stop);
  return () => {
    stop();
    root.removeEventListener('pointerdown', down, true);
    root.removeEventListener('pointerout', out, true);
    root.removeEventListener('click', click, true);
    win.removeEventListener('pointerup', stop, true);
    win.removeEventListener('pointercancel', stop, true);
    win.removeEventListener('blur', stop);
  };
}
