// What the engine started is stopped by dispose (resources.js) — on a fake window that counts what is live.
import { describe, it, expect, vi } from 'vitest';
import { createResources } from './resources';

function fakeWindow() {
  const live = { timers: new Set(), intervals: new Set(), listeners: new Set(), frames: new Set() };
  let id = 0;
  return {
    live,
    setTimeout: () => (live.timers.add(++id), id),
    clearTimeout: (t) => live.timers.delete(t),
    setInterval: () => (live.intervals.add(++id), id),
    clearInterval: (t) => live.intervals.delete(t),
    addEventListener: (type) => live.listeners.add(`${type}`),
    removeEventListener: (type) => live.listeners.delete(`${type}`),
    requestAnimationFrame: () => (live.frames.add(++id), id),
    cancelAnimationFrame: (t) => live.frames.delete(t),
  };
}

describe('createResources', () => {
  it('dispose clears every timer, interval, listener and clean-up it started', () => {
    const win = fakeWindow();
    const r = createResources(win);
    r.later(() => {}, 100);
    r.later(() => {}, 200);
    r.every(() => {}, 100);
    r.listen(win, 'pointermove', () => {});
    r.listen(win, 'pointerup', () => {});
    const close = vi.fn();
    r.onDispose(close);
    expect(r.live).toBe(6);
    expect(win.live.timers.size + win.live.intervals.size + win.live.listeners.size).toBe(5);
    r.dispose();
    expect(r.live).toBe(0);
    expect(win.live.timers.size + win.live.intervals.size + win.live.listeners.size).toBe(0);
    expect(close).toHaveBeenCalledTimes(1);
  });
  it('nothing starts after dispose, and a clean-up asked late runs at once', () => {
    const win = fakeWindow();
    const r = createResources(win);
    r.dispose();
    expect(r.later(() => {}, 10)).toBe(0);
    expect(r.every(() => {}, 10)).toBe(0);
    r.listen(win, 'pointermove', () => {});
    expect(win.live.timers.size + win.live.intervals.size + win.live.listeners.size).toBe(0);
    const late = vi.fn();
    r.onDispose(late);
    expect(late).toHaveBeenCalledTimes(1);
    expect(r.live).toBe(0);
  });
  it('a listener removed by its owner (the end of a drag) is no longer live', () => {
    const win = fakeWindow();
    const r = createResources(win);
    const off = r.listen(win, 'pointerup', () => {});
    off();
    expect(r.live).toBe(0);
    expect(win.live.listeners.size).toBe(0);
  });
  it('a timer that ran is no longer live; its callback never runs once disposed', () => {
    vi.useFakeTimers();
    try {
      const r = createResources(globalThis);
      const ran = vi.fn();
      r.later(ran, 50);
      vi.advanceTimersByTime(60);
      expect(ran).toHaveBeenCalledTimes(1);
      expect(r.live).toBe(0);
      const never = vi.fn();
      r.later(never, 50);
      r.dispose();
      vi.advanceTimersByTime(100);
      expect(never).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });
  it('dispose cancels the animation frame a game loop asked for, and none is asked after it', () => {
    const win = fakeWindow();
    const r = createResources(win);
    const a = r.frame(() => {});
    r.frame(() => {});
    expect(r.live).toBe(2);
    r.cancelFrame(a);
    expect(win.live.frames.size).toBe(1);
    r.dispose();
    expect(win.live.frames.size).toBe(0);
    expect(r.live).toBe(0);
    expect(r.frame(() => {})).toBe(0);
    expect(win.live.frames.size).toBe(0);
  });
});
