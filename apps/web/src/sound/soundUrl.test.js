/** The addresses the browser keeps for a year (docs/architecture/SOUND.md §10). */
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { soundVersions } from '../../vite-plugin-sound-versions.js';
import { __gesture, __reset, __setMediaFactory, claimMusic, holdMusic, prepareVoice, say } from './service';
import { soundFile, soundUrl, versioned } from './soundUrl';

describe('a sound’s address', () => {
  it('carries the version of its own folder', () => {
    const v = { fx: 'aa', 'hub/voice': 'bb' };
    expect(versioned('fx/press.mp3', v)).toBe('fx/press.mp3?v=aa');
    expect(versioned('hub/voice/manifest.json', v)).toBe('hub/voice/manifest.json?v=bb');
    expect(versioned('other/x.mp3', v)).toBe('other/x.mp3');
    expect(soundUrl('fx/press')).toBe('/sounds/fx/press.mp3'); // no version on the dev server
    expect(soundFile('a/b.json')).toBe('/sounds/a/b.json');
  });

  it('changes when a clip is recorded again, for that folder alone', () => {
    const root = mkdtempSync(join(tmpdir(), 'sounds-'));
    for (const d of ['a', 'b']) {
      mkdirSync(join(root, d, 'voice'), { recursive: true });
      writeFileSync(join(root, d, 'voice', 'hello.mp3'), d);
    }
    const before = soundVersions(root);
    expect(Object.keys(before)).toEqual(['a/voice', 'b/voice']);
    expect(soundVersions(root)).toEqual(before);
    writeFileSync(join(root, 'a', 'voice', 'hello.mp3'), 'again');
    const after = soundVersions(root);
    expect(after['a/voice']).not.toBe(before['a/voice']);
    expect(after['b/voice']).toBe(before['b/voice']);
    rmSync(root, { recursive: true });
  });

  it('is never written by hand: no other file of the app builds one', () => {
    // read from the disk, not globbed: a glob over src/ would make every export look used to check-unused
    const src = join(__dirname, '..');
    const byHand = readdirSync(src, { recursive: true })
      .filter((f) => /\.jsx?$/.test(f) && !/\.test\.jsx?$|soundUrl\.js$/.test(f))
      .map((f) => [f, readFileSync(join(src, f), 'utf8')])
      .filter(([, code]) =>
        /[`'"}/]sounds\/[^`'"\n]*\.(mp3|json)[`'"]/.test(code.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')),
      )
      .map(([f]) => f);
    expect(byHand).toEqual([]);
  });

  it('the folder’s rule keeps the files for a year', () => {
    expect(readFileSync(join(__dirname, '../../public/sounds/.htaccess'), 'utf8')).toMatch(
      /Header set Cache-Control "public, max-age=31536000, immutable"/,
    );
  });
});

describe('the voice goes before the music', () => {
  const asked = [];
  beforeEach(() => {
    vi.useFakeTimers();
    asked.length = 0;
    __reset();
    __setMediaFactory((src) => {
      asked.push(src);
      return { src, paused: true, play: () => Promise.resolve(), pause() {} };
    });
  });
  afterEach(() => {
    __reset();
    vi.useRealTimers();
  });
  const music = () => asked.filter((s) => s.includes('music/lesson'));

  it('the music’s file waits for the release', () => {
    const release = holdMusic();
    claimMusic('hub', { base: true });
    expect(music()).toEqual([]);
    release();
    expect(music()).toHaveLength(1);
  });

  it('it never waits longer than the limit', () => {
    holdMusic(2500);
    claimMusic('hub', { base: true });
    vi.advanceTimersByTime(2600);
    expect(music()).toHaveLength(1);
  });

  it('prepared clips are downloaded together, and said without a second download', async () => {
    await prepareVoice(['/a.mp3', '/b.mp3'], { place: 'today' });
    expect(asked).toEqual(['/a.mp3', '/b.mp3']);
    __gesture();
    say(['/a.mp3', '/b.mp3'], { place: 'today' });
    expect(asked.filter((s) => s === '/a.mp3')).toHaveLength(1);
  });
});
