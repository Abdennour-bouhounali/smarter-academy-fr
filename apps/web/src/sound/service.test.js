import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DUCK,
  __gesture,
  __reset,
  __setMediaFactory,
  claimMusic,
  duck,
  musicTarget,
  report,
  say,
  setSoundPrefs,
  soundPrefs,
} from './service';

/** A fake <audio>: plays when asked, remembers its volume, ends on demand. */
const medias = [];
const fakeMedia = (src) => {
  const m = {
    src,
    paused: true,
    volume: 0,
    currentTime: 0,
    loop: true,
    play: vi.fn(() => {
      m.paused = false;
      return Promise.resolve();
    }),
    pause: vi.fn(() => {
      m.paused = true;
    }),
  };
  medias.push(m);
  return m;
};

// the project's tests run in Node: a storage of the browser's shape, emptied before each test
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
};

beforeEach(() => {
  localStorage.clear();
  medias.length = 0;
  __reset();
  __setMediaFactory(fakeMedia);
});
afterEach(() => __reset());

describe('the sound service: the switches', () => {
  it('reads the defaults, and a switch changed is kept for the next page', () => {
    expect(soundPrefs()).toMatchObject({ fx: true, music: true, voice: true });
    setSoundPrefs({ music: false });
    __reset(); // a reload: the cache is gone, storage stays
    expect(soundPrefs().music).toBe(false);
  });

  it('migrates the old keys on first read', () => {
    localStorage.setItem('madar.muted', '1');
    expect(soundPrefs()).toMatchObject({ fx: false, music: false });
  });
});

describe('the sound service: the music', () => {
  it('the last claim plays; releasing it brings back what was under it', () => {
    const hub = claimMusic('hub', { track: 'hub' });
    expect(musicTarget('hub')).toBeGreaterThan(0);
    const lesson = claimMusic('world', { track: 'lesson' });
    expect(musicTarget('hub')).toBe(0);
    expect(musicTarget('lesson')).toBeGreaterThan(0);
    lesson.release();
    expect(musicTarget('lesson')).toBe(0);
    expect(musicTarget('hub')).toBeGreaterThan(0);
    hub.release();
    expect(musicTarget('hub')).toBe(0);
  });

  it('the shell’s hub claim stays under a page that claimed first (React mounts the child first)', () => {
    const lesson = claimMusic('world', { track: 'lesson' });
    claimMusic('hub', { track: 'hub', base: true });
    expect(musicTarget('lesson')).toBeGreaterThan(0);
    expect(musicTarget('hub')).toBe(0);
    lesson.release();
    expect(musicTarget('hub')).toBeGreaterThan(0);
  });

  it('a silence claim (the brevet blanc) stops every track', () => {
    claimMusic('hub', { track: 'hub' });
    const sit = claimMusic('sitting', { track: null });
    expect(musicTarget('hub')).toBe(0);
    sit.release();
    expect(musicTarget('hub')).toBeGreaterThan(0);
  });

  it('the music switch silences it everywhere; a brevet place waits for his word', () => {
    claimMusic('hub', { track: 'hub' });
    setSoundPrefs({ music: false });
    expect(musicTarget('hub')).toBe(0);
    setSoundPrefs({ music: true });
    claimMusic('brevet', { track: 'hub', place: 'brevet' });
    expect(musicTarget('hub')).toBe(0);
    setSoundPrefs({ musicAt: { brevet: true } });
    expect(musicTarget('hub')).toBeGreaterThan(0);
  });

  it('ducks under the voice and comes back', () => {
    claimMusic('hub', { track: 'hub' });
    const full = musicTarget('hub');
    duck(true);
    expect(musicTarget('hub')).toBeCloseTo(full * DUCK);
    duck(false);
    expect(musicTarget('hub')).toBe(full);
  });

  it('plays nothing before the first gesture, then the first gesture starts it', () => {
    claimMusic('hub', { track: 'lesson', base: true });
    const track = medias.find((m) => m.src.endsWith('music/lesson.mp3'));
    expect(track.play).not.toHaveBeenCalled();
    __gesture();
    expect(track.play).toHaveBeenCalled();
    expect(report().tracks.lesson.playing).toBe(true);
  });

  it('one element from the hub into a lesson and back: the music never restarts (founder, 2026-12-10)', () => {
    __gesture();
    claimMusic('hub', { track: 'lesson', level: 0.5, base: true });
    const softer = musicTarget('lesson');
    const world = claimMusic('world', { track: 'lesson' });
    expect(musicTarget('lesson')).toBeGreaterThan(softer);
    world.release();
    claimMusic('hub', { track: 'lesson', level: 0.5, base: true });
    expect(musicTarget('lesson')).toBeCloseTo(softer);
    expect(medias.filter((m) => m.src.endsWith('music/lesson.mp3'))).toHaveLength(1);
  });
});

describe('the sound service: Zéro outside lessons', () => {
  it('speaks where he may, lowers the music while he speaks, brings it back at the end', async () => {
    __gesture();
    claimMusic('hub', { track: 'hub' });
    const full = musicTarget('hub');
    const done = say(['/a.mp3'], { place: 'today' });
    const clip = medias.find((m) => m.src === '/a.mp3');
    expect(clip.play).toHaveBeenCalled();
    expect(musicTarget('hub')).toBeCloseTo(full * DUCK);
    clip.onended();
    await expect(done).resolves.toBe(true);
    expect(musicTarget('hub')).toBe(full);
  });

  it('says nothing in a place he has not turned on, nor with the voice off, nor before a gesture', async () => {
    await expect(say(['/a.mp3'], { place: 'today' })).resolves.toBe(false); // no gesture yet
    __gesture();
    await expect(say(['/a.mp3'], { place: 'deck' })).resolves.toBe(false);
    setSoundPrefs({ voice: false });
    await expect(say(['/a.mp3'], { place: 'today' })).resolves.toBe(false);
    expect(medias.some((m) => m.src === '/a.mp3')).toBe(false);
  });

  it('turning the voice off cuts the sentence and gives the music back', async () => {
    __gesture();
    claimMusic('hub', { track: 'hub' });
    const done = say(['/a.mp3', '/b.mp3'], { place: 'today' });
    setSoundPrefs({ voice: false });
    await expect(done).resolves.toBe(true);
    expect(musicTarget('hub')).toBeGreaterThan(0.2);
    expect(medias.some((m) => m.src === '/b.mp3')).toBe(false);
  });
});
