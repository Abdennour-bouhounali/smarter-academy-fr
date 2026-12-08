// A stop's mission never leaves him in mode 'machine' in front of an empty mall (owner's report, 2026-12-03): the
// guard falls back to the stop's own machine when the atelier does not load, loads too late, cannot mount, or breaks
// once mounted — once, and never after the stop is closed.
import { describe, it, expect, vi } from 'vitest';
import { openGuarded } from './missionGuard';
import { MissionBoundary } from './missionHost';

const flush = () => new Promise((r) => setTimeout(r, 0));
/** A clock the test advances by hand: `later` as the engine gives it. */
function clock() {
  const due = [];
  return {
    later: (fn, ms) => due.push({ fn, ms }),
    run: (upTo) => due.filter((d) => d.ms <= upTo).forEach((d) => d.fn()),
  };
}
const setup = (over = {}) => {
  const c = clock();
  const fallback = vi.fn();
  const mount = vi.fn();
  let alive = true;
  const g = openGuarded({
    load: () => Promise.resolve({ mod: 1 }),
    mount,
    fallback,
    alive: () => alive,
    later: c.later,
    ms: 1000,
    ...over,
  });
  return { g, c, fallback, mount, close: () => (alive = false) };
};

describe('openGuarded — the stop plays its own machine when the atelier cannot show', () => {
  it('mounts the atelier when it loads in time, and never falls back', async () => {
    const { g, c, fallback, mount } = setup();
    await flush();
    expect(mount).toHaveBeenCalledTimes(1);
    expect(mount.mock.calls[0][0]).toEqual({ mod: 1 });
    c.run(1000);
    expect(fallback).not.toHaveBeenCalled();
    expect(g.phase()).toBe('mounted');
  });
  it('falls back when the module fails to load', async () => {
    const { fallback, mount } = setup({ load: () => Promise.reject(new Error('404')) });
    await flush();
    expect(mount).not.toHaveBeenCalled();
    expect(fallback).toHaveBeenCalledTimes(1);
  });
  it('falls back when the module never arrives in time, and a late module mounts nothing', async () => {
    let arrive;
    const { c, fallback, mount } = setup({ load: () => new Promise((r) => (arrive = r)) });
    await flush();
    c.run(1000);
    expect(fallback).toHaveBeenCalledTimes(1);
    arrive({ mod: 2 });
    await flush();
    expect(mount).not.toHaveBeenCalled();
    expect(fallback).toHaveBeenCalledTimes(1);
  });
  it('falls back when mounting throws', async () => {
    const { fallback } = setup({
      mount: () => {
        throw new Error('render');
      },
    });
    await flush();
    expect(fallback).toHaveBeenCalledTimes(1);
  });
  it('falls back ONCE when the mounted atelier breaks (the fail it was given), never after the stop is closed', async () => {
    const { g, fallback, mount } = setup();
    await flush();
    const fail = mount.mock.calls[0][1];
    fail(new Error('effect'));
    fail(new Error('again'));
    expect(fallback).toHaveBeenCalledTimes(1);
    expect(g.phase()).toBe('failed');
    const late = setup();
    await flush();
    late.close();
    late.mount.mock.calls[0][1](new Error('after the seal'));
    expect(late.fallback).not.toHaveBeenCalled();
  });
  it('does not mount a stop already closed when the module arrives', async () => {
    let arrive;
    const { mount, fallback, close } = setup({ load: () => new Promise((r) => (arrive = r)) });
    await flush();
    close();
    arrive({ mod: 3 });
    await flush();
    expect(mount).not.toHaveBeenCalled();
    expect(fallback).not.toHaveBeenCalled();
  });
});

describe('MissionBoundary — a broken atelier tells the engine and shows nothing', () => {
  it('turns an error into « broken » and calls onFail with it', () => {
    const onFail = vi.fn();
    const b = new MissionBoundary({ onFail, children: 'atelier' });
    expect(b.render()).toBe('atelier');
    expect(MissionBoundary.getDerivedStateFromError(new Error('x'))).toEqual({ broken: true });
    const err = new Error('x');
    b.componentDidCatch(err);
    expect(onFail).toHaveBeenCalledWith(err);
    b.state = { broken: true };
    expect(b.render()).toBeNull();
  });
});
