import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOWERED, __reset, __setMediaFactory, claimMusic, musicTarget } from './service';
import { GAP_MS, RIDE, startRide } from './loadingRide';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

beforeEach(() => {
  vi.useFakeTimers();
  store.clear();
  __reset();
  __setMediaFactory(() => ({ paused: true, volume: 0, play: () => Promise.resolve(), pause: () => {} }));
});
afterEach(() => {
  vi.useRealTimers();
});

describe('the ride of a loading lesson (founder, 2026-12-10)', () => {
  it('puts the music in the background while Zéro rides, and brings it back after the load', () => {
    claimMusic('hub', { level: 1 });
    const full = musicTarget('lesson');
    const end = startRide();
    expect(musicTarget('lesson')).toBeCloseTo(full * LOWERED);
    end();
    vi.advanceTimersByTime(GAP_MS + 10);
    expect(musicTarget('lesson')).toBeCloseTo(full);
  });

  it('lowers a music the lesson claims ON TOP while its world is still being built', () => {
    claimMusic('hub', { level: 0.5, base: true });
    const end = startRide();
    claimMusic('lesson-world', { level: 1 });
    expect(musicTarget('lesson')).toBeLessThan(0.85 * 1 + 1e-9);
    expect(musicTarget('lesson')).toBeCloseTo(0.85 * LOWERED);
    end();
    vi.advanceTimersByTime(GAP_MS + 10);
    expect(musicTarget('lesson')).toBeCloseTo(0.85);
  });

  it('one ride from the launch card through every loading screen: a hand-over never stops it', () => {
    claimMusic('hub', { level: 1 });
    const full = musicTarget('lesson');
    const card = startRide();
    card(); // the card hands over …
    vi.advanceTimersByTime(GAP_MS - 100);
    const screen = startRide(); // … to the lesson's loading screen, within the gap
    vi.advanceTimersByTime(GAP_MS * 3);
    expect(musicTarget('lesson')).toBeCloseTo(full * LOWERED);
    screen();
    screen(); // a release counted once
    vi.advanceTimersByTime(GAP_MS + 10);
    expect(musicTarget('lesson')).toBeCloseTo(full);
  });

  it('rides on recordings of the repository, never a synthesised tone', async () => {
    const { readFileSync, existsSync } = await import('node:fs');
    const { join } = await import('node:path');
    const root = join(import.meta.dirname, '../../public/sounds');
    for (const path of Object.values(RIDE)) {
      expect(existsSync(join(root, `${path}.mp3`))).toBe(true);
      const [folder, name] = path.split('/');
      expect(readFileSync(join(root, folder, 'SOURCES.md'), 'utf8')).toContain(`| ${name}.mp3 |`);
    }
  });
});
