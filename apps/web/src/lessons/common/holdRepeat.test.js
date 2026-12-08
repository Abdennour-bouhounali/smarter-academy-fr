// A − / + button that is held repeats, faster and faster; a press that is not held stays one click; letting go adds
// nothing; a button that reaches its limit stops by itself. This suite has no DOM: the root, the window and the
// buttons are the few members `holdRepeat.js` reads, written by hand.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { attachHoldRepeat, HOLD } from './holdRepeat';

/** Something that listens: `fire(type, event)` calls what was added, in order. */
function listener() {
  const heard = new Map();
  return {
    addEventListener: (type, fn) => heard.set(type, [...(heard.get(type) ?? []), fn]),
    removeEventListener: (type, fn) =>
      heard.set(
        type,
        (heard.get(type) ?? []).filter((f) => f !== fn),
      ),
    fire(type, event = {}) {
      const e = { stopped: false, stopPropagation: () => (e.stopped = true), preventDefault: () => {}, ...event };
      (heard.get(type) ?? []).forEach((fn) => fn(e));
      return e;
    },
    count: () => [...heard.values()].reduce((n, list) => n + list.length, 0),
  };
}
/** A button: `matches` says whether the selector finds it; its `click()` counts. */
function button(matches) {
  const b = {
    isConnected: true,
    disabled: false,
    clicks: 0,
    onClick: null,
    click() {
      b.clicks += 1;
      b.onClick?.();
    },
    closest: () => (matches ? b : null),
    contains: (other) => other === b,
  };
  return b;
}

describe('a held − / + button repeats', () => {
  let win;
  let root;
  let plus;
  let other;
  let detach;
  /** The browser's own click, as the root hears it first: it reaches the button unless it is swallowed. */
  const realClick = (b) => {
    if (!root.fire('click', { target: b }).stopped) b.click();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    win = listener();
    root = { ...listener(), contains: () => true, ownerDocument: { defaultView: win } };
    plus = button(true);
    other = button(false);
    detach = attachHoldRepeat(root, '.num button');
  });
  afterEach(() => {
    detach();
    vi.useRealTimers();
  });

  it('a press that is not held is one click', () => {
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(HOLD.delay - 50);
    win.fire('pointerup');
    realClick(plus);
    vi.advanceTimersByTime(2000);
    expect(plus.clicks).toBe(1);
  });

  it('held, it repeats faster and faster — 150 in a few seconds', () => {
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(HOLD.delay);
    expect(plus.clicks).toBe(1);
    vi.advanceTimersByTime(HOLD.first);
    expect(plus.clicks).toBe(2);
    const early = plus.clicks;
    vi.advanceTimersByTime(1000);
    const first = plus.clicks - early;
    vi.advanceTimersByTime(1000);
    const second = plus.clicks - early - first;
    expect(second).toBeGreaterThan(first);
    vi.advanceTimersByTime(3000);
    expect(plus.clicks).toBeGreaterThanOrEqual(150);
  });

  it('letting go stops it, and the click of the release adds nothing', () => {
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(HOLD.delay + HOLD.first * 3);
    const held = plus.clicks;
    expect(held).toBeGreaterThan(1);
    win.fire('pointerup');
    realClick(plus); // the browser's click of the release
    vi.advanceTimersByTime(2000);
    expect(plus.clicks).toBe(held);
    // the next ordinary click counts again
    root.fire('pointerdown', { target: plus });
    win.fire('pointerup');
    realClick(plus);
    expect(plus.clicks).toBe(held + 1);
  });

  it('the pointer leaving the button stops it', () => {
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(HOLD.delay + HOLD.first);
    const held = plus.clicks;
    root.fire('pointerout', { target: plus, relatedTarget: other });
    vi.advanceTimersByTime(2000);
    expect(plus.clicks).toBe(held);
  });

  it('a button that becomes disabled stops by itself; another button never repeats', () => {
    plus.onClick = () => {
      if (plus.clicks >= 5) plus.disabled = true;
    };
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(5000);
    expect(plus.clicks).toBe(5);
    root.fire('pointerdown', { target: other });
    vi.advanceTimersByTime(5000);
    expect(other.clicks).toBe(0);
  });

  it('a button taken off the page stops; a right click does not repeat', () => {
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(HOLD.delay);
    plus.isConnected = false;
    vi.advanceTimersByTime(3000);
    expect(plus.clicks).toBe(1);
    plus.isConnected = true;
    root.fire('pointerdown', { target: plus, button: 2 });
    vi.advanceTimersByTime(3000);
    expect(plus.clicks).toBe(1);
  });

  it('once detached, nothing listens any more', () => {
    expect(root.count() + win.count()).toBeGreaterThan(0);
    detach();
    expect(root.count() + win.count()).toBe(0);
    root.fire('pointerdown', { target: plus });
    vi.advanceTimersByTime(3000);
    expect(plus.clicks).toBe(0);
  });
});
