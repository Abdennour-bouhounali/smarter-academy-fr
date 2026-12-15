// KIT2D GESTURES S3 — core/timing.js and core/sound.js: delays without a clock, material sounds only (§3.2 C1, §5.9).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { after, debounce, generation, glideTo, ticker } from '../core/timing';
import { SOUND_DEFAULTS, soundHooks } from '../core/sound';

/** A manual `later`: a queue the test runs, with the delays it was asked for. */
const manual = () => {
  const q = [];
  return {
    env: { later: (fn, ms) => q.push({ fn, ms }) },
    q,
    step: () => q.shift()?.fn(),
    run: () => {
      for (let n = 0; q.length && n < 1000; n += 1) q.shift().fn();
    },
  };
};

describe('timing — generations stand in for cancellable timers', () => {
  it('generation', () => {
    const g = generation();
    const a = g.bump();
    expect(g.alive(a)).toBe(true);
    g.bump();
    expect(g.alive(a)).toBe(false);
  });

  it('after: a cancelled step still runs, as a no-op (the tape counts the same steps)', () => {
    const m = manual();
    const seen = [];
    const cancel = after(m.env, () => seen.push(1), 50);
    after(m.env, () => seen.push(2), 50);
    cancel();
    expect(m.q).toHaveLength(2);
    m.run();
    expect(seen).toEqual([2]);
  });

  it('debounce: only the latest call runs; flush runs it at once; cancel drops it', () => {
    const m = manual();
    const seen = [];
    const d = debounce(m.env, (v) => seen.push(v), 700);
    d.call('1');
    d.call('12');
    expect(d.pending()).toBe(true);
    m.run();
    expect(seen).toEqual(['12']);
    d.call('5');
    expect(d.flush()).toBe(true);
    expect(d.flush()).toBe(false);
    m.run();
    expect(seen).toEqual(['12', '5']);
    d.call('9');
    d.cancel();
    m.run();
    expect(seen).toEqual(['12', '5']);
  });

  it('ticker: tick 1 at once, then by tick COUNT; stop makes the planned tick a no-op', () => {
    const m = manual();
    const ticks = [];
    const t = ticker(m.env, (k) => ticks.push(k), { delay: (k) => (k < 3 ? 380 : 130) });
    t.start();
    expect(ticks).toEqual([1]);
    m.step();
    m.step();
    expect(ticks).toEqual([1, 2, 3]);
    expect(m.q.map((x) => x.ms)).toEqual([130]);
    t.stop();
    m.run();
    expect(ticks).toEqual([1, 2, 3]);
    expect(t.count()).toBe(3);
    const u = ticker(m.env, (k) => (k < 2 ? undefined : false), { delay: 10 });
    u.start();
    m.run();
    expect(u.running()).toBe(false);
    expect(u.count()).toBe(2);
  });

  it('glideTo: 8 eased steps to the end; finish lands at once; cancel stops where it is', () => {
    const m = manual();
    const seen = [];
    let done = 0;
    const g = glideTo(
      m.env,
      [0, 0],
      [80, 0],
      (p) => seen.push(p[0]),
      () => (done += 1),
    );
    m.run();
    expect(seen).toHaveLength(8);
    expect(seen.at(-1)).toBe(80);
    expect(seen.every((x, i) => i === 0 || x > seen[i - 1])).toBe(true);
    expect(done).toBe(1);
    expect(g.busy()).toBe(false);

    const s2 = [];
    const g2 = glideTo(
      m.env,
      0,
      10,
      (x) => s2.push(x),
      () => (done += 1),
    );
    g2.finish();
    m.run();
    expect(s2.at(-1)).toBe(10);
    expect(s2).toHaveLength(2);
    expect(done).toBe(2);

    const s3 = [];
    const g3 = glideTo(
      m.env,
      0,
      10,
      (x) => s3.push(x),
      () => (done += 1),
    );
    g3.cancel();
    m.run();
    expect(s3).toHaveLength(1);
    expect(done).toBe(2);
    expect(g3.busy()).toBe(false);
  });
});

describe('sound — material only, never « bad »', () => {
  const bank = () => {
    const played = [];
    const sfx = Object.fromEntries(
      ['tap', 'up', 'down', 'bump', 'whoosh', 'bad', 'bonus'].map((n) => [n, () => played.push(n)]),
    );
    return { sfx, played };
  };

  it('the defaults: pick tap, tick up / down, snap tap, lay tap, refuse bump, back whoosh', () => {
    const b = bank();
    const s = soundHooks({ sfx: b.sfx });
    s.pick();
    s.tick(1);
    s.frame();
    s.tick(-1);
    s.snap();
    s.lay();
    s.refuse();
    s.back();
    expect(b.played).toEqual(['tap', 'up', 'down', 'tap', 'tap', 'bump', 'whoosh']);
    expect(JSON.stringify(SOUND_DEFAULTS)).not.toContain('bad');
  });

  it('one tick per event (frame)', () => {
    const b = bank();
    const s = soundHooks({ sfx: b.sfx });
    expect(s.tick(1)).toBe(true);
    expect(s.tick(1)).toBe(false);
    s.frame();
    expect(s.tick(1)).toBe(true);
    expect(b.played).toEqual(['up', 'up']);
  });

  it('the world overrides: false, a hook off, another sound, its own function; « bad » is refused', () => {
    const b = bank();
    soundHooks({ sfx: b.sfx }, false).pick();
    expect(b.played).toEqual([]);
    const own = [];
    const s = soundHooks({ sfx: b.sfx }, { tick: false, snap: 'bonus', lay: () => own.push('lay') });
    s.tick(1);
    s.snap();
    s.lay();
    expect(b.played).toEqual(['bonus']);
    expect(own).toEqual(['lay']);
    expect(() => soundHooks({ sfx: b.sfx }, { refuse: 'bad' })).toThrow(/bad/);
    expect(() => soundHooks({ sfx: b.sfx }, { lay: b.sfx.bad })).toThrow(/bad/);
    expect(soundHooks({ sfx: {} }).refuse()).toBe(false); // a sound the env lacks is skipped
  });
});

describe('the library keeps no clock and no chance of its own (C1)', () => {
  const here = join(dirname(fileURLToPath(import.meta.url)), '..');
  const files = (d) =>
    readdirSync(d).flatMap((f) => {
      const p = join(d, f);
      if (statSync(p).isDirectory()) return f === '__tests__' ? [] : files(p);
      return /\.js$/.test(f) ? [p] : [];
    });
  const mine = files(join(here, 'core')).concat(files(join(here, 'tracks')));
  it('core/ and tracks/: no Math.random, no clock; setTimeout only in env.js; no click(), no dispatchEvent', () => {
    const bad = mine.flatMap((f) => {
      const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, '');
      const found = code.match(
        /Math\.random|performance\.now|Date\.now|setInterval|requestAnimationFrame|setTimeout|\.click\(|dispatchEvent|elementFromPoint|hasPointerCapture|lostpointercapture|addEventListener\(\s*['"]click/g,
      );
      const allowed = f.endsWith(join('core', 'env.js')) ? ['setTimeout'] : [];
      const own = (found ?? []).filter((x) => !allowed.includes(x));
      return own.length ? [`${f.slice(here.length + 1)}: ${[...new Set(own)].join(', ')}`] : [];
    });
    expect(mine.length).toBeGreaterThan(10);
    expect(bad).toEqual([]);
  });
});
