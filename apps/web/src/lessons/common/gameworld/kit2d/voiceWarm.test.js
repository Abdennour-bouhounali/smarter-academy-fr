/** Zéro's clips are there before he speaks (docs/architecture/SOUND.md §10). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WARM_AT_ONCE, createVoice } from './voice';
import { stageLines } from './voicePlan';

const stories = import.meta.glob('../../../college/**/world/story.js', { eager: true });
const lessons = Object.entries(stories)
  .map(([path, m]) => [path.split('/').at(-3), m.STORY])
  .filter(([, X]) => X?.voice?.lines);

describe('what a stage downloads ahead', () => {
  it('finds the lessons', () => expect(lessons.length).toBeGreaterThanOrEqual(40));

  it.each(lessons)('%s: its stages hold nearly every line of its voice, each stage only its own', (_, X) => {
    const { lines } = X.voice;
    const stages = ['intro', 'hook', 'check', ...X.places.map((p) => p.id), 'rush'];
    const held = new Set(stages.flatMap((id) => stageLines(X, id, lines)));
    const missed = Object.keys(lines).filter((id) => !held.has(id) && !/^(copy|win)-/.test(id));
    expect(missed.length, missed.join()).toBeLessThanOrEqual(6);
    for (const id of stages) {
      const ids = stageLines(X, id, lines);
      expect(ids.length, id).toBeGreaterThan(0);
      expect(ids.every((k) => lines[k])).toBe(true);
      expect(ids.length, id).toBeLessThan(Object.keys(lines).length * 0.6);
    }
    expect(stageLines(X, 'intro', lines)[0]).toBe('hello');
    expect(stageLines(X, 'nowhere', lines)).toEqual([]);
  });
});

describe('voice.warm', () => {
  const tick = () => new Promise((ok) => setTimeout(ok, 0));
  const lines = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`l${i}`, { say: `mot ${i}` }]));
  /** A network answered by hand. */
  const net = () => {
    const asked = [];
    globalThis.fetch = vi.fn(
      (url, init) =>
        new Promise((ok, ko) =>
          asked.push({
            url,
            init,
            ok: () =>
              ok({ ok: true, headers: { get: () => 'audio/mpeg' }, arrayBuffer: async () => new ArrayBuffer(8) }),
            ko,
          }),
        ),
    );
    return asked;
  };
  const real = globalThis.fetch;
  beforeEach(() => {
    vi.stubGlobal('cancelAnimationFrame', () => {}); // these tests run in Node
    vi.stubGlobal('requestAnimationFrame', () => 0);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    globalThis.fetch = real;
  });
  const context = {
    currentTime: 0,
    createBufferSource: () => ({ connect() {}, start() {}, stop() {} }),
  };
  const make = () =>
    createVoice({
      lines,
      clipUrl: (id) => id,
      audio: {
        context: () => context,
        mayPlay: () => true,
        decode: () => async () => ({ duration: 1 }),
        music: { fade() {} },
      },
      root: { querySelectorAll: () => [] },
      later: (fn, ms) => setTimeout(fn, ms),
    });

  it('downloads in order, a few at a time, and says when the first is there', async () => {
    const asked = net();
    const V = make();
    const first = vi.fn();
    V.warm(Object.keys(lines)).then(first);
    expect(asked.map((a) => a.url)).toEqual(Object.keys(lines).slice(0, WARM_AT_ONCE));
    await tick();
    expect(first).not.toHaveBeenCalled();
    asked[0].ok();
    await tick();
    expect(first).toHaveBeenCalled();
    expect(asked).toHaveLength(WARM_AT_ONCE + 1);
  });

  it('a clip downloaded ahead is played without asking for it again', async () => {
    const asked = net();
    const V = make();
    V.warm(['l0']);
    asked[0].ok();
    await tick();
    V.voice.play(['l0']);
    await tick();
    expect(V.voice.state).toBe('speaking');
    expect(asked).toHaveLength(1);
    V.dispose();
  });

  it('a new stage comes before what the last one had not begun', async () => {
    const asked = net();
    const V = make();
    V.warm(['l0', 'l1', 'l2', 'l3', 'l4', 'l5']);
    V.warm(['l8']);
    asked[0].ok();
    await tick();
    expect(asked.map((a) => a.url)).toEqual(['l0', 'l1', 'l2', 'l3', 'l8']);
  });

  it('a download that failed is asked for again when the line is said', async () => {
    const asked = net();
    const V = make();
    V.warm(['l0']);
    asked[0].ko(new Error('offline'));
    await tick();
    expect([...V.missing]).toEqual([]);
    V.voice.play(['l0']);
    await tick();
    expect(asked).toHaveLength(2);
    V.dispose();
  });
});
